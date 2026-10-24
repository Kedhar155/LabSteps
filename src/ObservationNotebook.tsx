import { useState } from 'react'
import type { Experiment, TableDefinition } from './content-types'
import { type Progress, type TableRecord, makeNotebookCsv, blankTable } from './workbook'
import { GuideResources, FormulaReference } from './GuideVisuals'

function RecordedPlot({table,record}:{table:TableDefinition;record:TableRecord}) {
  const p=table.plot
  if(!p)return null
  const colors=['#3b7cc4','#dc7614','#137d66','#8a4d9f','#bd4248','#31546c']
  const groups=[...new Set(record.rows.map(r=>p.group?r[p.group]||'Unlabelled':'Recorded values'))]
  return <div className="mt-6 grid gap-6 lg:grid-cols-2">{p.ys.map(ykey=>{
    const series=groups.map(g=>({g,points:record.rows.filter(r=>!p.group||(r[p.group]||'Unlabelled')===g).filter(r=>r[p.x]?.trim()!==''&&r[ykey]?.trim()!==''&&Number.isFinite(Number(r[p.x]))&&Number.isFinite(Number(r[ykey]))).map(r=>({x:Number(r[p.x]),y:Number(r[ykey])}))})).filter(s=>s.points.length)
    const points=series.flatMap(s=>s.points)
    const xl=table.columns.find(c=>c.key===p.x)?.label||p.x,yl=table.columns.find(c=>c.key===ykey)?.label||ykey
    if(!points.length)return <p key={ykey} className="text-sm text-slate-600">Enter numeric {xl} and {yl} values to plot this series.</p>
    let minX=Math.min(0,...points.map(p=>p.x)),maxX=Math.max(0,...points.map(p=>p.x)),minY=Math.min(0,...points.map(p=>p.y)),maxY=Math.max(0,...points.map(p=>p.y))
    if(minX===maxX)maxX=minX+1;if(minY===maxY)maxY=minY+1
    const label=(n:number)=>Number(n.toPrecision(3)).toString()
    return <figure key={ykey}><h4 className="mb-3 text-base font-medium text-brand-900">{yl} vs {xl}</h4><svg viewBox="0 0 600 350" className="w-full rounded-2xl bg-brand-50" role="img" aria-label={`Scatter plot of ${points.length} recorded pairs: ${yl} against ${xl}. Exact values are in the table.`}>
      {[0,1,2,3,4].map(i=><g key={i}><line x1="85" y1={280-i*60} x2="560" y2={280-i*60} stroke="#d9e8f7"/><text x="75" y={284-i*60} textAnchor="end" fontSize="12" fill="#16314f">{label(minY+(maxY-minY)/4*i)}</text><text x={85+i*118.75} y="303" textAnchor="middle" fontSize="12" fill="#16314f">{label(minX+(maxX-minX)/4*i)}</text></g>)}
      <path d="M85 30 V280 H560" stroke="#64748b" fill="none"/>{series.map((s,j)=>s.points.map((p,i)=><circle data-testid="recorded-point" key={`${j}-${i}`} cx={85+(p.x-minX)/(maxX-minX)*475} cy={280-(p.y-minY)/(maxY-minY)*240} r="5" fill={colors[j%colors.length]}><title>{s.g}: {p.x}, {p.y}</title></circle>))}
      <text x="323" y="335" fontSize="13" textAnchor="middle" fill="#16314f">{xl}</text><text transform="translate(20 155) rotate(-90)" fontSize="13" textAnchor="middle" fill="#16314f">{yl}</text></svg><figcaption className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-600">{series.map((s,j)=><span key={s.g}><span style={{background:colors[j%colors.length]}} className="mr-2 inline-block h-2.5 w-2.5 rounded-full"/>{p.group?`${table.columns.find(c=>c.key===p.group)?.label}: `:''}{s.g} ({s.points.length})</span>)}</figcaption></figure>
  })}</div>
}
function ObservationTable({table,record,onChange,readOnly=false}:{table:TableDefinition;record:TableRecord;onChange?:(r:TableRecord)=>void;readOnly?:boolean}) {
  const filled=record.rows.filter(r=>Object.values(r).some(v=>v.trim()!==''))
  return <details className="notebook-table" open={readOnly?filled.length>0:undefined}>
    <summary>{table.title}<span className="ml-3 text-sm font-normal text-slate-500">{filled.length} recorded {filled.length===1?'row':'rows'}</span></summary>
    <ol className="mb-6 list-decimal space-y-3 pl-5 text-base leading-relaxed text-slate-700">{table.instructions.map(t=><li key={t}>{t}</li>)}</ol>
    {table.context.length>0&&<div className="mb-6 grid gap-4 sm:grid-cols-2">{table.context.map(c=><label className="text-sm text-slate-600" key={c}>{c}<input className="field mt-2" aria-label={`${table.title}: ${c}`} value={record.conditions[c]||''} readOnly={readOnly} onChange={e=>onChange?.({...record,conditions:{...record.conditions,[c]:e.target.value}})}/></label>)}</div>}
    {readOnly&&filled.length===0?<p className="text-base text-slate-500">No observations recorded in this table.</p>:<div className="table-scroll" role="region" aria-label={`${table.title}, scroll horizontally for all columns`} tabIndex={0}>
      <table className="w-full text-sm"><caption className="sr-only">{table.title}. Values are entered by the student; calculated columns are not automatically filled.</caption><thead><tr><th scope="col" className="min-w-12">Row</th>{table.columns.map(c=><th scope="col" className="min-w-40" key={c.key}>{c.label}</th>)}</tr></thead>
      <tbody>{(readOnly?filled:record.rows).map((row,i)=><tr key={i}><th scope="row" className="font-medium">{i+1}</th>{table.columns.map(c=><td key={c.key}>{readOnly?<span className="block max-w-72 break-words px-2 py-3">{row[c.key]||'—'}</span>:<input className="field min-w-36" aria-label={`${table.title}, row ${i+1}, ${c.label}`} type={c.kind==='number'?'number':'text'} inputMode={c.kind==='number'?'decimal':undefined} step={c.kind==='number'?'any':undefined} value={row[c.key]||''} placeholder={c.kind==='number'?'—':'Enter observation'} onChange={e=>onChange?.({...record,rows:record.rows.map((r,j)=>i===j?{...r,[c.key]:e.target.value}:r)})}/>}</td>)}</tr>)}</tbody></table>
    </div>}
    {!readOnly&&<div className="mt-4 flex flex-wrap items-center gap-4 text-sm"><button type="button" className="small-control" disabled={record.rows.length>=100} onClick={()=>onChange?.({...record,rows:[...record.rows,{}]})}>+ Add row</button>{record.rows.length>table.rows&&<button type="button" className="small-control" onClick={()=>onChange?.({...record,rows:record.rows.slice(0,-1)})}>Remove last row</button>}<span className="text-slate-500">Scroll inside the table for more columns. Formulas are provided; enter calculated values yourself.</span></div>}
    {readOnly&&filled.length>0&&<RecordedPlot table={table} record={record}/>}
  </details>
}
export function Notebook({exp,progress,setProgress,focus=[]}:{exp:Experiment;progress:Progress;setProgress:(p:Progress)=>void;focus?:string[]}) {
  const tables=focus.length?exp.tables.filter(t=>focus.includes(t.id)):exp.tables
  return <section className="mt-10 rounded-3xl border border-slate-200 bg-white p-5 sm:p-7"><h2 className="text-2xl font-semibold text-brand-900">Observation notebook</h2><p className="mt-3 mb-6 text-base leading-relaxed text-slate-600">{focus.length?'Tables used in this step.':'All tables for this experiment.'} Open a table for detailed filling instructions. Your entries save on this browser; model values are never inserted as your observations.</p><div className="space-y-5">{tables.map(t=><ObservationTable key={t.id} table={t} record={progress.tables[t.id]||blankTable(t.rows)} onChange={record=>setProgress({...progress,tables:{...progress.tables,[t.id]:record}})}/>)}</div></section>
}
export function Results({exp,progress,edit,restart,back}:{exp:Experiment;progress:Progress;edit:()=>void;restart:()=>void;back:()=>void}) {
  const [confirmReset,setConfirmReset]=useState(false)
  const filled=exp.tables.reduce((n,t)=>n+(progress.tables[t.id]?.rows.filter(r=>Object.values(r).some(v=>v.trim())).length||0),0)
  const download=()=>{const url=URL.createObjectURL(new Blob([makeNotebookCsv(exp,progress)],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download=`${exp.id}-observations.csv`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
  return <section className="mx-auto max-w-6xl px-5 pt-12"><p className="text-base font-medium text-brand-600">Manual experiment {exp.manualNumber}</p><h1 className="mt-3 text-4xl font-bold text-brand-900 sm:text-5xl">Review & observations</h1><p className="mt-4 text-xl text-slate-600">{exp.name}</p><p className="mt-4 text-base text-slate-600">{filled?`${filled} observation rows recorded. Review your units and calculated values before export.`:'You have not recorded observations here. You can complete the tables in the website or use your physical lab record.'}</p>
    <div className="mt-8 space-y-6">{exp.tables.map(t=><ObservationTable key={t.id} table={t} record={progress.tables[t.id]||blankTable(t.rows)} readOnly/>)}</div>
    <div className="mt-8 rounded-3xl border border-slate-200 bg-white p-7"><h2 className="mb-6 text-2xl font-semibold text-brand-900">Calculation reference</h2><FormulaReference exp={exp}/></div><GuideResources exp={exp}/>
    <div className="mt-10 flex flex-col gap-4 sm:flex-row"><button className="action-secondary" onClick={edit}>Edit observations</button><button className="action-secondary" onClick={back}>All experiments</button><button className="action-primary sm:ml-auto" onClick={download}>Download observations</button></div>
    <button className="mt-6 text-base font-medium text-brand-600 underline" onClick={()=>setConfirmReset(true)}>Start a fresh attempt</button>
    {confirmReset&&<div className="mt-5 rounded-2xl border border-amber-300 bg-amber-50 p-5" role="alert"><p>Clear this experiment’s saved steps, checklist and observations? Download your record first if you want to keep it.</p><div className="mt-4 flex flex-wrap gap-4"><button className="action-secondary" onClick={()=>{setConfirmReset(false);restart()}}>Clear and restart</button><button className="action-secondary" onClick={()=>setConfirmReset(false)}>Keep this attempt</button></div></div>}
  </section>
}
