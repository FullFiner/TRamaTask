import { useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { Camera, LoaderCircle } from 'lucide-react'
import { useAuth } from './AuthContext'
import { useUsuario } from './UsuarioContext'
import { guardarAceptaRamazos, guardarApodo, quitarFoto, subirFoto } from './usuarios'
import Avatar from '../../components/Avatar'
import Icono from '../../components/Icono'
import Interruptor from '../../components/Interruptor'
import AccionesModal from '../../components/AccionesModal'
import ImagenRamazo from '../ramazos/ImagenRamazo'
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
    return <div className="h-24 rounded-control esqueleto" />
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
    <section className="flex flex-col gap-6">
      <div className="flex items-center gap-5">
        <button
          type="button"
          onClick={() => selector.current?.click()}
          disabled={subiendo}
          title="Cambiar foto"
          className="presionable relative group rounded-full disabled:cursor-wait shrink-0"
        >
          <Avatar usuario={usuario} tamano="grande" />
          <span className="absolute -right-1 -bottom-1 w-8 h-8 rounded-full bg-corteza text-tarjeta flex items-center justify-center">
            <Icono icono={subiendo ? LoaderCircle : Camera} className={subiendo ? 'animate-spin' : ''} />
          </span>
        </button>
        <input ref={selector} type="file" accept="image/*" className="hidden" onChange={elegirFoto} />

        <div className="min-w-0 flex-1">
          <p className="text-xl font-bold truncate">{usuario.nombre_visible}</p>
          {usuario.apodo && <p className="truncate">{usuario.nombre}</p>}
          <p className="text-sm text-pendiente truncate">{sesion?.user.email}</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
        {!editando && (
          <button type="button" onClick={empezar} className="enlace">
            {usuario.apodo ? 'Editar apodo' : 'Poner apodo'}
          </button>
        )}
        <button type="button" onClick={() => selector.current?.click()} disabled={subiendo} className="enlace">
          {subiendo ? 'Subiendo foto...' : usuario.foto_url ? 'Cambiar foto' : 'Subir foto'}
        </button>
        {usuario.foto_url && !subiendo && (
          <button type="button" onClick={() => setQuitando(true)} className="enlace">
            Quitar foto
          </button>
        )}
      </div>

      {errorFoto && <Aviso tipo="error" texto={errorFoto} />}

      {editando && (
        <form onSubmit={guardar} className="flex flex-col gap-3">
          <Campo
            etiqueta="Apodo (déjalo vacío para usar tu nombre)"
            valor={apodo}
            alCambiar={setApodo}
            autoComplete="nickname"
            maximo={40}
          />
          {error && <Aviso tipo="error" texto={error} />}
          <AccionesModal>
            <Boton variante="secundario" anchoCompleto={false} alHacerClic={() => setEditando(false)}>
              Cancelar
            </Boton>
            <Boton tipo="submit" anchoCompleto={false} cargando={enviando}>
              Guardar
            </Boton>
          </AccionesModal>
        </form>
      )}

      <button
        type="button"
        role="switch"
        aria-checked={usuario.acepta_ramazos}
        aria-label="Recibir ramazos"
        onClick={alternarRamazos}
        disabled={cambiandoModo}
        className="presionable w-full text-left flex items-center gap-4 rounded-hoja bg-elevada pl-3 pr-4 py-3 disabled:cursor-wait"
      >
        <ImagenRamazo
          tipo={usuario.acepta_ramazos ? 'ramita' : 'caracol'}
          tamano="normal"
          decorativa
          className={usuario.acepta_ramazos ? '' : 'grayscale opacity-60'}
        />
        <span className="flex-1 min-w-0">
          <span className="block font-bold">{usuario.acepta_ramazos ? 'Recibes ramazos' : 'Modo tranquilo'}</span>
          <span className="block text-sm">
            {usuario.acepta_ramazos
              ? 'Tus compañeros pueden lanzarte ramazos. Apágalo si prefieres que no te lleguen.'
              : 'Nadie te puede lanzar ramazos. Enciéndelo cuando quieras volver a recibirlos.'}
          </span>
        </span>
        <Interruptor encendido={usuario.acepta_ramazos} />
      </button>
      {errorModo && <Aviso tipo="error" texto={errorModo} />}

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
