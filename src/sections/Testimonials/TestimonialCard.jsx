import Icon from '../../components/Icon/Icon'
import Photo from '../../components/Photo/Photo'
import { localize } from '../../i18n/localize'
import useI18n from '../../i18n/useI18n'

export default function TestimonialCard({ testimonial }) {
  const { t, lang } = useI18n()
  const { rating, avatar } = testimonial
  const name = localize(testimonial.name, lang)

  return (
    <figure className="testimonial-card">
      <div className="testimonial-card__rating" role="img" aria-label={t.testimonials.rating(rating)}>
        {Array.from({ length: 5 }, (_, i) => (
          <Icon key={i} name="star" size={18} filled={i < rating} strokeWidth={1.2} />
        ))}
      </div>

      <blockquote className="testimonial-card__text">
        <p>{t.testimonials.quote(localize(testimonial.text, lang))}</p>
      </blockquote>

      <figcaption className="testimonial-card__author">
        <span className="testimonial-card__avatar">
          {avatar ? (
            <Photo photo={avatar} alt={name} />
          ) : (
            <span className="testimonial-card__initial" aria-hidden="true">
              {name.charAt(0)}
            </span>
          )}
        </span>
        <span>
          <span className="testimonial-card__name">{name}</span>
          <span className="testimonial-card__session">{localize(testimonial.session, lang)}</span>
        </span>
      </figcaption>
    </figure>
  )
}
