import { useState } from 'react'

function QR({ seed }) {
  const n = 21, cells = []
  let s = seed
  const r = () => (s = (s * 9301 + 49297) % 233280) / 233280
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const finder = (x < 7 && y < 7) || (x > 13 && y < 7) || (x < 7 && y > 13)
    let on
    if (finder) { const fx = x > 13 ? x - 14 : x, fy = y > 13 ? y - 14 : y; on = fx === 0 || fx === 6 || fy === 0 || fy === 6 || (fx > 1 && fx < 5 && fy > 1 && fy < 5) }
    else on = r() > .5
    if (on) cells.push(<rect key={x + '-' + y} x={x} y={y} width="1" height="1" />)
  }
  return <svg viewBox={`-1 -1 ${n + 2} ${n + 2}`} style={{ width: 170, background: '#fff', borderRadius: 8 }} fill="#0B1B32">{cells}</svg>
}

export default function Flexipase() {
  const [days, setDays] = useState(3)
  const [price, setPrice] = useState(12)
  const [step, setStep] = useState(0)
  const total = days * price
  const split = [['Gimnasio', .7, '#7E9CFF'], ['Vendedor', .2, '#C8A96A'], ['Plataforma', .1, '#4fd1a5']]
  const STEPS = ['Elegir días', 'Pago con Mercado Pago', 'Webhook confirmado', 'Pase entregado']
  const pay = () => { setStep(1); setTimeout(() => setStep(2), 900); setTimeout(() => setStep(3), 1800) }

  return (
    <div className="grid-2">
      <div className="panel">
        <div className="label">Compra días sueltos de un pase</div>
        <div style={{ fontFamily: 'Fraunces', fontSize: '1.6rem', marginBottom: '1rem' }}>Smart Fit · San Isidro</div>
        <label className="small">Días: <b style={{ color: 'var(--cream)' }}>{days}</b></label>
        <input type="range" min="1" max="10" value={days} onChange={(e) => { setDays(+e.target.value); setStep(0) }} />
        <label className="small">Precio por día: <b style={{ color: 'var(--cream)' }}>S/ {price}</b></label>
        <input type="range" min="5" max="25" value={price} onChange={(e) => { setPrice(+e.target.value); setStep(0) }} />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', margin: '1.2rem 0' }}>
          <span className="small">Total</span><b style={{ fontFamily: 'Fraunces', fontSize: '2.4rem', fontWeight: 400 }}>S/ {total.toFixed(2)}</b>
        </div>
        <div style={{ display: 'flex', height: 14, borderRadius: 7, overflow: 'hidden', marginBottom: '.8rem' }}>
          {split.map(([n, p, c]) => <div key={n} style={{ width: `${p * 100}%`, background: c, transition: '.4s' }} />)}
        </div>
        {split.map(([n, p, c]) => (
          <div key={n} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '.9rem', padding: '.3rem 0' }}>
            <span><i style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 3, background: c, marginRight: 8 }} />{n} · {p * 100} %</span>
            <span className="mono">S/ {(total * p).toFixed(2)}</span>
          </div>
        ))}
        <button className="btn btn-light" onClick={pay} disabled={step > 0} style={{ width: '100%', justifyContent: 'center', marginTop: '1.2rem' }}>{step === 0 ? 'Pagar con Mercado Pago' : step < 3 ? 'Procesando…' : '✓ Pagado'}</button>
      </div>
      <div className="panel" style={{ display: 'flex', flexDirection: 'column' }}>
        <div className="label">Flujo del pago</div>
        {STEPS.map((s, i) => (
          <div key={s} style={{ display: 'flex', gap: '.8rem', alignItems: 'center', padding: '.55rem 0', opacity: step >= i ? 1 : .35, transition: '.4s' }}>
            <span className="mono" style={{ width: 24, height: 24, borderRadius: '50%', display: 'grid', placeItems: 'center', background: step > i || step === 3 ? '#4fd1a5' : 'rgba(245,241,232,.1)', color: 'var(--navy)' }}>{step > i || step === 3 ? '✓' : i + 1}</span>{s}
          </div>
        ))}
        <div className="mono" style={{ color: 'var(--mute-d)', margin: '.6rem 0 1rem' }}>idempotency_key evita cobros duplicados</div>
        <div style={{ flex: 1, display: 'grid', placeItems: 'center', padding: '1rem', borderRadius: 12, background: 'rgba(245,241,232,.04)' }}>
          {step === 3 ? (
            <div style={{ textAlign: 'center', animation: 'fade .5s' }}>
              <QR seed={days * 31 + price} />
              <div style={{ marginTop: '.8rem' }}>Pase válido por <b className="gold">{days} días</b></div>
              <div className="small">Muéstralo en la recepción del gimnasio</div>
            </div>
          ) : <span className="small">Tu pase con QR aparecerá aquí</span>}
        </div>
      </div>
    </div>
  )
}
