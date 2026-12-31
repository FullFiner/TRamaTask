import { describe, expect, it } from 'vitest'
import { fotoSegura } from './foto'

const servidor = 'https://abc.supabase.co'
const buena = `${servidor}/storage/v1/object/public/fotos/u1/1.webp`

describe('fotoSegura', () => {
  it('acepta las fotos de nuestro servidor', () => {
    expect(fotoSegura(buena, servidor)).toBe(buena)
    expect(fotoSegura(buena, `${servidor}/`)).toBe(buena)
  })

  it.each([
    null,
    '',
    'no es un link',
    'javascript:alert(1)',
    'https://espia.example/storage/v1/object/public/fotos/u1/1.webp',
    'https://abc.supabase.co.espia.example/storage/v1/object/public/fotos/u1/1.webp',
    'https://abc.supabase.co@espia.example/storage/v1/object/public/fotos/u1/1.webp',
    'https://abc.supabase.co/storage/v1/object/public/fotos/../../../../../auth/v1/logout',
    'http://abc.supabase.co/storage/v1/object/public/fotos/u1/1.webp',
  ])('rechaza %s', (foto) => {
    expect(fotoSegura(foto, servidor)).toBeNull()
  })
})
