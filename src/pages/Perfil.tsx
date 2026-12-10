import { Link } from 'react-router-dom'

export default function Perfil() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center gap-4">
      <h1 className="text-3xl font-semibold">Perfil</h1>
      <Link to="/proyecto/demo" className="text-acento">Abrir proyecto de prueba</Link>
    </main>
  )
}
