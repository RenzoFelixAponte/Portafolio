import { Link, useParams } from 'react-router-dom'
import { projects } from '../data.js'
import { useReveal, Gallery } from '../components.jsx'
import demos from '../demos/index.js'
import { ScrollStory } from '../Flow.jsx'
import { flows, shots } from '../flows.js'
import PatrimonioStory from '../demos/PatrimonioStory.jsx'
import QuipuShowcase from '../demos/Quipu3D.jsx'
import AgentsCase from '../features/agents/index.jsx'

export default function Project() {
  const { id } = useParams()
  const idx = projects.findIndex((p) => p.id === id)
  const p = projects[idx]
  useReveal()
  if (!p) return <div className="wrap phero"><Link to="/" className="back">← Volver</Link><h1>Proyecto no encontrado</h1></div>
  const next = projects[(idx + 1) % projects.length]
  if (p.id === 'react-agents') return <AgentsCase p={p} next={next} />
  const Demo = p.hideDemo ? null : demos[p.demo]

  return (
    <>
      <header className="phero"><div className="wrap">
        <Link to="/#proyectos" className="back">← Todos los proyectos</Link>
        <div className="reveal"><span className="badge">{p.badge}</span></div>
        <h1 className="reveal">{p.title}</h1>
        <p className="lead reveal">{p.summary}</p>
        <div className="row reveal">
          {p.links?.map(([l, u], k) => <a key={u} href={u} target="_blank" rel="noopener" className={'btn ' + (k ? 'btn-ghost' : 'btn-primary')}>{l} ↗</a>)}
          {Demo && <a href="#demo" className={'btn ' + (p.links ? 'btn-ghost' : 'btn-primary')}>Probar la demo ↓</a>}
        </div>
        <div className="tags reveal" style={{ marginTop: '2rem' }}>{p.stack.map((s) => <span key={s} style={{ fontSize: '.85rem', padding: '.45rem 1rem' }}>{s}</span>)}</div>
        <div className="kpis reveal">
          {p.kpis.map(([b, s]) => <div className="kpi" key={s}><b>{b}</b><span>{s}</span></div>)}
        </div>
      </div></header>

      {p.id === 'quipu' && <QuipuShowcase />}

      {p.gallery.length > 0 && p.id !== 'quipu' && (
        <section style={{ paddingBottom: '2rem' }}><div className="wrap">
          <div className="sec-head reveal"><h2>Capturas <em>reales</em></h2><p>Tomadas del proyecto funcionando. Haz clic para ampliar.</p></div>
          <Gallery items={p.gallery} />
        </div></section>
      )}

      {p.id === 'patrimonio-3d' && <PatrimonioStory />}

      {flows[p.demo] && <ScrollStory key={p.id} id={p.id} flow={flows[p.demo]} shot={shots[p.demo]} title="Así funciona · baja para avanzar" />}

      {Demo && <div className="demo-sec" id="demo"><div className="wrap">
        <div className="head reveal">
          <div><div className="live-dot">Demo interactiva</div><h2>{p.id === 'quipu' ? 'La investigación detrás' : 'Pruébalo tú mismo'}</h2></div>
          <p className="hint">Réplica funcional de las partes más importantes del proyecto, hecha en React para que veas cómo funciona por dentro.</p>
        </div>
        <Demo />
      </div></div>}



      {p.id === 'quipu' && p.gallery.length > 0 && (
        <section style={{ paddingBottom: '2rem' }}><div className="wrap">
          <div className="sec-head reveal"><h2>1.er puesto en la <em>Hackatón Global del Quipu</em></h2><p>Haz clic para ampliar.</p></div>
          <Gallery items={p.gallery} />
        </div></section>
      )}

      <div className="wrap next">
        <Link to="/#proyectos" className="back" style={{ margin: 0 }}>← Todos</Link>
        <Link to={`/proyecto/${next.id}`} style={{ textAlign: 'right' }}>
          <div className="small" style={{ color: 'var(--muted)' }}>Siguiente proyecto</div>
          <h3>{next.short} →</h3>
        </Link>
      </div>
    </>
  )
}
