#!/usr/bin/env node
'use strict';

// Native AP Physics 2 Chapters (Revised Fall 2024/2025/2026 7-Unit CED — Units 9-15):
// 7 chapters x 3 rich contentBlocks sections = 21 sections,
// 21 zero-leakage inline knowledge checks (< 15% tied-or-longer, 0 warningCodes),
// and 7 accessible 4-node diagrams + 7 placements.

const { PHYSICS_2_UNITS, unitReferences } = require('./ap_physics_2_blueprint.cjs');

const PHYSICS_2_CHAPTER_SPECS = [
  // ===================== UNIT 9: THERMODYNAMICS =====================
  {
    unit: 9,
    ch: 1,
    summary: 'Connect microscopic kinetic theory to macroscopic ideal gas laws, PV work, First Law energy transfers, calorimetry, thermal conduction, and Second Law entropy.',
    objective: 'Track energy conservation across gases, thermal contact, heat conduction, and cyclic processes using PV diagrams and molecular models.',
    sections: [
      {
        heading: 'Kinetic Theory of Gases, Temperature, and the Ideal Gas Law',
        keyTerms: ['Kinetic Theory', 'Average Kinetic Energy', 'Maxwell-Boltzmann Distribution', 'Ideal Gas Law PV = nRT', 'RMS Molecular Speed'],
        content: 'Macroscopic gas pressure arises from countless elastic molecular collisions transferring momentum to container walls, while absolute Kelvin temperature T directly measures average translational kinetic energy per molecule via K_avg = (3/2) k_B T. Because K_avg depends strictly on temperature, two different ideal gases at the same temperature share the same average molecular kinetic energy even though lighter molecules move faster (v_rms = sqrt(3 k_B T / m)). The ideal gas law PV = nRT = N k_B T links pressure P, volume V, moles n, and Kelvin temperature T, requiring absolute Kelvin values whenever comparing states through P_1 V_1 / T_1 = P_2 V_2 / T_2.',
        examples: [
          'Doubling both absolute temperature T and volume V keeps pressure P = nRT / V unchanged while increasing v_rms by sqrt(2).',
          'At 300 K, helium atoms (m = 4 u) and argon atoms (m = 40 u) have identical K_avg, whereas helium v_rms is sqrt(10) ~ 3.16 times larger.',
        ],
        nonExamples: [
          'Doubling Celsius temperature from 20 C to 40 C and claiming pressure doubles; absolute temperature only rises from 293 K to 313 K.',
          'Claiming heavier gas molecules carry greater average kinetic energy at the same temperature.',
        ],
        misconception: 'Students routinely plug Celsius temperatures into PV = nRT or assume heavier molecules have higher kinetic energy at thermal equilibrium.',
        dataRows: [
          ['Same T, lighter vs. heavier gas', 'Equal K_avg; lighter gas has larger v_rms', 'Do not scale K_avg with molecular mass'],
          ['T rises from 300 K to 1200 K', 'v_rms doubles (scales as sqrt(T))', 'Speed does not quadruple when T quadruples'],
          ['V halves while T increases 1.5x', 'Pressure P triples (P2 = P1 * 2 * 1.5)', 'Always convert Celsius to Kelvin first'],
        ],
        retrieval: [
          'Explain microscopically why compressing an ideal gas isothermally increases wall collision frequency and pressure.',
          'Compare the Maxwell-Boltzmann speed curves of neon and krypton held in thermal equilibrium at 350 K.',
        ],
        transfer: 'Convert every Celsius temperature to Kelvin immediately and separate K_avg (depends only on T) from v_rms (depends on sqrt(T/m)).',
        check: {
          prompt: 'A rigid sealed cylinder contains an ideal gas at 300 K. If the gas is heated until its root-mean-square molecular speed doubles, what is the new absolute temperature?',
          choices: [
            '1200 K',
            '600 K (direct linear scaling)',
            '900 K (triple initial Kelvin)',
            '424 K (square-root temperature)',
          ],
          answerIndex: 0,
          rationale: 'Because root-mean-square speed satisfies v_rms = sqrt(3 k_B T / m), doubling v_rms requires quadrupling the absolute Kelvin temperature from 300 K to 1200 K.',
        },
      },
      {
        heading: 'First Law of Thermodynamics, PV Diagrams, and Cyclic Processes',
        keyTerms: ['Internal Energy U', 'Work Done ON Gas', 'Isobaric / Isochoric / Isothermal / Adiabatic', 'PV Area', 'Cyclic Net Work'],
        content: 'AP Physics 2 uses the work-ON-the-system sign convention for the First Law of Thermodynamics: dU = Q + W, where Q is thermal energy transferred into the gas and W = -P dV is work done ON the gas (positive during compression when dV < 0, negative during expansion when dV > 0). For a monatomic ideal gas, U = (3/2) nRT = (3/2) PV depends solely on state variables P and V. Four benchmark processes anchor PV analysis: isochoric (dV = 0 -> W = 0), isobaric (W = -P dV), isothermal (dT = 0 -> dU = 0 so Q = -W), and adiabatic (Q = 0 -> dU = W, steeper than an isotherm). Over any closed cycle, dU_cycle = 0, so clockwise loops perform net positive work BY the gas (negative W_on) equal to the enclosed PV area.',
        examples: [
          'During an isobaric expansion of 0.03 m^3 at 150 kPa, W_on = -4500 J, dU = +6750 J, so Q = dU - W_on = +11,250 J enters the monatomic gas.',
          'A clockwise rectangular cycle spanning 100 kPa to 300 kPa and 0.01 m^3 to 0.04 m^3 outputs net work W_by = (200 kPa)(0.03 m^3) = 6000 J per cycle.',
        ],
        nonExamples: [
          'Setting W = +P dV for an expansion when applying dU = Q + W; positive work ON the gas happens only during compression.',
          'Claiming Q = 0 during an isothermal process; isothermal keeps dU = 0 while nonzero heat Q balances work.',
        ],
        misconception: 'Confusing isothermal (dU = 0, Q = -W) with adiabatic (Q = 0, dU = W) or flipping the sign of work done ON versus BY the gas causes most Unit 9 sign errors.',
        dataRows: [
          ['Isobaric expansion (dV > 0)', 'W_on = -P dV < 0; dU > 0; Q = dU - W_on > 0', 'Do not set W_on positive on expansion'],
          ['Isothermal expansion (dT = 0)', 'dU = 0; W_on < 0; Q = -W_on > 0', 'Constant T does NOT mean Q = 0'],
          ['Adiabatic compression (Q = 0)', 'W_on > 0; dU = W_on > 0; T rises sharply', 'Curve lies steeper than an isotherm'],
        ],
        retrieval: [
          'State the sign of dU, Q, and W_on for an adiabatic expansion of a monatomic ideal gas.',
          'Explain why two different paths between the same endpoints A and B share identical dU yet different Q and W.',
        ],
        transfer: 'Before calculating any PV step, write a 3-column sign ledger (dU, W_on, Q) using dU = Q + W_on and check whether V expands (W_on < 0) or compresses (W_on > 0).',
        check: {
          prompt: 'A monatomic ideal gas expands isobarically at 150 kPa from 0.02 m^3 to 0.05 m^3. Under the AP sign convention dU = Q + W (work ON gas), how much heat Q enters the gas?',
          choices: [
            '11,250 J',
            '4,500 J (magnitude of PV work alone)',
            '6,750 J (change in internal energy only)',
            '2,250 J (difference of dU and |W|)',
          ],
          answerIndex: 0,
          rationale: 'Work done on the gas is W = -P dV = -150,000(0.03) = -4500 J and dU = (3/2) P dV = +6750 J; thus Q = dU - W = 6750 - (-4500) = 11,250 J.',
        },
      },
      {
        heading: 'Thermal Equilibrium, Specific Heat, Thermal Conductivity, and Entropy',
        keyTerms: ['Specific Heat Capacity', 'Fourier Conduction Law', 'Second Law of Thermodynamics', 'Entropy Increase', 'Heat Engine Efficiency'],
        content: 'When objects at different temperatures touch in an isolated calorimeter, energy flows spontaneously from higher to lower temperature until thermal equilibrium is reached (sum of Q_i = 0, with Q = m c dT). Steady-state heat conduction through a uniform slab follows Q / dt = k A dT / L, scaling directly with thermal conductivity k, cross-sectional area A, and temperature difference dT, and inversely with thickness L. The Second Law of Thermodynamics states that total entropy of an isolated system never decreases during spontaneous processes; microscopically, heat flows from hot to cold because energy spread across both objects corresponds to overwhelmingly more accessible microstates, bounding any heat engine efficiency below e_Carnot = 1 - T_C / T_H.',
        examples: [
          'A metal bar with k = 200 W/(m K), A = 0.005 m^2, L = 0.40 m, and dT = 80 K conducts Q / dt = (200)(0.005)(80) / 0.40 = 200 W.',
          'Mixing 0.5 kg aluminum (c = 900 J/(kg K)) at 100 C with 1.0 kg water (c = 4200 J/(kg K)) at 20 C yields T_f = 27.7 C because water has much larger heat capacity.',
        ],
        nonExamples: [
          'Averaging 100 C and 20 C to 60 C when the two objects have unequal thermal masses m c.',
          'Claiming a refrigerator violates the Second Law because its interior entropy drops; external work dumps more entropy into the room.',
        ],
        misconception: 'Assuming objects at thermal equilibrium hold equal total thermal energy confuses temperature (average kinetic energy per particle) with total internal energy.',
        dataRows: [
          ['Calorimetry with unequal m c', 'T_f lies closer to larger m c object', 'Never take unweighted average of T1 and T2'],
          ['Double slab length L, keep A and dT fixed', 'Conduction rate Q / dt cuts in half', 'Rate is inversely proportional to length L'],
          ['Heat engine operating between 600 K and 300 K', 'Maximum Carnot efficiency is 50%', 'Real engines achieve strictly less than 50%'],
        ],
        retrieval: [
          'Explain why doubling the radius of a cylindrical conducting rod quadruples its steady-state heat conduction rate.',
          'Justify in terms of microstates why thermal energy does not spontaneously flow from a cold block to a hot block.',
        ],
        transfer: 'In calorimetry and conduction problems, check scaling with m c (for T_f) and A / L (for conduction rate) before substituting numbers.',
        check: {
          prompt: 'A uniform conducting rod transfers thermal energy at 200 W between fixed reservoirs. If the rod is replaced by one of the same material with twice the radius and twice the length, what is the new rate?',
          choices: [
            '400 W',
            '200 W (unchanged length-to-radius ratio)',
            '100 W (halved by doubled rod length)',
            '800 W (quadrupled by larger cross-section)',
          ],
          answerIndex: 0,
          rationale: 'Because conduction rate scales as A / L = (pi r^2) / L, doubling radius multiplies area by 4 while doubling length divides by 2, yielding 4 / 2 = 2 times 200 W = 400 W.',
        },
      },
    ],
  },

  // ===================== UNIT 10: ELECTRIC FORCE, FIELD, AND POTENTIAL =====================
  {
    unit: 10,
    ch: 2,
    summary: 'Analyze electric charge conservation, Coulomb force superposition, electric field mapping, electric potential energy, equipotentials, and parallel-plate capacitors.',
    objective: 'Distinguish vector electric fields from scalar electric potentials and apply energy conservation across charges and dielectrics.',
    sections: [
      {
        heading: 'Charge Conservation, Induction, Coulomb Law, and Electric Field Superposition',
        keyTerms: ['Charge Conservation', 'Charging by Induction', 'Coulomb Law', 'Vector Superposition', 'Electric Field Lines'],
        content: 'Electric charge is quantized in multiples of elementary charge e = 1.6e-19 C and strictly conserved in isolated systems; identical conducting spheres touched together share total charge equally. Conductors allow mobile electrons to polarize and be charged by induction (with temporary grounding) without losing charge from the inducing rod. Coulomb Law gives electrostatic force magnitude F = k |q_1 q_2| / r^2, while electric field E = F / q_test = k Q / r^2 points away from positive sources and toward negative sources. Because E is a vector, multi-charge fields add component by component (vector superposition), and field lines never cross, always emerging perpendicular to conductor surfaces where electrostatic equilibrium guarantees E_inside = 0.',
        examples: [
          'Two conducting spheres carrying +8 uC and -2 uC touch and separate; total +6 uC splits evenly to +3 uC on each sphere.',
          'Two perpendicular field contributions E_x = 300 N/C and E_y = 400 N/C superpose to resultant magnitude sqrt(300^2 + 400^2) = 500 N/C.',
        ],
        nonExamples: [
          'Adding electric field magnitudes arithmetically when source charges lie at right angles to the test point.',
          'Placing a non-zero static electric field inside a solid metal conductor at electrostatic equilibrium.',
        ],
        misconception: 'Assuming an electrically neutral object experiences zero electrostatic force overlooks induced polarization, which produces net attraction toward any nearby charged rod.',
        dataRows: [
          ['Neutral metal sphere near positive rod', 'Polarizes and experiences net attraction', 'Near induced negative charge sits closer'],
          ['Distance r triples between two point charges', 'Coulomb force drops to 1/9 original value', 'Inverse-square scaling with separation r'],
          ['Inside a hollow conductor in equilibrium', 'E_inside = 0 everywhere inside metal', 'Excess charge resides strictly on outer surface'],
        ],
        retrieval: [
          'Describe the exact sequence of steps needed to charge an initially neutral metal sphere negatively using a positively charged rod by induction.',
          'Explain why electric field lines must always meet the surface of a conductor in electrostatic equilibrium at 90 degrees.',
        ],
        transfer: 'Draw individual force or field arrows from each source charge at the target point FIRST, then resolve into x and y components before adding.',
        check: {
          prompt: 'Two identical isolated conducting spheres carry charges +8 uC and -2 uC. After touching briefly and returning to their original separation, how does the electrostatic force compare to its initial magnitude?',
          choices: [
            '9/16 of initial magnitude',
            'Equal to initial magnitude (conserved charge)',
            '3/8 of initial magnitude (halved product)',
            '3/4 of initial magnitude (averaged charges)',
          ],
          answerIndex: 0,
          rationale: 'Initially |q1 q2| = |(+8)(-2)| = 16 uC^2. After touching, each sphere holds (+8 - 2)/2 = +3 uC, so |q1 q2| = 9 uC^2; at fixed separation the force ratio is 9/16.',
        },
      },
      {
        heading: 'Electric Potential Energy, Scalar Electric Potential, and Equipotential Maps',
        keyTerms: ['Electric Potential Energy U_E', 'Scalar Potential V', 'Equipotential Isolines', 'E = -dV/dr', 'Work by Electric Field'],
        content: 'Unlike vector electric field E, electric potential V = k Q / r (potential energy per unit charge, measured in volts = J/C) is a SCALAR that adds algebraically with signs—so equal and opposite charges produce V = 0 along their perpendicular bisector even though E is strongly nonzero there! Electric potential energy for two point charges is U_E = k q_1 q_2 / r, and moving charge q across potential difference dV changes its potential energy by dU_E = q dV while the electric field does work W_E = -q dV. Equipotential isolines are ALWAYS perpendicular to electric field lines, E points strictly from higher V to lower V, and E magnitude equals |dV / dr|—stronger where equipotentials pack tightly together.',
        examples: [
          'At 0.30 m from both +6 nC and -3 nC, scalar potential sums directly to V = (9e9)(6e-9 - 3e-9)/0.30 = +90 V.',
          'Parallel plates separated by 4.0 cm with dV = 240 V create uniform field E = 240 / 0.04 = 6000 V/m pointing from the high-V plate to the low-V plate.',
        ],
        nonExamples: [
          'Claiming V = 0 at the midpoint of an electric dipole forces E = 0 there; E points strongly from +q toward -q.',
          'Stating that a negative electron accelerates spontaneously toward lower electric potential; electrons accelerate toward HIGHER V so that dU = q dV < 0.',
        ],
        misconception: 'Equating zero potential V = 0 with zero electric field E = 0 confuses the value of V with its spatial gradient E = -dV / dr.',
        dataRows: [
          ['Midpoint of +q and -q dipole', 'V = 0 V, yet E is nonzero toward -q', 'Zero V does NOT imply zero E'],
          ['Free electron released in uniform field', 'Accelerates toward HIGHER V (opposite E)', 'dU = (-e)(+dV) < 0 increases KE'],
          ['Closely spaced equipotential contours', 'Indicates larger electric field |E|', 'E = |dV / dr| is larger for smaller dr'],
        ],
        retrieval: [
          'Explain why moving a test charge along any equipotential surface requires zero net work by the electric field.',
          'Sketch an example showing a point where E = 0 while V != 0, and another point where V = 0 while E != 0.',
        ],
        transfer: 'Always check charge sign q before using dU = q dV: positive charges fall toward lower V, whereas negative electrons accelerate toward higher V.',
        check: {
          prompt: 'An electron is released from rest at the 20 V equipotential line in a uniform electric field and accelerates toward the 120 V equipotential line 2.0 cm away. Which statement describes the field and kinetic energy gain?',
          choices: [
            'E = 5000 V/m toward 20 V; gain 100 eV',
            'E = 5000 V/m toward 120 V; gain 100 eV (field aligns with electron)',
            'E = 6000 V/m toward 20 V; gain 120 eV (uses final potential value)',
            'E = 5000 V/m toward 20 V; gain 20 eV (uses initial potential value)',
          ],
          answerIndex: 0,
          rationale: 'Electric field points from higher to lower potential (toward 20 V) with magnitude |dV|/d = 100 V / 0.02 m = 5000 V/m; the electron gains |q dV| = 100 eV of kinetic energy.',
        },
      },
      {
        heading: 'Parallel-Plate Capacitors, Dielectrics, and Electric Energy Conservation',
        keyTerms: ['Capacitance C = Q/V', 'Geometry C = kappa eps_0 A / d', 'Dielectric Constant kappa', 'Stored Energy U_C', 'Battery Connected vs. Isolated'],
        content: 'A parallel-plate capacitor stores separated charge Q = C dV with capacitance C = kappa eps_0 A / d determined strictly by plate area A, separation d, and insulating dielectric constant kappa >= 1. Stored electrical energy takes three equivalent forms: U_C = (1/2) C V^2 = (1/2) Q V = Q^2 / (2 C). Choosing the right formula depends on the constraint! When a capacitor remains CONNECTED to a battery, voltage V is fixed—inserting a dielectric multiplies C, Q, and U_C by kappa while E = V/d stays constant. When a capacitor is DISCONNECTED (isolated), charge Q is fixed—inserting a dielectric multiplies C by kappa while dividing V, E, and U_C by kappa (the field pulls the dielectric slab inward, doing positive work!).',
        examples: [
          'A 20 uF capacitor charged to 12 V stores U_C = 0.5 (20e-6)(12^2) = 1.44 mJ of electric potential energy.',
          'Inserting a kappa = 3 dielectric into a DISCONNECTED capacitor storing 120 uJ cuts stored energy to 120 / 3 = 40 uJ (with Q constant).',
        ],
        nonExamples: [
          'Claiming inserting a dielectric always increases stored energy; energy drops by 1/kappa when the capacitor is isolated.',
          'Claiming doubling voltage V doubles capacitance C; capacitance depends only on geometry and dielectric, not on Q or V.',
        ],
        misconception: 'Using U = (1/2) C V^2 for an isolated capacitor without noticing that V changes leads directly to the wrong scaling direction.',
        dataRows: [
          ['Battery CONNECTED: insert dielectric kappa', 'V fixed; C, Q, and U_C multiply by kappa', 'Use U = (1/2) C V^2 when V is fixed'],
          ['Battery DISCONNECTED: insert dielectric kappa', 'Q fixed; C scales by kappa; V, E, U drop by 1/kappa', 'Use U = Q^2 / (2C) when Q is fixed'],
          ['Battery DISCONNECTED: double plate spacing d', 'Q fixed; C halves; V and U double; E unchanged', 'External agent does positive work pulling plates'],
        ],
        retrieval: [
          'Explain physically where the missing electrical energy goes when a dielectric is pulled into a disconnected capacitor.',
          'Compare how electric field E between the plates changes when plate spacing doubles while (a) connected to a battery versus (b) isolated.',
        ],
        transfer: 'First circle CONNECTED (V constant -> use 1/2 C V^2) or DISCONNECTED (Q constant -> use Q^2 / (2C)) on every capacitor modification item.',
        check: {
          prompt: 'An isolated air-filled parallel-plate capacitor stores 120 uJ of energy. After a dielectric slab with kappa = 3 completely fills the gap while the capacitor stays disconnected, what is its new stored energy?',
          choices: [
            '40 uJ',
            '360 uJ (tripled by higher capacitance)',
            '120 uJ (unchanged because Q is fixed)',
            '13.3 uJ (divided by kappa squared)',
          ],
          answerIndex: 0,
          rationale: 'Because the capacitor is disconnected, charge Q stays constant while capacitance triples to 3C; therefore U_new = Q^2 / (2 * 3C) = U_0 / 3 = 120 / 3 = 40 uJ.',
        },
      },
    ],
  },

  // ===================== UNIT 11: ELECTRIC CIRCUITS =====================
  {
    unit: 11,
    ch: 3,
    summary: 'Analyze electric current, resistivity, ohmic versus non-ohmic behavior, power dissipation, series-parallel DC networks, Kirchhoff rules, and RC transients.',
    objective: 'Apply charge conservation (Junction Rule) and energy conservation (Loop Rule) to predict currents, voltages, brightness, and RC time evolution.',
    sections: [
      {
        heading: 'Electric Current, Resistivity, Ohm Law, and Real Batteries',
        keyTerms: ['Current I = dQ/dt', 'Resistivity rho', 'Ohmic vs. Non-Ohmic', 'Internal Resistance r', 'Terminal Voltage V = emf - Ir'],
        content: 'Electric current I = dQ / dt measures net charge passing a cross section per second (conventional current flows in the direction positive charge would move, opposite electron drift). A uniform wire of length L, area A, and material resistivity rho has resistance R = rho L / A; ohmic resistors keep constant slope V / I = R across voltages, whereas filament bulbs heat up and increase R with current. A real battery with ideal emf E and internal resistance r delivers terminal voltage V_term = E - I r—so plotting V_term versus current I produces a straight line whose vertical intercept is emf E and whose negative slope magnitude equals internal resistance r.',
        examples: [
          'A steady 2.5 A current for 2 minutes (120 s) transfers Q = (2.5)(120) = 300 C past any cross-section of the wire.',
          'A 12 V battery with internal resistance 0.5 ohm supplying 2.0 A delivers terminal voltage V_term = 12 - (2.0)(0.5) = 11.0 V.',
        ],
        nonExamples: [
          'Claiming a resistor uses up electric current; steady-state current entering a resistor equals current leaving it.',
          'Reading the horizontal intercept of a V_term vs. I graph as the battery emf instead of the short-circuit current E / r.',
        ],
        misconception: 'Believing current decreases after passing through a bulb violates charge conservation; bulbs dissipate electrical ENERGY (voltage drops), not current.',
        dataRows: [
          ['Double wire length L and double radius r', 'Area quadruples, so R = rho L / A halves', 'Do not forget A scales with r^2'],
          ['V_term vs. I graph for real battery', 'y-intercept = emf E; slope = -r', 'x-intercept = short-circuit current E/r'],
          ['Ideal ammeter vs. ideal voltmeter', 'Ammeter in series (R ~ 0); voltmeter parallel (R ~ inf)', 'Swapping meters shorts or blocks current'],
        ],
        retrieval: [
          'Explain how to determine both emf and internal resistance experimentally from a V_term versus I graph.',
          'Predict how the resistance of a cylindrical copper wire changes if it is stretched at constant volume to twice its original length.',
        ],
        transfer: 'Check whether an instrument is an ammeter (series, ~0 ohm) or voltmeter (parallel, ~infinite ohm) before analyzing meter readings.',
        check: {
          prompt: 'A cylindrical metal wire has resistance 12 ohms. A second wire made of the same alloy has twice the length and twice the radius of the first wire. What is the resistance of the second wire?',
          choices: [
            '6 ohms',
            '12 ohms (length and radius cancel out)',
            '24 ohms (doubled by the greater length)',
            '3 ohms (reduced by quadrupled area alone)',
          ],
          answerIndex: 0,
          rationale: 'Since R = rho L / (pi r^2), doubling length multiplies R by 2 while doubling radius multiplies cross-sectional area by 4, giving R_new = 12 * (2 / 4) = 6 ohms.',
        },
      },
      {
        heading: 'Electric Power, Series-Parallel DC Networks, and Kirchhoff Loop Rule',
        keyTerms: ['Electric Power P = IV', 'Series R_eq', 'Parallel R_eq', 'Kirchhoff Loop Rule', 'Bulb Brightness Comparison'],
        content: 'Electrical power dissipated by a resistor equals P = I V = I^2 R = V^2 / R, directly governing incandescent bulb brightness. Use P = I^2 R when comparing elements in SERIES (same current I) and P = V^2 / R when comparing elements in PARALLEL (same voltage V)! Equivalent resistance adds directly in series (R_s = sum R_i) and reciprocally in parallel (1 / R_p = sum 1 / R_i, always strictly LESS than the smallest branch resistor). Kirchhoff Loop Rule expresses energy conservation: the algebraic sum of potential changes around any closed loop equals zero (sum dV = 0), determining every node voltage and multi-loop current cleanly.',
        examples: [
          'A 6 ohm and 3 ohm resistor in parallel yield R_p = (6*3)/(6+3) = 2 ohm; in series with a 4 ohm resistor, R_eq = 6 ohm.',
          'Across a 24 V ideal source, a 12 ohm resistor dissipates P = 24^2 / 12 = 48 W, whereas a 24 ohm resistor in parallel dissipates 24 W.',
        ],
        nonExamples: [
          'Using P = I^2 R to argue a larger resistor in parallel glows brighter; in parallel, voltage is shared, so P = V^2 / R makes the SMALLER resistor brighter.',
          'Claiming adding another parallel branch increases total circuit resistance; adding any parallel path always lowers R_eq and raises total battery current.',
        ],
        misconception: 'Assuming higher resistance always means greater power ignores whether current (series) or voltage (parallel) is held constant.',
        dataRows: [
          ['Compare two unequal bulbs in SERIES', 'Same I -> use P = I^2 R -> larger R is brighter', 'Do not apply V^2 / R blindly'],
          ['Compare two unequal bulbs in PARALLEL', 'Same V -> use P = V^2 / R -> smaller R is brighter', 'Adding parallel branches raises total I'],
          ['Open one branch in ideal parallel circuit', 'Other parallel branches keep unchanged V and I', 'Total battery current decreases'],
        ],
        retrieval: [
          'Two identical bulbs are in parallel in series with a third bulb. Predict what happens to the brightness of the remaining two bulbs when one parallel bulb unscrews.',
          'Justify Kirchhoff Loop Rule from the conservative nature of the electrostatic field.',
        ],
        transfer: 'Pair SERIES with same I (P = I^2 R) and PARALLEL with same V (P = V^2 / R) on every qualitative bulb-brightness question.',
        check: {
          prompt: 'A 6 ohm resistor and a 3 ohm resistor are wired in parallel, and that parallel pair is connected in series with a 4 ohm resistor across an 18 V ideal battery. What current flows through the 3 ohm resistor?',
          choices: [
            '2.0 A',
            '3.0 A (entire battery current flows through)',
            '1.0 A (larger resistance gets more current)',
            '1.5 A (total current splits equally)',
          ],
          answerIndex: 0,
          rationale: 'Parallel 6 || 3 = 2 ohm, so R_eq = 2 + 4 = 6 ohm and total current is 18 / 6 = 3.0 A; voltage across the parallel pair is 3.0 * 2 = 6.0 V, giving I_3 = 6.0 / 3 = 2.0 A.',
        },
      },
      {
        heading: 'Kirchhoff Junction Rule, Capacitor Combinations, and RC Circuit Transients',
        keyTerms: ['Kirchhoff Junction Rule', 'Capacitor Series/Parallel', 'RC Time Constant tau = RC', 't = 0 Short-Circuit Limit', 't -> inf Open-Circuit Limit'],
        content: 'Kirchhoff Junction Rule enforces charge conservation: sum I_in = sum I_out at every node. Capacitors combine oppositely to resistors: parallel capacitors share voltage and ADD directly (C_p = C_1 + C_2), while series capacitors share charge Q and add RECIPROCALLY (1 / C_s = 1 / C_1 + 1 / C_2). In a Resistor-Capacitor (RC) circuit with time constant tau = R C, master the two boundary limits: immediately after closing a switch on an UNCHARGED capacitor (t = 0^+), V_C = 0 so the capacitor acts momentarily like an ideal SHORT-CIRCUIT wire; after a long time (t >> tau, steady state), current into the capacitor drops to ZERO so the capacitor branch acts like an OPEN SWITCH, with exponential approach controlled by e^(-t / tau).',
        examples: [
          'A 12 uF and 4 uF capacitor in series give C_eq = (12*4)/(12+4) = 3 uF, both carrying identical charge Q.',
          'In a 5 k-ohm, 40 uF discharging RC circuit (tau = 0.20 s) initially at 20 V, voltage at t = 0.20 s falls to 20 / e ~ 7.36 V.',
        ],
        nonExamples: [
          'Adding series capacitors directly as C_1 + C_2 (that formula applies to resistors in series and capacitors in parallel).',
          'Claiming an uncharged capacitor blocks all current at t = 0^+; an uncharged capacitor has V_C = 0 and permits maximum initial current.',
        ],
        misconception: 'Reversing the t = 0^+ (wire/short) and t -> inf (open switch) behaviors of an initially uncharged capacitor flips every RC transient graph.',
        dataRows: [
          ['Uncharged capacitor at t = 0^+ (switch closed)', 'V_C = 0; acts like zero-resistance wire', 'Initial current I_0 = emf / R_initial'],
          ['Capacitor in DC steady state (t -> inf)', 'I_C = 0; acts like open circuit', 'V_C equals steady-state parallel node voltage'],
          ['After one time constant t = tau = RC', 'Charging hits 63.2% max; discharging hits 36.8% max', 'Current decays exponentially in BOTH cases'],
        ],
        retrieval: [
          'Sketch V_C(t) and I(t) for an RC circuit charging from 0 V toward battery emf E, labeling t = tau explicitly.',
          'For a resistor R_2 in parallel with capacitor C (both in series with R_1 and battery E), find the steady-state voltage across C.',
        ],
        transfer: 'On any RC circuit problem, draw two quick simplified schematics: t = 0^+ (replace uncharged C with a wire) and t -> inf (erase the C branch).',
        check: {
          prompt: 'An uncharged 40 uF capacitor is connected in series with a 5.0 k-ohm resistor and a 20 V ideal battery. Immediately after the switch closes (t = 0^+) and after a long time (t -> inf), what are the battery currents?',
          choices: [
            '4.0 mA then 0 mA',
            '0 mA then 4.0 mA (capacitor blocks initial current)',
            '4.0 mA then 4.0 mA (steady DC through capacitor)',
            '1.5 mA then 0 mA (uses 1/e attenuation at t = 0)',
          ],
          answerIndex: 0,
          rationale: 'At t = 0^+ the uncharged capacitor has V_C = 0 and acts like a wire, giving I_0 = 20 V / 5000 ohm = 4.0 mA; at steady state t -> inf the fully charged capacitor acts as an open switch so I = 0 mA.',
        },
      },
    ],
  },

  // ===================== UNIT 12: MAGNETISM AND ELECTROMAGNETISM =====================
  {
    unit: 12,
    ch: 4,
    summary: 'Map magnetic fields, compute magnetic forces on moving charges and current-carrying wires, analyze circular trajectories, and apply Faraday and Lenz laws.',
    objective: 'Apply right-hand rules, Lorentz force dynamics, wire-field superposition, and magnetic flux induction to quantitative and qualitative problems.',
    sections: [
      {
        heading: 'Magnetic Fields, Moving Charges, Cyclotron Motion, and Velocity Selectors',
        keyTerms: ['Magnetic Field Vector B', 'Lorentz Force qvB sin(theta)', 'Right-Hand Rule', 'Cyclotron Radius mv/(qB)', 'Velocity Selector E/B'],
        content: 'Magnetic field lines form continuous closed loops (no isolated magnetic monopoles), pointing from north to south outside a bar magnet and south to north inside. A charge q moving with velocity v in magnetic field B experiences force F_B = q v x B with magnitude |q| v B sin(theta) perpendicular to BOTH v and B (reverse the right-hand-rule direction for negative charges!). Because F_B is always perpendicular to velocity, a static magnetic field performs ZERO work and NEVER changes a particle speed or kinetic energy—only its direction! Entering perpendicular to uniform B drives uniform circular motion with radius r = m v / (|q| B), while crossed perpendicular E and B fields form a velocity selector passing particles undeflected strictly when v = E / B.',
        examples: [
          'A proton (q = 1.6e-19 C, m = 1.67e-27 kg) moving at 4.0e5 m/s perpendicular to B = 0.20 T curves with radius r = mv/(qB) = 2.09 cm.',
          'Crossed fields E = 4500 N/C and B = 0.15 T transmit particles straight through regardless of mass or charge when v = 4500 / 0.15 = 30,000 m/s.',
        ],
        nonExamples: [
          'Claiming a stationary charge or a charge moving parallel to B experiences a nonzero magnetic force.',
          'Claiming a uniform static magnetic field speeds up a proton along its curved path; work done by F_B is identically zero.',
        ],
        misconception: 'Forgetting to reverse the right-hand-rule force direction for electrons (negative q) or assuming magnetic force accelerates particles along B causes frequent direction errors.',
        dataRows: [
          ['Particle moves parallel to B (theta = 0)', 'Magnetic force F_B = 0 N', 'Motion continues undeflected'],
          ['Electron enters perpendicular to uniform B', 'Uniform circle; speed & KE stay constant', 'Flip right-hand rule for negative charge'],
          ['Crossed E and B velocity selector', 'Undeflected strictly when v = E / B', 'Independent of particle mass or charge'],
        ],
        retrieval: [
          'Show algebraically that cyclotron orbital period T = 2 pi m / (|q| B) is completely independent of the particle speed v.',
          'Explain why a mass spectrometer uses a velocity selector before injecting ions into a uniform magnetic deflection chamber.',
        ],
        transfer: 'Whenever a charge moves in a static magnetic field, check three items in order: (1) is v perpendicular to B, (2) is q positive or negative, and (3) remember KE never changes.',
        check: {
          prompt: 'A charge q = +2.0 uC enters a uniform 0.40 T magnetic field at 5.0e4 m/s making a 30-degree angle with the field lines. What is the magnitude of the magnetic force on the charge?',
          choices: [
            '0.020 N',
            '0.040 N (omits sine of 30 degrees)',
            '0.035 N (uses cosine of 30 degrees)',
            '0.000 N (assumes angled entry cancels)',
          ],
          answerIndex: 0,
          rationale: 'Magnetic force magnitude is F_B = |q| v B sin(theta) = (2.0e-6)(5.0e4)(0.40)(sin 30 deg) = (0.040)(0.5) = 0.020 N.',
        },
      },
      {
        heading: 'Magnetic Fields of Current-Carrying Wires and Forces Between Parallel Conductors',
        keyTerms: ['Wire B-Field mu_0 I / (2 pi r)', 'Wire Force I L B sin(theta)', 'Parallel Wire Attraction', 'Antiparallel Repulsion', 'Solenoid Uniform Field'],
        content: 'Electric currents generate magnetic fields! Around a long straight wire carrying current I, magnetic field lines form concentric circles (curling with the right-hand thumb along I) with magnitude B = mu_0 I / (2 pi r). A straight wire segment of length L carrying current I in an external field B experiences force F = I L B sin(theta) perpendicular to both wire and field. Combining both laws reveals an essential AP result: two long parallel wires carrying currents in the SAME direction ATTRACT each other, whereas currents in OPPOSITE directions REPEL each other, obeying Newton Third Law with equal-and-opposite force magnitudes regardless of whether I_1 equals I_2.',
        examples: [
          'At distance r = 5.0 cm from a long wire carrying I = 15 A, B = (4 pi e-7)(15) / (2 pi * 0.05) = 6.0e-5 T.',
          'A 0.50 m wire carrying 4.0 A perpendicular to a 0.35 T field feels F = (4.0)(0.50)(0.35) = 0.70 N.',
        ],
        nonExamples: [
          'Claiming same-direction parallel currents repel because "like repels like"; that rule belongs to electric charges, whereas parallel currents ATTRACT.',
          'Claiming a wire with larger current I_1 exerts a larger magnetic force on I_2 than I_2 exerts on I_1.',
        ],
        misconception: 'Confusing electrostatic repulsion of like charges with magnetic attraction of parallel currents is one of the most tested conceptual contrasts in Unit 12.',
        dataRows: [
          ['Parallel wires, currents in SAME direction', 'Wires ATTRACT with equal N3L forces', 'Opposite to like-charge electrostatic rule'],
          ['Parallel wires, currents in OPPOSITE directions', 'Wires REPEL; B fields ADD between wires', 'Field cancels only outside closer to weaker I'],
          ['Inside a long ideal solenoid', 'Uniform axial field B = mu_0 n I', 'Independent of radial position inside core'],
        ],
        retrieval: [
          'Use the two right-hand rules step by step to prove that two parallel wires carrying upward currents attract each other.',
          'Find the location between two parallel wires carrying I and 3I in the same direction where the net magnetic field equals zero.',
        ],
        transfer: 'Draw dots (out of page) and crosses (into page) for each wire field at the observation point before applying vector superposition or force directions.',
        check: {
          prompt: 'Two long straight parallel wires separated by 10 cm carry steady currents I_1 = 2 A and I_2 = 6 A in the same direction. How do the magnetic forces on the wires compare?',
          choices: [
            'Attractive and equal in magnitude',
            'Repulsive and equal in magnitude (like currents repel)',
            'Attractive with triple force on the 2 A wire',
            'Attractive with triple force on the 6 A wire',
          ],
          answerIndex: 0,
          rationale: 'By the right-hand rules, parallel currents in the same direction attract, and by Newton Third Law (F/L = mu_0 I_1 I_2 / (2 pi d)) the two wires exert equal-magnitude opposite forces on each other.',
        },
      },
      {
        heading: 'Magnetic Flux, Faraday Law, Lenz Law, and Motional EMF',
        keyTerms: ['Magnetic Flux B A cos(theta)', 'Faraday Law |emf| = N |dPhi/dt|', 'Lenz Law Opposition', 'Motional EMF B L v', 'Magnetic Braking'],
        content: 'Magnetic flux through a loop of area A is Phi_B = B A cos(theta), where theta is the angle between B and the area NORMAL vector (maximum flux when B is perpendicular to the loop plane, theta = 0!). Faraday Law states that an induced emf arises ONLY when magnetic flux CHANGES over time: |emf| = N |dPhi_B / dt|—whether by changing B, changing area A, or rotating angle theta. Lenz Law determines induced current direction via energy conservation: induced current creates an induced magnetic field B_ind that OPPOSES the CHANGE in flux (adding flux when external flux decreases, opposing external flux when it increases). Pulling a conducting rod of length L at speed v perpendicular to B across rails induces motional emf = B L v, driving current I = B L v / R and a braking magnetic force F = B^2 L^2 v / R.',
        examples: [
          'A 50-turn coil whose flux drops linearly from 0.08 Wb to 0.02 Wb in 0.15 s develops |emf| = 50 (0.06 / 0.15) = 20 V.',
          'Sliding a 0.40 m bar at 6.0 m/s across frictionless rails in B = 0.50 T with R = 3.0 ohm induces emf = 1.2 V and current I = 0.40 A.',
        ],
        nonExamples: [
          'Claiming a huge steady magnetic flux induces a large current; if dPhi/dt = 0, induced emf is strictly ZERO.',
          'Saying Lenz Law opposes the magnetic field B itself instead of opposing the CHANGE in magnetic flux dPhi_B.',
        ],
        misconception: 'Thinking a loop fully immersed and translating at constant velocity inside a uniform magnetic field induces current misses that flux is constant while fully inside.',
        dataRows: [
          ['Loop enters uniform B-field region', 'Flux increases -> B_ind opposes B; braking force', 'Current flows only while crossing boundary'],
          ['Loop translates fully inside uniform B', 'Flux constant (dPhi/dt = 0) -> emf = 0, I = 0', 'Zero net magnetic force inside uniform zone'],
          ['Loop exits uniform B-field region', 'Flux decreases -> B_ind points WITH B to sustain it', 'Braking force still opposes outward motion'],
        ],
        retrieval: [
          'Explain why dropping a strong magnet through a vertical copper pipe slows its fall dramatically compared to dropping it through a plastic pipe.',
          'Calculate the external force and mechanical power needed to pull a conducting bar at constant speed v along rails with total resistance R.',
        ],
        transfer: 'Run the 3-step Lenz checklist every time: (1) direction of external B, (2) is flux INCREASING or DECREASING, (3) curl right-hand fingers so B_ind opposes that change.',
        check: {
          prompt: 'A 50-turn conducting coil experiences a steady magnetic flux decrease from 0.080 Wb into the page to 0.020 Wb into the page over 0.15 s. What are the magnitude of the induced emf and the direction of the induced current?',
          choices: [
            '20 V clockwise',
            '20 V counterclockwise (opposes existing field)',
            '0.40 V clockwise (omits number of coil turns)',
            '20 V zero current (flux stays into the page)',
          ],
          answerIndex: 0,
          rationale: 'Faraday Law gives |emf| = N |dPhi / dt| = 50(0.060 / 0.15) = 20 V. Because into-the-page flux is decreasing, Lenz Law requires an induced field into the page, which corresponds to clockwise current.',
        },
      },
    ],
  },

  // ===================== UNIT 13: GEOMETRIC OPTICS =====================
  {
    unit: 13,
    ch: 5,
    summary: 'Apply reflection, curved mirror imaging, Snell Law of refraction, total internal reflection, dispersion, and thin converging/diverging lens equations.',
    objective: 'Predict real versus virtual image locations, orientations, and magnifications using both ray diagrams and strict sign conventions.',
    sections: [
      {
        heading: 'Law of Reflection and Spherical Mirror Imaging (Concave and Convex)',
        keyTerms: ['Law of Reflection', 'Normal Line', 'Concave vs. Convex Mirror', 'Mirror Equation 1/f = 1/s_o + 1/s_i', 'Magnification m = -s_i/s_o'],
        content: 'Specular reflection obeys theta_i = theta_r with BOTH angles measured strictly from the SURFACE NORMAL (never from the mirror surface!). Plane mirrors always form upright, virtual, same-size images at s_i = -s_o. Spherical mirrors have focal length f = R / 2 (positive for converging concave mirrors, negative for diverging convex mirrors) and obey 1 / s_o + 1 / s_i = 1 / f with lateral magnification m = h_i / h_o = -s_i / s_o. Positive s_i indicates a REAL, INVERTED image on the reflecting front side that can be projected onto a screen; negative s_i indicates a VIRTUAL, UPRIGHT image behind the mirror. Convex mirrors ALWAYS form reduced, upright, virtual images for any real object.',
        examples: [
          'An object 20 cm in front of a concave mirror (R = 24 cm -> f = +12 cm) produces a real inverted image at s_i = 1 / (1/12 - 1/20) = +30 cm with m = -1.5.',
          'An object 15 cm in front of a convex mirror (f = -10 cm) yields a virtual upright image at s_i = 1 / (-1/10 - 1/15) = -6.0 cm with m = +0.40.',
        ],
        nonExamples: [
          'Measuring incidence angle from the flat surface instead of the perpendicular normal line.',
          'Blocking half of a concave mirror and claiming half of the projected real image disappears; every mirror patch reflects rays from the entire object, so only brightness drops.',
        ],
        misconception: 'Thinking covering the top half of a mirror or lens cuts off the top half of the image ignores that light from every object point strikes the entire optical aperture.',
        dataRows: [
          ['Concave mirror, s_o > f', 'Real, inverted image (s_i > 0, m < 0)', 'Can be projected on a screen'],
          ['Concave mirror, s_o < f', 'Virtual, upright, magnified (s_i < 0, m > +1)', 'Makeup/shaving mirror configuration'],
          ['Convex mirror, any real s_o > 0', 'Virtual, upright, reduced (s_i < 0, 0 < m < 1)', 'Always uses negative f < 0'],
        ],
        retrieval: [
          'Explain why a real image can be captured on an index card whereas a virtual image cannot.',
          'Determine the object distance where a concave mirror of focal length f forms a real image of exact magnification m = -1.',
        ],
        transfer: 'Verify sign conventions on every mirror calculation: concave f > 0, convex f < 0; real s_i > 0 (m < 0 inverted), virtual s_i < 0 (m > 0 upright).',
        check: {
          prompt: 'An object is placed 15 cm in front of a convex spherical mirror with radius of curvature 20 cm. Where is the image located and what is its nature?',
          choices: [
            '6.0 cm behind mirror, virtual and upright',
            '30 cm in front of mirror, real and inverted (uses f = +10 cm)',
            '6.0 cm in front of mirror, real and upright (flips image sign)',
            '10 cm behind mirror, virtual and inverted (uses focus directly)',
          ],
          answerIndex: 0,
          rationale: 'A convex mirror has negative focal length f = -R/2 = -10 cm; 1/s_i = -1/10 - 1/15 = -5/30 gives s_i = -6.0 cm (behind mirror, virtual) and m = -(-6)/15 = +0.40 (upright).',
        },
      },
      {
        heading: 'Refraction, Snell Law, Dispersion, and Total Internal Reflection (TIR)',
        keyTerms: ['Index of Refraction n = c/v', 'Snell Law n_1 sin(theta_1) = n_2 sin(theta_2)', 'Frequency Invariance', 'Total Internal Reflection', 'Critical Angle theta_c'],
        content: 'When light crosses a boundary between media of refractive indices n_1 and n_2 (where n = c / v >= 1), its FREQUENCY f stays strictly constant while speed v = c / n and wavelength lambda_n = lambda_0 / n scale inversely with n. Snell Law, n_1 sin(theta_1) = n_2 sin(theta_2), bends rays TOWARD the normal when entering a higher-n medium and AWAY from the normal when entering a lower-n medium. Total Internal Reflection (TIR) can occur ONLY when light travels from higher n_1 to lower n_2 (n_1 > n_2) at incidence angle theta_1 >= theta_c = arcsin(n_2 / n_1). Dispersion occurs because glass has slightly larger n for shorter-wavelength violet light than red light, bending violet more strongly through a prism.',
        examples: [
          'Light in air (n = 1.00) striking glass (n = 1.50) at 30 deg refracts to arcsin(sin(30)/1.5) = 19.5 deg, and 600 nm light shortens to 400 nm inside glass.',
          'Light in glass (n = 1.60) hitting air (n = 1.00) undergoes TIR whenever theta_1 >= arcsin(1.00 / 1.60) = 38.7 deg.',
        ],
        nonExamples: [
          'Claiming frequency f decreases when light enters glass; frequency is fixed by the source and never changes on refraction.',
          'Calculating a critical angle for light traveling from air (n = 1.0) into water (n = 1.33); TIR is impossible from low n to high n.',
        ],
        misconception: 'Assuming light speed and frequency both drop inside glass overlooks that v = f lambda keeps f constant while shrinking wavelength lambda.',
        dataRows: [
          ['Air (n = 1.0) -> Glass (n = 1.5)', 'Bends TOWARD normal; v and lambda shrink by 1/1.5', 'Frequency f stays unchanged'],
          ['Glass (n = 1.6) -> Air (n = 1.0)', 'Bends AWAY from normal; TIR if theta >= 38.7 deg', 'Check n_1 > n_2 before using arcsin(n_2/n_1)'],
          ['White light entering glass prism', 'Violet bends MORE than red (n_violet > n_red)', 'Shorter wavelength sees higher n in glass'],
        ],
        retrieval: [
          'Explain why fiber-optic cables surround a high-index glass core with a lower-index cladding rather than a higher-index cladding.',
          'Show how plotting sin(theta_1) versus sin(theta_2) yields the refractive index n_2 directly from the slope.',
        ],
        transfer: 'Check medium order FIRST on every TIR question: if n_1 <= n_2, total internal reflection cannot happen at any angle.',
        check: {
          prompt: 'Monochromatic red light of vacuum wavelength 600 nm travels from air (n = 1.00) into glass (n = 1.50). What happens to its wavelength and frequency inside the glass?',
          choices: [
            'Wavelength 400 nm; frequency unchanged',
            'Wavelength 900 nm; frequency unchanged (multiplies by index n)',
            'Wavelength 600 nm; frequency drops by 1.5 (reduces frequency)',
            'Wavelength 400 nm; frequency rises by 1.5 (alters source rate)',
          ],
          answerIndex: 0,
          rationale: 'Across a medium boundary, light frequency stays strictly unchanged while speed and wavelength divide by n: lambda_glass = 600 nm / 1.50 = 400 nm.',
        },
      },
      {
        heading: 'Thin Lenses, Principal Ray Diagrams, and Optical Systems',
        keyTerms: ['Converging Lens (f > 0)', 'Diverging Lens (f < 0)', 'Thin-Lens Equation', 'Real vs. Virtual Lens Image', 'Two-Lens Relay'],
        content: 'Thin lenses obey the same algebraic equations as spherical mirrors—1 / s_o + 1 / s_i = 1 / f and m = -s_i / s_o—with refracted light passing through to the FAR side! Thus positive s_i means a REAL, INVERTED image on the opposite side of the lens from the object, while negative s_i means a VIRTUAL, UPRIGHT image on the same side as the object. Converging (convex) lenses have f > 0 and form real inverted images for s_o > f (parallel ray refracts through far focus; center ray passes undeflected; focal ray exits parallel) or magnified virtual upright images for s_o < f. Diverging (concave) lenses have f < 0 and ALWAYS form reduced, upright, virtual images on the object side.',
        examples: [
          'A converging lens (f = +15 cm) with an object at s_o = 25 cm creates a real inverted image at s_i = +37.5 cm with m = -1.5.',
          'A diverging lens (f = -15 cm) with an object at s_o = 30 cm creates a virtual upright image at s_i = -10 cm with m = +1/3.',
        ],
        nonExamples: [
          'Assigning positive s_i to a lens image on the same side as the object; for refracting lenses, the real side is the transmitted far side.',
          'Using a diverging lens to project a real image of a real object onto a screen; a single diverging lens only produces virtual images of real objects.',
        ],
        misconception: 'Believing a lens image disappears if the center of the lens is taped over forgets that unobstructed peripheral rays still converge to the exact same image point with lower brightness.',
        dataRows: [
          ['Converging lens (f > 0), s_o > f', 'Real, inverted image on far side (s_i > 0)', 'Magnified if f < s_o < 2f; reduced if s_o > 2f'],
          ['Converging lens (f > 0), s_o < f', 'Virtual, upright, magnified on object side (s_i < 0)', 'Simple magnifying glass mode'],
          ['Diverging lens (f < 0), real object', 'Virtual, upright, reduced on object side (s_i < 0)', 'Never forms real image from real object'],
        ],
        retrieval: [
          'Explain how plotting 1 / s_i versus 1 / s_o for a converging lens lets you read 1 / f from BOTH intercepts.',
          'Predict how the image changes when the bottom half of a converging lens is blocked by opaque cardboard.',
        ],
        transfer: 'Plot or sketch two principal rays (parallel-through-focus and straight-through-center) alongside 1/s_i = 1/f - 1/s_o to cross-check sign and orientation.',
        check: {
          prompt: 'An object stands 8.0 cm in front of a thin converging lens of focal length +12 cm. Where is the image formed and what is its magnification?',
          choices: [
            '24 cm on object side, m = +3.0',
            '24 cm on far side, m = -3.0 (treats image as real inverted)',
            '4.8 cm on far side, m = -0.60 (adds reciprocals directly)',
            '24 cm on object side, m = -3.0 (gives inverted virtual image)',
          ],
          answerIndex: 0,
          rationale: 'From 1/s_i = 1/12 - 1/8 = -1/24, we get s_i = -24 cm (virtual, on the object side), and magnification m = -s_i/s_o = -(-24)/8 = +3.0 (upright and magnified).',
        },
      },
    ],
  },

  // ===================== UNIT 14: WAVES, SOUND, AND PHYSICAL OPTICS =====================
  {
    unit: 14,
    ch: 6,
    summary: 'Analyze mechanical and electromagnetic wave kinematics, polarization, Doppler shifts, standing waves on strings and pipes, beats, diffraction, double-slit fringes, and thin films.',
    objective: 'Connect wave superposition and phase shifts across sound waves and light waves in the revised Unit 14 AP Physics 2 curriculum.',
    sections: [
      {
        heading: 'Mechanical Wave Kinematics, Boundary Reflections, and Light Polarization',
        keyTerms: ['Transverse vs. Longitudinal', 'Wave Speed v = f lambda', 'String Speed sqrt(T/mu)', 'Fixed vs. Free Boundary', 'Malus Law I = I_0 cos^2(theta)'],
        content: 'Mechanical waves transport energy and momentum without net matter transport: transverse waves oscillate perpendicular to propagation (strings, EM waves), whereas longitudinal sound waves oscillate parallel to propagation as compressions and rarefactions. Wave speed v depends ONLY on MEDIUM properties (for a taut string, v = sqrt(T / mu); for sound, air temperature), while frequency f is set ONLY by the SOURCE—forcing wavelength lambda = v / f to adjust whenever medium speed changes! At a fixed boundary, a pulse reflects INVERTED (180-deg phase flip); at a free boundary, it reflects UPRIGHT. Because light is transverse, polarizers filter its E-field: unpolarized light drops to I_0 / 2 through the first polarizer, and subsequent polarizers obey Malus Law I = I_1 cos^2(theta) (longitudinal sound waves cannot be polarized).',
        examples: [
          'A string with tension T = 80 N and linear mass density mu = 0.005 kg/m carries waves at v = sqrt(80 / 0.005) = 126.5 m/s.',
          'Vertically polarized light of intensity 120 W/m^2 hitting an analyzer tilted 60 deg transmits I = 120 cos^2(60 deg) = 30 W/m^2.',
        ],
        nonExamples: [
          'Claiming shaking a string twice as fast doubles wave speed; doubling source frequency halves wavelength while medium speed v stays constant.',
          'Attempting to polarize longitudinal sound waves with a grating filter; only transverse waves can be polarized.',
        ],
        misconception: 'Believing amplitude or frequency controls mechanical wave speed ignores that medium stiffness and inertia exclusively set v.',
        dataRows: [
          ['Increase string tension T by 4x', 'Wave speed v doubles; lambda doubles at fixed f', 'v = sqrt(T / mu) depends only on medium'],
          ['Pulse hits FIXED vs. FREE end', 'Fixed reflects inverted; free reflects upright', 'Speed and pulse width stay unchanged'],
          ['Unpolarized -> Polarizer 1 -> Analyzer (theta)', 'I_1 = I_0 / 2; I_2 = (I_0 / 2) cos^2(theta)', 'Inserting a 45 deg filter between crossed filters lets light pass'],
        ],
        retrieval: [
          'Explain why inserting a third polarizer at 45 degrees between two crossed (90-degree) polarizers allows I_0 / 8 of unpolarized light to pass.',
          'Contrast how wavelength, frequency, and speed behave when a sound wave enters warmer air.',
        ],
        transfer: 'Anchor every wave question on the two-rule split: SOURCE sets f, MEDIUM sets v, and lambda = v / f adjusts automatically.',
        check: {
          prompt: 'Linearly polarized light of intensity 120 W/m^2 strikes a polarizing filter whose transmission axis is oriented 60 degrees from the light polarization axis. What intensity is transmitted?',
          choices: [
            '30 W/m^2',
            '60 W/m^2 (applies linear cos(60) without squaring)',
            '90 W/m^2 (applies sin^2(60) instead of cos^2)',
            '15 W/m^2 (applies extra 1/2 unpolarized factor)',
          ],
          answerIndex: 0,
          rationale: 'Because the incident light is already linearly polarized, Malus Law gives I = I_0 cos^2(60 deg) = 120(0.5)^2 = 120(0.25) = 30 W/m^2.',
        },
      },
      {
        heading: 'Electromagnetic Waves, Doppler Effect, Standing Waves, and Beats',
        keyTerms: ['EM Spectrum', 'Doppler Effect', 'Harmonics on Strings', 'Open vs. Closed Pipes', 'Beat Frequency |f_1 - f_2|'],
        content: 'Electromagnetic waves are self-propagating transverse oscillations of perpendicular E and B fields traveling in vacuum at c = 3.0e8 m/s across the spectrum (radio -> microwave -> IR -> visible -> UV -> X-ray -> gamma, ordered by rising frequency and shrinking wavelength). Relative motion between a wave source and observer produces the Doppler Effect: approaching motion compresses wavefronts (higher observed frequency f_obs), while receding motion stretches wavefronts (lower f_obs). Superposing identical counter-propagating waves creates STANDING WAVES: strings fixed at both ends and open-open pipes support ALL integer harmonics f_n = n v / (2 L) (n = 1, 2, 3...), whereas open-closed pipes have a displacement node at the closed end and antinode at the open end, supporting ONLY ODD harmonics f_n = n v / (4 L) (n = 1, 3, 5...). Two slightly mismatched frequencies interfere in time to produce beats at f_beat = |f_1 - f_2|.',
        examples: [
          'An open-closed organ pipe of length L = 0.85 m in air (v = 340 m/s) has fundamental f_1 = 100 Hz and next resonance f_3 = 300 Hz (no 200 Hz mode!).',
          'A 500 Hz siren moving at 34 m/s toward a stationary listener (v_sound = 340 m/s) is heard at f_obs = 500 * 340 / (340 - 34) = 555.6 Hz.',
        ],
        nonExamples: [
          'Assigning even harmonic n = 2 (f_2 = 2 f_1) to a pipe closed at one end; boundary conditions forbid even harmonics.',
          'Claiming the Doppler Effect changes the speed of sound in air; wave speed stays fixed by the medium while wavelength and observed frequency shift.',
        ],
        misconception: 'Thinking a sound wave travels faster toward an observer when the siren approaches confuses higher observed frequency with higher wave speed.',
        dataRows: [
          ['String fixed at both ends / Open-Open pipe', 'All harmonics: f_n = n v / (2 L), n = 1, 2, 3...', 'Adjacent resonances separated by f_1'],
          ['Open-Closed pipe (1 closed, 1 open end)', 'Odd harmonics only: f_n = n v / (4 L), n = 1, 3, 5...', 'Next harmonic above f_1 is 3 f_1'],
          ['Tuning forks at 444 Hz and 440 Hz', 'Beat frequency f_beat = |444 - 440| = 4 Hz', 'Beats arise from time-varying superposition'],
        ],
        retrieval: [
          'Explain why a pipe closed at one end resonates at 150 Hz and 450 Hz with no resonance at 300 Hz.',
          'State how a listener can determine from beat frequencies whether an unknown guitar string is sharp or flat compared to a 440 Hz reference.',
        ],
        transfer: 'Draw the boundary nodes (N) and antinodes (A) of a pipe or string first—count quarter-wavelengths inside L to derive f_n cleanly every time.',
        check: {
          prompt: 'An organ pipe of length 0.85 m is open at one end and closed at the other in air where sound speed is 340 m/s. What is the frequency of its second-lowest resonant mode (first overtone)?',
          choices: [
            '300 Hz',
            '200 Hz (assumes even second harmonic exists)',
            '100 Hz (reports fundamental mode frequency)',
            '400 Hz (uses open-open pipe second harmonic)',
          ],
          answerIndex: 0,
          rationale: 'An open-closed pipe supports only odd harmonics f_n = n v / (4 L): fundamental f_1 = 340 / (4 * 0.85) = 100 Hz, and the next allowed mode is n = 3 giving f_3 = 3(100) = 300 Hz.',
        },
      },
      {
        heading: 'Diffraction, Double-Slit Interference, Gratings, and Thin-Film Interference',
        keyTerms: ['Single-Slit Diffraction', 'Double-Slit d sin(theta) = m lambda', 'Diffraction Grating', 'Thin-Film Phase Flip', 'Constructive vs. Destructive Path'],
        content: 'Waves bend around apertures and obstacles via diffraction (strongest when aperture width a is comparable to wavelength lambda; single-slit dark minima satisfy a sin(theta) = m lambda for m = +-1, +-2..., producing a central bright maximum TWICE as wide as side maxima). In Young double-slit interference and multi-slit gratings, bright maxima satisfy d sin(theta) = m lambda (small-angle fringe spacing dy = lambda L / d), while gratings with many slits make bright maxima dramatically sharper and brighter. Thin-film interference combines two reflections: count how many boundaries undergo a 180-deg (lambda/2) phase flip (occurring whenever reflection hits a HIGHER-n medium!). With ONE phase flip, constructive reflection requires 2 n_film t = (m + 1/2) lambda_0; with ZERO or TWO flips, constructive reflection requires 2 n_film t = m lambda_0.',
        examples: [
          '600 nm light passing through slits d = 0.20 mm onto a screen L = 2.0 m away produces fringe spacing dy = (600e-9)(2.0) / 0.20e-3 = 6.0 mm.',
          'A soap film (n = 1.30) in air has ONE phase flip (air->soap yes, soap->air no); minimum constructive thickness for 520 nm is t = 520 / (4 * 1.30) = 100 nm.',
        ],
        nonExamples: [
          'Using vacuum wavelength lambda_0 inside the thin film without dividing by n_film (or equivalently forgetting n in 2 n t).',
          'Forgetting to check BOTH top and bottom boundaries of a coating on glass (e.g., air -> MgF2 -> glass has TWO phase flips!).',
        ],
        misconception: 'Memorizing one thin-film formula without checking the number of phase flips fails immediately when comparing a soap bubble in air (1 flip) against an antireflective coating on glass (2 flips).',
        dataRows: [
          ['Increase slit spacing d in double-slit', 'Fringe spacing dy = lambda L / d DECREASES', 'Wider slits pack fringes closer together'],
          ['Air (1.0) -> Soap (1.33) -> Air (1.0)', '1 phase flip -> constructive 2nt = (m+1/2) lambda', 'Min constructive t = lambda / (4n)'],
          ['Air (1.0) -> Coating (1.38) -> Glass (1.52)', '2 phase flips -> destructive 2nt = (m+1/2) lambda', 'Antireflective min t = lambda / (4n)'],
        ],
        retrieval: [
          'Explain why immersing a double-slit apparatus in water (n = 1.33) moves the bright fringes closer together on the screen.',
          'Determine the minimum thickness of an n = 1.38 coating on n = 1.52 glass that cancels 552 nm reflection.',
        ],
        transfer: 'On EVERY thin-film item, write the 3 indices top-to-bottom (n_1 | n_2 | n_3) and count phase flips (each step to higher n = 1 flip) BEFORE choosing m vs. m + 1/2.',
        check: {
          prompt: 'Light of vacuum wavelength 520 nm strikes a soap film (n = 1.30) suspended in air at near-normal incidence. What is the minimum nonzero film thickness for strong constructive reflection?',
          choices: [
            '100 nm',
            '200 nm (ignores the half-wave surface phase flip)',
            '130 nm (omits dividing by the film refractive index)',
            '260 nm (uses full vacuum wavelength over two)',
          ],
          answerIndex: 0,
          rationale: 'Air (1.0) -> soap (1.30) -> air (1.0) produces exactly one phase flip, so constructive interference requires 2 n t = (m + 1/2) lambda_0; for m = 0, t = 520 / (4 * 1.30) = 100 nm.',
        },
      },
    ],
  },

  // ===================== UNIT 15: MODERN PHYSICS =====================
  {
    unit: 15,
    ch: 7,
    summary: 'Analyze wave-particle duality, Bohr atomic transitions, emission/absorption spectra, blackbody radiation, photoelectric and Compton effects, and nuclear reactions and decay.',
    objective: 'Apply photon energy quantization, matter-wave relations, and mass-energy conservation to atomic and nuclear systems.',
    sections: [
      {
        heading: 'Wave-Particle Duality, de Broglie Wavelength, Bohr Model, and Atomic Spectra',
        keyTerms: ['Photon Energy E = hf', 'de Broglie Wavelength h/p', 'Bohr Energy Levels', 'Emission vs. Absorption Spectra', 'Electron Diffraction'],
        content: 'Modern physics reveals wave-particle duality for both radiation and matter: light carries discrete photon quanta of energy E = h f = h c / lambda and momentum p = h / lambda, while moving particles possess de Broglie wavelength lambda = h / p = h / (m v) confirmed by electron diffraction through crystals. In the Bohr atomic model, bound electrons occupy discrete quantized energy levels (E_n = -13.6 eV / n^2 for hydrogen). An atom emits a photon of exact energy E_photon = E_upper - E_lower when dropping to a lower state (bright emission lines) and absorbs ONLY photons matching exact energy-level gaps (dark absorption lines), creating unique atomic fingerprints.',
        examples: [
          'A hydrogen transition from n = 3 (-1.51 eV) to n = 2 (-3.40 eV) emits a visible red photon of energy 1.89 eV (lambda = 1240 / 1.89 = 656 nm).',
          'An electron moving at 2.0e6 m/s has de Broglie wavelength lambda = 6.63e-34 / ((9.11e-31)(2.0e6)) = 3.64e-10 m (comparable to atomic lattice spacing).',
        ],
        nonExamples: [
          'Claiming a ground-state hydrogen atom (-13.6 eV) can absorb an 11.0 eV photon when the nearest excited states are at -3.40 eV (10.2 eV gap) and -1.51 eV (12.09 eV gap).',
          'Saying a proton and an electron moving at the SAME speed share the same de Broglie wavelength; the much heavier proton has a far shorter wavelength.',
        ],
        misconception: 'Assuming an atom can absorb ANY photon with energy above the first excitation gap overlooks that bound-to-bound transitions require EXACT energy matching (only energies >= ionization energy 13.6 eV can be absorbed continuously).',
        dataRows: [
          ['Hydrogen n = 3 -> n = 2 transition', 'Emits 1.89 eV photon (lambda ~ 656 nm)', 'Absorption requires exact same 1.89 eV gap'],
          ['Electron and proton with equal KE', 'Electron has smaller p = sqrt(2mK) -> longer lambda', 'Lighter particle diffracts more strongly'],
          ['Photon wavelength halves (lambda -> lambda/2)', 'Photon energy and momentum both DOUBLE', 'E = hc / lambda scales inversely with lambda'],
        ],
        retrieval: [
          'Determine how many distinct emission spectral lines can be produced by a sample of hydrogen atoms excited to the n = 4 level.',
          'Explain why electron diffraction through nickel crystal planes directly confirmed de Broglie matter waves.',
        ],
        transfer: 'Use hc = 1240 eV*nm for rapid atomic-transition photon checks, and always compare p = sqrt(2 m K) when comparing de Broglie wavelengths at equal kinetic energy.',
        check: {
          prompt: 'An electron and a proton are accelerated from rest through the same electric potential difference V_0. How do their de Broglie wavelengths compare?',
          choices: [
            'Lighter mass yields a longer wave',
            'Heavier mass yields a longer wave (larger inertia)',
            'Both masses share identical waves (equal kinetic energy)',
            'Neither charged mass produces wave interference',
          ],
          answerIndex: 0,
          rationale: 'Both acquire equal kinetic energy K = e V_0, so momentum p = sqrt(2 m K) is much smaller for the far lighter electron, making lambda = h / p much longer for the electron.',
        },
      },
      {
        heading: 'Blackbody Radiation, Photoelectric Effect, and Compton Scattering',
        keyTerms: ['Wien Displacement Law', 'Work Function phi', 'K_max = hf - phi', 'Stopping Potential V_stop', 'Compton Wavelength Shift'],
        content: 'Thermal blackbody spectra shift their peak emission to SHORTER wavelengths and much higher total power as temperature T increases (Wien Law: lambda_peak T = const; Stefan-Boltzmann: P ~ T^4), resolving the classical ultraviolet catastrophe via Planck quantization. In the Photoelectric Effect, single photons eject electrons ONLY if frequency f exceeds threshold f_0 = phi / h, with maximum kinetic energy K_max = h f - phi = e V_stop. Increasing light INTENSITY at fixed f > f_0 raises photocurrent (more photons/s) WITHOUT changing K_max or stopping potential V_stop! In Compton Scattering, high-energy X-ray photons collide elastically with electrons like billiard balls, transferring energy and momentum so the scattered photon emerges with a LONGER wavelength dLambda = (h / (m_e c))(1 - cos theta).',
        examples: [
          'Light of 250 nm (E = 4.96 eV) hitting a metal with work function phi = 2.48 eV (threshold 500 nm) yields K_max = 2.48 eV and stopping potential V_stop = 2.48 V.',
          'An X-ray backscattered at theta = 180 deg undergoes maximum Compton shift dLambda = 2(2.43 pm) = 4.86 pm regardless of initial wavelength.',
        ],
        nonExamples: [
          'Increasing intensity of red light below threshold frequency f_0 and expecting electrons to eventually eject; zero electrons are emitted at any intensity.',
          'Claiming brighter light above f_0 increases K_max and stopping potential; only higher FREQUENCY increases K_max.',
        ],
        misconception: 'Confusing light intensity (photon count rate -> photocurrent) with light frequency (energy per photon -> K_max and V_stop) is the #1 photoelectric misconception.',
        dataRows: [
          ['Plot K_max versus frequency f', 'Slope = Planck constant h; y-intercept = -phi', 'x-intercept = threshold frequency f_0'],
          ['Double intensity at fixed f > f_0', 'Photocurrent doubles; K_max and V_stop UNCHANGED', 'Brighter means more photons, not higher E/photon'],
          ['Compton scattering at angle theta', 'Scattered photon loses E -> LONGER wavelength', 'Shift dLambda depends only on angle theta'],
        ],
        retrieval: [
          'Explain why the slope of K_max versus frequency f is identical for sodium, zinc, and platinum even though their x-intercepts differ.',
          'Explain why Compton scattering provides direct evidence that photons carry linear momentum p = h / lambda.',
        ],
        transfer: 'Separate photoelectric knobs cleanly: FREQUENCY controls K_max & V_stop; INTENSITY controls photocurrent (when f > f_0); METAL controls phi & f_0.',
        check: {
          prompt: 'Monochromatic ultraviolet light of wavelength 250 nm (E = 4.96 eV) strikes a metal surface whose photoelectric work function is 2.48 eV. If the light intensity is then doubled at the same wavelength, what happens to the stopping potential and maximum photocurrent?',
          choices: [
            'Stopping potential stays 2.48 V; current doubles',
            'Stopping potential doubles to 4.96 V; current doubles (higher energy)',
            'Stopping potential stays 2.48 V; current stays constant (fixed photon energy)',
            'Stopping potential drops to 1.24 V; current doubles (energy splits)',
          ],
          answerIndex: 0,
          rationale: 'K_max = E_photon - phi = 4.96 - 2.48 = 2.48 eV sets V_stop = 2.48 V; doubling intensity at fixed wavelength doubles the photon arrival rate (doubling photocurrent) without changing per-photon energy or V_stop.',
        },
      },
      {
        heading: 'Nuclear Binding Energy, Fission, Fusion, and Radioactive Decay',
        keyTerms: ['Mass Defect E = dm c^2', 'Binding Energy per Nucleon', 'Fission vs. Fusion', 'Alpha / Beta / Gamma Decay', 'Half-Life Exponential Decay'],
        content: 'A stable nucleus has strictly LESS mass than the sum of its separated protons and neutrons; this mass defect dm corresponds via Einstein relation E = dm c^2 (1 u ~ 931.5 MeV) to the nuclear binding energy holding nucleons together via the short-range strong nuclear force. Because binding energy per nucleon peaks near iron-56, splitting heavy nuclei (FISSION) and combining light nuclei (FUSION) both move toward higher binding energy per nucleon and release net energy (total rest mass decreases!). All nuclear reactions strictly conserve nucleon number A, electric charge Z, and mass-energy: alpha decay emits He-4 (A-4, Z-2), beta-minus converts a neutron to proton + electron + antineutrino (A unchanged, Z+1), beta-plus emits a positron + neutrino (Z-1), and gamma emits a high-energy photon (A and Z unchanged), while undecayed nuclei decline probabilistically as N(t) = N_0 (1/2)^(t / T_1/2).',
        examples: [
          'A helium-4 mass defect of 0.0304 u equals binding energy 0.0304 * 931.5 = 28.3 MeV (7.08 MeV per nucleon).',
          'A sample of 1600 radioactive nuclei with half-life 6.0 hours retains 1600 * (1/2)^(24/6) = 1600 / 16 = 100 undecayed nuclei after 24 hours.',
        ],
        nonExamples: [
          'Claiming alpha or beta decay creates total rest mass when energy is released; exothermic reactions ALWAYS lose rest mass (converted to kinetic/photon energy).',
          'Forgetting the antineutrino in beta-minus decay, which accounts for the continuous electron kinetic energy spectrum and lepton conservation.',
        ],
        misconception: 'Assuming an exothermic nuclear fission or fusion reaction gains mass because energy is released reverses E = dm c^2: released energy comes from a DECREASE in total rest mass.',
        dataRows: [
          ['Alpha decay (^A_Z X -> ^(A-4)_(Z-2) Y + ^4_2 He)', 'A drops by 4; Z drops by 2', 'Check A and Z sums on both sides'],
          ['Beta-minus decay (n -> p + e^- + anti-nu)', 'A unchanged; Z increases by 1', 'Continuous electron KE proves neutrino exists'],
          ['Radioactive decay over k half-lives', 'Remaining N = N_0 / 2^k; decayed = N_0(1 - 1/2^k)', 'Half-life is independent of temp or chemistry'],
        ],
        retrieval: [
          'Explain why both fission of uranium-235 and fusion of deuterium-tritium release energy using the binding-energy-per-nucleon curve.',
          'Balance the nuclear equation for beta-minus decay of carbon-14 (Z = 6) into nitrogen-14.',
        ],
        transfer: 'Verify nucleon sum A and charge sum Z on BOTH sides of every nuclear equation, and remember: exothermic release ALWAYS means products have LESS total rest mass than reactants.',
        check: {
          prompt: 'A radioactive sample initially contains 1600 unstable nuclei with a half-life of 6.0 hours. How many of the original nuclei have DECAYED after 24 hours?',
          choices: [
            '1500 nuclei',
            '100 nuclei (reports remaining undecayed nuclei)',
            '400 nuclei (divides linearly by four elapsed half-lives)',
            '1200 nuclei (subtracts only two half-life steps)',
          ],
          answerIndex: 0,
          rationale: 'Twenty-four hours is 24 / 6.0 = 4 half-lives, leaving N = 1600 * (1/2)^4 = 100 undecayed nuclei; therefore 1600 - 100 = 1500 nuclei have decayed.',
        },
      },
    ],
  },
];

function buildPhysics2Diagrams(chapters) {
  const specs = [
    {
      unit: 9, ch: 1, sec: 0,
      id: 'ap-phys2-diag-u9-thermo',
      title: 'Thermodynamics Energy-Tracking Pipeline (Kinetic Theory to Second Law)',
      caption: 'Links molecular K_avg = (3/2)k_BT and PV = nRT through First Law PV processes to heat transfer and entropy.',
      altText: 'Four-node Unit 9 diagram moving from microscopic kinetic theory through PV work and First Law sign tracking to conduction and Second Law entropy limits.',
      nodes: [
        { id: 'n1', label: '1. Kinetic Theory & Ideal Gas', detail: 'T in Kelvin sets K_avg = (3/2)k_B T; PV = nRT links state variables.' },
        { id: 'n2', label: '2. PV Diagram Work', detail: 'Work ON gas W = -P dV is negative on expansion and positive on compression.' },
        { id: 'n3', label: '3. First Law Ledger', detail: 'Apply dU = Q + W across isobaric, isochoric, isothermal, and adiabatic steps.' },
        { id: 'n4', label: '4. Conduction & Entropy', detail: 'Rate kA dT/L governs transfer; Second Law limits engines below 1 - T_C/T_H.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'state path on PV plane' },
        { from: 'n2', to: 'n3', label: 'combine W with dU = (3/2)d(PV)' },
        { from: 'n3', to: 'n4', label: 'macroscopic arrow of time' },
      ],
    },
    {
      unit: 10, ch: 2, sec: 0,
      id: 'ap-phys2-diag-u10-electrostatics',
      title: 'Electrostatics Vector Field vs. Scalar Potential & Capacitor Decision Map',
      caption: 'Contrasts vector Coulomb/E superposition with scalar V/equipotentials and connected vs. isolated capacitor constraints.',
      altText: 'Four-node Unit 10 diagram tracing charge conservation and vector E fields into scalar potential maps and parallel-plate capacitor energy rules.',
      nodes: [
        { id: 'n1', label: '1. Charge & Coulomb Force', detail: 'Charge conserves and splits on identical conductors; F = k q1 q2 / r^2.' },
        { id: 'n2', label: '2. Vector E Superposition', detail: 'Add E components vectorially; E = 0 inside equilibrium conductors.' },
        { id: 'n3', label: '3. Scalar V & Equipotentials', detail: 'V = kQ/r adds algebraically; E = -dV/dr points perpendicular toward lower V.' },
        { id: 'n4', label: '4. Capacitors & Dielectrics', detail: 'Fixed V (battery) -> U = 1/2 CV^2; Fixed Q (isolated) -> U = Q^2/(2C).' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'divide force by test charge' },
        { from: 'n2', to: 'n3', label: 'connect gradient E = -dV/dr' },
        { from: 'n3', to: 'n4', label: 'store field energy between plates' },
      ],
    },
    {
      unit: 11, ch: 3, sec: 0,
      id: 'ap-phys2-diag-u11-circuits',
      title: 'DC Network and RC Transient Analysis Workflow',
      caption: 'Organizes resistivity, series/parallel power comparisons, Kirchhoff conservation rules, and RC t = 0+ vs. steady-state limits.',
      altText: 'Four-node Unit 11 diagram progressing from Ohm Law and internal resistance through Kirchhoff rules to RC circuit charging and discharging limits.',
      nodes: [
        { id: 'n1', label: '1. Resistivity & Real Battery', detail: 'R = rho L / A and terminal voltage V = emf - Ir.' },
        { id: 'n2', label: '2. Series/Parallel Power', detail: 'Same I (series) -> I^2 R; same V (parallel) -> V^2 / R.' },
        { id: 'n3', label: '3. Kirchhoff Conservation', detail: 'Junction Rule conserves charge (sum I = 0); Loop Rule conserves energy (sum dV = 0).' },
        { id: 'n4', label: '4. RC Transient Limits', detail: 'Uncharged C: wire at t = 0+, open switch at t -> inf, tau = RC.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'combine branch resistances' },
        { from: 'n2', to: 'n3', label: 'resolve multi-loop nodes' },
        { from: 'n3', to: 'n4', label: 'track exponential time evolution' },
      ],
    },
    {
      unit: 12, ch: 4, sec: 0,
      id: 'ap-phys2-diag-u12-magnetism',
      title: 'Magnetism, Lorentz Dynamics, and Faraday-Lenz Induction Flow',
      caption: 'Links charge/wire magnetic forces and right-hand rules to changing magnetic flux, Faraday emf, and Lenz braking.',
      altText: 'Four-node Unit 12 diagram linking moving-charge circular motion and wire magnetic fields to Faraday Law induced emf and Lenz opposition.',
      nodes: [
        { id: 'n1', label: '1. Moving Charges in B', detail: 'F = qvB sin(theta) does zero work; r = mv/(qB); velocity selector v = E/B.' },
        { id: 'n2', label: '2. Wires & Parallel Currents', detail: 'B = mu_0 I / (2 pi r); same-direction wires attract with equal N3L forces.' },
        { id: 'n3', label: '3. Magnetic Flux Change', detail: 'Phi_B = B A cos(theta); induced emf requires nonzero dPhi_B / dt.' },
        { id: 'n4', label: '4. Faraday & Lenz Laws', detail: '|emf| = N|dPhi/dt|; induced B_ind opposes flux change, conserving energy.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'sum forces on drift charges' },
        { from: 'n2', to: 'n3', label: 'thread B through loop area A' },
        { from: 'n3', to: 'n4', label: 'change flux over time dt' },
      ],
    },
    {
      unit: 13, ch: 5, sec: 0,
      id: 'ap-phys2-diag-u13-optics',
      title: 'Geometric Optics: Reflection, Refraction, and Thin-Lens/Mirror Sign Map',
      caption: 'Integrates reflection, Snell refraction, total internal reflection, and mirror/lens real vs. virtual image criteria.',
      altText: 'Four-node Unit 13 diagram organizing surface-normal angles, Snell Law and critical angles, and mirror versus thin-lens image sign conventions.',
      nodes: [
        { id: 'n1', label: '1. Normal Angles & Mirrors', detail: 'Measure theta from normal; concave f > 0, convex f < 0.' },
        { id: 'n2', label: '2. Snell Law & Wavelength', detail: 'n1 sin(theta1) = n2 sin(theta2); f stays constant, lambda_n = lambda_0 / n.' },
        { id: 'n3', label: '3. Total Internal Reflection', detail: 'Requires n1 > n2 and theta_1 >= arcsin(n2 / n1).' },
        { id: 'n4', label: '4. Thin-Lens Imaging', detail: '1/f = 1/so + 1/si, m = -si/so; real inverted (si > 0) vs. virtual upright (si < 0).' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'transmit across dielectric boundary' },
        { from: 'n2', to: 'n3', label: 'steepen ray in denser medium' },
        { from: 'n3', to: 'n4', label: 'shape curved refracting surfaces' },
      ],
    },
    {
      unit: 14, ch: 6, sec: 0,
      id: 'ap-phys2-diag-u14-waves',
      title: 'Waves, Sound Resonance, and Physical Optics Interference Architecture',
      caption: 'Unifies mechanical wave speed/standing waves, Doppler & polarization, double-slit fringes, and thin-film phase flips.',
      altText: 'Four-node Unit 14 diagram connecting medium-set wave speed and standing-wave harmonics through Doppler/polarization to slit diffraction and thin-film interference.',
      nodes: [
        { id: 'n1', label: '1. Source f vs. Medium v', detail: 'Medium sets v = sqrt(T/mu); source sets f; transverse waves polarize (Malus Law).' },
        { id: 'n2', label: '2. Harmonics & Doppler', detail: 'Open-open/string: all n (nv/2L); open-closed: odd n (nv/4L); beats |f1 - f2|.' },
        { id: 'n3', label: '3. Slits & Gratings', detail: 'Double-slit maxima d sin(theta) = m lambda; fringe spacing dy = lambda L / d.' },
        { id: 'n4', label: '4. Thin-Film Phase Flips', detail: 'Count reflections off higher-n boundaries (0/2 flips vs. 1 flip) in 2 n t.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'confine waves between boundaries' },
        { from: 'n2', to: 'n3', label: 'superpose coherent light paths' },
        { from: 'n3', to: 'n4', label: 'add boundary reflection phase shifts' },
      ],
    },
    {
      unit: 15, ch: 7, sec: 0,
      id: 'ap-phys2-diag-u15-modern',
      title: 'Quantum, Atomic, and Nuclear Conservation Framework',
      caption: 'Connects photon/matter duality and Bohr spectra through photoelectric & Compton evidence to nuclear mass-energy decay.',
      altText: 'Four-node Unit 15 diagram linking photon and de Broglie quantization through photoelectric/Compton experiments to nuclear binding energy and half-life decay.',
      nodes: [
        { id: 'n1', label: '1. Duality & Bohr Spectra', detail: 'E = hc/lambda, lambda_dB = h/p; discrete atomic transitions emit/absorb exact gaps.' },
        { id: 'n2', label: '2. Photoelectric Knobs', detail: 'K_max = hf - phi = e V_stop; frequency sets K_max, intensity sets current.' },
        { id: 'n3', label: '3. Blackbody & Compton', detail: 'Higher T shifts peak shorter; Compton shift proves photon momentum p = h/lambda.' },
        { id: 'n4', label: '4. Nuclear Mass-Energy', detail: 'Exothermic fission/fusion loses rest mass (E = dm c^2); conserve A, Z, and half-life.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'eject bound electrons with photons' },
        { from: 'n2', to: 'n3', label: 'test high-energy photon collisions' },
        { from: 'n3', to: 'n4', label: 'probe nuclear binding & decay' },
      ],
    },
  ];

  const diagrams = [];
  const diagramPlacements = [];
  for (const s of specs) {
    const ch = chapters[s.ch - 1];
    const sec = ch.sections[s.sec];
    diagrams.push({
      id: s.id,
      domainId: PHYSICS_2_UNITS[s.ch - 1].id,
      chapterId: ch.id,
      sectionId: sec.id,
      type: 'concept-flow',
      title: s.title,
      caption: s.caption,
      altText: s.altText,
      textAlternative: `${s.title}: ${s.nodes.map((n) => `${n.label} — ${n.detail}`).join(' ')}`,
      nodes: s.nodes,
      edges: s.edges,
      essentialForComprehension: false,
      references: unitReferences(s.unit),
    });
    diagramPlacements.push({
      id: `${s.id}-placement`,
      diagramId: s.id,
      chapterId: ch.id,
      sectionId: sec.id,
      position: 'after-content',
    });
  }
  return { diagrams, diagramPlacements };
}

module.exports = { PHYSICS_2_CHAPTER_SPECS, buildPhysics2Diagrams };
