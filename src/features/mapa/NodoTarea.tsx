import { memo } from 'react'
import { Handle, Position, type Node, type NodeProps } from '@xyflow/react'
import { Check, Minus, Plus } from 'lucide-react'
import { ALTO_TAREA, ANCHO_TAREA, type Lado } from './acomodo'
import { colorEstado, nombreEstado } from '../tareas/estados'
import { estaVencida, formatearFecha } from '../../lib/fechas'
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
  tieneHijos: boolean
  subtareasListas: boolean
  plegada: boolean
  seleccionada: boolean
  puedeCrear: boolean
  alPlegar: (id: string) => void
  alCrearSubtarea: (id: string) => void
}

export type NodoTareaTipo = Node<DatosNodoTarea, 'tarea'>

const estiloOculto = { opacity: 0, pointerEvents: 'none' as const }

function NodoTarea({ data }: NodeProps<NodoTareaTipo>) {
  const {
    tarea,
    lado,
    encargados,
    porcentaje,
    cantidadOcultas,
    tieneHijos,
    subtareasListas,
    plegada,
    seleccionada,
    puedeCrear,
  } = data
  const color = colorEstado[tarea.estado]
  const vencida = estaVencida(tarea.fecha_limite, tarea.estado)
  const haciaAfuera = lado === 'der' ? 'right-0 translate-x-1/2' : 'left-0 -translate-x-1/2'

  return (
    <div
      style={{ width: ANCHO_TAREA, height: ALTO_TAREA, borderColor: seleccionada ? '#6C8CFF' : `${color}80` }}
      className={`relative bg-tarjeta border-2 rounded-xl px-3 py-2 flex flex-col justify-between cursor-pointer transition-shadow hover:shadow-lg hover:shadow-black/40 ${seleccionada ? 'ring-4 ring-acento/25' : ''}`}
    >
      <Handle type="target" position={Position.Left} id="destino-izq" style={estiloOculto} />
      <Handle type="target" position={Position.Right} id="destino-der" style={estiloOculto} />
      <Handle type="source" position={Position.Left} id="fuente-izq" style={estiloOculto} />
      <Handle type="source" position={Position.Right} id="fuente-der" style={estiloOculto} />

      {subtareasListas && (
        <span className="absolute -top-2.5 left-3 inline-flex items-center gap-1 bg-lista text-fondo text-[10px] font-semibold rounded-full px-2 py-0.5 shadow-nivel-1">
          <Icono icono={Check} tamano="chico" />
          Subtareas listas
        </span>
      )}

      <div className="flex items-start gap-2">
        <span className="mt-1.5 w-2 h-2 rounded-full shrink-0" style={{ background: color }} title={nombreEstado[tarea.estado]} />
        <p className="text-sm font-medium leading-snug line-clamp-2 flex-1">{tarea.titulo}</p>
        {porcentaje !== null && (
          <span className="text-xs font-semibold text-acento shrink-0">{porcentaje}%</span>
        )}
      </div>

      <div className="flex items-center justify-between gap-2">
        {encargados.length > 0 ? (
          <PilaAvatares usuarios={encargados} />
        ) : (
          <span className="text-[11px] text-pendiente italic">Sin encargado</span>
        )}
        {tarea.fecha_limite && (
          <span className={`text-[11px] ${vencida ? 'text-red-300 font-semibold' : 'text-pendiente'}`}>
            {vencida ? 'Venció ' : ''}
            {formatearFecha(tarea.fecha_limite)}
          </span>
        )}
      </div>

      <div className={`absolute top-1/2 -translate-y-1/2 ${haciaAfuera} flex flex-col gap-1 z-10`}>
        {tieneHijos && (
          <Tooltip texto={plegada ? 'Mostrar subtareas' : 'Ocultar subtareas'}>
            <button
              type="button"
              aria-label={plegada ? 'Mostrar subtareas' : 'Ocultar subtareas'}
              onClick={(e) => {
                e.stopPropagation()
                data.alPlegar(tarea.id)
              }}
              className="min-w-6 h-6 px-1 flex items-center justify-center rounded-full bg-elevada border border-borde text-[11px] font-semibold text-texto hover:border-acento transition cursor-pointer"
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
              className="w-6 h-6 flex items-center justify-center rounded-full bg-linear-to-br from-acento to-violeta text-fondo hover:brightness-110 hover:shadow-brillo transition cursor-pointer"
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
