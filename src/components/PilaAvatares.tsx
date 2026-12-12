import Avatar, { type UsuarioAvatar } from './Avatar'
import Tooltip from './Tooltip'

type Props = {
  usuarios: UsuarioAvatar[]
  maximo?: number
  tamano?: 'chico' | 'mediano' | 'normal'
}

const estilos = {
  chico: { separacion: '-space-x-1', extra: 'w-5 h-5 text-[10px]' },
  mediano: { separacion: '-space-x-1.5', extra: 'w-7 h-7 text-[11px]' },
  normal: { separacion: '-space-x-2', extra: 'w-9 h-9 text-xs' },
}

export default function PilaAvatares({ usuarios, maximo = 3, tamano = 'chico' }: Props) {
  const visibles = usuarios.slice(0, maximo)
  const ocultos = usuarios.slice(maximo)
  const estilo = estilos[tamano]

  return (
    <div className={`flex items-center ${estilo.separacion}`}>
      {visibles.map((u) => (
        <Avatar key={u.id} usuario={u} tamano={tamano} conTooltip />
      ))}
      {ocultos.length > 0 && (
        <Tooltip texto={ocultos.map((u) => u.nombre_visible).join(', ')}>
          <span
            className={`${estilo.extra} rounded-full bg-elevada text-pendiente font-semibold flex items-center justify-center shadow-[0_0_0_1.5px_var(--color-fondo)]`}
          >
            +{ocultos.length}
          </span>
        </Tooltip>
      )}
    </div>
  )
}
