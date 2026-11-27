import {
  mapPortfolioCategory,
  mapPortfolioItem,
  mapSchedule,
  mapService,
  mapServiceCategory,
  mapTestimonial,
  mapUnavailableIntervals,
} from '../content/mappers'
import { supabase, unwrap } from '../lib/supabase'

/**
 * Завантажує весь публічний контент сайту з Supabase.
 * RLS віддає відвідувачам лише активні/опубліковані записи.
 */
export async function fetchSiteContent() {
  const [serviceCategories, services, portfolioCategories, portfolio, testimonials, schedule] =
    await Promise.all([
      supabase.from('service_categories').select('*').order('sort_order'),
      supabase.from('services').select('*').eq('is_active', true).order('sort_order'),
      supabase.from('portfolio_categories').select('*').order('sort_order'),
      supabase.from('portfolio_items').select('*').eq('is_published', true).order('sort_order'),
      supabase.from('testimonials').select('*').eq('is_published', true).order('sort_order'),
      supabase.from('schedule_settings').select('*').single(),
    ])

  return {
    serviceCategories: unwrap(serviceCategories).map(mapServiceCategory),
    services: unwrap(services).map(mapService),
    portfolioCategories: unwrap(portfolioCategories).map(mapPortfolioCategory),
    portfolio: unwrap(portfolio).map(mapPortfolioItem),
    testimonials: unwrap(testimonials).map(mapTestimonial),
    schedule: mapSchedule(unwrap(schedule)),
  }
}

/** Зайняті проміжки та заблокований час у діапазоні дат (без персональних даних). */
export async function fetchUnavailableIntervals(fromDate, toDate) {
  const rows = unwrap(
    await supabase.rpc('get_unavailable_intervals', { from_date: fromDate, to_date: toDate }),
  )
  return mapUnavailableIntervals(rows)
}
