import { useMemo, useState } from 'react'
import SectionHeading from '../../components/SectionHeading/SectionHeading'
import Reveal from '../../components/Reveal/Reveal'
import useContent from '../../content/useContent'
import { localize } from '../../i18n/localize'
import useI18n from '../../i18n/useI18n'
import { withViewTransition } from '../../utils/viewTransition'
import PortfolioFilter from './PortfolioFilter'
import PortfolioItem from './PortfolioItem'
import Lightbox from './Lightbox'
import './Portfolio.css'

export default function Portfolio() {
  const { t, lang } = useI18n()
  const { portfolio: portfolioItems, portfolioCategories } = useContent()
  const [selectedCategory, setSelectedCategory] = useState('all')
  // Індекс відкритого фото в межах відфільтрованого списку (null - лайтбокс закрито).
  const [lightboxIndex, setLightboxIndex] = useState(null)

  // Категорії редагуються в адмінці. На сайті показуємо лише ті, в яких є фото.
  const { categories, categoryLabels } = useMemo(() => {
    const labels = Object.fromEntries(
      portfolioCategories.map((category) => [category.id, localize(category.label, lang)]),
    )
    const usedIds = new Set(portfolioItems.filter((item) => item.photo).map((item) => item.category))
    return {
      categoryLabels: labels,
      categories: [
        { id: 'all', label: t.portfolio.categories.all },
        ...portfolioCategories
          .filter((category) => usedIds.has(category.id))
          .map((category) => ({ id: category.id, label: labels[category.id] })),
      ],
    }
  }, [portfolioCategories, portfolioItems, t, lang])

  // Обрану категорію могли видалити або спорожнити - тоді показуємо всі фото.
  const activeCategory = categories.some((category) => category.id === selectedCategory)
    ? selectedCategory
    : 'all'

  // Відфільтровані роботи з перекладеними назвами.
  const filteredItems = useMemo(
    () =>
      portfolioItems
        .filter((item) => item.photo)
        .filter((item) => activeCategory === 'all' || item.category === activeCategory)
        .map((item) => ({
          ...item,
          title: localize(item.title, lang),
          categoryLabel: categoryLabels[item.category] ?? '',
        })),
    [portfolioItems, activeCategory, categoryLabels, lang],
  )

  // Плитки мають власні view-transition-name, тож при зміні фільтра вони плавно переїжджають.
  // scope 'portfolio': анімуються лише плитки, без знімка всієї сторінки (інакше на телефоні вона смикається).
  const handleCategoryChange = (id) => {
    if (id === activeCategory) return
    withViewTransition(() => setSelectedCategory(id), { scope: 'portfolio' })
  }

  const handleNavigate = (step) => {
    setLightboxIndex((index) => (index + step + filteredItems.length) % filteredItems.length)
  }

  return (
    <section className="section portfolio" id="portfolio" aria-labelledby="portfolio-title">
      <div className="container">
        <div className="portfolio__head">
          <SectionHeading
            id="portfolio-title"
            eyebrow={t.portfolio.eyebrow}
            title={t.portfolio.title}
            text={t.portfolio.text}
          />
          <Reveal>
            <PortfolioFilter
              categories={categories}
              activeId={activeCategory}
              onChange={handleCategoryChange}
              label={t.portfolio.filterLabel}
            />
          </Reveal>
        </div>

        <ul className="portfolio__grid">
          {filteredItems.map((item, index) => (
            <PortfolioItem
              key={item.id}
              item={item}
              openLabel={t.portfolio.open(item.title)}
              onOpen={() => setLightboxIndex(index)}
            />
          ))}
        </ul>
      </div>

      {lightboxIndex !== null && (
        <Lightbox
          items={filteredItems}
          index={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onNavigate={handleNavigate}
        />
      )}
    </section>
  )
}
