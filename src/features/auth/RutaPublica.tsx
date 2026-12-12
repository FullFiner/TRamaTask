import { Suspense } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from './AuthContext'
import Cargando from '../../components/Cargando'

export default function RutaPublica() {
  const { sesion, cargando } = useAuth()
  const location = useLocation()
  const desde = (location.state as { desde?: string } | null)?.desde

  if (cargando) return <Cargando />
  if (sesion) return <Navigate to={desde ?? '/perfil'} replace />
  return (
    <Suspense fallback={<Cargando />}>
      <Outlet />
    </Suspense>
  )
}
