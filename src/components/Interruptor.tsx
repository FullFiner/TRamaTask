export default function Interruptor({ encendido }: { encendido: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`relative block w-11 h-6.5 rounded-full shrink-0 transition-colors duration-200 ${encendido ? 'bg-savia' : 'bg-borde-fuerte'}`}
    >
      <span
        className={`absolute top-[3px] left-[3px] w-5 h-5 bg-tarjeta rounded-full transition-transform duration-200 ease-suave ${encendido ? 'translate-x-[18px]' : ''}`}
      />
    </span>
  )
}
