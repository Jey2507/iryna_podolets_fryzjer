import Icon from '../../../components/Icon/Icon'

/**
 * Кнопки зміни порядку. Без обробника кнопка неактивна (перший/останній елемент).
 * horizontal - стрілки ←/→ (для сітки портфоліо), інакше ↑/↓.
 */
export default function OrderButtons({ onMoveUp, onMoveDown, horizontal = false }) {
  return (
    <span className="a-row a-order">
      <button
        type="button"
        className="a-icon-btn"
        aria-label={horizontal ? 'Перемістити лівіше' : 'Перемістити вище'}
        disabled={!onMoveUp}
        onClick={onMoveUp}
      >
        <Icon name={horizontal ? 'chevronLeft' : 'chevronUp'} size={16} />
      </button>
      <button
        type="button"
        className="a-icon-btn"
        aria-label={horizontal ? 'Перемістити правіше' : 'Перемістити нижче'}
        disabled={!onMoveDown}
        onClick={onMoveDown}
      >
        <Icon name={horizontal ? 'chevronRight' : 'chevronDown'} size={16} />
      </button>
    </span>
  )
}
