import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import Icono from './Icono'

type Props = {
  titulo: string
  icono?: LucideIcon
  cantidad?: number
  accion?: ReactNode
  children: ReactNode
}

export default function Seccion({ titulo, icono, cantidad, accion, children }: Props) {
  return (
    <section className="flex flex-col gap-2.5">
      <div className="flex items-center justify-between gap-2 min-h-7">
        <h3 className="flex items-center gap-2 font-sans text-xs font-medium uppercase tracking-wider text-pendiente">
          {icono && <Icono icono={icono} tamano="chico" className="text-pendiente/80" />}
          {titulo}
          {cantidad !== undefined && (
            <span className="min-w-5 h-5 px-1.5 rounded-full bg-elevada border border-borde text-[11px] text-texto/80 tabular-nums flex items-center justify-center normal-case tracking-normal">
              {cantidad}
            </span>
          )}
        </h3>
        {accion}
      </div>
      {children}
    </section>
  )
}
