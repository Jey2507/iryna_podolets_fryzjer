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

/** 450, 600, 'pl' -> "450-600 zł"; без верхньої межі - звичайна ціна. */
export function formatPriceRange(min, max, lang) {
  if (!max || max <= min) return formatPrice(min, lang)
  const number = new Intl.NumberFormat(getIntlLocale(lang))
  return `${number.format(min)}-${number.format(max)} zł`
}

/**
 * Діапазон тривалості: 180, 240 -> "3-4 godz."; 30, 45 -> "30-45 min";
 * змішані -> "1 godz. 30 min - 2 godz.". Без верхньої межі - звичайна тривалість.
 */
export function formatDurationRange(min, max, t) {
  if (!max || max <= min) return formatDuration(min, t)
  if (min % 60 === 0 && max % 60 === 0) return t.services.duration(`${min / 60}-${max / 60}`, 0)
  if (max < 60) return t.services.duration(0, `${min}-${max}`)
  return `${formatDuration(min, t)} - ${formatDuration(max, t)}`
}

/** Скільки запис займає в розкладі: верхня межа діапазону (як prepare_booking у базі). */
export const bookingDuration = (service) => service?.durationMax || service?.durationMin

/** "09:00" -> "9:00" */
const shortHour = (time) => time.replace(/^0(\d)/, '$1')

/**
 * Графік тижня одним рядком: сусідні дні з однаковими годинами зливаються в діапазон.
 * { 1: null, 2: { start: '09:00', end: '18:00' }, …, 6: { start: '09:00', end: '14:00' } }, t.contacts.days
 *   -> "Wt-Pt 9:00-18:00, Sob 9:00-14:00". Вихідні (null) пропускаються; усі вихідні -> "".
 * days - короткі назви днів, від понеділка (індекс 0) до неділі (індекс 6).
 */
export function formatWorkingHours(workingHours, days) {
  const groups = []
  for (let day = 1; day <= 7; day += 1) {
    const hours = workingHours?.[day]
    if (!hours) continue
    const last = groups.at(-1)
    if (last && last.to === day - 1 && last.start === hours.start && last.end === hours.end) {
      last.to = day
    } else {
      groups.push({ from: day, to: day, start: hours.start, end: hours.end })
    }
  }
  return groups
    .map(({ from, to, start, end }) => {
      const range = from === to ? days[from - 1] : `${days[from - 1]}-${days[to - 1]}`
      return `${range} ${shortHour(start)}-${shortHour(end)}`
    })
    .join(', ')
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
