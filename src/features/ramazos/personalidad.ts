import type { TipoRamazo } from './catalogo'

export type Ritmo = 'gira' | 'tiembla' | 'late' | 'repta' | 'flota'

export type Personalidad = {
  ritmo: Ritmo
  duracion: number
  altura: number
  vueltas: number
}

const PERSONALIDADES: Record<TipoRamazo, Personalidad> = {
  ramita: { ritmo: 'gira', duracion: 950, altura: 190, vueltas: 2 },
  cafecito: { ritmo: 'flota', duracion: 1150, altura: 150, vueltas: 0 },
  abrazo: { ritmo: 'late', duracion: 1150, altura: 130, vueltas: 0 },
  despertador: { ritmo: 'tiembla', duracion: 1000, altura: 180, vueltas: 0 },
  caracol: { ritmo: 'repta', duracion: 2300, altura: 30, vueltas: 0 },
  confeti: { ritmo: 'gira', duracion: 900, altura: 230, vueltas: 1 },
  empanada: { ritmo: 'gira', duracion: 1050, altura: 220, vueltas: 3 },
  tomatazo: { ritmo: 'gira', duracion: 700, altura: 90, vueltas: 1.5 },
}

export function personalidadDe(tipo: string) {
  return PERSONALIDADES[tipo as TipoRamazo] ?? PERSONALIDADES.ramita
}

export function gestoEn({ ritmo, vueltas }: Personalidad, t: number, sentido: number) {
  if (ritmo === 'gira') return { giro: 360 * vueltas * t * sentido, ancho: 1, alto: 1 }
  if (ritmo === 'tiembla') return { giro: Math.sin(t * 90) * 13, ancho: 1, alto: 1 }
  if (ritmo === 'late') {
    const pulso = 1 + Math.sin(t * Math.PI * 6) * 0.13
    return { giro: Math.sin(t * Math.PI * 3) * 9, ancho: pulso, alto: pulso }
  }
  if (ritmo === 'repta') {
    const estiron = Math.sin(t * Math.PI * 10) * 0.13
    return { giro: 0, ancho: 1 + estiron, alto: 1 - estiron }
  }
  return { giro: Math.sin(t * Math.PI * 4) * 15, ancho: 1, alto: 1 }
}
