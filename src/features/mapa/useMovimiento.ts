import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { Node, XYPosition } from '@xyflow/react'
import { ALTO_PROYECTO, ALTO_TAREA, ANCHO_PROYECTO, ANCHO_TAREA } from './acomodo'
import { sinMovimiento } from '../ramazos/vuelo'

type Pista = { desde: XYPosition; hasta: XYPosition; inicio: number; duracion: number; retraso: number }

const DURACION_MOVER = 420
const DURACION_SALIR = 320
const RETRASO_POR_NIVEL = 110
const RETRASO_POR_HERMANO = 14

function tamano(nodo: Node) {
  return nodo.type === 'proyecto' ? { ancho: ANCHO_PROYECTO, alto: ALTO_PROYECTO } : { ancho: ANCHO_TAREA, alto: ALTO_TAREA }
}

function centro(nodo: Node, posicion: XYPosition) {
  const { ancho, alto } = tamano(nodo)
  return { x: posicion.x + ancho / 2, y: posicion.y + alto / 2 }
}

function esquinaDesde(nodo: Node, punto: XYPosition) {
  const { ancho, alto } = tamano(nodo)
  return { x: punto.x - ancho / 2, y: punto.y - alto / 2 }
}

function suavizar(t: number) {
  return 1 - Math.pow(1 - t, 3)
}

export function useMovimiento<N extends Node>(objetivo: N[], padres: Map<string, string | null>) {
  const [salida, setSalida] = useState<N[]>(objetivo)
  const [quieto] = useState(sinMovimiento)
  const actuales = useRef(new Map<string, XYPosition>())
  const pistas = useRef(new Map<string, Pista>())
  const entradas = useRef(new Map<string, number>())
  const fantasmas = useRef(new Map<string, { nodo: N; pista: Pista }>())
  const previos = useRef(new Map<string, N>())
  const padresConocidos = useRef(new Map<string, string | null>())
  const ultimoObjetivo = useRef(objetivo)
  const cuadro = useRef(0)

  useLayoutEffect(() => {
    ultimoObjetivo.current = objetivo
    padres.forEach((padre, id) => padresConocidos.current.set(id, padre))

    if (quieto) return

    const ahora = performance.now()
    const esPrimera = previos.current.size === 0
    const porId = new Map(objetivo.map((n) => [n.id, n]))

    function profundidad(id: string) {
      let nivel = 0
      let actual = padresConocidos.current.get(id)
      while (actual) {
        nivel += 1
        actual = padresConocidos.current.get(actual)
      }
      return nivel
    }

    function puntoDe(id: string, preferirActual: boolean): XYPosition | null {
      const nodo = porId.get(id) ?? previos.current.get(id)
      if (!nodo) return null
      const posicion = (preferirActual ? actuales.current.get(id) : undefined) ?? nodo.position
      return centro(nodo, posicion)
    }

    function ancestroVisible(id: string) {
      let actual = padresConocidos.current.get(id) ?? null
      while (actual && !porId.has(actual)) actual = padresConocidos.current.get(actual) ?? null
      return actual ?? 'proyecto'
    }

    const hermanosPorNivel = new Map<number, number>()

    for (const nodo of objetivo) {
      fantasmas.current.delete(nodo.id)
      const actual = actuales.current.get(nodo.id)
      if (actual) {
        if (actual.x !== nodo.position.x || actual.y !== nodo.position.y) {
          pistas.current.set(nodo.id, { desde: actual, hasta: nodo.position, inicio: ahora, duracion: DURACION_MOVER, retraso: 0 })
        }
        continue
      }
      const padre = padresConocidos.current.get(nodo.id)
      const origen = padre ? puntoDe(padre, !esPrimera) : null
      if (!origen) {
        actuales.current.set(nodo.id, nodo.position)
        continue
      }
      const nivel = profundidad(nodo.id)
      const orden = hermanosPorNivel.get(nivel) ?? 0
      hermanosPorNivel.set(nivel, orden + 1)
      const retraso = esPrimera ? (nivel - 1) * RETRASO_POR_NIVEL + orden * RETRASO_POR_HERMANO : 0
      const desde = esquinaDesde(nodo, origen)
      actuales.current.set(nodo.id, desde)
      entradas.current.set(nodo.id, retraso)
      pistas.current.set(nodo.id, { desde, hasta: nodo.position, inicio: ahora, duracion: DURACION_MOVER, retraso })
    }

    for (const [id, nodo] of previos.current) {
      if (porId.has(id)) continue
      const desde = actuales.current.get(id) ?? nodo.position
      const destino = puntoDe(ancestroVisible(id), false)
      if (!destino) {
        actuales.current.delete(id)
        continue
      }
      pistas.current.delete(id)
      entradas.current.delete(id)
      fantasmas.current.set(id, {
        nodo,
        pista: { desde, hasta: esquinaDesde(nodo, destino), inicio: ahora, duracion: DURACION_SALIR, retraso: 0 },
      })
    }

    previos.current = porId

    function posicionEn(pista: Pista, momento: number) {
      const t = Math.min(1, Math.max(0, (momento - pista.inicio - pista.retraso) / pista.duracion))
      const e = suavizar(t)
      return { listo: t >= 1, posicion: { x: pista.desde.x + (pista.hasta.x - pista.desde.x) * e, y: pista.desde.y + (pista.hasta.y - pista.desde.y) * e } }
    }

    function dibujar() {
      const momento = performance.now()
      const lista: N[] = ultimoObjetivo.current.map((nodo) => {
        const pista = pistas.current.get(nodo.id)
        if (!pista) {
          actuales.current.set(nodo.id, nodo.position)
          return nodo
        }
        const { listo, posicion } = posicionEn(pista, momento)
        actuales.current.set(nodo.id, posicion)
        if (listo) {
          pistas.current.delete(nodo.id)
          entradas.current.delete(nodo.id)
          return nodo
        }
        const retraso = entradas.current.get(nodo.id)
        return retraso === undefined
          ? { ...nodo, position: posicion }
          : { ...nodo, position: posicion, className: 'nodo-entra', style: { ...nodo.style, animationDelay: `${retraso}ms` } }
      })

      for (const [id, { nodo, pista }] of fantasmas.current) {
        const { listo, posicion } = posicionEn(pista, momento)
        if (listo) {
          fantasmas.current.delete(id)
          actuales.current.delete(id)
          continue
        }
        actuales.current.set(id, posicion)
        lista.push({ ...nodo, position: posicion, className: 'nodo-sale', selectable: false })
      }

      setSalida(lista)
      if (pistas.current.size > 0 || fantasmas.current.size > 0) cuadro.current = requestAnimationFrame(dibujar)
    }

    cancelAnimationFrame(cuadro.current)
    dibujar()
  }, [objetivo, padres, quieto])

  useEffect(() => () => cancelAnimationFrame(cuadro.current), [])

  return quieto ? objetivo : salida
}
