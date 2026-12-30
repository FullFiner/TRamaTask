import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { CalendarDays } from 'lucide-react'
import EtiquetaRol from './EtiquetaRol'
import { progreso, textoEntrega, type TonoEntrega } from './resumen'
import Espiga from '../../components/Espiga'
import Icono from '../../components/Icono'
import PilaAvatares from '../../components/PilaAvatares'
import { asignarColores, ColoresContext } from '../../lib/colores'
import type { MiProyecto } from '../../types/db'

type Props = {
  item: MiProyecto
  lado: 'izq' | 'der'
}

const tonos: Record<TonoEntrega, string> = {
  vencida: 'text-peligro font-bold',
  cerca: 'text-revision font-bold',
  normal: '',
}

export default function TarjetaProyecto({ item, lado }: Props) {
  const { proyecto, rol } = item
  const avance = progreso(proyecto.tareas)
  const entrega = proyecto.fecha_limite ? textoEntrega(proyecto.fecha_limite) : null
  const miembros = useMemo(
    () => [...proyecto.miembros].sort((a, b) => a.unido_en.localeCompare(b.unido_en)),
    [proyecto.miembros],
  )
  const colores = useMemo(() => asignarColores(miembros.map((m) => m.usuario.id)), [miembros])

  return (
    <ColoresContext.Provider value={colores}>
      <Link
        to={`/proyecto/${proyecto.id}`}
        className={`group block bg-tarjeta rounded-hoja-der p-6 sm:p-7 transition-transform duration-200 ease-suave active:scale-[0.985] [@media(hover:hover)]:hover:rotate-(--giro) ${lado === 'izq' ? 'origin-left sm:origin-right sm:rounded-hoja-izq [--giro:0.7deg] sm:[--giro:-0.7deg]' : 'origin-left [--giro:0.7deg]'}`}
      >
        <EtiquetaRol rol={rol} />
        <h3 className="font-titulo text-2xl font-bold break-words mt-1 transition-colors duration-150 group-hover:text-acento">
          {proyecto.nombre}
        </h3>
        {proyecto.descripcion && <p className="mt-1.5 line-clamp-2">{proyecto.descripcion}</p>}

        <div className="mt-4">
          <Espiga
            etiqueta="Avance del proyecto"
            listas={avance.listas}
            enRevision={avance.enRevision}
            total={avance.total}
            porcentaje={avance.porcentaje}
          />
          <p className="mt-1.5 text-sm">
            {avance.total === 0 ? (
              'Sin tareas todavía'
            ) : (
              <>
                <span className="font-bold tabular-nums">{avance.porcentaje}% listo</span>, {avance.total}{' '}
                {avance.total === 1 ? 'tarea' : 'tareas'}
              </>
            )}
          </p>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <PilaAvatares usuarios={miembros.map((m) => m.usuario)} maximo={4} tamano="mediano" />
          {entrega && (
            <span className={`flex items-center gap-1.5 text-sm ${tonos[entrega.tono]}`}>
              <Icono icono={CalendarDays} tamano="chico" />
              {entrega.texto}
            </span>
          )}
        </div>
      </Link>
    </ColoresContext.Provider>
  )
}
