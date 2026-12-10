import { useState, type FormEvent } from 'react'
import { useAuth } from './AuthContext'
import { useUsuario } from './UsuarioContext'
import { guardarApodo } from './usuarios'
import Avatar from '../../components/Avatar'
import Campo from '../../components/Campo'
import Boton from '../../components/Boton'
import Aviso from '../../components/Aviso'
import { mensajeError } from '../../lib/mensajeError'

export default function MiPerfil() {
  const { sesion } = useAuth()
  const { usuario, recargar } = useUsuario()
  const [editando, setEditando] = useState(false)
  const [apodo, setApodo] = useState('')
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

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

  return (
    <section className="bg-tarjeta border border-borde rounded-2xl p-5 sm:p-6">
      <div className="flex items-center gap-4">
        <Avatar nombre={usuario.nombre_visible} grande />
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-semibold truncate">{usuario.nombre_visible}</h1>
          {usuario.apodo && <p className="text-sm text-texto/70 truncate">{usuario.nombre}</p>}
          <p className="text-sm text-pendiente truncate">{sesion?.user.email}</p>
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
    </section>
  )
}
