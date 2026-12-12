import { buscarRamazo, RAMAZOS } from './catalogo'

type Props = {
  tipo: string | null | undefined
  tamano?: 'mini' | 'chico' | 'normal' | 'grande'
  decorativa?: boolean
  className?: string
}

const tamanos = {
  mini: 'w-5 h-5 [--grosor-sticker:1px]',
  chico: 'w-10 h-10 [--grosor-sticker:1.5px]',
  normal: 'w-14 h-14 sm:w-16 sm:h-16 [--grosor-sticker:2px]',
  grande: 'w-[88px] h-[88px] [--grosor-sticker:2.5px]',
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
