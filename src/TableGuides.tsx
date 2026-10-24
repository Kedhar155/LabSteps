import records from './content/table-guides.json'
import type { Experiment } from './content-types'
import { MathNotation, ScientificText } from './MathNotation'

type Template={variableColumn:string;quantities:{name:string;symbol:string}[]}
const templates=records as Record<string,Template>

export function TableOverview({exp}:{exp:Experiment}) {
  return <section className="mt-10 rounded-3xl border border-slate-200 bg-white p-5 sm:p-7" aria-labelledby="table-guide-heading">
    <h2 id="table-guide-heading" className="text-2xl font-semibold text-brand-900">Tables in your lab record</h2>
    <p className="mt-3 text-base leading-relaxed text-slate-600">The varied column is marked with x, y and z. All other cells are left blank. These are read-only table templates.</p>
    <div className="mt-7 space-y-8">{exp.tables.map(table=>{
      const template=templates[table.id]
      const varied=table.columns.find(c=>c.key===template.variableColumn)!
      return <section key={table.id} className="border-t border-slate-200 pt-6" data-testid="table-reference">
        <h3 className="text-xl font-semibold text-brand-900">{table.title}</h3>
        <p className="mt-3 text-base text-brand-600"><span className="font-medium">Varied column: </span><ScientificText>{varied.label}</ScientificText></p>
        <div className="table-scroll mt-4" role="region" tabIndex={0} aria-label={`${table.title}: blank table template, scroll for all columns`}>
          <table className="w-full text-sm" data-testid="table-template">
            <caption className="px-3 py-3 text-left text-brand-600">Scroll sideways for all headings</caption>
            <thead><tr><th scope="col" className="min-w-16">S.No.</th>{table.columns.map(c=><th scope="col" className="min-w-40" key={c.key}><ScientificText>{c.label}</ScientificText></th>)}</tr></thead>
            <tbody>{['x','y','z'].map((symbol,i)=><tr key={symbol}><th scope="row">{i+1}</th>{table.columns.map(c=><td className="h-12 min-w-40" key={c.key}>{c.key===template.variableColumn?<MathNotation expression={symbol}/>:null}</td>)}</tr>)}</tbody>
          </table>
        </div>
        <div className="mt-5"><h4 className="text-base font-semibold text-brand-900">Other quantities (outside this table)</h4><ul className="mt-3 grid gap-x-8 gap-y-3 text-base sm:grid-cols-2">{template.quantities.map(q=><li key={q.name} className="text-slate-700">{q.name} <span className="mx-1 text-slate-400">·</span> <MathNotation expression={q.symbol}/></li>)}</ul></div>
      </section>
    })}</div>
  </section>
}
