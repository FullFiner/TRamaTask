import { useState, type FormEvent } from 'react'
import {
  CircleCheck,
  Eye,
  MessageCircle,
  MessagesSquare,
  PenLine,
  RotateCcw,
  Send,
  Trash2,
  Undo2,
  type LucideIcon,
} from 'lucide-react'
import Avatar from '../../components/Avatar'
import Aviso from '../../components/Aviso'
import Boton from '../../components/Boton'
import BotonIcono from '../../components/BotonIcono'
import Campo from '../../components/Campo'
import Confirmar from '../../components/Confirmar'
import Icono from '../../components/Icono'
import Tooltip from '../../components/Tooltip'
import { borrarAvance, crearAvance } from './api'
import { haceCuanto } from '../avisos/textos'
import { formatearMomento } from '../../lib/fechas'
import { mensajeError } from '../../lib/mensajeError'
import { useToast } from '../../lib/toasts'
import type { Avance, TipoAvance, UsuarioResumen } from '../../types/db'

type Props = {
  idTarea: string
  avances: Avance[] | null
  usuarios: Map<string, UsuarioResumen>
  miId: string
  puedeEscribir: boolean
  alCambiar: () => Promise<void>
}

const etiquetas: Record<Exclude<TipoAvance, 'nota'>, { texto: string; icono: LucideIcon; estilo: string }> = {
  aprobacion: { texto: 'Aprobó la tarea', icono: CircleCheck, estilo: 'text-lista bg-lista/10 border-lista/30' },
  cambios: { texto: 'Pidió cambios', icono: PenLine, estilo: 'text-revision bg-revision/10 border-revision/30' },
  devolucion: { texto: 'Devolvió la tarea', icono: Undo2, estilo: 'text-peligro bg-peligro/10 border-peligro/30' },
  reapertura: { texto: 'Se reabrió', icono: RotateCcw, estilo: 'text-pendiente bg-pendiente/10 border-pendiente/30' },
  revision_pedida: { texto: 'Pidió revisión', icono: Eye, estilo: 'text-revision bg-revision/10 border-revision/30' },
  comentario: { texto: 'Comentó la revisión', icono: MessageCircle, estilo: 'text-acento bg-acento/10 border-acento/30' },
}

export default function Avances({ idTarea, avances, usuarios, miId, puedeEscribir, alCambiar }: Props) {
  const avisar = useToast()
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
      avisar('Avance publicado')
    } catch (err) {
      setError(mensajeError(err))
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      {puedeEscribir && (
        <form onSubmit={publicar} className="flex flex-col gap-3 rounded-tarjeta border border-borde bg-tarjeta/60 p-3">
          <Campo
            etiqueta="¿En qué vas?"
            valor={nota}
            alCambiar={setNota}
            filas={3}
            maximo={2000}
            marcador="Ej: Terminé la introducción, me falta la conclusión."
          />
          {error && <Aviso tipo="error" texto={error} />}
          <div className="flex justify-end">
            <Boton tipo="submit" anchoCompleto={false} icono={Send} cargando={enviando} deshabilitado={!nota.trim()}>
              Publicar avance
            </Boton>
          </div>
        </form>
      )}

      {avances === null && (
        <div className="flex flex-col gap-5" aria-label="Cargando avances">
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex gap-3">
              <div className="w-9 h-9 rounded-full esqueleto shrink-0" />
              <div className="flex-1 flex flex-col gap-2 pt-1">
                <div className="h-3 w-32 rounded-full esqueleto" />
                <div className="h-12 rounded-tarjeta esqueleto" />
              </div>
            </div>
          ))}
        </div>
      )}

      {avances?.length === 0 && (
        <div className="flex flex-col items-center gap-3 py-8 text-center">
          <span className="w-12 h-12 rounded-full bg-elevada border border-borde flex items-center justify-center text-pendiente">
            <Icono icono={MessagesSquare} tamano="grande" />
          </span>
          <p className="text-sm text-pendiente">
            {puedeEscribir ? 'Todavía no hay avances. Cuenta en qué vas.' : 'Todavía no hay avances.'}
          </p>
        </div>
      )}

      {avances && avances.length > 0 && (
        <ol className="flex flex-col">
          {avances.map((a, i) => {
            const autor = a.autor_id ? usuarios.get(a.autor_id) : undefined
            const nombre = autor?.nombre_visible ?? 'Ex miembro'
            const etiqueta = a.tipo !== 'nota' ? etiquetas[a.tipo] : null
            const ultimo = i === avances.length - 1
            return (
              <li key={a.id} className={`relative flex gap-3 animate-aparecer ${ultimo ? '' : 'pb-6'}`}>
                {!ultimo && (
                  <span aria-hidden="true" className="absolute left-[18px] top-11 bottom-1 w-px -translate-x-1/2 bg-borde" />
                )}
                <Avatar usuario={autor} nombre={nombre} />
                <div className="flex-1 min-w-0 flex flex-col gap-1.5">
                  <div className="flex items-center gap-2 min-h-7">
                    <span className="text-sm font-medium truncate">{nombre}</span>
                    <Tooltip texto={formatearMomento(a.creado_en)}>
                      <time dateTime={a.creado_en} className="text-xs text-pendiente whitespace-nowrap">
                        {haceCuanto(a.creado_en)}
                      </time>
                    </Tooltip>
                    {a.autor_id === miId && a.tipo === 'nota' && (
                      <span className="ml-auto">
                        <BotonIcono
                          icono={Trash2}
                          texto="Borrar avance"
                          tamano="chico"
                          variante="peligro"
                          alHacerClic={() => setBorrando(a)}
                        />
                      </span>
                    )}
                  </div>
                  {etiqueta && (
                    <span
                      className={`self-start inline-flex items-center gap-1.5 text-xs font-medium border rounded-full px-2 py-0.5 ${etiqueta.estilo}`}
                    >
                      <Icono icono={etiqueta.icono} tamano="chico" />
                      {etiqueta.texto}
                    </span>
                  )}
                  {a.nota && (
                    <p className="text-sm text-texto/85 whitespace-pre-line break-words bg-elevada/50 border border-borde rounded-tarjeta rounded-tl-sm px-3 py-2">
                      {a.nota}
                    </p>
                  )}
                </div>
              </li>
            )
          })}
        </ol>
      )}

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
          avisar('Avance borrado')
        }}
      >
        Se borrará tu nota. No se puede deshacer.
      </Confirmar>
    </div>
  )
}
