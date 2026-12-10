import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../features/auth/AuthContext'
import MiPerfil from '../features/auth/MiPerfil'
import TarjetaProyecto from '../features/proyectos/TarjetaProyecto'
import FormularioProyecto, { type ValoresProyecto } from '../features/proyectos/FormularioProyecto'
import { crearProyecto, listarMisProyectos } from '../features/proyectos/api'
import Boton from '../components/Boton'
import Aviso from '../components/Aviso'
import { mensajeError } from '../lib/mensajeError'
import type { MiProyecto } from '../types/db'

export default function Perfil() {
  const { sesion } = useAuth()
  const navigate = useNavigate()
  const idUsuario = sesion?.user.id
  const [proyectos, setProyectos] = useState<MiProyecto[] | null>(null)
  const [error, setError] = useState('')
  const [creando, setCreando] = useState(false)

  useEffect(() => {
    if (!idUsuario) return
    let activo = true
    listarMisProyectos(idUsuario)
      .then((datos) => activo && setProyectos(datos))
      .catch((e) => activo && setError(mensajeError(e)))
    return () => {
      activo = false
    }
  }, [idUsuario])

  async function crear(valores: ValoresProyecto) {
    const id = await crearProyecto(valores)
    navigate(`/proyecto/${id}`)
  }

  const comoLider = proyectos?.filter((p) => p.rol === 'lider') ?? []
  const comoAgente = proyectos?.filter((p) => p.rol === 'agente') ?? []

  return (
    <main className="max-w-5xl mx-auto px-4 py-8 flex flex-col gap-8">
      <MiPerfil />

      <section className="flex flex-col gap-5">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-xl font-semibold">Mis proyectos</h2>
          <Boton anchoCompleto={false} alHacerClic={() => setCreando(true)}>
            + Nuevo proyecto
          </Boton>
        </div>

        {error && <Aviso tipo="error" texto={error} />}

        {proyectos === null && !error && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-36 rounded-2xl bg-tarjeta border border-borde animate-pulse" />
            ))}
          </div>
        )}

        {proyectos?.length === 0 && (
          <div className="border border-dashed border-borde rounded-2xl p-10 text-center flex flex-col items-center gap-3">
            <p className="text-lg font-medium">Todavía no tienes proyectos</p>
            <p className="text-sm text-pendiente max-w-sm">
              Crea uno para empezar a organizar tu trabajo en grupo, o pídele a tu líder el link de invitación.
            </p>
            <Boton anchoCompleto={false} alHacerClic={() => setCreando(true)}>
              Crear mi primer proyecto
            </Boton>
          </div>
        )}

        {comoLider.length > 0 && (
          <GrupoProyectos titulo="Como líder" items={comoLider} />
        )}
        {comoAgente.length > 0 && (
          <GrupoProyectos titulo="Como agente" items={comoAgente} />
        )}
      </section>

      <FormularioProyecto
        abierto={creando}
        titulo="Nuevo proyecto"
        textoBoton="Crear proyecto"
        alGuardar={crear}
        alCerrar={() => setCreando(false)}
      />
    </main>
  )
}

function GrupoProyectos({ titulo, items }: { titulo: string; items: MiProyecto[] }) {
  return (
    <div className="flex flex-col gap-3">
      <h3 className="text-sm uppercase tracking-wider text-pendiente">{titulo}</h3>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <TarjetaProyecto key={item.proyecto.id} item={item} />
        ))}
      </div>
    </div>
  )
}
