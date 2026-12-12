import { Crown, UserRound } from 'lucide-react'
import Icono from '../../components/Icono'
import type { Rol } from '../../types/db'

export default function EtiquetaRol({ rol }: { rol: Rol }) {
  const esLider = rol === 'lider'
  const estilo = esLider ? 'bg-acento/15 text-acento border-acento/40' : 'bg-pendiente/10 text-pendiente border-pendiente/30'

  return (
    <span className={`inline-flex items-center gap-1 shrink-0 text-xs font-medium px-2 py-0.5 rounded-full border ${estilo}`}>
      <Icono icono={esLider ? Crown : UserRound} tamano="chico" className="w-3 h-3" />
      {esLider ? 'Líder' : 'Agente'}
    </span>
  )
}
