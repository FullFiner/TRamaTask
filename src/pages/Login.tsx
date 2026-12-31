import { useState, type FormEvent } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { LockKeyhole, Mail } from 'lucide-react'
import TarjetaAuth from '../components/TarjetaAuth'
import Campo from '../components/Campo'
import Boton from '../components/Boton'
import Aviso from '../components/Aviso'
import { supabase } from '../lib/supabase'
import { traducirError } from '../features/auth/errores'

export default function Login() {
  const location = useLocation()
  const vieneDeInvitacion = (location.state as { desde?: string } | null)?.desde?.startsWith('/unirse/')
  const [correo, setCorreo] = useState('')
  const [clave, setClave] = useState('')
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  async function enviar(e: FormEvent) {
    e.preventDefault()
    setError('')
    setEnviando(true)

    const { error } = await supabase.auth.signInWithPassword({ email: correo.trim(), password: clave })

    setEnviando(false)
    if (error) setError(traducirError(error))
  }

  return (
    <TarjetaAuth
      titulo="Hola de nuevo"
      subtitulo={vieneDeInvitacion ? 'Inicia sesión para aceptar la invitación.' : 'Inicia sesión para ver tus proyectos.'}
      brotes={(correo.trim() ? 2 : 0) + (clave ? 3 : 0)}
    >
      <form onSubmit={enviar} className="flex flex-col gap-4">
        <Campo etiqueta="Correo" tipo="email" icono={Mail} valor={correo} alCambiar={setCorreo} autoComplete="email" />
        <Campo etiqueta="Contraseña" tipo="password" icono={LockKeyhole} valor={clave} alCambiar={setClave} autoComplete="current-password" />
        {error && <Aviso tipo="error" texto={error} />}
        <div className="mt-2">
          <Boton tipo="submit" tamano="grande" cargando={enviando}>
            {enviando ? 'Entrando...' : 'Entrar'}
          </Boton>
        </div>
      </form>
      <p className="mt-7">
        ¿No tienes cuenta?{' '}
        <Link to="/registro" state={location.state} className="enlace">
          Regístrate
        </Link>
      </p>
    </TarjetaAuth>
  )
}
