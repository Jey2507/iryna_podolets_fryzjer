import { useCallback, useEffect, useMemo, useState } from 'react'
import { isSupabaseConfigured } from '../lib/supabase'
import { fetchSiteContent, fetchUnavailableIntervals } from '../services/contentService'
import { toInputDate } from '../utils/format'
import { ContentContext } from './ContentContext'
import { emptyContent, staticContent } from './staticContent'

/**
 * Динамічний контент сайту: прайс, портфоліо, відгуки, розклад і зайнятий час.
 *
 * - Supabase не підключено -> одразу статичний контент (src/data + словники).
 * - Підключено -> порожні списки, поки йде завантаження, потім дані з бази.
 *   Якщо база недоступна - фолбек на статичний контент, щоб сайт не був порожнім.
 */
export default function ContentProvider({ children }) {
  const [content, setContent] = useState(isSupabaseConfigured ? emptyContent : staticContent)
  const [isLoading, setIsLoading] = useState(isSupabaseConfigured)
  const [unavailable, setUnavailable] = useState({})

  useEffect(() => {
    if (!isSupabaseConfigured) return
    let cancelled = false

    fetchSiteContent()
      .then((data) => {
        if (!cancelled) setContent(data)
      })
      .catch((error) => {
        console.error('Failed to load content from Supabase, using static fallback', error)
        if (!cancelled) setContent(staticContent)
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  const windowDays = content.schedule.bookingWindowDays

  const refreshAvailability = useCallback(() => {
    if (!isSupabaseConfigured) return Promise.resolve()
    return fetchUnavailableIntervals(toInputDate(1), toInputDate(windowDays))
      .then(setUnavailable)
      .catch((error) => console.error('Failed to load availability', error))
  }, [windowDays])

  useEffect(() => {
    refreshAvailability()
  }, [refreshAvailability])

  const value = useMemo(
    () => ({ ...content, unavailable, isLoading, refreshAvailability }),
    [content, unavailable, isLoading, refreshAvailability],
  )

  return <ContentContext value={value}>{children}</ContentContext>
}
