import { memo } from 'react'
import type { Edge, EdgeProps } from '@xyflow/react'
import { curvaHorizontal, puntoEn, ramaConica, type Curva } from '../../lib/ramas'
import type { EstadoTarea } from '../../types/db'

export type DatosAristaRama = {
  estado: EstadoTarea
  enRuta: boolean
  camina: boolean
  grosor: number
  desdeProyecto: boolean
}

export type AristaRamaTipo = Edge<DatosAristaRama, 'rama'>

const ENTRADA_PROYECTO = 34
const ENTRADA_TAREA = 14
const MANCHAS = [
  [-2.6, -2.7],
  [-2.6, 2.7],
  [1.6, -3],
  [1.6, 3],
]

function Chinita() {
  return (
    <g transform="scale(1.35)">
      <circle cx="6.2" cy="0" r="3" className="fill-corteza" />
      <ellipse rx="6.4" ry="5.6" className="fill-chinita stroke-corteza" strokeWidth="1.3" />
      <path d="M-6.4 0H6" className="stroke-corteza" strokeWidth="1.2" />
      {MANCHAS.map(([x, y]) => (
        <circle key={`${x}${y}`} cx={x} cy={y} r="1.15" className="fill-corteza" />
      ))}
    </g>
  )
}

function idaYVuelta([a, b, c, d]: Curva) {
  return `M${a.x} ${a.y} C${b.x} ${b.y} ${c.x} ${c.y} ${d.x} ${d.y} C${c.x} ${c.y} ${b.x} ${b.y} ${a.x} ${a.y}`
}

function AristaRama({ sourceX, sourceY, targetX, targetY, data }: EdgeProps<AristaRamaTipo>) {
  const estado = data?.estado ?? 'pendiente'
  const grosor = data?.grosor ?? 6
  const lado = targetX >= sourceX ? 1 : -1
  const entrada = data?.desdeProyecto ? ENTRADA_PROYECTO : ENTRADA_TAREA
  const curva = curvaHorizontal(
    { x: sourceX - lado * entrada, y: sourceY },
    { x: targetX + lado * ENTRADA_TAREA, y: targetY },
  )
  const visible = curvaHorizontal({ x: sourceX, y: sourceY }, { x: targetX, y: targetY })
  const quieta = puntoEn(visible, 0.6)
  const relleno = data?.enRuta ? 'fill-acento-vivo' : estado === 'lista' ? 'fill-savia' : 'fill-corteza'

  return (
    <>
      <path d={ramaConica(curva, grosor * 1.7, grosor * 0.62)} className={`${relleno} transition-[fill] duration-200`} />
      {estado === 'en_revision' &&
        (data?.camina ? (
          <g>
            <Chinita />
            <animateMotion dur="11s" repeatCount="indefinite" rotate="auto" path={idaYVuelta(visible)} />
          </g>
        ) : (
          <g transform={`translate(${quieta.x} ${quieta.y})`}>
            <Chinita />
          </g>
        ))}
    </>
  )
}

export default memo(AristaRama)
