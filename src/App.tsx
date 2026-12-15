import { lazy, Suspense } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { Footer } from './components/Footer.tsx'
import { Navbar } from './components/Navbar.tsx'
import { useScrollToHash } from './hooks/useScrollToHash.ts'
import Home from './pages/Home.tsx'
import Menu from './pages/Menu.tsx'

// TEMPORARY (stage 2): style check page, only in `npm run dev`; left out of production builds.
const Dev = import.meta.env.DEV ? lazy(() => import('./pages/Dev.tsx')) : null

export default function App() {
  useScrollToHash()
  const { pathname } = useLocation()

  return (
    <>
      <Navbar transparentAtTop={pathname === '/'} />
      <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/menu" element={<Menu />} />
      {Dev && (
        <Route
          path="/dev"
          element={
            <Suspense fallback={null}>
              <Dev />
            </Suspense>
          }
        />
      )}
    </Routes>
      <Footer />
    </>
  )
}
