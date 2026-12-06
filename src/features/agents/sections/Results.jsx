import SplitText from '../motion/SplitText.jsx'
import ResultsChart from './ResultsChart.jsx'

export default function Results() {
  return (
    <section className="ag-sec">
      <div className="wrap ag-split top">
        <div>
          <span className="ag-eyebrow ag-rv">Resultados</span>
          <SplitText lines={['Medido, no', <em>prometido</em>]} />
          <p className="ag-muted ag-rv">50 consultas (20 WikiQA, 15 GSM8K, 15 MBPP). Mismas preguntas, mismo juez independiente de 120B, orquestador Qwen2.5-7B en 4 bits sobre una T4.</p>
          <div className="ag-callout ag-rv">
            <b>Lo que no escondo</b>
            <p>El multi-agente es ~4× más lento y a veces se abstiene; el RAG simple acierta más en matemáticas. El valor está donde la respuesta se puede verificar: <b>en código nunca entregó una solución incorrecta</b>. En la primera corrida con Mistral-7B, entregó 3× menos respuestas incorrectas (7 vs 21).</p>
          </div>
        </div>
        <div className="ag-rv"><ResultsChart /></div>
      </div>
    </section>
  )
}
