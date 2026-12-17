import { execFileSync, spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { createReadStream } from 'node:fs'
import { mkdtemp, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const desktop = join(root, 'apps', 'desktop')
const { version } = JSON.parse(await readFile(join(desktop, 'package.json'), 'utf8'))
const targets = {
  'win-x64': { platform: 'win32', arch: 'x64', ext: 'exe', checksum: 'DESKTOP_WIN_SHA256' },
  'mac-arm64': { platform: 'darwin', arch: 'arm64', ext: 'dmg', checksum: 'DESKTOP_MAC_ARM_SHA256' },
  'mac-x64': { platform: 'darwin', arch: 'x64', ext: 'dmg', checksum: 'DESKTOP_MAC_INTEL_SHA256' },
}

const { CNB_EVENT: event, CNB_BRANCH: ref, CNB_COMMIT: commit, DESKTOP_TARGET: target } = process.env
const release = event === 'tag_push'

function git(args, stdio = ['ignore', 'pipe', 'inherit']) {
  return execFileSync('git', args, { cwd: root, encoding: 'utf8', stdio })?.trim()
}

function installerName(target, preview = false) {
  const suffix = preview ? `-${commit.slice(0, 12)}-preview` : ''
  return `jun-agent-desktop-${version}-${target}${suffix}.${targets[target].ext}`
}

async function buildInstaller() {
  const { platform, arch } = targets[target]
  const canRunTarget = process.arch === arch || (platform === 'darwin' && arch === 'x64' && process.arch === 'arm64')
  if (process.platform !== platform || !canRunTarget) {
    throw new Error(`${process.platform}/${process.arch} cannot build and verify ${target}`)
  }
  const env = { ...process.env, DSH_TELEMETRY_DISABLED: '1' }
  delete env.CNB_TOKEN
  if (platform === 'darwin') env.WORKDSH_MAC_ARCH = arch
  const args = ['scripts/package-desktop-release.mjs', '--source=local']
  if (release && platform === 'darwin') args.push('--signed-mac')
  const result = spawnSync(process.execPath, args, { cwd: root, env, stdio: 'inherit' })
  if (result.error) throw result.error
  if (result.status !== 0) throw new Error(`Desktop packaging failed for ${target} (${result.signal ?? result.status})`)
}

function cnbApi() {
  const { CNB_API_ENDPOINT: endpoint, CNB_REPO_SLUG: slug, CNB_TOKEN: token } = process.env
  if (!endpoint || !slug || !token) throw new Error('CNB_API_ENDPOINT, CNB_REPO_SLUG and CNB_TOKEN are required')
  const base = new URL(endpoint)
  if (base.protocol !== 'https:') throw new Error('CNB API endpoint must use HTTPS')
  const repo = `${base.href.replace(/\/$/, '')}/${slug.split('/').map(encodeURIComponent).join('/')}/-`

  async function request(url, method, json, { missing = false, discard = false } = {}) {
    const targetUrl = new URL(url, base)
    if (targetUrl.origin !== base.origin) throw new Error('CNB returned an upload confirmation outside the API origin')
    const headers = { Accept: 'application/vnd.cnb.api+json', Authorization: `Bearer ${token}` }
    if (json !== undefined) headers['Content-Type'] = 'application/json'
    const response = await fetch(targetUrl, {
      method, headers, body: JSON.stringify(json), redirect: 'error', signal: AbortSignal.timeout(120_000),
    })
    if (response.status === 404 && missing) return null
    if (!response.ok) throw new Error(`CNB API ${method} failed (HTTP ${response.status})`)
    const body = await response.text()
    return body && !discard ? JSON.parse(body) : null
  }

  async function upload(resource, filename, file, options) {
    const { size } = await stat(file)
    if (size < 1) throw new Error(`Cannot upload empty attachment ${filename}`)
    console.log(`Uploading ${filename} (${size} bytes)`)
    const { upload_url: uploadUrl, verify_url: verifyUrl } = await request(`${resource}/asset-upload-url`, 'POST', {
      asset_name: filename, size, ...options,
    })
    if (!uploadUrl || !verifyUrl || new URL(uploadUrl).protocol !== 'https:') {
      throw new Error('CNB did not return a valid HTTPS upload ticket')
    }
    const uploaded = await fetch(uploadUrl, {
      method: 'PUT', body: createReadStream(file), duplex: 'half', redirect: 'error',
      headers: { 'Content-Type': 'application/octet-stream', 'Content-Length': String(size) },
      signal: AbortSignal.timeout(50 * 60_000),
    })
    await uploaded.body?.cancel()
    if (!uploaded.ok) throw new Error(`Upload failed for ${filename} (HTTP ${uploaded.status})`)
    const confirmation = new URL(verifyUrl, base)
    if (options.ttl !== undefined) confirmation.searchParams.set('ttl', String(options.ttl))
    await request(confirmation, 'POST', undefined, { discard: true })
    console.log(`CNB confirmed ${filename}`)
  }

  const releases = `${repo}/releases`
  const commitAssets = `${repo}/git/commit-assets/${commit}`
  return {
    request, upload, releases, commitAssets,
    releaseByTag: () => request(`${releases}/tags/${encodeURIComponent(ref)}`, 'GET', undefined, { missing: true }),
    releasePath: id => `${releases}/${encodeURIComponent(id)}`,
  }
}

async function uploadInstaller() {
  const { arch } = targets[target]
  const dist = join(desktop, 'dist')
  let file = join(dist, `kaiwu-${version}-x64-Setup.exe`)
  if (target !== 'win-x64') {
    const directory = join(dist, release ? 'mac-release' : 'mac-smoke', arch)
    const dmgs = (await readdir(directory)).filter(name => name.endsWith('.dmg'))
    if (dmgs.length !== 1) throw new Error(`Expected one ${target} DMG, found ${dmgs.length}`)
    file = join(directory, dmgs[0])
  }
  const filename = installerName(target, !release)
  const api = cnbApi()
  if (!release) {
    const assets = await api.request(api.commitAssets, 'GET')
    if (!assets.some(asset => asset.name === filename && asset.size_in_byte > 0
      && (!asset.expired_at || Date.parse(asset.expired_at) > Date.now()))) {
      await api.upload(api.commitAssets, filename, file, { ttl: 14 })
    } else {
      console.log(`Preview already attached to ${commit}: ${filename}`)
    }
    return
  }

  const draft = await api.releaseByTag()
  if (!draft?.draft) throw new Error(`Missing draft for ${ref}`)
  const hash = createHash('sha256')
  for await (const chunk of createReadStream(file)) hash.update(chunk)
  await api.upload(api.releasePath(draft.id), filename, file, { overwrite: true })
  console.log(`##[set-output sha256=${hash.digest('hex')}]`)
}

async function prepareRelease() {
  const branch = process.env.CNB_DEFAULT_BRANCH
  if (!branch) throw new Error('CNB_DEFAULT_BRANCH is required for a Desktop release')
  git(['check-ref-format', `refs/heads/${branch}`])
  const history = git(['rev-parse', '--is-shallow-repository']) === 'true' ? ['--unshallow'] : []
  git(['fetch', '--no-tags', ...history, 'origin', `refs/heads/${branch}`], 'inherit')
  try {
    git(['merge-base', '--is-ancestor', commit, 'FETCH_HEAD'])
  } catch {
    throw new Error(`Release commit ${commit} must be reachable from the default branch (${branch})`)
  }
  const notes = await readFile(join(root, '.github', 'release-notes', `${ref}.md`), 'utf8')
  if (!notes.trim()) throw new Error(`Release notes are empty for ${ref}`)
  execFileSync(process.execPath, ['scripts/verify-desktop-dsh-alignment.mjs'], { cwd: root, stdio: 'inherit' })
  execFileSync(process.execPath, ['scripts/verify-layout.mjs'], { cwd: root, stdio: 'inherit' })
  const api = cnbApi()
  const existing = await api.releaseByTag()
  if (existing && !existing.draft) throw new Error(`${ref} is already published. Use a new version for the next release.`)
  if (!existing) {
    await api.request(api.releases, 'POST', {
      name: `钧智 Agent Desktop ${version}`, body: notes, draft: true, prerelease: version.includes('-'),
      tag_name: ref, target_commitish: commit,
    })
  }
}

async function publishRelease() {
  const api = cnbApi()
  const draft = await api.releaseByTag()
  if (!draft?.draft) throw new Error(`Missing draft for ${ref}`)
  const sums = Object.entries(targets).map(([name, { checksum }]) => {
    const filename = installerName(name)
    const sha = process.env[checksum]
    if (!/^[a-f0-9]{64}$/.test(sha ?? '') || !draft.assets?.some(asset => asset.name === filename && asset.size > 0)) {
      throw new Error(`Missing verified installer or checksum for ${filename}`)
    }
    return `${sha}  ${filename}\n`
  })
  const directory = await mkdtemp(join(tmpdir(), 'jun-agent-checksums-'))
  try {
    const file = join(directory, 'SHA256SUMS')
    await writeFile(file, sums.join(''))
    await api.upload(api.releasePath(draft.id), 'SHA256SUMS', file, { overwrite: true })
    await api.request(api.releasePath(draft.id), 'PATCH', {
      draft: false, make_latest: version.includes('-') ? 'false' : 'true',
    })
  } finally {
    await rm(directory, { recursive: true, force: true })
  }
}

try {
  const step = process.argv[2]
  const buildStep = step === 'build' || step === 'upload'
  if (!/^[a-f0-9]{40}$/.test(commit ?? '') || git(['rev-parse', 'HEAD']) !== commit) {
    throw new Error('Checkout does not match CNB_COMMIT')
  }
  if (release ? ref !== `desktop-v${version}` : event !== 'push' || ref !== 'junstack/main' || !buildStep) {
    throw new Error(`Unsupported Desktop build event ${event} for ${ref}`)
  }
  if (buildStep && !Object.hasOwn(targets, target)) throw new Error(`Unsupported Desktop target ${target}`)
  if (step === 'build') await buildInstaller()
  else if (step === 'upload') await uploadInstaller()
  else if (step === 'prepare-release') await prepareRelease()
  else if (step === 'publish-release') await publishRelease()
  else throw new Error(`Unknown CNB Desktop step ${step}`)
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}
