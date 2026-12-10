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
]

const conocidos: [string, string][] = [
  ['encargado debe ser miembro', 'El encargado debe ser miembro del proyecto.'],
  ['sin líder', 'Un proyecto no puede quedar sin líder. Nombra a otro líder antes.'],
  ['Invitación no válida', 'Esta invitación no es válida o ya no existe.'],
  ['Solo el líder', 'Solo el líder puede hacer esto.'],
]

export function mensajeError(error: unknown) {
  const texto =
    typeof error === 'object' && error !== null && 'message' in error ? String(error.message) : ''
  if (textoOriginal.some((clave) => texto.includes(clave))) return `${texto}.`
  const encontrado = conocidos.find(([clave]) => texto.includes(clave))
  return encontrado ? encontrado[1] : 'Ocurrió un error. Intenta de nuevo.'
}
