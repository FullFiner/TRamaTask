import Avatar from '../../components/Avatar'
import EtiquetaRol from './EtiquetaRol'
import { ancestros, type Arbol } from '../tareas/arbol'
import { colorEstado, ESTADOS, nombreEstado } from '../tareas/estados'
import { estaVencida, formatearFecha } from '../../lib/fechas'
import type { Rol, UsuarioResumen } from '../../types/db'

type Props = {
  usuario: UsuarioResumen
  rol: Rol | null
  arbol: Arbol
  esYo: boolean
  alAbrirTarea: (id: string) => void
}

export default function PanelUsuario({ usuario, rol, arbol, esYo, alAbrirTarea }: Props) {
  const tareas = [...arbol.porId.values()].filter((t) => t.encargados.includes(usuario.id))
  const listas = tareas.filter((t) => t.estado === 'lista').length
  const vencidas = tareas.filter((t) => estaVencida(t.fecha_limite, t.estado)).length

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-4">
        <Avatar nombre={usuario.nombre_visible} grande />
        <div className="min-w-0 flex-1">
          <h2 className="text-xl font-semibold truncate">
            {usuario.nombre_visible}
            {esYo && <span className="text-pendiente font-normal text-base"> (tú)</span>}
          </h2>
          {usuario.apodo && <p className="text-sm text-pendiente truncate">{usuario.nombre}</p>}
          {rol ? (
            <div className="mt-1">
              <EtiquetaRol rol={rol} />
            </div>
          ) : (
            <p className="text-xs text-pendiente mt-1">Ya no es miembro del proyecto</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <Dato valor={tareas.length} texto={tareas.length === 1 ? 'tarea' : 'tareas'} />
        <Dato valor={listas} texto={listas === 1 ? 'lista' : 'listas'} color={colorEstado.lista} />
        <Dato valor={vencidas} texto={vencidas === 1 ? 'vencida' : 'vencidas'} color={vencidas > 0 ? '#FCA5A5' : undefined} />
      </div>

      {tareas.length === 0 && (
        <p className="text-sm text-pendiente italic">No es encargado de ninguna tarea en este proyecto.</p>
      )}

      {ESTADOS.map((estado) => {
        const grupo = tareas.filter((t) => t.estado === estado)
        if (grupo.length === 0) return null
        return (
          <section key={estado} className="flex flex-col gap-2">
            <h3 className="text-xs uppercase tracking-wider flex items-center gap-2" style={{ color: colorEstado[estado] }}>
              <span className="w-2 h-2 rounded-full" style={{ background: colorEstado[estado] }} />
              {nombreEstado[estado]} ({grupo.length})
            </h3>
            <ul className="flex flex-col gap-1">
              {grupo.map((t) => {
                const madre = ancestros(arbol, t).at(-1)
                const vencida = estaVencida(t.fecha_limite, t.estado)
                return (
                  <li key={t.id}>
                    <button
                      type="button"
                      onClick={() => alAbrirTarea(t.id)}
                      className="w-full text-left rounded-lg px-3 py-2 bg-tarjeta border border-borde hover:border-acento/60 cursor-pointer flex flex-col gap-0.5"
                    >
                      <span className="text-sm font-medium break-words">{t.titulo}</span>
                      <span className="text-xs text-pendiente flex gap-2 flex-wrap">
                        {madre && <span>En: {madre.titulo}</span>}
                        {t.fecha_limite && (
                          <span className={vencida ? 'text-red-300' : ''}>
                            {vencida ? 'Venció ' : 'Vence '}
                            {formatearFecha(t.fecha_limite)}
                          </span>
                        )}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </section>
        )
      })}
    </div>
  )
}

function Dato({ valor, texto, color }: { valor: number; texto: string; color?: string }) {
  return (
    <div className="bg-tarjeta border border-borde rounded-xl p-3">
      <p className="text-xl font-semibold" style={color ? { color } : undefined}>
        {valor}
      </p>
      <p className="text-xs text-pendiente">{texto}</p>
    </div>
  )
}
