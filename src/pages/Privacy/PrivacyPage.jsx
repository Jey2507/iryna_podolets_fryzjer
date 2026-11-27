import { Fragment } from 'react'
import Icon from '../../components/Icon/Icon'
import LanguageSwitcher from '../../components/LanguageSwitcher/LanguageSwitcher'
import Logo from '../../components/Logo/Logo'
import { brand, business, contacts, privacyUpdated } from '../../data/site'
import useI18n from '../../i18n/useI18n'
import { formatDate } from '../../utils/format'
import './PrivacyPage.css'

/**
 * Рядок тексту політики. Підстановки:
 *   {name} -> ім'я перукарки, {company} / {nip} / {address} -> дані фірми (data/site.js business),
 *   {email} -> посилання на email.
 * Дані беруться з тих самих джерел, що й на сайті.
 */
function PolicyText({ text, name }) {
  const parts = text
    .replaceAll('{name}', name)
    .replaceAll('{company}', business.name)
    .replaceAll('{nip}', business.nip)
    .replaceAll('{address}', business.address)
    .split('{email}')
  return parts.map((part, index) => (
    <Fragment key={index}>
      {part}
      {index < parts.length - 1 && <a href={`mailto:${contacts.email}`}>{contacts.email}</a>}
    </Fragment>
  ))
}

export default function PrivacyPage() {
  const { t, lang } = useI18n()
  const policy = t.privacy
  const name = t.stylist.name

  return (
    <div className="privacy">
      <header className="privacy__bar">
        <div className="container privacy__bar-inner">
          <a href="/" className="privacy__logo">
            <Logo />
          </a>
          <LanguageSwitcher />
        </div>
      </header>

      <main className="container privacy__main">
        <a href="/" className="privacy__back">
          <Icon name="chevronLeft" size={18} />
          {policy.back}
        </a>

        <h1 className="privacy__title">{policy.title}</h1>
        <p className="privacy__updated">
          {policy.updated}: {formatDate(privacyUpdated, lang)}
        </p>
        <p className="privacy__intro">{policy.intro}</p>

        {policy.sections.map((section, sectionIndex) => (
          <section key={section.title} className="privacy__section">
            <h2 className="privacy__heading">
              <span>{String(sectionIndex + 1).padStart(2, '0')}</span>
              {section.title}
            </h2>
            {section.body.map((item, index) =>
              typeof item === 'string' ? (
                <p key={index}>
                  <PolicyText text={item} name={name} />
                </p>
              ) : (
                <ul key={index} className="privacy__list">
                  {item.list.map((entry) => (
                    <li key={entry}>
                      <PolicyText text={entry} name={name} />
                    </li>
                  ))}
                </ul>
              ),
            )}
          </section>
        ))}
      </main>

      <footer className="privacy__footer">
        <div className="container">{t.footer.rights(new Date().getFullYear(), brand)}</div>
      </footer>
    </div>
  )
}
