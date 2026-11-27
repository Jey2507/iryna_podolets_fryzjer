import Reveal from '../Reveal/Reveal'
import './SectionHeading.css'

/**
 * Заголовок секції: маленький надпис (eyebrow) + заголовок + опційний опис.
 * align: 'left' | 'center'
 */
export default function SectionHeading({ eyebrow, title, text, align = 'left', id }) {
  return (
    <Reveal className={`section-heading section-heading--${align}`}>
      {eyebrow && <p className="section-heading__eyebrow">{eyebrow}</p>}
      <h2 className="section-heading__title" id={id}>
        {title}
      </h2>
      {text && <p className="section-heading__text">{text}</p>}
    </Reveal>
  )
}
