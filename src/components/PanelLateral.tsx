import { useEffect, useRef, type PointerEvent, type ReactNode } from 'react'
import { X, type LucideIcon } from 'lucide-react'
import Icono from './Icono'
import BotonIcono from './BotonIcono'
import { sinMovimiento } from '../features/ramazos/vuelo'

type Props = {
  titulo: string
  icono?: LucideIcon
  clave?: string
  alCerrar: () => void
  children: ReactNode
}

const DISTANCIA_CIERRE = 120
const VELOCIDAD_CIERRE = 0.6

function esHoja() {
  return !window.matchMedia('(min-width: 40rem)').matches
}

export default function PanelLateral({ titulo, icono, clave, alCerrar, children }: Props) {
  const hoja = useRef<HTMLElement>(null)
  const arrastre = useRef<{ inicio: number; tiempo: number; distancia: number } | null>(null)

  useEffect(() => {
    function alTeclear(e: KeyboardEvent) {
      if (e.key !== 'Escape') return
      if (document.querySelector('[role="dialog"], [aria-expanded="true"]')) return
      const destino = e.target as HTMLElement | null
      if (destino?.closest('input, textarea, select, [contenteditable="true"]')) return
      alCerrar()
    }
    window.addEventListener('keydown', alTeclear)
    return () => window.removeEventListener('keydown', alTeclear)
  }, [alCerrar])

  function empezar(e: PointerEvent<HTMLDivElement>) {
    if (!esHoja() || (e.target as HTMLElement).closest('button')) return
    e.currentTarget.setPointerCapture(e.pointerId)
    arrastre.current = { inicio: e.clientY, tiempo: performance.now(), distancia: 0 }
    if (hoja.current) hoja.current.style.transition = 'none'
  }

  function mover(e: PointerEvent<HTMLDivElement>) {
    if (!arrastre.current || !hoja.current) return
    const distancia = Math.max(0, e.clientY - arrastre.current.inicio)
    arrastre.current.distancia = distancia
    hoja.current.style.transform = `translateY(${distancia}px)`
  }

  function soltar() {
    const datos = arrastre.current
    const elemento = hoja.current
    arrastre.current = null
    if (!datos || !elemento) return
    const velocidad = datos.distancia / Math.max(1, performance.now() - datos.tiempo)
    const cerrar = datos.distancia > DISTANCIA_CIERRE || (datos.distancia > 24 && velocidad > VELOCIDAD_CIERRE)
    if (cerrar && sinMovimiento()) {
      alCerrar()
      return
    }
    elemento.style.transition = 'transform 220ms var(--ease-suave)'
    elemento.style.transform = cerrar ? 'translateY(100%)' : ''
    if (cerrar) window.setTimeout(alCerrar, 200)
  }

  return (
    <>
      <div
        aria-hidden="true"
        onClick={alCerrar}
        className="sm:hidden absolute inset-0 z-30 bg-fondo/60 backdrop-blur-[2px] animate-fundido"
      />
      <aside
        ref={hoja}
        aria-label={titulo}
        className="absolute inset-x-0 bottom-0 h-[90%] rounded-t-panel border-t sm:inset-x-auto sm:top-0 sm:right-0 sm:h-auto sm:w-[420px] sm:rounded-none sm:border-t-0 sm:border-l z-30 bg-fondo/95 backdrop-blur border-borde shadow-nivel-3 flex flex-col overflow-hidden animate-hoja sm:animate-panel"
      >
        <div
          onPointerDown={empezar}
          onPointerMove={mover}
          onPointerUp={soltar}
          onPointerCancel={soltar}
          className="shrink-0 border-b border-borde/70 touch-none sm:touch-auto"
        >
          <div className="sm:hidden flex justify-center pt-2 cursor-grab active:cursor-grabbing">
            <span className="w-10 h-1 rounded-full bg-borde-fuerte" />
          </div>
          <div className="flex items-center justify-between gap-3 pl-5 pr-3 h-12">
            <p
              key={titulo}
              className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-pendiente animate-aparecer"
            >
              {icono && (
                <span className="w-6 h-6 rounded-md bg-acento/12 text-acento flex items-center justify-center">
                  <Icono icono={icono} tamano="chico" />
                </span>
              )}
              {titulo}
            </p>
            <BotonIcono icono={X} texto="Cerrar" lado="abajo" alHacerClic={alCerrar} />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto overscroll-contain">
          <div key={clave} className="p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] animate-aparecer">
            {children}
          </div>
        </div>
      </aside>
    </>
  )
}
