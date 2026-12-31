import type { EstadoTarea } from '../../types/db'

export const ESTADOS: EstadoTarea[] = ['pendiente', 'en_revision', 'lista']

export const nombreEstado: Record<EstadoTarea, string> = {
  pendiente: 'Pendiente',
  en_revision: 'En revisión',
  lista: 'Lista',
}
