import { FaWhatsapp } from 'react-icons/fa'
import { whatsappLink } from '../lib/siteConfig'

/** Enlace que abre en otra pestaña y lo avisa a los lectores de pantalla. */
export default function ExternalLink({ children, ...props }) {
  return (
    <a target="_blank" rel="noopener noreferrer" {...props}>
      {children}
      <span className="sr-only"> (abre en otra pestaña)</span>
    </a>
  )
}

/** Botón de WhatsApp con el mensaje ya escrito. */
export function WhatsAppLink({ message, className = 'btn btn--whatsapp', children, ...props }) {
  return (
    <ExternalLink href={whatsappLink(message)} className={className} {...props}>
      <FaWhatsapp aria-hidden="true" />
      <span>{children}</span>
    </ExternalLink>
  )
}
