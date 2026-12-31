import { CircleAlert, CircleCheck } from 'lucide-react'
import Icono from './Icono'

type Props = {
  tipo: 'error' | 'exito'
  texto: string
}

export default function Aviso({ tipo, texto }: Props) {
  const esError = tipo === 'error'
  const estilo = esError ? 'bg-peligro/10 text-peligro' : 'bg-savia-clara text-lista'

  return (
    <p role={esError ? 'alert' : 'status'} className={`flex items-start gap-2.5 text-sm font-medium rounded-control px-3.5 py-2.5 ${estilo}`}>
      <Icono icono={esError ? CircleAlert : CircleCheck} className="mt-[3px]" />
      <span className="min-w-0">{texto}</span>
    </p>
  )
}
