import Button from '../../components/Button/Button'
import useContent from '../../content/useContent'
import { PRIVACY_PATH } from '../../data/site'
import { localize } from '../../i18n/localize'
import useI18n from '../../i18n/useI18n'
import { formatDurationRange, formatPriceRange, toInputDate } from '../../utils/format'
import FormField from './FormField'

/** Форма запису. Уся логіка - в useBookingForm, тут лише розмітка. */
export default function BookingForm({ form }) {
  const { t, lang } = useI18n()
  const { services, serviceCategories } = useContent()
  const labels = t.booking.form
  const {
    values,
    errors: errorCodes,
    status,
    errorKind,
    availability,
    schedule,
    handleChange,
    handleBlur,
    handleSubmit,
  } = form
  const isSubmitting = status === 'submitting'
  const isDayClosed = Boolean(values.date) && !availability.isOpen
  // Послуги, згруповані за категоріями (порожні категорії не показуємо)
  const serviceGroups = serviceCategories
    .map((category) => ({
      category,
      items: services.filter((service) => service.category === category.id),
    }))
    .filter((group) => group.items.length > 0)

  // useBookingForm повертає коди помилок - перекладаємо їх тут.
  const errors = Object.fromEntries(
    Object.entries(errorCodes).map(([field, code]) => [field, t.booking.errors[code]]),
  )

  // Спільні атрибути для текстових полів.
  const fieldProps = (name) => ({
    id: `booking-${name}`,
    name,
    value: values[name],
    onChange: handleChange,
    onBlur: handleBlur,
    'aria-invalid': Boolean(errors[name]),
    'aria-describedby': errors[name] ? `booking-${name}-error` : undefined,
    className: 'field__input',
  })

  return (
    <form className="booking-form" onSubmit={handleSubmit} noValidate>
      <div className="booking-form__row">
        <FormField id="booking-name" label={labels.name} error={errors.name}>
          <input
            type="text"
            autoComplete="name"
            placeholder={labels.namePlaceholder}
            {...fieldProps('name')}
          />
        </FormField>

        <FormField id="booking-phone" label={labels.phone} error={errors.phone}>
          <input
            type="tel"
            autoComplete="tel"
            inputMode="tel"
            placeholder={labels.phonePlaceholder}
            {...fieldProps('phone')}
          />
        </FormField>
      </div>

      <FormField id="booking-email" label={labels.email} error={errors.email}>
        <input type="email" autoComplete="email" placeholder="you@email.com" {...fieldProps('email')} />
      </FormField>

      <div className="booking-form__row">
        <FormField id="booking-service" label={labels.service} error={errors.service}>
          <select {...fieldProps('service')}>
            <option value="" disabled>
              {labels.servicePlaceholder}
            </option>
            {serviceGroups.map(({ category, items }) => (
              <optgroup key={category.id} label={localize(category.label, lang)}>
                {items.map((service) => (
                  <option key={service.id} value={service.id}>
                    {localize(service.title, lang)} · {formatDurationRange(service.durationMin, service.durationMax, t)} ·{' '}
                    {service.priceFrom && !service.priceMax ? `${t.services.from} ` : ''}
                    {formatPriceRange(service.price, service.priceMax, lang)}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </FormField>

        <FormField id="booking-date" label={labels.date} error={errors.date}>
          <input
            type="date"
            min={toInputDate(1)}
            max={toInputDate(schedule.bookingWindowDays)}
            {...fieldProps('date')}
          />
        </FormField>
      </div>

      <fieldset
        className={`field booking-form__slots ${errors.time ? 'field--error' : ''}`}
        aria-describedby={errors.time ? 'booking-time-error' : undefined}
      >
        <legend className="field__label">{labels.time}</legend>
        {!values.date && <p className="booking-form__notice">{labels.pickDateFirst}</p>}
        <div className="slots">
          {availability.freeTimes.map((slot) => (
            <label key={slot} className="slot">
              <input
                type="radio"
                name="time"
                value={slot}
                checked={values.time === slot}
                onChange={handleChange}
                onBlur={handleBlur}
                className="slot__input"
              />
              <span className="slot__label">{slot}</span>
            </label>
          ))}
        </div>
        {isDayClosed && !errors.date && <p className="booking-form__notice">{labels.noSlots}</p>}
        {errors.time && (
          <p className="field__error" id="booking-time-error">
            {errors.time}
          </p>
        )}
      </fieldset>

      <FormField id="booking-comment" label={labels.comment} optionalLabel={labels.optional}>
        <textarea rows={4} placeholder={labels.commentPlaceholder} {...fieldProps('comment')} />
      </FormField>

      {status === 'error' && (
        <p className="booking-form__alert" role="alert">
          {errorKind === 'slotTaken' ? labels.slotTaken : labels.error}
        </p>
      )}

      <Button
        type="submit"
        size="lg"
        fullWidth
        icon={isSubmitting ? undefined : 'arrowRight'}
        disabled={isSubmitting}
      >
        {isSubmitting ? labels.submitting : labels.submit}
      </Button>

      <p className="booking-form__hint">
        {labels.hint.before}{' '}
        <a href={PRIVACY_PATH} target="_blank" rel="noreferrer">
          {labels.hint.link}
        </a>
        {labels.hint.after}
      </p>
    </form>
  )
}
