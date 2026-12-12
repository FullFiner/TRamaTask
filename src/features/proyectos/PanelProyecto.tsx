import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CalendarDays, CalendarX, LogOut, Pencil, ShieldAlert, Trash2, TrendingUp } from 'lucide-react'
import AnilloProgreso from '../../components/AnilloProgreso'
import Boton from '../../components/Boton'
import BotonIcono from '../../components/BotonIcono'
import Icono from '../../components/Icono'
import NumeroAnimado from '../../components/NumeroAnimado'
import Seccion from '../../components/Seccion'
import Confirmar from '../../components/Confirmar'
import FormularioProyecto from './FormularioProyecto'
import BorrarProyecto from './BorrarProyecto'
import EtiquetaRol from './EtiquetaRol'
import { borrarProyecto, editarProyecto, sacarMiembro } from './api'
import { porcentajeProyecto, type Arbol } from '../tareas/arbol'
import { colorEstado, ESTADOS, nombreEstado } from '../tareas/estados'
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
  const vencidas = tareas.filter((t) => estaVencida(t.fecha_limite, t.estado)).length
  const fechasTareas = tareas.map((t) => t.fecha_limite).filter((f): f is string => Boolean(f))
  const fechaMinima = fechasTareas.length > 0 ? fechasTareas.reduce((a, b) => (a > b ? a : b)) : null

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <div className="flex items-start gap-2">
          <h2 className="flex-1 min-w-0 text-2xl font-semibold leading-tight break-words">{proyecto.nombre}</h2>
          {soyLider && (
            <div className="-mr-1.5 -mt-0.5">
              <BotonIcono icono={Pencil} texto="Editar proyecto" alHacerClic={() => setEditando(true)} />
            </div>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <EtiquetaRol rol={miRol} />
          <span className="inline-flex items-center gap-1.5 rounded-full border border-borde bg-elevada/60 px-2 py-0.5 text-xs font-medium">
            <Icono icono={CalendarDays} tamano="chico" className="text-pendiente" />
            {proyecto.fecha_limite ? `Entrega ${formatearFecha(proyecto.fecha_limite)}` : 'Sin fecha de entrega'}
          </span>
        </div>
        {proyecto.descripcion ? (
          <p className="text-sm text-texto/80 whitespace-pre-line break-words">{proyecto.descripcion}</p>
        ) : (
          <p className="text-sm text-pendiente italic">Sin descripción.</p>
        )}
      </div>

      <Seccion titulo="Avance" icono={TrendingUp}>
        <div className="flex items-center gap-4 rounded-tarjeta border border-borde bg-tarjeta/60 p-4">
          <AnilloProgreso porcentaje={porcentaje} tamano={68} grosor={6}>
            <span className="font-titulo text-lg font-semibold tabular-nums">
              <NumeroAnimado valor={porcentaje} />%
            </span>
          </AnilloProgreso>
          <div className="flex-1 min-w-0 flex flex-col gap-1">
            <p className="text-sm font-medium">
              {porcentaje === 100 ? 'Todo listo' : porcentaje === 0 ? 'Recién empezando' : 'En marcha'}
            </p>
            <p className="text-xs text-pendiente">
              {tareas.length} {tareas.length === 1 ? 'tarea en total' : 'tareas en total'}
            </p>
            {vencidas > 0 && (
              <p className="flex items-center gap-1.5 text-xs font-medium text-peligro">
                <Icono icono={CalendarX} tamano="chico" />
                {vencidas} {vencidas === 1 ? 'tarea vencida' : 'tareas vencidas'}
              </p>
            )}
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {ESTADOS.map((estado) => (
            <div key={estado} className="bg-tarjeta/60 border border-borde rounded-tarjeta p-3">
              <p className="font-titulo text-xl font-semibold tabular-nums" style={{ color: colorEstado[estado] }}>
                {tareas.filter((t) => t.estado === estado).length}
              </p>
              <p className="flex items-center gap-1.5 text-xs text-pendiente">
                <span className="w-1.5 h-1.5 rounded-full" style={{ background: colorEstado[estado] }} />
                {nombreEstado[estado]}
              </p>
            </div>
          ))}
        </div>
      </Seccion>

      <div className="border-t border-borde/70 pt-5">
        <Seccion titulo="Zona de cuidado" icono={ShieldAlert}>
          <div className="flex flex-col gap-2">
            <Boton variante="secundario" icono={LogOut} alHacerClic={() => setSaliendo(true)}>
              Salir del proyecto
            </Boton>
            {soyLider && (
              <Boton variante="cuidado" icono={Trash2} alHacerClic={() => setBorrando(true)}>
                Borrar proyecto
              </Boton>
            )}
          </div>
        </Seccion>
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
