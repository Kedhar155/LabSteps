import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { singleState,singleGate,tensor,twoGate,norm2,abs2,isSeparable,complex,transmission } from '../src/physics.ts'
import { makeNotebookCsv,loadProgress,STORAGE_KEY,newProgress } from '../src/workbook.ts'
const experiments=JSON.parse(fs.readFileSync(new URL('../src/content/experiments.json',import.meta.url),'utf8'))
const close=(a,b,tol=1e-10)=>assert.ok(Math.abs(a-b)<tol,`${a} ≠ ${b}`)
test('exactly eight requested manual guides; all steps, tables and images are present',()=>{
 assert.deepEqual(experiments.map(e=>e.manualNumber),[1,3,4,6,7,8,'9A','9B'])
 assert.equal(experiments.length,8)
 for(const e of experiments){
  assert.ok(e.steps.length>=8)
  assert.ok(e.formulas.length>=4)
  for(const s of e.steps){assert.ok(s.details.length>=3);assert.ok(s.labels.length===3);assert.ok(fs.existsSync(new URL('../public'+s.image,import.meta.url)));for(const id of s.tableIds)assert.ok(e.tables.some(t=>t.id===id))}
  for(const m of e.models)assert.ok(fs.existsSync(new URL('../public'+m.image,import.meta.url)))
  if(e.connections)for(const f of ['connections','circuit'])assert.ok(fs.existsSync(new URL(`../public/illustrations/${e.id}/${f}.svg`,import.meta.url)))
 }
})
test('single-qubit gates preserve norm and phase; self-inverse gates recover input',()=>{
 const input=singleState(1.1,.9)
 for(const gate of ['I','X','Y','Z','H']){const output=singleGate(input,gate);close(norm2(output),1);const twice=singleGate(output,gate);twice.forEach((z,i)=>{close(z.re,input[i].re);close(z.im,input[i].im)})}
 const y0=singleGate([complex(1),complex(0)],'Y');close(y0[1].im,1)
 const h0=singleGate([complex(1),complex(0)],'H');close(abs2(h0[0]),.5);close(abs2(h0[1]),.5)
})
test('two-qubit CNOT uses left-bit control and distinguishes entanglement',()=>{
 const ten=[complex(0),complex(0),complex(1),complex(0)]
 assert.equal(abs2(twoGate(ten,'CNOT')[3]),1)
 const product=tensor(singleState(Math.PI/2,0),singleState(0,0))
 assert.equal(isSeparable(product),true)
 const bell=twoGate(product,'CNOT');close(abs2(bell[0]),.5);close(abs2(bell[3]),.5);assert.equal(isSeparable(bell),false)
 assert.equal(isSeparable(twoGate(product,'SWAP')),true)
 for(const gate of ['CNOT','SWAP']){close(norm2(twoGate(product,gate)),1);assert.deepEqual(twoGate(twoGate(product,gate),gate),product)}
})
test('rectangular barrier has physical probabilities and continuous barrier-top limit',()=>{
 for(const E of [.1,1,2.99999999,3,3.00000001,5,10]){const T=transmission(E,3,2);assert.ok(T>=0&&T<=1)}
 close(transmission(3-1e-7,3,2),transmission(3,3,2),1e-7)
 close(transmission(3+1e-7,3,2),transmission(3,3,2),1e-7)
 assert.ok(transmission(1,3,1)>transmission(1,3,3))
 assert.ok(Number.isNaN(transmission(0,3,1)))
})
test('notebook CSV preserves zero, negative position, complex text and conditions safely',()=>{
 const exp=experiments[5],p=newProgress(),id=exp.tables[0].id
 p.tables[id]={rows:[{slit:'A',x:'-1',i:'0'},{slit:'=HYPERLINK("bad")',x:'0',i:'2'}],conditions:{'Laser λ (nm)':'650'}}
 const csv=makeNotebookCsv(exp,p)
 assert.ok(csv.includes('"-1","0"'));assert.ok(csv.includes('"650"'));assert.ok(csv.includes("'=HYPERLINK"));assert.ok(!csv.includes('trial'))
})
test('v2 progress schema rejects corrupt records and handles unavailable storage',()=>{
 globalThis.localStorage={getItem:()=>'{broken'};assert.deepEqual(loadProgress(),{})
 globalThis.localStorage={getItem:key=>key===STORAGE_KEY?JSON.stringify({solar:newProgress(),invalid:{step:-1}}):null};assert.deepEqual(Object.keys(loadProgress()),['solar'])
 globalThis.localStorage={getItem:()=>{throw Error('blocked')}};assert.deepEqual(loadProgress(),{});delete globalThis.localStorage
})
