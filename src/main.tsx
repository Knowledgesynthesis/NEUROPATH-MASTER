import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// Initialize theme from localStorage
const initializeTheme = () => {
  const stored = localStorage.getItem('neuropath-theme')
  const theme = stored === 'light' ? 'light' : 'dark'
  document.documentElement.classList.add(theme)
}

initializeTheme()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
