import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../features/auth/AuthContext'

export default function Perfil() {
  const { sesion } = useAuth()
  const usuario = sesion?.user
  const nombre = usuario?.user_metadata?.nombre ?? 'Sin nombre'

  return (
    <main className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-sm bg-tarjeta border border-borde rounded-2xl p-6 flex flex-col gap-4">
        <div>
          <h1 className="text-2xl font-semibold">{nombre}</h1>
          <p className="text-pendiente text-sm">{usuario?.email}</p>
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
