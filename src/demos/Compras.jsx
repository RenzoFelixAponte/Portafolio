import { useEffect, useState } from 'react'

/* ---------- 2. Tu tienda sin programar ---------- */
const RUBROS = {
  pasteleria: { n: 'Dulce Casa', tag: 'Postres caseros · Surco', bar: 'Pide con 48 horas de anticipación', items: [['Pie de limón', 40.5, '🥧'], ['Brazo gitano', 28, '🍰'], ['Alfajores x12', 18, '🍪']] },
  comida: { n: 'Sabor Express', tag: 'Antojitos al paso · Surquillo', bar: 'Delivery gratis en Surquillo', items: [['Tacos al pastor x4', 20, '🌮'], ['Empanadas x3', 12, '🥟'], ['Alitas x6', 18, '🍗']] },
  ferreteria: { n: 'Ferretería Lima', tag: 'Todo para tu casa · Lince', bar: 'Recojo en tienda en 1 hora', items: [['Licuadora Oster', 189, '🔌'], ['Taladro 500 W', 149, '🛠️'], ['Set de llaves', 59, '🔧']] },
}
const COLORS = ['#15803D', '#6D28D9', '#1D4ED8', '#C2410C']
const BLOCKS = ['barra_anuncio', 'cabecera', 'heroe', 'buscador', 'grilla_productos', 'pago_yape']
const BLOCK_NAMES = { barra_anuncio: 'Anuncio', cabecera: 'Menú', heroe: 'Portada', buscador: 'Buscador', grilla_productos: 'Productos con fotos', pago_yape: 'Pago con Yape' }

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
          <div className="label">3 · Tu tienda se arma sola</div>
          <div className="log">{BLOCKS.map((b, k) => <div key={b} style={{ opacity: k < n ? 1 : .3 }}><span className="k">{k < n ? '✓' : '·'}</span> {BLOCK_NAMES[b]}</div>)}</div>
          <div className="mono" style={{ fontSize: '.72rem', color: 'var(--mute-d)', marginTop: '.6rem' }}>52 tipos de bloque · cada tienda con su propia dirección web</div>
        </div>
      </div>
    </div>
  )
}

export default function Compras() {
  return <StoreBuilder />
}
