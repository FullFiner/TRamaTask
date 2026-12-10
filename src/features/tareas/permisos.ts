import type { Arbol } from './arbol'
import type { TareaConEncargados } from '../../types/db'

export type Yo = {
  id: string
  esLider: boolean
}

export function esEncargado(yo: Yo, tarea: TareaConEncargados) {
  return tarea.encargados.includes(yo.id)
}

export function puedeEditar(yo: Yo, tarea: TareaConEncargados) {
  return yo.esLider || esEncargado(yo, tarea)
}

export function puedeCrearSubtarea(yo: Yo, tarea: TareaConEncargados) {
  return tarea.nivel < 2 && puedeEditar(yo, tarea)
}

export function puedeBorrar(yo: Yo, tarea: TareaConEncargados) {
  return yo.esLider || (tarea.nivel > 0 && tarea.creado_por === yo.id)
}

export function esRevisor(yo: Yo, tarea: TareaConEncargados) {
  return tarea.revisores.includes(yo.id)
}

export function puedeRevisar(yo: Yo, tarea: TareaConEncargados) {
  return tarea.estado === 'en_revision' && (yo.esLider || (esRevisor(yo, tarea) && !esEncargado(yo, tarea)))
}

export function puedeComentarRevision(yo: Yo, tarea: TareaConEncargados) {
  return tarea.estado === 'en_revision' && (yo.esLider || esRevisor(yo, tarea))
}

export function puedeDevolverLista(yo: Yo, tarea: TareaConEncargados) {
  return tarea.estado === 'lista' && yo.esLider
}

export function puedeQuitarEncargados(yo: Yo) {
  return yo.esLider
}

export function candidatosEncargado(
  yo: Yo,
  arbol: Arbol,
  tarea: TareaConEncargados,
  idsMiembros: string[],
): string[] {
  const disponibles = idsMiembros.filter((id) => !tarea.encargados.includes(id))
  if (yo.esLider) return disponibles
  const padre = tarea.padre_id ? arbol.porId.get(tarea.padre_id) : undefined
  if (!padre || tarea.creado_por !== yo.id || !esEncargado(yo, padre)) return []
  return disponibles.filter((id) => padre.encargados.includes(id))
}

export function candidatosNuevaTarea(
  yo: Yo,
  padre: TareaConEncargados | null,
  idsMiembros: string[],
): string[] {
  if (yo.esLider) return idsMiembros
  if (!padre) return []
  return padre.encargados.filter((id) => id !== yo.id)
}
