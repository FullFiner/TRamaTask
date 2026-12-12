import { Suspense, useEffect, useState } from 'react'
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
  const conSesion = Boolean(sesion)

  useEffect(() => {
    if (!conSesion) return
    const espera = window.setTimeout(() => void import('../../pages/Proyecto'), 2000)
    return () => window.clearTimeout(espera)
  }, [conSesion])

  if (cargando) return <Cargando />
  if (!sesion) return <Navigate to="/login" replace state={{ desde: location.pathname }} />

  return (
    <UsuarioProvider idUsuario={sesion.user.id}>
      <FijarColoresContext.Provider value={setColoresEncabezado}>
        <ColoresContext.Provider value={coloresEncabezado}>
          <Encabezado />
        </ColoresContext.Provider>
        <Suspense fallback={<Cargando bajoEncabezado />}>
          <Outlet />
        </Suspense>
      </FijarColoresContext.Provider>
    </UsuarioProvider>
  )
}
