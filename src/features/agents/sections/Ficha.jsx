import { PROJECT as P } from '../data/project.js'
import { REPO } from '../data/constants.js'

/* Ficha técnica: qué es, quién lo hizo, con qué datos y dónde verificar cada número. */
export default function Ficha() {
  return (
    <section className="ag-sec ficha">
      <div className="wrap">
        <span className="ag-eyebrow ag-rv">Ficha del proyecto</span>
        <div className="fx">
          <div className="fx-row ag-rv">
            <dt>Proyecto</dt>
            <dd><a href={REPO} target="_blank" rel="noopener" className="fx-name">{P.name} ↗</a><small>{P.context}</small></dd>
          </div>
          <div className="fx-row ag-rv">
            <dt>Qué resuelve</dt>
            <dd className="fx-problem">{P.problem}</dd>
          </div>
          <div className="fx-row ag-rv">
            <dt>Autores</dt>
            <dd className="fx-authors">
              {P.authors.map(([n, gh]) => (
                <a key={gh} href={`https://github.com/${gh}`} target="_blank" rel="noopener">
                  <img src={`https://github.com/${gh}.png?size=80`} alt="" loading="lazy" />
                  <span><b>{n}</b><small>@{gh}</small></span>
                </a>
              ))}
            </dd>
          </div>
          <div className="fx-row ag-rv">
            <dt>Mi rol</dt>
            <dd className="fx-role">
              <b>{P.role.title}</b>
              <div>{P.role.items.map(([k, v]) => <p key={k}><small>{k}</small>{v}</p>)}</div>
              <em>{P.role.team}</em>
            </dd>
          </div>
          <div className="fx-row ag-rv">
            <dt>Datos</dt>
            <dd className="fx-data">
              {P.datasets.map((d) => (
                <a key={d.id} href={d.url} target="_blank" rel="noopener">
                  <b>{d.n}</b><code>{d.id} ↗</code><p>{d.d}</p>
                </a>
              ))}
            </dd>
          </div>
          <div className="fx-row ag-rv">
            <dt>Modelos</dt>
            <dd className="fx-models">{P.models.map(([k, v]) => <div key={k}><small>{k}</small>{v}</div>)}</dd>
          </div>
          <div className="fx-row ag-rv">
            <dt>Verifícalo tú</dt>
            <dd className="fx-src">
              <p>Cada cifra de esta página sale de estos archivos públicos.</p>
              {P.sources.map(([t, f, u]) => <a key={u} href={u} target="_blank" rel="noopener"><span>{t}</span><code>{f}</code><i>↗</i></a>)}
            </dd>
          </div>
        </div>
      </div>
    </section>
  )
}
