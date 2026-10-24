import json
from pathlib import Path

# Symbolic templates only. No observation examples or computed sample results.
SPECS={
 'solar-a':('r',[('Open-circuit voltage',r'V_{\mathrm{oc}}'),('Short-circuit current',r'I_{\mathrm{sc}}'),('Illuminated cell area','A'),('Incident irradiance','G'),('Lamp-to-cell distance',r'\ell'),('Maximum-power voltage',r'V_{\mathrm m}'),('Maximum-power current',r'I_{\mathrm m}'),('Fill factor',r'\mathrm{FF}'),('Efficiency',r'\eta')]),
 'solar-b':('r',None), 'solar-series':('r',None), 'solar-parallel':('r',None),
 'solar-results':('distance',[('Open-circuit voltage',r'V_{\mathrm{oc}}'),('Short-circuit current',r'I_{\mathrm{sc}}'),('Illuminated cell area','A'),('Incident irradiance','G'),('Maximum-power voltage',r'V_{\mathrm m}'),('Maximum-power current',r'I_{\mathrm m}'),('Number of cells','N')]),
 'led-iv':('v',[('LED wavelength',r'\lambda'),('Supply voltage',r'V_{\mathrm s}'),('Barrier potential',r'V_{\mathrm B}'),('Current-limiting resistance',r'R_{\mathrm s}')]),
 'led-h':('wavelength',[('Slope of the barrier-potential graph','M'),('Mean Planck constant',r'\overline h'),('Electron charge','e'),('Speed of light','c')]),
 'tunnel-energy-a':('e',[('Barrier height',r'V_0'),('Barrier width','a'),('Particle mass','m'),('Reduced Planck constant',r'\hbar')]),
 'tunnel-energy-b':('e',None),
 'tunnel-width-a':('a',[('Particle energy','E'),('Barrier height',r'V_0'),('Particle mass','m'),('Reduced Planck constant',r'\hbar')]),
 'tunnel-width-b':('a',None),
 'pd-dark':('v',[('Protective series resistance',r'R_{\mathrm s}'),('Approved reverse-voltage limit',r'V_{\mathrm R,\max}')]),
 'pd-light':('v',[('Incident optical power',r'P_{\mathrm{opt}}'),('Responsivity',r'\mathcal R'),('Relative current change',r'\delta_I')]),
 'pd-distance':('distance',[('Incident optical power',r'P_{\mathrm{opt}}'),('Responsivity',r'\mathcal R'),('Inverse-square distance',r'1/r^2')]),
 'electron-rings':('u',[('Target-to-screen distance','L'),('Inner-ring lattice spacing',r'd_1'),('Outer-ring lattice spacing',r'd_2'),('Vernier least count',r'\mathrm{LC}'),('Signed zero correction',r'z_0'),('Electron mass',r'm_{\mathrm e}'),('Electron charge','e'),('Planck constant','h')]),
 'slit-scan':('x',[('Slit-to-detector distance','D'),('Laser wavelength',r'\lambda'),('Micrometer least count',r'\mathrm{LC}'),('Central-maximum position',r'x_0'),('Left first-minimum position',r'x_{-1}'),('Right first-minimum position',r'x_{+1}')]),
 'slit-width':('m',[('Laser wavelength',r'\lambda'),('Central-maximum position',r'x_0'),('Left minimum position',r'x_{-m}'),('Right minimum position',r'x_{+m}'),('Mean width of one slit',r'\overline d')]),
 'slit-uncertainty':('d',[('Laser wavelength',r'\lambda'),('Planck constant','h'),('Photon momentum','p'),('Position-spread scale',r'\Delta y'),('Characteristic uncertainty product',r'\Delta y\cdot\Delta p_y')]),
 'single-bloch':('theta',[('Probability of zero',r'P(0)'),('Probability of one',r'P(1)'),('Bloch x-coordinate',r'r_x'),('Bloch y-coordinate',r'r_y'),('Bloch z-coordinate',r'r_z')]),
 'single-pauli':('input',[('State normalisation',r'|\alpha|^2+|\beta|^2'),('Probability of zero',r'P(0)'),('Probability of one',r'P(1)')]),
 'single-h':('input',[('State normalisation',r'|\alpha|^2+|\beta|^2'),('Probability of zero',r'P(0)'),('Probability of one',r'P(1)')]),
 'two-angles':('input',[('Coefficient determinant',r'\det C'),('State normalisation',r'\sum_{i,j\in\{0,1\}}|c_{ij}|^2')]),
 'two-gates':('input',[('Input-state normalisation',r'\langle\Psi|\Psi\rangle'),('Output-state normalisation',r'\langle\Psi_{\mathrm{out}}|\Psi_{\mathrm{out}}\rangle'),('Coefficient determinant',r'\det C')]),
}
copies={'solar-b':'solar-a','solar-series':'solar-a','solar-parallel':'solar-a','tunnel-energy-b':'tunnel-energy-a','tunnel-width-b':'tunnel-width-a'}
data=json.loads(Path('src/content/experiments.json').read_text(encoding='utf-8'))
result={}
for exp in data:
 for table in exp['tables']:
  key,quantities=SPECS[table['id']]
  if quantities is None:quantities=SPECS[copies[table['id']]][1]
  assert key in [c['key'] for c in table['columns']]
  result[table['id']]={'variableColumn':key,'quantities':[{'name':name,'symbol':symbol} for name,symbol in quantities]}
Path('src/content/table-guides.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf-8')
print('Wrote',len(result),'symbolic table templates; removed all numeric mock rows and worked examples')
