import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronDown, LogOut, Moon, UserRound, type LucideIcon } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../features/auth/AuthContext'
import { useUsuario } from '../features/auth/UsuarioContext'
import { guardarAceptaRamazos } from '../features/auth/usuarios'
import MiPerfil from '../features/auth/MiPerfil'
import { mensajeError } from '../lib/mensajeError'
import { SECCIONES } from '../lib/secciones'
import { useToast } from '../lib/toasts'
import Avatar from './Avatar'
import Icono from './Icono'
import Interruptor from './Interruptor'
import Modal from './Modal'

const estiloOpcion =
  'w-full flex items-center gap-3 px-3 h-11 rounded-control text-base font-medium text-left transition-colors duration-150'

function Opcion({ icono, children, alHacerClic, peligro = false }: { icono: LucideIcon; children: ReactNode; alHacerClic: () => void; peligro?: boolean }) {
  return (
    <button
      type="button"
      onClick={alHacerClic}
      className={`${estiloOpcion} ${peligro ? 'text-peligro hover:bg-peligro/10' : 'hover:bg-elevada'}`}
    >
      <Icono icono={icono} />
      {children}
    </button>
  )
}

export default function MenuUsuario({ compacto = false }: { compacto?: boolean }) {
  const { sesion } = useAuth()
  const { usuario, recargar } = useUsuario()
  const avisar = useToast()
  const navigate = useNavigate()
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
        className={`presionable flex items-center gap-2 h-10 pl-1 pr-1 rounded-full ${compacto ? '' : 'min-[860px]:pr-3'} ${abierto ? 'bg-tarjeta' : 'hover:bg-tarjeta'}`}
      >
        <Avatar usuario={usuario} tamano="mediano" />
        {!compacto && (
          <>
            <span className="font-semibold hidden min-[860px]:inline max-w-28 lg:max-w-36 truncate">{usuario.nombre_visible}</span>
            <Icono
              icono={ChevronDown}
              className={`max-[860px]:hidden transition-transform duration-200 ease-suave ${abierto ? 'rotate-180' : ''}`}
            />
          </>
        )}
      </button>

      {abierto && (
        <div
          role="menu"
          className="absolute right-0 top-full mt-2 w-72 bg-tarjeta rounded-panel shadow-panel p-2 origin-top-right animate-entrar z-50"
        >
          <div className="flex items-center gap-3 px-3 pt-2 pb-3">
            <Avatar usuario={usuario} />
            <div className="min-w-0">
              <p className="text-base font-bold truncate">{usuario.nombre_visible}</p>
              <p className="text-xs text-pendiente truncate">{sesion?.user.email}</p>
            </div>
          </div>

          {compacto && (
            <div className="border-y border-borde py-1.5 mb-1.5">
              {SECCIONES.map((s) => (
                <Opcion
                  key={s.ruta}
                  icono={s.icono}
                  alHacerClic={() => {
                    setAbierto(false)
                    navigate(s.ruta)
                  }}
                >
                  {s.nombre}
                </Opcion>
              ))}
            </div>
          )}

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
            className={`${estiloOpcion} hover:bg-elevada disabled:cursor-wait`}
          >
            <Icono icono={Moon} />
            <span className="flex-1">Modo tranquilo</span>
            <Interruptor encendido={tranquilo} />
          </button>
          {errorModo && <p className="px-3 py-1 text-xs font-medium text-peligro">{errorModo}</p>}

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
