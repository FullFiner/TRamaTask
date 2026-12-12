export type Rol = 'lider' | 'agente'

export type EstadoTarea = 'pendiente' | 'en_revision' | 'lista'

export type TipoNotificacion =
  | 'tarea_lista'
  | 'revision_pedida'
  | 'tarea_devuelta'
  | 'encargado_asignado'
  | 'tarea_aprobada'
  | 'cambios_pedidos'
  | 'tarea_reabierta'
  | 'nuevo_comentario'
  | 'ramazo'

export type Usuario = {
  id: string
  nombre: string
  apodo: string | null
  nombre_visible: string
  foto_url: string | null
  acepta_ramazos: boolean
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
  revisores: string[]
}

export type Encargado = {
  tarea_id: string
  usuario_id: string
  asignado_en: string
}

export type TipoAvance =
  | 'nota'
  | 'aprobacion'
  | 'cambios'
  | 'devolucion'
  | 'reapertura'
  | 'revision_pedida'
  | 'comentario'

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

export type UsuarioResumen = Pick<Usuario, 'id' | 'nombre' | 'apodo' | 'nombre_visible' | 'foto_url' | 'acepta_ramazos'>

export type MiembroConUsuario = {
  rol: Rol
  unido_en: string
  usuario: UsuarioResumen
}

export type MiembroDeTarjeta = {
  rol: Rol
  unido_en: string
  usuario: Pick<UsuarioResumen, 'id' | 'nombre_visible' | 'foto_url'>
}

export type TareaDeTarjeta = {
  id: string
  padre_id: string | null
  estado: EstadoTarea
  fecha_limite: string | null
  encargados: { usuario_id: string }[]
}

export type MiProyecto = {
  rol: Rol
  proyecto: Proyecto & { miembros: MiembroDeTarjeta[]; tareas: TareaDeTarjeta[] }
}

export type Notificacion = {
  id: string
  destinatario_id: string
  tarea_id: string | null
  proyecto_id: string | null
  actor_id: string | null
  tipo: TipoNotificacion
  mensaje: string | null
  ramazo_id: string | null
  leida: boolean
  creado_en: string
}

export type DestinoRevision = 'lideres' | 'todos' | 'personas'
