import { Link } from 'react-router-dom'
import { ArrowLeft, Settings2, UserPlus, Users } from 'lucide-react'
import AnilloProgreso from '../../components/AnilloProgreso'
import Icono from '../../components/Icono'
import PilaAvatares from '../../components/PilaAvatares'
import Tooltip from '../../components/Tooltip'
import EtiquetaRol from '../proyectos/EtiquetaRol'
import type { Rol, UsuarioResumen } from '../../types/db'

type Props = {
  nombre: string
  porcentaje: number
  miembros: UsuarioResumen[]
  miRol: Rol
  alAbrirProyecto: () => void
  alAbrirMiembros: () => void
}

const estiloIcono =
  'w-9 h-9 flex items-center justify-center rounded-control text-pendiente hover:text-texto hover:bg-elevada transition cursor-pointer shrink-0 outline-none focus-visible:ring-2 focus-visible:ring-acento'

export default function BarraProyecto({ nombre, porcentaje, miembros, miRol, alAbrirProyecto, alAbrirMiembros }: Props) {
  const esLider = miRol === 'lider'

  return (
    <div className="pointer-events-auto vidrio border border-borde rounded-tarjeta shadow-nivel-2 h-14 pl-1.5 pr-2 flex items-center gap-2 sm:gap-3 animate-entrar">
      <Tooltip texto="Mis proyectos" lado="abajo">
        <Link to="/perfil" aria-label="Mis proyectos" className={estiloIcono}>
          <Icono icono={ArrowLeft} tamano="grande" />
        </Link>
      </Tooltip>

      <button
        type="button"
        onClick={alAbrirProyecto}
        className="min-w-0 font-titulo text-base sm:text-lg font-semibold truncate hover:text-acento transition-colors cursor-pointer outline-none focus-visible:underline"
      >
        {nombre}
      </button>
      <span className="hidden md:inline-flex">
        <EtiquetaRol rol={miRol} />
      </span>

      <div className="flex-1" />

      <span className="hidden sm:inline-flex">
        <Tooltip texto="Avance del proyecto" lado="abajo">
          <button
            type="button"
            onClick={alAbrirProyecto}
            aria-label={`Avance del proyecto: ${porcentaje}%`}
            className="flex items-center gap-2 h-9 px-2 rounded-control hover:bg-elevada transition cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-acento"
          >
            <AnilloProgreso porcentaje={porcentaje} tamano={24} grosor={3.5} />
            <span className="text-sm font-semibold tabular-nums">{porcentaje}%</span>
          </button>
        </Tooltip>
      </span>

      <span className="hidden md:inline-flex">
        <Tooltip texto="Ver miembros" lado="abajo">
          <button
            type="button"
            onClick={alAbrirMiembros}
            aria-label="Ver miembros"
            className="flex items-center h-9 px-2 rounded-control hover:bg-elevada transition cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-acento"
          >
            <PilaAvatares usuarios={miembros} maximo={4} tamano="mediano" />
          </button>
        </Tooltip>
      </span>

      <button
        type="button"
        onClick={alAbrirMiembros}
        className={`h-9 flex items-center gap-2 rounded-control px-2.5 sm:px-3 text-sm font-medium transition cursor-pointer shrink-0 outline-none focus-visible:ring-2 focus-visible:ring-acento ${esLider ? 'bg-linear-to-r from-acento to-violeta text-fondo font-semibold hover:brightness-110 hover:shadow-brillo' : 'bg-elevada/60 border border-borde hover:bg-elevada'}`}
      >
        <Icono icono={esLider ? UserPlus : Users} />
        <span className="hidden sm:inline">{esLider ? 'Invitar' : `Miembros (${miembros.length})`}</span>
      </button>

      <Tooltip texto="Ajustes del proyecto" lado="abajo">
        <button type="button" onClick={alAbrirProyecto} aria-label="Ajustes del proyecto" className={estiloIcono}>
          <Icono icono={Settings2} tamano="grande" />
        </button>
      </Tooltip>
    </div>
  )
}
