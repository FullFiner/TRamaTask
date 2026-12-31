import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  MiniMap,
  ReactFlow,
  ReactFlowProvider,
  ViewportPortal,
  getViewportForBounds,
  useReactFlow,
  type Node,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import './mapa.css'
import NodoTarea, { type NodoTareaTipo } from './NodoTarea'
import NodoProyecto, { type NodoProyectoTipo } from './NodoProyecto'
import AristaRama, { type AristaRamaTipo } from './AristaRama'
import Herramientas from './Herramientas'
import Leyenda from './Leyenda'
import { useMovimiento } from './useMovimiento'
import { acomodar, ALTO_PROYECTO, ALTO_TAREA, ANCHO_PROYECTO, ANCHO_TAREA, DISTANCIA_COLUMNAS } from './acomodo'
import {
  ancestros,
  contarDescendientes,
  porcentajeProyecto,
  porcentajeTarea,
  subtareasListas,
  type Arbol,
} from '../tareas/arbol'
import { puedeCrearSubtarea, type Yo } from '../tareas/permisos'
import { sinMovimiento } from '../ramazos/vuelo'
import { grosorPorCarga } from '../../lib/ramas'
import type { EstadoTarea, Proyecto, UsuarioResumen } from '../../types/db'

const tiposDeNodo = { tarea: NodoTarea, proyecto: NodoProyecto }
const tiposDeArista = { rama: AristaRama }
const ANCHO_PANEL = 420
const ANCHO_ESCRITORIO = 640
const ZOOM_MINIMO_LECTURA = 0.75
const MARGEN_ENCUADRE = { top: '96px', bottom: '64px', left: '84px', right: '48px' } as const
const MARGEN_CELULAR = { top: '128px', bottom: '92px', left: '16px', right: '16px' } as const
const ZOOM_MINIMO = 0.12
const ANILLOS = [0.5, 1.5, 2.5, 3.5].map((n) => n * DISTANCIA_COLUMNAS)

type NodoMapa = NodoProyectoTipo | NodoTareaTipo

type Props = {
  proyecto: Proyecto
  arbol: Arbol
  usuarios: Map<string, UsuarioResumen>
  yo: Yo
  plegados: Set<string>
  seleccionada: string | null
  panelAbierto: boolean
  alPlegar: (id: string) => void
  alPlegarTodo: () => void
  alDesplegarTodo: () => void
  alAbrirTarea: (id: string) => void
  alAbrirProyecto: () => void
  alCrearTarea: (idPadre: string | null) => void
}

export default function Mapa(props: Props) {
  return (
    <ReactFlowProvider>
      <Lienzo {...props} />
    </ReactFlowProvider>
  )
}

const colorMinimapa: Record<EstadoTarea, string> = {
  pendiente: 'var(--color-borde-fuerte)',
  en_revision: 'var(--color-polen)',
  lista: 'var(--color-savia)',
}

function colorEnMinimapa(nodo: Node) {
  if (nodo.type === 'proyecto') return 'var(--color-corteza)'
  return colorMinimapa[(nodo as NodoTareaTipo).data.tarea.estado]
}

function contarFinales(arbol: Arbol, id: string): number {
  const hijos = arbol.hijosDe.get(id) ?? []
  return hijos.length === 0 ? 1 : hijos.reduce((suma, h) => suma + contarFinales(arbol, h.id), 0)
}

function Lienzo({
  proyecto,
  arbol,
  usuarios,
  yo,
  plegados,
  seleccionada,
  panelAbierto,
  alPlegar,
  alPlegarTodo,
  alDesplegarTodo,
  alAbrirTarea,
  alAbrirProyecto,
  alCrearTarea,
}: Props) {
  const { setCenter, getZoom, setViewport } = useReactFlow()
  const [listo, setListo] = useState(false)
  const encuadrado = useRef(false)
  const ultimaCentrada = useRef<string | null>(null)
  const contenedor = useRef<HTMLDivElement>(null)
  const [camina] = useState(() => !sinMovimiento())

  const ruta = useMemo(() => {
    const tarea = seleccionada ? arbol.porId.get(seleccionada) : undefined
    if (!tarea) return new Set<string>()
    return new Set([tarea.id, ...ancestros(arbol, tarea).map((a) => a.id)])
  }, [arbol, seleccionada])

  const { nodos, aristas, padres } = useMemo(() => {
    const { ubicaciones, conexiones } = acomodar(arbol, plegados)

    const nodoProyecto: NodoProyectoTipo = {
      id: 'proyecto',
      type: 'proyecto',
      position: { x: -ANCHO_PROYECTO / 2, y: -ALTO_PROYECTO / 2 },
      data: {
        nombre: proyecto.nombre,
        porcentaje: porcentajeProyecto(arbol),
        fechaLimite: proyecto.fecha_limite,
        cantidadTareas: arbol.porId.size,
        seleccionado: seleccionada === 'proyecto',
        puedeCrear: yo.esLider,
        alCrearTarea: () => alCrearTarea(null),
      },
    }

    const nodosTarea: NodoTareaTipo[] = ubicaciones.map(({ tarea, x, y, lado }) => {
      const hijos = arbol.hijosDe.get(tarea.id) ?? []
      return {
        id: tarea.id,
        type: 'tarea',
        position: { x, y },
        data: {
          tarea,
          lado,
          encargados: tarea.encargados
            .map((id) => usuarios.get(id))
            .filter((u): u is UsuarioResumen => Boolean(u)),
          porcentaje: tarea.nivel === 0 ? porcentajeTarea(arbol, tarea) : null,
          cantidadOcultas: contarDescendientes(arbol, tarea.id),
          hijosTotal: hijos.length,
          hijosListos: hijos.filter((h) => h.estado === 'lista').length,
          subtareasListas: subtareasListas(arbol, tarea),
          plegada: plegados.has(tarea.id),
          seleccionada: seleccionada === tarea.id,
          puedeCrear: puedeCrearSubtarea(yo, tarea),
          alPlegar,
          alCrearSubtarea: alCrearTarea,
        },
      }
    })

    const aristas: AristaRamaTipo[] = conexiones.map(({ desde, hasta, lado }) => ({
      id: `${desde}-${hasta}`,
      type: 'rama',
      source: desde,
      target: hasta,
      sourceHandle: lado === 'der' ? 'fuente-der' : 'fuente-izq',
      targetHandle: lado === 'der' ? 'destino-izq' : 'destino-der',
      data: {
        estado: arbol.porId.get(hasta)?.estado ?? 'pendiente',
        enRuta: ruta.has(hasta),
        camina,
        grosor: grosorPorCarga(contarFinales(arbol, hasta)),
        desdeProyecto: desde === 'proyecto',
      },
    }))

    const padres = new Map<string, string | null>([['proyecto', null]])
    for (const t of arbol.porId.values()) padres.set(t.id, t.padre_id ?? 'proyecto')

    return { nodos: [nodoProyecto, ...nodosTarea] as NodoMapa[], aristas, padres }
  }, [proyecto, arbol, usuarios, yo, plegados, seleccionada, ruta, camina, alPlegar, alCrearTarea])

  const nodosAnimados = useMovimiento(nodos, padres)

  const centros = useMemo(
    () =>
      new Map(
        nodos.map((n) => {
          const ancho = n.type === 'proyecto' ? ANCHO_PROYECTO : ANCHO_TAREA
          const alto = n.type === 'proyecto' ? ALTO_PROYECTO : ALTO_TAREA
          return [n.id, { x: n.position.x + ancho / 2, y: n.position.y + alto / 2 }]
        }),
      ),
    [nodos],
  )

  const limites = useMemo(() => {
    let minX = Infinity
    let minY = Infinity
    let maxX = -Infinity
    let maxY = -Infinity
    for (const n of nodos) {
      const ancho = n.type === 'proyecto' ? ANCHO_PROYECTO : ANCHO_TAREA
      const alto = n.type === 'proyecto' ? ALTO_PROYECTO : ALTO_TAREA
      minX = Math.min(minX, n.position.x)
      minY = Math.min(minY, n.position.y)
      maxX = Math.max(maxX, n.position.x + ancho)
      maxY = Math.max(maxY, n.position.y + alto)
    }
    return { x: minX, y: minY, width: maxX - minX, height: maxY - minY }
  }, [nodos])

  const calcularEncuadre = useCallback(() => {
    const caja = contenedor.current
    if (!caja) return null
    const margen = caja.clientWidth < ANCHO_ESCRITORIO ? MARGEN_CELULAR : MARGEN_ENCUADRE
    return getViewportForBounds(limites, caja.clientWidth, caja.clientHeight, ZOOM_MINIMO, 1, margen)
  }, [limites])

  const encuadrar = useCallback(() => {
    const vista = calcularEncuadre()
    if (vista) setViewport(vista, { duration: 400 })
  }, [calcularEncuadre, setViewport])

  const abrirLegible = useCallback(() => {
    const vista = calcularEncuadre()
    if (!vista) return
    if (vista.zoom >= ZOOM_MINIMO_LECTURA) setViewport(vista)
    else setCenter(0, 0, { zoom: ZOOM_MINIMO_LECTURA })
  }, [calcularEncuadre, setCenter, setViewport])

  useEffect(() => {
    if (!listo) return
    const centro = seleccionada ? centros.get(seleccionada) : undefined
    const ancho = contenedor.current?.clientWidth ?? 0
    const sePuedeCentrar = centro !== undefined && ancho >= ANCHO_ESCRITORIO

    if (!encuadrado.current) {
      encuadrado.current = true
      ultimaCentrada.current = seleccionada
      if (sePuedeCentrar) setCenter(centro.x + ANCHO_PANEL / 2, centro.y, { zoom: 1 })
      else abrirLegible()
      return
    }

    if (!seleccionada) {
      ultimaCentrada.current = null
      return
    }
    if (ultimaCentrada.current === seleccionada) return
    ultimaCentrada.current = seleccionada
    if (!sePuedeCentrar) return
    const zoom = Math.max(getZoom(), ZOOM_MINIMO_LECTURA)
    setCenter(centro.x + ANCHO_PANEL / 2 / zoom, centro.y, { zoom, duration: 450 })
  }, [listo, seleccionada, centros, abrirLegible, getZoom, setCenter])

  const hayRamas = [...arbol.hijosDe.keys()].some((id) => id !== null)

  return (
    <div ref={contenedor} className="mapa absolute inset-0">
      <ReactFlow
        nodes={nodosAnimados}
        edges={aristas}
        nodeTypes={tiposDeNodo}
        edgeTypes={tiposDeArista}
        nodesDraggable={false}
        nodesConnectable={false}
        elementsSelectable={false}
        minZoom={ZOOM_MINIMO}
        maxZoom={1.75}
        onInit={() => setListo(true)}
        onNodeClick={(_evento, nodo) => {
          if (nodo.className === 'nodo-sale') return
          if (nodo.id === 'proyecto') alAbrirProyecto()
          else alAbrirTarea(nodo.id)
        }}
      >
        <ViewportPortal>
          <svg aria-hidden="true" className="absolute overflow-visible pointer-events-none -z-10" width="1" height="1">
            {ANILLOS.map((radio) => (
              <ellipse key={radio} rx={radio} ry={radio * 0.96} fill="none" strokeWidth="2.5" className="stroke-borde" />
            ))}
          </svg>
        </ViewportPortal>
        <MiniMap
          position="bottom-right"
          pannable
          zoomable
          nodeColor={colorEnMinimapa}
          nodeBorderRadius={36}
          nodeStrokeWidth={0}
          ariaLabel="Minimapa del proyecto"
          className="max-sm:!hidden !m-4"
          style={{ width: 176, height: 116 }}
        />
      </ReactFlow>

      <div className="pointer-events-none absolute z-10 inset-x-0 bottom-[max(1rem,env(safe-area-inset-bottom,0px))] flex justify-center sm:inset-x-auto sm:left-4 sm:inset-y-0 sm:items-center">
        <Herramientas
          alEncuadrar={encuadrar}
          alPlegarTodo={alPlegarTodo}
          alDesplegarTodo={alDesplegarTodo}
          hayRamas={hayRamas}
        />
      </div>
      <div className={`pointer-events-none absolute z-10 left-4 bottom-4 hidden ${panelAbierto ? 'xl:block' : 'md:block'}`}>
        <Leyenda />
      </div>
    </div>
  )
}
