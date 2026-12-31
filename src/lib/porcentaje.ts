export function porcentaje(listas: number, total: number) {
  if (total === 0) return 0
  if (listas === total) return 100
  return Math.min(99, Math.round((listas / total) * 100))
}
