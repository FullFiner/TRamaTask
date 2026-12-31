import { useCallback, useEffect, useRef, useState } from 'react'
import { mensajeError } from './mensajeError'

type Resultado<T> = { clave: string; datos: T | null; error: string }

export function useConsulta<T>(clave: string, consultar: () => Promise<T>) {
  const [resultado, setResultado] = useState<Resultado<T> | null>(null)
  const [version, setVersion] = useState(0)
  const ultima = useRef(consultar)
  useEffect(() => {
    ultima.current = consultar
  })

  useEffect(() => {
    let activo = true
    ultima
      .current()
      .then((datos) => activo && setResultado({ clave, datos, error: '' }))
      .catch(
        (e) => activo && setResultado((previo) => ({ clave, datos: previo?.datos ?? null, error: mensajeError(e) })),
      )
    return () => {
      activo = false
    }
  }, [clave, version])

  const recargar = useCallback(() => setVersion((v) => v + 1), [])
  const reintentar = useCallback(() => {
    setResultado(null)
    setVersion((v) => v + 1)
  }, [])

  return {
    datos: resultado?.datos ?? null,
    error: resultado?.error ?? '',
    actualizando: resultado !== null && resultado.clave !== clave,
    recargar,
    reintentar,
  }
}
