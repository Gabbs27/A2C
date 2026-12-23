import { ADDRESS, PHONE_E164, SITE_NAME } from './siteConfig'
import { scheduleSchema } from './hours'
import { labelFor, normalizeKey, primaryImage, vehicleName } from './vehicles'

// Dirección pública del sitio. La resuelve vite.config.js según el despliegue.
export const SITE_URL = import.meta.env.VITE_SITE_URL

const AVAILABILITY = {
  disponible: 'https://schema.org/InStock',
  reservado: 'https://schema.org/LimitedAvailability',
  vendido: 'https://schema.org/SoldOut',
}

export function autoDealerSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'AutoDealer',
    name: SITE_NAME,
    url: SITE_URL,
    image: `${SITE_URL}/og.jpg`,
    telephone: PHONE_E164,
    address: {
      '@type': 'PostalAddress',
      addressCountry: ADDRESS.country,
      addressLocality: ADDRESS.locality,
      streetAddress: ADDRESS.street,
      postalCode: ADDRESS.postalCode,
    },
    openingHoursSpecification: scheduleSchema(),
  }
}

export function vehicleSchema(vehicle) {
  const url = `${SITE_URL}/vehiculo/${vehicle.id}`
  const itemCondition =
    normalizeKey(vehicle.condition) === 'nuevo'
      ? 'https://schema.org/NewCondition'
      : 'https://schema.org/UsedCondition'

  // JSON.stringify descarta las claves undefined: los datos que falten no salen
  return {
    '@context': 'https://schema.org',
    '@type': 'Car',
    name: `${vehicleName(vehicle)} ${vehicle.year}`,
    url,
    image: primaryImage(vehicle)?.image_url,
    brand: { '@type': 'Brand', name: vehicle.brand },
    model: vehicle.model,
    vehicleModelDate: String(vehicle.year),
    itemCondition,
    mileageFromOdometer: vehicle.mileage
      ? { '@type': 'QuantitativeValue', value: vehicle.mileage, unitCode: 'KMT' }
      : undefined,
    color: vehicle.color || undefined,
    fuelType: labelFor('fuel_type', vehicle.fuel_type) || undefined,
    vehicleTransmission: labelFor('transmission', vehicle.transmission) || undefined,
    bodyType: labelFor('body_type', vehicle.body_type) || undefined,
    vehicleIdentificationNumber: vehicle.vin || undefined,
    offers: vehicle.price_usd
      ? {
          '@type': 'Offer',
          price: vehicle.price_usd,
          priceCurrency: 'USD',
          url,
          itemCondition,
          availability: AVAILABILITY[normalizeKey(vehicle.status)] || AVAILABILITY.disponible,
          seller: { '@type': 'AutoDealer', name: SITE_NAME },
        }
      : undefined,
  }
}
