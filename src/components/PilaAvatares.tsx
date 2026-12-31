import Avatar, { type UsuarioAvatar } from './Avatar'
import Tooltip, { type LadoTooltip } from './Tooltip'

type Props = {
  usuarios: UsuarioAvatar[]
  maximo?: number
  tamano?: 'chico' | 'mediano' | 'normal'
  lado?: LadoTooltip
}

const estilos = {
  chico: { separacion: '-space-x-1.5', extra: 'w-6 h-6 text-[11px]' },
  mediano: { separacion: '-space-x-2', extra: 'w-8 h-8 text-xs' },
  normal: { separacion: '-space-x-2', extra: 'w-9 h-9 text-sm' },
}

export default function PilaAvatares({ usuarios, maximo = 3, tamano = 'chico', lado }: Props) {
  const visibles = usuarios.slice(0, maximo)
  const ocultos = usuarios.slice(maximo)
  const estilo = estilos[tamano]

  return (
    <div className={`flex items-center ${estilo.separacion}`}>
      {visibles.map((u) => (
        <Avatar key={u.id} usuario={u} tamano={tamano} conTooltip lado={lado} />
      ))}
      {ocultos.length > 0 && (
        <Tooltip texto={ocultos.map((u) => u.nombre_visible).join(', ')} lado={lado}>
          <span className={`${estilo.extra} rounded-full bg-corteza text-tarjeta font-semibold flex items-center justify-center`}>
            +{ocultos.length}
          </span>
        </Tooltip>
      )}
    </div>
  )
}
