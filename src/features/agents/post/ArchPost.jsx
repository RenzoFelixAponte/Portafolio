import { useEffect, useState } from 'react'
import Architecture from '../sections/Architecture.jsx'
import '../styles/agents.css'
import './post.css'

/* Video horizontal (1920 × 1080) del diagrama de arquitectura recorriendo sus tres casos.
   Se exporta con: node scripts/export-arch.mjs */
export default function ArchPost() {
  const [k, setK] = useState(1)
  useEffect(() => {
    const fit = () => setK(Math.min(innerWidth / 1920, innerHeight / 1080))
    fit(); addEventListener('resize', fit)
    return () => removeEventListener('resize', fit)
  }, [])
  return (
    <div className="pp-wrap">
      <div className="ag ap-stage" style={{ transform: `scale(${k})` }}>
        <div className="ap-top"><span>Multi-Agent-ReAct</span><span>github.com/RenzoFelixAponte/Multi-Agent-ReAct</span></div>
        <h1 className="ap-h">Así viaja una pregunta entre <em>tres agentes</em> que se revisan.</h1>
        <div className="ap-arch"><Architecture auto fill /></div>
      </div>
    </div>
  )
}
