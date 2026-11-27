import Icon from '../../components/Icon/Icon'

/** Один пункт акордеону. item: { question, answer } */
export default function FaqItem({ id, item, isOpen, onToggle }) {
  const buttonId = `faq-question-${id}`
  const panelId = `faq-answer-${id}`

  return (
    <li className={`faq-item ${isOpen ? 'faq-item--open' : ''}`}>
      <h3 className="faq-item__heading">
        <button
          type="button"
          id={buttonId}
          className="faq-item__question"
          aria-expanded={isOpen}
          aria-controls={panelId}
          onClick={onToggle}
        >
          <span>{item.question}</span>
          <span className="faq-item__icon">
            <Icon name="plus" size={18} />
          </span>
        </button>
      </h3>
      <div
        id={panelId}
        role="region"
        aria-labelledby={buttonId}
        className="faq-item__panel"
        inert={!isOpen}
      >
        <div className="faq-item__panel-inner">
          <p className="faq-item__answer">{item.answer}</p>
        </div>
      </div>
    </li>
  )
}
