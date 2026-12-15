import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.tsx'
import { LenisProvider } from './providers/LenisProvider.tsx'
import { PageTransitionProvider } from './providers/PageTransitionProvider.tsx'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <LenisProvider>
        <PageTransitionProvider>
          <App />
        </PageTransitionProvider>
      </LenisProvider>
    </BrowserRouter>
  </StrictMode>,
)
