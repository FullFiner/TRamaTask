import { supabase } from '../../lib/supabase'
import type { TipoRamazo } from './catalogo'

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
