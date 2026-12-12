import type { LucideIcon } from 'lucide-react'
import Icono from './Icono'
import Tooltip from './Tooltip'

type Props = {
  icono: LucideIcon
  texto: string
  alHacerClic: () => void
  variante?: 'normal' | 'peligro'
  tamano?: 'chico' | 'normal'
  lado?: 'arriba' | 'abajo'
  deshabilitado?: boolean
}

const variantes = {
  normal: 'hover:text-texto hover:bg-elevada',
  peligro: 'hover:text-peligro hover:bg-peligro/10',
}

const tamanos = {
  chico: 'w-7 h-7 pointer-coarse:w-9 pointer-coarse:h-9',
  normal: 'w-8 h-8 pointer-coarse:w-10 pointer-coarse:h-10',
}

export default function BotonIcono({
  icono,
  texto,
  alHacerClic,
  variante = 'normal',
  tamano = 'normal',
  lado = 'arriba',
  deshabilitado = false,
}: Props) {
  return (
    <Tooltip texto={texto} lado={lado}>
      <button
        type="button"
        onClick={alHacerClic}
        disabled={deshabilitado}
        aria-label={texto}
        className={`${tamanos[tamano]} shrink-0 flex items-center justify-center rounded-control text-pendiente transition duration-150 ease-suave cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-acento active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed ${variantes[variante]}`}
      >
        <Icono icono={icono} tamano={tamano === 'chico' ? 'chico' : 'normal'} />
      </button>
    </Tooltip>
  )
}
