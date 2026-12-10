export type TipoRamazo =
  | 'ramita'
  | 'cafecito'
  | 'abrazo'
  | 'despertador'
  | 'caracol'
  | 'confeti'
  | 'empanada'
  | 'tomatazo'

export type Ramazo = {
  tipo: TipoRamazo
  emoji: string
  nombre: string
  texto: string
  grupo: 'Ánimo' | 'Recordatorio' | 'Celebración' | 'Bromita'
}

export const RAMAZOS: Ramazo[] = [
  { tipo: 'ramita', emoji: '🌿', nombre: 'Ramita', texto: '¡Ánimo, tú puedes!', grupo: 'Ánimo' },
  { tipo: 'cafecito', emoji: '☕', nombre: 'Cafecito', texto: 'Te mando un café para que sigas', grupo: 'Ánimo' },
  { tipo: 'abrazo', emoji: '🫂', nombre: 'Abrazo', texto: 'Un abrazo, vas bien', grupo: 'Ánimo' },
  { tipo: 'despertador', emoji: '⏰', nombre: 'Despertador', texto: 'Ojo, que hay cosas pendientes 👀', grupo: 'Recordatorio' },
  { tipo: 'caracol', emoji: '🐌', nombre: 'Caracol', texto: '¿Le ponemos un poquito más de ritmo?', grupo: 'Recordatorio' },
  { tipo: 'confeti', emoji: '🎉', nombre: 'Confeti', texto: '¡Bien hecho!', grupo: 'Celebración' },
  { tipo: 'empanada', emoji: '🥟', nombre: 'Empanada', texto: 'Te ganaste una empanada', grupo: 'Celebración' },
  { tipo: 'tomatazo', emoji: '🍅', nombre: 'Tomatazo', texto: 'Tomatazo con cariño 😌', grupo: 'Bromita' },
]

const porTipo = new Map(RAMAZOS.map((r) => [r.tipo, r]))

export function buscarRamazo(tipo: string | null | undefined) {
  return tipo ? porTipo.get(tipo as TipoRamazo) : undefined
}
