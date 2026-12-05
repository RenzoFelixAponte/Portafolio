import { useMemo, useState } from 'react'

const LEVELS = [['Normal', '#22B573'], ['Atención', '#F2C230'], ['Alerta', '#F08A24'], ['Emergencia', '#E5322D']]
const POINTS = [
  { id: 'PC-031', name: 'Canal PC-031', x: 120, y: 90, base: 1 },
  { id: 'PC-022', name: 'Cauce PC-022', x: 330, y: 70, base: 1 },
  { id: 'RP-01', name: 'Río Piura · puente', x: 250, y: 200, base: 0 },
  { id: 'PC-014', name: 'Quebrada PC-014', x: 420, y: 230, base: 2, critical: true },
]
const PHOTOS = [
  ['💧', 'Agua clara, caudal bajo', 0],
  ['🟤', 'Agua con barro', 1],
  ['🌊', 'Caudal sube rápido', 2],
  ['⚠️', 'Desborde / arrastre de rocas', 3],
]

const box = { border: '2px solid #0B0B0B', borderRadius: 10, background: '#fff', color: '#0B0B0B' }

export default function Kiro() {
  const [role, setRole] = useState('vecino')
  const [rain, setRain] = useState(true)
  const [reports, setReports] = useState([{ id: 1, point: 'PC-014', sev: 2, status: 'pendiente', who: 'Vecino · 9** *** 412' }])
  const [sel, setSel] = useState('PC-014')
  const [sent, setSent] = useState(null)
  const [alerted, setAlerted] = useState(false)

  const levelOf = (p) => {
    const rs = reports.filter((r) => r.point === p.id && r.status !== 'descartado')
    let lv = Math.max(p.base, ...rs.map((r) => r.sev + (r.status === 'confirmado' ? 1 : 0)))
    if (rain) lv += 1
    return Math.min(3, lv)
  }
  const zone = useMemo(() => Math.max(...POINTS.map(levelOf)), [reports, rain])

  const send = (sev) => {
    const r = { id: Date.now(), point: sel, sev, status: 'pendiente', who: 'Tú' }
    setReports((x) => [r, ...x]); setSent(sev)
    setTimeout(() => setSent(null), 2200)
  }
  const decide = (id, status) => setReports((x) => x.map((r) => r.id === id ? { ...r, status } : r))

  return (
    <div style={{ background: '#F0F0F0', borderRadius: 16, padding: '1.5rem', color: '#0B0B0B', fontFamily: 'Inter' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.2rem' }}>
        <div>
          <div style={{ fontWeight: 800, fontSize: '1.5rem', letterSpacing: '-.02em' }}>Quebrada Alerta</div>
          <div style={{ fontSize: '.82rem', color: '#555' }}>📍 Castilla, Piura · réplica de la app</div>
        </div>
        <div style={{ display: 'flex', gap: '.4rem', flexWrap: 'wrap' }}>
          {[['vecino', 'Vecino'], ['brigadista', 'Brigadista'], ['autoridad', 'Autoridad']].map(([k, l]) => (
            <button key={k} onClick={() => setRole(k)} style={{ ...box, padding: '.5rem 1rem', fontWeight: 600, fontSize: '.85rem', background: role === k ? '#1F4DF5' : '#fff', color: role === k ? '#fff' : '#0B0B0B', boxShadow: role === k ? '3px 3px 0 #0B0B0B' : 'none' }}>{l}</button>
          ))}
        </div>
      </div>

      <div className="grid-3-1" style={{ gap: '1.2rem' }}>
        <div>
          <div style={{ ...box, background: '#0B0B0B', color: '#fff', padding: '.9rem 1.1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '.8rem' }}>
            <span>☁️ <b>Aviso de lluvia {rain ? 'vigente' : 'no vigente'}</b> <span style={{ opacity: .6, fontSize: '.8rem' }}>· SENAMHI</span></span>
            <button onClick={() => setRain(!rain)} style={{ border: '1px solid #fff', borderRadius: 999, padding: '.25rem .8rem', fontSize: '.75rem', color: '#fff' }}>{rain ? 'Quitar lluvia' : 'Simular lluvia'}</button>
          </div>
          <div style={{ ...box, padding: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '.82rem', marginBottom: '.6rem' }}>
              <span style={{ color: '#555' }}>Alerta temprana · tu zona</span>
              <b style={{ background: LEVELS[zone][1], color: zone === 1 ? '#000' : '#fff', padding: '.15rem .7rem', borderRadius: 999, border: '2px solid #0B0B0B' }}>{LEVELS[zone][0]}</b>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 6, alignItems: 'end', marginBottom: '.3rem' }}>
              {LEVELS.map(([l, c], k) => <div key={l} style={{ height: 6 + k * 6, background: k <= zone ? LEVELS[zone][1] : '#DDD', transition: '.5s', border: '1px solid #0B0B0B' }} />)}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 6, fontSize: '.72rem', marginBottom: '.8rem' }}>
              {LEVELS.map(([l], k) => <span key={l} style={{ fontWeight: k === zone ? 700 : 400 }}>{l}</span>)}
            </div>
            <svg viewBox="0 0 520 300" style={{ width: '100%', border: '2px solid #0B0B0B', borderRadius: 8, background: '#F7F5F0' }}>
              {Array.from({ length: 14 }).map((_, i) => <line key={'v' + i} x1={i * 40} y1="0" x2={i * 40 + 30} y2="300" stroke="#E2DED5" />)}
              {Array.from({ length: 8 }).map((_, i) => <line key={'h' + i} x1="0" y1={i * 40} x2="520" y2={i * 40 - 10} stroke="#E2DED5" />)}
              <path d="M0 210 C 120 180, 200 240, 300 200 S 450 160, 520 190" fill="none" stroke={rain ? '#1F4DF5' : '#8FB0FF'} strokeWidth={rain ? 16 : 10} opacity=".75" style={{ transition: '.6s' }} />
              <text x="20" y="250" fontSize="11" fill="#555">Río Piura</text>
              {POINTS.map((p) => {
                const lv = levelOf(p)
                return (
                  <g key={p.id} onClick={() => setSel(p.id)} style={{ cursor: 'pointer' }}>
                    {lv === 3 && <circle cx={p.x} cy={p.y} r="20" fill={LEVELS[3][1]} opacity=".25"><animate attributeName="r" values="12;26;12" dur="1.6s" repeatCount="indefinite" /></circle>}
                    <circle cx={p.x} cy={p.y} r={sel === p.id ? 12 : 9} fill={LEVELS[lv][1]} stroke="#0B0B0B" strokeWidth="2.5" style={{ transition: '.4s' }} />
                    <text x={p.x + 14} y={p.y + 4} fontSize="11" fontWeight="600">{p.id}</text>
                  </g>
                )
              })}
              <circle cx="230" cy="130" r="7" fill="#fff" stroke="#1F4DF5" strokeWidth="4" />
              <text x="242" y="134" fontSize="11" fill="#1F4DF5" fontWeight="700">Tú</text>
            </svg>
            <div style={{ fontSize: '.75rem', color: '#555', marginTop: '.4rem' }}>Toca un punto del mapa para elegirlo.</div>
          </div>
        </div>

        <div>
          {role === 'vecino' && (
            <>
              <div style={{ ...box, background: '#1F4DF5', color: '#fff', padding: '1rem', fontWeight: 700, textAlign: 'center', boxShadow: '4px 4px 0 #0B0B0B', marginBottom: '.8rem' }}>📷 Subir foto de {POINTS.find((p) => p.id === sel).name}</div>
              <div style={{ fontSize: '.78rem', color: '#555', marginBottom: '.6rem' }}>¿Qué muestra tu foto?</div>
              <div style={{ display: 'grid', gap: '.5rem' }}>
                {PHOTOS.map(([ic, l, s]) => (
                  <button key={l} onClick={() => send(s)} style={{ ...box, padding: '.75rem 1rem', textAlign: 'left', fontSize: '.88rem', display: 'flex', gap: '.7rem' }}>
                    <span>{ic}</span><span>{l}</span>
                  </button>
                ))}
              </div>
              {sent !== null && <div style={{ ...box, marginTop: '.8rem', padding: '.8rem', background: '#E8FFF3', fontSize: '.85rem' }}>✓ Reporte enviado. La IA lo clasificó como <b>{LEVELS[Math.min(3, sent + 1)][0]}</b> y lo verá un brigadista.</div>}
            </>
          )}
          {role === 'brigadista' && (
            <>
              <div style={{ fontWeight: 700, marginBottom: '.6rem' }}>Reportes por validar</div>
              <div style={{ display: 'grid', gap: '.5rem', maxHeight: 380, overflow: 'auto' }}>
                {reports.map((r) => (
                  <div key={r.id} style={{ ...box, padding: '.8rem', fontSize: '.85rem', opacity: r.status === 'descartado' ? .5 : 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}><b>{r.point}</b><span style={{ color: LEVELS[r.sev][1], fontWeight: 700 }}>{PHOTOS[r.sev][1]}</span></div>
                    <div style={{ color: '#666', fontSize: '.75rem', margin: '.2rem 0 .5rem' }}>{r.who} · {r.status}</div>
                    {r.status === 'pendiente' && (
                      <div style={{ display: 'flex', gap: '.4rem' }}>
                        <button onClick={() => decide(r.id, 'confirmado')} style={{ ...box, padding: '.3rem .7rem', background: '#0B0B0B', color: '#fff', fontSize: '.78rem' }}>Confirmar</button>
                        <button onClick={() => decide(r.id, 'descartado')} style={{ ...box, padding: '.3rem .7rem', fontSize: '.78rem' }}>Descartar</button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </>
          )}
          {role === 'autoridad' && (
            <>
              <div style={{ fontWeight: 700, marginBottom: '.6rem' }}>Resumen del distrito</div>
              {POINTS.map((p) => { const lv = levelOf(p); return (
                <div key={p.id} style={{ ...box, padding: '.7rem .9rem', marginBottom: '.45rem', display: 'flex', justifyContent: 'space-between', fontSize: '.85rem' }}>
                  <span>{p.name}{p.critical && <span style={{ color: '#888', fontSize: '.72rem' }}> · zona crítica INGEMMET</span>}</span>
                  <b style={{ color: LEVELS[lv][1] }}>{LEVELS[lv][0]}</b>
                </div>) })}
              <div style={{ fontSize: '.78rem', color: '#555', margin: '.6rem 0' }}>Población expuesta (INEI): ~4.800 personas</div>
              <button onClick={() => setAlerted(true)} disabled={zone < 2} style={{ ...box, width: '100%', padding: '.9rem', fontWeight: 700, background: zone >= 2 ? '#E5322D' : '#DDD', color: zone >= 2 ? '#fff' : '#888', boxShadow: zone >= 2 ? '4px 4px 0 #0B0B0B' : 'none' }}>
                {alerted ? '✓ Alerta enviada a 4.800 vecinos' : 'Emitir alerta de evacuación'}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
