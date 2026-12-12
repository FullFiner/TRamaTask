import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CalendarClock, CircleDashed, Eye, FolderKanban, Plus, SearchX, type LucideIcon } from 'lucide-react'
import { useAuth } from '../features/auth/AuthContext'
import { useUsuario } from '../features/auth/UsuarioContext'
import TarjetaProyecto from '../features/proyectos/TarjetaProyecto'
import FormularioProyecto, { type ValoresProyecto } from '../features/proyectos/FormularioProyecto'
import { crearProyecto, listarMisProyectos } from '../features/proyectos/api'
import { coincide, resumenPersonal } from '../features/proyectos/resumen'
import { useBusqueda } from '../features/proyectos/busqueda'
import Boton from '../components/Boton'
import Aviso from '../components/Aviso'
import Buscador from '../components/Buscador'
import ControlSegmentado from '../components/ControlSegmentado'
import Esqueleto from '../components/Esqueleto'
import Icono from '../components/Icono'
import NumeroAnimado from '../components/NumeroAnimado'
import { SimboloLogo } from '../components/Logo'
import { mensajeError } from '../lib/mensajeError'
import type { MiProyecto } from '../types/db'

type Filtro = 'todos' | 'lider' | 'agente'

const formatoDia = new Intl.DateTimeFormat('es-CL', { weekday: 'long', day: 'numeric', month: 'long' })

const tonosDato = {
  acento: 'bg-acento/12 text-acento',
  pendiente: 'bg-pendiente/12 text-pendiente',
  revision: 'bg-revision/12 text-revision',
  violeta: 'bg-violeta/12 text-violeta',
}

export default function Perfil() {
  const { sesion } = useAuth()
  const { usuario } = useUsuario()
  const navigate = useNavigate()
  const idUsuario = sesion?.user.id
  const [proyectos, setProyectos] = useState<MiProyecto[] | null>(null)
  const [error, setError] = useState('')
  const [creando, setCreando] = useState(false)
  const [filtro, setFiltro] = useState<Filtro>('todos')
  const [busqueda, setBusqueda] = useBusqueda()
  const [fechaHoy] = useState(() => formatoDia.format(new Date()))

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

  const resumen = useMemo(
    () => (proyectos && idUsuario ? resumenPersonal(proyectos, idUsuario) : null),
    [proyectos, idUsuario],
  )
  const encontrados = useMemo(
    () =>
      (proyectos ?? []).filter(
        (p) => !busqueda.trim() || coincide(p.proyecto.nombre, busqueda) || coincide(p.proyecto.descripcion, busqueda),
      ),
    [proyectos, busqueda],
  )
  const visibles = encontrados.filter((p) => filtro === 'todos' || p.rol === filtro)
  const hayProyectos = (proyectos?.length ?? 0) > 0

  return (
    <main className="max-w-5xl mx-auto px-4 py-8 sm:py-10 flex flex-col gap-8">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 animate-entrar">
        <div className="min-w-0">
          <p className="text-sm text-pendiente first-letter:uppercase">{fechaHoy}</p>
          <h1 className="text-3xl font-semibold tracking-tight truncate">
            Hola, {usuario?.nombre_visible ?? ''}
          </h1>
        </div>
        <Boton icono={Plus} anchoCompleto={false} alHacerClic={() => setCreando(true)}>
          Nuevo proyecto
        </Boton>
      </header>

      {!error && (
        <section aria-label="Resumen" className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {resumen ? (
            <>
              <TarjetaDato icono={FolderKanban} tono="acento" valor={resumen.proyectos} etiqueta={resumen.proyectos === 1 ? 'Proyecto activo' : 'Proyectos activos'} orden={0} />
              <TarjetaDato icono={CircleDashed} tono="pendiente" valor={resumen.pendientes} etiqueta="Mis tareas pendientes" orden={1} />
              <TarjetaDato icono={Eye} tono="revision" valor={resumen.enRevision} etiqueta="Mis tareas en revisión" orden={2} />
              <TarjetaDato
                icono={CalendarClock}
                tono="violeta"
                valor={resumen.vencenSemana}
                etiqueta="Vencen esta semana"
                detalle={resumen.vencidas > 0 ? `y ${resumen.vencidas} ${resumen.vencidas === 1 ? 'vencida' : 'vencidas'}` : undefined}
                orden={3}
              />
            </>
          ) : (
            [0, 1, 2, 3].map((i) => (
              <div key={i} className="bg-tarjeta border border-borde rounded-tarjeta p-4 flex flex-col gap-3">
                <Esqueleto className="w-9 h-9 rounded-control" />
                <Esqueleto className="h-6 w-10" />
                <Esqueleto className="h-3 w-24" />
              </div>
            ))
          )}
        </section>
      )}

      <section className="flex flex-col gap-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-xl font-semibold">Mis proyectos</h2>
          {hayProyectos && (
            <ControlSegmentado
              etiqueta="Filtrar por rol"
              valor={filtro}
              alCambiar={setFiltro}
              opciones={[
                { valor: 'todos', etiqueta: 'Todos', cantidad: encontrados.length },
                { valor: 'lider', etiqueta: 'Como líder', cantidad: encontrados.filter((p) => p.rol === 'lider').length },
                { valor: 'agente', etiqueta: 'Como agente', cantidad: encontrados.filter((p) => p.rol === 'agente').length },
              ]}
            />
          )}
        </div>

        {hayProyectos && (
          <div className="sm:hidden">
            <Buscador valor={busqueda} alCambiar={setBusqueda} />
          </div>
        )}

        {error && <Aviso tipo="error" texto={error} />}

        {proyectos === null && !error && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="bg-tarjeta border border-borde rounded-tarjeta p-5 flex flex-col gap-4">
                <div className="flex justify-between gap-3">
                  <Esqueleto className="h-5 w-2/3" />
                  <Esqueleto className="h-5 w-14 rounded-full" />
                </div>
                <div className="flex flex-col gap-2">
                  <Esqueleto className="h-3 w-full" />
                  <Esqueleto className="h-3 w-4/5" />
                </div>
                <Esqueleto className="h-1.5 w-full rounded-full" />
                <div className="flex justify-between">
                  <Esqueleto className="h-7 w-20 rounded-full" />
                  <Esqueleto className="h-4 w-24" />
                </div>
              </div>
            ))}
          </div>
        )}

        {proyectos?.length === 0 && <SinProyectos alCrear={() => setCreando(true)} />}

        {hayProyectos && visibles.length === 0 && (
          <div className="border border-dashed border-borde rounded-tarjeta px-6 py-10 flex flex-col items-center text-center gap-3">
            <span className="w-12 h-12 rounded-full bg-elevada border border-borde text-pendiente flex items-center justify-center">
              <Icono icono={SearchX} tamano="grande" />
            </span>
            <p className="font-medium">
              {busqueda.trim() ? `No hay proyectos que coincidan con «${busqueda.trim()}»` : 'No tienes proyectos con este rol'}
            </p>
            {busqueda.trim() && (
              <Boton variante="secundario" tamano="chico" anchoCompleto={false} alHacerClic={() => setBusqueda('')}>
                Limpiar búsqueda
              </Boton>
            )}
          </div>
        )}

        {visibles.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visibles.map((item, i) => (
              <div
                key={item.proyecto.id}
                className="animate-entrar"
                style={{ animationDelay: `${Math.min(i, 8) * 45}ms`, animationFillMode: 'both' }}
              >
                <TarjetaProyecto item={item} />
              </div>
            ))}
          </div>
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

function TarjetaDato({
  icono,
  tono,
  valor,
  etiqueta,
  detalle,
  orden,
}: {
  icono: LucideIcon
  tono: keyof typeof tonosDato
  valor: number
  etiqueta: string
  detalle?: string
  orden: number
}) {
  return (
    <div
      className="bg-tarjeta border border-borde rounded-tarjeta p-4 shadow-nivel-1 flex flex-col gap-3 animate-entrar"
      style={{ animationDelay: `${orden * 50}ms`, animationFillMode: 'both' }}
    >
      <span className={`w-9 h-9 rounded-control flex items-center justify-center ${tonosDato[tono]}`}>
        <Icono icono={icono} tamano="grande" />
      </span>
      <div>
        <p className="font-titulo text-2xl font-semibold leading-none">
          <NumeroAnimado valor={valor} />
        </p>
        <p className="text-xs text-pendiente mt-1.5">
          {etiqueta}
          {detalle && <span className="text-peligro"> {detalle}</span>}
        </p>
      </div>
    </div>
  )
}

function SinProyectos({ alCrear }: { alCrear: () => void }) {
  return (
    <div className="relative overflow-hidden border border-dashed border-borde rounded-panel px-6 py-12 flex flex-col items-center text-center gap-4">
      <div className="absolute inset-0 bg-[radial-gradient(var(--color-borde)_1px,transparent_1px)] bg-[size:20px_20px] opacity-50 [mask-image:radial-gradient(circle_at_center,black,transparent_70%)]" />
      <div className="relative w-24 h-24 rounded-full border border-dashed border-borde-fuerte flex items-center justify-center">
        <span className="absolute inset-3 rounded-full bg-acento/10 blur-md" />
        <SimboloLogo tamano={48} />
        <span className="absolute -right-1 bottom-2 w-8 h-8 rounded-full bg-linear-to-br from-acento to-violeta text-fondo flex items-center justify-center shadow-brillo">
          <Icono icono={Plus} className="stroke-[2.5]" />
        </span>
      </div>
      <div className="relative flex flex-col gap-1.5">
        <p className="font-titulo text-xl font-semibold">Todavía no tienes proyectos</p>
        <p className="text-sm text-pendiente max-w-sm">
          Crea el primero para empezar a organizar tu trabajo en grupo como un mapa.
        </p>
      </div>
      <div className="relative">
        <Boton icono={Plus} anchoCompleto={false} alHacerClic={alCrear}>
          Crear mi primer proyecto
        </Boton>
      </div>
      <p className="relative text-xs text-pendiente">¿Te invitaron? Abre el link que te mandó tu líder.</p>
    </div>
  )
}
