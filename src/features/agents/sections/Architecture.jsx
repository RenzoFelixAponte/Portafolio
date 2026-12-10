import { useEffect, useRef, useState } from 'react'
import Robot from '../components/Robot.jsx'
import { useInView } from '../motion/useInView.js'
import { sleep } from '../data/constants.js'
import { N, E, SCEN, STAGE } from '../data/architecture.js'

/* auto: recorre los tres casos en bucle (para grabar video). fill: escala al ancho sin tope. */
export default function Architecture({ auto = false, fill = false }) {
  const box = useRef(null), svg = useRef(null), paths = useRef({}), run = useRef(0)
  const [k, setK] = useState(1)
  const [on, setOn] = useState([])
  const [cap, setCap] = useState('Elige un caso.')
  const [scen, setScen] = useState('no')
  const [aud, setAud] = useState({ m: '', hit: 0 })
  const [vref, visible] = useInView({ threshold: 0.3 })

  useEffect(() => {
    const fit = () => box.current && setK(fill ? box.current.clientWidth / 1180 : Math.min(1, box.current.clientWidth / 1180))
    fit(); addEventListener('resize', fit)
    return () => removeEventListener('resize', fit)
  }, [])

  const travel = (ids, color, ms) => new Promise((res) => {
    const NS = 'http://www.w3.org/2000/svg'
    const dot = document.createElementNS(NS, 'circle')
    dot.setAttribute('r', 9); dot.setAttribute('fill', color); dot.setAttribute('class', 'adot')
    svg.current.appendChild(dot)
    const ps = ids.map((i) => paths.current[i])
    ps.forEach((p) => p.classList.add('hot'))
    const lens = ps.map((p) => p.getTotalLength()), tot = lens.reduce((a, b) => a + b, 0)
    let t0
    const f = (ts) => {
      t0 ??= ts
      const kk = Math.min((ts - t0) / ms, 1), e = kk < .5 ? 2 * kk * kk : 1 - Math.pow(-2 * kk + 2, 2) / 2
      let d = e * tot, i = 0
      while (i < ps.length - 1 && d > lens[i]) { d -= lens[i]; i++ }
      const pt = ps[i].getPointAtLength(Math.min(d, lens[i]))
      dot.setAttribute('cx', pt.x); dot.setAttribute('cy', pt.y)
      if (kk < 1) requestAnimationFrame(f)
      else { dot.remove(); ps.forEach((p) => p.classList.remove('hot')); res() }
    }
    requestAnimationFrame(f)
  })

  const play = async (key) => {
    const my = ++run.current
    setScen(key); setAud({ m: '', hit: 0 })
    for (const [txt, ids, legs, m] of SCEN[key].steps) {
      if (my !== run.current) return
      setCap(txt); setOn(ids)
      if (!m) setAud((a) => ({ ...a, m: '' }))
      if (legs.length) await Promise.all(legs.map(([p, c]) => travel(p, c, p.length > 1 ? 1500 : 950)))
      if (my !== run.current) return
      if (m) setAud((a) => ({ m, hit: a.hit + 1 }))
      await sleep(1100)
    }
    if (my === run.current) { setOn([]); setAud({ m: '', hit: 0 }) }
    if (auto && my === run.current) {
      const keys = Object.keys(SCEN), next = keys[(keys.indexOf(key) + 1) % keys.length]
      if (next === keys[0]) window.__archDone = true
      await sleep(900)
      if (my === run.current) play(next)
    }
  }
  useEffect(() => { if (visible || auto) play('no'); return () => { run.current++ } }, [visible, auto])

  return (
    <div ref={vref}>
      <div className="ag-ctrl">
        {Object.entries(SCEN).map(([key, v]) => <button key={key} className={'ag-btn' + (scen === key ? ' on' : '')} onClick={() => play(key)}>{v.t}</button>)}
      </div>
      <div className="stagebox" ref={box} style={{ height: STAGE.h * k }}>
        <div className="stage" style={{ transform: `scale(${k})`, height: STAGE.h }}>
          <svg className="links" ref={svg} viewBox={`0 0 ${STAGE.w} ${STAGE.h}`}>
            {Object.entries(E).map(([id, [d, c]]) => <path key={id} ref={(el) => (paths.current[id] = el)} d={d} stroke={c} />)}
            <text x="710" y="432" fill="#C2412D" fontSize="13" fontStyle="italic" fontFamily="Fraunces, serif" textAnchor="middle">el motivo del rechazo vuelve al Investigador</text>
          </svg>
          {Object.entries(N).map(([id, n]) => (
            <div key={id} className={'node' + (n.r ? ' nrob' : '') + (on.includes(id) ? ' on' : '')} style={{ left: n.x, top: n.y }}>
              {n.tools && <div className="tools"><span>kb[ ]</span><span>web[ ]</span><span>python[ ]</span><span>calc[ ]</span></div>}
              {n.r ? <>
                <Robot role={n.r} size={STAGE.robot} mood={n.r === 'aud' ? aud.m : ''} hit={n.r === 'aud' ? aud.hit : 0} />
                <div className="lab">{n.lab}</div><div className="sub">{n.sub}</div>
              </> : <div className="box"><b>{n.b}</b><small>{n.s}</small></div>}
            </div>
          ))}
        </div>
      </div>
      <div className="ag-cap"><i /><span key={cap}>{cap}</span></div>
    </div>
  )
}
