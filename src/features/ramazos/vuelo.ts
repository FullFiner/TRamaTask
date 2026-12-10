export type Punto = { x: number; y: number }

export function sinMovimiento() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function centroDe(elemento: Element | null): Punto | null {
  if (!elemento) return null
  const caja = elemento.getBoundingClientRect()
  return { x: caja.left + caja.width / 2, y: caja.top + caja.height / 2 }
}
