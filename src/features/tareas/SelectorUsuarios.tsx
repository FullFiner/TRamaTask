import { Check } from 'lucide-react'
import Avatar from '../../components/Avatar'
import Icono from '../../components/Icono'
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
    <ul className="flex flex-col gap-1 max-h-56 overflow-y-auto p-1 -m-1">
      {opciones.map((u) => {
        const marcado = elegidos.includes(u.id)
        return (
          <li key={u.id}>
            <button
              type="button"
              onClick={() => alternar(u.id)}
              aria-pressed={marcado}
              className={`presionable w-full flex items-center gap-3 rounded-full pl-1.5 pr-2.5 py-1.5 text-left ${marcado ? 'bg-savia-clara' : 'hover:bg-elevada'}`}
            >
              <Avatar usuario={u} />
              <span className="font-medium flex-1 truncate">{u.nombre_visible}</span>
              {etiquetas?.get(u.id) && <span className="text-sm text-pendiente">{etiquetas.get(u.id)}</span>}
              <span
                className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors duration-150 ${marcado ? 'bg-savia border-savia text-tarjeta' : 'border-borde-fuerte'}`}
              >
                {marcado && <Icono icono={Check} tamano="chico" />}
              </span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}
