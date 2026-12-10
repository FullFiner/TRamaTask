import type { EstadoTarea } from '../../types/db'

export const ESTADOS: EstadoTarea[] = ['pendiente', 'en_revision', 'lista']

export const nombreEstado: Record<EstadoTarea, string> = {
  pendiente: 'Pendiente',
  en_revision: 'En revisión',
  lista: 'Lista',
}

export const colorEstado: Record<EstadoTarea, string> = {
  pendiente: '#8B97AA',
  en_revision: '#F2B84B',
  lista: '#4FD1A5',
}
