import { useEffect } from 'react'
import { brand } from '../data/site'
import { isSupabaseConfigured } from '../lib/supabase'
import AdminLayout from './components/AdminLayout/AdminLayout'
import SetupNotice from './components/SetupNotice/SetupNotice'
import useAdminSession from './hooks/useAdminSession'
import LoginPage from './pages/Login/LoginPage'
import './admin.css'

/**
 * Адмінка (/admin). Інтерфейс - українською.
 * Потік: немає ключів Supabase -> інструкція; не увійшли -> вхід;
 * увійшли, але не адмін -> «немає доступу»; адмін -> панель.
 */
export default function AdminApp() {
  useEffect(() => {
    document.title = `Адмінка · ${brand}`
    document.documentElement.lang = 'uk'
    // Адмінку не індексуємо.
    const robots = document.createElement('meta')
    robots.name = 'robots'
    robots.content = 'noindex, nofollow'
    document.head.append(robots)
    return () => robots.remove()
  }, [])

  return <div className="admin">{isSupabaseConfigured ? <AdminGate /> : <SetupNotice />}</div>
}

function AdminGate() {
  const { session, isAdmin, isLoading, signIn, signOut } = useAdminSession()

  if (isLoading) return <p className="a-fullscreen-note">Завантаження…</p>
  if (!session) return <LoginPage onSignIn={signIn} />

  if (!isAdmin) {
    return (
      <div className="a-fullscreen-note">
        <p>
          Акаунт <strong>{session.user.email}</strong> не має доступу до адмінки.
        </p>
        <p className="a-muted">Додайте його в таблицю admins (див. docs/SETUP.md).</p>
        <button type="button" className="a-link" onClick={signOut}>
          Вийти
        </button>
      </div>
    )
  }

  return <AdminLayout user={session.user} onSignOut={signOut} />
}
