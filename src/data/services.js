/**
 * Прайс-лист для статичного фолбеку (без Supabase). З підключеною базою послуги
 * та категорії беруться з таблиць service_categories / services і редагуються в адмінці.
 *
 * Назви категорій - t.services.categories[id]; назви й описи послуг - t.services.items[id].
 * - price       - ціна в злотих; priceFrom: true -> «від X zł»
 * - priceMax    - (необов'язково) верхня межа ціни -> «450-600 zł» (тоді priceFrom не показується)
 * - durationMin - тривалість візиту в хвилинах
 * - durationMax - (необов'язково) верхня межа -> «3-4 godz.». Запис займає в розкладі
 *                 durationMax ?? durationMin: від цього залежить, які години вільні у формі.
 * `id` використовується в заявках, тому після запуску сайту краще його не змінювати.
 *
 * Перелік послуг - з флаєрів клієнтки. ПЛЕЙСХОЛДЕР: ціни й тривалість (справжній прайс буде пізніше).
 */
export const serviceCategoryIds = ['blond', 'coloring', 'care', 'cuts', 'styling']

export const services = [
  { id: 'blond-lightening', category: 'blond', price: 450, priceFrom: true, durationMin: 240, popular: true },
  { id: 'brazilian-blond', category: 'blond', price: 500, priceFrom: true, durationMin: 270 },

  { id: 'brown-shades', category: 'coloring', price: 250, priceFrom: true, durationMin: 150 },
  { id: 'grey-coverage', category: 'coloring', price: 220, priceFrom: true, durationMin: 120 },
  { id: 'tone-on-tone', category: 'coloring', price: 200, priceFrom: true, durationMin: 120 },
  { id: 'color-removal', category: 'coloring', price: 450, priceFrom: true, durationMin: 300 },
  { id: 'color-correction', category: 'coloring', price: 350, priceFrom: true, durationMin: 240 },
  { id: 'toning', category: 'coloring', price: 150, priceFrom: true, durationMin: 60 },

  { id: 'reconstruction', category: 'care', price: 200, priceFrom: true, durationMin: 90 },

  { id: 'women-cut', category: 'cuts', price: 120, durationMin: 60 },

  { id: 'curls', category: 'styling', price: 150, durationMin: 60 },
  { id: 'updo', category: 'styling', price: 200, priceFrom: true, durationMin: 90 },
]
