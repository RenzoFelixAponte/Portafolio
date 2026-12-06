import { INK } from './constants.js'

/* Lienzo de 1180 × 440. Las coordenadas son el centro de cada nodo. */
export const STAGE = { w: 1180, h: 440, robot: 100 }
export const N = {
  q: { x: 80, y: 215, b: 'Pregunta', s: 'entra al grafo' },
  kb: { x: 300, y: 110, b: 'Base vectorial', s: 'ChromaDB · WikiQA' },
  web: { x: 300, y: 320, b: 'Búsqueda web', s: 'DuckDuckGo · en paralelo' },
  inv: { x: 575, y: 215, r: 'inv', lab: 'Investigador', sub: 'Thought → Action → Observation', tools: true },
  aud: { x: 845, y: 215, r: 'aud', lab: 'Auditor', sub: 'Reglas · ejecuta pruebas · resuelve solo' },
  red: { x: 1075, y: 95, r: 'red', lab: 'Redactor', sub: 'Reformula sin inventar' },
  out: { x: 1075, y: 270, b: 'Respuesta', s: 'verificada' },
  abs: { x: 1075, y: 375, b: 'Se abstiene', s: 'tras 3 rechazos' },
}
export const E = {
  'q-kb': ['M150,215 C215,215 215,110 235,110', '#6B6F78'],
  'q-web': ['M150,215 C215,215 215,320 235,320', '#6B6F78'],
  'kb-inv': ['M368,110 C470,110 470,185 515,192', '#6B6F78'],
  'web-inv': ['M368,320 C470,320 470,245 515,238', '#6B6F78'],
  'inv-aud': ['M640,200 L780,200', '#14171F'],
  'aud-inv': ['M845,298 C845,410 575,410 575,302', '#C2412D'],
  'aud-red': ['M905,180 C980,160 1000,100 1020,95', '#2F7A5B'],
  'red-out': ['M1075,178 L1075,245', '#2F7A5B'],
  'aud-abs': ['M905,240 C980,290 1000,370 1020,375', '#6B6F78'],
}
const B = INK.ink, R = INK.stamp, G = INK.ok, Y = INK.mute
export const SCEN = {
  no: { t: 'Rechazo y corrección', steps: [
    ['Pregunta de código: escribir una función que pase 3 pruebas.', ['q'], [], 0],
    ['El Investigador razona, escribe una primera versión y la entrega.', ['q', 'inv'], [[['q-kb', 'kb-inv'], B]], 0],
    ['El Auditor no opina: ejecuta el código con las pruebas del enunciado. Falla una.', ['inv', 'aud'], [[['inv-aud'], B]], 'no'],
    ['Rechazado. El AssertionError vuelve al Investigador como retroalimentación.', ['aud', 'inv'], [[['aud-inv'], R]], 0],
    ['Ronda 2: reconoce que usó replace, cambia de enfoque y lo ejecuta.', ['inv'], [], 0],
    ['El Auditor vuelve a ejecutarlo: todas las pruebas pasan. Aprobado.', ['inv', 'aud', 'red'], [[['inv-aud', 'aud-red'], G]], 'ok'],
    ['Se entrega el código que de verdad se ejecutó, no una reescritura.', ['red', 'out'], [[['red-out'], G]], 0]] },
  ok: { t: 'Aprueba a la primera', steps: [
    ['Entra la pregunta: «¿qué tan grande es BMC Software en Houston?»', ['q'], [], 0],
    ['Base vectorial y web se consultan al mismo tiempo (fan-out de LangGraph).', ['q', 'kb', 'web'], [[['q-kb'], Y], [['q-web'], Y]], 0],
    ['El Investigador recibe ambas evidencias y razona sobre ellas.', ['kb', 'web', 'inv'], [[['kb-inv'], B], [['web-inv'], B]], 0],
    ['El Auditor contrasta la respuesta con la evidencia recuperada.', ['inv', 'aud'], [[['inv-aud'], B]], 0],
    ['Aprobado: cada afirmación tiene respaldo.', ['aud', 'red'], [[['aud-red'], G]], 'ok'],
    ['Sale la respuesta final, sin datos agregados.', ['red', 'out'], [[['red-out'], G]], 0]] },
  ab: { t: 'Se abstiene', steps: [
    ['Problema de matemáticas. La respuesta del Investigador es correcta.', ['q', 'inv'], [[['q-kb', 'kb-inv'], B]], 0],
    ['El Auditor la revisa en texto libre… y la rechaza.', ['inv', 'aud'], [[['inv-aud'], B]], 'no'],
    ['Segundo intento, segundo rechazo.', ['aud', 'inv'], [[['aud-inv', 'inv-aud'], R]], 'no'],
    ['Tercer rechazo. El sistema prefiere no responder a insistir.', ['aud', 'abs'], [[['aud-abs'], Y]], 'no'],
    ['Lección aplicada: ahora el Auditor resuelve el problema por su cuenta y solo rechaza si los números no coinciden.', ['aud'], [], 'ok']] },
}
