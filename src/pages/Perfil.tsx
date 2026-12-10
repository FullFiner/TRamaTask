import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../features/auth/AuthContext'
import Aviso from '../components/Aviso'
import type { Usuario } from '../types/db'

export default function Perfil() {
  const { sesion } = useAuth()
  const idUsuario = sesion?.user.id
  const [usuario, setUsuario] = useState<Usuario | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!idUsuario) return

    supabase
      .from('usuarios')
      .select('*')
      .eq('id', idUsuario)
      .single<Usuario>()
      .then(({ data, error }) => {
        if (error) setError('No se pudo cargar tu perfil.')
        else setUsuario(data)
      })
  }, [idUsuario])

  return (
    <main className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-sm bg-tarjeta border border-borde rounded-2xl p-6 flex flex-col gap-4">
        {error && <Aviso tipo="error" texto={error} />}
        <div>
          <h1 className="text-2xl font-semibold">{usuario?.nombre_visible ?? '...'}</h1>
          {usuario?.apodo && <p className="text-texto/70 text-sm">{usuario.nombre}</p>}
          <p className="text-pendiente text-sm">{sesion?.user.email}</p>
        </div>
        <Link to="/proyecto/demo" className="text-acento text-sm hover:underline">
          Abrir proyecto de prueba
        </Link>
        <button
          type="button"
          onClick={() => supabase.auth.signOut()}
          className="w-full border border-borde rounded-lg py-2.5 text-texto hover:bg-fondo transition cursor-pointer"
        >
          Cerrar sesión
        </button>
      </div>
    </main>
  )
}
