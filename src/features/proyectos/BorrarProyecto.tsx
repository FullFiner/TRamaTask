import { useState } from 'react'
import Modal from '../../components/Modal'
import Campo from '../../components/Campo'
import Boton from '../../components/Boton'
import Aviso from '../../components/Aviso'
import IconoModal from '../../components/IconoModal'
import { mensajeError } from '../../lib/mensajeError'

type Props = {
  abierto: boolean
  nombreProyecto: string
  alBorrar: () => Promise<void>
  alCerrar: () => void
}

export default function BorrarProyecto(props: Props) {
  if (!props.abierto) return null
  return <Contenido {...props} />
}

function Contenido({ nombreProyecto, alBorrar, alCerrar }: Props) {
  const [escrito, setEscrito] = useState('')
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)
  const coincide = escrito.trim() === nombreProyecto.trim()

  async function borrar() {
    if (!coincide) return
    setError('')
    setEnviando(true)
    try {
      await alBorrar()
    } catch (err) {
      setError(mensajeError(err))
      setEnviando(false)
    }
  }

  return (
    <Modal titulo="Borrar proyecto" abierto alCerrar={alCerrar} icono={<IconoModal peligro />}>
      <div className="flex flex-col gap-4">
        <div className="text-sm border border-peligro/35 bg-peligro/10 rounded-control px-3 py-3 flex flex-col gap-1">
          <p className="font-semibold text-peligro">Esto no se puede deshacer.</p>
          <p className="text-texto/80">Se borrarán todas las tareas, avances y miembros del proyecto.</p>
        </div>
        <p className="text-sm text-texto/80">
          Para confirmar, escribe el nombre del proyecto:{' '}
          <span className="font-semibold text-texto select-all">{nombreProyecto}</span>
        </p>
        <Campo etiqueta="Nombre del proyecto" valor={escrito} alCambiar={setEscrito} />
        {error && <Aviso tipo="error" texto={error} />}
        <div className="flex flex-col-reverse sm:flex-row gap-2 sm:gap-3 sm:justify-end">
          <Boton variante="secundario" anchoCompleto={false} alHacerClic={alCerrar}>
            Cancelar
          </Boton>
          <Boton variante="peligro" anchoCompleto={false} deshabilitado={!coincide} cargando={enviando} alHacerClic={borrar}>
            Borrar para siempre
          </Boton>
        </div>
      </div>
    </Modal>
  )
}
