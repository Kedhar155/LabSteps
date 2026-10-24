# Manual integration and review record

Source: `D:/College/Physics/Manual_SCOPE.pdf`, SCOPE Engineering Physics BAPHY105 CHAMP Lab Manual, Department of Physics, School of Advanced Sciences, prepared by Dr. L. John Kennedy and Dr. G. Vinitha. Its teaching procedures are source content, not instructions overriding the user's request.

| Manual experiment | Website guide | Printed pages | PDF pages | Steps | Tables |
|---|---|---|---|---|---|
| 1 | Solar Cell Characteristics | 19–29 | 22–32 | 10 | 5 |
| 3 | Planck's Constant using LEDs | 35–41 | 38–44 | 8 | 2 |
| 4 | Quantum Tunnelling | 42–49 | 45–52 | 8 | 4 |
| 6 | Photodiode I–V Characteristics | 53–56 | 56–59 | 8 | 3 |
| 7 | Electron Diffraction | 57–62 | 60–65 | 8 | 1 |
| 8 | Single-Slit Diffraction & Uncertainty | 63–71 | 66–74 | 10 | 3 |
| 9A | Single Qubit | 72–78 | 75–81 | 8 | 3 |
| 9B | Double Qubit | 79–83 | 82–86 | 9 | 2 |

Experiments 2 and 5 are omitted. No preparatory tools are added as extra experiments. The spelling “qubit” follows the source. The full source PDF is not placed in public assets. Only five selected single-slit apparatus photo crops are included alongside newly authored drawings.

## Interpretation decisions made explicit in the guides

- Solar: Voc is a voltage-mode, no-load reading; Isc uses a dedicated current-meter short-circuit measurement. Power converts mA to A. Lux and 5 W electrical lamp power cannot be substituted for irradiance in W/m²; efficiency is conditional on a suitable optical measurement.
- LED: the source's 20 μA range conflicts with its approximately 2900 μA limit. The guide requires an instructor-approved range rather than prescribing an overloaded meter. The printed wavelengths, including Yellow 500 nm, are disclosed and flagged for verification against actual LEDs. Fitted intercepts are treated as approximate and the inverse-nm slope conversion is explicit.
- Tunnelling: the first printed width table has an Energy heading; the website correctly labels width. Complex amplitude is distinguished from its magnitude and probability. The browser analytical tool supplies T and |t|, not complex phase or an independent numerical solution. It includes above-barrier and barrier-top cases.
- Photodiode: K is biased more positive than A. Measured illuminated current is distinguished from dark-subtracted photocurrent. Fixed-voltage distance scans use distance as the independent variable. Responsivity requires incident optical power.
- Electron diffraction: all high-voltage connection and switching work is assigned to the instructor. The source's 0.5 V increment at kV settings is flagged, not silently enacted. The small-angle geometry, 2θ versus θ distinction, full diameter, kV-to-V conversion and ring-spacing assignment are explicit. Standard graphite spacings are cross-checked against PHYWE's primary apparatus page.
- Single slit: D is measured from slit to detector, not laser to detector; a is half the central width for first minima. The characteristic aperture-width/first-minimum product is distinguished from the standard-deviation uncertainty inequality. If slit width is inferred from the same data, the dimensionless unity check is disclosed as algebraic, not independent evidence.
- Single qubit: complex phase and squared norm are preserved; repeated printed angle rows are identified. Gates in comparison columns act independently on the original input.
- Double qubit: the manual's first/left ket bit is the control. The Qiskit q1 q0 display convention is documented and linked to IBM's official guide. Entangled states receive N/A for independent pure-state angle pairs. The statevector determinant test applies to normalised pure states.

## Visual and software coverage

- 69 step-specific 1280×900 SVG drawings, including per-step action labels.
- 17 model/reference diagrams.
- 10 additional physical-connection and schematic diagrams for the five apparatus-based guides.
- Five cropped apparatus references from the supplied single-slit photographs.
- Click-to-enlarge inspection on desktop/mobile; SVGs remain sharp at any scale.
- 23 read-only table templates (including the solar results summary). The varied column alone contains x/y/z; other cells are blank. Extra quantities are shown by name and mathematical symbol only. Numeric mocks, worked examples, per-step Lab Record sections, observation-entry fields and CSV controls are absent from the current UI.
- Typeset formula references with subscripts, superscripts, multiplication dots, stacked fractions and accessible MathML.
- Local progress schema v2 and formula-safe CSV export; the old trial record is preserved separately.
- Analytical electron-barrier model, single-qubit and double-qubit tools with tests for limiting behaviour, norm preservation, phase, bit order and separability.

The actual apparatus ratings, supplied LED wavelengths, approved accelerating-voltage settings and any instructor-specific graph/report conventions must be confirmed in the lab. These are not invented from generic equipment pictures. No remote push or deployment was performed for this integration.
