import { useId, useState } from 'react'
import { CircleAlert, Eye, EyeOff, type LucideIcon } from 'lucide-react'
import Icono from './Icono'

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
  error?: string
  icono?: LucideIcon
}

const estiloCasilla =
  'w-full bg-fondo/60 border rounded-control text-base sm:text-sm text-texto placeholder:text-pendiente/60 outline-none transition duration-150 ease-suave hover:border-borde-fuerte focus:bg-fondo focus:ring-4'

const estiloNormal = 'border-borde focus:border-acento focus:ring-acento/15'
const estiloError = 'border-peligro/70 hover:border-peligro focus:border-peligro focus:ring-peligro/15'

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
  error,
  icono,
}: Props) {
  const id = useId()
  const idMensaje = `${id}-mensaje`
  const [visible, setVisible] = useState(false)
  const esClave = tipo === 'password'
  const tipoReal = esClave && visible ? 'text' : tipo
  const borde = error ? estiloError : estiloNormal
  const mensaje = error || ayuda

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-texto/80">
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
          aria-invalid={error ? true : undefined}
          aria-describedby={mensaje ? idMensaje : undefined}
          className={`${estiloCasilla} ${borde} px-3 py-2.5 resize-none`}
        />
      ) : (
        <div className="relative group/campo">
          {icono && (
            <span
              className={`absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none transition-colors ${error ? 'text-peligro' : 'text-pendiente group-focus-within/campo:text-acento'}`}
            >
              <Icono icono={icono} />
            </span>
          )}
          <input
            id={id}
            type={tipoReal}
            value={valor}
            onChange={(e) => alCambiar(e.target.value)}
            autoComplete={autoComplete}
            placeholder={marcador}
            maxLength={maximo}
            max={fechaMaxima}
            aria-invalid={error ? true : undefined}
            aria-describedby={mensaje ? idMensaje : undefined}
            className={`${estiloCasilla} ${borde} h-10 ${icono ? 'pl-9' : 'pl-3'} ${esClave ? 'pr-10' : 'pr-3'} ${tipo === 'date' ? '[color-scheme:dark]' : ''}`}
          />
          {esClave && (
            <button
              type="button"
              onClick={() => setVisible(!visible)}
              aria-label={visible ? 'Ocultar clave' : 'Mostrar clave'}
              aria-pressed={visible}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 w-7 h-7 flex items-center justify-center rounded-md text-pendiente hover:text-texto hover:bg-elevada transition cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-acento"
            >
              <Icono icono={visible ? EyeOff : Eye} />
            </button>
          )}
        </div>
      )}
      {error ? (
        <p id={idMensaje} className="text-xs text-peligro flex items-center gap-1.5">
          <Icono icono={CircleAlert} tamano="chico" />
          {error}
        </p>
      ) : (
        ayuda && (
          <p id={idMensaje} className="text-xs text-pendiente">
            {ayuda}
          </p>
        )
      )}
    </div>
  )
}
