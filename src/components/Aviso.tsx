import { CircleAlert, CircleCheck } from 'lucide-react'
import Icono from './Icono'

type Props = {
  tipo: 'error' | 'exito'
  texto: string
}

export default function Aviso({ tipo, texto }: Props) {
  const esError = tipo === 'error'
  const estilo = esError ? 'border-peligro/35 bg-peligro/10 text-peligro' : 'border-lista/35 bg-lista/10 text-lista'

  return (
    <p role={esError ? 'alert' : 'status'} className={`flex items-start gap-2 text-sm border rounded-control px-3 py-2 ${estilo}`}>
      <Icono icono={esError ? CircleAlert : CircleCheck} className="mt-0.5" />
      <span className="min-w-0">{texto}</span>
    </p>
  )
}
