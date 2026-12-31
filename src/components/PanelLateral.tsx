import { useEffect, useRef, type PointerEvent, type ReactNode } from 'react'
import { X } from 'lucide-react'
import BotonIcono from './BotonIcono'
import { sinMovimiento } from '../features/ramazos/vuelo'

export type TonoPanel = 'papel' | 'polen' | 'savia'

type Props = {
  titulo: string
  tono?: TonoPanel
  clave?: string
  alCerrar: () => void
  children: ReactNode
}

type Arrastre = { inicio: number; ultimaY: number; ultimoTiempo: number; velocidad: number; distancia: number }

const DISTANCIA_CIERRE = 120
const VELOCIDAD_CIERRE = 0.5

const tonos: Record<TonoPanel, string> = {
  papel: 'bg-elevada',
  polen: 'bg-polen',
  savia: 'bg-savia text-tarjeta',
}

function esHoja() {
  return !window.matchMedia('(min-width: 40rem)').matches
}

export default function PanelLateral({ titulo, tono = 'papel', clave, alCerrar, children }: Props) {
  const hoja = useRef<HTMLElement>(null)
  const arrastre = useRef<Arrastre | null>(null)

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
    if (arrastre.current || !esHoja() || (e.target as HTMLElement).closest('button')) return
    e.currentTarget.setPointerCapture(e.pointerId)
    arrastre.current = { inicio: e.clientY, ultimaY: e.clientY, ultimoTiempo: performance.now(), velocidad: 0, distancia: 0 }
    if (hoja.current) hoja.current.style.transition = 'none'
  }

  function mover(e: PointerEvent<HTMLDivElement>) {
    const datos = arrastre.current
    if (!datos || !hoja.current) return
    const ahora = performance.now()
    datos.velocidad = (e.clientY - datos.ultimaY) / Math.max(8, ahora - datos.ultimoTiempo)
    datos.ultimaY = e.clientY
    datos.ultimoTiempo = ahora
    datos.distancia = Math.max(0, e.clientY - datos.inicio)
    hoja.current.style.transform = `translateY(${datos.distancia}px)`
  }

  function soltar(cancelado: boolean) {
    const datos = arrastre.current
    const elemento = hoja.current
    arrastre.current = null
    if (!datos || !elemento) return
    const velocidad = performance.now() - datos.ultimoTiempo < 60 ? datos.velocidad : 0
    const cerrar =
      !cancelado && velocidad > -0.1 && (datos.distancia > DISTANCIA_CIERRE || (datos.distancia > 24 && velocidad > VELOCIDAD_CIERRE))
    if (cerrar && sinMovimiento()) {
      alCerrar()
      return
    }
    elemento.style.transition = 'transform 260ms var(--ease-hoja)'
    elemento.style.transform = cerrar ? 'translateY(100%)' : ''
    if (cerrar) window.setTimeout(alCerrar, 220)
  }

  return (
    <>
      <div aria-hidden="true" onClick={alCerrar} className="sm:hidden absolute inset-0 z-30 bg-corteza/50 animate-fundido" />
      <aside
        ref={hoja}
        aria-label={titulo}
        className="absolute z-30 inset-x-0 bottom-0 h-[calc(100dvh-5rem)] rounded-t-panel sm:inset-x-auto sm:right-4 sm:top-(--alto-encabezado) sm:bottom-4 sm:h-auto sm:w-[404px] sm:rounded-panel bg-tarjeta shadow-panel flex flex-col overflow-hidden animate-hoja sm:animate-panel"
      >
        <div
          onPointerDown={empezar}
          onPointerMove={mover}
          onPointerUp={() => soltar(false)}
          onPointerCancel={() => soltar(true)}
          className={`shrink-0 touch-none sm:touch-auto transition-colors duration-250 ${tonos[tono]}`}
        >
          <div className="sm:hidden flex justify-center pt-2.5 cursor-grab active:cursor-grabbing">
            <span className="w-11 h-1.5 rounded-full bg-current opacity-35" />
          </div>
          <div className="flex items-center justify-between gap-3 pl-6 pr-3 h-13">
            <p className="font-bold">{titulo}</p>
            <BotonIcono icono={X} texto="Cerrar" lado="esquina-abajo" alHacerClic={alCerrar} />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto overscroll-contain">
          <div key={clave} className="px-6 pt-5 pb-[max(1.75rem,env(safe-area-inset-bottom))] animate-fundido">
            {children}
          </div>
        </div>
      </aside>
    </>
  )
}
