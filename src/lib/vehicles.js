// Lectura y formato de los datos de un vehículo. El panel guarda claves sin
// acentos ("automatica", "suv") y hay registros antiguos con el texto escrito
// ("Automática"): aquí se unifican para filtrar y para mostrar.

export const normalizeKey = (value) =>
  String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase()

const LABELS = {
  body_type: {
    suv: 'Jeepeta (SUV)',
    sedan: 'Sedán',
    pickup: 'Camioneta (pickup)',
    coupe: 'Coupé',
    convertible: 'Convertible',
    van: 'Van',
    truck: 'Camión',
  },
  fuel_type: {
    gasolina: 'Gasolina',
    diesel: 'Diésel',
    electrico: 'Eléctrico',
    hibrido: 'Híbrido',
  },
  transmission: { automatica: 'Automática', manual: 'Manual' },
  condition: { nuevo: 'Nuevo', usado: 'Usado' },
  status: { disponible: 'Disponible', reservado: 'Reservado', vendido: 'Vendido' },
}

/** Texto para mostrar de un campo con opciones; si no se conoce, el valor tal cual. */
export const labelFor = (field, value) =>
  value ? LABELS[field]?.[normalizeKey(value)] ?? String(value) : null

const BODY_PLURALS = {
  suv: 'Jeepetas',
  sedan: 'Sedanes',
  pickup: 'Camionetas',
  coupe: 'Coupés',
  convertible: 'Convertibles',
  van: 'Vans',
  truck: 'Camiones',
}

/** "Jeepetas", "Sedanes"… para nombrar el grupo y no un carro. */
export const bodyTypePlural = (value) =>
  BODY_PLURALS[normalizeKey(value)] ?? labelFor('body_type', value)

/** Todas las opciones [{ value, label }] que admite un campo (formulario del panel). */
export const choicesFor = (field) =>
  Object.entries(LABELS[field]).map(([value, label]) => ({ value, label }))

/** Opciones [{ value, label }] presentes en el inventario, sin duplicados. */
export function optionsFor(vehicles, field) {
  const seen = new Map()
  vehicles.forEach((v) => {
    const key = normalizeKey(v[field])
    if (key && !seen.has(key)) seen.set(key, labelFor(field, v[field]))
  })
  return [...seen]
    .map(([value, label]) => ({ value, label }))
    .sort((a, b) => a.label.localeCompare(b.label, 'es'))
}

const number = (n, options) => Number(n).toLocaleString('en-US', options)

export const formatUSD = (n) =>
  n || n === 0 ? `US$${number(n, { maximumFractionDigits: 0 })}` : null
export const formatDOP = (usd, rate) =>
  usd && rate ? `RD$${number(usd * rate, { maximumFractionDigits: 0 })}` : null
export const formatKm = (km) => (km ? `${number(km)} km` : null)

export const vehicleName = (v) => `${v.brand} ${v.model}`

export const sortedImages = (v) =>
  [...(v?.vehicle_images || [])].sort(
    (a, b) => (a.display_order || 0) - (b.display_order || 0)
  )

export const primaryImage = (v) =>
  v?.vehicle_images?.find((img) => img.is_primary) || sortedImages(v)[0] || null

const WIDTHS = [400, 640, 960, 1280, 1600]

/**
 * src/srcSet para <img>. Solo las fotos de Unsplash se pueden pedir a otro
 * tamaño; las de Supabase Storage se sirven tal como se subieron.
 */
export function imageSources(url, sizes) {
  if (!url?.includes('images.unsplash.com') || !/[?&]w=\d+/.test(url)) return { src: url }
  const at = (w) => url.replace(/([?&]w=)\d+/, `$1${w}`)
  return {
    src: at(960),
    srcSet: WIDTHS.map((w) => `${at(w)} ${w}w`).join(', '),
    sizes,
  }
}

/**
 * Alternativas a un vehículo, de más a menos parecidas: mismo tipo, misma
 * marca y luego precio más cercano. Nunca vendidos ni el propio vehículo.
 */
export function similarVehicles(vehicle, vehicles, limit = 4) {
  const same = (v, field) => normalizeKey(v[field]) === normalizeKey(vehicle[field])
  const score = (v) => (same(v, 'body_type') ? 2 : 0) + (same(v, 'brand') ? 1 : 0)
  const gap = (v) => Math.abs((v.price_usd || 0) - (vehicle.price_usd || 0))
  return vehicles
    .filter((v) => v.id !== vehicle.id && normalizeKey(v.status) !== 'vendido')
    .sort((a, b) => score(b) - score(a) || gap(a) - gap(b))
    .slice(0, limit)
}

/** Mensaje de WhatsApp sobre un vehículo concreto. */
export const interestMessage = (v) =>
  `Hola, me interesa el ${vehicleName(v)} ${v.year}${
    v.price_usd ? ` de ${formatUSD(v.price_usd)}` : ''
  } que vi en la web. ¿Sigue disponible?`
