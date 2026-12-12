import type { ReactNode } from 'react'

type Props = {
  subtitulo: string
  children: ReactNode
}

export default function TarjetaAuth({ subtitulo, children }: Props) {
  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-sm bg-tarjeta border border-borde rounded-panel p-6 sm:p-8 shadow-nivel-3">
        <div className="text-center mb-6">
          <h1 className="text-3xl font-semibold tracking-tight">
            Trama<span className="bg-linear-to-r from-acento to-violeta bg-clip-text text-transparent">task</span>
          </h1>
          <p className="text-pendiente text-sm mt-1">{subtitulo}</p>
        </div>
        {children}
      </div>
    </main>
  )
}
