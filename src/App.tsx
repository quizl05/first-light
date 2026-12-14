import { Route, Routes } from 'react-router-dom'
import Home from './pages/Home.tsx'
import Menu from './pages/Menu.tsx'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/menu" element={<Menu />} />
    </Routes>
  )
}
