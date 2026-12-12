import type { Punto } from './vuelo'

const COLORES_CONFETI = [
  'var(--color-acento)',
  'var(--color-violeta)',
  'var(--color-revision)',
  'var(--color-lista)',
  'var(--color-peligro)',
]

const MANCHA = `<svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true">
  <path fill="currentColor" d="M50 18 C58 6 70 14 66 26 C78 20 88 30 78 40 C92 44 90 60 76 60 C86 72 72 84 62 74 C60 90 42 92 42 78 C30 88 16 78 26 66 C10 64 10 48 24 46 C14 34 26 22 36 30 C36 16 46 12 50 18 Z"/>
  <circle fill="currentColor" cx="88" cy="22" r="4"/>
  <circle fill="currentColor" cx="12" cy="26" r="3"/>
  <circle fill="currentColor" cx="91" cy="80" r="3.5"/>
  <circle fill="currentColor" cx="18" cy="88" r="3"/>
  <circle fill="currentColor" cx="52" cy="97" r="2.5"/>
  <ellipse style="fill: var(--color-texto)" fill-opacity="0.35" cx="40" cy="38" rx="8" ry="5" transform="rotate(-30 40 38)"/>
</svg>`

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

function onda(punto: Punto) {
  const el = crearEn(punto, 44, 44)
  Object.assign(el.style, { borderRadius: '9999px', border: '2px solid var(--color-acento)' })
  animarYQuitar(
    el,
    [
      { transform: 'scale(0.4)', opacity: 0.9 },
      { transform: 'scale(2.2)', opacity: 0 },
    ],
    { duration: 550, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' },
  )
}

function confeti(punto: Punto) {
  const PIEZAS = 22
  const PASOS = 14
  const DURACION = 1300
  const GRAVEDAD = 900
  for (let i = 0; i < PIEZAS; i += 1) {
    const el = crearEn(punto, 7, 11)
    Object.assign(el.style, {
      background: COLORES_CONFETI[i % COLORES_CONFETI.length],
      borderRadius: '2px',
    })
    const angulo = ((-160 + Math.random() * 140) * Math.PI) / 180
    const rapidez = 220 + Math.random() * 220
    const vx = Math.cos(angulo) * rapidez
    const vy = Math.sin(angulo) * rapidez
    const giro = (Math.random() - 0.5) * 1080
    const cuadros: Keyframe[] = []
    for (let p = 0; p <= PASOS; p += 1) {
      const t = (p / PASOS) * (DURACION / 1000)
      const avance = p / PASOS
      cuadros.push({
        transform: `translate(${vx * t}px, ${vy * t + 0.5 * GRAVEDAD * t * t}px) rotate(${giro * avance}deg)`,
        opacity: avance < 0.7 ? 1 : 1 - (avance - 0.7) / 0.3,
      })
    }
    animarYQuitar(el, cuadros, { duration: DURACION, easing: 'linear', delay: Math.random() * 80 })
  }
}

function tomatazo(punto: Punto) {
  const el = crearEn(punto, 96, 96)
  el.style.color = 'var(--color-peligro)'
  el.innerHTML = MANCHA
  animarYQuitar(
    el,
    [
      { transform: 'scale(0.2) rotate(-10deg)', opacity: 0 },
      { transform: 'scale(1.15) rotate(0deg)', opacity: 0.95, offset: 0.1 },
      { transform: 'scale(1) rotate(0deg)', opacity: 0.9, offset: 0.18 },
      { transform: 'scale(1) translateY(0)', opacity: 0.85, offset: 0.6 },
      { transform: 'scale(1) translateY(10px)', opacity: 0 },
    ],
    { duration: 2000, easing: 'ease-out' },
  )
}

export function efectoAterrizaje(tipo: string, punto: Punto) {
  if (tipo === 'confeti') confeti(punto)
  else if (tipo === 'tomatazo') tomatazo(punto)
  else onda(punto)
}
