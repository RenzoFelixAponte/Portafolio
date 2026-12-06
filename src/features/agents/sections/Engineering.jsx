import SectionHead from '../components/SectionHead.jsx'
import RepoLink from '../components/RepoLink.jsx'
import { ENG, EXTRA_STACK } from '../data/content.js'

export default function Engineering({ stack }) {
  return (
    <section className="ag-sec dark">
      <div className="wrap">
        <SectionHead eyebrow="Ingeniería" lines={['Las decisiones que', <>lo hacen <em>confiable</em></>]} />
        <div className="eng">
          {ENG.map(([n, t, d], k) => (
            <div className="eng-c ag-rv" key={n} style={{ transitionDelay: (k % 2) * 0.08 + 's' }}>
              <span>{n}</span><h3>{t}</h3><p>{d}</p>
            </div>
          ))}
        </div>
        <div className="ag-stack ag-rv">{stack.concat(EXTRA_STACK).map((s) => <span key={s}>{s}</span>)}</div>
        <RepoLink text="Revisa el código completo" />
        <p className="ag-team ag-rv">Proyecto del curso en UTEC, hecho en equipo por Renzo Felix, Jose Huamani y Diego Quispe.</p>
      </div>
    </section>
  )
}
