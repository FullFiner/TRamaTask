import { supabase } from '../../lib/supabase'
import { prepararFoto } from '../../lib/imagen'
import type { Usuario } from '../../types/db'

const BUCKET = 'fotos'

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

export async function guardarAceptaRamazos(id: string, acepta: boolean) {
  const { error } = await supabase.from('usuarios').update({ acepta_ramazos: acepta }).eq('id', id)
  if (error) throw error
}

function rutaDesdeUrl(url: string | null) {
  if (!url) return null
  const marca = `/object/public/${BUCKET}/`
  const posicion = url.indexOf(marca)
  return posicion === -1 ? null : decodeURIComponent(url.slice(posicion + marca.length))
}

export async function subirFoto(idUsuario: string, archivo: File, fotoAnterior: string | null) {
  const { blob, extension } = await prepararFoto(archivo)
  const ruta = `${idUsuario}/${Date.now()}.${extension}`

  const { error: errorSubida } = await supabase.storage
    .from(BUCKET)
    .upload(ruta, blob, { contentType: blob.type, cacheControl: '31536000' })
  if (errorSubida) throw errorSubida

  const { data } = supabase.storage.from(BUCKET).getPublicUrl(ruta)
  const { error } = await supabase.from('usuarios').update({ foto_url: data.publicUrl }).eq('id', idUsuario)
  if (error) {
    await supabase.storage.from(BUCKET).remove([ruta])
    throw error
  }

  const anterior = rutaDesdeUrl(fotoAnterior)
  if (anterior) await supabase.storage.from(BUCKET).remove([anterior])
}

export async function quitarFoto(idUsuario: string, fotoActual: string | null) {
  const { error } = await supabase.from('usuarios').update({ foto_url: null }).eq('id', idUsuario)
  if (error) throw error
  const ruta = rutaDesdeUrl(fotoActual)
  if (ruta) await supabase.storage.from(BUCKET).remove([ruta])
}
