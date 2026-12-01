/**
 * Розрахунок вільного часу для запису (модель «інтервали»).
 *
 * - schedule: { workingHours: { [isoWeekday]: { start, end } | null }, slotStepMin, bookingWindowDays,
 *              dayHours?: { "YYYY-MM-DD": { start, end } } (індивідуальний графік окремих дат) }
 * - unavailable: { "YYYY-MM-DD": { allDay: boolean, busy: [{ start: "HH:MM", end: "HH:MM" }] } }
 *   (з RPC get_unavailable_intervals: зайняті записи + заблокований час, без персональних даних)
 * - durationMin: тривалість обраної послуги
 *
 * Початок `t` вільний, якщо [t, t + duration) повністю в робочих годинах
 * і не перетинається з жодним зайнятим проміжком. Межі не перетинаються:
 * запис 10:00-11:00 і наступний з 11:00 - ок.
 */

/** "09:30" -> 570 */
export const toMinutes = (time) => {
  const [hours, minutes] = time.split(':').map(Number)
  return hours * 60 + minutes
}

/** 570 -> "09:30" */
export const fromMinutes = (total) =>
  `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`

/** ISO-день тижня (1 = пн … 7 = нд) для дати "YYYY-MM-DD". */
export function isoWeekday(isoDate) {
  const [year, month, day] = isoDate.split('-').map(Number)
  const weekday = new Date(year, month - 1, day).getDay()
  return weekday === 0 ? 7 : weekday
}

/**
 * Робочі години дня або null, якщо вихідний.
 * Індивідуальний графік дати (schedule.dayHours, таблиця day_hours) має пріоритет над тижневим,
 * так само як у prepare_booking() у базі.
 */
export const getWorkingHours = (isoDate, schedule) =>
  schedule.dayHours?.[isoDate] ?? schedule.workingHours[isoWeekday(isoDate)] ?? null

/** Чи перетинаються [aStart, aEnd) і [bStart, bEnd) (у хвилинах). */
const overlaps = (aStart, aEnd, bStart, bEnd) => aStart < bEnd && bStart < aEnd

/**
 * Доступність дня для послуги заданої тривалості.
 * Без обраної послуги рахуємо з мінімальною тривалістю (один крок сітки).
 *
 * @returns {{ isOpen: boolean, freeTimes: string[] }}
 *   isOpen - чи є в цей день хоч один вільний початок; freeTimes - ці початки по порядку.
 */
export function getDayAvailability(isoDate, schedule, unavailable, durationMin) {
  if (!isoDate) return { isOpen: true, freeTimes: [] }

  const hours = getWorkingHours(isoDate, schedule)
  const entry = unavailable[isoDate]
  if (!hours || entry?.allDay) return { isOpen: false, freeTimes: [] }

  const duration = durationMin || schedule.slotStepMin
  const dayStart = toMinutes(hours.start)
  const dayEnd = toMinutes(hours.end)
  const busy = (entry?.busy ?? []).map(({ start, end }) => [toMinutes(start), toMinutes(end)])

  const freeTimes = []
  for (let start = dayStart; start + duration <= dayEnd; start += schedule.slotStepMin) {
    const end = start + duration
    if (!busy.some(([busyStart, busyEnd]) => overlaps(start, end, busyStart, busyEnd))) {
      freeTimes.push(fromMinutes(start))
    }
  }

  return { isOpen: freeTimes.length > 0, freeTimes }
}
