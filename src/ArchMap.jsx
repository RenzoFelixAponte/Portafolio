import { useEffect, useState } from 'react'

const W = 128, H = 44
const ctrl = (P, Q, bend) => {
  const mx = (P[0] + Q[0]) / 2, my = (P[1] + Q[1]) / 2
  if (bend) return [mx, my + bend]
  if (Math.abs(P[1] - Q[1]) < 5 && Math.abs(P[0] - Q[0]) > 200) return [mx, my + (P[1] < 200 ? -90 : 90)]
  return [mx, my]
}
const qpt = (P, C, Q, t) => [(1 - t) ** 2 * P[0] + 2 * (1 - t) * t * C[0] + t * t * Q[0], (1 - t) ** 2 * P[1] + 2 * (1 - t) * t * C[1] + t * t * Q[1]]

/* nodes: { id: [x, y, label, color] }   scenarios: { id: { l, c, path: [[from, to, label, bend?]] } }
   deco: (svg children)   view: [w, h] */
export default function ArchMap({ title, nodes, scenarios, deco, view = [1200, 560], first }) {
  const keys = Object.keys(scenarios)
  const [sc, setSc] = useState(first || keys[0])
  const [k, setK] = useState(0)
  const [t, setT] = useState(0)
  const [run, setRun] = useState(0)
  const path = scenarios[sc].path
  useEffect(() => {
    let i = 0, t0 = performance.now(), raf
    setK(0); setT(0)
    const tick = (now) => {
      const d = (now - t0) / 900
      if (d >= 1) { if (i < path.length - 1) { i++; t0 = now; setK(i) } else { setT(1); return } }
      setT(Math.min(1, d)); raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [sc, run])
  const [a, b, , bend] = path[k], A = nodes[a], B = nodes[b]
  const e = 1 - Math.pow(1 - t, 3)
  const dot = qpt(A, ctrl(A, B, bend), B, e)
  const used = new Set(path.slice(0, k + 1).flatMap((p) => [p[0], p[1]]))
  const col = scenarios[sc].c
  return (
    <div className="demo-block">
      <h3>{title}</h3>
      <div style={{ display: 'flex', gap: '.5rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
        {keys.map((id) => <button key={id} className={'chip' + (sc === id ? ' on' : '')} onClick={() => setSc(id)}><span style={{ display: 'inline-block', width: 8, height: 8, borderRadius: 4, background: scenarios[id].c, marginRight: 6 }} />{scenarios[id].l}</button>)}
      </div>
      <div className="arch-grid" style={{ display: 'grid', gridTemplateColumns: 'minmax(0,3fr) minmax(220px,1fr)', gap: '1rem' }}>
        <div className="panel" style={{ padding: '.6rem' }}>
          <svg viewBox={`0 0 ${view[0]} ${view[1]}`} style={{ width: '100%', display: 'block' }}>
            {deco}
            {path.map(([p, q, lab, bd], i) => {
              const P = nodes[p], Q = nodes[q], on = i <= k, C = ctrl(P, Q, bd), M = qpt(P, C, Q, .5)
              return (
                <g key={i}>
                  <path d={`M${P[0]},${P[1]} Q${C[0]},${C[1]} ${Q[0]},${Q[1]}`} fill="none" stroke={on ? col : '#ffffff18'} strokeWidth={on ? 2.5 : 1.5} strokeDasharray={on ? '0' : '4 5'} style={{ transition: 'stroke .4s' }} />
                  {i === k && <text x={M[0]} y={M[1] - 10} fill="#fff" fontSize="14" textAnchor="middle" fontFamily="JetBrains Mono" style={{ paintOrder: 'stroke', stroke: '#0B1B32', strokeWidth: 5 }}>{lab}</text>}
                </g>
              )
            })}
            {Object.entries(nodes).map(([id, [x, y, l, c]]) => {
              const on = used.has(id)
              return (
                <g key={id}>
                  <rect x={x - W / 2} y={y - H / 2} width={W} height={H} rx="9" fill="#0B1B32" />
                  <rect x={x - W / 2} y={y - H / 2} width={W} height={H} rx="9" fill={on ? c + '33' : '#0E2240'} stroke={on ? c : '#ffffff22'} strokeWidth={on ? 2 : 1} style={{ transition: 'all .4s' }} />
                  <text x={x} y={y + 5} fill={on ? '#fff' : '#9AA5B8'} fontSize="13" textAnchor="middle" fontFamily="Inter">{l}</text>
                </g>
              )
            })}
            <circle cx={dot[0]} cy={dot[1]} r="8" fill={col} style={{ filter: `drop-shadow(0 0 8px ${col})` }} />
          </svg>
        </div>
        <div className="panel">
          <div className="label" style={{ color: col }}>{scenarios[sc].l}</div>
          <ol style={{ margin: 0, paddingLeft: '1.2rem', display: 'grid', gap: '.45rem', fontSize: '.88rem' }}>
            {path.map(([p, q, lab], i) => (
              <li key={i} style={{ opacity: i <= k ? 1 : .3, transition: 'opacity .4s' }}>
                <b style={{ fontWeight: 600 }}>{nodes[p][2]} → {nodes[q][2]}</b><div className="mono" style={{ fontSize: '.72rem', color: i === k ? col : 'var(--mute-d)' }}>{lab}</div>
              </li>
            ))}
          </ol>
          <button className="chip" style={{ marginTop: '1rem' }} onClick={() => setRun((r) => r + 1)}>↻ repetir</button>
        </div>
      </div>
    </div>
  )
}
