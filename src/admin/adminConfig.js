/** Довідники та хелпери адмінки (інтерфейс адмінки - лише українською). */

/**
 * Мови контенту в редакторах. Порядок = порядок вкладок.
 * Польська - основна мова сайту (і фолбек localize), тому вона перша й обов'язкова.
 */
export const CONTENT_LANGS = [
  { code: 'pl', label: 'PL' },
  { code: 'uk', label: 'UA' },
  { code: 'en', label: 'EN' },
]

export const MAIN_LANG = 'pl'

export const emptyLocalized = () => ({ pl: '', uk: '', en: '' })

/** Мови, для яких поле не заповнене (для позначки на вкладках). */
export function missingLangs(...fields) {
  return CONTENT_LANGS.map(({ code }) => code).filter((code) =>
    fields.some((field) => {
      const value = field?.[code]
      return !value || (Array.isArray(value) && value.length === 0)
    }),
  )
}

/** Текст багатомовного поля для адмінки: українською, якщо є, інакше польською / англійською. */
export const adminText = (field, fallback = '-') =>
  field?.uk || field?.pl || field?.en || fallback

/** Назва категорії (прайсу чи портфоліо) для адмінки. */
export const categoryLabel = (category) => adminText(category?.label, category?.id ?? '-')

export const BOOKING_STATUSES = {
  new: { label: 'Нова', tone: 'accent' },
  confirmed: { label: 'Підтверджена', tone: 'success' },
  done: { label: 'Візит відбувся', tone: 'dark' },
  declined: { label: 'Відхилена', tone: 'muted' },
  cancelled: { label: 'Скасована', tone: 'muted' },
}

/** Статуси, що займають час у розкладі (як у базі: bookings_no_overlap). */
export const ACTIVE_STATUSES = ['new', 'confirmed', 'done']

export const PORTFOLIO_SHAPES = [
  { id: 'square', label: 'Квадрат' },
  { id: 'tall', label: 'Висока' },
  { id: 'wide', label: 'Широка' },
]

export const WEEKDAYS = [
  { iso: 1, short: 'Пн', long: 'Понеділок' },
  { iso: 2, short: 'Вт', long: 'Вівторок' },
  { iso: 3, short: 'Ср', long: 'Середа' },
  { iso: 4, short: 'Чт', long: 'Четвер' },
  { iso: 5, short: 'Пт', long: "П'ятниця" },
  { iso: 6, short: 'Сб', long: 'Субота' },
  { iso: 7, short: 'Нд', long: 'Неділя' },
]

/** Допустимі кроки сітки запису (як CHECK у schedule_settings.slot_step_min). */
export const SLOT_STEPS = [15, 20, 30, 60]

/** Українська множина: plural(2, ['послуга', 'послуги', 'послуг']) -> "2 послуги" */
export function plural(count, [one, few, many]) {
  const mod10 = count % 10
  const mod100 = count % 100
  const word =
    mod10 === 1 && mod100 !== 11
      ? one
      : mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)
        ? few
        : many
  return `${count} ${word}`
}

/** "09:00:00" (time з бази) -> "09:00" */
export const shortTime = (time) => (time ? time.slice(0, 5) : '')

/** 90 -> "1 год 30 хв" */
export function formatMinutes(minutes) {
  if (!minutes) return ''
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  return [hours && `${hours} год`, rest && `${rest} хв`].filter(Boolean).join(' ')
}

/** "2026-11-14" -> "сб, 14 листопада 2026" */
export function formatAdminDate(isoDate, options = {}) {
  const [year, month, day] = isoDate.split('-').map(Number)
  return new Date(year, month - 1, day).toLocaleDateString('uk-UA', {
    weekday: 'short',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    ...options,
  })
}

/** ISO timestamp -> "14.11, 18:05" */
export function formatAdminDateTime(timestamp) {
  return new Date(timestamp).toLocaleString('uk-UA', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

/** Повідомлення помилки Supabase/JS українською, наскільки можливо. */
export function errorMessage(error) {
  if (!error) return ''
  const message = error.message ?? ''
  // bookings_no_overlap: візити, що займають час, не можуть перетинатися
  if (error.code === '23P01') return 'Цей час перетинається з іншим візитом. Оберіть інший час.'
  if (error.code === '23505') return 'Такий запис уже існує (напр. ID зайнятий).'
  // 23001 - ON DELETE RESTRICT (категорія, в якій є записи); 23503 - інші порушення зовнішнього ключа
  if (error.code === '23001' || error.code === '23503') {
    return 'Запис використовується в іншому місці (напр. у категорії ще є послуги чи фото).'
  }
  if (error.code === '23514') return 'Значення не пройшли перевірку (напр. візит переходить через північ).'
  if (message.includes('SERVICE_INVALID')) return 'Оберіть послугу або вкажіть тривалість.'
  if (error.code === 'PGRST205' || error.code === '42P01') {
    return 'Таблицю не знайдено. Виконайте міграцію з папки supabase/migrations у SQL Editor.'
  }
  if (error.code === '42501') return 'Немає прав на цю дію. Перевірте, що ваш акаунт доданий в admins.'
  return message || 'Щось пішло не так. Спробуйте ще раз.'
}
