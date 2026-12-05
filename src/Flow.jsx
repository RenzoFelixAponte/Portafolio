import { useEffect, useRef, useState } from 'react'

// Íconos de trazo (24×24)
const I = {
  doc: 'M7 3h7l4 4v14H7z M14 3v4h4 M9.5 12h6 M9.5 15.5h6',
  chunk: 'M4 4h7v7H4z M13 4h7v7h-7z M4 13h7v7H4z M13 13h7v7h-7z',
  db: 'M5 6c0-1.7 3.1-3 7-3s7 1.3 7 3-3.1 3-7 3-7-1.3-7-3z M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6 M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3',
  brain: 'M9 4a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 3 3h1V4z M15 4a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-3 3h-1V4z',
  check: 'M4 12.5l5 5L20 6.5',
  x: 'M6 6l12 12 M18 6L6 18',
  chat: 'M4 5h16v11H9l-5 4z',
  search: 'M10.5 4a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13z M15.5 15.5L20 20',
  camera: 'M4 8h4l2-3h4l2 3h4v11H4z M12 10.5a3 3 0 1 1 0 6 3 3 0 0 1 0-6z',
  map: 'M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z M9 4v14 M15 6v14',
  alert: 'M12 3l10 18H2z M12 10v5 M12 18v.5',
  user: 'M12 4a4 4 0 1 1 0 8 4 4 0 0 1 0-8z M4 21c0-4 3.6-7 8-7s8 3 8 7',
  book: 'M4 5c3-1.5 5.5-1.5 8 0v15c-2.5-1.5-5-1.5-8 0z M12 5c2.5-1.5 5-1.5 8 0v15c-3-1.5-5.5-1.5-8 0',
  edit: 'M4 20h4L19 9l-4-4L4 16z M13 7l4 4',
  cloud: 'M7 18a4 4 0 0 1-.5-8 6 6 0 0 1 11.5 1.5A3.5 3.5 0 0 1 17.5 18z',
  layers: 'M12 3l9 5-9 5-9-5z M3 13l9 5 9-5',
  graph: 'M6 6a2 2 0 1 1 0 .1z M18 6a2 2 0 1 1 0 .1z M12 18a2 2 0 1 1 0 .1z M7.5 7.5l3.5 9 M16.5 7.5l-3.5 9 M8 6h8',
  cube: 'M12 3l8 4.5v9L12 21l-8-4.5v-9z M4 7.5l8 4.5 8-4.5 M12 12v9',
  chart: 'M4 20V10 M10 20V4 M16 20v-7 M22 20H2',
  tag: 'M3 12V3h9l9 9-9 9z M7.5 7.5v.5',
  money: 'M3 7h18v10H3z M12 9.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5z',
  qr: 'M4 4h6v6H4z M14 4h6v6h-6z M4 14h6v6H4z M14 14h2v2h-2z M18 18h2v2h-2z M14 18h2 M18 14h2',
  bell: 'M6 16V11a6 6 0 0 1 12 0v5l2 2H4z M10 21h4',
  bus: 'M4 12h16 M4 7h16 M4 17h16 M8 4v16 M16 4v16',
  gear: 'M12 8.5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7z M12 2v3 M12 19v3 M2 12h3 M19 12h3 M5 5l2 2 M17 17l2 2 M5 19l2-2 M17 7l2-2',
  wave: 'M2 12c3-5 5-5 8 0s5 5 8 0 3-3 4-2',
  image: 'M3 5h18v14H3z M3 16l5-5 4 4 3-3 6 6 M15.5 8.5v.5',
  music: 'M9 18V5l11-2v13 M9 18a3 3 0 1 1-3-3 3 3 0 0 1 3 3z M20 16a3 3 0 1 1-3-3 3 3 0 0 1 3 3z',
  shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z M8.5 12l2.5 2.5 4.5-5',
}

const C = { blue: '#4C7DFF', gold: '#E8B04B', green: '#33D39A', red: '#FF6B5E', violet: '#A78BFA' }
const R = 24

function edgePath([a, b, o = {}], nodes) {
  const A = nodes[a], B = nodes[b]
  if (o.back) {
    const s = o.side === 'left' ? -1 : 1, off = o.off || 110
    return `M${A.x + s * R} ${A.y} C${A.x + s * off} ${A.y}, ${B.x + s * off} ${B.y}, ${B.x + s * R} ${B.y}`
  }
  if (o.h) { const d = B.x > A.x ? 1 : -1; return `M${A.x + d * R} ${A.y} L${B.x - d * R} ${B.y}` }
  const y1 = A.y + R, y2 = B.y - R, m = (y1 + y2) / 2
  return A.x === B.x ? `M${A.x} ${y1} L${B.x} ${y2}` : `M${A.x} ${y1} C${A.x} ${m}, ${B.x} ${m}, ${B.x} ${y2}`
}

export function FlowDiagram({ flow, step, id }) {
  const { nodes, edges, steps, h = 560, w = 600 } = flow
  const cur = steps[step] || { n: [], e: [] }
  const seen = new Set(steps.slice(0, step + 1).flatMap((s) => s.n))
  const seenE = new Set(steps.slice(0, step + 1).flatMap((s) => s.e))
  return (
    <svg viewBox={`0 0 ${w} ${h}`} style={{ width: '100%', height: '100%', overflow: 'visible' }}>
      <defs>
        <filter id={`glow-${id}`} x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="7" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
      </defs>
      {edges.map((e, i) => {
        const col = C[e[2]?.c || nodes[e[1]].c || 'blue']
        const on = cur.e.includes(i), was = seenE.has(i)
        const d = edgePath(e, nodes)
        return (
          <g key={i}>
            <path id={`${id}-e${i}`} d={d} fill="none" stroke={on ? col : was ? col : 'rgba(255,255,255,.12)'} strokeOpacity={on ? .9 : was ? .35 : 1} strokeWidth={on ? 2.4 : 1.6} strokeDasharray={e[2]?.dash ? '6 6' : 'none'} style={{ transition: 'stroke .5s, stroke-opacity .5s' }} />
            {on && [0, .45, .9].map((b) => (
              <circle key={b} r="4.5" fill={col} filter={`url(#glow-${id})`}>
                <animateMotion dur="1.4s" begin={`${b}s`} repeatCount="indefinite"><mpath href={`#${id}-e${i}`} /></animateMotion>
              </circle>
            ))}
          </g>
        )
      })}
      {Object.entries(nodes).map(([k, n]) => {
        const col = C[n.c || 'blue'], on = cur.n.includes(k), was = seen.has(k)
        return (
          <g key={k} transform={`translate(${n.x} ${n.y})`} style={{ transition: 'opacity .5s' }} opacity={on || was ? 1 : .38}>
            {on && <circle r={R + 10} fill={col} opacity=".18"><animate attributeName="r" values={`${R + 4};${R + 16};${R + 4}`} dur="1.8s" repeatCount="indefinite" /><animate attributeName="opacity" values=".3;0;.3" dur="1.8s" repeatCount="indefinite" /></circle>}
            <circle r={R} fill="#0A1426" stroke={col} strokeWidth={on ? 2.5 : 1.5} filter={on ? `url(#glow-${id})` : undefined} />
            <g transform="translate(-11 -11) scale(.92)"><path d={I[n.i] || I.gear} fill="none" stroke={col} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></g>
            <text y={R + 18} textAnchor="middle" fontSize="12.5" fill={on ? '#fff' : '#C9D2E3'} fontFamily="Inter" fontWeight={on ? 600 : 400}>{n.l}</text>
          </g>
        )
      })}
    </svg>
  )
}

// Sección con scroll: el diagrama queda fijo y avanza paso a paso al bajar
export function ScrollStory({ flow, shot, title, id }) {
  const ref = useRef()
  const [step, setStep] = useState(0)
  const n = flow.steps.length
  useEffect(() => {
    const on = () => {
      const r = ref.current.getBoundingClientRect()
      const total = r.height - window.innerHeight
      const p = Math.min(.999, Math.max(0, -r.top / total))
      setStep(Math.floor(p * n))
    }
    on(); window.addEventListener('scroll', on, { passive: true }); window.addEventListener('resize', on)
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on) }
  }, [n])
  const s = flow.steps[step]
  const box = s.hs
  return (
    <div ref={ref} className="story" style={{ height: `${n * 70 + 60}vh` }}>
      <div className="story-sticky">
        <div className="wrap story-grid">
          <div className="story-left">
            <div className="live-dot">{title}</div>
            <div className="story-count"><b>{String(step + 1).padStart(2, '0')}</b><span>/ {String(n).padStart(2, '0')}</span></div>
            <h3 key={step} className="story-cap">{s.t}</h3>
            <div className="story-bar">{flow.steps.map((_, k) => <i key={k} className={k <= step ? 'on' : ''} />)}</div>
            {shot && (
              <div className="story-shot">
                <div className="bar"><i /><i /><i /><small className="mono">captura real</small></div>
                <div style={{ position: 'relative' }}>
                  <img src={shot} alt="" style={{ width: '100%', filter: box ? 'brightness(.45)' : 'none', transition: 'filter .5s' }} />
                  {box && (
                    <div className="hs" style={{ left: `${box[0] * 100}%`, top: `${box[1] * 100}%`, width: `${box[2] * 100}%`, height: `${box[3] * 100}%`, backgroundImage: `url(${shot})`, backgroundSize: `${100 / box[2]}% ${100 / box[3]}%`, backgroundPosition: `${(box[0] / (1 - box[2] || 1)) * 100}% ${(box[1] / (1 - box[3] || 1)) * 100}%` }} />
                  )}
                </div>
              </div>
            )}
            {!shot && <div className="small" style={{ marginTop: '1.5rem' }}>Sigue bajando ↓</div>}
          </div>
          <div className="story-diagram"><FlowDiagram flow={flow} step={step} id={id} /></div>
        </div>
      </div>
    </div>
  )
}
