import { useEffect } from 'react'
import Lenis from 'lenis'
import { gsap, ScrollTrigger, reduced } from './gsap.js'

/* Instancia activa, para que cualquier sección pueda desplazar la página. */
let active = null
export const scrollToY = (y, opts) => (active ? active.scrollTo(y, opts) : window.scrollTo({ top: y, behavior: 'smooth' }))

/* Scroll suave con Lenis, sincronizado con ScrollTrigger. Vive mientras la página esté montada. */
export function useSmoothScroll() {
  useEffect(() => {
    if (reduced()) return
    const html = document.documentElement
    const prev = html.style.scrollBehavior
    html.style.scrollBehavior = 'auto'
    const lenis = new Lenis({ duration: 1.15, easing: (t) => 1 - Math.pow(1 - t, 4) })
    active = lenis
    lenis.on('scroll', ScrollTrigger.update)
    const tick = (t) => lenis.raf(t * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    const onAnchor = (e) => {
      const a = e.target.closest('a[href^="#"]')
      if (!a) return
      const el = document.querySelector(a.getAttribute('href'))
      if (el) { e.preventDefault(); lenis.scrollTo(el, { offset: -70 }) }
    }
    document.addEventListener('click', onAnchor)
    return () => {
      document.removeEventListener('click', onAnchor)
      gsap.ticker.remove(tick)
      lenis.destroy()
      active = null
      html.style.scrollBehavior = prev
    }
  }, [])
}
