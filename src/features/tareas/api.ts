import { supabase } from '../../lib/supabase'
import type { Avance, DestinoRevision, EstadoTarea, Tarea, TareaConEncargados, UsuarioResumen } from '../../types/db'

type ConUsuarios = { encargados: { usuario: UsuarioBreve | null }[] }

type FilaPropia = {
  tarea: Pick<Tarea, 'id' | 'padre_id' | 'titulo' | 'estado' | 'fecha_limite'> &
    ConUsuarios & { proyecto: { id: string; nombre: string } | null }
}

type UsuarioBreve = Pick<UsuarioResumen, 'id' | 'nombre_visible' | 'foto_url'>

export type TareaPropia = Omit<FilaPropia['tarea'], 'encargados' | 'proyecto'> & {
  proyecto: { id: string; nombre: string }
  madre: string | null
  encargados: UsuarioBreve[]
}

type FilaTarea = Tarea & { encargados: { usuario_id: string }[]; revisores: { usuario_id: string }[] }

export type NuevaTarea = {
  proyecto_id: string
  padre_id: string | null
  titulo: string
  descripcion: string
  fecha_limite: string
}

export type CambiosTarea = Partial<{
  titulo: string
  descripcion: string | null
  estado: EstadoTarea
  fecha_limite: string | null
}>

export async function listarTareas(idProyecto: string): Promise<TareaConEncargados[]> {
  const { data, error } = await supabase
    .from('tareas')
    .select('*, encargados(usuario_id), revisores(usuario_id)')
    .eq('proyecto_id', idProyecto)
    .order('creado_en')
  if (error) throw error
  return ((data ?? []) as FilaTarea[]).map((t) => ({
    ...t,
    encargados: t.encargados.map((e) => e.usuario_id),
    revisores: t.revisores.map((r) => r.usuario_id),
  }))
}

export async function crearTarea(nueva: NuevaTarea) {
  const { data, error } = await supabase
    .from('tareas')
    .insert({
      proyecto_id: nueva.proyecto_id,
      padre_id: nueva.padre_id,
      titulo: nueva.titulo.trim(),
      descripcion: nueva.descripcion.trim() || null,
      fecha_limite: nueva.fecha_limite || null,
    })
    .select('id')
    .single<{ id: string }>()
  if (error) throw error
  return data.id
}

export async function editarTarea(id: string, cambios: CambiosTarea) {
  const { error } = await supabase.from('tareas').update(cambios).eq('id', id)
  if (error) throw error
}

export async function borrarTarea(id: string) {
  const { error } = await supabase.from('tareas').delete().eq('id', id)
  if (error) throw error
}

export async function listarAvances(idTarea: string) {
  const { data, error } = await supabase
    .from('avances')
    .select('*')
    .eq('tarea_id', idTarea)
    .order('creado_en', { ascending: false })
  if (error) throw error
  return (data ?? []) as Avance[]
}

export async function crearAvance(idTarea: string, nota: string) {
  const { error } = await supabase.from('avances').insert({ tarea_id: idTarea, nota: nota.trim() })
  if (error) throw error
}

export async function borrarAvance(id: string) {
  const { error } = await supabase.from('avances').delete().eq('id', id)
  if (error) throw error
}

export async function aprobarTarea(idTarea: string, comentario: string) {
  const { error } = await supabase.rpc('aprobar_tarea', { p_tarea: idTarea, p_comentario: comentario })
  if (error) throw error
}

export async function devolverTarea(idTarea: string, comentario: string) {
  const { error } = await supabase.rpc('devolver_tarea', { p_tarea: idTarea, p_comentario: comentario })
  if (error) throw error
}

export async function pedirRevision(
  idTarea: string,
  destino: DestinoRevision,
  usuarios: string[],
  mensaje: string,
) {
  const { error } = await supabase.rpc('pedir_revision', {
    p_tarea: idTarea,
    p_destino: destino,
    p_usuarios: usuarios,
    p_mensaje: mensaje.trim() || null,
  })
  if (error) throw error
}

export async function comentarRevision(idTarea: string, nota: string) {
  const { error } = await supabase.rpc('comentar_revision', { p_tarea: idTarea, p_nota: nota })
  if (error) throw error
}

export async function asignarEncargados(idTarea: string, idsUsuarios: string[]) {
  if (idsUsuarios.length === 0) return
  const { error } = await supabase
    .from('encargados')
    .insert(idsUsuarios.map((usuario_id) => ({ tarea_id: idTarea, usuario_id })))
  if (error) throw error
}

export async function quitarEncargado(idTarea: string, idUsuario: string) {
  const { error } = await supabase
    .from('encargados')
    .delete()
    .eq('tarea_id', idTarea)
    .eq('usuario_id', idUsuario)
  if (error) throw error
}

const CAMPOS_PROPIAS =
  'tarea:tareas!inner(id, padre_id, titulo, estado, fecha_limite, proyecto:proyectos(id, nombre), encargados(usuario:usuarios(id, nombre_visible, foto_url)))'

export async function listarMisTareas(idUsuario: string) {
  const [asignadas, pedidas] = await Promise.all([
    supabase.from('encargados').select(CAMPOS_PROPIAS).eq('usuario_id', idUsuario).neq('tarea.estado', 'lista'),
    supabase.from('revisores').select(CAMPOS_PROPIAS).eq('usuario_id', idUsuario).eq('tarea.estado', 'en_revision'),
  ])
  if (asignadas.error) throw asignadas.error
  if (pedidas.error) throw pedidas.error
  const filasAsignadas = (asignadas.data ?? []) as unknown as FilaPropia[]
  const filasPedidas = (pedidas.data ?? []) as unknown as FilaPropia[]

  const idsMadres = [
    ...new Set([...filasAsignadas, ...filasPedidas].map((f) => f.tarea.padre_id).filter((id) => id !== null)),
  ]
  const madres = new Map<string, string>()
  if (idsMadres.length > 0) {
    const { data, error } = await supabase.from('tareas').select('id, titulo').in('id', idsMadres)
    if (error) throw error
    for (const m of (data ?? []) as Pick<Tarea, 'id' | 'titulo'>[]) madres.set(m.id, m.titulo)
  }

  const completar = (filas: FilaPropia[]) =>
    filas.flatMap(({ tarea }): TareaPropia[] => {
      const { proyecto, encargados, ...resto } = tarea
      if (!proyecto) return []
      return [
        {
          ...resto,
          proyecto,
          madre: tarea.padre_id ? (madres.get(tarea.padre_id) ?? null) : null,
          encargados: encargados.map((e) => e.usuario).filter((u) => u !== null),
        },
      ]
    })

  return { mias: completar(filasAsignadas), porRevisar: completar(filasPedidas) }
}
