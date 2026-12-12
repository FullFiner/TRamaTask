import { useState } from 'react'
import { Eye, MessageCircle, PenLine, ThumbsUp, Undo2, UserRoundCog } from 'lucide-react'
import Modal from '../../components/Modal'
import Campo from '../../components/Campo'
import Boton from '../../components/Boton'
import Aviso from '../../components/Aviso'
import Avatar from '../../components/Avatar'
import Icono from '../../components/Icono'
import { aprobarTarea, comentarRevision, devolverTarea } from './api'
import {
  esEncargado,
  esRevisor,
  puedeComentarRevision,
  puedeDevolverLista,
  puedeEditar,
  puedeRevisar,
  type Yo,
} from './permisos'
import { mensajeError } from '../../lib/mensajeError'
import { useToast } from '../../lib/toasts'
import { textoReapertura } from './arbol'
import type { TareaConEncargados, UsuarioResumen } from '../../types/db'

type Accion = 'aprobar' | 'cambios' | 'devolver' | 'comentar'

type Props = {
  tarea: TareaConEncargados
  yo: Yo
  usuarios: Map<string, UsuarioResumen>
  madresCerradas: TareaConEncargados[]
  alPedirDeNuevo: () => void
  alCambiar: () => Promise<void>
}

const textos: Record<
  Accion,
  { titulo: string; boton: string; etiqueta: string; obligatorio: boolean; efecto: string; exito: string }
> = {
  aprobar: {
    exito: 'Tarea aprobada',
    titulo: 'Aprobar tarea',
    boton: 'Aprobar',
    etiqueta: 'Comentario (opcional)',
    obligatorio: false,
    efecto: 'La tarea pasará a "Lista".',
  },
  cambios: {
    exito: 'Pediste cambios',
    titulo: 'Pedir cambios',
    boton: 'Pedir cambios',
    etiqueta: '¿Qué falta o qué hay que corregir?',
    obligatorio: true,
    efecto: 'La tarea volverá a "Pendiente" y el comentario quedará en los avances.',
  },
  devolver: {
    exito: 'Tarea devuelta',
    titulo: 'Devolver tarea',
    boton: 'Devolver',
    etiqueta: '¿Por qué la devuelves?',
    obligatorio: true,
    efecto: 'La tarea volverá a "Pendiente" y el comentario quedará en los avances.',
  },
  comentar: {
    exito: 'Comentario enviado',
    titulo: 'Comentar',
    boton: 'Comentar',
    etiqueta: 'Tu comentario',
    obligatorio: true,
    efecto: 'La tarea sigue en revisión. Tu comentario queda en los avances y les llega a los encargados.',
  },
}

export default function CajaRevision({ tarea, yo, usuarios, madresCerradas, alPedirDeNuevo, alCambiar }: Props) {
  const avisar = useToast()
  const [accion, setAccion] = useState<Accion | null>(null)
  const [comentario, setComentario] = useState('')
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  const revisa = puedeRevisar(yo, tarea)
  const comenta = puedeComentarRevision(yo, tarea)
  const devuelve = puedeDevolverLista(yo, tarea)
  const encargado = esEncargado(yo, tarea)
  const revisores = tarea.revisores
    .map((id) => usuarios.get(id))
    .filter((u): u is UsuarioResumen => Boolean(u))

  if (tarea.estado === 'pendiente') return null
  if (tarea.estado === 'lista' && !devuelve) return null

  function abrir(a: Accion) {
    setComentario('')
    setError('')
    setAccion(a)
  }

  async function confirmar() {
    if (!accion) return
    if (textos[accion].obligatorio && !comentario.trim()) {
      setError('Escribe un comentario.')
      return
    }
    setError('')
    setEnviando(true)
    try {
      if (accion === 'aprobar') await aprobarTarea(tarea.id, comentario)
      else if (accion === 'comentar') await comentarRevision(tarea.id, comentario)
      else await devolverTarea(tarea.id, comentario)
      await alCambiar()
      avisar(textos[accion].exito)
      setAccion(null)
    } catch (e) {
      setError(mensajeError(e))
    } finally {
      setEnviando(false)
    }
  }

  let titulo = 'Esperando revisión'
  let explicacion = 'Solo quienes fueron invitados a revisar y el líder pueden responder.'
  if (esRevisor(yo, tarea) && !encargado) {
    titulo = 'Te pidieron revisión'
    explicacion = 'Puedes comentar, aprobarla o pedir cambios. Basta con una aprobación.'
  } else if (encargado) {
    explicacion =
      revisores.length > 0
        ? 'Te avisaremos cuando alguien comente o responda.'
        : 'Nadie quedó invitado a revisarla; el líder puede responder.'
  } else if (yo.esLider) {
    explicacion = 'Como líder, también puedes comentar, aprobarla o pedir cambios.'
  }

  return (
    <>
      {tarea.estado === 'en_revision' && (
        <div className="border border-revision/35 bg-revision/10 rounded-tarjeta p-4 flex flex-col gap-3 animate-aparecer">
          <div className="flex gap-3">
            <span className="w-8 h-8 shrink-0 rounded-full bg-revision/15 text-revision flex items-center justify-center">
              <Icono icono={Eye} />
            </span>
            <div>
              <p className="text-sm font-semibold text-revision">{titulo}</p>
              <p className="text-xs text-texto/70">{explicacion}</p>
            </div>
          </div>
          {revisores.length > 0 && (
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs text-pendiente">Le pidieron a:</span>
              {revisores.map((u) => (
                <span key={u.id} className="flex items-center gap-1.5 text-xs" title={u.nombre_visible}>
                  <Avatar usuario={u} tamano="chico" />
                  {u.id === yo.id ? 'ti' : u.nombre_visible}
                </span>
              ))}
            </div>
          )}
          {(revisa || comenta) && (
            <div className="flex gap-2">
              {revisa && (
                <Boton tamano="chico" icono={ThumbsUp} alHacerClic={() => abrir('aprobar')}>
                  Aprobar
                </Boton>
              )}
              {revisa && (
                <Boton tamano="chico" variante="secundario" icono={PenLine} alHacerClic={() => abrir('cambios')}>
                  Pedir cambios
                </Boton>
              )}
              {comenta && (
                <Boton tamano="chico" variante="secundario" icono={MessageCircle} alHacerClic={() => abrir('comentar')}>
                  Comentar
                </Boton>
              )}
            </div>
          )}
          {puedeEditar(yo, tarea) && (
            <button
              type="button"
              onClick={alPedirDeNuevo}
              className="self-start flex items-center gap-1.5 text-xs text-pendiente hover:text-acento transition-colors cursor-pointer"
            >
              <Icono icono={UserRoundCog} tamano="chico" />
              Cambiar a quién se le pide
            </button>
          )}
        </div>
      )}

      {devuelve && (
        <button
          type="button"
          onClick={() => abrir('devolver')}
          className="self-start flex items-center gap-1.5 text-xs text-pendiente hover:text-peligro transition cursor-pointer"
        >
          <Icono icono={Undo2} tamano="chico" />
          Devolver esta tarea con un comentario
        </button>
      )}

      <Modal titulo={accion ? textos[accion].titulo : ''} abierto={accion !== null} alCerrar={() => setAccion(null)}>
        {accion && (
          <div className="flex flex-col gap-4">
            <p className="text-sm text-texto/80">
              {textos[accion].efecto}
              {accion === 'devolver' && madresCerradas.length > 0 && ` Además, ${textoReapertura(madresCerradas)}`}
            </p>
            <Campo etiqueta={textos[accion].etiqueta} valor={comentario} alCambiar={setComentario} filas={3} maximo={2000} />
            {error && <Aviso tipo="error" texto={error} />}
            <div className="flex flex-col-reverse sm:flex-row gap-2 sm:gap-3 sm:justify-end">
              <Boton variante="secundario" anchoCompleto={false} alHacerClic={() => setAccion(null)}>
                Cancelar
              </Boton>
              <Boton
                variante={accion === 'aprobar' || accion === 'comentar' ? 'primario' : 'peligro'}
                anchoCompleto={false}
                cargando={enviando}
                alHacerClic={confirmar}
              >
                {textos[accion].boton}
              </Boton>
            </div>
          </div>
        )}
      </Modal>
    </>
  )
}
