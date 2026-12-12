import type { Ref } from 'react'
import { Search, X } from 'lucide-react'
import Icono from './Icono'

type Props = {
  valor: string
  alCambiar: (valor: string) => void
  marcador?: string
  atajo?: boolean
  ref?: Ref<HTMLInputElement>
}

export default function Buscador({ valor, alCambiar, marcador = 'Buscar proyectos…', atajo = false, ref }: Props) {
  return (
    <div className="relative flex items-center group/buscar">
      <span className="absolute left-3 pointer-events-none text-pendiente transition-colors group-focus-within/buscar:text-acento">
        <Icono icono={Search} />
      </span>
      <input
        ref={ref}
        type="search"
        value={valor}
        onChange={(e) => alCambiar(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            alCambiar('')
            e.currentTarget.blur()
          }
        }}
        placeholder={marcador}
        aria-label={marcador}
        className="w-full h-9 pl-9 pr-9 rounded-control bg-fondo/60 border border-borde text-base sm:text-sm text-texto placeholder:text-pendiente/70 outline-none transition hover:border-borde-fuerte focus:border-acento focus:bg-fondo focus:ring-4 focus:ring-acento/15 [&::-webkit-search-cancel-button]:hidden"
      />
      {valor ? (
        <button
          type="button"
          onClick={() => alCambiar('')}
          aria-label="Limpiar búsqueda"
          className="absolute right-1.5 w-6 h-6 flex items-center justify-center rounded-md text-pendiente hover:text-texto hover:bg-elevada transition cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-acento"
        >
          <Icono icono={X} tamano="chico" />
        </button>
      ) : (
        atajo && (
          <kbd className="absolute right-2 pointer-events-none rounded border border-borde bg-elevada/60 px-1.5 text-[11px] font-sans text-pendiente group-focus-within/buscar:opacity-0 transition-opacity">
            /
          </kbd>
        )
      )}
    </div>
  )
}
