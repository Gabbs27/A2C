import test from 'node:test'
import assert from 'node:assert/strict'
import { toneFromPixels, toneStyle } from '../../src/lib/tone.js'

const pixels = (...groups) =>
  Uint8ClampedArray.from(groups.flatMap(([rgb, n]) => Array.from({ length: n }, () => [...rgb, 255]).flat()))

test('un cielo azul da un matiz azul', () => {
  const { h, c } = toneFromPixels(pixels([[70, 130, 200], 80], [[120, 120, 120], 20]))
  assert.ok(h > 230 && h < 270, `matiz ${h}`)
  assert.ok(c > 0.05)
})

test('manda el color dominante, no el promedio de todos', () => {
  const { h } = toneFromPixels(pixels([[190, 120, 60], 70], [[70, 130, 200], 30]))
  assert.ok(h > 40 && h < 80, `matiz ${h}`)
})

test('la intensidad queda entre los límites que el texto blanco soporta', () => {
  assert.equal(toneFromPixels(pixels([[128, 128, 128], 50])).c, 0.012)
  assert.equal(toneFromPixels(pixels([[255, 0, 0], 50])).c, 0.085)
})

test('sin píxeles no hay color y no se tocan los estilos', () => {
  assert.equal(toneFromPixels(new Uint8ClampedArray()), null)
  assert.equal(toneStyle(null), undefined)
  assert.deepEqual(toneStyle({ h: 236, c: 0.03 }), { '--tone-h': 236, '--tone-c': 0.03 })
})
