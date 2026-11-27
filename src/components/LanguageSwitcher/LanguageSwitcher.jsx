import { LANGUAGES } from '../../i18n/config'
import useI18n from '../../i18n/useI18n'
import './LanguageSwitcher.css'

/**
 * Перемикач мов EN / PL / UA. Колір рамки й тексту успадковує від батька (currentColor).
 * Активний фон - окремий «бігунок» (::before), що плавно переїжджає під обрану мову.
 */
export default function LanguageSwitcher({ className = '' }) {
  const { lang, setLang, t } = useI18n()
  const activeIndex = LANGUAGES.findIndex((language) => language.code === lang)

  return (
    <div
      className={`lang-switcher ${className}`}
      role="group"
      aria-label={t.language.label}
      style={{ '--active-index': activeIndex }}
    >
      {LANGUAGES.map((language) => {
        const isActive = language.code === lang
        return (
          <button
            key={language.code}
            type="button"
            lang={language.code}
            className={`lang-switcher__btn ${isActive ? 'lang-switcher__btn--active' : ''}`}
            aria-pressed={isActive}
            aria-label={language.name}
            title={language.name}
            onClick={() => setLang(language.code)}
          >
            {language.label}
          </button>
        )
      })}
    </div>
  )
}
