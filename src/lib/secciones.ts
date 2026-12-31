import { Leaf, ListChecks, Sprout } from 'lucide-react'

export const SECCIONES = [
  { ruta: '/perfil', nombre: 'Proyectos', icono: Sprout },
  { ruta: '/mis-tareas', nombre: 'Mis tareas', icono: ListChecks },
  { ruta: '/mis-ramazos', nombre: 'Mis ramazos', icono: Leaf },
]

export function esSeccion(ruta: string) {
  return SECCIONES.some((s) => s.ruta === ruta.replace(/\/+$/, ''))
}
