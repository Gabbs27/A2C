import { Link } from 'react-router-dom'
import { useInventory } from '../hooks/useInventory'
import { filterVehicles } from '../lib/filters'
import VehicleCard, { VehicleCardSkeleton } from './VehicleCard'
import DemoNotice from './DemoNotice'
import './Featured.css'

const LIMIT = 5

/** Los marcados como destacados; si faltan, se completa con los más recientes. */
const pickFeatured = (vehicles) => {
  const available = filterVehicles(vehicles, { status: 'disponible' })
  return [...available.filter((v) => v.featured), ...available.filter((v) => !v.featured)]
    .slice(0, LIMIT)
}

export default function Featured() {
  const { data, isPending } = useInventory()
  const vehicles = pickFeatured(data?.vehicles || [])

  return (
    <section className="section featured" id="featured" aria-labelledby="featured-title">
      <div className="container">
        <div className="section__head">
          <h2 id="featured-title">Recién llegados</h2>
          <Link to="/inventario" className="btn btn--dark">Ver todo el inventario</Link>
        </div>

        {isPending ? (
          <div className="featured__grid" role="status" aria-label="Cargando vehículos">
            {Array.from({ length: LIMIT }, (_, i) => (
              <VehicleCardSkeleton key={i} poster={i === 0} />
            ))}
          </div>
        ) : vehicles.length === 0 ? (
          <p className="lead">
            Estamos renovando el inventario. Escríbenos y te decimos qué está
            por llegar.
          </p>
        ) : (
          <div className="featured__grid">
            {vehicles.map((vehicle, i) => (
              <VehicleCard
                key={vehicle.id}
                vehicle={vehicle}
                exchangeRate={data.exchangeRate}
                poster={i === 0}
                sizes={
                  i === 0
                    ? '(max-width: 767px) 82vw, (max-width: 1099px) 100vw, 60vw'
                    : '(max-width: 767px) 82vw, (max-width: 1099px) 50vw, 40vw'
                }
              />
            ))}
          </div>
        )}
        {data?.demo && <DemoNotice />}
      </div>
    </section>
  )
}
