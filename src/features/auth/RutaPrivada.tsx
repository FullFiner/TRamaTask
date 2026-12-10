import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from './AuthContext'
import UsuarioProvider from './UsuarioProvider'
import Cargando from '../../components/Cargando'
import Encabezado from '../../components/Encabezado'

export default function RutaPrivada() {
  const { sesion, cargando } = useAuth()
  const location = useLocation()

  if (cargando) return <Cargando />
  if (!sesion) return <Navigate to="/login" replace state={{ desde: location.pathname }} />

  return (
    <UsuarioProvider idUsuario={sesion.user.id}>
      <Encabezado />
      <Outlet />
    </UsuarioProvider>
  )
}
