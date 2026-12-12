import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { CalendarDays } from 'lucide-react'
import EtiquetaRol from './EtiquetaRol'
import { progreso, textoEntrega, type TonoEntrega } from './resumen'
import Icono from '../../components/Icono'
import PilaAvatares from '../../components/PilaAvatares'
import { asignarColores, ColoresContext } from '../../lib/colores'
import type { MiProyecto } from '../../types/db'

const tonos: Record<TonoEntrega, string> = {
  vencida: 'text-peligro',
  cerca: 'text-revision',
  normal: 'text-pendiente',
}

export default function TarjetaProyecto({ item }: { item: MiProyecto }) {
  const { proyecto, rol } = item
  const avance = progreso(proyecto.tareas)
  const entrega = proyecto.fecha_limite ? textoEntrega(proyecto.fecha_limite) : null
  const miembros = useMemo(
    () => [...proyecto.miembros].sort((a, b) => a.unido_en.localeCompare(b.unido_en)),
    [proyecto.miembros],
  )
  const colores = useMemo(() => asignarColores(miembros.map((m) => m.usuario.id)), [miembros])
  const anchoListas = avance.total ? (avance.listas / avance.total) * 100 : 0
  const anchoRevision = avance.total ? (avance.enRevision / avance.total) * 100 : 0

  return (
    <ColoresContext.Provider value={colores}>
      <Link
        to={`/proyecto/${proyecto.id}`}
        className="group relative flex flex-col gap-4 h-full bg-tarjeta border border-borde rounded-tarjeta p-5 shadow-nivel-1 overflow-hidden transition duration-200 ease-suave hover:-translate-y-1 hover:border-acento/50 hover:shadow-nivel-2 outline-none focus-visible:ring-2 focus-visible:ring-acento focus-visible:ring-offset-2 focus-visible:ring-offset-fondo"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-6 top-0 h-px bg-linear-to-r from-transparent via-acento to-transparent opacity-0 transition-opacity duration-250 group-hover:opacity-100"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-16 left-1/2 -translate-x-1/2 w-56 h-28 rounded-full bg-acento/15 blur-2xl opacity-0 transition-opacity duration-250 group-hover:opacity-100"
        />

        <div className="relative flex items-start justify-between gap-3">
          <h3 className="text-lg font-semibold leading-tight break-words min-w-0 transition-colors group-hover:text-acento">
            {proyecto.nombre}
          </h3>
          <EtiquetaRol rol={rol} />
        </div>

        <p className="relative text-sm text-texto/70 line-clamp-2 min-h-10">
          {proyecto.descripcion || <span className="text-pendiente italic">Sin descripción</span>}
        </p>

        <div className="relative flex flex-col gap-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-pendiente">
              {avance.total === 0 ? 'Sin tareas todavía' : `${avance.total} ${avance.total === 1 ? 'tarea' : 'tareas'}`}
            </span>
            {avance.total > 0 && <span className="font-semibold tabular-nums">{avance.porcentaje}%</span>}
          </div>
          <div
            role="progressbar"
            aria-valuenow={avance.porcentaje}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Avance del proyecto"
            className="flex h-1.5 rounded-full bg-borde/70 overflow-hidden"
          >
            <span className="h-full bg-lista transition-[width] duration-500 ease-suave" style={{ width: `${anchoListas}%` }} />
            <span className="h-full bg-revision transition-[width] duration-500 ease-suave" style={{ width: `${anchoRevision}%` }} />
          </div>
        </div>

        <div className="relative mt-auto flex items-center justify-between gap-3">
          <PilaAvatares usuarios={miembros.map((m) => m.usuario)} maximo={4} tamano="mediano" />
          {entrega && (
            <span className={`flex items-center gap-1.5 text-xs font-medium ${tonos[entrega.tono]}`}>
              <Icono icono={CalendarDays} tamano="chico" />
              {entrega.texto}
            </span>
          )}
        </div>
      </Link>
    </ColoresContext.Provider>
  )
}
