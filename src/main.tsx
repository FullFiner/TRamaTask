import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import '@fontsource-variable/inter'
import '@fontsource-variable/bricolage-grotesque'
import './index.css'
import App from './App.tsx'
import AuthProvider from './features/auth/AuthProvider'
import ProveedorToasts from './components/Toasts'

window.addEventListener('vite:preloadError', (evento) => {
  const ultima = Number(sessionStorage.getItem('recarga-version') ?? 0)
  if (Date.now() - ultima < 10000) return
  sessionStorage.setItem('recarga-version', String(Date.now()))
  evento.preventDefault()
  window.location.reload()
})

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
