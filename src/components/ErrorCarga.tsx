import Boton from './Boton'

export default function ErrorCarga({ titulo, texto, alReintentar }: { titulo: string; texto: string; alReintentar: () => void }) {
  return (
    <div role="alert" className="bg-tarjeta rounded-hoja-der p-7 sm:p-10 flex flex-col items-start gap-3 max-w-3xl">
      <h2 className="text-2xl font-bold">{titulo}</h2>
      <p className="mb-1">{texto} Si sigue igual, revisa tu conexión.</p>
      <Boton variante="secundario" anchoCompleto={false} alHacerClic={alReintentar}>
        Reintentar
      </Boton>
    </div>
  )
}
