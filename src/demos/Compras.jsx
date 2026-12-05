import { useEffect, useRef, useState } from 'react'

const CATALOG = [
  { n: 'Arroz Costeño extra 5 kg', c: 'arroz', p: 21.9, t: 'Bodega Don Lucho' },
  { n: 'Arroz Paisana extra 5 kg', c: 'arroz', p: 19.5, t: 'Market Rosita' },
  { n: 'Arroz Faraón 5 kg', c: 'arroz', p: 23.4, t: 'Supermercado Sur' },
  { n: 'Aceite Primor 1 L', c: 'aceite', p: 11.2, t: 'Bodega Don Lucho' },
  { n: 'Aceite Cocinero 1 L', c: 'aceite', p: 9.8, t: 'Market Rosita' },
  { n: 'Leche Gloria lata 400 g', c: 'leche', p: 4.6, t: 'Supermercado Sur' },
  { n: 'Leche Laive lata 400 g', c: 'leche', p: 4.2, t: 'Bodega Don Lucho' },
  { n: 'Lomo fino x kg', c: 'carne', p: 58, t: 'Carnicería El Toro' },
  { n: 'Bistec de res x kg', c: 'carne', p: 34.5, t: 'Carnicería El Toro' },
  { n: 'Pollo entero x kg', c: 'pollo', p: 10.9, t: 'Avícola San Fernando' },
  { n: 'Zapatillas urbanas blancas', c: 'zapatillas', p: 149, t: 'Moda Urbana' },
  { n: 'Casaca de jean', c: 'casaca', p: 119, t: 'Moda Urbana' },
]
const VOCAB = [...new Set(CATALOG.map((x) => x.c)), 'barato', 'barata', 'kilo', 'litro']

function lev(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)])
  for (let j = 1; j <= b.length; j++) d[0][j] = j
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
  return d[a.length][b.length]
}
function normalize(q) {
  const fixes = []
  const words = q.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-zñ ]/g, ' ').split(/\s+/).filter(Boolean)
  const out = words.map((w) => {
    if (w.length < 4) return w
    let best = w, bd = 9
    for (const v of VOCAB) { const d = lev(w, v); if (d < bd) { bd = d; best = v } }
    if (bd > 0 && bd <= Math.max(1, Math.floor(w.length / 3))) { fixes.push([w, best]); return best }
    return w
  })
  return { words: out, fixes }
}

const EXAMPLES = ['nesecito arros varato', 'aseite pa cosinar', 'quiero lece en lata', 'sapatiyas blancas']

export default function Compras() {
  const [msgs, setMsgs] = useState([{ who: 'bot', text: '¡Hola! Soy tu asistente de compras. Escríbeme qué necesitas, aunque sea con errores 🙂' }])
  const [q, setQ] = useState('')
  const [typing, setTyping] = useState(false)
  const box = useRef()
  useEffect(() => { box.current?.scrollTo(0, 1e5) }, [msgs, typing])

  const ask = (text) => {
    if (!text.trim()) return
    setMsgs((m) => [...m, { who: 'me', text }]); setQ(''); setTyping(true)
    setTimeout(() => {
      const { words, fixes } = normalize(text)
      const cheap = words.some((w) => w.startsWith('barat'))
      const cat = words.find((w) => CATALOG.some((x) => x.c === w))
      const hits = CATALOG.filter((x) => x.c === cat).sort((a, b) => a.p - b.p)
      const reply = { who: 'bot', fixes, hits, cheap, cat }
      setTyping(false); setMsgs((m) => [...m, reply])
    }, 900)
  }

  return (
    <div className="grid-3-1">
      <div className="panel light" style={{ padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column', height: 480 }}>
        <div style={{ padding: '1rem 1.3rem', background: '#1F4A85', color: '#fff', display: 'flex', alignItems: 'center', gap: '.7rem' }}>
          <span style={{ width: 34, height: 34, borderRadius: '50%', background: '#FFC21A', display: 'grid', placeItems: 'center' }}>🛍️</span>
          <div><b style={{ fontWeight: 600 }}>CompraFácil</b><div style={{ fontSize: '.75rem', opacity: .7 }}>agente · compara en 6 tiendas</div></div>
        </div>
        <div ref={box} style={{ flex: 1, overflow: 'auto', padding: '1.2rem', display: 'grid', gap: '.8rem', alignContent: 'start' }}>
          {msgs.map((m, k) => m.who === 'me' ? (
            <div key={k} style={{ justifySelf: 'end', background: '#1F4A85', color: '#fff', padding: '.6rem 1rem', borderRadius: '14px 14px 4px 14px', maxWidth: '75%' }}>{m.text}</div>
          ) : (
            <div key={k} style={{ justifySelf: 'start', background: '#fff', padding: '.8rem 1rem', borderRadius: '14px 14px 14px 4px', maxWidth: '88%', boxShadow: '0 2px 8px rgba(0,0,0,.05)' }}>
              {m.text}
              {m.fixes?.length > 0 && <div className="mono" style={{ color: 'var(--muted)', marginBottom: '.5rem' }}>entendí: {m.fixes.map(([a, b]) => <span key={a}><s>{a}</s> → <b style={{ color: 'var(--blue)' }}>{b}</b> </span>)}</div>}
              {m.hits && (m.hits.length ? (
                <>
                  <div style={{ marginBottom: '.6rem' }}>Encontré {m.hits.length} opciones de <b>{m.cat}</b>{m.cheap ? ', ordenadas por precio' : ''}:</div>
                  <div style={{ display: 'grid', gap: '.4rem' }}>
                    {m.hits.map((h, i) => (
                      <div key={h.n} style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', padding: '.55rem .8rem', borderRadius: 8, border: '1px solid ' + (i === 0 ? '#FFC21A' : '#eee'), background: i === 0 ? '#FFF8E1' : '#fafafa', fontSize: '.88rem' }}>
                        <span>{i === 0 && '⭐ '}{h.n}<div style={{ fontSize: '.72rem', color: '#888' }}>{h.t}</div></span>
                        <b>S/ {h.p.toFixed(2)}</b>
                      </div>
                    ))}
                  </div>
                  {m.hits.length > 1 && <div style={{ fontSize: '.82rem', marginTop: '.5rem', color: '#1F9D74' }}>Ahorras S/ {(m.hits.at(-1).p - m.hits[0].p).toFixed(2)} con la primera opción.</div>}
                </>
              ) : <span>No encontré ese producto. Prueba con arroz, aceite, leche, carne, pollo o zapatillas.</span>)}
            </div>
          ))}
          {typing && <div className="mono" style={{ color: 'var(--muted)' }}>buscando en el catálogo…</div>}
        </div>
        <form onSubmit={(e) => { e.preventDefault(); ask(q) }} style={{ display: 'flex', gap: '.5rem', padding: '.8rem', borderTop: '1px solid #e5e5e5', background: '#fff' }}>
          <input className="inp" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ej.: nesecito arros varato" />
          <button className="btn btn-primary" style={{ padding: '.6rem 1.2rem' }}>Enviar</button>
        </form>
      </div>
      <div className="panel">
        <div className="label">Prueba con errores</div>
        <div style={{ display: 'grid', gap: '.5rem', marginBottom: '1.5rem' }}>
          {EXAMPLES.map((e) => <button key={e} className="chip" style={{ justifyContent: 'flex-start' }} onClick={() => ask(e)}>“{e}”</button>)}
        </div>
        <div className="label">Qué pasa por dentro</div>
        <div className="log">
          <div><span className="k">normalizar</span>() <span className="c">// distancia de edición</span></div>
          <div><span className="k">buscar_semantico</span>() <span className="c">// pgvector</span></div>
          <div><span className="k">comparar_precios</span>() <span className="c">// 6 tiendas</span></div>
          <div><span className="k">explicar</span>() <span className="c">// por qué esa opción</span></div>
        </div>
      </div>
    </div>
  )
}
