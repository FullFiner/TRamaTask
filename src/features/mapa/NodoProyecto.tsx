import { memo } from 'react'
import { Handle, Position, type Node, type NodeProps } from '@xyflow/react'
import { Plus } from 'lucide-react'
import { ALTO_PROYECTO, ANCHO_PROYECTO } from './acomodo'
import { formatearFecha } from '../../lib/fechas'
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
const RADIO = 95
const VUELTA = 2 * Math.PI * RADIO
const ANILLOS = [
  { x: 107, y: 105, rx: 82, ry: 80 },
  { x: 108, y: 104, rx: 71, ry: 68 },
  { x: 110, y: 103, rx: 58, ry: 56 },
  { x: 111, y: 102, rx: 43, ry: 40 },
]

function NodoProyecto({ data }: NodeProps<NodoProyectoTipo>) {
  const { nombre, porcentaje, fechaLimite, cantidadTareas, seleccionado, puedeCrear } = data

  return (
    <div style={{ width: ANCHO_PROYECTO, height: ALTO_PROYECTO }} className="relative cursor-pointer text-tarjeta">
      <Handle type="source" position={Position.Right} id="fuente-der" style={estiloOculto} />
      <Handle type="source" position={Position.Left} id="fuente-izq" style={estiloOculto} />

      <svg viewBox="0 0 212 212" aria-hidden="true" className="absolute inset-0 overflow-visible">
        {seleccionado && <circle cx="106" cy="106" r="111" fill="none" strokeWidth="4" className="stroke-acento-vivo" />}
        <circle cx="106" cy="106" r="106" className="fill-corteza" />
        {ANILLOS.map((a) => (
          <ellipse key={a.rx} cx={a.x} cy={a.y} rx={a.rx} ry={a.ry} fill="none" strokeWidth="1.6" className="stroke-corteza-clara" />
        ))}
        <circle cx="106" cy="106" r={RADIO} fill="none" strokeWidth="9" className="stroke-corteza-clara" />
        <circle
          cx="106"
          cy="106"
          r={RADIO}
          fill="none"
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={`${(VUELTA * porcentaje) / 100} ${VUELTA}`}
          transform="rotate(-90 106 106)"
          opacity={porcentaje === 0 ? 0 : 1}
          className="stroke-brote transition-[stroke-dasharray] duration-500 ease-suave"
        />
      </svg>

      <div className="absolute inset-7 flex flex-col items-center justify-center text-center gap-0.5">
        <span className="font-titulo text-[42px] leading-none font-bold tabular-nums">{porcentaje}%</span>
        <p className="font-bold leading-[1.15] line-clamp-3 break-words max-w-full px-1">{nombre}</p>
        <p className="text-xs leading-tight text-brote mt-0.5">
          {cantidadTareas} {cantidadTareas === 1 ? 'tarea' : 'tareas'}
          {fechaLimite && <span className="block">{formatearFecha(fechaLimite)}</span>}
        </p>
      </div>

      {puedeCrear && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            data.alCrearTarea()
          }}
          className="presionable absolute -bottom-5 left-1/2 -ml-[52px] w-[104px] h-10 inline-flex items-center justify-center gap-1.5 bg-acento hover:bg-corteza text-tarjeta font-bold rounded-hoja whitespace-nowrap"
        >
          <Icono icono={Plus} />
          Tarea
        </button>
      )}
    </div>
  )
}

export default memo(NodoProyecto)
