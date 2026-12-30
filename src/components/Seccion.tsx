import type { ReactNode } from 'react'

type Props = {
  titulo: string
  cantidad?: number
  accion?: ReactNode
  children: ReactNode
}

export default function Seccion({ titulo, cantidad, accion, children }: Props) {
  return (
    <section className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2 min-h-9">
        <h3 className="flex items-baseline gap-2 text-base font-bold">
          {titulo}
          {cantidad !== undefined && <span className="text-sm font-medium text-pendiente tabular-nums">{cantidad}</span>}
        </h3>
        {accion}
      </div>
      {children}
    </section>
  )
}
