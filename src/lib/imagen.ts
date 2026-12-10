const TAMANO = 256
const MAXIMO_ORIGINAL = 15 * 1024 * 1024

function aBlob(lienzo: HTMLCanvasElement, tipo: string, calidad: number) {
  return new Promise<Blob | null>((resolver) => lienzo.toBlob(resolver, tipo, calidad))
}

export async function prepararFoto(archivo: File) {
  if (!archivo.type.startsWith('image/')) throw new Error('El archivo no es una imagen.')
  if (archivo.size > MAXIMO_ORIGINAL) throw new Error('La imagen es muy pesada (máximo 15 MB).')

  let imagen: ImageBitmap
  try {
    imagen = await createImageBitmap(archivo)
  } catch {
    throw new Error('No se pudo leer la imagen. Prueba con un JPG o PNG.')
  }

  const lado = Math.min(imagen.width, imagen.height)
  const x = (imagen.width - lado) / 2
  const y = (imagen.height - lado) / 2

  const lienzo = document.createElement('canvas')
  lienzo.width = TAMANO
  lienzo.height = TAMANO
  const contexto = lienzo.getContext('2d')
  if (!contexto) throw new Error('Tu navegador no pudo procesar la imagen.')
  contexto.imageSmoothingQuality = 'high'
  contexto.drawImage(imagen, x, y, lado, lado, 0, 0, TAMANO, TAMANO)
  imagen.close()

  const webp = await aBlob(lienzo, 'image/webp', 0.85)
  if (webp && webp.type === 'image/webp') return { blob: webp, extension: 'webp' }
  const jpg = await aBlob(lienzo, 'image/jpeg', 0.85)
  if (jpg) return { blob: jpg, extension: 'jpg' }
  throw new Error('Tu navegador no pudo procesar la imagen.')
}
