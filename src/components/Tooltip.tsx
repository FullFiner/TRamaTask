import type { ReactNode } from 'react'

export type LadoTooltip = 'arriba' | 'abajo' | 'derecha' | 'esquina' | 'esquina-abajo'

type Props = {
  texto: string
  lado?: LadoTooltip
  children: ReactNode
}

const posiciones = {
  arriba: 'left-1/2 -translate-x-1/2 bottom-full mb-2 origin-bottom',
  abajo: 'left-1/2 -translate-x-1/2 top-full mt-2 origin-top',
  esquina: 'right-0 bottom-full mb-2 origin-bottom-right',
  'esquina-abajo': 'right-0 top-full mt-2 origin-top-right',
  derecha: 'left-full ml-2.5 top-1/2 -translate-y-1/2 origin-left',
}

export default function Tooltip({ texto, lado = 'arriba', children }: Props) {
  return (
    <span className="relative inline-flex group/tooltip">
      {children}
      <span
        role="tooltip"
        className={`pointer-events-none [@media(hover:none)]:hidden absolute ${posiciones[lado]} z-50 w-max max-w-64 wrap-anywhere rounded-md bg-corteza px-2.5 py-1 text-xs font-medium text-tarjeta opacity-0 scale-[0.97] transition-[opacity,scale] duration-125 ease-suave [@media(hover:hover)]:group-hover/tooltip:opacity-100 [@media(hover:hover)]:group-hover/tooltip:scale-100 group-hover/tooltip:delay-300 group-has-focus-visible/tooltip:opacity-100 group-has-focus-visible/tooltip:scale-100`}
      >
        {texto}
      </span>
    </span>
  )
}
