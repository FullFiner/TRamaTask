import { useEffect, useId, useRef } from 'react'
import { sinMovimiento } from '../ramazos/vuelo'

type Estado = 'pendiente' | 'en_revision' | 'lista'

type Nodo = {
  x: number
  y: number
  estado?: Estado
  padre?: number
  retraso: number
  ax: number
  ay: number
  fase: number
  vel: number
}

type Punto = { x: number; y: number }

type Curva = { s: Punto; c1: Punto; c2: Punto; e: Punto }

const ANCHO = 104
const ALTO = 40
const RADIO = 34
const PROGRESO = 0.68

const COLOR: Record<Estado, string> = {
  pendiente: 'var(--color-pendiente)',
  en_revision: 'var(--color-revision)',
  lista: 'var(--color-lista)',
}

const AVATARES = ['var(--color-acento)', 'var(--color-violeta)', 'var(--color-lista)', 'var(--color-revision)']

const NODOS: Nodo[] = [
  { x: 350, y: 355, retraso: 0, ax: 3, ay: 3, fase: 0, vel: 0.5 },
  { x: 490, y: 255, estado: 'lista', padre: 0, retraso: 250, ax: 8, ay: 7, fase: 1.1, vel: 0.7 },
  { x: 495, y: 455, estado: 'en_revision', padre: 0, retraso: 330, ax: 7, ay: 9, fase: 2.3, vel: 0.6 },
  { x: 210, y: 250, estado: 'pendiente', padre: 0, retraso: 410, ax: 9, ay: 6, fase: 3.7, vel: 0.65 },
  { x: 205, y: 455, estado: 'lista', padre: 0, retraso: 490, ax: 6, ay: 8, fase: 5.2, vel: 0.75 },
  { x: 628, y: 165, estado: 'lista', padre: 1, retraso: 650, ax: 10, ay: 8, fase: 0.4, vel: 0.8 },
  { x: 640, y: 330, estado: 'pendiente', padre: 1, retraso: 720, ax: 8, ay: 10, fase: 2.9, vel: 0.7 },
  { x: 638, y: 560, estado: 'en_revision', padre: 2, retraso: 790, ax: 9, ay: 7, fase: 4.4, vel: 0.85 },
  { x: 60, y: 160, estado: 'pendiente', padre: 3, retraso: 860, ax: 8, ay: 9, fase: 1.8, vel: 0.75 },
  { x: 56, y: 335, estado: 'lista', padre: 3, retraso: 930, ax: 10, ay: 7, fase: 3.3, vel: 0.65 },
  { x: 60, y: 560, estado: 'pendiente', padre: 4, retraso: 1000, ax: 7, ay: 9, fase: 5.9, vel: 0.8 },
]

const LUCES = [
  { hijo: 2, periodo: 2.8, desfase: 0 },
  { hijo: 7, periodo: 2.4, desfase: 0.5 },
  { hijo: 6, periodo: 3.2, desfase: 0.25 },
  { hijo: 3, periodo: 3.6, desfase: 0.7 },
]

const QUIETO: Punto = { x: 0, y: 0 }

function curva(padre: Nodo, hijo: Nodo, dp: Punto, dh: Punto): Curva {
  const lado = hijo.x > padre.x ? 1 : -1
  const salida = padre.padre === undefined ? RADIO : ANCHO / 2
  const s = { x: padre.x + dp.x + lado * salida, y: padre.y + dp.y }
  const e = { x: hijo.x + dh.x - (lado * ANCHO) / 2, y: hijo.y + dh.y }
  const medio = (s.x + e.x) / 2
  return { s, c1: { x: medio, y: s.y }, c2: { x: medio, y: e.y }, e }
}

function trazo({ s, c1, c2, e }: Curva) {
  return `M${s.x} ${s.y} C${c1.x} ${c1.y} ${c2.x} ${c2.y} ${e.x} ${e.y}`
}

function puntoEn({ s, c1, c2, e }: Curva, t: number): Punto {
  const u = 1 - t
  const a = u * u * u
  const b = 3 * u * u * t
  const c = 3 * u * t * t
  const d = t * t * t
  return { x: a * s.x + b * c1.x + c * c2.x + d * e.x, y: a * s.y + b * c1.y + c * c2.y + d * e.y }
}

function desplazamiento(n: Nodo, t: number): Punto {
  return { x: Math.sin(t * n.vel + n.fase) * n.ax, y: Math.cos(t * n.vel * 0.8 + n.fase * 1.3) * n.ay }
}

function Tarjeta({ nodo, indice }: { nodo: Nodo; indice: number }) {
  const x = nodo.x - ANCHO / 2
  const y = nodo.y - ALTO / 2
  const estado = nodo.estado ?? 'pendiente'
  const enRevision = estado === 'en_revision'

  return (
    <g opacity={estado === 'lista' ? 0.8 : 1}>
      <rect
        x={x}
        y={y}
        width={ANCHO}
        height={ALTO}
        rx={9}
        style={{
          fill: 'var(--color-tarjeta)',
          stroke: enRevision ? 'color-mix(in srgb, var(--color-revision) 55%, transparent)' : 'var(--color-borde)',
        }}
        strokeWidth={1.5}
      />
      <rect x={x + 7} y={y + 9} width={3} height={ALTO - 18} rx={1.5} style={{ fill: COLOR[estado] }} />
      <rect x={x + 17} y={y + 11} width={indice % 2 ? 58 : 48} height={5} rx={2.5} style={{ fill: 'var(--color-texto)' }} opacity={0.55} />
      <rect x={x + 17} y={y + 22} width={indice % 3 ? 30 : 40} height={4} rx={2} style={{ fill: 'var(--color-texto)' }} opacity={0.22} />
      {[0, 1].map((k) => (
        <circle
          key={k}
          cx={x + ANCHO - 14 - k * 9}
          cy={y + ALTO - 12}
          r={5.5}
          style={{ fill: AVATARES[(indice + k) % AVATARES.length], stroke: 'var(--color-tarjeta)' }}
          strokeWidth={1.5}
        />
      ))}
    </g>
  )
}

function Proyecto({ nodo, brillo }: { nodo: Nodo; brillo: string }) {
  const anillo = RADIO + 7
  const vuelta = 2 * Math.PI * anillo

  return (
    <g>
      <circle cx={nodo.x} cy={nodo.y} r={RADIO * 2.4} style={{ fill: `url(#${brillo})` }} />
      <circle cx={nodo.x} cy={nodo.y} r={anillo} fill="none" style={{ stroke: 'var(--color-borde)' }} strokeWidth={3.5} />
      <circle
        cx={nodo.x}
        cy={nodo.y}
        r={anillo}
        fill="none"
        style={{ stroke: 'var(--color-lista)' }}
        strokeWidth={3.5}
        strokeLinecap="round"
        strokeDasharray={`${vuelta * PROGRESO} ${vuelta}`}
        transform={`rotate(-90 ${nodo.x} ${nodo.y})`}
      />
      <circle
        cx={nodo.x}
        cy={nodo.y}
        r={RADIO}
        style={{ fill: 'var(--color-elevada)', stroke: 'var(--color-borde-fuerte)' }}
        strokeWidth={1.5}
      />
      <text
        x={nodo.x}
        y={nodo.y}
        textAnchor="middle"
        dominantBaseline="central"
        style={{ fill: 'var(--color-texto)', fontFamily: 'var(--font-titulo)', fontSize: 17, fontWeight: 600 }}
      >
        {Math.round(PROGRESO * 100)}%
      </text>
    </g>
  )
}

export default function FondoRed({ className = '' }: { className?: string }) {
  const id = useId()
  const brillo = `brillo-${id}`
  const grupos = useRef<(SVGGElement | null)[]>([])
  const lineas = useRef<(SVGPathElement | null)[]>([])
  const luces = useRef<(SVGCircleElement | null)[]>([])

  useEffect(() => {
    const quieto = sinMovimiento()
    const inicio = performance.now()
    let cuadro = 0

    function dibujar(ahora: number) {
      const t = (ahora - inicio) / 1000
      const desp = NODOS.map((n) => (quieto ? QUIETO : desplazamiento(n, t)))
      const curvas: (Curva | null)[] = NODOS.map((n, i) =>
        n.padre === undefined ? null : curva(NODOS[n.padre], n, desp[n.padre], desp[i]),
      )

      NODOS.forEach((_, i) => {
        grupos.current[i]?.setAttribute('transform', `translate(${desp[i].x} ${desp[i].y})`)
        const c = curvas[i]
        if (c) lineas.current[i]?.setAttribute('d', trazo(c))
      })

      LUCES.forEach((luz, k) => {
        const el = luces.current[k]
        const c = curvas[luz.hijo]
        if (!el || !c) return
        if (quieto) {
          el.setAttribute('opacity', '0')
          return
        }
        const u = (t / luz.periodo + luz.desfase) % 1
        const p = puntoEn(c, u)
        const aparicion = Math.min(1, Math.max(0, (t - 1.4) / 0.6))
        el.setAttribute('cx', String(p.x))
        el.setAttribute('cy', String(p.y))
        el.setAttribute('opacity', String(Math.sin(Math.PI * u) * aparicion))
      })

      if (!quieto) cuadro = requestAnimationFrame(dibujar)
    }

    cuadro = requestAnimationFrame(dibujar)
    return () => cancelAnimationFrame(cuadro)
  }, [])

  return (
    <svg viewBox="0 0 700 700" preserveAspectRatio="xMidYMid meet" aria-hidden="true" className={`w-full h-full ${className}`}>
      <defs>
        <radialGradient id={brillo}>
          <stop offset="0" style={{ stopColor: 'var(--color-acento)', stopOpacity: 0.28 }} />
          <stop offset="1" style={{ stopColor: 'var(--color-acento)', stopOpacity: 0 }} />
        </radialGradient>
      </defs>

      {NODOS.map((n, i) =>
        n.padre === undefined ? null : (
          <path
            key={`linea-${i}`}
            ref={(el) => {
              lineas.current[i] = el
            }}
            d={trazo(curva(NODOS[n.padre], n, QUIETO, QUIETO))}
            fill="none"
            strokeWidth={2}
            strokeLinecap="round"
            className="animate-linea"
            style={{
              stroke: n.estado === 'lista' ? 'color-mix(in srgb, var(--color-lista) 55%, transparent)' : 'var(--color-borde-fuerte)',
              animationDelay: `${n.retraso - 120}ms`,
            }}
          />
        ),
      )}

      {LUCES.map((luz, k) => (
        <circle
          key={`luz-${k}`}
          ref={(el) => {
            luces.current[k] = el
          }}
          r={3.5}
          opacity={0}
          style={{
            fill: NODOS[luz.hijo].estado === 'en_revision' ? 'var(--color-revision)' : 'var(--color-acento)',
            filter: `drop-shadow(0 0 5px ${NODOS[luz.hijo].estado === 'en_revision' ? 'var(--color-revision)' : 'var(--color-acento)'})`,
          }}
        />
      ))}

      {NODOS.map((n, i) => (
        <g
          key={`nodo-${i}`}
          ref={(el) => {
            grupos.current[i] = el
          }}
        >
          <g className="animate-nodo" style={{ animationDelay: `${n.retraso}ms`, transformBox: 'fill-box', transformOrigin: 'center' }}>
            {n.padre === undefined ? <Proyecto nodo={n} brillo={brillo} /> : <Tarjeta nodo={n} indice={i} />}
          </g>
        </g>
      ))}
    </svg>
  )
}
