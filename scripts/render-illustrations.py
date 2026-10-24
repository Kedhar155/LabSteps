from pathlib import Path
import json, math, html, textwrap, re as regex
from PIL import Image
D=json.loads(Path('src/content/experiments.json').read_text(encoding='utf-8')); ROOT=Path('public/illustrations')
TEMPLATES=json.loads(Path('src/content/table-guides.json').read_text(encoding='utf-8'))
B='#16314f'; C='#3b7cc4'; O='#dc7614'; R='#c63e41'; G='#137d66'; L='#eef5fc'
def tx(x,y,t,s=22,c=B,b=400,a='start'):
 value=html.escape(str(t))
 for symbol,base,sub in [('Pmax','P','max'),('VB','V','B'),('Voc','V','oc'),('Isc','I','sc'),('Vm','V','m'),('Im','I','m'),('V0','V','0'),('c00','c','00'),('c01','c','01'),('c10','c','10'),('c11','c','11')]:
  value=regex.sub(r'(?<![A-Za-z0-9])'+symbol+r'(?![A-Za-z0-9])',base+f'<tspan baseline-shift="sub" font-size="70%">{sub}</tspan>',value)
 return f'<text x="{x}" y="{y}" font-family="Arial,sans-serif" font-size="{s}" fill="{c}" font-weight="{b}" text-anchor="{a}">{value}</text>'
def ln(x,y,X,Y,c=B,w=3,d=''):return f'<line x1="{x}" y1="{y}" x2="{X}" y2="{Y}" stroke="{c}" stroke-width="{w}" stroke-dasharray="{d}"/>'
def pa(d,c=B,w=4,f='none',dash=''):return f'<path d="{d}" stroke="{c}" stroke-width="{w}" fill="{f}" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="{dash}"/>'
def re(x,y,w,h,f='white',c='#b6cde4',r=12):return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{f}" stroke="{c}" stroke-width="2"/>'
def ci(x,y,r,f='white',c=B,w=3):return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{f}" stroke="{c}" stroke-width="{w}"/>'
def wire(d,c=R):return pa(d,c,5)
def port(x,y,c=R):return ci(x,y,7,c,'white',2)
def arrow(x,y,X,Y,c=O):return ln(x,y,X,Y,c,3)+pa(f'M{X-10} {Y-7} L{X} {Y} L{X-10} {Y+7}',c,3)
def meter(x,y,t):return re(x,y,165,200,'#e1eaf2',B)+re(x+15,y+25,135,55,'#d3e6d5',G,4)+tx(x+82,y+61,t,24,B,700,'middle')+ci(x+82,y+120,27,'#f8fafc')+ln(x+82,y+120,x+95,y+99,C,5)+tx(x+18,y+172,'INPUT',13,R,700)+tx(x+108,y+172,'COM',13,B,700)+port(x+30,y+190)+port(x+135,y+190,B)
def resistor(x,y,t='LOAD R'):return ln(x-30,y,x,y)+re(x,y-16,100,32,'#fff0d1',B,3)+ln(x+100,y,x+130,y)+tx(x+50,y-30,t,18,B,700,'middle')
def supply(x,y):return re(x,y,180,150,'#e1eaf2',B)+re(x+20,y+20,140,45,'#d3e6d5',G,4)+tx(x+90,y+50,'DC SUPPLY',18,B,700,'middle')+tx(x+27,y+100,'+',24,R,700)+tx(x+130,y+100,'−',24,B,700)+port(x+40,y+122)+port(x+140,y+122,B)+tx(x+90,y+180,'OFF TO REWIRE',15,R,700,'middle')
def cell(x,y,t='SOLAR CELL'):
 o=re(x,y,140,160,'#173d6b',B)+tx(x+70,y-15,t,18,B,700,'middle')
 for j in range(4):o+=ln(x+7,y+25+j*32,x+133,y+25+j*32,'#7db3e1',2)
 for j in range(3):o+=ln(x+20+j*50,y+5,x+20+j*50,y+155,'#7db3e1',1)
 return o+port(x+140,y+50)+port(x+140,y+115,B)+tx(x+150,y+55,'+',20,R,700)+tx(x+150,y+120,'−',20,B,700)
def lamp(x,y):return pa(f'M{x} {y+90} L{x+45} {y} L{x+90} {y+90} Z',B,3,'#fff0c5')+ln(x+45,y+90,x+45,y+180,B,6)+re(x+5,y+180,80,12,'#b6cde4',B,3)+tx(x+45,y-16,'LAMP',17,B,700,'middle')
def solar(scene):
 if scene in ['series','parallel']:
  o=''.join(cell(120+j*335,250,'CELL '+str(j+1)) for j in range(3))
  if scene=='series':o+=wire('M260 365 H310 V225 H595 V300',B)+wire('M595 365 H645 V225 H930 V300',B)+wire('M260 300 V170 H65 V530 H545')+wire('M930 365 H1170 V530 H705',B)+resistor(575,530,'LOAD / METERS')
  else:o+=wire('M260 300 V175 H1120')+wire('M595 300 V175')+wire('M930 300 V175')+wire('M260 365 V495 H1120',B)+wire('M595 365 V495',B)+wire('M930 365 V495',B)+ln(1120,175,1120,285,R,4)+re(1080,285,80,110,'#fff0d1',B,4)+tx(1120,330,'LOAD',15,B,700,'middle')+tx(1120,355,'/ A',15,B,700,'middle')+ln(1120,395,1120,495,B,4)+tx(640,570,'+ TO + RAIL; − TO − RAIL. NEVER CROSS THE RAILS.',22,C,700,'middle')
  return o
 o=lamp(65,270)+cell(260,280)+meter(510,190,'DC mA')+meter(940,190,'DC V')
 for y in [310,345,380]:o+=arrow(170,y,230,y,'#dda33d')
 o+=ln(110,535,320,535,C,2)+tx(210,565,'Measured distance',18,C,700,'middle')
 if scene=='open-circuit':return o+wire('M400 330 H455 V155 H970 V380')+wire('M400 395 H450 V595 H1075 V380',B)+tx(770,510,'LOAD DISCONNECTED',23,R,700,'middle')
 if scene=='short-circuit':return o+wire('M400 330 H465 V155 H540 V380')+wire('M645 380 V570 H440 V395 H400',B)+tx(850,490,'CURRENT MODE ONLY',23,R,700,'middle')
 o+=resistor(720,495)+wire('M400 330 H465 V155 H540 V380')+wire('M645 380 V495 H690')+wire('M850 495 H900 V595 H440 V395 H400',B)+wire('M970 380 V455 H690 V495')+wire('M1075 380 V595 H900',B)+tx(770,550,'VOLTMETER ACROSS LOAD',18,C,700,'middle')
 if scene=='illumination':o+=re(245,245,240,220,'#fff7db',O)+tx(365,310,'LUX SENSOR',24,B,700,'middle')+tx(365,350,'AT CELL PLANE',19,B,700,'middle')+tx(365,400,'REMOVE AFTER READING',14,R,700,'middle')
 return o
def diode(led,scene):
 o=supply(65,265)+meter(360,155,'DC μA')+meter(940,155,'DC V')+re(640,280,210,180,'#f9fbfd',B)+tx(745,250,'LED' if led else 'PHOTODIODE',23,B,700,'middle')+ci(745,345,27,'#ffd48f' if led else B)+ln(725,370,725,420,R,4)+ln(765,370,765,420,B,4)+pa('M725 420 H690 V440',R,3)+pa('M765 420 H800 V440',B,3)+port(690,440)+port(800,440,B)+tx(675,414,'A' if led else 'K',20,R,700)+tx(808,414,'K' if led else 'A',20,B,700)
 o+=wire('M105 387 V110 H390 V345')+resistor(620,200,'FIXED R')+wire('M495 345 H560 V200 H590')+wire('M750 200 H830 V260 H690 V440')+wire('M800 440 H880 V590 H205 V387',B)+wire('M970 345 V490 H690 V440')+wire('M1075 345 V590 H880',B)
 if led:o+=resistor(445,590,'VARIABLE R')+pa('M460 625 L520 550',O,4)+arrow(765,315,825,275)+arrow(775,335,835,295)
 else:
  o+=lamp(1085,430)+ln(1070,430,850,335,O,3)+pa('M862 334 L850 335 L855 347',O,3)
  if scene=='dark':o+=re(655,290,180,115,'#243852',B)+tx(745,336,'OPAQUE',21,'white',700,'middle')+tx(745,370,'SHIELD',21,'white',700,'middle')
 if scene=='meters':o+=re(350,145,185,220,'none',O)+re(930,145,185,220,'none',O)
 return o
def electron(scene):
 o=re(55,195,260,150,'#e1eaf2',B)+tx(185,235,'HEATER SUPPLY',23,B,700,'middle')+tx(185,275,'Tube-specified low V',19,B,400,'middle')+re(55,410,260,150,'#e1eaf2',B)+tx(185,455,'ACCELERATING HV',22,R,700,'middle')+tx(185,495,'Instructor controlled',19,B,400,'middle')
 o+=pa('M600 290 H720 C790 175 1020 185 1090 340 C1160 520 910 605 760 475 H600 Z',B,4,L)+re(530,315,230,95,'#d6e4f0',B)+tx(600,285,'ELECTRON GUN',19,B,700,'middle')+wire('M315 240 H410 V335 H530',O)+wire('M315 295 H390 V390 H530',O)+wire('M315 455 H455 V365 H585')+wire('M315 510 H480 V435 H755',B)+ln(710,325,710,395,R,5)+tx(715,465,'GRAPHITE',17,B,700,'middle')+ln(760,360,1035,360,C,2,'8 6')
 o+='<ellipse cx="1035" cy="360" rx="55" ry="140" fill="#183c37" stroke="#16314f" stroke-width="3"/>'
 for r in [48,87]:o+=f'<ellipse cx="1035" cy="360" rx="{r*.28}" ry="{r}" fill="none" stroke="#a2ef8d" stroke-width="4"/>'
 o+=ci(1035,360,5,'#caffb3','#caffb3')+tx(1110,355,'SCREEN',17,B,700)+ln(710,595,1035,595,C,2)+tx(870,625,'L: target → screen (manual 135 mm)',18,C,700,'middle')
 if scene in ['measure','rings']:o+=ln(1035,273,1035,447,O,3)+tx(1090,450,'FULL D',17,O,700)
 if scene=='geometry':o+=ln(710,360,1035,273,O,3)+tx(830,320,'scattering angle = 2θ',19,O,700)
 return o
def optics(scene):
 inserted=scene not in ['laser-mount','detector','align']
 o=re(80,490,1080,40,'#c4d5e3',B,4)+ln(105,505,1140,505,'white',4)
 for x in ([170,565,960] if inserted else [170,960]):o+=re(x-45,465,90,28,'#647e97',B,3)+ln(x,465,x,330,B,8)
 o+=re(100,285,180,90,'#e1eaf2',B)+tx(190,260,'LASER',22,B,700,'middle')+ci(270,330,13,R)+re(905,270,110,120,'#e1eaf2',B)+ci(960,330,17,B)+tx(960,230,'PINHOLE DETECTOR',20,B,700,'middle')+re(875,430,170,35,'#9eb7cc',B,3)+ln(1045,445,1130,445,B,4)+ci(1130,445,19,'#e1eaf2')+tx(1050,408,'MICROMETER',16,B,700)
 o+=re(310,565,225,60,'#e1eaf2',B)+tx(422,604,'LASER DRIVER',19,B,700,'middle')+wire('M310 595 H170 V375',B)+re(725,565,315,60,'#e1eaf2',B)+tx(882,604,'DETECTOR CURRENT READOUT',17,B,700,'middle')+wire('M1040 595 H1090 V380 H1015',C)
 if inserted:o+=ci(565,330,65,'#e1eaf2')+re(559,285,12,90,'white',B,1)+tx(565,230,'VERTICAL SINGLE SLIT',20,B,700,'middle')+ln(285,330,559,330,R,4)+pa('M571 330 L943 275 M571 330 L943 330 M571 330 L943 385',R,2)+ln(575,180,955,180,C,2)+tx(765,163,'D = slit-to-detector distance',20,C,700,'middle')
 else:
  o+=tx(565,235,'SLIT NOT INSERTED YET',20,C,700,'middle')
  o+=ln(285,330,943,330,R if scene=='align' else '#9cb9d6',4 if scene=='align' else 2,'' if scene=='align' else '9 7')
  if scene=='align':o+=ci(960,330,35,'none',O,4)+tx(580,415,'CENTRE THE DIRECT BEAM ON THE PINHOLE',18,O,700,'middle')
  else:o+=tx(580,415,'LASER OFF WHILE MOUNTING',18,O,700,'middle')
 if scene in ['scan','detector']:o+=arrow(890,400,1030,400)+tx(780,447,'LATERAL SCAN',17,O,700)
 if scene=='laser-mount':o+=re(80,250,220,245,'none',O)
 if scene=='slit':o+=re(480,245,170,245,'none',O)
 return o
def quantum(two,scene):
 if two and scene in ['factor','angles']:
  o=tx(640,190,'FACTORISATION COMES BEFORE SINGLE-QUBIT ANGLES',25,B,700,'middle')+re(120,245,360,230,L,C)+tx(300,295,'COEFFICIENT MATRIX',20,C,700,'middle')+tx(225,355,'c00',30,B,700,'middle')+tx(375,355,'c01',30,B,700,'middle')+tx(225,420,'c10',30,B,700,'middle')+tx(375,420,'c11',30,B,700,'middle')+tx(660,280,'c00 c11 − c01 c10 = 0 ?',26,O,700)
  if scene=='factor':o+=re(650,320,500,100,'#eaf6f0',G)+tx(900,360,'ZERO → PRODUCT STATE',24,G,700,'middle')+tx(900,394,'|ψ1⟩ ⊗ |ψ2⟩',24,B,700,'middle')+tx(650,490,'NONZERO → ENTANGLED',24,R,700)+tx(650,535,'Independent pure-state angles: N/A',21,B,700)
  else:o+=tx(650,350,'For each normalised factor [α, β]:',22,B,700)+tx(650,405,'θ = 2 arccos|α|',27,C,700)+tx(650,458,'φ = argβ − argα',27,C,700)+tx(650,525,'At a pole, φ is not unique.',22,O,700)
  return o+tx(640,625,'Reconstruct the original state as a tensor product, up to global phase.',22,B,700,'middle')
 if two and scene=='basis':
  o=tx(640,190,'FOUR ORTHONORMAL COMPUTATIONAL-BASIS STATES',24,B,700,'middle')
  for j,name in enumerate(['00','01','10','11']):
   x=220+j*275;o+=re(x-90,245,180,320,L,C)+tx(x,295,'|'+name+'⟩',30,B,700,'middle')
   for i in range(4):o+=tx(x,355+i*48,'1' if i==j else '0',28,O if i==j else B,700,'middle')
  return o+tx(640,625,'Vector order: [c00, c01, c10, c11] • Norm squared = 1',24,B,700,'middle')
 if two and scene=='superposition':
  o=tx(640,200,'MODEL BELL STATE: (|00⟩ + |11⟩) / √2',29,B,700,'middle')+tx(640,255,'[1/√2, 0, 0, 1/√2] — keep relative phases in other states',22,C,700,'middle')+ln(180,560,1110,560,B,3)
  for j,p in enumerate([.5,0,0,.5]):
   x=260+j*230;o+=re(x-50,560-p*450,100,max(2,p*450),C,C,3)+tx(x,595,['00','01','10','11'][j],23,B,700,'middle')+tx(x,540-p*450,str(p),23,O,700,'middle')
  return o+tx(640,645,'Basis probabilities do not fully reveal complex relative phase.',23,B,700,'middle')
 if not two:
  x,y=350,385;o=ci(x,y,160,'#f4f8fc','#9cb9d6',2)+'<ellipse cx="350" cy="385" rx="160" ry="55" fill="none" stroke="#9cb9d6" stroke-width="2" stroke-dasharray="7 5"/>'+ln(x,y+185,x,y-200,B,2)+ln(x-195,y+60,x+200,y-60,B,2)+ln(x-125,y-95,x+145,y+110,B,2)+tx(x,y-215,'z / |0⟩',22,B,700,'middle')+tx(x+205,y-60,'x',22,B,700)+tx(x+155,y+120,'y',22,B,700)+tx(x,y+218,'|1⟩',22,B,700,'middle')
  a=math.radians({'basis':-90,'phase':0,'gate-x':45,'gate-yz':140,'gate-h':-30}.get(scene,-55));X=x+140*math.cos(a);Y=y+140*math.sin(a)
  o+=ln(x,y,X,Y,O,6)+ci(X,Y,9,O,O)+tx(655,230,'|ψ⟩ = α|0⟩ + β|1⟩',30,B,700)+re(650,280,495,105,L,C)+tx(895,323,'α = cos(θ/2)',26,B,700,'middle')+tx(895,363,'β = exp(iφ) sin(θ/2)',26,B,700,'middle')
  gate={'gate-x':'X','gate-yz':'Y / Z','gate-h':'H'}.get(scene,'U')
  return o+ln(655,485,1140,485,C,3)+re(840,450,100,70,'white',C)+tx(890,495,gate,28,C,700,'middle')+tx(655,440,'INPUT |ψ⟩',18,B,700)+tx(985,440,'OUTPUT U|ψ⟩',18,B,700)+tx(895,595,'|α|² + |β|² = 1',26,G,700,'middle')
 o=tx(640,190,'KET ORDER: | FIRST , SECOND ⟩',28,B,700,'middle')+tx(90,310,'first / control',22,B,700)+tx(90,450,'second / target',22,B,700)+ln(320,305,1130,305,C,4)+ln(320,445,1130,445,C,4)
 if scene=='swap':
  o+=ln(730,305,730,445,B,4)
  for y in [305,445]:o+=ln(712,y-18,748,y+18,O,5)+ln(712,y+18,748,y-18,O,5)
  o+=tx(730,535,'SWAP: |a,b⟩ → |b,a⟩',28,B,700,'middle')
 else:o+=ci(730,305,12,B)+ln(730,305,730,445,B,4)+ci(730,445,30)+ln(710,445,750,445,B,3)+ln(730,425,730,465,B,3)+tx(730,535,'CNOT: |c,t⟩ → |c,t ⊕ c⟩',28,B,700,'middle')
 o+=re(390,570,680,60,L,C)+tx(730,609,'VECTOR: [c00, c01, c10, c11]',23,B,700,'middle')
 if scene in ['bell','superposition']:o+=re(440,270,70,70,'white',O)+tx(475,315,'H',28,O,700,'middle')
 if scene=='factor':o+=tx(640,235,'SEPARABLE ONLY IF c00 c11 − c01 c10 = 0',23,O,700,'middle')
 return o
def plot(k):
 x,y,w,h=165,555,910,340;o=ln(x,y-h,x,y)+ln(x,y,x+w,y)
 for i in range(1,5):o+=ln(x,y-h*i/4,x+w,y-h*i/4,'#d9e8f7',1)
 def curve(fn,c=C):return pa('M'+' L'.join(f'{x+j/160*w:.1f} {y-fn(j/160)*h:.1f}' for j in range(161)),c,5)
 def transmission(E,V,a):
  if E<=0:return 0
  me=9.1093837e-31;e=1.602176634e-19;hb=1.054571817e-34;am=a*1e-10
  if abs(E-V)<1e-9:return 1/(1+me*V*e*am*am/(2*hb*hb))
  z=math.sqrt(2*me*abs(V-E)*e)*am/hb;f=math.sinh(z) if E<V else math.sin(z)
  return 1/(1+V*V*f*f/(4*E*abs(V-E)))
 xl,yl='Independent variable','Dependent variable'
 if k=='solar-iv':o+=curve(lambda t:.85*(1-t**7));xl,yl='Load voltage V','Current I';o+=tx(x-12,y-h*.85,'Isc',19,C,700,'end')+tx(x+w,y+35,'Voc',19,C,700,'middle')
 elif k=='solar-power':o+=curve(lambda t:1.5*t*(1-t**7),O);xl,yl='Load voltage V','Power P'
 elif k=='led-iv':o+=curve(lambda t:min(.95,.025*math.exp(14*(t-.75))))+pa(f'M{x+w*.67} {y} L{x+w*.86} {y-h*.88}',O,3,dash='8 6')+tx(x+w*.67,y+32,'VB',20,O,700,'middle');xl,yl='LED voltage V','Current I'
 elif k=='led-h':o+=curve(lambda t:.1+.8*t);xl,yl='Inverse wavelength 1/λ','Barrier potential VB'
 elif k=='tunnel-energy':o+=curve(lambda t:transmission(6*t,3,2))+ln(x+w*.5,y,x+w*.5,y-h,O,2,'7 5')+tx(x+w*.5,195,'V₀ = 3 eV',21,O,700,'middle')+tx(850,180,'Electron; a = 2 Å',18,C,700);xl,yl='Particle energy E (0–6 eV)','Transmission T (0 to 1)'
 elif k=='tunnel-width':o+=curve(lambda t:transmission(1,3,4*t))+tx(750,190,'Electron: E = 1 eV, V₀ = 3 eV',20,C,700);xl,yl='Barrier width a (0–4 Å)','Transmission T (0 to 1)'
 elif k=='tunnel-log':
  # Map ln(T)=-8..0 to the plot height, preserving the actual analytical shape.
  o+=curve(lambda t:max(0,1+math.log(transmission(1,3,4*t))/8))+tx(750,190,'Electron: E = 1 eV, V₀ = 3 eV',20,C,700)+tx(125,220,'0',18,C,700,'end')+tx(125,560,'−8',18,C,700,'end');xl,yl='Barrier width a (0–4 Å)','Natural logarithm ln(T)'
 elif k=='pd-iv':
  for a,c in [(.1,B),(.5,C),(.8,O)]:o+=curve(lambda t,a=a:a*(1-math.exp(-10*t))+.02*t,c)
  xl,yl='Reverse-voltage magnitude','Reverse-current magnitude'
 elif k=='pd-distance':o+=curve(lambda t:.8/(1+6*t)**2);xl,yl='Source distance r','Photocurrent Iph'
 elif k in ['electron','electron-linear']:
  for a,c in [(.88,O),(.53,C)]:o+=curve((lambda t,a=a:a/(1+2*t)**.5) if k=='electron' else (lambda t,a=a:a*t),c)
  xl,yl=('Accelerating voltage U' if k=='electron' else '1 / √U'),'Ring diameter D'
 elif k in ['slit','slit-compare']:
  def sinc(t,s):
   z=(t-.5)*s*math.pi
   return .9 if abs(z)<1e-10 else .9*(math.sin(z)/z)**2
  o+=curve(lambda t:sinc(t,6))
  if k=='slit-compare':o+=curve(lambda t:sinc(t,3),O)
  xl,yl='Detector position x','Detector current / intensity'
  if k=='slit':o+=ln(x+w*.5,y+52,x+w*(.5+1/6),y+52,O,3)+tx(x+w*.59,y+82,'a₁ (not full width)',18,O,700,'middle')
 elif k=='two-probability':
  for j,p in enumerate([.5,0,0,.5]):o+=re(x+70+j*210,y-p*600,100,max(2,p*600),C,C,3)+tx(x+120+j*210,y+35,['00','01','10','11'][j],22,B,700,'middle')
  xl,yl='Basis outcome','Probability';o+=tx(640,190,'MODEL: (|00⟩ + |11⟩)/√2',24,B,700,'middle')
 else:return quantum(k=='two-circuit','cnot' if k=='two-circuit' else 'gate-h' if k=='single-circuit' else 'phase')
 return o+tx(640,675 if k=='slit' else 650,xl,23,B,700,'middle')+'<g transform="translate(70 390) rotate(-90)">'+tx(0,0,yl,22,B,700,'middle')+'</g>'
def tab(e,s):
 t=next((q for q in e['tables'] if q['id'] in s['tableIds']),e['tables'][0]);cs=t['columns'][:5];w=1040/len(cs);o=tx(640,200,t['title'],24,B,700,'middle')
 for j,c in enumerate(cs):
  o+=re(120+j*w,245,w,100,L,'#b6cde4',0)
  for i,a in enumerate(textwrap.wrap(c['label'],int(120/len(cs)))[:3]):o+=tx(130+j*w,277+i*25,a,18,B,700)
  for r in range(3):o+=re(120+j*w,345+r*53,w,53,'white','#d9e8f7',0)+tx(138+j*w,379+r*53,['x','y','z'][r] if c['key']==TEMPLATES[t['id']]['variableColumn'] else '',20,C,700)
 return o+tx(640,620,'x, y, z: VARIED COLUMN • ALL RESULT CELLS LEFT BLANK',20,C,700,'middle')
def barrier(s):
 o=ln(135,550,1150,550)+re(525,255,260,295,'#d9e8f7',C,0)+ln(135,405,1150,405,O,3,'8 6')+tx(150,385,'E: particle energy',21,O,700)+tx(655,232,'V₀: barrier height',21,C,700,'middle')+tx(330,590,'Region I',22,B,700,'middle')+tx(655,590,'Region II',22,B,700,'middle')+tx(980,590,'Region III',22,B,700,'middle')+tx(655,630,'← width a →',22,B,700,'middle')+arrow(190,290,425,290,C)+arrow(875,290,1110,290,G)+tx(310,260,'INCIDENT',19,C,700,'middle')+tx(990,260,'TRANSMITTED',19,G,700,'middle')
 if s=='width-sweep':o+=re(785,255,100,295,'#fff1d8',O,0)+tx(870,210,'increase a',21,O,700,'middle')
 if s=='energy-sweep':o+=ln(135,330,1150,330,G,3,'8 6')+tx(150,315,'higher E; same barrier',20,G,700)
 return o
def body(e,s):
 scene=s['scene'];i=e['id']
 if scene in ['record','table','summary'] and s['tableIds']:return tab(e,s)
 if scene in ['graph','log-plot']:return plot(e['models'][0 if scene=='graph' else -1]['kind'])
 if i=='solar':return solar(scene)
 if i in ['planck','photodiode']:return diode(i=='planck',scene)
 if i=='electron':return electron(scene)
 if i=='single-slit':return optics(scene)
 if i in ['single-qubit','double-qubit']:return quantum(i=='double-qubit',scene)
 return barrier(scene)
def schematic(i):
 if i=='solar':return ci(270,305,50)+tx(270,314,'SC',25,B,700,'middle')+wire('M270 255 V210 H960 V295',B)+ci(960,340,40)+tx(960,349,'A',27,B,700,'middle')+wire('M960 380 V520 H800',B)+resistor(640,520)+wire('M610 520 H270 V355',B)+wire('M610 520 V390 H665',C)+ci(710,390,40)+tx(710,400,'V',27,C,700,'middle')+wire('M750 390 H800 V520',C)+tx(230,235,'+',24,R,700)+tx(230,390,'−',24,B,700)+arrow(155,205,220,255)+arrow(175,185,240,235)+tx(640,615,'A IN SERIES; V ACROSS THE LOAD',25,C,700,'middle')
 if i in ['planck','photodiode']:
  pd=i=='photodiode';o=wire('M230 300 H420',B)+resistor(450,300,'FIXED R')+wire('M580 300 H650',B)+ci(695,300,40)+tx(695,309,'μA',25,B,700,'middle')+wire('M735 300 H840',B)+pa('M840 270 L840 330 L900 300 Z',B,3,L)+ln(900,267,900,333,B,4)+wire('M900 300 H1040 V530 H230 V390',B)+ln(215 if pd else 205,345,245 if pd else 255,345,B,5)+ln(205 if pd else 215,367,255 if pd else 245,367,B,5)+ln(230,300,230,345)+ln(230,367,230,390)+tx(175,340,'−' if pd else '+',28,R,700)+tx(175,390,'+' if pd else '−',28,B,700)+tx(825,350,'A',19,B,700)+tx(905,350,'K',19,B,700)+wire('M815 300 V210 H835',C)+ci(880,210,40)+tx(880,219,'V',26,C,700,'middle')+wire('M920 210 H960 V300',C)
  if not pd:o+=resistor(450,530,'VARIABLE R')+pa('M465 570 L535 490',O,4)+arrow(880,265,925,225)+arrow(900,280,945,240)
  else:o+=ln(965,230,920,270,O,3)+pa('M925 258 L920 270 L933 267',O,3)+ln(940,215,895,255,O,3)
  return o+tx(640,620,'K is more positive than A (reverse bias)' if pd else 'A is more positive than K (forward bias)',25,C,700,'middle')
 return electron('connections') if i=='electron' else optics('connections')
def svg(e,title,b,labels):
 o=f'<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="900" viewBox="0 0 1280 900"><title>{html.escape(title)}</title><desc>{html.escape("; ".join(labels))}</desc>'+re(0,0,1280,900,'#f8fbfe','#d9e8f7',0)+tx(55,43,e['name'].upper(),17,C,700)
 for j,a in enumerate(textwrap.wrap(title,76)[:2]):o+=tx(55,86+j*32,a,27,B,700)
 o+=b+ln(50,700,1230,700,'#d9e8f7',2)
 for j,a in enumerate(labels[:3]):
  x=75+j*410;o+=ci(x,745,17,C,C)+tx(x,751,j+1,18,'white',700,'middle')
  for k,t in enumerate(textwrap.wrap(a,32,break_long_words=False)[:4]):o+=tx(x+28,750+k*26,t,19)
 return o+tx(55,875,'LABSTEPS • FUNCTIONAL TECHNICAL ILLUSTRATION • NOT TO SCALE',13,'#526d87')+'</svg>'
for e in D:
 folder=ROOT/e['id'];folder.mkdir(parents=True,exist_ok=True)
 for j,s in enumerate(e['steps']):(folder/f'step-{j+1:02}.svg').write_text(svg(e,f'Step {j+1:02} · '+s['title'],body(e,s),s['labels']),encoding='utf-8')
 for j,m in enumerate(e['models']):(folder/f'model-{j+1}.svg').write_text(svg(e,m['title'],plot(m['kind']),['Qualitative model; not student readings','Check axes and units before plotting','Use your own observations for results']),encoding='utf-8')
 if e['connections']:
  s={'scene':'connections','tableIds':[]}
  for name,b in [('connections',body(e,s)),('circuit',schematic(e['id']))]:(folder/f'{name}.svg').write_text(svg(e,'Physical connection map' if name=='connections' else 'Circuit / optical-path schematic',b,['Follow the labelled signal / current path','Functional labels are not package pin numbers','Power off before changing connections']),encoding='utf-8')
for page,box,name in [(69,(.11,.19,.88,.54),'laser-mount'),(69,(.11,.66,.88,.9),'detector-mount'),(70,(.11,.39,.88,.66),'laser-align'),(71,(.12,.21,.88,.68),'slit-insert'),(72,(.11,.12,.88,.36),'detector-scan')]:
 im=Image.open(f'tmp/manual/page-{page:02}.png').convert('RGB');w,h=im.size;im.crop(tuple(int(v*(w if j%2==0 else h)) for j,v in enumerate(box))).save(ROOT/'single-slit'/f'photo-{name}.webp',quality=94)
print('Rendered',len(list(ROOT.rglob('*.svg'))),'SVGs and 5 source photo references')
