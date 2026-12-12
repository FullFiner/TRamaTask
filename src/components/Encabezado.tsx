import { useEffect, useRef } from 'react'
import { Link, useLocation } from 'react-router-dom'
import Logo from './Logo'
import Buscador from './Buscador'
import MenuUsuario from './MenuUsuario'
import Campana from '../features/avisos/Campana'
import { useBusqueda } from '../features/proyectos/busqueda'

export default function Encabezado() {
  const { pathname } = useLocation()
  const enPerfil = pathname === '/perfil'
  const [busqueda, setBusqueda] = useBusqueda()
  const buscador = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!enPerfil) return
    function alTeclear(e: KeyboardEvent) {
      if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return
      const destino = e.target as HTMLElement | null
      if (destino?.closest('input, textarea, select, [contenteditable="true"]')) return
      e.preventDefault()
      buscador.current?.focus()
    }
    window.addEventListener('keydown', alTeclear)
    return () => window.removeEventListener('keydown', alTeclear)
  }, [enPerfil])

  return (
    <header className="sticky top-0 z-40 border-b border-borde vidrio">
      <div className="max-w-5xl mx-auto px-3 sm:px-4 h-(--alto-encabezado) flex items-center gap-3 sm:gap-4">
        <Link
          to="/perfil"
          aria-label="Tramatask, mis proyectos"
          className="shrink-0 rounded-control outline-none focus-visible:ring-2 focus-visible:ring-acento"
        >
          <span className="sm:hidden">
            <Logo conTexto={false} tamano={26} />
          </span>
          <span className="hidden sm:inline-flex">
            <Logo tamano={26} />
          </span>
        </Link>
        <div className="flex-1 flex justify-center">
          {enPerfil && (
            <div className="hidden sm:block w-full max-w-sm">
              <Buscador ref={buscador} valor={busqueda} alCambiar={setBusqueda} atajo />
            </div>
          )}
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <Campana />
          <MenuUsuario />
        </div>
      </div>
    </header>
  )
}
