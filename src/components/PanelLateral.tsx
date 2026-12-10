import type { ReactNode } from 'react'

type Props = {
  titulo: string
  alCerrar: () => void
  children: ReactNode
}

export default function PanelLateral({ titulo, alCerrar, children }: Props) {
  return (
    <aside className="absolute inset-0 sm:inset-auto sm:top-0 sm:right-0 sm:bottom-0 sm:w-[420px] z-30 bg-fondo/95 backdrop-blur border-l border-borde shadow-2xl shadow-black/50 flex flex-col">
      <div className="flex items-center justify-between gap-3 px-5 h-12 border-b border-borde shrink-0">
        <p className="text-xs uppercase tracking-wider text-pendiente">{titulo}</p>
        <button
          type="button"
          onClick={alCerrar}
          aria-label="Cerrar panel"
          className="w-8 h-8 rounded-lg text-pendiente hover:text-texto hover:bg-tarjeta text-xl leading-none cursor-pointer"
        >
          ×
        </button>
      </div>
      <div className="flex-1 overflow-y-auto p-5">{children}</div>
    </aside>
  )
}
