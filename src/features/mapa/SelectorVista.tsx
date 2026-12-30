import ControlSegmentado from '../../components/ControlSegmentado'
import type { VistaProyecto } from './useVista'

type Props = {
  vista: VistaProyecto
  alCambiar: (vista: VistaProyecto) => void
}

export default function SelectorVista({ vista, alCambiar }: Props) {
  return (
    <div className="pointer-events-auto rounded-full shadow-flotante flex">
      <ControlSegmentado
        etiqueta="Cómo ver el proyecto"
        valor={vista}
        alCambiar={alCambiar}
        opciones={[
          { valor: 'mapa', etiqueta: 'Mapa' },
          { valor: 'lista', etiqueta: 'Lista' },
        ]}
      />
    </div>
  )
}
