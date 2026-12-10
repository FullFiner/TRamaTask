import { useId, useState } from 'react'

type Props = {
  etiqueta: string
  tipo?: 'text' | 'email' | 'password' | 'date'
  valor: string
  alCambiar: (valor: string) => void
  autoComplete?: string
  marcador?: string
  filas?: number
  maximo?: number
  fechaMaxima?: string
  ayuda?: string
}

const estiloCasilla =
  'w-full bg-fondo border border-borde rounded-lg px-3 py-2.5 text-texto placeholder:text-pendiente/70 outline-none focus:border-acento focus:ring-2 focus:ring-acento/30 transition'

export default function Campo({
  etiqueta,
  tipo = 'text',
  valor,
  alCambiar,
  autoComplete,
  marcador,
  filas,
  maximo,
  fechaMaxima,
  ayuda,
}: Props) {
  const id = useId()
  const [visible, setVisible] = useState(false)
  const esClave = tipo === 'password'
  const tipoReal = esClave && visible ? 'text' : tipo

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm text-texto/80">
        {etiqueta}
      </label>
      {filas ? (
        <textarea
          id={id}
          rows={filas}
          value={valor}
          onChange={(e) => alCambiar(e.target.value)}
          placeholder={marcador}
          maxLength={maximo}
          className={`${estiloCasilla} resize-none`}
        />
      ) : (
        <div className="relative">
          <input
            id={id}
            type={tipoReal}
            value={valor}
            onChange={(e) => alCambiar(e.target.value)}
            autoComplete={autoComplete}
            placeholder={marcador}
            maxLength={maximo}
            max={fechaMaxima}
            className={`${estiloCasilla} ${tipo === 'date' ? '[color-scheme:dark]' : ''}`}
          />
          {esClave && (
            <button
              type="button"
              onClick={() => setVisible(!visible)}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-pendiente hover:text-texto px-2 py-1 cursor-pointer"
            >
              {visible ? 'Ocultar' : 'Mostrar'}
            </button>
          )}
        </div>
      )}
      {ayuda && <p className="text-xs text-pendiente">{ayuda}</p>}
    </div>
  )
}
