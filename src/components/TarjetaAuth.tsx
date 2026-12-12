import { useEffect, useState, type ReactNode } from 'react'
import Logo, { SimboloLogo } from './Logo'
import FondoRed from '../features/auth/FondoRed'

type Props = {
  titulo: string
  subtitulo: string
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

export default function TarjetaAuth({ titulo, subtitulo, children }: Props) {
  const ancha = usePantallaAncha()

  return (
    <main className="relative min-h-dvh lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
      {!ancha && (
        <div className="fixed inset-0 pointer-events-none opacity-[0.18] [mask-image:linear-gradient(to_bottom,black,transparent_85%)]">
          <FondoRed />
        </div>
      )}

      <section className="relative z-10 flex flex-col min-h-dvh px-6 py-6 sm:px-10 sm:py-8">
        <Logo />
        <div className="flex-1 flex items-center justify-center py-10">
          <div className="w-full max-w-sm animate-entrar">
            <h1 className="text-3xl font-semibold tracking-tight">{titulo}</h1>
            <p className="text-pendiente mt-2 mb-8">{subtitulo}</p>
            {children}
          </div>
        </div>
      </section>

      {ancha && (
        <aside className="sticky top-3 h-[calc(100dvh-1.5rem)] m-3 ml-0 rounded-panel border border-borde bg-tarjeta/40 shadow-nivel-2 overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(var(--color-borde)_1px,transparent_1px)] bg-[size:22px_22px] opacity-60" />
          <div className="absolute -top-24 -left-16 w-96 h-96 rounded-full bg-acento/20 blur-3xl" />
          <div className="absolute -bottom-32 -right-20 w-[28rem] h-[28rem] rounded-full bg-violeta/20 blur-3xl" />
          <div className="absolute inset-x-6 top-6 bottom-48">
            <FondoRed />
          </div>
          <div className="absolute inset-x-0 bottom-0 px-10 pb-10 pt-24 bg-linear-to-t from-fondo via-fondo/80 to-transparent">
            <SimboloLogo tamano={40} />
            <h2 className="mt-4 text-3xl font-semibold tracking-tight max-w-xl text-balance">
              Organiza tu grupo como una{' '}
              <span className="bg-linear-to-r from-acento to-violeta bg-clip-text text-transparent">red</span>
            </h2>
            <p className="mt-2 text-pendiente max-w-md">
              Proyectos, tareas y encargados en un mapa que todo el equipo entiende de un vistazo.
            </p>
          </div>
        </aside>
      )}
    </main>
  )
}
