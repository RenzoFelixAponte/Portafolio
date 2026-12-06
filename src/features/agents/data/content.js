export const TEAM = [
  ['inv', 'Investigador', 'Piensa y busca', 'Bucle ReAct de hasta 6 pasos: razona, elige herramienta y junta evidencia antes de contestar.', ['ChromaDB', 'DuckDuckGo', 'python[ ]', 'calc[ ]']],
  ['aud', 'Auditor', 'Desconfía por diseño', 'No pregunta si la respuesta «suena bien»: en código ejecuta las pruebas y en matemáticas resuelve el problema por su cuenta.', ['reglas deterministas', 'sandbox', 'LLM-verificador']],
  ['red', 'Redactor', 'Escribe lo aprobado', 'Solo recibe lo que el Auditor aprobó. Reformula sin agregar datos; el código verificado lo entrega intacto.', ['sin alucinar', 'sin reescribir']],
]

export const ENG = [
  ['01', 'Grafo cíclico con LangGraph', 'Un rechazo devuelve el motivo al Investigador. Máximo 3 rondas; después, abstención.'],
  ['02', 'La Observation la escribe el sistema', 'Un 7B tiende a inventarse lo que devolvió la herramienta. El modelo nunca la escribe.'],
  ['03', 'Código entregado = código ejecutado', 'Si el agente dice que pasó las pruebas, se entrega exactamente lo que corrió en el sandbox.'],
  ['04', 'Recuperación en paralelo', 'Fan-out de LangGraph sobre ChromaDB y la web; probado con una barrera en los tests.'],
  ['05', 'Arquitectura hexagonal', 'El núcleo solo conoce puertos. Cambiar Qwen por Mistral, o ChromaDB por FAISS, es cambiar un adaptador.'],
  ['06', 'Evaluación reanudable', 'Cada consulta se guarda en JSONL al calcularse. Si Colab corta la VM, la corrida sigue donde quedó.'],
  ['07', 'Tests sin GPU ni red', 'LLM, búsqueda y base de datos falsos (ScriptedLLM, StaticSearch, InMemoryKB) para probar el grafo offline.'],
  ['08', 'Medición honesta', 'LLM-as-a-Judge al estilo RAGAS más verificación objetiva, y McNemar exacto para no vender ruido.'],
]

/* [valor, decimales, sufijo, etiqueta, comparación] — corrida Qwen2.5-7B, 50 consultas */
export const KPIS = [
  [0, 0, '', 'códigos incorrectos entregados', 'RAG simple: 4'],
  [40, 0, ' %', 'menos respuestas incorrectas', '10 % vs 16,7 %'],
  [0.91, 2, '', 'fidelidad a la evidencia', 'RAG simple: 0,68'],
  [50, 0, '', 'consultas evaluadas', 'WikiQA · GSM8K · MBPP'],
]

/* Las palabras entre *asteriscos* se resaltan. */
export const MANIFESTO = 'El paso seis es el problema. Un RAG entrega lo que el modelo diga, con la *misma* *seguridad* cuando acierta que cuando inventa. En soporte, salud o finanzas, una respuesta equivocada dicha con confianza es peor que un «no sé». Así que le puse un *auditor* *que* *no* *se* *deja* *convencer:* no lee el código, lo corre. No opina del cálculo, lo rehace.'

export const REASONING = [
  ['Thought', 't', 'Piensa en voz alta qué le falta saber.'],
  ['Action', 'a', 'Elige herramienta: kb[…], web[…], python[…] o calc[…].'],
  ['Observation', 'o', 'El sistema inyecta el resultado real. Se repite hasta escribir Final.'],
]
export const GRAPHS = [
  ['qa', 't', 'WikiQA · kb + web · el LLM contrasta con la evidencia.'],
  ['math', 'a', 'GSM8K · calculadora segura · el Auditor rehace el problema.'],
  ['code', 'o', 'MBPP · sandbox Python · ejecuta los assert, sin preguntarle al LLM.'],
]
export const EXTRA_STACK = ['Mistral-7B', 'Hugging Face', 'pytest']
