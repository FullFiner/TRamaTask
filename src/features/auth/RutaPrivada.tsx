import { useState } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from './AuthContext'
import UsuarioProvider from './UsuarioProvider'
import Cargando from '../../components/Cargando'
import Encabezado from '../../components/Encabezado'
import { ColoresContext, FijarColoresContext } from '../../lib/colores'

export default function RutaPrivada() {
  const { sesion, cargando } = useAuth()
  const location = useLocation()
  const [coloresEncabezado, setColoresEncabezado] = useState(() => new Map<string, string>())

  if (cargando) return <Cargando />
  if (!sesion) return <Navigate to="/login" replace state={{ desde: location.pathname }} />

  return (
    <UsuarioProvider idUsuario={sesion.user.id}>
      <FijarColoresContext.Provider value={setColoresEncabezado}>
        <ColoresContext.Provider value={coloresEncabezado}>
          <Encabezado />
        </ColoresContext.Provider>
        <Outlet />
      </FijarColoresContext.Provider>
    </UsuarioProvider>
  )
}
