import { useLayoutEffect, useRef } from 'react'
import { gsap, reduced } from './gsap.js'

/* Desplaza su contenido a otra velocidad que el scroll. speed > 0 sube, < 0 baja. */
export default function Parallax({ speed = 0.15, children, className = '' }) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    if (reduced()) return
    const ctx = gsap.context(() => {
      gsap.fromTo(ref.current, { yPercent: speed * 100 }, {
        yPercent: -speed * 100, ease: 'none',
        scrollTrigger: { trigger: ref.current, start: 'top bottom', end: 'bottom top', scrub: true },
      })
    }, ref)
    return () => ctx.revert()
  }, [speed])
  return <div ref={ref} className={className}>{children}</div>
}
