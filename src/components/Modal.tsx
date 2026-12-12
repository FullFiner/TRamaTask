import { useEffect, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import BotonIcono from './BotonIcono'

type Props = {
  titulo: string
  abierto: boolean
  alCerrar: () => void
  icono?: ReactNode
  children: ReactNode
}

export default function Modal({ titulo, abierto, alCerrar, icono, children }: Props) {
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
      <div className="absolute inset-0 bg-fondo/70 backdrop-blur-sm animate-fundido" onClick={alCerrar} />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={titulo}
        className="relative w-full max-w-md max-h-[calc(100dvh-2rem)] overflow-y-auto vidrio border border-borde rounded-panel p-6 shadow-nivel-3 animate-modal"
      >
        <div className="flex items-start gap-3 mb-4">
          {icono}
          <h2 className="flex-1 min-w-0 text-xl font-semibold self-center break-words">{titulo}</h2>
          <div className="-mr-2 -mt-1">
            <BotonIcono icono={X} texto="Cerrar" lado="abajo" alHacerClic={alCerrar} />
          </div>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  )
}
