import test from 'node:test'
import assert from 'node:assert/strict'
import { estimateMonthly, monthlyPayment } from '../../src/lib/finance.js'

test('cuota fija con interés', () => {
  // 24,000 a 48 meses y 12% anual: 632.01 en cualquier calculadora bancaria
  const cuota = monthlyPayment({ price: 30000, down: 6000, annualRate: 12, months: 48 })
  assert.equal(cuota.toFixed(2), '632.01')
})

test('con 0% de interés se reparte en partes iguales', () => {
  assert.equal(monthlyPayment({ price: 12000, down: 0, annualRate: 0, months: 12 }), 1000)
})

test('no hay cuota si no queda nada que financiar o faltan datos', () => {
  assert.equal(monthlyPayment({ price: 10000, down: 10000, annualRate: 12, months: 48 }), null)
  assert.equal(monthlyPayment({ price: 10000, annualRate: 12, months: 0 }), null)
  assert.equal(monthlyPayment({ price: 10000, annualRate: NaN, months: 12 }), null)
  assert.equal(estimateMonthly(null), null)
  assert.equal(estimateMonthly(0), null)
})

test('la cuota estimada usa las condiciones del sitio', () => {
  const terms = { downPct: 20, annualRate: 12, months: 48 }
  assert.equal(estimateMonthly('30000', terms).toFixed(2), '632.01')
})
