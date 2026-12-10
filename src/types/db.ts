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
  fecha_limite: string | null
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

export type TareaConEncargados = Tarea & {
  encargados: string[]
}

export type Encargado = {
  tarea_id: string
  usuario_id: string
  asignado_en: string
}

export type TipoAvance = 'nota' | 'aprobacion' | 'cambios' | 'devolucion' | 'reapertura'

export type Avance = {
  id: string
  tarea_id: string
  autor_id: string | null
  nota: string | null
  tipo: TipoAvance
  creado_en: string
}

export type Invitacion = {
  proyecto_id: string
  codigo: string
  creado_en: string
}

export type InfoInvitacion = {
  proyecto_id: string
  nombre: string
  ya_miembro: boolean
}

export type UsuarioResumen = Pick<Usuario, 'id' | 'nombre' | 'apodo' | 'nombre_visible' | 'foto_url'>

export type MiembroConUsuario = {
  rol: Rol
  unido_en: string
  usuario: UsuarioResumen
}

export type MiProyecto = {
  rol: Rol
  proyecto: Proyecto & { miembros: { count: number }[] }
}

export type Notificacion = {
  id: string
  destinatario_id: string
  tarea_id: string | null
  tipo: TipoNotificacion
  leida: boolean
  creado_en: string
}
