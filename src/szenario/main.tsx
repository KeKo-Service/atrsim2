import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '../stil.css'
import { Szenario } from './Szenario'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Szenario />
  </StrictMode>,
)
