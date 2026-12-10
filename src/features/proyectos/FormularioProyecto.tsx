import { useState, type FormEvent } from 'react'
import Modal from '../../components/Modal'
import Campo from '../../components/Campo'
import Boton from '../../components/Boton'
import Aviso from '../../components/Aviso'
import { mensajeError } from '../../lib/mensajeError'

type Props = {
  abierto: boolean
  titulo: string
  textoBoton: string
  nombreInicial?: string
  descripcionInicial?: string
  alGuardar: (nombre: string, descripcion: string) => Promise<void>
  alCerrar: () => void
}

export default function FormularioProyecto(props: Props) {
  if (!props.abierto) return null
  return <Contenido {...props} />
}

function Contenido({
  titulo,
  textoBoton,
  nombreInicial = '',
  descripcionInicial = '',
  alGuardar,
  alCerrar,
}: Props) {
  const [nombre, setNombre] = useState(nombreInicial)
  const [descripcion, setDescripcion] = useState(descripcionInicial)
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  async function enviar(e: FormEvent) {
    e.preventDefault()
    if (!nombre.trim()) {
      setError('Ponle un nombre al proyecto.')
      return
    }
    setError('')
    setEnviando(true)
    try {
      await alGuardar(nombre, descripcion)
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
        {error && <Aviso tipo="error" texto={error} />}
        <div className="flex gap-3 justify-end">
          <Boton variante="secundario" anchoCompleto={false} alHacerClic={alCerrar}>
            Cancelar
          </Boton>
          <Boton tipo="submit" anchoCompleto={false} deshabilitado={enviando}>
            {enviando ? 'Guardando...' : textoBoton}
          </Boton>
        </div>
      </form>
    </Modal>
  )
}
