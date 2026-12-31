import { trazoHoja } from '../lib/ramas'

type Props = {
  listas: number
  enRevision: number
  total: number
  etiqueta: string
  porcentaje: number
}

const MAXIMO = 18
const PASO = 17

function repartir({ listas, enRevision, total }: Pick<Props, 'listas' | 'enRevision' | 'total'>) {
  if (total <= MAXIMO) return { hojas: total, verdes: listas, flores: enRevision }
  const verdes = listas === total ? MAXIMO : Math.min(MAXIMO - 1, Math.round((listas / total) * MAXIMO))
  const flores = Math.min(MAXIMO - verdes, Math.ceil((enRevision / total) * MAXIMO))
  return { hojas: MAXIMO, verdes, flores }
}

export default function Espiga({ listas, enRevision, total, etiqueta, porcentaje }: Props) {
  const { hojas, verdes, flores } = repartir({ listas, enRevision, total })
  const largo = Math.max(3, hojas) * PASO + 26
  const alturaEn = (x: number) => 27 - Math.sin((x / largo) * Math.PI) * 5
  const hoja = trazoHoja(21, 12)

  return (
    <div
      role="progressbar"
      aria-label={etiqueta}
      aria-valuenow={porcentaje}
      aria-valuemin={0}
      aria-valuemax={100}
      className="w-full"
    >
      <svg viewBox={`0 0 ${largo} 50`} aria-hidden="true" className="block h-12 max-w-full overflow-visible">
        <path
          d={`M0 25.2 Q${largo / 2} 14.6 ${largo - 8} 26.6 Q${largo / 2} 19.6 0 29.4 Z`}
          className="fill-corteza"
        />
        {Array.from({ length: hojas }, (_, i) => {
          const x = 10 + i * PASO
          const arriba = i % 2 === 0
          const estilo =
            i < verdes
              ? 'fill-savia'
              : i < verdes + flores
                ? 'fill-polen stroke-corteza'
                : 'fill-tarjeta stroke-borde-fuerte'
          return (
            <path
              key={i}
              d={hoja}
              transform={`translate(${x} ${alturaEn(x) - (arriba ? 2 : 0)}) rotate(${arriba ? -48 : 48})`}
              className={estilo}
              strokeWidth={1.4}
            />
          )
        })}
      </svg>
    </div>
  )
}
