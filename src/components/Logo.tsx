type Props = {
  conTexto?: boolean
  tamano?: number
  className?: string
}

export function SimboloLogo({ tamano = 32 }: { tamano?: number }) {
  return (
    <svg width={tamano} height={tamano} viewBox="0 0 32 32" fill="none" aria-hidden="true" className="shrink-0">
      <path d="M14.2 30.5C15 23.5 14.9 17.5 14 11.4H18C17.1 17.5 17 23.5 17.8 30.5Z" className="fill-corteza" />
      <path d="M15.4 12.8C10.4 15.2 3.2 13.2 0.8 5.2C8.1 2.3 14.4 5.7 15.4 12.8Z" className="fill-savia" />
      <path d="M16.6 12.8C21.6 15.2 28.8 13.2 31.2 5.2C23.9 2.3 17.6 5.7 16.6 12.8Z" className="fill-acento-vivo" />
    </svg>
  )
}

export default function Logo({ conTexto = true, tamano = 32, className = '' }: Props) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <SimboloLogo tamano={tamano} />
      {conTexto && <span className="font-titulo text-xl font-bold leading-none text-texto">Tramatask</span>}
    </span>
  )
}
