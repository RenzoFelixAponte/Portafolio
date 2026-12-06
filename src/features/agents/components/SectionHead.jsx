import SplitText from '../motion/SplitText.jsx'

/* Encabezado común: número automático + nombre, título que sube por líneas y bajada opcional. */
export default function SectionHead({ eyebrow, lines, lede }) {
  return (
    <div className="ag-head">
      <span className="ag-eyebrow ag-rv">{eyebrow}</span>
      <SplitText lines={lines} />
      {lede && <p className="ag-rv">{lede}</p>}
    </div>
  )
}
