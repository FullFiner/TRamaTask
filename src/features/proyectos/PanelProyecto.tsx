import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Boton from '../../components/Boton'
import Confirmar from '../../components/Confirmar'
import FormularioProyecto from './FormularioProyecto'
import BorrarProyecto from './BorrarProyecto'
import EtiquetaRol from './EtiquetaRol'
import { borrarProyecto, editarProyecto, sacarMiembro } from './api'
import { porcentajeProyecto, type Arbol } from '../tareas/arbol'
import { colorEstado, ESTADOS, nombreEstado } from '../tareas/estados'
import { estaVencida, formatearFecha } from '../../lib/fechas'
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
      <div className="flex flex-col gap-2">
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-xl font-semibold break-words">{proyecto.nombre}</h2>
          <EtiquetaRol rol={miRol} />
        </div>
        {proyecto.descripcion ? (
          <p className="text-sm text-texto/80 whitespace-pre-line">{proyecto.descripcion}</p>
        ) : (
          <p className="text-sm text-pendiente italic">Sin descripción.</p>
        )}
      </div>

      <section className="flex flex-col gap-3">
        <div className="flex items-end justify-between">
          <h3 className="text-xs uppercase tracking-wider text-pendiente">Avance</h3>
          <span className="text-2xl font-bold text-acento">{porcentaje}%</span>
        </div>
        <div className="h-2 rounded-full bg-tarjeta overflow-hidden">
          <div className="h-full bg-lista transition-all" style={{ width: `${porcentaje}%` }} />
        </div>
        <div className="grid grid-cols-3 gap-2">
          {ESTADOS.map((estado) => (
            <div key={estado} className="bg-tarjeta border border-borde rounded-xl p-3">
              <p className="text-xl font-semibold" style={{ color: colorEstado[estado] }}>
                {tareas.filter((t) => t.estado === estado).length}
              </p>
              <p className="text-xs text-pendiente">{nombreEstado[estado]}</p>
            </div>
          ))}
        </div>
        {vencidas > 0 && (
          <p className="text-sm text-red-300">
            {vencidas} {vencidas === 1 ? 'tarea vencida' : 'tareas vencidas'}
          </p>
        )}
      </section>

      <section className="flex flex-col gap-1">
        <h3 className="text-xs uppercase tracking-wider text-pendiente">Fecha de entrega</h3>
        <p className="text-sm">
          {proyecto.fecha_limite ? formatearFecha(proyecto.fecha_limite) : <span className="text-pendiente italic">Sin fecha.</span>}
        </p>
      </section>

      {soyLider && (
        <Boton variante="secundario" alHacerClic={() => setEditando(true)}>
          Editar proyecto
        </Boton>
      )}

      <section className="border-t border-borde pt-5 flex flex-col gap-3">
        <h3 className="text-xs uppercase tracking-wider text-pendiente">Zona de cuidado</h3>
        <button
          type="button"
          onClick={() => setSaliendo(true)}
          className="text-sm border border-borde rounded-lg px-4 py-2.5 hover:bg-tarjeta cursor-pointer"
        >
          Salir del proyecto
        </button>
        {soyLider && (
          <button
            type="button"
            onClick={() => setBorrando(true)}
            className="text-sm border border-red-400/50 text-red-300 rounded-lg px-4 py-2.5 hover:bg-red-400/10 cursor-pointer"
          >
            Borrar proyecto
          </button>
        )}
      </section>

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
    </div>
  )
}
