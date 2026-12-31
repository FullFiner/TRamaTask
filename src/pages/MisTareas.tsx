import { Link } from 'react-router-dom'
import { useAuth } from '../features/auth/AuthContext'
import { listarMisTareas, type TareaPropia } from '../features/tareas/api'
import { agrupar, porFecha, type Plazo } from '../features/tareas/agenda'
import EtiquetaEstado from '../components/EtiquetaEstado'
import ErrorCarga from '../components/ErrorCarga'
import Esqueleto from '../components/Esqueleto'
import PilaAvatares from '../components/PilaAvatares'
import SimboloEstado from '../components/SimboloEstado'
import { useConsulta } from '../lib/useConsulta'
import { useEnVivo } from '../lib/enVivo'
import { textoPlazo } from '../lib/fechas'

const tallos: Record<Plazo, string> = {
  vencidas: 'bg-peligro',
  semana: 'bg-polen',
  adelante: 'bg-savia',
  sin_fecha: 'bg-borde-fuerte',
}

const tonosFecha: Record<Plazo, string> = {
  vencidas: 'text-peligro font-bold',
  semana: 'text-revision font-bold',
  adelante: '',
  sin_fecha: 'text-pendiente',
}

export default function MisTareas() {
  const { sesion } = useAuth()
  const miId = sesion?.user.id ?? ''
  const { datos, error, recargar, reintentar } = useConsulta(miId, () => listarMisTareas(miId))

  useEnVivo(
    `mis-tareas-${miId}`,
    [
      { tabla: 'tareas', evento: 'INSERT' },
      { tabla: 'tareas', evento: 'UPDATE' },
      { tabla: 'tareas', evento: 'DELETE' },
    ],
    recargar,
  )

  const grupos = agrupar(datos?.mias ?? [])
  const porRevisar = [...(datos?.porRevisar ?? [])].sort(porFecha)
  const vacio = datos !== null && datos.mias.length === 0

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-4 sm:pt-8 pb-32 sm:pb-20 flex flex-col gap-6 sm:gap-8">
      <header>
        <h1 className="text-3xl sm:text-4xl font-bold">Mis tareas</h1>
        <p className="mt-2 sm:mt-3 text-lg">Lo que te falta en todos tus proyectos.</p>
      </header>

      {!datos && error && <ErrorCarga titulo="No pudimos cargar tus tareas" texto={error} alReintentar={reintentar} />}
      {!datos && !error && <Carga />}

      {datos && (
        <div
          className={`grid grid-cols-[minmax(0,1fr)] gap-8 lg:gap-12 items-start animate-fundido ${porRevisar.length > 0 ? 'lg:grid-cols-[minmax(0,1fr)_22rem]' : ''}`}
        >
          <div className="flex flex-col gap-8 min-w-0 max-w-3xl">
            {vacio && (
              <div className="bg-tarjeta rounded-hoja-der p-7 sm:p-10 flex flex-col items-start gap-3">
                <SimboloEstado estado="lista" tamano={44} className="text-savia" />
                <h2 className="text-2xl font-bold">No tienes tareas pendientes</h2>
                <p>Cuando te asignen una en cualquier proyecto, aparecerá aquí.</p>
                <Link to="/perfil" className="enlace">
                  Ver mis proyectos
                </Link>
              </div>
            )}
            {grupos.map((g) => (
              <section key={g.plazo} aria-labelledby={`plazo-${g.plazo}`} className="flex flex-col gap-3">
                <h2 id={`plazo-${g.plazo}`} className="flex items-baseline gap-2.5 text-xl font-bold">
                  {g.nombre}
                  <span className="font-sans text-base font-medium text-pendiente tabular-nums">{g.tareas.length}</span>
                </h2>
                <div className="relative pl-5">
                  <span aria-hidden="true" className={`absolute left-0 inset-y-0 w-1.5 rounded-full ${tallos[g.plazo]}`} />
                  <ul className="flex flex-col gap-2">
                    {g.tareas.map((t) => (
                      <li key={t.id}>
                        <Tarjeta tarea={t} tono={tonosFecha[g.plazo]} />
                      </li>
                    ))}
                  </ul>
                </div>
              </section>
            ))}
          </div>

          {porRevisar.length > 0 && (
            <section
              aria-labelledby="por-revisar"
              className="max-lg:order-first min-w-0 bg-polen rounded-hoja-izq p-5 sm:p-6 flex flex-col gap-4 max-w-3xl"
            >
              <div>
                <h2 id="por-revisar" className="text-xl font-bold">
                  Te pidieron revisar
                </h2>
                <p className="text-sm">
                  {porRevisar.length === 1 ? 'Alguien espera tu opinión.' : `${porRevisar.length} tareas esperan tu opinión.`}
                </p>
              </div>
              <ul className="flex flex-col gap-2">
                {porRevisar.map((t) => (
                  <li key={t.id}>
                    <Tarjeta tarea={t} tono="" revision />
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}
    </main>
  )
}

function Tarjeta({ tarea, tono, revision = false }: { tarea: TareaPropia; tono: string; revision?: boolean }) {
  return (
    <Link
      to={`/proyecto/${tarea.proyecto.id}?tarea=${tarea.id}`}
      className="group presionable block bg-tarjeta rounded-hoja px-4 sm:px-5 py-3"
    >
      <span className="block font-bold wrap-anywhere transition-colors duration-150 group-hover:text-acento">{tarea.titulo}</span>
      <span className="block text-sm wrap-anywhere">
        {tarea.proyecto.nombre}
        {tarea.madre && `, en ${tarea.madre}`}
      </span>
      <span className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm">
        {revision ? <PilaAvatares usuarios={tarea.encargados} /> : <EtiquetaEstado estado={tarea.estado} />}
        <span className={tono}>{tarea.fecha_limite ? textoPlazo(tarea.fecha_limite) : 'Sin fecha'}</span>
      </span>
    </Link>
  )
}

function Carga() {
  return (
    <div role="status" className="flex flex-col gap-3 max-w-3xl">
      <span className="sr-only">Cargando tus tareas</span>
      <Esqueleto className="h-7 w-36" />
      {[0, 1, 2, 3].map((i) => (
        <Esqueleto key={i} className="h-24 ml-5 !rounded-hoja" />
      ))}
    </div>
  )
}
