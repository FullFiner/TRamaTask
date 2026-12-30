import { supabase } from '../../lib/supabase'
import type { UsuarioResumen } from '../../types/db'
import type { TipoRamazo } from './catalogo'

export type RamazoRecibido = {
  id: string
  tipo: string
  mensaje: string | null
  creado_en: string
  de: UsuarioResumen | null
  tarea: { id: string; titulo: string } | null
  proyecto: { id: string; nombre: string; miembros: { usuario_id: string }[] } | null
}

export async function listarRamazosRecibidos(idUsuario: string, cantidad: number) {
  const { data, error } = await supabase
    .from('ramazos')
    .select(
      'id, tipo, mensaje, creado_en, de:usuarios!ramazos_de_id_fkey(id, nombre, apodo, nombre_visible, foto_url, acepta_ramazos), tarea:tareas(id, titulo), proyecto:proyectos(id, nombre, miembros(usuario_id))',
    )
    .eq('para_id', idUsuario)
    .order('creado_en', { ascending: false })
    .limit(cantidad + 1)
  if (error) throw error
  const filas = (data ?? []) as unknown as RamazoRecibido[]
  return { ramazos: filas.slice(0, cantidad), hayMas: filas.length > cantidad }
}

export async function lanzarRamazo(
  idProyecto: string,
  idPara: string,
  tipo: TipoRamazo,
  idTarea: string | null,
  mensaje: string,
) {
  const { error } = await supabase.rpc('lanzar_ramazo', {
    p_proyecto: idProyecto,
    p_para: idPara,
    p_tipo: tipo,
    p_tarea: idTarea,
    p_mensaje: mensaje.trim() || null,
  })
  if (error) throw error
}
