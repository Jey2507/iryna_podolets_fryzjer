import Reveal from '../../components/Reveal/Reveal'
import SectionHeading from '../../components/SectionHeading/SectionHeading'
import useContent from '../../content/useContent'
import useI18n from '../../i18n/useI18n'
import ServiceCategory from './ServiceCategory'
import './Services.css'

const COLUMNS = 2

/**
 * Розкладає категорії у колонки однакової «висоти» (вага = кількість послуг + заголовок):
 * кожна наступна категорія йде в найкоротшу колонку. Так не лишається порожнеч,
 * коли одна категорія довга (Koloryzacja), а інші короткі.
 * `index` - початковий порядок; на мобільному колонки зникають і порядок відновлює CSS `order`.
 */
function splitIntoColumns(groups) {
  const columns = Array.from({ length: COLUMNS }, () => ({ weight: 0, items: [] }))
  groups.forEach((group, index) => {
    const shortest = columns.reduce((min, column) => (column.weight < min.weight ? column : min))
    shortest.items.push({ group, index })
    shortest.weight += group.items.length + 1
  })
  return columns.map((column) => column.items)
}

/**
 * Прайс-лист: картка на кожну категорію послуг (з бази або статичні - див. ContentProvider).
 * Порожні категорії не показуються.
 * onSelect(serviceId) - передає обрану послугу у форму запису (через App).
 */
export default function Services({ onSelect }) {
  const { t } = useI18n()
  const { services, serviceCategories } = useContent()

  const groups = serviceCategories
    .map((category) => ({
      category,
      items: services.filter((service) => service.category === category.id),
    }))
    .filter((group) => group.items.length > 0)

  return (
    <section className="section section--alt services" id="services" aria-labelledby="services-title">
      <div className="container">
        <SectionHeading
          id="services-title"
          eyebrow={t.services.eyebrow}
          title={t.services.title}
          text={t.services.text}
          align="center"
        />

        <div className="services__grid">
          {splitIntoColumns(groups).map((column, columnIndex) => (
            <div className="services__col" key={columnIndex}>
              {column.map(({ group, index }) => (
                <div className="services__cell" key={group.category.id} style={{ order: index }}>
                  <Reveal delay={columnIndex * 100}>
                    <ServiceCategory
                      category={group.category}
                      items={group.items}
                      onSelect={onSelect}
                    />
                  </Reveal>
                </div>
              ))}
            </div>
          ))}
        </div>

        <Reveal as="p" className="services__note">
          {t.services.note}
        </Reveal>
      </div>
    </section>
  )
}
