import { stockPhoto } from '../utils/image.js'

/**
 * Мовно-незалежні дані сайту. Усі тексти (ім'я, біографія, підписи) -
 * у словниках src/i18n/locales/*.js.
 *
 * Контакти й адреса - з візитки. ПЛЕЙСХОЛДЕРИ (замінити перед запуском):
 * фото, статистика, email, Facebook.
 */

/** Ім'я-бренд латиницею, як на флаєрах та в Instagram (українською в словнику: t.stylist.name). */
export const brand = 'Iryna Podolets'
/** Підпис під логотипом, як на флаєрах. Мовно-незалежний. */
export const brandTagline = 'Color Expert'

/** Фото перукарки. alt-тексти - у словниках (hero.photoAlt, about.portraitAlt…). */
export const photos = {
  hero: stockPhoto('1524504388940-b1c1722653e1', 1920),
  portrait: stockPhoto('1580618672591-eb180b1a973f', 900),
  about: stockPhoto('1522337360788-8b13dee7a37e', 700),
  education: stockPhoto('1519699047748-de8e457a634e', 900),
}

/** Цифри в секції About. Підписи - t.about.stats[id]. ПЛЕЙСХОЛДЕР: значення уточнити в клієнтки. */
export const stats = [
  { id: 'years', value: '10+' },
  { id: 'clients', value: '1000+' },
  { id: 'blonds', value: '500+' },
  { id: 'students', value: '50+' },
]

/** Контакти. Графік роботи - у словниках (t.contacts.workingHours). */
export const contacts = {
  phone: '692 046 024',
  phoneHref: 'tel:+48692046024',
  email: 'kontakt@example.com', // ПЛЕЙСХОЛДЕР
  address: 'ul. Paderewskiego 47/U1, Rzeszów',
  /** Звичайне посилання на Google Maps (не iframe: вбудована карта передавала б дані відвідувачів Google). */
  mapsHref: 'https://www.google.com/maps/search/?api=1&query=Paderewskiego+47%2FU1+Rzesz%C3%B3w',
}

export const socials = [
  { id: 'instagram', label: 'Instagram', href: 'https://www.instagram.com/irena_podolets/', icon: 'instagram' },
  // ПЛЕЙСХОЛДЕР: посилання на сторінку Facebook ще немає
  { id: 'facebook', label: 'Facebook', href: 'https://www.facebook.com/', icon: 'facebook' },
]

/**
 * Дані фірми (jednoosobowa działalność gospodarcza) для політики приватності та футера.
 * Мовно-незалежні: назва фірми, NIP і адреса реєстрації пишуться однаково всіма мовами.
 */
export const business = {
  name: 'FRYZJER KOLORYSTA IRYNA PODOLETS',
  nip: '517-045-47-31',
  // stałe miejsce wykonywania działalności з CEIDG. Адресу до doręczeń (домашню) НЕ публікувати.
  address: 'ul. Ignacego Paderewskiego 47/U1, 35-330 Rzeszów',
  postalCode: '35-330',
}

/** Сторінка політики конфіденційності. Дату оновлювати при кожній зміні тексту політики. */
export const PRIVACY_PATH = '/privacy'
export const privacyUpdated = '2026-11-27'

/** Пункти меню = id секцій. Назви - t.nav.links[id]. */
export const navSectionIds = ['about', 'services', 'portfolio', 'education', 'faq']
