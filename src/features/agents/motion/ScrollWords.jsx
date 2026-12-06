import { useLayoutEffect, useRef } from 'react'
import { gsap, reduced } from './gsap.js'

/* Manifiesto: cada palabra se enciende a medida que haces scroll.
   Las palabras entre *asteriscos* quedan resaltadas. */
export default function ScrollWords({ text, className = '' }) {
  const ref = useRef(null)
  const words = text.split(' ').map((w) => (w.startsWith('*') ? { w: w.replace(/\*/g, ''), hl: true } : { w: w.replace(/\*/g, ''), hl: w.endsWith('*') }))
  useLayoutEffect(() => {
    if (reduced()) return
    const ctx = gsap.context(() => {
      gsap.fromTo(ref.current.querySelectorAll('.sw'), { opacity: 0.12 }, {
        opacity: 1, stagger: 0.05, ease: 'none',
        scrollTrigger: { trigger: ref.current, start: 'top 78%', end: 'bottom 45%', scrub: 0.6 },
      })
    }, ref)
    return () => ctx.revert()
  }, [text])
  return (
    <p ref={ref} className={'scrollwords ' + className}>
      {words.map(({ w, hl }, i) => <span key={i} className={'sw' + (hl ? ' hl' : '')}>{w} </span>)}
    </p>
  )
}
