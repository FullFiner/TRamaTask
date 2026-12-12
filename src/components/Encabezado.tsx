import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useUsuario } from '../features/auth/UsuarioContext'
import Avatar from './Avatar'
import Campana from '../features/avisos/Campana'

export default function Encabezado() {
  const { usuario } = useUsuario()

  return (
    <header className="sticky top-0 z-40 border-b border-borde vidrio">
      <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between gap-4">
        <Link to="/perfil" className="font-titulo text-xl font-semibold tracking-tight">
          Trama<span className="bg-linear-to-r from-acento to-violeta bg-clip-text text-transparent">task</span>
        </Link>
        <div className="flex items-center gap-3">
          <Campana />
          {usuario && (
            <Link to="/perfil" className="flex items-center gap-2 hover:opacity-80">
              <Avatar usuario={usuario} />
              <span className="text-sm hidden sm:inline">{usuario.nombre_visible}</span>
            </Link>
          )}
          <button
            type="button"
            onClick={() => supabase.auth.signOut()}
            className="text-sm text-pendiente hover:text-texto cursor-pointer"
          >
            Salir
          </button>
        </div>
      </div>
    </header>
  )
}
