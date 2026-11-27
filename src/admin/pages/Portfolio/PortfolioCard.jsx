import { useState } from 'react'
import Button from '../../../components/Button/Button'
import Icon from '../../../components/Icon/Icon'
import { resolvePhoto } from '../../../content/mappers'
import {
  MAIN_LANG,
  adminText,
  PORTFOLIO_SHAPES,
  categoryLabel,
  emptyLocalized,
  errorMessage,
  missingLangs,
} from '../../adminConfig'
import LangTabs from '../../components/LangTabs/LangTabs'
import OrderButtons from '../../components/OrderButtons/OrderButtons'

/**
 * Картка фото: категорія/форма/видимість зберігаються одразу, підпис - кнопкою.
 * categories - рядки portfolio_categories (редагуються в CategoriesEditor).
 */
export default function PortfolioCard({ item, categories, onUpdate, onDelete, onMoveUp, onMoveDown }) {
  const [title, setTitle] = useState(() => ({ ...emptyLocalized(), ...item.title }))
  const [lang, setLang] = useState(MAIN_LANG)
  const [error, setError] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  const src = resolvePhoto(item.image_path, item.image_url)?.src
  const isTitleChanged = JSON.stringify(title) !== JSON.stringify({ ...emptyLocalized(), ...item.title })

  const update = async (patch) => {
    setError('')
    setIsSaving(true)
    try {
      await onUpdate(patch)
    } catch (updateError) {
      setError(errorMessage(updateError))
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <li className={`portfolio-admin__card ${item.is_published ? '' : 'portfolio-admin__card--hidden'}`}>
      <div className="portfolio-admin__image">
        {src && <img src={src} alt={adminText(title, 'Фото портфоліо')} loading="lazy" />}
        {!item.is_published && <span className="a-badge a-badge--dark">Приховано</span>}
      </div>

      <div className="portfolio-admin__body a-stack">
        <div className="a-grid-2">
          <select
            className="a-input"
            aria-label="Категорія"
            value={item.category}
            disabled={isSaving}
            onChange={(event) => update({ category: event.target.value })}
          >
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {categoryLabel(category)}
              </option>
            ))}
          </select>
          <select
            className="a-input"
            aria-label="Форма плитки"
            value={item.shape}
            disabled={isSaving}
            onChange={(event) => update({ shape: event.target.value })}
          >
            {PORTFOLIO_SHAPES.map((shape) => (
              <option key={shape.id} value={shape.id}>
                {shape.label}
              </option>
            ))}
          </select>
        </div>

        <div className="a-stack portfolio-admin__title">
          <LangTabs value={lang} onChange={setLang} missing={missingLangs(title)} />
          <input
            className="a-input"
            placeholder="Підпис до фото"
            value={title[lang]}
            onChange={(event) => setTitle((current) => ({ ...current, [lang]: event.target.value }))}
          />
          {isTitleChanged && (
            <Button size="sm" disabled={isSaving} onClick={() => update({ title })}>
              Зберегти підпис
            </Button>
          )}
        </div>

        {error && <p className="a-error">{error}</p>}

        <div className="a-row a-row--between">
          <OrderButtons horizontal onMoveUp={onMoveUp} onMoveDown={onMoveDown} />
          <span className="a-row">
            <button
              type="button"
              className="a-icon-btn"
              title={item.is_published ? 'Приховати з сайту' : 'Показати на сайті'}
              aria-label={item.is_published ? 'Приховати з сайту' : 'Показати на сайті'}
              disabled={isSaving}
              onClick={() => update({ is_published: !item.is_published })}
            >
              <Icon name={item.is_published ? 'eye' : 'eyeOff'} size={16} />
            </button>
            <button
              type="button"
              className="a-icon-btn"
              title="Видалити"
              aria-label="Видалити фото"
              onClick={onDelete}
            >
              <Icon name="trash" size={16} />
            </button>
          </span>
        </div>
      </div>
    </li>
  )
}
