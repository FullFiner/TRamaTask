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
      className="relative inline-grid grid-flow-col auto-cols-fr rounded-full bg-tarjeta p-1"
    >
      <span
        aria-hidden="true"
        className="absolute inset-y-1 left-1 rounded-full bg-corteza transition-transform duration-250 ease-mover"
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
            className={`relative z-10 flex items-center justify-center gap-1.5 max-[380px]:gap-1 px-2.5 max-[380px]:px-1.5 sm:px-4 h-9 text-sm max-[380px]:text-xs font-semibold whitespace-nowrap rounded-full transition-colors duration-200 ${activo ? 'text-tarjeta' : 'text-texto'}`}
          >
            {o.etiqueta}
            {o.cantidad !== undefined && (
              <span className={`tabular-nums font-normal ${activo ? 'text-brote' : 'text-pendiente'}`}>{o.cantidad}</span>
            )}
          </button>
        )
      })}
    </div>
  )
}
