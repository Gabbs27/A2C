import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { FiMenu, FiX } from 'react-icons/fi'
import { SITE_NAME } from '../lib/siteConfig'
import { WhatsAppLink } from './ExternalLink'
import './Header.css'

const NAV_ITEMS = [
  { label: 'Inventario', to: '/inventario' },
  { label: 'Vende tu carro', to: '/#vender' },
  { label: 'Financiamiento', to: '/#financiamiento' },
  { label: 'Servicios', to: '/#servicios' },
  { label: 'Contacto', to: '/#contacto' },
]

export const LOGO = `${import.meta.env.BASE_URL}logo-a2c-compact.webp`

function NavItem({ item, className }) {
  // Las anclas de la portada no son "la página actual": solo Inventario se marca
  if (item.to.includes('#')) {
    return <Link to={item.to} className={className}>{item.label}</Link>
  }
  return <NavLink to={item.to} className={className}>{item.label}</NavLink>
}

export default function Header() {
  const [isOpen, setIsOpen] = useState(false)
  const { key } = useLocation()
  const menuButton = useRef(null)
  const headerRef = useRef(null)

  // Cualquier navegación cierra el menú, incluso a la misma sección
  useEffect(() => {
    setIsOpen(false)
  }, [key])

  useEffect(() => {
    if (!isOpen) return undefined
    const { overflow } = document.body.style
    document.body.style.overflow = 'hidden'

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsOpen(false)
        menuButton.current?.focus()
      }
      if (event.key !== 'Tab') return
      // El foco circula entre la cabecera y el menú mientras está abierto
      const items = [...headerRef.current.querySelectorAll('a, button')].filter(
        (el) => el.offsetParent !== null
      )
      const edge = event.shiftKey ? items[0] : items[items.length - 1]
      if (document.activeElement === edge) {
        event.preventDefault()
        ;(event.shiftKey ? items[items.length - 1] : items[0]).focus()
      }
    }
    // Al pasar a escritorio el menú deja de existir: no dejar la página bloqueada
    const wide = window.matchMedia('(min-width: 1024px)')
    const onWide = () => wide.matches && setIsOpen(false)

    document.addEventListener('keydown', onKeyDown)
    wide.addEventListener('change', onWide)
    return () => {
      document.body.style.overflow = overflow
      document.removeEventListener('keydown', onKeyDown)
      wide.removeEventListener('change', onWide)
    }
  }, [isOpen])

  return (
    <header className="header on-dark" ref={headerRef}>
      <div className="container header__bar">
        <Link to="/" className="header__logo">
          <img src={LOGO} alt={`${SITE_NAME}, inicio`} width="420" height="145" />
        </Link>

        <nav className="header__nav" aria-label="Principal">
          {NAV_ITEMS.map((item) => (
            <NavItem key={item.to} item={item} className="header__link" />
          ))}
        </nav>

        <WhatsAppLink
          message="Hola, quiero información sobre sus vehículos."
          className="btn btn--sm btn--whatsapp header__cta"
        >
          Escríbenos
        </WhatsAppLink>

        <button
          type="button"
          ref={menuButton}
          className="header__menu-button"
          aria-expanded={isOpen}
          aria-controls="menu-movil"
          onClick={() => setIsOpen((open) => !open)}
        >
          {isOpen ? <FiX aria-hidden="true" /> : <FiMenu aria-hidden="true" />}
          {isOpen ? 'Cerrar' : 'Menú'}
        </button>
      </div>

      <nav id="menu-movil" className="header__menu" aria-label="Menú" hidden={!isOpen}>
        {NAV_ITEMS.map((item) => (
          <NavItem key={item.to} item={item} className="header__menu-link" />
        ))}
      </nav>
    </header>
  )
}
