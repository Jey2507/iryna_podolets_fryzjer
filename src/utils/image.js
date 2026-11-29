/**
 * Хелпери для фото.
 *
 * Справжні фото лежать у public/photos (веб-версії) і мають стабільні адреси:
 * /photos/stylist/*.jpg (Ірина), /photos/portfolio/*.jpg (роботи). Стабільні, бо
 * адреси портфоліо зберігаються в базі (portfolio_items.image_url), а data/site.js
 * читає ще й SEO-плагін у Node, де імпорт .jpg не працює.
 * Вихідники в повній якості: папка photos/ у корені (на сайт не потрапляє).
 */

/** Фото з public/photos: шлях відносно цієї папки, напр. 'stylist/hero.jpg'. */
export function localPhoto(file) {
  return { src: `/photos/${file}` }
}

/** Фото з Unsplash за id (частина URL після "photo-"). */
export function unsplash(id, width = 1200) {
  return `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${width}&q=80`
}

/** Запасне фото, якщо основне не завантажилось. */
export function fallbackPhoto(seed, width = 1200, height = 1500) {
  return `https://picsum.photos/seed/${encodeURIComponent(seed)}/${width}/${height}`
}

/**
 * Стокове фото у форматі, який очікує компонент <Photo />: { src, fallback }.
 * alt передається окремо, бо він залежить від мови.
 */
export function stockPhoto(id, width = 1200) {
  return {
    src: unsplash(id, width),
    fallback: fallbackPhoto(id, width, Math.round(width * 1.25)),
  }
}
