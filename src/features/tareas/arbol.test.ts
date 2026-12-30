import { describe, expect, it } from 'vitest'
import { proyecto, tarea } from '../../pruebas/fabrica'
import {
  ancestros,
  armarArbol,
  cerradasHaciaArriba,
  contarDescendientes,
  fechaMasTardiaDebajo,
  limiteFecha,
  porcentajeProyecto,
  porcentajeTarea,
  subtareasListas,
  textoReapertura,
} from './arbol'

const abuela = tarea('abuela', { fecha_limite: '2026-06-30' })
const madre = tarea('madre', { padre_id: 'abuela', nivel: 1, fecha_limite: '2026-05-31' })
const hija = tarea('hija', { padre_id: 'madre', nivel: 2, estado: 'lista', fecha_limite: '2026-05-10' })
const hermana = tarea('hermana', { padre_id: 'madre', nivel: 2 })
const suelta = tarea('suelta', { estado: 'lista' })
const arbol = armarArbol([abuela, madre, hija, hermana, suelta])

describe('armarArbol', () => {
  it('agrupa las tareas por su madre y respeta el orden', () => {
    expect(arbol.hijosDe.get(null)?.map((t) => t.id)).toEqual(['abuela', 'suelta'])
    expect(arbol.hijosDe.get('madre')?.map((t) => t.id)).toEqual(['hija', 'hermana'])
  })

  it('acepta un proyecto sin tareas', () => {
    const vacio = armarArbol([])
    expect(vacio.porId.size).toBe(0)
    expect(porcentajeProyecto(vacio)).toBe(0)
  })
})

describe('recorrer el árbol', () => {
  it('lista los ancestros desde la raíz', () => {
    expect(ancestros(arbol, hija).map((t) => t.id)).toEqual(['abuela', 'madre'])
    expect(ancestros(arbol, abuela)).toEqual([])
  })

  it('cuenta todo lo que hay debajo', () => {
    expect(contarDescendientes(arbol, 'abuela')).toBe(3)
    expect(contarDescendientes(arbol, 'hija')).toBe(0)
  })
})

describe('porcentajes', () => {
  it('solo cuenta las tareas finales', () => {
    expect(porcentajeTarea(arbol, madre)).toBe(50)
    expect(porcentajeProyecto(arbol)).toBe(67)
  })

  it('una madre lista con subtareas pendientes no suma', () => {
    const a = armarArbol([tarea('m', { estado: 'lista' }), tarea('h', { padre_id: 'm', nivel: 1 })])
    expect(porcentajeProyecto(a)).toBe(0)
  })

  it('en revisión todavía no cuenta como lista', () => {
    expect(porcentajeProyecto(armarArbol([tarea('t', { estado: 'en_revision' })]))).toBe(0)
  })

  it('no dice 100 si falta algo, aunque el redondeo lo pida', () => {
    const m = tarea('m')
    const hijas = Array.from({ length: 200 }, (_, i) =>
      tarea(`h${i}`, { padre_id: 'm', nivel: 1, estado: i === 0 ? 'pendiente' : 'lista' }),
    )
    const a = armarArbol([m, ...hijas])
    expect(porcentajeTarea(a, m)).toBe(99)
    expect(porcentajeProyecto(a)).toBe(99)
  })

  it('dice 100 cuando todo está listo', () => {
    expect(porcentajeProyecto(armarArbol([suelta]))).toBe(100)
  })
})

describe('reapertura', () => {
  it('encuentra las madres cerradas, de la más cercana a la más lejana', () => {
    const a = tarea('a', { estado: 'lista' })
    const b = tarea('b', { padre_id: 'a', nivel: 1, estado: 'en_revision' })
    const c = tarea('c', { padre_id: 'b', nivel: 2 })
    const conCerradas = armarArbol([a, b, c])
    expect(cerradasHaciaArriba(conCerradas, b).map((t) => t.id)).toEqual(['b', 'a'])
    expect(cerradasHaciaArriba(conCerradas, null)).toEqual([])
  })

  it('escribe la frase en singular y en plural', () => {
    expect(textoReapertura([tarea('A')])).toBe('«A» volverá a pendiente.')
    expect(textoReapertura([tarea('A'), tarea('B'), tarea('C')])).toBe('«A», «B» y «C» volverán a pendiente.')
  })
})

describe('subtareasListas', () => {
  it('avisa solo si la madre sigue pendiente y todas las hijas directas están listas', () => {
    const h = tarea('h', { padre_id: 'm', nivel: 1, estado: 'lista' })
    const casos = [
      [tarea('m'), [h], true],
      [tarea('m', { estado: 'lista' }), [h], false],
      [tarea('m'), [h, tarea('i', { padre_id: 'm', nivel: 1 })], false],
      [tarea('m'), [], false],
    ] as const
    for (const [m, hijas, esperado] of casos) expect(subtareasListas(armarArbol([m, ...hijas]), m)).toBe(esperado)
  })
})

describe('límites de fecha', () => {
  it('manda la fecha más cercana hacia arriba', () => {
    expect(limiteFecha(arbol, proyecto({ fecha_limite: '2026-12-01' }), madre)).toBe('2026-05-31')
    expect(limiteFecha(arbol, proyecto({ fecha_limite: '2026-04-01' }), madre)).toBe('2026-04-01')
  })

  it('salta a la abuela si la madre no tiene fecha', () => {
    const a = tarea('a', { fecha_limite: '2026-06-30' })
    const b = tarea('b', { padre_id: 'a', nivel: 1 })
    expect(limiteFecha(armarArbol([a, b]), proyecto(), b)).toBe('2026-06-30')
  })

  it('sin fechas no hay límite', () => {
    expect(limiteFecha(arbol, proyecto(), null)).toBeNull()
    expect(limiteFecha(armarArbol([suelta]), proyecto(), suelta)).toBeNull()
  })

  it('encuentra la fecha más tardía a cualquier profundidad', () => {
    const a = tarea('a')
    const b = tarea('b', { padre_id: 'a', nivel: 1, fecha_limite: '2026-03-01' })
    const c = tarea('c', { padre_id: 'b', nivel: 2, fecha_limite: '2026-02-01' })
    const d = tarea('d', { padre_id: 'a', nivel: 1 })
    const e = tarea('e', { padre_id: 'd', nivel: 2, fecha_limite: '2026-04-01' })
    const f = armarArbol([a, b, c, d, e])
    expect(fechaMasTardiaDebajo(f, 'a')).toBe('2026-04-01')
    expect(fechaMasTardiaDebajo(f, 'e')).toBeNull()
  })
})
