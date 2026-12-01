import { useState } from 'react'
import useContent from '../../content/useContent'
import { initialBookingValues } from '../../data/booking'
import useI18n from '../../i18n/useI18n'
import { submitBooking } from '../../services/bookingService'
import { getDayAvailability } from '../../utils/availability'
import { bookingDuration } from '../../utils/format'
import { validateBooking } from '../../utils/validation'
import { withViewTransition } from '../../utils/viewTransition'

/**
 * Стан і логіка форми запису.
 *
 * - Помилки рахуються з `values` на кожному рендері, а показуються лише для полів,
 *   які користувач уже «торкнувся» (blur) або після спроби відправки.
 * - Вільні години рахуються з розкладу (useContent) і ТРИВАЛОСТІ обраної послуги:
 *   неробочі дні, заблокований час і чужі записи недоступні (utils/availability.js).
 *   Зміна послуги або дати скидає обраний час, якщо він перестав бути вільним.
 * - `preset` приходить із секції Services: коли користувач тисне «Записатися»,
 *   послуга підставляється у форму.
 * - status: 'idle' | 'submitting' | 'success' | 'error'
 *   errorKind (при status === 'error'): 'slotTaken' | 'failed'
 */
export default function useBookingForm(preset) {
  const { lang } = useI18n()
  const { services, schedule, unavailable, refreshAvailability } = useContent()

  const [values, setValues] = useState(() => ({
    ...initialBookingValues,
    service: preset?.serviceId ?? '',
  }))
  const [touched, setTouched] = useState({})
  const [status, setStatus] = useState('idle')
  const [errorKind, setErrorKind] = useState(null)
  const [submittedBooking, setSubmittedBooking] = useState(null)
  const [prevPreset, setPrevPreset] = useState(preset)

  const durationOf = (serviceId) => bookingDuration(services.find((item) => item.id === serviceId))
  const availabilityFor = (state) =>
    getDayAvailability(state.date, schedule, unavailable, durationOf(state.service))

  /** Скидає обраний час, якщо для нової дати/послуги він перестав бути вільним. */
  const dropTimeIfTaken = (state) =>
    state.time && state.date && !availabilityFor(state).freeTimes.includes(state.time)
      ? { ...state, time: '' }
      : state

  // Оновлення стану під час рендеру при зміні пропса - рекомендований React-патерн
  // замість useEffect (https://react.dev/learn/you-might-not-need-an-effect).
  if (preset !== prevPreset) {
    setPrevPreset(preset)
    if (preset) {
      setValues((current) => dropTimeIfTaken({ ...current, service: preset.serviceId }))
      if (status === 'success') setStatus('idle')
    }
  }

  const availability = availabilityFor(values)
  const allErrors = validateBooking(values, availability)
  const errors = Object.fromEntries(
    Object.entries(allErrors).filter(([field]) => touched[field]),
  )

  const handleChange = (event) => {
    const { name, value } = event.target
    setValues((current) => {
      const next = { ...current, [name]: value }
      return name === 'date' || name === 'service' ? dropTimeIfTaken(next) : next
    })
    if (status === 'error') setStatus('idle')
  }

  const handleBlur = (event) => {
    const { name } = event.target
    setTouched((current) => ({ ...current, [name]: true }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const form = event.currentTarget

    const invalidFields = Object.keys(allErrors)
    if (invalidFields.length > 0) {
      setTouched(Object.fromEntries(Object.keys(values).map((field) => [field, true])))
      // Фокус на перше поле з помилкою. Для radio-групи namedItem повертає RadioNodeList.
      const firstInvalid = form.elements.namedItem(invalidFields[0])
      const focusTarget = firstInvalid instanceof RadioNodeList ? firstInvalid[0] : firstInvalid
      focusTarget?.focus()
      return
    }

    setStatus('submitting')
    try {
      const booking = await submitBooking(values, lang)
      // Форма -> екран «Дякую» з плавною зміною висоти картки.
      withViewTransition(() => {
        setSubmittedBooking(booking)
        setStatus('success')
      })
    } catch (error) {
      console.error(error)
      setErrorKind(error.code === 'slotTaken' ? 'slotTaken' : 'failed')
      setStatus('error')
      // Слот щойно зайняли - оновлюємо зайнятість, щоб він став недоступним у формі.
      if (error.code === 'slotTaken') refreshAvailability()
    }
  }

  const reset = () => {
    withViewTransition(() => {
      setValues(initialBookingValues)
      setTouched({})
      setSubmittedBooking(null)
      setErrorKind(null)
      setStatus('idle')
    })
  }

  return {
    values,
    errors,
    status,
    errorKind,
    availability,
    schedule,
    submittedBooking,
    handleChange,
    handleBlur,
    handleSubmit,
    reset,
  }
}
