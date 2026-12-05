import { useEffect, useMemo, useRef, useState } from 'react'

/* Cifras reales: presentation/data/results-snapshot.json del repositorio */
const TESTS = {
  par: { name: 'Regla del par (Huánuco)', obs: 344, mean: 226.74, lo: 203, hi: 251, p: '0,001', note: 'Aparece más que el azar…' },
  p50: { name: 'Placebo 50/50', obs: 396, mean: 242.12, lo: 219, hi: 267, p: '0,001', note: '…pero el equilibrio 50/50 también.' },
  solo: { name: 'Solo la banda de Huánuco', obs: 94, mean: 87.34, lo: 71, hi: 104, p: '0,24', note: 'Fuera del 50/50, Huánuco queda en el azar.' },
  p70: { name: 'Placebo 70/30', obs: 110, mean: 131.22, lo: 112, hi: 150, p: '0,98', note: 'Una división cualquiera no aparece.' },
}
const CANDS = [
  ['KH0127', .75, .60, .65, 1], ['KH0503', .81, .37, .72, 14], ['KH0101', .84, .48, .50, 32], ['KH0113', .64, .54, .61, 9], ['KH0439', .75, .45, .62, 15],
]
const COL = ['#8A5A3C', '#C9A04B', '#B5442E', '#5B3A26', '#EDE6D6', '#6E8B6B']

function Video() {
  return (
    <div className="frame" style={{ background: '#000' }}>
      <div className="bar"><i /><i /><i /><small className="mono">demo del equipo · 59 s</small></div>
      <video src="/quipu-demo.mp4" controls muted autoPlay loop playsInline poster="/img/quipu/drawing.jpg" style={{ width: '100%', display: 'block' }} />
    </div>
  )
}

/* 1. El modelo de Huánuco: dos bloques de seis grupos */
function Model() {
  const [blk, setBlk] = useState(0)
  const B = [[800, 700, 500], [800, 580, 500]][blk]
  const ratio = (B[0] / (B[0] + B[1])) * 100
  let x = 40
  return (
    <div className="grid-3-1">
      <div className="panel" style={{ background: '#F5F1E8', color: 'var(--navy)' }}>
        <div className="row" style={{ marginBottom: '.8rem' }}>
          {['Bloque del Estado', 'Bloque local'].map((l, i) => <button key={l} className="chip" onClick={() => setBlk(i)} style={{ borderColor: 'rgba(11,27,50,.25)', background: blk === i ? 'var(--navy)' : 'transparent', color: blk === i ? 'var(--cream)' : 'var(--navy)' }}>{l}</button>)}
        </div>
        <svg viewBox="0 0 560 250" style={{ width: '100%' }}>
          <path d="M20 30 Q 280 42 540 30" stroke="#8A5A3C" strokeWidth="6" fill="none" strokeLinecap="round" />
          {B.map((v, g) => {
            const n = Math.round(v / 100), start = x
            const cords = Array.from({ length: n }).map((_, c) => { const cx = x; x += 18; return cx })
            x += 34
            return (
              <g key={g + '-' + blk}>
                <rect x={start - 9} y="40" width={n * 18} height="170" rx="8" fill={g === 2 ? 'rgba(200,169,106,.12)' : 'rgba(47,91,234,.08)'} stroke={g === 2 ? '#C8A96A' : '#2F5BEA'} strokeDasharray="4 4" />
                {cords.map((cx, c) => (
                  <g key={c}>
                    <line x1={cx} y1="34" x2={cx + 1} y2={150 + (c % 3) * 14} stroke={COL[(g * 2 + c) % COL.length]} strokeWidth="4" strokeLinecap="round">
                      <animate attributeName="y2" from="34" to={150 + (c % 3) * 14} dur=".7s" begin={`${c * .05}s`} fill="freeze" />
                    </line>
                    <circle cx={cx + .5} cy="70" r="3" fill="#0B1B32" />
                  </g>
                ))}
                <text x={start + (n * 18) / 2 - 9} y="236" textAnchor="middle" fontFamily="Fraunces" fontSize="22" fill="#0B1B32">{v}</text>
              </g>
            )
          })}
        </svg>
        <div style={{ textAlign: 'center', fontFamily: 'Fraunces', fontSize: '1.5rem' }}>({B[0]} + {B[1]}) + {B[2]} = <b style={{ color: 'var(--blue)', fontWeight: 400 }}>{B[0] + B[1] + B[2]}</b></div>
      </div>
      <div className="panel">
        <div className="label">Huánuco, 1549</div>
        <p className="small" style={{ marginBottom: '1.2rem' }}>Los chupaychos declararon sus servicios leyendo un quipu. ¿Hay quipus arqueológicos con esa misma forma?</p>
        <div className="label">Proporción del primer par</div>
        <div style={{ fontFamily: 'Fraunces', fontSize: '3rem', color: 'var(--gold)', lineHeight: 1 }}>{ratio.toFixed(1)} %</div>
        <Gauge v={ratio} />
      </div>
    </div>
  )
}
function Gauge({ v }) {
  return (
    <div style={{ position: 'relative', height: 34, marginTop: '1rem' }}>
      <div style={{ position: 'absolute', top: 12, left: 0, right: 0, height: 8, borderRadius: 4, background: 'rgba(245,241,232,.08)' }} />
      <div title="banda Huánuco" style={{ position: 'absolute', top: 12, height: 8, left: `${49.3}%`, width: `${62 - 49.3}%`, background: 'rgba(232,176,75,.5)', borderRadius: 4 }} />
      <div title="placebo 50/50" style={{ position: 'absolute', top: 22, height: 4, left: `${43.7}%`, width: `${56.3 - 43.7}%`, background: '#7E9CFF', borderRadius: 2 }} />
      <div style={{ position: 'absolute', top: 4, left: `calc(${Math.min(100, Math.max(0, v))}% - 1px)`, width: 2, height: 26, background: '#fff', transition: 'left .4s' }} />
      <span className="mono" style={{ position: 'absolute', top: -10, left: '49.3%', color: 'var(--gold)' }}>Huánuco</span>
      <span className="mono" style={{ position: 'absolute', top: 30, left: '43.7%', color: '#7E9CFF' }}>50/50</span>
    </div>
  )
}

/* 2. Regla del par: el usuario arma dos grupos vecinos */
function PairRule() {
  const [a, setA] = useState(800), [b, setB] = useState(700)
  const r = (a / (a + b)) * 100
  const inH = r >= 49.3 && r <= 62, in50 = r >= 43.7 && r <= 56.3
  return (
    <div className="panel">
      <div className="grid-2" style={{ alignItems: 'center' }}>
        <div>
          <label className="small">Grupo A · suma <b style={{ color: 'var(--cream)' }}>{a}</b></label>
          <input type="range" min="20" max="1500" step="10" value={a} onChange={(e) => setA(+e.target.value)} />
          <label className="small">Grupo B · suma <b style={{ color: 'var(--cream)' }}>{b}</b></label>
          <input type="range" min="20" max="1500" step="10" value={b} onChange={(e) => setB(+e.target.value)} />
          <div className="row" style={{ marginTop: '.6rem' }}>
            {[[800, 700, 'Huánuco'], [500, 500, '50/50'], [700, 300, '70/30']].map(([x, y, l]) => <button key={l} className="chip" onClick={() => { setA(x); setB(y) }}>{l}</button>)}
          </div>
        </div>
        <div>
          <div style={{ display: 'flex', height: 40, borderRadius: 8, overflow: 'hidden', marginBottom: '.6rem' }}>
            <div style={{ width: `${r}%`, background: '#C9A04B', transition: '.3s', display: 'grid', placeItems: 'center', color: 'var(--navy)', fontWeight: 600 }}>A</div>
            <div style={{ flex: 1, background: '#4C7DFF', display: 'grid', placeItems: 'center', fontWeight: 600 }}>B</div>
          </div>
          <div style={{ fontFamily: 'Fraunces', fontSize: '2.4rem' }}>{r.toFixed(1)} %</div>
          <Gauge v={r} />
          <div style={{ marginTop: '2.4rem', display: 'grid', gap: '.3rem', fontSize: '.92rem' }}>
            <span style={{ color: inH ? '#4fd1a5' : 'var(--mute-d)' }}>{inH ? '✓' : '✗'} Compatible con Huánuco (±4 pts)</span>
            <span style={{ color: in50 ? '#7E9CFF' : 'var(--mute-d)' }}>{in50 ? '✓' : '✗'} También es un equilibrio 50/50</span>
          </div>
        </div>
      </div>
    </div>
  )
}

/* 3. Prueba contra el azar: 999 barajas */
function gauss(m, s) { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return m + s * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v) }
function Shuffle() {
  const [t, setT] = useState('par')
  const [n, setN] = useState(0)
  const draws = useRef([])
  const box = useRef()
  const [seen, setSeen] = useState(false)
  const T = TESTS[t]
  const sd = (T.hi - T.lo) / 3.92
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect() } }, { threshold: .4 })
    io.observe(box.current); return () => io.disconnect()
  }, [])
  useEffect(() => {
    draws.current = Array.from({ length: 999 }, () => Math.round(gauss(T.mean, sd)))
    setN(0)
    if (!seen) return
    const id = setInterval(() => setN((k) => { if (k >= 999) { clearInterval(id); return k } return Math.min(999, k + 18) }), 30)
    return () => clearInterval(id)
  }, [t, seen])
  const lo = Math.min(T.lo - 40, T.obs - 30), hi = Math.max(T.hi + 40, T.obs + 30), bins = 46
  const hist = useMemo(() => { const h = Array(bins).fill(0); draws.current.slice(0, n).forEach((d) => { const i = Math.floor(((d - lo) / (hi - lo)) * bins); if (i >= 0 && i < bins) h[i]++ }); return h }, [n, lo, hi])
  const mx = Math.max(8, ...hist)
  const X = (v) => 30 + ((v - lo) / (hi - lo)) * 540
  return (
    <div className="grid-3-1" ref={box}>
      <div className="panel">
        <svg viewBox="0 0 600 250" style={{ width: '100%' }}>
          {hist.map((c, i) => <rect key={i} x={30 + (i * 540) / bins} y={210 - (c / mx) * 170} width={540 / bins - 2} height={(c / mx) * 170} fill="#4C7DFF" opacity=".75" />)}
          <rect x={X(T.lo)} y="30" width={X(T.hi) - X(T.lo)} height="180" fill="rgba(126,156,255,.07)" />
          <line x1={X(T.obs)} x2={X(T.obs)} y1="20" y2="212" stroke="#E8B04B" strokeWidth="3" />
          <text x={X(T.obs)} y="16" textAnchor="middle" fill="#E8B04B" fontSize="13" fontWeight="600">observado {T.obs}</text>
          <text x={X(T.mean)} y="232" textAnchor="middle" fill="#9AA5B8" fontSize="12">azar ≈ {Math.round(T.mean)}</text>
          <line x1="30" x2="570" y1="212" y2="212" stroke="rgba(255,255,255,.2)" />
        </svg>
        <div className="mono" style={{ color: 'var(--mute-d)' }}>barajas: {n} / 999 · valores barajados dentro de cada quipu</div>
      </div>
      <div className="panel">
        <div className="label">Elige la prueba</div>
        <div style={{ display: 'grid', gap: '.4rem', marginBottom: '1.2rem' }}>
          {Object.entries(TESTS).map(([k, v]) => <button key={k} className={'chip' + (k === t ? ' on' : '')} onClick={() => setT(k)} style={{ justifyContent: 'space-between', display: 'flex' }}><span>{v.name}</span><span className="mono">p {v.p}</span></button>)}
        </div>
        <div style={{ fontFamily: 'Fraunces', fontSize: '1.4rem', lineHeight: 1.25 }}>{T.note}</div>
      </div>
    </div>
  )
}

/* 4. Embudo de ventanas */
function Funnel() {
  const S = [[3756, 'ventanas candidatas'], [1040, 'con valores completos'], [972, 'evaluables'], [344, 'compatibles con el par']]
  return (
    <div className="panel" style={{ display: 'grid', gap: '.6rem' }}>
      {S.map(([v, l], i) => (
        <div key={l} className="reveal" style={{ display: 'grid', gridTemplateColumns: '110px 1fr', alignItems: 'center', gap: '1rem' }}>
          <b style={{ fontFamily: 'Fraunces', fontWeight: 400, fontSize: '1.7rem', color: i === 3 ? 'var(--gold)' : 'var(--cream)' }}>{v.toLocaleString('es-PE')}</b>
          <div style={{ height: 30, width: `${Math.max(24, (v / 3756) * 100)}%`, borderRadius: 6, background: i === 3 ? 'var(--gold)' : `rgba(76,125,255,${.35 + i * .2})`, display: 'flex', alignItems: 'center', paddingLeft: 10, fontSize: '.82rem', color: i === 3 ? 'var(--navy)' : '#fff', whiteSpace: 'nowrap', transition: 'width 1s' }}>{l}</div>
        </div>
      ))}
    </div>
  )
}

/* 5. Ranking en vivo con pesos ajustables */
function Ranking() {
  const [w, setW] = useState([30, 40, 30])
  const tot = w[0] + w[1] + w[2] || 1
  const rows = CANDS.map(([id, s, n, c, ctl]) => ({ id, s, n, c, ctl, score: (s * w[0] + n * w[1] + c * w[2]) / tot })).sort((a, b) => b.score - a.score)
  const set = (i, v) => setW(w.map((x, k) => (k === i ? v : x)))
  return (
    <div className="grid-3-1">
      <div className="panel">
        {rows.map((r, i) => (
          <div key={r.id} style={{ display: 'grid', gridTemplateColumns: '28px 80px 1fr 60px 70px', alignItems: 'center', gap: '.7rem', padding: '.55rem 0', borderBottom: '1px solid rgba(245,241,232,.06)', transition: '.4s' }}>
            <span className="mono gold">{i + 1}</span>
            <b style={{ fontWeight: 500 }}>{r.id}</b>
            <div style={{ display: 'flex', height: 14, borderRadius: 7, overflow: 'hidden', background: 'rgba(245,241,232,.06)' }}>
              <div style={{ width: `${(r.s * w[0] / tot) * 100}%`, background: '#A78BFA', transition: '.4s' }} />
              <div style={{ width: `${(r.n * w[1] / tot) * 100}%`, background: '#E8B04B', transition: '.4s' }} />
              <div style={{ width: `${(r.c * w[2] / tot) * 100}%`, background: '#33D39A', transition: '.4s' }} />
            </div>
            <span className="mono">{r.score.toFixed(3)}</span>
            <span className="mono" style={{ color: r.ctl <= 2 ? '#4fd1a5' : 'var(--mute-d)' }}>{r.ctl}/50</span>
          </div>
        ))}
        <div className="small" style={{ marginTop: '.8rem' }}>Última columna: cuántas barajas de sus propios valores igualan su puntuación. Solo KH0127 destaca.</div>
      </div>
      <div className="panel">
        <div className="label">Ajusta los pesos</div>
        {[['Estructura', '#A78BFA'], ['Números', '#E8B04B'], ['Color', '#33D39A']].map(([l, c], i) => (
          <div key={l} style={{ marginBottom: '.6rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '.88rem' }}><span><i style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 2, background: c, marginRight: 6 }} />{l}</span><span className="mono">{Math.round((w[i] / tot) * 100)} %</span></div>
            <input type="range" min="0" max="100" value={w[i]} onChange={(e) => set(i, +e.target.value)} />
          </div>
        ))}
        <button className="chip" onClick={() => setW([30, 40, 30])}>↺ Pesos del equipo (30/40/30)</button>
      </div>
    </div>
  )
}

const STILLS = [['drawing', 'Quipu reconstruido en 3D, cuerda por cuerda'], ['labels', 'Valores de cada cuerda leídos de sus nudos'], ['group', 'Grupos parecidos en otros quipus'], ['compare', 'Comparación lado a lado con distancia'], ['huanuco', 'Contraste con el modelo de Huánuco']]
function Stills() {
  const [i, setI] = useState(0)
  useEffect(() => { const t = setInterval(() => setI((x) => (x + 1) % STILLS.length), 3500); return () => clearInterval(t) }, [])
  return (
    <div className="grid-3-1">
      <div className="frame"><div className="bar"><i /><i /><i /><small className="mono">visor React · captura real</small></div><img key={i} src={`/img/quipu/${STILLS[i][0]}.jpg`} alt={STILLS[i][1]} style={{ width: '100%', animation: 'fade .6s' }} /></div>
      <div className="panel" style={{ display: 'grid', gap: '.4rem', alignContent: 'start' }}>
        {STILLS.map(([k, l], j) => <button key={k} onClick={() => setI(j)} style={{ textAlign: 'left', padding: '.8rem 1rem', borderRadius: 10, border: `1px solid ${i === j ? 'var(--gold)' : 'rgba(245,241,232,.08)'}`, background: i === j ? 'rgba(232,176,75,.1)' : 'transparent', fontSize: '.9rem', transition: '.3s' }}><span className="mono gold">0{j + 1}</span>  {l}</button>)}
      </div>
    </div>
  )
}

export default function Quipu() {
  return (
    <>
      <div className="demo-block"><h3>Mira la demo real</h3><Video /></div>
      <div className="demo-block"><h3>1. La pregunta: el registro de Huánuco</h3><Model /></div>
      <div className="demo-block"><h3>2. Prueba tú la regla del par</h3><PairRule /></div>
      <div className="demo-block"><h3>3. De 3.756 ventanas a 344 coincidencias</h3><Funnel /></div>
      <div className="demo-block"><h3>4. ¿Es real o es azar? 999 barajas</h3><Shuffle /></div>
      <div className="demo-block"><h3>5. Los 5 candidatos · cambia los pesos</h3><Ranking /></div>
      <div className="demo-block" style={{ marginBottom: 0 }}><h3>6. El visor 3D que construimos</h3><Stills /></div>
    </>
  )
}
