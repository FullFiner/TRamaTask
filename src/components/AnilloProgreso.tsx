import type { ReactNode } from 'react'

type Props = {
  porcentaje: number
  tamano: number
  grosor: number
  children?: ReactNode
}

export default function AnilloProgreso({ porcentaje, tamano, grosor, children }: Props) {
  const radio = (tamano - grosor) / 2
  const vuelta = 2 * Math.PI * radio
  const avance = Math.max(0, Math.min(100, porcentaje)) / 100

  return (
    <span className="relative inline-flex items-center justify-center shrink-0" style={{ width: tamano, height: tamano }}>
      <svg width={tamano} height={tamano} viewBox={`0 0 ${tamano} ${tamano}`} aria-hidden="true" className="-rotate-90">
        <circle cx={tamano / 2} cy={tamano / 2} r={radio} fill="none" strokeWidth={grosor} style={{ stroke: 'var(--color-borde)' }} />
        <circle
          cx={tamano / 2}
          cy={tamano / 2}
          r={radio}
          fill="none"
          strokeWidth={grosor}
          strokeLinecap="round"
          strokeDasharray={`${vuelta * avance} ${vuelta}`}
          className="transition-[stroke-dasharray] duration-700 ease-suave"
          style={{ stroke: 'var(--color-lista)' }}
          opacity={avance === 0 ? 0 : 1}
        />
      </svg>
      {children && <span className="absolute inset-0 flex items-center justify-center">{children}</span>}
    </span>
  )
}
