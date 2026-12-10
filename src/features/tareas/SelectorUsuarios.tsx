import Avatar from '../../components/Avatar'
import type { UsuarioResumen } from '../../types/db'

type Props = {
  opciones: UsuarioResumen[]
  elegidos: string[]
  alCambiar: (ids: string[]) => void
  etiquetas?: Map<string, string>
}

export default function SelectorUsuarios({ opciones, elegidos, alCambiar, etiquetas }: Props) {
  function alternar(id: string) {
    alCambiar(elegidos.includes(id) ? elegidos.filter((e) => e !== id) : [...elegidos, id])
  }

  return (
    <ul className="flex flex-col gap-1 max-h-48 overflow-y-auto">
      {opciones.map((u) => {
        const marcado = elegidos.includes(u.id)
        return (
          <li key={u.id}>
            <button
              type="button"
              onClick={() => alternar(u.id)}
              className={`w-full flex items-center gap-3 rounded-lg px-2 py-1.5 text-left border transition cursor-pointer ${marcado ? 'border-acento/60 bg-acento/10' : 'border-transparent hover:bg-fondo'}`}
            >
              <Avatar usuario={u} />
              <span className="text-sm flex-1 truncate">{u.nombre_visible}</span>
              {etiquetas?.get(u.id) && <span className="text-xs text-pendiente">{etiquetas.get(u.id)}</span>}
              <span
                className={`w-5 h-5 rounded border flex items-center justify-center text-xs ${marcado ? 'bg-acento border-acento text-fondo' : 'border-borde'}`}
              >
                {marcado ? '✓' : ''}
              </span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}
