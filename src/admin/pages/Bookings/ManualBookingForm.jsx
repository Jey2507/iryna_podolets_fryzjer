import { useState } from 'react'
import Button from '../../../components/Button/Button'
import { toInputDate } from '../../../utils/format'
import { adminText, errorMessage, formatMinutes } from '../../adminConfig'
import { Field } from '../../components/Field/Field'

const EMPTY = {
  name: '',
  phone: '',
  email: '',
  service_id: '',
  visit_date: toInputDate(1),
  start_time: '10:00',
  duration_min: '60',
  admin_note: '',
}

/**
 * Ручний запис (клієнтка подзвонила чи написала в Instagram).
 * Одразу підтверджений; email не обов'язковий; можна будь-який час і своя тривалість.
 * Тривалість підставляється з послуги, але її можна змінити.
 */
export default function ManualBookingForm({ services, onCreate, onCancel }) {
  const [values, setValues] = useState(EMPTY)
  const [status, setStatus] = useState({ type: 'idle' })

  const setField = (name, value) => setValues((current) => ({ ...current, [name]: value }))

  const handleServiceChange = (serviceId) => {
    const service = services.find((item) => item.id === serviceId)
    setValues((current) => ({
      ...current,
      service_id: serviceId,
      duration_min: service ? String(service.duration_max ?? service.duration_min) : current.duration_min,
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (values.name.trim().length < 2) {
      return setStatus({ type: 'error', message: "Вкажіть ім'я клієнтки." })
    }
    const phone = values.phone.trim()
    if (phone && phone.length < 7) {
      return setStatus({ type: 'error', message: 'Телефон закороткий (мінімум 7 символів) або залиште поле порожнім.' })
    }
    setStatus({ type: 'saving' })
    try {
      await onCreate({
        name: values.name.trim(),
        phone: phone || null,
        email: values.email.trim() || null,
        service_id: values.service_id || null,
        visit_date: values.visit_date,
        start_time: values.start_time,
        duration_min: Number(values.duration_min),
        admin_note: values.admin_note.trim() || null,
        status: 'confirmed',
      })
    } catch (error) {
      setStatus({ type: 'error', message: errorMessage(error) })
    }
  }

  return (
    <form className="a-card a-stack manual-booking" onSubmit={handleSubmit}>
      <h2 className="a-section-title">Записати клієнтку</h2>
      <p className="a-muted manual-booking__hint">
        Для записів по телефону чи з Instagram. Запис одразу підтверджений і займає час у розкладі.
        Якщо візит виходить за робочі години, день сам отримає свій графік, а час між звичайними годинами
        і візитом закриється для запису з сайту (видно в «Розкладі»).
      </p>

      <div className="a-grid-2">
        <Field label="Ім'я">
          <input className="a-input" value={values.name} onChange={(e) => setField('name', e.target.value)} />
        </Field>
        <Field label="Телефон" hint="Необов'язково, не вигадуйте номер">
          <input
            type="tel"
            className="a-input"
            value={values.phone}
            onChange={(e) => setField('phone', e.target.value)}
          />
        </Field>
      </div>

      <div className="a-grid-2">
        <Field label="Email" hint="Необов'язково">
          <input
            type="email"
            className="a-input"
            value={values.email}
            onChange={(e) => setField('email', e.target.value)}
          />
        </Field>
        <Field label="Послуга">
          <select
            className="a-input"
            value={values.service_id}
            onChange={(e) => handleServiceChange(e.target.value)}
          >
            <option value="">Без послуги (вкажіть тривалість)</option>
            {services.map((service) => (
              <option key={service.id} value={service.id}>
                {adminText(service.title, service.id)} · {formatMinutes(service.duration_min)}
                {service.duration_max && ` - ${formatMinutes(service.duration_max)}`}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <div className="manual-booking__when">
        <Field label="День">
          <input
            type="date"
            className="a-input"
            required
            value={values.visit_date}
            onChange={(e) => setField('visit_date', e.target.value)}
          />
        </Field>
        <Field label="Початок">
          <input
            type="time"
            step={300}
            className="a-input"
            required
            value={values.start_time}
            onChange={(e) => setField('start_time', e.target.value)}
          />
        </Field>
        <Field label="Тривалість, хв" hint={formatMinutes(Number(values.duration_min))}>
          <input
            type="number"
            min={5}
            max={720}
            step={5}
            className="a-input"
            required
            value={values.duration_min}
            onChange={(e) => setField('duration_min', e.target.value)}
          />
        </Field>
      </div>

      <Field label="Нотатка" hint="Бачите лише ви">
        <textarea
          className="a-input"
          rows={2}
          value={values.admin_note}
          onChange={(e) => setField('admin_note', e.target.value)}
        />
      </Field>

      {status.type === 'error' && <p className="a-error">{status.message}</p>}

      <div className="a-row">
        <Button type="submit" disabled={status.type === 'saving'}>
          {status.type === 'saving' ? 'Зберігаю…' : 'Записати'}
        </Button>
        <Button variant="outline" onClick={onCancel}>
          Скасувати
        </Button>
      </div>
    </form>
  )
}
