// El color de un carro, sacado de su foto. Solo se toman el matiz y la
// intensidad: la claridad la fija el CSS (ver .tone en index.css), así el texto
// blanco se lee igual de bien con cualquier foto que suba el concesionario.

const BINS = 18
const BIN_DEGREES = 360 / BINS
// Por debajo parece gris; por encima compite con el ámbar de los botones
const CHROMA = { min: 0.012, max: 0.085, boost: 1.15 }

const toLinear = (channel) => {
  const c = channel / 255
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
}

/** sRGB (0 a 255) a OKLab. */
function toOklab(r8, g8, b8) {
  const r = toLinear(r8)
  const g = toLinear(g8)
  const b = toLinear(b8)
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  return {
    L: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    a: 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    b: 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  }
}

const hueOf = (a, b) => ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360

/** Matiz dominante { h, c } de los píxeles RGBA de una imagen. */
export function toneFromPixels(data) {
  const bins = Array.from({ length: BINS }, () => ({ weight: 0, a: 0, b: 0 }))
  let chromaSum = 0
  let count = 0

  for (let i = 0; i < data.length; i += 4) {
    const { L, a, b } = toOklab(data[i], data[i + 1], data[i + 2])
    const chroma = Math.hypot(a, b)
    // Sombras cerradas y cielos quemados dicen poco del color de la escena
    const weight = chroma * (L > 0.12 && L < 0.95 ? 1 : 0.2)
    const bin = bins[Math.floor(hueOf(a, b) / BIN_DEGREES) % BINS]
    bin.weight += weight
    bin.a += a * weight
    bin.b += b * weight
    chromaSum += chroma
    count += 1
  }
  if (!count) return null

  // Los matices vecinos suman: un cielo suele repartirse entre dos
  const near = (i) => [bins[(i + BINS - 1) % BINS], bins[i], bins[(i + 1) % BINS]]
  const score = (i) => {
    const [before, self, after] = near(i)
    return self.weight + 0.6 * (before.weight + after.weight)
  }
  const best = bins.reduce((top, _, i) => (score(i) > score(top) ? i : top), 0)
  const a = near(best).reduce((sum, bin) => sum + bin.a, 0)
  const b = near(best).reduce((sum, bin) => sum + bin.b, 0)

  const chroma = (chromaSum / count) * CHROMA.boost
  return {
    h: Math.round(hueOf(a, b)),
    c: Number(Math.min(CHROMA.max, Math.max(CHROMA.min, chroma)).toFixed(3)),
  }
}

/** Variables CSS para un elemento con la clase .tone. */
export const toneStyle = (tone) =>
  tone ? { '--tone-h': tone.h, '--tone-c': tone.c } : undefined
