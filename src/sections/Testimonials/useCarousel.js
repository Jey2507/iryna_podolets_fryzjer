import { useCallback, useEffect, useState } from 'react'

/**
 * Логіка каруселі: поточний слайд, перемикання по колу та автопрокрутка.
 * Автопрокрутка ставиться на паузу, поки `isPaused === true` (ховер / фокус).
 */
export default function useCarousel(length, { interval = 7000 } = {}) {
  const [index, setIndex] = useState(0)
  const [isPaused, setIsPaused] = useState(false)

  const goTo = useCallback((nextIndex) => setIndex((nextIndex + length) % length), [length])
  const next = useCallback(() => setIndex((i) => (i + 1) % length), [length])
  const prev = useCallback(() => setIndex((i) => (i - 1 + length) % length), [length])

  useEffect(() => {
    if (isPaused || length < 2) return
    const timer = setInterval(next, interval)
    return () => clearInterval(timer)
  }, [isPaused, length, interval, next, index])

  return {
    index,
    goTo,
    next,
    prev,
    pause: () => setIsPaused(true),
    resume: () => setIsPaused(false),
  }
}
