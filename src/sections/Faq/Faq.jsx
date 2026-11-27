import { useState } from 'react'
import Button from '../../components/Button/Button'
import Reveal from '../../components/Reveal/Reveal'
import SectionHeading from '../../components/SectionHeading/SectionHeading'
import useI18n from '../../i18n/useI18n'
import FaqItem from './FaqItem'
import './Faq.css'

export default function Faq() {
  const { t } = useI18n()
  // Одночасно відкрите лише одне питання (індекс у t.faq.items).
  const [openIndex, setOpenIndex] = useState(0)

  const toggle = (index) => setOpenIndex((current) => (current === index ? null : index))

  return (
    <section className="section faq" id="faq" aria-labelledby="faq-title">
      <div className="container faq__grid">
        <div className="faq__aside">
          <SectionHeading id="faq-title" eyebrow={t.faq.eyebrow} title={t.faq.title} text={t.faq.text} />
          <Reveal>
            <Button href="#booking" variant="outline" icon="arrowRight">
              {t.faq.cta}
            </Button>
          </Reveal>
        </div>

        <Reveal as="ul" className="faq__list">
          {t.faq.items.map((item, index) => (
            <FaqItem
              key={index}
              id={index}
              item={item}
              isOpen={openIndex === index}
              onToggle={() => toggle(index)}
            />
          ))}
        </Reveal>
      </div>
    </section>
  )
}
