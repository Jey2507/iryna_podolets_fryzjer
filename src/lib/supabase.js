import { createClient } from '@supabase/supabase-js'

/**
 * Клієнт Supabase. Ключі - у .env.local (див. .env.example):
 *   VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY (anon / publishable key - він публічний,
 *   доступ обмежують RLS-політики в базі).
 *
 * Без ключів `supabase === null`: сайт працює на статичних даних,
 * а адмінка показує інструкцію з налаштування.
 */
const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = url && anonKey ? createClient(url, anonKey) : null

export const isSupabaseConfigured = supabase !== null

/** Storage-бакет для фото портфоліо та аватарів (створюється міграцією). */
export const PHOTOS_BUCKET = 'portfolio'

/** Розгортає відповідь supabase-js: повертає data або кидає error. */
export function unwrap({ data, error }) {
  if (error) throw error
  return data
}
