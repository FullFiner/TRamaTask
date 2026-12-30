import { Link, useLocation } from 'react-router-dom'
import Logo from './Logo'
import MenuUsuario from './MenuUsuario'
import Campana from '../features/avisos/Campana'

type Props = {
  alMontarRanura: (elemento: HTMLElement | null) => void
}

export default function Encabezado({ alMontarRanura }: Props) {
  const { pathname } = useLocation()
  const enProyecto = pathname.startsWith('/proyecto/')

  return (
    <header className={`top-0 z-40 ${enProyecto ? 'fixed inset-x-0 pointer-events-none' : 'sticky bg-fondo'}`}>
      <div
        className={`h-(--alto-encabezado) flex items-center gap-2 sm:gap-3 px-3 ${enProyecto ? 'sm:px-4' : 'sm:px-6 max-w-6xl mx-auto'}`}
      >
        {enProyecto ? (
          <div ref={alMontarRanura} className="flex-1 min-w-0 flex items-center gap-2 sm:gap-3" />
        ) : (
          <>
            <Link to="/perfil" aria-label="Tramatask, mis proyectos" className="rounded-control">
              <Logo tamano={34} />
            </Link>
            <div className="flex-1" />
          </>
        )}
        <div
          className={`pointer-events-auto flex items-center gap-1 shrink-0 rounded-full p-1 ${enProyecto ? 'bg-tarjeta shadow-flotante' : ''}`}
        >
          <Campana />
          <MenuUsuario compacto={enProyecto} />
        </div>
      </div>
    </header>
  )
}
