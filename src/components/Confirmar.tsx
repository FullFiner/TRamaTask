import { useState, type ReactNode } from 'react'
import Modal from './Modal'
import Boton from './Boton'
import Aviso from './Aviso'
import IconoModal from './IconoModal'
import { mensajeError } from '../lib/mensajeError'

type Props = {
  abierto: boolean
  titulo: string
  children: ReactNode
  textoBoton: string
  peligro?: boolean
  alConfirmar: () => Promise<void>
  alCerrar: () => void
}

export default function Confirmar({
  abierto,
  titulo,
  children,
  textoBoton,
  peligro = false,
  alConfirmar,
  alCerrar,
}: Props) {
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState('')

  function cerrar() {
    setError('')
    alCerrar()
  }

  async function confirmar() {
    setError('')
    setEnviando(true)
    try {
      await alConfirmar()
      cerrar()
    } catch (e) {
      setError(mensajeError(e))
    } finally {
      setEnviando(false)
    }
  }

  return (
    <Modal titulo={titulo} abierto={abierto} alCerrar={cerrar} icono={<IconoModal peligro={peligro} />}>
      <div className="flex flex-col gap-5">
        <div className="text-sm text-texto/80 sm:pl-13">{children}</div>
        {error && <Aviso tipo="error" texto={error} />}
        <div className="flex flex-col-reverse sm:flex-row gap-2 sm:gap-3 sm:justify-end">
          <Boton variante="secundario" anchoCompleto={false} alHacerClic={cerrar}>
            Cancelar
          </Boton>
          <Boton
            variante={peligro ? 'peligro' : 'primario'}
            anchoCompleto={false}
            cargando={enviando}
            alHacerClic={confirmar}
          >
            {textoBoton}
          </Boton>
        </div>
      </div>
    </Modal>
  )
}
