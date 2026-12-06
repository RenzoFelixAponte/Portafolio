import { useLayoutEffect, useRef } from 'react'
import { gsap, reduced } from './gsap.js'

/* Título que sube línea por línea desde una máscara.
   lines: array de líneas; cada línea es texto o nodos (<em>…</em>).
   play: si se pasa, anima cuando es true (p. ej. al terminar el loader); si no, al entrar en pantalla. */
export default function SplitText({ as: Tag = 'h2', lines, className = '', play, delay = 0, stagger = 0.09 }) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    if (reduced()) return
    const ctx = gsap.context(() => {
      const inner = ref.current.querySelectorAll('.sl-i')
      gsap.set(inner, { yPercent: 115, rotate: 3 })
      const tween = { yPercent: 0, rotate: 0, duration: 1.15, ease: 'expo.out', stagger, delay }
      if (play === undefined) gsap.to(inner, { ...tween, scrollTrigger: { trigger: ref.current, start: 'top 85%' } })
      else if (play) gsap.to(inner, tween)
    }, ref)
    return () => ctx.revert()
  }, [play])
  return (
    <Tag ref={ref} className={'stx ' + className}>
      {lines.map((l, i) => <span className="sl" key={i}><span className="sl-i">{l}</span></span>)}
    </Tag>
  )
}
