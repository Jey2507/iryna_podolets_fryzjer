import { useState } from 'react'
import Button from '../../../components/Button/Button'
import { errorMessage } from '../../adminConfig'
import {
  createTestimonial,
  deleteTestimonial,
  fetchTestimonials,
  swapSortOrder,
  updateTestimonial,
} from '../../api/contentApi'
import { removeImage } from '../../api/storageApi'
import useAdminQuery from '../../hooks/useAdminQuery'
import TestimonialEditor from './TestimonialEditor'
import './TestimonialsPage.css'

export default function TestimonialsPage() {
  const testimonials = useAdminQuery(fetchTestimonials)
  const [isAdding, setIsAdding] = useState(false)
  const [pageError, setPageError] = useState('')
  const list = testimonials.data ?? []

  const handleCreate = async (row) => {
    const maxOrder = Math.max(0, ...list.map((t) => t.sort_order))
    const created = await createTestimonial({ ...row, sort_order: maxOrder + 1 })
    testimonials.setData((current) => [...current, created])
    setIsAdding(false)
  }

  const handleUpdate = async (original, row) => {
    const updated = await updateTestimonial(original.id, row)
    testimonials.setData((current) => current.map((t) => (t.id === original.id ? updated : t)))
    // Аватар замінили або прибрали - старий файл більше не потрібен.
    if (original.avatar_path && original.avatar_path !== updated.avatar_path) {
      removeImage(original.avatar_path).catch(console.error)
    }
  }

  const handleDelete = async (item) => {
    if (!window.confirm('Видалити відгук?')) return
    try {
      await deleteTestimonial(item)
      testimonials.setData((current) => current.filter((t) => t.id !== item.id))
    } catch (error) {
      setPageError(errorMessage(error))
    }
  }

  const handleMove = async (index, delta) => {
    try {
      await swapSortOrder('testimonials', list[index], list[index + delta])
      await testimonials.reload()
    } catch (error) {
      setPageError(errorMessage(error))
    }
  }

  return (
    <>
      <header className="a-page-head">
        <div>
          <h1 className="a-title">Відгуки</h1>
          <p className="a-subtitle">
            Відгуки показуються в каруселі на сайті в цьому порядку. Приховані - не показуються.
          </p>
        </div>
        {!isAdding && (
          <Button icon="arrowRight" onClick={() => setIsAdding(true)}>
            Додати відгук
          </Button>
        )}
      </header>

      {testimonials.error && <p className="a-error">{errorMessage(testimonials.error)}</p>}
      {pageError && <p className="a-error">{pageError}</p>}
      {testimonials.isLoading && <p className="a-muted">Завантаження…</p>}

      <div className="a-stack">
        {isAdding && (
          <TestimonialEditor isNew onSave={handleCreate} onCancel={() => setIsAdding(false)} />
        )}

        {list.map((item, index) => (
          <TestimonialEditor
            key={item.id}
            testimonial={item}
            onSave={(row) => handleUpdate(item, row)}
            onDelete={() => handleDelete(item)}
            onMoveUp={index > 0 ? () => handleMove(index, -1) : undefined}
            onMoveDown={index < list.length - 1 ? () => handleMove(index, 1) : undefined}
          />
        ))}

        {!testimonials.isLoading && list.length === 0 && !isAdding && (
          <p className="a-empty">Відгуків ще немає.</p>
        )}
      </div>
    </>
  )
}
