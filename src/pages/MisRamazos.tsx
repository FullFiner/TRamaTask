import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../features/auth/AuthContext'
import { useUsuario } from '../features/auth/UsuarioContext'
import { haceCuanto } from '../features/avisos/textos'
import { listarRamazosRecibidos, type RamazoRecibido } from '../features/ramazos/api'
import { buscarRamazo, conArticulo } from '../features/ramazos/catalogo'
import ImagenRamazo from '../features/ramazos/ImagenRamazo'
import LanzarRamazo from '../features/ramazos/LanzarRamazo'
import RamazoVolando from '../features/ramazos/RamazoVolando'
import { centroDe, type Punto } from '../features/ramazos/vuelo'
import Avatar from '../components/Avatar'
import Boton from '../components/Boton'
import ErrorCarga from '../components/ErrorCarga'
import Esqueleto from '../components/Esqueleto'
import Nota from '../components/Nota'
import { useConsulta } from '../lib/useConsulta'
import { useEnVivo } from '../lib/enVivo'
import { formatearMomento } from '../lib/fechas'
import { useToast } from '../lib/toasts'

const POR_TANDA = 24

export default function MisRamazos() {
  const { sesion } = useAuth()
  const { usuario } = useUsuario()
  const miId = sesion?.user.id ?? ''
  const [cantidad, setCantidad] = useState(POR_TANDA)
  const { datos, error, actualizando, recargar, reintentar } = useConsulta(`${miId}-${cantidad}`, () =>
    listarRamazosRecibidos(miId, cantidad),
  )

  useEnVivo(
    `mis-ramazos-${miId}`,
    [
      {
        tabla: 'notificaciones',
        evento: 'INSERT',
        filtro: `destinatario_id=eq.${miId}`,
        acepta: (fila) => fila.tipo === 'ramazo',
      },
    ],
    recargar,
  )

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-4 sm:pt-8 pb-32 sm:pb-20 flex flex-col gap-6 sm:gap-8">
      <header>
        <h1 className="text-3xl sm:text-4xl font-bold">Mis ramazos</h1>
        <p className="mt-2 sm:mt-3 text-lg">Todo lo que te ha lanzado tu grupo.</p>
      </header>

      {usuario && !usuario.acepta_ramazos && (
        <div className="max-w-xl">
          <Nota>Tienes el modo tranquilo activado, así que no te llegan ramazos nuevos. Puedes apagarlo en el menú de tu cuenta.</Nota>
        </div>
      )}

      {!datos && error && <ErrorCarga titulo="No pudimos cargar tus ramazos" texto={error} alReintentar={reintentar} />}
      {!datos && !error && (
        <div role="status" className="grid min-[820px]:grid-cols-2 gap-4">
          <span className="sr-only">Cargando tus ramazos</span>
          {[0, 1, 2, 3].map((i) => (
            <Esqueleto key={i} className="h-48 !rounded-hoja-der" />
          ))}
        </div>
      )}

      {datos?.ramazos.length === 0 && (
        <div className="bg-tarjeta rounded-hoja-der p-7 sm:p-10 flex flex-col sm:flex-row sm:items-center gap-6 max-w-3xl animate-fundido">
          <ImagenRamazo tipo="ramita" tamano="grande" decorativa />
          <div className="flex flex-col items-start gap-3">
            <h2 className="text-2xl font-bold">Todavía no te llega ninguno</h2>
            <p>
              Un ramazo es un cariñito, un empujón o una broma. Lanza el primero: abre un proyecto y toca a alguien de tu grupo.
            </p>
            <Link to="/perfil" className="enlace">
              Ver mis proyectos
            </Link>
          </div>
        </div>
      )}

      {datos && datos.ramazos.length > 0 && (
        <>
          <ul className="grid grid-cols-[minmax(0,1fr)] min-[820px]:grid-cols-[repeat(2,minmax(0,1fr))] gap-4 items-start animate-fundido">
            {datos.ramazos.map((r) => (
              <li key={r.id}>
                <Recibido ramazo={r} />
              </li>
            ))}
          </ul>
          {error && <ErrorCarga titulo="No pudimos cargar tus ramazos" texto={error} alReintentar={recargar} />}
          {datos.hayMas && !error && (
            <div className="flex justify-center">
              <Boton
                variante="secundario"
                anchoCompleto={false}
                cargando={actualizando}
                alHacerClic={() => setCantidad((c) => c + POR_TANDA)}
              >
                Ver más antiguos
              </Boton>
            </div>
          )}
        </>
      )}
    </main>
  )
}

function motivoSinDevolver({ de, proyecto }: RamazoRecibido) {
  if (!de || !proyecto || !proyecto.miembros.some((m) => m.usuario_id === de.id)) return 'Ya no comparten este proyecto.'
  if (!de.acepta_ramazos) return 'Está en modo tranquilo.'
  return null
}

function Recibido({ ramazo }: { ramazo: RamazoRecibido }) {
  const { de, tarea, proyecto } = ramazo
  const foto = useRef<HTMLDivElement>(null)
  const avisar = useToast()
  const [lanzando, setLanzando] = useState(false)
  const [vuelo, setVuelo] = useState<{ tipo: string; desde: Punto; hasta: Punto } | null>(null)
  const ficha = buscarRamazo(ramazo.tipo)
  const nombre = de?.nombre_visible ?? 'Alguien'
  const motivo = motivoSinDevolver(ramazo)

  return (
    <article className="group bg-tarjeta rounded-hoja-der p-5 sm:p-6 flex gap-4 sm:gap-5">
      <div className="shrink-0 self-start transition-transform duration-300 ease-rebote -rotate-6 group-hover:rotate-6">
        <ImagenRamazo tipo={ramazo.tipo} tamano="tarjeta" decorativa />
      </div>
      <div className="min-w-0 flex-1 flex flex-col items-start gap-3">
        <div className="flex items-center gap-2.5 max-w-full">
          <div ref={foto} className="rounded-full shrink-0">
            <Avatar usuario={de ?? undefined} nombre={nombre} />
          </div>
          <p className="min-w-0 leading-snug wrap-anywhere">
            <b>{nombre}</b> te lanzó {conArticulo(ficha)}
          </p>
        </div>

        <p className="max-w-full bg-polen-claro rounded-[4px_16px_16px_16px] px-4 py-2.5 whitespace-pre-line wrap-anywhere">
          {ramazo.mensaje ?? ficha?.texto ?? '¡Ramazo!'}
        </p>

        <p className="max-w-full text-sm wrap-anywhere">
          {tarea && proyecto && (
            <>
              Por{' '}
              <Link to={`/proyecto/${proyecto.id}?tarea=${tarea.id}`} className="enlace">
                {tarea.titulo}
              </Link>
              .{' '}
            </>
          )}
          <span className="text-pendiente">
            {proyecto && `${proyecto.nombre}, `}
            <time dateTime={ramazo.creado_en} title={formatearMomento(ramazo.creado_en)}>
              {haceCuanto(ramazo.creado_en)}
            </time>
          </span>
        </p>

        {motivo ? (
          <p className="text-sm text-pendiente">{motivo}</p>
        ) : (
          <Boton tamano="chico" anchoCompleto={false} alHacerClic={() => setLanzando(true)}>
            Devolver uno
          </Boton>
        )}
      </div>

      {de && proyecto && (
        <LanzarRamazo
          abierto={lanzando}
          para={de}
          idProyecto={proyecto.id}
          tarea={tarea}
          alCerrar={() => setLanzando(false)}
          alLanzar={(r, desde) => {
            const hasta = centroDe(foto.current)
            if (hasta) setVuelo({ tipo: r.tipo, desde: desde ?? { x: window.innerWidth / 2, y: window.innerHeight / 2 }, hasta })
            avisar(`Le lanzaste ${conArticulo(r)} a ${nombre}`)
          }}
        />
      )}
      {vuelo && (
        <RamazoVolando tipo={vuelo.tipo} desde={vuelo.desde} hasta={vuelo.hasta} blanco={foto} alTerminar={() => setVuelo(null)} />
      )}
    </article>
  )
}
