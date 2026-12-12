import { useState } from 'react'
import { Check, Copy, Link2, RefreshCw } from 'lucide-react'
import Confirmar from '../../components/Confirmar'
import Boton from '../../components/Boton'
import Icono from '../../components/Icono'
import { linkInvitacion, regenerarCodigo } from './api'
import { useToast } from '../../lib/toasts'

type Props = {
  idProyecto: string
  codigo: string | null
  alCambiar: (codigo: string) => void
}

export default function PanelInvitacion({ idProyecto, codigo, alCambiar }: Props) {
  const avisar = useToast()
  const [copiado, setCopiado] = useState(false)
  const [confirmando, setConfirmando] = useState(false)
  const link = codigo ? linkInvitacion(codigo) : ''

  async function copiar() {
    if (!link) return
    await navigator.clipboard.writeText(link)
    setCopiado(true)
    avisar('Link copiado')
    setTimeout(() => setCopiado(false), 2000)
  }

  return (
    <section className="relative overflow-hidden rounded-tarjeta border border-acento/25 bg-linear-to-br from-acento/12 via-tarjeta/60 to-violeta/8 p-4 flex flex-col gap-3 shadow-nivel-1">
      <div className="flex gap-3">
        <span className="w-9 h-9 shrink-0 rounded-full bg-acento/15 text-acento flex items-center justify-center">
          <Icono icono={Link2} />
        </span>
        <div>
          <h2 className="font-sans text-sm font-semibold">Invitar al proyecto</h2>
          <p className="text-xs text-pendiente">Comparte este link. Quien entre quedará como agente.</p>
        </div>
      </div>
      {link ? (
        <input
          readOnly
          value={link}
          aria-label="Link de invitación"
          onFocus={(e) => e.target.select()}
          className="w-full bg-fondo/70 border border-borde rounded-control px-3 py-2 text-sm text-texto/90 outline-none focus:border-acento/60 transition-colors"
        />
      ) : (
        <div className="h-9 rounded-control esqueleto" />
      )}
      <Boton icono={copiado ? Check : Copy} alHacerClic={copiar} deshabilitado={!link}>
        {copiado ? 'Copiado' : 'Copiar link'}
      </Boton>
      <button
        type="button"
        onClick={() => setConfirmando(true)}
        className="self-center flex items-center gap-1.5 text-xs text-pendiente hover:text-texto transition-colors rounded cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-acento"
      >
        <Icono icono={RefreshCw} tamano="chico" />
        Generar un link nuevo
      </button>

      <Confirmar
        abierto={confirmando}
        titulo="¿Generar un link nuevo?"
        textoBoton="Generar"
        alCerrar={() => setConfirmando(false)}
        alConfirmar={async () => {
          alCambiar(await regenerarCodigo(idProyecto))
          avisar('Link nuevo generado')
        }}
      >
        El link actual dejará de funcionar. Úsalo si se compartió con quien no debía. Los miembros actuales no se ven
        afectados.
      </Confirmar>
    </section>
  )
}
