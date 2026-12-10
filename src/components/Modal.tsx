import { useEffect, type ReactNode } from 'react'

type Props = {
  titulo: string
  abierto: boolean
  alCerrar: () => void
  children: ReactNode
}

export default function Modal({ titulo, abierto, alCerrar, children }: Props) {
  useEffect(() => {
    if (!abierto) return
    function alPresionar(e: KeyboardEvent) {
      if (e.key === 'Escape') alCerrar()
    }
    window.addEventListener('keydown', alPresionar)
    return () => window.removeEventListener('keydown', alPresionar)
  }, [abierto, alCerrar])

  if (!abierto) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60" onClick={alCerrar} />
      <div
        role="dialog"
        aria-modal="true"
        className="relative w-full max-w-md bg-tarjeta border border-borde rounded-2xl p-6 shadow-2xl shadow-black/40"
      >
        <h2 className="text-lg font-semibold mb-4">{titulo}</h2>
        {children}
      </div>
    </div>
  )
}
