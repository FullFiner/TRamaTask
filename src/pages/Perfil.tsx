import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CalendarClock, CalendarX, Plus } from 'lucide-react'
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
import SimboloEstado from '../components/SimboloEstado'
import { mensajeError } from '../lib/mensajeError'
import { trazoHoja } from '../lib/ramas'
import type { MiProyecto } from '../types/db'

type Filtro = 'todos' | 'lider' | 'agente'

const formatoDia = new Intl.DateTimeFormat('es-CL', { weekday: 'long', day: 'numeric', month: 'long' })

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
  const buscador = useRef<HTMLInputElement>(null)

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

  useEffect(() => {
    function alTeclear(e: KeyboardEvent) {
      if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return
      const destino = e.target as HTMLElement | null
      if (destino?.closest('input, textarea, select, [contenteditable="true"]')) return
      if (!buscador.current) return
      e.preventDefault()
      buscador.current.focus()
    }
    window.addEventListener('keydown', alTeclear)
    return () => window.removeEventListener('keydown', alTeclear)
  }, [])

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
    <main className="overflow-x-clip max-w-6xl mx-auto px-4 sm:px-6 pt-4 sm:pt-8 pb-32 sm:pb-20 flex flex-col gap-6 sm:gap-10">
      <header>
        <p className="first-letter:uppercase">{fechaHoy}</p>
        <h1 className="text-3xl sm:text-4xl font-bold break-words">Hola, {usuario?.nombre_visible ?? ''}</h1>
        {!error && (
          <div className="mt-3 sm:mt-4 min-h-8 sm:min-h-9">
            {resumen && hayProyectos && <Resumen datos={resumen} />}
            {!proyectos && <Esqueleto className="h-8 w-full max-w-xl !rounded-full" />}
          </div>
        )}
      </header>

      <section aria-label="Mis proyectos" className="flex flex-col gap-6">
        {hayProyectos && (
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="sm:w-80">
              <Buscador ref={buscador} valor={busqueda} alCambiar={setBusqueda} atajo />
            </div>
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
          </div>
        )}

        {error && <Aviso tipo="error" texto={error} />}

        {proyectos?.length === 0 && <SinProyectos alCrear={() => setCreando(true)} />}

        {!error && proyectos?.length !== 0 && (
          <div>
            <div className="flex sm:justify-center">
              <Boton icono={Plus} tamano="grande" anchoCompleto={false} deshabilitado={!proyectos} alHacerClic={() => setCreando(true)}>
                Nuevo proyecto
              </Boton>
            </div>
            <Tronco>
              {proyectos === null &&
                [0, 1, 2].map((i) => (
                  <Colgada key={i} indice={i}>
                    <div className={`h-56 esqueleto rounded-hoja-der ${i % 2 === 0 ? 'sm:rounded-hoja-izq' : ''}`} />
                  </Colgada>
                ))}
              {visibles.map((item, i) => (
                <Colgada key={item.proyecto.id} indice={i}>
                  <TarjetaProyecto item={item} lado={i % 2 === 0 ? 'izq' : 'der'} />
                </Colgada>
              ))}
              {hayProyectos && visibles.length === 0 && (
                <li className="pl-12 sm:pl-0 sm:col-span-3 py-14 flex sm:justify-center">
                  <div className="bg-tarjeta rounded-hoja-der px-8 py-7 max-w-md flex flex-col items-start gap-4">
                    <p className="text-lg font-semibold">
                      {busqueda.trim() ? `Ningún proyecto coincide con «${busqueda.trim()}»` : 'No tienes proyectos con este rol'}
                    </p>
                    {busqueda.trim() && (
                      <Boton variante="secundario" tamano="chico" anchoCompleto={false} alHacerClic={() => setBusqueda('')}>
                        Limpiar búsqueda
                      </Boton>
                    )}
                  </div>
                </li>
              )}
            </Tronco>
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

function Resumen({ datos }: { datos: ReturnType<typeof resumenPersonal> }) {
  const { proyectos, pendientes, enRevision, vencenSemana, vencidas } = datos
  const donde = proyectos === 1 ? 'en tu proyecto' : `en tus ${proyectos} proyectos`
  const partes = [
    { clave: 'pendientes', cantidad: pendientes, texto: pendientes === 1 ? 'pendiente' : 'pendientes', fondo: 'bg-tarjeta', simbolo: <SimboloEstado estado="pendiente" /> },
    { clave: 'revision', cantidad: enRevision, texto: 'en revisión', fondo: 'bg-polen', simbolo: <SimboloEstado estado="en_revision" /> },
    { clave: 'semana', cantidad: vencenSemana, texto: 'para esta semana', fondo: 'bg-tarjeta', simbolo: <Icono icono={CalendarClock} /> },
    { clave: 'vencidas', cantidad: vencidas, texto: vencidas === 1 ? 'vencida' : 'vencidas', fondo: 'bg-peligro text-tarjeta', simbolo: <Icono icono={CalendarX} /> },
  ].filter((p) => p.cantidad > 0)

  if (partes.length === 0) return <p className="text-lg animate-fundido">No tienes tareas pendientes {donde}.</p>

  return (
    <p className="flex flex-wrap items-center gap-1.5 sm:gap-y-2 sm:text-lg animate-fundido">
      <span className="max-sm:sr-only">Tienes</span>
      {partes.map((p, i) => (
        <span key={p.clave} className="inline-flex items-center gap-1.5">
          {i > 0 && i === partes.length - 1 && <span className="max-sm:sr-only">y</span>}
          <Link
            to="/mis-tareas"
            className={`presionable inline-flex items-center gap-1.5 rounded-full px-2.5 sm:px-3 h-8 text-sm sm:text-lg leading-none font-semibold whitespace-nowrap hover:bg-corteza hover:text-tarjeta ${p.fondo}`}
          >
            {p.simbolo}
            {p.cantidad} {p.texto}
          </Link>
        </span>
      ))}
      <span className="max-sm:sr-only">{donde}.</span>
    </p>
  )
}

function Tronco({ children }: { children: ReactNode }) {
  return (
    <div className="relative">
      <span
        aria-hidden="true"
        className="absolute inset-y-0 left-2 sm:left-1/2 sm:-translate-x-1/2 w-5 sm:w-9 bg-corteza [clip-path:polygon(36%_0,64%_0,78%_60%,100%_100%,0_100%,24%_60%)]"
      />
      <ul className="relative pt-8 pb-10 flex flex-col gap-6 sm:grid sm:grid-cols-[minmax(0,1fr)_120px_minmax(0,1fr)] sm:gap-y-7 sm:gap-x-0">
        {children}
      </ul>
    </div>
  )
}

function Colgada({ indice, children }: { indice: number; children: ReactNode }) {
  const izquierda = indice % 2 === 0
  const estilo = { '--fila': `${indice + 1} / span 2`, animationDelay: `${Math.min(indice, 6) * 60}ms` } as CSSProperties

  return (
    <li
      style={estilo}
      className={`relative pl-12 sm:pl-0 animate-brotar origin-left sm:[grid-row:var(--fila)] ${izquierda ? 'sm:col-start-1 sm:origin-right' : 'sm:col-start-3'}`}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 64 40"
        preserveAspectRatio="none"
        className={`absolute top-10 left-3 w-10 h-7 sm:w-[68px] sm:h-10 fill-corteza ${izquierda ? 'sm:left-full sm:-ml-1 sm:-scale-x-100' : 'sm:left-auto sm:right-full sm:-mr-1'}`}
      >
        <path d="M0 40 C18 34 34 20 64 13 V7.5 C34 10 14 12 0 14 Z" />
      </svg>
      {children}
    </li>
  )
}

const HOJAS_VACIO = [
  { x: 92, y: 118, giro: 200, largo: 58, color: 'fill-savia' },
  { x: 108, y: 88, giro: -24, largo: 64, color: 'fill-savia' },
  { x: 100, y: 54, giro: -92, largo: 46, color: 'fill-acento-vivo' },
]

function SinProyectos({ alCrear }: { alCrear: () => void }) {
  return (
    <div className="bg-tarjeta rounded-hoja-der px-6 py-10 sm:p-12 flex flex-col sm:flex-row items-center gap-8 sm:gap-12">
      <svg viewBox="0 0 200 200" aria-hidden="true" className="w-44 shrink-0">
        <path d="M89 200 C96 150 98 100 96 54 H104 C108 100 108 150 119 200 Z" className="fill-corteza" />
        {HOJAS_VACIO.map((h, i) => (
          <g key={h.giro} transform={`translate(${h.x} ${h.y}) rotate(${h.giro})`}>
            <path
              d={trazoHoja(h.largo, h.largo * 0.58)}
              className={`animate-brotar ${h.color}`}
              style={{ transformBox: 'fill-box', transformOrigin: 'left center', animationDelay: `${150 + i * 110}ms` }}
            />
          </g>
        ))}
      </svg>
      <div className="flex flex-col items-start gap-4 max-w-md">
        <h2 className="text-3xl font-bold">Planta tu primer proyecto</h2>
        <p className="text-lg">Ponle nombre, invita a tu grupo y repartan las tareas en ramas.</p>
        <Boton icono={Plus} tamano="grande" anchoCompleto={false} alHacerClic={alCrear}>
          Crear mi primer proyecto
        </Boton>
        <p className="text-sm">¿Te invitaron? Abre el link que te mandó tu líder.</p>
      </div>
    </div>
  )
}
