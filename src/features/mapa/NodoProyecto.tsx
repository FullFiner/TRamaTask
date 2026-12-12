import { memo } from 'react'
import { Handle, Position, type Node, type NodeProps } from '@xyflow/react'
import { CalendarDays, ListTree, Plus } from 'lucide-react'
import { ALTO_PROYECTO, ANCHO_PROYECTO } from './acomodo'
import { formatearFecha } from '../../lib/fechas'
import AnilloProgreso from '../../components/AnilloProgreso'
import Icono from '../../components/Icono'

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
      className={`relative rounded-panel border bg-linear-to-br from-elevada to-tarjeta pl-4 pr-5 flex items-center gap-4 cursor-pointer animate-respirar ${seleccionado ? 'border-acento ring-4 ring-acento/25' : 'border-acento/50'}`}
    >
      <Handle type="source" position={Position.Right} id="fuente-der" style={estiloOculto} />
      <Handle type="source" position={Position.Left} id="fuente-izq" style={estiloOculto} />

      <AnilloProgreso porcentaje={porcentaje} tamano={76} grosor={6}>
        <span className="font-titulo text-lg font-semibold tabular-nums">{porcentaje}%</span>
      </AnilloProgreso>

      <div className="min-w-0 flex-1 flex flex-col gap-1.5">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-acento">Proyecto</span>
        <p className="font-titulo font-semibold leading-tight line-clamp-2">{nombre}</p>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-pendiente">
          <span className="flex items-center gap-1">
            <Icono icono={ListTree} tamano="chico" className="w-3 h-3" />
            {cantidadTareas} {cantidadTareas === 1 ? 'tarea' : 'tareas'}
          </span>
          {fechaLimite && (
            <span className="flex items-center gap-1">
              <Icono icono={CalendarDays} tamano="chico" className="w-3 h-3" />
              {formatearFecha(fechaLimite)}
            </span>
          )}
        </div>
      </div>

      {puedeCrear && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            data.alCrearTarea()
          }}
          className="absolute -bottom-4 left-1/2 -translate-x-1/2 inline-flex items-center gap-1.5 bg-linear-to-r from-acento to-violeta text-fondo text-xs font-semibold rounded-full pl-2.5 pr-3.5 h-8 shadow-nivel-2 hover:brightness-110 hover:shadow-brillo transition cursor-pointer whitespace-nowrap outline-none focus-visible:ring-2 focus-visible:ring-acento focus-visible:ring-offset-2 focus-visible:ring-offset-fondo"
        >
          <Icono icono={Plus} tamano="chico" className="stroke-[2.5]" />
          Tarea
        </button>
      )}
    </div>
  )
}

export default memo(NodoProyecto)
