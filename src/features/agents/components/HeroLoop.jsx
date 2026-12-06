import { useEffect, useState } from 'react'
import Robot from './Robot.jsx'
import { LOOP } from '../data/heroLoop.js'

export default function HeroLoop() {
  const [i, setI] = useState(0)
  const [hit, setHit] = useState(0)
  useEffect(() => {
    const t = setInterval(() => setI((x) => (x + 1) % LOOP.length), 2200)
    return () => clearInterval(t)
  }, [])
  const s = LOOP[i]
  useEffect(() => { if (s.hit) setHit((h) => h + 1) }, [i])
  return (
    <div className="hloop">
      <div className="hl-row">
        {['inv', 'aud', 'red'].map((r, k) => (
          <div key={r} className={'hl-bot' + (s.on === r ? ' on' : '')} style={{ '--d': k * 0.15 + 's' }}>
            <Robot role={r} mood={r === 'aud' ? s.aud : ''} hit={r === 'aud' ? hit : 0} size={128} />
            <span>{{ inv: 'Investigador', aud: 'Auditor', red: 'Redactor' }[r]}</span>
          </div>
        ))}
        <svg className="hl-wires" viewBox="0 0 600 60" preserveAspectRatio="none">
          <path d="M120 30 L280 30" /><path d="M320 30 L480 30" />
          <path className="back" d="M280 42 C240 58 160 58 120 42" />
        </svg>
        {s.pkt && <i key={i} className={'pkt ' + s.pkt} />}
      </div>
      <p className="hl-cap" key={'c' + i}>{s.txt}</p>
    </div>
  )
}
