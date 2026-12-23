import { useEffect, useLayoutEffect, useState } from 'react'
import { toneFromPixels, toneStyle } from '../lib/tone'

const SAMPLE = { width: 48, height: 32 }
const tones = new Map() // url -> { h, c } | null (la foto no se pudo leer)

/** De Unsplash basta una miniatura; las demás fotos se leen tal como están. */
const sampleUrl = (url) =>
  url.includes('images.unsplash.com') ? url.replace(/([?&]w=)\d+/, `$1${SAMPLE.width}`) : url

async function readTone(url) {
  const image = new Image()
  image.crossOrigin = 'anonymous'
  image.src = sampleUrl(url)
  await image.decode()
  const canvas = document.createElement('canvas')
  Object.assign(canvas, SAMPLE)
  const context = canvas.getContext('2d', { willReadFrequently: true })
  context.drawImage(image, 0, 0, SAMPLE.width, SAMPLE.height)
  return toneFromPixels(context.getImageData(0, 0, SAMPLE.width, SAMPLE.height).data)
}

/**
 * Color de una foto, o null mientras se calcula (se ve el grafito de base).
 * Con `ready` en false espera: así no se adelanta a la carga diferida.
 */
export function useTone(url, ready = true) {
  const [, refresh] = useState(0)

  useEffect(() => {
    if (!url || !ready || tones.has(url)) return undefined
    let active = true
    readTone(url)
      .catch(() => null)
      .then((tone) => {
        tones.set(url, tone)
        if (active) refresh((n) => n + 1)
      })
    return () => {
      active = false
    }
  }, [url, ready])

  return tones.get(url) ?? null
}

/** Pinta toda la página (cabecera, pie y fondos) del color de un carro. */
export function usePageTone(tone) {
  const { h, c } = tone ?? {}
  useLayoutEffect(() => {
    if (h === undefined) return undefined
    const root = document.documentElement
    Object.entries(toneStyle({ h, c })).forEach(([name, value]) => root.style.setProperty(name, value))
    return () => {
      root.style.removeProperty('--tone-h')
      root.style.removeProperty('--tone-c')
    }
  }, [h, c])
}
