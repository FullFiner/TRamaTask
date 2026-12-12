import { memo } from 'react'
import { Handle, Position, type Node, type NodeProps } from '@xyflow/react'
import { CalendarDays, Check, CircleCheck, ListTree, Minus, Plus } from 'lucide-react'
import { ALTO_TAREA, ANCHO_TAREA, type Lado } from './acomodo'
import { colorEstado } from '../tareas/estados'
import { estaVencida, formatearFecha } from '../../lib/fechas'
import EtiquetaEstado from '../../components/EtiquetaEstado'
import Icono from '../../components/Icono'
import PilaAvatares from '../../components/PilaAvatares'
import Tooltip from '../../components/Tooltip'
import type { TareaConEncargados, UsuarioResumen } from '../../types/db'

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

const estiloBotonLado =
  'h-7 flex items-center justify-center rounded-full border shadow-nivel-2 transition cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-acento'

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
  const color = colorEstado[tarea.estado]
  const lista = tarea.estado === 'lista'
  const vencida = estaVencida(tarea.fecha_limite, tarea.estado)
  const haciaAfuera = lado === 'der' ? 'right-0 translate-x-1/2' : 'left-0 -translate-x-1/2'
  const botonesVisibles = plegada || seleccionada

  return (
    <div
      style={{ width: ANCHO_TAREA, height: ALTO_TAREA }}
      className={`group relative bg-tarjeta border rounded-tarjeta pl-4 pr-3 py-2.5 flex flex-col justify-between gap-1 cursor-pointer transition duration-200 ease-suave ${seleccionada ? 'border-acento ring-4 ring-acento/20 shadow-nivel-3' : 'border-borde shadow-nivel-1 hover:border-borde-fuerte hover:shadow-nivel-2'} ${lista && !seleccionada ? 'opacity-75 hover:opacity-100' : ''}`}
    >
      <Handle type="target" position={Position.Left} id="destino-izq" style={estiloOculto} />
      <Handle type="target" position={Position.Right} id="destino-der" style={estiloOculto} />
      <Handle type="source" position={Position.Left} id="fuente-izq" style={estiloOculto} />
      <Handle type="source" position={Position.Right} id="fuente-der" style={estiloOculto} />

      <span aria-hidden="true" className="absolute left-0 top-3 bottom-3 w-1 rounded-r-full" style={{ background: color }} />

      {subtareasListas && (
        <span className="absolute -top-2.5 left-4 inline-flex items-center gap-1 bg-lista text-fondo text-[10px] font-semibold rounded-full px-2 py-0.5 shadow-nivel-1">
          <Icono icono={Check} tamano="chico" className="w-3 h-3 stroke-[2.5]" />
          Subtareas listas
        </span>
      )}

      <div className="flex items-start gap-2">
        {lista && <Icono icono={CircleCheck} className="mt-0.5 text-lista" />}
        <p className={`text-sm font-medium leading-snug line-clamp-2 flex-1 ${lista ? 'text-texto/80' : ''}`}>{tarea.titulo}</p>
        {porcentaje !== null && (
          <span className="text-xs font-semibold text-acento tabular-nums shrink-0 mt-0.5">{porcentaje}%</span>
        )}
      </div>

      <div className="flex items-center gap-2">
        <EtiquetaEstado estado={tarea.estado} />
        {hijosTotal > 0 && (
          <span className="flex items-center gap-1 text-[11px] text-pendiente tabular-nums">
            <Icono icono={ListTree} tamano="chico" className="w-3 h-3" />
            {hijosListos}/{hijosTotal}
          </span>
        )}
      </div>

      <div className="flex items-center justify-between gap-2 min-h-5">
        {encargados.length > 0 ? (
          <PilaAvatares usuarios={encargados} />
        ) : (
          <span className="text-[11px] text-pendiente italic">Sin encargado</span>
        )}
        {tarea.fecha_limite && (
          <span className={`flex items-center gap-1 text-[11px] ${vencida ? 'text-peligro font-semibold' : 'text-pendiente'}`}>
            <Icono icono={CalendarDays} tamano="chico" className="w-3 h-3" />
            {vencida ? 'Venció ' : ''}
            {formatearFecha(tarea.fecha_limite)}
          </span>
        )}
      </div>

      <div
        className={`absolute top-1/2 -translate-y-1/2 ${haciaAfuera} flex flex-col gap-1.5 z-10 transition-opacity duration-150 ${botonesVisibles ? '' : '[@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100 group-focus-within:opacity-100'}`}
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
              className={`${estiloBotonLado} min-w-7 px-1.5 text-[11px] font-semibold ${plegada ? 'bg-acento/15 border-acento/50 text-acento hover:bg-acento/25' : 'bg-elevada border-borde text-texto hover:border-acento'}`}
            >
              {plegada ? `+${cantidadOcultas}` : <Icono icono={Minus} tamano="chico" />}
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
              className={`${estiloBotonLado} w-7 border-transparent bg-linear-to-br from-acento to-violeta text-fondo hover:brightness-110 hover:shadow-brillo`}
            >
              <Icono icono={Plus} tamano="chico" className="stroke-[2.5]" />
            </button>
          </Tooltip>
        )}
      </div>
    </div>
  )
}

export default memo(NodoTarea)
