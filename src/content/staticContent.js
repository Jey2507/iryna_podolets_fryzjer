import { defaultSchedule } from '../data/booking'
import { portfolioCategoryIds, portfolioItems } from '../data/portfolio'
import { serviceCategoryIds, services } from '../data/services'
import { testimonials } from '../data/testimonials'
import { dictionaries } from '../i18n/locales'

/** Збирає багатомовне поле { en, pl, uk } зі словників. */
const fromDictionaries = (pick) =>
  Object.fromEntries(Object.entries(dictionaries).map(([lang, dict]) => [lang, pick(dict)]))

/**
 * Статичний контент - у тому ж форматі, що й контент з бази (див. mappers.js).
 * Використовується, коли Supabase не підключено або база недоступна.
 * Він же - джерело для supabase/seed.sql.
 */
export const staticContent = {
  serviceCategories: serviceCategoryIds.map((id) => ({
    id,
    label: fromDictionaries((d) => d.services.categories[id]),
  })),

  services: services.map((service) => ({
    ...service,
    title: fromDictionaries((d) => d.services.items[service.id].title),
    description: fromDictionaries((d) => d.services.items[service.id].description),
  })),

  portfolioCategories: portfolioCategoryIds.map((id) => ({
    id,
    label: fromDictionaries((d) => d.portfolio.categories[id]),
  })),

  portfolio: portfolioItems.map((item) => ({
    ...item,
    title: fromDictionaries((d) => d.portfolio.items[item.id]),
  })),

  testimonials: testimonials.map((testimonial) => ({
    ...testimonial,
    name: fromDictionaries((d) => d.testimonials.items[testimonial.id].name),
    session: fromDictionaries((d) => d.testimonials.items[testimonial.id].session),
    text: fromDictionaries((d) => d.testimonials.items[testimonial.id].text),
  })),

  schedule: defaultSchedule,
}

/** Стан до завантаження з бази: порожні списки, розклад за замовчуванням. */
export const emptyContent = {
  serviceCategories: [],
  services: [],
  portfolioCategories: [],
  portfolio: [],
  testimonials: [],
  schedule: defaultSchedule,
}
