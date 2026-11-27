import { flushSync } from 'react-dom'

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * Виконує оновлення стану всередині View Transition - браузер плавно анімує
 * різницю між «до» і «після» (кросфейд, а елементи з view-transition-name ще й переїжджають).
 *
 * flushSync потрібен, щоб React оновив DOM синхронно всередині колбеку,
 * інакше браузер зніме «новий» стан ще до рендеру.
 *
 * scope - назва «локального» переходу: на час анімації ставиться <html data-vt="<scope>">,
 * і в CSS можна прибрати знімок усієї сторінки (див. global.css). Тоді анімуються лише
 * елементи з власним view-transition-name, а решта сторінки не «смикається» (особливо на телефонах).
 *
 * Без підтримки API або з prefers-reduced-motion - звичайне миттєве оновлення.
 */
export function withViewTransition(update, { scope } = {}) {
  if (typeof document.startViewTransition !== 'function' || prefersReducedMotion()) {
    update()
    return
  }

  const root = document.documentElement
  if (scope) root.dataset.vt = scope

  const transition = document.startViewTransition(() => {
    flushSync(update)
  })

  if (scope) {
    transition.finished.finally(() => {
      if (root.dataset.vt === scope) delete root.dataset.vt
    })
  }
}
