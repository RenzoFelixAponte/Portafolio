import { useEffect } from 'react'
import { Routes, Route, Link, useLocation } from 'react-router-dom'
import Home from './pages/Home.jsx'
import Project from './pages/Project.jsx'
import HallucinationPost from './features/agents/post/HallucinationPost.jsx'
import ArchPost from './features/agents/post/ArchPost.jsx'

function ScrollManager() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) {
      setTimeout(() => document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' }), 60)
    } else window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [pathname, hash])
  return null
}

export default function App() {
  return (
    <>
      <ScrollManager />
      <nav className="nav">
        <div className="wrap">
          <Link to="/" className="logo">Renzo Felix<span>.</span></Link>
          <ul>
            <li><Link to="/#proyectos">Proyectos</Link></li>
            <li><Link to="/#especialidad">Especialidad</Link></li>
            <li><Link to="/#certificaciones">Certificaciones</Link></li>
            <li><Link to="/#experiencia">Experiencia</Link></li>
          </ul>
          <Link to="/#contacto" className="pill">Contacto</Link>
        </div>
      </nav>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/proyecto/:id" element={<Project />} />
        <Route path="/post/agentes" element={<HallucinationPost />} />
        <Route path="/post/arquitectura" element={<ArchPost />} />
        <Route path="*" element={<Home />} />
      </Routes>
      <footer><div className="wrap"><span>© 2026 Renzo Felix Aponte</span><span>Hecho en React · Lima, Perú</span></div></footer>
    </>
  )
}
