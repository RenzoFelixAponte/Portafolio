import { useInView } from '../motion/useInView.js'
import Count from '../motion/Count.jsx'
import { BARS } from '../data/results.js'

export default function Results() {
  const [ref, on] = useInView({ threshold: 0.25 })
  return (
    <div ref={ref} className={'res' + (on ? ' go' : '')}>
      <div className="res-legend"><span><i className="ma" />Multi-agente</span><span><i className="nr" />RAG simple</span></div>
      {BARS.map((r, k) => (
        <div className="bar" key={r.l} style={{ '--d': k * 0.12 + 's' }}>
          <div className="bar-h"><b>{r.l}</b><small>{r.u}</small></div>
          {[['ma', r.a], ['nr', r.b]].map(([c, v]) => (
            <div className="bar-r" key={c}>
              <div className="track"><div className={'fill ' + c} style={{ '--w': Math.max((v / r.max) * 100, 1.5) + '%' }} /></div>
              <span className="num"><Count to={v} dec={r.dec} suffix={r.suf} run={on} /></span>
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}
