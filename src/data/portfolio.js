import { localPhoto } from '../utils/image'

/**
 * Категорії портфоліо для статичного фолбеку (без Supabase). Назви - t.portfolio.categories[id].
 * З підключеною базою категорії беруться з таблиці portfolio_categories і редагуються в адмінці.
 * Фільтр «Усі» (`all`) - службовий, додається на сайті окремо.
 */
export const portfolioCategoryIds = ['blond', 'coloring', 'care', 'styling']

/**
 * Роботи в портфоліо (справжні фото Ірини, public/photos/portfolio). Назви (вони ж alt) - t.portfolio.items[id].
 * `shape` впливає на висоту плитки в сітці: 'tall' | 'square' | 'wide'. Усі фото вертикальні (3:4),
 * тому 'wide' не використовуємо: він сильно обрізав би кадр.
 * Категорія 'care' поки без фото, тому на сайті не показується.
 * У продакшні ці рядки в базі (міграція 20261129000000_real_portfolio.sql), далі - через адмінку.
 */
export const portfolioItems = [
  { id: 1, category: 'blond', shape: 'tall', photo: localPhoto('portfolio/blond-straight-long.jpg') },
  { id: 2, category: 'coloring', shape: 'tall', photo: localPhoto('portfolio/ginger-waves.jpg') },
  { id: 3, category: 'styling', shape: 'square', photo: localPhoto('portfolio/half-up-wedding.jpg') },
  { id: 4, category: 'blond', shape: 'tall', photo: localPhoto('portfolio/ash-blond-bob.jpg') },
  { id: 5, category: 'coloring', shape: 'tall', photo: localPhoto('portfolio/copper-curls.jpg') },
  { id: 6, category: 'styling', shape: 'square', photo: localPhoto('portfolio/messy-updo.jpg') },
  { id: 7, category: 'blond', shape: 'square', photo: localPhoto('portfolio/beige-blond.jpg') },
  { id: 8, category: 'coloring', shape: 'square', photo: localPhoto('portfolio/red-bob.jpg') },
  { id: 9, category: 'styling', shape: 'tall', photo: localPhoto('portfolio/blond-ponytail.jpg') },
  { id: 10, category: 'blond', shape: 'tall', photo: localPhoto('portfolio/blond-waves.jpg') },
  { id: 11, category: 'coloring', shape: 'tall', photo: localPhoto('portfolio/balayage-curls.jpg') },
  { id: 12, category: 'styling', shape: 'tall', photo: localPhoto('portfolio/brunette-waves.jpg') },
  { id: 13, category: 'coloring', shape: 'square', photo: localPhoto('portfolio/blue-tips.jpg') },
  { id: 14, category: 'styling', shape: 'tall', photo: localPhoto('portfolio/curls-back.jpg') },
  { id: 15, category: 'styling', shape: 'square', photo: localPhoto('portfolio/evening-waves-makeup.jpg') },
]
