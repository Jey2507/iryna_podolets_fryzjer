import { supabase, unwrap } from '../../lib/supabase'
import { removeImage } from './storageApi'

/**
 * CRUD для контенту сайту: прайс (категорії + послуги), портфоліо, відгуки.
 * Адмін бачить і неактивні/неопубліковані записи (RLS: is_admin()).
 */

// ---------- категорії прайсу ----------
export async function fetchServiceCategories() {
  return unwrap(await supabase.from('service_categories').select('*').order('sort_order'))
}

export async function createServiceCategory(row) {
  return unwrap(await supabase.from('service_categories').insert(row).select().single())
}

export async function updateServiceCategory(id, patch) {
  return unwrap(
    await supabase.from('service_categories').update(patch).eq('id', id).select().single(),
  )
}

/** База не дасть видалити категорію, в якій є послуги (on delete restrict -> код 23001). */
export async function deleteServiceCategory(id) {
  unwrap(await supabase.from('service_categories').delete().eq('id', id))
}

// ---------- послуги ----------
export async function fetchServices() {
  return unwrap(await supabase.from('services').select('*').order('sort_order'))
}

export async function createService(row) {
  return unwrap(await supabase.from('services').insert(row).select().single())
}

export async function updateService(id, patch) {
  return unwrap(await supabase.from('services').update(patch).eq('id', id).select().single())
}

export async function deleteService(id) {
  unwrap(await supabase.from('services').delete().eq('id', id))
}

// ---------- категорії портфоліо ----------
export async function fetchPortfolioCategories() {
  return unwrap(await supabase.from('portfolio_categories').select('*').order('sort_order'))
}

export async function createPortfolioCategory(row) {
  return unwrap(await supabase.from('portfolio_categories').insert(row).select().single())
}

export async function updatePortfolioCategory(id, patch) {
  return unwrap(
    await supabase.from('portfolio_categories').update(patch).eq('id', id).select().single(),
  )
}

/** База не дасть видалити категорію, в якій є фото (on delete restrict -> код 23001). */
export async function deletePortfolioCategory(id) {
  unwrap(await supabase.from('portfolio_categories').delete().eq('id', id))
}

// ---------- портфоліо ----------
export async function fetchPortfolio() {
  return unwrap(await supabase.from('portfolio_items').select('*').order('sort_order'))
}

export async function createPortfolioItem(row) {
  return unwrap(await supabase.from('portfolio_items').insert(row).select().single())
}

export async function updatePortfolioItem(id, patch) {
  return unwrap(
    await supabase.from('portfolio_items').update(patch).eq('id', id).select().single(),
  )
}

/** Видаляє запис і файл зі Storage. */
export async function deletePortfolioItem(item) {
  unwrap(await supabase.from('portfolio_items').delete().eq('id', item.id))
  await removeImage(item.image_path)
}

// ---------- відгуки ----------
export async function fetchTestimonials() {
  return unwrap(await supabase.from('testimonials').select('*').order('sort_order'))
}

export async function createTestimonial(row) {
  return unwrap(await supabase.from('testimonials').insert(row).select().single())
}

export async function updateTestimonial(id, patch) {
  return unwrap(await supabase.from('testimonials').update(patch).eq('id', id).select().single())
}

export async function deleteTestimonial(item) {
  unwrap(await supabase.from('testimonials').delete().eq('id', item.id))
  await removeImage(item.avatar_path)
}

// ---------- порядок ----------
/** Міняє місцями sort_order двох записів таблиці. */
export async function swapSortOrder(table, a, b) {
  await Promise.all([
    supabase.from(table).update({ sort_order: b.sort_order }).eq('id', a.id).then(unwrap),
    supabase.from(table).update({ sort_order: a.sort_order }).eq('id', b.id).then(unwrap),
  ])
}
