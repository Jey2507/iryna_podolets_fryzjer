// Спільні типи й утиліти функції notify-booking.

export type Lang = 'pl' | 'uk' | 'en'
export type Status = 'new' | 'confirmed' | 'declined' | 'cancelled' | 'done'

export interface BookingRecord {
  id: string
  name: string
  phone: string | null
  email: string | null
  service_id: string | null
  service_title: Partial<Record<Lang, string>> | null
  visit_date: string
  start_time: string
  end_time: string
  duration_min: number
  comment: string | null
  lang: Lang | null
  status: Status
}

export interface WebhookPayload {
  type: 'INSERT' | 'UPDATE' | 'DELETE'
  table: string
  record: BookingRecord | null
  old_record: BookingRecord | null
}

export const env = (name: string) => Deno.env.get(name)?.trim() ?? ''

/**
 * Дані салону для листів. Дублюють src/data/site.js (функція деплоїться окремо від сайту
 * і не бачить його файлів): при зміні контактів оновити в обох місцях.
 */
export const SALON = {
  brand: 'Iryna Podolets',
  phone: '692 046 024',
  phoneHref: 'tel:+48692046024',
  address: 'ul. Paderewskiego 47/U1, Rzeszów',
  mapsHref: 'https://www.google.com/maps/search/?api=1&query=Paderewskiego+47%2FU1+Rzesz%C3%B3w',
  instagram: 'https://www.instagram.com/irena_podolets/',
}

export const escapeHtml = (value: string) =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')

/** '09:30:00' -> '09:30' */
export const shortTime = (time: string) => time.slice(0, 5)

const LOCALES: Record<Lang, string> = { pl: 'pl-PL', uk: 'uk-UA', en: 'en-GB' }

/** '2026-12-01' -> «wtorek, 1 grudnia 2026» мовою клієнтки. */
export function formatDate(isoDate: string, lang: Lang): string {
  const [year, month, day] = isoDate.split('-').map(Number)
  return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString(LOCALES[lang], {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

/** '2026-12-01' -> «1 grudnia» (для теми листа). */
export function formatShortDate(isoDate: string, lang: Lang): string {
  const [year, month, day] = isoDate.split('-').map(Number)
  return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString(LOCALES[lang], {
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  })
}

/** Назва послуги зі знімка в заявці потрібною мовою (з запасними варіантами). */
export const serviceTitle = (booking: BookingRecord, lang: Lang) =>
  booking.service_title?.[lang] || booking.service_title?.pl || booking.service_title?.uk || ''

export const bookingLang = (booking: BookingRecord): Lang =>
  booking.lang === 'uk' || booking.lang === 'en' ? booking.lang : 'pl'
