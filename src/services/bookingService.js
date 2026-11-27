import { isSupabaseConfigured, supabase } from '../lib/supabase'

/**
 * Відправка заявки на візит. Пріоритет режимів:
 *
 * 1. Supabase підключено - заявка записується в таблицю bookings.
 *    Кінець візиту база рахує сама з тривалості послуги і перевіряє, що час вільний
 *    (тригер validate_new_booking); Database Webhook -> Edge Function notify-booking
 *    шле повідомлення в Telegram.
 * 2. Задано VITE_BOOKING_ENDPOINT - POST JSON на цю адресу (Formspree тощо).
 * 3. Нічого не задано (демо) - заявка зберігається в localStorage браузера.
 *
 * Помилки кидаються як BookingError з code: 'slotTaken' | 'failed'.
 */

const ENDPOINT = import.meta.env.VITE_BOOKING_ENDPOINT
const STORAGE_KEY = 'iryna:bookings'

export class BookingError extends Error {
  constructor(code, message) {
    super(message)
    this.code = code
  }
}

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

export async function submitBooking(values, lang) {
  const booking = {
    name: values.name.trim(),
    phone: values.phone.trim(),
    email: values.email.trim(),
    service: values.service,
    date: values.date,
    time: values.time,
    comment: values.comment.trim() || null,
    lang,
  }

  if (isSupabaseConfigured) {
    // insert без .select(): відвідувач не має права читати таблицю заявок.
    const { error } = await supabase.from('bookings').insert({
      name: booking.name,
      phone: booking.phone,
      email: booking.email,
      service_id: booking.service,
      visit_date: booking.date,
      start_time: booking.time,
      comment: booking.comment,
      lang: booking.lang,
    })
    if (error) {
      // SLOT_UNAVAILABLE - перевірка тригера prepare_booking;
      // 23P01 - exclusion constraint bookings_no_overlap (одночасний запис на той самий час)
      const isTaken = error.message?.includes('SLOT_UNAVAILABLE') || error.code === '23P01'
      throw new BookingError(isTaken ? 'slotTaken' : 'failed', error.message)
    }
    return booking
  }

  if (ENDPOINT) {
    const response = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ ...booking, createdAt: new Date().toISOString() }),
    })
    if (!response.ok) {
      throw new BookingError('failed', `Booking request failed with status ${response.status}`)
    }
    return booking
  }

  // Демо-режим: імітуємо мережеву затримку і зберігаємо локально.
  await delay(900)
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([...saved, { ...booking, createdAt: new Date().toISOString() }]),
    )
  } catch {
    // localStorage може бути недоступний (приватний режим) - для демо це не критично.
  }
  return booking
}
