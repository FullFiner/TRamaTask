import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import ImagenRamazo from './ImagenRamazo'
import { efectoAterrizaje } from './efectos'
import { sinMovimiento, type Punto } from './vuelo'

type Props = {
  tipo: string
  desde: Punto
  hasta: Punto
  alTerminar: () => void
}

const PASOS = 18
const DURACION_MS = 1200
const REBOTE_MS = 420
const ESCALA_INICIAL = 1.15
const ESCALA_FINAL = 0.45

export default function RamazoVolando({ tipo, desde, hasta, alTerminar }: Props) {
  const elemento = useRef<HTMLDivElement>(null)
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
      const escala = ESCALA_INICIAL - (ESCALA_INICIAL - ESCALA_FINAL) * t
      cuadros.push({
        transform: `translate(${x}px, ${y}px) translate(-50%, -50%) rotate(${720 * t}deg) scale(${escala})`,
        opacity: t < 0.08 ? t / 0.08 : 1,
      })
    }
    const llegada = `translate(${hasta.x}px, ${hasta.y}px) translate(-50%, -50%)`
    let rebote: Animation | null = null
    const vuelo = el.animate(cuadros, { duration: DURACION_MS, easing: 'ease-in-out', fill: 'forwards' })
    vuelo.onfinish = () => {
      efectoAterrizaje(tipo, { x: hasta.x, y: hasta.y })
      rebote = el.animate(
        [
          { transform: `${llegada} scale(${ESCALA_FINAL})`, opacity: 1 },
          { transform: `${llegada} scale(0.6, 0.34)`, opacity: 1, offset: 0.25 },
          { transform: `${llegada} scale(0.38, 0.56)`, opacity: 1, offset: 0.55 },
          { transform: `${llegada} scale(0.5)`, opacity: 1, offset: 0.8 },
          { transform: `${llegada} scale(0.3)`, opacity: 0 },
        ],
        { duration: REBOTE_MS, easing: 'ease-out', fill: 'forwards' },
      )
      rebote.onfinish = () => terminar.current()
    }
    return () => {
      vuelo.cancel()
      rebote?.cancel()
    }
  }, [tipo, desde.x, desde.y, hasta.x, hasta.y])

  return createPortal(
    <div
      ref={elemento}
      aria-hidden="true"
      className="fixed top-0 left-0 z-[100] pointer-events-none select-none opacity-0 will-change-transform"
    >
      <ImagenRamazo tipo={tipo} tamano="grande" decorativa />
    </div>,
    document.body,
  )
}
