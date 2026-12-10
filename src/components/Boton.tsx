import type { ReactNode } from 'react'

type Props = {
  children: ReactNode
  tipo?: 'button' | 'submit'
}

export default function Boton({ children, tipo = 'button' }: Props) {
  return (
    <button
      type={tipo}
      className="w-full bg-acento text-fondo font-semibold rounded-lg py-2.5 hover:brightness-110 active:brightness-95 transition cursor-pointer"
    >
      {children}
    </button>
  )
}
