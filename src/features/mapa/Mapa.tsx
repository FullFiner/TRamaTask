import { useEffect, useMemo, useRef } from 'react'
import {
  Background,
  Controls,
  ReactFlow,
  ReactFlowProvider,
  useNodesInitialized,
  useReactFlow,
  type Edge,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import './mapa.css'
import NodoTarea, { type NodoTareaTipo } from './NodoTarea'
import NodoProyecto, { type NodoProyectoTipo } from './NodoProyecto'
import { acomodar, ALTO_PROYECTO, ALTO_TAREA, ANCHO_PROYECTO, ANCHO_TAREA } from './acomodo'
import {
  contarDescendientes,
  porcentajeProyecto,
  porcentajeTarea,
  subtareasListas,
  type Arbol,
} from '../tareas/arbol'
import { puedeCrearSubtarea, type Yo } from '../tareas/permisos'
import { colorEstado } from '../tareas/estados'
import type { Proyecto, UsuarioResumen } from '../../types/db'

const tiposDeNodo = { tarea: NodoTarea, proyecto: NodoProyecto }
const ANCHO_PANEL = 420
const ANCHO_ESCRITORIO = 640
const ZOOM_MINIMO_LECTURA = 0.75

type Props = {
  proyecto: Proyecto
  arbol: Arbol
  usuarios: Map<string, UsuarioResumen>
  yo: Yo
  plegados: Set<string>
  seleccionada: string | null
  alPlegar: (id: string) => void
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

function Lienzo({
  proyecto,
  arbol,
  usuarios,
  yo,
  plegados,
  seleccionada,
  alPlegar,
  alAbrirTarea,
  alAbrirProyecto,
  alCrearTarea,
}: Props) {
  const { fitView, setCenter, getZoom } = useReactFlow()
  const inicializado = useNodesInitialized()
  const encuadrado = useRef(false)
  const ultimaCentrada = useRef<string | null>(null)
  const contenedor = useRef<HTMLDivElement>(null)

  const { nodos, aristas } = useMemo(() => {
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

    const nodosTarea: NodoTareaTipo[] = ubicaciones.map(({ tarea, x, y, lado }) => ({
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
        tieneHijos: (arbol.hijosDe.get(tarea.id)?.length ?? 0) > 0,
        subtareasListas: subtareasListas(arbol, tarea),
        plegada: plegados.has(tarea.id),
        seleccionada: seleccionada === tarea.id,
        puedeCrear: puedeCrearSubtarea(yo, tarea),
        alPlegar,
        alCrearSubtarea: alCrearTarea,
      },
    }))

    const aristas: Edge[] = conexiones.map(({ desde, hasta, lado }) => {
      const hija = arbol.porId.get(hasta)
      return {
        id: `${desde}-${hasta}`,
        source: desde,
        target: hasta,
        sourceHandle: lado === 'der' ? 'fuente-der' : 'fuente-izq',
        targetHandle: lado === 'der' ? 'destino-izq' : 'destino-der',
        style: {
          stroke: hija?.estado === 'lista' ? `${colorEstado.lista}99` : '#3A4670',
          strokeWidth: 2,
        },
      }
    })

    return { nodos: [nodoProyecto, ...nodosTarea], aristas }
  }, [proyecto, arbol, usuarios, yo, plegados, seleccionada, alPlegar, alCrearTarea])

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

  useEffect(() => {
    if (!inicializado) return
    const centro = seleccionada ? centros.get(seleccionada) : undefined
    const ancho = contenedor.current?.clientWidth ?? 0
    const sePuedeCentrar = centro !== undefined && ancho >= ANCHO_ESCRITORIO

    if (!encuadrado.current) {
      encuadrado.current = true
      ultimaCentrada.current = seleccionada
      if (sePuedeCentrar) setCenter(centro.x + ANCHO_PANEL / 2, centro.y, { zoom: 1 })
      else fitView({ padding: 0.15, maxZoom: 1 })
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
  }, [inicializado, seleccionada, centros, fitView, getZoom, setCenter])

  return (
    <div ref={contenedor} className="mapa absolute inset-0">
      <ReactFlow
        nodes={nodos}
        edges={aristas}
        nodeTypes={tiposDeNodo}
        nodesDraggable={false}
        nodesConnectable={false}
        elementsSelectable={false}
        minZoom={0.2}
        maxZoom={1.75}
        onNodeClick={(_evento, nodo) => {
          if (nodo.id === 'proyecto') alAbrirProyecto()
          else alAbrirTarea(nodo.id)
        }}
      >
        <Background gap={28} size={1.5} color="#26304D" />
        <Controls showInteractive={false} position="bottom-left" />
      </ReactFlow>
    </div>
  )
}
