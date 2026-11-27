import Icon from '../../components/Icon/Icon'
import Reveal from '../../components/Reveal/Reveal'
import SectionHeading from '../../components/SectionHeading/SectionHeading'
import useContent from '../../content/useContent'
import useI18n from '../../i18n/useI18n'
import TestimonialCard from './TestimonialCard'
import useCarousel from './useCarousel'
import './Testimonials.css'

export default function Testimonials() {
  const { t } = useI18n()
  const labels = t.testimonials
  const { testimonials } = useContent()
  const { index, goTo, next, prev, pause, resume } = useCarousel(testimonials.length)

  // Поки відгуки вантажаться з бази (або якщо їх ще немає) - секцію не показуємо.
  if (testimonials.length === 0) return null

  return (
    <section className="section testimonials" id="testimonials" aria-labelledby="testimonials-title">
      <div className="container">
        <SectionHeading
          id="testimonials-title"
          eyebrow={labels.eyebrow}
          title={labels.title}
          align="center"
        />

        <Reveal
          className="testimonials__carousel"
          aria-roledescription={labels.carousel}
          onMouseEnter={pause}
          onMouseLeave={resume}
          onFocus={pause}
          onBlur={resume}
        >
          <div className="testimonials__viewport">
            <ul
              className="testimonials__track"
              style={{ transform: `translateX(-${index * 100}%)` }}
            >
              {testimonials.map((testimonial, i) => (
                <li
                  key={testimonial.id}
                  className="testimonials__slide"
                  aria-roledescription={labels.slide}
                  aria-label={labels.slideLabel(i + 1, testimonials.length)}
                  aria-hidden={i !== index}
                >
                  <TestimonialCard testimonial={testimonial} />
                </li>
              ))}
            </ul>
          </div>

          <div className="testimonials__controls">
            <button type="button" className="testimonials__arrow" aria-label={labels.prev} onClick={prev}>
              <Icon name="chevronLeft" size={22} />
            </button>

            <div className="testimonials__dots">
              {testimonials.map((testimonial, i) => (
                <button
                  key={testimonial.id}
                  type="button"
                  className={`testimonials__dot ${i === index ? 'testimonials__dot--active' : ''}`}
                  aria-label={labels.goTo(i + 1)}
                  aria-current={i === index}
                  onClick={() => goTo(i)}
                />
              ))}
            </div>

            <button type="button" className="testimonials__arrow" aria-label={labels.next} onClick={next}>
              <Icon name="chevronRight" size={22} />
            </button>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
