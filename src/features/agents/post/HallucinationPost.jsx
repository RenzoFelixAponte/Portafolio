import { useLayoutEffect, useRef, useState, useEffect } from 'react'
import { gsap } from '../motion/gsap.js'
import Robot from '../components/Robot.jsx'
import './post.css'

/* Animación para redes (1080 × 1350, formato vertical de LinkedIn/Instagram), en bucle de ~18 s.
   Los números son de la corrida con Mistral-7B sobre los 30 problemas verificables (GSM8K + MBPP):
   RAG simple entregó 21 respuestas incorrectas; el multi-agente, 7 (15 correctas, 8 abstenciones).
   Para grabar: abrir /post/agentes en pantalla completa y capturar con Win + Alt + R u OBS. */

const W = 1080
const LANES = { rag: 290, ma: 790 }
const TOP = 490, GATE = 760, BIN = 905
const COLS = 6, GAP = 34

/* Orden fijo y mezclado de los resultados, para que la animación sea siempre igual */
const mix = (arr) => arr.map((v, i) => [((i * 37) % 30) + i / 100, v]).sort((a, b) => a[0] - b[0]).map((x) => x[1])
const RAG = mix([...Array(21).fill('bad'), ...Array(9).fill('ok')])
const MA = mix([...Array(15).fill('ok'), ...Array(7).fill('bad'), ...Array(8).fill('abs')])

const binPos = (lane, k) => ({ x: LANES[lane] - ((COLS - 1) * GAP) / 2 + (k % COLS) * GAP, y: BIN + Math.floor(k / COLS) * GAP })

const MECH = [
  ['La Observation la escribe el sistema', 'El modelo no puede inventarse lo que devolvió una herramienta.'],
  ['El Auditor verifica, no opina', 'Ejecuta el código con sus pruebas y rehace los cálculos por su cuenta.'],
  ['Un rechazo vuelve con su motivo', 'El error regresa al Investigador para que lo corrija. Hasta 3 rondas.'],
  ['Si no hay respaldo, se abstiene', 'Prefiere decir «no sé» a entregar una respuesta inventada.'],
]

/* embedded: se dibuja dentro de la página, escalado al ancho de su contenedor.
   Sin embedded: página completa en /post/agentes, para grabar. */
export default function HallucinationPost({ embedded = false }) {
  const stage = useRef(null), box = useRef(null)
  const [k, setK] = useState(1)
  const clean = new URLSearchParams(location.search).has('clean')

  useEffect(() => {
    if (embedded) {
      const ro = new ResizeObserver(([e]) => setK(e.contentRect.width / W))
      ro.observe(box.current)
      return () => ro.disconnect()
    }
    const fit = () => setK(Math.min(innerWidth / W, innerHeight / 1350))
    fit(); addEventListener('resize', fit)
    return () => removeEventListener('resize', fit)
  }, [embedded])

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ repeat: -1, repeatDelay: 0.4, defaults: { ease: 'expo.out' } })
      const show = (sel, at, d = 0.9) => tl.fromTo(sel, { yPercent: 110 }, { yPercent: 0, duration: d, stagger: 0.08 }, at)
      const hide = (sel, at) => tl.to(sel, { autoAlpha: 0, y: -30, duration: 0.5, ease: 'power2.in' }, at)

      /* reinicio de cada vuelta */
      tl.set('.pp-scene', { autoAlpha: 0, y: 0 }).set('.pp-dot', { autoAlpha: 0 }).set('.pp-n', { textContent: 0 })

      /* 1 · el problema */
      tl.set('.s1', { autoAlpha: 1 }, 0)
      show('.s1 .pp-l', 0.1, 1.1)
      tl.fromTo('.s1 .pp-card', { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.8 }, 1.0)
      tl.fromTo('.s1 .pp-q', { scale: 2.4, rotate: -14, autoAlpha: 0 }, { scale: 1, rotate: -5, autoAlpha: 1, duration: 0.45, ease: 'back.out(2)' }, 2.1)
      hide('.s1', 3.6)

      /* 2 · el experimento: dos carriles de respuestas */
      tl.set('.s2', { autoAlpha: 1 }, 4.0)
      show('.s2 .pp-l', 4.0)
      tl.fromTo('.s2 .pp-lane, .s2 .pp-gate', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6, stagger: 0.1 }, 4.5)

      let ri = 0, mi = 0, ai = 0
      RAG.forEach((c, i) => {
        const p = binPos('rag', ri++)
        tl.fromTo(`.d-rag-${i}`, { x: LANES.rag, y: TOP, autoAlpha: 0 }, { autoAlpha: 1, duration: 0.1 }, 5.0 + i * 0.09)
          .to(`.d-rag-${i}`, { x: p.x, y: p.y, duration: 0.7, ease: 'power2.in' }, 5.05 + i * 0.09)
      })
      MA.forEach((c, i) => {
        const t = 5.0 + i * 0.09
        tl.fromTo(`.d-ma-${i}`, { x: LANES.ma, y: TOP, autoAlpha: 0 }, { autoAlpha: 1, duration: 0.1 }, t)
          .to(`.d-ma-${i}`, { y: GATE - 22, duration: 0.45, ease: 'power2.in' }, t + 0.05)
        if (c === 'abs') {
          const x = LANES.ma + 130 + (ai % 2) * 30, y = GATE - 150 + Math.floor(ai++ / 2) * 30
          tl.to(`.d-ma-${i}`, { x, y, duration: 0.5, ease: 'power3.out' }, t + 0.5)
        } else {
          const p = binPos('ma', mi++)
          tl.to(`.d-ma-${i}`, { x: p.x, y: p.y, duration: 0.45, ease: 'power2.in' }, t + 0.5)
        }
      })
      tl.fromTo('.pp-gate', { scaleX: 1 }, { scaleX: 1.04, duration: 0.15, yoyo: true, repeat: 9, ease: 'none' }, 5.4)
      tl.to('.c-rag', { textContent: 21, snap: { textContent: 1 }, duration: 1, ease: 'power2.out' }, 8.4)
      tl.to('.c-ma', { textContent: 7, snap: { textContent: 1 }, duration: 1, ease: 'power2.out' }, 8.4)
      tl.fromTo('.s2 .pp-res', { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.1 }, 8.3)
      tl.fromTo('.s2 .pp-abs', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5 }, 8.0)
      hide('.s2', 11.2)
      tl.to('.pp-dot', { autoAlpha: 0, duration: 0.4 }, 11.2)

      /* 3 · cómo lo logra */
      tl.set('.s3', { autoAlpha: 1 }, 11.6)
      show('.s3 .pp-l', 11.6)
      tl.fromTo('.s3 .pp-m', { autoAlpha: 0, x: -40 }, { autoAlpha: 1, x: 0, duration: 0.7, stagger: 0.35 }, 12.1)
      hide('.s3', 15.4)

      /* 4 · cierre */
      tl.set('.s4', { autoAlpha: 1 }, 15.8)
      tl.fromTo('.s4 .pp-bot', { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.12 }, 15.8)
      show('.s4 .pp-l', 16.1)
      tl.fromTo('.s4 .pp-foot', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6 }, 16.8)
      tl.to({}, { duration: 2.2 })
      const t = new URLSearchParams(location.search).get('t')
      if (t !== null && !embedded) tl.pause(+t)
      /* Exportar video: ?clean expone un control para ir a un tiempo exacto (scripts/export-post.mjs) */
      if (!embedded && clean) {
        window.__post = {
          duration: tl.duration(),
          seek: (sec) => {
            tl.pause(sec)
            document.getAnimations().forEach((a) => { a.pause(); a.currentTime = sec * 1000 })
          },
        }
      }
    }, stage)
    return () => ctx.revert()
  }, [])

  const L = ({ children, cls = '' }) => <span className={'pp-m1 ' + cls}><span className="pp-l">{children}</span></span>

  const Stage = (
      <div className={'pp-stage' + (embedded ? ' embedded' : '')} ref={stage} style={{ transform: `scale(${k})` }}>
        <div className="pp-top"><span>Multi-Agent-ReAct</span><span>Renzo Felix · IA aplicada</span></div>

        {/* 1 */}
        <section className="pp-scene s1">
          <h1><L>Un modelo de 7B</L><L>responde igual de seguro</L><L cls="red"><em>cuando inventa.</em></L></h1>
          <div className="pp-card">
            <small>LLM · respuesta</small>
            «La función pasa todas las pruebas.»
            <b className="pp-q">¿VERIFICADO?</b>
          </div>
        </section>

        {/* 2 */}
        <section className="pp-scene s2">
          <h2><L>30 problemas que se pueden</L><L>comprobar: matemáticas y código.</L></h2>
          <div className="pp-lane" style={{ left: LANES.rag - 170 }}><b>RAG simple</b><small>entrega todo</small></div>
          <div className="pp-lane" style={{ left: LANES.ma - 170 }}><b>Multi-agente</b><small>con Auditor</small></div>
          <div className="pp-gate" style={{ left: LANES.ma - 150, top: GATE }}><span>AUDITOR</span></div>
          <div className="pp-abs" style={{ left: LANES.ma + 110, top: GATE - 200 }}>se abstuvo</div>
          {RAG.map((c, i) => <i key={'r' + i} className={`pp-dot ${c} d-rag-${i}`} />)}
          {MA.map((c, i) => <i key={'m' + i} className={`pp-dot ${c} d-ma-${i}`} />)}
          <div className="pp-res" style={{ left: LANES.rag - 170 }}><b className="pp-n c-rag">0</b><span>respuestas incorrectas<br />entregadas</span></div>
          <div className="pp-res" style={{ left: LANES.ma - 170 }}><b className="pp-n c-ma">0</b><span>respuestas incorrectas<br />entregadas</span></div>
          <div className="pp-legend"><span><i className="ok" />correcta</span><span><i className="bad" />incorrecta</span><span><i className="abs" />se abstuvo</span></div>
        </section>

        {/* 3 */}
        <section className="pp-scene s3">
          <h2><L>¿Cómo bajó</L><L><em>las alucinaciones?</em></L></h2>
          <ol>{MECH.map(([t, d], i) => <li className="pp-m" key={t}><span>0{i + 1}</span><div><b>{t}</b><p>{d}</p></div></li>)}</ol>
        </section>

        {/* 4 */}
        <section className="pp-scene s4">
          <div className="pp-bots">{['inv', 'aud', 'red'].map((r) => <div className="pp-bot" key={r}><Robot role={r} size={210} mood={r === 'aud' ? 'ok' : ''} /></div>)}</div>
          <h2><L>Agentes que</L><L><em>se revisan</em> entre sí.</L></h2>
          <div className="pp-foot">
            <span>LangGraph · Qwen2.5 / Mistral 7B · ChromaDB</span>
            <span>github.com/RenzoFelixAponte/Multi-Agent-ReAct</span>
          </div>
        </section>
      </div>
  )
  if (embedded) return <div className="pp-embed" ref={box} aria-label="Animación: cómo el Auditor reduce las respuestas incorrectas">{Stage}</div>
  return (
    <div className="pp-wrap">
      {Stage}
      {!clean && <p className="pp-hint">1080 × 1350 · bucle de 18 s · <code>?clean</code> oculta este texto para grabar · <code>?t=10</code> congela en el segundo 10</p>}
    </div>
  )
}
