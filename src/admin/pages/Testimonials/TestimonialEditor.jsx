import { useState } from 'react'
import Button from '../../../components/Button/Button'
import Icon from '../../../components/Icon/Icon'
import { resolvePhoto } from '../../../content/mappers'
import { MAIN_LANG, adminText, emptyLocalized, errorMessage, missingLangs } from '../../adminConfig'
import { uploadImage } from '../../api/storageApi'
import Collapse from '../../components/Collapse/Collapse'
import { Checkbox, Field } from '../../components/Field/Field'
import ImageInput from '../../components/ImageInput/ImageInput'
import LangTabs from '../../components/LangTabs/LangTabs'
import OrderButtons from '../../components/OrderButtons/OrderButtons'

const toDraft = (row) => ({
  name: { ...emptyLocalized(), ...row?.name },
  session: { ...emptyLocalized(), ...row?.session },
  text: { ...emptyLocalized(), ...row?.text },
  rating: row?.rating ?? 5,
  is_published: row?.is_published ?? true,
  avatar_path: row?.avatar_path ?? null,
  avatar_url: row?.avatar_url ?? null,
})

export default function TestimonialEditor({ testimonial, isNew = false, onSave, onDelete, onCancel, onMoveUp, onMoveDown }) {
  const [isOpen, setIsOpen] = useState(isNew)
  const [draft, setDraft] = useState(() => toDraft(testimonial))
  const [lang, setLang] = useState(MAIN_LANG)
  const [status, setStatus] = useState({ type: 'idle' })

  const setLocalized = (name, value) =>
    setDraft((current) => ({ ...current, [name]: { ...current[name], [lang]: value } }))

  const avatarSrc = resolvePhoto(draft.avatar_path, draft.avatar_url)?.src

  const handleAvatar = async ([file]) => {
    setStatus({ type: 'uploading' })
    try {
      const path = await uploadImage(file, 'avatars')
      setDraft((current) => ({ ...current, avatar_path: path, avatar_url: null }))
      setStatus({ type: 'idle' })
    } catch (error) {
      setStatus({ type: 'error', message: errorMessage(error) })
    }
  }

  const handleSave = async () => {
    if (!draft.name[MAIN_LANG].trim() || !draft.text[MAIN_LANG].trim()) {
      return setStatus({
        type: 'error',
        message: "Заповніть ім'я та текст відгуку польською (основна мова сайту).",
      })
    }
    setStatus({ type: 'saving' })
    try {
      await onSave(draft)
      setStatus({ type: 'saved' })
    } catch (error) {
      setStatus({ type: 'error', message: errorMessage(error) })
    }
  }

  const isBusy = status.type === 'saving' || status.type === 'uploading'

  return (
    <article className={`a-editor ${isOpen ? 'a-editor--open' : ''}`}>
      <div className="a-editor__head">
        <button type="button" className="a-editor__toggle" onClick={() => setIsOpen((open) => !open)} aria-expanded={isOpen}>
          <span className="testimonial-admin__avatar">
            {avatarSrc ? <img src={avatarSrc} alt="" /> : <Icon name="users" size={18} />}
          </span>
          <span className="a-editor__title">{isNew ? 'Новий відгук' : adminText(testimonial.name, 'Без імені')}</span>
          {!isNew && <span className="a-editor__meta">{'★'.repeat(testimonial.rating)}</span>}
          {testimonial && !testimonial.is_published && <span className="a-badge a-badge--muted">Прихований</span>}
          <Icon name="chevronDown" size={18} />
        </button>
        {!isNew && <OrderButtons onMoveUp={onMoveUp} onMoveDown={onMoveDown} />}
      </div>

      <Collapse open={isOpen}>
        <div className="a-editor__body a-stack">
          <div className="a-row">
            <span className="testimonial-admin__avatar testimonial-admin__avatar--lg">
              {avatarSrc ? <img src={avatarSrc} alt="" /> : <Icon name="users" size={26} />}
            </span>
            <ImageInput
              label={status.type === 'uploading' ? 'Завантажую…' : avatarSrc ? 'Змінити фото' : 'Додати фото'}
              disabled={isBusy}
              onSelect={handleAvatar}
            />
            {avatarSrc && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => setDraft((current) => ({ ...current, avatar_path: null, avatar_url: null }))}
              >
                Прибрати фото
              </Button>
            )}
          </div>

          <div className="a-row">
            <Field label="Оцінка">
              <select
                className="a-input"
                value={draft.rating}
                onChange={(event) => setDraft((current) => ({ ...current, rating: Number(event.target.value) }))}
              >
                {[5, 4, 3, 2, 1].map((value) => (
                  <option key={value} value={value}>
                    {'★'.repeat(value)}
                  </option>
                ))}
              </select>
            </Field>
            <Checkbox
              label="Показувати на сайті"
              checked={draft.is_published}
              onChange={(value) => setDraft((current) => ({ ...current, is_published: value }))}
            />
          </div>

          <LangTabs value={lang} onChange={setLang} missing={missingLangs(draft.name, draft.session, draft.text)} />

          <div className="a-grid-2">
            <Field label="Ім'я клієнта">
              <input className="a-input" value={draft.name[lang]} onChange={(event) => setLocalized('name', event.target.value)} />
            </Field>
            <Field label="Послуга" hint="напр. Blond, Rekonstrukcja włosów">
              <input className="a-input" value={draft.session[lang]} onChange={(event) => setLocalized('session', event.target.value)} />
            </Field>
          </div>

          <Field label="Текст відгуку" hint="Без лапок - вони додаються автоматично">
            <textarea className="a-input" rows={5} value={draft.text[lang]} onChange={(event) => setLocalized('text', event.target.value)} />
          </Field>

          {status.type === 'error' && <p className="a-error">{status.message}</p>}
          {status.type === 'saved' && <p className="a-success">Збережено ✓</p>}

          <div className="a-row a-row--between">
            <div className="a-row">
              <Button onClick={handleSave} disabled={isBusy}>
                {status.type === 'saving' ? 'Зберігаю…' : isNew ? 'Додати відгук' : 'Зберегти'}
              </Button>
              {isNew && (
                <Button variant="outline" onClick={onCancel}>
                  Скасувати
                </Button>
              )}
            </div>
            {!isNew && (
              <Button variant="danger" size="sm" onClick={onDelete}>
                Видалити відгук
              </Button>
            )}
          </div>
        </div>
      </Collapse>
    </article>
  )
}
