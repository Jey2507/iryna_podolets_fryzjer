import { supabase, unwrap } from '../../lib/supabase'
import { ACTIVE_STATUSES } from '../adminConfig'

/** Усі заявки, найближчі візити - першими. */
export async function fetchBookings() {
  return unwrap(
    await supabase
      .from('bookings')
      .select('*')
      .order('visit_date', { ascending: true })
      .order('start_time', { ascending: true }),
  )
}

/** Активні візити в діапазоні дат (для календаря розкладу). */
export async function fetchBookingsInRange(fromDate, toDate) {
  return unwrap(
    await supabase
      .from('bookings')
      .select('id, name, phone, visit_date, start_time, end_time, duration_min, status, service_title')
      .gte('visit_date', fromDate)
      .lte('visit_date', toDate)
      .in('status', ACTIVE_STATUSES)
      .order('start_time'),
  )
}

/**
 * Ручний запис (дзвінок, Instagram). Адмін може записати поза робочими годинами,
 * без email і зі своєю тривалістю; від накладання візитів захищає база (23P01).
 */
export async function createBooking(row) {
  return unwrap(await supabase.from('bookings').insert(row).select().single())
}

export async function updateBooking(id, patch) {
  return unwrap(await supabase.from('bookings').update(patch).eq('id', id).select().single())
}

export async function deleteBooking(id) {
  unwrap(await supabase.from('bookings').delete().eq('id', id))
}

/**
 * Підписка на зміни в заявках (Realtime). Повертає функцію відписки.
 * Потрібно: таблиця bookings у публікації supabase_realtime (є в міграції).
 */
export function subscribeToBookings(onChange) {
  const channel = supabase
    .channel('admin-bookings')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'bookings' }, onChange)
    .subscribe()
  return () => {
    supabase.removeChannel(channel)
  }
}
