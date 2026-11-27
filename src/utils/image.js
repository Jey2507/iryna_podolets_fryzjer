/**
 * Хелпери для фото-плейсхолдерів.
 * Коли з'являться справжні фото - кладіть їх у src/assets/photos
 * та імпортуйте в src/data/*.js замість stockPhoto().
 */

/** Фото з Unsplash за id (частина URL після "photo-"). */
export function unsplash(id, width = 1200) {
  return `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${width}&q=80`
}

/** Запасне фото, якщо основне не завантажилось. */
export function fallbackPhoto(seed, width = 1200, height = 1500) {
  return `https://picsum.photos/seed/${encodeURIComponent(seed)}/${width}/${height}`
}

/**
 * Об'єкт фото у форматі, який очікує компонент <Photo />: { src, fallback }.
 * alt передається окремо, бо він залежить від мови.
 */
export function stockPhoto(id, width = 1200) {
  return {
    src: unsplash(id, width),
    fallback: fallbackPhoto(id, width, Math.round(width * 1.25)),
  }
}
