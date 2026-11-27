/** Кнопки-фільтри категорій портфоліо. categories: [{ id, label }] */
export default function PortfolioFilter({ categories, activeId, onChange, label }) {
  return (
    <div className="portfolio-filter" role="group" aria-label={label}>
      {categories.map((category) => (
        <button
          key={category.id}
          type="button"
          className={`portfolio-filter__btn ${activeId === category.id ? 'portfolio-filter__btn--active' : ''}`}
          aria-pressed={activeId === category.id}
          onClick={() => onChange(category.id)}
        >
          {category.label}
        </button>
      ))}
    </div>
  )
}
