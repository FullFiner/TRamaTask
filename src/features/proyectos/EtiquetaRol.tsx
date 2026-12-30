import { Crown, UserRound } from 'lucide-react'
import Icono from '../../components/Icono'
import type { Rol } from '../../types/db'

export default function EtiquetaRol({ rol }: { rol: Rol }) {
  const esLider = rol === 'lider'

  return (
    <span className={`inline-flex items-center gap-1.5 shrink-0 text-sm font-semibold ${esLider ? 'text-acento' : 'text-pendiente'}`}>
      <Icono icono={esLider ? Crown : UserRound} tamano="chico" />
      {esLider ? 'Líder' : 'Agente'}
    </span>
  )
}
