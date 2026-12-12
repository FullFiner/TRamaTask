import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import '@fontsource-variable/inter'
import '@fontsource-variable/bricolage-grotesque'
import './index.css'
import App from './App.tsx'
import AuthProvider from './features/auth/AuthProvider'
import ProveedorToasts from './components/Toasts'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <ProveedorToasts>
          <App />
        </ProveedorToasts>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)
