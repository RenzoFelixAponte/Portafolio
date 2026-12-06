import { useEffect, useMemo, useState } from 'react'
import { Cloud, Compare } from './Sonata.jsx'

const SEEDS = [['Base A', 35.9, .6], ['Base A+', 48.4, 1.1], ['Base B', 45.4, 8.5], ['Base B+', 34.3, 1.7], ['Nuestro v1', 51.4, 1.7], ['Nuestro final', 52.5, 2.5]]
function Seeds() {
  const [h, setH] = useState(5)
  return (
    <div className="panel">
      <div className="label">mIoU en la capilla · 10 semillas</div>
      <svg viewBox="0 0 600 300" style={{ width: '100%' }}>
        {[0, 20, 40, 60].map((v) => <g key={v}><line x1="40" x2="590" y1={260 - v * 3.6} y2={260 - v * 3.6} stroke="rgba(255,255,255,.07)" /><text x="32" y={264 - v * 3.6} fontSize="11" fill="#9AA5B8" textAnchor="end">{v}</text></g>)}
        {SEEDS.map(([n, m, s], i) => {
          const x = 60 + i * 90, on = h === i, top = 260 - m * 3.6
          return (
            <g key={n} onMouseEnter={() => setH(i)} style={{ cursor: 'pointer' }}>
              <rect x={x} y={top} width="56" height={m * 3.6} rx="4" fill={i === 5 ? '#E8B04B' : i === 4 ? '#4C7DFF' : '#2B4777'} opacity={on ? 1 : .7} style={{ transition: '.3s' }}>
                <animate attributeName="height" from="0" to={m * 3.6} dur=".9s" fill="freeze" /><animate attributeName="y" from="260" to={top} dur=".9s" fill="freeze" />
              </rect>
              <line x1={x + 28} x2={x + 28} y1={top - s * 3.6} y2={top + s * 3.6} stroke="#fff" strokeWidth="1.5" />
              <line x1={x + 20} x2={x + 36} y1={top - s * 3.6} y2={top - s * 3.6} stroke="#fff" /><line x1={x + 20} x2={x + 36} y1={top + s * 3.6} y2={top + s * 3.6} stroke="#fff" />
              <text x={x + 28} y="280" fontSize="10.5" fill={on ? '#fff' : '#9AA5B8'} textAnchor="middle">{n}</text>
            </g>
          )
        })}
      </svg>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <span>{SEEDS[h][0]}</span><b style={{ fontFamily: 'Fraunces', fontWeight: 400, fontSize: '1.8rem', color: 'var(--gold)' }}>{SEEDS[h][1]} ± {SEEDS[h][2]} %</b>
      </div>
      <p className="small">Nuestro modelo final es el más preciso y baja la variación de ±8,5 a ±2,5.</p>
    </div>
  )
}

const CLS = ['Pared', 'Techo', 'Cúpula', 'Arco', 'Columna']
const THR = { 'Nuestro modelo · config. 1': [71.9, 68.0, 51.7, 42.5, 28.4], 'Nuestro modelo · config. 2': [61.0, 44.5, 30.6, 19.0, 13.3] }
const PROBE = { 'Techo alcanzable': [91.2, 89.0, 89.5, 70.8, 66.4], 'Nuestro modelo hoy': [74.2, 65.1, 43.0, 42.3, 28.6] }
function ClassBars({ data, title, line, note }) {
  const keys = Object.keys(data)
  return (
    <div className="panel">
      <div className="label">{title}</div>
      <svg viewBox="0 0 600 260" style={{ width: '100%' }}>
        {line && <g><line x1="30" x2="590" y1={220 - line * 2} y2={220 - line * 2} stroke="#FF6B5E" strokeDasharray="6 5" /><text x="588" y={214 - line * 2} fontSize="11" fill="#FF6B5E" textAnchor="end">umbral {line} %</text></g>}
        {CLS.map((c, i) => (
          <g key={c}>
            {keys.map((k, j) => {
              const v = data[k][i], x = 50 + i * 110 + j * 40
              return <g key={k}><rect x={x} y={220 - v * 2} width="34" height={v * 2} rx="3" fill={j ? '#4C7DFF' : '#E8B04B'} opacity={j ? .75 : 1}><animate attributeName="height" from="0" to={v * 2} dur=".9s" fill="freeze" /><animate attributeName="y" from="220" to={220 - v * 2} dur=".9s" fill="freeze" /></rect><text x={x + 17} y={214 - v * 2} fontSize="10" fill="#C9D2E3" textAnchor="middle">{v}</text></g>
            })}
            <text x={50 + i * 110 + 37} y="240" fontSize="12" fill="#C9D2E3" textAnchor="middle">{c}</text>
          </g>
        ))}
      </svg>
      <div className="row" style={{ fontSize: '.8rem', gap: '1rem' }}>{keys.map((k, j) => <span key={k}><i style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 2, background: j ? '#4C7DFF' : '#E8B04B', marginRight: 6 }} />{k}</span>)}</div>
      <p className="small" style={{ marginTop: '.6rem' }}>{note}</p>
    </div>
  )
}

export default function Tesis() {
  return (
    <>
      <div className="demo-block"><h3>Gira la capilla y compara resultados</h3><Cloud /></div>
      <div className="demo-block">
        <h3>Resultados reales</h3>
        <div className="grid-2" style={{ marginBottom: '1.5rem' }}>
          <Seeds />
          <ClassBars title="IoU por clase vs umbral" data={THR} line={70} note="Pared supera el 70 %; la dificultad sigue al tamaño de cada clase (ρ = +0,90)." />
        </div>
        <ClassBars title="Cuánto margen queda por clase" data={PROBE} note="Las representaciones ya separan las clases hasta un 91 %: hay margen claro para la siguiente fase." />
      </div>
      <div className="demo-block" style={{ marginBottom: 0 }}><h3>Línea base vs nuestro modelo en la Catedral</h3><Compare /></div>
    </>
  )
}
