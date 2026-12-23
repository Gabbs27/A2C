import test from 'node:test'
import assert from 'node:assert/strict'
import { activeFilterChips, bestForBudget, countFilters, filterVehicles, readFilters } from '../../src/lib/filters.js'
import { DEMO_VEHICLES } from '../../src/lib/demoData.js'
import { estimateMonthly } from '../../src/lib/finance.js'

const filters = (query = '') => readFilters(new URLSearchParams(query))
const ids = (query, sort) => filterVehicles(DEMO_VEHICLES, filters(query), sort).map((v) => v.id)

test('sin filtros salen todos, con el vendido al final', () => {
  const all = ids('')
  assert.equal(all.length, DEMO_VEHICLES.length)
  assert.equal(all.at(-1), 'demo-g63')
  assert.equal(ids('', 'price_desc').at(-1), 'demo-g63')
})

test('la búsqueda ignora acentos, mayúsculas y el orden de las palabras', () => {
  assert.deepEqual(ids('search=COROLLA toyota'), ['demo-corolla'])
  assert.ok(ids('search=jeepeta').includes('demo-rav4'))
  assert.deepEqual(ids('search=zzz'), [])
})

test('acepta valores antiguos en la URL', () => {
  assert.deepEqual(ids('fuel_type=Eléctrico'), ids('fuel_type=electrico'))
  assert.ok(ids('fuel_type=electrico').length > 0)
})

test('la cuota máxima compara con la cuota estimada', () => {
  const found = filterVehicles(DEMO_VEHICLES, filters('cuota_max=800'))
  assert.ok(found.length > 0)
  assert.ok(found.every((v) => estimateMonthly(v.price_usd) <= 800))
})

test('un vehículo sin precio no entra en un tope de precio', () => {
  const list = [{ id: 'x', brand: 'A', model: 'B', year: 2020, price_usd: null, status: 'disponible' }]
  assert.equal(filterVehicles(list, filters('price_max=50000')).length, 0)
  assert.equal(filterVehicles(list, filters('cuota_max=500')).length, 0)
  assert.equal(filterVehicles(list, filters('')).length, 1)
})

test('orden por precio', () => {
  const prices = filterVehicles(DEMO_VEHICLES, filters('status=disponible'), 'price_asc').map((v) => v.price_usd)
  assert.deepEqual(prices, [...prices].sort((a, b) => a - b))
})

test('etiquetas de los filtros activos', () => {
  const active = filters('search=rav&body_type=suv&cuota_max=1200&year_min=2020')
  assert.deepEqual(activeFilterChips(active).map((c) => c.label), [
    '“rav”', 'Jeepeta (SUV)', 'Hasta US$1,200 al mes', 'Del 2020 en adelante',
  ])
  assert.equal(countFilters(active), 3) // la búsqueda tiene su propio campo
})

test('con un presupuesto se propone el mejor carro disponible que entra', () => {
  const { vehicle, fits } = bestForBudget(DEMO_VEHICLES, { cuota_max: '1250' })
  assert.equal(vehicle.id, 'demo-bmw-m4')
  assert.equal(fits, true)
  // Ni vendidos ni reservados, aunque el presupuesto alcance
  assert.equal(bestForBudget(DEMO_VEHICLES, {}).vehicle.status, 'disponible')
})

test('si no entra ninguno se propone el más barato de ese tipo', () => {
  const { vehicle, fits } = bestForBudget(DEMO_VEHICLES, { body_type: 'coupe', cuota_max: '500' })
  assert.equal(vehicle.id, 'demo-bmw-m4')
  assert.equal(fits, false)
  assert.deepEqual(bestForBudget([], { cuota_max: '500' }), { vehicle: null, fits: false })
})
