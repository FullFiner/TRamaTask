import { useEffect, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import BotonIcono from './BotonIcono'

type Props = {
  titulo: string
  abierto: boolean
  alCerrar: () => void
  icono?: ReactNode
  children: ReactNode
}

const ENFOCABLES =
  'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'

export default function Modal({ titulo, abierto, alCerrar, icono, children }: Props) {
  const caja = useRef<HTMLDivElement>(null)
  const cerrar = useRef(alCerrar)

  useEffect(() => {
    cerrar.current = alCerrar
  }, [alCerrar])

  useEffect(() => {
    if (!abierto) return
    const anterior = document.activeElement as HTMLElement | null
    const elemento = caja.current
    const conMouse = window.matchMedia('(pointer: fine)').matches
    const campo = conMouse ? elemento?.querySelector<HTMLElement>('input:not([type="hidden"]):not([type="file"]), textarea') : null
    ;(campo ?? elemento)?.focus({ preventScroll: true })

    function esElDeArriba() {
      const dialogos = document.querySelectorAll('[role="dialog"]')
      return dialogos[dialogos.length - 1] === elemento
    }

    function alPresionar(e: KeyboardEvent) {
      if (!elemento || !esElDeArriba()) return
      if (e.key === 'Escape') {
        cerrar.current()
        return
      }
      if (e.key !== 'Tab') return
      const focos = [...elemento.querySelectorAll<HTMLElement>(ENFOCABLES)]
      if (focos.length === 0) return
      const primero = focos[0]
      const ultimo = focos[focos.length - 1]
      const actual = document.activeElement
      if (e.shiftKey && (actual === primero || actual === elemento || !elemento.contains(actual))) {
        e.preventDefault()
        ultimo.focus()
      } else if (!e.shiftKey && (actual === ultimo || !elemento.contains(actual))) {
        e.preventDefault()
        primero.focus()
      }
    }

    window.addEventListener('keydown', alPresionar)
    return () => {
      window.removeEventListener('keydown', alPresionar)
      if (anterior?.isConnected) anterior.focus({ preventScroll: true })
    }
  }, [abierto])

  if (!abierto) return null

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-3 pb-[max(0.75rem,env(safe-area-inset-bottom,0px))] sm:p-4">
      <div className="absolute inset-0 bg-corteza/55 animate-fundido" onClick={alCerrar} />
      <div
        ref={caja}
        role="dialog"
        aria-modal="true"
        aria-label={titulo}
        tabIndex={-1}
        className="relative w-full max-w-lg max-h-[calc(100dvh-1.5rem)] overflow-y-auto overscroll-contain bg-tarjeta rounded-panel p-5 sm:p-7 shadow-panel animate-modal outline-none"
      >
        <div className="flex items-start gap-3 mb-4">
          {icono}
          <h2 className="flex-1 min-w-0 text-2xl font-bold self-center break-words">{titulo}</h2>
          <div className="-mr-2">
            <BotonIcono icono={X} texto="Cerrar" lado="esquina-abajo" alHacerClic={alCerrar} />
          </div>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  )
}
