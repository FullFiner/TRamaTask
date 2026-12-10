const textoOriginal = [
  'La fecha límite no puede ser posterior',
  'Hay tareas que vencen después',
  'Máximo 2 niveles',
  'La tarea no está en revisión',
  'No puedes aprobar',
  'No puedes revisar',
  'Escribe un comentario',
  'Solo el líder puede devolver',
  'Solo se pueden devolver',
  'Solo quienes fueron invitados',
  'Solo los encargados o el líder pueden pedir',
  'No hay a quién pedirle',
  'Elige a quién',
  'Dale un respiro',
  'modo tranquilo',
  'No puedes lanzarte',
  'Esa persona no está en el proyecto',
  'Ese ramazo no existe',
  'hasta 200 caracteres',
  'El archivo no es una imagen',
  'La imagen es muy pesada',
  'No se pudo leer la imagen',
  'Tu navegador no pudo',
]

const conocidos: [string, string][] = [
  ['encargado debe ser miembro', 'El encargado debe ser miembro del proyecto.'],
  ['sin líder', 'Un proyecto no puede quedar sin líder. Nombra a otro líder antes.'],
  ['Invitación no válida', 'Esta invitación no es válida o ya no existe.'],
  ['Solo el líder', 'Solo el líder puede hacer esto.'],
  ['maximum allowed size', 'La foto es muy pesada.'],
  ['mime type', 'Ese formato de imagen no está permitido.'],
  ['Bucket not found', 'Falta crear el espacio de fotos en Supabase (corre la migración de fotos).'],
]

export function mensajeError(error: unknown) {
  const texto =
    typeof error === 'object' && error !== null && 'message' in error ? String(error.message) : ''
  if (textoOriginal.some((clave) => texto.includes(clave))) return texto.endsWith('.') ? texto : `${texto}.`
  const encontrado = conocidos.find(([clave]) => texto.toLowerCase().includes(clave.toLowerCase()))
  return encontrado ? encontrado[1] : 'Ocurrió un error. Intenta de nuevo.'
}
