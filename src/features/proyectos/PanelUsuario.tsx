import { useRef, useState } from 'react'
import { Leaf, Moon } from 'lucide-react'
import Avatar from '../../components/Avatar'
import Aviso from '../../components/Aviso'
import Boton from '../../components/Boton'
import Icono from '../../components/Icono'
import LanzarRamazo from '../ramazos/LanzarRamazo'
import RamazoVolando from '../ramazos/RamazoVolando'
import { centroDe, type Punto } from '../ramazos/vuelo'
import EtiquetaRol from './EtiquetaRol'
import { ancestros, type Arbol } from '../tareas/arbol'
import { colorEstado, ESTADOS, nombreEstado } from '../tareas/estados'
import { estaVencida, formatearFecha } from '../../lib/fechas'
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

type Vuelo = { emoji: string; desde: Punto; hasta: Punto }

export default function PanelUsuario({ usuario, rol, arbol, esYo, idProyecto, tareaOrigen, alAbrirTarea }: Props) {
  const foto = useRef<HTMLDivElement>(null)
  const [lanzando, setLanzando] = useState(false)
  const [vuelo, setVuelo] = useState<Vuelo | null>(null)
  const [exito, setExito] = useState('')

  const tareas = [...arbol.porId.values()].filter((t) => t.encargados.includes(usuario.id))
  const listas = tareas.filter((t) => t.estado === 'lista').length
  const vencidas = tareas.filter((t) => estaVencida(t.fecha_limite, t.estado)).length

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-4">
        <div ref={foto}>
          <Avatar usuario={usuario} tamano="grande" />
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="text-xl font-semibold truncate">
            {usuario.nombre_visible}
            {esYo && <span className="text-pendiente font-normal text-base"> (tú)</span>}
          </h2>
          {usuario.apodo && <p className="text-sm text-pendiente truncate">{usuario.nombre}</p>}
          {rol ? (
            <div className="mt-1">
              <EtiquetaRol rol={rol} />
            </div>
          ) : (
            <p className="text-xs text-pendiente mt-1">Ya no es miembro del proyecto</p>
          )}
        </div>
      </div>

      {!esYo && rol && (
        <div className="flex flex-col gap-2">
          {usuario.acepta_ramazos ? (
            <Boton variante="secundario" icono={Leaf} alHacerClic={() => setLanzando(true)}>
              Lanzarle un ramazo
            </Boton>
          ) : (
            <p className="flex items-start gap-2 text-sm text-pendiente border border-borde rounded-control px-3 py-2">
              <Icono icono={Moon} className="mt-0.5" />
              <span>{usuario.nombre_visible} está en modo tranquilo y no recibe ramazos.</span>
            </p>
          )}
          {exito && <Aviso tipo="exito" texto={exito} />}
        </div>
      )}

      <div className="grid grid-cols-3 gap-2">
        <Dato valor={tareas.length} texto={tareas.length === 1 ? 'tarea' : 'tareas'} />
        <Dato valor={listas} texto={listas === 1 ? 'lista' : 'listas'} color={colorEstado.lista} />
        <Dato valor={vencidas} texto={vencidas === 1 ? 'vencida' : 'vencidas'} color={vencidas > 0 ? '#FCA5A5' : undefined} />
      </div>

      {tareas.length === 0 && (
        <p className="text-sm text-pendiente italic">No es encargado de ninguna tarea en este proyecto.</p>
      )}

      {ESTADOS.map((estado) => {
        const grupo = tareas.filter((t) => t.estado === estado)
        if (grupo.length === 0) return null
        return (
          <section key={estado} className="flex flex-col gap-2">
            <h3 className="text-xs uppercase tracking-wider flex items-center gap-2" style={{ color: colorEstado[estado] }}>
              <span className="w-2 h-2 rounded-full" style={{ background: colorEstado[estado] }} />
              {nombreEstado[estado]} ({grupo.length})
            </h3>
            <ul className="flex flex-col gap-1">
              {grupo.map((t) => {
                const madre = ancestros(arbol, t).at(-1)
                const vencida = estaVencida(t.fecha_limite, t.estado)
                return (
                  <li key={t.id}>
                    <button
                      type="button"
                      onClick={() => alAbrirTarea(t.id)}
                      className="w-full text-left rounded-lg px-3 py-2 bg-tarjeta border border-borde hover:border-acento/60 cursor-pointer flex flex-col gap-0.5"
                    >
                      <span className="text-sm font-medium break-words">{t.titulo}</span>
                      <span className="text-xs text-pendiente flex gap-2 flex-wrap">
                        {madre && <span>En: {madre.titulo}</span>}
                        {t.fecha_limite && (
                          <span className={vencida ? 'text-red-300' : ''}>
                            {vencida ? 'Venció ' : 'Vence '}
                            {formatearFecha(t.fecha_limite)}
                          </span>
                        )}
                      </span>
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
        alLanzar={(r) => {
          const hasta = centroDe(foto.current)
          if (hasta) setVuelo({ emoji: r.emoji, desde: { x: window.innerWidth / 2, y: window.innerHeight / 2 }, hasta })
          setExito(`Le lanzaste un ${r.emoji} ${r.nombre} a ${usuario.nombre_visible}.`)
          setTimeout(() => setExito(''), 5000)
        }}
      />

      {vuelo && (
        <RamazoVolando
          emoji={vuelo.emoji}
          desde={vuelo.desde}
          hasta={vuelo.hasta}
          alTerminar={() => setVuelo(null)}
        />
      )}
    </div>
  )
}

function Dato({ valor, texto, color }: { valor: number; texto: string; color?: string }) {
  return (
    <div className="bg-tarjeta border border-borde rounded-xl p-3">
      <p className="text-xl font-semibold" style={color ? { color } : undefined}>
        {valor}
      </p>
      <p className="text-xs text-pendiente">{texto}</p>
    </div>
  )
}
