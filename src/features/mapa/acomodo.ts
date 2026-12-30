import type { Arbol } from '../tareas/arbol'
import type { TareaConEncargados } from '../../types/db'

export const ANCHO_TAREA = 240
export const ALTO_TAREA = 120
export const ANCHO_PROYECTO = 212
export const ALTO_PROYECTO = 212
export const DISTANCIA_COLUMNAS = 356
const ESPACIO_VERTICAL = 24

export type Lado = 'der' | 'izq'

export type Ubicacion = {
  tarea: TareaConEncargados
  x: number
  y: number
  lado: Lado
}

export type Conexion = {
  desde: string
  hasta: string
  lado: Lado
}

export function ladoDe(indice: number): Lado {
  return indice % 2 === 0 ? 'der' : 'izq'
}

export function acomodar(arbol: Arbol, plegados: Set<string>) {
  const ubicaciones: Ubicacion[] = []
  const conexiones: Conexion[] = []
  const alturas = new Map<string, number>()

  const hijosVisibles = (t: TareaConEncargados) => (plegados.has(t.id) ? [] : (arbol.hijosDe.get(t.id) ?? []))

  function medir(t: TareaConEncargados): number {
    const hijos = hijosVisibles(t)
    const suma = hijos.reduce((s, h) => s + medir(h), 0) + ESPACIO_VERTICAL * Math.max(0, hijos.length - 1)
    const alto = Math.max(ALTO_TAREA, suma)
    alturas.set(t.id, alto)
    return alto
  }

  function colocar(t: TareaConEncargados, lado: Lado, profundidad: number, yInicio: number) {
    const alto = alturas.get(t.id) ?? ALTO_TAREA
    const signo = lado === 'der' ? 1 : -1
    const centroX = signo * profundidad * DISTANCIA_COLUMNAS
    const centroY = yInicio + alto / 2
    ubicaciones.push({ tarea: t, x: centroX - ANCHO_TAREA / 2, y: centroY - ALTO_TAREA / 2, lado })

    const hijos = hijosVisibles(t)
    const altoHijos =
      hijos.reduce((s, h) => s + (alturas.get(h.id) ?? ALTO_TAREA), 0) +
      ESPACIO_VERTICAL * Math.max(0, hijos.length - 1)
    let y = centroY - altoHijos / 2
    for (const h of hijos) {
      colocar(h, lado, profundidad + 1, y)
      conexiones.push({ desde: t.id, hasta: h.id, lado })
      y += (alturas.get(h.id) ?? ALTO_TAREA) + ESPACIO_VERTICAL
    }
  }

  const raices = arbol.hijosDe.get(null) ?? []
  const porLado: Record<Lado, TareaConEncargados[]> = { der: [], izq: [] }
  raices.forEach((r, i) => porLado[ladoDe(i)].push(r))

  for (const lado of ['der', 'izq'] as const) {
    const grupo = porLado[lado]
    const total =
      grupo.reduce((s, r) => s + medir(r), 0) + ESPACIO_VERTICAL * 2 * Math.max(0, grupo.length - 1)
    let y = -total / 2
    for (const r of grupo) {
      colocar(r, lado, 1, y)
      conexiones.push({ desde: 'proyecto', hasta: r.id, lado })
      y += (alturas.get(r.id) ?? ALTO_TAREA) + ESPACIO_VERTICAL * 2
    }
  }

  return { ubicaciones, conexiones }
}
