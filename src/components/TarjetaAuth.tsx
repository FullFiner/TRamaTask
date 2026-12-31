import { useEffect, useState, type ReactNode } from 'react'
import Logo from './Logo'
import ArbolAfiche from '../features/auth/ArbolAfiche'

type Props = {
  titulo: string
  subtitulo: string
  brotes: number
  children: ReactNode
}

const CONSULTA_ANCHA = '(min-width: 1024px)'

function usePantallaAncha() {
  const [ancha, setAncha] = useState(() => window.matchMedia(CONSULTA_ANCHA).matches)

  useEffect(() => {
    const consulta = window.matchMedia(CONSULTA_ANCHA)
    const alCambiar = () => setAncha(consulta.matches)
    consulta.addEventListener('change', alCambiar)
    return () => consulta.removeEventListener('change', alCambiar)
  }, [])

  return ancha
}

export default function TarjetaAuth({ titulo, subtitulo, brotes, children }: Props) {
  const ancha = usePantallaAncha()

  return (
    <main className="min-h-dvh lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
      {!ancha && (
        <div className="h-52 bg-polen rounded-bl-[72px] overflow-hidden">
          <ArbolAfiche brotes={brotes} soloCopa className="w-full h-full" />
        </div>
      )}

      <section className="flex flex-col px-6 py-6 sm:px-12 sm:py-9">
        <Logo tamano={40} />
        <div className="flex-1 flex items-center">
          <div className="w-full max-w-md mx-auto py-8 sm:py-10">
            <h1 className="text-4xl font-bold">{titulo}</h1>
            <p className="text-lg mt-2 mb-7">{subtitulo}</p>
            {children}
          </div>
        </div>
      </section>

      {ancha && (
        <aside className="sticky top-0 h-dvh bg-polen rounded-bl-[180px] overflow-hidden flex flex-col">
          <p className="font-titulo font-bold text-4xl text-balance max-w-xl px-14 pt-10">
            Un trabajo en grupo, repartido en ramas
          </p>
          <div className="flex-1 min-h-0">
            <ArbolAfiche brotes={brotes} className="w-full h-full" />
          </div>
        </aside>
      )}
    </main>
  )
}
