import Reveal from '../../components/Reveal/Reveal'
import SectionHeading from '../../components/SectionHeading/SectionHeading'
import useI18n from '../../i18n/useI18n'
import './Process.css'

export default function Process() {
  const { t } = useI18n()

  return (
    <section className="section section--dark process" id="process" aria-labelledby="process-title">
      <div className="container">
        <SectionHeading
          id="process-title"
          eyebrow={t.process.eyebrow}
          title={t.process.title}
          text={t.process.text}
        />

        <ol className="process__steps">
          {t.process.steps.map((step, index) => (
            <Reveal as="li" key={index} delay={index * 120} className="process__step">
              <span className="process__number">{String(index + 1).padStart(2, '0')}</span>
              <h3 className="process__title">{step.title}</h3>
              <p className="process__text">{step.text}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  )
}
