import { translate } from './i18n.js'
import { useLanguage } from './useLanguage'

export function useT() {
  const { language } = useLanguage()
  return (key, values) => translate(language, key, values)
}
