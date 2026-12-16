import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import { Footer } from './components/Footer.tsx'
import { Navbar } from './components/Navbar.tsx'
import { SkipLink } from './components/SkipLink.tsx'
import { usePageTransition } from './hooks/usePageTransition.ts'
import { useReveals } from './hooks/useReveals.ts'
import { useRouteA11y } from './hooks/useRouteA11y.ts'
import { useScrollToHash } from './hooks/useScrollToHash.ts'
import Home from './pages/Home.tsx'
import Menu from './pages/Menu.tsx'

// TEMPORARY (stage 2): style check page, only in `npm run dev`; left out of production builds.
const Dev = import.meta.env.DEV ? lazy(() => import('./pages/Dev.tsx')) : null

export default function App() {
  useScrollToHash()
  // The shown location trails the URL while the transition cover rises (see PageTransitionProvider).
  const { location } = usePageTransition()
  useReveals(location.pathname)
  useRouteA11y(location.pathname)

  return (
    <>
      <SkipLink />
      <Navbar transparentAtTop={location.pathname === '/'} />
      <Routes location={location}>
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
