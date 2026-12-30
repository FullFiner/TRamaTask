import { CircleHelp, TriangleAlert } from 'lucide-react'
import Icono from './Icono'

export default function IconoModal({ peligro = false }: { peligro?: boolean }) {
  return (
    <span className={`shrink-0 mt-1 ${peligro ? 'text-peligro' : 'text-acento'}`}>
      <Icono icono={peligro ? TriangleAlert : CircleHelp} tamano="enorme" />
    </span>
  )
}
