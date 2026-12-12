import { useEffect, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

type Props = {
  titulo: string
  abierto: boolean
  alCerrar: () => void
  children: ReactNode
}

export default function Modal({ titulo, abierto, alCerrar, children }: Props) {
  useEffect(() => {
    if (!abierto) return
    function alPresionar(e: KeyboardEvent) {
      if (e.key === 'Escape') alCerrar()
    }
    window.addEventListener('keydown', alPresionar)
    return () => window.removeEventListener('keydown', alPresionar)
  }, [abierto, alCerrar])

  if (!abierto) return null

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-fondo/70 backdrop-blur-sm" onClick={alCerrar} />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={titulo}
        className="relative w-full max-w-md vidrio border border-borde rounded-panel p-6 shadow-nivel-3"
      >
        <h2 className="text-xl font-semibold mb-4">{titulo}</h2>
        {children}
      </div>
    </div>,
    document.body,
  )
}
