import { Link } from 'react-router-dom'
import EtiquetaRol from './EtiquetaRol'
import type { MiProyecto } from '../../types/db'

export default function TarjetaProyecto({ item }: { item: MiProyecto }) {
  const { proyecto, rol } = item
  const cantidad = proyecto.miembros[0]?.count ?? 0

  return (
    <Link
      to={`/proyecto/${proyecto.id}`}
      className="group flex flex-col gap-3 bg-tarjeta border border-borde rounded-2xl p-5 hover:border-acento/60 transition"
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-semibold text-lg leading-tight group-hover:text-acento transition break-words min-w-0">
          {proyecto.nombre}
        </h3>
        <EtiquetaRol rol={rol} />
      </div>
      <p className="text-sm text-texto/70 line-clamp-2 min-h-10">
        {proyecto.descripcion || <span className="text-pendiente italic">Sin descripción</span>}
      </p>
      <p className="text-xs text-pendiente">
        {cantidad} {cantidad === 1 ? 'miembro' : 'miembros'}
      </p>
    </Link>
  )
}
