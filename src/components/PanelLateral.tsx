import type { ReactNode } from 'react'
import { X } from 'lucide-react'
import Icono from './Icono'
import Tooltip from './Tooltip'

type Props = {
  titulo: string
  alCerrar: () => void
  children: ReactNode
}

export default function PanelLateral({ titulo, alCerrar, children }: Props) {
  return (
    <aside className="absolute inset-0 sm:inset-auto sm:top-0 sm:right-0 sm:bottom-0 sm:w-[420px] z-30 bg-fondo/95 backdrop-blur border-l border-borde shadow-nivel-3 flex flex-col">
      <div className="flex items-center justify-between gap-3 px-5 h-12 border-b border-borde shrink-0">
        <p className="text-xs font-medium uppercase tracking-wider text-pendiente">{titulo}</p>
        <Tooltip texto="Cerrar" lado="abajo">
          <button
            type="button"
            onClick={alCerrar}
            aria-label="Cerrar panel"
            className="w-8 h-8 flex items-center justify-center rounded-control text-pendiente hover:text-texto hover:bg-elevada transition cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-acento"
          >
            <Icono icono={X} tamano="grande" />
          </button>
        </Tooltip>
      </div>
      <div className="flex-1 overflow-y-auto p-5">{children}</div>
    </aside>
  )
}
