import { useEffect, useRef, useState } from 'react'
import Robot from '../components/Robot.jsx'
import { useInView } from '../motion/useInView.js'
import { sleep } from '../data/constants.js'
import { CHATS, WHO } from '../data/chats.jsx'

export default function Chat() {
  const [key, setKey] = useState('code')
  const [rows, setRows] = useState([])
  const run = useRef(0), msgs = useRef(null)
  const [vref, visible] = useInView({ threshold: 0.3 })

  const play = async (k) => {
    const my = ++run.current
    setKey(k); setRows([])
    await sleep(600)
    for (const s of CHATS[k].steps) {
      if (my !== run.current) return
      setRows((r) => [...r, { ...s, typing: true }])
      await sleep(650)
      if (my !== run.current) return
      setRows((r) => r.map((x, i) => (i === r.length - 1 ? { ...x, typing: false } : x)))
      await sleep(s.d)
    }
  }
  useEffect(() => { if (visible) play('code'); return () => { run.current++ } }, [visible])
  useEffect(() => { msgs.current?.scrollTo({ top: msgs.current.scrollHeight, behavior: 'smooth' }) }, [rows])

  return (
    <div className="chatwrap" ref={vref}>
      <div className="ag-ctrl">
        {Object.entries(CHATS).map(([k, v]) => <button key={k} className={'ag-btn' + (key === k ? ' on' : '')} onClick={() => play(k)}>{v.tab}</button>)}
      </div>
      <div className="chat">
        <header>
          <div className="dot"><Robot role="aud" size={26} still /></div>
          <div><b>Agente verificador</b><small>Investigador · Auditor · Redactor</small></div>
          <button className="ag-btn sm" onClick={() => play(key)}>↻ Repetir</button>
        </header>
        <div className="msgs" ref={msgs}>
          <div className="u">{CHATS[key].q}<small>{CHATS[key].tag}</small></div>
          {rows.map((s, i) => (
            <div className="as" key={key + i}>
              <div className="av">{s.w === 'sys' ? <span className="sysdot">·</span> : <Robot role={s.w} size={26} mood={s.typing ? '' : s.mood} still />}</div>
              <div className="body">
                <div className={'who ' + WHO[s.w][1]}>{WHO[s.w][0]}</div>
                {s.typing ? <div className="typing"><i /><i /><i /></div> : <div className="step">{s.h}</div>}
              </div>
            </div>
          ))}
        </div>
        <div className="input"><span>Hazle una pregunta al agente…</span><em>↑</em></div>
      </div>
      <p className="note">Trazas reales de la evaluación. El texto original del modelo está en inglés.</p>
    </div>
  )
}
