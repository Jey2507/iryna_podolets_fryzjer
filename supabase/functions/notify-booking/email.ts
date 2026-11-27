// Лист клієнтці через Resend (https://resend.com). Темний лист у стилі сайту:
// таблична верстка й інлайн-стилі, бо поштові клієнти не підтримують звичайний CSS.

import { type EmailKind, EMAIL_TEXTS } from './emailTexts.ts'
import {
  type BookingRecord,
  bookingLang,
  env,
  escapeHtml,
  formatDate,
  formatShortDate,
  SALON,
  serviceTitle,
  shortTime,
} from './shared.ts'

const C = {
  bg: '#0a0909',
  card: '#151412',
  line: '#35312b',
  text: '#f1ebe0',
  muted: '#a79f92',
  gold: '#c9a45c',
}
const SERIF = "'Cormorant Garamond', Georgia, 'Times New Roman', serif"
const SANS = "Manrope, 'Segoe UI', Arial, sans-serif"

interface Built {
  subject: string
  html: string
  text: string
}

export function buildEmail(kind: EmailKind, booking: BookingRecord): Built {
  const lang = bookingLang(booking)
  const t = EMAIL_TEXTS[lang]
  const date = formatDate(booking.visit_date, lang)
  const time = shortTime(booking.start_time)
  const subject = t.subject[kind](formatShortDate(booking.visit_date, lang), time)
  const service = serviceTitle(booking, lang)
  const siteUrl = env('SITE_URL').replace(/\/$/, '')
  const showBookAgain = (kind === 'declined' || kind === 'cancelled') && siteUrl

  const details: [string, string, string?][] = [
    ...(service ? [[t.service, service] as [string, string]] : []),
    [t.date, date],
    [t.time, time],
    ...(kind === 'declined' || kind === 'cancelled'
      ? []
      : [[t.address, SALON.address, SALON.mapsHref] as [string, string, string]]),
  ]

  const rows = details
    .map(
      ([label, value, href]) => `
        <tr>
          <td style="padding:6px 0;color:${C.muted};font:13px/1.5 ${SANS};width:90px;vertical-align:top">${escapeHtml(label)}</td>
          <td style="padding:6px 0;color:${C.text};font:15px/1.5 ${SANS}">${
            href
              ? `<a href="${escapeHtml(href)}" style="color:${C.text};text-decoration:underline">${escapeHtml(value)}</a>`
              : escapeHtml(value)
          }</td>
        </tr>`,
    )
    .join('')

  const button = showBookAgain
    ? `<tr><td style="padding:8px 32px 8px">
         <a href="${escapeHtml(siteUrl)}/#booking" style="display:inline-block;background:${C.gold};color:#14120f;font:600 14px/1 ${SANS};padding:14px 24px;border-radius:2px;text-decoration:none">${escapeHtml(t.bookAgain)}</a>
       </td></tr>`
    : ''

  const html = `<!doctype html>
<html lang="${lang}">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="dark"><title>${escapeHtml(subject)}</title></head>
<body style="margin:0;padding:0;background:${C.bg}">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.bg}">
  <tr><td align="center" style="padding:32px 16px">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:${C.card};border:1px solid ${C.line}">
      <tr><td style="padding:32px 32px 8px;text-align:center;border-bottom:1px solid ${C.line}">
        <div style="color:${C.gold};font:500 28px/1.2 ${SERIF};letter-spacing:.02em">${SALON.brand}</div>
        <div style="color:${C.muted};font:11px/2 ${SANS};letter-spacing:.3em;text-transform:uppercase;padding-bottom:20px">Color Expert · Rzeszów</div>
      </td></tr>
      <tr><td style="padding:28px 32px 4px">
        <p style="margin:0 0 12px;color:${C.text};font:500 24px/1.3 ${SERIF}">${escapeHtml(t.greeting(booking.name))}</p>
        <p style="margin:0;color:${C.text};font:15px/1.6 ${SANS}">${escapeHtml(t.lead[kind])}</p>
      </td></tr>
      <tr><td style="padding:20px 32px 8px">
        <div style="color:${C.gold};font:600 11px/1.5 ${SANS};letter-spacing:.2em;text-transform:uppercase;padding-bottom:6px">${escapeHtml(t.detailsTitle[kind])}</div>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid ${C.line};border-bottom:1px solid ${C.line}">${rows}</table>
      </td></tr>
      <tr><td style="padding:16px 32px 8px">
        <p style="margin:0;color:${C.text};font:15px/1.6 ${SANS}">${escapeHtml(t.outro[kind])}</p>
      </td></tr>
      ${button}
      <tr><td style="padding:20px 32px 32px">
        <p style="margin:0 0 4px;color:${C.gold};font:italic 22px/1.3 ${SERIF}">${escapeHtml(t.signature)}</p>
        <p style="margin:0;color:${C.text};font:15px/1.6 ${SANS}">${SALON.brand}</p>
        <p style="margin:8px 0 0;font:14px/1.6 ${SANS}">
          <a href="${SALON.phoneHref}" style="color:${C.gold};text-decoration:none">${SALON.phone}</a>
          <span style="color:${C.muted}"> · </span>
          <a href="${SALON.instagram}" style="color:${C.gold};text-decoration:none">Instagram</a>
        </p>
      </td></tr>
    </table>
    <p style="max-width:560px;margin:16px auto 0;color:${C.muted};font:12px/1.5 ${SANS}">${escapeHtml(t.footer)}</p>
  </td></tr>
</table>
</body>
</html>`

  const text = [
    t.greeting(booking.name),
    '',
    t.lead[kind],
    '',
    `${t.detailsTitle[kind]}:`,
    ...details.map(([label, value]) => `${label}: ${value}`),
    '',
    t.outro[kind],
    showBookAgain ? `${t.bookAgain}: ${siteUrl}/#booking` : null,
    '',
    t.signature,
    SALON.brand,
    `${SALON.phone} · ${SALON.instagram}`,
    '',
    t.footer,
  ]
    .filter((line) => line !== null)
    .join('\n')

  return { subject, html, text }
}

/**
 * Надсилає лист. Без RESEND_API_KEY / EMAIL_FROM (наприклад, поки немає домену)
 * або без email у заявці нічого не робить.
 */
export async function sendClientEmail(kind: EmailKind, booking: BookingRecord): Promise<void> {
  const apiKey = env('RESEND_API_KEY')
  const from = env('EMAIL_FROM')
  if (!apiKey || !from) {
    console.warn('Email is not configured, skipping', kind)
    return
  }
  if (!booking.email) return

  const { subject, html, text } = buildEmail(kind, booking)
  const replyTo = env('EMAIL_REPLY_TO')

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from,
      to: [booking.email],
      subject,
      html,
      text,
      ...(replyTo ? { reply_to: replyTo } : {}),
    }),
  })
  if (!response.ok) {
    throw new Error(`Resend ${response.status}: ${await response.text()}`)
  }
}
