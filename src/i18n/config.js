/** Підтримувані мови. `intl` - локаль для Intl (ціни, дати). */
export const LANGUAGES = [
  { code: 'pl', label: 'PL', name: 'Polski', intl: 'pl-PL' },
  { code: 'uk', label: 'UA', name: 'Українська', intl: 'uk-UA' },
  { code: 'en', label: 'EN', name: 'English', intl: 'en-GB' },
]

/** Клієнтки в Польщі - польська за замовчуванням (і фолбек для localize). */
export const DEFAULT_LANGUAGE = 'pl'

/** Ключ localStorage, де зберігається обрана мова. */
export const LANGUAGE_STORAGE_KEY = 'iryna:lang'

export const isSupportedLanguage = (code) => LANGUAGES.some((language) => language.code === code)

export const getIntlLocale = (code) =>
  LANGUAGES.find((language) => language.code === code)?.intl ?? 'pl-PL'
