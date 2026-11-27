import { useContext } from 'react'
import { I18nContext } from './I18nContext'

/**
 * Доступ до перекладів у будь-якому компоненті:
 *   const { t, lang, setLang } = useI18n()
 *   t.hero.ctaBook, t.about.title(name)
 */
export default function useI18n() {
  const context = useContext(I18nContext)
  if (!context) throw new Error('useI18n must be used inside <LanguageProvider>')
  return context
}
