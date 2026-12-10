import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { sinMovimiento, type Punto } from './vuelo'

type Props = {
  emoji: string
  desde: Punto
  hasta: Punto
  alTerminar: () => void
}

const PASOS = 16
const DURACION_MS = 1300

export default function RamazoVolando({ emoji, desde, hasta, alTerminar }: Props) {
  const elemento = useRef<HTMLSpanElement>(null)
  const terminar = useRef(alTerminar)
  useEffect(() => {
    terminar.current = alTerminar
  })

  useEffect(() => {
    const el = elemento.current
    if (!el || sinMovimiento()) {
      terminar.current()
      return
    }
    const altura = Math.min(desde.y, hasta.y) - 200
    const cuadros: Keyframe[] = []
    for (let i = 0; i <= PASOS; i += 1) {
      const t = i / PASOS
      const x = desde.x + (hasta.x - desde.x) * t
      const y = (1 - t) * (1 - t) * desde.y + 2 * (1 - t) * t * altura + t * t * hasta.y
      const escala = 1.8 - 1.2 * t
      cuadros.push({
        transform: `translate(${x}px, ${y}px) translate(-50%, -50%) rotate(${720 * t}deg) scale(${escala})`,
        opacity: t < 0.08 ? t / 0.08 : t > 0.92 ? 0.4 : 1,
      })
    }
    const animacion = el.animate(cuadros, { duration: DURACION_MS, easing: 'ease-in-out', fill: 'forwards' })
    animacion.onfinish = () => terminar.current()
    return () => animacion.cancel()
  }, [desde.x, desde.y, hasta.x, hasta.y])

  return createPortal(
    <span
      ref={elemento}
      aria-hidden="true"
      className="fixed top-0 left-0 z-[100] text-4xl leading-none pointer-events-none select-none opacity-0"
    >
      {emoji}
    </span>,
    document.body,
  )
}
