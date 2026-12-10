import { useState } from 'react'
import Modal from '../../components/Modal'
import Campo from '../../components/Campo'
import Boton from '../../components/Boton'
import Aviso from '../../components/Aviso'
import { aprobarTarea, devolverTarea } from './api'
import { esEncargado, puedeDevolverLista, puedeRevisar, type Yo } from './permisos'
import { mensajeError } from '../../lib/mensajeError'
import { textoReapertura } from './arbol'
import type { TareaConEncargados } from '../../types/db'

type Accion = 'aprobar' | 'cambios' | 'devolver'

type Props = {
  tarea: TareaConEncargados
  yo: Yo
  madresCerradas: TareaConEncargados[]
  alCambiar: () => Promise<void>
}

const textos: Record<Accion, { titulo: string; boton: string; etiqueta: string; obligatorio: boolean }> = {
  aprobar: {
    titulo: 'Aprobar tarea',
    boton: 'Aprobar',
    etiqueta: 'Comentario (opcional)',
    obligatorio: false,
  },
  cambios: {
    titulo: 'Pedir cambios',
    boton: 'Pedir cambios',
    etiqueta: '¿Qué falta o qué hay que corregir?',
    obligatorio: true,
  },
  devolver: {
    titulo: 'Devolver tarea',
    boton: 'Devolver',
    etiqueta: '¿Por qué la devuelves?',
    obligatorio: true,
  },
}

export default function CajaRevision({ tarea, yo, madresCerradas, alCambiar }: Props) {
  const [accion, setAccion] = useState<Accion | null>(null)
  const [comentario, setComentario] = useState('')
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  const revisa = puedeRevisar(yo, tarea)
  const devuelve = puedeDevolverLista(yo, tarea)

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
      else await devolverTarea(tarea.id, comentario)
      await alCambiar()
      setAccion(null)
    } catch (e) {
      setError(mensajeError(e))
    } finally {
      setEnviando(false)
    }
  }

  return (
    <>
      {tarea.estado === 'en_revision' && (
        <div className="border border-revision/40 bg-revision/10 rounded-xl p-4 flex flex-col gap-3">
          <div>
            <p className="text-sm font-semibold text-revision">Esperando revisión</p>
            <p className="text-xs text-texto/70">
              {revisa
                ? 'Revísala y apruébala, o pide cambios con un comentario.'
                : esEncargado(yo, tarea)
                  ? 'El líder u otro miembro tiene que darle el visto bueno.'
                  : 'El líder u otro miembro que no sea encargado puede revisarla.'}
            </p>
          </div>
          {revisa && (
            <div className="flex gap-2">
              <Boton alHacerClic={() => abrir('aprobar')}>Aprobar</Boton>
              <Boton variante="secundario" alHacerClic={() => abrir('cambios')}>
                Pedir cambios
              </Boton>
            </div>
          )}
        </div>
      )}

      {devuelve && (
        <button
          type="button"
          onClick={() => abrir('devolver')}
          className="self-start text-xs text-pendiente hover:text-red-300 cursor-pointer"
        >
          ↩ Devolver esta tarea con un comentario
        </button>
      )}

      <Modal titulo={accion ? textos[accion].titulo : ''} abierto={accion !== null} alCerrar={() => setAccion(null)}>
        {accion && (
          <div className="flex flex-col gap-4">
            <p className="text-sm text-texto/80">
              {accion === 'aprobar'
                ? 'La tarea pasará a "Lista".'
                : 'La tarea volverá a "Pendiente" y el comentario quedará en los avances.'}
              {accion === 'devolver' && madresCerradas.length > 0 && ` Además, ${textoReapertura(madresCerradas)}`}
            </p>
            <Campo etiqueta={textos[accion].etiqueta} valor={comentario} alCambiar={setComentario} filas={3} maximo={2000} />
            {error && <Aviso tipo="error" texto={error} />}
            <div className="flex gap-3 justify-end">
              <Boton variante="secundario" anchoCompleto={false} alHacerClic={() => setAccion(null)}>
                Cancelar
              </Boton>
              <Boton
                variante={accion === 'aprobar' ? 'primario' : 'peligro'}
                anchoCompleto={false}
                deshabilitado={enviando}
                alHacerClic={confirmar}
              >
                {enviando ? 'Un momento...' : textos[accion].boton}
              </Boton>
            </div>
          </div>
        )}
      </Modal>
    </>
  )
}
