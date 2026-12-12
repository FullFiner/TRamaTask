import { useState } from 'react'
import { Leaf, X } from 'lucide-react'
import Modal from '../../components/Modal'
import Campo from '../../components/Campo'
import Boton from '../../components/Boton'
import Aviso from '../../components/Aviso'
import Icono from '../../components/Icono'
import { lanzarRamazo } from './api'
import { GRUPOS, RAMAZOS, type Ramazo } from './catalogo'
import ImagenRamazo from './ImagenRamazo'
import { mensajeError } from '../../lib/mensajeError'
import type { UsuarioResumen } from '../../types/db'

type Props = {
  abierto: boolean
  para: UsuarioResumen
  idProyecto: string
  tarea: { id: string; titulo: string } | null
  alCerrar: () => void
  alLanzar: (ramazo: Ramazo) => void
}

export default function LanzarRamazo({ abierto, para, alCerrar, ...resto }: Props) {
  return (
    <Modal titulo={`Lanzarle un ramazo a ${para.nombre_visible}`} abierto={abierto} alCerrar={alCerrar}>
      <Contenido para={para} alCerrar={alCerrar} {...resto} />
    </Modal>
  )
}

function Contenido({ para, idProyecto, tarea, alCerrar, alLanzar }: Omit<Props, 'abierto'>) {
  const [elegido, setElegido] = useState<Ramazo>(RAMAZOS[0])
  const [grupo, setGrupo] = useState<Ramazo['grupo'] | null>(null)
  const [mensaje, setMensaje] = useState('')
  const [conTarea, setConTarea] = useState(tarea !== null)
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  async function lanzar() {
    setError('')
    setEnviando(true)
    try {
      await lanzarRamazo(idProyecto, para.id, elegido.tipo, conTarea && tarea ? tarea.id : null, mensaje)
      alLanzar(elegido)
      alCerrar()
    } catch (e) {
      setError(mensajeError(e))
      setEnviando(false)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-1.5">
        {[null, ...GRUPOS].map((g) => {
          const activo = g === grupo
          return (
            <button
              key={g ?? 'todos'}
              type="button"
              aria-pressed={activo}
              onClick={() => setGrupo(g)}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-acento ${activo ? 'border-acento/50 bg-acento/15 text-acento' : 'border-borde text-pendiente hover:text-texto hover:border-borde-fuerte'}`}
            >
              {g ?? 'Todos'}
            </button>
          )
        })}
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
        {RAMAZOS.filter((r) => grupo === null || r.grupo === grupo).map((r) => {
          const activo = r.tipo === elegido.tipo
          return (
            <button
              key={r.tipo}
              type="button"
              aria-pressed={activo}
              onClick={() => setElegido(r)}
              className={`group flex flex-col items-center gap-1.5 rounded-tarjeta border px-1 pt-3 pb-2 transition duration-200 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-acento ${activo ? 'border-acento bg-acento/10 shadow-brillo' : 'border-borde bg-fondo/40 hover:border-borde-fuerte hover:bg-elevada/60'}`}
            >
              <ImagenRamazo
                tipo={r.tipo}
                decorativa
                className={`transition duration-250 ease-rebote ${activo ? 'scale-115 -rotate-6' : 'group-hover:scale-105 group-hover:-rotate-3'}`}
              />
              <span className={`text-xs ${activo ? 'text-acento font-semibold' : 'text-pendiente'}`}>{r.nombre}</span>
            </button>
          )
        })}
      </div>

      <p className="text-sm text-texto/80">
        <span className="text-pendiente">{elegido.grupo}:</span> {elegido.texto}
      </p>

      {tarea && conTarea && (
        <div className="flex items-center gap-2 text-xs self-start border border-borde rounded-full pl-3 pr-1 py-1">
          <span className="truncate max-w-[16rem]">Sobre «{tarea.titulo}»</span>
          <button
            type="button"
            onClick={() => setConTarea(false)}
            aria-label="Quitar la tarea"
            className="w-5 h-5 flex items-center justify-center rounded-full hover:bg-elevada hover:text-texto text-pendiente transition cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-acento"
          >
            <Icono icono={X} tamano="chico" />
          </button>
        </div>
      )}

      <Campo
        etiqueta="Mensaje (opcional)"
        valor={mensaje}
        alCambiar={setMensaje}
        filas={2}
        maximo={200}
        marcador={elegido.texto}
      />

      <p className="flex items-center gap-1.5 text-xs text-pendiente">
        <Icono icono={Leaf} tamano="chico" className="text-lista" />
        Siempre con cariño. Máximo 3 por hora a la misma persona.
      </p>

      {error && <Aviso tipo="error" texto={error} />}

      <div className="flex flex-col-reverse sm:flex-row gap-2 sm:gap-3 sm:justify-end">
        <Boton variante="secundario" anchoCompleto={false} alHacerClic={alCerrar}>
          Cancelar
        </Boton>
        <Boton anchoCompleto={false} cargando={enviando} alHacerClic={lanzar}>
          {enviando ? (
            'Lanzando...'
          ) : (
            <>
              <ImagenRamazo tipo={elegido.tipo} tamano="mini" decorativa />
              Lanzar {elegido.nombre}
            </>
          )}
        </Boton>
      </div>
    </div>
  )
}
