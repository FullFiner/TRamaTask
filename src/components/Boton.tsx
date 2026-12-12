import type { ReactNode } from 'react'
import { LoaderCircle, type LucideIcon } from 'lucide-react'
import Icono from './Icono'

type Props = {
  children: ReactNode
  tipo?: 'button' | 'submit'
  variante?: 'primario' | 'secundario' | 'fantasma' | 'peligro' | 'cuidado'
  tamano?: 'chico' | 'normal'
  anchoCompleto?: boolean
  deshabilitado?: boolean
  cargando?: boolean
  icono?: LucideIcon
  alHacerClic?: () => void
}

const base =
  'inline-flex items-center justify-center gap-2 rounded-control font-medium text-center select-none cursor-pointer transition duration-150 ease-suave outline-none focus-visible:ring-2 focus-visible:ring-acento focus-visible:ring-offset-2 focus-visible:ring-offset-fondo disabled:opacity-50 disabled:cursor-not-allowed'

const estilos = {
  primario:
    'bg-linear-to-r from-acento to-violeta text-fondo font-semibold shadow-nivel-1 enabled:hover:-translate-y-px enabled:hover:brightness-110 enabled:hover:shadow-brillo enabled:active:translate-y-0 enabled:active:scale-[0.98] enabled:active:brightness-95',
  secundario:
    'bg-elevada/60 border border-borde text-texto shadow-nivel-1 enabled:hover:bg-elevada enabled:hover:border-borde-fuerte enabled:active:scale-[0.98]',
  fantasma: 'text-pendiente enabled:hover:text-texto enabled:hover:bg-elevada/70 enabled:active:scale-[0.98]',
  peligro:
    'bg-peligro text-fondo font-semibold shadow-nivel-1 enabled:hover:-translate-y-px enabled:hover:brightness-110 enabled:hover:shadow-brillo-peligro enabled:active:translate-y-0 enabled:active:scale-[0.98] enabled:active:brightness-95',
  cuidado:
    'border border-peligro/35 bg-peligro/5 text-peligro enabled:hover:bg-peligro/12 enabled:hover:border-peligro/60 enabled:active:scale-[0.98]',
}

const tamanos = {
  chico: 'min-h-8 px-3 py-1.5 text-xs',
  normal: 'min-h-10 px-4 py-2 text-sm',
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
  const tamanoIcono = tamano === 'chico' ? 'chico' : 'normal'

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
