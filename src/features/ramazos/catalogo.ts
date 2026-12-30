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
  imagen: string
  nombre: string
  texto: string
  grupo: 'Ánimo' | 'Recordatorio' | 'Celebración' | 'Bromita'
}

export const GRUPOS: Ramazo['grupo'][] = ['Ánimo', 'Recordatorio', 'Celebración', 'Bromita']

export const RAMAZOS: Ramazo[] = [
  { tipo: 'ramita', imagen: '/ramazos/ramita.png', nombre: 'Ramita', texto: '¡Ánimo, tú puedes!', grupo: 'Ánimo' },
  { tipo: 'cafecito', imagen: '/ramazos/cafecito.png', nombre: 'Cafecito', texto: 'Te mando un café para que sigas', grupo: 'Ánimo' },
  { tipo: 'abrazo', imagen: '/ramazos/abrazo.png', nombre: 'Abrazo', texto: 'Un abrazo, vas bien', grupo: 'Ánimo' },
  { tipo: 'despertador', imagen: '/ramazos/despertador.png', nombre: 'Despertador', texto: 'Ojo, que hay cosas pendientes', grupo: 'Recordatorio' },
  { tipo: 'caracol', imagen: '/ramazos/caracol.png', nombre: 'Caracol', texto: '¿Le ponemos un poquito más de ritmo?', grupo: 'Recordatorio' },
  { tipo: 'confeti', imagen: '/ramazos/confeti.png', nombre: 'Confeti', texto: '¡Bien hecho!', grupo: 'Celebración' },
  { tipo: 'empanada', imagen: '/ramazos/empanada.png', nombre: 'Empanada', texto: 'Te ganaste una empanada', grupo: 'Celebración' },
  { tipo: 'tomatazo', imagen: '/ramazos/tomatazo.png', nombre: 'Tomatazo', texto: 'Tomatazo con cariño', grupo: 'Bromita' },
]

const porTipo = new Map(RAMAZOS.map((r) => [r.tipo, r]))

const FEMENINOS: TipoRamazo[] = ['ramita', 'empanada']

export function conArticulo(ramazo: Ramazo | undefined) {
  if (!ramazo) return 'un ramazo'
  return `${FEMENINOS.includes(ramazo.tipo) ? 'una' : 'un'} ${ramazo.nombre}`
}

export function buscarRamazo(tipo: string | null | undefined) {
  return tipo ? porTipo.get(tipo as TipoRamazo) : undefined
}
