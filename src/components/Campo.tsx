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
  'w-full bg-tarjeta border-[1.5px] rounded-control text-base text-texto placeholder:text-pendiente/80 outline-none focus-visible:outline-none transition-[border-color,box-shadow] duration-150 ease-[ease]'

const estiloNormal = 'border-borde-fuerte hover:border-texto focus:border-texto focus:shadow-[0_0_0_3px_var(--color-polen)]'
const estiloError = 'border-peligro focus:shadow-[0_0_0_3px_var(--color-polen)]'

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
      <label htmlFor={id} className="text-sm font-semibold">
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
          className={`${estiloCasilla} ${borde} px-3.5 py-2.5 resize-none`}
        />
      ) : (
        <div className="relative">
          {icono && (
            <span className={`absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none ${error ? 'text-peligro' : 'text-pendiente'}`}>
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
            className={`${estiloCasilla} ${borde} h-11 ${icono ? 'pl-10' : 'pl-3.5'} ${esClave ? 'pr-12' : 'pr-3.5'}`}
          />
          {esClave && (
            <button
              type="button"
              onClick={() => setVisible(!visible)}
              aria-label={visible ? 'Ocultar clave' : 'Mostrar clave'}
              aria-pressed={visible}
              className="presionable absolute right-1.5 inset-y-0 my-auto w-8 h-8 flex items-center justify-center rounded-full hover:bg-elevada"
            >
              <Icono icono={visible ? EyeOff : Eye} />
            </button>
          )}
        </div>
      )}
      {error ? (
        <p id={idMensaje} className="text-xs font-medium text-peligro flex items-center gap-1.5">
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
