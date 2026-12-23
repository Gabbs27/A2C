import { useEffect, useRef, useState } from 'react'
import { FiChevronLeft, FiChevronRight, FiMaximize2, FiX } from 'react-icons/fi'
import { imageSources } from '../lib/vehicles'
import Dialog from './Dialog'
import './Gallery.css'

const SWIPE_PX = 40

export default function Gallery({ images, name }) {
  const [index, setIndex] = useState(0)
  const [zoomed, setZoomed] = useState(false)
  const swipeFrom = useRef(null)
  const swiped = useRef(false)
  const count = images.length

  // Al pasar de un vehículo a otro se empieza por su primera foto
  useEffect(() => {
    setIndex(0)
    setZoomed(false)
  }, [images])

  if (!count) {
    return <div className="gallery__empty">Fotos en camino. Pídelas por WhatsApp.</div>
  }

  const current = images[Math.min(index, count - 1)]
  const move = (delta) => setIndex((i) => (i + delta + count) % count)
  const onKeyDown = (e) => {
    if (count < 2 || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return
    e.preventDefault()
    move(e.key === 'ArrowRight' ? 1 : -1)
  }
  // Deslizar con el dedo cambia de foto; un toque la amplía
  const swipe = {
    onPointerDown: (e) => {
      swipeFrom.current = e.clientX
      swiped.current = false
    },
    onPointerUp: (e) => {
      if (swipeFrom.current === null) return
      const delta = e.clientX - swipeFrom.current
      swipeFrom.current = null
      if (count > 1 && Math.abs(delta) > SWIPE_PX) {
        swiped.current = true
        move(delta < 0 ? 1 : -1)
      }
    },
    onPointerCancel: () => {
      swipeFrom.current = null
    },
  }

  const arrows = count > 1 && (
    <>
      <button type="button" className="gallery__arrow gallery__arrow--prev" onClick={() => move(-1)} aria-label="Foto anterior">
        <FiChevronLeft aria-hidden="true" />
      </button>
      <button type="button" className="gallery__arrow gallery__arrow--next" onClick={() => move(1)} aria-label="Foto siguiente">
        <FiChevronRight aria-hidden="true" />
      </button>
    </>
  )
  const alt = `${name}, foto ${index + 1} de ${count}`

  return (
    <div className="gallery" onKeyDown={onKeyDown}>
      <div className="gallery__main">
        <button
          type="button"
          className="gallery__zoom"
          onClick={() => !swiped.current && setZoomed(true)}
          {...swipe}
        >
          <img
            {...imageSources(current.image_url, '(max-width: 1023px) 100vw, 62vw')}
            alt={alt}
            draggable="false"
            fetchpriority="high"
          />
          <span className="gallery__hint tabular">
            <FiMaximize2 aria-hidden="true" />
            <span className="sr-only">Ampliar. </span>
            {index + 1} de {count}
          </span>
        </button>
        {arrows}
      </div>

      {count > 1 && (
        <ul className="gallery__thumbs">
          {images.map((img, i) => (
            <li key={img.id || i}>
              <button
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Ver foto ${i + 1}`}
                aria-current={i === index}
              >
                <img {...imageSources(img.image_url, '140px')} alt="" loading="lazy" decoding="async" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {zoomed && (
        <Dialog className="lightbox on-dark" label={`Fotos de ${name}`} onClose={() => setZoomed(false)}>
          <img {...imageSources(current.image_url, '100vw')} alt={alt} draggable="false" {...swipe} />
          <p className="lightbox__count tabular" aria-live="polite">{index + 1} de {count}</p>
          <button type="button" className="lightbox__close" onClick={() => setZoomed(false)} aria-label="Cerrar fotos">
            <FiX aria-hidden="true" />
          </button>
          {arrows}
        </Dialog>
      )}
    </div>
  )
}
