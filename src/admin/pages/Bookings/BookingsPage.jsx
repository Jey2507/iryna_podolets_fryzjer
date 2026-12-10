import { useEffect, useMemo, useState } from 'react'
import Button from '../../../components/Button/Button'
import Icon from '../../../components/Icon/Icon'
import { toInputDate } from '../../../utils/format'
import { errorMessage } from '../../adminConfig'
import {
  createBooking,
  deleteBooking,
  fetchBookings,
  subscribeToBookings,
  updateBooking,
} from '../../api/bookingsApi'
import { fetchServices } from '../../api/contentApi'
import useAdminQuery from '../../hooks/useAdminQuery'
import BookingCard from './BookingCard'
import ClientsTable from './ClientsTable'
import ManualBookingForm from './ManualBookingForm'
import './BookingsPage.css'

const ARCHIVED = ['done', 'declined', 'cancelled']

/** Фільтри списку заявок. today - "YYYY-MM-DD". */
const FILTERS = [
  { id: 'new', label: 'Нові', test: (b) => b.status === 'new' },
  {
    id: 'upcoming',
    label: 'Підтверджені',
    test: (b, today) => b.status === 'confirmed' && b.visit_date >= today,
  },
  {
    id: 'archive',
    label: 'Архів',
    test: (b, today) =>
      ARCHIVED.includes(b.status) || (b.status === 'confirmed' && b.visit_date < today),
  },
  { id: 'all', label: 'Усі', test: () => true },
]

const matchesSearch = (booking, query) => {
  if (!query) return true
  const haystack = `${booking.name} ${booking.phone ?? ''}${booking.email ?? ''}`.toLowerCase()
  return haystack.includes(query.toLowerCase())
}

export default function BookingsPage() {
  const bookings = useAdminQuery(fetchBookings)
  const services = useAdminQuery(fetchServices)
  const [view, setView] = useState('bookings') // 'bookings' | 'clients'
  const [filterId, setFilterId] = useState('new')
  const [query, setQuery] = useState('')
  const [actionError, setActionError] = useState('')
  const [isAdding, setIsAdding] = useState(false)

  const { reload } = bookings

  // Нові заявки з'являються без перезавантаження сторінки.
  useEffect(() => subscribeToBookings(() => reload()), [reload])

  const today = toInputDate(0)
  const allBookings = useMemo(() => bookings.data ?? [], [bookings.data])

  const counts = Object.fromEntries(
    FILTERS.map((filter) => [filter.id, allBookings.filter((b) => filter.test(b, today)).length]),
  )

  const activeFilter = FILTERS.find((filter) => filter.id === filterId)
  const visibleBookings = allBookings
    .filter((booking) => activeFilter.test(booking, today) && matchesSearch(booking, query))
    // В архіві - найсвіжіші зверху.
    .sort((a, b) => (filterId === 'archive' ? b.visit_date.localeCompare(a.visit_date) : 0))

  /** Повертає true, якщо зміну збережено (картка закриває форму перенесення). */
  const handleUpdate = async (id, patch) => {
    setActionError('')
    try {
      const updated = await updateBooking(id, patch)
      bookings.setData((list) => list.map((item) => (item.id === id ? updated : item)))
      return true
    } catch (error) {
      setActionError(errorMessage(error))
      return false
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Видалити заявку назавжди?')) return
    setActionError('')
    try {
      await deleteBooking(id)
      bookings.setData((list) => list.filter((item) => item.id !== id))
    } catch (error) {
      setActionError(errorMessage(error))
    }
  }

  const handleCreate = async (row) => {
    const created = await createBooking(row)
    bookings.setData((list) => [...list, created])
    setIsAdding(false)
    setFilterId('upcoming')
  }

  return (
    <>
      <header className="a-page-head">
        <div>
          <h1 className="a-title">Заявки та клієнти</h1>
          <p className="a-subtitle">
            Заявки з сайту приходять сюди й у Telegram і одразу займають час у розкладі.
            Відхилена чи скасована заявка час звільняє.
          </p>
        </div>
        <div className="a-row">
          {!isAdding && (
            <Button icon="plus" onClick={() => setIsAdding(true)}>
              Записати клієнтку
            </Button>
          )}
          <div className="a-tabs" role="tablist" aria-label="Вигляд">
            <button
              type="button"
              role="tab"
              aria-selected={view === 'bookings'}
              className={`a-tabs__tab ${view === 'bookings' ? 'a-tabs__tab--active' : ''}`}
              onClick={() => setView('bookings')}
            >
              Заявки
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={view === 'clients'}
              className={`a-tabs__tab ${view === 'clients' ? 'a-tabs__tab--active' : ''}`}
              onClick={() => setView('clients')}
            >
              Клієнти
            </button>
          </div>
        </div>
      </header>

      {isAdding && (
        <ManualBookingForm
          services={services.data ?? []}
          onCreate={handleCreate}
          onCancel={() => setIsAdding(false)}
        />
      )}

      <div className="bookings__toolbar">
        {view === 'bookings' && (
          <div className="a-tabs" role="tablist" aria-label="Фільтр заявок">
            {FILTERS.map((filter) => (
              <button
                key={filter.id}
                type="button"
                role="tab"
                aria-selected={filterId === filter.id}
                className={`a-tabs__tab ${filterId === filter.id ? 'a-tabs__tab--active' : ''}`}
                onClick={() => setFilterId(filter.id)}
              >
                {filter.label}
                <span className="a-tabs__count">{counts[filter.id]}</span>
              </button>
            ))}
          </div>
        )}

        <label className="bookings__search">
          <Icon name="search" size={18} />
          <input
            type="search"
            className="a-input"
            placeholder="Пошук: ім'я, телефон, email"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
      </div>

      {actionError && (
        <p className="a-error bookings__error" role="alert">
          {actionError}
        </p>
      )}

      {bookings.isLoading && <p className="a-muted">Завантаження…</p>}
      {bookings.error && <p className="a-error">{errorMessage(bookings.error)}</p>}

      {!bookings.isLoading && view === 'clients' && (
        <ClientsTable bookings={allBookings.filter((b) => matchesSearch(b, query))} />
      )}

      {!bookings.isLoading && view === 'bookings' && (
        <>
          {visibleBookings.length === 0 ? (
            <p className="a-empty">Тут поки порожньо.</p>
          ) : (
            <ul className="bookings__list">
              {visibleBookings.map((booking) => (
                <BookingCard
                  key={booking.id}
                  booking={booking}
                  isPast={booking.visit_date < today}
                  onUpdate={handleUpdate}
                  onDelete={handleDelete}
                />
              ))}
            </ul>
          )}
        </>
      )}
    </>
  )
}
