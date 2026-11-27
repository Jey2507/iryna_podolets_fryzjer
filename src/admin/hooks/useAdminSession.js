import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'

/**
 * Сесія Supabase Auth + перевірка, чи користувач є адміном (RPC is_admin).
 * session: undefined - ще завантажується, null - не увійшли.
 */
export default function useAdminSession() {
  const [session, setSession] = useState(undefined)
  const [adminCheck, setAdminCheck] = useState(null) // { userId, isAdmin }

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
    })
    return () => data.subscription.unsubscribe()
  }, [])

  const userId = session?.user?.id

  useEffect(() => {
    if (!userId) return
    let cancelled = false
    supabase.rpc('is_admin').then(({ data, error }) => {
      if (!cancelled) setAdminCheck({ userId, isAdmin: !error && data === true })
    })
    return () => {
      cancelled = true
    }
  }, [userId])

  const signIn = useCallback(async (email, password) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error
  }, [])

  const signOut = useCallback(() => supabase.auth.signOut(), [])

  // Результат перевірки дійсний лише для поточного користувача
  // (без userId обидва боки були б undefined і порівняння хибно давало true).
  const isAdmin = userId && adminCheck?.userId === userId ? adminCheck.isAdmin : null
  const isLoading = session === undefined || (Boolean(session) && isAdmin === null)

  return { session, isAdmin, isLoading, signIn, signOut }
}
