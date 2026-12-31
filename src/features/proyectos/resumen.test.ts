import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { miProyecto, tareaDeTarjeta } from '../../pruebas/fabrica'
import { coincide, progreso, resumenPersonal, textoEntrega } from './resumen'

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date(2026, 4, 10, 12))
})

afterEach(() => {
  vi.useRealTimers()
})

describe('progreso', () => {
  it('cuenta solo las tareas finales', () => {
    expect(
      progreso([
        tareaDeTarjeta('m', 'lista'),
        tareaDeTarjeta('a', 'lista', { padre_id: 'm' }),
        tareaDeTarjeta('b', 'en_revision', { padre_id: 'm' }),
        tareaDeTarjeta('c', 'pendiente'),
      ]),
    ).toEqual({ total: 3, listas: 1, enRevision: 1, porcentaje: 33 })
  })

  it('sin tareas es 0, no un error de división', () => {
    expect(progreso([]).porcentaje).toBe(0)
  })

  it('no dice 100 si falta una', () => {
    const tareas = Array.from({ length: 200 }, (_, i) => tareaDeTarjeta(`${i}`, i === 0 ? 'pendiente' : 'lista'))
    expect(progreso(tareas).porcentaje).toBe(99)
  })
})

describe('resumenPersonal', () => {
  it('cuenta solo lo mío y deja fuera lo terminado', () => {
    const mia = { encargados: ['yo', 'otra'] }
    const proyectos = [
      miProyecto([
        tareaDeTarjeta('1', 'pendiente', { ...mia, fecha_limite: '2026-05-09' }),
        tareaDeTarjeta('2', 'en_revision', { ...mia, fecha_limite: '2026-05-10' }),
        tareaDeTarjeta('3', 'lista', { ...mia, fecha_limite: '2026-05-01' }),
        tareaDeTarjeta('4', 'pendiente', { encargados: ['otra'], fecha_limite: '2026-05-09' }),
      ]),
      miProyecto([
        tareaDeTarjeta('5', 'pendiente', { ...mia, fecha_limite: '2026-05-17' }),
        tareaDeTarjeta('6', 'pendiente', { ...mia, fecha_limite: '2026-05-18' }),
        tareaDeTarjeta('7', 'pendiente', mia),
      ]),
    ]
    expect(resumenPersonal(proyectos, 'yo')).toEqual({
      proyectos: 2,
      pendientes: 4,
      enRevision: 1,
      vencenSemana: 2,
      vencidas: 1,
    })
  })
})

describe('textoEntrega', () => {
  it.each([
    ['2026-05-09', 'Venció el 9 may 2026', 'vencida'],
    ['2026-05-10', 'Entrega hoy', 'cerca'],
    ['2026-05-11', 'Entrega mañana', 'cerca'],
    ['2026-05-13', 'Entrega en 3 días', 'cerca'],
    ['2026-05-14', 'Entrega 14 may 2026', 'normal'],
  ])('%s: %s', (fecha, texto, tono) => {
    expect(textoEntrega(fecha)).toEqual({ texto, tono })
  })
})

describe('coincide', () => {
  it('busca sin importar tildes, mayúsculas ni espacios al borde', () => {
    expect(coincide('Informe de Biología', '  BIOLOGIA ')).toBe(true)
    expect(coincide('Informe', 'póster')).toBe(false)
    expect(coincide(null, 'algo')).toBe(false)
    expect(coincide(null, '')).toBe(true)
  })
})
