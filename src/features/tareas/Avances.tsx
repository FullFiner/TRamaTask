import { useState, type FormEvent } from 'react'
import Avatar from '../../components/Avatar'
import Aviso from '../../components/Aviso'
import Boton from '../../components/Boton'
import Campo from '../../components/Campo'
import Confirmar from '../../components/Confirmar'
import { borrarAvance, crearAvance } from './api'
import { formatearMomento } from '../../lib/fechas'
import { mensajeError } from '../../lib/mensajeError'
import type { Avance, TipoAvance, UsuarioResumen } from '../../types/db'

type Props = {
  idTarea: string
  avances: Avance[] | null
  usuarios: Map<string, UsuarioResumen>
  miId: string
  puedeEscribir: boolean
  alCambiar: () => Promise<void>
}

const etiquetas: Record<Exclude<TipoAvance, 'nota'>, { texto: string; estilo: string }> = {
  aprobacion: { texto: 'Aprobó la tarea', estilo: 'text-lista bg-lista/10 border-lista/30' },
  cambios: { texto: 'Pidió cambios', estilo: 'text-revision bg-revision/10 border-revision/30' },
  devolucion: { texto: 'Devolvió la tarea', estilo: 'text-red-300 bg-red-400/10 border-red-400/30' },
  reapertura: { texto: 'Se reabrió', estilo: 'text-pendiente bg-pendiente/10 border-pendiente/30' },
  revision_pedida: { texto: 'Pidió revisión', estilo: 'text-revision bg-revision/10 border-revision/30' },
  comentario: { texto: 'Comentó la revisión', estilo: 'text-acento bg-acento/10 border-acento/30' },
}

export default function Avances({ idTarea, avances, usuarios, miId, puedeEscribir, alCambiar }: Props) {
  const [nota, setNota] = useState('')
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [borrando, setBorrando] = useState<Avance | null>(null)

  async function publicar(e: FormEvent) {
    e.preventDefault()
    if (!nota.trim()) return
    setError('')
    setEnviando(true)
    try {
      await crearAvance(idTarea, nota)
      setNota('')
      await alCambiar()
    } catch (err) {
      setError(mensajeError(err))
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="flex flex-col gap-5">
      {puedeEscribir && (
        <form onSubmit={publicar} className="flex flex-col gap-3">
          <Campo
            etiqueta="¿En qué vas?"
            valor={nota}
            alCambiar={setNota}
            filas={3}
            maximo={2000}
            marcador="Ej: Terminé la introducción, me falta la conclusión."
          />
          {error && <Aviso tipo="error" texto={error} />}
          <Boton tipo="submit" deshabilitado={enviando || !nota.trim()}>
            {enviando ? 'Publicando...' : 'Publicar avance'}
          </Boton>
        </form>
      )}

      {avances === null && <p className="text-sm text-pendiente">Cargando avances...</p>}
      {avances?.length === 0 && (
        <p className="text-sm text-pendiente italic">
          {puedeEscribir ? 'Todavía no hay avances. Cuenta en qué vas.' : 'Todavía no hay avances.'}
        </p>
      )}

      <ol className="flex flex-col gap-4">
        {avances?.map((a) => {
          const autor = a.autor_id ? usuarios.get(a.autor_id) : undefined
          const nombre = autor?.nombre_visible ?? 'Ex miembro'
          const etiqueta = a.tipo !== 'nota' ? etiquetas[a.tipo] : null
          return (
            <li key={a.id} className="flex gap-3">
              <Avatar usuario={autor} nombre={nombre} />
              <div className="flex-1 min-w-0 flex flex-col gap-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-medium">{nombre}</span>
                  <span className="text-xs text-pendiente">{formatearMomento(a.creado_en)}</span>
                  {a.autor_id === miId && a.tipo === 'nota' && (
                    <button
                      type="button"
                      onClick={() => setBorrando(a)}
                      className="text-xs text-pendiente hover:text-red-300 ml-auto cursor-pointer"
                    >
                      Borrar
                    </button>
                  )}
                </div>
                {etiqueta && (
                  <span className={`self-start text-xs font-medium border rounded-full px-2 py-0.5 ${etiqueta.estilo}`}>
                    {etiqueta.texto}
                  </span>
                )}
                {a.nota && <p className="text-sm text-texto/85 whitespace-pre-line break-words">{a.nota}</p>}
              </div>
            </li>
          )
        })}
      </ol>

      <Confirmar
        abierto={borrando !== null}
        titulo="¿Borrar este avance?"
        textoBoton="Borrar"
        peligro
        alCerrar={() => setBorrando(null)}
        alConfirmar={async () => {
          if (!borrando) return
          await borrarAvance(borrando.id)
          await alCambiar()
        }}
      >
        Se borrará tu nota. No se puede deshacer.
      </Confirmar>
    </div>
  )
}
