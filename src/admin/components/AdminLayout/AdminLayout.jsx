import { useEffect, useState } from 'react'
import Icon from '../../../components/Icon/Icon'
import LogoMark from '../../../components/Logo/LogoMark'
import '../../../components/Logo/Logo.css'
import { brand } from '../../../data/site'
import BookingsPage from '../../pages/Bookings/BookingsPage'
import PortfolioPage from '../../pages/Portfolio/PortfolioPage'
import SchedulePage from '../../pages/Schedule/SchedulePage'
import ServicesPage from '../../pages/Services/ServicesPage'
import TestimonialsPage from '../../pages/Testimonials/TestimonialsPage'
import './AdminLayout.css'

/** Вкладки адмінки. id = hash в адресі (/admin#schedule). */
const PAGES = [
  { id: 'bookings', label: 'Заявки та клієнти', icon: 'users', Component: BookingsPage },
  { id: 'schedule', label: 'Розклад', icon: 'calendar', Component: SchedulePage },
  { id: 'services', label: 'Прайс', icon: 'tag', Component: ServicesPage },
  { id: 'portfolio', label: 'Портфоліо', icon: 'image', Component: PortfolioPage },
  { id: 'testimonials', label: 'Відгуки', icon: 'chat', Component: TestimonialsPage },
]

const readPageFromHash = () => {
  const id = window.location.hash.slice(1)
  return PAGES.some((page) => page.id === id) ? id : PAGES[0].id
}

export default function AdminLayout({ user, onSignOut }) {
  const [pageId, setPageId] = useState(readPageFromHash)

  useEffect(() => {
    const handleHashChange = () => {
      setPageId(readPageFromHash())
      // нова вкладка відкривається з початку (плавно - через scroll-behavior: smooth у global.css)
      window.scrollTo({ top: 0 })
    }
    window.addEventListener('hashchange', handleHashChange)
    return () => window.removeEventListener('hashchange', handleHashChange)
  }, [])

  const { Component } = PAGES.find((page) => page.id === pageId)

  return (
    <div className="a-layout">
      <aside className="a-sidebar">
        <a href="#bookings" className="a-sidebar__brand">
          <LogoMark size={42} className="a-sidebar__mark" />
          <span>
            {brand}
            <small>адмінка</small>
          </span>
        </a>

        <nav className="a-sidebar__nav" aria-label="Розділи адмінки">
          {PAGES.map((page) => (
            <a
              key={page.id}
              href={`#${page.id}`}
              className={`a-sidebar__link ${page.id === pageId ? 'a-sidebar__link--active' : ''}`}
              aria-current={page.id === pageId ? 'page' : undefined}
            >
              <Icon name={page.icon} size={19} />
              <span>{page.label}</span>
            </a>
          ))}
        </nav>

        <div className="a-sidebar__footer">
          <a href="/" target="_blank" rel="noreferrer" className="a-sidebar__link">
            <Icon name="external" size={18} />
            <span>Відкрити сайт</span>
          </a>
          <button type="button" className="a-sidebar__link" onClick={onSignOut}>
            <Icon name="logout" size={18} />
            <span>Вийти</span>
          </button>
          <p className="a-sidebar__user" title={user.email}>
            {user.email}
          </p>
        </div>
      </aside>

      <main className="a-main">
        {/* key = вкладка: при переході сторінка плавно з'являється (.a-page в admin.css) */}
        <div key={pageId} className="a-page">
          <Component />
        </div>
      </main>
    </div>
  )
}
