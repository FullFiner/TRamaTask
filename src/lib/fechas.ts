const formato = new Intl.DateTimeFormat('es-CL', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
})

export function formatearFecha(fecha: string) {
  return formato.format(new Date(`${fecha}T00:00:00Z`)).replace('.', '')
}

const formatoConHora = new Intl.DateTimeFormat('es-CL', {
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
})

export function formatearMomento(instante: string) {
  return formatoConHora.format(new Date(instante)).replace('.', '')
}

export function hoy() {
  const d = new Date()
  const mes = String(d.getMonth() + 1).padStart(2, '0')
  const dia = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${mes}-${dia}`
}

export function estaVencida(fecha: string | null, estado: string) {
  return fecha !== null && estado !== 'lista' && fecha < hoy()
}

export function menorFecha(fechas: (string | null | undefined)[]) {
  const validas = fechas.filter((f): f is string => Boolean(f))
  if (validas.length === 0) return null
  return validas.reduce((a, b) => (a < b ? a : b))
}
