import { useEffect, useState } from 'react'
import {
  ADDRESS, EMAIL, PHONE_DISPLAY, PHONE_E164, SCHEDULE, SITE_NAME,
} from '../lib/siteConfig'
import { formatHour, openStatus } from '../lib/hours'
import ExternalLink, { WhatsAppLink } from './ExternalLink'
import './Contact.css'

export default function Contact() {
  const [status, setStatus] = useState(() => openStatus())

  useEffect(() => {
    const timer = setInterval(() => setStatus(openStatus()), 60_000)
    return () => clearInterval(timer)
  }, [])

  return (
    <section className="contact-section" id="contacto" aria-labelledby="contact-title">
      <div className="container contact">
        <div className="contact__info">
          <h2 id="contact-title">Ven a verlos o escríbenos</h2>
          <p className={`contact__status${status.open ? ' is-open' : ''}`}>{status.text}</p>

          <address className="contact__address">
            {ADDRESS.street}, {ADDRESS.locality} {ADDRESS.postalCode}
            <br />
            República Dominicana
            <br />
            <ExternalLink href={ADDRESS.mapsUrl} className="text-link">Cómo llegar</ExternalLink>
          </address>

          <dl className="contact__hours tabular">
            {SCHEDULE.map((slot) => (
              <div key={slot.label}>
                <dt>{slot.label}</dt>
                <dd>{formatHour(slot.opens)} a {formatHour(slot.closes)}</dd>
              </div>
            ))}
          </dl>

          <div className="contact__actions">
            <WhatsAppLink message="Hola, quiero visitar el concesionario.">WhatsApp</WhatsAppLink>
            <a href={`tel:${PHONE_E164}`} className="btn btn--outline tabular">{PHONE_DISPLAY}</a>
          </div>
          <a href={`mailto:${EMAIL}`} className="text-link">{EMAIL}</a>
        </div>

        <iframe
          className="contact__map"
          src={ADDRESS.mapsEmbed}
          title={`Mapa: ${SITE_NAME}, ${ADDRESS.locality}`}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      </div>
    </section>
  )
}
