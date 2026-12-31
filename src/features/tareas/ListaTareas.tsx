import { useEffect, useRef } from 'react'
import { CalendarDays, CalendarX, ChevronRight, ListTree, Plus } from 'lucide-react'
import {
  ancestros,
  porcentajeProyecto,
  porcentajeTarea,
  subtareasListas,
  type Arbol,
} from './arbol'
import Boton from '../../components/Boton'
import EtiquetaEstado from '../../components/EtiquetaEstado'
import Icono from '../../components/Icono'
import PilaAvatares from '../../components/PilaAvatares'
import { estaVencida, formatearFecha } from '../../lib/fechas'
import type { TareaConEncargados, UsuarioResumen } from '../../types/db'

type Props = {
  arbol: Arbol
  usuarios: Map<string, UsuarioResumen>
  esLider: boolean
  plegados: Set<string>
  seleccionada: string | null
  panelAbierto: boolean
  alPlegar: (id: string) => void
  alPlegarTodo: () => void
  alDesplegarTodo: () => void
  alAbrirTarea: (id: string) => void
  alCrearTarea: (idPadre: string | null) => void
}

export default function ListaTareas(props: Props) {
  const { arbol, esLider, plegados, seleccionada, panelAbierto, alPlegarTodo, alDesplegarTodo, alCrearTarea } = props
  const caja = useRef<HTMLDivElement>(null)
  const raices = arbol.hijosDe.get(null) ?? []
  const total = arbol.porId.size
  const madres = [...arbol.hijosDe.keys()].filter((id): id is string => id !== null)
  const todoPlegado = madres.length > 0 && madres.every((id) => plegados.has(id))
  const tareaElegida = seleccionada ? arbol.porId.get(seleccionada) : undefined
  const ruta = new Set(tareaElegida ? [tareaElegida, ...ancestros(arbol, tareaElegida)].map((t) => t.id) : [])

  useEffect(() => {
    if (!seleccionada) return
    caja.current?.querySelector(`[data-tarea="${CSS.escape(seleccionada)}"]`)?.scrollIntoView({ block: 'nearest' })
  }, [seleccionada])

  return (
    <div
      ref={caja}
      className={`absolute inset-x-0 bottom-0 top-[calc(var(--alto-encabezado)+3.25rem)] sm:top-(--alto-encabezado) overflow-y-auto overflow-x-hidden overscroll-contain ${panelAbierto ? 'min-[900px]:right-[420px]' : ''}`}
    >
      <main className="@container max-w-5xl mx-auto px-3 sm:px-4 pt-3 pb-[max(2.5rem,env(safe-area-inset-bottom,0px))] flex flex-col gap-4">
        {total === 0 ? (
          <div className="bg-tarjeta rounded-hoja-der p-7 sm:p-10 mt-2 flex flex-col items-start gap-4">
            <h2 className="text-2xl font-bold">Este tronco todavía no tiene ramas</h2>
            <p>{esLider ? 'Agrega la primera tarea y reparte el trabajo.' : 'El líder todavía no crea tareas.'}</p>
            {esLider && (
              <Boton icono={Plus} anchoCompleto={false} alHacerClic={() => alCrearTarea(null)}>
                Crear la primera tarea
              </Boton>
            )}
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-x-1 gap-y-2 px-1">
              <p>
                <b className="tabular-nums">{porcentajeProyecto(arbol)}% listo</b>, {total} {total === 1 ? 'tarea' : 'tareas'}
              </p>
              <div className="flex items-center gap-1 -mr-1">
                {madres.length > 0 && (
                  <Boton
                    variante="fantasma"
                    tamano="chico"
                    anchoCompleto={false}
                    alHacerClic={todoPlegado ? alDesplegarTodo : alPlegarTodo}
                  >
                    {todoPlegado ? 'Desplegar todo' : 'Plegar todo'}
                  </Boton>
                )}
                {esLider && (
                  <Boton icono={Plus} tamano="chico" anchoCompleto={false} alHacerClic={() => alCrearTarea(null)}>
                    Tarea
                  </Boton>
                )}
              </div>
            </div>
            <ul aria-label="Tareas del proyecto" className="flex flex-col gap-3">
              {raices.map((t) => (
                <li key={t.id} className="bg-tarjeta rounded-hoja-der p-1.5 sm:p-2">
                  <Rama {...props} tarea={t} ruta={ruta} />
                </li>
              ))}
            </ul>
          </>
        )}
      </main>
    </div>
  )
}

function Rama({ tarea, ruta, ...props }: Props & { tarea: TareaConEncargados; ruta: Set<string> }) {
  const { arbol, plegados, seleccionada, alPlegar } = props
  const hijos = arbol.hijosDe.get(tarea.id) ?? []
  const plegada = plegados.has(tarea.id)
  const elegida = seleccionada === tarea.id
  const grosor = tarea.nivel === 0 ? 4 : 3

  return (
    <>
      <div
        data-tarea={tarea.id}
        className={`flex items-start scroll-m-4 outline-solid -outline-offset-1 transition-[background-color,outline-color] duration-150 ${tarea.nivel === 0 ? 'rounded-[32px_8px_32px_8px]' : 'rounded-hoja'} ${elegida ? 'outline-3 outline-acento-vivo' : 'outline-3 outline-transparent hover:bg-elevada'}`}
      >
        {hijos.length > 0 ? (
          <button
            type="button"
            aria-expanded={!plegada}
            aria-label={`${plegada ? 'Mostrar' : 'Ocultar'} subtareas de ${tarea.titulo}`}
            onClick={() => alPlegar(tarea.id)}
            className="presionable shrink-0 w-11 h-12 flex items-center justify-center rounded-hoja hover:text-acento"
          >
            <Icono
              icono={ChevronRight}
              tamano="grande"
              className={`transition-transform duration-200 ease-suave ${plegada ? '' : 'rotate-90'}`}
            />
          </button>
        ) : (
          <span className={`shrink-0 ${tarea.nivel === 0 ? 'w-11' : 'w-4'}`} />
        )}
        <Contenido {...props} tarea={tarea} hijos={hijos} />
      </div>

      {hijos.length > 0 && !plegada && (
        <ul className="ml-5 pt-0.5 pb-1 animate-fundido">
          {hijos.map((h, i) => {
            const color = ruta.has(h.id) ? 'border-acento-vivo' : h.estado === 'lista' ? 'border-savia' : 'border-corteza'
            const sigueRuta = hijos.slice(i + 1).some((s) => ruta.has(s.id))
            return (
              <li key={h.id} className="relative pl-4 pt-0.5">
                {i < hijos.length - 1 && (
                  <span
                    aria-hidden="true"
                    className={`absolute inset-y-0 left-0 ${sigueRuta ? 'bg-acento-vivo' : 'bg-corteza'}`}
                    style={{ width: grosor }}
                  />
                )}
                <span
                  aria-hidden="true"
                  className={`absolute left-0 top-0 h-[26px] w-4 rounded-bl-[14px] ${color}`}
                  style={{ borderLeftWidth: grosor, borderBottomWidth: grosor }}
                />
                <Rama {...props} tarea={h} ruta={ruta} />
              </li>
            )
          })}
        </ul>
      )}
    </>
  )
}

function Contenido({ tarea, hijos, arbol, usuarios, alAbrirTarea }: Props & { tarea: TareaConEncargados; hijos: TareaConEncargados[] }) {
  const encargados = tarea.encargados.map((id) => usuarios.get(id)).filter((u): u is UsuarioResumen => Boolean(u))
  const vencida = estaVencida(tarea.fecha_limite, tarea.estado)
  const listos = hijos.filter((h) => h.estado === 'lista').length

  return (
    <button
      type="button"
      onClick={() => alAbrirTarea(tarea.id)}
      className="flex-1 min-w-0 rounded-hoja py-3 pr-3 text-left grid gap-x-4 gap-y-1.5 items-center @3xl:grid-cols-[minmax(0,1fr)_7rem_6.5rem_8.5rem]"
    >
      <span className="min-w-0 flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
        <span className={`wrap-anywhere min-w-0 ${tarea.nivel === 0 ? 'text-lg font-bold' : 'font-semibold'}`}>{tarea.titulo}</span>
        {hijos.length > 0 && (
          <span className="inline-flex items-center gap-1 text-xs text-pendiente tabular-nums whitespace-nowrap">
            <Icono icono={ListTree} tamano="mini" />
            {listos}/{hijos.length}
            {tarea.nivel === 0 && <b className="pl-1.5 text-texto">{porcentajeTarea(arbol, tarea)}%</b>}
          </span>
        )}
        {subtareasListas(arbol, tarea) && (
          <span className="rounded-full bg-savia text-tarjeta text-xs font-bold px-2.5 h-6 inline-flex items-center whitespace-nowrap">
            Subtareas listas
          </span>
        )}
      </span>
      <span className="flex flex-wrap items-center gap-x-4 gap-y-1.5 @3xl:contents">
        <EtiquetaEstado estado={tarea.estado} />
        <span className="flex items-center">
          {encargados.length > 0 ? (
            <PilaAvatares usuarios={encargados} />
          ) : (
            <span className="text-xs text-pendiente whitespace-nowrap">Sin encargado</span>
          )}
        </span>
        <span className="flex @3xl:justify-end">
          {tarea.fecha_limite ? (
            <span
              className={`inline-flex items-center gap-1.5 text-xs whitespace-nowrap ${vencida ? 'bg-peligro text-tarjeta font-bold rounded-full px-2.5 h-6' : ''}`}
            >
              <Icono icono={vencida ? CalendarX : CalendarDays} tamano="mini" />
              {vencida && <span className="sr-only">Venció el </span>}
              {formatearFecha(tarea.fecha_limite)}
            </span>
          ) : (
            <span className="hidden @3xl:inline text-xs text-pendiente">Sin fecha</span>
          )}
        </span>
      </span>
    </button>
  )
}
