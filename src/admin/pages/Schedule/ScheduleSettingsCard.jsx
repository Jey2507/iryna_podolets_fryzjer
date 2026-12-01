import { useState } from 'react'
import Button from '../../../components/Button/Button'
import { SLOT_STEPS, WEEKDAYS, errorMessage } from '../../adminConfig'
import { Field } from '../../components/Field/Field'

const DEFAULT_HOURS = { start: '09:00', end: '18:00' }

/**
 * Загальні налаштування розкладу: робочі години по днях тижня, крок сітки,
 * на скільки днів уперед відкритий запис.
 * Батьківський компонент передає key, щоб скинути чернетку після збереження.
 */
export default function ScheduleSettingsCard({ initial, onSave }) {
  const [hours, setHours] = useState(initial.workingHours)
  const [step, setStep] = useState(initial.slotStepMin)
  const [windowDays, setWindowDays] = useState(String(initial.bookingWindowDays))
  const [status, setStatus] = useState({ type: 'idle' })

  const toggleDay = (iso) =>
    setHours((current) => ({ ...current, [iso]: current[iso] ? null : DEFAULT_HOURS }))

  const setTime = (iso, field, value) =>
    setHours((current) => ({ ...current, [iso]: { ...current[iso], [field]: value } }))

  const handleSave = async () => {
    const days = Number(windowDays)
    const invalidDay = WEEKDAYS.find(({ iso }) => hours[iso] && !(hours[iso].start < hours[iso].end))
    if (invalidDay) {
      return setStatus({
        type: 'error',
        message: `${invalidDay.long}: початок має бути раніше за кінець.`,
      })
    }
    if (!Number.isInteger(days) || days < 1 || days > 365) {
      return setStatus({ type: 'error', message: 'Кількість днів - від 1 до 365.' })
    }
    setStatus({ type: 'saving' })
    try {
      await onSave({ workingHours: hours, slotStepMin: step, bookingWindowDays: days })
    } catch (error) {
      setStatus({ type: 'error', message: errorMessage(error) })
    }
  }

  return (
    <section className="schedule__settings a-card a-stack">
      <h2 className="a-section-title">Графік роботи</h2>
      <p className="a-muted schedule__settings-hint">
        Звичайний тиждень. Інші години для окремої дати, вихідні, відпустки й перерви задавайте в
        календарі вище.
      </p>

      <ul className="week-hours">
        {WEEKDAYS.map(({ iso, long }) => {
          const day = hours[iso]
          return (
            <li key={iso} className={`week-hours__row ${day ? '' : 'week-hours__row--off'}`}>
              <button
                type="button"
                className={`weekday-toggle ${day ? 'weekday-toggle--on' : ''}`}
                aria-pressed={Boolean(day)}
                onClick={() => toggleDay(iso)}
              >
                {long}
              </button>
              {day ? (
                <span className="week-hours__times">
                  <input
                    type="time"
                    step={300}
                    className="a-input"
                    aria-label={`${long}: початок`}
                    value={day.start}
                    onChange={(e) => setTime(iso, 'start', e.target.value)}
                  />
                  <span aria-hidden="true">-</span>
                  <input
                    type="time"
                    step={300}
                    className="a-input"
                    aria-label={`${long}: кінець`}
                    value={day.end}
                    onChange={(e) => setTime(iso, 'end', e.target.value)}
                  />
                </span>
              ) : (
                <span className="a-muted">Вихідний</span>
              )}
            </li>
          )
        })}
      </ul>

      <div className="a-grid-2">
        <Field label="Крок запису" hint="З якою точністю клієнтки обирають час початку">
          <select className="a-input" value={step} onChange={(e) => setStep(Number(e.target.value))}>
            {SLOT_STEPS.map((minutes) => (
              <option key={minutes} value={minutes}>
                кожні {minutes} хв
              </option>
            ))}
          </select>
        </Field>
        <Field label="Запис відкритий наперед, днів">
          <input
            type="number"
            min={1}
            max={365}
            className="a-input"
            value={windowDays}
            onChange={(e) => setWindowDays(e.target.value)}
          />
        </Field>
      </div>

      {status.type === 'error' && <p className="a-error">{status.message}</p>}

      <div>
        <Button onClick={handleSave} disabled={status.type === 'saving'}>
          {status.type === 'saving' ? 'Зберігаю…' : 'Зберегти графік'}
        </Button>
      </div>
    </section>
  )
}
