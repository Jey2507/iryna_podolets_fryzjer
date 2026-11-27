import { useCallback, useEffect, useMemo, useState } from 'react'
import { withViewTransition } from '../utils/viewTransition'
import { DEFAULT_LANGUAGE, LANGUAGE_STORAGE_KEY, isSupportedLanguage } from './config'
import { I18nContext } from './I18nContext'
import { dictionaries } from './locales'

/** Збережена мова з localStorage або мова за замовчуванням (польська). */
function getInitialLanguage() {
  try {
    const saved = localStorage.getItem(LANGUAGE_STORAGE_KEY)
    if (isSupportedLanguage(saved)) return saved
  } catch {
    // localStorage недоступний (приватний режим) - використовуємо мову за замовчуванням.
  }
  return DEFAULT_LANGUAGE
}

const defaultGetMeta = (t) => t.meta

/**
 * Дає всьому застосунку поточну мову та словник.
 * Також синхронізує <html lang>, <title>, meta description і зберігає вибір.
 *
 * getMeta(t) -> { title, description } - для окремих сторінок (напр. /privacy).
 * Має бути стабільною функцією (оголошеною поза компонентом).
 */
export default function LanguageProvider({ getMeta = defaultGetMeta, children }) {
  const [lang, setLang] = useState(getInitialLanguage)
  const t = dictionaries[lang]

  useEffect(() => {
    const meta = getMeta(t)
    document.documentElement.lang = lang
    document.title = meta.title
    document.querySelector('meta[name="description"]')?.setAttribute('content', meta.description)
    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, lang)
    } catch {
      // ігноруємо - мова просто не запам'ятається
    }
  }, [lang, t, getMeta])

  // Зміна мови з плавним кросфейдом сторінки.
  const changeLanguage = useCallback(
    (code) => {
      if (code === lang || !isSupportedLanguage(code)) return
      withViewTransition(() => setLang(code))
    },
    [lang],
  )

  const value = useMemo(() => ({ lang, setLang: changeLanguage, t }), [lang, changeLanguage, t])

  return <I18nContext value={value}>{children}</I18nContext>
}
