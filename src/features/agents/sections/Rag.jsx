import { useLayoutEffect, useRef, useState } from 'react'
import { gsap, ScrollTrigger, reduced } from '../motion/gsap.js'
import SectionHead from '../components/SectionHead.jsx'
import { scrollToY } from '../motion/useSmoothScroll.js'
import RagMap from './RagMap.jsx'
import { GLOSS, RAG_STEPS } from '../data/rag.js'

/* En escritorio la sección se fija y el scroll avanza los pasos; en móvil avanza sola. */
export default function Rag() {
  const pin = useRef(null), st = useRef(null)
  const [step, setStep] = useState()
  useLayoutEffect(() => {
    if (reduced()) return
    const mm = gsap.matchMedia()
    mm.add('(min-width: 901px)', () => {
      setStep(0)
      st.current = ScrollTrigger.create({
        trigger: pin.current, start: 'top top+=80', end: () => '+=' + innerHeight * 2.2, pin: true,
        onUpdate: (s) => setStep(Math.min(RAG_STEPS.length - 1, Math.floor(s.progress * RAG_STEPS.length))),
      })
      return () => { st.current = null; setStep(undefined) }
    })
    return () => mm.revert()
  }, [])
  const pick = (i) => {
    const s = st.current
    if (s) scrollToY(s.start + ((i + 0.5) / RAG_STEPS.length) * (s.end - s.start), { duration: 1 })
  }
  return (
    <section className="ag-sec">
      <div className="wrap">
        <SectionHead eyebrow="Antes de empezar" lines={[<>Qué es un <em>RAG</em>,</>, 'en seis pasos']}
          lede="Es la forma estándar de hacer que un chatbot responda con tus documentos en vez de con su memoria. Baja para avanzar, o toca un paso." />
        <div ref={pin} className="ag-rv"><RagMap step={step} onPick={pick} /></div>
        <dl className="gloss ag-rv">{GLOSS.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>
      </div>
    </section>
  )
}
