import SimboloEstado from './SimboloEstado'
import { nombreEstado } from '../features/tareas/estados'
import type { EstadoTarea } from '../types/db'

const colores: Record<EstadoTarea, string> = {
  pendiente: 'text-pendiente',
  en_revision: 'text-revision',
  lista: 'text-lista',
}

export default function EtiquetaEstado({ estado, heredar = false }: { estado: EstadoTarea; heredar?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-1.5 shrink-0 text-xs font-semibold whitespace-nowrap ${heredar ? '' : colores[estado]}`}>
      <SimboloEstado estado={estado} />
      {nombreEstado[estado]}
    </span>
  )
}
