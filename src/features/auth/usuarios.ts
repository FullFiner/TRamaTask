import { supabase } from '../../lib/supabase'
import type { Usuario } from '../../types/db'

export async function obtenerUsuario(id: string) {
  const { data, error } = await supabase.from('usuarios').select('*').eq('id', id).maybeSingle<Usuario>()
  if (error) throw error
  return data
}

export async function guardarApodo(id: string, apodo: string) {
  const limpio = apodo.trim()
  const { error } = await supabase
    .from('usuarios')
    .update({ apodo: limpio === '' ? null : limpio })
    .eq('id', id)
  if (error) throw error
}
