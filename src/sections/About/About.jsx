import Icon from '../../components/Icon/Icon'
import Photo from '../../components/Photo/Photo'
import Reveal from '../../components/Reveal/Reveal'
import SectionHeading from '../../components/SectionHeading/SectionHeading'
import { photos, stats } from '../../data/site'
import useI18n from '../../i18n/useI18n'
import './About.css'

export default function About() {
  const { t } = useI18n()
  const [badgeCity, badgeRest] = t.about.badge

  return (
    <section className="section about" id="about" aria-labelledby="about-title">
      <div className="container about__grid">
        <Reveal className="about__media">
          <div className="about__photo about__photo--main">
            <Photo photo={photos.portrait} alt={t.about.portraitAlt} />
          </div>
          <div className="about__photo about__photo--small">
            <Photo photo={photos.about} alt={t.about.workAlt} />
          </div>
          <div className="about__badge">
            <Icon name="scissors" size={22} />
            <span>
              {badgeCity}
              <br />
              <span className="about__badge-script">{badgeRest}</span>
            </span>
          </div>
        </Reveal>

        <div className="about__content">
          <SectionHeading
            id="about-title"
            eyebrow={t.about.eyebrow}
            title={t.about.title(t.stylist.firstName)}
          />

          {t.about.bio.map((paragraph, index) => (
            <Reveal as="p" key={index} delay={index * 100} className="about__text">
              {paragraph}
            </Reveal>
          ))}

          <Reveal as="p" className="about__signature">
            {t.stylist.name}
          </Reveal>

          <Reveal as="ul" className="about__stats">
            {stats.map((stat) => (
              <li key={stat.id} className="about__stat">
                <span className="about__stat-value">{stat.value}</span>
                <span className="about__stat-label">{t.about.stats[stat.id]}</span>
              </li>
            ))}
          </Reveal>
        </div>
      </div>
    </section>
  )
}
