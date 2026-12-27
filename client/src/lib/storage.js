export const STORAGE_KEYS = {
  fontScale: 'earsight:v1:fontScale',
  language: 'earsight:v1:language',
  theme: 'earsight:v1:theme',
  favorites: 'earsight:v1:favorites',
  customPhrases: 'earsight:v1:customPhrases',
  builtPhraseEdits: 'earsight:v1:builtPhraseEdits',
  builtPhraseDeletes: 'earsight:v1:builtPhraseDeletes',
  emergencyProfile: 'earsight:v1:emergencyProfile',
}

export function readStorage(key, fallback) {
  try {
    const value = localStorage.getItem(key)
    return value === null ? fallback : value
  } catch (error) {
    console.warn(`Could not read ${key} from localStorage.`, error)
    return fallback
  }
}

export function readJSON(key, fallback) {
  const value = readStorage(key, null)
  if (value === null) return fallback
  try {
    return JSON.parse(value)
  } catch (error) {
    console.warn(`Ignoring malformed localStorage value for ${key}.`, error)
    return fallback
  }
}

export function readNumber(key, fallback) {
  const value = Number(readStorage(key, fallback))
  return Number.isFinite(value) ? value : fallback
}

export function writeStorage(key, value) {
  try {
    localStorage.setItem(key, String(value))
    return true
  } catch (error) {
    console.error(`Could not save ${key} to localStorage.`, error)
    return false
  }
}

export function writeJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch (error) {
    console.error(`Could not save ${key} to localStorage.`, error)
    return false
  }
}

export function removeByPrefix(prefix) {
  try {
    Object.keys(localStorage)
      .filter((key) => key.startsWith(prefix))
      .forEach((key) => localStorage.removeItem(key))
    return true
  } catch (error) {
    console.error(`Could not clear localStorage values with prefix ${prefix}.`, error)
    return false
  }
}
