import { useRef } from 'react'
import { Link } from 'react-router-dom'
import SplitText from '../motion/SplitText.jsx'
import Count from '../motion/Count.jsx'
import { useInView } from '../motion/useInView.js'
import HallucinationPost from '../post/HallucinationPost.jsx'
import { REPO } from '../data/constants.js'
import { KPIS } from '../data/content.js'

export default function Hero({ ready }) {
  const [kref, kon] = useInView({ threshold: 0.4 })
  return (
    <header className={'ag-hero' + (ready ? ' ready' : '')}>
      <div className="wrap">
        <Link to="/#proyectos" className="ag-back">← Todos los proyectos</Link>
        <div className="ag-hero-grid">
        <div className="ag-hero-text">
        <div className="ag-badge hx" style={{ '--hd': '.1s' }}>Multi-Agent-ReAct · UTEC · 2026</div>
        <SplitText as="h1" play={ready} delay={0.15} stagger={0.12} lines={['Agentes que', <><em>se revisan</em></>, 'entre sí.']} />
        <p className="lead hx" style={{ '--hd': '.55s' }}>Un modelo de 7B alucina. En vez de esconderlo, lideré el diseño de un sistema donde un agente investiga, otro <b>verifica ejecutando</b> y un tercero solo escribe lo que sobrevivió a la revisión. Si no puede respaldar una respuesta, <b>prefiere no darla</b>.</p>
        <div className="ag-cta hx" style={{ '--hd': '.7s' }}>
          <a href={REPO} target="_blank" rel="noopener" className="ag-pbtn">Ver el código ↗</a>
          <a href="#arquitectura" className="ag-gbtn">Verlo en acción ↓</a>
        </div>
        </div>
        <div className="ag-hero-anim hx" style={{ '--hd': '.3s' }}>
          <HallucinationPost embedded />
          <p>La historia en 18 segundos · baja para ver los detalles técnicos ↓</p>
        </div>
        </div>
        <div className="ag-kpis" ref={kref}>
          {KPIS.map(([to, dec, suf, l, sub]) => (
            <div key={l}><b><Count to={to} dec={dec} suffix={suf} run={kon && ready} /></b><span>{l}<br /><em>{sub}</em></span></div>
          ))}
        </div>
      </div>
    </header>
  )
}
