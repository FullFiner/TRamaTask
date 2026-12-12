import { useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { Leaf, Moon } from 'lucide-react'
import { useAuth } from './AuthContext'
import { useUsuario } from './UsuarioContext'
import { guardarAceptaRamazos, guardarApodo, quitarFoto, subirFoto } from './usuarios'
import Avatar from '../../components/Avatar'
import Icono from '../../components/Icono'
import Campo from '../../components/Campo'
import Boton from '../../components/Boton'
import Aviso from '../../components/Aviso'
import Confirmar from '../../components/Confirmar'
import { mensajeError } from '../../lib/mensajeError'
import { useToast } from '../../lib/toasts'

export default function MiPerfil() {
  const { sesion } = useAuth()
  const { usuario, recargar } = useUsuario()
  const avisar = useToast()
  const selector = useRef<HTMLInputElement>(null)
  const [editando, setEditando] = useState(false)
  const [apodo, setApodo] = useState('')
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [subiendo, setSubiendo] = useState(false)
  const [errorFoto, setErrorFoto] = useState('')
  const [quitando, setQuitando] = useState(false)
  const [cambiandoModo, setCambiandoModo] = useState(false)
  const [errorModo, setErrorModo] = useState('')

  if (!usuario) {
    return <div className="h-24 rounded-tarjeta esqueleto" />
  }

  function empezar() {
    setApodo(usuario?.apodo ?? '')
    setError('')
    setEditando(true)
  }

  async function guardar(e: FormEvent) {
    e.preventDefault()
    if (!usuario) return
    setEnviando(true)
    setError('')
    try {
      await guardarApodo(usuario.id, apodo)
      await recargar()
      setEditando(false)
      avisar(apodo.trim() ? 'Apodo guardado' : 'Apodo quitado')
    } catch (err) {
      setError(mensajeError(err))
    } finally {
      setEnviando(false)
    }
  }

  async function elegirFoto(e: ChangeEvent<HTMLInputElement>) {
    const archivo = e.target.files?.[0]
    e.target.value = ''
    if (!archivo || !usuario) return
    setErrorFoto('')
    setSubiendo(true)
    try {
      await subirFoto(usuario.id, archivo, usuario.foto_url)
      await recargar()
      avisar('Foto actualizada')
    } catch (err) {
      setErrorFoto(mensajeError(err))
    } finally {
      setSubiendo(false)
    }
  }

  async function alternarRamazos() {
    if (!usuario) return
    setErrorModo('')
    setCambiandoModo(true)
    try {
      await guardarAceptaRamazos(usuario.id, !usuario.acepta_ramazos)
      await recargar()
      avisar(usuario.acepta_ramazos ? 'Modo tranquilo activado' : 'Vuelves a recibir ramazos', 'info')
    } catch (err) {
      setErrorModo(mensajeError(err))
    } finally {
      setCambiandoModo(false)
    }
  }

  return (
    <section>
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={() => selector.current?.click()}
          disabled={subiendo}
          title="Cambiar foto"
          className="relative group rounded-full cursor-pointer disabled:cursor-wait shrink-0"
        >
          <Avatar usuario={usuario} tamano="grande" />
          <span className="absolute inset-0 rounded-full bg-fondo/70 text-[11px] text-texto font-medium flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
            {subiendo ? '...' : 'Cambiar'}
          </span>
          {subiendo && <span className="absolute inset-0 rounded-full border-2 border-acento border-t-transparent animate-spin" />}
        </button>
        <input ref={selector} type="file" accept="image/*" className="hidden" onChange={elegirFoto} />

        <div className="min-w-0 flex-1">
          <p className="font-titulo text-xl font-semibold truncate">{usuario.nombre_visible}</p>
          {usuario.apodo && <p className="text-sm text-texto/70 truncate">{usuario.nombre}</p>}
          <p className="text-sm text-pendiente truncate">{sesion?.user.email}</p>
          <div className="flex gap-3 mt-1 text-xs">
            <button
              type="button"
              onClick={() => selector.current?.click()}
              disabled={subiendo}
              className="text-acento hover:underline cursor-pointer disabled:opacity-50"
            >
              {subiendo ? 'Subiendo foto...' : usuario.foto_url ? 'Cambiar foto' : 'Subir foto'}
            </button>
            {usuario.foto_url && !subiendo && (
              <button
                type="button"
                onClick={() => setQuitando(true)}
                className="text-pendiente hover:text-peligro cursor-pointer"
              >
                Quitar foto
              </button>
            )}
          </div>
        </div>
        {!editando && (
          <button
            type="button"
            onClick={empezar}
            className="text-sm text-acento hover:underline cursor-pointer shrink-0"
          >
            {usuario.apodo ? 'Editar apodo' : 'Poner apodo'}
          </button>
        )}
      </div>

      {errorFoto && (
        <div className="mt-4">
          <Aviso tipo="error" texto={errorFoto} />
        </div>
      )}

      <div className="mt-5 pt-4 border-t border-borde flex items-center gap-4">
        <div className="flex-1 min-w-0">
          <p className="flex items-center gap-2 text-sm font-medium">
            <Icono icono={usuario.acepta_ramazos ? Leaf : Moon} className={usuario.acepta_ramazos ? 'text-lista' : 'text-acento'} />
            {usuario.acepta_ramazos ? 'Recibir ramazos' : 'Modo tranquilo'}
          </p>
          <p className="text-xs text-pendiente">
            {usuario.acepta_ramazos
              ? 'Tus compañeros pueden lanzarte ramazos. Apágalo si prefieres que no te lleguen.'
              : 'Nadie te puede lanzar ramazos. Enciéndelo cuando quieras volver a recibirlos.'}
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={usuario.acepta_ramazos}
          aria-label="Recibir ramazos"
          onClick={alternarRamazos}
          disabled={cambiandoModo}
          className={`relative w-11 h-6 rounded-full shrink-0 transition cursor-pointer disabled:cursor-wait ${usuario.acepta_ramazos ? 'bg-acento' : 'bg-borde'}`}
        >
          <span
            className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-texto transition-transform ${usuario.acepta_ramazos ? 'translate-x-5' : ''}`}
          />
        </button>
      </div>
      {errorModo && (
        <div className="mt-3">
          <Aviso tipo="error" texto={errorModo} />
        </div>
      )}

      {editando && (
        <form onSubmit={guardar} className="mt-5 flex flex-col gap-3">
          <Campo
            etiqueta="Apodo (déjalo vacío para usar tu nombre)"
            valor={apodo}
            alCambiar={setApodo}
            autoComplete="nickname"
            maximo={40}
          />
          {error && <Aviso tipo="error" texto={error} />}
          <div className="flex flex-col-reverse sm:flex-row gap-2 sm:gap-3 sm:justify-end">
            <Boton variante="secundario" anchoCompleto={false} alHacerClic={() => setEditando(false)}>
              Cancelar
            </Boton>
            <Boton tipo="submit" anchoCompleto={false} cargando={enviando}>
              Guardar
            </Boton>
          </div>
        </form>
      )}

      <Confirmar
        abierto={quitando}
        titulo="¿Quitar tu foto?"
        textoBoton="Quitar"
        peligro
        alCerrar={() => setQuitando(false)}
        alConfirmar={async () => {
          await quitarFoto(usuario.id, usuario.foto_url)
          await recargar()
          avisar('Foto quitada')
        }}
      >
        Volverás a verte con tu inicial y tu color.
      </Confirmar>
    </section>
  )
}
