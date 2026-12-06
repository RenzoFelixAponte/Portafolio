import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { projects, certs } from '../data.js'
import { useReveal, CountUp } from '../components.jsx'

const words = ['sistemas multi-agente.', 'modelos de lenguaje.', 'búsqueda semántica.', 'IA que llega a producción.']

function Typer() {
  const [i, setI] = useState(0)
  const [txt, setTxt] = useState('')
  useEffect(() => {
    const w = words[i % words.length]
    let n = 0, del = false
    const id = setInterval(() => {
      if (!del) { n++; setTxt(w.slice(0, n)); if (n === w.length) { del = true; clearInterval(id); setTimeout(() => setI(i + 1), 1700) } }
    }, 55)
    return () => clearInterval(id)
  }, [i])
  return <span className="typing">{txt}</span>
}

const genCovers = {
  reditorial: ['agentes()', ['lector_normativa', 'arquitecto', 'redactor ×8', 'revisor ✓'], '#2F5BEA'],
  'react-agents': ['ReAct', ['Thought: buscar evidencia', 'Action: web_search()', 'Observation: 4 fuentes', 'Final: informe ✓'], '#7E9CFF'],
  buscador: ['k-NN', ['query → vec[512]', 'cos(q, x) = 0.93', 'texto · imagen · audio', 'top-5 en 3 ms'], '#C8A96A'],
  flexipase: ['kafka', ['webhook #101 ×2', 'key = mp_payment_id', 'ON CONFLICT DO NOTHING', '1 cobro · 1 QR ✓'], '#1F9D74'],
  transferencias: ['kafka', ['cuentas → evento', 'topic: transfer.done', 'notificaciones ←', 'docker compose up'], '#E0A526'],
}

function Cover({ p }) {
  if (p.cover) return <img src={p.cover} alt={p.title} loading="lazy" style={{ objectPosition: p.coverPos || 'center', background: p.coverBg, objectFit: p.coverFit }} />
  const [big, lines, color] = genCovers[p.id]
  return (
    <div style={{ position: 'absolute', inset: 0, padding: '3.8rem 2rem 1.6rem', background: `radial-gradient(circle at 80% 20%, ${color}33, transparent 55%), #0E2240`, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
      <div className="mono" style={{ display: 'grid', gap: '.5rem' }}>
        {lines.map((l, k) => <div key={k} style={{ color: k === lines.length - 1 ? color : '#9AA5B8' }}><span style={{ color: '#62728f' }}>{String(k + 1).padStart(2, '0')}  </span>{l}</div>)}
      </div>
      <div style={{ fontFamily: 'Fraunces', fontSize: 'clamp(3rem,7vw,5rem)', color, lineHeight: 1, textAlign: 'right' }}>{big}</div>
    </div>
  )
}

const cats = [['todos', 'Todos'], ['ia', 'IA generativa'], ['ml', 'ML y NLP'], ['web', 'Full-stack']]

export default function Home() {
  const [cat, setCat] = useState('todos')
  useReveal()
  const list = projects.filter((p) => cat === 'todos' || p.cat === cat)
  return (
    <>
      <header className="hero">
        <div className="hero-glow" />
        <div className="wrap hero-grid">
          <div>
          <p className="eyebrow reveal">IA generativa · Machine Learning · NLP</p>
          <h1 className="reveal">Construyo <em>IA que llega a producción.</em></h1>
          <p className="lead reveal">
            Soy <strong>Renzo Felix Aponte</strong>, desarrollador de IA y backend en Lima. Diseño <Typer /><br />
            Mi último sistema de agentes ya escribió <strong>más de 2.000 libros</strong>.
          </p>
          <div className="row reveal">
            <a href="#proyectos" className="btn btn-primary">Explorar proyectos →</a>
            <a href="/CV_Renzo_Felix_Aponte.pdf" className="btn btn-ghost" download>Descargar CV</a>
          </div>
          <div className="awards reveal">
            <div className="award"><b>1.º</b><span>Hackatón Global<br />del Quipu 2026</span></div>
            <div className="award"><b>2.º</b><span>KiroIAthon<br />de AWS 2026</span></div>
            <div className="award"><b>NVIDIA</b><span>Transformer-Based<br />NLP Applications</span></div>
          </div>
          </div>
          <figure className="hero-photo reveal">
            <img src="/img/renzo-poster.jpg" alt="Renzo Felix Aponte presentando su tesis de visión 3D" />
            <figcaption>Presentando mi tesis · UTEC</figcaption>
          </figure>
        </div>
      </header>


      <section id="premios" style={{ paddingBottom: '2rem' }}><div className="wrap">
        <Link to="/proyecto/quipu" className="reveal" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))', gap: '1rem', marginBottom: '2rem', textDecoration: 'none', color: 'inherit' }}>
          <img src="/img/quipu/premio.jpg" alt="Recibiendo el 1.er puesto del Hackatón Global del Quipu 2026" style={{ width: '100%', height: 420, objectFit: 'cover', objectPosition: 'center 65%', borderRadius: 16 }} />
          <div style={{ display: 'grid', gap: '1rem', gridTemplateRows: 'auto 1fr' }}>
            <img src="/img/quipu/equipo.jpg" alt="Equipo Coinage celebrando" style={{ width: '100%', height: 200, objectFit: 'cover', borderRadius: 16 }} />
            <div style={{ background: 'var(--navy)', color: 'var(--cream)', borderRadius: 16, padding: '1.6rem', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <div style={{ fontFamily: 'Fraunces', fontSize: '3rem', color: 'var(--gold)', lineHeight: 1 }}>1.er puesto</div>
              <div style={{ fontSize: '1.1rem', margin: '.4rem 0' }}>Hackatón Global del Quipu 2026</div>
              <div style={{ color: 'var(--mute-d)', fontSize: '.9rem' }}>Equipo Coinage · comparamos 52.706 cuerdas para descifrar quipus · ver proyecto →</div>
            </div>
          </div>
        </Link>
      </div></section>

      <section id="proyectos" className="dark"><div className="wrap">
        <div className="sec-head reveal">
          <h2>Proyectos <em>que puedes probar</em></h2>
          <p>Cada proyecto tiene su propia página con una demo interactiva que replica lo más importante. Entra y juega con ellos.</p>
        </div>
        <div className="filters">
          {cats.map(([k, l]) => <button key={k} className={cat === k ? 'on' : ''} onClick={() => setCat(k)}>{l}</button>)}
        </div>
        <div className="pgrid">
          {list.map((p) => (
            <Link to={`/proyecto/${p.id}`} className="pcard reveal" key={p.id}>
              <div className="cover"><Cover p={p} />{!p.hideDemo && <span className="live">Demo interactiva</span>}</div>
              <div className="info">
                <div className="kind">{p.kind} · {p.year}</div>
                <h3>{p.short}</h3>
                <p>{p.summary}</p>
                <div className="go"><em style={{ color: 'var(--gold)', fontStyle: 'normal' }}>{p.badge}</em><span>Ver proyecto →</span></div>
              </div>
            </Link>
          ))}
        </div>
      </div></section>

      <section id="especialidad"><div className="wrap">
        <div className="sec-head reveal">
          <h2>En qué soy <em>fuerte</em></h2>
          <p>Combino investigación en modelos con ingeniería sólida: arquitectura hexagonal, pruebas y despliegue en la nube.</p>
        </div>
        <div className="exp">
          {[
            ['✦', 'IA generativa y agentes', 'Sistemas multi-agente que investigan, redactan y se auto-revisan. Servidores MCP para que la IA opere editores y apps reales.', ['LangGraph', 'MCP', 'RAG', 'Anthropic', 'OpenAI', 'Mistral']],
            ['¶', 'NLP', 'Fine-tuning de transformers, clasificación de texto, búsqueda semántica y estudios de eficiencia para bajar costos.', ['Hugging Face', 'BERT', 'LoRA / QLoRA', 'pgvector', 'ChromaDB']],
            ['∑', 'Machine Learning', 'Deep learning con PyTorch, visión 3D en nubes de puntos, búsqueda multimodal y despliegue en AWS y Azure.', ['PyTorch', 'Point Clouds', 'Self-supervised', 'AWS', 'Azure']],
          ].map(([ic, h, p, t]) => (
            <div className="card reveal" key={h}>
              <div className="ic">{ic}</div><h3>{h}</h3><p>{p}</p>
              <div className="tags">{t.map((x) => <span key={x}>{x}</span>)}</div>
            </div>
          ))}
        </div>
      </div></section>

      <section id="certificaciones"><div className="wrap">
        <div className="sec-head reveal">
          <h2>Certificaciones y <em>premios</em></h2>
          <p>Formación en deep learning y NLP de NVIDIA, y premios en competencias internacionales.</p>
        </div>
        <div className="certs">
          {certs.map((c) => (
            <div className="cert reveal" key={c.name}>
              {c.img
                ? <a href={c.img} target="_blank" rel="noopener" style={{ display: 'block', margin: '-.6rem -.6rem 1.2rem', borderRadius: 10, overflow: 'hidden', height: 170, background: '#f3f1ec' }}><img src={c.img} alt={c.name} loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 35%' }} /></a>
                : <div className="seal" style={{ background: c.bg, color: c.fg }}>{c.seal}</div>}
              <div className="org">{c.org}</div>
              <h4>{c.name}</h4>
              <div className="yr">{c.yr}</div>
            </div>
          ))}
        </div>
      </div></section>

      <div className="stats" translate="no"><div className="wrap grid">
        <div className="stat reveal"><b><CountUp to={2000} /><i>+</i></b><span>libros generados con mi sistema de agentes</span></div>
        <div className="stat reveal"><b><CountUp to={12} /><i>×</i></b><span>más rápido: de 3 horas a 15 minutos por libro</span></div>
        <div className="stat reveal"><b><CountUp to={52706} /></b><span>cuerdas de quipu comparadas para ganar el 1.er puesto</span></div>
        <div className="stat reveal"><b>+<CountUp to={12} /><i>,5 pts</i></b><span>de mIoU en mi investigación de visión 3D</span></div>
      </div></div>

      <section id="experiencia" style={{ paddingTop: '1rem' }}><div className="wrap">
        <div className="sec-head reveal"><h2>Experiencia</h2><span style={{ fontFamily: 'Fraunces', color: 'var(--gold)' }}>~2 años</span></div>
        <div className="timeline">
          <div className="job reveal">
            <div className="when">Sep. 2025 – Sep. 2026<br />Madrid · remoto</div>
            <div>
              <h3>Desarrollador de IA</h3>
              <div className="co">Reditorial · Editorial de formación profesional</div>
              <ul>
                <li>Sistema multi-agente que generó más de 2.000 libros (de 3 h a 15 min cada uno).</li>
                <li>Revisor automático de IA: la revisión manual pasó de ~200 personas a 10 expertos.</li>
                <li>Editor tipo Notion con 27 acciones para que la IA edite en vivo.</li>
                <li>Modelos más livianos y baratos, desplegados en AWS y Azure.</li>
              </ul>
            </div>
          </div>
          <div className="job reveal">
            <div className="when">Ene. 2025 – Oct. 2025<br />Lima · híbrido</div>
            <div>
              <h3>Desarrollador Backend</h3>
              <div className="co">mutech.io · Software a medida para startups</div>
              <ul>
                <li>Lideré Flexipase de cero a producción en 12 semanas (~100 usuarios).</li>
                <li>Pagos divididos con Mercado Pago y acceso a gimnasios con QR.</li>
                <li>Resolví cobros duplicados en producción y acompañé el lanzamiento de dos clientes.</li>
              </ul>
            </div>
          </div>
          <div className="job reveal">
            <div className="when">2022 – 2026</div>
            <div>
              <h3>Ciencias de la Computación</h3>
              <div className="co">UTEC · Becado</div>
              <ul>
                <li>Investigación en visión 3D sobre la Catedral de Lima.</li>
                <li>Cloud Computing con AWS, algoritmos avanzados y bases de datos distribuidas.</li>
              </ul>
            </div>
          </div>
        </div>
      </div></section>

      <section className="dark" style={{ padding: '6rem 0' }}><div className="wrap">
        <div className="stack-grid">
          {[
            ['IA', ['OpenAI · Anthropic · Mistral', 'LangGraph · MCP · RAG', 'PyTorch · Hugging Face', 'LoRA · QLoRA', 'pgvector · ChromaDB']],
            ['Backend', ['Python · FastAPI', 'Java 17 · Spring Boot', 'Node.js · TypeScript', 'Apache Kafka', 'Arquitectura hexagonal']],
            ['Frontend', ['React · Next.js', 'React Native · Expo', 'Leaflet · Three.js']],
            ['Datos y nube', ['PostgreSQL · MongoDB · Redis', 'AWS · Azure', 'Docker · Git', 'pytest · JUnit']],
          ].map(([h, l]) => <div className="reveal" key={h}><h4>{h}</h4><ul>{l.map((x) => <li key={x}>{x}</li>)}</ul></div>)}
        </div>
      </div></section>

      <section id="contacto" className="contact"><div className="wrap">
        <p className="eyebrow reveal">Disponible a tiempo completo</p>
        <h2 className="reveal">Construyamos algo<br /><em>inteligente.</em></h2>
        <p className="reveal">Busco equipos donde la IA generativa, el ML y el NLP se conviertan en productos reales.</p>
        <a href="mailto:renzofelixaponte@gmail.com" className="btn btn-primary reveal">renzofelixaponte@gmail.com</a>
        <div className="socials reveal">
          <a href="https://github.com/RenzoFelixAponte" target="_blank" rel="noopener">GitHub</a>
          <a href="https://linkedin.com/in/renzo-josimar-felix-aponte-85b858352" target="_blank" rel="noopener">LinkedIn</a>
          <a href="/CV_Renzo_Felix_Aponte.pdf" download>CV (PDF)</a>
        </div>
      </div></section>
    </>
  )
}
