import { useEffect, useRef, type RefObject } from 'react'
import { createPortal } from 'react-dom'
import ImagenRamazo from './ImagenRamazo'
import { efectoAterrizaje, reaccionar } from './efectos'
import { gestoEn, personalidadDe } from './personalidad'
import { sinMovimiento, type Punto } from './vuelo'

type Props = {
  tipo: string
  desde: Punto
  hasta: Punto
  blanco?: RefObject<HTMLElement | null>
  alTerminar: () => void
}

const PASOS = 48
const IMPULSO_MS = 260
const REBOTE_MS = 420
const ESCALA_INICIAL = 1.25
const ESCALA_FINAL = 0.55

export default function RamazoVolando({ tipo, desde, hasta, blanco, alTerminar }: Props) {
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
    const caracter = personalidadDe(tipo)
    const sentido = hasta.x >= desde.x ? 1 : -1
    const partida = { x: desde.x - sentido * 34, y: desde.y + 26 }
    const altura = Math.min(partida.y, hasta.y) - caracter.altura
    const en = (x: number, y: number) => `translate(${x}px, ${y}px) translate(-50%, -50%)`
    const animaciones: Animation[] = []

    const cuadros: Keyframe[] = []
    for (let i = 0; i <= PASOS; i += 1) {
      const t = i / PASOS
      const x = partida.x + (hasta.x - partida.x) * t
      const y = (1 - t) * (1 - t) * partida.y + 2 * (1 - t) * t * altura + t * t * hasta.y
      const escala = ESCALA_INICIAL - (ESCALA_INICIAL - ESCALA_FINAL) * t
      const { giro, ancho, alto } = gestoEn(caracter, t, sentido)
      cuadros.push({
        transform: `${en(x, y)} rotate(${giro}deg) scale(${escala * ancho}, ${escala * alto})`,
        opacity: 1,
      })
    }

    const impulso = el.animate(
      [
        { transform: `${en(desde.x, desde.y)} scale(1)`, opacity: 1 },
        { transform: `${en(partida.x, partida.y)} rotate(${-14 * sentido}deg) scale(1.32, 1.14)`, opacity: 1, offset: 0.75 },
        { transform: `${en(partida.x, partida.y)} scale(${ESCALA_INICIAL})`, opacity: 1 },
      ],
      { duration: IMPULSO_MS, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', fill: 'forwards' },
    )
    animaciones.push(impulso)
    impulso.onfinish = () => {
      const vuelo = el.animate(cuadros, { duration: caracter.duracion, easing: 'linear', fill: 'forwards' })
      animaciones.push(vuelo)
      vuelo.onfinish = () => {
        const llegada = en(hasta.x, hasta.y)
        efectoAterrizaje(tipo, { x: hasta.x, y: hasta.y })
        reaccionar(blanco?.current ?? null, tipo, sentido)
        const rebote = el.animate(
          [
            { transform: `${llegada} scale(${ESCALA_FINAL})`, opacity: 1 },
            { transform: `${llegada} scale(0.78, 0.36)`, opacity: 1, offset: 0.22 },
            { transform: `${llegada} translateY(-26px) scale(0.46, 0.66)`, opacity: 1, offset: 0.55 },
            { transform: `${llegada} translateY(0) scale(0.6, 0.48)`, opacity: 1, offset: 0.82 },
            { transform: `${llegada} scale(0.42)`, opacity: 0 },
          ],
          { duration: REBOTE_MS, easing: 'ease-out', fill: 'forwards' },
        )
        animaciones.push(rebote)
        rebote.onfinish = () => terminar.current()
      }
    }
    return () => {
      for (const a of animaciones) {
        a.onfinish = null
        a.cancel()
      }
    }
  }, [tipo, desde.x, desde.y, hasta.x, hasta.y, blanco])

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
