import { useSearchParams } from 'react-router-dom'

export function useBusqueda() {
  const [parametros, setParametros] = useSearchParams()
  const busqueda = parametros.get('q') ?? ''

  function cambiar(valor: string) {
    setParametros(valor ? { q: valor } : {}, { replace: true })
  }

  return [busqueda, cambiar] as const
}
