import { PHOTOS_BUCKET, supabase } from '../lib/supabase'

/**
 * Перетворення рядків з бази у формат, який використовують компоненти сайту.
 * Багатомовні поля ({ en, pl, uk }) лишаються як є - їх розгортає localize().
 */

/** Фото з Storage (path) або зовнішнє посилання (url) -> { src } для <Photo />. */
export function resolvePhoto(path, url) {
  if (path && supabase) {
    return { src: supabase.storage.from(PHOTOS_BUCKET).getPublicUrl(path).data.publicUrl }
  }
  if (url) return { src: url }
  return null
}

export const mapServiceCategory = (row) => ({
  id: row.id,
  label: row.label,
})

export const mapService = (row) => ({
  id: row.id,
  category: row.category,
  price: row.price,
  priceFrom: row.price_from,
  priceMax: row.price_max,
  popular: row.popular,
  consultation: row.consultation_required ?? false,
  durationMin: row.duration_min,
  durationMax: row.duration_max,
  title: row.title,
  description: row.description,
})

export const mapPortfolioCategory = (row) => ({
  id: row.id,
  label: row.label,
})

export const mapPortfolioItem = (row) => ({
  id: row.id,
  category: row.category,
  shape: row.shape,
  title: row.title,
  photo: resolvePhoto(row.image_path, row.image_url),
})

export const mapTestimonial = (row) => ({
  id: row.id,
  rating: row.rating,
  name: row.name,
  session: row.session,
  text: row.text,
  avatar: resolvePhoto(row.avatar_path, row.avatar_url),
})

/** working_hours (jsonb { "1": { start, end } | null, … }) -> { 1: …, …, 7: … } */
export const mapSchedule = (row) => ({
  workingHours: Object.fromEntries(
    [1, 2, 3, 4, 5, 6, 7].map((day) => [day, row.working_hours?.[day] ?? null]),
  ),
  slotStepMin: row.slot_step_min,
  bookingWindowDays: row.booking_window_days,
})

/** Рядки day_hours ({ day, start_time, end_time }) -> { "YYYY-MM-DD": { start: "HH:MM", end: "HH:MM" } } */
export const mapDayHours = (rows) =>
  Object.fromEntries(
    rows.map((row) => [row.day, { start: row.start_time.slice(0, 5), end: row.end_time.slice(0, 5) }]),
  )

/**
 * Рядки get_unavailable_intervals ({ day, start_time, end_time }, null-час = увесь день)
 * -> { "YYYY-MM-DD": { allDay, busy: [{ start, end }] } }
 */
export function mapUnavailableIntervals(rows) {
  const result = {}
  for (const { day, start_time: start, end_time: end } of rows) {
    const entry = (result[day] ??= { allDay: false, busy: [] })
    if (start === null) entry.allDay = true
    else entry.busy.push({ start: start.slice(0, 5), end: end.slice(0, 5) })
  }
  return result
}
