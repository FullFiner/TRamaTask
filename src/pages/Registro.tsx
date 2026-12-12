import { useState, type FormEvent } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { AtSign, LockKeyhole, Mail, UserRound } from 'lucide-react'
import TarjetaAuth from '../components/TarjetaAuth'
import Campo from '../components/Campo'
import Boton from '../components/Boton'
import Aviso from '../components/Aviso'
import { supabase } from '../lib/supabase'
import { traducirError } from '../features/auth/errores'

export default function Registro() {
  const location = useLocation()
  const vieneDeInvitacion = (location.state as { desde?: string } | null)?.desde?.startsWith('/unirse/')
  const [nombre, setNombre] = useState('')
  const [apodo, setApodo] = useState('')
  const [correo, setCorreo] = useState('')
  const [clave, setClave] = useState('')
  const [repetirClave, setRepetirClave] = useState('')
  const [error, setError] = useState('')
  const [exito, setExito] = useState('')
  const [enviando, setEnviando] = useState(false)

  function validar() {
    if (!nombre.trim()) return 'Escribe tu nombre real.'
    if (!correo.trim()) return 'Escribe tu correo.'
    if (clave.length < 6) return 'La contraseña debe tener al menos 6 caracteres.'
    if (clave !== repetirClave) return 'Las contraseñas no coinciden.'
    return ''
  }

  async function enviar(e: FormEvent) {
    e.preventDefault()
    setError('')
    setExito('')

    const problema = validar()
    if (problema) {
      setError(problema)
      return
    }

    setEnviando(true)
    const { data, error } = await supabase.auth.signUp({
      email: correo.trim(),
      password: clave,
      options: { data: { nombre: nombre.trim(), apodo: apodo.trim() } },
    })
    setEnviando(false)

    if (error) {
      setError(traducirError(error))
      return
    }
    if (!data.session) {
      setExito('Cuenta creada. Revisa tu correo para confirmarla y luego inicia sesión.')
    }
  }

  return (
    <TarjetaAuth titulo="Crea tu cuenta" subtitulo={vieneDeInvitacion ? "Crea tu cuenta para aceptar la invitación" : "Crea tu cuenta para empezar a organizar"}>
      <form onSubmit={enviar} className="flex flex-col gap-4">
        <Campo etiqueta="Nombre real" icono={UserRound} valor={nombre} alCambiar={setNombre} autoComplete="name" />
        <Campo etiqueta="Apodo (opcional)" icono={AtSign} valor={apodo} alCambiar={setApodo} autoComplete="nickname" />
        <Campo etiqueta="Correo" tipo="email" icono={Mail} valor={correo} alCambiar={setCorreo} autoComplete="email" />
        <Campo etiqueta="Contraseña" tipo="password" icono={LockKeyhole} valor={clave} alCambiar={setClave} autoComplete="new-password" />
        <Campo etiqueta="Repetir contraseña" tipo="password" icono={LockKeyhole} valor={repetirClave} alCambiar={setRepetirClave} autoComplete="new-password" />
        {error && <Aviso tipo="error" texto={error} />}
        {exito && <Aviso tipo="exito" texto={exito} />}
        <div className="mt-2">
          <Boton tipo="submit" cargando={enviando}>
            {enviando ? 'Creando cuenta...' : 'Crear cuenta'}
          </Boton>
        </div>
      </form>
      <p className="text-sm text-center text-pendiente mt-6">
        ¿Ya tienes cuenta?{' '}
        <Link to="/login" state={location.state} className="text-acento hover:underline">
          Inicia sesión
        </Link>
      </p>
    </TarjetaAuth>
  )
}
