import { CheckCheck, CircleCheck, Eye, MessageCircle, RefreshCw, RotateCcw, Undo2, UserPlus, type LucideIcon } from 'lucide-react'
import Icono from '../../components/Icono'
import ImagenRamazo from '../ramazos/ImagenRamazo'
import type { TipoNotificacion } from '../../types/db'

type Props = {
  tipo: TipoNotificacion
  tipoRamazo?: string | null
}

const iconos: Record<Exclude<TipoNotificacion, 'ramazo'>, { icono: LucideIcon; estilo: string }> = {
  encargado_asignado: { icono: UserPlus, estilo: 'bg-acento text-tarjeta' },
  revision_pedida: { icono: Eye, estilo: 'bg-polen text-corteza' },
  nuevo_comentario: { icono: MessageCircle, estilo: 'bg-acento text-tarjeta' },
  tarea_aprobada: { icono: CircleCheck, estilo: 'bg-savia text-tarjeta' },
  cambios_pedidos: { icono: RotateCcw, estilo: 'bg-polen text-corteza' },
  tarea_devuelta: { icono: Undo2, estilo: 'bg-peligro text-tarjeta' },
  tarea_lista: { icono: CheckCheck, estilo: 'bg-savia text-tarjeta' },
  tarea_reabierta: { icono: RefreshCw, estilo: 'bg-corteza text-tarjeta' },
}

export default function IconoAviso({ tipo, tipoRamazo }: Props) {
  if (tipo === 'ramazo') {
    return <ImagenRamazo tipo={tipoRamazo} tamano="mini" decorativa />
  }
  const { icono, estilo } = iconos[tipo]
  return (
    <span className={`w-5.5 h-5.5 rounded-full ring-2 ring-tarjeta flex items-center justify-center ${estilo}`}>
      <Icono icono={icono} tamano="mini" />
    </span>
  )
}
