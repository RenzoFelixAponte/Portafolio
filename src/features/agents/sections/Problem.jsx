import ScrollWords from '../motion/ScrollWords.jsx'
import { MANIFESTO } from '../data/content.js'

export default function Problem() {
  return (
    <section className="ag-sec ag-problem">
      <div className="wrap">
        <span className="ag-eyebrow ag-rv">El problema</span>
        <ScrollWords text={MANIFESTO} />
      </div>
    </section>
  )
}
