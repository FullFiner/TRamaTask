import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowRight, LinkIcon, Unlink, UserRound } from 'lucide-react'
import { unirseConCodigo, verInvitacion } from '../features/proyectos/api'
import Boton from '../components/Boton'
import Aviso from '../components/Aviso'
import Cargando from '../components/Cargando'
import Icono from '../components/Icono'
import { SimboloLogo } from '../components/Logo'
import { mensajeError } from '../lib/mensajeError'
import type { InfoInvitacion } from '../types/db'

export default function Unirse() {
  const { codigo = '' } = useParams()
  const navigate = useNavigate()
  const [info, setInfo] = useState<InfoInvitacion | null | undefined>(undefined)
  const [error, setError] = useState('')
  const [uniendo, setUniendo] = useState(false)

  useEffect(() => {
    verInvitacion(codigo)
      .then(setInfo)
      .catch(() => setInfo(null))
  }, [codigo])

  async function unirse() {
    setError('')
    setUniendo(true)
    try {
      const idProyecto = await unirseConCodigo(codigo)
      navigate(`/proyecto/${idProyecto}`, { replace: true })
    } catch (e) {
      setError(mensajeError(e))
      setUniendo(false)
    }
  }

  if (info === undefined) return <Cargando bajoEncabezado />

  return (
    <main className="relative min-h-[calc(100dvh-var(--alto-encabezado))] px-4 py-12 flex items-center justify-center overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[520px] max-w-[120vw] rounded-full bg-radial from-acento/14 via-violeta/6 to-transparent blur-2xl"
      />
      <div className="relative w-full max-w-sm vidrio border border-borde rounded-panel p-6 sm:p-8 flex flex-col items-center gap-5 text-center shadow-nivel-3 animate-modal">
        {info === null ? (
          <>
            <span className="w-14 h-14 rounded-full bg-peligro/12 text-peligro ring-1 ring-peligro/30 flex items-center justify-center">
              <Icono icono={Unlink} tamano="grande" />
            </span>
            <div className="flex flex-col gap-2">
              <h1 className="text-2xl font-semibold">Invitación no válida</h1>
              <p className="text-sm text-pendiente">
                Este link no existe o el líder generó uno nuevo. Pídele el link actualizado.
              </p>
            </div>
            <Link
              to="/perfil"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-acento hover:underline rounded outline-none focus-visible:ring-2 focus-visible:ring-acento"
            >
              Ir a mis proyectos
              <Icono icono={ArrowRight} tamano="chico" />
            </Link>
          </>
        ) : info.ya_miembro ? (
          <>
            <SimboloLogo tamano={52} />
            <div className="flex flex-col gap-1">
              <p className="text-sm text-pendiente">Ya eres miembro de</p>
              <h1 className="text-3xl font-semibold break-words">{info.nombre}</h1>
            </div>
            <Boton icono={ArrowRight} alHacerClic={() => navigate(`/proyecto/${info.proyecto_id}`, { replace: true })}>
              Ir al proyecto
            </Boton>
          </>
        ) : (
          <>
            <SimboloLogo tamano={52} />
            <div className="flex flex-col gap-1">
              <p className="flex items-center justify-center gap-1.5 text-sm text-pendiente">
                <Icono icono={LinkIcon} tamano="chico" />
                Te invitaron a unirte a
              </p>
              <h1 className="text-3xl font-semibold break-words">{info.nombre}</h1>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-borde bg-elevada/60 px-2.5 py-1 text-xs font-medium text-texto/80">
              <Icono icono={UserRound} tamano="chico" className="text-pendiente" />
              Entrarás como agente
            </span>
            {error && <Aviso tipo="error" texto={error} />}
            <Boton icono={ArrowRight} cargando={uniendo} alHacerClic={unirse}>
              Unirme
            </Boton>
          </>
        )}
      </div>
    </main>
  )
}
