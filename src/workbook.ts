import type { Experiment } from './content-types'
export type Row = Record<string,string>
export type TableRecord = { rows: Row[]; conditions: Record<string,string> }
export type Progress = { step: number; materials: string[]; tables: Record<string,TableRecord> }
export const blankTable = (count: number): TableRecord => ({ rows:Array.from({length:count},()=>({})),conditions:{} })
export const newProgress = (): Progress => ({ step:0,materials:[],tables:{} })
export const STORAGE_KEY='labsteps-manual-progress-v2'
const strings=(v:unknown):v is Record<string,string> => !!v&&typeof v==='object'&&!Array.isArray(v)&&Object.values(v).every(x=>typeof x==='string')
export function loadProgress(): Record<string,Progress> {
  try {
    const data:unknown=JSON.parse(localStorage.getItem(STORAGE_KEY)||'{}')
    if(!data||typeof data!=='object'||Array.isArray(data))return {}
    return Object.fromEntries(Object.entries(data).filter(([,p])=> p&&typeof p==='object'&&Number.isInteger(p.step)&&p.step>=0&&p.step<100&&Array.isArray(p.materials)&&p.materials.every((x:unknown)=>typeof x==='string')&&p.tables&&typeof p.tables==='object'&&!Array.isArray(p.tables)&&Object.values(p.tables).every((t:unknown)=>{const r=t as TableRecord;return r&&Array.isArray(r.rows)&&r.rows.length<=100&&r.rows.every(strings)&&strings(r.conditions)})))
  } catch { return {} }
}
function safeCsv(value:string) {
  const safe=/^[=+@-]/.test(value)&&!Number.isFinite(Number(value))?"'"+value:value
  return '"'+safe.replace(/"/g,'""')+'"'
}
export function makeNotebookCsv(exp:Experiment,progress:Progress) {
  const rows:string[][]=[[exp.name],['Manual experiment',String(exp.manualNumber)],['Source pages',exp.sourcePages]]
  for(const table of exp.tables){
    const record=progress.tables[table.id]
    rows.push([], [table.title])
    if(record)for(const c of table.context)rows.push([c,record.conditions[c]||''])
    rows.push(['Row',...table.columns.map(c=>c.label)])
    record?.rows.filter(r=>Object.values(r).some(v=>v.trim()!=='')).forEach((r,i)=>rows.push([String(i+1),...table.columns.map(c=>r[c.key]||'')]))
  }
  return '\uFEFF'+rows.map(r=>r.map(safeCsv).join(',')).join('\r\n')
}
