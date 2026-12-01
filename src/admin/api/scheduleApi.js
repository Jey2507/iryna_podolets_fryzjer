import { mapDayHours, mapSchedule } from '../../content/mappers'
import { supabase, unwrap } from '../../lib/supabase'

/** Налаштування розкладу у форматі сайту: { workingHours, slotStepMin, bookingWindowDays }. */
export async function fetchScheduleSettings() {
  return mapSchedule(unwrap(await supabase.from('schedule_settings').select('*').single()))
}

export async function saveScheduleSettings({ workingHours, slotStepMin, bookingWindowDays }) {
  // jsonb з ключами "1"…"7"; null - вихідний
  const working_hours = Object.fromEntries(
    Object.entries(workingHours).map(([day, hours]) => [String(day), hours ?? null]),
  )
  return mapSchedule(
    unwrap(
      await supabase
        .from('schedule_settings')
        .update({
          working_hours,
          slot_step_min: slotStepMin,
          booking_window_days: bookingWindowDays,
        })
        .eq('id', true)
        .select()
        .single(),
    ),
  )
}

/** Вихідні/відпустки/закриті години, що зачіпають діапазон дат. */
export async function fetchTimeOff(fromDate, toDate) {
  return unwrap(
    await supabase
      .from('time_off')
      .select('*')
      .lte('starts_on', toDate)
      .gte('ends_on', fromDate)
      .order('starts_on'),
  )
}

/**
 * Закрити час:
 *   * цілі дні: { startsOn, endsOn } (endsOn = startsOn - один день, більше - відпустка);
 *   * години в один день: { startsOn, startTime, endTime }.
 */
export async function addTimeOff({ startsOn, endsOn = startsOn, startTime = null, endTime = null, note = null }) {
  return unwrap(
    await supabase
      .from('time_off')
      .insert({
        starts_on: startsOn,
        ends_on: startTime ? startsOn : endsOn,
        start_time: startTime,
        end_time: endTime,
        note: note || null,
      })
      .select()
      .single(),
  )
}

export async function removeTimeOff(id) {
  unwrap(await supabase.from('time_off').delete().eq('id', id))
}

/** Індивідуальний графік днів у діапазоні дат: { "YYYY-MM-DD": { start, end } }. */
export async function fetchDayHours(fromDate, toDate) {
  return mapDayHours(
    unwrap(
      await supabase
        .from('day_hours')
        .select('day, start_time, end_time')
        .gte('day', fromDate)
        .lte('day', toDate),
    ),
  )
}

/** Поставити дню свої робочі години (замість тижневого графіка). */
export async function saveDayHours(day, start, end) {
  unwrap(
    await supabase
      .from('day_hours')
      .upsert({ day, start_time: start, end_time: end }, { onConflict: 'day' }),
  )
}

/** Повернути дню звичайний графік тижня. */
export async function removeDayHours(day) {
  unwrap(await supabase.from('day_hours').delete().eq('day', day))
}
