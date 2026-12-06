import { useEffect, useState } from 'react'
import Robot from './Robot.jsx'
import '../styles/cover.css'

/* Portada de la tarjeta en la página de inicio: los tres agentes y el sello del Auditor.
   Un bucle corto: entrega → rechazo → entrega → aprobado. */
const BEATS = [
  { on: 'inv', aud: '', stamp: null, pkt: 'fwd' },
  { on: 'aud', aud: 'no', stamp: 'no', pkt: null },
  { on: 'inv', aud: 'no', stamp: 'no', pkt: 'back' },
  { on: 'inv', aud: '', stamp: null, pkt: 'fwd' },
  { on: 'aud', aud: 'ok', stamp: 'ok', pkt: null },
  { on: 'red', aud: 'ok', stamp: 'ok', pkt: 'out' },
]

export default function AgentsCover() {
  const [i, setI] = useState(0)
  const [hit, setHit] = useState(0)
  useEffect(() => {
    const t = setInterval(() => setI((x) => (x + 1) % BEATS.length), 1500)
    return () => clearInterval(t)
  }, [])
  const b = BEATS[i]
  useEffect(() => { if (b.stamp && (i === 1 || i === 4)) setHit((h) => h + 1) }, [i])
  return (
    <div className="acov">
      <div className="acov-head"><span>Multi-Agent-ReAct</span><span>Investiga · verifica · redacta</span></div>
      <div className="acov-row">
        <svg className="acov-wire" viewBox="0 0 300 40" preserveAspectRatio="none"><path d="M60 20 H140" /><path d="M160 20 H240" /></svg>
        {b.pkt && <i key={i} className={'acov-pkt ' + b.pkt} />}
        {['inv', 'aud', 'red'].map((r) => (
          <div key={r} className={'acov-bot' + (b.on === r ? ' on' : '')}>
            <Robot role={r} size={96} mood={r === 'aud' ? b.aud : ''} hit={r === 'aud' ? hit : 0} />
          </div>
        ))}
      </div>
      {b.stamp && <b key={'s' + i} className={'acov-stamp ' + b.stamp}>{b.stamp === 'ok' ? 'APROBADO' : 'RECHAZADO'}</b>}
      <div className="acov-title">Agentes que <em>se revisan</em></div>
    </div>
  )
}
