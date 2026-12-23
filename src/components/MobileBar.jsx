import { Link, useLocation } from 'react-router-dom'
import { FaCarSide, FaWhatsapp } from 'react-icons/fa'
import { FiPhone } from 'react-icons/fi'
import { PHONE_E164, whatsappLink } from '../lib/siteConfig'
import './MobileBar.css'

/** Acciones principales al alcance del pulgar. La ficha de cada carro trae la suya. */
export default function MobileBar() {
  const { pathname } = useLocation()
  if (pathname.startsWith('/vehiculo/')) return null

  return (
    <nav className="mobile-bar on-dark" aria-label="Accesos rápidos">
      <Link to="/inventario" className="mobile-bar__item">
        <FaCarSide aria-hidden="true" />
        Inventario
      </Link>
      <a
        href={whatsappLink('Hola, quiero información sobre sus vehículos.')}
        className="mobile-bar__item mobile-bar__item--main"
        target="_blank"
        rel="noopener noreferrer"
      >
        <FaWhatsapp aria-hidden="true" />
        WhatsApp
      </a>
      <a href={`tel:${PHONE_E164}`} className="mobile-bar__item">
        <FiPhone aria-hidden="true" />
        Llamar
      </a>
    </nav>
  )
}
