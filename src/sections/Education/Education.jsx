import Button from '../../components/Button/Button'
import Icon from '../../components/Icon/Icon'
import Photo from '../../components/Photo/Photo'
import Reveal from '../../components/Reveal/Reveal'
import SectionHeading from '../../components/SectionHeading/SectionHeading'
import { contacts, photos, socials } from '../../data/site'
import useI18n from '../../i18n/useI18n'
import './Education.css'

/** Іконки пунктів за порядком t.education.items (мовно-незалежні). */
const ITEM_ICONS = ['curls', 'graduation', 'chartUp', 'sparkle']

const instagram = socials.find((social) => social.id === 'instagram')

/**
 * Навчання (Hair Education): курси й майстер-класи з флаєра.
 * Не бронюється через форму запису - лише запит телефоном або в Instagram.
 */
export default function Education() {
  const { t } = useI18n()
  const labels = t.education

  return (
    <section className="section section--dark education" id="education" aria-labelledby="education-title">
      <div className="container education__grid">
        <Reveal className="education__media">
          <div className="education__photo">
            <Photo photo={photos.education} alt={labels.photoAlt} />
          </div>
        </Reveal>

        <div className="education__content">
          <SectionHeading
            id="education-title"
            eyebrow={labels.eyebrow}
            title={labels.title}
            text={labels.text}
          />

          <Reveal as="p" className="education__lead">
            {labels.lead}
          </Reveal>

          <ul className="education__list">
            {labels.items.map((item, index) => (
              <Reveal as="li" key={item} delay={index * 90} className="education__item">
                <span className="education__icon">
                  <Icon name={ITEM_ICONS[index]} size={22} />
                </span>
                {item}
              </Reveal>
            ))}
          </ul>

          <Reveal as="p" className="education__slogan">
            {labels.slogan}
          </Reveal>

          <Reveal className="education__actions">
            <Button href={contacts.phoneHref} icon="phone" size="lg">
              {labels.cta}
            </Button>
            {instagram && (
              <Button
                href={instagram.href}
                variant="ghost"
                size="lg"
                icon="instagram"
                target="_blank"
                rel="noreferrer"
              >
                {labels.ctaInstagram}
              </Button>
            )}
          </Reveal>
        </div>
      </div>
    </section>
  )
}
