export type Rol = 'lider' | 'agente'

export type EstadoTarea = 'pendiente' | 'en_revision' | 'lista'

export type TipoNotificacion = 'tarea_lista' | 'revision_pedida' | 'tarea_devuelta' | 'encargado_asignado'

export type Usuario = {
  id: string
  nombre: string
  apodo: string | null
  nombre_visible: string
  foto_url: string | null
  creado_en: string
}

export type Proyecto = {
  id: string
  nombre: string
  descripcion: string | null
  creado_por: string | null
  creado_en: string
}

export type Miembro = {
  proyecto_id: string
  usuario_id: string
  rol: Rol
  unido_en: string
}

export type Tarea = {
  id: string
  proyecto_id: string
  padre_id: string | null
  nivel: 0 | 1 | 2
  titulo: string
  descripcion: string | null
  estado: EstadoTarea
  fecha_limite: string | null
  creado_por: string | null
  creado_en: string
  actualizado_en: string
}

export type Encargado = {
  tarea_id: string
  usuario_id: string
  asignado_en: string
}

export type Avance = {
  id: string
  tarea_id: string
  autor_id: string | null
  nota: string
  creado_en: string
}

export type Notificacion = {
  id: string
  destinatario_id: string
  tarea_id: string | null
  tipo: TipoNotificacion
  leida: boolean
  creado_en: string
}
