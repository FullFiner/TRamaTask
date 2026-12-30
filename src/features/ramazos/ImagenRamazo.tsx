import { buscarRamazo, RAMAZOS } from './catalogo'

type Props = {
  tipo: string | null | undefined
  tamano?: 'mini' | 'chico' | 'normal' | 'tarjeta' | 'grande'
  decorativa?: boolean
  className?: string
}

const tamanos = {
  mini: 'w-6 h-6 [--grosor-sticker:1px]',
  chico: 'w-12 h-12 [--grosor-sticker:1.5px]',
  normal: 'w-14 h-14 sm:w-16 sm:h-16 [--grosor-sticker:2px]',
  tarjeta: 'w-16 h-16 sm:w-24 sm:h-24 [--grosor-sticker:2px] sm:[--grosor-sticker:3px]',
  grande: 'w-24 h-24 [--grosor-sticker:3px]',
}

export default function ImagenRamazo({ tipo, tamano = 'normal', decorativa = false, className = '' }: Props) {
  const ramazo = buscarRamazo(tipo) ?? RAMAZOS[0]

  return (
    <img
      src={ramazo.imagen}
      alt={decorativa ? '' : ramazo.nombre}
      aria-hidden={decorativa || undefined}
      draggable={false}
      className={`${tamanos[tamano]} shrink-0 object-contain select-none sticker ${className}`}
    />
  )
}
