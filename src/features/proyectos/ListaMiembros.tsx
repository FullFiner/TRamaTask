import { useState } from 'react'
import Avatar from '../../components/Avatar'
import Confirmar from '../../components/Confirmar'
import EtiquetaRol from './EtiquetaRol'
import { cambiarRol, sacarMiembro } from './api'
import type { MiembroConUsuario } from '../../types/db'

type Props = {
  idProyecto: string
  miembros: MiembroConUsuario[]
  miId: string
  soyLider: boolean
  alCambiar: () => Promise<void>
  alAbrirUsuario?: (id: string) => void
}

type Accion = { tipo: 'rol' | 'sacar'; miembro: MiembroConUsuario }

export default function ListaMiembros({ idProyecto, miembros, miId, soyLider, alCambiar, alAbrirUsuario }: Props) {
  const [accion, setAccion] = useState<Accion | null>(null)

  async function ejecutar() {
    if (!accion) return
    const { miembro } = accion
    if (accion.tipo === 'rol') {
      await cambiarRol(idProyecto, miembro.usuario.id, miembro.rol === 'lider' ? 'agente' : 'lider')
    } else {
      await sacarMiembro(idProyecto, miembro.usuario.id)
    }
    await alCambiar()
  }

  const nombreAccion = accion?.miembro.usuario.nombre_visible ?? ''
  const esYo = accion?.miembro.usuario.id === miId

  return (
    <section className="bg-tarjeta border border-borde rounded-2xl p-5 flex flex-col gap-3">
      <h2 className="font-semibold">
        Miembros <span className="text-pendiente font-normal">({miembros.length})</span>
      </h2>
      <ul className="flex flex-col divide-y divide-borde">
        {miembros.map((m) => (
          <li key={m.usuario.id} className="py-3 flex items-center gap-3">
            <button
              type="button"
              onClick={() => alAbrirUsuario?.(m.usuario.id)}
              disabled={!alAbrirUsuario}
              title={alAbrirUsuario ? 'Ver sus tareas' : undefined}
              className="flex items-center gap-3 min-w-0 flex-1 text-left enabled:hover:text-acento enabled:cursor-pointer"
            >
              <Avatar nombre={m.usuario.nombre_visible} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium truncate">
                  {m.usuario.nombre_visible}
                  {m.usuario.id === miId && <span className="text-pendiente font-normal"> (tú)</span>}
                </p>
                {m.usuario.apodo && <p className="text-xs text-pendiente truncate">{m.usuario.nombre}</p>}
              </div>
            </button>
            <div className="flex flex-col items-end gap-1 shrink-0">
              <EtiquetaRol rol={m.rol} />
              {soyLider && (
                <div className="flex gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setAccion({ tipo: 'rol', miembro: m })}
                    className="text-acento hover:underline cursor-pointer"
                  >
                    {m.rol === 'lider' ? 'Hacer agente' : 'Hacer líder'}
                  </button>
                  {m.usuario.id !== miId && (
                    <button
                      type="button"
                      onClick={() => setAccion({ tipo: 'sacar', miembro: m })}
                      className="text-red-300 hover:underline cursor-pointer"
                    >
                      Sacar
                    </button>
                  )}
                </div>
              )}
            </div>
          </li>
        ))}
      </ul>

      <Confirmar
        abierto={accion !== null}
        titulo={
          accion?.tipo === 'sacar'
            ? `¿Sacar a ${nombreAccion}?`
            : accion?.miembro.rol === 'lider'
              ? `¿${esYo ? 'Dejar de ser líder' : `Quitar el rol de líder a ${nombreAccion}`}?`
              : `¿Hacer líder a ${nombreAccion}?`
        }
        textoBoton={accion?.tipo === 'sacar' ? 'Sacar' : 'Confirmar'}
        peligro={accion?.tipo === 'sacar'}
        alCerrar={() => setAccion(null)}
        alConfirmar={ejecutar}
      >
        {accion?.tipo === 'sacar'
          ? 'Dejará de ver el proyecto y se quitará de sus tareas. Las tareas no se borran.'
          : accion?.miembro.rol === 'lider'
            ? 'Pasará a ser agente: solo podrá editar las tareas donde sea encargado.'
            : 'Podrá ver y editar todo el proyecto, invitar y sacar miembros.'}
      </Confirmar>
    </section>
  )
}
