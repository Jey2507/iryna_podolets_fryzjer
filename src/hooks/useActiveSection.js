import { useEffect, useState } from 'react'

/**
 * Scroll-spy: повертає id секції, яка зараз посередині екрана.
 * Масив `ids` має бути стабільним (константа поза компонентом).
 */
export default function useActiveSection(ids) {
  const [activeId, setActiveId] = useState(null)

  useEffect(() => {
    const elements = ids.map((id) => document.getElementById(id)).filter(Boolean)

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id)
          } else {
            // Секція пішла з центру екрана і нічого нового не з'явилось (напр. Hero).
            setActiveId((prev) => (prev === entry.target.id ? null : prev))
          }
        })
      },
      // «Активна» зона - тонка смуга посередині екрана.
      { rootMargin: '-45% 0px -50% 0px' },
    )

    elements.forEach((element) => observer.observe(element))
    return () => observer.disconnect()
  }, [ids])

  return activeId
}
