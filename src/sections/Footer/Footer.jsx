import Button from '../../components/Button/Button'
import Icon from '../../components/Icon/Icon'
import Logo from '../../components/Logo/Logo'
import Reveal from '../../components/Reveal/Reveal'
import { PRIVACY_PATH, brand, contacts, navSectionIds, socials } from '../../data/site'
import useI18n from '../../i18n/useI18n'
import './Footer.css'

export default function Footer() {
  const { t } = useI18n()
  const year = new Date().getFullYear()

  return (
    <footer className="footer">
      <div className="container">
        <Reveal className="footer__cta">
          <h2 className="footer__cta-title">
            {t.footer.ctaBefore} <em>{t.footer.ctaAccent}</em> {t.footer.ctaAfter}
          </h2>
          <Button href="#booking" variant="primary" size="lg" icon="arrowRight">
            {t.footer.cta}
          </Button>
        </Reveal>

        <div className="footer__grid">
          <div className="footer__brand">
            <a href="#top" className="footer__logo">
              <Logo size={56} />
            </a>
            <p>{t.footer.about}</p>
          </div>

          <nav aria-label={t.footer.navLabel}>
            <h3 className="footer__title">{t.footer.menu}</h3>
            <ul className="footer__list">
              {navSectionIds.map((id) => (
                <li key={id}>
                  <a href={`#${id}`}>{t.nav.links[id]}</a>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h3 className="footer__title">{t.footer.contacts}</h3>
            <ul className="footer__list">
              <li>
                <a href={contacts.phoneHref}>{contacts.phone}</a>
              </li>
              <li>
                <a href={`mailto:${contacts.email}`}>{contacts.email}</a>
              </li>
              <li>
                <a href={contacts.mapsHref} target="_blank" rel="noreferrer">
                  {contacts.address}
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="footer__title">{t.footer.socials}</h3>
            <ul className="footer__socials">
              {socials.map((social) => (
                <li key={social.id}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={social.label}
                    className="footer__social"
                  >
                    <Icon name={social.icon} size={20} />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="footer__bottom">
          <p>{t.footer.rights(year, brand)}</p>
          <p>
            <a href={PRIVACY_PATH} className="footer__privacy">
              {t.footer.privacy}
            </a>
            {' · '}
            {t.footer.copyright}
          </p>
        </div>
      </div>
    </footer>
  )
}
