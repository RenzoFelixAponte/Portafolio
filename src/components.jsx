import { useEffect, useRef, useState } from 'react'

export function useReveal() {
  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } }),
      { threshold: 0.1 }
    )
    const t = setTimeout(() => document.querySelectorAll('.reveal:not(.in)').forEach((el) => io.observe(el)), 30)
    return () => { clearTimeout(t); io.disconnect() }
  })
}

export function Frame({ url, children, style }) {
  return (
    <div className="frame" style={style}>
      <div className="bar"><i /><i /><i /><small className="mono">{url}</small></div>
      {children}
    </div>
  )
}

export function Gallery({ items, wide }) {
  const [open, setOpen] = useState(null)
  return (
    <>
      <div className={'gallery' + (wide ? ' wide' : '')}>
        {items.map((it) => (
          <figure key={it.src} className="reveal" onClick={() => setOpen(it.src)}>
            {it.frame ? <Frame url={it.frame}><img src={it.src} alt={it.caption} loading="lazy" /></Frame>
              : <img src={it.src} alt={it.caption} loading="lazy" style={{ borderRadius: 10, background: '#fff' }} />}
            <figcaption>{it.caption}</figcaption>
          </figure>
        ))}
      </div>
      {open && <div className="lightbox" onClick={() => setOpen(null)}><img src={open} alt="" /></div>}
    </>
  )
}

export function CountUp({ to, suffix = '', dur = 1400 }) {
  const [v, setV] = useState(0)
  const ref = useRef()
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      io.disconnect()
      const t0 = performance.now()
      const tick = (t) => {
        const p = Math.min(1, (t - t0) / dur)
        setV(to * (1 - Math.pow(1 - p, 3)))
        if (p < 1) requestAnimationFrame(tick)
      }
      requestAnimationFrame(tick)
    })
    io.observe(ref.current)
    return () => io.disconnect()
  }, [to, dur])
  return <span ref={ref}>{Math.round(v).toLocaleString('es-PE')}{suffix}</span>
}

export function BeforeAfter({ before, after, labelA = 'Antes', labelB = 'Después' }) {
  const [x, setX] = useState(50)
  return (
    <div style={{ position: 'relative', borderRadius: 12, overflow: 'hidden', background: '#fff', userSelect: 'none' }}>
      <img src={after} alt={labelB} style={{ width: '100%' }} />
      <div style={{ position: 'absolute', inset: 0, clipPath: `inset(0 ${100 - x}% 0 0)` }}>
        <img src={before} alt={labelA} style={{ width: '100%' }} />
      </div>
      <div style={{ position: 'absolute', top: 0, bottom: 0, left: `${x}%`, width: 2, background: 'var(--gold)' }}>
        <div style={{ position: 'absolute', top: '50%', left: -18, width: 38, height: 38, borderRadius: '50%', background: 'var(--gold)', color: 'var(--navy)', display: 'grid', placeItems: 'center', transform: 'translateY(-50%)', fontWeight: 600 }}>⇆</div>
      </div>
      <span className="mono" style={{ position: 'absolute', top: 12, left: 12, background: 'var(--navy)', color: 'var(--cream)', padding: '4px 10px', borderRadius: 6 }}>{labelA}</span>
      <span className="mono" style={{ position: 'absolute', top: 12, right: 12, background: 'var(--blue)', color: '#fff', padding: '4px 10px', borderRadius: 6 }}>{labelB}</span>
      <input type="range" min="0" max="100" value={x} onChange={(e) => setX(+e.target.value)} aria-label="Comparar"
        style={{ position: 'absolute', inset: 0, opacity: 0, cursor: 'ew-resize', height: '100%' }} />
    </div>
  )
}
