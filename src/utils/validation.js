import { toInputDate } from './format'

const PHONE_RE = /^\+?[\d\s()-]{9,18}$/
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/**
 * Валідація форми запису. Повертає об'єкт { поле: кодПомилки }.
 * Коди перекладаються через t.booking.errors[код]. Порожній об'єкт - форма валідна.
 *
 * Email обов'язковий: на нього клієнт отримує підтвердження візиту.
 * availability - результат getDayAvailability() для обраної дати й послуги (опційно).
 */
export function validateBooking(values, availability) {
  const errors = {}

  if (values.name.trim().length < 2) errors.name = 'name'
  if (!PHONE_RE.test(values.phone.trim())) errors.phone = 'phone'
  if (!EMAIL_RE.test(values.email.trim())) errors.email = 'email'
  if (!values.service) errors.service = 'service'

  if (!values.date) {
    errors.date = 'dateRequired'
  } else if (values.date < toInputDate(1)) {
    errors.date = 'dateTooEarly'
  } else if (availability && !availability.isOpen) {
    errors.date = 'dayUnavailable'
  }

  if (!values.time) {
    errors.time = 'time'
  } else if (availability && !availability.freeTimes.includes(values.time)) {
    errors.time = 'slotUnavailable'
  }

  return errors
}
