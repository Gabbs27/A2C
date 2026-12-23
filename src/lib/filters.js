// Filtros del inventario. Viven en la URL para poder compartir una búsqueda
// y para que el buscador de la portada abra el inventario ya filtrado.
import { estimateMonthly } from './finance.js'
import { labelFor, normalizeKey, formatUSD } from './vehicles.js'

export const SORT_OPTIONS = [
  { value: 'recent', label: 'Más recientes' },
  { value: 'price_asc', label: 'Precio: menor a mayor' },
  { value: 'price_desc', label: 'Precio: mayor a menor' },
  { value: 'year_desc', label: 'Año: más nuevos' },
  { value: 'mileage_asc', label: 'Menos kilometraje' },
]

const CHOICE_FIELDS = ['body_type', 'fuel_type', 'transmission', 'condition', 'status']
export const FILTER_KEYS = [
  'search', 'brand', ...CHOICE_FIELDS,
  'cuota_max', 'price_min', 'price_max', 'year_min', 'year_max',
]

export const readFilters = (params) =>
  Object.fromEntries(FILTER_KEYS.map((k) => [k, params.get(k) || '']))

export const countFilters = (filters) =>
  FILTER_KEYS.filter((k) => k !== 'search' && filters[k]).length

/** Etiquetas legibles de los filtros activos: [{ key, label }] */
export function activeFilterChips(filters, brandLabel = filters.brand) {
  const chips = []
  if (filters.search) chips.push({ key: 'search', label: `“${filters.search}”` })
  if (filters.brand) chips.push({ key: 'brand', label: brandLabel })
  CHOICE_FIELDS.forEach((k) => {
    if (filters[k]) chips.push({ key: k, label: labelFor(k, filters[k]) })
  })
  if (filters.cuota_max) {
    chips.push({ key: 'cuota_max', label: `Hasta ${formatUSD(filters.cuota_max)} al mes` })
  }
  if (filters.price_min) chips.push({ key: 'price_min', label: `Desde ${formatUSD(filters.price_min)}` })
  if (filters.price_max) chips.push({ key: 'price_max', label: `Hasta ${formatUSD(filters.price_max)}` })
  if (filters.year_min) chips.push({ key: 'year_min', label: `Del ${filters.year_min} en adelante` })
  if (filters.year_max) chips.push({ key: 'year_max', label: `Hasta el ${filters.year_max}` })
  return chips
}

export function filterVehicles(vehicles, filters, sort = 'recent') {
  const words = normalizeKey(filters.search).split(/\s+/).filter(Boolean)
  const cuotaMax = Number(filters.cuota_max) || null

  const result = vehicles.filter((v) => {
    if (words.length) {
      const haystack = normalizeKey(
        `${v.brand} ${v.model} ${v.year} ${labelFor('body_type', v.body_type) || ''}`
      )
      if (!words.every((w) => haystack.includes(w))) return false
    }
    if (filters.brand && normalizeKey(v.brand) !== normalizeKey(filters.brand)) return false
    if (CHOICE_FIELDS.some((k) => filters[k] && normalizeKey(v[k]) !== normalizeKey(filters[k]))) {
      return false
    }
    const price = Number(v.price_usd) || 0
    if (filters.price_min && price < Number(filters.price_min)) return false
    if (filters.price_max && (!price || price > Number(filters.price_max))) return false
    if (cuotaMax && (!price || estimateMonthly(price) > cuotaMax)) return false
    if (filters.year_min && v.year < Number(filters.year_min)) return false
    if (filters.year_max && v.year > Number(filters.year_max)) return false
    return true
  })

  const by = {
    price_asc: (a, b) => (a.price_usd || Infinity) - (b.price_usd || Infinity),
    price_desc: (a, b) => (b.price_usd || 0) - (a.price_usd || 0),
    year_desc: (a, b) => (b.year || 0) - (a.year || 0),
    mileage_asc: (a, b) => (a.mileage || 0) - (b.mileage || 0),
    recent: (a, b) => String(b.created_at || '').localeCompare(String(a.created_at || '')),
  }
  result.sort(by[sort] || by.recent)

  // Los vendidos siempre al final, respetando el orden elegido
  const isSold = (v) => normalizeKey(v.status) === 'vendido'
  return [...result.filter((v) => !isSold(v)), ...result.filter(isSold)]
}

/**
 * El mejor carro disponible para un presupuesto: el de mayor precio que entra.
 * Si no entra ninguno, el más barato de los que cumplen lo demás (fits: false).
 */
export function bestForBudget(vehicles, { cuota_max, price_max, ...rest }) {
  const candidates = filterVehicles(vehicles, { ...rest, status: 'disponible' }, 'price_desc')
    .filter((v) => v.price_usd > 0)
  const [best] = filterVehicles(candidates, { cuota_max, price_max }, 'price_desc')
  if (best) return { vehicle: best, fits: true }
  return { vehicle: candidates.at(-1) ?? null, fits: false }
}
