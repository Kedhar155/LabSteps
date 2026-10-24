import type { Experiment } from './content-types'
import { GuideResources } from './GuideVisuals'

export function ExperimentReview({exp,back,returnToSteps}:{exp:Experiment;back:()=>void;returnToSteps:()=>void}) {
  return <section className="mx-auto max-w-6xl px-5 pt-12"><p className="text-base font-medium text-brand-600">Manual experiment {exp.manualNumber}</p><h1 className="mt-3 text-4xl font-bold text-brand-900 sm:text-5xl">Review experiment</h1><p className="mt-4 text-xl text-slate-600">{exp.name}</p><div className="mt-6 flex flex-wrap gap-4"><button className="action-secondary" onClick={returnToSteps}>← Back to steps</button><button className="action-primary" onClick={back}>All experiments</button></div><GuideResources exp={exp}/></section>
}
