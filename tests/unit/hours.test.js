import test from 'node:test'
import assert from 'node:assert/strict'
import { formatHour, openStatus, scheduleSchema } from '../../src/lib/hours.js'

const TZ = 'America/Santo_Domingo' // UTC-4 todo el año
const SCHEDULE = [
  { label: 'Lunes a viernes', days: [1, 2, 3, 4, 5], opens: '09:00', closes: '20:00' },
  { label: 'Sábado', days: [6], opens: '09:00', closes: '18:00' },
]
const at = (iso) => {
  const { open, text } = openStatus(new Date(`${iso}-04:00`), SCHEDULE, TZ)
  return { open, text: text.replaceAll('\u00A0', ' ') }
}

test('abierto, con la hora de cierre del día', () => {
  assert.deepEqual(at('2026-12-22T10:00'), { open: true, text: 'Abierto ahora, cierra a las 8:00 p. m.' })
  assert.deepEqual(at('2026-12-26T17:59'), { open: true, text: 'Abierto ahora, cierra a las 6:00 p. m.' })
})

test('a la hora exacta de cierre ya está cerrado', () => {
  assert.deepEqual(at('2026-12-22T20:00'), { open: false, text: 'Cerrado, abre mañana a las 9:00 a. m.' })
})

test('antes de abrir avisa que abre hoy', () => {
  assert.equal(at('2026-12-22T07:30').text, 'Cerrado, abre hoy a las 9:00 a. m.')
})

test('salta los días sin horario', () => {
  assert.equal(at('2026-12-26T19:00').text, 'Cerrado, abre el lunes a las 9:00 a. m.')
})

test('usa la hora del concesionario, no la del visitante', () => {
  // 01:00 UTC del miércoles son las 9 p. m. del martes en Santo Domingo
  assert.equal(openStatus(new Date('2026-12-23T01:00Z'), SCHEDULE, TZ).open, false)
  assert.equal(openStatus(new Date('2026-12-22T23:00Z'), SCHEDULE, TZ).open, true)
})

test('formato de 12 horas', () => {
  const plain = (h) => formatHour(h).replaceAll('\u00A0', ' ')
  assert.equal(plain('00:30'), '12:30 a. m.')
  assert.equal(plain('12:00'), '12:00 p. m.')
})

test('horario para Google', () => {
  assert.deepEqual(scheduleSchema(SCHEDULE)[1], {
    '@type': 'OpeningHoursSpecification', dayOfWeek: ['Saturday'], opens: '09:00', closes: '18:00',
  })
})
