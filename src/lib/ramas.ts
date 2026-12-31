export type Coordenada = { x: number; y: number }

export type Curva = [Coordenada, Coordenada, Coordenada, Coordenada]

const PASOS = 18

export function curvaHorizontal(desde: Coordenada, hasta: Coordenada): Curva {
  const medio = (desde.x + hasta.x) / 2
  return [desde, { x: medio, y: desde.y }, { x: medio, y: hasta.y }, hasta]
}

export function trazoCurva([a, b, c, d]: Curva) {
  return `M${a.x} ${a.y} C${b.x} ${b.y} ${c.x} ${c.y} ${d.x} ${d.y}`
}

export function puntoEn([a, b, c, d]: Curva, t: number): Coordenada {
  const u = 1 - t
  const k0 = u * u * u
  const k1 = 3 * u * u * t
  const k2 = 3 * u * t * t
  const k3 = t * t * t
  return { x: k0 * a.x + k1 * b.x + k2 * c.x + k3 * d.x, y: k0 * a.y + k1 * b.y + k2 * c.y + k3 * d.y }
}

function direccionEn([a, b, c, d]: Curva, t: number): Coordenada {
  const u = 1 - t
  const x = 3 * u * u * (b.x - a.x) + 6 * u * t * (c.x - b.x) + 3 * t * t * (d.x - c.x)
  const y = 3 * u * u * (b.y - a.y) + 6 * u * t * (c.y - b.y) + 3 * t * t * (d.y - c.y)
  const largo = Math.hypot(x, y) || 1
  return { x: x / largo, y: y / largo }
}

export function ramaConica(curva: Curva, anchoInicio: number, anchoFinal: number) {
  const ida: string[] = []
  const vuelta: string[] = []
  for (let i = 0; i <= PASOS; i += 1) {
    const t = i / PASOS
    const p = puntoEn(curva, t)
    const d = direccionEn(curva, t)
    const medio = (anchoFinal + (anchoInicio - anchoFinal) * Math.pow(1 - t, 1.7)) / 2
    ida.push(`${(p.x - d.y * medio).toFixed(1)} ${(p.y + d.x * medio).toFixed(1)}`)
    vuelta.unshift(`${(p.x + d.y * medio).toFixed(1)} ${(p.y - d.x * medio).toFixed(1)}`)
  }
  return `M${ida.join(' L')} L${vuelta.join(' L')} Z`
}

export function grosorPorCarga(tareasFinales: number) {
  return Math.min(20, 3 + 3.1 * Math.sqrt(Math.max(1, tareasFinales)))
}

export function trazoHoja(largo: number, ancho: number) {
  const m = ancho * 0.66
  return `M0 0 C${largo * 0.22} ${-m} ${largo * 0.68} ${-m} ${largo} 0 C${largo * 0.68} ${m} ${largo * 0.22} ${m} 0 0 Z`
}
