import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FiSearch } from 'react-icons/fi'
import { useInventory } from '../hooks/useInventory'
import { estimateMonthly, estimateTerms } from '../lib/finance'
import { filterVehicles } from '../lib/filters'
import { formatDOP, formatUSD, labelFor, normalizeKey, optionsFor } from '../lib/vehicles'
import { WhatsAppLink } from './ExternalLink'
import './Finder.css'

const MODES = {
  cuota: { label: 'Cuota al mes', param: 'cuota_max', step: 50, start: 1200 },
  precio: { label: 'Precio total', param: 'price_max', step: 1000, start: 50000 },
}

const roundTo = (n, step, fn) => fn(n / step) * step

/** Límites del deslizador según lo que hay a la venta. */
function budgetBounds(vehicles, mode) {
  const { step } = MODES[mode]
  const amounts = vehicles
    .map((v) => (mode === 'cuota' ? estimateMonthly(v.price_usd) : Number(v.price_usd)))
    .filter((n) => n > 0)
  if (!amounts.length) return mode === 'cuota' ? [300, 4000] : [10000, 150000]
  return [
    roundTo(Math.min(...amounts), step, Math.floor),
    roundTo(Math.max(...amounts), step, Math.ceil),
  ]
}

export default function Finder() {
  const navigate = useNavigate()
  const { data } = useInventory()
  const [mode, setMode] = useState('cuota')
  const [budget, setBudget] = useState({ cuota: MODES.cuota.start, precio: MODES.precio.start })
  const [brand, setBrand] = useState('')
  const [bodyType, setBodyType] = useState('')

  const vehicles = useMemo(() => data?.vehicles || [], [data])
  const available = useMemo(
    () => vehicles.filter((v) => normalizeKey(v.status) !== 'vendido'),
    [vehicles]
  )
  const brands = useMemo(() => optionsFor(available, 'brand'), [available])
  const bodyTypes = useMemo(() => optionsFor(available, 'body_type'), [available])

  const { param, step } = MODES[mode]
  const [min, max] = useMemo(() => budgetBounds(available, mode), [available, mode])
  const value = Math.min(Math.max(budget[mode], min), max)
  const noLimit = value >= max

  const filters = {
    brand,
    body_type: bodyType,
    ...(noLimit ? {} : { [param]: String(value) }),
  }
  // El botón anuncia lo mismo que mostrará el inventario, vendidos incluidos;
  // si solo quedan vendidos, se ofrece pedirlo por encargo.
  const hasMatch = filterVehicles(available, filters).length > 0
  const count = filterVehicles(vehicles, filters).length

  const amountText = noLimit ? 'Sin límite' : `Hasta ${formatUSD(value)}`
  const pesos = noLimit ? null : formatDOP(value, data?.exchangeRate)

  const handleSubmit = (event) => {
    event.preventDefault()
    const query = new URLSearchParams(
      Object.entries(filters).filter(([, v]) => v)
    ).toString()
    navigate(`/inventario${query ? `?${query}` : ''}`)
  }

  const brandLabel = brands.find((b) => b.value === brand)?.label
  const request = [
    'Hola, busco',
    bodyType ? labelFor('body_type', bodyType).toLowerCase() : 'un vehículo',
    brandLabel || '',
    noLimit ? '' : `${mode === 'cuota' ? 'con cuota de hasta' : 'de hasta'} ${formatUSD(value)}${mode === 'cuota' ? ' al mes' : ''}`,
  ].filter(Boolean).join(' ')

  return (
    <form className="finder" onSubmit={handleSubmit} aria-label="Buscar en el inventario">
      <div className="finder__budget">
        <div className="finder__budget-head">
          <fieldset className="segmented">
            <legend className="sr-only">Buscar por</legend>
            {Object.entries(MODES).map(([key, m]) => (
              <label key={key}>
                <input
                  type="radio"
                  name="finder-mode"
                  value={key}
                  checked={mode === key}
                  onChange={() => setMode(key)}
                />
                {m.label}
              </label>
            ))}
          </fieldset>
          <output className="finder__amount tabular" htmlFor="finder-budget">
            {amountText}
            {pesos && <small>{pesos}</small>}
          </output>
        </div>
        <input
          id="finder-budget"
          type="range"
          className="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => setBudget((b) => ({ ...b, [mode]: Number(e.target.value) }))}
          style={{ '--fill': `${((value - min) / (max - min || 1)) * 100}%` }}
          aria-label={MODES[mode].label}
          aria-valuetext={amountText}
        />
        <p className="field__hint">
          {mode === 'cuota' ? `Cuota estimada ${estimateTerms()}.` : 'Precio en dólares, con el equivalente en pesos.'}
        </p>
      </div>

      <div className="field">
        <label htmlFor="finder-type">Tipo</label>
        <select id="finder-type" className="select" value={bodyType} onChange={(e) => setBodyType(e.target.value)}>
          <option value="">Todos</option>
          {bodyTypes.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </div>

      <div className="field">
        <label htmlFor="finder-brand">Marca</label>
        <select id="finder-brand" className="select" value={brand} onChange={(e) => setBrand(e.target.value)}>
          <option value="">Todas</option>
          {brands.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </div>

      <div className="finder__submit">
        {data && !hasMatch ? (
          <WhatsAppLink message={`${request}. ¿Me avisan si llega uno?`} className="btn btn--whatsapp btn--block">
            Pídelo por WhatsApp
          </WhatsAppLink>
        ) : (
          <button type="submit" className="btn btn--primary btn--block">
            <FiSearch aria-hidden="true" />
            <span className="tabular">
              {data ? `Ver ${count} ${count === 1 ? 'vehículo' : 'vehículos'}` : 'Ver inventario'}
            </span>
          </button>
        )}
      </div>

      <p className="finder__empty" role="status">
        {data && !hasMatch
          ? 'Ahora mismo no tenemos uno así. Dinos qué buscas y te avisamos cuando llegue.'
          : ''}
      </p>
    </form>
  )
}
