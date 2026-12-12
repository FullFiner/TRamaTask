import { useColorDe } from '../lib/colores'
import Tooltip from './Tooltip'
import type { UsuarioResumen } from '../types/db'

export type UsuarioAvatar = Pick<UsuarioResumen, 'id' | 'nombre_visible'> & { foto_url?: string | null }

type Props = {
  usuario?: UsuarioAvatar
  nombre?: string
  tamano?: 'chico' | 'mediano' | 'normal' | 'grande'
  conTooltip?: boolean
}

const tamanos = {
  chico: { clases: 'w-5 h-5 text-[10px]', hueco: 1.5, anillo: 1.5 },
  mediano: { clases: 'w-7 h-7 text-xs', hueco: 1.5, anillo: 1.5 },
  normal: { clases: 'w-9 h-9 text-sm', hueco: 2, anillo: 2 },
  grande: { clases: 'w-14 h-14 text-xl', hueco: 2.5, anillo: 2.5 },
}

export default function Avatar({ usuario, nombre, tamano = 'normal', conTooltip = false }: Props) {
  const color = useColorDe(usuario?.id)
  const texto = usuario?.nombre_visible ?? nombre ?? '?'
  const inicial = texto.trim().charAt(0).toUpperCase() || '?'
  const medida = tamanos[tamano]
  const anillo = `0 0 0 ${medida.hueco}px var(--color-fondo), 0 0 0 ${medida.hueco + medida.anillo}px ${color}`
  const clases = `${medida.clases} shrink-0 rounded-full`

  const imagen = usuario?.foto_url ? (
    <img
      src={usuario.foto_url}
      alt={texto}
      title={conTooltip ? undefined : texto}
      className={`${clases} object-cover bg-fondo`}
      style={{ boxShadow: anillo }}
    />
  ) : (
    <span
      role="img"
      aria-label={texto}
      title={conTooltip ? undefined : texto}
      className={`${clases} font-titulo font-semibold flex items-center justify-center select-none`}
      style={{ boxShadow: anillo, background: `color-mix(in srgb, ${color} 18%, var(--color-fondo))`, color }}
    >
      {inicial}
    </span>
  )

  return conTooltip ? <Tooltip texto={texto}>{imagen}</Tooltip> : imagen
}
