import { CheckCheck, CircleCheck, Eye, MessageCircle, RefreshCw, RotateCcw, Undo2, UserPlus, type LucideIcon } from 'lucide-react'
import Icono from '../../components/Icono'
import ImagenRamazo from '../ramazos/ImagenRamazo'
import type { TipoNotificacion } from '../../types/db'

type Props = {
  tipo: TipoNotificacion
  tipoRamazo?: string | null
}

const iconos: Record<Exclude<TipoNotificacion, 'ramazo'>, { icono: LucideIcon; estilo: string }> = {
  encargado_asignado: { icono: UserPlus, estilo: 'text-acento' },
  revision_pedida: { icono: Eye, estilo: 'text-revision' },
  nuevo_comentario: { icono: MessageCircle, estilo: 'text-acento' },
  tarea_aprobada: { icono: CircleCheck, estilo: 'text-lista' },
  cambios_pedidos: { icono: RotateCcw, estilo: 'text-revision' },
  tarea_devuelta: { icono: Undo2, estilo: 'text-peligro' },
  tarea_lista: { icono: CheckCheck, estilo: 'text-lista' },
  tarea_reabierta: { icono: RefreshCw, estilo: 'text-pendiente' },
}

export default function IconoAviso({ tipo, tipoRamazo }: Props) {
  if (tipo === 'ramazo') {
    return <ImagenRamazo tipo={tipoRamazo} tamano="mini" decorativa />
  }
  const { icono, estilo } = iconos[tipo]
  return (
    <span className={`w-5 h-5 rounded-full bg-elevada border border-borde flex items-center justify-center ${estilo}`}>
      <Icono icono={icono} tamano="chico" className="w-3 h-3" />
    </span>
  )
}
