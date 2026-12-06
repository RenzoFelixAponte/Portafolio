import { useEffect, useRef, useState } from 'react'

/* Devuelve [ref, visible]. Se dispara una sola vez. */
export function useInView(opts = { threshold: 0.25 }) {
  const ref = useRef(null)
  const [on, setOn] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect() } }, opts)
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return [ref, on]
}
