type Opcion<T extends string> = {
  valor: T
  etiqueta: string
  cantidad?: number
}

type Props<T extends string> = {
  opciones: Opcion<T>[]
  valor: T
  alCambiar: (valor: T) => void
  etiqueta: string
}

export default function ControlSegmentado<T extends string>({ opciones, valor, alCambiar, etiqueta }: Props<T>) {
  const indice = Math.max(
    0,
    opciones.findIndex((o) => o.valor === valor),
  )

  return (
    <div
      role="radiogroup"
      aria-label={etiqueta}
      className="relative inline-grid grid-flow-col auto-cols-fr p-1 rounded-control bg-fondo/60 border border-borde"
    >
      <span
        aria-hidden="true"
        className="absolute top-1 bottom-1 left-1 rounded-md bg-elevada border border-borde-fuerte shadow-nivel-1 transition-transform duration-250 ease-suave"
        style={{ width: `calc((100% - 0.5rem) / ${opciones.length})`, transform: `translateX(${indice * 100}%)` }}
      />
      {opciones.map((o) => {
        const activo = o.valor === valor
        return (
          <button
            key={o.valor}
            type="button"
            role="radio"
            aria-checked={activo}
            onClick={() => alCambiar(o.valor)}
            className={`relative z-10 flex items-center justify-center gap-1.5 px-3 h-7 text-xs sm:text-sm font-medium whitespace-nowrap rounded-md transition-colors cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-acento ${activo ? 'text-texto' : 'text-pendiente hover:text-texto'}`}
          >
            {o.etiqueta}
            {o.cantidad !== undefined && (
              <span className={`text-[11px] tabular-nums ${activo ? 'text-acento' : 'text-pendiente/70'}`}>{o.cantidad}</span>
            )}
          </button>
        )
      })}
    </div>
  )
}
