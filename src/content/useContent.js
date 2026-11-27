import { useContext } from 'react'
import { ContentContext } from './ContentContext'

/**
 * Динамічний контент сайту:
 *   const { serviceCategories, services, portfolio, testimonials, schedule, unavailable, refreshAvailability } = useContent()
 * Тексти в елементах - багатомовні поля, розгортати через localize(field, lang).
 */
export default function useContent() {
  const context = useContext(ContentContext)
  if (!context) throw new Error('useContent must be used inside <ContentProvider>')
  return context
}
