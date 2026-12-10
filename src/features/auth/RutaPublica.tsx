import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from './AuthContext'
import Cargando from '../../components/Cargando'

export default function RutaPublica() {
  const { sesion, cargando } = useAuth()

  if (cargando) return <Cargando />
  if (sesion) return <Navigate to="/perfil" replace />
  return <Outlet />
}
