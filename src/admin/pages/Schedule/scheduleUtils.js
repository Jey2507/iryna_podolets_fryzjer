import { fromMinutes, getWorkingHours, toMinutes } from '../../../utils/availability'
import { ACTIVE_STATUSES, shortTime } from '../../adminConfig'

/** Записи time_off, що зачіпають день "YYYY-MM-DD" (відпустка на кілька днів - на кожен її день). */
export const timeOffForDay = (day, timeOff) =>
  timeOff.filter((entry) => entry.starts_on <= day && day <= entry.ends_on)

/**
 * Усе про один день для календаря і панелі дня.
 * @returns {{
 *   hours: {start, end} | null,     // робочі години дня (індивідуальні або за графіком тижня)
 *   weekHours: {start, end} | null, // години за графіком тижня
 *   customHours: {start, end} | null, // індивідуальний графік цього дня (day_hours)
 *   dayOff: object | undefined,     // запис time_off на весь день (вихідний / відпустка)
 *   partialOff: object[],           // закриті години
 *   bookings: object[],             // активні візити цього дня
 *   isClosed: boolean,
 * }}
 */
export function describeDay(day, { settings, dayHours = {}, timeOff, bookings }) {
  const entries = timeOffForDay(day, timeOff)
  const hours = getWorkingHours(day, { ...settings, dayHours })
  const dayOff = entries.find((entry) => entry.start_time === null)
  return {
    hours,
    weekHours: getWorkingHours(day, { ...settings, dayHours: {} }),
    customHours: dayHours[day] ?? null,
    dayOff,
    partialOff: entries.filter((entry) => entry.start_time !== null),
    bookings: bookings.filter(
      (booking) => booking.visit_date === day && ACTIVE_STATUSES.includes(booking.status),
    ),
    isClosed: !hours || Boolean(dayOff),
  }
}

/**
 * Вільні проміжки робочого дня: робочі години мінус візити й закриті години.
 * @returns {{ start: "HH:MM", end: "HH:MM" }[]}
 */
export function freeWindows({ hours, dayOff, partialOff, bookings }) {
  if (!hours || dayOff) return []
  const busy = [
    ...partialOff.map((entry) => [entry.start_time, entry.end_time]),
    ...bookings.map((booking) => [booking.start_time, booking.end_time]),
  ]
    .map(([start, end]) => [toMinutes(shortTime(start)), toMinutes(shortTime(end))])
    .sort((a, b) => a[0] - b[0])

  const windows = []
  let cursor = toMinutes(hours.start)
  const close = toMinutes(hours.end)
  for (const [start, end] of busy) {
    if (start > cursor) windows.push([cursor, Math.min(start, close)])
    cursor = Math.max(cursor, end)
    if (cursor >= close) break
  }
  if (cursor < close) windows.push([cursor, close])

  return windows
    .filter(([start, end]) => end > start)
    .map(([start, end]) => ({ start: fromMinutes(start), end: fromMinutes(end) }))
}
