import { useState } from 'react'
import Button from '../../../components/Button/Button'
import Icon from '../../../components/Icon/Icon'
import { CONTENT_LANGS, MAIN_LANG, categoryLabel, emptyLocalized, errorMessage } from '../../adminConfig'
import Collapse from '../Collapse/Collapse'
import OrderButtons from '../OrderButtons/OrderButtons'
import './CategoriesEditor.css'

/** Службовий id нової категорії - користувач його не бачить. */
const newCategoryId = () => `cat-${Math.random().toString(36).slice(2, 8)}`

/** Три поля назви (PL / UA / EN) в один рядок. */
function LabelInputs({ label, onChange, disabled }) {
  return (
    <div className="categories__inputs">
      {CONTENT_LANGS.map(({ code, label: langLabel }) => (
        <label key={code} className="categories__input">
          <span>{langLabel}</span>
          <input
            className="a-input"
            value={label[code]}
            disabled={disabled}
            placeholder={code === MAIN_LANG ? "Назва (обов'язково)" : 'Переклад'}
            onChange={(event) => onChange({ ...label, [code]: event.target.value })}
          />
        </label>
      ))}
    </div>
  )
}

function CategoryRow({ category, itemCount, countLabel, onSave, onDelete, onMoveUp, onMoveDown }) {
  const saved = { ...emptyLocalized(), ...category.label }
  const [label, setLabel] = useState(saved)
  const [error, setError] = useState('')
  const [isBusy, setIsBusy] = useState(false)
  const isChanged = JSON.stringify(label) !== JSON.stringify(saved)

  const run = async (action) => {
    setError('')
    setIsBusy(true)
    try {
      await action()
    } catch (actionError) {
      setError(errorMessage(actionError))
    } finally {
      setIsBusy(false)
    }
  }

  const handleSave = () => {
    if (!label[MAIN_LANG].trim()) return setError('Вкажіть назву польською (основна мова сайту).')
    run(() => onSave({ label }))
  }

  return (
    <li className="categories__row">
      <LabelInputs label={label} onChange={setLabel} disabled={isBusy} />

      <div className="categories__actions">
        <span className="a-badge a-badge--muted">{countLabel(itemCount)}</span>
        {isChanged && (
          <Button size="sm" disabled={isBusy} onClick={handleSave}>
            Зберегти
          </Button>
        )}
        <OrderButtons onMoveUp={onMoveUp} onMoveDown={onMoveDown} />
        <button
          type="button"
          className="a-icon-btn"
          aria-label={`Видалити категорію «${categoryLabel(category)}»`}
          title={
            itemCount > 0
              ? 'Спершу перенесіть записи в іншу категорію або видаліть їх'
              : 'Видалити категорію'
          }
          disabled={isBusy || itemCount > 0}
          onClick={() => run(onDelete)}
        >
          <Icon name="trash" size={16} />
        </button>
      </div>

      {error && <p className="a-error categories__error">{error}</p>}
    </li>
  )
}

/**
 * Керування категоріями (прайсу або портфоліо): назви трьома мовами, порядок, додавання, видалення.
 * Категорію, в якій є записи, видалити не можна - так само перевіряє і база (RESTRICT).
 * - itemCounts: { [categoryId]: кількість записів }; countLabel(n) -> «3 фото» / «2 послуги»
 * - hint: пояснення над списком
 */
export default function CategoriesEditor({
  categories,
  itemCounts,
  countLabel,
  hint,
  onCreate,
  onUpdate,
  onDelete,
  onMove,
}) {
  const [isOpen, setIsOpen] = useState(false)
  const [newLabel, setNewLabel] = useState(emptyLocalized)
  const [status, setStatus] = useState({ type: 'idle' })

  const handleCreate = async () => {
    if (!newLabel[MAIN_LANG].trim()) {
      return setStatus({ type: 'error', message: 'Вкажіть назву нової категорії польською.' })
    }
    setStatus({ type: 'saving' })
    try {
      await onCreate({ id: newCategoryId(), label: newLabel })
      setNewLabel(emptyLocalized())
      setStatus({ type: 'idle' })
    } catch (error) {
      setStatus({ type: 'error', message: errorMessage(error) })
    }
  }

  return (
    <section className={`a-editor categories ${isOpen ? 'a-editor--open' : ''}`}>
      <div className="a-editor__head">
        <button
          type="button"
          className="a-editor__toggle"
          aria-expanded={isOpen}
          onClick={() => setIsOpen((open) => !open)}
        >
          <span className="a-editor__title">Категорії</span>
          <span className="a-editor__meta">{categories.map(categoryLabel).join(' · ')}</span>
          <Icon name="chevronDown" size={18} />
        </button>
      </div>

      <Collapse open={isOpen}>
        <div className="a-editor__body a-stack">
          <p className="a-muted categories__hint">{hint}</p>

          <ul className="categories__list">
            {categories.map((category, index) => (
              <CategoryRow
                key={category.id}
                category={category}
                itemCount={itemCounts[category.id] ?? 0}
                countLabel={countLabel}
                onSave={(patch) => onUpdate(category.id, patch)}
                onDelete={() => onDelete(category.id)}
                onMoveUp={index > 0 ? () => onMove(index, -1) : undefined}
                onMoveDown={index < categories.length - 1 ? () => onMove(index, 1) : undefined}
              />
            ))}
          </ul>

          <div className="categories__new">
            <span className="a-field__label">Нова категорія</span>
            <div className="categories__row categories__row--new">
              <LabelInputs
                label={newLabel}
                onChange={setNewLabel}
                disabled={status.type === 'saving'}
              />
              <div className="categories__actions">
                <Button size="sm" disabled={status.type === 'saving'} onClick={handleCreate}>
                  {status.type === 'saving' ? 'Додаю…' : 'Додати'}
                </Button>
              </div>
            </div>
            {status.type === 'error' && <p className="a-error">{status.message}</p>}
          </div>
        </div>
      </Collapse>
    </section>
  )
}
