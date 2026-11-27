import { useEffect, useRef } from 'react'
import Button from '../../components/Button/Button'
import Icon from '../../components/Icon/Icon'
import useContent from '../../content/useContent'
import { localize } from '../../i18n/localize'
import useI18n from '../../i18n/useI18n'
import { formatDate } from '../../utils/format'

/** Екран після успішної відправки заявки. */
export default function BookingSuccess({ booking, onReset }) {
  const { t, lang } = useI18n()
  const labels = t.booking.success
  const { services } = useContent()
  const service = services.find((item) => item.id === booking.service)
  const titleRef = useRef(null)

  // Переносимо фокус, щоб скрінрідер озвучив результат.
  useEffect(() => {
    titleRef.current?.focus()
  }, [])

  return (
    <div className="booking-success" role="status">
      <span className="booking-success__icon">
        <Icon name="check" size={32} strokeWidth={2} />
      </span>
      <h3 className="booking-success__title" ref={titleRef} tabIndex={-1}>
        {labels.title(booking.name)}
      </h3>
      <p className="booking-success__text">
        {labels.textBefore} <strong>{booking.email}</strong> {labels.textAfter}
      </p>

      <dl className="booking-success__summary">
        <div>
          <dt>{labels.service}</dt>
          <dd>{localize(service?.title, lang)}</dd>
        </div>
        <div>
          <dt>{labels.date}</dt>
          <dd>{formatDate(booking.date, lang)}</dd>
        </div>
        <div>
          <dt>{labels.time}</dt>
          <dd>{booking.time}</dd>
        </div>
      </dl>

      <Button variant="outline" onClick={onReset}>
        {labels.again}
      </Button>
    </div>
  )
}
