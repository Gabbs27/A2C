import './Included.css'

const INCLUDED = [
  {
    title: 'Inspección técnica',
    body: 'Revisamos cada vehículo antes de ponerlo a la venta y te entregamos el reporte de su estado.',
  },
  {
    title: 'Historial y título limpios',
    body: 'Cada vehículo viene con título limpio y su historial de servicio documentado.',
  },
  {
    title: 'Garantía',
    body: 'Tu vehículo sale con garantía. Pregúntanos qué cubre la del que te interesa.',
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
    <section className="section included" id="servicios" aria-labelledby="included-title">
      <div className="container">
        <h2 id="included-title" className="included__title">Revisado antes de que lo veas</h2>
        {/* El carro se planta sobre las letras del título */}
        <img
          className="included__car"
          src={`${import.meta.env.BASE_URL}carro-revisado.webp`}
          alt=""
          width="1517"
          height="573"
          loading="lazy"
        />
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
