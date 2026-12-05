import { useEffect, useMemo, useState } from 'react'
import katex from 'katex'
import 'katex/dist/katex.min.css'
import { Cloud, Compare } from './Sonata.jsx'

const T = (s) => <span dangerouslySetInnerHTML={{ __html: katex.renderToString(s, { throwOnError: false, displayMode: true }) }} />
const img = (f) => `/img/tesis/${f}.png`

/* ---------- contenido de cada bloque (del póster y la tesis) ---------- */
const INFO = {
  m1: {
    tag: 'Módulo 1', name: 'Preprocesamiento', sub: 'levantamiento TLS',
    one: 'Limpia el escaneo láser y lo deja en 9 columnas por punto.',
    f: ["x'_i = x_i - c", '\\bar d_i \\le \\mu + \\lambda\\sigma', '\\bar x_v = \\tfrac{1}{|v|}\\textstyle\\sum_{i\\in v} x_i', 'S=[x,y,z,R,G,B,n_x,n_y,n_z]'],
    stats: [['5 cm', 'vóxel'], ['SOR', 'filtro de ruido'], ['9', 'columnas']],
    figs: [['m1_paso1_carga', 'Nube cruda cargada'], ['m1_paso3_sor', 'Ruido eliminado (SOR)'], ['m1_paso4_voxel_completo', 'Voxelizado a 5 cm'], ['m1_paso5_normales', 'Normales por punto']],
  },
  m2: {
    tag: 'Módulo 2', name: 'Semántica', sub: 'HyperNCD',
    one: 'Red 3D que aprende 96 rasgos por punto y descubre clases sin etiquetas.',
    f: ['f_{sem}(x^i)=U_\\theta(\\mathcal V)_{v_i}\\in\\mathbb R^{96}', 'z_{i,k}=\\frac{\\langle f_{sem}(x^i),w_k\\rangle}{\\|f_{sem}(x^i)\\|\\,\\|w_k\\|}'],
    stats: [['96', 'dimensiones'], ['+12,5', 'pts al entrenar con ArCH'], ['48,4 %', 'mIoU M2 ArCH']],
    figs: [['arq_hyperncd_paper', 'Arquitectura HyperNCD (CVPR 2026)'], ['m2_cabeza_x_clase', 'Qué cabeza aprende cada clase'], ['m2_dominio_capilla', 'Cambio de dominio en la capilla']],
  },
  m3: {
    tag: 'Módulo 3', name: 'Encoder', sub: 'Sonata ❄ congelado',
    one: 'Modelo auto-supervisado que entrega 1.088 rasgos por punto sin entrenarlo.',
    f: ['f_{ssl}(x^i)=[h^{(3)};h^{(4)};h^{(5)}]_{inv(i)}\\in\\mathbb R^{1088}', '\\hat y_i=\\arg\\max\\big(W^{\\top} f_{ssl}(x^i)+b\\big)'],
    stats: [['1.088', 'dimensiones'], ['80,5 %', 'IoU cúpula'], ['68–80 s', 'en CPU']],
    figs: [['arq_sonata_paper', 'Arquitectura Sonata (CVPR 2025)'], ['visor_pl13_descriptores_m3', 'Descriptores de Sonata en la escena'], ['sonata_adaptado_m3', 'Sonata original vs adaptado']],
  },
  o1: {
    tag: 'Fusión · ①', name: 'Concatenación', sub: 'HyperNCD + Sonata',
    one: 'Une los dos descriptores en uno solo y lo promedia por región de 0,75 m.',
    f: ['F_i=[\\,f_{sem}\\,;\\,f_{ssl}\\,]', 'F^{(r)}=\\tfrac{1}{|r|}\\textstyle\\sum_{i\\in r}F_i'],
    stats: [['96 + 1.088', '= 1.184 dims'], ['0,75 m', 'regiones'], ['39', 'variantes probadas']],
    figs: [['m4_paso2_regiones', 'Regiones de 0,75 m']],
  },
  o2: {
    tag: 'Fusión · ②', name: 'Afinidad', sub: 'entre regiones',
    one: 'Mide qué tan parecidas son dos regiones por forma y por significado.',
    f: ['S_b=\\alpha S_g+(1-\\alpha)S_s'],
    stats: [['S_g', 'geometría'], ['S_s', 'semántica'], ['α', 'balance']],
    figs: [['m4_paso3_afinidad', 'Matriz de afinidad entre regiones']],
  },
  o3: {
    tag: 'Fusión · ③', name: 'Hiperaristas', sub: 'hipergrafo 𝓗',
    one: 'Cada región se refuerza con sus M vecinas más afines.',
    f: ['\\hat F^{(r)}=\\textstyle\\sum_{j\\in\\mathcal N_M(r)}\\tilde S_{rj}F^{(j)}'],
    stats: [['M', 'vecinos'], ['1 → muchos', 'hiperarista'], ['suaviza', 'el ruido']],
    figs: [['m4_paso4_hiperarista', 'Hiperaristas sobre la escena']],
  },
  o4: {
    tag: 'Fusión · ④', name: 'Prototipos', sub: 'Sinkhorn',
    one: 'Agrupa los puntos en clases con tamaños equilibrados.',
    f: ['P_k=\\frac{\\sum_i s_{i,k}F_i}{\\sum_i s_{i,k}}', 'u\\leftarrow\\frac{1/B}{Qv},\\; v\\leftarrow\\Big(\\frac{1/|\\mathcal C_n|}{Q^{\\top}u}\\Big)^{\\frac{\\gamma}{\\gamma+\\epsilon_{sk}}}'],
    stats: [['K = 8', 'prototipos'], ['10', 'semillas'], ['52,5 %', 'mIoU']],
    figs: [['m4_paso5_escena', 'Pseudo-etiquetas sobre la escena'], ['m4_semillas', 'Estabilidad en 10 semillas']],
  },
  m5: {
    tag: 'Módulo 5', name: 'Salida', sub: 'evaluación',
    one: 'Mide cada clase y compara los cuatro modelos.',
    f: ['\\mathrm{IoU}_c=\\frac{TP_c}{TP_c+FP_c+FN_c}', '\\mathrm{mIoU}=\\tfrac{1}{|\\mathcal S|}\\textstyle\\sum_{c}\\mathrm{IoU}_c'],
    stats: [['5', 'clases'], ['71,9 %', 'IoU pared'], ['ρ = 0,90', 'dificultad vs tamaño']],
    figs: [['escena_m1_m4', 'La capilla con cada modelo'], ['m4_iou_por_clase', 'IoU por clase']],
  },
}
const ORDER = ['m1', 'm2', 'm3', 'o1', 'o2', 'o3', 'o4', 'm5']

/* ---------- mini-ilustraciones de cada bloque ---------- */
function Mini({ k, on }) {
  const c = on ? '#E8B04B' : '#7E9CFF'
  if (k === 'm1' || k === 'm5') return (
    <svg viewBox="0 0 60 40" width="60" height="40">{Array.from({ length: 60 }).map((_, i) => <circle key={i} cx={8 + ((i * 37) % 44)} cy={6 + ((i * 53) % 28)} r="1.2" fill={c} opacity={.4 + (i % 5) / 8}>{on && <animate attributeName="opacity" values=".2;1;.2" dur={`${1 + (i % 4) / 3}s`} repeatCount="indefinite" />}</circle>)}<rect x="4" y="3" width="52" height="34" rx="4" fill="none" stroke={c} strokeOpacity=".5" /></svg>
  )
  if (k === 'm2') return (
    <svg viewBox="0 0 80 36" width="80" height="36">{[30, 24, 16, 10, 16, 24, 30].map((h, i) => <rect key={i} x={4 + i * 11} y={18 - h / 2} width="7" height={h} rx="3" fill={c} opacity=".75"><>{on && <animate attributeName="height" values={`${h};${h * .6};${h}`} dur="1.2s" begin={`${i * .12}s`} repeatCount="indefinite" />}</></rect>)}</svg>
  )
  if (k === 'm3') return (
    <svg viewBox="0 0 80 36" width="80" height="36">{[18, 26, 34, 42].map((w, i) => <rect key={i} x="4" y={4 + i * 8} width={w} height="6" rx="2" fill={c} opacity=".75" />)}<text x="62" y="25" fontSize="18" fill="#9FD3FF">❄</text></svg>
  )
  if (k === 'o1') return (
    <svg viewBox="0 0 120 20" width="120" height="20"><rect x="2" y="4" width="18" height="12" rx="6" fill="#4C7DFF" /><text x="11" y="13.5" fontSize="7" textAnchor="middle" fill="#fff">96</text><rect x="22" y="4" width="96" height="12" rx="6" fill={c} opacity=".85"><>{on && <animate attributeName="width" values="0;96" dur="1.2s" repeatCount="indefinite" />}</></rect><text x="70" y="13.5" fontSize="7" textAnchor="middle" fill="#0A1426">1088</text></svg>
  )
  if (k === 'o2') return (
    <svg viewBox="0 0 80 34" width="80" height="34"><ellipse cx="32" cy="17" rx="24" ry="11" fill={c} opacity=".25" stroke={c} /><ellipse cx="48" cy="19" rx="22" ry="10" fill="#4C7DFF" opacity=".25" stroke="#4C7DFF"><>{on && <animate attributeName="cx" values="56;44;56" dur="1.6s" repeatCount="indefinite" />}</></ellipse></svg>
  )
  if (k === 'o3') return (
    <svg viewBox="0 0 80 34" width="80" height="34">{[[12, 8], [40, 26], [66, 10], [24, 28]].map(([x, y], i) => <g key={i}><line x1="40" y1="16" x2={x} y2={y} stroke={c} strokeOpacity=".6" /><circle cx={x} cy={y} r="3" fill={c} /></g>)}<circle cx="40" cy="16" r="5" fill="#fff" stroke={c} strokeWidth="2">{on && <animate attributeName="r" values="4;7;4" dur="1.2s" repeatCount="indefinite" />}</circle></svg>
  )
  return (
    <svg viewBox="0 0 80 34" width="80" height="34">{[[18, 17, '#D62728'], [40, 12, '#FF7F0E'], [62, 20, '#2CA02C']].map(([x, y, col], g) => Array.from({ length: 7 }).map((_, i) => <circle key={g + '-' + i} cx={x + Math.cos(i) * 6} cy={y + Math.sin(i * 2) * 6} r="1.8" fill={col}>{on && <animate attributeName="cx" values={`${x + Math.cos(i) * 12};${x + Math.cos(i) * 5}`} dur="1.4s" repeatCount="indefinite" />}</circle>))}</svg>
  )
}

/* ---------- diagrama de arquitectura ---------- */
const BOX = { m1: [20, 160, 220, 190], m2: [330, 20, 250, 175], m3: [330, 335, 250, 155], m5: [20, 430, 220, 150] }
const OPS = ['o1', 'o2', 'o3', 'o4']
const M4 = [680, 20, 300, 560]
const ARROWS = [
  ['in', 'M130 70 L130 160', 'nube .LAS', [130, 60], ['m1']],
  ['a1', 'M240 215 C 290 215, 290 108, 330 108', '(x, y, z)', [262, 150], ['m1', 'm2']],
  ['a2', 'M240 300 C 290 300, 290 412, 330 412', 'S · 9 col.', [262, 375], ['m1', 'm3']],
  ['a3', 'M580 108 C 630 108, 630 140, 680 140', 'f_sem · 96', [630, 96], ['m2', 'o1']],
  ['a4', 'M580 412 C 640 412, 640 140, 680 150', 'f_ssl · 1088', [640, 330], ['m3', 'o1']],
  ['a5', 'M830 580 L830 612 L130 612 L130 580', 'ŷ etiquetas', [480, 604], ['o4', 'm5']],
]

function Architecture({ sel, setSel, running }) {
  return (
    <div style={{ overflowX: 'auto' }}>
      <div style={{ position: 'relative', minWidth: 760, aspectRatio: '1000 / 630' }}>
        <svg viewBox="0 0 1000 630" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
          <defs><filter id="tg"><feGaussianBlur stdDeviation="3" /><feMerge><feMergeNode /><feMergeNode in="SourceGraphic" /></feMerge></filter>
            <marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#7E9CFF" /></marker></defs>
          {ARROWS.map(([id, d, lab, [lx, ly], ends]) => {
            const on = ends.includes(sel)
            return (
              <g key={id}>
                <path id={`ta-${id}`} d={d} fill="none" stroke={on ? '#E8B04B' : '#3A5583'} strokeWidth={on ? 2.4 : 1.6} markerEnd="url(#ah)" style={{ transition: '.4s' }} />
                {(on || running) && [0, .5, 1].map((b) => <circle key={b} r="4" fill={on ? '#E8B04B' : '#7E9CFF'} filter="url(#tg)"><animateMotion dur="1.5s" begin={`${b}s`} repeatCount="indefinite"><mpath href={`#ta-${id}`} /></animateMotion></circle>)}
                <text x={lx} y={ly} textAnchor="middle" fontSize="12" fontFamily="JetBrains Mono" fill={on ? '#E8B04B' : '#9AA5B8'}>{lab}</text>
              </g>
            )
          })}
          {[0, 1, 2].map((i) => <path key={i} d={`M830 ${165 + i * 130} L830 ${185 + i * 130}`} stroke={OPS.slice(i, i + 2).includes(sel) ? '#E8B04B' : '#3A5583'} strokeWidth="2" markerEnd="url(#ah)" />)}
        </svg>

        {Object.entries(BOX).map(([k, [x, y, w, h]]) => <Card key={k} k={k} x={x} y={y} w={w} h={h} sel={sel} setSel={setSel} />)}

        <div style={{ position: 'absolute', left: `${M4[0] / 10}%`, top: `${(M4[1] / 630) * 100}%`, width: `${M4[2] / 10}%`, height: `${(M4[3] / 630) * 100}%`, border: '1px solid rgba(126,156,255,.35)', borderRadius: 14, background: 'rgba(76,125,255,.05)' }}>
          <div style={{ background: '#0E2A55', color: '#fff', textAlign: 'center', padding: '.35rem', borderRadius: '13px 13px 0 0', fontSize: '.8rem', fontWeight: 600, letterSpacing: '.06em' }}>MÓDULO 4 · FUSIÓN</div>
          <div style={{ display: 'grid', gap: 10, padding: 10 }}>
            {OPS.map((k) => {
              const on = sel === k
              return (
                <button key={k} onClick={() => setSel(k)} style={{ textAlign: 'left', padding: '.6rem .8rem', borderRadius: 10, height: 112, border: `1.5px solid ${on ? '#E8B04B' : 'rgba(126,156,255,.25)'}`, background: on ? 'rgba(232,176,75,.1)' : '#0A1426', boxShadow: on ? '0 0 24px rgba(232,176,75,.25)' : 'none', transition: '.3s', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div><b style={{ fontWeight: 600, fontSize: '.9rem' }}>{INFO[k].tag.split('· ')[1]} {INFO[k].name}</b><div style={{ fontSize: '.72rem', color: '#9AA5B8' }}>{INFO[k].sub}</div></div>
                  <Mini k={k} on={on} />
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}

function Card({ k, x, y, w, h, sel, setSel }) {
  const on = sel === k, inf = INFO[k]
  return (
    <button onClick={() => setSel(k)} style={{ position: 'absolute', left: `${x / 10}%`, top: `${(y / 630) * 100}%`, width: `${w / 10}%`, height: `${(h / 630) * 100}%`, borderRadius: 14, overflow: 'hidden', border: `1.5px solid ${on ? '#E8B04B' : 'rgba(126,156,255,.35)'}`, background: on ? 'rgba(232,176,75,.08)' : '#0A1426', boxShadow: on ? '0 0 30px rgba(232,176,75,.25)' : 'none', transition: '.3s', display: 'flex', flexDirection: 'column', textAlign: 'center' }}>
      <div style={{ background: on ? '#E8B04B' : '#0E2A55', color: on ? '#0A1426' : '#fff', padding: '.35rem', fontSize: '.78rem', fontWeight: 700, letterSpacing: '.06em', transition: '.3s' }}>{inf.tag.toUpperCase()} · {inf.name.toUpperCase()}</div>
      <div style={{ flex: 1, display: 'grid', placeItems: 'center', padding: '.4rem' }}>
        <div style={{ color: '#7E9CFF', fontStyle: 'italic', fontWeight: 600, fontSize: '.9rem' }}>{inf.sub}</div>
        <Mini k={k} on={on} />
        <div style={{ fontSize: '.72rem', color: '#9AA5B8' }}>clic para abrir</div>
      </div>
    </button>
  )
}

function Detail({ k }) {
  const inf = INFO[k]
  const [f, setF] = useState(0)
  useEffect(() => setF(0), [k])
  const fig = inf.figs[Math.min(f, inf.figs.length - 1)]
  return (
    <div key={k} className="grid-3-1" style={{ marginTop: '1.5rem', animation: 'fade .5s' }}>
      <div className="panel light" style={{ padding: '1rem' }}>
        <div style={{ display: 'grid', placeItems: 'center', minHeight: 300, background: '#fff', borderRadius: 10 }}>
          <img key={fig[0]} src={img(fig[0])} alt={fig[1]} style={{ maxHeight: 380, animation: 'fade .5s' }} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '.8rem', gap: '1rem', flexWrap: 'wrap' }}>
          <span className="mono" style={{ color: 'var(--muted)' }}>{fig[1]}</span>
          {inf.figs.length > 1 && <div className="row" style={{ gap: '.3rem' }}>{inf.figs.map((x, i) => <button key={x[0]} onClick={() => setF(i)} className={'chip' + (i === f ? ' on' : '')} style={{ padding: '.25rem .7rem' }}>{i + 1}</button>)}</div>}
        </div>
      </div>
      <div className="panel">
        <div className="label">{inf.tag} · {inf.sub}</div>
        <h3 style={{ fontSize: '1.9rem', marginBottom: '.4rem' }}>{inf.name}</h3>
        <p className="small" style={{ marginBottom: '1rem' }}>{inf.one}</p>
        <div className="tex">{inf.f.map((x) => <div key={x}>{T(x)}</div>)}</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '.5rem', marginTop: '1rem' }}>
          {inf.stats.map(([v, l]) => <div key={l} style={{ padding: '.6rem', borderRadius: 8, background: 'rgba(245,241,232,.05)' }}><b style={{ fontFamily: 'Fraunces', fontWeight: 400, fontSize: '1.15rem', color: 'var(--gold)' }}>{v}</b><div style={{ fontSize: '.7rem', color: 'var(--mute-d)' }}>{l}</div></div>)}
        </div>
      </div>
    </div>
  )
}

function Pipeline() {
  const [sel, setSel] = useState('m1')
  const [run, setRun] = useState(false)
  useEffect(() => {
    if (!run) return
    const t = setInterval(() => setSel((s) => { const i = ORDER.indexOf(s); if (i === ORDER.length - 1) { setRun(false); return s } return ORDER[i + 1] }), 2200)
    return () => clearInterval(t)
  }, [run])
  return (
    <>
      <div className="row" style={{ marginBottom: '1rem', alignItems: 'center' }}>
        <button className="btn btn-light" onClick={() => { if (!run) setSel('m1'); setRun(!run) }} style={{ padding: '.6rem 1.3rem' }}>{run ? '❚❚ Pausa' : '▶ Recorrer el sistema'}</button>
        <div className="row" style={{ gap: '.3rem' }}>{ORDER.map((k) => <i key={k} onClick={() => setSel(k)} style={{ cursor: 'pointer', width: 28, height: 4, borderRadius: 2, background: ORDER.indexOf(k) <= ORDER.indexOf(sel) ? 'var(--gold)' : 'rgba(245,241,232,.15)', transition: '.3s' }} />)}</div>
      </div>
      <Architecture sel={sel} setSel={(k) => { setRun(false); setSel(k) }} running={run} />
      <Detail k={sel} />
    </>
  )
}

/* ---------- resultados reales del póster ---------- */
const SEEDS = [['M2 SemPOSS', 35.9, .6], ['M2 ArCH', 48.4, 1.1], ['M3 Sonata orig.', 45.4, 8.5], ['M3 Sonata adap.', 34.3, 1.7], ['M4 base', 51.4, 1.7], ['M4 híbrido', 52.5, 2.5]]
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
      <p className="small">La fusión baja la variación de Sonata de ±8,5 a ±2,5.</p>
    </div>
  )
}

const CLS = ['Pared', 'Techo', 'Cúpula', 'Arco', 'Columna']
const THR = { 'M4 · ArCH + Sonata orig.': [71.9, 68.0, 51.7, 42.5, 28.4], 'M4 · SemPOSS + Sonata adap.': [61.0, 44.5, 30.6, 19.0, 13.3] }
const PROBE = { 'Sonda lineal sobre Sonata': [91.2, 89.0, 89.5, 70.8, 66.4], 'M4 (sin entrenar)': [74.2, 65.1, 43.0, 42.3, 28.6] }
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
      <div className="demo-block"><h3>1. Arquitectura del sistema · haz clic en cada bloque</h3><Pipeline /></div>
      <div className="demo-block"><h3>2. Gira la capilla y compara modelos</h3><Cloud /></div>
      <div className="demo-block">
        <h3>3. Resultados reales</h3>
        <div className="grid-2" style={{ marginBottom: '1.5rem' }}>
          <Seeds />
          <ClassBars title="IoU por clase vs umbral" data={THR} line={70} note="Pared supera el 70 %; la dificultad sigue al tamaño de cada clase (ρ = +0,90)." />
        </div>
        <ClassBars title="Lo que Sonata sabe vs lo que M4 aprovecha" data={PROBE} note="Sonata sí separa las clases (sonda lineal hasta 91 %): la siguiente fase es una fusión entrenada." />
      </div>
      <div className="demo-block" style={{ marginBottom: 0 }}><h3>4. Baseline vs nuestro modelo en la Catedral</h3><Compare /></div>
    </>
  )
}
