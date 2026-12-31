import { describe, expect, it } from 'vitest'
import { tarea } from '../../pruebas/fabrica'
import { armarArbol } from './arbol'
import {
  candidatosEncargado,
  candidatosNuevaTarea,
  puedeBorrar,
  puedeComentarRevision,
  puedeCrearSubtarea,
  puedeDevolverLista,
  puedeEditar,
  puedeQuitarEncargados,
  puedeRevisar,
} from './permisos'

const lider = { id: 'lider', esLider: true }
const ana = { id: 'ana', esLider: false }
const beto = { id: 'beto', esLider: false }
const miembros = ['lider', 'ana', 'beto', 'caro']

describe('editar y crear', () => {
  const t = tarea('t', { encargados: ['ana'] })

  it('editan el líder y los encargados', () => {
    expect([lider, ana, beto].map((yo) => puedeEditar(yo, t))).toEqual([true, true, false])
  })

  it('crean subtareas hasta el segundo nivel', () => {
    expect([0, 1, 2].map((nivel) => puedeCrearSubtarea(ana, { ...t, nivel: nivel as 0 | 1 | 2 }))).toEqual([true, true, false])
    expect(puedeCrearSubtarea(lider, { ...t, nivel: 2 })).toBe(false)
    expect(puedeCrearSubtarea(beto, t)).toBe(false)
  })
})

describe('borrar', () => {
  it('un agente borra solo las subtareas que creó', () => {
    expect(puedeBorrar(ana, tarea('t', { nivel: 1, creado_por: 'ana' }))).toBe(true)
    expect(puedeBorrar(ana, tarea('t', { nivel: 1, encargados: ['ana'] }))).toBe(false)
    expect(puedeBorrar(ana, tarea('t', { nivel: 0, creado_por: 'ana' }))).toBe(false)
  })

  it('el líder borra todo', () => {
    expect(puedeBorrar(lider, tarea('t', { creado_por: 'ana' }))).toBe(true)
  })
})

describe('revisión', () => {
  const t = tarea('t', { estado: 'en_revision', encargados: ['ana'], revisores: ['beto'] })

  it('aprueban el líder y los invitados, no los encargados ni los demás', () => {
    expect(puedeRevisar(lider, t)).toBe(true)
    expect(puedeRevisar(beto, t)).toBe(true)
    expect(puedeRevisar(ana, t)).toBe(false)
    expect(puedeRevisar({ id: 'caro', esLider: false }, t)).toBe(false)
  })

  it('alguien que es encargado y revisor comenta pero no aprueba', () => {
    const ambos = { ...t, revisores: ['ana'] }
    expect(puedeRevisar(ana, ambos)).toBe(false)
    expect(puedeComentarRevision(ana, ambos)).toBe(true)
  })

  it('el líder puede aprobar aunque sea encargado', () => {
    expect(puedeRevisar(lider, { ...t, encargados: ['lider'] })).toBe(true)
  })

  it('fuera de revisión nadie revisa ni comenta', () => {
    for (const estado of ['pendiente', 'lista'] as const) {
      expect(puedeRevisar(lider, { ...t, estado })).toBe(false)
      expect(puedeComentarRevision(beto, { ...t, estado })).toBe(false)
    }
  })

  it('solo el líder devuelve una tarea lista', () => {
    expect(puedeDevolverLista(lider, { ...t, estado: 'lista' })).toBe(true)
    expect(puedeDevolverLista(ana, { ...t, estado: 'lista' })).toBe(false)
    expect(puedeDevolverLista(lider, t)).toBe(false)
  })
})

describe('encargados', () => {
  const madre = tarea('madre', { encargados: ['ana', 'beto'] })
  const propia = tarea('propia', { padre_id: 'madre', nivel: 1, creado_por: 'ana', encargados: ['ana'] })
  const arbol = armarArbol([madre, propia])

  it('el líder elige entre todos los que faltan', () => {
    expect(candidatosEncargado(lider, arbol, propia, miembros)).toEqual(['lider', 'beto', 'caro'])
  })

  it('quien creó la subtarea suma solo a encargados de la madre', () => {
    expect(candidatosEncargado(ana, arbol, propia, miembros)).toEqual(['beto'])
  })

  it('no suma nadie si no la creó, si no hay madre o si ya no está en la madre', () => {
    expect(candidatosEncargado(beto, arbol, propia, miembros)).toEqual([])
    expect(candidatosEncargado(ana, arbol, madre, miembros)).toEqual([])
    const sinAna = armarArbol([{ ...madre, encargados: ['beto'] }, propia])
    expect(candidatosEncargado(ana, sinAna, propia, miembros)).toEqual([])
  })

  it('no ofrece a quien ya salió del proyecto', () => {
    expect(candidatosEncargado(ana, arbol, propia, ['lider', 'ana'])).toEqual([])
  })

  it('al crear, el agente no se ofrece a sí mismo', () => {
    expect(candidatosNuevaTarea(ana, madre, miembros)).toEqual(['beto'])
    expect(candidatosNuevaTarea(ana, null, miembros)).toEqual([])
    expect(candidatosNuevaTarea(lider, null, miembros)).toEqual(miembros)
  })

  it('solo el líder quita encargados', () => {
    expect([lider, ana].map(puedeQuitarEncargados)).toEqual([true, false])
  })
})
