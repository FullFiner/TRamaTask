const RUTA_FOTOS = '/storage/v1/object/public/fotos/'

export function fotoSegura(foto: string | null | undefined, servidor: string = import.meta.env.VITE_SUPABASE_URL) {
  if (!foto) return null
  try {
    const url = new URL(foto)
    return url.origin === new URL(servidor).origin && url.pathname.startsWith(RUTA_FOTOS) ? url.href : null
  } catch {
    return null
  }
}
