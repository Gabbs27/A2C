import './DemoNotice.css'

// Aviso cuando la página sirve el inventario de demostración (backend sin
// configurar o inaccesible). Ver src/lib/api.js.
export default function DemoNotice() {
  return (
    <p className="demo-notice" role="note">
      Inventario de demostración: los vehículos, precios y fotos son de ejemplo.
      Escríbenos para saber qué hay disponible hoy.
    </p>
  )
}
