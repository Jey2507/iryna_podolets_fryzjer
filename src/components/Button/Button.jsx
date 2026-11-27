import Icon from '../Icon/Icon'
import './Button.css'

/**
 * Універсальна кнопка.
 * - з `href` рендериться як <a>, інакше як <button>
 * - variant: 'primary' | 'outline' | 'light' | 'ghost' | 'danger'
 * - size: 'sm' | 'md' | 'lg'
 * - icon: назва іконки з <Icon /> праворуч від тексту
 */
export default function Button({
  href,
  variant = 'primary',
  size = 'md',
  icon,
  fullWidth = false,
  className = '',
  children,
  ...rest
}) {
  const classes = [
    'btn',
    `btn--${variant}`,
    `btn--${size}`,
    fullWidth && 'btn--full',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  const content = (
    <>
      <span>{children}</span>
      {icon && <Icon name={icon} size={size === 'sm' ? 16 : 18} className="btn__icon" />}
    </>
  )

  if (href) {
    return (
      <a href={href} className={classes} {...rest}>
        {content}
      </a>
    )
  }

  return (
    <button type="button" className={classes} {...rest}>
      {content}
    </button>
  )
}
