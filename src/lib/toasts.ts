import { createContext, useContext } from 'react'

export type TipoToast = 'exito' | 'info'

export type Avisar = (texto: string, tipo?: TipoToast) => void

export const ToastsContext = createContext<Avisar>(() => {})

export function useToast() {
  return useContext(ToastsContext)
}
