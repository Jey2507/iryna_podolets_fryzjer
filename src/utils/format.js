import { getIntlLocale } from '../i18n/config'

/** 3500, 'en' -> "3,500 zł" */
export function formatPrice(value, lang) {
  return `${new Intl.NumberFormat(getIntlLocale(lang)).format(value)} zł`
}

/**
 * 90, t -> "1 godz. 30 min" (формат - функція t.services.duration(hours, minutes) у словнику).
 * Приймає t, а не lang, бо одиниці часу - це тексти інтерфейсу.
 */
export function formatDuration(minutes, t) {
  if (!minutes) return ''
  return t.services.duration(Math.floor(minutes / 60), minutes % 60)
}

/** "2026-11-14", 'uk' -> "14 листопада 2026 р." */
export function formatDate(isoDate, lang) {
  if (!isoDate) return ''
  const [year, month, day] = isoDate.split('-').map(Number)
  return new Date(year, month - 1, day).toLocaleDateString(getIntlLocale(lang), {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

/** Дата у форматі YYYY-MM-DD для <input type="date">, зсунута на `offsetDays` від сьогодні. */
export function toInputDate(offsetDays = 0) {
  const date = new Date()
  date.setDate(date.getDate() + offsetDays)
  const pad = (n) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}
