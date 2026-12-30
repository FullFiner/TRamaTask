import { useRef, useState } from 'react'
import { Moon } from 'lucide-react'
import Avatar from '../../components/Avatar'
import Icono from '../../components/Icono'
import SimboloEstado from '../../components/SimboloEstado'
import ImagenRamazo from '../ramazos/ImagenRamazo'
import { conArticulo } from '../ramazos/catalogo'
import LanzarRamazo from '../ramazos/LanzarRamazo'
import RamazoVolando from '../ramazos/RamazoVolando'
import { centroDe, type Punto } from '../ramazos/vuelo'
import EtiquetaRol from './EtiquetaRol'
import { ancestros, type Arbol } from '../tareas/arbol'
import { ESTADOS, nombreEstado } from '../tareas/estados'
import { estaVencida, formatearFecha } from '../../lib/fechas'
import { useToast } from '../../lib/toasts'
import type { Rol, UsuarioResumen } from '../../types/db'

type Props = {
  usuario: UsuarioResumen
  rol: Rol | null
  arbol: Arbol
  esYo: boolean
  idProyecto: string
  tareaOrigen: { id: string; titulo: string } | null
  alAbrirTarea: (id: string) => void
}

type Vuelo = { tipo: string; desde: Punto; hasta: Punto }

const ASOMADOS = [
  { tipo: 'tomatazo', clases: 'right-17 -rotate-10 group-hover:-rotate-18' },
  { tipo: 'ramita', clases: 'right-4 rotate-8 group-hover:rotate-16' },
]

export default function PanelUsuario({ usuario, rol, arbol, esYo, idProyecto, tareaOrigen, alAbrirTarea }: Props) {
  const foto = useRef<HTMLDivElement>(null)
  const [lanzando, setLanzando] = useState(false)
  const [vuelo, setVuelo] = useState<Vuelo | null>(null)
  const avisar = useToast()

  const tareas = [...arbol.porId.values()].filter((t) => t.encargados.includes(usuario.id))
  const listas = tareas.filter((t) => t.estado === 'lista').length
  const vencidas = tareas.filter((t) => estaVencida(t.fecha_limite, t.estado)).length

  return (
    <div className="flex flex-col gap-7">
      <div className="flex items-center gap-5">
        <div ref={foto} className="rounded-full">
          <Avatar usuario={usuario} tamano="grande" />
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="text-2xl font-bold break-words">
            {usuario.nombre_visible}
            {esYo && <span className="font-sans font-normal text-base"> (tú)</span>}
          </h2>
          {usuario.apodo && <p className="truncate">{usuario.nombre}</p>}
          {rol ? <EtiquetaRol rol={rol} /> : <p className="text-sm text-pendiente">Ya no es miembro del proyecto</p>}
        </div>
      </div>

      {!esYo &&
        rol &&
        (usuario.acepta_ramazos ? (
          <button
            type="button"
            onClick={() => setLanzando(true)}
            className="group presionable relative w-full min-h-20 rounded-hoja-der bg-polen text-left pl-6 pr-33 py-3"
          >
            <span className="font-titulo text-xl font-bold">Lánzale un ramazo</span>
            {ASOMADOS.map((a) => (
              <span
                key={a.tipo}
                aria-hidden="true"
                className={`absolute inset-y-0 my-auto h-12 transition-transform duration-300 ease-rebote ${a.clases}`}
              >
                <ImagenRamazo tipo={a.tipo} tamano="chico" decorativa />
              </span>
            ))}
          </button>
        ) : (
          <p className="flex items-start gap-2.5 bg-elevada rounded-control px-4 py-3">
            <Icono icono={Moon} className="mt-1" />
            <span>{usuario.nombre_visible} está en modo tranquilo y no recibe ramazos.</span>
          </p>
        ))}

      <p className="text-lg">
        {tareas.length === 0 ? (
          'No es encargado de ninguna tarea en este proyecto.'
        ) : (
          <>
            Tiene <b>{tareas.length === 1 ? '1 tarea' : `${tareas.length} tareas`}</b>, <b>{listas}</b>{' '}
            {listas === 1 ? 'lista' : 'listas'} y{' '}
            <b className={vencidas > 0 ? 'text-peligro' : ''}>
              {vencidas} {vencidas === 1 ? 'vencida' : 'vencidas'}
            </b>
            .
          </>
        )}
      </p>

      {ESTADOS.map((estado) => {
        const grupo = tareas.filter((t) => t.estado === estado)
        if (grupo.length === 0) return null
        return (
          <section key={estado} className="flex flex-col gap-2">
            <h3 className="flex items-center gap-2 font-bold">
              <SimboloEstado estado={estado} tamano={18} className={estado === 'lista' ? 'text-savia' : ''} />
              {nombreEstado[estado]}
              <span className="text-sm font-medium text-pendiente tabular-nums">{grupo.length}</span>
            </h3>
            <ul className="flex flex-col gap-1.5">
              {grupo.map((t) => {
                const madre = ancestros(arbol, t).at(-1)
                const vencida = estaVencida(t.fecha_limite, t.estado)
                return (
                  <li key={t.id}>
                    <button
                      type="button"
                      onClick={() => alAbrirTarea(t.id)}
                      className="presionable w-full text-left rounded-hoja bg-elevada hover:bg-borde px-4 py-2.5 flex flex-col gap-0.5"
                    >
                      <span className="font-semibold break-words">{t.titulo}</span>
                      {(madre || t.fecha_limite) && (
                        <span className="text-sm flex gap-x-4 gap-y-0.5 flex-wrap">
                          {madre && <span className="truncate">En {madre.titulo}</span>}
                          {t.fecha_limite && (
                            <span className={vencida ? 'text-peligro font-bold' : ''}>
                              {vencida ? 'Venció' : 'Vence'} el {formatearFecha(t.fecha_limite)}
                            </span>
                          )}
                        </span>
                      )}
                    </button>
                  </li>
                )
              })}
            </ul>
          </section>
        )
      })}

      <LanzarRamazo
        abierto={lanzando}
        para={usuario}
        idProyecto={idProyecto}
        tarea={tareaOrigen}
        alCerrar={() => setLanzando(false)}
        alLanzar={(r, desde) => {
          const hasta = centroDe(foto.current)
          if (hasta) setVuelo({ tipo: r.tipo, desde: desde ?? { x: window.innerWidth / 2, y: window.innerHeight / 2 }, hasta })
          avisar(`Le lanzaste ${conArticulo(r)} a ${usuario.nombre_visible}`)
        }}
      />

      {vuelo && (
        <RamazoVolando
          tipo={vuelo.tipo}
          desde={vuelo.desde}
          hasta={vuelo.hasta}
          blanco={foto}
          alTerminar={() => setVuelo(null)}
        />
      )}
    </div>
  )
}
