import { WhatsAppLink } from './ExternalLink'
import './EmptyState.css'

/** as="h1" cuando el aviso ocupa la página entera. */
export default function EmptyState({ as: Title = 'h2', icon: Icon, title, message, action, whatsapp, isError = false }) {
  return (
    <div className="empty-state" role={isError ? 'alert' : undefined}>
      {Icon && <Icon className="empty-state__icon" aria-hidden="true" />}
      <Title className="empty-state__title">{title}</Title>
      {message && <p>{message}</p>}
      {(action || whatsapp) && (
        <div className="empty-state__actions">
          {action && (
            <button type="button" className="btn btn--dark" onClick={action.onClick}>
              {action.label}
            </button>
          )}
          {whatsapp && (
            <WhatsAppLink message={whatsapp} className={`btn ${action ? 'btn--outline' : 'btn--dark'}`}>
              Pídelo por WhatsApp
            </WhatsAppLink>
          )}
        </div>
      )}
    </div>
  )
}
