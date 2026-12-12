import { useState, type FormEvent } from 'react'
import Modal from '../../components/Modal'
import Campo from '../../components/Campo'
import Boton from '../../components/Boton'
import Aviso from '../../components/Aviso'
import { mensajeError } from '../../lib/mensajeError'
import { formatearFecha } from '../../lib/fechas'

export type ValoresProyecto = {
  nombre: string
  descripcion: string
  fecha_limite: string
}

type Props = {
  abierto: boolean
  titulo: string
  textoBoton: string
  iniciales?: Partial<ValoresProyecto>
  fechaMinima?: string | null
  alGuardar: (valores: ValoresProyecto) => Promise<void>
  alCerrar: () => void
}

export default function FormularioProyecto(props: Props) {
  if (!props.abierto) return null
  return <Contenido {...props} />
}

function Contenido({ titulo, textoBoton, iniciales, fechaMinima, alGuardar, alCerrar }: Props) {
  const [nombre, setNombre] = useState(iniciales?.nombre ?? '')
  const [descripcion, setDescripcion] = useState(iniciales?.descripcion ?? '')
  const [fecha, setFecha] = useState(iniciales?.fecha_limite ?? '')
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  async function enviar(e: FormEvent) {
    e.preventDefault()
    if (!nombre.trim()) {
      setError('Ponle un nombre al proyecto.')
      return
    }
    if (fechaMinima && fecha && fecha < fechaMinima) {
      setError(`Hay tareas que vencen el ${formatearFecha(fechaMinima)}. La entrega no puede ser antes.`)
      return
    }
    setError('')
    setEnviando(true)
    try {
      await alGuardar({ nombre, descripcion, fecha_limite: fecha })
    } catch (err) {
      setError(mensajeError(err))
      setEnviando(false)
    }
  }

  return (
    <Modal titulo={titulo} abierto alCerrar={alCerrar}>
      <form onSubmit={enviar} className="flex flex-col gap-4">
        <Campo etiqueta="Nombre" valor={nombre} alCambiar={setNombre} maximo={80} marcador="Ej: Informe de Biología" />
        <Campo
          etiqueta="Descripción (opcional)"
          valor={descripcion}
          alCambiar={setDescripcion}
          filas={3}
          maximo={500}
          marcador="¿De qué se trata el trabajo?"
        />
        <div className="flex items-end gap-2">
          <div className="flex-1">
            <Campo
              etiqueta="Fecha de entrega (opcional)"
              tipo="date"
              valor={fecha}
              alCambiar={setFecha}
              ayuda={fechaMinima ? `Mínimo: ${formatearFecha(fechaMinima)} (por sus tareas).` : undefined}
            />
          </div>
          {fecha && (
            <button
              type="button"
              onClick={() => setFecha('')}
              className={`text-xs text-pendiente hover:text-texto transition-colors rounded px-1 cursor-pointer ${fechaMinima ? 'mb-8' : 'mb-3'}`}
            >
              Quitar
            </button>
          )}
        </div>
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
