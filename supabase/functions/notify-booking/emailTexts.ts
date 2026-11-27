// Тексти листів клієнтці трьома мовами (мова - та, якою вона записувалась на сайті).
// Пишуться від першої особи, як і весь сайт.

import type { Lang } from './shared.ts'

/** Подія, про яку повідомляємо клієнтку. */
export type EmailKind = 'confirmed' | 'rescheduled' | 'declined' | 'cancelled'

interface Texts {
  greeting: (name: string) => string
  subject: Record<EmailKind, (date: string, time: string) => string>
  lead: Record<EmailKind, string>
  /** Підпис над деталями візиту */
  detailsTitle: Record<EmailKind, string>
  service: string
  date: string
  time: string
  address: string
  /** Абзац після деталей */
  outro: Record<EmailKind, string>
  bookAgain: string
  signature: string
  footer: string
}

export const EMAIL_TEXTS: Record<Lang, Texts> = {
  pl: {
    greeting: (name) => `Dzień dobry, ${name}!`,
    subject: {
      confirmed: (date, time) => `Wizyta potwierdzona: ${date}, ${time}`,
      rescheduled: (date, time) => `Nowy termin wizyty: ${date}, ${time}`,
      declined: (date) => `Termin ${date} jest niestety niedostępny`,
      cancelled: (date) => `Wizyta ${date} została odwołana`,
    },
    lead: {
      confirmed: 'Potwierdzam Twoją wizytę. Bardzo się cieszę i czekam na Ciebie!',
      rescheduled: 'Termin Twojej wizyty został zmieniony zgodnie z naszymi ustaleniami.',
      declined: 'Dziękuję za rezerwację. Niestety nie mogę przyjąć Cię w wybranym terminie.',
      cancelled: 'Twoja wizyta została odwołana.',
    },
    detailsTitle: {
      confirmed: 'Szczegóły wizyty',
      rescheduled: 'Nowy termin',
      declined: 'Wybrany termin',
      cancelled: 'Odwołana wizyta',
    },
    service: 'Usługa',
    date: 'Dzień',
    time: 'Godzina',
    address: 'Adres',
    outro: {
      confirmed:
        'Jeśli nie możesz przyjść, daj mi znać jak najwcześniej telefonicznie lub SMS-em, a przełożymy wizytę.',
      rescheduled: 'Jeśli nowy termin Ci nie pasuje, zadzwoń lub napisz SMS, a znajdziemy inny.',
      declined: 'Zadzwoń lub napisz, a razem znajdziemy dogodny termin. Możesz też wybrać nowy termin na stronie.',
      cancelled: 'Jeśli chcesz umówić nowy termin, zadzwoń, napisz lub zarezerwuj wizytę na stronie.',
    },
    bookAgain: 'Wybierz nowy termin',
    signature: 'Do zobaczenia!',
    footer: 'Ta wiadomość dotyczy wizyty zarezerwowanej na mojej stronie.',
  },

  uk: {
    greeting: (name) => `Вітаю, ${name}!`,
    subject: {
      confirmed: (date, time) => `Візит підтверджено: ${date}, ${time}`,
      rescheduled: (date, time) => `Новий час візиту: ${date}, ${time}`,
      declined: (date) => `На жаль, ${date} записатися не вийде`,
      cancelled: (date) => `Візит ${date} скасовано`,
    },
    lead: {
      confirmed: 'Підтверджую ваш візит. Дуже чекаю на вас!',
      rescheduled: 'Час вашого візиту змінено, як ми й домовлялися.',
      declined: 'Дякую за запис. На жаль, у вибраний час я не зможу вас прийняти.',
      cancelled: 'Ваш візит скасовано.',
    },
    detailsTitle: {
      confirmed: 'Деталі візиту',
      rescheduled: 'Новий час',
      declined: 'Вибраний час',
      cancelled: 'Скасований візит',
    },
    service: 'Послуга',
    date: 'День',
    time: 'Час',
    address: 'Адреса',
    outro: {
      confirmed:
        'Якщо не зможете прийти, повідомте мене якомога раніше дзвінком або SMS, і ми перенесемо візит.',
      rescheduled: 'Якщо новий час вам не підходить, зателефонуйте або напишіть SMS, і ми знайдемо інший.',
      declined: 'Зателефонуйте або напишіть, і ми разом підберемо зручний час. Або оберіть новий час на сайті.',
      cancelled: 'Якщо хочете записатися на інший час, зателефонуйте, напишіть або запишіться на сайті.',
    },
    bookAgain: 'Обрати новий час',
    signature: 'До зустрічі!',
    footer: 'Ви отримали цей лист, бо записалися на візит на моєму сайті.',
  },

  en: {
    greeting: (name) => `Hello, ${name}!`,
    subject: {
      confirmed: (date, time) => `Appointment confirmed: ${date}, ${time}`,
      rescheduled: (date, time) => `New appointment time: ${date}, ${time}`,
      declined: (date) => `Unfortunately ${date} is not available`,
      cancelled: (date) => `Your appointment on ${date} has been cancelled`,
    },
    lead: {
      confirmed: 'I am happy to confirm your appointment. Looking forward to seeing you!',
      rescheduled: 'Your appointment has been moved, as we agreed.',
      declined: 'Thank you for your booking. Unfortunately I cannot see you at the chosen time.',
      cancelled: 'Your appointment has been cancelled.',
    },
    detailsTitle: {
      confirmed: 'Appointment details',
      rescheduled: 'New time',
      declined: 'Chosen time',
      cancelled: 'Cancelled appointment',
    },
    service: 'Service',
    date: 'Day',
    time: 'Time',
    address: 'Address',
    outro: {
      confirmed:
        'If you cannot make it, please let me know as early as possible by phone or text, and we will reschedule.',
      rescheduled: 'If the new time does not suit you, call or text me and we will find another one.',
      declined: 'Call or text me and we will find a time that works for you. You can also pick a new time on the website.',
      cancelled: 'If you would like a new appointment, call, text or book on the website.',
    },
    bookAgain: 'Choose a new time',
    signature: 'See you soon!',
    footer: 'You are receiving this email because you booked an appointment on my website.',
  },
}
