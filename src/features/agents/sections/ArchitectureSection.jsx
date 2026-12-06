import SectionHead from '../components/SectionHead.jsx'
import Architecture from './Architecture.jsx'
import RepoLink from '../components/RepoLink.jsx'
import { REASONING, GRAPHS } from '../data/content.js'

const Lines = ({ title, rows }) => (
  <div className="rcard ag-rv">
    <h3>{title}</h3>
    {rows.map(([k, c, t]) => <div className="line" key={k}><b className={c}>{k}</b><span>{t}</span></div>)}
  </div>
)

export default function ArchitectureSection() {
  return (
    <section className="ag-sec ag-arch" id="arquitectura">
      <div className="wrap">
        <SectionHead eyebrow="Arquitectura" lines={['Mira viajar', <>una <em>pregunta</em></>]}
          lede="Tres casos reales de la evaluación. Qué herramientas se usan, qué revisa el Auditor y por qué una respuesta vuelve atrás." />
        <div className="ag-rv"><Architecture /></div>
        <RepoLink />
        <div className="react">
          <Lines title="Cómo razona el modelo" rows={REASONING} />
          <Lines title="Un grafo por tipo de tarea" rows={GRAPHS} />
        </div>
      </div>
    </section>
  )
}
