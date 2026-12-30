import { diasEntre, hoy } from '../../lib/fechas'
import type { TareaPropia } from './api'

export type Plazo = 'vencidas' | 'semana' | 'adelante' | 'sin_fecha'

export const PLAZOS: { plazo: Plazo; nombre: string }[] = [
  { plazo: 'vencidas', nombre: 'Vencidas' },
  { plazo: 'semana', nombre: 'Esta semana' },
  { plazo: 'adelante', nombre: 'Más adelante' },
  { plazo: 'sin_fecha', nombre: 'Sin fecha' },
]

function plazoDe(fecha: string | null): Plazo {
  if (!fecha) return 'sin_fecha'
  const dias = diasEntre(hoy(), fecha)
  if (dias < 0) return 'vencidas'
  return dias <= 7 ? 'semana' : 'adelante'
}

export function porFecha(a: TareaPropia, b: TareaPropia) {
  return (a.fecha_limite ?? '9999').localeCompare(b.fecha_limite ?? '9999') || a.titulo.localeCompare(b.titulo, 'es')
}

export function agrupar(tareas: TareaPropia[]) {
  const ordenadas = [...tareas].sort(porFecha)
  return PLAZOS.map((p) => ({ ...p, tareas: ordenadas.filter((t) => plazoDe(t.fecha_limite) === p.plazo) })).filter(
    (g) => g.tareas.length > 0,
  )
}
