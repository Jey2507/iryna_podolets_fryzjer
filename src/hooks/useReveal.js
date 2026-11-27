import { useEffect, useRef, useState } from 'react'

/**
 * Відстежує, чи з'явився елемент у вʼюпорті.
 * Використовується компонентом <Reveal /> для анімацій появи при скролі.
 *
 * @returns {[React.RefObject, boolean]} ref для елемента та прапорець видимості
 */
export default function useReveal({ threshold = 0.15, once = true } = {}) {
  const ref = useRef(null)
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    const node = ref.current
    if (!node) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true)
          if (once) observer.disconnect()
        } else if (!once) {
          setIsVisible(false)
        }
      },
      { threshold, rootMargin: '0px 0px -8% 0px' },
    )

    observer.observe(node)
    return () => observer.disconnect()
  }, [threshold, once])

  return [ref, isVisible]
}
