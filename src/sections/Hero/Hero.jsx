import Button from '../../components/Button/Button'
import Icon from '../../components/Icon/Icon'
import Photo from '../../components/Photo/Photo'
import { photos } from '../../data/site'
import useI18n from '../../i18n/useI18n'
import './Hero.css'

export default function Hero() {
  const { t } = useI18n()

  return (
    <section className="hero" id="top" aria-label={t.hero.ariaLabel}>
      <div className="hero__media">
        <Photo
          photo={photos.hero}
          alt={t.hero.photoAlt}
          loading="eager"
          fetchPriority="high"
          className="hero__image"
        />
      </div>
      <div className="hero__overlay" aria-hidden="true" />

      <div className="container hero__content">
        <p className="hero__eyebrow hero__animate">
          {t.stylist.role} · {t.stylist.city}
        </p>
        <h1 className="hero__title hero__animate">
          {t.hero.tagline} <em>{t.hero.taglineAccent}</em>
        </h1>
        <p className="hero__text hero__animate">{t.hero.text}</p>
        <div className="hero__actions hero__animate">
          <Button href="#booking" variant="primary" size="lg" icon="arrowRight">
            {t.hero.ctaBook}
          </Button>
          <Button href="#portfolio" variant="ghost" size="lg">
            {t.hero.ctaPortfolio}
          </Button>
        </div>
      </div>

      <a href="#about" className="hero__scroll" aria-label={t.hero.scrollLabel}>
        <Icon name="arrowDown" size={18} />
      </a>
    </section>
  )
}
