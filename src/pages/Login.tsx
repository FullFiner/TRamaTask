import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import TarjetaAuth from '../components/TarjetaAuth'
import Campo from '../components/Campo'
import Boton from '../components/Boton'

export default function Login() {
  const navigate = useNavigate()
  const [correo, setCorreo] = useState('')
  const [clave, setClave] = useState('')

  function enviar(e: FormEvent) {
    e.preventDefault()
    navigate('/perfil')
  }

  return (
    <TarjetaAuth subtitulo="Inicia sesión para ver tus proyectos">
      <form onSubmit={enviar} className="flex flex-col gap-4">
        <Campo etiqueta="Correo" tipo="email" valor={correo} alCambiar={setCorreo} autoComplete="email" />
        <Campo etiqueta="Contraseña" tipo="password" valor={clave} alCambiar={setClave} autoComplete="current-password" />
        <div className="mt-2">
          <Boton tipo="submit">Entrar</Boton>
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
