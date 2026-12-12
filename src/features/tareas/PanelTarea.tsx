import { useCallback, useEffect, useState } from 'react'
import {
  AlignLeft,
  CalendarDays,
  CalendarX,
  ChevronRight,
  CircleCheck,
  CircleDashed,
  Eye,
  FileText,
  ListChecks,
  ListTree,
  Lock,
  MessagesSquare,
  Pencil,
  Plus,
  Trash2,
  UserMinus,
  Users,
  type LucideIcon,
} from 'lucide-react'
import Avances from './Avances'
import CajaRevision from './CajaRevision'
import PedirRevision from './PedirRevision'
import AnilloProgreso from '../../components/AnilloProgreso'
import Avatar from '../../components/Avatar'
import Aviso from '../../components/Aviso'
import Boton from '../../components/Boton'
import BotonIcono from '../../components/BotonIcono'
import Confirmar from '../../components/Confirmar'
import EtiquetaEstado from '../../components/EtiquetaEstado'
import Icono from '../../components/Icono'
import Modal from '../../components/Modal'
import Seccion from '../../components/Seccion'
import FormularioTarea from './FormularioTarea'
import SelectorUsuarios from './SelectorUsuarios'
import {
  ancestros,
  fechaMasTardiaDebajo,
  limiteFecha,
  cerradasHaciaArriba,
  porcentajeTarea,
  subtareasListas,
  textoReapertura,
  type Arbol,
} from './arbol'
import { asignarEncargados, borrarTarea, editarTarea, listarAvances, quitarEncargado } from './api'
import { colorEstado, ESTADOS, nombreEstado } from './estados'
import {
  candidatosEncargado,
  puedeBorrar,
  puedeCrearSubtarea,
  puedeEditar,
  puedeQuitarEncargados,
  type Yo,
} from './permisos'
import { estaVencida, formatearFecha } from '../../lib/fechas'
import { mensajeError } from '../../lib/mensajeError'
import { useEnVivo } from '../../lib/enVivo'
import { useToast } from '../../lib/toasts'
import type { Avance, EstadoTarea, Proyecto, Rol, TareaConEncargados, UsuarioResumen } from '../../types/db'

const iconoEstado: Record<EstadoTarea, LucideIcon> = {
  pendiente: CircleDashed,
  en_revision: Eye,
  lista: CircleCheck,
}

const avisoEstado: Record<EstadoTarea, string> = {
  pendiente: 'La tarea volvió a pendiente',
  en_revision: 'Revisión pedida',
  lista: 'Tarea marcada como lista',
}

type Props = {
  tarea: TareaConEncargados
  arbol: Arbol
  proyecto: Proyecto
  usuarios: Map<string, UsuarioResumen>
  roles: Map<string, Rol>
  yo: Yo
  alCambiar: () => Promise<void>
  alAbrirTarea: (id: string) => void
  alCrearSubtarea: (id: string) => void
  alAbrirUsuario: (id: string) => void
  alBorrada: () => void
}

export default function PanelTarea({
  tarea,
  arbol,
  proyecto,
  usuarios,
  roles,
  yo,
  alCambiar,
  alAbrirTarea,
  alCrearSubtarea,
  alAbrirUsuario,
  alBorrada,
}: Props) {
  const avisar = useToast()
  const [pestana, setPestana] = useState<'detalle' | 'avances'>('detalle')
  const [avances, setAvances] = useState<Avance[] | null>(null)
  const [editando, setEditando] = useState(false)
  const [borrando, setBorrando] = useState(false)
  const [agregando, setAgregando] = useState(false)
  const [nuevos, setNuevos] = useState<string[]>([])
  const [quitando, setQuitando] = useState<UsuarioResumen | null>(null)
  const [reabriendo, setReabriendo] = useState<EstadoTarea | null>(null)
  const [pidiendo, setPidiendo] = useState(false)
  const [error, setError] = useState('')
  const [ocupado, setOcupado] = useState(false)

  const editable = puedeEditar(yo, tarea)
  const camino = ancestros(arbol, tarea)
  const padre = camino.at(-1) ?? null
  const hijos = arbol.hijosDe.get(tarea.id) ?? []
  const encargados = tarea.encargados
    .map((id) => usuarios.get(id))
    .filter((u): u is UsuarioResumen => Boolean(u))
  const candidatos = candidatosEncargado(yo, arbol, tarea, [...usuarios.keys()])
    .map((id) => usuarios.get(id))
    .filter((u): u is UsuarioResumen => Boolean(u))
  const creador = tarea.creado_por ? usuarios.get(tarea.creado_por) : undefined
  const vencida = estaVencida(tarea.fecha_limite, tarea.estado)

  const recargarAvances = useCallback(async () => {
    setAvances(await listarAvances(tarea.id))
  }, [tarea.id])

  useEffect(() => {
    let activo = true
    listarAvances(tarea.id)
      .then((lista) => activo && setAvances(lista))
      .catch(() => activo && setAvances([]))
    return () => {
      activo = false
    }
  }, [tarea.id])

  useEnVivo(
    `avances-${tarea.id}`,
    [
      { tabla: 'avances', evento: 'INSERT', filtro: `tarea_id=eq.${tarea.id}` },
      { tabla: 'avances', evento: 'DELETE', acepta: (fila) => Boolean(avances?.some((a) => a.id === fila.id)) },
    ],
    recargarAvances,
  )

  async function ejecutar(accion: () => Promise<void>, exito?: string) {
    setError('')
    setOcupado(true)
    try {
      await accion()
      await alCambiar()
      if (exito) avisar(exito)
    } catch (e) {
      setError(mensajeError(e))
    } finally {
      setOcupado(false)
    }
  }

  const madresCerradas = cerradasHaciaArriba(arbol, padre)

  function cambiarEstado(estado: EstadoTarea) {
    if (estado === tarea.estado) return
    if (estado === 'en_revision') {
      setPidiendo(true)
      return
    }
    if (tarea.estado === 'lista' && madresCerradas.length > 0) {
      setReabriendo(estado)
      return
    }
    ejecutar(() => editarTarea(tarea.id, { estado }), avisoEstado[estado])
  }

  const indiceEstado = ESTADOS.indexOf(tarea.estado)
  const colorActual = colorEstado[tarea.estado]

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        {camino.length > 0 && (
          <nav aria-label="Ubicación" className="flex flex-wrap items-center gap-1 text-xs text-pendiente">
            <span className="truncate max-w-40">{proyecto.nombre}</span>
            {camino.map((a) => (
              <span key={a.id} className="flex items-center gap-1 min-w-0">
                <Icono icono={ChevronRight} tamano="chico" className="text-pendiente/60" />
                <button
                  type="button"
                  onClick={() => alAbrirTarea(a.id)}
                  className="truncate max-w-40 rounded hover:text-acento transition-colors cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-acento"
                >
                  {a.titulo}
                </button>
              </span>
            ))}
          </nav>
        )}

        <div className="flex items-start gap-2">
          <h2 className="flex-1 min-w-0 text-2xl font-semibold leading-tight break-words">{tarea.titulo}</h2>
          {(editable || puedeBorrar(yo, tarea)) && (
            <div className="flex items-center gap-0.5 -mr-1.5 -mt-0.5">
              {editable && <BotonIcono icono={Pencil} texto="Editar tarea" alHacerClic={() => setEditando(true)} />}
              {puedeBorrar(yo, tarea) && (
                <BotonIcono icono={Trash2} texto="Borrar tarea" variante="peligro" alHacerClic={() => setBorrando(true)} />
              )}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <EtiquetaEstado estado={tarea.estado} />
          {vencida && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-peligro/30 bg-peligro/10 px-2 py-0.5 text-xs font-medium text-peligro">
              <Icono icono={CalendarX} tamano="chico" />
              Vencida
            </span>
          )}
          {tarea.nivel === 0 && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-borde bg-elevada/60 pl-1 pr-2 py-0.5 text-xs font-medium tabular-nums">
              <AnilloProgreso porcentaje={porcentajeTarea(arbol, tarea)} tamano={16} grosor={3} />
              {porcentajeTarea(arbol, tarea)}% de avance
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <div
          role="radiogroup"
          aria-label="Estado de la tarea"
          className={`relative grid grid-cols-3 p-1 bg-fondo/60 border border-borde rounded-control ${editable ? '' : 'opacity-70'}`}
        >
          <span
            aria-hidden="true"
            className="absolute top-1 bottom-1 left-1 rounded-md border transition-[transform,background-color,border-color] duration-250 ease-suave"
            style={{
              width: 'calc((100% - 0.5rem) / 3)',
              transform: `translateX(${indiceEstado * 100}%)`,
              background: `${colorActual}1F`,
              borderColor: `${colorActual}59`,
            }}
          />
          {ESTADOS.map((estado) => {
            const activo = tarea.estado === estado
            return (
              <button
                key={estado}
                type="button"
                role="radio"
                aria-checked={activo}
                disabled={!editable || ocupado}
                onClick={() => cambiarEstado(estado)}
                style={activo ? { color: colorEstado[estado] } : undefined}
                className={`relative z-10 flex items-center justify-center gap-1.5 text-xs font-medium rounded-md py-2 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-acento ${activo ? '' : 'text-pendiente'} ${editable && !activo ? 'hover:text-texto cursor-pointer' : ''} ${!editable && !activo ? 'opacity-50' : ''} ${editable ? 'disabled:cursor-wait' : 'cursor-not-allowed'}`}
              >
                <Icono icono={iconoEstado[estado]} tamano="chico" />
                {nombreEstado[estado]}
              </button>
            )
          })}
        </div>
        {!editable && (
          <p className="flex items-center gap-1.5 text-xs text-pendiente -mt-1">
            <Icono icono={Lock} tamano="chico" />
            Solo el líder o los encargados pueden cambiar el estado.
          </p>
        )}
        {subtareasListas(arbol, tarea) && (
          <div className="border border-lista/35 bg-lista/10 rounded-tarjeta p-4 flex flex-col gap-3 animate-aparecer">
            <div className="flex gap-3">
              <span className="w-8 h-8 shrink-0 rounded-full bg-lista/15 text-lista flex items-center justify-center">
                <Icono icono={ListChecks} />
              </span>
              <div>
                <p className="text-sm font-semibold text-lista">Todas sus subtareas están listas</p>
                <p className="text-xs text-texto/70">
                  {editable ? '¿La marcas como lista?' : 'Falta que un encargado o el líder la marque como lista.'}
                </p>
              </div>
            </div>
            {editable && (
              <div className="flex gap-2">
                <Boton tamano="chico" icono={CircleCheck} deshabilitado={ocupado} alHacerClic={() => cambiarEstado('lista')}>
                  Marcar como lista
                </Boton>
                <Boton
                  tamano="chico"
                  variante="secundario"
                  icono={Eye}
                  deshabilitado={ocupado}
                  alHacerClic={() => cambiarEstado('en_revision')}
                >
                  Pedir revisión
                </Boton>
              </div>
            )}
          </div>
        )}
        {error && <Aviso tipo="error" texto={error} />}
        <CajaRevision
          tarea={tarea}
          yo={yo}
          usuarios={usuarios}
          madresCerradas={madresCerradas}
          alPedirDeNuevo={() => setPidiendo(true)}
          alCambiar={async () => {
            await alCambiar()
            await recargarAvances()
          }}
        />
      </div>

      <div role="tablist" aria-label="Secciones de la tarea" className="relative grid grid-cols-2 border-b border-borde -mb-2">
        {(['detalle', 'avances'] as const).map((p) => {
          const activa = pestana === p
          return (
            <button
              key={p}
              type="button"
              role="tab"
              aria-selected={activa}
              onClick={() => setPestana(p)}
              className={`flex items-center justify-center gap-2 py-2.5 text-sm font-medium transition-colors cursor-pointer outline-none focus-visible:bg-elevada/60 rounded-t-control ${activa ? 'text-texto' : 'text-pendiente hover:text-texto'}`}
            >
              <Icono icono={p === 'detalle' ? FileText : MessagesSquare} className={activa ? 'text-acento' : ''} />
              {p === 'detalle' ? 'Detalle' : 'Avances'}
              {p === 'avances' && avances && avances.length > 0 && (
                <span
                  className={`min-w-5 h-5 px-1.5 rounded-full text-[11px] tabular-nums flex items-center justify-center transition-colors ${activa ? 'bg-acento/15 text-acento' : 'bg-elevada text-pendiente'}`}
                >
                  {avances.length}
                </span>
              )}
            </button>
          )
        })}
        <span
          aria-hidden="true"
          className="absolute -bottom-px left-0 h-0.5 w-1/2 rounded-full bg-linear-to-r from-acento to-violeta transition-transform duration-250 ease-suave"
          style={{ transform: `translateX(${pestana === 'avances' ? 100 : 0}%)` }}
        />
      </div>

      {pestana === 'avances' && (
        <div key="avances" className="animate-aparecer">
          <Avances
            idTarea={tarea.id}
            avances={avances}
            usuarios={usuarios}
            miId={yo.id}
            puedeEscribir={editable}
            alCambiar={recargarAvances}
          />
        </div>
      )}

      {pestana === 'detalle' && (
        <div key="detalle" className="flex flex-col gap-6 animate-aparecer">
          <Seccion titulo="Qué hay que hacer" icono={AlignLeft}>
            {tarea.descripcion ? (
              <p className="text-sm text-texto/85 whitespace-pre-line break-words">{tarea.descripcion}</p>
            ) : (
              <p className="text-sm text-pendiente italic">Sin descripción.</p>
            )}
          </Seccion>

          <Seccion titulo="Fecha límite" icono={CalendarDays}>
            {tarea.fecha_limite ? (
              <p className={`text-sm ${vencida ? 'text-peligro font-medium' : ''}`}>
                {formatearFecha(tarea.fecha_limite)}
                {vencida && ' · Vencida'}
              </p>
            ) : (
              <p className="text-sm text-pendiente italic">Sin fecha.</p>
            )}
          </Seccion>

          <Seccion
            titulo="Encargados"
            icono={Users}
            cantidad={encargados.length}
            accion={
              candidatos.length > 0 ? (
                <Boton
                  variante="fantasma"
                  tamano="chico"
                  anchoCompleto={false}
                  icono={Plus}
                  alHacerClic={() => {
                    setNuevos([])
                    setAgregando(true)
                  }}
                >
                  Agregar
                </Boton>
              ) : null
            }
          >
            {encargados.length === 0 && <p className="text-sm text-pendiente italic">Nadie asignado todavía.</p>}
            <ul className="flex flex-col gap-0.5 -mx-2">
              {encargados.map((u) => (
                <li key={u.id} className="flex items-center gap-2 rounded-control pr-1 hover:bg-elevada/50 transition-colors">
                  <button
                    type="button"
                    onClick={() => alAbrirUsuario(u.id)}
                    className="flex items-center gap-3 flex-1 min-w-0 text-left px-2 py-1.5 rounded-control hover:text-acento transition-colors cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-acento"
                  >
                    <Avatar usuario={u} />
                    <span className="text-sm truncate">
                      {u.nombre_visible}
                      {u.id === yo.id && <span className="text-pendiente"> (tú)</span>}
                    </span>
                  </button>
                  {puedeQuitarEncargados(yo) && (
                    <BotonIcono
                      icono={UserMinus}
                      texto="Quitar encargado"
                      tamano="chico"
                      variante="peligro"
                      alHacerClic={() => setQuitando(u)}
                    />
                  )}
                </li>
              ))}
            </ul>
          </Seccion>

          {(hijos.length > 0 || puedeCrearSubtarea(yo, tarea)) && (
            <Seccion
              titulo="Subtareas"
              icono={ListTree}
              cantidad={hijos.length}
              accion={
                puedeCrearSubtarea(yo, tarea) ? (
                  <Boton
                    variante="fantasma"
                    tamano="chico"
                    anchoCompleto={false}
                    icono={Plus}
                    alHacerClic={() => alCrearSubtarea(tarea.id)}
                  >
                    Subtarea
                  </Boton>
                ) : null
              }
            >
              {hijos.length === 0 && <p className="text-sm text-pendiente italic">Sin subtareas.</p>}
              <ul className="flex flex-col gap-1">
                {hijos.map((h) => (
                  <li key={h.id}>
                    <button
                      type="button"
                      onClick={() => alAbrirTarea(h.id)}
                      className="group w-full flex items-center gap-2 text-left text-sm rounded-control border border-borde bg-tarjeta/60 px-3 py-2 hover:border-borde-fuerte hover:bg-elevada/60 transition cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-acento"
                    >
                      <span className="flex-1 truncate">{h.titulo}</span>
                      <EtiquetaEstado estado={h.estado} />
                      <Icono
                        icono={ChevronRight}
                        tamano="chico"
                        className="text-pendiente/60 transition-transform group-hover:translate-x-0.5"
                      />
                    </button>
                  </li>
                ))}
              </ul>
            </Seccion>
          )}

          <p className="text-xs text-pendiente border-t border-borde/70 pt-4">
            Creada {creador ? `por ${creador.nombre_visible} ` : ''}el {formatearFecha(tarea.creado_en.slice(0, 10))}
          </p>
        </div>
      )}

      <FormularioTarea
        abierto={editando}
        titulo="Editar tarea"
        textoBoton="Guardar"
        iniciales={{
          titulo: tarea.titulo,
          descripcion: tarea.descripcion ?? '',
          fecha_limite: tarea.fecha_limite ?? '',
        }}
        fechaMaxima={limiteFecha(arbol, proyecto, padre)}
        fechaMinima={fechaMasTardiaDebajo(arbol, tarea.id)}
        alCerrar={() => setEditando(false)}
        alGuardar={async (v) => {
          await editarTarea(tarea.id, {
            titulo: v.titulo.trim(),
            descripcion: v.descripcion.trim() || null,
            fecha_limite: v.fecha_limite || null,
          })
          await alCambiar()
          setEditando(false)
          avisar('Cambios guardados')
        }}
      />

      <Modal titulo="Agregar encargados" abierto={agregando} alCerrar={() => setAgregando(false)}>
        <div className="flex flex-col gap-4">
          {!yo.esLider && (
            <p className="text-xs text-pendiente">Puedes sumar a quienes son encargados de la tarea madre.</p>
          )}
          <SelectorUsuarios opciones={candidatos} elegidos={nuevos} alCambiar={setNuevos} />
          <div className="flex flex-col-reverse sm:flex-row gap-2 sm:gap-3 sm:justify-end">
            <Boton variante="secundario" anchoCompleto={false} alHacerClic={() => setAgregando(false)}>
              Cancelar
            </Boton>
            <Boton
              anchoCompleto={false}
              deshabilitado={nuevos.length === 0}
              cargando={ocupado}
              alHacerClic={async () => {
                await ejecutar(
                  () => asignarEncargados(tarea.id, nuevos),
                  nuevos.length === 1 ? 'Encargado agregado' : 'Encargados agregados',
                )
                setAgregando(false)
              }}
            >
              Agregar
            </Boton>
          </div>
        </div>
      </Modal>

      <Confirmar
        abierto={quitando !== null}
        titulo={`¿Quitar a ${quitando?.nombre_visible ?? ''}?`}
        textoBoton="Quitar"
        peligro
        alCerrar={() => setQuitando(null)}
        alConfirmar={async () => {
          if (!quitando) return
          await quitarEncargado(tarea.id, quitando.id)
          await alCambiar()
          avisar(`Se quitó a ${quitando.nombre_visible}`)
        }}
      >
        Dejará de ser encargado de esta tarea. Sus avances se mantienen.
      </Confirmar>

      <PedirRevision
        abierto={pidiendo}
        tarea={tarea}
        usuarios={usuarios}
        roles={roles}
        yo={yo}
        advertencia={
          tarea.estado === 'lista' && madresCerradas.length > 0
            ? `Esta tarea ya no estará lista, así que ${textoReapertura(madresCerradas)}`
            : undefined
        }
        alCerrar={() => setPidiendo(false)}
        alEnviar={async () => {
          await alCambiar()
          await recargarAvances()
          avisar('Revisión pedida')
        }}
      />

      <Confirmar
        abierto={reabriendo !== null}
        titulo="¿Reabrir esta tarea?"
        textoBoton="Reabrir"
        alCerrar={() => setReabriendo(null)}
        alConfirmar={async () => {
          if (!reabriendo) return
          await editarTarea(tarea.id, { estado: reabriendo })
          await alCambiar()
          avisar(avisoEstado[reabriendo])
        }}
      >
        {madresCerradas.length > 0 &&
          `Esta tarea ya no estará lista, así que ${textoReapertura(madresCerradas)} Quedará registrado en sus avances.`}
      </Confirmar>

      <Confirmar
        abierto={borrando}
        titulo="¿Borrar esta tarea?"
        textoBoton="Borrar"
        peligro
        alCerrar={() => setBorrando(false)}
        alConfirmar={async () => {
          await borrarTarea(tarea.id)
          alBorrada()
          await alCambiar()
          avisar('Tarea borrada')
        }}
      >
        {hijos.length > 0
          ? `También se borrarán sus ${hijos.length === 1 ? 'subtarea' : 'subtareas'} y todos sus avances. No se puede deshacer.`
          : 'Se borrarán también sus avances. No se puede deshacer.'}
      </Confirmar>
    </div>
  )
}

