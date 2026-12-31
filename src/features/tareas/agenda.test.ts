import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { tareaPropia } from '../../pruebas/fabrica'
import { agrupar } from './agenda'

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date(2026, 11, 28, 23, 30))
})

afterEach(() => {
  vi.useRealTimers()
})

function ids(tareas: Parameters<typeof agrupar>[0]) {
  return Object.fromEntries(agrupar(tareas).map((g) => [g.plazo, g.tareas.map((t) => t.id)]))
}

describe('agrupar', () => {
  it('separa por plazo, con los bordes de la semana y el cambio de año', () => {
    expect(
      ids([
        tareaPropia('ayer', '2026-12-27'),
        tareaPropia('hoy', '2026-12-28'),
        tareaPropia('dia7', '2027-01-04'),
        tareaPropia('dia8', '2027-01-05'),
        tareaPropia('nunca', null),
      ]),
    ).toEqual({ vencidas: ['ayer'], semana: ['hoy', 'dia7'], adelante: ['dia8'], sin_fecha: ['nunca'] })
  })

  it('ordena por fecha y, si empatan, por título', () => {
    expect(
      ids([
        tareaPropia('3', '2026-12-30', 'Zorro'),
        tareaPropia('2', '2026-12-30', 'Árbol'),
        tareaPropia('1', '2026-12-29', 'Último'),
      ]),
    ).toEqual({ semana: ['1', '2', '3'] })
  })

  it('no muestra grupos vacíos ni cambia la lista original', () => {
    const original = [tareaPropia('b', '2027-05-01'), tareaPropia('a', '2027-03-01')]
    expect(ids(original)).toEqual({ adelante: ['a', 'b'] })
    expect(original.map((t) => t.id)).toEqual(['b', 'a'])
    expect(agrupar([])).toEqual([])
  })
})
