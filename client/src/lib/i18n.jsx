import { useCallback, useEffect, useMemo, useState } from 'react'
import { getStoredLanguage } from './i18n.js'
import { LanguageContext } from './i18n-context'

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(() => getStoredLanguage())

  useEffect(() => {
    document.documentElement.lang = 'en'
  }, [])

  const resetLanguage = useCallback(() => {
    setLanguage('en')
  }, [])

  const value = useMemo(
    () => ({ language, resetLanguage }),
    [language, resetLanguage],
  )
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}
