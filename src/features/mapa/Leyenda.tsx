import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import Icono from '../../components/Icono'
import Tooltip from '../../components/Tooltip'
import { ESTADOS, nombreEstado } from '../tareas/estados'
import type { EstadoTarea } from '../../types/db'

const CLAVE = 'tramatask:leyenda'

const puntos: Record<EstadoTarea, string> = {
  pendiente: 'bg-pendiente',
  en_revision: 'bg-revision',
  lista: 'bg-lista',
}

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
    <div className="pointer-events-auto vidrio border border-borde rounded-control shadow-nivel-1 flex items-center gap-3 h-9 pl-3 pr-1">
      {visible &&
        ESTADOS.map((estado) => (
          <span key={estado} className="flex items-center gap-1.5 text-xs text-pendiente whitespace-nowrap">
            <span className={`w-2 h-2 rounded-full ${puntos[estado]}`} />
            {nombreEstado[estado]}
          </span>
        ))}
      {!visible && <span className="text-xs text-pendiente">Leyenda</span>}
      <Tooltip texto={visible ? 'Ocultar leyenda' : 'Mostrar leyenda'}>
        <button
          type="button"
          onClick={alternar}
          aria-label={visible ? 'Ocultar leyenda' : 'Mostrar leyenda'}
          className="w-7 h-7 flex items-center justify-center rounded-md text-pendiente hover:text-texto hover:bg-elevada transition cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-acento"
        >
          <Icono icono={visible ? EyeOff : Eye} tamano="chico" />
        </button>
      </Tooltip>
    </div>
  )
}
