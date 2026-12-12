import { memo } from 'react'
import { BaseEdge, getBezierPath, type Edge, type EdgeProps } from '@xyflow/react'
import type { EstadoTarea } from '../../types/db'

export type DatosAristaRama = {
  estado: EstadoTarea
  enRuta: boolean
  conLuz: boolean
}

export type AristaRamaTipo = Edge<DatosAristaRama, 'rama'>

function color(estado: EstadoTarea, enRuta: boolean) {
  if (enRuta) return 'var(--color-acento)'
  if (estado === 'lista') return 'color-mix(in srgb, var(--color-lista) 60%, transparent)'
  if (estado === 'en_revision') return 'color-mix(in srgb, var(--color-revision) 45%, var(--color-borde-fuerte))'
  return 'var(--color-borde-fuerte)'
}

function AristaRama({ id, sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition, data }: EdgeProps<AristaRamaTipo>) {
  const [camino] = getBezierPath({ sourceX, sourceY, sourcePosition, targetX, targetY, targetPosition })
  const estado = data?.estado ?? 'pendiente'
  const enRuta = data?.enRuta ?? false

  return (
    <>
      <BaseEdge
        id={id}
        path={camino}
        style={{
          stroke: color(estado, enRuta),
          strokeWidth: enRuta ? 2.5 : 2,
          filter: enRuta ? 'drop-shadow(0 0 4px color-mix(in srgb, var(--color-acento) 70%, transparent))' : undefined,
          transition: 'stroke 200ms ease, stroke-width 200ms ease',
        }}
      />
      {estado === 'en_revision' && data?.conLuz && (
        <circle r={3.5} style={{ fill: 'var(--color-revision)', filter: 'drop-shadow(0 0 5px var(--color-revision))' }}>
          <animateMotion dur="2.4s" repeatCount="indefinite" path={camino} />
        </circle>
      )}
    </>
  )
}

export default memo(AristaRama)
