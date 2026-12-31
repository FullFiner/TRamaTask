import { useState } from 'react'
import { useColorDe } from '../lib/colores'
import { fotoSegura } from '../lib/foto'
import Tooltip, { type LadoTooltip } from './Tooltip'
import type { UsuarioResumen } from '../types/db'

export type UsuarioAvatar = Pick<UsuarioResumen, 'id' | 'nombre_visible'> & { foto_url?: string | null }

type Props = {
  usuario?: UsuarioAvatar
  nombre?: string
  tamano?: 'chico' | 'mediano' | 'normal' | 'grande'
  conTooltip?: boolean
  lado?: LadoTooltip
}

const tamanos = {
  chico: { clases: 'w-6 h-6 text-[12px]', anillo: 2 },
  mediano: { clases: 'w-8 h-8 text-sm', anillo: 2 },
  normal: { clases: 'w-9 h-9 text-base', anillo: 2.5 },
  grande: { clases: 'w-18 h-18 text-3xl', anillo: 4 },
}

export default function Avatar({ usuario, nombre, tamano = 'normal', conTooltip = false, lado }: Props) {
  const color = useColorDe(usuario?.id)
  const texto = usuario?.nombre_visible ?? nombre ?? '?'
  const inicial = Array.from(texto.trim())[0]?.toUpperCase() ?? '?'
  const [fotoRota, setFotoRota] = useState<string | null>(null)
  const foto = fotoSegura(usuario?.foto_url)
  const medida = tamanos[tamano]
  const clases = `${medida.clases} shrink-0 rounded-full`

  const imagen = foto && foto !== fotoRota ? (
    <img
      src={foto}
      alt={texto}
      onError={() => setFotoRota(foto)}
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

  return conTooltip ? <Tooltip texto={texto} lado={lado}>{imagen}</Tooltip> : imagen
}
