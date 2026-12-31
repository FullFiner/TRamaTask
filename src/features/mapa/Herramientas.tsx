import { useReactFlow, useViewport } from '@xyflow/react'
import { ChevronsDownUp, ChevronsUpDown, Maximize, ZoomIn, ZoomOut, type LucideIcon } from 'lucide-react'
import Icono from '../../components/Icono'
import Tooltip from '../../components/Tooltip'

type Props = {
  alEncuadrar: () => void
  alPlegarTodo: () => void
  alDesplegarTodo: () => void
  hayRamas: boolean
}

function Herramienta({ icono, texto, alHacerClic, deshabilitado = false }: { icono: LucideIcon; texto: string; alHacerClic: () => void; deshabilitado?: boolean }) {
  return (
    <Tooltip texto={texto} lado="derecha">
      <button
        type="button"
        onClick={alHacerClic}
        disabled={deshabilitado}
        aria-label={texto}
        className="presionable w-10 h-10 flex items-center justify-center rounded-full enabled:hover:bg-corteza enabled:hover:text-tarjeta disabled:opacity-35 disabled:cursor-not-allowed"
      >
        <Icono icono={icono} />
      </button>
    </Tooltip>
  )
}

function Separador() {
  return <span aria-hidden="true" className="bg-borde w-0.5 h-5 sm:w-5 sm:h-0.5" />
}

export default function Herramientas({ alEncuadrar, alPlegarTodo, alDesplegarTodo, hayRamas }: Props) {
  const { zoomIn, zoomOut, zoomTo } = useReactFlow()
  const { zoom } = useViewport()

  return (
    <div role="toolbar" aria-label="Herramientas del mapa" className="pointer-events-auto bg-tarjeta rounded-full shadow-flotante p-1 flex sm:flex-col items-center gap-0.5">
      <Herramienta icono={ZoomOut} texto="Alejar" alHacerClic={() => zoomOut({ duration: 200 })} />
      <Tooltip texto="Tamaño real" lado="derecha">
        <button
          type="button"
          onClick={() => zoomTo(1, { duration: 250 })}
          aria-label={`Zoom ${Math.round(zoom * 100)}%, volver al tamaño real`}
          className="presionable w-11 h-9 rounded-full text-xs font-bold tabular-nums hover:bg-corteza hover:text-tarjeta"
        >
          {Math.round(zoom * 100)}%
        </button>
      </Tooltip>
      <Herramienta icono={ZoomIn} texto="Acercar" alHacerClic={() => zoomIn({ duration: 200 })} />
      <Separador />
      <Herramienta icono={Maximize} texto="Centrar todo" alHacerClic={alEncuadrar} />
      <Separador />
      <Herramienta icono={ChevronsDownUp} texto="Plegar todo" alHacerClic={alPlegarTodo} deshabilitado={!hayRamas} />
      <Herramienta icono={ChevronsUpDown} texto="Desplegar todo" alHacerClic={alDesplegarTodo} deshabilitado={!hayRamas} />
    </div>
  )
}
