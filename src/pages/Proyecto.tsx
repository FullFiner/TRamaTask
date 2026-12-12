import { useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { FolderOpen, FolderX, ListTree, SquareCheckBig, UserRound, Users, type LucideIcon } from 'lucide-react'
import { Link, useLocation, useParams, useSearchParams } from 'react-router-dom'
import { useAuth } from '../features/auth/AuthContext'
import ListaMiembros from '../features/proyectos/ListaMiembros'
import PanelInvitacion from '../features/proyectos/PanelInvitacion'
import PanelProyecto from '../features/proyectos/PanelProyecto'
import PanelUsuario from '../features/proyectos/PanelUsuario'
import { listarMiembros, obtenerCodigo, obtenerProyecto } from '../features/proyectos/api'
import { asignarEncargados, crearTarea, listarTareas } from '../features/tareas/api'
import { armarArbol, cerradasHaciaArriba, limiteFecha, porcentajeProyecto, textoReapertura } from '../features/tareas/arbol'
import { candidatosNuevaTarea, type Yo } from '../features/tareas/permisos'
import { asignarColores, ColoresContext, FijarColoresContext } from '../lib/colores'
import { useEnVivo } from '../lib/enVivo'
import { useToast } from '../lib/toasts'
import FormularioTarea, { type ValoresTarea } from '../features/tareas/FormularioTarea'
import PanelTarea from '../features/tareas/PanelTarea'
import Mapa from '../features/mapa/Mapa'
import BarraProyecto from '../features/mapa/BarraProyecto'
import { usePlegados } from '../features/mapa/usePlegados'
import PanelLateral from '../components/PanelLateral'
import Cargando from '../components/Cargando'
import Icono from '../components/Icono'
import type {
  MiembroConUsuario,
  Proyecto as TipoProyecto,
  Rol,
  TareaConEncargados,
  UsuarioResumen,
} from '../types/db'

type Datos = {
  proyecto: TipoProyecto | null
  miembros: MiembroConUsuario[]
  codigo: string | null
  tareas: TareaConEncargados[]
}

type Panel =
  | { tipo: 'proyecto' }
  | { tipo: 'miembros' }
  | { tipo: 'tarea'; id: string }
  | { tipo: 'usuario'; id: string; desdeTarea?: string }
  | null

async function obtenerDatos(id: string, miId: string): Promise<Datos> {
  const proyecto = await obtenerProyecto(id)
  if (!proyecto) return { proyecto: null, miembros: [], codigo: null, tareas: [] }
  const [miembros, tareas] = await Promise.all([listarMiembros(id), listarTareas(id)])
  const soyLider = miembros.some((m) => m.usuario.id === miId && m.rol === 'lider')
  const codigo = soyLider ? await obtenerCodigo(id) : null
  return { proyecto, miembros, codigo, tareas }
}

export default function Proyecto() {
  const { id = '' } = useParams()
  return <VistaProyecto key={id} id={id} />
}

function VistaProyecto({ id }: { id: string }) {
  const { sesion } = useAuth()
  const miId = sesion?.user.id ?? ''
  const ubicacion = useLocation()
  const avisar = useToast()
  const [parametros] = useSearchParams()
  const tareaPedida = parametros.get('tarea')
  const [datos, setDatos] = useState<Datos | null>(null)
  const [panel, setPanel] = useState<Panel>(tareaPedida ? { tipo: 'tarea', id: tareaPedida } : null)
  const [visita, setVisita] = useState(ubicacion.key)
  const [creandoEn, setCreandoEn] = useState<{ padre: string | null } | null>(null)
  const { plegados, alternar, plegarTodos, desplegarTodos } = usePlegados(id)

  if (visita !== ubicacion.key) {
    setVisita(ubicacion.key)
    if (tareaPedida) setPanel({ tipo: 'tarea', id: tareaPedida })
  }

  const recargar = useCallback(async () => {
    setDatos(await obtenerDatos(id, miId))
  }, [id, miId])

  useEffect(() => {
    let activo = true
    obtenerDatos(id, miId)
      .then((d) => activo && setDatos(d))
      .catch(() => activo && setDatos({ proyecto: null, miembros: [], codigo: null, tareas: [] }))
    return () => {
      activo = false
    }
  }, [id, miId, visita])

  const arbol = useMemo(() => armarArbol(datos?.tareas ?? []), [datos])
  const usuarios = useMemo(
    () => new Map<string, UsuarioResumen>((datos?.miembros ?? []).map((m) => [m.usuario.id, m.usuario])),
    [datos],
  )
  useEnVivo(
    `proyecto-${id}`,
    [
      { tabla: 'tareas', evento: 'INSERT', filtro: `proyecto_id=eq.${id}` },
      { tabla: 'tareas', evento: 'UPDATE', filtro: `proyecto_id=eq.${id}` },
      { tabla: 'tareas', evento: 'DELETE', acepta: (fila) => arbol.porId.has(String(fila.id)) },
      { tabla: 'proyectos', evento: 'UPDATE', filtro: `id=eq.${id}` },
      { tabla: 'proyectos', evento: 'DELETE', acepta: (fila) => fila.id === id },
    ],
    recargar,
  )

  const roles = useMemo(
    () => new Map<string, Rol>((datos?.miembros ?? []).map((m) => [m.usuario.id, m.rol])),
    [datos],
  )
  const miRol = datos?.miembros.find((m) => m.usuario.id === miId)?.rol ?? 'agente'
  const yo = useMemo<Yo>(() => ({ id: miId, esLider: miRol === 'lider' }), [miId, miRol])
  const colores = useMemo(
    () =>
      asignarColores(
        [...(datos?.miembros ?? [])]
          .sort((a, b) => a.unido_en.localeCompare(b.unido_en))
          .map((m) => m.usuario.id),
      ),
    [datos],
  )
  const fijarColoresEncabezado = useContext(FijarColoresContext)

  useEffect(() => {
    fijarColoresEncabezado(colores)
    return () => fijarColoresEncabezado(new Map())
  }, [colores, fijarColoresEncabezado])

  const abrirTarea = useCallback((idTarea: string) => setPanel({ tipo: 'tarea', id: idTarea }), [])
  const abrirProyecto = useCallback(() => setPanel({ tipo: 'proyecto' }), [])
  const abrirUsuario = useCallback((idUsuario: string) => setPanel({ tipo: 'usuario', id: idUsuario }), [])
  const pedirNuevaTarea = useCallback((padre: string | null) => setCreandoEn({ padre }), [])
  const abrirMiembros = useCallback(() => setPanel({ tipo: 'miembros' }), [])
  const plegarTodo = useCallback(
    () => plegarTodos([...arbol.hijosDe.keys()].filter((clave): clave is string => clave !== null)),
    [arbol, plegarTodos],
  )
  const miembrosOrdenados = useMemo(
    () => [...(datos?.miembros ?? [])].sort((a, b) => a.unido_en.localeCompare(b.unido_en)).map((m) => m.usuario),
    [datos],
  )

  if (datos === null) return <Cargando bajoEncabezado />

  const { proyecto, miembros, codigo } = datos

  if (proyecto === null) {
    return (
      <main className="max-w-md mx-auto px-4 py-20 text-center flex flex-col items-center gap-4 animate-aparecer">
        <span className="w-14 h-14 rounded-full bg-elevada border border-borde flex items-center justify-center text-pendiente">
          <Icono icono={FolderX} tamano="grande" />
        </span>
        <h1 className="text-2xl font-semibold">Proyecto no encontrado</h1>
        <p className="text-pendiente text-sm">No existe o no eres miembro de este proyecto.</p>
        <Link
          to="/perfil"
          className="text-sm font-medium text-acento hover:underline rounded outline-none focus-visible:ring-2 focus-visible:ring-acento"
        >
          Volver a mis proyectos
        </Link>
      </main>
    )
  }

  const tareaAbierta = panel?.tipo === 'tarea' ? arbol.porId.get(panel.id) : undefined
  const usuarioAbierto = panel?.tipo === 'usuario' ? usuarios.get(panel.id) : undefined
  const tareaOrigen =
    panel?.tipo === 'usuario' && panel.desdeTarea ? arbol.porId.get(panel.desdeTarea) : undefined
  const padreNueva = creandoEn?.padre ? (arbol.porId.get(creandoEn.padre) ?? null) : null
  const cerradasNueva = cerradasHaciaArriba(arbol, padreNueva)
  const opcionesNueva = creandoEn
    ? candidatosNuevaTarea(yo, padreNueva, [...usuarios.keys()])
        .map((idU) => usuarios.get(idU))
        .filter((u): u is UsuarioResumen => Boolean(u))
    : []

  async function guardarNueva(valores: ValoresTarea) {
    const idNueva = await crearTarea({
      proyecto_id: id,
      padre_id: creandoEn?.padre ?? null,
      titulo: valores.titulo,
      descripcion: valores.descripcion,
      fecha_limite: valores.fecha_limite,
    })
    await asignarEncargados(
      idNueva,
      valores.encargados.filter((idU) => yo.esLider || idU !== miId),
    )
    await recargar()
    setCreandoEn(null)
    setPanel({ tipo: 'tarea', id: idNueva })
    avisar(creandoEn?.padre ? 'Subtarea creada' : 'Tarea creada')
  }

  let vista: { titulo: string; icono: LucideIcon; clave: string; contenido: ReactNode } | null = null
  if (panel?.tipo === 'proyecto') {
    vista = {
      titulo: 'Proyecto',
      icono: FolderOpen,
      clave: 'proyecto',
      contenido: <PanelProyecto proyecto={proyecto} arbol={arbol} miRol={miRol} miId={miId} alCambiar={recargar} />,
    }
  } else if (panel?.tipo === 'miembros') {
    vista = {
      titulo: 'Miembros',
      icono: Users,
      clave: 'miembros',
      contenido: (
        <div className="flex flex-col gap-6">
          {yo.esLider && (
            <PanelInvitacion
              idProyecto={proyecto.id}
              codigo={codigo}
              alCambiar={(nuevo) => setDatos({ ...datos, codigo: nuevo })}
            />
          )}
          <ListaMiembros
            idProyecto={proyecto.id}
            miembros={miembros}
            miId={miId}
            soyLider={yo.esLider}
            alCambiar={recargar}
            alAbrirUsuario={abrirUsuario}
          />
        </div>
      ),
    }
  } else if (usuarioAbierto) {
    vista = {
      titulo: 'Miembro',
      icono: UserRound,
      clave: `usuario-${usuarioAbierto.id}`,
      contenido: (
        <PanelUsuario
          key={usuarioAbierto.id}
          usuario={usuarioAbierto}
          rol={miembros.find((m) => m.usuario.id === usuarioAbierto.id)?.rol ?? null}
          arbol={arbol}
          esYo={usuarioAbierto.id === miId}
          idProyecto={proyecto.id}
          tareaOrigen={tareaOrigen ?? null}
          alAbrirTarea={abrirTarea}
        />
      ),
    }
  } else if (tareaAbierta) {
    vista = {
      titulo: tareaAbierta.nivel === 0 ? 'Tarea' : 'Subtarea',
      icono: tareaAbierta.nivel === 0 ? SquareCheckBig : ListTree,
      clave: `tarea-${tareaAbierta.id}`,
      contenido: (
        <PanelTarea
          key={tareaAbierta.id}
          tarea={tareaAbierta}
          arbol={arbol}
          proyecto={proyecto}
          usuarios={usuarios}
          roles={roles}
          yo={yo}
          alCambiar={recargar}
          alAbrirTarea={abrirTarea}
          alCrearSubtarea={pedirNuevaTarea}
          alAbrirUsuario={(idU) => setPanel({ tipo: 'usuario', id: idU, desdeTarea: tareaAbierta.id })}
          alBorrada={() => setPanel(null)}
        />
      ),
    }
  }

  const seleccionada = panel?.tipo === 'tarea' ? panel.id : panel?.tipo === 'proyecto' ? 'proyecto' : null

  return (
    <ColoresContext.Provider value={colores}>
      <div className="flex flex-col h-[calc(100dvh-var(--alto-encabezado))]">
        <div className="relative flex-1 overflow-hidden">
          <Mapa
            proyecto={proyecto}
            arbol={arbol}
            usuarios={usuarios}
            yo={yo}
            plegados={plegados}
            seleccionada={seleccionada}
            panelAbierto={panel !== null}
            alPlegar={alternar}
            alPlegarTodo={plegarTodo}
            alDesplegarTodo={desplegarTodos}
            alAbrirTarea={abrirTarea}
            alAbrirProyecto={abrirProyecto}
            alCrearTarea={pedirNuevaTarea}
          />

          <div
            className={`pointer-events-none absolute inset-x-0 top-0 z-20 p-3 flex flex-col items-center gap-3 transition-[right] duration-250 ease-suave ${panel ? 'sm:right-[420px]' : ''}`}
          >
            <div className="w-full">
              <BarraProyecto
                nombre={proyecto.nombre}
                porcentaje={porcentajeProyecto(arbol)}
                miembros={miembrosOrdenados}
                miRol={miRol}
                alAbrirProyecto={abrirProyecto}
                alAbrirMiembros={abrirMiembros}
              />
            </div>
            {arbol.porId.size === 0 && (
              <div className="vidrio border border-borde rounded-full px-4 py-2 text-sm text-texto/80 shadow-nivel-2 text-center max-w-[90%] animate-entrar">
                {yo.esLider
                  ? 'Empieza con el botón "+ Tarea" del proyecto.'
                  : 'El líder todavía no crea tareas.'}
              </div>
            )}
          </div>

          {vista && (
            <PanelLateral titulo={vista.titulo} icono={vista.icono} clave={vista.clave} alCerrar={() => setPanel(null)}>
              {vista.contenido}
            </PanelLateral>
          )}
        </div>

        <FormularioTarea
          abierto={creandoEn !== null}
          titulo={padreNueva ? 'Nueva subtarea' : 'Nueva tarea'}
          contexto={padreNueva ? `Dentro de: ${padreNueva.titulo}` : undefined}
          advertencia={
            cerradasNueva.length > 0
              ? `Al crear esta subtarea, ${textoReapertura(cerradasNueva)}`
              : undefined
          }
          textoBoton="Crear"
          fechaMaxima={limiteFecha(arbol, proyecto, padreNueva)}
          opcionesEncargados={opcionesNueva}
          notaEncargados={
            yo.esLider ? undefined : 'Tú quedas como encargado. Puedes sumar a encargados de la tarea madre.'
          }
          alCerrar={() => setCreandoEn(null)}
          alGuardar={guardarNueva}
        />
      </div>
    </ColoresContext.Provider>
  )
}
