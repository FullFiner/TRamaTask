import { useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { useAuth } from './AuthContext'
import { useUsuario } from './UsuarioContext'
import { guardarApodo, quitarFoto, subirFoto } from './usuarios'
import Avatar from '../../components/Avatar'
import Campo from '../../components/Campo'
import Boton from '../../components/Boton'
import Aviso from '../../components/Aviso'
import Confirmar from '../../components/Confirmar'
import { mensajeError } from '../../lib/mensajeError'

export default function MiPerfil() {
  const { sesion } = useAuth()
  const { usuario, recargar } = useUsuario()
  const selector = useRef<HTMLInputElement>(null)
  const [editando, setEditando] = useState(false)
  const [apodo, setApodo] = useState('')
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [subiendo, setSubiendo] = useState(false)
  const [errorFoto, setErrorFoto] = useState('')
  const [quitando, setQuitando] = useState(false)

  if (!usuario) {
    return <div className="h-24 rounded-2xl bg-tarjeta border border-borde animate-pulse" />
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
    } catch (err) {
      setErrorFoto(mensajeError(err))
    } finally {
      setSubiendo(false)
    }
  }

  return (
    <section className="bg-tarjeta border border-borde rounded-2xl p-5 sm:p-6">
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={() => selector.current?.click()}
          disabled={subiendo}
          title="Cambiar foto"
          className="relative group rounded-full cursor-pointer disabled:cursor-wait shrink-0"
        >
          <Avatar usuario={usuario} tamano="grande" />
          <span className="absolute inset-0 rounded-full bg-black/55 text-[11px] text-white font-medium flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
            {subiendo ? '...' : 'Cambiar'}
          </span>
          {subiendo && <span className="absolute inset-0 rounded-full border-2 border-acento border-t-transparent animate-spin" />}
        </button>
        <input ref={selector} type="file" accept="image/*" className="hidden" onChange={elegirFoto} />

        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-semibold truncate">{usuario.nombre_visible}</h1>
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
                className="text-pendiente hover:text-red-300 cursor-pointer"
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
          <div className="flex gap-3 justify-end">
            <Boton variante="secundario" anchoCompleto={false} alHacerClic={() => setEditando(false)}>
              Cancelar
            </Boton>
            <Boton tipo="submit" anchoCompleto={false} deshabilitado={enviando}>
              {enviando ? 'Guardando...' : 'Guardar'}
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
        }}
      >
        Volverás a verte con tu inicial y tu color.
      </Confirmar>
    </section>
  )
}
