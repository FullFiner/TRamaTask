import { Link } from 'react-router-dom'
import { ArrowLeft, Settings2, UserPlus, Users } from 'lucide-react'
import AnilloProgreso from '../../components/AnilloProgreso'
import Icono from '../../components/Icono'
import PilaAvatares from '../../components/PilaAvatares'
import Tooltip from '../../components/Tooltip'
import EtiquetaRol from '../proyectos/EtiquetaRol'
import SelectorVista from './SelectorVista'
import type { VistaProyecto } from './useVista'
import type { Rol, UsuarioResumen } from '../../types/db'

type Props = {
  nombre: string
  porcentaje: number
  miembros: UsuarioResumen[]
  miRol: Rol
  vista: VistaProyecto
  alCambiarVista: (vista: VistaProyecto) => void
  alAbrirProyecto: () => void
  alAbrirMiembros: () => void
}

const estiloIcono =
  'presionable w-10 h-10 flex items-center justify-center rounded-full hover:bg-corteza hover:text-tarjeta shrink-0'

export default function BarraProyecto({ nombre, porcentaje, miembros, miRol, vista, alCambiarVista, alAbrirProyecto, alAbrirMiembros }: Props) {
  const esLider = miRol === 'lider'

  return (
    <>
      <div className="pointer-events-auto min-w-0 bg-tarjeta rounded-full shadow-flotante p-1 flex items-center gap-1 max-sm:flex-1">
        <Tooltip texto="Mis proyectos" lado="abajo">
          <Link to="/perfil" aria-label="Mis proyectos" className={estiloIcono}>
            <Icono icono={ArrowLeft} tamano="grande" />
          </Link>
        </Tooltip>
        <button
          type="button"
          onClick={alAbrirProyecto}
          className="min-w-0 truncate text-lg font-bold rounded-md transition-colors duration-150 hover:text-acento"
        >
          {nombre}
        </button>
        <span className="hidden lg:inline-flex pl-2">
          <EtiquetaRol rol={miRol} />
        </span>
        <span className="hidden min-[900px]:inline-flex pl-1">
          <Tooltip texto="Avance del proyecto" lado="abajo">
            <button
              type="button"
              onClick={alAbrirProyecto}
              aria-label={`Avance del proyecto: ${porcentaje}%`}
              className="presionable flex items-center gap-2 h-10 px-2.5 rounded-full hover:bg-elevada"
            >
              <AnilloProgreso porcentaje={porcentaje} tamano={22} grosor={5} />
              <span className="font-bold tabular-nums">{porcentaje}%</span>
            </button>
          </Tooltip>
        </span>
        <span className="hidden min-[900px]:inline-flex">
          <Tooltip texto="Ajustes del proyecto" lado="abajo">
            <button type="button" onClick={alAbrirProyecto} aria-label="Ajustes del proyecto" className={estiloIcono}>
              <Icono icono={Settings2} tamano="grande" />
            </button>
          </Tooltip>
        </span>
      </div>

      <div className="hidden sm:flex flex-[1_0_auto] justify-center">
        <SelectorVista vista={vista} alCambiar={alCambiarVista} />
      </div>

      <div className="pointer-events-auto shrink-0 flex items-center gap-2 bg-tarjeta rounded-full shadow-flotante p-1">
        <span className="hidden md:inline-flex pl-1.5">
          <button
            type="button"
            onClick={alAbrirMiembros}
            aria-label="Ver miembros"
            className="presionable flex items-center h-10 rounded-full"
          >
            <PilaAvatares usuarios={miembros} maximo={4} tamano="mediano" lado="abajo" />
          </button>
        </span>
        <button
          type="button"
          onClick={alAbrirMiembros}
          aria-label={esLider ? 'Invitar' : `Miembros (${miembros.length})`}
          className={`presionable h-10 min-w-10 flex items-center justify-center gap-2 rounded-full px-2.5 md:px-4 font-bold ${esLider ? 'bg-acento text-tarjeta hover:bg-corteza' : 'hover:bg-elevada'}`}
        >
          <Icono icono={esLider ? UserPlus : Users} />
          <span className="hidden md:inline">{esLider ? 'Invitar' : `Miembros (${miembros.length})`}</span>
        </button>
      </div>
    </>
  )
}
