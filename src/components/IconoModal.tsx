import { CircleHelp, TriangleAlert } from 'lucide-react'
import Icono from './Icono'

export default function IconoModal({ peligro = false }: { peligro?: boolean }) {
  return (
    <span
      className={`w-10 h-10 shrink-0 rounded-full flex items-center justify-center ring-1 ${peligro ? 'bg-peligro/12 text-peligro ring-peligro/30' : 'bg-acento/12 text-acento ring-acento/30'}`}
    >
      <Icono icono={peligro ? TriangleAlert : CircleHelp} tamano="grande" />
    </span>
  )
}
