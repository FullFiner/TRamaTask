import type { LucideIcon } from 'lucide-react'

type Props = {
  icono: LucideIcon
  tamano?: 'mini' | 'chico' | 'normal' | 'grande' | 'enorme'
  className?: string
}

const pixeles = {
  mini: 13,
  chico: 15,
  normal: 17,
  grande: 21,
  enorme: 28,
}

export default function Icono({ icono: Componente, tamano = 'normal', className = '' }: Props) {
  return <Componente size={pixeles[tamano]} strokeWidth={2.1} aria-hidden="true" className={`shrink-0 ${className}`} />
}
