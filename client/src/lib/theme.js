import { readStorage, STORAGE_KEYS, writeStorage } from './storage'

export const THEMES = ['dark', 'light']

export function normalizeTheme(value) {
  return THEMES.includes(value) ? value : 'dark'
}

export function getStoredTheme() {
  return normalizeTheme(readStorage(STORAGE_KEYS.theme, 'dark'))
}

export function applyTheme(value) {
  const theme = normalizeTheme(value)
  document.documentElement.dataset.theme = theme
  document.documentElement.style.colorScheme = theme

  const themeColor = document.querySelector('meta[name="theme-color"]')
  themeColor?.setAttribute('content', theme === 'dark' ? '#181b18' : '#f2f5f1')
  return theme
}

export function saveTheme(value) {
  const theme = applyTheme(value)
  writeStorage(STORAGE_KEYS.theme, theme)
  return theme
}
