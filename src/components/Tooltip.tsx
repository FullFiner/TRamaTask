import type { ReactNode } from 'react'

type Props = {
  texto: string
  lado?: 'arriba' | 'abajo'
  children: ReactNode
}

const posiciones = {
  arriba: 'bottom-full mb-2 translate-y-1',
  abajo: 'top-full mt-2 -translate-y-1',
}

export default function Tooltip({ texto, lado = 'arriba', children }: Props) {
  return (
    <span className="relative inline-flex group/tooltip">
      {children}
      <span
        role="tooltip"
        className={`pointer-events-none absolute left-1/2 -translate-x-1/2 ${posiciones[lado]} z-50 whitespace-nowrap rounded-md border border-borde bg-elevada px-2 py-1 text-xs font-medium text-texto shadow-nivel-2 opacity-0 transition duration-150 ease-suave group-hover/tooltip:translate-y-0 group-hover/tooltip:opacity-100 group-hover/tooltip:delay-300 group-has-focus-visible/tooltip:translate-y-0 group-has-focus-visible/tooltip:opacity-100`}
      >
        {texto}
      </span>
    </span>
  )
}
