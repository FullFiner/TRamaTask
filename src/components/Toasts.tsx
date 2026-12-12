import { useCallback, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { CircleCheck, Info, X } from 'lucide-react'
import Icono from './Icono'
import { ToastsContext, type TipoToast } from '../lib/toasts'

type Toast = {
  id: number
  texto: string
  tipo: TipoToast
  saliendo: boolean
}

const DURACION = 3800
const SALIDA = 200
const MAXIMO = 3

const estilos: Record<TipoToast, { icono: typeof CircleCheck; color: string; barra: string }> = {
  exito: { icono: CircleCheck, color: 'text-lista bg-lista/15', barra: 'bg-lista/70' },
  info: { icono: Info, color: 'text-acento bg-acento/15', barra: 'bg-acento/70' },
}

export default function ProveedorToasts({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])
  const siguiente = useRef(0)

  const quitar = useCallback((id: number) => {
    setToasts((lista) => lista.map((t) => (t.id === id ? { ...t, saliendo: true } : t)))
    window.setTimeout(() => setToasts((lista) => lista.filter((t) => t.id !== id)), SALIDA)
  }, [])

  const avisar = useCallback(
    (texto: string, tipo: TipoToast = 'exito') => {
      siguiente.current += 1
      const id = siguiente.current
      setToasts((lista) => [...lista.slice(-(MAXIMO - 1)), { id, texto, tipo, saliendo: false }])
      window.setTimeout(() => quitar(id), DURACION)
    },
    [quitar],
  )

  return (
    <ToastsContext.Provider value={avisar}>
      {children}
      {createPortal(
        <div
          aria-live="polite"
          className="pointer-events-none fixed z-[60] bottom-4 inset-x-4 sm:inset-x-auto sm:right-5 sm:bottom-5 flex flex-col items-center sm:items-end gap-2"
        >
          {toasts.map((t) => {
            const estilo = estilos[t.tipo]
            return (
              <div
                key={t.id}
                role="status"
                className={`pointer-events-auto relative overflow-hidden w-full sm:w-80 max-w-sm vidrio border border-borde rounded-tarjeta shadow-nivel-3 flex items-center gap-3 pl-3 pr-1.5 py-2.5 ${t.saliendo ? 'animate-toast-salir' : 'animate-toast'}`}
              >
                <span className={`w-7 h-7 shrink-0 rounded-full flex items-center justify-center ${estilo.color}`}>
                  <Icono icono={estilo.icono} />
                </span>
                <p className="flex-1 min-w-0 text-sm font-medium text-texto">{t.texto}</p>
                <button
                  type="button"
                  onClick={() => quitar(t.id)}
                  aria-label="Cerrar mensaje"
                  className="w-7 h-7 shrink-0 flex items-center justify-center rounded-control text-pendiente hover:text-texto hover:bg-elevada transition cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-acento"
                >
                  <Icono icono={X} tamano="chico" />
                </button>
                <span
                  aria-hidden="true"
                  className={`toast-tiempo absolute left-0 bottom-0 h-0.5 w-full ${estilo.barra}`}
                  style={{ animationDuration: `${DURACION}ms` }}
                />
              </div>
            )
          })}
        </div>,
        document.body,
      )}
    </ToastsContext.Provider>
  )
}
