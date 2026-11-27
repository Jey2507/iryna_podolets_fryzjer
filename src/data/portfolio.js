import { stockPhoto } from '../utils/image'

/**
 * Категорії портфоліо для статичного фолбеку (без Supabase). Назви - t.portfolio.categories[id].
 * З підключеною базою категорії беруться з таблиці portfolio_categories і редагуються в адмінці.
 * Фільтр «Усі» (`all`) - службовий, додається на сайті окремо.
 */
export const portfolioCategoryIds = ['blond', 'coloring', 'care', 'styling']

/**
 * Роботи в портфоліо. Назви (вони ж alt) - t.portfolio.items[id].
 * `shape` впливає на висоту плитки в сітці: 'tall' | 'square' | 'wide'.
 * ПЛЕЙСХОЛДЕР: стокові фото, замінити на роботи клієнтки (через адмінку).
 */
export const portfolioItems = [
  { id: 1, category: 'blond', shape: 'tall', photo: stockPhoto('1522337360788-8b13dee7a37e', 900) },
  { id: 2, category: 'care', shape: 'square', photo: stockPhoto('1634449571010-02389ed0f9b0', 900) },
  { id: 3, category: 'coloring', shape: 'tall', photo: stockPhoto('1529626455594-4ff0802cfb7e', 900) },
  { id: 4, category: 'styling', shape: 'wide', photo: stockPhoto('1494790108377-be9c29b29330', 1100) },
  { id: 5, category: 'care', shape: 'square', photo: stockPhoto('1595476108010-b4d1f102b1b1', 900) },
  { id: 6, category: 'blond', shape: 'wide', photo: stockPhoto('1524504388940-b1c1722653e1', 1100) },
  { id: 7, category: 'coloring', shape: 'tall', photo: stockPhoto('1492106087820-71f1a00d2b11', 900) },
  { id: 8, category: 'styling', shape: 'tall', photo: stockPhoto('1519699047748-de8e457a634e', 900) },
  { id: 9, category: 'care', shape: 'square', photo: stockPhoto('1562322140-8baeececf3df', 900) },
]
