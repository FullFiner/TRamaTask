import { Link } from 'react-router-dom'

export default function Registro() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center gap-4">
      <h1 className="text-3xl font-semibold">Registro</h1>
      <Link to="/login" className="text-acento">Volver al login</Link>
    </main>
  )
}
