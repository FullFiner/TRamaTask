import type { ReactNode } from 'react'
import { LoaderCircle, type LucideIcon } from 'lucide-react'
import Icono from './Icono'

type Props = {
  children: ReactNode
  tipo?: 'button' | 'submit'
  variante?: 'primario' | 'secundario' | 'fantasma' | 'peligro' | 'cuidado'
  tamano?: 'chico' | 'normal' | 'grande'
  anchoCompleto?: boolean
  deshabilitado?: boolean
  cargando?: boolean
  icono?: LucideIcon
  alHacerClic?: () => void
}

const base =
  'presionable inline-flex items-center justify-center gap-2 rounded-hoja font-semibold text-center select-none disabled:opacity-50 disabled:cursor-not-allowed'

const estilos = {
  primario: 'bg-acento text-tarjeta enabled:hover:bg-corteza',
  secundario: 'border-[1.5px] border-texto text-texto enabled:hover:bg-texto enabled:hover:text-tarjeta',
  fantasma: 'text-acento enabled:hover:bg-acento/10',
  peligro: 'bg-peligro text-tarjeta enabled:hover:bg-corteza',
  cuidado: 'border-[1.5px] border-peligro text-peligro enabled:hover:bg-peligro enabled:hover:text-tarjeta',
}

const tamanos = {
  chico: 'min-h-9 pointer-coarse:min-h-10 px-3.5 py-1.5 text-sm',
  normal: 'min-h-11 px-5 py-2 text-base',
  grande: 'min-h-13 px-7 py-3 text-lg',
}

export default function Boton({
  children,
  tipo = 'button',
  variante = 'primario',
  tamano = 'normal',
  anchoCompleto = true,
  deshabilitado = false,
  cargando = false,
  icono,
  alHacerClic,
}: Props) {
  const tamanoIcono = tamano === 'grande' ? 'grande' : 'normal'

  return (
    <button
      type={tipo}
      disabled={deshabilitado || cargando}
      aria-busy={cargando || undefined}
      onClick={alHacerClic}
      className={`${base} ${estilos[variante]} ${tamanos[tamano]} ${anchoCompleto ? 'w-full' : ''}`}
    >
      {cargando ? (
        <Icono icono={LoaderCircle} tamano={tamanoIcono} className="animate-spin" />
      ) : (
        icono && <Icono icono={icono} tamano={tamanoIcono} />
      )}
      {children}
    </button>
  )
}
