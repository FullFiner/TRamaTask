import type { ReactNode } from 'react'

type Props = {
  children: ReactNode
  tipo?: 'button' | 'submit'
  variante?: 'primario' | 'secundario' | 'peligro'
  anchoCompleto?: boolean
  deshabilitado?: boolean
  alHacerClic?: () => void
}

const estilos = {
  primario: 'bg-acento text-fondo font-semibold hover:brightness-110 active:brightness-95',
  secundario: 'border border-borde text-texto hover:bg-fondo',
  peligro: 'bg-red-500/90 text-white font-semibold hover:bg-red-500',
}

export default function Boton({
  children,
  tipo = 'button',
  variante = 'primario',
  anchoCompleto = true,
  deshabilitado = false,
  alHacerClic,
}: Props) {
  return (
    <button
      type={tipo}
      disabled={deshabilitado}
      onClick={alHacerClic}
      className={`${estilos[variante]} ${anchoCompleto ? 'w-full' : 'px-4'} rounded-lg py-2.5 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed`}
    >
      {children}
    </button>
  )
}
