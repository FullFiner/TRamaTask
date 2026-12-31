import { useCallback, useState } from 'react'

export type VistaProyecto = 'mapa' | 'lista'

const CLAVE = 'tramatask:vista'

function leer(): VistaProyecto {
  try {
    const guardada = localStorage.getItem(CLAVE)
    if (guardada === 'mapa' || guardada === 'lista') return guardada
  } catch {
    return 'mapa'
  }
  return window.matchMedia('(min-width: 40rem)').matches ? 'mapa' : 'lista'
}

export function useVista() {
  const [vista, setVista] = useState<VistaProyecto>(leer)

  const cambiar = useCallback((nueva: VistaProyecto) => {
    setVista(nueva)
    try {
      localStorage.setItem(CLAVE, nueva)
    } catch {
      return
    }
  }, [])

  return [vista, cambiar] as const
}
