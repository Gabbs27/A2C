import { useEffect, useLayoutEffect, useRef } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'

const STORAGE_KEY = 'a2c-scroll'
const MAX_WAIT_MS = 2500

const readPositions = () => {
  try {
    return new Map(JSON.parse(sessionStorage.getItem(STORAGE_KEY) || '[]'))
  } catch {
    return new Map()
  }
}
const positions = readPositions()

/** Ejecuta `attempt` hasta que devuelva true o se agote el tiempo. */
function retry(attempt) {
  let cancelled = false
  const startedAt = performance.now()
  const tick = () => {
    if (cancelled) return
    const expired = performance.now() - startedAt > MAX_WAIT_MS
    if (!attempt(expired) && !expired) setTimeout(tick, 80)
  }
  tick()
  return () => {
    cancelled = true
  }
}

/**
 * Página nueva: arriba. Ancla: a su sección, cuando el diseño se asiente.
 * Atrás/adelante: donde estabas (volver al inventario no pierde el lugar).
 * Cambiar un filtro modifica la URL pero no mueve la página.
 */
export default function ScrollManager() {
  const { pathname, hash, key } = useLocation()
  const navigationType = useNavigationType()
  const lastPath = useRef(null)

  useEffect(() => {
    window.history.scrollRestoration = 'manual'
    const persist = () => {
      try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify([...positions].slice(-50)))
      } catch {
        // sin almacenamiento: solo se pierde la posición al recargar
      }
    }
    window.addEventListener('pagehide', persist)
    return () => window.removeEventListener('pagehide', persist)
  }, [])

  // Layout effect: al cambiar de página hay que dejar de escuchar antes de que el
  // navegador recorte el scroll a la altura nueva, o se guardaría esa posición.
  useLayoutEffect(() => {
    const save = () => positions.set(key, window.scrollY)
    window.addEventListener('scroll', save, { passive: true })
    return () => window.removeEventListener('scroll', save)
  }, [key])

  useEffect(() => {
    const samePath = lastPath.current === pathname
    lastPath.current = pathname
    const saved = navigationType === 'POP' ? positions.get(key) : undefined

    if (saved !== undefined) {
      return retry((expired) => {
        const reachable = document.documentElement.scrollHeight - window.innerHeight
        if (reachable < saved && !expired) return false
        window.scrollTo({ top: saved, behavior: 'instant' })
        return true
      })
    }

    if (hash) {
      let lastTop = null
      let stable = 0
      return retry((expired) => {
        const el = document.getElementById(decodeURIComponent(hash.slice(1)))
        if (!el) return false
        const top = Math.round(el.getBoundingClientRect().top + window.scrollY)
        stable = top === lastTop ? stable + 1 : 0
        lastTop = top
        if (stable < 2 && !expired) return false
        el.scrollIntoView({ behavior: 'instant', block: 'start' })
        return true
      })
    }

    if (!samePath) window.scrollTo({ top: 0, behavior: 'instant' })
    return undefined
  }, [pathname, hash, key, navigationType])

  return null
}
