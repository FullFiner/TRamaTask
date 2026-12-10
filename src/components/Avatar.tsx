import { useColorDe } from '../lib/colores'
import type { UsuarioResumen } from '../types/db'

type Props = {
  usuario?: Pick<UsuarioResumen, 'id' | 'nombre_visible'> & { foto_url?: string | null }
  nombre?: string
  tamano?: 'chico' | 'normal' | 'grande'
}

const tamanos = {
  chico: 'w-5 h-5 text-[10px] border',
  normal: 'w-9 h-9 text-sm border-2',
  grande: 'w-14 h-14 text-xl border-2',
}

export default function Avatar({ usuario, nombre, tamano = 'normal' }: Props) {
  const color = useColorDe(usuario?.id)
  const texto = usuario?.nombre_visible ?? nombre ?? '?'
  const inicial = texto.trim().charAt(0).toUpperCase() || '?'
  const clases = `${tamanos[tamano]} shrink-0 rounded-full`

  if (usuario?.foto_url) {
    return (
      <img
        src={usuario.foto_url}
        alt={texto}
        title={texto}
        className={`${clases} object-cover bg-fondo`}
        style={{ borderColor: color }}
      />
    )
  }

  return (
    <div
      title={texto}
      className={`${clases} font-semibold flex items-center justify-center`}
      style={{ borderColor: `${color}B3`, background: `${color}26`, color }}
    >
      {inicial}
    </div>
  )
}
