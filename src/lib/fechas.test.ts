import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { diasEntre, estaVencida, formatearFecha, formatearMomento, hoy, menorFecha, textoPlazo } from './fechas'

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date(2026, 2, 5, 23, 59))
})

afterEach(() => {
  vi.useRealTimers()
})

describe('hoy y diasEntre', () => {
  it('usa el día local, con ceros a la izquierda', () => {
    expect(hoy()).toBe('2026-03-05')
    vi.setSystemTime(new Date(2026, 2, 6, 0, 1))
    expect(hoy()).toBe('2026-03-06')
  })

  it('cuenta días de calendario, también con cambio de hora y año bisiesto', () => {
    expect(diasEntre('2026-04-04', '2026-04-05')).toBe(1)
    expect(diasEntre('2026-09-05', '2026-09-06')).toBe(1)
    expect(diasEntre('2028-02-28', '2028-03-01')).toBe(2)
    expect(diasEntre('2026-03-05', '2026-03-01')).toBe(-4)
  })
})

describe('textoPlazo', () => {
  it.each([
    ['2026-03-05', 'Vence hoy'],
    ['2026-03-06', 'Vence mañana'],
    ['2026-03-04', 'Venció ayer'],
    ['2026-03-12', 'Vence en 7 días'],
    ['2026-02-03', 'Venció hace 30 días'],
    ['2026-03-13', 'Vence el 13 mar 2026'],
    ['2026-02-02', 'Venció el 2 feb 2026'],
  ])('%s: %s', (fecha, texto) => {
    expect(textoPlazo(fecha)).toBe(texto)
  })
})

describe('formatos', () => {
  it('no corre la fecha un día por la zona horaria', () => {
    expect(formatearFecha('2026-01-01')).toBe('1 ene 2026')
  })

  it('conserva los puntos de «a. m.» y «p. m.»', () => {
    const texto = formatearMomento(new Date(2026, 11, 5, 15, 4).toISOString()).replace(/\s/g, ' ')
    expect(texto).toBe('5 dic, 03:04 p. m.')
  })
})

describe('estaVencida', () => {
  it('vence al día siguiente y nunca si está lista', () => {
    expect(estaVencida('2026-03-04', 'pendiente')).toBe(true)
    expect(estaVencida('2026-03-05', 'pendiente')).toBe(false)
    expect(estaVencida('2026-03-04', 'lista')).toBe(false)
    expect(estaVencida(null, 'pendiente')).toBe(false)
  })
})

describe('menorFecha', () => {
  it('ignora los vacíos', () => {
    expect(menorFecha([null, '2026-05-01', undefined, '2026-04-30'])).toBe('2026-04-30')
    expect(menorFecha([null, undefined])).toBeNull()
    expect(menorFecha([])).toBeNull()
  })
})
