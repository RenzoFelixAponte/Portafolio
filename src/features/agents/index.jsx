import { useRef, useState } from 'react'
import './styles/agents.css'
import './styles/motion.css'
import { useSmoothScroll } from './motion/useSmoothScroll.js'
import { useReveal } from './motion/useReveal.js'
import Loader from './motion/Loader.jsx'
import Hero from './sections/Hero.jsx'
import Ficha from './sections/Ficha.jsx'
import Rag from './sections/Rag.jsx'
import Problem from './sections/Problem.jsx'
import Team from './sections/Team.jsx'
import ArchitectureSection from './sections/ArchitectureSection.jsx'
import ChatSection from './sections/ChatSection.jsx'
import Results from './sections/Results.jsx'
import Engineering from './sections/Engineering.jsx'
import NextProject from './sections/NextProject.jsx'

/* Página del caso «Agentes que se revisan entre sí».
   El orden de la historia vive en SECTIONS: agregar, quitar o reordenar una sección es tocar esta lista.
   Cada sección es autónoma: su texto está en data/ y sus animaciones salen de motion/. */
const SECTIONS = [Ficha, ArchitectureSection, Rag, Problem, Team, ChatSection, Results]

export default function AgentsCase({ p, next }) {
  const root = useRef(null)
  const [ready, setReady] = useState(false)
  useSmoothScroll()
  useReveal(root)
  return (
    <div className="ag" ref={root}>
      <Loader label="Agentes que se revisan" onDone={() => setReady(true)} />
      <Hero ready={ready} />
      {SECTIONS.map((S, i) => <S key={i} />)}
      <Engineering stack={p.stack} />
      <NextProject next={next} />
    </div>
  )
}
