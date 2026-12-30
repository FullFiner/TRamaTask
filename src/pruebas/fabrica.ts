import type { TareaPropia } from '../features/tareas/api'
import type { EstadoTarea, MiProyecto, Proyecto, TareaConEncargados, TareaDeTarjeta } from '../types/db'

export function tarea(id: string, cambios: Partial<TareaConEncargados> = {}): TareaConEncargados {
  return {
    id,
    proyecto_id: 'p1',
    padre_id: null,
    nivel: 0,
    titulo: id,
    descripcion: null,
    estado: 'pendiente',
    fecha_limite: null,
    creado_por: 'lider',
    creado_en: '2026-01-01T00:00:00Z',
    actualizado_en: '2026-01-01T00:00:00Z',
    encargados: [],
    revisores: [],
    ...cambios,
  }
}

export function proyecto(cambios: Partial<Proyecto> = {}): Proyecto {
  return {
    id: 'p1',
    nombre: 'Proyecto',
    descripcion: null,
    fecha_limite: null,
    creado_por: 'lider',
    creado_en: '2026-01-01T00:00:00Z',
    ...cambios,
  }
}

export function tareaPropia(id: string, fecha_limite: string | null, titulo = id): TareaPropia {
  return {
    id,
    padre_id: null,
    titulo,
    estado: 'pendiente',
    fecha_limite,
    proyecto: { id: 'p1', nombre: 'Proyecto' },
    madre: null,
    encargados: [],
  }
}

export function tareaDeTarjeta(
  id: string,
  estado: EstadoTarea,
  cambios: Partial<Omit<TareaDeTarjeta, 'encargados'>> & { encargados?: string[] } = {},
): TareaDeTarjeta {
  const { encargados = [], ...resto } = cambios
  return {
    id,
    padre_id: null,
    estado,
    fecha_limite: null,
    encargados: encargados.map((usuario_id) => ({ usuario_id })),
    ...resto,
  }
}

export function miProyecto(tareas: TareaDeTarjeta[]): MiProyecto {
  return { rol: 'agente', proyecto: { ...proyecto(), miembros: [], tareas } }
}
