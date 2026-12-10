import { memo } from 'react'
import { Handle, Position, type Node, type NodeProps } from '@xyflow/react'
import { ALTO_PROYECTO, ANCHO_PROYECTO } from './acomodo'
import { formatearFecha } from '../../lib/fechas'

export type DatosNodoProyecto = {
  nombre: string
  porcentaje: number
  fechaLimite: string | null
  cantidadTareas: number
  seleccionado: boolean
  puedeCrear: boolean
  alCrearTarea: () => void
}

export type NodoProyectoTipo = Node<DatosNodoProyecto, 'proyecto'>

const estiloOculto = { opacity: 0, pointerEvents: 'none' as const }

function NodoProyecto({ data }: NodeProps<NodoProyectoTipo>) {
  const { nombre, porcentaje, fechaLimite, cantidadTareas, seleccionado, puedeCrear } = data

  return (
    <div
      style={{ width: ANCHO_PROYECTO, height: ALTO_PROYECTO }}
      className={`relative rounded-2xl border-2 bg-gradient-to-br from-[#1B2547] to-tarjeta px-4 py-3 flex flex-col justify-between cursor-pointer shadow-xl shadow-black/40 ${seleccionado ? 'border-acento ring-4 ring-acento/25' : 'border-acento/60'}`}
    >
      <Handle type="source" position={Position.Right} id="fuente-der" style={estiloOculto} />
      <Handle type="source" position={Position.Left} id="fuente-izq" style={estiloOculto} />

      <div className="flex items-start justify-between gap-2">
        <p className="font-bold leading-tight line-clamp-2">{nombre}</p>
        <span className="text-lg font-bold text-acento shrink-0">{porcentaje}%</span>
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="h-1.5 rounded-full bg-fondo overflow-hidden">
          <div className="h-full bg-lista transition-all" style={{ width: `${porcentaje}%` }} />
        </div>
        <div className="flex justify-between text-[11px] text-pendiente">
          <span>
            {cantidadTareas} {cantidadTareas === 1 ? 'tarea' : 'tareas'}
          </span>
          {fechaLimite && <span>Entrega: {formatearFecha(fechaLimite)}</span>}
        </div>
      </div>

      {puedeCrear && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            data.alCrearTarea()
          }}
          className="absolute -bottom-3.5 left-1/2 -translate-x-1/2 bg-acento text-fondo text-xs font-semibold rounded-full px-3 py-1 shadow-lg hover:brightness-110 cursor-pointer whitespace-nowrap"
        >
          + Tarea
        </button>
      )}
    </div>
  )
}

export default memo(NodoProyecto)
