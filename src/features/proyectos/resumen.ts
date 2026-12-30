import { formatearFecha, hoy } from '../../lib/fechas'
import type { MiProyecto, TareaDeTarjeta } from '../../types/db'

const DIA_MS = 24 * 60 * 60 * 1000

function diasEntre(desde: string, hasta: string) {
  return Math.round((Date.parse(`${hasta}T00:00:00Z`) - Date.parse(`${desde}T00:00:00Z`)) / DIA_MS)
}

export function progreso(tareas: Pick<TareaDeTarjeta, 'id' | 'padre_id' | 'estado'>[]) {
  const conHijos = new Set(tareas.map((t) => t.padre_id).filter(Boolean))
  const finales = tareas.filter((t) => !conHijos.has(t.id))
  const total = finales.length
  const listas = finales.filter((t) => t.estado === 'lista').length
  const enRevision = finales.filter((t) => t.estado === 'en_revision').length
  return {
    total,
    listas,
    enRevision,
    porcentaje: total === 0 ? 0 : Math.round((listas / total) * 100),
  }
}

export function resumenPersonal(proyectos: MiProyecto[], idUsuario: string) {
  const fechaHoy = hoy()
  const mias = proyectos.flatMap((p) =>
    p.proyecto.tareas.filter((t) => t.encargados.some((e) => e.usuario_id === idUsuario)),
  )
  const abiertas = mias.filter((t) => t.estado !== 'lista')
  return {
    proyectos: proyectos.length,
    pendientes: mias.filter((t) => t.estado === 'pendiente').length,
    enRevision: mias.filter((t) => t.estado === 'en_revision').length,
    vencenSemana: abiertas.filter((t) => t.fecha_limite && t.fecha_limite >= fechaHoy && diasEntre(fechaHoy, t.fecha_limite) <= 7).length,
    vencidas: abiertas.filter((t) => t.fecha_limite && t.fecha_limite < fechaHoy).length,
  }
}

export type TonoEntrega = 'vencida' | 'cerca' | 'normal'

export function textoEntrega(fecha: string): { texto: string; tono: TonoEntrega } {
  const dias = diasEntre(hoy(), fecha)
  if (dias < 0) return { texto: `Venció el ${formatearFecha(fecha)}`, tono: 'vencida' }
  if (dias === 0) return { texto: 'Entrega hoy', tono: 'cerca' }
  if (dias === 1) return { texto: 'Entrega mañana', tono: 'cerca' }
  if (dias <= 3) return { texto: `Entrega en ${dias} días`, tono: 'cerca' }
  return { texto: `Entrega ${formatearFecha(fecha)}`, tono: 'normal' }
}

export function coincide(texto: string | null, busqueda: string) {
  const normalizar = (s: string) =>
    s
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .toLocaleLowerCase('es')
  return normalizar(texto ?? '').includes(normalizar(busqueda.trim()))
}
