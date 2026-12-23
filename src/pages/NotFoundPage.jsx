import { Link } from 'react-router-dom'
import SEO from '../components/SEO'
import './LegalPage.css'

export default function NotFoundPage() {
  return (
    <div className="page">
      <SEO title="Página no encontrada" noIndex />
      <div className="container not-found">
        <h1>Esta página no existe</h1>
        <p className="lead">
          Error 404. El enlace está incompleto o la página se movió. Los
          vehículos siguen en el inventario.
        </p>
        <div className="not-found__actions">
          <Link to="/inventario" className="btn btn--primary">Explorar inventario</Link>
          <Link to="/" className="btn btn--outline">Ir al inicio</Link>
        </div>
      </div>
    </div>
  )
}
