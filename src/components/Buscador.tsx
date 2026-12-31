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

export default function Buscador({ valor, alCambiar, marcador = 'Buscar proyectos', atajo = false, ref }: Props) {
  return (
    <div className="relative flex items-center group/buscar">
      <span className="absolute left-3.5 pointer-events-none">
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
        className="w-full h-11 pl-10 pr-10 rounded-full bg-tarjeta border-[1.5px] border-transparent text-base placeholder:text-pendiente outline-none focus-visible:outline-none transition-colors hover:border-borde-fuerte focus:border-texto [&::-webkit-search-cancel-button]:hidden"
      />
      {valor ? (
        <button
          type="button"
          onClick={() => alCambiar('')}
          aria-label="Limpiar búsqueda"
          className="presionable absolute right-1.5 w-8 h-8 flex items-center justify-center rounded-full hover:bg-texto hover:text-tarjeta"
        >
          <Icono icono={X} />
        </button>
      ) : (
        atajo && (
          <kbd className="hidden sm:block absolute right-3 pointer-events-none rounded-md bg-elevada px-2 text-sm font-sans text-pendiente group-focus-within/buscar:opacity-0">
            /
          </kbd>
        )
      )}
    </div>
  )
}
