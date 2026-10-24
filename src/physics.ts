export type Complex = { re: number; im: number }
export const complex = (re: number, im = 0): Complex => ({ re, im })
export const add = (a: Complex, b: Complex) => complex(a.re + b.re, a.im + b.im)
export const mul = (a: Complex, b: Complex) => complex(a.re*b.re-a.im*b.im, a.re*b.im+a.im*b.re)
export const scale = (a: Complex, b: number) => complex(a.re*b, a.im*b)
export const abs2 = (a: Complex) => a.re*a.re+a.im*a.im
export const norm2 = (v: Complex[]) => v.reduce((n,a) => n+abs2(a),0)
export function singleState(theta: number, phi: number): Complex[] {
  return [complex(Math.cos(theta/2)),complex(Math.cos(phi)*Math.sin(theta/2), Math.sin(phi)*Math.sin(theta/2))]
}
export function singleGate(v: Complex[], gate: string): Complex[] {
  const [a,b] = v
  if(gate==='X') return [b,a]
  if(gate==='Y') return [mul(complex(0,-1),b),mul(complex(0,1),a)]
  if(gate==='Z') return [a,scale(b,-1)]
  if(gate==='H') return [scale(add(a,b),Math.SQRT1_2),scale(add(a,scale(b,-1)),Math.SQRT1_2)]
  return v
}
export const tensor = (a: Complex[], b: Complex[]) => a.flatMap(x => b.map(y => mul(x,y)))
export function twoGate(v: Complex[], gate: string): Complex[] {
  if(gate==='CNOT') return [v[0],v[1],v[3],v[2]]
  if(gate==='SWAP') return [v[0],v[2],v[1],v[3]]
  return v
}
export const determinant = (v: Complex[]) => add(mul(v[0],v[3]),scale(mul(v[1],v[2]),-1))
export const isSeparable = (v: Complex[]) => abs2(determinant(v)) < 1e-20
export function formatComplex(z: Complex) {
  const real=Math.abs(z.re)<1e-10?0:Number(z.re.toPrecision(6)),imag=Math.abs(z.im)<1e-10?0:Number(z.im.toPrecision(6))
  return imag===0 ? String(real) : real===0 ? `${imag}i` : `${real}${imag<0?' − ':' + '}${Math.abs(imag)}i`
}
export function bloch(v: Complex[]) {
  const a=v[0],b=v[1]
  return { x:2*(a.re*b.re+a.im*b.im),y:2*(a.re*b.im-a.im*b.re),z:abs2(a)-abs2(b) }
}
export function transmission(E: number, V: number, angstrom: number) {
  if(![E,V,angstrom].every(Number.isFinite)||E<=0||V<=0||angstrom<=0) return NaN
  const m=9.1093837e-31,e=1.602176634e-19,hbar=1.054571817e-34,a=angstrom*1e-10
  const diff=V-E
  if(Math.abs(diff)<1e-9*Math.max(E,V)) return 1/(1+m*V*e*a*a/(2*hbar*hbar))
  const z=Math.sqrt(2*m*Math.abs(diff)*e)*a/hbar
  const wave=diff>0?Math.sinh(z):Math.sin(z)
  return 1/(1+V*V*wave*wave/(4*E*Math.abs(diff)))
}
