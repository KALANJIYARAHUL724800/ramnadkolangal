import { useEffect, useState } from 'react'
import { Menu, X } from 'lucide-react'
import { KolamEmblem } from './KolamOrnament'

const NAV_ITEMS = [
  { label: 'Creation', href: '#experience' },
  { label: 'About Kolam', href: '#about' },
  { label: 'Traditional Designs', href: '#designs' },
  { label: 'Celebration', href: '#celebration' },
]

export default function Navbar({ onNavigate }) {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    let ticking = false
    const onScroll = () => {
      if (ticking) return
      ticking = true
      requestAnimationFrame(() => {
        setScrolled(window.scrollY > 36)
        ticking = false
      })
    }

    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const handleLinkClick = (e, href) => {
    e.preventDefault()
    setMenuOpen(false)
    if (onNavigate) {
      onNavigate(href)
      return
    }
    const target = document.querySelector(href)
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  return (
    <header className={`rk-navbar ${scrolled ? 'rk-navbar--scrolled' : ''}`}>
      <div className="container-xl rk-navbar-inner">
        <a
          href="#hero"
          className="rk-brand"
          onClick={(e) => handleLinkClick(e, '#hero')}
          aria-label="Ramnad Kolangal Home"
        >
          <KolamEmblem size={32} className="rk-brand-icon" />
          <span className="rk-brand-text">
            <span className="rk-brand-title">RAMNAD KOLANGAL</span>
            <span className="rk-brand-sub">Heritage Threshold Art</span>
          </span>
        </a>

        <nav className="rk-nav-links d-none d-lg-flex" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="rk-nav-link"
              onClick={(e) => handleLinkClick(e, item.href)}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <button
          type="button"
          className="rk-menu-btn d-lg-none"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {menuOpen && (
        <nav className="rk-mobile-drawer d-lg-none" aria-label="Mobile navigation">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="rk-mobile-link"
              onClick={(e) => handleLinkClick(e, item.href)}
            >
              {item.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  )
}
