import { useId } from 'react'

type Props = {
  conTexto?: boolean
  tamano?: number
  className?: string
}

export function SimboloLogo({ tamano = 28 }: { tamano?: number }) {
  const id = useId()
  const degradado = `logo-${id}`

  return (
    <svg width={tamano} height={tamano} viewBox="0 0 32 32" fill="none" aria-hidden="true" className="shrink-0">
      <defs>
        <linearGradient id={degradado} x1="4" y1="6" x2="28" y2="26" gradientUnits="userSpaceOnUse">
          <stop offset="0" style={{ stopColor: 'var(--color-acento)' }} />
          <stop offset="1" style={{ stopColor: 'var(--color-violeta)' }} />
        </linearGradient>
      </defs>
      <g stroke={`url(#${degradado})`} strokeWidth="2.6" strokeLinecap="round">
        <path d="M6 8 C11 8 12.5 12 16 12" />
        <path d="M26 8 C21 8 19.5 12 16 12" />
        <path d="M16 12 V24" />
      </g>
      <circle cx="6" cy="8" r="3.8" style={{ fill: 'var(--color-acento)', stroke: 'var(--color-fondo)' }} strokeWidth="1.6" />
      <circle cx="26" cy="8" r="3.8" style={{ fill: 'var(--color-violeta)', stroke: 'var(--color-fondo)' }} strokeWidth="1.6" />
      <circle cx="16" cy="25" r="4.2" style={{ fill: 'var(--color-lista)', stroke: 'var(--color-fondo)' }} strokeWidth="1.6" />
    </svg>
  )
}

export default function Logo({ conTexto = true, tamano = 28, className = '' }: Props) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <SimboloLogo tamano={tamano} />
      {conTexto && (
        <span className="font-titulo text-xl font-semibold tracking-tight">
          Trama<span className="bg-linear-to-r from-acento to-violeta bg-clip-text text-transparent">task</span>
        </span>
      )}
    </span>
  )
}
