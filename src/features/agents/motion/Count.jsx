import { useEffect, useState } from 'react'

/* Número que cuenta hasta `to` cuando `run` es true. */
export default function Count({ to, dec = 0, suffix = '', run }) {
  const [v, setV] = useState(0)
  useEffect(() => {
    if (!run) return
    let raf, t0
    const f = (t) => {
      t0 ??= t
      const k = Math.min((t - t0) / 1400, 1)
      setV(to * (1 - Math.pow(1 - k, 3)))
      if (k < 1) raf = requestAnimationFrame(f)
    }
    raf = requestAnimationFrame(f)
    return () => cancelAnimationFrame(raf)
  }, [run, to])
  return <>{v.toFixed(dec).replace('.', ',')}{suffix}</>
}
