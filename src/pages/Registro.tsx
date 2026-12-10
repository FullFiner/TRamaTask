import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import TarjetaAuth from '../components/TarjetaAuth'
import Campo from '../components/Campo'
import Boton from '../components/Boton'

export default function Registro() {
  const navigate = useNavigate()
  const [nombre, setNombre] = useState('')
  const [correo, setCorreo] = useState('')
  const [clave, setClave] = useState('')
  const [repetirClave, setRepetirClave] = useState('')

  function enviar(e: FormEvent) {
    e.preventDefault()
    navigate('/perfil')
  }

  return (
    <TarjetaAuth subtitulo="Crea tu cuenta para empezar a organizar">
      <form onSubmit={enviar} className="flex flex-col gap-4">
        <Campo etiqueta="Nombre" valor={nombre} alCambiar={setNombre} autoComplete="name" />
        <Campo etiqueta="Correo" tipo="email" valor={correo} alCambiar={setCorreo} autoComplete="email" />
        <Campo etiqueta="Contraseña" tipo="password" valor={clave} alCambiar={setClave} autoComplete="new-password" />
        <Campo etiqueta="Repetir contraseña" tipo="password" valor={repetirClave} alCambiar={setRepetirClave} autoComplete="new-password" />
        <div className="mt-2">
          <Boton tipo="submit">Crear cuenta</Boton>
        </div>
      </form>
      <p className="text-sm text-center text-pendiente mt-6">
        ¿Ya tienes cuenta?{' '}
        <Link to="/login" className="text-acento hover:underline">
          Inicia sesión
        </Link>
      </p>
    </TarjetaAuth>
  )
}
