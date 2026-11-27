import { useState } from 'react'
import { categoryLabel, emptyLocalized, errorMessage } from '../../adminConfig'
import {
  createPortfolioCategory,
  createPortfolioItem,
  deletePortfolioCategory,
  deletePortfolioItem,
  fetchPortfolio,
  fetchPortfolioCategories,
  swapSortOrder,
  updatePortfolioCategory,
  updatePortfolioItem,
} from '../../api/contentApi'
import { uploadImage } from '../../api/storageApi'
import ImageInput from '../../components/ImageInput/ImageInput'
import useAdminQuery from '../../hooks/useAdminQuery'
import CategoriesEditor from '../../components/CategoriesEditor/CategoriesEditor'
import PortfolioCard from './PortfolioCard'
import './PortfolioPage.css'

/** Форма плитки за пропорціями фото: вертикальне -> tall, горизонтальне -> wide. */
async function detectShape(file) {
  try {
    const { width, height } = await createImageBitmap(file)
    if (height / width > 1.2) return 'tall'
    if (width / height > 1.2) return 'wide'
  } catch {
    // формат, який браузер не декодує, - не критично
  }
  return 'square'
}

export default function PortfolioPage() {
  const portfolio = useAdminQuery(fetchPortfolio)
  const categories = useAdminQuery(fetchPortfolioCategories)
  const [selectedUploadCategory, setSelectedUploadCategory] = useState('')
  const [uploadsLeft, setUploadsLeft] = useState(0)
  const [selectedFilter, setSelectedFilter] = useState('all')
  const [pageError, setPageError] = useState('')

  const list = portfolio.data ?? []
  const categoryList = categories.data ?? []
  const categoryIds = categoryList.map((category) => category.id)

  // Обрана категорія могла бути видалена - тоді беремо першу / «Усі».
  const uploadCategory = categoryIds.includes(selectedUploadCategory)
    ? selectedUploadCategory
    : (categoryIds[0] ?? '')
  const filter = categoryIds.includes(selectedFilter) ? selectedFilter : 'all'
  const visible = filter === 'all' ? list : list.filter((item) => item.category === filter)

  const photoCounts = list.reduce((counts, item) => {
    counts[item.category] = (counts[item.category] ?? 0) + 1
    return counts
  }, {})

  // ---------- категорії ----------
  const handleCreateCategory = async (row) => {
    const maxOrder = Math.max(0, ...categoryList.map((category) => category.sort_order))
    const created = await createPortfolioCategory({ ...row, sort_order: maxOrder + 1 })
    categories.setData((current) => [...current, created])
  }

  const handleUpdateCategory = async (id, patch) => {
    const updated = await updatePortfolioCategory(id, patch)
    categories.setData((current) => current.map((c) => (c.id === id ? updated : c)))
  }

  const handleDeleteCategory = async (id) => {
    await deletePortfolioCategory(id)
    categories.setData((current) => current.filter((c) => c.id !== id))
  }

  const handleMoveCategory = async (index, delta) => {
    try {
      await swapSortOrder('portfolio_categories', categoryList[index], categoryList[index + delta])
      await categories.reload()
    } catch (error) {
      setPageError(errorMessage(error))
    }
  }

  // ---------- фото ----------
  const handleUpload = async (files) => {
    if (!uploadCategory) return setPageError('Спершу створіть хоча б одну категорію.')
    setPageError('')
    setUploadsLeft(files.length)
    // Нові фото - на початок портфоліо.
    let order = Math.min(0, ...list.map((item) => item.sort_order))

    for (const file of files) {
      try {
        const [path, shape] = await Promise.all([uploadImage(file, 'portfolio'), detectShape(file)])
        order -= 1
        const created = await createPortfolioItem({
          category: uploadCategory,
          shape,
          image_path: path,
          sort_order: order,
          title: emptyLocalized(),
        })
        portfolio.setData((current) => [created, ...current])
      } catch (error) {
        setPageError(`«${file.name}»: ${errorMessage(error)}`)
      }
      setUploadsLeft((left) => left - 1)
    }
  }

  const handleUpdate = async (id, patch) => {
    const updated = await updatePortfolioItem(id, patch)
    portfolio.setData((current) => current.map((item) => (item.id === id ? updated : item)))
  }

  const handleDelete = async (item) => {
    if (!window.confirm('Видалити фото з портфоліо?')) return
    try {
      await deletePortfolioItem(item)
      portfolio.setData((current) => current.filter((i) => i.id !== item.id))
    } catch (error) {
      setPageError(errorMessage(error))
    }
  }

  const handleMove = async (index, delta) => {
    try {
      await swapSortOrder('portfolio_items', list[index], list[index + delta])
      await portfolio.reload()
    } catch (error) {
      setPageError(errorMessage(error))
    }
  }

  return (
    <>
      <header className="a-page-head">
        <div>
          <h1 className="a-title">Портфоліо</h1>
          <p className="a-subtitle">
            Фото з'являються на сайті одразу після завантаження. Підписи - трьома мовами.
          </p>
        </div>
      </header>

      {categories.error && <p className="a-error">{errorMessage(categories.error)}</p>}
      {categories.data && (
        <CategoriesEditor
          categories={categoryList}
          itemCounts={photoCounts}
          countLabel={(count) => `${count} фото`}
          hint="Назви показуються у фільтрах на сайті трьома мовами. Порожні категорії на сайті не видно. Категорію з фото видалити не можна - спершу перенесіть фото в іншу."
          onCreate={handleCreateCategory}
          onUpdate={handleUpdateCategory}
          onDelete={handleDeleteCategory}
          onMove={handleMoveCategory}
        />
      )}

      <section className="a-card portfolio-admin__upload">
        <label className="a-field">
          <span className="a-field__label">Категорія для нових фото</span>
          <select
            className="a-input"
            value={uploadCategory}
            onChange={(event) => setSelectedUploadCategory(event.target.value)}
          >
            {categoryList.map((category) => (
              <option key={category.id} value={category.id}>
                {categoryLabel(category)}
              </option>
            ))}
          </select>
        </label>
        <ImageInput
          multiple
          label={uploadsLeft > 0 ? `Завантажую… (${uploadsLeft})` : 'Завантажити фото'}
          disabled={uploadsLeft > 0 || !uploadCategory}
          onSelect={handleUpload}
        />
        <p className="a-muted portfolio-admin__tip">
          Порада: стискайте фото до ~2500 px по довшій стороні - сайт вантажитиметься швидше.
        </p>
      </section>

      {portfolio.error && <p className="a-error">{errorMessage(portfolio.error)}</p>}
      {pageError && <p className="a-error portfolio-admin__error">{pageError}</p>}

      <div className="a-tabs portfolio-admin__filter" role="tablist" aria-label="Фільтр">
        {[{ id: 'all', label: 'Усі' }, ...categoryList.map((c) => ({ id: c.id, label: categoryLabel(c) }))].map(
          (category) => (
            <button
              key={category.id}
              type="button"
              role="tab"
              aria-selected={filter === category.id}
              className={`a-tabs__tab ${filter === category.id ? 'a-tabs__tab--active' : ''}`}
              onClick={() => setSelectedFilter(category.id)}
            >
              {category.label}
            </button>
          ),
        )}
      </div>
      {filter !== 'all' && (
        <p className="a-muted portfolio-admin__tip">Змінювати порядок можна у вкладці «Усі».</p>
      )}

      {portfolio.isLoading && <p className="a-muted">Завантаження…</p>}
      {!portfolio.isLoading && visible.length === 0 && <p className="a-empty">Фото ще немає.</p>}

      <ul className="portfolio-admin__grid">
        {visible.map((item) => {
          const index = list.indexOf(item)
          const canReorder = filter === 'all'
          return (
            <PortfolioCard
              key={item.id}
              item={item}
              categories={categoryList}
              onUpdate={(patch) => handleUpdate(item.id, patch)}
              onDelete={() => handleDelete(item)}
              onMoveUp={canReorder && index > 0 ? () => handleMove(index, -1) : undefined}
              onMoveDown={canReorder && index < list.length - 1 ? () => handleMove(index, 1) : undefined}
            />
          )
        })}
      </ul>
    </>
  )
}
