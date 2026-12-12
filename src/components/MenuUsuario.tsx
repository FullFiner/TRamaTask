import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ChevronDown, LogOut, Moon, UserRound, type LucideIcon } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../features/auth/AuthContext'
import { useUsuario } from '../features/auth/UsuarioContext'
import { guardarAceptaRamazos } from '../features/auth/usuarios'
import MiPerfil from '../features/auth/MiPerfil'
import { mensajeError } from '../lib/mensajeError'
import { useToast } from '../lib/toasts'
import Avatar from './Avatar'
import Icono from './Icono'
import Modal from './Modal'

const estiloOpcion =
  'w-full flex items-center gap-2.5 px-2.5 h-9 rounded-md text-sm text-left transition cursor-pointer outline-none focus-visible:bg-elevada focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-acento/60'

function Opcion({ icono, children, alHacerClic, peligro = false }: { icono: LucideIcon; children: ReactNode; alHacerClic: () => void; peligro?: boolean }) {
  return (
    <button
      type="button"
      onClick={alHacerClic}
      className={`${estiloOpcion} ${peligro ? 'text-peligro hover:bg-peligro/10' : 'text-texto/90 hover:bg-elevada'}`}
    >
      <Icono icono={icono} className={peligro ? '' : 'text-pendiente'} />
      {children}
    </button>
  )
}

export default function MenuUsuario() {
  const { sesion } = useAuth()
  const { usuario, recargar } = useUsuario()
  const avisar = useToast()
  const caja = useRef<HTMLDivElement>(null)
  const [abierto, setAbierto] = useState(false)
  const [verPerfil, setVerPerfil] = useState(false)
  const [cambiandoModo, setCambiandoModo] = useState(false)
  const [errorModo, setErrorModo] = useState('')

  useEffect(() => {
    if (!abierto) return
    function alPresionar(e: MouseEvent) {
      if (caja.current && !caja.current.contains(e.target as Node)) setAbierto(false)
    }
    function alTeclear(e: KeyboardEvent) {
      if (e.key === 'Escape') setAbierto(false)
    }
    document.addEventListener('mousedown', alPresionar)
    window.addEventListener('keydown', alTeclear)
    return () => {
      document.removeEventListener('mousedown', alPresionar)
      window.removeEventListener('keydown', alTeclear)
    }
  }, [abierto])

  if (!usuario) return null

  const tranquilo = !usuario.acepta_ramazos

  async function alternarModo() {
    if (!usuario) return
    setErrorModo('')
    setCambiandoModo(true)
    try {
      await guardarAceptaRamazos(usuario.id, !usuario.acepta_ramazos)
      await recargar()
      avisar(usuario.acepta_ramazos ? 'Modo tranquilo activado' : 'Vuelves a recibir ramazos', 'info')
    } catch (e) {
      setErrorModo(mensajeError(e))
    } finally {
      setCambiandoModo(false)
    }
  }

  return (
    <div ref={caja} className="relative">
      <button
        type="button"
        onClick={() => setAbierto(!abierto)}
        aria-haspopup="menu"
        aria-expanded={abierto}
        aria-label="Menú de tu cuenta"
        className={`flex items-center gap-2 h-9 pl-1 pr-2 rounded-full transition cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-acento ${abierto ? 'bg-elevada' : 'hover:bg-elevada'}`}
      >
        <Avatar usuario={usuario} tamano="mediano" />
        <span className="text-sm font-medium hidden sm:inline max-w-36 truncate">{usuario.nombre_visible}</span>
        <Icono icono={ChevronDown} tamano="chico" className={`text-pendiente transition-transform duration-200 ${abierto ? 'rotate-180' : ''}`} />
      </button>

      {abierto && (
        <div
          role="menu"
          className="absolute right-0 top-full mt-2 w-64 vidrio border border-borde rounded-tarjeta shadow-nivel-3 p-1.5 origin-top-right animate-entrar z-50"
        >
          <div className="flex items-center gap-3 px-2.5 py-2.5 mb-1 border-b border-borde">
            <Avatar usuario={usuario} />
            <div className="min-w-0">
              <p className="text-sm font-semibold truncate">{usuario.nombre_visible}</p>
              <p className="text-xs text-pendiente truncate">{sesion?.user.email}</p>
            </div>
          </div>

          <Opcion
            icono={UserRound}
            alHacerClic={() => {
              setAbierto(false)
              setVerPerfil(true)
            }}
          >
            Mi perfil
          </Opcion>

          <button
            type="button"
            role="switch"
            aria-checked={tranquilo}
            onClick={alternarModo}
            disabled={cambiandoModo}
            className={`${estiloOpcion} text-texto/90 hover:bg-elevada disabled:cursor-wait`}
          >
            <Icono icono={Moon} className={tranquilo ? 'text-acento' : 'text-pendiente'} />
            <span className="flex-1">Modo tranquilo</span>
            <span className={`relative w-8 h-[18px] rounded-full shrink-0 transition-colors ${tranquilo ? 'bg-acento' : 'bg-borde'}`}>
              <span
                className={`absolute top-0.5 left-0.5 w-3.5 h-3.5 rounded-full bg-texto transition-transform duration-200 ease-suave ${tranquilo ? 'translate-x-3.5' : ''}`}
              />
            </span>
          </button>
          {errorModo && <p className="px-2.5 py-1 text-xs text-peligro">{errorModo}</p>}

          <div className="my-1 border-t border-borde" />

          <Opcion icono={LogOut} peligro alHacerClic={() => supabase.auth.signOut()}>
            Cerrar sesión
          </Opcion>
        </div>
      )}

      <Modal titulo="Mi perfil" abierto={verPerfil} alCerrar={() => setVerPerfil(false)}>
        <MiPerfil />
      </Modal>
    </div>
  )
}
