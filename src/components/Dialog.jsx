import { useEffect, useRef } from 'react'

/**
 * <dialog> modal nativo: el navegador se encarga del foco, de Escape y de
 * dejar inerte el resto de la página. Se monta solo mientras está abierto.
 */
export default function Dialog({ onClose, className, label, children }) {
  const ref = useRef(null)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog.open) dialog.showModal()
    return () => dialog.close()
  }, [])

  return (
    <dialog
      ref={ref}
      className={className}
      aria-label={label}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClick={(e) => {
        // Un clic en el propio <dialog> es un clic en el fondo
        if (e.target === e.currentTarget) onClose()
      }}
    >
      {children}
    </dialog>
  )
}
