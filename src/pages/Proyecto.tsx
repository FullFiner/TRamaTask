import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../features/auth/AuthContext'
import ListaMiembros from '../features/proyectos/ListaMiembros'
import PanelInvitacion from '../features/proyectos/PanelInvitacion'
import FormularioProyecto from '../features/proyectos/FormularioProyecto'
import BorrarProyecto from '../features/proyectos/BorrarProyecto'
import EtiquetaRol from '../features/proyectos/EtiquetaRol'
import {
  borrarProyecto,
  editarProyecto,
  listarMiembros,
  obtenerCodigo,
  obtenerProyecto,
  sacarMiembro,
} from '../features/proyectos/api'
import Confirmar from '../components/Confirmar'
import Cargando from '../components/Cargando'
import type { MiembroConUsuario, Proyecto as TipoProyecto } from '../types/db'

type Datos = {
  proyecto: TipoProyecto | null
  miembros: MiembroConUsuario[]
  codigo: string | null
}

async function obtenerDatos(id: string, miId: string): Promise<Datos> {
  const proyecto = await obtenerProyecto(id)
  if (!proyecto) return { proyecto: null, miembros: [], codigo: null }
  const miembros = await listarMiembros(id)
  const soyLider = miembros.some((m) => m.usuario.id === miId && m.rol === 'lider')
  const codigo = soyLider ? await obtenerCodigo(id) : null
  return { proyecto, miembros, codigo }
}

export default function Proyecto() {
  const { id = '' } = useParams()
  const { sesion } = useAuth()
  const navigate = useNavigate()
  const miId = sesion?.user.id ?? ''

  const [proyecto, setProyecto] = useState<TipoProyecto | null | undefined>(undefined)
  const [miembros, setMiembros] = useState<MiembroConUsuario[]>([])
  const [codigo, setCodigo] = useState<string | null>(null)
  const [editando, setEditando] = useState(false)
  const [borrando, setBorrando] = useState(false)
  const [saliendo, setSaliendo] = useState(false)

  function aplicar(datos: Datos) {
    setMiembros(datos.miembros)
    setCodigo(datos.codigo)
    setProyecto(datos.proyecto)
  }

  async function cargar() {
    aplicar(await obtenerDatos(id, miId))
  }

  useEffect(() => {
    let activo = true
    obtenerDatos(id, miId)
      .then((datos) => {
        if (!activo) return
        setMiembros(datos.miembros)
        setCodigo(datos.codigo)
        setProyecto(datos.proyecto)
      })
      .catch(() => activo && setProyecto(null))
    return () => {
      activo = false
    }
  }, [id, miId])

  if (proyecto === undefined) return <Cargando />

  if (proyecto === null) {
    return (
      <main className="max-w-md mx-auto px-4 py-20 text-center flex flex-col items-center gap-4">
        <h1 className="text-2xl font-semibold">Proyecto no encontrado</h1>
        <p className="text-pendiente text-sm">No existe o no eres miembro de este proyecto.</p>
        <Link to="/perfil" className="text-acento hover:underline">
          Volver a mis proyectos
        </Link>
      </main>
    )
  }

  const miRol = miembros.find((m) => m.usuario.id === miId)?.rol ?? 'agente'
  const soyLider = miRol === 'lider'

  return (
    <main className="max-w-5xl mx-auto px-4 py-8 flex flex-col gap-6">
      <Link to="/perfil" className="text-sm text-pendiente hover:text-texto self-start">
        ← Mis proyectos
      </Link>

      <header className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-3xl font-bold break-words">{proyecto.nombre}</h1>
            <EtiquetaRol rol={miRol} />
          </div>
          {proyecto.descripcion && (
            <p className="text-texto/70 mt-2 whitespace-pre-line">{proyecto.descripcion}</p>
          )}
        </div>
        {soyLider && (
          <button
            type="button"
            onClick={() => setEditando(true)}
            className="text-sm text-acento hover:underline cursor-pointer shrink-0"
          >
            Editar proyecto
          </button>
        )}
      </header>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="lg:col-span-2 min-h-80 border border-dashed border-borde rounded-2xl flex flex-col items-center justify-center gap-2 text-center p-8">
          <p className="text-lg font-medium">Aquí irá el mapa del proyecto</p>
          <p className="text-sm text-pendiente">Las tareas y subtareas llegan en la etapa 6.</p>
        </section>

        <aside className="flex flex-col gap-6">
          {soyLider && <PanelInvitacion idProyecto={proyecto.id} codigo={codigo} alCambiar={setCodigo} />}
          <ListaMiembros
            idProyecto={proyecto.id}
            miembros={miembros}
            miId={miId}
            soyLider={soyLider}
            alCambiar={cargar}
          />
        </aside>
      </div>

      <section className="border border-borde rounded-2xl p-5 flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
        <div>
          <h2 className="font-semibold">Zona de cuidado</h2>
          <p className="text-sm text-pendiente">Acciones que no se pueden deshacer fácilmente.</p>
        </div>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => setSaliendo(true)}
            className="text-sm border border-borde rounded-lg px-4 py-2 hover:bg-tarjeta cursor-pointer"
          >
            Salir del proyecto
          </button>
          {soyLider && (
            <button
              type="button"
              onClick={() => setBorrando(true)}
              className="text-sm border border-red-400/50 text-red-300 rounded-lg px-4 py-2 hover:bg-red-400/10 cursor-pointer"
            >
              Borrar proyecto
            </button>
          )}
        </div>
      </section>

      <FormularioProyecto
        abierto={editando}
        titulo="Editar proyecto"
        textoBoton="Guardar"
        nombreInicial={proyecto.nombre}
        descripcionInicial={proyecto.descripcion ?? ''}
        alCerrar={() => setEditando(false)}
        alGuardar={async (nombre, descripcion) => {
          await editarProyecto(proyecto.id, nombre, descripcion)
          await cargar()
          setEditando(false)
        }}
      />

      <BorrarProyecto
        abierto={borrando}
        nombreProyecto={proyecto.nombre}
        alCerrar={() => setBorrando(false)}
        alBorrar={async () => {
          await borrarProyecto(proyecto.id)
          navigate('/perfil', { replace: true })
        }}
      />

      <Confirmar
        abierto={saliendo}
        titulo="¿Salir del proyecto?"
        textoBoton="Salir"
        peligro
        alCerrar={() => setSaliendo(false)}
        alConfirmar={async () => {
          await sacarMiembro(proyecto.id, miId)
          navigate('/perfil', { replace: true })
        }}
      >
        Dejarás de ver este proyecto y se te quitará de tus tareas. Para volver necesitarás un link de invitación.
      </Confirmar>
    </main>
  )
}
