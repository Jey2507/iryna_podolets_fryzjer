import { useState } from 'react'
import Button from '../../../components/Button/Button'
import Icon from '../../../components/Icon/Icon'
import { formatPriceRange } from '../../../utils/format'
import {
  MAIN_LANG,
  adminText,
  categoryLabel,
  emptyLocalized,
  errorMessage,
  formatMinutes,
  missingLangs,
} from '../../adminConfig'
import Collapse from '../../components/Collapse/Collapse'
import { Checkbox, Field } from '../../components/Field/Field'
import LangTabs from '../../components/LangTabs/LangTabs'
import OrderButtons from '../../components/OrderButtons/OrderButtons'

const ID_RE = /^[a-z0-9-]+$/

/** Рядок з бази -> чернетка редактора. */
const toDraft = (row, categories) => ({
  id: row?.id ?? '',
  category: row?.category ?? categories[0]?.id ?? '',
  price: String(row?.price ?? ''),
  price_max: row?.price_max == null ? '' : String(row.price_max),
  price_from: row?.price_from ?? false,
  popular: row?.popular ?? false,
  consultation_required: row?.consultation_required ?? false,
  is_active: row?.is_active ?? true,
  duration_min: String(row?.duration_min ?? 60),
  duration_max: row?.duration_max == null ? '' : String(row.duration_max),
  title: { ...emptyLocalized(), ...row?.title },
  description: { ...emptyLocalized(), ...row?.description },
})

/** Чернетка -> рядок для бази. */
const fromDraft = (draft) => ({
  id: draft.id.trim(),
  category: draft.category,
  price: Number(draft.price),
  price_max: draft.price_max === '' ? null : Number(draft.price_max),
  price_from: draft.price_max === '' && draft.price_from,
  popular: draft.popular,
  consultation_required: draft.consultation_required,
  is_active: draft.is_active,
  duration_min: Number(draft.duration_min),
  duration_max: draft.duration_max === '' ? null : Number(draft.duration_max),
  title: draft.title,
  description: draft.description,
})

/** Тривалість: як CHECK у базі - 15-600 хв, кратно 5. */
const isValidDuration = (value) => {
  const minutes = Number(value)
  return Number.isInteger(minutes) && minutes >= 15 && minutes <= 600 && minutes % 5 === 0
}

export default function ServiceEditor({
  service,
  categories,
  isNew = false,
  onSave,
  onDelete,
  onCancel,
  onMoveUp,
  onMoveDown,
}) {
  const [isOpen, setIsOpen] = useState(isNew)
  const [draft, setDraft] = useState(() => toDraft(service, categories))
  const [lang, setLang] = useState(MAIN_LANG)
  const [status, setStatus] = useState({ type: 'idle' })

  const setField = (name, value) => setDraft((current) => ({ ...current, [name]: value }))
  const setLocalized = (name, value) =>
    setDraft((current) => ({ ...current, [name]: { ...current[name], [lang]: value } }))

  const handleSave = async () => {
    if (isNew && !ID_RE.test(draft.id.trim())) {
      return setStatus({ type: 'error', message: 'ID: лише малі латинські літери, цифри та дефіс.' })
    }
    if (draft.price === '' || !(Number(draft.price) >= 0)) {
      return setStatus({ type: 'error', message: 'Вкажіть ціну.' })
    }
    if (draft.price_max !== '' && !(Number(draft.price_max) > Number(draft.price))) {
      return setStatus({ type: 'error', message: 'Ціна «до» має бути більшою за ціну «від» (або порожньою).' })
    }
    if (!isValidDuration(draft.duration_min)) {
      return setStatus({ type: 'error', message: 'Тривалість: від 15 до 600 хвилин, кратно 5.' })
    }
    if (
      draft.duration_max !== '' &&
      !(isValidDuration(draft.duration_max) && Number(draft.duration_max) > Number(draft.duration_min))
    ) {
      return setStatus({
        type: 'error',
        message: 'Тривалість «до»: більша за «від», до 600 хвилин, кратно 5 (або порожня).',
      })
    }
    if (!draft.title[MAIN_LANG].trim()) {
      return setStatus({ type: 'error', message: 'Вкажіть назву польською (основна мова сайту).' })
    }

    setStatus({ type: 'saving' })
    try {
      await onSave(fromDraft(draft))
      setStatus({ type: 'saved' })
    } catch (error) {
      setStatus({ type: 'error', message: errorMessage(error) })
    }
  }

  const missing = missingLangs(draft.title, draft.description)

  return (
    <article className={`a-editor ${isOpen ? 'a-editor--open' : ''}`}>
      <div className="a-editor__head">
        <button
          type="button"
          className="a-editor__toggle"
          onClick={() => setIsOpen((open) => !open)}
          aria-expanded={isOpen}
        >
          <span className="a-editor__title">
            {isNew ? 'Нова послуга' : adminText(draft.title, draft.id)}
          </span>
          {!isNew && (
            <span className="a-editor__meta">
              {service.price_from && !service.price_max && 'від '}
              {formatPriceRange(service.price, service.price_max, 'uk')} ·{' '}
              {formatMinutes(service.duration_min)}
              {service.duration_max && ` - ${formatMinutes(service.duration_max)}`}
            </span>
          )}
          {service?.popular && <span className="a-badge a-badge--accent">Виділена</span>}
          {service && !service.is_active && <span className="a-badge a-badge--muted">Прихована</span>}
          <Icon name="chevronDown" size={18} />
        </button>
        {!isNew && <OrderButtons onMoveUp={onMoveUp} onMoveDown={onMoveDown} />}
      </div>

      <Collapse open={isOpen}>
        <div className="a-editor__body a-stack">
          <div className="a-grid-2">
            <Field label="Категорія">
              <select
                className="a-input"
                value={draft.category}
                onChange={(event) => setField('category', event.target.value)}
              >
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {categoryLabel(category)}
                  </option>
                ))}
              </select>
            </Field>
            <Field
              label="ID послуги"
              hint={isNew ? 'Латиницею, напр. keratin. Змінити потім не можна.' : 'Не змінюється'}
            >
              <input
                className="a-input"
                value={draft.id}
                disabled={!isNew}
                onChange={(event) => setField('id', event.target.value.toLowerCase())}
              />
            </Field>
          </div>

          <div className="a-grid-2">
            <Field label="Ціна, zł" hint="Мінімальна або точна ціна">
              <input
                type="number"
                min={0}
                step={10}
                className="a-input"
                value={draft.price}
                onChange={(event) => setField('price', event.target.value)}
              />
            </Field>
            <Field
              label="Ціна «до», zł"
              hint={
                draft.price_max === ''
                  ? "Необов'язково. Заповніть, щоб показати діапазон, напр. 450-600 zł"
                  : `На сайті: ${formatPriceRange(Number(draft.price), Number(draft.price_max), 'uk')}`
              }
            >
              <input
                type="number"
                min={0}
                step={10}
                className="a-input"
                placeholder="-"
                value={draft.price_max}
                onChange={(event) => setField('price_max', event.target.value)}
              />
            </Field>
          </div>

          <div className="a-grid-2">
            <Field
              label="Тривалість, хв"
              hint={
                isValidDuration(draft.duration_min)
                  ? `${formatMinutes(Number(draft.duration_min))}. Мінімальна або точна тривалість.`
                  : 'Від 15 до 600 хвилин, кратно 5'
              }
            >
              <input
                type="number"
                min={15}
                max={600}
                step={15}
                className="a-input"
                value={draft.duration_min}
                onChange={(event) => setField('duration_min', event.target.value)}
              />
            </Field>
            <Field
              label="Тривалість «до», хв"
              hint={
                draft.duration_max === ''
                  ? `Необов'язково. Запис займе в розкладі ${formatMinutes(Number(draft.duration_min)) || '-'}.`
                  : isValidDuration(draft.duration_max)
                    ? `${formatMinutes(Number(draft.duration_max))}. Стільки часу займе запис у розкладі.`
                    : 'Від 15 до 600 хвилин, кратно 5'
              }
            >
              <input
                type="number"
                min={15}
                max={600}
                step={15}
                className="a-input"
                placeholder="-"
                value={draft.duration_max}
                onChange={(event) => setField('duration_max', event.target.value)}
              />
            </Field>
          </div>

          <div className="a-row">
            {draft.price_max === '' && (
              <Checkbox
                label="Ціна «від»"
                checked={draft.price_from}
                onChange={(v) => setField('price_from', v)}
              />
            )}
            <Checkbox
              label="Виділити (позначка «Specjalność»)"
              checked={draft.popular}
              onChange={(v) => setField('popular', v)}
            />
            <Checkbox
              label="Потрібна консультація"
              checked={draft.consultation_required}
              onChange={(v) => setField('consultation_required', v)}
            />
            <Checkbox
              label="Показувати на сайті"
              checked={draft.is_active}
              onChange={(v) => setField('is_active', v)}
            />
          </div>

          <LangTabs value={lang} onChange={setLang} missing={missing} />

          <Field label="Назва">
            <input
              className="a-input"
              value={draft.title[lang]}
              onChange={(event) => setLocalized('title', event.target.value)}
            />
          </Field>

          <Field
            label="Короткий опис"
            hint={
              draft.consultation_required
                ? 'Один-два речення, показується під назвою в прайсі. Під ним сайт сам додасть «Потрібна консультація на перший візит».'
                : 'Один-два речення, показується під назвою в прайсі'
            }
          >
            <textarea
              className="a-input"
              rows={2}
              value={draft.description[lang]}
              onChange={(event) => setLocalized('description', event.target.value)}
            />
          </Field>

          {status.type === 'error' && <p className="a-error">{status.message}</p>}
          {status.type === 'saved' && <p className="a-success">Збережено ✓</p>}

          <div className="a-row a-row--between">
            <div className="a-row">
              <Button onClick={handleSave} disabled={status.type === 'saving'}>
                {status.type === 'saving' ? 'Зберігаю…' : isNew ? 'Створити послугу' : 'Зберегти'}
              </Button>
              {isNew && (
                <Button variant="outline" onClick={onCancel}>
                  Скасувати
                </Button>
              )}
            </div>
            {!isNew && (
              <Button variant="danger" size="sm" onClick={onDelete}>
                Видалити послугу
              </Button>
            )}
          </div>
        </div>
      </Collapse>
    </article>
  )
}
