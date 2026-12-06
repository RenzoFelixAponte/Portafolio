import SectionHead from '../components/SectionHead.jsx'
import Chat from './Chat.jsx'

export default function ChatSection() {
  return (
    <section className="ag-sec dark">
      <div className="wrap">
        <SectionHead eyebrow="Trazas reales" lines={[<>Así se ve <em>por dentro</em></>]}
          lede="Lo que el agente piensa, qué herramienta usa y el veredicto del Auditor antes de responder." />
        <Chat />
      </div>
    </section>
  )
}
