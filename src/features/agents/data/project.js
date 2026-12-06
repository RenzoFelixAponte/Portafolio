import { REPO } from './constants.js'

/* Ficha del proyecto. Todo enlaza a fuentes públicas para que cualquiera pueda verificarlo. */
const blob = (path) => `${REPO}/blob/main/${path}`
const hf = (id) => `https://huggingface.co/datasets/${id}`

export const PROJECT = {
  name: 'Multi-Agent-ReAct',
  context: 'Proyecto del curso · UTEC · 2026',
  problem: 'Los chatbots con RAG responden con la misma seguridad cuando aciertan que cuando inventan. Este sistema verifica cada respuesta antes de entregarla y, si no puede respaldarla, se abstiene.',
  authors: [
    ['Renzo Josimar Felix Aponte', 'RenzoFelixAponte'],
    ['Jose Eduardo Huamani Ñaupas', 'JoseEd0'],
    ['Diego Randolp Quispe Apaza', 'diegorandolp'],
  ],
  role: {
    title: 'Arquitecto de la solución y líder técnico',
    items: [
      ['Arquitectura', 'Diseñé el grafo de tres agentes, el ciclo de rechazo y la estructura hexagonal del código.'],
      ['Modelos', 'Elegí y configuré los modelos: el orquestador de 7B en 4 bits, la corrida con Mistral y el juez independiente.'],
      ['Dirección', 'Repartí el trabajo, definí cómo se evaluaba y guié las decisiones técnicas del equipo.'],
    ],
    team: 'Jose y Diego construyeron conmigo la implementación, las pruebas y la evaluación. Fue un trabajo de equipo de principio a fin.',
  },
  datasets: [
    ['WikiQA', 'microsoft/wiki_qa', '20 preguntas reales de Bing con respuestas de Wikipedia. Sus frases forman la base vectorial.'],
    ['GSM8K', 'openai/gsm8k', '15 problemas de matemáticas de varios pasos, con respuesta numérica exacta.'],
    ['MBPP', 'google-research-datasets/mbpp', '15 ejercicios de Python, cada uno con sus pruebas assert.'],
  ].map(([n, id, d]) => ({ n, id, d, url: hf(id) })),
  models: [
    ['Orquestador', 'Qwen2.5-7B-Instruct en 4 bits, sobre una GPU T4'],
    ['Primera corrida', 'Mistral-7B-Instruct-v0.3 en 4 bits'],
    ['Juez', 'Modelo independiente de 120B vía API de NVIDIA'],
  ],
  sources: [
    ['Tabla de resultados', 'CSV', blob('results/qwen2.5-7b-instruct/tabla_comparativa.csv')],
    ['Cada evaluación (50 consultas × 2 métodos), una por línea', 'JSONL', blob('results/qwen2.5-7b-instruct/evaluacion.jsonl')],
    ['Análisis de errores consulta por consulta', 'MD', blob('docs/analisis_errores.md')],
    ['Notebook ejecutado en la T4', 'IPYNB', blob('notebooks/proyecto2_output.ipynb')],
    ['Informe final', 'PDF', blob('informe/main.pdf')],
  ],
}
