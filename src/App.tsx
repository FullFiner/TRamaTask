import { lazy } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import RutaPrivada from './features/auth/RutaPrivada'
import RutaPublica from './features/auth/RutaPublica'

const Login = lazy(() => import('./pages/Login'))
const Registro = lazy(() => import('./pages/Registro'))
const Perfil = lazy(() => import('./pages/Perfil'))
const Proyecto = lazy(() => import('./pages/Proyecto'))
const MisTareas = lazy(() => import('./pages/MisTareas'))
const MisRamazos = lazy(() => import('./pages/MisRamazos'))
const Unirse = lazy(() => import('./pages/Unirse'))

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/perfil" replace />} />
      <Route element={<RutaPublica />}>
        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<Registro />} />
      </Route>
      <Route element={<RutaPrivada />}>
        <Route path="/perfil" element={<Perfil />} />
        <Route path="/proyecto/:id" element={<Proyecto />} />
        <Route path="/mis-tareas" element={<MisTareas />} />
        <Route path="/mis-ramazos" element={<MisRamazos />} />
        <Route path="/unirse/:codigo" element={<Unirse />} />
      </Route>
      <Route path="*" element={<Navigate to="/perfil" replace />} />
    </Routes>
  )
}
