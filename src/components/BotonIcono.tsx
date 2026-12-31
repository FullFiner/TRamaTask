import type { LucideIcon } from 'lucide-react'
import Icono from './Icono'
import Tooltip, { type LadoTooltip } from './Tooltip'

type Props = {
  icono: LucideIcon
  texto: string
  alHacerClic: () => void
  variante?: 'normal' | 'peligro'
  tamano?: 'chico' | 'normal'
  lado?: LadoTooltip
  deshabilitado?: boolean
}

const variantes = {
  normal: 'enabled:hover:bg-texto enabled:hover:text-tarjeta',
  peligro: 'enabled:hover:bg-peligro enabled:hover:text-tarjeta',
}

const tamanos = {
  chico: 'w-8 h-8 pointer-coarse:w-10 pointer-coarse:h-10',
  normal: 'w-9 h-9 pointer-coarse:w-11 pointer-coarse:h-11',
}

export default function BotonIcono({
  icono,
  texto,
  alHacerClic,
  variante = 'normal',
  tamano = 'normal',
  lado = 'esquina',
  deshabilitado = false,
}: Props) {
  return (
    <Tooltip texto={texto} lado={lado}>
      <button
        type="button"
        onClick={alHacerClic}
        disabled={deshabilitado}
        aria-label={texto}
        className={`presionable ${tamanos[tamano]} shrink-0 flex items-center justify-center rounded-full disabled:opacity-40 disabled:cursor-not-allowed ${variantes[variante]}`}
      >
        <Icono icono={icono} />
      </button>
    </Tooltip>
  )
}
