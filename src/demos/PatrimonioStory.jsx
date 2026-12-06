import { useEffect, useRef, useState } from 'react'

const IMG = '/img/patrimonio/'
const CLASSES = [['Arco', '#D62728'], ['Columna', '#1F77B4'], ['Cúpula', '#FF7F0E'], ['Pared', '#2CA02C'], ['Techo', '#9467BD'], ['Sin clase', '#444']]
const CLS = ['Pared', 'Techo', 'Cúpula', 'Arco', 'Columna']
const OURS = [71.9, 68.0, 51.7, 42.5, 28.4]
const BASE = [61.0, 44.5, 30.6, 19.0, 13.3]
// mIoU por escenario de datos (sin la clase «otro»)
const SCEN = [['Escenario A', 35.9, 43.4], ['Escenario B', 35.9, 33.7], ['Escenario C', 48.4, 52.5], ['Escenario D', 48.4, 47.0]]
// IoU por clase (arco, columna, cúpula, pared, techo)
const HEAT = { 'Línea base': [.48, .23, .45, .72, .58], 'Nuestro modelo': [.42, .29, .43, .74, .65] }
const HCLS = ['Arco', 'Columna', 'Cúpula', 'Pared', 'Techo']
const GOLD = '#E8B04B', BLUE = '#4C7DFF'

function useSeen(threshold = 0.35) {
  const ref = useRef()
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect() } }, { threshold })
    io.observe(ref.current)
    return () => io.disconnect()
  }, [threshold])
  return [ref, seen]
}

function Count({ to, on, dec = 1 }) {
  const [v, setV] = useState(0)
  useEffect(() => {
    if (!on) return
    let raf, t0
    const step = (t) => { t0 ??= t; const k = Math.min(1, (t - t0) / 1200); setV(to * (1 - Math.pow(1 - k, 3))); if (k < 1) raf = requestAnimationFrame(step) }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [on, to])
  return <>{v.toFixed(dec).replace('.', ',')}</>
}

function Slider({ left, right, ll, rl, ratio }) {
  const [x, setX] = useState(50)
  const [ref, seen] = useSeen(.5)
  useEffect(() => {
    if (!seen) return
    let raf, t0
    const step = (t) => { t0 ??= t; const k = (t - t0) / 1800; setX(50 + Math.sin(k * Math.PI * 2) * 35 * (1 - Math.min(k, 1))); if (k < 1) raf = requestAnimationFrame(step); else setX(50) }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [seen])
  const img = { position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain', imageRendering: 'pixelated' }
  return (
    <div ref={ref} className="ps-slider" style={{ aspectRatio: ratio }}>
      <img src={right} alt={rl} style={img} />
      <img src={left} alt={ll} style={{ ...img, clipPath: `inset(0 ${100 - x}% 0 0)` }} />
      <span className="ps-tag" style={{ left: 10 }}>{ll}</span><span className="ps-tag" style={{ right: 10 }}>{rl}</span>
      <div className="ps-handle" style={{ left: `${x}%` }}><b>⇆</b></div>
      <input type="range" min="0" max="100" value={x} onChange={(e) => setX(+e.target.value)} aria-label={`Comparar ${ll} y ${rl}`} />
    </div>
  )
}

function Legend() {
  return <div className="ps-legend">{CLASSES.map(([n, c]) => <span key={n}><i style={{ background: c }} />{n}</span>)}</div>
}

function Chapel() {
  const [view, setView] = useState('lateral')
  const [cmp, setCmp] = useState('base')
  const other = cmp === 'base' ? ['base', 'Línea base'] : ['nuestro', 'Nuestro modelo']
  return (
    <div className="panel">
      <div className="row" style={{ gap: '.5rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
        {[['lateral', 'Vista lateral'], ['planta', 'Planta']].map(([k, l]) => <button key={k} className={'chip' + (view === k ? ' on' : '')} onClick={() => setView(k)}>{l}</button>)}
        <span style={{ width: 16 }} />
        {[['base', 'Real vs línea base'], ['nuestro', 'Real vs nuestro modelo']].map(([k, l]) => <button key={k} className={'chip' + (cmp === k ? ' on' : '')} onClick={() => setCmp(k)}>{l}</button>)}
      </div>
      <div className="grid-2" style={{ alignItems: 'center' }}>
        <Slider key={view + cmp} left={`${IMG}${view}-real.png`} right={`${IMG}${view}-${other[0]}.png`} ll="Etiqueta real" rl={other[1]} ratio="160/310" />
        <div>
          <div className="ps-trio">
            {[['real', 'Real', null], ['base', 'Línea base', 49.0], ['nuestro', 'Nuestro modelo', 52.5]].map(([k, l, m], i) => (
              <figure key={k} className="reveal" style={{ transitionDelay: `${i * .15}s` }}>
                <img src={`${IMG}${view}-${k}.png`} alt={l} />
                <figcaption>{l}{m && <small>mIoU {String(m).replace('.', ',')} %</small>}</figcaption>
              </figure>
            ))}
          </div>
          <Legend />
          <p className="small">Arrastra el divisor para pasar de la etiqueta real a la predicción. En la línea base la cúpula aparece como «sin clase» (gris); nuestro modelo la recupera.</p>
        </div>
      </div>
    </div>
  )
}

function Threshold() {
  const [ref, on] = useSeen()
  const W = 600, H = 300, y = (v) => 250 - v * 2.6, x = (i) => 70 + i * 115
  const path = (d) => d.map((v, i) => `${i ? 'L' : 'M'}${x(i)},${y(v)}`).join(' ')
  return (
    <div ref={ref} className="panel">
      <div className="label">IoU por clase · umbral de referencia 70 %</div>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%' }}>
        {[0, 20, 40, 60, 80, 100].map((v) => <g key={v}><line x1="40" x2="590" y1={y(v)} y2={y(v)} stroke="rgba(255,255,255,.07)" /><text x="32" y={y(v) + 4} fontSize="11" fill="#9AA5B8" textAnchor="end">{v}</text></g>)}
        <line x1="40" x2="590" y1={y(70)} y2={y(70)} stroke="#FF6B5E" strokeDasharray="6 5" className={'ps-draw' + (on ? ' on' : '')} />
        <text x="588" y={y(70) - 6} fontSize="11" fill="#FF6B5E" textAnchor="end">umbral 70 %</text>
        {[[BASE, BLUE, '6 5'], [OURS, GOLD, '']].map(([d, c, dash], k) => (
          <g key={k} style={{ opacity: on ? 1 : 0, transition: `opacity .6s ${k * .5}s` }}>
            <path d={path(d)} fill="none" stroke={c} strokeWidth="3" strokeDasharray={dash || 1200} strokeDashoffset={dash ? 0 : on ? 0 : 1200} style={{ transition: 'stroke-dashoffset 1.6s ease .5s' }} />
            {d.map((v, i) => <g key={i}><circle cx={x(i)} cy={y(v)} r="5" fill={c} /><text x={x(i)} y={y(v) - 11} fontSize="11.5" fill={c} textAnchor="middle" fontWeight="600">{String(v.toFixed(1)).replace('.', ',')}</text></g>)}
          </g>
        ))}
        {CLS.map((c, i) => <text key={c} x={x(i)} y="285" fontSize="12" fill="#C9D2E3" textAnchor="middle">{c}</text>)}
      </svg>
      <div className="row" style={{ fontSize: '.8rem', gap: '1rem' }}>
        <span><i className="ps-dot" style={{ background: GOLD }} />Nuestro modelo</span><span><i className="ps-dot" style={{ background: BLUE }} />Línea base</span>
      </div>
    </div>
  )
}

function Scenarios() {
  const [ref, on] = useSeen()
  const y = (v) => 240 - v * 3.2
  return (
    <div ref={ref} className="panel">
      <div className="label">mIoU por escenario de datos</div>
      <svg viewBox="0 0 600 280" style={{ width: '100%' }}>
        {[0, 20, 40, 60].map((v) => <g key={v}><line x1="40" x2="590" y1={y(v)} y2={y(v)} stroke="rgba(255,255,255,.07)" /><text x="32" y={y(v) + 4} fontSize="11" fill="#9AA5B8" textAnchor="end">{v}</text></g>)}
        {SCEN.map(([n, b, o], i) => {
          const x0 = 70 + i * 135
          return (
            <g key={n}>
              {[[b, BLUE], [o, GOLD]].map(([v, c], j) => (
                <g key={j}>
                  <rect x={x0 + j * 44} width="40" rx="4" fill={c} y={on ? y(v) : 240} height={on ? v * 3.2 : 0} style={{ transition: `all 1s cubic-bezier(.2,.7,.2,1) ${i * .15 + j * .1}s` }} />
                  <text x={x0 + j * 44 + 20} y={y(v) - 6} fontSize="11" fill={c} textAnchor="middle" style={{ opacity: on ? 1 : 0, transition: `opacity .4s ${.9 + i * .15}s` }}>{String(v).replace('.', ',')}</text>
                </g>
              ))}
              <text x={x0 + 42} y="262" fontSize="12" fill="#C9D2E3" textAnchor="middle">{n}</text>
            </g>
          )
        })}
      </svg>
      <p className="small">Nuestro modelo alcanza el mejor resultado global (52,5 %) en el escenario C.</p>
    </div>
  )
}

function Heat() {
  const [ref, on] = useSeen()
  const col = (v) => `hsl(${250 - v * 170}, 65%, ${22 + v * 38}%)`
  return (
    <div ref={ref} className="panel">
      <div className="label">Mapa de calor · IoU por clase</div>
      <div className="ps-heat" style={{ gridTemplateColumns: `130px repeat(${HCLS.length}, 1fr)` }}>
        <span />{HCLS.map((c) => <b key={c}>{c}</b>)}
        {Object.entries(HEAT).map(([k, row], r) => [
          <b key={k} style={{ textAlign: 'right' }}>{k}</b>,
          ...row.map((v, i) => {
            const better = row[i] > Object.values(HEAT)[1 - r][i]
            return <div key={k + i} className="cell" style={{ background: col(v), opacity: on ? 1 : 0, transform: on ? 'none' : 'scale(.6)', transitionDelay: `${(r * 5 + i) * .07}s`, outline: better ? '2px solid rgba(255,255,255,.7)' : 'none' }}>{v.toFixed(2).replace('.', ',')}</div>
          }),
        ])}
      </div>
      <p className="small" style={{ marginTop: '.8rem' }}>Recuadro blanco = mejor de los dos en esa clase. Nuestro modelo gana en columna, pared y techo.</p>
    </div>
  )
}

export default function PatrimonioStory() {
  const [ref, on] = useSeen(.3)
  return (
    <section className="ps"><div className="wrap">
      <div className="sec-head reveal"><h2>La historia en <em>resultados</em></h2><p>Escaneos láser reales de la Catedral de Lima. Baja para recorrerla.</p></div>

      <div className="ps-step reveal">
        <span className="ps-num">01</span>
        <div><h3>Millones de puntos, ninguna etiqueta</h3><p>Un escáner láser captura la geometría de la capilla. Coloreando cada punto por la orientación de su superficie ya se distinguen cúpulas, bóvedas y arcos.</p></div>
      </div>
      <div className="grid-2 ps-normals">
        {[['pl13', 'Capilla PL13'], ['pl7', 'Capilla PL7']].map(([k, l], i) => (
          <figure key={k} className="reveal" style={{ transitionDelay: `${i * .2}s` }}><img src={`${IMG}normales-${k}.png`} alt={`Orientación de superficies de ${l}`} /><figcaption>{l} · orientación de superficies</figcaption></figure>
        ))}
      </div>

      <div className="ps-step reveal">
        <span className="ps-num">02</span>
        <div><h3>Etiqueta real frente a predicción</h3><p>Compara la capilla anotada a mano con lo que reconoce cada modelo, en planta y en vista lateral.</p></div>
      </div>
      <div className="reveal"><Chapel /></div>

      <div className="ps-step reveal">
        <span className="ps-num">03</span>
        <div><h3>Dónde acierta y dónde falla</h3><p>Azul: punto bien clasificado. Rojo: error. Los fallos se concentran en franjas de la cúpula y en el borde de los arcos.</p></div>
      </div>
      <figure className="reveal ps-wide"><img src={`${IMG}aciertos.png`} alt="Aciertos (azul) y errores (rojo) en la capilla" /></figure>

      <div className="ps-step reveal">
        <span className="ps-num">04</span>
        <div><h3>Clase por clase</h3><p>Nuestro modelo supera a la línea base en las cinco clases. Pared pasa el umbral del 70 % y techo queda a dos puntos; la dificultad sigue al tamaño de cada clase en la escena.</p></div>
      </div>
      <div ref={ref} className="ps-kpis">
        {CLS.map((c, i) => (
          <div key={c} className="kpi reveal" style={{ transitionDelay: `${i * .1}s` }}>
            <b><Count to={OURS[i]} on={on} /> %</b><span>{c} <small>· base {String(BASE[i]).replace('.', ',')} %</small></span>
            <div className="ps-bar"><i style={{ width: on ? `${OURS[i]}%` : 0, transitionDelay: `${.3 + i * .1}s` }} /><em style={{ left: '70%' }} /></div>
          </div>
        ))}
      </div>
      <div className="reveal"><Threshold /></div>

      <div className="ps-step reveal">
        <span className="ps-num">05</span>
        <div><h3>Robusto en distintos escenarios</h3><p>Probamos cuatro combinaciones de datos de entrenamiento y evaluación, y miramos el detalle de cada clase.</p></div>
      </div>
      <div className="grid-2">
        <div className="reveal"><Scenarios /></div>
        <div className="reveal" style={{ transitionDelay: '.15s' }}><Heat /></div>
      </div>

      <div className="ps-step reveal">
        <span className="ps-num">06</span>
        <div><h3>Reconoce lo que nunca vio</h3><p>Parte de las clases no tenía ninguna etiqueta durante el entrenamiento: el modelo las descubre por sí solo a partir de la forma, y aun así las nombra correctamente en la capilla.</p></div>
      </div>
    </div></section>
  )
}
