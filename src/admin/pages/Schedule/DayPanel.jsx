import { useState } from 'react'
import Button from '../../../components/Button/Button'
import {
  BOOKING_STATUSES,
  adminText,
  formatAdminDate,
  formatMinutes,
  shortTime,
} from '../../adminConfig'
import { Field } from '../../components/Field/Field'
import { freeWindows } from './scheduleUtils'

const shortDate = (isoDate) => formatAdminDate(isoDate, { weekday: undefined, year: undefined })

/**
 * Керування одним днем: хронологія (візити + закритий час), вільні проміжки,
 * закрити весь день / години / відпустку з цього дня.
 * Свій графік дня (day_hours) замінює графік тижня лише для цієї дати.
 * info - результат describeDay(); колбеки повертають true при успіху.
 */
export default function DayPanel({
  day,
  info,
  isBusy,
  onAddTimeOff,
  onRemoveTimeOff,
  onSaveDayHours,
  onResetDayHours,
}) {
  const { hours, weekHours, customHours, dayOff, partialOff, bookings } = info
  const [dayStart, setDayStart] = useState(hours?.start ?? '10:00')
  const [dayEnd, setDayEnd] = useState(hours?.end ?? '18:00')
  const [closeFrom, setCloseFrom] = useState(hours?.start ?? '10:00')
  const [closeTo, setCloseTo] = useState(hours?.end ?? '12:00')
  const [vacationTo, setVacationTo] = useState(day)
  const [note, setNote] = useState('')

  const windows = freeWindows(info)
  const isDayHoursValid = Boolean(dayStart && dayEnd) && dayStart < dayEnd
  const isDayHoursChanged = dayStart !== hours?.start || dayEnd !== hours?.end
  // візити, що не вміщаються в нові години (база їх не чіпає, це лише підказка)
  const outsideBookings = isDayHoursValid
    ? bookings.filter(
        (booking) => shortTime(booking.start_time) < dayStart || shortTime(booking.end_time) > dayEnd,
      )
    : []
  const weekHoursLabel = weekHours ? `${weekHours.start}-${weekHours.end}` : 'вихідний'

  const resetDayHours = async () => {
    if (await onResetDayHours()) {
      setDayStart(weekHours?.start ?? '10:00')
      setDayEnd(weekHours?.end ?? '18:00')
    }
  }
  const timeline = [
    ...bookings.map((booking) => ({ type: 'booking', start: booking.start_time, item: booking })),
    ...partialOff.map((entry) => ({ type: 'off', start: entry.start_time, item: entry })),
  ].sort((a, b) => a.start.localeCompare(b.start))

  const add = async (entry) => {
    if (await onAddTimeOff({ ...entry, note: note.trim() || null })) setNote('')
  }

  const removeDayOff = () => {
    const isRange = dayOff.starts_on !== dayOff.ends_on
    const question = isRange
      ? `Відкрити всі дні з ${shortDate(dayOff.starts_on)} по ${shortDate(dayOff.ends_on)}?`
      : 'Відкрити цей день для запису?'
    if (window.confirm(question)) onRemoveTimeOff(dayOff.id)
  }

  return (
    <div className="day-panel">
      <div className="day-panel__head">
        <h2 className="a-section-title day-panel__title">{formatAdminDate(day)}</h2>
        <p className="a-muted">
          {customHours
            ? `Свій графік дня: ${customHours.start}-${customHours.end} (за графіком тижня: ${weekHoursLabel})`
            : hours
              ? `Робочі години: ${hours.start}-${hours.end}`
              : 'Вихідний за графіком тижня'}
        </p>
      </div>

      {!dayOff && (
        <div className={`day-panel__hours${customHours ? ' day-panel__hours--custom' : ''}`}>
          <p className="day-panel__label">Графік цього дня</p>
          <div className="day-panel__row">
            <Field label="Працюю з">
              <input type="time" step={300} className="a-input" value={dayStart} onChange={(e) => setDayStart(e.target.value)} />
            </Field>
            <Field label="до">
              <input type="time" step={300} className="a-input" value={dayEnd} onChange={(e) => setDayEnd(e.target.value)} />
            </Field>
            <Button
              size="sm"
              disabled={isBusy || !isDayHoursValid || !isDayHoursChanged}
              onClick={() => onSaveDayHours(dayStart, dayEnd)}
            >
              {customHours ? 'Зберегти' : 'Поставити свій графік'}
            </Button>
            {customHours && (
              <Button size="sm" variant="outline" disabled={isBusy} onClick={resetDayHours}>
                Як зазвичай
              </Button>
            )}
          </div>
          <p className="a-muted day-panel__hint">
            Лише для цієї дати, графік тижня не зміниться. Так можна відкрити й вихідний.
            Сайт покаже вільні години за цим графіком з урахуванням тривалості послуги.
          </p>
          {outsideBookings.length > 0 && (
            <p className="day-panel__alert">
              Не вміщаються в ці години:{' '}
              {outsideBookings
                .map((booking) => `${shortTime(booking.start_time)}-${shortTime(booking.end_time)} ${booking.name}`)
                .join(', ')}
              . Самі візити не зміняться: за потреби перенесіть їх у «Заявках».
            </p>
          )}
        </div>
      )}

      {dayOff && (
        <div className="day-panel__closed">
          <div>
            <strong>
              {dayOff.starts_on === dayOff.ends_on
                ? 'День закрито для запису'
                : `Закрито з ${shortDate(dayOff.starts_on)} по ${shortDate(dayOff.ends_on)}`}
            </strong>
            {dayOff.note && <p className="a-muted">{dayOff.note}</p>}
          </div>
          <Button size="sm" variant="outline" disabled={isBusy} onClick={removeDayOff}>
            Відкрити
          </Button>
        </div>
      )}

      {hours && !dayOff && (
        <p className="day-panel__free">
          {windows.length > 0
            ? `Вільно: ${windows.map((w) => `${w.start}-${w.end}`).join(', ')}`
            : 'Вільного часу немає'}
        </p>
      )}

      <ul className="day-panel__timeline">
        {timeline.length === 0 && <li className="a-muted">Записів і закритого часу немає.</li>}
        {timeline.map(({ type, item }) =>
          type === 'booking' ? (
            <li key={item.id} className="day-item">
              <span className="day-item__time">
                {shortTime(item.start_time)}-{shortTime(item.end_time)}
              </span>
              <span className="day-item__body">
                <strong>{item.name}</strong>
                <span className="a-muted">
                  {adminText(item.service_title, 'Без послуги')} · {formatMinutes(item.duration_min)}
                </span>
              </span>
              <span className={`a-badge a-badge--${BOOKING_STATUSES[item.status].tone}`}>
                {BOOKING_STATUSES[item.status].label}
              </span>
            </li>
          ) : (
            <li key={item.id} className="day-item day-item--off">
              <span className="day-item__time">
                {shortTime(item.start_time)}-{shortTime(item.end_time)}
              </span>
              <span className="day-item__body">
                <strong>Закрито</strong>
                {item.note && <span className="a-muted">{item.note}</span>}
              </span>
              <Button size="sm" variant="outline" disabled={isBusy} onClick={() => onRemoveTimeOff(item.id)}>
                Відкрити
              </Button>
            </li>
          ),
        )}
      </ul>

      {!dayOff && (
        <div className="day-panel__actions a-stack">
          <Field label="Нотатка до закритого часу" hint="Необов'язково, бачите лише ви (напр. «лікар», «szkolenie»)">
            <input className="a-input" value={note} onChange={(e) => setNote(e.target.value)} />
          </Field>

          <div className="day-panel__row">
            <Field label="Закрити години з">
              <input type="time" step={300} className="a-input" value={closeFrom} onChange={(e) => setCloseFrom(e.target.value)} />
            </Field>
            <Field label="до">
              <input type="time" step={300} className="a-input" value={closeTo} onChange={(e) => setCloseTo(e.target.value)} />
            </Field>
            <Button
              size="sm"
              variant="outline"
              disabled={isBusy || !closeFrom || !closeTo || closeFrom >= closeTo}
              onClick={() => add({ startsOn: day, startTime: closeFrom, endTime: closeTo })}
            >
              Закрити години
            </Button>
          </div>

          <div className="day-panel__row">
            <Field label="Вихідний / відпустка до (включно)">
              <input type="date" className="a-input" min={day} value={vacationTo} onChange={(e) => setVacationTo(e.target.value)} />
            </Field>
            <Button
              size="sm"
              variant="danger"
              disabled={isBusy || !vacationTo || vacationTo < day}
              onClick={() => add({ startsOn: day, endsOn: vacationTo })}
            >
              {vacationTo === day ? 'Закрити весь день' : 'Закрити дні'}
            </Button>
          </div>

          {bookings.length > 0 && (
            <p className="a-muted day-panel__warning">
              Закриття часу не скасовує вже наявні візити цього дня: їх перенесіть чи скасуйте в «Заявках».
            </p>
          )}
        </div>
      )}
    </div>
  )
}
