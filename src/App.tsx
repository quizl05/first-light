import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import { Navbar } from './components/Navbar.tsx'
import Home from './pages/Home.tsx'
import Menu from './pages/Menu.tsx'

// TEMPORARY (stage 2): style check page, only in `npm run dev`; left out of production builds.
const Dev = import.meta.env.DEV ? lazy(() => import('./pages/Dev.tsx')) : null

export default function App() {
  return (
    <>
      <Navbar />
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
    </>
  )
}
