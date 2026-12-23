import test from 'node:test'
import assert from 'node:assert/strict'
import {
  choicesFor, formatDOP, formatUSD, imageSources, interestMessage, labelFor,
  normalizeKey, optionsFor, primaryImage, similarVehicles,
} from '../../src/lib/vehicles.js'
import { DEMO_VEHICLES } from '../../src/lib/demoData.js'

test('el valor del panel y el texto antiguo son el mismo dato', () => {
  assert.equal(normalizeKey(' Automática '), 'automatica')
  assert.equal(labelFor('transmission', 'automatica'), 'Automática')
  assert.equal(labelFor('transmission', 'Automática'), 'Automática')
  assert.equal(labelFor('body_type', 'SUV'), 'Jeepeta (SUV)')
  assert.equal(labelFor('body_type', 'Crossover'), 'Crossover')
  assert.equal(labelFor('body_type', null), null)
})

test('las opciones no se duplican por acentos ni mayúsculas', () => {
  const options = optionsFor([{ fuel_type: 'Diesel' }, { fuel_type: 'diésel' }, { fuel_type: null }], 'fuel_type')
  assert.deepEqual(options, [{ value: 'diesel', label: 'Diésel' }])
})

test('precios', () => {
  assert.equal(formatUSD(148500), 'US$148,500')
  assert.equal(formatUSD(null), null)
  assert.equal(formatDOP(1000, 61.25), 'RD$61,250')
  assert.equal(formatDOP(1000, null), null)
})

test('la foto principal es la marcada; si no hay, la primera del orden', () => {
  const images = [{ id: 'b', display_order: 1 }, { id: 'a', display_order: 0 }]
  assert.equal(primaryImage({ vehicle_images: images }).id, 'a')
  assert.equal(primaryImage({ vehicle_images: [...images, { id: 'c', display_order: 2, is_primary: true }] }).id, 'c')
  assert.equal(primaryImage({ vehicle_images: [] }), null)
})

test('solo las fotos de Unsplash se piden en varios tamaños', () => {
  assert.deepEqual(imageSources('https://x.supabase.co/a.jpg', '50vw'), { src: 'https://x.supabase.co/a.jpg' })
  assert.match(imageSources('https://images.unsplash.com/p?w=1280&q=75', '50vw').srcSet, /w=400&q=75 400w/)
})

test('parecidos: ni vendidos ni el mismo, y primero los del mismo tipo', () => {
  const amg = DEMO_VEHICLES.find((v) => v.id === 'demo-amg-gt')
  const similar = similarVehicles(amg, DEMO_VEHICLES, 4)
  assert.equal(similar.length, 4)
  assert.ok(similar.every((v) => v.status !== 'vendido' && v.id !== amg.id))
  assert.equal(similar[0].body_type, 'coupe')
})

test('el mensaje de WhatsApp identifica el vehículo', () => {
  assert.equal(
    interestMessage({ brand: 'Toyota', model: 'Corolla LE', year: 2021, price_usd: 21900 }),
    'Hola, me interesa el Toyota Corolla LE 2021 de US$21,900 que vi en la web. ¿Sigue disponible?'
  )
})

test('el inventario de ejemplo usa valores que el panel sabe editar', () => {
  assert.equal(new Set(DEMO_VEHICLES.map((v) => v.id)).size, DEMO_VEHICLES.length)
  for (const field of ['body_type', 'fuel_type', 'transmission', 'condition', 'status']) {
    const valid = choicesFor(field).map((o) => o.value)
    DEMO_VEHICLES.forEach((v) => assert.ok(valid.includes(v[field]), `${v.id}: ${field}=${v[field]}`))
  }
})
