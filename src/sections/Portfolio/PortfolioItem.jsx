import Icon from '../../components/Icon/Icon'
import Photo from '../../components/Photo/Photo'

/**
 * Плитка портфоліо. Розмір у сітці залежить від `item.shape`.
 * item вже містить перекладені `title` і `categoryLabel` (див. Portfolio.jsx).
 */
export default function PortfolioItem({ item, openLabel, onOpen }) {
  return (
    <li
      className={`portfolio-item portfolio-item--${item.shape}`}
      style={{ viewTransitionName: `portfolio-item-${item.id}` }}
    >
      <button type="button" className="portfolio-item__btn" onClick={onOpen} aria-label={openLabel}>
        <Photo photo={item.photo} alt={item.title} />
        <span className="portfolio-item__overlay">
          <span>
            <span className="portfolio-item__category">{item.categoryLabel}</span>
            <span className="portfolio-item__title">{item.title}</span>
          </span>
          <span className="portfolio-item__icon">
            <Icon name="plus" size={20} />
          </span>
        </span>
      </button>
    </li>
  )
}
