type Props = {
  tipo: 'error' | 'exito'
  texto: string
}

export default function Aviso({ tipo, texto }: Props) {
  const estilo =
    tipo === 'error'
      ? 'border-red-400/40 bg-red-400/10 text-red-300'
      : 'border-lista/40 bg-lista/10 text-lista'

  return <p className={`text-sm border rounded-lg px-3 py-2 ${estilo}`}>{texto}</p>
}
