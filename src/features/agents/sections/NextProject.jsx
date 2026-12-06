import { Link } from 'react-router-dom'

export default function NextProject({ next }) {
  return (
    <div className="wrap next">
      <Link to="/#proyectos" className="back" style={{ margin: 0 }}>← Todos</Link>
      <Link to={`/proyecto/${next.id}`} style={{ textAlign: 'right' }}>
        <div className="small" style={{ color: 'var(--muted)' }}>Siguiente proyecto</div>
        <h3>{next.short} →</h3>
      </Link>
    </div>
  )
}
