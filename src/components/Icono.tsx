import type { LucideIcon } from 'lucide-react'

type Props = {
  icono: LucideIcon
  tamano?: 'mini' | 'chico' | 'normal' | 'grande' | 'enorme'
  className?: string
}

const pixeles = {
  mini: 12,
  chico: 14,
  normal: 16,
  grande: 20,
  enorme: 24,
}

export default function Icono({ icono: Componente, tamano = 'normal', className = '' }: Props) {
  return <Componente size={pixeles[tamano]} strokeWidth={1.75} aria-hidden="true" className={`shrink-0 ${className}`} />
}
