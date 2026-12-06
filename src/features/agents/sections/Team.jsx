import SectionHead from '../components/SectionHead.jsx'
import Robot from '../components/Robot.jsx'
import Parallax from '../motion/Parallax.jsx'
import { TEAM } from '../data/content.js'

export default function Team() {
  return (
    <section className="ag-sec dark">
      <div className="wrap">
        <SectionHead eyebrow="El equipo" lines={['Tres agentes, tres', <><em>trabajos</em> distintos</>]} />
        <div className="team">
          {TEAM.map(([r, n, ro, d, t], k) => (
            <div className="card ag-rv" key={r} style={{ transitionDelay: k * 0.12 + 's' }}>
              <div className="rb"><Parallax speed={0.12 + k * 0.06}><Robot role={r} /></Parallax></div>
              <h3>{n}</h3><div className="role">{ro}</div><p>{d}</p>
              <div className="chips">{t.map((x) => <span key={x}>{x}</span>)}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
