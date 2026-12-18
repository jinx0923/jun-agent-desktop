import { homedir } from 'node:os'
import { isAbsolute, join } from 'node:path'

export function desktopUserDataDirectory(): string {
  const override = process.env.WORKDSH_DESKTOP_USER_DATA
  if (override) {
    if (!isAbsolute(override)) throw new Error('Desktop user data override must be absolute')
    return override
  }

  const appData = process.platform === 'win32'
    ? process.env.APPDATA || join(homedir(), 'AppData', 'Roaming')
    : join(homedir(), 'Library', 'Application Support')
  return join(appData, 'junstack')
}
