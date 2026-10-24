import { useEffect, useRef, useState, type ReactNode } from 'react'
import { EXPERIMENTS, type Category, type Level, type Experiment } from './experiments'
import { ExperimentReview } from './ExperimentReview'
import { Visual, GuideResources, FormulaReference } from './GuideVisuals'
import { Simulator } from './Simulators'
import { TableOverview } from './TableGuides'
import { ScientificText } from './MathNotation'
import { newProgress, loadProgress, STORAGE_KEY, type Progress } from './workbook'

type Page = 'home' | 'list' | 'overview' | 'step' | 'results' | 'contact' | 'not-found'
const LEVEL_STYLE: Record<Level, string> = {
  Easy: 'bg-emerald-100 text-emerald-800',
  Medium: 'bg-amber-100 text-amber-800',
  Hard: 'bg-rose-100 text-rose-800',
}

/* ---------- shared UI ---------- */

function Button({ children, onClick, variant = 'primary', className = '' }: { children: ReactNode; onClick?: () => void; variant?: 'primary' | 'secondary' | 'ghost'; className?: string }) {
  const styles = {
    primary: 'bg-accent-500 text-white hover:bg-accent-600 shadow-sm shadow-orange-200',
    secondary: 'bg-white text-brand-600 border-2 border-brand-100 hover:border-brand-500',
    ghost: 'text-brand-600 hover:bg-brand-50',
  }
  return (
    <button onClick={onClick} className={`inline-flex min-h-14 items-center justify-center gap-2 rounded-2xl px-7 font-semibold transition focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-brand-500 cursor-pointer ${styles[variant]} ${className}`}>
      {children}
    </button>
  )
}

const Tag = ({ level }: { level: Level }) => <span className={`rounded-full px-3 py-1 text-sm font-medium ${LEVEL_STYLE[level]}`}>{level}</span>

function Illustration({exp,className=''}:{exp:Experiment;className?:string}) {
  return <div className={`overflow-hidden bg-gradient-to-br ${exp.hue} ${className}`}><img src={exp.cover} alt={exp.name+' apparatus or state reference'} width="1280" height="900" className="h-full w-full object-contain" loading="lazy"/></div>
}

function Header({ page, go }: { page: Page; go: (p: Page) => void }) {
  const links: [string, Page][] = [['Home', 'home'], ['Experiments', 'list']]
  return (
    <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex min-h-18 max-w-6xl flex-wrap items-center gap-2 py-3 sm:py-0 justify-between px-5">
        <button onClick={() => go('home')} className="flex items-center gap-2 text-xl font-bold text-brand-900 cursor-pointer">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-500 text-white">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="2" /><ellipse cx="12" cy="12" rx="10" ry="4" /><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)" /><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)" /></svg>
          </span>
          LabSteps
        </button>
        <nav aria-label="Main navigation" className="flex gap-1 text-sm sm:gap-3 sm:text-base">
          {links.map(([label, target]) => {
            const active = target === page || (target === 'list' && ['overview', 'step', 'results'].includes(page))
            return (
              <button key={label} aria-current={active ? 'page' : undefined} onClick={() => target && go(target)} className={`rounded-xl px-3 py-2 font-medium cursor-pointer ${active ? 'bg-brand-50 text-brand-600' : 'text-slate-600 hover:text-brand-600'}`}>
                {label}
              </button>
            )
          })}
        </nav>
      </div>
    </header>
  )
}

function Footer({ go }: { go: (p: Page) => void }) {
  return (
    <footer className="mt-24 border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-10 text-base text-slate-500 sm:flex-row sm:items-center sm:justify-between">
        <p><span className="font-bold text-brand-900">LabSteps</span> · Physics, one step at a time.</p>
        <div className="flex flex-wrap gap-6">
          <button onClick={() => go('list')} className="hover:text-brand-600 cursor-pointer">Experiments</button>
          <button onClick={() => go('contact')} className="hover:text-brand-600 cursor-pointer">Contact</button>
        </div>
      </div>
    </footer>
  )
}

function ExperimentCard({ exp, onStart, compact }: { exp: Experiment; onStart: () => void; compact?: boolean }) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white transition hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-200">
      <Illustration exp={exp} className="aspect-[4/3]" />
      <div className="flex flex-1 flex-col gap-3 p-6">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-medium uppercase tracking-wide text-brand-500">{exp.cat}</span>
          <Tag level={exp.level} />
        </div>
        <h3 className="text-xl font-semibold text-brand-900">{exp.name}</h3>
        {!compact && <p className="text-base text-slate-500">{exp.time}</p>}
        <div className="mt-auto pt-2">
          <Button onClick={onStart} variant={compact ? 'secondary' : 'primary'} className="w-full">{compact ? 'View' : 'Start'}</Button>
        </div>
      </div>
    </article>
  )
}

/* ---------- pages ---------- */

function Home({ go, open }: { go: (p: Page) => void; open: (e: Experiment) => void }) {
  return (
    <>
      <section className="mx-auto max-w-6xl px-5 pt-16 pb-20 text-center sm:pt-24">
        <span className="inline-block rounded-full bg-brand-50 px-4 py-1.5 text-base font-medium text-brand-600">Hands-on physics for students</span>
        <h1 className="mx-auto mt-6 max-w-3xl text-5xl font-bold leading-tight tracking-tight text-brand-900 sm:text-7xl">Learn physics by <span className="text-brand-500">doing</span></h1>
        <p className="mx-auto mt-6 max-w-xl text-xl text-slate-600">Clear, step-by-step guides to help you prepare, carry out experiments, and understand your results.</p>
        <Button onClick={() => go('list')} className="mt-10 text-xl">Browse experiments →</Button>
      </section>

      <section className="mx-auto max-w-6xl px-5">
        <h2 className="mb-3 text-3xl font-bold text-brand-900">From your lab manual</h2><p className="mb-8 text-base text-slate-600">Eight detailed guides, with apparatus connections, step illustrations, formulas and model graphs.</p>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {EXPERIMENTS.slice(0, 3).map((e) => <ExperimentCard key={e.id} exp={e} compact onStart={() => open(e)} />)}
        </div>
      </section>

      <section className="mx-auto mt-24 max-w-6xl px-5">
        <div className="rounded-[2rem] bg-brand-50 px-6 py-14 sm:px-12">
          <h2 className="text-center text-3xl font-bold text-brand-900">How it works</h2>
          <ol className="mt-10 grid gap-8 sm:grid-cols-3">
            {[['Pick an experiment', 'Choose a topic and difficulty that suits you.'], ['Follow the steps', 'Simple instructions, pictures and tips guide you.'], ['Review the physics', 'Use the formulas and model graphs to understand your experiment.']].map(([t, d], i) => (
              <li key={t} className="text-center">
                <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-white text-2xl font-bold text-accent-500 shadow-sm">{i + 1}</span>
                <h3 className="mt-4 text-xl font-semibold text-brand-900">{t}</h3>
                <p className="mt-2 text-slate-600">{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  )
}

function List({ open }: { open: (e: Experiment) => void }) {
  const [filter, setFilter] = useState<'All' | Category>('All')
  const [q, setQ] = useState('')
  const items = EXPERIMENTS.filter((e) => (filter === 'All' || e.cat === filter) && `${e.name} ${e.cat}`.toLowerCase().includes(q.trim().toLowerCase()))
  return (
    <section className="mx-auto max-w-6xl px-5 pt-12">
      <h1 className="text-4xl font-bold text-brand-900 sm:text-5xl">Experiments</h1>
      <p className="mt-3 text-slate-600">Find an experiment and start whenever you're ready.</p>
      <input type="search" aria-label="Search experiments" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search experiments…" className="mt-8 h-14 w-full rounded-2xl border-2 border-slate-200 bg-white px-5 outline-none focus:border-brand-500" />
      <div className="mt-5 flex flex-wrap gap-2">
        {(['All', 'Semiconductors', 'Quantum Physics', 'Optics'] as const).map((f) => (
          <button key={f} aria-pressed={filter === f} onClick={() => setFilter(f)} className={`h-11 rounded-full px-5 text-base font-medium transition cursor-pointer ${filter === f ? 'bg-brand-500 text-white' : 'bg-white text-slate-600 border border-slate-200 hover:border-brand-500'}`}>{f}</button>
        ))}
      </div>
      <p role="status" className="mt-6 text-sm text-slate-600">{items.length} {items.length === 1 ? 'experiment' : 'experiments'} found · SCOPE lab manual</p><div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((e) => <ExperimentCard key={e.id} exp={e} onStart={() => open(e)} />)}
      </div>
      {items.length === 0 && <div className="mt-10 text-center text-slate-600"><p>No experiments match your search.</p><button onClick={() => { setQ(''); setFilter('All') }} className="action-secondary mt-4">Clear search and filters</button></div>}
    </section>
  )
}

const Box = ({ title, children, className = '' }: { title: string; children: ReactNode; className?: string }) => (
  <div className={`rounded-3xl border border-slate-200 bg-white p-7 ${className}`}>
    <h2 className="mb-4 text-xl font-semibold text-brand-900">{title}</h2>
    {children}
  </div>
)

function Overview({ exp, go, progress }: { exp: Experiment; go: (p: Page) => void; progress: Progress }) {
  const materials = exp.materials
  return (
    <section className="mx-auto max-w-6xl px-5 pt-10">
      <button onClick={() => go('list')} className="text-base font-medium text-brand-600 hover:underline cursor-pointer">← All experiments</button>
      <div className="mt-6 grid items-center gap-10 lg:grid-cols-2">
        <div>
          <div className="flex gap-2"><Tag level={exp.level} /><span className="rounded-full bg-brand-50 px-3 py-1 text-sm font-medium text-brand-600">{exp.cat}</span></div>
          <h1 className="mt-4 text-4xl font-bold text-brand-900 sm:text-5xl">{exp.name}</h1>
          <p className="mt-5 text-xl leading-relaxed text-slate-600">{exp.description}</p>
          <p className="mt-4 text-sm text-slate-600">Manual experiment {exp.manualNumber} · Pages {exp.sourcePages}</p>
          <Button onClick={() => go('step')} className="mt-8 w-full text-xl sm:w-auto">{progress.step > 0 || Object.keys(progress.tables).length > 0 ? 'Resume experiment →' : 'Start experiment →'}</Button>
        </div>
        <Illustration exp={exp} className="aspect-[4/3] rounded-3xl" />
      </div>
      <div className="mt-12 grid gap-6 md:grid-cols-2">
        <Box title="What you will learn">
          <ul className="space-y-3 text-slate-600">
            {exp.learning.map((t) => <li key={t} className="flex gap-3"><span className="text-brand-500">●</span>{t}</li>)}
          </ul>
        </Box>
        <Box title="Materials needed">
          <ul className="grid gap-3 sm:grid-cols-2">
            {materials.map((m) => <li key={m} className="ml-5 list-disc pl-1 text-slate-700">{m}</li>)}
          </ul>
        </Box>
      </div>
      <GuideResources exp={exp}/>
      <TableOverview exp={exp}/>
      <div className="mt-10 rounded-3xl border border-slate-200 bg-white p-7"><h2 className="mb-5 text-2xl font-semibold text-brand-900">Procedure at a glance</h2><ol className="list-decimal space-y-3 pl-6 text-base text-slate-700">{exp.steps.map((s)=><li key={s.title}>{s.title}</li>)}</ol></div>
      <section className="mt-10 rounded-3xl border-2 border-amber-300 bg-amber-50 p-7" aria-labelledby="safety-heading"><h2 id="safety-heading" className="mb-4 text-xl font-semibold text-amber-900">Safety notes</h2><ul className="list-disc space-y-2 pl-5 text-amber-900">{exp.safety.map(note=><li key={note}>{note}</li>)}</ul></section>
    </section>
  )
}

function Step({exp,step,setStep,go}:{exp:Experiment;step:number;setStep:(n:number)=>void;go:(p:Page)=>void}) {
  const current=exp.steps[step],last=step===exp.steps.length-1
  const photos:Record<number,string>={0:'laser-mount',1:'detector-mount',2:'laser-align',3:'slit-insert',5:'detector-scan'}
  return <section className="mx-auto max-w-6xl px-5 pt-8">
    <div className="flex flex-wrap items-center justify-between gap-3 text-base"><button className="text-left font-semibold text-brand-600 hover:underline" onClick={()=>go('overview')}>← {exp.name}</button><span className="text-slate-600">Step {step+1} of {exp.steps.length}</span></div>
    <div className="mt-3 h-3 overflow-hidden rounded-full bg-brand-100" role="progressbar" aria-label="Experiment progress" aria-valuemin={0} aria-valuenow={step+1} aria-valuemax={exp.steps.length}><div className="h-full rounded-full bg-brand-500 transition-all" style={{width:((step+1)/exp.steps.length*100)+'%'}}/></div>
    <label className="mt-5 block text-sm text-slate-600">Jump to a step<select aria-label="Jump to a step" className="field mt-2" value={step} onChange={e=>setStep(Number(e.target.value))}>{exp.steps.map((s,i)=><option value={i} key={s.title}>{i+1}. {s.title}</option>)}</select></label>
    <nav aria-label="Step navigation" className="mt-5 flex gap-3"><Button variant="secondary" className="flex-1 sm:flex-none" onClick={()=>step===0?go('overview'):setStep(step-1)}>← Previous</Button><Button className="flex-1 sm:ml-auto sm:flex-none" onClick={()=>last?go('results'):setStep(step+1)}>{last?'Review →':'Next →'}</Button></nav>
    <div className="mt-8 grid items-start gap-8 lg:grid-cols-[1.1fr_1fr]">
      <div className="space-y-6 lg:sticky lg:top-24"><Visual src={current.image} title={'Step '+(step+1)+': '+current.title} caption={current.labels.join(' · ')} eager/>
      {exp.id==='single-slit'&&photos[step]&&<figure className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-3"><img src={'/illustrations/single-slit/photo-'+photos[step]+'.webp'} alt={'Apparatus photograph from the supplied manual: '+current.title} className="h-auto w-full"/><figcaption className="mt-2 text-sm text-slate-600">Actual apparatus reference from the supplied manual. Your lab model may differ.</figcaption></figure>}</div>
      <div><span className="inline-grid h-12 w-12 place-items-center rounded-2xl bg-brand-500 text-xl font-bold text-white">{step+1}</span><h1 className="mt-4 text-3xl font-bold text-brand-900 sm:text-4xl">{current.title}</h1><p className="mt-4 text-xl leading-relaxed text-slate-700"><ScientificText>{current.text}</ScientificText></p><ol className="mt-6 list-decimal space-y-5 pl-6 text-base leading-relaxed text-slate-700">{current.details.map(d=><li key={d}><ScientificText>{d}</ScientificText></li>)}</ol><div className="mt-7 rounded-2xl bg-orange-50 p-5"><p className="mb-2 text-base font-semibold text-amber-900">Check before continuing</p><p className="text-base leading-relaxed text-amber-900"><ScientificText>{current.tip}</ScientificText></p></div>
      <details className="guide-details mt-6"><summary>Formulas & units for this experiment</summary><FormulaReference exp={exp}/></details></div>
    </div>
    <Simulator id={exp.id}/>
  </section>
}

function Information({ page, go }: { page: Page; go: (p: Page) => void }) {
  if(page==='contact') return <section className="mx-auto max-w-3xl px-5 pt-12"><h1 className="text-4xl font-bold text-brand-900 sm:text-5xl">Contact</h1><a className="mt-6 inline-block break-all text-lg text-brand-600 underline" href="mailto:kedhar.2026@vitstudent.ac.in">kedhar.2026@vitstudent.ac.in</a></section>
  return <section className="mx-auto max-w-3xl px-5 pt-12"><h1 className="text-4xl font-bold text-brand-900 sm:text-5xl">Page not found</h1><p className="mt-5 text-xl text-slate-600">This link does not point to an available page or experiment.</p><Button className="mt-8" onClick={()=>go('list')}>Browse experiments →</Button></section>
}

type Route = { page: Page; id?: string }
function readRoute(): Route {
  const path = window.location.hash.slice(1).split('/').filter(Boolean)
  if (!path.length) return { page: 'home' }
  if (path.length === 1 && ['experiments', 'contact'].includes(path[0])) return { page: path[0] === 'experiments' ? 'list' : path[0] as Page }
  if (path[0] === 'experiments' && EXPERIMENTS.some(e => e.id === path[1]) && path.length <= 3 && (!path[2] || ['steps', 'results'].includes(path[2]))) return { page: path[2] === 'steps' ? 'step' : path[2] === 'results' ? 'results' : 'overview', id: path[1] }
  return { page: 'not-found' }
}
function routeHash(page: Page, id?: string) {
  if (page === 'home') return '#/'
  if (page === 'list') return '#/experiments'
  if (['overview', 'step', 'results'].includes(page)) return '#/experiments/' + id + (page === 'overview' ? '' : page === 'step' ? '/steps' : '/results')
  return '#/' + page
}

export default function App() {
  const [route, setRoute] = useState(readRoute)
  const [saved, setSaved] = useState(loadProgress)
  const [storageFailed, setStorageFailed] = useState(false)
  const main = useRef<HTMLElement>(null)
  const exp = EXPERIMENTS.find(e => e.id === route.id) || EXPERIMENTS[0]
  const progress = saved[exp.id] || newProgress()
  const step = Math.min(progress.step, exp.steps.length - 1)
  const setProgress = (next: Progress) => setSaved(previous => ({ ...previous, [exp.id]: next }))
  useEffect(() => {
    const sync = () => setRoute(readRoute())
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])
  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(saved)); setStorageFailed(false) }
    catch { setStorageFailed(true) }
  }, [saved])
  useEffect(() => {
    const label = ['overview', 'step', 'results'].includes(route.page) ? exp.name : route.page === 'home' ? 'Learn physics by doing' : route.page === 'list' ? 'Experiments' : route.page === 'not-found' ? 'Page not found' : route.page[0].toUpperCase() + route.page.slice(1)
    document.title = label + ' · LabSteps'
    main.current?.focus({ preventScroll: true })
    window.scrollTo({ top: 0 })
  }, [route.page, route.id, step, exp.name])
  const go = (page: Page, id = exp.id) => { window.location.hash = routeHash(page, id) }
  const open = (e: Experiment) => go('overview', e.id)
  return <div className="flex min-h-screen flex-col">
    <a href="#main-content" onClick={e => { e.preventDefault(); main.current?.focus() }} className="skip-link">Skip to content</a>
    <Header page={route.page} go={go} />
    <main id="main-content" ref={main} tabIndex={-1} className="flex-1 focus:outline-none">
      {storageFailed && <p role="status" className="mx-auto mt-4 max-w-6xl rounded-2xl bg-amber-50 px-5 py-3 text-base text-amber-900">This browser could not save your current step. Keep this tab open to continue from here.</p>}
      {route.page === 'home' && <Home go={go} open={open} />}
      {route.page === 'list' && <List open={open} />}
      {route.page === 'overview' && <Overview key={exp.id} exp={exp} go={go} progress={progress} />}
      {route.page === 'step' && <><Step key={exp.id} exp={exp} step={step} setStep={n => setProgress({ ...progress, step: n })} go={go} /><p className="mx-auto mt-5 max-w-6xl px-5 text-sm text-slate-600">Manual guide · {storageFailed ? 'Progress is not saved.' : 'Progress is saved on this browser.'}</p></>}
      {route.page === 'results' && <ExperimentReview exp={exp} back={() => go('list')} returnToSteps={() => go('step')} />}
      {['contact', 'not-found'].includes(route.page) && <Information page={route.page} go={go} />}
    </main>
    <Footer go={go} />
  </div>
}
