import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import Icono from '../../components/Icono'
import SimboloEstado from '../../components/SimboloEstado'
import Tooltip from '../../components/Tooltip'
import { ESTADOS, nombreEstado } from '../tareas/estados'

const CLAVE = 'tramatask:leyenda'

function leer() {
  try {
    return localStorage.getItem(CLAVE) !== 'oculta'
  } catch {
    return true
  }
}

export default function Leyenda() {
  const [visible, setVisible] = useState(leer)

  function alternar() {
    const nuevo = !visible
    setVisible(nuevo)
    localStorage.setItem(CLAVE, nuevo ? 'visible' : 'oculta')
  }

  return (
    <div className="pointer-events-auto bg-tarjeta rounded-full shadow-flotante flex items-center gap-4 h-11 pl-5 pr-1.5">
      {visible &&
        ESTADOS.map((estado) => (
          <span key={estado} className="flex items-center gap-1.5 text-sm font-semibold whitespace-nowrap">
            <SimboloEstado estado={estado} className={estado === 'lista' ? 'text-savia' : ''} />
            {nombreEstado[estado]}
          </span>
        ))}
      {!visible && <span className="text-sm font-semibold">Leyenda</span>}
      <Tooltip texto={visible ? 'Ocultar leyenda' : 'Mostrar leyenda'}>
        <button
          type="button"
          onClick={alternar}
          aria-label={visible ? 'Ocultar leyenda' : 'Mostrar leyenda'}
          className="presionable w-8 h-8 flex items-center justify-center rounded-full hover:bg-corteza hover:text-tarjeta"
        >
          <Icono icono={visible ? EyeOff : Eye} />
        </button>
      </Tooltip>
    </div>
  )
}
