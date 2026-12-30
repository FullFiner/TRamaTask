import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { unirseConCodigo, verInvitacion } from '../features/proyectos/api'
import Boton from '../components/Boton'
import Aviso from '../components/Aviso'
import Cargando from '../components/Cargando'
import { mensajeError } from '../lib/mensajeError'
import { puntoEn, ramaConica, trazoHoja, type Curva } from '../lib/ramas'
import type { InfoInvitacion } from '../types/db'

const RAMA: Curva = [
  { x: -20, y: 22 },
  { x: 380, y: 40 },
  { x: 620, y: 130 },
  { x: 1120, y: 66 },
]

const HOJAS = [
  { t: 0.2, giro: 58, largo: 70, color: 'fill-savia' },
  { t: 0.34, giro: -40, largo: 60, color: 'fill-savia' },
  { t: 0.66, giro: 48, largo: 66, color: 'fill-polen' },
  { t: 0.78, giro: -52, largo: 74, color: 'fill-savia' },
  { t: 0.9, giro: 44, largo: 56, color: 'fill-acento-vivo' },
  { t: 1, giro: -10, largo: 72, color: 'fill-savia' },
]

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
    <main className="relative min-h-[calc(100dvh-var(--alto-encabezado))] px-4 pb-12 flex flex-col items-center overflow-hidden">
      <svg viewBox="0 0 1200 180" preserveAspectRatio="xMidYMin slice" aria-hidden="true" className="absolute top-0 inset-x-0 w-full h-44 min-w-[900px] left-1/2 -translate-x-1/2">
        <path d={ramaConica(RAMA, 58, 12)} className="fill-corteza" />
        {HOJAS.map((h) => {
          const p = puntoEn(RAMA, h.t)
          return (
            <g key={h.t} transform={`translate(${p.x} ${p.y}) rotate(${h.giro})`}>
              <path d={trazoHoja(h.largo, h.largo * 0.56)} className={`hoja-viva ${h.color}`} style={{ transformOrigin: 'left center' }} />
            </g>
          )
        })}
      </svg>

      <div className="relative w-full max-w-md mt-20 origin-top animate-mecer">
        <span aria-hidden="true" className="block mx-auto w-2 h-20 bg-corteza" />
        <div className="bg-tarjeta rounded-hoja-der p-8 sm:p-10 flex flex-col items-start gap-6">
          {info === null ? (
            <>
              <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold">Esta invitación ya no sirve</h1>
                <p>El link no existe o el líder generó uno nuevo. Pídele el link actualizado.</p>
              </div>
              <Link to="/perfil" className="enlace">
                Ir a mis proyectos
              </Link>
            </>
          ) : info.ya_miembro ? (
            <>
              <div className="flex flex-col gap-1 min-w-0 max-w-full">
                <p>Ya eres miembro de</p>
                <h1 className="text-4xl font-bold break-words">{info.nombre}</h1>
              </div>
              <Boton tamano="grande" alHacerClic={() => navigate(`/proyecto/${info.proyecto_id}`, { replace: true })}>
                Ir al proyecto
              </Boton>
            </>
          ) : (
            <>
              <div className="flex flex-col gap-1 min-w-0 max-w-full">
                <p>Te invitaron a unirte a</p>
                <h1 className="text-4xl font-bold break-words">{info.nombre}</h1>
              </div>
              <p>Entrarás como agente: verás todo el mapa y podrás avanzar en las tareas que te asignen.</p>
              {error && <Aviso tipo="error" texto={error} />}
              <Boton tamano="grande" cargando={uniendo} alHacerClic={unirse}>
                Unirme
              </Boton>
            </>
          )}
        </div>
      </div>
    </main>
  )
}
