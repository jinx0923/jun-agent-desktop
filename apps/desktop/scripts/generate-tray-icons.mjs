/** Generate native tray bitmaps from the repository-owned brand SVG. */

import { readFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const packageRoot = dirname(dirname(fileURLToPath(import.meta.url)))
const buildRoot = join(packageRoot, 'build')
const sourcePath = join(buildRoot, 'tray-icon.svg')
const source = await readFile(sourcePath, 'utf8')

const template = source.replace(/fill="#[0-9a-f]{6}"/giu, 'fill="#000000"')

const variants = [
  ['tray-iconTemplate.png', template, 16],
  ['tray-iconTemplate@2x.png', template, 32],
  ['tray-icon-blue.png', source, 16],
  ['tray-icon-blue@1.25x.png', source, 20],
  ['tray-icon-blue@1.5x.png', source, 24],
  ['tray-icon-blue@2x.png', source, 32],
]

await Promise.all(variants.map(async ([filename, artwork, size]) => {
  await sharp(Buffer.from(artwork))
    .resize({ width: size, height: size, fit: 'contain' })
    .png({ compressionLevel: 9 })
    .toFile(join(buildRoot, filename))
}))
