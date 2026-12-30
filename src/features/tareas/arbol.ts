import { menorFecha } from '../../lib/fechas'
import { porcentaje } from '../../lib/porcentaje'
import type { Proyecto, TareaConEncargados } from '../../types/db'

export type Arbol = {
  porId: Map<string, TareaConEncargados>
  hijosDe: Map<string | null, TareaConEncargados[]>
}

export function armarArbol(tareas: TareaConEncargados[]): Arbol {
  const porId = new Map<string, TareaConEncargados>()
  const hijosDe = new Map<string | null, TareaConEncargados[]>()
  for (const t of tareas) {
    porId.set(t.id, t)
    const lista = hijosDe.get(t.padre_id) ?? []
    lista.push(t)
    hijosDe.set(t.padre_id, lista)
  }
  return { porId, hijosDe }
}

export function ancestros(arbol: Arbol, tarea: TareaConEncargados) {
  const lista: TareaConEncargados[] = []
  let actual = tarea.padre_id ? arbol.porId.get(tarea.padre_id) : undefined
  while (actual) {
    lista.unshift(actual)
    actual = actual.padre_id ? arbol.porId.get(actual.padre_id) : undefined
  }
  return lista
}

function contarFinales(arbol: Arbol, tarea: TareaConEncargados): [number, number] {
  const hijos = arbol.hijosDe.get(tarea.id) ?? []
  if (hijos.length === 0) return [tarea.estado === 'lista' ? 1 : 0, 1]
  return hijos.reduce<[number, number]>(
    (acc, h) => {
      const [listas, total] = contarFinales(arbol, h)
      return [acc[0] + listas, acc[1] + total]
    },
    [0, 0],
  )
}

export function porcentajeTarea(arbol: Arbol, tarea: TareaConEncargados) {
  const [listas, total] = contarFinales(arbol, tarea)
  return porcentaje(listas, total)
}

export function porcentajeProyecto(arbol: Arbol) {
  const raices = arbol.hijosDe.get(null) ?? []
  let listas = 0
  let total = 0
  for (const r of raices) {
    const [l, t] = contarFinales(arbol, r)
    listas += l
    total += t
  }
  return porcentaje(listas, total)
}

export function cerradasHaciaArriba(arbol: Arbol, desde: TareaConEncargados | null) {
  if (!desde) return []
  return [desde, ...ancestros(arbol, desde).reverse()].filter(
    (t) => t.estado === 'lista' || t.estado === 'en_revision',
  )
}

export function textoReapertura(cerradas: TareaConEncargados[]) {
  const nombres = cerradas.map((t) => `«${t.titulo}»`)
  const lista = nombres.length > 1 ? `${nombres.slice(0, -1).join(', ')} y ${nombres.at(-1)}` : nombres[0]
  return nombres.length > 1 ? `${lista} volverán a pendiente.` : `${lista} volverá a pendiente.`
}

export function subtareasListas(arbol: Arbol, tarea: TareaConEncargados) {
  const hijos = arbol.hijosDe.get(tarea.id) ?? []
  return tarea.estado === 'pendiente' && hijos.length > 0 && hijos.every((h) => h.estado === 'lista')
}

export function contarDescendientes(arbol: Arbol, idTarea: string): number {
  const hijos = arbol.hijosDe.get(idTarea) ?? []
  return hijos.reduce((suma, h) => suma + 1 + contarDescendientes(arbol, h.id), 0)
}

export function limiteFecha(arbol: Arbol, proyecto: Proyecto, padre: TareaConEncargados | null) {
  if (!padre) return proyecto.fecha_limite
  return menorFecha([proyecto.fecha_limite, padre.fecha_limite, ...ancestros(arbol, padre).map((a) => a.fecha_limite)])
}

export function fechaMasTardiaDebajo(arbol: Arbol, idTarea: string): string | null {
  const hijos = arbol.hijosDe.get(idTarea) ?? []
  let mayor: string | null = null
  for (const h of hijos) {
    for (const f of [h.fecha_limite, fechaMasTardiaDebajo(arbol, h.id)]) {
      if (f && (!mayor || f > mayor)) mayor = f
    }
  }
  return mayor
}
