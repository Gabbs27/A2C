import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTone } from '../hooks/useTone'
import { estimateMonthly } from '../lib/finance'
import {
  formatDOP, formatKm, formatUSD, imageSources, labelFor, normalizeKey,
  primaryImage, vehicleName,
} from '../lib/vehicles'
import VehicleName from './VehicleName'
import { toneStyle } from '../lib/tone'
import './VehicleCard.css'

export default function VehicleCard({
  vehicle,
  exchangeRate,
  poster = false,
  sizes = '(max-width: 639px) 100vw, (max-width: 1099px) 50vw, 25vw',
  onCompareToggle,
  isComparing = false,
  compareDisabled = false,
}) {
  const image = primaryImage(vehicle)
  const [photoReady, setPhotoReady] = useState(false)
  const tone = useTone(image?.image_url, photoReady)
  const name = vehicleName(vehicle)
  const price = formatUSD(vehicle.price_usd)
  const pesos = formatDOP(vehicle.price_usd, exchangeRate)
  const status = normalizeKey(vehicle.status)
  const monthly = status === 'vendido' ? null : estimateMonthly(vehicle.price_usd)
  const facts = [
    vehicle.year,
    formatKm(vehicle.mileage),
    labelFor('transmission', vehicle.transmission),
    labelFor('fuel_type', vehicle.fuel_type),
  ].filter(Boolean)

  return (
    <article
      className={`v-card tone on-dark${poster ? ' v-card--poster' : ''}${status === 'vendido' ? ' is-sold' : ''}`}
      style={status === 'vendido' ? undefined : toneStyle(tone)}
    >
      <div className="v-card__media">
        {image ? (
          <img
            {...imageSources(image.image_url, sizes)}
            alt=""
            loading="lazy"
            decoding="async"
            onLoad={() => setPhotoReady(true)}
          />
        ) : (
          <span className="v-card__no-photo">Foto en camino</span>
        )}
        {status && status !== 'disponible' && (
          <span className={`status status--${status} v-card__status`}>
            {labelFor('status', status)}
          </span>
        )}
      </div>

      <div className="v-card__body">
        <h3 className="v-card__title">
          {/* El enlace se estira sobre toda la tarjeta (ver CSS) */}
          <Link to={`/vehiculo/${vehicle.id}`}>
            <VehicleName vehicle={vehicle} />
          </Link>
        </h3>
        <ul className="v-card__facts tabular">
          {facts.map((fact) => <li key={fact}>{fact}</li>)}
        </ul>
        <div className="v-card__prices tabular">
          <p>
            <span className="v-card__price">{price || 'Consultar precio'}</span>
            {pesos && <span className="v-card__pesos">{pesos}</span>}
          </p>
          {monthly && (
            <p className="v-card__monthly">
              <strong>{formatUSD(monthly)}</strong> al mes
              <span className="sr-only">, cuota estimada</span>
            </p>
          )}
        </div>
      </div>

      {onCompareToggle && (
        <label className="v-card__compare">
          <input
            type="checkbox"
            checked={isComparing}
            disabled={compareDisabled && !isComparing}
            onChange={() => onCompareToggle(vehicle.id)}
          />
          Comparar<span className="sr-only"> {name} {vehicle.year}</span>
        </label>
      )}
    </article>
  )
}

/** Misma anatomía que la tarjeta, para que la carga no mueva la página. */
export function VehicleCardSkeleton({ poster = false }) {
  return (
    <div className={`v-card tone v-card--skeleton${poster ? ' v-card--poster' : ''}`} aria-hidden="true">
      <div className="v-card__media" />
      <div className="v-card__body">
        <span style={{ width: '62%' }} />
        <span style={{ width: '84%' }} />
        <span style={{ width: '46%' }} />
      </div>
    </div>
  )
}
