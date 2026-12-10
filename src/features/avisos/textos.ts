import { formatearFecha } from '../../lib/fechas'
import type { TipoNotificacion } from '../../types/db'

const frases: Record<TipoNotificacion, (quien: string, tarea: string) => string> = {
  encargado_asignado: (quien, tarea) => `${quien} te asignó ${tarea}`,
  revision_pedida: (quien, tarea) => `${quien} te pidió revisar ${tarea}`,
  nuevo_comentario: (quien, tarea) => `${quien} comentó la revisión de ${tarea}`,
  tarea_aprobada: (quien, tarea) => `${quien} aprobó ${tarea}`,
  cambios_pedidos: (quien, tarea) => `${quien} pidió cambios en ${tarea}`,
  tarea_devuelta: (quien, tarea) => `${quien} devolvió ${tarea}`,
  tarea_lista: (quien, tarea) => `${quien} dejó lista ${tarea}`,
  tarea_reabierta: (_quien, tarea) => `${tarea} volvió a pendiente`,
}

export function textoAviso(tipo: TipoNotificacion, quien: string | undefined, tarea: string | undefined) {
  return frases[tipo](quien ?? 'Alguien', `«${tarea ?? 'una tarea'}»`)
}

export function haceCuanto(instante: string, ahora = Date.now()) {
  const minutos = Math.floor((ahora - new Date(instante).getTime()) / 60000)
  if (minutos < 1) return 'recién'
  if (minutos < 60) return `hace ${minutos} min`
  const horas = Math.floor(minutos / 60)
  if (horas < 24) return `hace ${horas} h`
  const dias = Math.floor(horas / 24)
  if (dias < 7) return dias === 1 ? 'ayer' : `hace ${dias} días`
  return formatearFecha(instante.slice(0, 10))
}
