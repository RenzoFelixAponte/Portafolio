import { useEffect, useMemo, useRef, useState } from 'react'

const CLASSES = [['arco', '#D62728'], ['columna', '#1F77B4'], ['cúpula', '#FF7F0E'], ['pared', '#2CA02C'], ['techo', '#9467BD'], ['sin clase', '#555']]
const MODELS = { real: ['Etiqueta real', 0, 100], base: ['Baseline', 0.55, 32.1], m2: ['M2 · HyperNCD', 0.38, 49.0], ours: ['Nuestro (M3)', 0.22, 52.5] }

function makeChapel() {
  const pts = []
  const R = () => Math.random()
  for (let i = 0; i < 2600; i++) { const a = R() * Math.PI * 2, b = R() * Math.PI / 2; pts.push([Math.cos(a) * Math.cos(b) * 1.1, 1.4 + Math.sin(b) * 1.1, Math.sin(a) * Math.cos(b) * 1.1, 2]) }
  for (let i = 0; i < 300; i++) { const a = R() * Math.PI * 2; pts.push([Math.cos(a) * .25, 2.5 + R() * .5, Math.sin(a) * .25, 2]) }
  for (let i = 0; i < 1800; i++) { const x = (R() - .5) * 3, z = (R() - .5) * 5; pts.push([x, 1.35, z, 4]) }
  for (let i = 0; i < 2600; i++) { const s = R() < .5 ? -1.5 : 1.5; pts.push([s, R() * 1.35, (R() - .5) * 5, 3]) }
  for (let i = 0; i < 900; i++) { const a = R() * Math.PI; pts.push([Math.cos(a) * .7, .6 + Math.sin(a) * .7, 2.5, 0]); pts.push([Math.cos(a) * .7, .6 + Math.sin(a) * .7, -2.5, 0]) }
  for (let i = 0; i < 900; i++) { const cx = [-1.1, 1.1][i % 2], cz = [-1.6, 0, 1.6][i % 3], a = R() * Math.PI * 2; pts.push([cx + Math.cos(a) * .12, R() * 1.35, cz + Math.sin(a) * .12, 1]) }
  return pts
}

function Cloud() {
  const ref = useRef()
  const pts = useMemo(makeChapel, [])
  const [model, setModel] = useState('ours')
  const rot = useRef({ y: .7, x: .35, drag: null, auto: true })
  const labels = useMemo(() => {
    const err = MODELS[model][1]
    return pts.map((p, i) => {
      const r = Math.sin(i * 12.9898) * 43758.5453 % 1
      const rr = Math.abs(r)
      // los errores se concentran en zonas (como en el baseline: bloques de vóxeles)
      const block = Math.abs(Math.sin(Math.floor(p[0] * 3) * 7 + Math.floor(p[1] * 3) * 13 + Math.floor(p[2] * 3) * 3))
      if (block < err && rr < .85) return model === 'm2' && p[3] === 2 && p[1] < 2 ? 5 : (p[3] + 1 + Math.floor(rr * 4)) % 5
      return p[3]
    })
  }, [model, pts])

  useEffect(() => {
    const c = ref.current, ctx = c.getContext('2d')
    let raf
    const draw = () => {
      const w = c.width = c.clientWidth * devicePixelRatio, h = c.height = c.clientHeight * devicePixelRatio
      ctx.fillStyle = '#F5F1E8'; ctx.fillRect(0, 0, w, h)
      const r = rot.current
      if (r.auto && !r.drag) r.y += .004
      const cy = Math.cos(r.y), sy = Math.sin(r.y), cx = Math.cos(r.x), sx = Math.sin(r.x)
      const s = Math.min(w, h) / 6.2
      const proj = pts.map((p, i) => {
        let x = p[0] * cy - p[2] * sy, z = p[0] * sy + p[2] * cy, y = p[1] - 1.3
        const y2 = y * cx - z * sx, z2 = y * sx + z * cx
        return [w / 2 + x * s, h / 2 - y2 * s, z2, i]
      }).sort((a, b) => a[2] - b[2])
      for (const [x, y, z, i] of proj) {
        ctx.fillStyle = CLASSES[labels[i]][1]
        ctx.globalAlpha = .55 + (z + 3) / 12
        ctx.fillRect(x, y, 2.2 * devicePixelRatio, 2.2 * devicePixelRatio)
      }
      ctx.globalAlpha = 1
      raf = requestAnimationFrame(draw)
    }
    draw()
    return () => cancelAnimationFrame(raf)
  }, [labels, pts])

  const down = (e) => { rot.current.drag = [e.clientX, e.clientY]; rot.current.auto = false }
  const move = (e) => { const r = rot.current; if (!r.drag) return; r.y += (e.clientX - r.drag[0]) * .01; r.x = Math.max(-.2, Math.min(1.2, r.x + (e.clientY - r.drag[1]) * .01)); r.drag = [e.clientX, e.clientY] }
  const up = () => { rot.current.drag = null }

  return (
    <div className="grid-3-1">
      <div className="panel" style={{ padding: 0, overflow: 'hidden', position: 'relative' }}>
        <canvas ref={ref} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerLeave={up} style={{ width: '100%', height: 420, display: 'block', cursor: 'grab', touchAction: 'none' }} />
        <div className="mono" style={{ position: 'absolute', bottom: 12, left: 14, color: 'var(--muted)' }}>arrastra para rotar · {pts.length.toLocaleString('es-PE')} puntos</div>
      </div>
      <div className="panel">
        <div className="label">Ver predicción de</div>
        <div style={{ display: 'grid', gap: '.45rem', marginBottom: '1.4rem' }}>
          {Object.entries(MODELS).map(([k, [n, , m]]) => (
            <button key={k} className={'chip' + (model === k ? ' on' : '')} onClick={() => setModel(k)} style={{ justifyContent: 'space-between', display: 'flex' }}>
              <span>{n}</span><span className="mono">{k === 'real' ? '—' : `mIoU ${m}`}</span>
            </button>
          ))}
        </div>
        <div className="label">Clases</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '.4rem', fontSize: '.85rem' }}>
          {CLASSES.map(([n, c]) => <span key={n} style={{ display: 'flex', alignItems: 'center', gap: '.5rem' }}><i style={{ width: 10, height: 10, borderRadius: '50%', background: c }} />{n}</span>)}
        </div>
        <p className="small" style={{ marginTop: '1.2rem' }}>Réplica simplificada de una capilla. Los resultados mIoU son los reales de la tesis sobre la Catedral de Lima.</p>
      </div>
    </div>
  )
}

function Compare() {
  const [x, setX] = useState(50)
  const half = (side) => ({ backgroundImage: 'url(/img/pfc-cualitativa.png)', backgroundSize: '200% auto', backgroundPosition: side === 'l' ? '0% 50%' : '100% 50%', backgroundRepeat: 'no-repeat', position: 'absolute', inset: 0 })
  return (
    <div style={{ position: 'relative', aspectRatio: '1090/1460', maxHeight: 620, margin: '0 auto', borderRadius: 12, overflow: 'hidden', background: '#fff', userSelect: 'none' }}>
      <div style={half('r')} />
      <div style={{ ...half('l'), clipPath: `inset(0 ${100 - x}% 0 0)` }} />
      <div style={{ position: 'absolute', top: 0, bottom: 0, left: `${x}%`, width: 2, background: 'var(--gold)' }}>
        <div style={{ position: 'absolute', top: '50%', left: -19, width: 40, height: 40, borderRadius: '50%', background: 'var(--gold)', color: 'var(--navy)', display: 'grid', placeItems: 'center', transform: 'translateY(-50%)', fontWeight: 700 }}>⇆</div>
      </div>
      <input type="range" min="0" max="100" value={x} onChange={(e) => setX(+e.target.value)} aria-label="Comparar baseline y nuestro modelo" style={{ position: 'absolute', inset: 0, opacity: 0, cursor: 'ew-resize', height: '100%' }} />
    </div>
  )
}

const STEPS = [
  ['M1', 'Preprocesamiento', '/img/pfc-m1b.png', 'Limpieza de ruido (SOR), voxelizado a 5 cm y cálculo de normales sobre la nube cruda.'],
  ['M2', 'HyperNCD', '/img/pfc-modulos.png', 'Descriptores semánticos de 96 dimensiones; descubre clases nuevas sin etiquetas.'],
  ['M3', 'Sonata', '/img/pfc-cualitativa.png', 'Encoder auto-supervisado de 1.088 dimensiones que mejora la cúpula y los techos.'],
  ['M4', 'Hipergrafo', '/img/pfc-m4.png', 'Regiones conectadas por hiperaristas y asignación óptima con Sinkhorn.'],
]
function Modules() {
  const [i, setI] = useState(0)
  return (
    <div className="grid-3-1">
      <div className="panel light" style={{ display: 'grid', placeItems: 'center', minHeight: 360 }}><img key={i} src={STEPS[i][2]} alt={STEPS[i][1]} style={{ maxHeight: 420, animation: 'fade .5s' }} /></div>
      <div className="panel">
        {STEPS.map(([m, n, , d], k) => (
          <button key={m} onClick={() => setI(k)} style={{ display: 'block', textAlign: 'left', width: '100%', padding: '1rem', borderRadius: 10, marginBottom: '.4rem', background: i === k ? 'rgba(47,91,234,.18)' : 'transparent', border: '1px solid ' + (i === k ? 'var(--blue-soft)' : 'rgba(245,241,232,.08)') }}>
            <span className="mono gold">{m}</span> <b style={{ fontWeight: 500 }}>{n}</b>
            {i === k && <div className="small" style={{ marginTop: '.3rem' }}>{d}</div>}
          </button>
        ))}
      </div>
    </div>
  )
}

export default function Sonata() {
  return (
    <>
      <div className="demo-block"><h3>1. Explora la nube de puntos en 3D</h3><p>Gira la capilla y cambia de modelo para ver cómo mejora la segmentación de cada parte.</p><Cloud /></div>
      <div className="demo-block"><h3>2. Antes y después en la Catedral de Lima</h3><p>Desliza para comparar el baseline (mIoU 32,1 %) con mi modelo (mIoU 52,5 %). Verde: correcto · rojo: error.</p><Compare /></div>
      <div className="demo-block" style={{ marginBottom: 0 }}><h3>3. Los cuatro módulos</h3><p>Resultados reales de cada etapa de la tesis.</p><Modules /></div>
    </>
  )
}
