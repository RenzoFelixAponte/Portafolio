import ArchMap from '../ArchMap.jsx'
import { useEffect, useRef, useState } from 'react'

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const RED = '#E5484D', GREEN = '#1F9D74', BLUE = '#7E9CFF', GOLD = '#C8A96A'


/* ---------- 0. Arquitectura real, por escenario ---------- */
const N = {
  app: [70, 180, 'App web / móvil', '#C8A96A'], mp: [70, 450, 'Mercado Pago', '#00A6E0'],
  gw: [225, 180, 'Entrada · proxy', '#8B5CF6'], api: [410, 140, 'API de pedidos', '#9AA5B8'],
  tc: [610, 140, 'compra-solicitada', '#4C8DF6'], tt: [760, 140, 'traspaso-solicitado', '#4C8DF6'], tp: [910, 140, 'pago-confirmado', '#4C8DF6'],
  cc: [375, 310, 'consumir_compra', '#F08A3C'], ct: [520, 310, 'consumir_traspaso', '#F08A3C'], qr: [665, 310, 'tickets-qr', '#F08A3C'], no: [810, 310, 'notificaciones', '#F08A3C'], li: [955, 310, 'liquidación', '#F08A3C'],
  pt: [430, 480, 'Promtail', '#9AA5B8'], lk: [610, 480, 'Loki', '#3FB37F'], gf: [790, 480, 'Grafana', '#3FB37F'],
  db: [1120, 140, 'PostgreSQL', '#C04FD8'], s3: [1120, 320, 'Archivos · QR', '#7AA61F'],
}
const SC = {
  compra: { l: 'Comprar una clase', c: '#C8A96A', path: [
    ['app', 'gw', 'POST /compras'], ['gw', 'api', 'valida'], ['api', 'tc', 'key = id de la clase'], ['tc', 'cc', 'una instancia por partición'],
    ['cc', 'db', '¿cupo? reserva (idempotente)'], ['cc', 'mp', 'crea el cobro']] },
  webhook: { l: 'Llega el pago', c: '#00A6E0', path: [
    ['mp', 'gw', 'webhook + x-signature'], ['gw', 'api', 'responde 200 rápido'], ['api', 'tp', 'key = id del pago'], ['tp', 'qr', 'grupo tickets-qr'],
    ['qr', 's3', 'guarda el QR'], ['tp', 'no', 'grupo notificaciones'], ['tp', 'li', 'grupo liquidación'], ['li', 'db', 'ON CONFLICT DO NOTHING']] },
  traspaso: { l: 'Revender un pase', c: '#F08A3C', path: [
    ['app', 'gw', 'A vende a B'], ['gw', 'api', 'valida'], ['api', 'tt', 'key = id del pase'], ['tt', 'ct', 'en orden, sin pisarse'],
    ['ct', 'db', '¿B bloqueado? ¿fecha?'], ['ct', 'mp', 'cobra a B'], ['ct', 'db', 'FOR UPDATE: quita a A, da a B'], ['ct', 'no', 'avisa al gym, A y B']] },
  logs: { l: 'Observabilidad', c: '#3FB37F', path: [
    ['cc', 'pt', 'stdout'], ['pt', 'lk', 'recoge logs'], ['lk', 'gf', 'paneles y búsqueda']] },
}
const DECO = (<>
  <rect x="150" y="12" width="1040" height="536" rx="14" fill="none" stroke="#E0A526" strokeDasharray="6 6" opacity=".55" />
  <text x="166" y="36" fill="#E0A526" fontSize="14" fontFamily="JetBrains Mono">Servidores de la empresa · Dokploy</text>
  <rect x="300" y="60" width="740" height="476" rx="12" fill="#ffffff06" stroke="#E0A52655" />
  <text x="316" y="84" fill="#9AA5B8" fontSize="13" fontFamily="JetBrains Mono">contenedores Docker</text>
  <rect x="535" y="98" width="450" height="84" rx="10" fill="#4C8DF60f" stroke="#4C8DF6" strokeDasharray="5 5" opacity=".8" />
  <text x="545" y="94" fill="#4C8DF6" fontSize="12" fontFamily="JetBrains Mono">Kafka · tópicos + dead letter</text>
  <text x="316" y="255" fill="#F08A3C" fontSize="12" fontFamily="JetBrains Mono">consumer groups en paralelo</text>
  <text x="316" y="430" fill="#3FB37F" fontSize="12" fontFamily="JetBrains Mono">observabilidad</text>
</>)
const Arquitectura = () => <ArchMap title="La arquitectura real, recorrida" nodes={N} scenarios={SC} deco={DECO} first="webhook" />

/* ---------- 1. Cobros duplicados: problema vs solución ---------- */
function Duplicados() {
  const [mode, setMode] = useState('sin')
  const [st, setSt] = useState(null)
  const run = useRef(0)
  const go = async () => {
    const id = ++run.current
    const S = (o) => id === run.current && setSt((s) => ({ ...s, ...o }))
    setSt({ phase: 1, a: null, b: null, out: null })
    await sleep(700); S({ phase: 2 })
    await sleep(800); S({ phase: 3 })
    if (mode === 'sin') {
      await sleep(700); S({ a: 'lee PENDIENTE', b: 'lee PENDIENTE' })
      await sleep(900); S({ a: 'escribe APROBADO', b: 'escribe APROBADO' })
      await sleep(700); S({ out: 'bad' })
    } else {
      await sleep(700); S({ a: 'INSERT … ON CONFLICT → 1 fila' })
      await sleep(900); S({ a: '✓ procesado', b: 'filas = 0 → IGNORA' })
      await sleep(700); S({ out: 'ok' })
    }
  }
  useEffect(() => { setSt(null); run.current++ }, [mode])
  const ph = st?.phase ?? 0
  const Box = ({ on, children, c = '#ffffff22', bg }) => (
    <div style={{ border: `1.5px solid ${on ? c : '#ffffff18'}`, background: on ? (bg || c + '18') : 'transparent', borderRadius: 10, padding: '.7rem .9rem', fontSize: '.88rem', transition: 'all .4s', opacity: on ? 1 : .4 }}>{children}</div>
  )
  const sin = mode === 'sin'
  return (
    <div className="demo-block">
      <h3>El bug de producción: cobros duplicados</h3>
      <div style={{ display: 'flex', gap: '.5rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
        <button className={'chip' + (sin ? ' on' : '')} onClick={() => setMode('sin')}>Antes · sin key</button>
        <button className={'chip' + (!sin ? ' on' : '')} onClick={() => setMode('con')}>Después · key + idempotencia</button>
        <button className="btn btn-primary" style={{ padding: '.5rem 1.1rem', background: 'var(--blue)', color: '#fff' }} onClick={go}>▶ Mercado Pago reenvía el webhook</button>
      </div>
      <div className="grid-3-1">
        <div className="panel" style={{ display: 'grid', gap: '.7rem' }}>
          <Box on={ph >= 1} c={GOLD}>💳 Cliente paga → Mercado Pago aprueba el pago <b>#101</b></Box>
          <Box on={ph >= 2} c={GOLD}>📨📨 Llegan <b>dos</b> webhooks iguales del pago #101 {!sin && <span style={{ color: GREEN }}>· firma x-signature validada</span>}</Box>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '.7rem' }}>
            <Box on={ph >= 3} c={BLUE}><div className="mono" style={{ fontSize: '.72rem', color: BLUE }}>{sin ? 'partición 0 · instancia A' : 'partición 1 · instancia A'}</div>{st?.a || 'webhook 1'}</Box>
            <Box on={ph >= 3} c={sin ? BLUE : '#9AA5B8'}><div className="mono" style={{ fontSize: '.72rem', color: BLUE }}>{sin ? 'partición 2 · instancia B' : 'partición 1 · instancia A (en orden)'}</div>{st?.b || 'webhook 2'}</Box>
          </div>
          <Box on={!!st?.out} c={st?.out === 'bad' ? RED : GREEN}>
            {st?.out === 'bad' ? <><b style={{ color: RED }}>Condición de carrera</b> → 2 cobros · 2 tickets QR · 2 liquidaciones</>
              : st?.out === 'ok' ? <><b style={{ color: GREEN }}>Un solo cobro</b> → 1 ticket QR · 1 liquidación · duplicado registrado</> : 'resultado'}
          </Box>
        </div>
        <div className="panel">
          <div className="label">{sin ? 'Qué fallaba' : 'Qué cambié'}</div>
          {sin ? (
            <ul style={{ margin: 0, paddingLeft: '1.1rem', fontSize: '.9rem', lineHeight: 1.6 }}>
              <li>Sin key, cada webhook cae en una partición distinta.</li>
              <li>Dos instancias leen «PENDIENTE» a la vez.</li>
              <li>Kafka entrega «al menos una vez».</li>
            </ul>
          ) : (
            <div className="log" style={{ fontSize: '.78rem' }}>
              <div><span className="k">key</span> = mp_payment_id</div>
              <div><span className="c">-- misma partición, en orden</span></div>
              <div><span className="k">INSERT</span> … <span className="k">ON CONFLICT</span> DO NOTHING</div>
              <div><span className="k">UPDATE</span> … SET estado='APROBADO'</div>
              <div>  <span className="k">WHERE</span> estado='PENDIENTE'</div>
              <div><span className="c">-- 0 filas → ignorar</span></div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

/* ---------- 2. Kafka: particiones y consumer groups ---------- */
const GROUPS = [['tickets-qr', [[0, 1], [2]]], ['notificaciones', [[0, 1, 2]]], ['liquidación', [[0], [1], [2], []]]]
const hash = (s) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7)
function KafkaParts() {
  const [parts, setParts] = useState([[], [], []])
  const [last, setLast] = useState(null)
  const n = useRef(1)
  const pub = (key) => {
    const p = hash(key) % 3, e = `e${n.current++}`
    setParts((ps) => ps.map((x, i) => (i === p ? [...x, { e, key }].slice(-5) : x)))
    setLast({ p, key })
  }
  return (
    <div className="demo-block">
      <h3>Kafka: misma key → misma partición → en orden</h3>
      <div style={{ display: 'flex', gap: '.5rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
        {['pago #101', 'pago #102', 'pago #103', 'pase #7'].map((k) => <button key={k} className="chip" onClick={() => pub(k)}>publicar {k}</button>)}
      </div>
      <div className="grid-3-1">
        <div className="panel">
          <div className="label">tópico · pago-confirmado</div>
          {parts.map((evs, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '.5rem', padding: '.55rem', marginBottom: '.5rem', borderRadius: 8, background: last?.p === i ? '#2F5BEA22' : '#ffffff08', border: '1px solid ' + (last?.p === i ? '#2F5BEA' : 'transparent'), transition: 'all .3s' }}>
              <span className="mono" style={{ width: 70, fontSize: '.75rem', color: BLUE }}>P{i}</span>
              {evs.map((x, k) => <span key={x.e} className="mono" title={x.key} style={{ padding: '.25rem .5rem', borderRadius: 6, background: '#fff', color: '#0B1B32', fontSize: '.72rem' }}>{k}:{x.key.replace('pago ', '').replace('pase ', 'p')}</span>)}
              <span style={{ color: '#ffffff40' }}>→</span>
            </div>
          ))}
          <div className="mono" style={{ fontSize: '.72rem', color: 'var(--mute-d)' }}>{last ? `hash("${last.key}") % 3 = ${last.p}` : 'partición = hash(key) % nº particiones'}</div>
        </div>
        <div className="panel" style={{ display: 'grid', gap: '.6rem', alignContent: 'start' }}>
          {GROUPS.map(([g, inst]) => (
            <div key={g}>
              <div className="label" style={{ color: GOLD, marginBottom: '.3rem' }}>grupo {g}</div>
              {inst.map((ps, k) => <div key={k} className="mono" style={{ fontSize: '.75rem', color: ps.includes(last?.p) ? '#fff' : 'var(--mute-d)' }}>instancia {String.fromCharCode(65 + k)} ← {ps.length ? ps.map((x) => 'P' + x).join(', ') : 'ociosa'}</div>)}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

/* ---------- 3. Traspaso de pases ---------- */
const CHECKS = [
  ['¿B está bloqueado en el gimnasio?', 'gym'],
  ['¿La fecha del pase ya pasó?', 'fecha'],
  ['Cobrar a B por Mercado Pago', 'cobro'],
  ['Transacción: quitar a A, dar a B', 'tx'],
  ['Notificar al gym, a A y a B', 'ok'],
]
const CASES = {
  normal: { l: 'Traspaso normal', fail: null },
  gym: { l: 'B bloqueado', fail: 'gym', msg: 'RECHAZADO: el gimnasio no acepta a B' },
  fecha: { l: 'Pase vencido', fail: 'fecha', msg: 'ANULADO: se vendía el 28 y llegó el 29' },
  cobro: { l: 'Falla el cobro', fail: 'cobro', msg: 'Se avisa a B · el pase sigue siendo de A' },
}
function Traspaso() {
  const [c, setC] = useState('normal')
  const [k, setK] = useState(-1)
  useEffect(() => {
    setK(-1); let i = -1
    const id = setInterval(() => { i++; setK(i); if (i >= CHECKS.length - 1 || CHECKS[i][1] === CASES[c].fail) clearInterval(id) }, 650)
    return () => clearInterval(id)
  }, [c])
  const failAt = CHECKS.findIndex((x) => x[1] === CASES[c].fail)
  return (
    <div className="demo-block">
      <h3>Reventa de pases: A le vende a B</h3>
      <div style={{ display: 'flex', gap: '.5rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
        {Object.entries(CASES).map(([id, x]) => <button key={id} className={'chip' + (c === id ? ' on' : '')} onClick={() => setC(id)}>{x.l}</button>)}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))', gap: '.6rem' }}>
        {CHECKS.map(([t], i) => {
          const failed = i === failAt && k >= i, done = k >= i && !failed, skip = failAt >= 0 && i > failAt
          const col = failed ? RED : done ? GREEN : '#ffffff22'
          return (
            <div key={t} className="panel" style={{ padding: '.8rem', borderColor: col, opacity: skip ? .3 : 1, transition: 'all .3s' }}>
              <div className="mono" style={{ color: col, fontSize: '.8rem' }}>{failed ? '✕' : done ? '✓' : i + 1}</div>
              <div style={{ fontSize: '.85rem' }}>{t}</div>
            </div>
          )
        })}
      </div>
      <div className="mono" style={{ marginTop: '.7rem', fontSize: '.8rem', color: failAt >= 0 ? RED : GREEN, minHeight: '1.2em' }}>
        {failAt >= 0 ? (k >= failAt ? CASES[c].msg : '') : k >= CHECKS.length - 1 ? 'COMPLETADO · key = id del pase: dos compradores del mismo pase no se pisan' : ''}
      </div>
    </div>
  )
}

export default function Flexipase() {
  return (<><Arquitectura /><Duplicados /><KafkaParts /><Traspaso /></>)
}
