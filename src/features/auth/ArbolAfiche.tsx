import { useId } from 'react'
import SimboloEstado from '../../components/SimboloEstado'
import { curvaHorizontal, puntoEn, ramaConica, trazoCurva, trazoHoja, type Curva } from '../../lib/ramas'
import type { EstadoTarea } from '../../types/db'

type Rama = {
  curva: Curva
  texto: string
  estado: EstadoTarea
  lado: 1 | -1
  grosor: number
  retraso: number
}

type Props = {
  brotes: number
  soloCopa?: boolean
  className?: string
}

const ANCHO_HOJA = 176
const ALTO_HOJA = 62

const TRONCO: Curva = [
  { x: 372, y: 910 },
  { x: 340, y: 660 },
  { x: 432, y: 430 },
  { x: 388, y: 150 },
]

function rama(t: number, x: number, y: number, texto: string, estado: EstadoTarea, grosor: number, retraso: number): Rama {
  const inicio = puntoEn(TRONCO, t)
  return {
    curva: curvaHorizontal(inicio, { x, y }),
    texto,
    estado,
    grosor,
    retraso,
    lado: x > inicio.x ? 1 : -1,
  }
}

const RAMAS: Rama[] = [
  rama(0.34, 545, 565, 'Informe', 'lista', 30, 260),
  rama(0.44, 200, 505, 'Guion', 'lista', 27, 340),
  rama(0.58, 560, 395, 'Maqueta', 'en_revision', 24, 420),
  rama(0.7, 196, 312, 'Encuesta', 'pendiente', 20, 500),
  rama(0.82, 545, 225, 'Afiche', 'pendiente', 16, 580),
]

const HOJITAS = [
  { rama: 0, t: 0.5, giro: 62, largo: 42 },
  { rama: 1, t: 0.42, giro: 110, largo: 36 },
  { rama: 2, t: 0.38, giro: -62, largo: 40 },
  { rama: 2, t: 0.72, giro: 58, largo: 34 },
  { rama: 3, t: 0.45, giro: -128, largo: 42 },
  { rama: 4, t: 0.55, giro: -70, largo: 36 },
]

const YEMAS = [
  { giro: -90, largo: 104 },
  { giro: -134, largo: 88 },
  { giro: -46, largo: 88 },
  { giro: -174, largo: 70 },
  { giro: -6, largo: 70 },
]

const rellenos: Record<EstadoTarea, string> = {
  pendiente: 'fill-tarjeta',
  en_revision: 'fill-tarjeta',
  lista: 'fill-savia',
}

function contornoHoja(x: number, y: number, lado: 1 | -1) {
  const g = 28
  const c = 7
  const d = x + ANCHO_HOJA
  const b = y + ALTO_HOJA
  if (lado === 1) {
    return `M${x + g} ${y} H${d - c} Q${d} ${y} ${d} ${y + c} V${b - g} Q${d} ${b} ${d - g} ${b} H${x + c} Q${x} ${b} ${x} ${b - c} V${y + g} Q${x} ${y} ${x + g} ${y} Z`
  }
  return `M${x + c} ${y} H${d - g} Q${d} ${y} ${d} ${y + g} V${b - c} Q${d} ${b} ${d - c} ${b} H${x + g} Q${x} ${b} ${x} ${b - g} V${y + c} Q${x} ${y} ${x + c} ${y} Z`
}

function Tallo({ id, curva, inicio, final, retraso }: { id: string; curva: Curva; inicio: number; final: number; retraso: number }) {
  return (
    <>
      <mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width="760" height="940">
        <path
          d={trazoCurva(curva)}
          pathLength={1}
          fill="none"
          stroke="white"
          strokeWidth={inicio * 2.4}
          strokeDasharray="1"
          className="animate-rama"
          style={{ animationDelay: `${retraso}ms` }}
        />
      </mask>
      <path d={ramaConica(curva, inicio, final)} mask={`url(#${id})`} className="fill-corteza" />
    </>
  )
}

export default function ArbolAfiche({ brotes, soloCopa = false, className = '' }: Props) {
  const id = useId()
  const copa = puntoEn(TRONCO, 0.995)

  return (
    <svg
      viewBox={soloCopa ? '20 40 720 330' : '0 30 760 870'}
      preserveAspectRatio={soloCopa ? 'xMidYMin slice' : 'xMidYMax meet'}
      aria-hidden="true"
      className={className}
    >
      <Tallo id={`${id}-tronco`} curva={TRONCO} inicio={78} final={9} retraso={0} />

      {RAMAS.map((r, i) => (
        <Tallo key={r.texto} id={`${id}-rama-${i}`} curva={r.curva} inicio={r.grosor} final={r.grosor * 0.3} retraso={r.retraso} />
      ))}

      {HOJITAS.map((h) => {
        const punto = puntoEn(RAMAS[h.rama].curva, h.t)
        return (
          <g key={`${h.rama}-${h.t}`} transform={`translate(${punto.x} ${punto.y}) rotate(${h.giro})`}>
            <g className="hoja-viva" style={{ transformOrigin: 'left center' }}>
              <path
                d={trazoHoja(h.largo, h.largo * 0.56)}
                className="animate-brotar fill-savia"
                style={{ transformBox: 'fill-box', transformOrigin: 'left center', animationDelay: `${RAMAS[h.rama].retraso + 420}ms` }}
              />
            </g>
          </g>
        )
      })}

      {YEMAS.map((y, i) => {
        const abierta = i < brotes
        return (
          <g key={y.giro} transform={`translate(${copa.x} ${copa.y}) rotate(${y.giro})`}>
            <path
              d={trazoHoja(y.largo, y.largo * 0.56)}
              className={`transition-[scale,fill] duration-500 ease-rebote ${abierta ? 'fill-acento-vivo scale-100' : 'fill-savia scale-40'}`}
              style={{ transformBox: 'fill-box', transformOrigin: 'left center' }}
            />
          </g>
        )
      })}

      {RAMAS.map((r) => {
        const punta = r.curva[3]
        const x = r.lado === 1 ? punta.x - 4 : punta.x - ANCHO_HOJA + 4
        const y = punta.y - ALTO_HOJA / 2
        const lista = r.estado === 'lista'
        return (
          <g
            key={r.texto}
            className="hoja-viva"
            style={{ transformOrigin: r.lado === 1 ? 'left center' : 'right center' }}
          >
            <g
              className="animate-brotar"
              style={{
                transformBox: 'fill-box',
                transformOrigin: r.lado === 1 ? 'left center' : 'right center',
                animationDelay: `${r.retraso + 380}ms`,
              }}
            >
              <path d={contornoHoja(x, y, r.lado)} className={rellenos[r.estado]} />
              <g transform={`translate(${x + 20} ${y + 18})`} className={lista ? 'text-tarjeta [--trazo-hoja:var(--color-savia)]' : 'text-corteza'}>
                <SimboloEstado estado={r.estado} tamano={26} />
              </g>
              <text
                x={x + 56}
                y={y + ALTO_HOJA / 2 + 1}
                dominantBaseline="middle"
                className={`font-sans text-[23px] font-bold ${lista ? 'fill-tarjeta' : 'fill-corteza'}`}
              >
                {r.texto}
              </text>
            </g>
          </g>
        )
      })}

      <g className="animate-brotar" style={{ transformBox: 'fill-box', transformOrigin: 'center bottom', animationDelay: '1050ms' }}>
        <image href="/ramazos/caracol.png" x={206} y={434} width={92} height={92} transform="rotate(16 252 500)" />
      </g>
      <g className="animate-brotar" style={{ transformBox: 'fill-box', transformOrigin: 'center bottom', animationDelay: '1150ms' }}>
        <image href="/ramazos/cafecito.png" x={598} y={444} width={104} height={104} />
      </g>
    </svg>
  )
}
