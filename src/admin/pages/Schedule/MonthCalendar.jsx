import Icon from '../../../components/Icon/Icon'
import { WEEKDAYS } from '../../adminConfig'
import { buildMonthCells, toISODate } from './calendarUtils'

/**
 * Календар місяця. getDayInfo(day) -> { isClosed, hasBlockedSlots, hasCustomHours, confirmed, pending }.
 */
export default function MonthCalendar({ month, onMonthChange, selectedDay, onSelectDay, getDayInfo }) {
  const today = toISODate(new Date())
  const title = month.toLocaleDateString('uk-UA', { month: 'long', year: 'numeric' })

  const shiftMonth = (delta) =>
    onMonthChange(new Date(month.getFullYear(), month.getMonth() + delta, 1))

  return (
    <div className="calendar">
      <div className="calendar__head">
        <button type="button" className="a-icon-btn" aria-label="Попередній місяць" onClick={() => shiftMonth(-1)}>
          <Icon name="chevronLeft" size={18} />
        </button>
        <h2 className="calendar__title">{title}</h2>
        <button type="button" className="a-icon-btn" aria-label="Наступний місяць" onClick={() => shiftMonth(1)}>
          <Icon name="chevronRight" size={18} />
        </button>
      </div>

      {/* key = місяць: при перегортанні сітка плавно з'являється заново */}
      <div key={title} className="calendar__grid a-fade">
        {WEEKDAYS.map((weekday) => (
          <span key={weekday.iso} className="calendar__weekday">
            {weekday.short}
          </span>
        ))}

        {buildMonthCells(month).map((day, index) => {
          if (!day) return <span key={`empty-${index}`} />

          const info = getDayInfo(day)
          const classes = [
            'calendar__day',
            info.isClosed && 'calendar__day--closed',
            info.hasBlockedSlots && 'calendar__day--partial',
            info.hasCustomHours && !info.isClosed && 'calendar__day--custom',
            day === today && 'calendar__day--today',
            day === selectedDay && 'calendar__day--selected',
            day < today && 'calendar__day--past',
          ]
            .filter(Boolean)
            .join(' ')

          return (
            <button
              key={day}
              type="button"
              className={classes}
              aria-pressed={day === selectedDay}
              onClick={() => onSelectDay(day)}
            >
              <span className="calendar__num">{Number(day.slice(-2))}</span>
              <span className="calendar__dots" aria-hidden="true">
                {Array.from({ length: Math.min(info.confirmed, 3) }, (_, i) => (
                  <span key={`c${i}`} className="calendar__dot calendar__dot--confirmed" />
                ))}
                {Array.from({ length: Math.min(info.pending, 3) }, (_, i) => (
                  <span key={`p${i}`} className="calendar__dot calendar__dot--pending" />
                ))}
              </span>
            </button>
          )
        })}
      </div>

      <ul className="calendar__legend">
        <li>
          <span className="calendar__dot calendar__dot--confirmed" /> підтверджений візит
        </li>
        <li>
          <span className="calendar__dot calendar__dot--pending" /> нова заявка
        </li>
        <li>
          <span className="calendar__swatch calendar__swatch--closed" /> вихідний / відпустка
        </li>
        <li>
          <span className="calendar__swatch calendar__swatch--partial" /> закриті години
        </li>
        <li>
          <span className="calendar__swatch calendar__swatch--custom" /> свій графік дня
        </li>
      </ul>
    </div>
  )
}
