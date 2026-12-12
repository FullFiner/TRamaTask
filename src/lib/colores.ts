import { createContext, useContext } from 'react'

export const PALETA = [
  '#F87171',
  '#60A5FA',
  '#A3E635',
  '#E879F9',
  '#FB923C',
  '#22D3EE',
  '#A78BFA',
  '#F472B6',
  '#FDBA74',
  '#BFDBFE',
  '#D9F99D',
  '#F5D0FE',
  '#FDA4AF',
  '#A5F3FC',
  '#DDD6FE',
  '#FBCFE8',
]

export const COLOR_SIN_USUARIO = '#8B97AA'

function indiceBase(id: string) {
  let h = 2166136261
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return (h >>> 0) % PALETA.length
}

export function colorBase(id: string) {
  return PALETA[indiceBase(id)]
}

export function asignarColores(idsEnOrdenDeLlegada: string[]) {
  const mapa = new Map<string, string>()
  const usados = new Set<number>()
  for (const id of idsEnOrdenDeLlegada) {
    const inicio = indiceBase(id)
    let elegido = inicio
    for (let paso = 0; paso < PALETA.length; paso++) {
      const candidato = (inicio + paso) % PALETA.length
      if (!usados.has(candidato)) {
        elegido = candidato
        break
      }
    }
    usados.add(elegido)
    mapa.set(id, PALETA[elegido])
  }
  return mapa
}

export const ColoresContext = createContext<Map<string, string>>(new Map())

export const FijarColoresContext = createContext<(mapa: Map<string, string>) => void>(() => {})

export function useColorDe(id: string | undefined) {
  const mapa = useContext(ColoresContext)
  if (!id) return COLOR_SIN_USUARIO
  return mapa.get(id) ?? colorBase(id)
}
