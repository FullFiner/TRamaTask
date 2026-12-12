import { useCallback, useState } from 'react'

function leer(clave: string) {
  try {
    const guardado = localStorage.getItem(clave)
    return new Set<string>(guardado ? (JSON.parse(guardado) as string[]) : [])
  } catch {
    return new Set<string>()
  }
}

export function usePlegados(idProyecto: string) {
  const clave = `tramatask:plegados:${idProyecto}`
  const [plegados, setPlegados] = useState(() => leer(clave))

  const alternar = useCallback(
    (idTarea: string) => {
      setPlegados((actual) => {
        const nuevo = new Set(actual)
        if (nuevo.has(idTarea)) nuevo.delete(idTarea)
        else nuevo.add(idTarea)
        localStorage.setItem(clave, JSON.stringify([...nuevo]))
        return nuevo
      })
    },
    [clave],
  )

  const plegarTodos = useCallback(
    (ids: string[]) => {
      const nuevo = new Set(ids)
      localStorage.setItem(clave, JSON.stringify([...nuevo]))
      setPlegados(nuevo)
    },
    [clave],
  )

  const desplegarTodos = useCallback(() => {
    localStorage.setItem(clave, JSON.stringify([]))
    setPlegados(new Set())
  }, [clave])

  return { plegados, alternar, plegarTodos, desplegarTodos }
}
