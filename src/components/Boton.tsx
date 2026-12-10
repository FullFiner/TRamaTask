import type { ReactNode } from 'react'

type Props = {
  children: ReactNode
  tipo?: 'button' | 'submit'
  deshabilitado?: boolean
  alHacerClic?: () => void
}

export default function Boton({ children, tipo = 'button', deshabilitado = false, alHacerClic }: Props) {
  return (
    <button
      type={tipo}
      disabled={deshabilitado}
      onClick={alHacerClic}
      className="w-full bg-acento text-fondo font-semibold rounded-lg py-2.5 hover:brightness-110 active:brightness-95 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {children}
    </button>
  )
}
