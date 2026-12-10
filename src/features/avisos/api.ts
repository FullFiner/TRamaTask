import { supabase } from '../../lib/supabase'
import type { Notificacion, UsuarioResumen } from '../../types/db'

export type AvisoCompleto = Notificacion & {
  actor: Pick<UsuarioResumen, 'id' | 'nombre_visible' | 'foto_url'> | null
  tarea: { titulo: string } | null
  proyecto: { nombre: string } | null
  ramazo: { tipo: string } | null
}

export async function listarAvisos() {
  const { data, error } = await supabase
    .from('notificaciones')
    .select(
      '*, actor:usuarios!notificaciones_actor_id_fkey(id, nombre_visible, foto_url), tarea:tareas(titulo), proyecto:proyectos(nombre), ramazo:ramazos(tipo)',
    )
    .order('creado_en', { ascending: false })
    .limit(50)
  if (error) throw error
  return (data ?? []) as AvisoCompleto[]
}

export async function marcarLeido(id: string) {
  const { error } = await supabase.from('notificaciones').update({ leida: true }).eq('id', id)
  if (error) throw error
}

export async function marcarTodosLeidos() {
  const { error } = await supabase.from('notificaciones').update({ leida: true }).eq('leida', false)
  if (error) throw error
}
