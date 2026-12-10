import { memo } from 'react'
import { Handle, Position, type Node, type NodeProps } from '@xyflow/react'
import { ALTO_TAREA, ANCHO_TAREA, type Lado } from './acomodo'
import { colorEstado, nombreEstado } from '../tareas/estados'
import { estaVencida, formatearFecha } from '../../lib/fechas'
import Avatar from '../../components/Avatar'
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
        <span className="absolute -top-2.5 left-3 bg-lista text-fondo text-[10px] font-semibold rounded-full px-2 py-0.5 shadow">
          ✓ Subtareas listas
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
        <div className="flex -space-x-1.5">
          {encargados.slice(0, 3).map((u) => (
            <span key={u.id} className="rounded-full bg-fondo">
              <Avatar usuario={u} tamano="chico" />
            </span>
          ))}
          {encargados.length > 3 && (
            <span className="w-5 h-5 rounded-full bg-fondo border border-borde text-[10px] text-pendiente flex items-center justify-center">
              +{encargados.length - 3}
            </span>
          )}
          {encargados.length === 0 && <span className="text-[11px] text-pendiente italic">Sin encargado</span>}
        </div>
        {tarea.fecha_limite && (
          <span className={`text-[11px] ${vencida ? 'text-red-300 font-semibold' : 'text-pendiente'}`}>
            {vencida ? 'Venció ' : ''}
            {formatearFecha(tarea.fecha_limite)}
          </span>
        )}
      </div>

      <div className={`absolute top-1/2 -translate-y-1/2 ${haciaAfuera} flex flex-col gap-1 z-10`}>
        {tieneHijos && (
          <button
            type="button"
            title={plegada ? 'Mostrar subtareas' : 'Ocultar subtareas'}
            onClick={(e) => {
              e.stopPropagation()
              data.alPlegar(tarea.id)
            }}
            className="min-w-6 h-6 px-1 rounded-full bg-fondo border border-borde text-[11px] text-texto hover:border-acento cursor-pointer"
          >
            {plegada ? `+${cantidadOcultas}` : '−'}
          </button>
        )}
        {puedeCrear && !plegada && (
          <button
            type="button"
            title="Agregar subtarea"
            onClick={(e) => {
              e.stopPropagation()
              data.alCrearSubtarea(tarea.id)
            }}
            className="w-6 h-6 rounded-full bg-acento text-fondo text-sm font-bold leading-none hover:brightness-110 cursor-pointer"
          >
            +
          </button>
        )}
      </div>
    </div>
  )
}

export default memo(NodoTarea)
