import { useEffect, useMemo, useState } from 'react'

/* ---------- 1. Búsqueda híbrida: texto + trigramas + vectores → RRF ---------- */
const PRODS = [
  { n: 'Licuadora Oster 600 W', t: 'Ferretería Lima', p: 189, sem: ['licuadora', 'batidora', 'cocina'] },
  { n: 'Licuadora Oster vaso vidrio', t: 'Ferretería Lima', p: 229, sem: ['licuadora', 'batidora', 'cocina'] },
  { n: 'Tacos al pastor x3', t: 'Doña Pepa', p: 16, sem: ['tacos', 'mexicana', 'antojito', 'comida'] },
  { n: 'Tacos al pastor x4', t: 'Sabor Express', p: 20, sem: ['tacos', 'mexicana', 'antojito', 'comida'] },
  { n: 'Empanadas de carne x3', t: 'Sabor Express', p: 12, sem: ['empanada', 'antojito', 'comida', 'horno'] },
  { n: 'Alitas picantes x6', t: 'Sabor Express', p: 18, sem: ['pollo', 'antojito', 'comida', 'picante'] },
  { n: 'Pie de limón', t: 'Doña Pepa', p: 40.5, sem: ['postre', 'dulce', 'torta'] },
  { n: 'Brazo gitano de fresa', t: 'Doña Pepa', p: 28, sem: ['postre', 'dulce', 'torta'] },
]
const SYN = { barato: [], algo: [], dulce: ['postre', 'dulce'], antojo: ['antojito'], mexicano: ['mexicana', 'tacos'], comer: ['comida'], postre: ['postre'], licuar: ['licuadora'], picante: ['picante'] }
const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
const tri = (w) => { const s = `  ${w} `; const o = new Set(); for (let i = 0; i < s.length - 2; i++) o.add(s.slice(i, i + 3)); return o }
const sim = (a, b) => { const A = tri(a), B = tri(b); let k = 0; A.forEach((x) => B.has(x) && k++); return k / (A.size + B.size - k) }

function search(q) {
  const qw = norm(q).split(/\W+/).filter((w) => w.length > 2)
  const rank = (score) => PRODS.map((p, i) => ({ i, s: score(p) })).filter((x) => x.s > 0).sort((a, b) => b.s - a.s).map((x) => x.i)
  const words = (p) => norm(p.n).split(/\W+/)
  const fts = rank((p) => qw.filter((w) => words(p).includes(w)).length)
  const trig = rank((p) => { let t = 0; qw.forEach((w) => { const m = Math.max(...words(p).map((x) => sim(w, x))); if (m > 0.3) t += m }); return t })
  const concepts = qw.flatMap((w) => SYN[w] ?? [Object.keys(SYN).find((k) => sim(w, k) > 0.45) ? SYN[Object.keys(SYN).find((k) => sim(w, k) > 0.45)] : [], ...PRODS.flatMap((p) => p.sem).filter((c) => sim(w, c) > 0.4)].flat())
  const vec = rank((p) => p.sem.filter((c) => concepts.includes(c)).length)
  const K = 60, rrf = {}
  ;[fts, trig, vec].forEach((l) => l.forEach((i, r) => { rrf[i] = (rrf[i] || 0) + 1 / (K + r + 1) }))
  const fused = Object.entries(rrf).sort((a, b) => b[1] - a[1]).map(([i, s]) => ({ i: +i, s }))
  return { fts, trig, vec, fused }
}

function HybridSearch() {
  const EX = ['lisuadora oster', 'algo dulce', 'tacoz', 'antojo picante']
  const [q, setQ] = useState(EX[0])
  const r = useMemo(() => search(q), [q])
  const Col = ({ h, sub, list, color }) => (
    <div className="panel" style={{ padding: '1rem' }}>
      <div className="label" style={{ color }}>{h}</div>
      <div className="mono" style={{ fontSize: '.72rem', color: 'var(--mute-d)', marginBottom: '.6rem' }}>{sub}</div>
      {list.length ? list.slice(0, 4).map((i, k) => <div key={i} style={{ fontSize: '.85rem', padding: '.3rem 0', borderTop: k ? '1px solid #ffffff14' : 0 }}><span className="mono" style={{ color }}>{k + 1}</span> {PRODS[i].n}</div>)
        : <div style={{ fontSize: '.85rem', color: 'var(--mute-d)' }}>sin resultados</div>}
    </div>
  )
  return (
    <div className="demo-block">
      <h3>Búsqueda híbrida: tres buscadores votan</h3>
      <div style={{ display: 'flex', gap: '.5rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
        <input className="inp" style={{ maxWidth: 340 }} value={q} onChange={(e) => setQ(e.target.value)} />
        {EX.map((e) => <button key={e} className={'chip' + (q === e ? ' on' : '')} onClick={() => setQ(e)}>{e}</button>)}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: '.8rem' }}>
        <Col h="Texto exacto" sub="full-text + unaccent" list={r.fts} color="#9AA5B8" />
        <Col h="Trigramas" sub="tolera errores: lisuadora≈licuadora" list={r.trig} color="#C8A96A" />
        <Col h="Vectores" sub="MiniLM 384-d · pgvector" list={r.vec} color="#7E9CFF" />
      </div>
      <div className="panel" style={{ marginTop: '.8rem', borderColor: '#2F5BEA' }}>
        <div className="label">Fusión RRF · Σ 1/(60 + rango)</div>
        {r.fused.length ? r.fused.slice(0, 4).map(({ i, s }, k) => (
          <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '1rem', alignItems: 'center', padding: '.35rem 0' }}>
            <div>
              <div style={{ fontSize: '.92rem' }}>{k === 0 && '★ '}{PRODS[i].n} <span style={{ color: 'var(--mute-d)', fontSize: '.78rem' }}>· {PRODS[i].t} · S/ {PRODS[i].p.toFixed(2)}</span></div>
              <div style={{ height: 5, background: '#ffffff12', borderRadius: 4, marginTop: 4 }}><div style={{ height: '100%', width: `${(s / r.fused[0].s) * 100}%`, background: 'linear-gradient(90deg,#2F5BEA,#C8A96A)', borderRadius: 4, transition: 'width .4s' }} /></div>
            </div>
            <span className="mono" style={{ fontSize: '.75rem' }}>{s.toFixed(4)}</span>
          </div>
        )) : <div style={{ color: 'var(--mute-d)' }}>Ninguno de los tres encontró algo.</div>}
      </div>
      <div className="mono" style={{ fontSize: '.75rem', color: 'var(--mute-d)', marginTop: '.6rem' }}>en el sistema real: 444 productos · ~10 ms · también busca por foto (CLIP 512-d, índice HNSW)</div>
    </div>
  )
}

/* ---------- 2. Tu tienda sin programar ---------- */
const RUBROS = {
  pasteleria: { n: 'Dulce Casa', tag: 'Postres caseros · Surco', bar: 'Pide con 48 horas de anticipación', items: [['Pie de limón', 40.5, '🥧'], ['Brazo gitano', 28, '🍰'], ['Alfajores x12', 18, '🍪']] },
  comida: { n: 'Sabor Express', tag: 'Antojitos al paso · Surquillo', bar: 'Delivery gratis en Surquillo', items: [['Tacos al pastor x4', 20, '🌮'], ['Empanadas x3', 12, '🥟'], ['Alitas x6', 18, '🍗']] },
  ferreteria: { n: 'Ferretería Lima', tag: 'Todo para tu casa · Lince', bar: 'Recojo en tienda en 1 hora', items: [['Licuadora Oster', 189, '🔌'], ['Taladro 500 W', 149, '🛠️'], ['Set de llaves', 59, '🔧']] },
}
const COLORS = ['#15803D', '#6D28D9', '#1D4ED8', '#C2410C']
const BLOCKS = ['barra_anuncio', 'cabecera', 'heroe', 'buscador', 'grilla_productos', 'pago_yape']

function StoreBuilder() {
  const [rubro, setRubro] = useState('pasteleria')
  const [color, setColor] = useState(COLORS[0])
  const [n, setN] = useState(0)
  const r = RUBROS[rubro]
  useEffect(() => { setN(0); const id = setInterval(() => setN((x) => (x < BLOCKS.length ? x + 1 : x)), 420); return () => clearInterval(id) }, [rubro, color])
  const show = (b) => BLOCKS.indexOf(b) < n
  const fade = (b) => ({ opacity: show(b) ? 1 : 0, transform: show(b) ? 'none' : 'translateY(8px)', transition: 'all .4s' })
  return (
    <div className="demo-block">
      <h3>Tu tienda online sin programar</h3>
      <div className="grid-3-1">
        <div className="panel light" style={{ padding: 0, overflow: 'hidden', background: '#F6F7FB', color: '#111' }}>
          <div className="mono" style={{ fontSize: '.72rem', padding: '.5rem .9rem', background: '#e8eaf0', color: '#555' }}>● ● ●  {r.n.toLowerCase().replace(/ /g, '-')}.tucasera.pe</div>
          <div style={{ ...fade('barra_anuncio'), background: color, color: '#fff', textAlign: 'center', fontSize: '.8rem', padding: '.35rem' }}>{r.bar}</div>
          <div style={{ ...fade('cabecera'), display: 'flex', justifyContent: 'space-between', padding: '.6rem 1rem', fontSize: '.85rem' }}><b style={{ color }}>{r.n}</b><span>Inicio · Carta · Nosotros</span></div>
          <div style={{ ...fade('heroe'), background: color, color: '#fff', textAlign: 'center', padding: '1.6rem 1rem' }}>
            <div style={{ fontSize: '1.7rem', fontWeight: 700 }}>{r.n}</div><div style={{ fontSize: '.85rem', opacity: .85 }}>{r.tag}</div>
          </div>
          <div style={{ ...fade('buscador'), padding: '.8rem 1rem' }}><div style={{ border: `1.5px solid ${color}`, borderRadius: 8, padding: '.45rem .7rem', fontSize: '.8rem', color: '#888', background: '#fff' }}>¿Qué buscas?</div></div>
          <div style={{ ...fade('grilla_productos'), display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '.6rem', padding: '0 1rem 1rem' }}>
            {r.items.map(([t, p, e]) => <div key={t} style={{ background: '#fff', borderRadius: 10, overflow: 'hidden', fontSize: '.78rem' }}><div style={{ height: 64, display: 'grid', placeItems: 'center', fontSize: '1.8rem', background: color + '18' }}>{e}</div><div style={{ padding: '.45rem' }}>{t}<div style={{ color, fontWeight: 700 }}>S/ {p.toFixed(2)}</div></div></div>)}
          </div>
          <div style={{ ...fade('pago_yape'), margin: '0 1rem 1rem', padding: '.55rem', borderRadius: 8, background: '#742284', color: '#fff', textAlign: 'center', fontSize: '.8rem' }}>Pagar con Yape · sin registro</div>
        </div>
        <div className="panel">
          <div className="label">1 · Tu negocio</div>
          <div style={{ display: 'grid', gap: '.4rem', marginBottom: '1rem' }}>
            {Object.keys(RUBROS).map((k) => <button key={k} className={'chip' + (rubro === k ? ' on' : '')} onClick={() => setRubro(k)}>{RUBROS[k].n}</button>)}
          </div>
          <div className="label">2 · Tu color</div>
          <div style={{ display: 'flex', gap: '.5rem', marginBottom: '1rem' }}>
            {COLORS.map((c) => <button key={c} onClick={() => setColor(c)} style={{ width: 30, height: 30, borderRadius: '50%', background: c, border: color === c ? '3px solid #fff' : '0', cursor: 'pointer' }} />)}
          </div>
          <div className="label">3 · La IA arma los bloques</div>
          <div className="log">{BLOCKS.map((b, k) => <div key={b} style={{ opacity: k < n ? 1 : .3 }}><span className="k">{k < n ? '✓' : '·'}</span> {b}</div>)}</div>
          <div className="mono" style={{ fontSize: '.72rem', color: 'var(--mute-d)', marginTop: '.6rem' }}>52 tipos de bloque · editor visual Puck · subdominio propio</div>
        </div>
      </div>
    </div>
  )
}

export default function Compras() {
  return (<><HybridSearch /><StoreBuilder /></>)
}
