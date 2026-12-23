import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useInventory } from '../hooks/useInventory'
import { usePageTone, useTone } from '../hooks/useTone'
import { estimateMonthly, estimateTerms } from '../lib/finance'
import { bestForBudget, filterVehicles } from '../lib/filters'
import {
  bodyTypePlural, formatDOP, formatUSD, imageSources, normalizeKey, optionsFor,
  primaryImage, vehicleName,
} from '../lib/vehicles'
import { FINANCING } from '../lib/siteConfig'
import { WhatsAppLink } from './ExternalLink'
import VehicleName from './VehicleName'
import './Hero.css'

const MODES = {
  cuota: { param: 'cuota_max', step: 50, start: 1250, bounds: [300, 4000], label: 'Cuota al mes' },
  precio: { param: 'price_max', step: 1000, start: 60000, bounds: [10000, 150000], label: 'Precio' },
}
const PHOTO_SIZES = '(max-width: 1023px) 100vw, 62vw'

const amountOf = (vehicle, mode) =>
  mode === 'cuota' ? estimateMonthly(vehicle.price_usd) : Number(vehicle.price_usd)

/** Límites del deslizador según lo que hay a la venta. */
function budgetBounds(vehicles, mode) {
  const { step, bounds } = MODES[mode]
  const amounts = vehicles.map((v) => amountOf(v, mode)).filter((n) => n > 0)
  if (!amounts.length) return bounds
  return [Math.floor(Math.min(...amounts) / step) * step, Math.ceil(Math.max(...amounts) / step) * step]
}

/** La foto nueva aparece ya cargada, encima de la anterior. */
function StagePhoto({ url, alt }) {
  const [layers, setLayers] = useState([])

  useEffect(() => {
    if (!url) {
      setLayers([])
      return undefined
    }
    let active = true
    const show = () =>
      active && setLayers((prev) => [...prev.filter((l) => l !== url).slice(-1), url])
    if (!layers.length) {
      show()
      return undefined
    }
    // Al arrastrar se pasa por varios carros: solo se carga donde se detiene
    const timer = setTimeout(() => {
      const next = new Image()
      const { src, srcSet = '' } = imageSources(url)
      Object.assign(next, { sizes: PHOTO_SIZES, srcset: srcSet, src })
      next.decode().then(show, show)
    }, 80)
    return () => {
      active = false
      clearTimeout(timer)
    }
    // `layers` se lee solo para saber si es la primera foto
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url])

  return layers.map((layer, i) => (
    <img
      key={layer}
      className="stage__photo"
      {...imageSources(layer, PHOTO_SIZES)}
      alt={i === layers.length - 1 ? alt : ''}
      fetchpriority="high"
    />
  ))
}

export default function Hero() {
  const navigate = useNavigate()
  const { data } = useInventory()
  const [mode, setMode] = useState('cuota')
  const [budget, setBudget] = useState({ cuota: MODES.cuota.start, precio: MODES.precio.start })
  const [bodyType, setBodyType] = useState('')

  const vehicles = useMemo(() => data?.vehicles || [], [data])
  const onSale = useMemo(
    () => vehicles.filter((v) => normalizeKey(v.status) !== 'vendido'),
    [vehicles]
  )
  // Primero los tipos de los que hay más
  const bodyTypes = useMemo(() => {
    const amount = (type) => onSale.filter((v) => normalizeKey(v.body_type) === type.value).length
    return optionsFor(onSale, 'body_type').sort((a, b) => amount(b) - amount(a))
  }, [onSale])

  const { param, step, label } = MODES[mode]
  const isMonthly = mode === 'cuota'
  const [min, max] = useMemo(() => budgetBounds(onSale, mode), [onSale, mode])
  const value = Math.min(Math.max(budget[mode], min), max)
  const noLimit = value >= max
  const position = (amount) => (amount - min) / (max - min || 1)

  const filters = { body_type: bodyType, ...(noLimit ? {} : { [param]: String(value) }) }
  // El botón anuncia lo mismo que mostrará el inventario, vendidos incluidos
  const count = filterVehicles(vehicles, filters).length
  const { vehicle, fits } = useMemo(
    () => bestForBudget(onSale, { body_type: bodyType, ...(noLimit ? {} : { [param]: String(value) }) }),
    [onSale, bodyType, noLimit, param, value]
  )
  const marks = onSale.filter((v) => !bodyType || normalizeKey(v.body_type) === bodyType)

  const photo = primaryImage(vehicle)?.image_url
  const tone = useTone(photo)
  const lastTone = useRef(null)
  if (tone) lastTone.current = tone
  usePageTone(lastTone.current)

  const [amount, suffix] = [formatUSD(value).replace('US$', ''), noLimit ? ' o más' : '']
  const name = vehicle && `${vehicleName(vehicle)} ${vehicle.year}`

  const handleSubmit = (event) => {
    event.preventDefault()
    const query = new URLSearchParams(Object.entries(filters).filter(([, v]) => v)).toString()
    navigate(`/inventario${query ? `?${query}` : ''}`)
  }

  const request = `Hola, busco ${bodyType ? bodyTypePlural(bodyType).toLowerCase() : 'un carro'} ${
    isMonthly ? 'con cuota de hasta' : 'de hasta'} ${formatUSD(value)}${isMonthly ? ' al mes' : ''}`

  return (
    <section className="stage tone on-dark" aria-labelledby="hero-title">
      <div className="stage__scene">
        <StagePhoto url={photo} alt={name || ''} />
      </div>

      <div className="container stage__grid">
        <form className="stage__form" onSubmit={handleSubmit} aria-label="Buscar en el inventario">
          <h1 id="hero-title">
            {isMonthly ? '¿Cuánto quieres pagar al mes por tu carro?' : '¿Cuánto quieres pagar por tu carro?'}
          </h1>
          <p className="stage__lead">Nuevos y usados en Santo Domingo, inspeccionados y con historial.</p>

          <output className={`stage__amount tabular${amount.length > 5 ? ' is-long' : ''}`} htmlFor="budget">
            <span className="stage__currency">US$</span>{amount}
          </output>
          <p className="stage__pesos tabular">
            {formatDOP(value, data?.exchangeRate) || '\u00a0'}{isMonthly && ' al mes'}{suffix}
          </p>

          <div className="stage__slider">
            {/* Una marca por carro a la venta: se ve dónde hay más de dónde escoger */}
            <div className="stage__marks" aria-hidden="true">
              {marks.map((v) => {
                const at = amountOf(v, mode)
                return at > 0 && (
                  <i key={v.id} className={at <= value ? 'is-in' : undefined} style={{ '--at': position(at) }} />
                )
              })}
            </div>
            <input
              id="budget"
              type="range"
              className="range"
              min={min}
              max={max}
              step={step}
              value={value}
              onChange={(e) => setBudget((b) => ({ ...b, [mode]: Number(e.target.value) }))}
              style={{ '--fill': `${position(value) * 100}%` }}
              aria-label={label}
              aria-valuetext={`${formatUSD(value)}${suffix}${name && fits ? `, ${name}` : ''}`}
            />
          </div>

          <fieldset className="stage__types">
            <legend className="sr-only">Tipo de carro</legend>
            {[{ value: '' }, ...bodyTypes].map((option) => (
              <label key={option.value}>
                <input
                  type="radio"
                  name="body-type"
                  value={option.value}
                  checked={bodyType === option.value}
                  onChange={() => setBodyType(option.value)}
                />
                {option.value ? bodyTypePlural(option.value) : 'Todos'}
              </label>
            ))}
          </fieldset>

          <div className="stage__submit">
            {data && count === 0 ? (
              <WhatsAppLink message={`${request}. ¿Me avisan si llega uno?`} className="btn btn--lg btn--primary">
                Pídelo por WhatsApp
              </WhatsAppLink>
            ) : (
              <button type="submit" className="btn btn--lg btn--primary tabular">
                {data ? `Ver ${count} ${count === 1 ? 'vehículo' : 'vehículos'}` : 'Ver inventario'}
              </button>
            )}
            <button
              type="button"
              className="stage__mode"
              onClick={() => setMode(isMonthly ? 'precio' : 'cuota')}
            >
              {isMonthly ? 'Buscar por precio' : 'Buscar por cuota al mes'}
            </button>
          </div>
          <p className="stage__terms">
            {isMonthly
              ? `Cuota estimada ${estimateTerms()}.`
              : 'Precio en dólares, con el equivalente en pesos.'}
          </p>
        </form>

        {/* Mientras carga guarda su sitio, para que nada salte al aparecer */}
        {!data && <div className="stage__car stage__car--loading" aria-hidden="true" />}
        {vehicle && (
          <div className="stage__car">
            <p className={fits ? 'stage__car-intro' : 'stage__car-intro is-far'}>
              {fits ? 'Con eso te llevas' : 'No hay ninguno así ahora. Lo más cercano'}
            </p>
            <p className="stage__car-name">
              <Link to={`/vehiculo/${vehicle.id}`}><VehicleName vehicle={vehicle} year /></Link>
            </p>
            <p className="tabular">
              {isMonthly ? (
                <>
                  <strong>{formatUSD(estimateMonthly(vehicle.price_usd))} al mes</strong>{' '}
                  <span>con {formatUSD((vehicle.price_usd * FINANCING.downPct) / 100)} de inicial</span>
                </>
              ) : (
                <>
                  <strong>{formatUSD(vehicle.price_usd)}</strong>{' '}
                  <span>o {formatUSD(estimateMonthly(vehicle.price_usd))} al mes</span>
                </>
              )}
            </p>
          </div>
        )}
      </div>
    </section>
  )
}
