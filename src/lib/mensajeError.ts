const conocidos: [string, string][] = [
  ['sin líder', 'Un proyecto no puede quedar sin líder. Nombra a otro líder antes.'],
  ['Invitación no válida', 'Esta invitación no es válida o ya no existe.'],
  ['Solo el líder', 'Solo el líder puede hacer esto.'],
]

export function mensajeError(error: unknown) {
  const texto =
    typeof error === 'object' && error !== null && 'message' in error ? String(error.message) : ''
  const encontrado = conocidos.find(([clave]) => texto.includes(clave))
  return encontrado ? encontrado[1] : 'Ocurrió un error. Intenta de nuevo.'
}
