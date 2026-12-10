import { createContext, useContext } from 'react'
import type { Session } from '@supabase/supabase-js'

export type EstadoAuth = {
  sesion: Session | null
  cargando: boolean
}

export const AuthContext = createContext<EstadoAuth>({ sesion: null, cargando: true })

export function useAuth() {
  return useContext(AuthContext)
}
