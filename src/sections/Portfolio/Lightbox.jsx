import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import Icon from '../../components/Icon/Icon'
import Photo from '../../components/Photo/Photo'
import useLockBodyScroll from '../../hooks/useLockBodyScroll'
import useI18n from '../../i18n/useI18n'
import './Lightbox.css'

const SWIPE_THRESHOLD = 50

/**
 * Повноекранний перегляд фото.
 * Керування: стрілки ←/→, Escape, свайп на мобільних, клік по фону - закрити.
 */
export default function Lightbox({ items, index, onClose, onNavigate }) {
  const { t } = useI18n()
  const labels = t.portfolio.lightbox
  const item = items[index]
  const closeButtonRef = useRef(null)
  const touchStartX = useRef(null)

  useLockBodyScroll(true)

  useEffect(() => {
    closeButtonRef.current?.focus()
  }, [])

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
      if (event.key === 'ArrowLeft') onNavigate(-1)
      if (event.key === 'ArrowRight') onNavigate(1)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose, onNavigate])

  const handleTouchStart = (event) => {
    touchStartX.current = event.touches[0].clientX
  }

  const handleTouchEnd = (event) => {
    if (touchStartX.current === null) return
    const deltaX = event.changedTouches[0].clientX - touchStartX.current
    if (Math.abs(deltaX) > SWIPE_THRESHOLD) onNavigate(deltaX < 0 ? 1 : -1)
    touchStartX.current = null
  }

  // Клік по кнопках/фото не повинен закривати лайтбокс.
  const stop = (handler) => (event) => {
    event.stopPropagation()
    handler?.()
  }

  return createPortal(
    <div
      className="lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={labels.label(item.title)}
      onClick={onClose}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <button
        ref={closeButtonRef}
        type="button"
        className="lightbox__btn lightbox__close"
        aria-label={labels.close}
        onClick={stop(onClose)}
      >
        <Icon name="close" size={24} />
      </button>

      <button
        type="button"
        className="lightbox__btn lightbox__nav lightbox__nav--prev"
        aria-label={labels.prev}
        onClick={stop(() => onNavigate(-1))}
      >
        <Icon name="chevronLeft" size={26} />
      </button>

      <figure className="lightbox__figure" onClick={stop()}>
        {/* key - щоб Photo скинув стан завантаження при зміні фото */}
        <Photo
          key={item.id}
          photo={item.photo}
          alt={item.title}
          loading="eager"
          className="lightbox__image"
        />
        <figcaption className="lightbox__caption">
          <span>{item.title}</span>
          <span className="lightbox__counter">
            {index + 1} / {items.length}
          </span>
        </figcaption>
      </figure>

      <button
        type="button"
        className="lightbox__btn lightbox__nav lightbox__nav--next"
        aria-label={labels.next}
        onClick={stop(() => onNavigate(1))}
      >
        <Icon name="chevronRight" size={26} />
      </button>
    </div>,
    document.body,
  )
}
