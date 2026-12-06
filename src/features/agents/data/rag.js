export const DOCS = [
  [330, 120, 'BMC Software', 1], [372, 156, 'Houston, Texas', 1], [262, 146, 'Oracle', 1], [395, 98, 'Dell'],
  [110, 90, 'Imperio inca'], [150, 130, 'Machu Picchu'], [86, 150, 'Pachacútec'],
  [120, 300, 'Fútbol'], [170, 330, 'Copa América'], [90, 345, 'Pelé'],
  [380, 300, 'Fotosíntesis'], [420, 335, 'Clorofila'], [345, 350, 'Células'],
  [240, 230, 'Lima'], [425, 225, 'Wall Street'],
]
export const QV = [345, 145]
export const RAG_STEPS = [
  ['Haces una pregunta', 'En texto normal, como se la harías a una persona.'],
  ['Se convierte en un vector', 'Un modelo de embeddings la traduce a una lista de cientos de números que capturan su significado.'],
  ['Base vectorial', 'Miles de fragmentos de Wikipedia ya están convertidos igual. Textos con significado parecido quedan cerca en este mapa.'],
  ['Busca los vecinos', 'Se toman los fragmentos más cercanos a la pregunta. Eso es la «R» de RAG: Retrieval, recuperar.'],
  ['El modelo lee y responde', 'El LLM recibe esos fragmentos como contexto y redacta la respuesta: la «G», Generation.'],
  ['Y nadie lo revisa', 'Si recuperó el fragmento equivocado o el modelo inventó, la respuesta sale igual de segura. Ese es el hueco.'],
]

export const GLOSS = [
  ['LLM', 'El modelo de lenguaje: el «cerebro» que escribe. Aquí, uno pequeño de 7B parámetros corriendo en una GPU gratuita.'],
  ['Alucinación', 'Cuando el modelo inventa algo con total seguridad. Es el problema que este proyecto ataca.'],
  ['Agente', 'Un LLM que no solo responde: decide qué herramienta usar (buscar, calcular, ejecutar código), mira el resultado y sigue.'],
  ['ReAct', 'El patrón con el que razona el agente: piensa (Reason), actúa con una herramienta (Act), observa y repite.'],
]
