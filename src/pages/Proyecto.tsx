import { Link, useParams } from 'react-router-dom'

export default function Proyecto() {
  const { id } = useParams()

  return (
    <main className="min-h-screen flex flex-col items-center justify-center gap-4">
      <h1 className="text-3xl font-semibold">Proyecto</h1>
      <p className="text-pendiente">id: {id}</p>
      <Link to="/perfil" className="text-acento">Volver al perfil</Link>
    </main>
  )
}
