import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.tsx'
import { LenisProvider } from './providers/LenisProvider.tsx'
import { PageTransitionProvider } from './providers/PageTransitionProvider.tsx'
import { preloadRoute } from './routes.ts'
import './index.css'

function start() {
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
}

// A direct visit to a code-split page loads its chunk first, so the first render is the whole page
// (reveals, hash targets and the h1 are measured on it). Home needs nothing and starts at once.
void preloadRoute(window.location.pathname)
  .catch(() => {})
  .finally(start)
