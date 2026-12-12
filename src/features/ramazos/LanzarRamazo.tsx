import { useState } from 'react'
import { Leaf, X } from 'lucide-react'
import Modal from '../../components/Modal'
import Campo from '../../components/Campo'
import Boton from '../../components/Boton'
import Aviso from '../../components/Aviso'
import Icono from '../../components/Icono'
import { lanzarRamazo } from './api'
import { RAMAZOS, type Ramazo } from './catalogo'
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
      <div className="grid grid-cols-4 gap-2">
        {RAMAZOS.map((r) => {
          const activo = r.tipo === elegido.tipo
          return (
            <button
              key={r.tipo}
              type="button"
              onClick={() => setElegido(r)}
              title={r.grupo}
              className={`flex flex-col items-center gap-1 rounded-xl border py-2 transition cursor-pointer ${activo ? 'border-acento bg-acento/10' : 'border-borde hover:bg-fondo'}`}
            >
              <span className={`text-3xl leading-none transition ${activo ? 'scale-110' : ''}`}>{r.emoji}</span>
              <span className={`text-[11px] ${activo ? 'text-acento font-medium' : 'text-pendiente'}`}>{r.nombre}</span>
            </button>
          )
        })}
      </div>

      <p className="text-sm text-texto/80">
        <span className="text-pendiente">{elegido.grupo}:</span> {elegido.emoji} {elegido.texto}
      </p>

      {tarea && conTarea && (
        <div className="flex items-center gap-2 text-xs self-start border border-borde rounded-full pl-3 pr-1 py-1">
          <span className="truncate max-w-[16rem]">Sobre «{tarea.titulo}»</span>
          <button
            type="button"
            onClick={() => setConTarea(false)}
            aria-label="Quitar la tarea"
            className="w-5 h-5 flex items-center justify-center rounded-full hover:bg-elevada hover:text-texto text-pendiente transition cursor-pointer"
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

      <div className="flex gap-3 justify-end">
        <Boton variante="secundario" anchoCompleto={false} alHacerClic={alCerrar}>
          Cancelar
        </Boton>
        <Boton anchoCompleto={false} deshabilitado={enviando} alHacerClic={lanzar}>
          {enviando ? 'Lanzando...' : `Lanzar ${elegido.emoji}`}
        </Boton>
      </div>
    </div>
  )
}
