import { useId } from 'react'
import { localize } from '../../i18n/localize'
import useI18n from '../../i18n/useI18n'
import ServiceItem from './ServiceItem'

/** Картка однієї категорії прайсу: заголовок + список послуг. */
export default function ServiceCategory({ category, items, onSelect }) {
  const { lang } = useI18n()
  const titleId = useId()

  return (
    <article className="service-category" aria-labelledby={titleId}>
      <h3 className="service-category__title" id={titleId}>
        {localize(category.label, lang)}
      </h3>
      <ul className="service-category__list">
        {items.map((service) => (
          <ServiceItem key={service.id} service={service} onSelect={onSelect} />
        ))}
      </ul>
    </article>
  )
}
