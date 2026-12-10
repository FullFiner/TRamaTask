import { useState, type ReactNode } from 'react'
import Modal from './Modal'
import Boton from './Boton'
import Aviso from './Aviso'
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
    <Modal titulo={titulo} abierto={abierto} alCerrar={cerrar}>
      <div className="flex flex-col gap-4">
        <div className="text-sm text-texto/80">{children}</div>
        {error && <Aviso tipo="error" texto={error} />}
        <div className="flex gap-3 justify-end">
          <Boton variante="secundario" anchoCompleto={false} alHacerClic={cerrar}>
            Cancelar
          </Boton>
          <Boton
            variante={peligro ? 'peligro' : 'primario'}
            anchoCompleto={false}
            deshabilitado={enviando}
            alHacerClic={confirmar}
          >
            {enviando ? 'Un momento...' : textoBoton}
          </Boton>
        </div>
      </div>
    </Modal>
  )
}
