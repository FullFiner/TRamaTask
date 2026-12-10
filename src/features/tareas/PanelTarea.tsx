import { useCallback, useEffect, useState, type ReactNode } from 'react'
import Avances from './Avances'
import CajaRevision from './CajaRevision'
import PedirRevision from './PedirRevision'
import Avatar from '../../components/Avatar'
import Aviso from '../../components/Aviso'
import Boton from '../../components/Boton'
import Confirmar from '../../components/Confirmar'
import Modal from '../../components/Modal'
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
import type { Avance, EstadoTarea, Proyecto, Rol, TareaConEncargados, UsuarioResumen } from '../../types/db'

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

  async function ejecutar(accion: () => Promise<void>) {
    setError('')
    setOcupado(true)
    try {
      await accion()
      await alCambiar()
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
    ejecutar(() => editarTarea(tarea.id, { estado }))
  }

  return (
    <div className="flex flex-col gap-6">
      {camino.length > 0 && (
        <nav className="flex flex-wrap items-center gap-1 text-xs text-pendiente">
          <span>{proyecto.nombre}</span>
          {camino.map((a) => (
            <span key={a.id} className="flex items-center gap-1">
              <span>›</span>
              <button type="button" onClick={() => alAbrirTarea(a.id)} className="hover:text-acento cursor-pointer">
                {a.titulo}
              </button>
            </span>
          ))}
        </nav>
      )}

      <div className="flex flex-col gap-3">
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-xl font-semibold break-words">{tarea.titulo}</h2>
          {tarea.nivel === 0 && (
            <span className="text-sm font-semibold text-acento shrink-0">{porcentajeTarea(arbol, tarea)}%</span>
          )}
        </div>
        <div
          className={`grid grid-cols-3 gap-1 p-1 bg-tarjeta border border-borde rounded-xl ${editable ? '' : 'opacity-70'}`}
        >
          {ESTADOS.map((estado) => {
            const activo = tarea.estado === estado
            return (
              <button
                key={estado}
                type="button"
                disabled={!editable || ocupado}
                onClick={() => cambiarEstado(estado)}
                style={activo ? { background: `${colorEstado[estado]}26`, color: colorEstado[estado] } : undefined}
                className={`text-xs font-medium rounded-lg py-2 transition ${activo ? '' : 'text-pendiente'} ${editable && !activo ? 'hover:bg-fondo cursor-pointer' : ''} ${!editable && !activo ? 'opacity-50' : ''} ${editable ? 'disabled:cursor-wait' : 'cursor-not-allowed'}`}
              >
                {nombreEstado[estado]}
              </button>
            )
          })}
        </div>
        {!editable && (
          <p className="text-xs text-pendiente -mt-1">Solo el líder o los encargados pueden cambiar el estado.</p>
        )}
        {subtareasListas(arbol, tarea) && (
          <div className="border border-lista/40 bg-lista/10 rounded-xl p-4 flex flex-col gap-3">
            <div>
              <p className="text-sm font-semibold text-lista">Todas sus subtareas están listas</p>
              <p className="text-xs text-texto/70">
                {editable ? '¿La marcas como lista?' : 'Falta que un encargado o el líder la marque como lista.'}
              </p>
            </div>
            {editable && (
              <div className="flex gap-2">
                <Boton deshabilitado={ocupado} alHacerClic={() => cambiarEstado('lista')}>
                  Marcar como lista
                </Boton>
                <Boton variante="secundario" deshabilitado={ocupado} alHacerClic={() => cambiarEstado('en_revision')}>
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

      <div className="flex border-b border-borde -mb-2">
        {(['detalle', 'avances'] as const).map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setPestana(p)}
            className={`px-4 py-2 text-sm border-b-2 -mb-px cursor-pointer transition ${pestana === p ? 'border-acento text-texto font-medium' : 'border-transparent text-pendiente hover:text-texto'}`}
          >
            {p === 'detalle' ? 'Detalle' : `Avances${avances ? ` (${avances.length})` : ''}`}
          </button>
        ))}
      </div>

      {pestana === 'avances' && (
        <Avances
          idTarea={tarea.id}
          avances={avances}
          usuarios={usuarios}
          miId={yo.id}
          puedeEscribir={editable}
          alCambiar={recargarAvances}
        />
      )}

      {pestana === 'detalle' && (
        <>
          <Seccion titulo="Qué hay que hacer">
            {tarea.descripcion ? (
              <p className="text-sm text-texto/85 whitespace-pre-line">{tarea.descripcion}</p>
            ) : (
              <p className="text-sm text-pendiente italic">Sin descripción.</p>
            )}
          </Seccion>

          <Seccion titulo="Fecha límite">
            {tarea.fecha_limite ? (
              <p className={`text-sm ${vencida ? 'text-red-300 font-medium' : ''}`}>
                {formatearFecha(tarea.fecha_limite)}
                {vencida && ' · Vencida'}
              </p>
            ) : (
              <p className="text-sm text-pendiente italic">Sin fecha.</p>
            )}
          </Seccion>

          <Seccion
            titulo={`Encargados (${encargados.length})`}
            accion={
              candidatos.length > 0 ? (
                <button
                  type="button"
                  onClick={() => {
                    setNuevos([])
                    setAgregando(true)
                  }}
                  className="text-xs text-acento hover:underline cursor-pointer"
                >
                  + Agregar
                </button>
              ) : null
            }
          >
            {encargados.length === 0 && <p className="text-sm text-pendiente italic">Nadie asignado todavía.</p>}
            <ul className="flex flex-col gap-2">
              {encargados.map((u) => (
                <li key={u.id} className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => alAbrirUsuario(u.id)}
                    className="flex items-center gap-3 flex-1 min-w-0 text-left hover:text-acento cursor-pointer"
                  >
                    <Avatar usuario={u} />
                    <span className="text-sm truncate">
                      {u.nombre_visible}
                      {u.id === yo.id && <span className="text-pendiente"> (tú)</span>}
                    </span>
                  </button>
                  {puedeQuitarEncargados(yo) && (
                    <button
                      type="button"
                      onClick={() => setQuitando(u)}
                      className="text-xs text-pendiente hover:text-red-300 cursor-pointer"
                    >
                      Quitar
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </Seccion>

          {(hijos.length > 0 || puedeCrearSubtarea(yo, tarea)) && (
            <Seccion
              titulo={`Subtareas (${hijos.length})`}
              accion={
                puedeCrearSubtarea(yo, tarea) ? (
                  <button
                    type="button"
                    onClick={() => alCrearSubtarea(tarea.id)}
                    className="text-xs text-acento hover:underline cursor-pointer"
                  >
                    + Subtarea
                  </button>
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
                      className="w-full flex items-center gap-2 text-left text-sm rounded-lg px-2 py-1.5 hover:bg-tarjeta cursor-pointer"
                    >
                      <span className="w-2 h-2 rounded-full shrink-0" style={{ background: colorEstado[h.estado] }} />
                      <span className="flex-1 truncate">{h.titulo}</span>
                      <span className="text-xs text-pendiente">{nombreEstado[h.estado]}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </Seccion>
          )}

          <p className="text-xs text-pendiente">
            Creada {creador ? `por ${creador.nombre_visible} ` : ''}el {formatearFecha(tarea.creado_en.slice(0, 10))}
          </p>

          {(editable || puedeBorrar(yo, tarea)) && (
            <div className="flex gap-3 border-t border-borde pt-5">
              {editable && (
                <Boton variante="secundario" alHacerClic={() => setEditando(true)}>
                  Editar
                </Boton>
              )}
              {puedeBorrar(yo, tarea) && (
                <button
                  type="button"
                  onClick={() => setBorrando(true)}
                  className="w-full text-sm border border-red-400/50 text-red-300 rounded-lg py-2.5 hover:bg-red-400/10 cursor-pointer"
                >
                  Borrar
                </button>
              )}
            </div>
          )}
        </>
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
        }}
      />

      <Modal titulo="Agregar encargados" abierto={agregando} alCerrar={() => setAgregando(false)}>
        <div className="flex flex-col gap-4">
          {!yo.esLider && (
            <p className="text-xs text-pendiente">Puedes sumar a quienes son encargados de la tarea madre.</p>
          )}
          <SelectorUsuarios opciones={candidatos} elegidos={nuevos} alCambiar={setNuevos} />
          <div className="flex gap-3 justify-end">
            <Boton variante="secundario" anchoCompleto={false} alHacerClic={() => setAgregando(false)}>
              Cancelar
            </Boton>
            <Boton
              anchoCompleto={false}
              deshabilitado={nuevos.length === 0 || ocupado}
              alHacerClic={async () => {
                await ejecutar(() => asignarEncargados(tarea.id, nuevos))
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
        }}
      >
        {hijos.length > 0
          ? `También se borrarán sus ${hijos.length === 1 ? 'subtarea' : 'subtareas'} y todos sus avances. No se puede deshacer.`
          : 'Se borrarán también sus avances. No se puede deshacer.'}
      </Confirmar>
    </div>
  )
}

function Seccion({ titulo, accion, children }: { titulo: string; accion?: ReactNode; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <h3 className="text-xs uppercase tracking-wider text-pendiente">{titulo}</h3>
        {accion}
      </div>
      {children}
    </section>
  )
}
