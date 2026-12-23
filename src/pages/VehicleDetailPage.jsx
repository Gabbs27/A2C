import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { FiArrowLeft, FiCheck, FiPhone, FiShare2 } from 'react-icons/fi'
import { FaWhatsapp } from 'react-icons/fa'
import { useInventory } from '../hooks/useInventory'
import { usePageTone, useTone } from '../hooks/useTone'
import { fetchVehicleDetail } from '../lib/api'
import { estimateMonthly, estimateTerms } from '../lib/finance'
import { PHONE_E164, SITE_NAME, whatsappLink } from '../lib/siteConfig'
import { vehicleSchema } from '../lib/schema'
import {
  formatDOP, formatKm, formatUSD, interestMessage, labelFor, normalizeKey,
  primaryImage, similarVehicles, sortedImages, vehicleName,
} from '../lib/vehicles'
import { PageLoading } from '../components/Layout'
import SEO from '../components/SEO'
import DemoNotice from '../components/DemoNotice'
import EmptyState from '../components/EmptyState'
import FinanceCalculator from '../components/FinanceCalculator'
import Gallery from '../components/Gallery'
import VehicleCard from '../components/VehicleCard'
import VehicleName from '../components/VehicleName'
import ExternalLink, { WhatsAppLink } from '../components/ExternalLink'
import './VehicleDetailPage.css'

const SHARE_LABELS = { copied: 'Enlace copiado', error: 'No se pudo copiar' }

function ShareButton({ title }) {
  const [feedback, setFeedback] = useState(null)
  const timer = useRef(null)
  useEffect(() => () => clearTimeout(timer.current), [])

  const share = async () => {
    const url = window.location.href
    if (navigator.share) {
      // Cerrar el menú de compartir rechaza la promesa: no es un error
      await navigator.share({ title, url }).catch(() => {})
      return
    }
    const result = await navigator.clipboard.writeText(url).then(() => 'copied', () => 'error')
    setFeedback(result)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setFeedback(null), 2500)
  }

  return (
    <button type="button" className="btn btn--outline" onClick={share}>
      {feedback === 'copied' ? <FiCheck aria-hidden="true" /> : <FiShare2 aria-hidden="true" />}
      <span aria-live="polite">{SHARE_LABELS[feedback] || 'Compartir'}</span>
    </button>
  )
}

const specsOf = (v) =>
  [
    ['Marca', v.brand],
    ['Modelo', v.model],
    ['Año', v.year],
    ['Kilometraje', formatKm(v.mileage)],
    ['Motor', v.engine],
    ['Combustible', labelFor('fuel_type', v.fuel_type)],
    ['Transmisión', labelFor('transmission', v.transmission)],
    ['Tipo', labelFor('body_type', v.body_type)],
    ['Color exterior', v.color],
    ['Color interior', v.interior_color],
    ['Puertas', v.doors],
    ['Condición', labelFor('condition', v.condition)],
    ['VIN', v.vin],
  ].filter(([, value]) => value)

export default function VehicleDetailPage() {
  const { id } = useParams()
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['vehicle', id],
    queryFn: () => fetchVehicleDetail(id),
  })
  const vehicle = data?.vehicle || null
  const { data: inventory } = useInventory()
  const similar = useMemo(
    () => (vehicle && inventory ? similarVehicles(vehicle, inventory.vehicles) : []),
    [vehicle, inventory]
  )
  const images = useMemo(() => sortedImages(vehicle), [vehicle])
  // La página entera se viste del color del carro; un vendido se queda en gris
  const tone = useTone(primaryImage(vehicle)?.image_url)
  usePageTone(normalizeKey(vehicle?.status) === 'vendido' ? null : tone)

  // La barra repite el botón de contacto solo cuando el de la página no se ve
  const [actions, setActions] = useState(null)
  const [actionsVisible, setActionsVisible] = useState(true)
  useEffect(() => {
    if (!actions) return undefined
    const observer = new IntersectionObserver(([entry]) => setActionsVisible(entry.isIntersecting))
    observer.observe(actions)
    return () => observer.disconnect()
  }, [actions])

  if (isLoading) {
    return (
      <div className="detail-loading">
        <PageLoading label="Cargando vehículo…" />
      </div>
    )
  }

  if (isError || !vehicle) {
    return (
      <div className="page">
        <SEO title="Vehículo no encontrado" noIndex />
        <div className="container detail__missing">
          <EmptyState
            as="h1"
            title={isError ? 'No pudimos cargar el vehículo' : 'Vehículo no encontrado'}
            message={
              isError
                ? 'Revisa tu conexión e inténtalo de nuevo.'
                : 'Puede que ya se haya vendido o que el enlace esté incompleto.'
            }
            action={isError ? { label: 'Reintentar', onClick: () => refetch() } : undefined}
            whatsapp={`Hola, busco este vehículo que ya no aparece en la web: ${window.location.href}`}
          />
          <Link to="/inventario" className="text-link">Ver el inventario</Link>
        </div>
      </div>
    )
  }

  const name = vehicleName(vehicle)
  const status = normalizeKey(vehicle.status) || 'disponible'
  const isSold = status === 'vendido'
  const price = formatUSD(vehicle.price_usd)
  const pesos = formatDOP(vehicle.price_usd, data.exchangeRate)
  const monthly = isSold ? null : estimateMonthly(vehicle.price_usd)
  const message = isSold
    ? `Hola, vi el ${name} ${vehicle.year} que ya se vendió. ¿Tienen uno parecido?`
    : `${interestMessage(vehicle)} ${window.location.href}`
  const facts = [
    vehicle.year,
    formatKm(vehicle.mileage),
    labelFor('transmission', vehicle.transmission),
    labelFor('fuel_type', vehicle.fuel_type),
  ].filter(Boolean)

  return (
    <div className="detail">
      <SEO
        title={`${name} ${vehicle.year}`}
        description={[
          `${name} ${vehicle.year} en Santo Domingo.`,
          facts.slice(1).join(', ') && `${facts.slice(1).join(', ')}.`,
          price && `Precio: ${price}.`,
        ].filter(Boolean).join(' ')}
        url={`/vehiculo/${id}`}
        image={primaryImage(vehicle)?.image_url}
        type="product"
        // Los carros de ejemplo no deben aparecer en Google como si existieran
        noIndex={data.demo}
        jsonLd={data.demo ? undefined : vehicleSchema(vehicle)}
      />

      <div className="detail__stage tone on-dark">
        <div className="container">
          <Link to="/inventario" className="text-link detail__back">
            <FiArrowLeft aria-hidden="true" />
            Inventario
          </Link>

          <h1 className="detail__name">
            <VehicleName vehicle={vehicle} />
          </h1>

          <div className="detail__top">
            <Gallery images={images} name={`${name} ${vehicle.year}`} />

            <div className="detail__panel">
              <div className="detail__heading">
                <span className={`status status--${status}`}>{labelFor('status', status)}</span>
                <ul className="detail__facts tabular">
                  {facts.map((fact) => <li key={fact}>{fact}</li>)}
                </ul>
              </div>

              <div className="tabular">
                <p className={`detail__price${isSold ? ' is-sold' : ''}`}>{price || 'Consultar precio'}</p>
                {pesos && <p className="detail__pesos">{pesos}</p>}
              </div>
              {monthly && (
                <p className="detail__monthly tabular">
                  <strong>{formatUSD(monthly)} al mes</strong>
                  <span>Cuota estimada {estimateTerms()}</span>
                </p>
              )}

              <div className="detail__actions" ref={setActions}>
                <WhatsAppLink message={message} className="btn btn--lg btn--primary btn--block detail__main-action">
                  {isSold ? 'Pedir uno parecido' : 'Preguntar por WhatsApp'}
                </WhatsAppLink>
                <a href={`tel:${PHONE_E164}`} className="btn btn--outline">
                  <FiPhone aria-hidden="true" />
                  Llamar
                </a>
                <ShareButton title={`${name} ${vehicle.year} en ${SITE_NAME}`} />
              </div>
              {vehicle.location && <p className="detail__location">Está en {vehicle.location}</p>}
              {vehicle.instagram_url?.startsWith('https://') && (
                <ExternalLink href={vehicle.instagram_url} className="text-link">Verlo en Instagram</ExternalLink>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="container detail__info">
        <div className="detail__body">
          {vehicle.description && <p className="detail__description">{vehicle.description}</p>}

          {vehicle.features?.length > 0 && (
            <section aria-labelledby="features-title">
              <h2 id="features-title">Equipamiento</h2>
              <ul className="detail__features">
                {vehicle.features.map((feature) => (
                  <li key={feature}><FiCheck aria-hidden="true" />{feature}</li>
                ))}
              </ul>
            </section>
          )}
          {vehicle.vehicle_history && (
            <section aria-labelledby="history-title">
              <h2 id="history-title">Historial</h2>
              <p>{vehicle.vehicle_history}</p>
            </section>
          )}
          {vehicle.inspection_notes && (
            <section aria-labelledby="inspection-title">
              <h2 id="inspection-title">Notas de inspección</h2>
              <p>{vehicle.inspection_notes}</p>
            </section>
          )}
        </div>

        <section className="detail__specs" aria-labelledby="specs-title">
          <h2 id="specs-title">Especificaciones</h2>
          <dl>
            {specsOf(vehicle).map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </section>
        {data.demo && <DemoNotice />}
      </div>

      {vehicle.price_usd && !isSold && (
        <section className="section section--silver" aria-labelledby="calc-title">
          <div className="container">
            <div className="section__head"><h2 id="calc-title">Ajusta tu cuota</h2></div>
            <FinanceCalculator key={vehicle.id} vehicle={vehicle} exchangeRate={data.exchangeRate} />
          </div>
        </section>
      )}

      {similar.length > 0 && (
        <section className="section container" aria-labelledby="related-title">
          <div className="section__head"><h2 id="related-title">Parecidos a este</h2></div>
          <div className="detail__related-grid">
            {similar.map((v) => (
              <VehicleCard key={v.id} vehicle={v} exchangeRate={data.exchangeRate} />
            ))}
          </div>
        </section>
      )}

      <div className={`detail-bar on-dark${actionsVisible ? '' : ' is-shown'}`}>
        <p className="detail-bar__name">{name} {vehicle.year}</p>
        <p className="tabular">
          <strong>{isSold ? 'Vendido' : price || 'Consultar precio'}</strong>
          {monthly && <span>{formatUSD(monthly)} al mes</span>}
        </p>
        <a href={`tel:${PHONE_E164}`} className="detail-bar__call" aria-label="Llamar">
          <FiPhone aria-hidden="true" />
        </a>
        <a href={whatsappLink(message)} className="btn btn--primary" target="_blank" rel="noopener noreferrer">
          <FaWhatsapp aria-hidden="true" />
          WhatsApp
        </a>
      </div>
    </div>
  )
}
