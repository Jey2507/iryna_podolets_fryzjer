// Повідомлення власниці в Telegram про нову заявку з сайту.

import { type BookingRecord, env, escapeHtml, formatDate, serviceTitle, shortTime } from './shared.ts'

const LANG_LABELS: Record<string, string> = { pl: '🇵🇱 PL', uk: '🇺🇦 UA', en: '🇬🇧 EN' }

function formatMinutes(minutes: number): string {
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  return [hours && `${hours} год`, rest && `${rest} хв`].filter(Boolean).join(' ')
}

function buildMessage(booking: BookingRecord): string {
  const service = serviceTitle(booking, 'uk')
  const lines = [
    '✂️ <b>Нова заявка на візит</b>',
    '',
    `👤 <b>${escapeHtml(booking.name)}</b>`,
    booking.phone ? `📞 ${escapeHtml(booking.phone)}` : null,
    booking.email ? `✉️ ${escapeHtml(booking.email)}` : null,
    '',
    `💇‍♀️ ${escapeHtml(service || 'Без послуги')}`,
    `📅 ${formatDate(booking.visit_date, 'uk')}`,
    `🕐 ${shortTime(booking.start_time)}-${shortTime(booking.end_time)} (${formatMinutes(booking.duration_min)})`,
    booking.lang ? `🌐 ${LANG_LABELS[booking.lang] ?? booking.lang}` : null,
    booking.comment ? `\n💬 ${escapeHtml(booking.comment)}` : null,
    '',
    'Час уже зайнятий для інших. Підтвердіть або відхиліть заявку в адмінці.',
  ]
  return lines.filter((line) => line !== null).join('\n')
}

/** Надсилає повідомлення. Без TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID нічого не робить. */
export async function notifyOwner(booking: BookingRecord): Promise<void> {
  const token = env('TELEGRAM_BOT_TOKEN')
  const chatId = env('TELEGRAM_CHAT_ID')
  if (!token || !chatId) {
    console.warn('Telegram is not configured, skipping')
    return
  }

  const siteUrl = env('SITE_URL').replace(/\/$/, '')
  const adminUrl = siteUrl ? `${siteUrl}/admin` : ''
  const text = buildMessage(booking)

  const send = (withButton: boolean) =>
    fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: 'HTML',
        disable_web_page_preview: true,
        reply_markup: withButton
          ? { inline_keyboard: [[{ text: 'Відкрити в адмінці', url: adminUrl }]] }
          : undefined,
      }),
    })

  let response = await send(Boolean(adminUrl))
  // Telegram відхиляє некоректні URL у кнопках (напр. localhost): тоді шлемо без кнопки,
  // щоб заявка точно не загубилась.
  if (!response.ok && adminUrl) {
    console.error('Telegram rejected the button, retrying without it', await response.text())
    response = await send(false)
  }
  if (!response.ok) {
    throw new Error(`Telegram ${response.status}: ${await response.text()}`)
  }
}
