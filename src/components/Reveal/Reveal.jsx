import useReveal from '../../hooks/useReveal'
import './Reveal.css'

/**
 * Обгортка, що плавно показує вміст, коли він з'являється на екрані.
 * - as: тег-обгортка (div за замовчуванням)
 * - delay: затримка анімації в мс (для «драбинки» з кількох елементів)
 */
export default function Reveal({ as: Tag = 'div', delay = 0, className = '', children, ...rest }) {
  const [ref, isVisible] = useReveal()

  return (
    <Tag
      ref={ref}
      className={`reveal ${isVisible ? 'reveal--visible' : ''} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
      {...rest}
    >
      {children}
    </Tag>
  )
}
