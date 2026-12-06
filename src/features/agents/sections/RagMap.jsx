import { useEffect, useState } from 'react'
import { useInView } from '../motion/useInView.js'
import { DOCS, QV, RAG_STEPS } from '../data/rag.js'

/* Explica un RAG en 6 pasos sobre un mapa de vectores.
   Controlado: pasa `step` (p. ej. desde el scroll) y `onPick`. Sin `step`, avanza solo. */
export default function RagMap({ step, onPick }) {
  const controlled = step !== undefined
  const [own, setS] = useState(0)
  const s = controlled ? step : own
  const [auto, setAuto] = useState(true)
  const [ref, on] = useInView({ threshold: 0.35 })
  useEffect(() => {
    if (controlled || !on || !auto) return
    const t = setInterval(() => setS((x) => (x + 1) % RAG_STEPS.length), 3000)
    return () => clearInterval(t)
  }, [on, auto, controlled])
  const near = DOCS.filter((d) => d[3])
  return (
    <div className="rag" ref={ref}>
      <ol className="rag-steps">
        {RAG_STEPS.map(([t, d], i) => (
          <li key={t} className={(i === s ? 'on' : '') + (i < s ? ' done' : '') + (i === 5 ? ' gap' : '')} onClick={() => (controlled ? onPick?.(i) : (setS(i), setAuto(false)))}>
            <span>{String(i + 1).padStart(2, '0')}</span>
            <div><b>{t}</b><p>{d}</p></div>
          </li>
        ))}
      </ol>
      <div className="rag-stage">
        <div className="rag-prog"><i style={{ transform: `scaleX(${(s + 1) / RAG_STEPS.length})` }} /></div>
        <div className={'rag-q' + (s >= 0 ? ' in' : '') + (s >= 1 ? ' up' : '')}>«¿Qué tan grande es BMC Software en Houston?»</div>
        <div className={'rag-vec' + (s === 1 ? ' in' : '')}>
          {['0.21', '−0.48', '0.07', '0.93', '−0.12', '0.55', '0.38', '−0.71'].map((n, i) => <span key={i} style={{ '--i': i }}>{n}</span>)}
          <em>… 384 números</em>
        </div>
        <svg viewBox="0 0 520 420" className={'rag-map s' + s}>
          <g className="axes"><line x1="40" y1="390" x2="500" y2="390" /><line x1="40" y1="390" x2="40" y2="40" /></g>
          {near.map((d) => <line key={'l' + d[2]} className="nl" x1={QV[0]} y1={QV[1]} x2={d[0]} y2={d[1]} />)}
          <circle className="radius" cx={QV[0]} cy={QV[1]} r="58" />
          {DOCS.map((d, i) => (
            <g key={d[2]} className={'doc' + (d[3] ? ' near' : '')} style={{ '--i': i }}>
              <circle cx={d[0]} cy={d[1]} r="5" /><text x={d[0] + 9} y={d[1] + 4}>{d[2]}</text>
            </g>
          ))}
          <g className="qdot"><circle cx={QV[0]} cy={QV[1]} r="8" /><text x={QV[0]} y={QV[1] + 28} textAnchor="middle">tu pregunta</text></g>
        </svg>
        <div className={'rag-ans' + (s >= 4 ? ' in' : '') + (s === 5 ? ' gap' : '')}>
          <small>LLM · con 3 fragmentos de contexto</small>
          «BMC Software tiene más de 6 000 empleados.»
          <b>¿VERIFICADO?</b>
        </div>
      </div>
    </div>
  )
}
