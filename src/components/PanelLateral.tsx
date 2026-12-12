import type { ReactNode } from 'react'
import { X, type LucideIcon } from 'lucide-react'
import Icono from './Icono'
import BotonIcono from './BotonIcono'

type Props = {
  titulo: string
  icono?: LucideIcon
  clave?: string
  alCerrar: () => void
  children: ReactNode
}

export default function PanelLateral({ titulo, icono, clave, alCerrar, children }: Props) {
  return (
    <aside className="absolute inset-0 sm:inset-auto sm:top-0 sm:right-0 sm:bottom-0 sm:w-[420px] z-30 bg-fondo/95 backdrop-blur border-l border-borde shadow-nivel-3 flex flex-col animate-panel">
      <div className="flex items-center justify-between gap-3 pl-5 pr-3 h-12 border-b border-borde/70 shrink-0">
        <p key={titulo} className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-pendiente animate-aparecer">
          {icono && (
            <span className="w-6 h-6 rounded-md bg-acento/12 text-acento flex items-center justify-center">
              <Icono icono={icono} tamano="chico" />
            </span>
          )}
          {titulo}
        </p>
        <BotonIcono icono={X} texto="Cerrar" lado="abajo" alHacerClic={alCerrar} />
      </div>
      <div className="flex-1 overflow-y-auto overscroll-contain">
        <div key={clave} className="p-5 animate-aparecer">
          {children}
        </div>
      </div>
    </aside>
  )
}
