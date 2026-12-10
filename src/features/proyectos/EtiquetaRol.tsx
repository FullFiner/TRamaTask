import type { Rol } from '../../types/db'

export default function EtiquetaRol({ rol }: { rol: Rol }) {
  const estilo =
    rol === 'lider'
      ? 'bg-acento/15 text-acento border-acento/40'
      : 'bg-pendiente/10 text-pendiente border-pendiente/30'

  return (
    <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${estilo}`}>
      {rol === 'lider' ? 'Líder' : 'Agente'}
    </span>
  )
}
