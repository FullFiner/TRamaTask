import { trazoHoja } from '../lib/ramas'

type Props = {
  bajoEncabezado?: boolean
}

const HOJAS = [
  { x: 24, y: 44, giro: 205, color: 'fill-savia', retraso: 160 },
  { x: 24, y: 33, giro: -28, color: 'fill-acento-vivo', retraso: 300 },
  { x: 23.4, y: 22, giro: 208, color: 'fill-polen', retraso: 440 },
  { x: 24, y: 15, giro: -72, color: 'fill-savia', retraso: 560 },
]

export function BroteCargando({ tamano = 72 }: { tamano?: number }) {
  return (
    <svg width={tamano} height={tamano} viewBox="0 0 48 60" fill="none" aria-hidden="true">
      <path
        d="M24 58 C26 44 22 30 24 14"
        pathLength={1}
        strokeWidth="3.4"
        strokeLinecap="round"
        className="carga-tallo stroke-corteza"
      />
      {HOJAS.map((h) => (
        <g key={h.retraso} transform={`translate(${h.x} ${h.y}) rotate(${h.giro})`}>
          <path
            d={trazoHoja(18, 11)}
            className={`carga-hoja ${h.color}`}
            style={{ transformOrigin: 'left center', animationDelay: `${h.retraso}ms` }}
          />
        </g>
      ))}
    </svg>
  )
}

export default function Cargando({ bajoEncabezado = false }: Props) {
  return (
    <main
      role="status"
      aria-live="polite"
      className={`${bajoEncabezado ? 'h-[calc(100dvh-var(--alto-encabezado))]' : 'min-h-dvh'} flex flex-col items-center justify-center gap-3 animate-fundido`}
    >
      <BroteCargando />
      <span className="font-medium">Cargando</span>
    </main>
  )
}
