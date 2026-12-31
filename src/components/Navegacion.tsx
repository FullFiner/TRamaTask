import { NavLink } from 'react-router-dom'
import Icono from './Icono'
import { SECCIONES } from '../lib/secciones'

export default function Navegacion({ lugar }: { lugar: 'encabezado' | 'pie' }) {
  const enPie = lugar === 'pie'

  return (
    <nav
      aria-label="Secciones"
      className={
        enPie
          ? 'sm:hidden fixed z-40 inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom,0px))] bg-tarjeta rounded-panel shadow-flotante p-1.5 grid grid-cols-3 gap-1'
          : 'hidden sm:flex items-center gap-1 pl-2 lg:pl-6'
      }
    >
      {SECCIONES.map((s) => (
        <NavLink
          key={s.ruta}
          to={s.ruta}
          className={({ isActive }) =>
            `presionable font-semibold whitespace-nowrap ${
              enPie
                ? 'flex flex-col items-center justify-center gap-0.5 h-13 rounded-hoja text-xs'
                : 'flex items-center gap-2 h-10 px-3 lg:px-4 rounded-full text-sm lg:text-base'
            } ${isActive ? 'bg-corteza text-tarjeta' : enPie ? '' : 'hover:bg-tarjeta'}`
          }
        >
          <Icono icono={s.icono} tamano={enPie ? 'grande' : 'normal'} />
          {s.nombre}
        </NavLink>
      ))}
    </nav>
  )
}
