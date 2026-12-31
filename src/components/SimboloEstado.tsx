import type { EstadoTarea } from '../types/db'

type Props = {
  estado: EstadoTarea
  tamano?: number
  className?: string
}

const PETALOS = [0, 72, 144, 216, 288]

export default function SimboloEstado({ estado, tamano = 16, className = '' }: Props) {
  return (
    <svg width={tamano} height={tamano} viewBox="0 0 16 16" fill="none" aria-hidden="true" className={`shrink-0 ${className}`}>
      {estado === 'pendiente' && (
        <g stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <path d="M8 15V10.6" />
          <path d="M8 10.6C4.6 9.2 4.4 4.6 8 1.4C11.6 4.6 11.4 9.2 8 10.6Z" />
        </g>
      )}
      {estado === 'en_revision' && (
        <g>
          {PETALOS.map((giro) => (
            <ellipse
              key={giro}
              cx="8"
              cy="3.9"
              rx="2.5"
              ry="3"
              transform={`rotate(${giro} 8 8)`}
              className="fill-polen"
              stroke="currentColor"
              strokeWidth="1.1"
            />
          ))}
          <circle cx="8" cy="8" r="2.1" fill="currentColor" />
        </g>
      )}
      {estado === 'lista' && (
        <g>
          <path d="M1.2 14.8C0.6 6.2 5.8 1 15 1C15 10.2 9.8 15.4 1.2 14.8Z" fill="currentColor" />
          <path
            d="M5 8.4L7.2 10.6L11.4 5.6"
            className="stroke-(--trazo-hoja,var(--color-tarjeta))"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      )}
    </svg>
  )
}
