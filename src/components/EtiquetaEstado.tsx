import { nombreEstado } from '../features/tareas/estados'
import type { EstadoTarea } from '../types/db'

type Props = {
  estado: EstadoTarea
}

const estilos: Record<EstadoTarea, string> = {
  pendiente: 'text-pendiente bg-pendiente/10 border-pendiente/25',
  en_revision: 'text-revision bg-revision/10 border-revision/30',
  lista: 'text-lista bg-lista/10 border-lista/30',
}

export default function EtiquetaEstado({ estado }: Props) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 shrink-0 rounded-full border px-2 py-0.5 text-xs font-medium whitespace-nowrap ${estilos[estado]}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full bg-current ${estado === 'en_revision' ? 'animate-pulse' : ''}`} />
      {nombreEstado[estado]}
    </span>
  )
}
