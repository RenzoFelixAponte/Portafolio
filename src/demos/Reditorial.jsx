import ArchMap from '../ArchMap.jsx'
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


/* ---------- Arquitectura recorrida ---------- */
const AN = {
  src: [80, 70, 'Fuentes BOE · papers', '#3FB37F'], ing: [245, 70, 'Chunks + embeddings', '#9AA5B8'], pg: [410, 70, 'pgvector · híbrida', '#4C8DF6'],
  rr: [575, 70, 'Re-ranking', '#E5484D'], pl: [750, 70, 'Planificador', '#F08A3C'], plan: [920, 70, 'Plan por tema', '#F08A3C'],
  a1: [300, 215, 'Agente tema 1', '#F08A3C'], a2: [500, 215, 'Agente tema 2', '#F08A3C'], a3: [700, 215, 'Agente tema 3', '#F08A3C'],
  router: [930, 215, 'Model router', '#C8A96A'], fast: [1110, 140, 'Modelo rápido', '#3FB37F'], reason: [1110, 290, 'Razonamiento', '#E5484D'],
  mcp: [400, 360, 'Servidor MCP', '#4C8DF6'], ed: [600, 360, 'Editor de bloques', '#8B5CF6'], rules: [790, 360, 'Reglas sin LLM', '#9AA5B8'], judge: [960, 360, 'LLM-as-Judge', '#E5484D'],
  kb: [200, 490, 'Base de referencia', '#4C8DF6'], corr: [420, 490, 'Agentes corrección', '#8B5CF6'], pub: [790, 490, 'Publicación', '#3FB37F'], hum: [990, 490, '~10 expertos', '#C8A96A'],
}
const AS = {
  libro: { l: 'Generar un libro', c: '#F08A3C', path: [
    ['pg', 'pl', 'recupera la normativa'], ['pl', 'plan', 'temas y subtemas'], ['plan', 'a1', 'fan-out: un agente por tema'], ['plan', 'a2', 'en paralelo'], ['plan', 'a3', 'en paralelo'],
    ['a2', 'mcp', 'escribe en orden 1.1 → 1.2 → 1.3'], ['mcp', 'ed', 'edición por AST'], ['ed', 'rules', 'esquema · fuentes citadas'], ['rules', 'judge', 'rúbrica → JSON'], ['judge', 'pub', 'pasa'], ['pub', 'hum', 'revisión esporádica']] },
  rag: { l: 'Buscar fuentes (RAG)', c: '#4C8DF6', path: [
    ['src', 'ing', 'trocea y vectoriza'], ['ing', 'pg', 'vectores + metadatos'], ['pg', 'rr', 'coseno + BM25 → top 50'], ['rr', 'a2', 'top 5 al agente']] },
  juez: { l: 'El juez rechaza', c: '#E5484D', path: [
    ['a2', 'mcp', 'propone un bloque'], ['mcp', 'ed', 'aplica el cambio'], ['ed', 'judge', 'factualidad · coherencia'], ['judge', 'a2', 'falla: feedback al agente', -120], ['a2', 'mcp', 'corrige y reintenta']] },
  correccion: { l: 'Agentes de corrección', c: '#8B5CF6', path: [
    ['corr', 'kb', 'consulta el dato exacto'], ['corr', 'mcp', 'propone el cambio'], ['mcp', 'judge', 'filtra antes del humano'], ['judge', 'ed', 'pasa'], ['ed', 'hum', 'el experto acepta o rechaza', 40]] },
  router: { l: 'Model router', c: '#C8A96A', path: [
    ['a2', 'router', 'llega una tarea'], ['router', 'fast', 'formato · clasificar'], ['router', 'reason', 'planificar · razonar']] },
}
const ADECO = (<>
  <text x="20" y="22" fill="#4C8DF6" fontSize="12" fontFamily="JetBrains Mono">recuperación y planificación</text>
  <rect x="200" y="160" width="600" height="110" rx="12" fill="#F08A3C0c" stroke="#F08A3C" strokeDasharray="5 5" opacity=".6" />
  <text x="212" y="180" fill="#F08A3C" fontSize="12" fontFamily="JetBrains Mono">redacción en paralelo · un agente por tema</text>
  <rect x="300" y="305" width="760" height="110" rx="12" fill="#4C8DF60a" stroke="#4C8DF6" strokeDasharray="5 5" opacity=".5" />
  <text x="312" y="325" fill="#4C8DF6" fontSize="12" fontFamily="JetBrains Mono">herramientas MCP tipadas + compuerta automática</text>
</>)

const CAPS = [
  ['Multi-agente', 'un agente por tema redacta en paralelo y en orden'],
  ['RAG híbrido', 'pgvector + BM25 y re-ranking sobre BOE y currículos'],
  ['MCP', '27 acciones tipadas para que la IA edite el libro en vivo'],
  ['LLM-as-Judge', 'compuerta automática antes de cualquier revisor humano'],
  ['Model router', 'modelo rápido o de razonamiento según la tarea'],
  ['LoRA / QLoRA', 'modelos más livianos desplegados en AWS y Azure'],
  ['Vigilancia normativa', 'avisa qué cursos y módulos cambian con el BOE'],
  ['Interactivos', 'aulas 3D, árboles de decisión y flashcards generados'],
]
function Capacidades() {
  return (
    <div className="demo-block">
      <h3>Lo que construí</h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: '.8rem' }}>
        {CAPS.map(([h, t]) => (
          <div key={h} className="panel" style={{ padding: '1.1rem' }}>
            <div style={{ fontFamily: 'Fraunces', fontSize: '1.25rem', color: 'var(--gold)', marginBottom: '.3rem' }}>{h}</div>
            <div style={{ fontSize: '.88rem', color: 'var(--mute-d)' }}>{t}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ---------- Impacto ---------- */
function Impacto() {
  const X = [['2.000+', 'libros generados'], ['3 h → 15 min', 'por libro'], ['200 → 10', 'personas revisando'], ['27', 'acciones MCP para editar en vivo']]
  return (
    <div className="demo-block">
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: '1.5rem', padding: '1rem 0 .5rem' }}>
        {X.map(([b, t]) => (
          <div key={t}>
            <div style={{ fontFamily: 'Fraunces', fontWeight: 300, fontSize: 'clamp(2.2rem,4vw,3.4rem)', color: 'var(--gold)', lineHeight: 1 }}>{b}</div>
            <div style={{ color: 'var(--mute-d)', marginTop: '.4rem' }}>{t}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ---------- Vigilancia normativa ---------- */
const COURSES = [
  { n: 'Manipulación de alimentos', h: '6 h', mods: ['M1 Riesgos alimentarios', 'M2 Higiene y control de alérgenos', 'M3 Limpieza y desinfección'], hit: [1, 2] },
  { n: 'Técnico Superior en Dietética', h: '2.000 h', mods: ['M4 Microbiología', 'M5 Seguridad alimentaria'], hit: [1] },
  { n: 'Actividades auxiliares en restaurante y bar', h: '400 h', mods: ['M1 Aprovisionamiento', 'M2 Higiene en sala'], hit: [1] },
  { n: 'Protección de datos', h: '2 h', mods: ['M1 RGPD', 'M2 Derechos'], hit: [] },
  { n: 'PRL · Operario de planta', h: '6 h', mods: ['M1 Riesgos', 'M2 EPIs'], hit: [] },
]
const ST = { ok: ['Vigente', '#1F9D74'], scan: ['Revisando…', '#9AA5B8'], bad: ['Obsoleto', '#C0563A'], prop: ['Propuesta lista', '#C8A96A'] }
function Vigilancia() {
  const [phase, setPhase] = useState(0) // 0 idle 1 llega 2 escanea 3 afectados 4 propuesta 5 aprobado
  const [scan, setScan] = useState(-1)
  const [open, setOpen] = useState(0)
  const timers = useRef([])
  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms))
  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  const start = () => {
    timers.current.forEach(clearTimeout); timers.current = []
    setPhase(1); setScan(-1)
    later(() => setPhase(2), 900)
    COURSES.forEach((_, i) => later(() => setScan(i), 1100 + i * 450))
    later(() => setPhase(3), 1100 + COURSES.length * 450 + 200)
    later(() => setPhase(4), 1100 + COURSES.length * 450 + 1600)
  }
  const state = (c, i) => {
    if (phase >= 5) return 'ok'
    if (phase === 2 && i === scan) return 'scan'
    if (phase >= 3 && c.hit.length) return phase >= 4 ? 'prop' : 'bad'
    return 'ok'
  }
  const affected = COURSES.filter((c) => c.hit.length)
  const nBad = phase >= 3 && phase < 5 ? affected.length : 0
  const c = COURSES[open]
  return (
    <div className="demo-block">
      <h3>Vigilancia normativa: llega un cambio del BOE</h3>
      <div style={{ display: 'flex', gap: '.6rem', flexWrap: 'wrap', marginBottom: '1rem', alignItems: 'center' }}>
        <button className="btn btn-primary" style={{ padding: '.55rem 1.2rem', background: 'var(--blue)', color: '#fff' }} onClick={start}>▶ Publicar «Nuevo reglamento de higiene alimentaria»</button>
        {phase === 4 && <button className="chip on" onClick={() => setPhase(5)}>✓ Aprobar propuestas</button>}
      </div>
      <div className="grid-3-1">
        <div className="panel light" style={{ background: '#F4F3EF', color: '#1b1b1b', padding: '1.2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '.8rem' }}>
            <div style={{ fontSize: '1.3rem', fontWeight: 600 }}>Tu catálogo formativo</div>
            <div style={{ fontSize: '.85rem', color: nBad ? '#C0563A' : '#1F9D74', fontWeight: 600 }}>{nBad ? `${nBad} cursos afectados` : 'todo vigente'}</div>
          </div>
          <div style={{ display: 'flex', height: 6, borderRadius: 4, overflow: 'hidden', marginBottom: '1rem', background: '#ddd' }}>
            <div style={{ width: `${(nBad / COURSES.length) * 100}%`, background: '#C0563A', transition: 'width .6s' }} />
            <div style={{ flex: 1, background: '#1F9D74' }} />
          </div>
          {phase >= 1 && (
            <div style={{ display: 'flex', gap: '.7rem', alignItems: 'center', padding: '.7rem .9rem', borderRadius: 10, background: '#fff', border: '1px solid #e2e0da', marginBottom: '.8rem', animation: 'capin .5s' }}>
              <span style={{ fontSize: '1.3rem' }}>⚖️</span>
              <div style={{ flex: 1 }}><b style={{ fontWeight: 600 }}>Nuevo reglamento de higiene alimentaria</b><div style={{ fontSize: '.75rem', color: '#777' }}><b style={{ color: '#C0563A' }}>Alta</b> · BOE · 25 sep 2026</div></div>
              <span className="mono" style={{ fontSize: '.72rem', color: '#777' }}>{phase === 2 ? 'cruzando con el catálogo…' : phase >= 3 ? `${affected.reduce((a, x) => a + x.hit.length, 0)} módulos afectados` : 'recibido'}</span>
            </div>
          )}
          <div style={{ display: 'grid', gap: '.45rem' }}>
            {COURSES.map((x, i) => {
              const [lab, col] = ST[state(x, i)]
              return (
                <button key={x.n} onClick={() => setOpen(i)} style={{ all: 'unset', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '.7rem', padding: '.6rem .8rem', borderRadius: 10, background: '#fff', border: `1.5px solid ${open === i ? '#1b1b1b' : state(x, i) === 'scan' ? '#9AA5B8' : '#e8e6e0'}`, transition: 'all .3s' }}>
                  <span style={{ width: 9, height: 9, borderRadius: 5, background: col, transition: 'background .4s' }} />
                  <span style={{ flex: 1, fontSize: '.9rem' }}>{x.n} <span style={{ color: '#999', fontSize: '.75rem' }}>· {x.h}</span></span>
                  <span style={{ fontSize: '.75rem', color: col, fontWeight: 600 }}>{lab}</span>
                </button>
              )
            })}
          </div>
        </div>
        <div className="panel">
          <div className="label">{c.n}</div>
          <div style={{ display: 'grid', gap: '.4rem', marginBottom: '1rem' }}>
            {c.mods.map((m, k) => {
              const hit = phase >= 3 && phase < 5 && c.hit.includes(k)
              return <div key={m} style={{ fontSize: '.85rem', padding: '.45rem .6rem', borderRadius: 8, background: hit ? '#C0563A22' : '#ffffff08', border: '1px solid ' + (hit ? '#C0563A' : 'transparent'), transition: 'all .4s' }}>{hit ? '● ' : ''}{m}</div>
            })}
          </div>
          {phase >= 4 && c.hit.length > 0 && (
            <div style={{ animation: 'capin .5s' }}>
              <div className="label" style={{ color: 'var(--gold)' }}>{phase >= 5 ? 'Aplicado' : 'Propuesta de cambio'}</div>
              <div style={{ fontSize: '.82rem', lineHeight: 1.6 }}>
                <s style={{ color: '#E5484D', opacity: .8 }}>Registrar la temperatura de las cámaras una vez al día.</s><br />
                <span style={{ color: '#3FB37F' }}>Registrar la temperatura al inicio y al cierre de cada turno, y conservar el registro.</span>
              </div>
              <div className="mono" style={{ fontSize: '.7rem', color: 'var(--mute-d)', marginTop: '.5rem' }}>fuente citada · revisado por el juez · espera tu aprobación</div>
            </div>
          )}
          {phase < 3 && <div style={{ fontSize: '.85rem', color: 'var(--mute-d)' }}>Publica el cambio y mira qué cursos y módulos toca.</div>}
          {phase >= 3 && !c.hit.length && <div style={{ fontSize: '.85rem', color: '#3FB37F' }}>Este curso no se ve afectado.</div>}
        </div>
      </div>
      <div className="mono" style={{ fontSize: '.72rem', color: 'var(--mute-d)', marginTop: '.6rem' }}>réplica ilustrativa: el texto del cambio es un ejemplo, no el reglamento real</div>
    </div>
  )
}

export default function Reditorial() {
  return (
    <>
      <Impacto />
      <Vigilancia />
      <Capacidades />
      <div className="demo-block"><h3>La IA edita el libro en vivo (MCP)</h3><p>El editor expone acciones como herramientas MCP. La IA corrige, inserta y mueve bloques, y la persona ve cada cambio al instante.</p><Editor /></div>
      <div className="demo-block" style={{ marginBottom: 0 }}><h3>El revisor anti-alucinaciones</h3><p>Antes de publicar, cada afirmación se contrasta con la norma fuente. Lo que no tiene respaldo se bloquea.</p><Reviewer /></div>
    </>
  )
}
