import { useState } from 'react'

const RES = {
  'SST-2': { bert: [92.32, 5.56, 430, 4.2], distil: [91.28, 2.60, 269, 2.7], ex: ['A gorgeous, witty, seductive movie.', 'The plot is paper-thin and the acting is wooden.'] },
  'AG News': { bert: [94.41, 5.61, 433, 9.1], distil: [94.50, 2.61, 272, 5.5], ex: ['Stocks rally as tech earnings beat forecasts.', 'Champions League: late goal seals the final.'] },
  Yelp: { bert: [96.52, 5.11, 436, 16.0], distil: [96.06, 2.74, 275, 8.2], ex: ['Best ceviche in town, friendly staff!', 'Cold food and we waited an hour.'] },
}
const METRICS = [['Accuracy (%)', 0, 88, 98, true], ['Latencia (ms)', 1, 0, 6, false], ['Memoria (MB)', 2, 0, 460, false], ['Entrenamiento (min)', 3, 0, 17, false]]

const POS = ['gorgeous', 'witty', 'best', 'friendly', 'great', 'love', 'excellent', 'amazing', 'good', 'delicious', 'beat', 'rally', 'seductive']
const NEG = ['thin', 'wooden', 'cold', 'waited', 'bad', 'worst', 'boring', 'awful', 'slow', 'rude', 'terrible']
const TOPIC = { Business: ['stocks', 'earnings', 'market', 'bank', 'shares'], Sports: ['goal', 'league', 'final', 'match', 'champions'], 'Sci/Tech': ['tech', 'ai', 'software', 'chip', 'space'], World: ['minister', 'war', 'election', 'president'] }

function classify(ds, text) {
  const w = text.toLowerCase().match(/[a-z]+/g) || []
  if (ds === 'AG News') {
    const sc = Object.entries(TOPIC).map(([k, v]) => [k, w.filter((x) => v.includes(x)).length]).sort((a, b) => b[1] - a[1])
    const conf = sc[0][1] ? Math.min(.99, .7 + sc[0][1] * .1) : .41
    return [sc[0][1] ? sc[0][0] : 'World', conf]
  }
  const s = w.filter((x) => POS.includes(x)).length - w.filter((x) => NEG.includes(x)).length
  return [s >= 0 ? 'Positivo' : 'Negativo', Math.min(.99, .62 + Math.abs(s) * .12)]
}

export default function Bert() {
  const [ds, setDs] = useState('SST-2')
  const [text, setText] = useState(RES['SST-2'].ex[0])
  const r = RES[ds]
  const [lab, conf] = classify(ds, text)
  return (
    <>
      <div className="demo-block">
        <h3>1. Compara los modelos</h3><p>Resultados reales medidos en una NVIDIA RTX A6000. Cambia de dataset.</p>
        <div className="panel">
          <div className="row" style={{ marginBottom: '1.6rem' }}>{Object.keys(RES).map((k) => <button key={k} className={'chip' + (k === ds ? ' on' : '')} onClick={() => { setDs(k); setText(RES[k].ex[0]) }}>{k}</button>)}</div>
          <div className="grid-2" style={{ gap: '2rem' }}>
            {METRICS.map(([n, i, lo, hi, higher]) => {
              const a = r.bert[i], b = r.distil[i]
              const win = higher ? (b >= a ? 'distil' : 'bert') : (b <= a ? 'distil' : 'bert')
              return (
                <div key={n}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '.6rem' }}><span className="label" style={{ margin: 0 }}>{n}</span><span className="small">{higher ? 'más es mejor' : 'menos es mejor'}</span></div>
                  {[['BERT-base', a, 'bert', '#7E9CFF'], ['DistilBERT', b, 'distil', '#C8A96A']].map(([m, v, key, c]) => (
                    <div key={m} style={{ display: 'grid', gridTemplateColumns: '90px 1fr 70px', alignItems: 'center', gap: '.8rem', marginBottom: '.45rem', fontSize: '.85rem' }}>
                      <span>{m}</span>
                      <div style={{ height: 12, background: 'rgba(245,241,232,.06)', borderRadius: 6, overflow: 'hidden' }}><div style={{ height: '100%', width: `${((v - lo) / (hi - lo)) * 100}%`, background: c, borderRadius: 6, transition: 'width .8s cubic-bezier(.2,.7,.2,1)' }} /></div>
                      <span className="mono" style={{ textAlign: 'right', color: win === key ? '#4fd1a5' : 'inherit' }}>{v}{win === key ? ' ✓' : ''}</span>
                    </div>
                  ))}
                </div>
              )
            })}
          </div>
          <div style={{ marginTop: '1.6rem', padding: '1rem 1.2rem', borderRadius: 10, background: 'rgba(200,169,106,.12)', fontSize: '.95rem' }}>
            DistilBERT conserva el <b className="gold">{((r.distil[0] / r.bert[0]) * 100).toFixed(1)} %</b> del accuracy, con el <b className="gold">61 %</b> de los parámetros y es <b className="gold">{(r.bert[1] / r.distil[1]).toFixed(2)}×</b> más rápido.
          </div>
        </div>
      </div>
      <div className="demo-block" style={{ marginBottom: 0 }}>
        <h3>2. Clasifica un texto</h3><p>Escribe en inglés (como los datasets). Es una simulación ligera en el navegador del clasificador entrenado.</p>
        <div className="grid-3-1">
          <div className="panel">
            <textarea className="inp" rows="3" value={text} onChange={(e) => setText(e.target.value)} />
            <div className="row" style={{ marginTop: '.8rem' }}>{r.ex.map((e) => <button key={e} className="chip" onClick={() => setText(e)}>{e.slice(0, 34)}…</button>)}</div>
          </div>
          <div className="panel" style={{ textAlign: 'center' }}>
            <div className="label">Predicción · DistilBERT</div>
            <div style={{ fontFamily: 'Fraunces', fontSize: '2.6rem', color: lab === 'Negativo' ? '#ff7a6e' : 'var(--blue-soft)' }}>{lab}</div>
            <div style={{ height: 8, background: 'rgba(245,241,232,.08)', borderRadius: 4, margin: '1rem 0 .4rem', overflow: 'hidden' }}><div style={{ height: '100%', width: `${conf * 100}%`, background: 'var(--gold)', transition: '.5s' }} /></div>
            <span className="mono">confianza {(conf * 100).toFixed(0)} % · {r.distil[1]} ms</span>
          </div>
        </div>
      </div>
    </>
  )
}
