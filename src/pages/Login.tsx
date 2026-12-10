import { Link } from 'react-router-dom'

export default function Login() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center gap-4">
      <h1 className="text-3xl font-semibold">Login</h1>
      <div className="flex gap-4 text-acento">
        <Link to="/registro">Ir a registro</Link>
        <Link to="/perfil">Ir a perfil</Link>
      </div>
    </main>
  )
}
