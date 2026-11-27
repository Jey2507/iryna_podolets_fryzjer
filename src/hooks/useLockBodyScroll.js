import { useEffect } from 'react'

/**
 * Блокує прокрутку сторінки, поки `locked === true`
 * (відкрите мобільне меню, лайтбокс).
 * Компенсує ширину скролбару, щоб контент не «стрибав».
 */
export default function useLockBodyScroll(locked) {
  useEffect(() => {
    if (!locked) return

    const { style } = document.body
    const prevOverflow = style.overflow
    const prevPaddingRight = style.paddingRight
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth

    style.overflow = 'hidden'
    if (scrollbarWidth > 0) style.paddingRight = `${scrollbarWidth}px`

    return () => {
      style.overflow = prevOverflow
      style.paddingRight = prevPaddingRight
    }
  }, [locked])
}
