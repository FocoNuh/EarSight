import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  getStoredLanguage,
  saveLanguage,
} from './i18n.js'
import { LanguageContext } from './i18n-context'

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(() => getStoredLanguage())

  useEffect(() => {
    document.documentElement.lang = language === 'bs' ? 'bs' : 'en'
  }, [language])

  const changeLanguage = useCallback((value) => {
    setLanguage(saveLanguage(value))
  }, [])

  const resetLanguage = useCallback(() => {
    setLanguage('en')
  }, [])

  const value = useMemo(
    () => ({ language, changeLanguage, resetLanguage }),
    [language, changeLanguage, resetLanguage],
  )
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}
