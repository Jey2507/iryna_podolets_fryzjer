import { CONTENT_LANGS } from '../../adminConfig'
import './LangTabs.css'

/**
 * Перемикач мови контенту в редакторах (UA / EN / PL).
 * missing - мови з незаповненими полями: на вкладці з'являється крапка.
 */
export default function LangTabs({ value, onChange, missing = [] }) {
  return (
    <div className="lang-tabs" role="tablist" aria-label="Мова контенту">
      {CONTENT_LANGS.map((lang) => (
        <button
          key={lang.code}
          type="button"
          role="tab"
          aria-selected={value === lang.code}
          className={`lang-tabs__tab ${value === lang.code ? 'lang-tabs__tab--active' : ''}`}
          onClick={() => onChange(lang.code)}
          title={missing.includes(lang.code) ? 'Є незаповнені поля' : undefined}
        >
          {lang.label}
          {missing.includes(lang.code) && <span className="lang-tabs__dot" aria-label="не заповнено" />}
        </button>
      ))}
    </div>
  )
}
