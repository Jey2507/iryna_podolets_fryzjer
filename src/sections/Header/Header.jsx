import { useEffect, useState } from 'react'
import Button from '../../components/Button/Button'
import Icon from '../../components/Icon/Icon'
import Logo from '../../components/Logo/Logo'
import LanguageSwitcher from '../../components/LanguageSwitcher/LanguageSwitcher'
import { navSectionIds } from '../../data/site'
import useActiveSection from '../../hooks/useActiveSection'
import useLockBodyScroll from '../../hooks/useLockBodyScroll'
import useI18n from '../../i18n/useI18n'
import './Header.css'

const SCROLL_THRESHOLD = 40

export default function Header() {
  const { t } = useI18n()
  const [isScrolled, setIsScrolled] = useState(() => window.scrollY > SCROLL_THRESHOLD)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const activeId = useActiveSection(navSectionIds)

  useLockBodyScroll(isMenuOpen)

  // Прозорий хедер над Hero -> світлий з блюром після прокрутки.
  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > SCROLL_THRESHOLD)
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Закриття мобільного меню клавішею Escape.
  useEffect(() => {
    if (!isMenuOpen) return
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setIsMenuOpen(false)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isMenuOpen])

  const closeMenu = () => setIsMenuOpen(false)
  const isSolid = isScrolled || isMenuOpen

  return (
    <header className={`header ${isSolid ? 'header--solid' : ''}`}>
      <div className="container header__inner">
        <a href="#top" className="header__logo" onClick={closeMenu}>
          <Logo />
        </a>

        <nav
          id="main-nav"
          className={`header__nav ${isMenuOpen ? 'header__nav--open' : ''}`}
          aria-label={t.nav.ariaLabel}
        >
          <ul className="header__links">
            {navSectionIds.map((id) => {
              const isActive = activeId === id
              return (
                <li key={id}>
                  <a
                    href={`#${id}`}
                    className={`header__link ${isActive ? 'header__link--active' : ''}`}
                    aria-current={isActive ? 'true' : undefined}
                    onClick={closeMenu}
                  >
                    {t.nav.links[id]}
                  </a>
                </li>
              )
            })}
          </ul>

          <div className="header__actions">
            <LanguageSwitcher />
            <Button
              href="#booking"
              variant="primary"
              className="header__cta"
              onClick={closeMenu}
            >
              {t.nav.book}
            </Button>
          </div>
        </nav>

        <button
          type="button"
          className="header__burger"
          aria-expanded={isMenuOpen}
          aria-controls="main-nav"
          aria-label={isMenuOpen ? t.nav.closeMenu : t.nav.openMenu}
          onClick={() => setIsMenuOpen((open) => !open)}
        >
          <Icon name={isMenuOpen ? 'close' : 'menu'} size={26} />
        </button>
      </div>
    </header>
  )
}
