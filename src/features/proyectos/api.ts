import { supabase } from '../../lib/supabase'
import type { InfoInvitacion, MiembroConUsuario, MiProyecto, Proyecto, Rol } from '../../types/db'
import type { ValoresProyecto } from './FormularioProyecto'

function limpiar(valores: ValoresProyecto) {
  return {
    nombre: valores.nombre.trim(),
    descripcion: valores.descripcion.trim() || null,
    fecha_limite: valores.fecha_limite || null,
  }
}

export async function listarMisProyectos(idUsuario: string) {
  const { data, error } = await supabase
    .from('miembros')
    .select(
      'rol, proyecto:proyectos(id, nombre, descripcion, fecha_limite, creado_por, creado_en, miembros(rol, unido_en, usuario:usuarios(id, nombre_visible, foto_url)), tareas(id, padre_id, estado, fecha_limite, encargados(usuario_id)))',
    )
    .eq('usuario_id', idUsuario)
  if (error) throw error
  const filas = (data ?? []) as unknown as MiProyecto[]
  return filas.sort((a, b) => b.proyecto.creado_en.localeCompare(a.proyecto.creado_en))
}

export async function crearProyecto(valores: ValoresProyecto) {
  const { data, error } = await supabase
    .from('proyectos')
    .insert(limpiar(valores))
    .select('id')
    .single<{ id: string }>()
  if (error) throw error
  return data.id
}

export async function obtenerProyecto(id: string) {
  const { data, error } = await supabase.from('proyectos').select('*').eq('id', id).maybeSingle<Proyecto>()
  if (error) return null
  return data
}

export async function editarProyecto(id: string, valores: ValoresProyecto) {
  const { error } = await supabase.from('proyectos').update(limpiar(valores)).eq('id', id)
  if (error) throw error
}

export async function borrarProyecto(id: string) {
  const { error } = await supabase.from('proyectos').delete().eq('id', id)
  if (error) throw error
}

export async function listarMiembros(idProyecto: string) {
  const { data, error } = await supabase
    .from('miembros')
    .select('rol, unido_en, usuario:usuarios(id, nombre, apodo, nombre_visible, foto_url, acepta_ramazos)')
    .eq('proyecto_id', idProyecto)
  if (error) throw error
  const filas = (data ?? []) as unknown as MiembroConUsuario[]
  return filas.sort((a, b) => {
    if (a.rol !== b.rol) return a.rol === 'lider' ? -1 : 1
    return a.usuario.nombre_visible.localeCompare(b.usuario.nombre_visible)
  })
}

export async function cambiarRol(idProyecto: string, idUsuario: string, rol: Rol) {
  const { error } = await supabase
    .from('miembros')
    .update({ rol })
    .eq('proyecto_id', idProyecto)
    .eq('usuario_id', idUsuario)
  if (error) throw error
}

export async function sacarMiembro(idProyecto: string, idUsuario: string) {
  const { error } = await supabase
    .from('miembros')
    .delete()
    .eq('proyecto_id', idProyecto)
    .eq('usuario_id', idUsuario)
  if (error) throw error
}

export async function obtenerCodigo(idProyecto: string) {
  const { data, error } = await supabase
    .from('invitaciones')
    .select('codigo')
    .eq('proyecto_id', idProyecto)
    .maybeSingle<{ codigo: string }>()
  if (error) throw error
  return data?.codigo ?? null
}

export async function regenerarCodigo(idProyecto: string) {
  const { data, error } = await supabase.rpc('regenerar_invitacion', { p_proyecto: idProyecto })
  if (error) throw error
  return data as string
}

export async function verInvitacion(codigo: string) {
  const { data, error } = await supabase.rpc('ver_invitacion', { p_codigo: codigo })
  if (error) throw error
  const filas = (data ?? []) as InfoInvitacion[]
  return filas[0] ?? null
}

export async function unirseConCodigo(codigo: string) {
  const { data, error } = await supabase.rpc('unirse_con_codigo', { p_codigo: codigo })
  if (error) throw error
  return data as string
}

export function linkInvitacion(codigo: string) {
  return `${window.location.origin}/unirse/${codigo}`
}
