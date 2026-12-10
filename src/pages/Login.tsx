import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import TarjetaAuth from '../components/TarjetaAuth'
import Campo from '../components/Campo'
import Boton from '../components/Boton'
import Aviso from '../components/Aviso'
import { supabase } from '../lib/supabase'
import { traducirError } from '../features/auth/errores'

export default function Login() {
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
    <TarjetaAuth subtitulo="Inicia sesión para ver tus proyectos">
      <form onSubmit={enviar} className="flex flex-col gap-4">
        <Campo etiqueta="Correo" tipo="email" valor={correo} alCambiar={setCorreo} autoComplete="email" />
        <Campo etiqueta="Contraseña" tipo="password" valor={clave} alCambiar={setClave} autoComplete="current-password" />
        {error && <Aviso tipo="error" texto={error} />}
        <div className="mt-2">
          <Boton tipo="submit" deshabilitado={enviando}>
            {enviando ? 'Entrando...' : 'Entrar'}
          </Boton>
        </div>
      </form>
      <p className="text-sm text-center text-pendiente mt-6">
        ¿No tienes cuenta?{' '}
        <Link to="/registro" className="text-acento hover:underline">
          Regístrate
        </Link>
      </p>
    </TarjetaAuth>
  )
}
