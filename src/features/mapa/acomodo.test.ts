import { describe, expect, it } from 'vitest'
import { tarea } from '../../pruebas/fabrica'
import { armarArbol } from '../tareas/arbol'
import { acomodar, ALTO_TAREA, ANCHO_PROYECTO, ANCHO_TAREA, DISTANCIA_COLUMNAS } from './acomodo'

function mapa(cantidades: number[][], plegados: string[] = []) {
  const tareas = cantidades.flatMap((nietas, i) => [
    tarea(`t${i}`),
    ...nietas.flatMap((cantidad, j) => [
      tarea(`t${i}-${j}`, { padre_id: `t${i}`, nivel: 1 }),
      ...Array.from({ length: cantidad }, (_, k) => tarea(`t${i}-${j}-${k}`, { padre_id: `t${i}-${j}`, nivel: 2 })),
    ]),
  ])
  return acomodar(armarArbol(tareas), new Set(plegados))
}

describe('acomodar', () => {
  it.each([
    [0, 0, 0],
    [1, 1, 0],
    [3, 2, 1],
    [4, 2, 2],
    [5, 3, 2],
  ])('reparte %i tareas: %i a la derecha y %i a la izquierda', (n, der, izq) => {
    const { ubicaciones } = mapa(Array.from({ length: n }, () => []))
    expect(ubicaciones.filter((u) => u.lado === 'der')).toHaveLength(der)
    expect(ubicaciones.filter((u) => u.lado === 'izq')).toHaveLength(izq)
  })

  it('pone cada nivel en su columna, sin pisar el proyecto', () => {
    const { ubicaciones } = mapa([[1], [1]])
    for (const { tarea: t, x, lado } of ubicaciones) {
      const centro = x + ANCHO_TAREA / 2
      expect(centro).toBe((lado === 'der' ? 1 : -1) * (t.nivel + 1) * DISTANCIA_COLUMNAS)
      expect(Math.abs(centro) - ANCHO_TAREA / 2).toBeGreaterThan(ANCHO_PROYECTO / 2)
    }
  })

  it('ninguna tarea tapa a otra, aunque las ramas sean muy desiguales', () => {
    const { ubicaciones } = mapa([[7, 0, 3], [], [0, 0, 0, 0, 5], [1], [12]])
    for (const a of ubicaciones) {
      for (const b of ubicaciones) {
        if (a !== b && a.x === b.x) expect(Math.abs(a.y - b.y)).toBeGreaterThanOrEqual(ALTO_TAREA)
      }
    }
  })

  it('centra cada lado en el proyecto y cada madre frente a sus hijas', () => {
    const { ubicaciones } = mapa([[2, 1], [], []])
    const izquierda = ubicaciones.filter((u) => u.lado === 'izq')
    expect(izquierda[0].y + ALTO_TAREA / 2).toBe(0)
    const y = (id: string) => ubicaciones.find((u) => u.tarea.id === id)?.y ?? NaN
    expect(y('t0-0')).toBe((y('t0-0-0') + y('t0-0-1')) / 2)
  })

  it('une cada tarea visible con su madre o con el proyecto', () => {
    const { ubicaciones, conexiones } = mapa([[2], [1]])
    expect(conexiones).toHaveLength(ubicaciones.length)
    for (const { tarea: t } of ubicaciones) {
      expect(conexiones.find((c) => c.hasta === t.id)?.desde).toBe(t.padre_id ?? 'proyecto')
    }
  })

  it('una rama plegada esconde todo lo de abajo y libera el espacio', () => {
    const { ubicaciones, conexiones } = mapa([[3, 3]], ['t0'])
    expect(ubicaciones.map((u) => u.tarea.id)).toEqual(['t0'])
    expect(ubicaciones[0].y).toBe(-ALTO_TAREA / 2)
    expect(conexiones).toHaveLength(1)
  })
})
