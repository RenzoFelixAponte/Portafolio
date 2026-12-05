import { useState } from 'react'

const NODES = { api: [60, 150, 'Cliente'], cuentas: [230, 70, 'cuentas-service'], trans: [230, 230, 'transferencias'], kafka: [430, 150, 'Kafka'], notif: [620, 150, 'notificaciones'] }

export default function Kafka() {
  const [acc, setAcc] = useState({ A: 500, B: 120 })
  const [amt, setAmt] = useState(150)
  const [phase, setPhase] = useState(-1)
  const [log, setLog] = useState([])
  const [notes, setNotes] = useState([])

  const path = [['api', 'trans'], ['trans', 'cuentas'], ['cuentas', 'trans'], ['trans', 'kafka'], ['kafka', 'notif']]
  const run = () => {
    if (phase >= 0 && phase < 5) return
    const ok = acc.A >= amt
    const lines = [
      ['k', `POST /transferencias {de: A, a: B, monto: ${amt}}`],
      ['k', 'GET /cuentas/A/saldo'],
      ok ? ['g', `saldo ${acc.A} ≥ ${amt} ✓ · débito y crédito`] : ['r', `saldo ${acc.A} < ${amt} ✗ · rechazada`],
      ['s', `publish topic=${ok ? 'transfer.done' : 'transfer.failed'}`],
      ['s', 'consume → enviar notificación'],
    ]
    setLog([]); setNotes([])
    lines.forEach((l, i) => setTimeout(() => {
      setPhase(i); setLog((x) => [...x, l])
      if (i === 2 && ok) setAcc((a) => ({ A: a.A - amt, B: a.B + amt }))
      if (i === 4) { setNotes(ok ? [`A: enviaste S/ ${amt} a B`, `B: recibiste S/ ${amt} de A`] : ['A: tu transferencia fue rechazada (saldo insuficiente)']); setTimeout(() => setPhase(5), 700) }
    }, i * 800))
  }
  const seg = phase >= 0 && phase < 5 ? path[phase] : null

  return (
    <div className="grid-3-1">
      <div className="panel">
        <svg viewBox="0 0 700 300" style={{ width: '100%' }}>
          {path.map(([a, b], i) => <line key={i} x1={NODES[a][0]} y1={NODES[a][1]} x2={NODES[b][0]} y2={NODES[b][1]} stroke={seg && seg[0] === a && seg[1] === b ? '#C8A96A' : 'rgba(245,241,232,.12)'} strokeWidth="2" strokeDasharray="5 5" />)}
          {seg && (
            <circle r="8" fill="#C8A96A">
              <animate key={phase} attributeName="cx" from={NODES[seg[0]][0]} to={NODES[seg[1]][0]} dur=".7s" fill="freeze" />
              <animate key={phase + 'y'} attributeName="cy" from={NODES[seg[0]][1]} to={NODES[seg[1]][1]} dur=".7s" fill="freeze" />
            </circle>
          )}
          {Object.entries(NODES).map(([k, [x, y, l]]) => (
            <g key={k}>
              <rect x={x - 62} y={y - 24} width="124" height="48" rx="10" fill={k === 'kafka' ? '#C8A96A' : '#0E2240'} stroke={seg && seg.includes(k) ? '#7E9CFF' : 'rgba(245,241,232,.15)'} strokeWidth="1.5" />
              <text x={x} y={y + 5} textAnchor="middle" fontSize="13" fill={k === 'kafka' ? '#0B1B32' : '#F5F1E8'} fontFamily="JetBrains Mono">{l}</text>
            </g>
          ))}
        </svg>
        <div className="log" style={{ minHeight: 120 }}>{log.map(([c, t], i) => <div key={i} className={c}>{t}</div>)}</div>
      </div>
      <div className="panel">
        <div className="label">Cuentas</div>
        {Object.entries(acc).map(([k, v]) => <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '.5rem 0', fontSize: '1rem' }}><span>Cuenta {k}</span><b className="mono" style={{ fontSize: '1rem' }}>S/ {v}</b></div>)}
        <div className="label" style={{ marginTop: '1rem' }}>Transferir de A a B: S/ {amt}</div>
        <input type="range" min="10" max="700" step="10" value={amt} onChange={(e) => setAmt(+e.target.value)} />
        <button className="btn btn-light" onClick={run} style={{ width: '100%', justifyContent: 'center', margin: '1rem 0' }}>Enviar transferencia</button>
        <button className="chip" onClick={() => { setAcc({ A: 500, B: 120 }); setLog([]); setNotes([]); setPhase(-1) }}>↺ Reiniciar saldos</button>
        <div className="label" style={{ marginTop: '1.2rem' }}>Notificaciones</div>
        {notes.map((n) => <div key={n} style={{ padding: '.6rem .8rem', borderRadius: 8, background: 'rgba(245,241,232,.06)', fontSize: '.85rem', marginBottom: '.4rem', animation: 'fade .4s' }}>🔔 {n}</div>)}
      </div>
    </div>
  )
}
