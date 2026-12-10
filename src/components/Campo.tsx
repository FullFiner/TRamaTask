import { useId, useState } from 'react'

type Props = {
  etiqueta: string
  tipo?: 'text' | 'email' | 'password'
  valor: string
  alCambiar: (valor: string) => void
  autoComplete?: string
}

export default function Campo({ etiqueta, tipo = 'text', valor, alCambiar, autoComplete }: Props) {
  const id = useId()
  const [visible, setVisible] = useState(false)
  const esClave = tipo === 'password'
  const tipoReal = esClave && visible ? 'text' : tipo

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm text-texto/80">
        {etiqueta}
      </label>
      <div className="relative">
        <input
          id={id}
          type={tipoReal}
          value={valor}
          onChange={(e) => alCambiar(e.target.value)}
          autoComplete={autoComplete}
          className="w-full bg-fondo border border-borde rounded-lg px-3 py-2.5 text-texto placeholder:text-pendiente outline-none focus:border-acento focus:ring-2 focus:ring-acento/30 transition"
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
    </div>
  )
}
