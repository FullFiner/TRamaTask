import { useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import Modal from '../../components/Modal'
import AccionesModal from '../../components/AccionesModal'
import Avatar from '../../components/Avatar'
import Campo from '../../components/Campo'
import Boton from '../../components/Boton'
import Aviso from '../../components/Aviso'
import Icono from '../../components/Icono'
import { lanzarRamazo } from './api'
import { GRUPOS, RAMAZOS, type Ramazo } from './catalogo'
import ImagenRamazo from './ImagenRamazo'
import { centroDe, sinMovimiento, type Punto } from './vuelo'
import { mensajeError } from '../../lib/mensajeError'
import type { UsuarioResumen } from '../../types/db'

type Props = {
  abierto: boolean
  para: UsuarioResumen
  idProyecto: string
  tarea: { id: string; titulo: string } | null
  alCerrar: () => void
  alLanzar: (ramazo: Ramazo, desde: Punto | null) => void
}

export default function LanzarRamazo({ abierto, para, alCerrar, ...resto }: Props) {
  return (
    <Modal titulo={`Un ramazo para ${para.nombre_visible}`} abierto={abierto} alCerrar={alCerrar}>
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
  const enMano = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (sinMovimiento()) return
    enMano.current?.animate(
      [
        { transform: 'translateY(-34px) rotate(-10deg) scale(0.92, 1.08)' },
        { transform: 'translateY(0) rotate(0deg) scale(1.14, 0.86)', offset: 0.45 },
        { transform: 'translateY(-9px) scale(0.97, 1.04)', offset: 0.7 },
        { transform: 'translateY(0) scale(1)' },
      ],
      { duration: 380, easing: 'ease-out' },
    )
  }, [elegido])

  async function lanzar() {
    setError('')
    setEnviando(true)
    try {
      await lanzarRamazo(idProyecto, para.id, elegido.tipo, conTarea && tarea ? tarea.id : null, mensaje)
      alLanzar(elegido, centroDe(enMano.current))
      alCerrar()
    } catch (e) {
      setError(mensajeError(e))
      setEnviando(false)
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="relative h-36 rounded-hoja-der bg-polen flex items-center justify-between px-6 sm:px-9">
        <svg viewBox="0 0 400 144" preserveAspectRatio="none" aria-hidden="true" className="absolute inset-0 w-full h-full">
          <path
            d="M118 66 Q208 -8 300 58"
            fill="none"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray="1 12"
            className="stroke-corteza"
          />
        </svg>
        <div ref={enMano} className="relative">
          <ImagenRamazo tipo={elegido.tipo} tamano="grande" decorativa />
        </div>
        <div className="relative">
          <Avatar usuario={para} tamano="grande" />
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <div role="group" aria-label="Filtrar ramazos" className="flex flex-wrap gap-1 -ml-1">
          {[null, ...GRUPOS].map((g) => {
            const activo = g === grupo
            return (
              <button
                key={g ?? 'todos'}
                type="button"
                aria-pressed={activo}
                onClick={() => setGrupo(g)}
                className={`presionable rounded-full px-3 h-9 text-sm font-semibold ${activo ? 'bg-corteza text-tarjeta' : 'hover:bg-elevada'}`}
              >
                {g ?? 'Todos'}
              </button>
            )
          })}
        </div>

        <div className="grid grid-cols-4 gap-1.5">
          {RAMAZOS.filter((r) => grupo === null || r.grupo === grupo).map((r) => {
            const activo = r.tipo === elegido.tipo
            return (
              <button
                key={r.tipo}
                type="button"
                aria-pressed={activo}
                onClick={() => setElegido(r)}
                className={`group presionable flex flex-col items-center gap-1 rounded-hoja px-1 pt-3 pb-2 ${activo ? 'bg-savia-clara' : 'hover:bg-elevada'}`}
              >
                <ImagenRamazo
                  tipo={r.tipo}
                  decorativa
                  className={`transition-transform duration-250 ease-rebote ${activo ? '-rotate-8 scale-110' : '[@media(hover:hover)]:group-hover:rotate-8 [@media(hover:hover)]:group-hover:scale-110'}`}
                />
                <span className={`text-xs sm:text-sm ${activo ? 'font-bold' : ''}`}>{r.nombre}</span>
              </button>
            )
          })}
        </div>
      </div>

      <p>
        <b>{elegido.grupo}:</b> {elegido.texto}
      </p>

      {tarea && conTarea && (
        <div className="flex items-center gap-1 self-start max-w-full bg-elevada rounded-full pl-4 pr-1 h-10 text-sm font-semibold">
          <span className="truncate">Sobre «{tarea.titulo}»</span>
          <button
            type="button"
            onClick={() => setConTarea(false)}
            aria-label="Quitar la tarea"
            className="presionable w-8 h-8 shrink-0 flex items-center justify-center rounded-full hover:bg-corteza hover:text-tarjeta"
          >
            <Icono icono={X} />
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

      <p className="text-sm text-pendiente">Siempre con cariño. Máximo 3 por hora a la misma persona.</p>

      {error && <Aviso tipo="error" texto={error} />}

      <AccionesModal>
        <Boton variante="secundario" anchoCompleto={false} alHacerClic={alCerrar}>
          Cancelar
        </Boton>
        <Boton anchoCompleto={false} cargando={enviando} alHacerClic={lanzar}>
          {enviando ? 'Lanzando...' : `Lanzar ${elegido.nombre.toLowerCase()}`}
        </Boton>
      </AccionesModal>
    </div>
  )
}
