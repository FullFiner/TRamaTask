import { useId } from 'react'

type Props = {
  bajoEncabezado?: boolean
}

export function NodosCargando({ tamano = 56 }: { tamano?: number }) {
  const id = useId()
  const degradado = `cargando-${id}`

  return (
    <svg
      width={tamano}
      height={tamano}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className="drop-shadow-[0_0_12px_color-mix(in_srgb,var(--color-acento)_45%,transparent)]"
    >
      <defs>
        <linearGradient id={degradado} x1="4" y1="6" x2="28" y2="26" gradientUnits="userSpaceOnUse">
          <stop offset="0" style={{ stopColor: 'var(--color-acento)' }} />
          <stop offset="1" style={{ stopColor: 'var(--color-violeta)' }} />
        </linearGradient>
      </defs>
      <g stroke={`url(#${degradado})`} strokeWidth="2.4" strokeLinecap="round">
        <path d="M6 8 C11 8 12.5 12 16 12" pathLength={1} className="cargando-linea" />
        <path
          d="M26 8 C21 8 19.5 12 16 12"
          pathLength={1}
          className="cargando-linea"
          style={{ animationDelay: '150ms' }}
        />
        <path d="M16 12 V24" pathLength={1} className="cargando-linea" style={{ animationDelay: '300ms' }} />
      </g>
      <circle
        cx="6"
        cy="8"
        r="3.8"
        className="cargando-nodo"
        style={{ fill: 'var(--color-acento)', stroke: 'var(--color-fondo)' }}
        strokeWidth="1.6"
      />
      <circle
        cx="26"
        cy="8"
        r="3.8"
        className="cargando-nodo"
        style={{ fill: 'var(--color-violeta)', stroke: 'var(--color-fondo)', animationDelay: '150ms' }}
        strokeWidth="1.6"
      />
      <circle
        cx="16"
        cy="25"
        r="4.2"
        className="cargando-nodo"
        style={{ fill: 'var(--color-lista)', stroke: 'var(--color-fondo)', animationDelay: '300ms' }}
        strokeWidth="1.6"
      />
    </svg>
  )
}

export default function Cargando({ bajoEncabezado = false }: Props) {
  return (
    <main
      role="status"
      aria-live="polite"
      className={`${bajoEncabezado ? 'h-[calc(100dvh-var(--alto-encabezado))]' : 'min-h-dvh'} flex flex-col items-center justify-center gap-4 animate-fundido`}
    >
      <NodosCargando />
      <span className="text-sm text-pendiente">Cargando</span>
    </main>
  )
}
