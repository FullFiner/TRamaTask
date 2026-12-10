import { Navigate, Route, Routes } from 'react-router-dom'
import Login from './pages/Login'
import Registro from './pages/Registro'
import Perfil from './pages/Perfil'
import Proyecto from './pages/Proyecto'
import Unirse from './pages/Unirse'
import RutaPrivada from './features/auth/RutaPrivada'
import RutaPublica from './features/auth/RutaPublica'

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
        <Route path="/unirse/:codigo" element={<Unirse />} />
      </Route>
      <Route path="*" element={<Navigate to="/perfil" replace />} />
    </Routes>
  )
}
