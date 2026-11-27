import { Suspense, lazy } from 'react'
import App from './App.jsx'
import ContentProvider from './content/ContentProvider'
import LanguageProvider from './i18n/LanguageProvider'

// Адмінка вантажиться окремим чанком лише на /admin - відвідувачі її не завантажують.
const AdminApp = lazy(() => import('./admin/AdminApp'))
const PrivacyPage = lazy(() => import('./pages/Privacy/PrivacyPage'))

const getPrivacyMeta = (t) => t.privacy.meta

/**
 * Вибір застосунку за адресою:
 *   /admin   -> адмінка
 *   /privacy -> політика конфіденційності
 *   інше     -> лендінг
 * Нові маршрути також додати у vercel.json та public/_redirects.
 */
export default function Root() {
  const path = window.location.pathname

  if (/^\/admin(\/|$)/.test(path)) {
    return (
      <Suspense fallback={null}>
        <AdminApp />
      </Suspense>
    )
  }

  if (/^\/privacy\/?$/.test(path)) {
    return (
      <LanguageProvider getMeta={getPrivacyMeta}>
        <Suspense fallback={null}>
          <PrivacyPage />
        </Suspense>
      </LanguageProvider>
    )
  }

  return (
    <LanguageProvider>
      <ContentProvider>
        <App />
      </ContentProvider>
    </LanguageProvider>
  )
}
