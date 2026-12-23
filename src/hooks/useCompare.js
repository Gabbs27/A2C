import { useCallback, useEffect, useState } from 'react'

export const MAX_COMPARE = 3
const STORAGE_KEY = 'a2c-compare'

const read = () => {
  try {
    const stored = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || '[]')
    return Array.isArray(stored) ? stored.slice(0, MAX_COMPARE) : []
  } catch {
    return []
  }
}

/** Selección para comparar; sobrevive a la navegación dentro de la sesión. */
export function useCompare(validIds) {
  const [ids, setIds] = useState(read)

  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(ids))
    } catch {
      // navegación privada: la selección dura lo que dure la página
    }
  }, [ids])

  // Descarta los que ya no existen en el inventario
  useEffect(() => {
    if (!validIds) return
    setIds((prev) => {
      const next = prev.filter((id) => validIds.has(id))
      return next.length === prev.length ? prev : next
    })
  }, [validIds])

  const toggle = useCallback((id) => {
    setIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id)
      return prev.length >= MAX_COMPARE ? prev : [...prev, id]
    })
  }, [])

  const clear = useCallback(() => setIds([]), [])

  return { ids, toggle, clear, isFull: ids.length >= MAX_COMPARE }
}
