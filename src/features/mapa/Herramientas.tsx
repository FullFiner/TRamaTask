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
    <Tooltip texto={texto}>
      <button
        type="button"
        onClick={alHacerClic}
        disabled={deshabilitado}
        aria-label={texto}
        className="w-8 h-8 flex items-center justify-center rounded-md text-pendiente hover:text-texto hover:bg-elevada transition cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-acento disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent"
      >
        <Icono icono={icono} />
      </button>
    </Tooltip>
  )
}

function Separador() {
  return <span aria-hidden="true" className="w-px h-5 bg-borde mx-0.5" />
}

export default function Herramientas({ alEncuadrar, alPlegarTodo, alDesplegarTodo, hayRamas }: Props) {
  const { zoomIn, zoomOut, zoomTo } = useReactFlow()
  const { zoom } = useViewport()

  return (
    <div role="toolbar" aria-label="Herramientas del mapa" className="pointer-events-auto vidrio border border-borde rounded-tarjeta shadow-nivel-2 p-1 flex items-center gap-0.5">
      <Herramienta icono={ZoomOut} texto="Alejar" alHacerClic={() => zoomOut({ duration: 200 })} />
      <Tooltip texto="Tamaño real">
        <button
          type="button"
          onClick={() => zoomTo(1, { duration: 250 })}
          aria-label={`Zoom ${Math.round(zoom * 100)}%, volver al tamaño real`}
          className="w-12 h-8 rounded-md text-xs font-medium text-pendiente tabular-nums hover:text-texto hover:bg-elevada transition cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-acento"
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
