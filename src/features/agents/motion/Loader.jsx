import { useLayoutEffect, useRef, useState } from 'react'
import { gsap, reduced } from './gsap.js'

/* Telón de entrada con porcentaje. Se muestra una vez por sesión y luego llama a onDone. */
const KEY = 'ag-loader-seen'
export default function Loader({ label, onDone }) {
  const ref = useRef(null)
  const [show] = useState(() => !reduced() && !sessionStorage.getItem(KEY))
  useLayoutEffect(() => {
    if (!show) { onDone(); return }
    sessionStorage.setItem(KEY, '1')
    const n = { v: 0 }, num = ref.current.querySelector('.ld-n')
    const ctx = gsap.context(() => {
      gsap.timeline()
        .to(n, { v: 100, duration: 1.4, ease: 'power3.inOut', onUpdate: () => (num.textContent = Math.round(n.v) + '%') })
        .from('.ld-l', { yPercent: 110, duration: 0.8, ease: 'expo.out' }, 0.1)
        .to('.ld-l, .ld-n', { yPercent: -110, duration: 0.6, ease: 'expo.in' }, '+=0.15')
        .to(ref.current, { clipPath: 'inset(0 0 100% 0)', duration: 0.9, ease: 'expo.inOut' }, '-=0.25')
        .add(() => onDone(), '-=0.55')
    }, ref)
    return () => ctx.revert()
  }, [])
  if (!show) return null
  return (
    <div ref={ref} className="loader">
      <span className="ld-m"><span className="ld-l">{label}</span></span>
      <span className="ld-m ld-r"><span className="ld-n">0%</span></span>
    </div>
  )
}
