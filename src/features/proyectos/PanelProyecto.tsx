import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CalendarDays, CalendarX, LogOut, Pencil, Trash2 } from 'lucide-react'
import Boton from '../../components/Boton'
import BotonIcono from '../../components/BotonIcono'
import Espiga from '../../components/Espiga'
import EtiquetaEstado from '../../components/EtiquetaEstado'
import Icono from '../../components/Icono'
import NumeroAnimado from '../../components/NumeroAnimado'
import Seccion from '../../components/Seccion'
import Confirmar from '../../components/Confirmar'
import FormularioProyecto from './FormularioProyecto'
import BorrarProyecto from './BorrarProyecto'
import EtiquetaRol from './EtiquetaRol'
import { progreso } from './resumen'
import { borrarProyecto, editarProyecto, sacarMiembro } from './api'
import { porcentajeProyecto, type Arbol } from '../tareas/arbol'
import { ESTADOS } from '../tareas/estados'
import { estaVencida, formatearFecha } from '../../lib/fechas'
import { useToast } from '../../lib/toasts'
import type { Proyecto, Rol } from '../../types/db'

type Props = {
  proyecto: Proyecto
  arbol: Arbol
  miRol: Rol
  miId: string
  alCambiar: () => Promise<void>
}

export default function PanelProyecto({ proyecto, arbol, miRol, miId, alCambiar }: Props) {
  const navigate = useNavigate()
  const avisar = useToast()
  const [editando, setEditando] = useState(false)
  const [borrando, setBorrando] = useState(false)
  const [saliendo, setSaliendo] = useState(false)

  const soyLider = miRol === 'lider'
  const tareas = [...arbol.porId.values()]
  const porcentaje = porcentajeProyecto(arbol)
  const avance = progreso(tareas)
  const vencidas = tareas.filter((t) => estaVencida(t.fecha_limite, t.estado)).length
  const fechasTareas = tareas.map((t) => t.fecha_limite).filter((f): f is string => Boolean(f))
  const fechaMinima = fechasTareas.length > 0 ? fechasTareas.reduce((a, b) => (a > b ? a : b)) : null

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-3">
        <div className="flex items-start gap-2">
          <h2 className="flex-1 min-w-0 text-3xl font-bold break-words">{proyecto.nombre}</h2>
          {soyLider && (
            <div className="-mr-2">
              <BotonIcono icono={Pencil} texto="Editar proyecto" lado="esquina-abajo" alHacerClic={() => setEditando(true)} />
            </div>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
          <EtiquetaRol rol={miRol} />
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold">
            <Icono icono={CalendarDays} tamano="chico" />
            {proyecto.fecha_limite ? `Entrega ${formatearFecha(proyecto.fecha_limite)}` : 'Sin fecha de entrega'}
          </span>
        </div>
        {proyecto.descripcion ? (
          <p className="whitespace-pre-line break-words">{proyecto.descripcion}</p>
        ) : (
          <p className="text-pendiente">Sin descripción.</p>
        )}
      </div>

      <Seccion titulo="Avance">
        <div className="flex items-baseline gap-3">
          <span className="font-titulo text-4xl font-bold tabular-nums">
            <NumeroAnimado valor={porcentaje} />%
          </span>
          <span className="font-semibold">
            {porcentaje === 100 ? 'Todo listo' : porcentaje === 0 ? 'Recién empezando' : 'En marcha'}
          </span>
        </div>
        <Espiga
          etiqueta="Avance del proyecto"
          listas={avance.listas}
          enRevision={avance.enRevision}
          total={avance.total}
          porcentaje={porcentaje}
        />
        <ul className="mt-2 flex flex-col">
          {ESTADOS.map((estado) => (
            <li key={estado} className="flex items-center justify-between border-b border-borde py-2">
              <EtiquetaEstado estado={estado} />
              <span className="font-bold tabular-nums">{tareas.filter((t) => t.estado === estado).length}</span>
            </li>
          ))}
          <li className="flex items-center justify-between py-2 text-sm">
            <span>{tareas.length === 1 ? 'Tarea en total' : 'Tareas en total'}</span>
            <span className="font-bold tabular-nums">{tareas.length}</span>
          </li>
        </ul>
        {vencidas > 0 && (
          <p className="flex items-center gap-2 rounded-control bg-peligro/10 px-3.5 py-2.5 text-sm font-bold text-peligro">
            <Icono icono={CalendarX} />
            {vencidas} {vencidas === 1 ? 'tarea vencida' : 'tareas vencidas'}
          </p>
        )}
      </Seccion>

      <div className="flex flex-col gap-2.5">
        <Boton variante="secundario" icono={LogOut} alHacerClic={() => setSaliendo(true)}>
          Salir del proyecto
        </Boton>
        {soyLider && (
          <Boton variante="cuidado" icono={Trash2} alHacerClic={() => setBorrando(true)}>
            Borrar proyecto
          </Boton>
        )}
      </div>

      <FormularioProyecto
        abierto={editando}
        titulo="Editar proyecto"
        textoBoton="Guardar"
        iniciales={{
          nombre: proyecto.nombre,
          descripcion: proyecto.descripcion ?? '',
          fecha_limite: proyecto.fecha_limite ?? '',
        }}
        fechaMinima={fechaMinima}
        alCerrar={() => setEditando(false)}
        alGuardar={async (valores) => {
          await editarProyecto(proyecto.id, valores)
          await alCambiar()
          setEditando(false)
          avisar('Proyecto guardado')
        }}
      />

      <BorrarProyecto
        abierto={borrando}
        nombreProyecto={proyecto.nombre}
        alCerrar={() => setBorrando(false)}
        alBorrar={async () => {
          await borrarProyecto(proyecto.id)
          navigate('/perfil', { replace: true })
          avisar('Proyecto borrado')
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
          avisar('Saliste del proyecto')
        }}
      >
        Dejarás de ver este proyecto y se te quitará de tus tareas. Para volver necesitarás un link de invitación.
      </Confirmar>
    </div>
  )
}
