import { Link } from 'react-router-dom'
import './Included.css'

const INCLUDED = [
  {
    title: 'Inspección técnica',
    body: 'Revisamos cada unidad antes de ponerla a la venta y te entregamos el reporte de su estado.',
  },
  {
    title: 'Historial y título limpios',
    body: 'Cada unidad viene con título limpio y su historial de servicio documentado.',
  },
  {
    title: 'Garantía',
    body: 'Tu vehículo sale con garantía. Pregúntanos qué cubre la de la unidad que te interesa.',
  },
  {
    title: 'Entrega en todo el país',
    body: 'Lo llevamos a tu provincia con la documentación al día.',
  },
  {
    title: 'Búsqueda por encargo',
    body: 'Si no está en el inventario, lo buscamos en subastas y con proveedores fuera del país.',
  },
  {
    title: 'Un asesor para ti',
    body: 'Tienes un asesor dedicado durante toda la negociación, por WhatsApp o por llamada.',
  },
]

export default function Included() {
  return (
    <section className="section" id="servicios" aria-labelledby="included-title">
      <div className="container included">
        <div className="included__intro">
          <h2 id="included-title">Qué incluye comprar con nosotros</h2>
          <Link to="/inventario" className="btn btn--dark">Ver inventario</Link>
        </div>
        <dl className="included__list">
          {INCLUDED.map((item) => (
            <div key={item.title}>
              <dt>{item.title}</dt>
              <dd>{item.body}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
