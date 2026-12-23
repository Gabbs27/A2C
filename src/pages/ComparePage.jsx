import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { FiAlertCircle, FiArrowLeft, FiCheck, FiMinus, FiX } from 'react-icons/fi'
import { fetchVehiclesByIds } from '../lib/api'
import { estimateMonthly, estimateTerms } from '../lib/finance'
import VehicleName from '../components/VehicleName'
import {
  formatDOP, formatKm, formatUSD, imageSources, interestMessage, labelFor,
  normalizeKey, primaryImage, vehicleName,
} from '../lib/vehicles'
import { MAX_COMPARE } from '../hooks/useCompare'
import { PageLoading } from '../components/Layout'
import { WhatsAppLink } from '../components/ExternalLink'
import EmptyState from '../components/EmptyState'
import SEO from '../components/SEO'
import DemoNotice from '../components/DemoNotice'
import './ComparePage.css'

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
// Ids válidos: uuid de Supabase o slug del inventario demo
const isValidId = (id) => UUID_RE.test(id) || id.startsWith('demo-')

const buildSpecRows = (vehicles, rate) => {
  const row = (label, read) => {
    const values = vehicles.map((v) => read(v) || '—')
    return { label, values, differs: new Set(values.map(String)).size > 1 }
  }
  return [
    row('Precio', (v) => formatUSD(v.price_usd)),
    row('En pesos', (v) => formatDOP(v.price_usd, rate)),
    row('Cuota al mes', (v) => formatUSD(estimateMonthly(v.price_usd))),
    row('Año', (v) => v.year),
    row('Kilometraje', (v) => formatKm(v.mileage)),
    row('Motor', (v) => v.engine),
    row('Combustible', (v) => labelFor('fuel_type', v.fuel_type)),
    row('Transmisión', (v) => labelFor('transmission', v.transmission)),
    row('Tipo', (v) => labelFor('body_type', v.body_type)),
    row('Color', (v) => v.color),
    row('Puertas', (v) => v.doors),
    row('Condición', (v) => labelFor('condition', v.condition)),
    row('Disponibilidad', (v) => labelFor('status', v.status)),
  ]
}

// "Cámara de reversa" y "cámara de Reversa" son el mismo equipamiento
const buildFeatureRows = (vehicles) => {
  const labels = new Map()
  const owned = vehicles.map(
    (v) =>
      new Set(
        (v.features || []).map((feature) => {
          const key = normalizeKey(feature)
          if (!labels.has(key)) labels.set(key, feature)
          return key
        })
      )
  )
  return [...labels]
    .sort(([, a], [, b]) => a.localeCompare(b, 'es'))
    .map(([key, label]) => {
      const values = owned.map((set) => set.has(key))
      return { label, values, differs: new Set(values).size > 1 }
    })
}

export default function ComparePage() {
  const [params, setParams] = useSearchParams()
  const [onlyDifferences, setOnlyDifferences] = useState(false)
  const idsParam = params.get('ids') || ''

  const ids = useMemo(
    () => [...new Set(idsParam.split(',').map((s) => s.trim()).filter(isValidId))].slice(0, MAX_COMPARE),
    [idsParam]
  )

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['compare', ids],
    queryFn: () => fetchVehiclesByIds(ids),
    enabled: ids.length > 0,
  })

  // Conserva el orden en que se eligieron
  const vehicles = useMemo(() => {
    const byId = new Map((data?.vehicles || []).map((v) => [v.id, v]))
    return ids.map((id) => byId.get(id)).filter(Boolean)
  }, [data, ids])

  const visible = (rows) => (onlyDifferences ? rows.filter((r) => r.differs) : rows)
  const specRows = visible(buildSpecRows(vehicles, data?.exchangeRate))
  const featureRows = visible(buildFeatureRows(vehicles))

  const remove = (id) => {
    const rest = ids.filter((x) => x !== id)
    setParams(rest.length ? { ids: rest.join(',') } : {})
  }

  const seo = (
    <SEO
      title="Comparar vehículos"
      description="Compara precio, cuota, especificaciones y equipamiento de hasta tres vehículos."
      url="/comparar"
      noIndex
    />
  )

  if (ids.length > 0 && isLoading) return <>{seo}<PageLoading label="Cargando comparación…" /></>

  if (isError || vehicles.length === 0) {
    return (
      <div className="page">
        {seo}
        <div className="container">
          {isError ? (
            <EmptyState
              as="h1"
              icon={FiAlertCircle}
              title="No pudimos cargar la comparación"
              message="Revisa tu conexión e inténtalo de nuevo."
              action={{ label: 'Reintentar', onClick: () => refetch() }}
              isError
            />
          ) : (
            <>
              <EmptyState
              as="h1"
                title="Compara hasta tres vehículos"
                message={
                  idsParam
                    ? 'Los vehículos de este enlace ya no están. Elige otros en el inventario.'
                    : 'Marca «Comparar» en los que te interesen y aquí los verás lado a lado.'
                }
              />
              <Link to="/inventario" className="btn btn--dark compare__go">Ir al inventario</Link>
            </>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="page compare">
      {seo}
      <div className="container">
        <Link to="/inventario" className="text-link">
          <FiArrowLeft aria-hidden="true" />
          {vehicles.length < MAX_COMPARE ? 'Agregar otro desde el inventario' : 'Inventario'}
        </Link>
        <div className="compare__head">
          <h1>Comparar</h1>
          {vehicles.length > 1 && (
            <label className="compare__toggle">
              <input
                type="checkbox"
                checked={onlyDifferences}
                onChange={(e) => setOnlyDifferences(e.target.checked)}
              />
              Ver solo las diferencias
            </label>
          )}
        </div>
        {vehicles.length < ids.length && (
          <p role="note">Algunos vehículos del enlace ya no están disponibles.</p>
        )}

        {/* Los role explícitos conservan la semántica de tabla cuando el CSS
            móvil la reordena como cuadrícula */}
        <table className="compare__table" role="table" style={{ '--cols': vehicles.length }}>
          <caption className="sr-only">Comparación de {vehicles.map(vehicleName).join(', ')}</caption>
          <thead role="rowgroup">
            <tr role="row">
              <td role="cell" className="compare__corner" />
              {vehicles.map((v) => {
                const image = primaryImage(v)
                return (
                  <th key={v.id} role="columnheader" scope="col">
                    <div className="compare__photo">
                      {image && <img {...imageSources(image.image_url, '(max-width: 767px) 50vw, 30vw')} alt="" />}
                      <button type="button" onClick={() => remove(v.id)} aria-label={`Quitar ${vehicleName(v)}`}>
                        <FiX aria-hidden="true" />
                      </button>
                    </div>
                    <Link to={`/vehiculo/${v.id}`} className="compare__name">
                      <VehicleName vehicle={v} />
                    </Link>
                  </th>
                )
              })}
            </tr>
          </thead>

          <tbody role="rowgroup" className="tabular">
            {specRows.map((row) => (
              <tr key={row.label} role="row">
                <th role="rowheader" scope="row">{row.label}</th>
                {row.values.map((value, i) => (
                  <td key={vehicles[i].id} role="cell" className={row.differs ? 'is-different' : ''}>{value}</td>
                ))}
              </tr>
            ))}
          </tbody>

          {featureRows.length > 0 && (
            <tbody role="rowgroup">
              <tr role="row" className="compare__group">
                <th role="columnheader" scope="colgroup" colSpan={vehicles.length + 1}>Equipamiento</th>
              </tr>
              {featureRows.map((row) => (
                <tr key={row.label} role="row">
                  <th role="rowheader" scope="row">{row.label}</th>
                  {row.values.map((has, i) => (
                    <td key={vehicles[i].id} role="cell" className={has ? 'compare__yes' : 'compare__no'}>
                      {has ? <FiCheck aria-hidden="true" /> : <FiMinus aria-hidden="true" />}
                      <span className="sr-only">{has ? 'Sí' : 'No'}</span>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          )}

          <tfoot role="rowgroup">
            <tr role="row">
              <td role="cell" className="compare__corner" />
              {vehicles.map((v) => (
                <td key={v.id} role="cell">
                  <WhatsAppLink message={interestMessage(v)} className="btn btn--dark btn--block">
                    Preguntar
                  </WhatsAppLink>
                </td>
              ))}
            </tr>
          </tfoot>
        </table>

        <p className="field__hint compare__terms">Cuota estimada {estimateTerms()}.</p>
        {data?.demo && <DemoNotice />}
      </div>
    </div>
  )
}
