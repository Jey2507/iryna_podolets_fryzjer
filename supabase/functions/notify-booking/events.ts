// Що робити з подією вебхука: чисті правила без мережі (легко перевірити).

import type { EmailKind } from './emailTexts.ts'
import type { BookingRecord, WebhookPayload } from './shared.ts'

export interface Actions {
  /** Повідомити власницю в Telegram (лише нова заявка з сайту). */
  telegram: boolean
  /** Який лист надіслати клієнтці, якщо треба. */
  email: EmailKind | null
}

const NOTHING: Actions = { telegram: false, email: null }

const timeChanged = (a: BookingRecord, b: BookingRecord) =>
  a.visit_date !== b.visit_date || a.start_time !== b.start_time

/**
 * INSERT new        -> Telegram (заявка з сайту; лист клієнтці прийде після підтвердження)
 * INSERT confirmed  -> лист «підтверджено» (Ірина записала клієнтку сама і вказала email)
 * new -> confirmed  -> лист «підтверджено»
 * new -> declined   -> лист «час недоступний»
 * confirmed -> cancelled                -> лист «скасовано»
 * new/confirmed, змінились день чи час  -> лист «новий час» (для new - лише разом із підтвердженням)
 * Решта змін (нотатки, «візит відбувся», тривалість) нічого не надсилає.
 */
export function decideActions(payload: WebhookPayload): Actions {
  if (payload.table !== 'bookings' || !payload.record) return NOTHING
  const booking = payload.record

  if (payload.type === 'INSERT') {
    if (booking.status === 'new') return { telegram: true, email: null }
    if (booking.status === 'confirmed') return { telegram: false, email: 'confirmed' }
    return NOTHING
  }

  if (payload.type !== 'UPDATE' || !payload.old_record) return NOTHING
  const old = payload.old_record

  if (old.status !== booking.status) {
    if (booking.status === 'confirmed' && old.status === 'new') return { telegram: false, email: 'confirmed' }
    if (booking.status === 'declined' && old.status === 'new') return { telegram: false, email: 'declined' }
    if (booking.status === 'cancelled' && old.status === 'confirmed') return { telegram: false, email: 'cancelled' }
    return NOTHING
  }

  if (booking.status === 'confirmed' && timeChanged(old, booking)) {
    return { telegram: false, email: 'rescheduled' }
  }
  return NOTHING
}
