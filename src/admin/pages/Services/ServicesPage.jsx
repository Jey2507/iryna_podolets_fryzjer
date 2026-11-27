import { useState } from 'react'
import Button from '../../../components/Button/Button'
import { categoryLabel, errorMessage, plural } from '../../adminConfig'
import {
  createService,
  createServiceCategory,
  deleteService,
  deleteServiceCategory,
  fetchServiceCategories,
  fetchServices,
  swapSortOrder,
  updateService,
  updateServiceCategory,
} from '../../api/contentApi'
import CategoriesEditor from '../../components/CategoriesEditor/CategoriesEditor'
import useAdminQuery from '../../hooks/useAdminQuery'
import ServiceEditor from './ServiceEditor'
import './ServicesPage.css'

const SERVICE_WORDS = ['послуга', 'послуги', 'послуг']

export default function ServicesPage() {
  const categories = useAdminQuery(fetchServiceCategories)
  const services = useAdminQuery(fetchServices)
  const [isAdding, setIsAdding] = useState(false)
  const [pageError, setPageError] = useState('')
  const categoryList = categories.data ?? []
  const serviceList = services.data ?? []

  const serviceCounts = serviceList.reduce((counts, service) => {
    counts[service.category] = (counts[service.category] ?? 0) + 1
    return counts
  }, {})

  const run = async (action) => {
    setPageError('')
    try {
      await action()
    } catch (error) {
      setPageError(errorMessage(error))
    }
  }

  // ---------- категорії ----------
  const handleCreateCategory = async (row) => {
    const maxOrder = Math.max(0, ...categoryList.map((c) => c.sort_order))
    // row = { id: службовий cat-xxxxxx (генерує редактор), label }
    const created = await createServiceCategory({ ...row, sort_order: maxOrder + 1 })
    categories.setData((current) => [...current, created])
  }

  const handleUpdateCategory = async (id, patch) => {
    const updated = await updateServiceCategory(id, patch)
    categories.setData((current) => current.map((c) => (c.id === id ? updated : c)))
  }

  const handleDeleteCategory = async (id) => {
    await deleteServiceCategory(id)
    categories.setData((current) => current.filter((c) => c.id !== id))
  }

  const handleMoveCategory = (index, delta) =>
    run(async () => {
      await swapSortOrder('service_categories', categoryList[index], categoryList[index + delta])
      await categories.reload()
    })

  // ---------- послуги ----------
  const handleCreate = async (row) => {
    const maxOrder = Math.max(0, ...serviceList.map((s) => s.sort_order))
    const created = await createService({ ...row, sort_order: maxOrder + 1 })
    services.setData((current) => [...current, created])
    setIsAdding(false)
  }

  const handleUpdate = async (id, row) => {
    const patch = { ...row }
    delete patch.id // id послуги не змінюється (на нього посилаються заявки)
    const updated = await updateService(id, patch)
    services.setData((current) => current.map((s) => (s.id === id ? updated : s)))
  }

  const handleDelete = (id) => {
    if (!window.confirm('Видалити послугу? У старих заявках лишиться її назва.')) return
    run(async () => {
      await deleteService(id)
      services.setData((current) => current.filter((s) => s.id !== id))
    })
  }

  /** Порядок змінюється в межах категорії (так послуги й показуються на сайті). */
  const handleMove = (group, index, delta) =>
    run(async () => {
      await swapSortOrder('services', group[index], group[index + delta])
      await services.reload()
    })

  const error = categories.error || services.error
  const isLoading = categories.isLoading || services.isLoading

  return (
    <>
      <header className="a-page-head">
        <div>
          <h1 className="a-title">Прайс</h1>
          <p className="a-subtitle">
            Що бачать клієнтки в секції «Cennik» і у формі запису. Від тривалості послуги залежить,
            які години вільні для запису. Тексти - трьома мовами, польська обов&apos;язкова.
          </p>
        </div>
        {!isAdding && categoryList.length > 0 && (
          <Button icon="plus" onClick={() => setIsAdding(true)}>
            Додати послугу
          </Button>
        )}
      </header>

      {error && <p className="a-error">{errorMessage(error)}</p>}
      {pageError && <p className="a-error">{pageError}</p>}
      {isLoading && <p className="a-muted">Завантаження…</p>}

      {categories.data && (
        <CategoriesEditor
          categories={categoryList}
          itemCounts={serviceCounts}
          countLabel={(count) => plural(count, SERVICE_WORDS)}
          hint="Категорії - це картки прайсу на сайті (Blond, Koloryzacja…). Порожні категорії на сайті не видно. Категорію з послугами видалити не можна - спершу перенесіть послуги в іншу."
          onCreate={handleCreateCategory}
          onUpdate={handleUpdateCategory}
          onDelete={handleDeleteCategory}
          onMove={handleMoveCategory}
        />
      )}

      {isAdding && (
        <div className="services-admin__new">
          <ServiceEditor
            isNew
            categories={categoryList}
            onSave={handleCreate}
            onCancel={() => setIsAdding(false)}
          />
        </div>
      )}

      {!isLoading &&
        categoryList.map((category) => {
          const group = serviceList.filter((service) => service.category === category.id)
          return (
            <section key={category.id} className="services-admin__group">
              <h2 className="a-section-title services-admin__title">
                {categoryLabel(category)}
                <span className="a-muted">{plural(group.length, SERVICE_WORDS)}</span>
              </h2>

              {group.length === 0 ? (
                <p className="a-empty">У цій категорії ще немає послуг.</p>
              ) : (
                <div className="a-stack">
                  {group.map((service, index) => (
                    <ServiceEditor
                      key={service.id}
                      service={service}
                      categories={categoryList}
                      onSave={(row) => handleUpdate(service.id, row)}
                      onDelete={() => handleDelete(service.id)}
                      onMoveUp={index > 0 ? () => handleMove(group, index, -1) : undefined}
                      onMoveDown={
                        index < group.length - 1 ? () => handleMove(group, index, 1) : undefined
                      }
                    />
                  ))}
                </div>
              )}
            </section>
          )
        })}

      {!isLoading && categoryList.length === 0 && (
        <p className="a-empty">Спершу додайте категорію прайсу (вище), потім послуги.</p>
      )}
    </>
  )
}
