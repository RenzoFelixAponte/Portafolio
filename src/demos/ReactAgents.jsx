import { useEffect, useRef, useState } from 'react'

const QUESTIONS = {
  '¿DistilBERT es tan bueno como BERT?': [
    ['inv', 'Thought', 'Necesito resultados medidos, no opiniones. Busco en la base de conocimiento primero.'],
    ['inv', 'Action', 'knowledge_base.search("DistilBERT accuracy vs BERT")'],
    ['inv', 'Observation', '3 documentos: retiene ~97 % de GLUE con 40 % menos parámetros.'],
    ['inv', 'Action', 'web_search("DistilBERT latency benchmark")'],
    ['inv', 'Observation', '2 fuentes: ~60 % más rápido en inferencia.'],
    ['aud', 'Thought', 'Reviso que cada afirmación tenga evidencia.'],
    ['aud', 'Check', '«97 % de GLUE» → respaldado por 2 fuentes ✓'],
    ['aud', 'Check', '«siempre es mejor» → sin respaldo ✗ (se elimina)'],
    ['red', 'Final', 'DistilBERT conserva ~97 % del desempeño de BERT con 40 % menos parámetros y ~60 % más velocidad [1][2]. No siempre es mejor: pierde algo de precisión en tareas finas [3].'],
  ],
  '¿Qué causa los huaicos en Piura?': [
    ['inv', 'Thought', 'Busco causas físicas y datos locales.'],
    ['inv', 'Action', 'web_search("huaicos Piura causas lluvias El Niño")'],
    ['inv', 'Observation', '4 fuentes: lluvias intensas, pendientes y suelos sueltos; El Niño costero.'],
    ['inv', 'Action', 'knowledge_base.search("INGEMMET zonas críticas Piura")'],
    ['inv', 'Observation', '1 informe con 38 quebradas críticas en la región.'],
    ['aud', 'Check', '«El Niño costero intensifica lluvias» → 3 fuentes ✓'],
    ['aud', 'Check', '«ocurren todos los años en todas las quebradas» → exagerado ✗'],
    ['red', 'Final', 'Los huaicos en Piura se producen por lluvias intensas, sobre todo con El Niño costero, en quebradas con pendiente y suelo suelto [1][2]. INGEMMET identifica zonas críticas específicas [3].'],
  ],
}
const AG = { inv: ['Investigador', '#7E9CFF'], aud: ['Auditor', '#C8A96A'], red: ['Redactor', '#4fd1a5'] }

export default function ReactAgents() {
  const [q, setQ] = useState(Object.keys(QUESTIONS)[0])
  const [n, setN] = useState(0)
  const [play, setPlay] = useState(false)
  const box = useRef()
  const steps = QUESTIONS[q]
  useEffect(() => {
    if (!play) return
    if (n >= steps.length) { setPlay(false); return }
    const t = setTimeout(() => setN(n + 1), 900)
    return () => clearTimeout(t)
  }, [play, n, steps.length])
  useEffect(() => { box.current?.scrollTo(0, 1e5) }, [n])
  const active = n > 0 ? steps[Math.min(n, steps.length) - 1][0] : null

  return (
    <div className="grid-3-1">
      <div className="panel" style={{ display: 'flex', flexDirection: 'column' }}>
        <div className="row" style={{ marginBottom: '1rem' }}>
          {Object.keys(QUESTIONS).map((k) => <button key={k} className={'chip' + (k === q ? ' on' : '')} onClick={() => { setQ(k); setN(0); setPlay(false) }}>{k}</button>)}
        </div>
        <div ref={box} style={{ height: 340, overflow: 'auto', display: 'grid', gap: '.6rem', alignContent: 'start' }}>
          {n === 0 && <div className="small">Pulsa ▶ para ver el razonamiento paso a paso.</div>}
          {steps.slice(0, n).map(([a, kind, t], k) => (
            <div key={k} style={{ padding: '.8rem 1rem', borderRadius: 10, borderLeft: `3px solid ${AG[a][1]}`, background: kind === 'Final' ? 'rgba(79,209,165,.1)' : 'rgba(245,241,232,.04)', animation: 'fade .4s' }}>
              <div className="mono" style={{ color: AG[a][1], marginBottom: '.2rem' }}>{AG[a][0]} · {kind}</div>
              <div style={{ fontSize: kind === 'Final' ? '1rem' : '.9rem', fontFamily: kind === 'Action' ? 'JetBrains Mono' : 'inherit', color: t.includes('✗') ? '#ff7a6e' : 'inherit' }}>{t}</div>
            </div>
          ))}
        </div>
        <div className="row" style={{ marginTop: '1rem' }}>
          <button className="btn btn-light" onClick={() => { if (n >= steps.length) setN(0); setPlay(!play) }} style={{ padding: '.6rem 1.3rem' }}>{play ? '❚❚ Pausa' : n >= steps.length ? '↺ Repetir' : '▶ Ejecutar'}</button>
          <button className="chip" onClick={() => setN(Math.min(steps.length, n + 1))}>Paso siguiente</button>
        </div>
      </div>
      <div className="panel">
        <div className="label">Agentes</div>
        {Object.entries(AG).map(([k, [nm, c]]) => (
          <div key={k} style={{ display: 'flex', alignItems: 'center', gap: '.8rem', padding: '.9rem', borderRadius: 10, marginBottom: '.5rem', border: `1px solid ${active === k ? c : 'rgba(245,241,232,.08)'}`, background: active === k ? `${c}22` : 'transparent', transition: '.3s' }}>
            <i style={{ width: 12, height: 12, borderRadius: '50%', background: c, boxShadow: active === k ? `0 0 12px ${c}` : 'none' }} />
            <b style={{ fontWeight: 500 }}>{nm}</b>
          </div>
        ))}
        <div className="label" style={{ marginTop: '1.4rem' }}>Puertos (hexagonal)</div>
        <div className="log">
          <div><span className="k">LLMPort</span> → Mistral · NVIDIA</div>
          <div><span className="k">WebSearchPort</span> → DuckDuckGo</div>
          <div><span className="k">KnowledgeBasePort</span> → ChromaDB</div>
          <div><span className="c">// en pruebas: ScriptedLLM, InMemoryKB</span></div>
        </div>
      </div>
    </div>
  )
}
