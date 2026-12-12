import { useState, type FormEvent } from 'react'
import Modal from '../../components/Modal'
import Campo from '../../components/Campo'
import Boton from '../../components/Boton'
import Aviso from '../../components/Aviso'
import SelectorUsuarios from './SelectorUsuarios'
import { mensajeError } from '../../lib/mensajeError'
import { formatearFecha } from '../../lib/fechas'
import type { UsuarioResumen } from '../../types/db'

export type ValoresTarea = {
  titulo: string
  descripcion: string
  fecha_limite: string
  encargados: string[]
}

type Props = {
  abierto: boolean
  titulo: string
  textoBoton: string
  contexto?: string
  advertencia?: string
  iniciales?: Partial<ValoresTarea>
  fechaMaxima: string | null
  fechaMinima?: string | null
  opcionesEncargados?: UsuarioResumen[]
  notaEncargados?: string
  alGuardar: (valores: ValoresTarea) => Promise<void>
  alCerrar: () => void
}

export default function FormularioTarea(props: Props) {
  if (!props.abierto) return null
  return <Contenido {...props} />
}

function Contenido({
  titulo,
  textoBoton,
  contexto,
  advertencia,
  iniciales,
  fechaMaxima,
  fechaMinima,
  opcionesEncargados,
  notaEncargados,
  alGuardar,
  alCerrar,
}: Props) {
  const [valores, setValores] = useState<ValoresTarea>({
    titulo: iniciales?.titulo ?? '',
    descripcion: iniciales?.descripcion ?? '',
    fecha_limite: iniciales?.fecha_limite ?? '',
    encargados: iniciales?.encargados ?? [],
  })
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  function cambiar<K extends keyof ValoresTarea>(clave: K, valor: ValoresTarea[K]) {
    setValores((v) => ({ ...v, [clave]: valor }))
  }

  async function enviar(e: FormEvent) {
    e.preventDefault()
    if (!valores.titulo.trim()) {
      setError('Ponle un título a la tarea.')
      return
    }
    if (fechaMaxima && valores.fecha_limite && valores.fecha_limite > fechaMaxima) {
      setError(`La fecha límite no puede ser posterior al ${formatearFecha(fechaMaxima)}.`)
      return
    }
    if (fechaMinima && valores.fecha_limite && valores.fecha_limite < fechaMinima) {
      setError(`Hay subtareas que vencen el ${formatearFecha(fechaMinima)}. La fecha no puede ser anterior.`)
      return
    }
    setError('')
    setEnviando(true)
    try {
      await alGuardar(valores)
    } catch (err) {
      setError(mensajeError(err))
      setEnviando(false)
    }
  }

  const ayudaFecha = [
    fechaMaxima ? `Máximo: ${formatearFecha(fechaMaxima)}.` : '',
    fechaMinima ? `Mínimo: ${formatearFecha(fechaMinima)} (por sus subtareas).` : '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <Modal titulo={titulo} abierto alCerrar={alCerrar}>
      <form onSubmit={enviar} className="flex flex-col gap-4">
        {contexto && <p className="text-xs text-pendiente -mt-2">{contexto}</p>}
        {advertencia && (
          <p className="text-xs border border-revision/35 bg-revision/10 text-revision rounded-control px-3 py-2">
            {advertencia}
          </p>
        )}
        <Campo etiqueta="Título" valor={valores.titulo} alCambiar={(v) => cambiar('titulo', v)} maximo={120} />
        <Campo
          etiqueta="¿Qué hay que hacer? (opcional)"
          valor={valores.descripcion}
          alCambiar={(v) => cambiar('descripcion', v)}
          filas={3}
          maximo={2000}
        />
        <div className="flex items-end gap-2">
          <div className="flex-1">
            <Campo
              etiqueta="Fecha límite (opcional)"
              tipo="date"
              valor={valores.fecha_limite}
              alCambiar={(v) => cambiar('fecha_limite', v)}
              fechaMaxima={fechaMaxima ?? undefined}
              ayuda={ayudaFecha || undefined}
            />
          </div>
          {valores.fecha_limite && (
            <button
              type="button"
              onClick={() => cambiar('fecha_limite', '')}
              className={`text-xs text-pendiente hover:text-texto transition-colors rounded px-1 cursor-pointer ${ayudaFecha ? 'mb-8' : 'mb-3'}`}
            >
              Quitar
            </button>
          )}
        </div>
        {opcionesEncargados && opcionesEncargados.length > 0 && (
          <div className="flex flex-col gap-1.5">
            <p className="text-sm font-medium text-texto/80">Encargados</p>
            {notaEncargados && <p className="text-xs text-pendiente">{notaEncargados}</p>}
            <SelectorUsuarios
              opciones={opcionesEncargados}
              elegidos={valores.encargados}
              alCambiar={(ids) => cambiar('encargados', ids)}
            />
          </div>
        )}
        {error && <Aviso tipo="error" texto={error} />}
        <div className="flex flex-col-reverse sm:flex-row gap-2 sm:gap-3 sm:justify-end">
          <Boton variante="secundario" anchoCompleto={false} alHacerClic={alCerrar}>
            Cancelar
          </Boton>
          <Boton tipo="submit" anchoCompleto={false} cargando={enviando}>
            {textoBoton}
          </Boton>
        </div>
      </form>
    </Modal>
  )
}
