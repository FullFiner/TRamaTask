import { formatearFecha } from '../../lib/fechas'
import { buscarRamazo } from '../ramazos/catalogo'
import type { TipoNotificacion } from '../../types/db'
import type { AvisoCompleto } from './api'

const frases: Record<Exclude<TipoNotificacion, 'ramazo'>, (quien: string, tarea: string) => string> = {
  encargado_asignado: (quien, tarea) => `${quien} te asignó ${tarea}`,
  revision_pedida: (quien, tarea) => `${quien} te pidió revisar ${tarea}`,
  nuevo_comentario: (quien, tarea) => `${quien} comentó la revisión de ${tarea}`,
  tarea_aprobada: (quien, tarea) => `${quien} aprobó ${tarea}`,
  cambios_pedidos: (quien, tarea) => `${quien} pidió cambios en ${tarea}`,
  tarea_devuelta: (quien, tarea) => `${quien} devolvió ${tarea}`,
  tarea_lista: (quien, tarea) => `${quien} dejó lista ${tarea}`,
  tarea_reabierta: (_quien, tarea) => `${tarea} volvió a pendiente`,
}

export function textoAviso(aviso: AvisoCompleto) {
  const quien = aviso.actor?.nombre_visible ?? 'Alguien'
  if (aviso.tipo === 'ramazo') {
    const ramazo = buscarRamazo(aviso.ramazo?.tipo)
    const sobre = aviso.tarea ? ` por «${aviso.tarea.titulo}»` : ''
    return {
      texto: `${quien} te lanzó ${ramazo ? `un ${ramazo.emoji} ${ramazo.nombre}` : 'un ramazo'}${sobre}`,
      detalle: aviso.mensaje ?? ramazo?.texto ?? null,
    }
  }
  return {
    texto: frases[aviso.tipo](quien, `«${aviso.tarea?.titulo ?? 'una tarea'}»`),
    detalle: aviso.mensaje,
  }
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
