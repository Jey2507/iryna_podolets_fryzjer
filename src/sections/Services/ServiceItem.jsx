import Icon from '../../components/Icon/Icon'
import { localize } from '../../i18n/localize'
import useI18n from '../../i18n/useI18n'
import { formatDurationRange, formatPriceRange } from '../../utils/format'

/** Рядок прайсу: назва, опис, тривалість, ціна і кнопка запису на цю послугу. */
export default function ServiceItem({ service, onSelect }) {
  const { t, lang } = useI18n()
  const title = localize(service.title, lang)
  const description = localize(service.description, lang)

  return (
    <li className="service-item">
      <div className="service-item__info">
        <h4 className="service-item__title">
          {title}
          {service.popular && <span className="service-item__badge">{t.services.popular}</span>}
        </h4>
        {description && <p className="service-item__description">{description}</p>}
        {service.consultation && (
          <p className="service-item__consultation">{t.services.consultation}</p>
        )}
        <p className="service-item__duration">
          <Icon name="clock" size={14} />
          {formatDurationRange(service.durationMin, service.durationMax, t)}
        </p>
      </div>

      <div className="service-item__side">
        <p className="service-item__price">
          {service.priceFrom && !service.priceMax && (
            <span className="service-item__price-from">{t.services.from}</span>
          )}
          {formatPriceRange(service.price, service.priceMax, lang)}
        </p>
        <button
          type="button"
          className="service-item__book"
          aria-label={t.services.bookLabel(title)}
          onClick={() => onSelect(service.id)}
        >
          {t.services.book}
          <Icon name="arrowRight" size={14} />
        </button>
      </div>
    </li>
  )
}
