import { useRef } from 'react'
import type { Experiment } from './content-types'
import notation from './content/formula-notation.json'
import { MathNotation, ScientificText } from './MathNotation'

export function Visual({ src, title, caption, eager=false }: { src: string; title: string; caption?: string; eager?: boolean }) {
  const dialog=useRef<HTMLDialogElement>(null)
  return <figure className="min-w-0">
    <button type="button" onClick={() => dialog.current?.showModal()} aria-label={`Enlarge: ${title}`} className="block w-full overflow-hidden rounded-3xl border border-brand-100 bg-brand-50 text-left">
      <img src={src} alt={title} width="1280" height="900" loading={eager?'eager':'lazy'} className="h-auto w-full" />
      <span className="flex items-center justify-between gap-3 border-t border-brand-100 bg-white px-5 py-3 text-sm font-medium text-brand-600"><span>{title}</span><span className="shrink-0">Enlarge ↗</span></span>
    </button>
    {caption && <figcaption className="mt-3 text-sm leading-relaxed text-slate-600">{caption}</figcaption>}
    <dialog ref={dialog} className="visual-dialog rounded-2xl bg-white p-0 text-brand-900" aria-label={title}>
      <div className="sticky top-0 z-10 flex items-center justify-between gap-5 border-b border-slate-200 bg-white px-5 py-3"><p className="text-base font-semibold">{title}</p><button type="button" onClick={() => dialog.current?.close()} className="action-secondary min-h-11 px-4 text-base">Close</button></div>
      <div className="overflow-auto"><img src={src} alt={title} width="1280" height="900" className="visual-full" /></div>
      <p className="px-5 py-3 text-sm text-slate-600">Scroll to inspect the full drawing. Functional drawings are not to scale; labels are not apparatus pin numbers.</p>
    </dialog>
  </figure>
}
export function FormulaReference({exp}:{exp:Experiment}) {
  const formulas=(notation as Record<string,string[][]>)[exp.id]
  return <div className="space-y-6">{exp.formulas.map((f,i)=><section key={f.label}><h3 className="font-semibold text-brand-900">{f.label}</h3><div className="my-3 min-w-0 rounded-xl bg-brand-50 px-4 py-4 text-brand-900">{formulas[i].map((expression,j)=><MathNotation key={j} expression={expression} display/>)}</div><p className="text-base leading-relaxed text-slate-600"><ScientificText>{f.notes}</ScientificText></p></section>)}</div>
}
export function GuideResources({exp}:{exp:Experiment}) {
  return <div className="mt-10 space-y-6">
    {exp.connections && <details className="guide-details" open><summary>Apparatus connections & circuit diagram</summary><p className="mb-6 leading-relaxed text-slate-700">{exp.connections}</p><div className="grid items-start gap-6 lg:grid-cols-2"><Visual src={`/illustrations/${exp.id}/connections.svg`} title="Physical apparatus connections" caption="Match the labelled terminals to the actual apparatus. Exact package pinouts and high-voltage connections must be checked with the instructor."/><Visual src={`/illustrations/${exp.id}/circuit.svg`} title={exp.id==='single-slit'?'Optical path and electrical connections':'Circuit schematic'} caption="Use this alongside the physical connection map; meter modes and polarity are part of the connection."/></div></details>}
    <details className="guide-details"><summary>Important formulas & unit conversions</summary><FormulaReference exp={exp}/></details>
    <details className="guide-details"><summary>Model graphs & reference diagrams</summary><p className="mb-6 text-base text-slate-600">These are labelled qualitative models and state references. They are separate from your recorded observations.</p><div className="grid gap-8 lg:grid-cols-2">{exp.models.map(m=><Visual key={m.image} src={m.image} title={m.title} caption={m.description}/>)}</div></details>
    <p className="text-sm leading-relaxed text-slate-500">Adapted from the SCOPE Engineering Physics (BAPHY105) CHAMP Lab Manual, Department of Physics, School of Advanced Sciences. Prepared by Dr. L. John Kennedy and Dr. G. Vinitha. Manual pages {exp.sourcePages}. Step drawings are newly authored; apparatus photographs are from the supplied manual.</p>
    {exp.id==='electron'&&<p className="text-sm text-slate-600">Technical cross-check: <a className="text-brand-600 underline" href="https://www.phywe.com/physics/modern-physics/quantum-physics/electron-diffraction-tube_26499_28505/" target="_blank" rel="noreferrer">PHYWE graphite lattice spacings</a>. Ratings and terminal layouts must still be checked for the actual lab tube.</p>}
    {exp.id==='double-qubit'&&<p className="text-sm text-slate-600">Software convention reference: <a className="text-brand-600 underline" href="https://quantum.cloud.ibm.com/docs/en/guides/bit-ordering" target="_blank" rel="noreferrer">IBM Quantum bit ordering</a>.</p>}
  </div>
}
