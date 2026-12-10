import type { ReactNode } from 'react'

type Props = {
  subtitulo: string
  children: ReactNode
}

export default function TarjetaAuth({ subtitulo, children }: Props) {
  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-sm bg-tarjeta border border-borde rounded-2xl p-6 sm:p-8 shadow-xl shadow-black/30">
        <div className="text-center mb-6">
          <h1 className="text-3xl font-bold tracking-tight">
            Trama<span className="text-acento">task</span>
          </h1>
          <p className="text-pendiente text-sm mt-1">{subtitulo}</p>
        </div>
        {children}
      </div>
    </main>
  )
}
