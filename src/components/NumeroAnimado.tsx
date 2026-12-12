import { useEffect, useRef, useState } from 'react'
import { sinMovimiento } from '../features/ramazos/vuelo'

const DURACION_MS = 700

export default function NumeroAnimado({ valor }: { valor: number }) {
  const [mostrado, setMostrado] = useState(0)
  const desde = useRef(0)

  useEffect(() => {
    const inicio = desde.current
    if (sinMovimiento() || inicio === valor) {
      desde.current = valor
      setMostrado(valor)
      return
    }
    const comienzo = performance.now()
    let cuadro = 0
    function paso(ahora: number) {
      const t = Math.min(1, (ahora - comienzo) / DURACION_MS)
      const suave = 1 - Math.pow(1 - t, 3)
      const actual = Math.round(inicio + (valor - inicio) * suave)
      desde.current = actual
      setMostrado(actual)
      if (t < 1) cuadro = requestAnimationFrame(paso)
    }
    cuadro = requestAnimationFrame(paso)
    return () => cancelAnimationFrame(cuadro)
  }, [valor])

  return <span className="tabular-nums">{mostrado}</span>
}
