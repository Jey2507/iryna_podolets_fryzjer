import { BOOKING_STATUSES, formatAdminDate } from '../../adminConfig'

/**
 * Ключ клієнта - телефон без пробілів/дужок.
 * Ручний запис без телефону групується за ім'ям (без регістру й зайвих пробілів).
 */
const clientKey = (booking) =>
  booking.phone
    ? `tel:${booking.phone.replace(/[^\d]/g, '')}`
    : `name:${booking.name.trim().toLowerCase().replace(/\s+/g, ' ')}`

/** Групує заявки за клієнтом (телефоном, а без нього - ім'ям). */
function groupClients(bookings) {
  const clients = new Map()
  for (const booking of bookings) {
    const key = clientKey(booking)
    const client = clients.get(key) ?? { key, bookings: [] }
    client.bookings.push(booking)
    clients.set(key, client)
  }

  return [...clients.values()]
    .map((client) => {
      const byCreated = [...client.bookings].sort((a, b) => b.created_at.localeCompare(a.created_at))
      const latest = byCreated[0]
      return {
        key: client.key,
        name: latest.name,
        phone: latest.phone ?? null,
        email: byCreated.find((b) => b.email)?.email ?? null,
        total: client.bookings.length,
        visits: client.bookings.filter((b) => ['confirmed', 'done'].includes(b.status)).length,
        latest,
      }
    })
    .sort((a, b) => b.latest.created_at.localeCompare(a.latest.created_at))
}

export default function ClientsTable({ bookings }) {
  const clients = groupClients(bookings)

  if (clients.length === 0) return <p className="a-empty">Клієнтів поки немає.</p>

  return (
    <div className="clients">
      <table className="clients__table">
        <thead>
          <tr>
            <th>Клієнт</th>
            <th>Контакти</th>
            <th>Заявок / візитів</th>
            <th>Остання заявка</th>
          </tr>
        </thead>
        <tbody>
          {clients.map((client) => {
            const status = BOOKING_STATUSES[client.latest.status]
            return (
              <tr key={client.key}>
                <td className="clients__name">{client.name}</td>
                <td>
                  {client.phone ? (
                    <a href={`tel:${client.phone.replace(/[^\d+]/g, '')}`}>{client.phone}</a>
                  ) : (
                    <span className="a-muted">без телефону</span>
                  )}
                  {client.email && (
                    <>
                      <br />
                      <a href={`mailto:${client.email}`} className="a-muted">
                        {client.email}
                      </a>
                    </>
                  )}
                </td>
                <td>
                  {client.total} / {client.visits}
                </td>
                <td>
                  {formatAdminDate(client.latest.visit_date, { weekday: undefined })}{' '}
                  <span className={`a-badge a-badge--${status.tone}`}>{status.label}</span>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
