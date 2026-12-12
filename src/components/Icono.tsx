import type { LucideIcon } from 'lucide-react'

type Props = {
  icono: LucideIcon
  tamano?: 'chico' | 'normal' | 'grande'
  className?: string
}

const pixeles = {
  chico: 14,
  normal: 16,
  grande: 20,
}

export default function Icono({ icono: Componente, tamano = 'normal', className = '' }: Props) {
  return <Componente size={pixeles[tamano]} strokeWidth={1.75} aria-hidden="true" className={`shrink-0 ${className}`} />
}
