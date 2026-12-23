import { Link } from 'react-router-dom'
import {
  ADDRESS, EMAIL, PHONE_DISPLAY, PHONE_E164, SCHEDULE, SITE_NAME, SITE_TAGLINE,
  SOCIAL, whatsappLink,
} from '../lib/siteConfig'
import { formatHour } from '../lib/hours'
import ExternalLink from './ExternalLink'
import './Footer.css'

const SOCIAL_LABELS = { instagram: 'Instagram', facebook: 'Facebook' }

export default function Footer() {
  const social = Object.entries(SOCIAL).filter(([, url]) => url)

  return (
    <footer className="footer on-dark">
      <div className="container footer__grid">
        <img
          src={`${import.meta.env.BASE_URL}logo-a2c.webp`}
          alt={`${SITE_NAME}, ${SITE_TAGLINE}`}
          className="footer__logo"
          width="560"
          height="239"
          loading="lazy"
        />

        <nav aria-label="Pie de página">
          <ul className="footer__list">
            <li><Link to="/inventario">Inventario</Link></li>
            <li><Link to="/comparar">Comparar vehículos</Link></li>
            <li><Link to="/#vender">Vende tu carro</Link></li>
            <li><Link to="/#financiamiento">Financiamiento</Link></li>
          </ul>
        </nav>

        <ul className="footer__list">
          <li><a href={`tel:${PHONE_E164}`}>{PHONE_DISPLAY}</a></li>
          <li><ExternalLink href={whatsappLink()}>WhatsApp</ExternalLink></li>
          <li><a href={`mailto:${EMAIL}`}>{EMAIL}</a></li>
          {social.map(([name, url]) => (
            <li key={name}><ExternalLink href={url}>{SOCIAL_LABELS[name]}</ExternalLink></li>
          ))}
        </ul>

        <div className="footer__visit">
          <address>{ADDRESS.display}</address>
          <dl>
            {SCHEDULE.map((slot) => (
              <div key={slot.label}>
                <dt>{slot.label}</dt>
                <dd>{formatHour(slot.opens)} a {formatHour(slot.closes)}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <div className="container footer__legal">
        <p>© {new Date().getFullYear()} {SITE_NAME}</p>
        <Link to="/privacidad">Privacidad</Link>
        <Link to="/terminos">Términos</Link>
      </div>
    </footer>
  )
}
