import { useCallback, useEffect, useState } from 'react'
import { CalendarDays, CalendarX, ChevronRight, Lock, Pencil, Plus, Trash2, UserMinus } from 'lucide-react'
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
import AccionesModal from '../../components/AccionesModal'
import Seccion from '../../components/Seccion'
import SimboloEstado from '../../components/SimboloEstado'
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
import { ESTADOS, nombreEstado } from './estados'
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

const fondoEstado: Record<EstadoTarea, string> = {
  pendiente: 'bg-tarjeta',
  en_revision: 'bg-polen',
  lista: 'bg-savia',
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

  return (
    <div className="flex flex-col gap-7">
      <div className="flex flex-col gap-3">
        {camino.length > 0 && (
          <nav aria-label="Ubicación" className="flex flex-wrap items-center gap-1 text-sm">
            <span className="truncate max-w-40 text-pendiente">{proyecto.nombre}</span>
            {camino.map((a) => (
              <span key={a.id} className="flex items-center gap-1 min-w-0">
                <Icono icono={ChevronRight} tamano="chico" className="text-pendiente" />
                <button type="button" onClick={() => alAbrirTarea(a.id)} className="enlace truncate max-w-40">
                  {a.titulo}
                </button>
              </span>
            ))}
          </nav>
        )}

        <div className="flex items-start gap-2">
          <h2 className="flex-1 min-w-0 text-3xl font-bold break-words">{tarea.titulo}</h2>
          {(editable || puedeBorrar(yo, tarea)) && (
            <div className="flex items-center -mr-2">
              {editable && <BotonIcono icono={Pencil} texto="Editar tarea" lado="esquina-abajo" alHacerClic={() => setEditando(true)} />}
              {puedeBorrar(yo, tarea) && (
                <BotonIcono icono={Trash2} texto="Borrar tarea" lado="esquina-abajo" variante="peligro" alHacerClic={() => setBorrando(true)} />
              )}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-semibold">
          <span
            className={`inline-flex items-center gap-1.5 ${vencida ? 'bg-peligro text-tarjeta rounded-full px-3 h-7' : tarea.fecha_limite ? '' : 'text-pendiente font-normal'}`}
          >
            <Icono icono={vencida ? CalendarX : CalendarDays} tamano="chico" />
            {tarea.fecha_limite ? `${vencida ? 'Venció' : 'Vence'} el ${formatearFecha(tarea.fecha_limite)}` : 'Sin fecha límite'}
          </span>
          {tarea.nivel === 0 && (
            <span className="inline-flex items-center gap-2 tabular-nums">
              <AnilloProgreso porcentaje={porcentajeTarea(arbol, tarea)} tamano={18} grosor={4.5} />
              {porcentajeTarea(arbol, tarea)}% de avance
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <div
          role="radiogroup"
          aria-label="Estado de la tarea"
          className={`relative grid grid-cols-3 p-1 rounded-full bg-borde ${editable ? '' : 'opacity-75'}`}
        >
          <span
            aria-hidden="true"
            className={`absolute inset-y-1 left-1 rounded-full transition-[transform,background-color] duration-250 ease-mover ${fondoEstado[tarea.estado]}`}
            style={{ width: 'calc((100% - 0.5rem) / 3)', transform: `translateX(${indiceEstado * 100}%)` }}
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
                className={`relative z-10 flex items-center justify-center gap-1.5 h-10 text-sm font-bold rounded-full transition-[color,background-color] duration-200 ${activo && estado === 'lista' ? 'text-tarjeta [--trazo-hoja:var(--color-savia)]' : ''} ${editable && !activo ? 'hover:bg-tarjeta/50' : ''} ${editable ? 'disabled:cursor-wait' : 'cursor-not-allowed'}`}
              >
                <SimboloEstado estado={estado} />
                {nombreEstado[estado]}
              </button>
            )
          })}
        </div>
        {!editable && (
          <p className="flex items-center gap-1.5 text-sm text-pendiente -mt-1.5">
            <Icono icono={Lock} tamano="chico" />
            Solo el líder o los encargados pueden cambiar el estado.
          </p>
        )}
        {subtareasListas(arbol, tarea) && (
          <div className="bg-savia-clara rounded-hoja-der p-5 flex flex-col gap-3 animate-fundido">
            <div>
              <p className="font-bold">Todas sus subtareas están listas</p>
              <p className="text-sm">
                {editable ? '¿La marcas como lista?' : 'Falta que un encargado o el líder la marque como lista.'}
              </p>
            </div>
            {editable && (
              <div className="flex flex-wrap gap-2 [&>*]:flex-1 [&>*]:whitespace-nowrap">
                <Boton tamano="chico" deshabilitado={ocupado} alHacerClic={() => cambiarEstado('lista')}>
                  Marcar como lista
                </Boton>
                <Boton
                  tamano="chico"
                  variante="secundario"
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

      <div role="tablist" aria-label="Secciones de la tarea" className="relative grid grid-cols-2 border-b-2 border-borde -mb-2">
        {(['detalle', 'avances'] as const).map((p) => {
          const activa = pestana === p
          return (
            <button
              key={p}
              type="button"
              role="tab"
              aria-selected={activa}
              onClick={() => setPestana(p)}
              className={`flex items-center justify-center gap-2 h-11 font-bold rounded-control transition-colors duration-150 ${activa ? '' : 'text-pendiente hover:text-texto'}`}
            >
              {p === 'detalle' ? 'Detalle' : 'Avances'}
              {p === 'avances' && avances && avances.length > 0 && (
                <span className="text-sm font-medium tabular-nums">{avances.length}</span>
              )}
            </button>
          )
        })}
        <span
          aria-hidden="true"
          className="absolute -bottom-0.5 left-0 h-1 w-1/2 rounded-full bg-acento transition-transform duration-250 ease-mover"
          style={{ transform: `translateX(${pestana === 'avances' ? 100 : 0}%)` }}
        />
      </div>

      {pestana === 'avances' && (
        <div key="avances" className="animate-fundido">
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
        <div key="detalle" className="flex flex-col gap-7 animate-fundido">
          <Seccion titulo="Qué hay que hacer">
            {tarea.descripcion ? (
              <p className="whitespace-pre-line break-words">{tarea.descripcion}</p>
            ) : (
              <p className="text-pendiente">Sin descripción.</p>
            )}
          </Seccion>

          <Seccion
            titulo="Encargados"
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
            {encargados.length === 0 && <p className="text-pendiente">Nadie asignado todavía.</p>}
            <ul className="flex flex-col gap-1 -mx-2">
              {encargados.map((u) => (
                <li key={u.id} className="flex items-center gap-2 rounded-full pr-1 hover:bg-elevada transition-colors duration-150">
                  <button
                    type="button"
                    onClick={() => alAbrirUsuario(u.id)}
                    className="flex items-center gap-3 flex-1 min-w-0 text-left px-2 py-1.5 rounded-full"
                  >
                    <Avatar usuario={u} />
                    <span className="font-medium truncate">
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
              {hijos.length === 0 && <p className="text-pendiente">Sin subtareas.</p>}
              <ul className="flex flex-col gap-1.5">
                {hijos.map((h) => (
                  <li key={h.id}>
                    <button
                      type="button"
                      onClick={() => alAbrirTarea(h.id)}
                      className="presionable w-full flex items-center gap-3 text-left rounded-hoja bg-elevada hover:bg-borde px-4 py-2.5"
                    >
                      <span className="flex-1 truncate font-medium">{h.titulo}</span>
                      <EtiquetaEstado estado={h.estado} />
                    </button>
                  </li>
                ))}
              </ul>
            </Seccion>
          )}

          <p className="text-sm text-pendiente">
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
            <p>Puedes sumar a quienes son encargados de la tarea madre.</p>
          )}
          <SelectorUsuarios opciones={candidatos} elegidos={nuevos} alCambiar={setNuevos} />
          <AccionesModal>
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
          </AccionesModal>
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
