import { useState } from 'react'
import Confirmar from '../../components/Confirmar'
import Boton from '../../components/Boton'
import { linkInvitacion, regenerarCodigo } from './api'

type Props = {
  idProyecto: string
  codigo: string | null
  alCambiar: (codigo: string) => void
}

export default function PanelInvitacion({ idProyecto, codigo, alCambiar }: Props) {
  const [copiado, setCopiado] = useState(false)
  const [confirmando, setConfirmando] = useState(false)
  const link = codigo ? linkInvitacion(codigo) : ''

  async function copiar() {
    if (!link) return
    await navigator.clipboard.writeText(link)
    setCopiado(true)
    setTimeout(() => setCopiado(false), 2000)
  }

  return (
    <section className="bg-tarjeta border border-borde rounded-2xl p-5 flex flex-col gap-3">
      <div>
        <h2 className="font-semibold">Invitar al proyecto</h2>
        <p className="text-sm text-pendiente">Comparte este link. Quien entre quedará como agente.</p>
      </div>
      <input
        readOnly
        value={link || 'Cargando...'}
        onFocus={(e) => e.target.select()}
        className="w-full bg-fondo border border-borde rounded-lg px-3 py-2 text-sm text-texto/90 outline-none"
      />
      <Boton alHacerClic={copiar} deshabilitado={!link}>
        {copiado ? '¡Copiado!' : 'Copiar link'}
      </Boton>
      <button
        type="button"
        onClick={() => setConfirmando(true)}
        className="text-xs text-pendiente hover:text-texto self-center cursor-pointer"
      >
        Generar un link nuevo
      </button>

      <Confirmar
        abierto={confirmando}
        titulo="¿Generar un link nuevo?"
        textoBoton="Generar"
        alCerrar={() => setConfirmando(false)}
        alConfirmar={async () => alCambiar(await regenerarCodigo(idProyecto))}
      >
        El link actual dejará de funcionar. Úsalo si se compartió con quien no debía. Los miembros actuales no se ven
        afectados.
      </Confirmar>
    </section>
  )
}
