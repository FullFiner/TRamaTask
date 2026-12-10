import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { unirseConCodigo, verInvitacion } from '../features/proyectos/api'
import Boton from '../components/Boton'
import Aviso from '../components/Aviso'
import Cargando from '../components/Cargando'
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

  if (info === undefined) return <Cargando />

  return (
    <main className="px-4 py-16 flex justify-center">
      <div className="w-full max-w-sm bg-tarjeta border border-borde rounded-2xl p-6 sm:p-8 flex flex-col gap-5 text-center">
        {info === null ? (
          <>
            <h1 className="text-xl font-semibold">Invitación no válida</h1>
            <p className="text-sm text-pendiente">
              Este link no existe o el líder generó uno nuevo. Pídele el link actualizado.
            </p>
            <Link to="/perfil" className="text-acento text-sm hover:underline">
              Ir a mis proyectos
            </Link>
          </>
        ) : info.ya_miembro ? (
          <>
            <p className="text-sm text-pendiente">Ya eres miembro de</p>
            <h1 className="text-2xl font-bold break-words">{info.nombre}</h1>
            <Boton alHacerClic={() => navigate(`/proyecto/${info.proyecto_id}`, { replace: true })}>
              Ir al proyecto
            </Boton>
          </>
        ) : (
          <>
            <p className="text-sm text-pendiente">Te invitaron a unirte a</p>
            <h1 className="text-2xl font-bold break-words">{info.nombre}</h1>
            <p className="text-sm text-texto/70">Entrarás como agente.</p>
            {error && <Aviso tipo="error" texto={error} />}
            <Boton alHacerClic={unirse} deshabilitado={uniendo}>
              {uniendo ? 'Uniéndote...' : 'Unirme'}
            </Boton>
          </>
        )}
      </div>
    </main>
  )
}
