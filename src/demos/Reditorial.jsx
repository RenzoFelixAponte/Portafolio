import { useEffect, useRef, useState } from 'react'

const TOPICS = {
  'UF0510 · Atención al cliente': ['Comunicación con el cliente', 'Gestión de quejas y reclamaciones', 'Calidad del servicio', 'Protección de datos del consumidor'],
  'MF1446 · Orientación laboral': ['El mercado de trabajo', 'Búsqueda activa de empleo', 'La entrevista de trabajo', 'Derechos del trabajador'],
  'UF0349 · Prevención de riesgos': ['Conceptos básicos de seguridad', 'Riesgos generales y su prevención', 'Primeros auxilios', 'Gestión de la prevención'],
}
const AGENTS = [
  ['Lector de normativa', 'lee el BOE y extrae capacidades y criterios'],
  ['Arquitecto', 'diseña unidades, objetivos y evaluación'],
  ['Redactores ×8', 'escriben contenido en paralelo'],
  ['Generador de actividades', 'crea ejercicios e interactivos'],
  ['Revisor anti-alucinaciones', 'contrasta cada dato con la fuente'],
]

function Pipeline() {
  const [topic, setTopic] = useState(Object.keys(TOPICS)[0])
  const [step, setStep] = useState(-1)
  const [log, setLog] = useState([])
  const [secs, setSecs] = useState(0)
  const timer = useRef()
  const logRef = useRef()

  useEffect(() => { logRef.current?.scrollTo(0, 1e5) }, [log])
  useEffect(() => () => clearInterval(timer.current), [])

  const run = () => {
    clearInterval(timer.current)
    setStep(0); setSecs(0)
    setLog([[`c`, `$ generar_libro("${topic}")`]])
    const units = TOPICS[topic]
    const script = [
      [0, 'k', 'lector  → BOE-A-2011-xxxx descargado'], [0, 'k', 'lector  → 4 capacidades · 12 criterios de evaluación'],
      [1, 'k', 'arquitecto → ' + units.length + ' unidades didácticas'], [1, 'k', 'arquitecto → 28 objetivos de aprendizaje'],
      ...units.map((u, i) => [2, 's', `redactor_${i + 1} → UD${i + 1} «${u}» · 3.1k palabras`]),
      [3, 'k', 'actividades → 24 ejercicios · 6 interactivos'],
      [4, 'g', 'revisor ✓ 312 afirmaciones contrastadas'], [4, 'r', 'revisor ✗ 2 datos sin fuente → reescritos'], [4, 'g', 'revisor ✓ libro aprobado'],
    ]
    let i = 0
    timer.current = setInterval(() => {
      if (i >= script.length) { clearInterval(timer.current); setStep(5); return }
      const [st, c, t] = script[i++]
      setStep(st); setSecs((s) => s + Math.round(900 / script.length))
      setLog((l) => [...l, [c, t]])
    }, 650)
  }

  const done = step === 5
  const mins = Math.floor(secs / 60)
  return (
    <div className="grid-3-1">
      <div className="panel">
        <div className="label">1 · Elige una unidad formativa</div>
        <div className="row" style={{ marginBottom: '1.4rem' }}>
          {Object.keys(TOPICS).map((t) => <button key={t} className={'chip' + (t === topic ? ' on' : '')} onClick={() => setTopic(t)}>{t}</button>)}
        </div>
        <button className="btn btn-light" onClick={run} style={{ marginBottom: '1.5rem' }}>{step >= 0 && !done ? 'Generando…' : '▶ Generar libro'}</button>
        <div style={{ display: 'grid', gap: '.45rem' }}>
          {AGENTS.map(([n, d], k) => {
            const st = step > k ? 'done' : step === k ? 'run' : 'idle'
            return (
              <div key={n} style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '.8rem 1rem', borderRadius: 10, transition: '.4s',
                border: '1px solid ' + (st === 'run' ? 'var(--blue-soft)' : 'rgba(245,241,232,.08)'),
                background: st === 'run' ? 'rgba(47,91,234,.18)' : st === 'done' ? 'rgba(79,209,165,.06)' : 'transparent', opacity: st === 'idle' ? .45 : 1 }}>
                <div className="mono" style={{ width: 28, height: 28, borderRadius: 8, background: 'var(--navy)', display: 'grid', placeItems: 'center', color: st === 'done' ? '#4fd1a5' : 'var(--gold)' }}>{st === 'done' ? '✓' : `0${k + 1}`}</div>
                <div style={{ flex: 1 }}><b style={{ fontWeight: 500, fontSize: '.92rem' }}>{n}</b><div className="small">{d}</div></div>
                {st === 'run' && <span className="mono" style={{ color: 'var(--blue-soft)' }}>trabajando…</span>}
              </div>
            )
          })}
        </div>
      </div>
      <div className="panel" style={{ display: 'flex', flexDirection: 'column' }}>
        <div className="label">Registro de agentes</div>
        <div className="log" ref={logRef} style={{ flex: 1, minHeight: 220 }}>
          {log.length === 0 && <div className="c">// pulsa «Generar libro»</div>}
          {log.map(([c, t], k) => <div key={k} className={c}>{t}</div>)}
        </div>
        <div style={{ marginTop: '1rem', padding: '1rem 1.2rem', borderRadius: 10, background: done ? 'var(--gold)' : 'rgba(245,241,232,.05)', color: done ? 'var(--navy)' : 'inherit', display: 'flex', justifyContent: 'space-between', alignItems: 'center', transition: '.4s' }}>
          <span className="mono">{done ? 'libro listo para publicar' : 'tiempo simulado'}</span>
          <b style={{ fontFamily: 'Fraunces', fontWeight: 500, fontSize: '1.5rem' }}>{mins} min</b>
        </div>
        <div className="small" style={{ marginTop: '.6rem' }}>Antes: ~3 horas por libro de forma manual.</div>
      </div>
    </div>
  )
}

const INITIAL = [
  { id: 1, type: 'h', text: 'UD1 · Comunicación con el cliente' },
  { id: 2, type: 'p', text: 'La comunicación efectiva es la base de una buena atencion al cliente.' },
  { id: 3, type: 'p', text: 'Existen tres tipos de comunicación: verbal, no verbal y escrita.' },
  { id: 4, type: 'q', text: 'Recuerda: escuchar es tan importante como hablar.' },
]
const ACTIONS = [
  { tool: 'fix_text', args: { block: 2, find: 'atencion', replace: 'atención' }, apply: (b) => b.map((x) => x.id === 2 ? { ...x, text: x.text.replace('atencion', 'atención') } : x), hit: 2 },
  { tool: 'insert_block', args: { after: 3, type: 'list' }, apply: (b) => { const i = b.findIndex((x) => x.id === 3); const n = [...b]; n.splice(i + 1, 0, { id: 5, type: 'l', text: 'Verbal: palabras y tono · No verbal: gestos y postura · Escrita: correos y chats' }); return n }, hit: 5 },
  { tool: 'move_block', args: { block: 4, to: 'after:1' }, apply: (b) => { const q = b.find((x) => x.id === 4); const n = b.filter((x) => x.id !== 4); n.splice(1, 0, q); return n }, hit: 4 },
  { tool: 'insert_activity', args: { after: 5, kind: 'quiz' }, apply: (b) => [...b, { id: 6, type: 'a', text: '¿Qué tipo de comunicación es una sonrisa? ○ Verbal  ● No verbal  ○ Escrita' }], hit: 6 },
]

function Editor() {
  const [blocks, setBlocks] = useState(INITIAL)
  const [n, setN] = useState(0)
  const [hit, setHit] = useState(null)
  const [calls, setCalls] = useState([])
  const step = () => {
    if (n >= ACTIONS.length) { setBlocks(INITIAL); setN(0); setCalls([]); setHit(null); return }
    const a = ACTIONS[n]
    setBlocks(a.apply); setHit(a.hit); setN(n + 1)
    setCalls((c) => [...c, a])
  }
  const style = (t) => ({
    h: { fontFamily: 'Fraunces', fontSize: '1.6rem', fontWeight: 400 },
    p: {}, q: { borderLeft: '3px solid var(--gold)', paddingLeft: '1rem', fontStyle: 'italic', color: 'var(--muted)' },
    l: { background: 'var(--cream-2)', padding: '.8rem 1rem', borderRadius: 8, fontSize: '.92rem' },
    a: { border: '1px dashed var(--blue)', padding: '.8rem 1rem', borderRadius: 8, fontSize: '.92rem', color: 'var(--blue)' },
  }[t])
  return (
    <div className="grid-3-1">
      <div className="panel light" style={{ minHeight: 360 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.4rem' }}>
          <span className="mono" style={{ color: 'var(--muted)' }}>Editor de libros · vista de la persona</span>
          <span className="mono" style={{ color: 'var(--blue)' }}>● IA conectada</span>
        </div>
        <div style={{ display: 'grid', gap: '.9rem' }}>
          {blocks.map((b) => (
            <div key={b.id} style={{ ...style(b.type), transition: 'background .6s, box-shadow .6s', borderRadius: 8, boxShadow: hit === b.id ? '0 0 0 2px var(--blue)' : 'none', background: hit === b.id ? 'rgba(47,91,234,.08)' : style(b.type).background }}>
              {b.text}
            </div>
          ))}
        </div>
      </div>
      <div className="panel" style={{ display: 'flex', flexDirection: 'column' }}>
        <div className="label">Llamadas MCP de la IA</div>
        <div className="log" style={{ flex: 1 }}>
          {calls.length === 0 && <div className="c">// la IA aún no ha hecho cambios</div>}
          {calls.map((c, k) => <div key={k}><span className="k">{c.tool}</span><span className="c">(</span><span className="s">{JSON.stringify(c.args)}</span><span className="c">)</span> <span className="g">✓</span></div>)}
        </div>
        <button className="btn btn-light" onClick={step} style={{ marginTop: '1rem', justifyContent: 'center' }}>
          {n >= ACTIONS.length ? '↺ Reiniciar' : `▶ Siguiente acción de la IA (${n + 1}/${ACTIONS.length})`}
        </button>
        <div className="small" style={{ marginTop: '.6rem' }}>4 de las 27 acciones reales del editor.</div>
      </div>
    </div>
  )
}

const CLAIMS = [
  { t: 'El plazo para responder una reclamación es de un mes', ok: true, why: 'Coincide con el art. 21.3 de la norma fuente.' },
  { t: 'las hojas de reclamaciones son obligatorias en todos los comercios', ok: true, why: 'Respaldado por la normativa de consumo citada.' },
  { t: 'y la multa mínima por no tenerlas es de 50.000 euros', ok: false, why: 'Dato inventado: la fuente no menciona esa cifra. Se reescribe sin el número.' },
  { t: 'El cliente puede pedir una copia sellada', ok: true, why: 'Coincide con el apartado 4 de la fuente.' },
]
function Reviewer() {
  const [state, setState] = useState('idle')
  const [sel, setSel] = useState(null)
  const go = () => { setState('run'); setSel(null); setTimeout(() => setState('done'), 1400) }
  return (
    <div className="panel light">
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap', marginBottom: '1.2rem' }}>
        <span className="mono" style={{ color: 'var(--muted)' }}>Párrafo escrito por un agente redactor</span>
        <button className="btn btn-primary" onClick={go} style={{ padding: '.6rem 1.3rem' }}>{state === 'run' ? 'Revisando contra la fuente…' : '✓ Pasar por el revisor'}</button>
      </div>
      <p style={{ fontSize: '1.15rem', lineHeight: 2 }}>
        {CLAIMS.map((c, k) => {
          const bg = state !== 'done' ? 'transparent' : c.ok ? 'rgba(31,157,116,.15)' : 'rgba(217,68,58,.18)'
          return <span key={k} onClick={() => state === 'done' && setSel(k)} style={{ background: bg, padding: '2px 4px', borderRadius: 4, cursor: state === 'done' ? 'pointer' : 'default', textDecoration: state === 'done' && !c.ok ? 'line-through' : 'none', textDecorationColor: 'var(--bad)', transition: '.5s' }}>{c.t}{k === 1 ? ', ' : '. '}</span>
        })}
      </p>
      <div style={{ marginTop: '1rem', minHeight: 44, fontSize: '.92rem', color: 'var(--muted)' }}>
        {state === 'done' && sel === null && <>Revisión terminada: <b style={{ color: 'var(--ok)' }}>3 afirmaciones verificadas</b>, <b style={{ color: 'var(--bad)' }}>1 inventada</b>. Haz clic en una frase para ver por qué.</>}
        {state === 'done' && sel !== null && <><b style={{ color: CLAIMS[sel].ok ? 'var(--ok)' : 'var(--bad)' }}>{CLAIMS[sel].ok ? '✓ Verificado' : '✗ Bloqueado'}:</b> {CLAIMS[sel].why}</>}
      </div>
    </div>
  )
}

export default function Reditorial() {
  return (
    <>
      <div className="demo-block"><h3>1. El equipo de agentes escribe un libro</h3><p>Elige una unidad formativa y mira cómo cada agente hace su parte, desde leer la normativa hasta aprobar el libro.</p><Pipeline /></div>
      <div className="demo-block"><h3>2. La IA edita el libro en vivo (MCP)</h3><p>El editor expone acciones como herramientas MCP. La IA corrige, inserta y mueve bloques, y la persona ve cada cambio al instante.</p><Editor /></div>
      <div className="demo-block" style={{ marginBottom: 0 }}><h3>3. El revisor anti-alucinaciones</h3><p>Antes de publicar, cada afirmación se contrasta con la norma fuente. Lo que no tiene respaldo se bloquea.</p><Reviewer /></div>
    </>
  )
}
