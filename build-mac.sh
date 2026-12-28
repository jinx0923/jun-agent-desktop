#!/bin/bash
set -euo pipefail

usage() {
  printf 'Usage: bash build-mac.sh [arm64|x64|both]\n'
  printf 'With no argument, build for the architecture of this Mac.\n'
}

fail() {
  printf 'Error: %s\n' "$1" >&2
  exit 1
}

if [[ ${1:-} == --help || ${1:-} == -h ]]; then
  usage
  exit 0
fi
if [[ $# -gt 1 ]]; then
  usage >&2
  exit 2
fi

[[ $(uname -s) == Darwin ]] || fail 'Run this script on the Mac that will build the DMG.'
case "$(uname -m)" in
  arm64) host_arch=arm64 ;;
  x86_64) host_arch=x64 ;;
  *) fail 'Unsupported Mac architecture.' ;;
esac

target=${1:-$host_arch}
case "$target" in
  arm64|x64) targets=("$target") ;;
  both) targets=(arm64 x64) ;;
  *) usage >&2; exit 2 ;;
esac

cd -- "$(dirname -- "${BASH_SOURCE[0]}")"
command -v node >/dev/null 2>&1 || fail 'Install Node.js 24.9.0 or a newer 24.x release.'
node -e 'const [major, minor] = process.versions.node.split(".").map(Number); process.exit(major === 24 && minor >= 9 ? 0 : 1)' \
  || fail 'Use Node.js 24.9.0 or a newer 24.x release for macOS packaging.'
command -v pnpm >/dev/null 2>&1 || fail 'Install the pnpm version pinned in package.json.'
expected_pnpm=$(node -p 'require("./package.json").packageManager.split("@")[1]')
actual_pnpm=$(pnpm --version)
[[ $actual_pnpm == "$expected_pnpm" ]] \
  || fail "Expected pnpm $expected_pnpm, found $actual_pnpm. Run npm install --global pnpm@$expected_pnpm."

if [[ $host_arch == arm64 && $target != arm64 ]]; then
  /usr/bin/arch -x86_64 /usr/bin/true 2>/dev/null \
    || fail 'Intel package verification requires Rosetta. Install it with softwareupdate --install-rosetta, then rerun.'
fi

for architecture in "${targets[@]}"; do
  printf '\nBuilding junstack Desktop for macOS %s\n' "$architecture"
  WORKDSH_MAC_ARCH="$architecture" node scripts/package-desktop-release.mjs --source=local
  printf 'Verified preview DMG for %s is in %s/apps/desktop/dist/mac-smoke/%s/\n' \
    "$architecture" "$PWD" "$architecture"
done
