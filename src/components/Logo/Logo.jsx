import { brand, brandTagline } from '../../data/site'
import LogoMark from './LogoMark'
import './Logo.css'

/**
 * Логотип: монограма + назва і підпис, як на флаєрах («IRENA PODOLETS / COLOR EXPERT»).
 * Обгортка (посилання) - у місці використання. compact - лише монограма + назва без підпису.
 */
export default function Logo({ size = 44, compact = false, className = '' }) {
  return (
    <span className={`logo ${className}`}>
      <LogoMark size={size} className="logo__mark" />
      <span className="logo__text">
        <span className="logo__name">{brand}</span>
        {!compact && <span className="logo__tag">{brandTagline}</span>}
      </span>
    </span>
  )
}
