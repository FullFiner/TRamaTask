import { useState } from 'react'
import { Eye } from 'lucide-react'
import Modal from '../../components/Modal'
import AccionesModal from '../../components/AccionesModal'
import Campo from '../../components/Campo'
import Boton from '../../components/Boton'
import Aviso from '../../components/Aviso'
import Nota from '../../components/Nota'
import SelectorUsuarios from './SelectorUsuarios'
import { pedirRevision } from './api'
import type { Yo } from './permisos'
import { mensajeError } from '../../lib/mensajeError'
import type { DestinoRevision, Rol, TareaConEncargados, UsuarioResumen } from '../../types/db'

type Props = {
  abierto: boolean
  tarea: TareaConEncargados
  usuarios: Map<string, UsuarioResumen>
  roles: Map<string, Rol>
  yo: Yo
  advertencia?: string
  alCerrar: () => void
  alEnviar: () => Promise<void>
}

export default function PedirRevision({ abierto, alCerrar, ...resto }: Props) {
  return (
    <Modal titulo="Pedir revisión" abierto={abierto} alCerrar={alCerrar}>
      <Contenido alCerrar={alCerrar} {...resto} />
    </Modal>
  )
}

function Contenido({ tarea, usuarios, roles, yo, advertencia, alCerrar, alEnviar }: Omit<Props, 'abierto'>) {
  const posibles = [...usuarios.values()].filter((u) => u.id !== yo.id && !tarea.encargados.includes(u.id))
  const lideres = posibles.filter((u) => roles.get(u.id) === 'lider')
  const etiquetas = new Map(lideres.map((u) => [u.id, 'Líder']))

  const [destino, setDestino] = useState<DestinoRevision>(lideres.length > 0 ? 'lideres' : 'todos')
  const [elegidos, setElegidos] = useState<string[]>([])
  const [mensaje, setMensaje] = useState('')
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  if (posibles.length === 0) {
    return (
      <div className="flex flex-col gap-4">
        <p>
          No hay nadie más en el proyecto que pueda revisarla (los encargados no se revisan a sí mismos). Invita a
          alguien o márcala como lista directamente.
        </p>
        <div className="flex justify-end">
          <Boton variante="secundario" anchoCompleto={false} alHacerClic={alCerrar}>
            Entendido
          </Boton>
        </div>
      </div>
    )
  }

  const opciones: { valor: DestinoRevision; titulo: string; detalle: string; desactivada: boolean }[] = [
    {
      valor: 'lideres',
      titulo: 'Líderes',
      detalle: lideres.length > 0 ? lideres.map((u) => u.nombre_visible).join(', ') : 'No hay otro líder disponible',
      desactivada: lideres.length === 0,
    },
    {
      valor: 'todos',
      titulo: 'Todos',
      detalle: posibles.length === 1 ? '1 persona' : `${posibles.length} personas`,
      desactivada: false,
    },
    {
      valor: 'personas',
      titulo: 'Elegir',
      detalle: 'Tú decides quiénes',
      desactivada: false,
    },
  ]

  async function enviar() {
    if (destino === 'personas' && elegidos.length === 0) {
      setError('Elige al menos a una persona.')
      return
    }
    setError('')
    setEnviando(true)
    try {
      await pedirRevision(tarea.id, destino, destino === 'personas' ? elegidos : [], mensaje)
      await alEnviar()
      alCerrar()
    } catch (e) {
      setError(mensajeError(e))
      setEnviando(false)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <p>
        ¿A quién le pides que la mire? Podrán comentar, aprobarla o pedir cambios. Basta con una aprobación.
      </p>

      <div className="grid grid-cols-3 gap-2">
        {opciones.map((o) => {
          const activa = destino === o.valor
          return (
            <button
              key={o.valor}
              type="button"
              disabled={o.desactivada}
              onClick={() => setDestino(o.valor)}
              aria-pressed={activa}
              className={`presionable flex flex-col gap-0.5 text-left rounded-hoja px-3.5 py-2.5 ${activa ? 'bg-corteza text-tarjeta' : 'bg-elevada enabled:hover:bg-borde'} ${o.desactivada ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              <span className="font-bold">{o.titulo}</span>
              <span className="text-xs line-clamp-2">{o.detalle}</span>
            </button>
          )
        })}
      </div>

      {destino === 'personas' && (
        <SelectorUsuarios opciones={posibles} elegidos={elegidos} alCambiar={setElegidos} etiquetas={etiquetas} />
      )}

      <Campo
        etiqueta="¿En qué necesitas ayuda? (opcional)"
        valor={mensaje}
        alCambiar={setMensaje}
        filas={3}
        maximo={1000}
        marcador="Ej: No sé si la conclusión quedó clara."
      />

      {advertencia && <Nota>{advertencia}</Nota>}
      {error && <Aviso tipo="error" texto={error} />}

      <AccionesModal>
        <Boton variante="secundario" anchoCompleto={false} alHacerClic={alCerrar}>
          Cancelar
        </Boton>
        <Boton anchoCompleto={false} icono={Eye} cargando={enviando} alHacerClic={enviar}>
          Pedir revisión
        </Boton>
      </AccionesModal>
    </div>
  )
}
