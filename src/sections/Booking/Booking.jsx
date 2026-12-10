import Icon from '../../components/Icon/Icon'
import Reveal from '../../components/Reveal/Reveal'
import SectionHeading from '../../components/SectionHeading/SectionHeading'
import useContent from '../../content/useContent'
import { contacts, socials } from '../../data/site'
import useI18n from '../../i18n/useI18n'
import { formatWorkingHours } from '../../utils/format'
import BookingForm from './BookingForm'
import BookingSuccess from './BookingSuccess'
import useBookingForm from './useBookingForm'
import './Booking.css'

/**
 * Секція запису на фотосесію.
 * preset - { serviceId } з секції Services (див. App.jsx).
 */
export default function Booking({ preset }) {
  const { t } = useI18n()
  const form = useBookingForm(preset)
  const { schedule, isLoading } = useContent()
  // Графік тижня з бази (адмінка «Розклад»). Поки йде завантаження, не показуємо
  // розклад за замовчуванням, щоб рядок не «перескакував» на справжній.
  const workingHours = isLoading ? '' : formatWorkingHours(schedule.workingHours, t.contacts.days)

  return (
    <section className="section section--alt booking" id="booking" aria-labelledby="booking-title">
      <div className="container booking__grid">
        <div className="booking__info">
          <SectionHeading
            id="booking-title"
            eyebrow={t.booking.eyebrow}
            title={t.booking.title}
            text={t.booking.text}
          />

          <Reveal as="ul" className="booking__contacts">
            <li>
              <Icon name="phone" />
              <a href={contacts.phoneHref}>{contacts.phone}</a>
            </li>
            <li>
              <Icon name="mail" />
              <a href={`mailto:${contacts.email}`}>{contacts.email}</a>
            </li>
            <li>
              <Icon name="mapPin" />
              <a href={contacts.mapsHref} target="_blank" rel="noreferrer">
                {contacts.address}
              </a>
            </li>
            {(isLoading || workingHours) && (
              <li>
                <Icon name="clock" />
                <span>{workingHours}</span>
              </li>
            )}
          </Reveal>

          <Reveal className="booking__socials">
            <p>{t.booking.writeDirectly}</p>
            <div>
              {socials.map((social) => (
                <a
                  key={social.id}
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  className="booking__social"
                >
                  <Icon name={social.icon} size={18} />
                  {social.label}
                </a>
              ))}
            </div>
          </Reveal>
        </div>

        <Reveal className="booking__card">
          {form.status === 'success' ? (
            <BookingSuccess booking={form.submittedBooking} onReset={form.reset} />
          ) : (
            <BookingForm form={form} />
          )}
        </Reveal>
      </div>
    </section>
  )
}
