import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
const booking = location.pathname === '/reservar'
const { default: App } = booking
  ? await import('./App.tsx')
  : await import('./Admin.tsx')
if (booking) await import('./index.css')

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
