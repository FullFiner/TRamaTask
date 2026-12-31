const formato = new Intl.DateTimeFormat('es-CL', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
})

function sinPuntoEnMes(texto: string) {
  return texto.replace(/^(\d+ \p{L}+)\./u, '$1')
}

export function formatearFecha(fecha: string) {
  return sinPuntoEnMes(formato.format(new Date(`${fecha}T00:00:00Z`)))
}

const formatoConHora = new Intl.DateTimeFormat('es-CL', {
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
})

export function formatearMomento(instante: string) {
  return sinPuntoEnMes(formatoConHora.format(new Date(instante)))
}

export function hoy() {
  const d = new Date()
  const mes = String(d.getMonth() + 1).padStart(2, '0')
  const dia = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${mes}-${dia}`
}

const DIA_MS = 24 * 60 * 60 * 1000

export function diasEntre(desde: string, hasta: string) {
  return Math.round((Date.parse(`${hasta}T00:00:00Z`) - Date.parse(`${desde}T00:00:00Z`)) / DIA_MS)
}

export function textoPlazo(fecha: string) {
  const dias = diasEntre(hoy(), fecha)
  if (dias === 0) return 'Vence hoy'
  if (dias === 1) return 'Vence mañana'
  if (dias === -1) return 'Venció ayer'
  if (dias < 0 && dias >= -30) return `Venció hace ${-dias} días`
  if (dias > 0 && dias <= 7) return `Vence en ${dias} días`
  return `${dias < 0 ? 'Venció' : 'Vence'} el ${formatearFecha(fecha)}`
}

export function estaVencida(fecha: string | null, estado: string) {
  return fecha !== null && estado !== 'lista' && fecha < hoy()
}

export function menorFecha(fechas: (string | null | undefined)[]) {
  const validas = fechas.filter((f): f is string => Boolean(f))
  if (validas.length === 0) return null
  return validas.reduce((a, b) => (a < b ? a : b))
}
