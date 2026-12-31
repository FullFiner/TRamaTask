import { memo } from 'react'
import { Handle, Position, type Node, type NodeProps } from '@xyflow/react'
import { CalendarDays, CalendarX, ListTree, Minus, Plus } from 'lucide-react'
import { ALTO_TAREA, ANCHO_TAREA, type Lado } from './acomodo'
import { estaVencida, formatearFecha } from '../../lib/fechas'
import EtiquetaEstado from '../../components/EtiquetaEstado'
import Icono from '../../components/Icono'
import PilaAvatares from '../../components/PilaAvatares'
import SimboloEstado from '../../components/SimboloEstado'
import Tooltip from '../../components/Tooltip'
import type { EstadoTarea, TareaConEncargados, UsuarioResumen } from '../../types/db'

export type DatosNodoTarea = {
  tarea: TareaConEncargados
  lado: Lado
  encargados: UsuarioResumen[]
  porcentaje: number | null
  cantidadOcultas: number
  hijosTotal: number
  hijosListos: number
  subtareasListas: boolean
  plegada: boolean
  seleccionada: boolean
  puedeCrear: boolean
  alPlegar: (id: string) => void
  alCrearSubtarea: (id: string) => void
}

export type NodoTareaTipo = Node<DatosNodoTarea, 'tarea'>

const estiloOculto = { opacity: 0, pointerEvents: 'none' as const }

const estiloBotonLado = 'presionable h-8 flex items-center justify-center rounded-full font-bold text-sm text-tarjeta'

const fondos: Record<EstadoTarea, string> = {
  pendiente: 'bg-tarjeta',
  en_revision: 'bg-polen',
  lista: 'bg-savia text-tarjeta [--trazo-hoja:var(--color-savia)]',
}

function NodoTarea({ data }: NodeProps<NodoTareaTipo>) {
  const {
    tarea,
    lado,
    encargados,
    porcentaje,
    cantidadOcultas,
    hijosTotal,
    hijosListos,
    subtareasListas,
    plegada,
    seleccionada,
    puedeCrear,
  } = data
  const derecha = lado === 'der'
  const vencida = estaVencida(tarea.fecha_limite, tarea.estado)
  const botonesVisibles = plegada || seleccionada

  return (
    <div
      style={{ width: ANCHO_TAREA, height: ALTO_TAREA, transformOrigin: derecha ? 'left center' : 'right center' }}
      className={`group relative py-3.5 flex flex-col justify-between cursor-pointer outline-solid outline-offset-2 transition-[outline-color,background-color] duration-200 ${derecha ? 'rounded-hoja-der pl-5 pr-5.5' : 'rounded-hoja-izq pl-5.5 pr-5'} ${fondos[tarea.estado]} ${seleccionada ? 'outline-4 outline-acento-vivo' : 'outline-2 outline-transparent hover:outline-corteza'}`}
    >
      <Handle type="target" position={Position.Left} id="destino-izq" style={estiloOculto} />
      <Handle type="target" position={Position.Right} id="destino-der" style={estiloOculto} />
      <Handle type="source" position={Position.Left} id="fuente-izq" style={estiloOculto} />
      <Handle type="source" position={Position.Right} id="fuente-der" style={estiloOculto} />

      {subtareasListas && (
        <span
          className={`absolute -top-3 inline-flex items-center gap-1.5 bg-savia text-tarjeta text-xs font-bold rounded-full px-2.5 h-6 [--trazo-hoja:var(--color-savia)] ${derecha ? 'left-8' : 'right-8'}`}
        >
          <SimboloEstado estado="lista" tamano={13} />
          Subtareas listas
        </span>
      )}

      <div className="flex items-start gap-2">
        <p className="font-bold leading-[1.2] line-clamp-2 break-words min-w-0 flex-1">{tarea.titulo}</p>
        {porcentaje !== null && <span className="font-titulo font-bold leading-[1.2] tabular-nums shrink-0">{porcentaje}%</span>}
      </div>

      <div className="flex items-center gap-3">
        <EtiquetaEstado estado={tarea.estado} heredar />
        {hijosTotal > 0 && (
          <span className="flex items-center gap-1 text-xs tabular-nums">
            <Icono icono={ListTree} tamano="mini" />
            {hijosListos}/{hijosTotal}
          </span>
        )}
      </div>

      <div className="flex items-center justify-between gap-2 min-h-6">
        {encargados.length > 0 ? <PilaAvatares usuarios={encargados} /> : <span className="text-xs whitespace-nowrap min-w-0 truncate">Sin encargado</span>}
        {tarea.fecha_limite && (
          <span
            className={`flex items-center gap-1 text-xs whitespace-nowrap ${vencida ? 'bg-peligro text-tarjeta font-bold rounded-full px-2 h-5.5' : ''}`}
          >
            <Icono icono={vencida ? CalendarX : CalendarDays} tamano="mini" />
            {vencida && <span className="sr-only">Venció el </span>}
            {formatearFecha(tarea.fecha_limite)}
          </span>
        )}
      </div>

      <div
        className={`absolute top-1/2 -translate-y-1/2 ${derecha ? 'left-full -ml-3.5' : 'right-full -mr-3.5'} flex flex-col gap-1 z-10 transition-opacity duration-150 ${derecha ? 'items-start' : 'items-end'} ${botonesVisibles ? '' : '[@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100 group-focus-within:opacity-100'}`}
      >
        {hijosTotal > 0 && (
          <Tooltip texto={plegada ? 'Mostrar subtareas' : 'Ocultar subtareas'}>
            <button
              type="button"
              aria-label={plegada ? 'Mostrar subtareas' : 'Ocultar subtareas'}
              onClick={(e) => {
                e.stopPropagation()
                data.alPlegar(tarea.id)
              }}
              className={`${estiloBotonLado} bg-corteza hover:bg-corteza-clara min-w-8 ${plegada ? 'px-2.5' : ''}`}
            >
              {plegada ? `+${cantidadOcultas}` : <Icono icono={Minus} />}
            </button>
          </Tooltip>
        )}
        {puedeCrear && !plegada && (
          <Tooltip texto="Agregar subtarea">
            <button
              type="button"
              aria-label="Agregar subtarea"
              onClick={(e) => {
                e.stopPropagation()
                data.alCrearSubtarea(tarea.id)
              }}
              className={`${estiloBotonLado} w-8 bg-acento hover:bg-corteza`}
            >
              <Icono icono={Plus} />
            </button>
          </Tooltip>
        )}
      </div>
    </div>
  )
}

export default memo(NodoTarea)
