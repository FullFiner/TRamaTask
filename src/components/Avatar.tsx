type Props = {
  nombre: string
  grande?: boolean
}

export default function Avatar({ nombre, grande = false }: Props) {
  const inicial = nombre.trim().charAt(0).toUpperCase() || '?'
  const tamano = grande ? 'w-14 h-14 text-xl' : 'w-9 h-9 text-sm'

  return (
    <div
      className={`${tamano} shrink-0 rounded-full bg-acento/15 border border-acento/40 text-acento font-semibold flex items-center justify-center`}
    >
      {inicial}
    </div>
  )
}
