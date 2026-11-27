const pad = (n) => String(n).padStart(2, '0')

/** Date -> "YYYY-MM-DD" (локальний час, без зсуву UTC). */
export const toISODate = (date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`

/** Перший і останній день місяця у форматі "YYYY-MM-DD". */
export function monthRange(monthStart) {
  const year = monthStart.getFullYear()
  const month = monthStart.getMonth()
  return {
    from: toISODate(new Date(year, month, 1)),
    to: toISODate(new Date(year, month + 1, 0)),
  }
}

/** Клітинки календаря: null - порожні перед 1-м числом (тиждень з понеділка). */
export function buildMonthCells(monthStart) {
  const year = monthStart.getFullYear()
  const month = monthStart.getMonth()
  const firstWeekday = (new Date(year, month, 1).getDay() + 6) % 7 // 0 = пн
  const daysInMonth = new Date(year, month + 1, 0).getDate()

  return [
    ...Array.from({ length: firstWeekday }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => toISODate(new Date(year, month, i + 1))),
  ]
}
