import { useCallback, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Info, X } from 'lucide-react'
import Icono from './Icono'
import SimboloEstado from './SimboloEstado'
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
          className="pointer-events-none fixed z-[60] bottom-[calc(5.5rem+env(safe-area-inset-bottom,0px))] sm:bottom-5 inset-x-4 flex flex-col items-center gap-2"
        >
          {toasts.map((t) => (
            <div
              key={t.id}
              role="status"
              data-saliendo={t.saliendo}
              className="toast pointer-events-auto max-w-md bg-corteza text-tarjeta rounded-hoja flex items-center gap-3 pl-4 pr-1.5 py-1.5 [--trazo-hoja:var(--color-corteza)]"
            >
              {t.tipo === 'exito' ? (
                <SimboloEstado estado="lista" tamano={20} className="text-brote" />
              ) : (
                <Icono icono={Info} className="text-polen" />
              )}
              <p className="flex-1 min-w-0 font-medium">{t.texto}</p>
              <button
                type="button"
                onClick={() => quitar(t.id)}
                aria-label="Cerrar mensaje"
                className="presionable w-9 h-9 shrink-0 flex items-center justify-center rounded-full hover:bg-corteza-clara focus-visible:outline-tarjeta"
              >
                <Icono icono={X} />
              </button>
            </div>
          ))}
        </div>,
        document.body,
      )}
    </ToastsContext.Provider>
  )
}
