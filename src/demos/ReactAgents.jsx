import { useEffect, useRef, useState } from 'react'
import AgentScene from './AgentScene.jsx'

/* Todo el contenido sale de las corridas reales del proyecto (50 consultas, Qwen2.5-7B, juez independiente). */

const AG = {
  inv: { n: 'Investigador', c: '#7E9CFF', i: 'I' },
  aud: { n: 'Auditor', c: '#C8A96A', i: 'A' },
  sys: { n: 'Sistema', c: '#8896B3', i: '·' },
}

const CODE_OK = `def remove_Occ(s, ch):
    first_index = s.find(ch)
    last_index = s.rfind(ch)
    if first_index == -1 or last_index == -1:
        return s
    if first_index == last_index:
        return s[:first_index] + s[first_index+1:]
    return s[:first_index] + s[first_index+1:last_index] + s[last_index+1:]`

const CASES = {
  codigo: {
    tab: 'Caso 1 · Un rechazo que corrige',
    sub: 'MBPP #11 · escribir una función con 3 pruebas',
    ask: 'Escribe una función que quite la primera y la última aparición de un carácter. Debe pasar: remove_Occ("hello","l") == "heo", remove_Occ("abcda","a") == "bcd", remove_Occ("PHP","P") == "H".',
    steps: [
      { a: 'inv', k: 'Ronda 1', ev: [['inv','aud','#7E9CFF']], t: 'Entrega una primera versión de la función (usaba replace).' },
      { a: 'aud', k: 'Ejecuta el código', ev: [['aud','inv','#ff7a7a']], t: 'No pregunta si «parece correcto»: corre las pruebas del enunciado.', code: 'assert remove_Occ("abcda","a") == "bcd"\nAssertionError', stamp: 'no' },
      { a: 'sys', k: 'Vuelve al Investigador', t: 'El error entra como retroalimentación y empieza la ronda 2.' },
      { a: 'inv', k: 'Thought', t: 'La solución anterior falló porque usó replace. Debo encontrar el índice de la primera y la última aparición y construir la cadena sin ellos.' },
      { a: 'inv', k: 'Action · python', ev: [['inv','aud','#7E9CFF']], t: 'Escribe la función con find y rfind y la ejecuta con las tres pruebas.', code: CODE_OK },
      { a: 'sys', k: 'Observation', t: 'ok · la escribe siempre el sistema, nunca el modelo, porque un modelo de 7B tiende a inventarse el resultado.' },
      { a: 'aud', k: 'Ejecuta el código entregado', ev: [['aud','red','#4fd1a5']], t: 'Todas las pruebas pasaron.', stamp: 'ok' },
    ],
  },
  opina: {
    tab: 'Caso 2 · Cuando el auditor falla',
    sub: 'GSM8K · problema de matemáticas',
    ask: 'Una túnica lleva 2 bolts de fibra azul y la mitad de esa cantidad de fibra blanca. ¿Cuántos bolts lleva en total?',
    steps: [
      { a: 'inv', k: 'Final', ev: [['inv','aud','#7E9CFF']], t: 'La respuesta es 3 bolts.' },
      { a: 'aud', k: 'Revisión en texto libre', ev: [['aud','inv','#ff7a7a']], t: '«El cálculo debe ser 2 + 2/2 = 3, lo cual es correcto, pero la interpretación inicial fue incorrecta.»', stamp: 'no' },
      { a: 'sys', k: 'Se repite 3 veces', ev: [['inv','aud','#7E9CFF'],['aud','inv','#ff7a7a'],['inv','aud','#7E9CFF'],['aud','inv','#ff7a7a']], t: 'El auditor rechaza la respuesta correcta cada vez. Al llegar al límite, el sistema se abstiene.' },
      { a: 'sys', k: 'Resultado', t: 'El RAG simple respondió 3. El multi-agente no respondió nada.', stamp: 'warn' },
      { a: 'aud', k: 'Lo que cambiamos', ev: [['inv','aud','#7E9CFF'],['aud','red','#4fd1a5']], t: 'Ahora el auditor resuelve el problema por su cuenta, sin ver la respuesta, y solo rechaza si los números no coinciden. Antes opinaba; ahora verifica.', stamp: 'ok' },
    ],
  },
}

const STAMP = {
  ok: ['APROBADO', '#4fd1a5'],
  no: ['RECHAZADO', '#ff7a7a'],
  warn: ['SE ABSTUVO', '#f0b429'],
}

function Trace() {
  const keys = Object.keys(CASES)
  const [key, setKey] = useState(keys[0])
  const [n, setN] = useState(0)
  const c = CASES[key]
  const endRef = useRef(null)
  const [burst, setBurst] = useState(null)

  useEffect(() => { setN(0) }, [key])
  useEffect(() => {
    const st = c.steps[n - 1]
    if (st?.ev) setBurst({ id: key + n, list: st.ev })
  }, [n, key])
  const act = n > 0 && c.steps[n - 1].a !== 'sys' ? c.steps[n - 1].a : null
  useEffect(() => {
    if (n >= c.steps.length) return
    const id = setTimeout(() => setN((x) => x + 1), n === 0 ? 500 : 1500)
    return () => clearTimeout(id)
  }, [n, c])
  useEffect(() => { if (n > 1) endRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }) }, [n])

  return (
    <div className="demo-block">
      <h3>Una corrida real, paso a paso</h3>
      <div style={{ display: 'flex', gap: '.5rem', flexWrap: 'wrap', marginBottom: '1.2rem' }}>
        {keys.map((k) => <button key={k} className={'chip' + (key === k ? ' on' : '')} onClick={() => setKey(k)}>{CASES[k].tab}</button>)}
        <button className="chip" onClick={() => setN(0)} style={{ marginLeft: 'auto' }}>↻ repetir</button>
      </div>

      <div className="arch-grid" style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1.1fr) minmax(0,1fr)', gap: '1.2rem', alignItems: 'start' }}>
        <div className="panel" style={{ padding: 0, overflow: 'hidden', position: 'sticky', top: 90, height: 480, background: 'radial-gradient(ellipse at 50% 40%, #16305c 0%, #081428 70%)' }}>
          <AgentScene active={act} burst={burst} />
        </div>
        <div className="panel" style={{ padding: 0, overflow: 'hidden' }}>
      
        <div style={{ padding: '1rem 1.4rem', borderBottom: '1px solid #ffffff14', background: '#ffffff08' }}>
          <div className="mono" style={{ fontSize: '.7rem', color: 'var(--mute-d)', letterSpacing: '.08em' }}>{c.sub.toUpperCase()}</div>
          <div style={{ marginTop: '.4rem', fontSize: '.95rem' }}>{c.ask}</div>
        </div>
        <div style={{ padding: '1.2rem 1.4rem', maxHeight: 480, overflowY: 'auto', overflowX: 'hidden', display: 'grid', gap: '1rem' }}>
          {c.steps.slice(0, n).map((s, i) => {
            const ag = AG[s.a]
            return (
              <div key={key + i} style={{ display: 'grid', gridTemplateColumns: '38px minmax(0,1fr)', gap: '.8rem', animation: 'fadeUp .45s both' }}>
                <div style={{ width: 38, height: 38, borderRadius: '50%', display: 'grid', placeItems: 'center', background: ag.c + '22', border: `1.5px solid ${ag.c}`, fontSize: '1rem' }}>{ag.i}</div>
                <div>
                  <div style={{ display: 'flex', gap: '.6rem', alignItems: 'baseline', flexWrap: 'wrap' }}>
                    <b style={{ color: ag.c, fontSize: '.85rem' }}>{ag.n}</b>
                    <span className="mono" style={{ fontSize: '.7rem', color: 'var(--mute-d)' }}>{s.k}</span>
                    {s.stamp && <span className="mono" style={{ marginLeft: 'auto', fontSize: '.72rem', fontWeight: 700, letterSpacing: '.1em', color: STAMP[s.stamp][1], border: `2px solid ${STAMP[s.stamp][1]}`, borderRadius: 6, padding: '.15rem .55rem', transform: 'rotate(-3deg)' }}>{STAMP[s.stamp][0]}</span>}
                  </div>
                  <div style={{ marginTop: '.3rem', fontSize: '.92rem', lineHeight: 1.55, color: '#D5DCEB' }}>{s.t}</div>
                  {s.code && <pre className="mono" style={{ margin: '.6rem 0 0', padding: '.8rem 1rem', background: '#050E1F', border: '1px solid #ffffff14', borderRadius: 8, fontSize: '.75rem', lineHeight: 1.6, overflowX: 'auto', maxWidth: '100%', color: '#B9C6E0' }}>{s.code}</pre>}
                </div>
              </div>
            )
          })}
          {n < c.steps.length && <div className="mono" style={{ fontSize: '.75rem', color: 'var(--mute-d)' }}>● ● ● trabajando…</div>}
          <div ref={endRef} />
        </div>
        </div>
      </div>
      <p className="small" style={{ marginTop: '.8rem' }}>Trazas reales guardadas por el sistema en la corrida de 50 consultas. Los textos se resumieron y tradujeron; el código y los veredictos son los originales.</p>
    </div>
  )
}

/* ---------- Resultados ---------- */
const BARS = [
  ['Fidelidad', 'cuánto de la respuesta está respaldado por la evidencia', 80, 68, v => (v / 100).toFixed(2).replace('.', ',')],
  ['Respuestas incorrectas entregadas', 'menos es mejor', 10, 17, v => v + ' %'],
]

function useInView() {
  const ref = useRef(null)
  const [on, setOn] = useState(false)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setOn(true), { threshold: 0.3 })
    if (ref.current) io.observe(ref.current)
    return () => io.disconnect()
  }, [])
  return [ref, on]
}

const CARDS = [
  { t: 'Preguntas de Wikipedia', a: '0,84', b: '0,66', u: 'fidelidad', good: true },
  { t: 'Código en Python', a: '13', b: '11', u: 'aciertos de 15 · 0 códigos incorrectos entregados (el RAG simple: 4)', good: true },
  { t: 'Matemáticas', a: '9', b: '14', u: 'aciertos de 15 · aquí el RAG simple gana', good: false },
]

function Results() {
  const [ref, on] = useInView()
  return (
    <div className="demo-block" ref={ref}>
      <h3>Qué pasó en 50 consultas</h3>
      <div className="grid-3-1">
        <div className="panel">
          <div style={{ display: 'flex', gap: '1.4rem', fontSize: '.8rem', marginBottom: '1.4rem' }}>
            <span><i style={{ display: 'inline-block', width: 12, height: 12, background: '#7E9CFF', borderRadius: 3, marginRight: 6 }} />Multi-agente con auditor</span>
            <span><i style={{ display: 'inline-block', width: 12, height: 12, background: '#8896B3', borderRadius: 3, marginRight: 6 }} />RAG simple</span>
          </div>
          {BARS.map(([t, d, a, b, f]) => (
            <div key={t} style={{ marginBottom: '1.6rem' }}>
              <div style={{ fontWeight: 600 }}>{t}</div>
              <div className="small" style={{ marginBottom: '.5rem' }}>{d}</div>
              {[[a, '#7E9CFF'], [b, '#8896B3']].map(([v, col], i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '.7rem', marginBottom: '.35rem' }}>
                  <div style={{ flex: 1, background: '#ffffff0d', borderRadius: 6, height: 22, overflow: 'hidden' }}>
                    <div style={{ width: on ? v + '%' : 0, height: '100%', background: col, borderRadius: 6, transition: 'width 1.1s cubic-bezier(.2,.7,.2,1)' }} />
                  </div>
                  <b className="mono" style={{ width: 52, fontSize: '.9rem' }}>{f(v)}</b>
                </div>
              ))}
            </div>
          ))}
          <div className="small">Cuesta más: ≈ 58 s por consulta frente a ≈ 14 s del RAG simple.</div>
        </div>
        <div style={{ display: 'grid', gap: '.8rem', alignContent: 'start' }}>
          {CARDS.map((c) => (
            <div key={c.t} className="panel" style={{ padding: '1rem 1.2rem' }}>
              <div className="label">{c.t}</div>
              <div style={{ fontFamily: 'Fraunces', fontSize: '1.9rem' }}>
                <span style={{ color: c.good ? '#4fd1a5' : '#ff7a7a' }}>{c.a}</span> <span style={{ color: 'var(--mute-d)', fontSize: '1.1rem' }}>vs {c.b}</span>
              </div>
              <div className="small">{c.u}</div>
            </div>
          ))}
        </div>
      </div>
      <p className="small" style={{ marginTop: '1rem' }}>Modelo de 7B en una GPU T4 y un juez independiente de 120B. Con solo 50 consultas, ninguna diferencia es estadísticamente significativa; lo que se repitió en las dos corridas es que el auditor entrega menos respuestas incorrectas, a cambio de abstenerse más y de tardar más.</p>
    </div>
  )
}

export default function ReactAgents() {
  return (
    <>
      <Trace />
      <Results />
    </>
  )
}
