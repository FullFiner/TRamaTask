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
  chico: { clases: 'w-6 h-6 text-[12px]', anillo: 2 },
  mediano: { clases: 'w-8 h-8 text-sm', anillo: 2 },
  normal: { clases: 'w-9 h-9 text-base', anillo: 2.5 },
  grande: { clases: 'w-18 h-18 text-3xl', anillo: 4 },
}

export default function Avatar({ usuario, nombre, tamano = 'normal', conTooltip = false }: Props) {
  const color = useColorDe(usuario?.id)
  const texto = usuario?.nombre_visible ?? nombre ?? '?'
  const inicial = texto.trim().charAt(0).toUpperCase() || '?'
  const medida = tamanos[tamano]
  const clases = `${medida.clases} shrink-0 rounded-full`

  const imagen = usuario?.foto_url ? (
    <img
      src={usuario.foto_url}
      alt={texto}
      title={conTooltip ? undefined : texto}
      className={`${clases} object-cover`}
      style={{ background: color, border: `${medida.anillo}px solid ${color}`, boxShadow: '0 0 0 1.5px var(--color-corteza)' }}
    />
  ) : (
    <span
      role="img"
      aria-label={texto}
      title={conTooltip ? undefined : texto}
      className={`${clases} font-bold leading-none flex items-center justify-center select-none text-corteza`}
      style={{ background: color, boxShadow: '0 0 0 1.5px var(--color-corteza)' }}
    >
      {inicial}
    </span>
  )

  return conTooltip ? <Tooltip texto={texto}>{imagen}</Tooltip> : imagen
}
