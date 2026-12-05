import { useMemo, useState } from 'react'

// Espacio semántico 2D (proyección tipo PCA) con texto, imágenes y audio
const ITEMS = [
  ['🖼️', 'Foto: perro corriendo en la playa', 'img', ['perro', 'playa', 'mar', 'animal', 'arena']],
  ['🖼️', 'Foto: gato durmiendo en el sofá', 'img', ['gato', 'animal', 'casa', 'dormir']],
  ['🎵', 'Audio: olas del mar', 'aud', ['mar', 'olas', 'playa', 'agua']],
  ['🎵', 'Audio: ladrido de perro', 'aud', ['perro', 'ladrido', 'animal']],
  ['📄', 'Texto: guía de surf para principiantes', 'txt', ['surf', 'mar', 'olas', 'playa', 'deporte']],
  ['📄', 'Texto: cuidados del cachorro', 'txt', ['perro', 'cachorro', 'animal', 'cuidado']],
  ['🖼️', 'Foto: atardecer en Máncora', 'img', ['playa', 'sol', 'mar', 'atardecer']],
  ['🎵', 'Audio: lluvia sobre el techo', 'aud', ['lluvia', 'agua', 'casa', 'dormir']],
  ['📄', 'Texto: receta de ceviche', 'txt', ['comida', 'pescado', 'mar', 'limon']],
  ['🖼️', 'Foto: plato de ceviche', 'img', ['comida', 'pescado', 'plato', 'limon']],
  ['🎵', 'Audio: partido de fútbol', 'aud', ['futbol', 'deporte', 'gol', 'estadio']],
  ['📄', 'Texto: crónica de la final', 'txt', ['futbol', 'gol', 'deporte', 'final']],
]
const VOC = [...new Set(ITEMS.flatMap((i) => i[3]))]
const SYN = { perrito: 'perro', can: 'perro', mascota: 'animal', oceano: 'mar', ola: 'olas', comer: 'comida', pez: 'pescado', soccer: 'futbol', gato: 'gato', siesta: 'dormir' }
const vec = (words) => VOC.map((v) => (words.includes(v) ? 1 : 0))
const cos = (a, b) => { let d = 0, na = 0, nb = 0; a.forEach((x, i) => { d += x * b[i]; na += x * x; nb += b[i] * b[i] }); return na && nb ? d / Math.sqrt(na * nb) : 0 }
// posiciones fijas por tema para el mapa
const POS = [[.25, .3], [.2, .72], [.42, .22], [.12, .45], [.55, .3], [.3, .55], [.48, .1], [.35, .85], [.75, .35], [.82, .48], [.78, .8], [.9, .7]]

export default function Vector() {
  const [q, setQ] = useState('perro en la playa')
  const [k, setK] = useState(3)
  const [mods, setMods] = useState({ img: true, aud: true, txt: true })
  const res = useMemo(() => {
    const words = q.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').split(/\W+/).map((w) => SYN[w] || w)
    const qv = vec(words)
    return ITEMS.map((it, i) => ({ it, i, s: cos(qv, vec(it[3])) })).filter((r) => mods[r.it[2]]).sort((a, b) => b.s - a.s)
  }, [q, mods])
  const top = res.slice(0, k).filter((r) => r.s > 0)
  const topIdx = new Set(top.map((r) => r.i))
  const ms = (0.6 + q.length * 0.07).toFixed(1)

  return (
    <div className="grid-3-1">
      <div className="panel">
        <input className="inp" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Busca por significado…" style={{ marginBottom: '1rem', fontSize: '1.05rem' }} />
        <div className="row" style={{ marginBottom: '1rem' }}>
          {['mascota en el mar', 'comer pescado', 'deporte gol', 'dormir con lluvia'].map((e) => <button key={e} className="chip" onClick={() => setQ(e)}>{e}</button>)}
        </div>
        <svg viewBox="0 0 600 340" style={{ width: '100%', background: 'rgba(245,241,232,.03)', borderRadius: 10 }}>
          {top.map((r) => <line key={r.i} x1="300" y1="170" x2={POS[r.i][0] * 600} y2={POS[r.i][1] * 340} stroke="#C8A96A" strokeDasharray="3 3" opacity=".7" />)}
          {ITEMS.map((it, i) => {
            const on = mods[it[2]]
            return (
              <g key={i} opacity={on ? 1 : .15} style={{ transition: '.3s' }}>
                <circle cx={POS[i][0] * 600} cy={POS[i][1] * 340} r={topIdx.has(i) ? 18 : 13} fill={topIdx.has(i) ? 'rgba(200,169,106,.25)' : 'rgba(126,156,255,.1)'} stroke={topIdx.has(i) ? '#C8A96A' : 'rgba(126,156,255,.4)'} style={{ transition: '.3s' }} />
                <text x={POS[i][0] * 600} y={POS[i][1] * 340 + 5} textAnchor="middle" fontSize="14">{it[0]}</text>
              </g>
            )
          })}
          <circle cx="300" cy="170" r="9" fill="#2F5BEA" stroke="#fff" strokeWidth="2" />
          <text x="300" y="196" textAnchor="middle" fontSize="11" fill="#7E9CFF" fontFamily="JetBrains Mono">consulta</text>
        </svg>
      </div>
      <div className="panel">
        <div className="label">Modalidades</div>
        <div className="row" style={{ marginBottom: '1rem' }}>
          {[['txt', '📄 Texto'], ['img', '🖼️ Imagen'], ['aud', '🎵 Audio']].map(([m, l]) => <button key={m} className={'chip' + (mods[m] ? ' on' : '')} onClick={() => setMods({ ...mods, [m]: !mods[m] })}>{l}</button>)}
        </div>
        <div className="label">k = {k}</div>
        <input type="range" min="1" max="6" value={k} onChange={(e) => setK(+e.target.value)} style={{ marginBottom: '1rem' }} />
        <div className="label">Resultados</div>
        <div style={{ display: 'grid', gap: '.4rem' }}>
          {top.length === 0 && <div className="small">Sin coincidencias. Prueba «playa», «perro» o «gol».</div>}
          {top.map((r) => (
            <div key={r.i} style={{ display: 'flex', justifyContent: 'space-between', gap: '.6rem', fontSize: '.85rem', padding: '.5rem .7rem', borderRadius: 8, background: 'rgba(245,241,232,.05)' }}>
              <span>{r.it[0]} {r.it[1]}</span><span className="mono gold">{r.s.toFixed(2)}</span>
            </div>
          ))}
        </div>
        <div className="mono" style={{ marginTop: '1rem', color: 'var(--mute-d)' }}>índice propio: {ms} ms · búsqueda exacta: {(ms * 3.4).toFixed(1)} ms</div>
      </div>
    </div>
  )
}
