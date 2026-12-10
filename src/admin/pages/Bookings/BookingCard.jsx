import { useState } from 'react'
import Button from '../../../components/Button/Button'
import Icon from '../../../components/Icon/Icon'
import {
  BOOKING_STATUSES,
  adminText,
  formatAdminDate,
  formatAdminDateTime,
  formatMinutes,
  shortTime,
} from '../../adminConfig'
import Collapse from '../../components/Collapse/Collapse'
import { Field } from '../../components/Field/Field'

const LANG_LABELS = { pl: 'PL', uk: 'UA', en: 'EN' }

/** Підказка на кнопках, після яких клієнтці йде лист (supabase/functions/notify-booking/events.ts). */
const EMAIL_HINT = 'Клієнтці прийде лист на email її мовою'

/** Дії, доступні для кожного статусу заявки. emails - після дії клієнтці надсилається лист. */
function getActions(status) {
  switch (status) {
    case 'new':
      return [
        { label: 'Підтвердити', status: 'confirmed', variant: 'primary', icon: 'check', emails: true },
        { label: 'Відхилити', status: 'declined', variant: 'outline', emails: true },
      ]
    case 'confirmed':
      return [
        { label: 'Візит відбувся', status: 'done', variant: 'outline', icon: 'check' },
        { label: 'Скасувати', status: 'cancelled', variant: 'danger', emails: true },
      ]
    case 'declined':
    case 'cancelled':
      return [{ label: 'Повернути в нові', status: 'new', variant: 'outline' }]
    default:
      return []
  }
}

/** Форма перенесення: інший день, час або тривалість. Перетин з іншим візитом не пропустить база. */
function RescheduleForm({ booking, isBusy, onSubmit }) {
  const [date, setDate] = useState(booking.visit_date)
  const [time, setTime] = useState(shortTime(booking.start_time))
  const [duration, setDuration] = useState(String(booking.duration_min))

  const handleSubmit = (event) => {
    event.preventDefault()
    onSubmit({ visit_date: date, start_time: time, duration_min: Number(duration) })
  }

  return (
    <form className="booking-card__reschedule" onSubmit={handleSubmit}>
      <Field label="День">
        <input type="date" className="a-input" required value={date} onChange={(e) => setDate(e.target.value)} />
      </Field>
      <Field label="Початок">
        <input type="time" step={300} className="a-input" required value={time} onChange={(e) => setTime(e.target.value)} />
      </Field>
      <Field label="Тривалість, хв">
        <input
          type="number"
          min={5}
          max={720}
          step={5}
          className="a-input"
          required
          value={duration}
          onChange={(e) => setDuration(e.target.value)}
        />
      </Field>
      <Button type="submit" size="sm" disabled={isBusy}>
        Зберегти час
      </Button>
    </form>
  )
}

export default function BookingCard({ booking, isPast, onUpdate, onDelete }) {
  const [note, setNote] = useState(booking.admin_note ?? '')
  const [isBusy, setIsBusy] = useState(false)
  const [isRescheduling, setIsRescheduling] = useState(false)
  const status = BOOKING_STATUSES[booking.status]
  const canReschedule = booking.status === 'new' || booking.status === 'confirmed'

  const runAction = async (patch) => {
    setIsBusy(true)
    const saved = await onUpdate(booking.id, patch)
    setIsBusy(false)
    return saved
  }

  const saveNote = () => {
    if (note !== (booking.admin_note ?? '')) runAction({ admin_note: note || null })
  }

  const reschedule = async (patch) => {
    if (await runAction(patch)) setIsRescheduling(false)
  }

  return (
    <li className={`booking-card booking-card--${booking.status}`}>
      <div className="booking-card__when">
        <span className="booking-card__date">{formatAdminDate(booking.visit_date)}</span>
        <span className="booking-card__time">
          {shortTime(booking.start_time)}-{shortTime(booking.end_time)}
        </span>
        <span className="booking-card__duration">{formatMinutes(booking.duration_min)}</span>
        {isPast && booking.status === 'confirmed' && (
          <span className="a-badge a-badge--muted">минула</span>
        )}
      </div>

      <div className="booking-card__body">
        <div className="a-row a-row--between">
          <h3 className="booking-card__name">{booking.name}</h3>
          <span className={`a-badge a-badge--${status.tone}`}>{status.label}</span>
        </div>

        <p className="booking-card__service">
          {adminText(booking.service_title, booking.service_id ? 'Послуга' : 'Без послуги')}
          {booking.lang && <span className="booking-card__lang">{LANG_LABELS[booking.lang]}</span>}
        </p>

        <div className="booking-card__contacts">
          {booking.phone && (
            <a href={`tel:${booking.phone.replace(/[^\d+]/g, '')}`}>
              <Icon name="phone" size={16} />
              {booking.phone}
            </a>
          )}
          {booking.email && (
            <a href={`mailto:${booking.email}`}>
              <Icon name="mail" size={16} />
              {booking.email}
            </a>
          )}
        </div>

        {booking.comment && <p className="booking-card__comment">«{booking.comment}»</p>}

        <label className="booking-card__note">
          <span className="visually-hidden">Нотатка</span>
          <textarea
            className="a-input"
            rows={2}
            placeholder="Нотатка (бачите лише ви): формула кольору, побажання, алергії…"
            value={note}
            onChange={(event) => setNote(event.target.value)}
            onBlur={saveNote}
          />
        </label>

        {canReschedule && (
          <Collapse open={isRescheduling}>
            <RescheduleForm booking={booking} isBusy={isBusy} onSubmit={reschedule} />
            {booking.status === 'confirmed' && booking.email && (
              <p className="a-muted booking-card__email-hint">Про новий час клієнтці прийде лист на email.</p>
            )}
          </Collapse>
        )}

        <div className="a-row a-row--between booking-card__footer">
          <div className="a-row">
            {getActions(booking.status).map((action) => (
              <Button
                key={action.status}
                size="sm"
                variant={action.variant}
                icon={action.icon}
                disabled={isBusy}
                title={action.emails && booking.email ? EMAIL_HINT : undefined}
                onClick={() => runAction({ status: action.status })}
              >
                {action.label}
              </Button>
            ))}
            {canReschedule && (
              <Button
                size="sm"
                variant="outline"
                icon="calendar"
                aria-expanded={isRescheduling}
                onClick={() => setIsRescheduling((open) => !open)}
              >
                Перенести
              </Button>
            )}
            {!canReschedule && booking.status !== 'done' && (
              <button
                type="button"
                className="a-icon-btn"
                title="Видалити заявку"
                aria-label="Видалити заявку"
                disabled={isBusy}
                onClick={() => onDelete(booking.id)}
              >
                <Icon name="trash" size={16} />
              </button>
            )}
          </div>
          <span className="booking-card__created">
            Заявка від {formatAdminDateTime(booking.created_at)}
          </span>
        </div>
      </div>
    </li>
  )
}
