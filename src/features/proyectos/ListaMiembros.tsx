import { useState } from 'react'
import { Crown, UserMinus, UserRound, Users } from 'lucide-react'
import Avatar from '../../components/Avatar'
import BotonIcono from '../../components/BotonIcono'
import Confirmar from '../../components/Confirmar'
import Seccion from '../../components/Seccion'
import EtiquetaRol from './EtiquetaRol'
import { cambiarRol, sacarMiembro } from './api'
import { useToast } from '../../lib/toasts'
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
  const avisar = useToast()

  async function ejecutar() {
    if (!accion) return
    const { miembro } = accion
    const nombre = miembro.usuario.nombre_visible
    if (accion.tipo === 'rol') {
      const nuevo = miembro.rol === 'lider' ? 'agente' : 'lider'
      await cambiarRol(idProyecto, miembro.usuario.id, nuevo)
      await alCambiar()
      const rol = nuevo === 'lider' ? 'líder' : 'agente'
      avisar(miembro.usuario.id === miId ? `Ahora eres ${rol}` : `${nombre} ahora es ${rol}`)
    } else {
      await sacarMiembro(idProyecto, miembro.usuario.id)
      await alCambiar()
      avisar(`Sacaste a ${nombre} del proyecto`)
    }
  }

  const nombreAccion = accion?.miembro.usuario.nombre_visible ?? ''
  const esYo = accion?.miembro.usuario.id === miId

  return (
    <Seccion titulo="Miembros" icono={Users} cantidad={miembros.length}>
      <ul className="flex flex-col gap-0.5 -mx-2">
        {miembros.map((m) => (
          <li key={m.usuario.id} className="flex items-center gap-2 rounded-control pr-1 hover:bg-elevada/50 transition-colors">
            <button
              type="button"
              onClick={() => alAbrirUsuario?.(m.usuario.id)}
              disabled={!alAbrirUsuario}
              className="flex items-center gap-3 min-w-0 flex-1 text-left px-2 py-2 rounded-control enabled:hover:text-acento transition-colors enabled:cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-acento"
            >
              <Avatar usuario={m.usuario} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium truncate">
                  {m.usuario.nombre_visible}
                  {m.usuario.id === miId && <span className="text-pendiente font-normal"> (tú)</span>}
                </p>
                {m.usuario.apodo && <p className="text-xs text-pendiente truncate">{m.usuario.nombre}</p>}
              </div>
            </button>
            <EtiquetaRol rol={m.rol} />
            {soyLider && (
              <div className="flex items-center">
                <BotonIcono
                  icono={m.rol === 'lider' ? UserRound : Crown}
                  texto={m.rol === 'lider' ? 'Hacer agente' : 'Hacer líder'}
                  tamano="chico"
                  alHacerClic={() => setAccion({ tipo: 'rol', miembro: m })}
                />
                {m.usuario.id !== miId ? (
                  <BotonIcono
                    icono={UserMinus}
                    texto="Sacar del proyecto"
                    tamano="chico"
                    variante="peligro"
                    alHacerClic={() => setAccion({ tipo: 'sacar', miembro: m })}
                  />
                ) : (
                  <span className="w-7 h-7" />
                )}
              </div>
            )}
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
    </Seccion>
  )
}
