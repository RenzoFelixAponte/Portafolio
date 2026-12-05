import { useMemo, useState } from 'react'

// Generador determinista: quipu con grupos de cuerdas, nudos (centenas, decenas, unidades) y colores Ascher
function rng(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647 }
const COLORS = [['W', '#EDE6D6'], ['AB', '#8A5A3C'], ['MB', '#5B3A26'], ['KB', '#B98B5A'], ['R', '#B5442E'], ['YB', '#C9A04B']]

function makeQuipu(seed) {
  const r = rng(seed)
  const groups = []
  const motif = [Math.floor(r() * 300) + 50, Math.floor(r() * 90) + 10, Math.floor(r() * 9) + 1]
  for (let g = 0; g < 7; g++) {
    const n = 3 + Math.floor(r() * 4)
    const match = g === 1 || g === 4 || g === 5
    const cords = []
    for (let c = 0; c < n; c++) {
      const v = match && c < 3 ? motif[c] : Math.floor(r() * 400)
      const color = match && c < 3 ? COLORS[c + 1] : COLORS[Math.floor(r() * COLORS.length)]
      cords.push({ v, color, len: 120 + r() * 70 })
    }
    groups.push({ cords, match })
  }
  return groups
}

function Knots({ x, v, len }) {
  const h = Math.floor(v / 100), d = Math.floor((v % 100) / 10), u = v % 10
  const els = []
  for (let i = 0; i < h; i++) els.push(<circle key={'h' + i} cx={x} cy={40 + i * 6} r="2.6" fill="#0B1B32" stroke="#F5F1E8" strokeWidth=".8" />)
  for (let i = 0; i < d; i++) els.push(<circle key={'d' + i} cx={x} cy={80 + i * 6} r="2.6" fill="#0B1B32" stroke="#F5F1E8" strokeWidth=".8" />)
  if (u) els.push(<ellipse key="u" cx={x} cy={Math.min(len - 6, 150)} rx="3" ry={2 + u * 1.2} fill="#0B1B32" stroke="#C8A96A" strokeWidth=".8" />)
  return els
}

export default function Quipu() {
  const [seed, setSeed] = useState(124)
  const [search, setSearch] = useState(false)
  const [sel, setSel] = useState(null)
  const groups = useMemo(() => makeQuipu(seed), [seed])

  let x = 30
  const layout = groups.map((g, gi) => {
    const start = x
    const cords = g.cords.map((c, ci) => { const cx = x; x += 16; return { ...c, x: cx, id: `${gi}-${ci}` } })
    x += 18
    return { ...g, start, end: x - 34, cords, gi }
  })
  const W = x + 10
  const selCord = sel && layout.flatMap((g) => g.cords).find((c) => c.id === sel)

  return (
    <div className="grid-3-1">
      <div className="panel" style={{ background: '#F5F1E8', color: 'var(--navy)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '.6rem', marginBottom: '1rem' }}>
          <span style={{ fontFamily: 'Fraunces', fontSize: '1.4rem' }}>QU{String(seed).padStart(4, '0')}</span>
          <div className="row" style={{ gap: '.4rem' }}>
            <button className="chip" style={{ borderColor: 'rgba(11,27,50,.2)' }} onClick={() => { setSeed(100 + Math.floor(Math.random() * 500)); setSel(null) }}>↻ Otro quipu</button>
            <button className="chip" onClick={() => setSearch(!search)} style={{ background: search ? 'var(--navy)' : 'transparent', color: search ? 'var(--cream)' : 'var(--navy)', borderColor: 'rgba(11,27,50,.2)' }}>⌕ Buscar patrón repetido</button>
          </div>
        </div>
        <svg viewBox={`0 0 ${W} 230`} style={{ width: '100%' }}>
          {search && layout.filter((g) => g.match).map((g) => (
            <rect key={g.gi} x={g.start - 8} y="14" width={Math.min(3, g.cords.length) * 16 + 2} height="200" rx="6" fill="rgba(47,91,234,.1)" stroke="#2F5BEA" strokeDasharray="4 3" />
          ))}
          <path d={`M10 22 Q ${W / 2} 30 ${W - 10} 22`} stroke="#8A5A3C" strokeWidth="5" fill="none" strokeLinecap="round" />
          {layout.map((g) => g.cords.map((c) => (
            <g key={c.id} onClick={() => setSel(c.id)} style={{ cursor: 'pointer' }}>
              <line x1={c.x} y1="24" x2={c.x + 2} y2={24 + c.len} stroke={c.color[1]} strokeWidth={sel === c.id ? 5 : 3.2} strokeLinecap="round" opacity={search && !g.match ? .35 : 1} style={{ transition: '.3s' }} />
              <Knots x={c.x + 1} v={c.v} len={c.len} />
            </g>
          )))}
        </svg>
        <div className="small" style={{ color: 'var(--muted)' }}>Nudos simples = centenas y decenas · nudo largo = unidades. Haz clic en una cuerda.</div>
      </div>
      <div className="panel">
        <div className="label">Evidencia</div>
        {selCord ? (
          <div style={{ display: 'grid', gap: '.7rem' }}>
            <div><span className="small">Cuerda</span><div style={{ fontFamily: 'Fraunces', fontSize: '1.6rem' }}>{selCord.id.replace('-', '.')}</div></div>
            <div><span className="small">Valor leído</span><div style={{ fontFamily: 'Fraunces', fontSize: '2.4rem', color: 'var(--gold)' }}>{selCord.v}</div></div>
            <div><span className="small">Color (código Ascher)</span><div style={{ display: 'flex', alignItems: 'center', gap: '.5rem' }}><i style={{ width: 16, height: 16, borderRadius: 4, background: selCord.color[1] }} /> {selCord.color[0]}</div></div>
            <div className="mono" style={{ color: 'var(--mute-d)' }}>fuente: KH{String(seed + 3).padStart(4, '0')} · registro original ↗</div>
          </div>
        ) : search ? (
          <div>
            <div style={{ fontFamily: 'Fraunces', fontSize: '2.4rem', color: 'var(--blue-soft)' }}>3 grupos</div>
            <p className="small" style={{ margin: '.4rem 0 1rem' }}>comparten la misma secuencia de valores y colores en sus tres primeras cuerdas.</p>
            <div className="mono" style={{ display: 'grid', gap: '.4rem' }}>
              <div>similitud estructural <span className="g">0.94</span></div>
              <div>similitud numérica <span className="g">1.00</span></div>
              <div>similitud de color <span className="g">1.00</span></div>
              <div>control barajado <span className="s">p &lt; 0.01</span></div>
            </div>
          </div>
        ) : <p className="small">Pulsa «Buscar patrón repetido» o elige una cuerda para ver su evidencia.</p>}
      </div>
    </div>
  )
}
