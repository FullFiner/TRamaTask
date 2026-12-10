import { createContext, useContext } from 'react'
import type { Usuario } from '../../types/db'

export type EstadoUsuario = {
  usuario: Usuario | null
  recargar: () => Promise<void>
}

export const UsuarioContext = createContext<EstadoUsuario>({
  usuario: null,
  recargar: async () => {},
})

export function useUsuario() {
  return useContext(UsuarioContext)
}
