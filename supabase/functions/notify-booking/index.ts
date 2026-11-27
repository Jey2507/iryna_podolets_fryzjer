// =============================================================================
// notify-booking: сповіщення про заявки.
//   * нова заявка з сайту -> повідомлення Ірині в Telegram;
//   * Ірина підтвердила / перенесла / відхилила / скасувала візит -> лист клієнтці
//     її мовою (правила - events.ts, тексти - emailTexts.ts).
//
// Викликається Database Webhook'ом Supabase на INSERT і UPDATE у public.bookings
// (налаштування - docs/SETUP.md). Захищена спільним секретом у заголовку
// `x-webhook-secret`, тому деплоїться з --no-verify-jwt.
//
// Secrets (Edge Functions -> Secrets або `supabase secrets set`):
//   WEBHOOK_SECRET      довгий випадковий рядок, той самий, що в заголовку вебхука (обов'язково)
//   TELEGRAM_BOT_TOKEN  токен від @BotFather
//   TELEGRAM_CHAT_ID    id чату Ірини
//   RESEND_API_KEY      ключ Resend (листи клієнткам); без нього листи не надсилаються
//   EMAIL_FROM          напр. `Irena Podolets <wizyty@domena.pl>` (адреса на підтвердженому домені)
//   EMAIL_REPLY_TO      (опційно) куди підуть відповіді клієнток
//   SITE_URL            (опційно) https://domena.pl - кнопки «Відкрити в адмінці» й «Обрати новий час»
// Кожна частина вмикається своїми ключами: Telegram і email працюють незалежно.
// =============================================================================

import { sendClientEmail } from './email.ts'
import { decideActions } from './events.ts'
import { env, type WebhookPayload } from './shared.ts'
import { notifyOwner } from './telegram.ts'

Deno.serve(async (request) => {
  if (request.method !== 'POST') {
    return new Response('Method not allowed', { status: 405 })
  }

  const secret = env('WEBHOOK_SECRET')
  if (!secret || request.headers.get('x-webhook-secret') !== secret) {
    return new Response('Unauthorized', { status: 401 })
  }

  const payload: WebhookPayload = await request.json()
  const actions = decideActions(payload)
  if (!actions.telegram && !actions.email) {
    return new Response('Nothing to send', { status: 200 })
  }

  const booking = payload.record!
  const tasks: Promise<void>[] = []
  if (actions.telegram) tasks.push(notifyOwner(booking))
  if (actions.email) tasks.push(sendClientEmail(actions.email, booking))

  // Одна невдача (напр. Resend) не повинна зупиняти іншу (Telegram).
  const failures = (await Promise.allSettled(tasks)).filter(
    (result): result is PromiseRejectedResult => result.status === 'rejected',
  )
  if (failures.length > 0) {
    failures.forEach((failure) => console.error(String(failure.reason)))
    return new Response('Some notifications failed, see logs', { status: 502 })
  }
  return new Response('OK', { status: 200 })
})
