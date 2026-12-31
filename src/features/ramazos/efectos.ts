import type { Punto } from './vuelo'

const COLORES_CONFETI = [
  'var(--color-acento-vivo)',
  'var(--color-polen)',
  'var(--color-savia)',
  'var(--color-tarjeta)',
  'var(--color-corteza)',
]

const MANCHA = `<svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true">
  <path fill="currentColor" d="M50 18 C58 6 70 14 66 26 C78 20 88 30 78 40 C92 44 90 60 76 60 C86 72 72 84 62 74 C60 90 42 92 42 78 C30 88 16 78 26 66 C10 64 10 48 24 46 C14 34 26 22 36 30 C36 16 46 12 50 18 Z"/>
  <circle fill="currentColor" cx="88" cy="22" r="4"/>
  <circle fill="currentColor" cx="12" cy="26" r="3"/>
  <circle fill="currentColor" cx="91" cy="80" r="3.5"/>
  <circle fill="currentColor" cx="18" cy="88" r="3"/>
  <circle fill="currentColor" cx="52" cy="97" r="2.5"/>
  <ellipse style="fill: var(--color-tarjeta)" fill-opacity="0.35" cx="40" cy="38" rx="8" ry="5" transform="rotate(-30 40 38)"/>
</svg>`

const CORAZON = `<svg viewBox="0 0 22 20" width="100%" height="100%" aria-hidden="true"><path fill="currentColor" d="M11 20C4 14 0 10.5 0 6C0 2.5 2.7 0 6 0C8 0 10 1 11 3C12 1 14 0 16 0C19.300 0 22 2.500 22 6C22 10.500 18 14 11 20Z"/></svg>`

const HOJA = `<svg viewBox="0 0 26 15" width="100%" height="100%" aria-hidden="true"><path fill="currentColor" d="M0 7.500C6 -2.500 18 -2.500 26 7.500C18 17.500 6 17.500 0 7.500Z"/></svg>`

const RAYITO = `<svg viewBox="0 0 16 40" width="100%" height="100%" fill="none" aria-hidden="true"><path stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" d="M12 3L4 14L12 22L4 36"/></svg>`

function crearEn(punto: Punto, ancho: number, alto: number) {
  const el = document.createElement('div')
  el.setAttribute('aria-hidden', 'true')
  Object.assign(el.style, {
    position: 'fixed',
    left: `${punto.x - ancho / 2}px`,
    top: `${punto.y - alto / 2}px`,
    width: `${ancho}px`,
    height: `${alto}px`,
    pointerEvents: 'none',
    zIndex: '100',
  })
  document.body.appendChild(el)
  return el
}

function animarYQuitar(el: HTMLElement, cuadros: Keyframe[], opciones: KeyframeAnimationOptions) {
  const animacion = el.animate(cuadros, { fill: 'forwards', ...opciones })
  animacion.onfinish = () => el.remove()
  animacion.oncancel = () => el.remove()
}

type Lluvia = {
  cantidad: number
  ancho: number
  alto: number
  pintar: (el: HTMLElement, indice: number) => void
  rapidez: number
  gravedad: number
  duracion: number
}

function esparcir(punto: Punto, { cantidad, ancho, alto, pintar, rapidez, gravedad, duracion }: Lluvia) {
  const PASOS = 14
  for (let i = 0; i < cantidad; i += 1) {
    const el = crearEn(punto, ancho, alto)
    pintar(el, i)
    const angulo = ((-165 + Math.random() * 150) * Math.PI) / 180
    const fuerza = rapidez * (0.55 + Math.random() * 0.6)
    const vx = Math.cos(angulo) * fuerza
    const vy = Math.sin(angulo) * fuerza
    const giro = (Math.random() - 0.5) * 720
    const cuadros: Keyframe[] = []
    for (let p = 0; p <= PASOS; p += 1) {
      const avance = p / PASOS
      const t = avance * (duracion / 1000)
      cuadros.push({
        transform: `translate(${vx * t}px, ${vy * t + 0.5 * gravedad * t * t}px) rotate(${giro * avance}deg)`,
        opacity: avance < 0.65 ? 1 : 1 - (avance - 0.65) / 0.35,
      })
    }
    animarYQuitar(el, cuadros, { duration: duracion, easing: 'linear', delay: Math.random() * 70 })
  }
}

function dibujar(svg: string, colores: string[]) {
  return (el: HTMLElement, indice: number) => {
    el.style.color = colores[indice % colores.length]
    el.innerHTML = svg
  }
}

function ondas(punto: Punto, cantidad: number) {
  for (let i = 0; i < cantidad; i += 1) {
    const el = crearEn(punto, 60, 60)
    Object.assign(el.style, { borderRadius: '9999px', border: '4px solid var(--color-acento-vivo)', opacity: '0' })
    animarYQuitar(
      el,
      [
        { transform: 'scale(0.6)', opacity: 1 },
        { transform: 'scale(2.3)', opacity: 0 },
      ],
      { duration: 620, delay: i * 170, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', fill: 'none' },
    )
  }
}

function vapor(punto: Punto) {
  for (let i = 0; i < 3; i += 1) {
    const el = crearEn({ x: punto.x + (i - 1) * 20, y: punto.y - 26 }, 16, 40)
    el.style.color = 'var(--color-polen)'
    el.innerHTML = RAYITO
    animarYQuitar(
      el,
      [
        { transform: 'translateY(14px) scale(0.6)', opacity: 0 },
        { transform: 'translateY(-6px) rotate(6deg)', opacity: 1, offset: 0.3 },
        { transform: 'translateY(-34px) rotate(-6deg)', opacity: 1, offset: 0.7 },
        { transform: 'translateY(-56px) rotate(4deg)', opacity: 0 },
      ],
      { duration: 1300, delay: i * 110, easing: 'ease-out', fill: 'both' },
    )
  }
}

function tomatazo(punto: Punto) {
  const el = crearEn(punto, 130, 130)
  el.style.color = 'var(--color-chinita)'
  el.innerHTML = MANCHA
  animarYQuitar(
    el,
    [
      { transform: 'scale(0.4) rotate(-12deg)', opacity: 0.6 },
      { transform: 'scale(1.2) rotate(2deg)', opacity: 1, offset: 0.07 },
      { transform: 'scale(1) rotate(0deg)', opacity: 1, offset: 0.13 },
      { transform: 'scale(1, 1.05) translateY(3px)', opacity: 1, offset: 0.6 },
      { transform: 'scale(1, 1.18) translateY(20px)', opacity: 0 },
    ],
    { duration: 2200, easing: 'ease-out' },
  )
  esparcir(punto, {
    cantidad: 9,
    ancho: 12,
    alto: 12,
    rapidez: 330,
    gravedad: 1000,
    duracion: 900,
    pintar: (pieza) => Object.assign(pieza.style, { background: 'var(--color-chinita)', borderRadius: '9999px' }),
  })
}

export function efectoAterrizaje(tipo: string, punto: Punto) {
  if (tipo === 'tomatazo') tomatazo(punto)
  else if (tipo === 'cafecito') vapor(punto)
  else if (tipo === 'despertador') ondas(punto, 3)
  else if (tipo === 'caracol') ondas(punto, 1)
  else if (tipo === 'abrazo') {
    esparcir(punto, {
      cantidad: 9,
      ancho: 22,
      alto: 20,
      rapidez: 210,
      gravedad: 130,
      duracion: 1300,
      pintar: dibujar(CORAZON, ['var(--color-acento-vivo)', 'var(--color-chinita)']),
    })
  } else if (tipo === 'empanada') {
    esparcir(punto, {
      cantidad: 14,
      ancho: 10,
      alto: 8,
      rapidez: 250,
      gravedad: 1000,
      duracion: 850,
      pintar: (el, i) =>
        Object.assign(el.style, {
          background: i % 3 === 0 ? 'var(--color-revision)' : 'var(--color-polen)',
          borderRadius: '40% 60% 50% 50%',
        }),
    })
  } else if (tipo === 'confeti') {
    esparcir(punto, {
      cantidad: 30,
      ancho: 9,
      alto: 14,
      rapidez: 420,
      gravedad: 850,
      duracion: 1500,
      pintar: (el, i) =>
        Object.assign(el.style, { background: COLORES_CONFETI[i % COLORES_CONFETI.length], borderRadius: '2px' }),
    })
  } else {
    esparcir(punto, {
      cantidad: 12,
      ancho: 26,
      alto: 15,
      rapidez: 250,
      gravedad: 260,
      duracion: 1400,
      pintar: dibujar(HOJA, ['var(--color-savia)', 'var(--color-brote)']),
    })
  }
}

export function reaccionar(elemento: HTMLElement | null, tipo: string, sentido: number) {
  if (!elemento) return
  const opciones = { duration: 620, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' }
  if (tipo === 'despertador') {
    const cuadros = Array.from({ length: 13 }, (_, i) => ({
      transform: `translateX(${i === 0 || i === 12 ? 0 : i % 2 ? 6 : -6}px)`,
    }))
    elemento.animate(cuadros, { duration: 620, easing: 'linear' })
  } else if (tipo === 'abrazo') {
    elemento.animate(
      [{ transform: 'scale(1)' }, { transform: 'scale(0.82, 1.1)' }, { transform: 'scale(1.12, 0.94)' }, { transform: 'scale(1)' }],
      opciones,
    )
  } else {
    elemento.animate(
      [
        { transform: 'translateX(0) rotate(0deg)' },
        { transform: `translateX(${12 * sentido}px) rotate(${16 * sentido}deg)`, offset: 0.2 },
        { transform: `translateX(${-5 * sentido}px) rotate(${-8 * sentido}deg)`, offset: 0.55 },
        { transform: 'translateX(0) rotate(0deg)' },
      ],
      opciones,
    )
  }
}
