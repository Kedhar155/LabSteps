import katex from 'katex'
import { Fragment } from 'react'
import 'katex/dist/katex.min.css'

const cache=new Map<string,string>()
export function MathNotation({expression,display=false}:{expression:string;display?:boolean}) {
  const key=`${display?'display':'inline'}:${expression}`
  let html=cache.get(key)
  if(!html){html=katex.renderToString(expression,{displayMode:display,throwOnError:true,trust:false,strict:'error',output:'htmlAndMathml'});cache.set(key,html)}
  return display?<div className="formula-line" dangerouslySetInnerHTML={{__html:html}}/>:<span className="inline-math" dangerouslySetInnerHTML={{__html:html}}/>
}
const symbols:Record<string,string>={
  Voc:'V_{\\mathrm{oc}}',Isc:'I_{\\mathrm{sc}}',Pmax:'P_{\\max}',Vm:'V_{\\mathrm m}',Im:'I_{\\mathrm m}',VB:'V_{\\mathrm B}',Vtotal:'V_{\\mathrm{total}}',Itotal:'I_{\\mathrm{total}}',Iph:'I_{\\mathrm{ph}}',Iillum:'I_{\\mathrm{illum}}',ID:'I_{\\mathrm D}',Popt:'P_{\\mathrm{opt}}',λdB:'\\lambda_{\\mathrm{dB}}',λB:'\\lambda_{\\mathrm B}',λm:'\\lambda_m',θm:'\\theta_m',am:'a_m',Δpy:'\\Delta p_y',c00:'c_{00}',c01:'c_{01}',c10:'c_{10}',c11:'c_{11}',cij:'c_{ij}',α1:'\\alpha_1',β1:'\\beta_1',θ1:'\\theta_1',φ1:'\\phi_1',θ2:'\\theta_2',φ2:'\\phi_2',P0:'P(0)',P1:'P(1)'
}
const pattern=new RegExp(`(?<![A-Za-z0-9])(${Object.keys(symbols).sort((a,b)=>b.length-a.length).join('|')})(?![A-Za-z0-9])`,'g')
export function ScientificText({children}:{children:string}) {
  const parts=[];let start=0
  for(const match of children.matchAll(pattern)){const pos=match.index!;if(pos>start)parts.push(children.slice(start,pos));parts.push(<MathNotation key={pos} expression={symbols[match[0]]}/>);start=pos+match[0].length}
  if(start<children.length)parts.push(children.slice(start))
  return <>{parts.map((part,i)=><Fragment key={i}>{part}</Fragment>)}</>
}
