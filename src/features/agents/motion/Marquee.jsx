import { useLayoutEffect, useRef } from 'react'
import { gsap, ScrollTrigger, reduced } from './gsap.js'

/* Banda de texto infinita. Acelera con la velocidad del scroll y cambia de sentido al subir. */
export default function Marquee({ children, speed = 28, className = '' }) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    if (reduced()) return
    const ctx = gsap.context(() => {
      const loop = gsap.to(ref.current.querySelector('.mq-track'), { xPercent: -50, duration: speed, ease: 'none', repeat: -1 })
      let dir = 1
      ScrollTrigger.create({
        onUpdate: (st) => {
          const v = st.getVelocity()
          if (v) dir = v > 0 ? 1 : -1
          gsap.to(loop, { timeScale: dir * (1 + Math.min(Math.abs(v) / 250, 5)), duration: 0.25, overwrite: true })
          gsap.to(loop, { timeScale: dir, duration: 1.2, delay: 0.25, ease: 'power2.out' })
        },
      })
    }, ref)
    return () => ctx.revert()
  }, [speed])
  return (
    <div ref={ref} className={'marquee ' + className} aria-hidden="true">
      <div className="mq-track"><div className="mq-set">{children}</div><div className="mq-set">{children}</div></div>
    </div>
  )
}
