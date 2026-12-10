import { Navigate, Route, Routes } from 'react-router-dom'
import Login from './pages/Login'
import Registro from './pages/Registro'
import Perfil from './pages/Perfil'
import Proyecto from './pages/Proyecto'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/registro" element={<Registro />} />
      <Route path="/perfil" element={<Perfil />} />
      <Route path="/proyecto/:id" element={<Proyecto />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}
