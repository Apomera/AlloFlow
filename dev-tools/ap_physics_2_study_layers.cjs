#!/usr/bin/env node
'use strict';

// Study layers for the AP Physics 2 Native Learning Library (Revised Fall 2024/2025/2026 7-Unit CED):
// 7 quickReference cards, 28 glossary terms, 6 misconceptionRemediationPlaybooks,
// 4 unscored FRQ workshops (matching revised 4-FRQ format: MR, TBR, LAB, QQT),
// 21 flashcards (all back >= 80c), 7 memoryAids, 21 topicDiagnosticRoutes,
// 9 studySessionPlans, 7 spacedReviewPlans, 7 unitReviewRoutes, 3 reviewLadders, 3 practiceForms.

const { PHYSICS_2_UNITS, unitReferences } = require('./ap_physics_2_blueprint.cjs');

function chId(chIdx) {
  return `ap-phys2-ch-${String(chIdx).padStart(2, '0')}`;
}

function unitId(chIdx) {
  return PHYSICS_2_UNITS[chIdx - 1].id;
}

function buildPhysics2StudyLayers(chapters, items) {
  // 1. Quick Reference Cards (7 — 1 per unit)
  const quickReference = [
    {
      id: 'ap-phys2-qr-01',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Unit 9 Quick Reference: Thermodynamics & Kinetic Theory',
      formulas: [
        'Ideal Gas Law: P V = n R T = N k_B T (T strictly in Kelvin!).',
        'Kinetic Theory: K_avg = (3/2) k_B T; v_rms = sqrt(3 k_B T / m).',
        'Monatomic Internal Energy: U = (3/2) n R T = (3/2) P V.',
        'First Law (AP work-ON convention): dU = Q + W, with W = -P dV (isobaric).',
        'Conduction & Calorimetry: Q = m c dT; Q / dt = k A dT / L; e_Carnot = 1 - T_C / T_H.',
      ],
      decisionRules: [
        'Expansion (dV > 0) -> W_on < 0; Compression (dV < 0) -> W_on > 0.',
        'Isothermal: dU = 0 so Q = -W. Adiabatic: Q = 0 so dU = W. Isochoric: W = 0 so dU = Q.',
        'Clockwise PV cycle outputs net positive work BY the gas equal to enclosed PV area.',
      ],
      references: unitReferences(9),
    },
    {
      id: 'ap-phys2-qr-02',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Unit 10 Quick Reference: Electric Force, Field, Potential & Capacitors',
      formulas: [
        'Coulomb Law & Field: F = k |q1 q2| / r^2; E = F / q = k |Q| / r^2 (vector!).',
        'Potential & Potential Energy: V = k Q / r (scalar!); U_E = k q1 q2 / r = q V.',
        'Uniform Field & Equipotentials: E = |dV / dr| pointing strictly from high V to low V.',
        'Parallel-Plate Capacitor: C = kappa eps_0 A / d; Q = C dV.',
        'Stored Energy: U_C = (1/2) C V^2 = (1/2) Q V = Q^2 / (2 C).',
      ],
      decisionRules: [
        'Use vector components for F and E; use signed algebraic sums for V and U_E.',
        'Battery connected (fixed V) -> insert dielectric multiplies C, Q, U_C by kappa.',
        'Battery disconnected (fixed Q) -> insert dielectric divides V, E, U_C by kappa.',
      ],
      references: unitReferences(10),
    },
    {
      id: 'ap-phys2-qr-03',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Unit 11 Quick Reference: DC Circuits, Kirchhoff Rules & RC Transients',
      formulas: [
        'Current & Resistance: I = dQ / dt; R = rho L / A; V = I R.',
        'Real Battery Terminal Voltage: V_term = emf - I r.',
        'Electric Power: P = I V = I^2 R = V^2 / R.',
        'Equivalents: R_s = sum R_i; 1/R_p = sum 1/R_i; C_p = sum C_i; 1/C_s = sum 1/C_i.',
        'RC Time Constant: tau = R C; charging V(t) = emf(1 - e^(-t/tau)); discharging V_0 e^(-t/tau).',
      ],
      decisionRules: [
        'Series elements share I -> compare power with P = I^2 R; parallel share V -> P = V^2 / R.',
        'Ideal ammeter goes in series (R ~ 0); ideal voltmeter goes in parallel (R ~ inf).',
        'Uncharged capacitor: wire (V_C = 0) at t = 0+; open switch (I_C = 0) at t -> inf.',
      ],
      references: unitReferences(11),
    },
    {
      id: 'ap-phys2-qr-04',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'Unit 12 Quick Reference: Magnetism, Lorentz Force & Faraday Induction',
      formulas: [
        'Moving Charge Force: F_B = |q| v B sin(theta); cyclotron radius r = m v / (|q| B).',
        'Velocity Selector: q E = q v B -> v = E / B (mass and charge independent).',
        'Current Wire Force & Field: F = I L B sin(theta); long wire B = mu_0 I / (2 pi r).',
        'Magnetic Flux & Faraday Law: Phi_B = B A cos(theta); |emf| = N |dPhi_B / dt|.',
        'Motional EMF & Braking: emf = B L v; I = B L v / R; F_brake = B^2 L^2 v / R.',
      ],
      decisionRules: [
        'Static magnetic forces do ZERO work and never alter a charge speed or kinetic energy.',
        'Parallel currents in the same direction ATTRACT; opposite currents REPEL (equal N3L forces).',
        'Lenz Law creates B_ind opposing the CHANGE in flux (not necessarily opposing B itself).',
      ],
      references: unitReferences(12),
    },
    {
      id: 'ap-phys2-qr-05',
      domainId: unitId(5),
      chapterId: chId(5),
      title: 'Unit 13 Quick Reference: Reflection, Refraction, Mirrors & Thin Lenses',
      formulas: [
        'Reflection & Snell Law: theta_i = theta_r; n_1 sin(theta_1) = n_2 sin(theta_2).',
        'Index & Medium Wavelength: n = c / v; lambda_n = lambda_0 / n (f constant!).',
        'Critical Angle (TIR): sin(theta_c) = n_2 / n_1 (strictly requires n_1 > n_2).',
        'Thin-Lens & Mirror Equation: 1 / f = 1 / s_o + 1 / s_i; spherical mirror f = R / 2.',
        'Lateral Magnification: m = h_i / h_o = -s_i / s_o.',
      ],
      decisionRules: [
        'Converging (concave mirror / convex lens): f > 0. Diverging (convex mirror / concave lens): f < 0.',
        'Real images have s_i > 0 and m < 0 (inverted); virtual images have s_i < 0 and m > 0 (upright).',
        'Covering half a lens or mirror dims the entire image without erasing half of it.',
      ],
      references: unitReferences(13),
    },
    {
      id: 'ap-phys2-qr-06',
      domainId: unitId(6),
      chapterId: chId(6),
      title: 'Unit 14 Quick Reference: Waves, Sound Resonance & Physical Optics',
      formulas: [
        'Wave Kinematics: v = f lambda; taut string speed v = sqrt(T / mu); beats f_beat = |f_1 - f_2|.',
        'Standing Waves: String/Open-Open f_n = n v / (2 L) (all n); Open-Closed f_n = n v / (4 L) (odd n).',
        'Doppler & Malus Law: approaching raises f_obs; polarized light I = I_0 cos^2(theta).',
        'Slits & Gratings: Double-slit bright d sin(theta) = m lambda; dy = lambda L / d; single-slit dark a sin(theta) = m lambda.',
        'Thin Films: 1 phase flip -> constructive 2 n t = (m + 1/2) lambda_0; 0 or 2 flips -> constructive 2 n t = m lambda_0.',
      ],
      decisionRules: [
        'Medium fixes wave speed v; source fixes frequency f; wavelength lambda = v / f adapts.',
        'Fixed boundary reflects pulses inverted (180 deg flip); free boundary reflects upright.',
        'Always count higher-n reflection boundaries before selecting thin-film m vs. m + 1/2.',
      ],
      references: unitReferences(14),
    },
    {
      id: 'ap-phys2-qr-07',
      domainId: unitId(7),
      chapterId: chId(7),
      title: 'Unit 15 Quick Reference: Quantum, Atomic & Nuclear Physics',
      formulas: [
        'Photon & Matter Waves: E = h f = h c / lambda (hc ~ 1240 eV*nm); p = h / lambda; lambda_dB = h / (m v).',
        'Bohr Hydrogen Levels: E_n = -13.6 eV / n^2; E_photon = |E_i - E_f|.',
        'Photoelectric Effect: K_max = h f - phi = e V_stop; threshold f_0 = phi / h.',
        'Compton Shift: dLambda = (h / (m_e c))(1 - cos theta) with h / (m_e c) = 2.43 pm.',
        'Nuclear Mass-Energy & Decay: E = dm c^2 (1 u = 931.5 MeV); N(t) = N_0 (1/2)^(t / T_1/2).',
      ],
      decisionRules: [
        'Photoelectric frequency controls K_max & V_stop; intensity (for f > f_0) controls photocurrent.',
        'Exothermic nuclear fission and fusion both move toward Fe-56 peak and LOSE total rest mass.',
        'Verify nucleon number A and atomic charge Z balance on both sides of every decay equation.',
      ],
      references: unitReferences(15),
    },
  ];

  // 2. Glossary (28 terms — 4 per unit)
  const glossarySpecs = [
    [1, 'Kinetic Theory of Gases', 'Microscopic model linking ideal gas pressure to molecular wall collisions and Kelvin temperature to average translational kinetic energy K_avg = (3/2) k_B T.'],
    [1, 'Adiabatic Process', 'Thermodynamic expansion or compression with zero thermal energy transfer (Q = 0), so dU = W_on and the PV curve is steeper than an isotherm.'],
    [1, 'Thermal Equilibrium', 'State reached when touching objects attain identical temperature so net spontaneous heat flow drops to zero.'],
    [1, 'Entropy', 'Thermodynamic measure of microscopic energy dispersal (accessible microstates) that never decreases in an isolated system during spontaneous change.'],
    [2, 'Charging by Induction', 'Charging a conductor without direct contact from the inducing object by polarizing mobile electrons and momentarily grounding the conductor.'],
    [2, 'Electric Potential (V)', 'Scalar electric potential energy per unit test charge (volts = J/C) whose spatial gradient defines the vector electric field E = -dV / dr.'],
    [2, 'Equipotential Surface', 'Locus of points sharing identical electric potential V; always perpendicular to electric field lines and requiring zero field work along the surface.'],
    [2, 'Dielectric Constant (kappa)', 'Dimensionless factor >= 1 by which an insulating slab increases parallel-plate capacitance C = kappa eps_0 A / d by weakening internal electric field.'],
    [3, 'Electromotive Force (emf)', 'Ideal energy per unit charge supplied by a battery or induced source before subtracting internal resistance drop I r.'],
    [3, 'Kirchhoff Loop Rule', 'Energy-conservation circuit law requiring the algebraic sum of all potential increases and drops around any closed conducting path to equal zero.'],
    [3, 'Kirchhoff Junction Rule', 'Charge-conservation circuit law requiring total electric current entering any circuit node to equal total current leaving that node.'],
    [3, 'RC Time Constant (tau)', 'Characteristic exponential timescale tau = R C over which a charging capacitor reaches 63.2% of final voltage or a discharging capacitor drops to 36.8%.'],
    [4, 'Lorentz Magnetic Force', 'Velocity-dependent force F = q v x B acting strictly perpendicular to both velocity and magnetic field, deflecting moving charges without doing work.'],
    [4, 'Velocity Selector', 'Crossed perpendicular electric and magnetic fields passing only particles with speed v = E / B undeflected regardless of mass or charge.'],
    [4, 'Magnetic Flux (Phi_B)', 'Surface measure of magnetic field passing perpendicularly through a loop area, Phi_B = B A cos(theta), measured in webers (T*m^2).'],
    [4, 'Lenz Law', 'Energy-conservation rule stating that induced current flows in the direction whose magnetic field opposes the change in magnetic flux causing it.'],
    [5, 'Index of Refraction (n)', 'Dimensionless ratio n = c / v comparing light speed in vacuum to light speed in a transparent medium, also shrinking wavelength by 1/n.'],
    [5, 'Total Internal Reflection (TIR)', 'Complete boundary reflection occurring only when light travels from higher n_1 toward lower n_2 at incidence angle theta_1 >= arcsin(n_2 / n_1).'],
    [5, 'Real vs. Virtual Image', 'Real images form where refracted or reflected rays actually converge (s_i > 0, projectable); virtual images form where backward ray extensions appear to diverge (s_i < 0).'],
    [5, 'Chromatic Dispersion', 'Angular separation of white light into colors because refractive index n(lambda) is slightly larger for shorter-wavelength violet than red light.'],
    [6, 'Standing Wave', 'Stationary spatial interference pattern of fixed nodes and antinodes formed by superposing identical counter-propagating waves under boundary constraints.'],
    [6, 'Doppler Effect', 'Shift in observed wave frequency caused by relative motion along the line joining source and observer without changing wave speed in the medium.'],
    [6, 'Polarization (Malus Law)', 'Alignment of transverse electric-field oscillations along a transmission axis; transmitted intensity through an analyzer obeys I = I_0 cos^2(theta).'],
    [6, 'Thin-Film Interference', 'Constructive or destructive reinforcement of light reflected from top and bottom surfaces of a microscopic film, governed by 2 n t and reflection phase flips.'],
    [7, 'de Broglie Wavelength', 'Matter-wave wavelength lambda = h / p = h / (m v) associated with any moving particle, demonstrated experimentally by electron crystal diffraction.'],
    [7, 'Photoelectric Work Function (phi)', 'Minimum energy required to liberate the least tightly bound surface electron from a specific metal, defining threshold frequency f_0 = phi / h.'],
    [7, 'Compton Scattering', 'Elastic collision between a high-energy photon and a free electron increasing photon wavelength by dLambda = (h / (m_e c))(1 - cos theta).'],
    [7, 'Mass Defect', 'Difference between the total mass of separated constituent nucleons and the smaller mass of the bound nucleus, equivalent to binding energy via E = dm c^2.'],
  ];

  const glossary = glossarySpecs.map(([ch, term, definition], idx) => ({
    id: `ap-phys2-gloss-${String(idx + 1).padStart(2, '0')}`,
    domainId: unitId(ch),
    chapterId: chId(ch),
    term,
    definition,
    references: unitReferences(PHYSICS_2_UNITS[ch - 1].unitNumber),
  }));

  // 3. Misconception Remediation Playbooks (6)
  const misconceptionRemediationPlaybooks = [
    {
      id: 'ap-phys2-pb-01',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Repairing First Law Work-ON Sign Flips and Isothermal vs. Adiabatic Confusion',
      targetMisconception: 'Setting W = +P dV during gas expansion or claiming Q = 0 during an isothermal process.',
      stages: [
        { stage: 1, title: 'Diagnose Volume Direction', instruction: 'Inspect dV = V_f - V_i immediately: expansion (dV > 0) means gas pushes piston so W_on < 0; compression (dV < 0) means W_on > 0.' },
        { stage: 2, title: 'Separate State Change from Path Transfer', instruction: 'Compute dU = (3/2)(P_f V_f - P_i V_i) from endpoints alone, then solve Q = dU - W_on without conflating dT = 0 (isothermal) with Q = 0 (adiabatic).' },
        { stage: 3, title: 'Verify Across All 4 Processes', instruction: 'Build a signed table (+, -, 0) for dU, W_on, and Q across isobaric, isochoric, isothermal, and adiabatic expansions.' },
      ],
      references: unitReferences(9),
    },
    {
      id: 'ap-phys2-pb-02',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Separating Vector Electric Field E from Scalar Potential V and Capacitor Constraints',
      targetMisconception: 'Assuming V = 0 implies E = 0, or applying U = 1/2 CV^2 when a capacitor is disconnected from its battery.',
      stages: [
        { stage: 1, title: 'Vector vs. Scalar Audit', instruction: 'Test a symmetric +q / -q dipole midpoint: scalar V = kq/r - kq/r = 0 while vector E points strongly from +q to -q.' },
        { stage: 2, title: 'Lock Electron Sign', instruction: 'Apply dU = q dV with q = -e to confirm free electrons accelerate spontaneously toward HIGHER electric potential V.' },
        { stage: 3, title: 'Tag Battery Connection First', instruction: 'Write FIXED V (battery connected -> use 1/2 CV^2) or FIXED Q (isolated -> use Q^2 / (2C)) before modifying plate separation or dielectrics.' },
      ],
      references: unitReferences(10),
    },
    {
      id: 'ap-phys2-pb-03',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Fixing Bulb-Brightness Power Formulas and RC Boundary Limits',
      targetMisconception: 'Using P = I^2 R for parallel branches or claiming an uncharged capacitor blocks initial current at t = 0+.',
      stages: [
        { stage: 1, title: 'Identify Shared Circuit Variable', instruction: 'Use P = I^2 R ONLY when elements share current (series), and P = V^2 / R ONLY when elements share voltage (parallel).' },
        { stage: 2, title: 'Draw Two RC Snapshots', instruction: 'Redraw the circuit at t = 0+ (uncharged capacitor replaced by ideal wire) and t -> inf (capacitor branch erased as open switch).' },
        { stage: 3, title: 'Cross-Check Conservation Laws', instruction: 'Verify sum I_in = sum I_out at every node and sum dV = 0 around every closed loop at both t = 0+ and steady state.' },
      ],
      references: unitReferences(11),
    },
    {
      id: 'ap-phys2-pb-04',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'Resolving Magnetic Force Work Misconceptions and Lenz Law Flux-Change Direction',
      targetMisconception: 'Thinking uniform static B fields change particle kinetic energy or thinking Lenz Law opposes B rather than dPhi_B / dt.',
      stages: [
        { stage: 1, title: 'Enforce Zero Magnetic Work', instruction: 'Confirm F_B is always perpendicular to velocity v, proving W_B = 0 and constant speed |v| in any static magnetic field.' },
        { stage: 2, title: 'Run 3-Step Lenz Sequence', instruction: 'Record (a) direction of external B, (b) whether flux increases or decreases, and (c) induced B_ind opposing that change.' },
        { stage: 3, title: 'Confirm Parallel-Wire Rule', instruction: 'Verify via both right-hand rules that parallel currents attract while antiparallel currents repel with equal N3L forces.' },
      ],
      references: unitReferences(12),
    },
    {
      id: 'ap-phys2-pb-05',
      domainId: unitId(5),
      chapterId: chId(5),
      title: 'Mastering Optics Sign Conventions, Frequency Invariance, and Partial-Aperture Effects',
      targetMisconception: 'Claiming frequency changes upon refraction or claiming covering half a lens cuts off half the image.',
      stages: [
        { stage: 1, title: 'Freeze Frequency Across Boundaries', instruction: 'Hold frequency f constant whenever light crosses into medium n, scaling v = c/n and lambda_n = lambda_0/n inversely.' },
        { stage: 2, title: 'Verify TIR Direction Guard', instruction: 'Check n_1 > n_2 before computing sin(theta_c) = n_2 / n_1; reject TIR immediately when traveling from lower n to higher n.' },
        { stage: 3, title: 'Trace Multiple Rays from One Object Tip', instruction: 'Sketch top, center, and bottom rays from a single object point through a converging lens to see why blocking half the lens only dims the full image.' },
      ],
      references: unitReferences(13),
    },
    {
      id: 'ap-phys2-pb-06',
      domainId: unitId(7),
      chapterId: chId(7),
      title: 'Separating Wave/Thin-Film Phase Flips and Photoelectric Frequency vs. Intensity Controls',
      targetMisconception: 'Applying one thin-film formula to all coatings or expecting brighter low-frequency light to raise photoelectric K_max.',
      stages: [
        { stage: 1, title: 'Count Thin-Film Phase Flips', instruction: 'Compare refractive indices at top and bottom film interfaces (0/2 flips vs. 1 flip) before writing 2 n t = m lambda vs. (m + 1/2) lambda.' },
        { stage: 2, title: 'Split Photoelectric Knobs', instruction: 'Tie frequency f strictly to per-photon energy (K_max = hf - phi, V_stop) and intensity strictly to photon arrival rate (photocurrent when f > f_0).' },
        { stage: 3, title: 'Check Nuclear Mass-Energy Sign', instruction: 'Verify that exothermic fission and fusion always reduce total rest mass while conserving A and Z.' },
      ],
      references: unitReferences(15),
    },
  ];

  // 4. Four Unscored FRQ Workshops (Revised Fall 2024 4-FRQ AP Physics 2 Format: MR, TBR, LAB, QQT)
  const constructedResponseWorkshops = [
    {
      id: 'ap-phys2-ws-01',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'FRQ Workshop 1 (Mathematical Routines): Monatomic Gas PV Cycle & RC Energy Transfer',
      frqType: 'Mathematical Routines (AP Physics 2 Revised FRQ 1 Style)',
      scored: false,
      automatedGrading: false,
      officialPrompt: false,
      prompt: 'A fixed sample of n = 2.0 mol of monatomic ideal gas begins at State A (P_A = 100 kPa, V_A = 0.020 m^3), is heated isochorically to State B (P_B = 300 kPa), expands isobarically to State C (V_C = 0.050 m^3), cools isochorically to State D (P_D = 100 kPa), and compresses isobarically back to A. (a) Derive symbolic expressions and compute numerical values for T_A, T_B, T_C, and work done ON the gas during B -> C. (b) Compute total heat Q absorbed along A -> B -> C and net work done BY the gas over the complete cycle A-B-C-D-A. (c) Calculate the actual thermal efficiency of this cycle and compare it to the Carnot efficiency between T_min = T_A and T_max = T_C.',
      planningFrame: [
        'Part (a): Apply T = PV / (nR) at States A, B, C and compute W_on(BC) = -P_B (V_C - V_B) with strict negative sign for expansion.',
        'Part (b): Sum Q_AB = (3/2) V_A (P_B - P_A) and Q_BC = (5/2) P_B (V_C - V_B); evaluate net work BY gas as rectangular area (P_B - P_A)(V_C - V_A).',
        'Part (c): Compute actual efficiency e = W_net_by / Q_in (using only positive-Q legs AB and BC) and compare against e_Carnot = 1 - T_A / T_C.',
      ],
      successCriteria: [
        'Computes T_A = 120.3 K, T_B = 361.0 K, T_C = 902.5 K (with R = 8.31 J/(mol K)) and W_on(BC) = -9000 J.',
        'Calculates Q_AB = +6000 J, Q_BC = +22,500 J (total Q_in = 28,500 J), and W_net_by = (200 kPa)(0.030 m^3) = 6000 J.',
        'Finds actual efficiency 6000 / 28,500 = 21.1% and proves it is strictly below Carnot ceiling 1 - 120.3 / 902.5 = 86.7%.',
      ],
      sampleOutline: [
        'State temperatures: P_A V_A = 2000 J -> T_A = 2000 / 16.62 = 120.3 K; P_B/P_A = 3 -> T_B = 361.0 K; V_C/V_B = 2.5 -> T_C = 902.5 K.',
        'Heat input occurs strictly on AB (isochoric heating: dU = (3/2)(200e3)(0.02) = 6000 J) and BC (isobaric expansion: (5/2)(300e3)(0.03) = 22,500 J), giving Q_in = 28,500 J and W_by = 6000 J.',
        'Efficiency e = 6000 / 28,500 = 21.1% << e_Carnot = 1 - (2000 / 15,000) = 13/15 = 86.7%, consistent with the Second Law of Thermodynamics.',
      ],
      commonPitfalls: [
        'Including negative heat-exhaust legs CD and DA inside Q_in when computing engine efficiency.',
        'Using Q_BC = (3/2) P dV instead of (5/2) P dV by omitting the work term during isobaric expansion.',
        'Reporting W_on as positive during expansion from 0.020 m^3 to 0.050 m^3.',
      ],
      references: unitReferences(9),
    },
    {
      id: 'ap-phys2-ws-02',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'FRQ Workshop 2 (Translation Between Representations): Equipotentials, Charge Motion & Faraday Induction',
      frqType: 'Translation Between Representations (AP Physics 2 Revised FRQ 2 Style)',
      scored: false,
      automatedGrading: false,
      officialPrompt: false,
      prompt: 'A positive point charge +Q sits at x = -a and a negative point charge -Q sits at x = +a. (a) Translate the charge configuration into a qualitative map of equipotential lines (labeling V = 0 along the y-axis) and electric field vectors at the origin and at (0, a). (b) Plot the scalar electric potential V(x) along the x-axis for -2a < x < 2a and explain why an electron released near the origin accelerates in the -x direction even though V(0) = 0. (c) Separately, a square wire loop of side L and resistance R enters a uniform into-the-page magnetic field B at constant speed v. Sketch graphs of magnetic flux Phi_B(t), induced current I(t) (taking counterclockwise as positive), and external pulling force F_ext(t) from entry through complete exit.',
      planningFrame: [
        'Part (a): Draw perpendicular equipotential curves around +Q (V > 0) and -Q (V < 0) with V = 0 on the y-axis; draw E vectors pointing +x at both (0, 0) and (0, a).',
        'Part (b): Sketch V(x) diverging to +inf at -a, crossing 0 with negative slope at x = 0, and diverging to -inf at +a; link negative charge to force F = -e E in -x direction.',
        'Part (c): Divide loop transit into three intervals (entering, fully inside, exiting): flux ramps linearly up, stays flat, ramps linearly down; I(t) is +BLv/R, 0, then -BLv/R.',
      ],
      successCriteria: [
        'Correctly places V = 0 along the entire y-axis while showing nonzero +x electric field arrows crossing perpendicular to V = 0.',
        'Explains that the slope dV/dx is negative at x = 0 (so E_x = -dV/dx > 0) and negative electron charge q = -e experiences F_x = q E_x < 0 toward higher V.',
        'Plots trapezoidal Phi_B(t), opposite-sign rectangular pulses for I(t) (+CCW entering, 0 inside, -CW exiting), and positive F_ext = B^2 L^2 v / R pulses during entry and exit only.',
      ],
      sampleOutline: [
        'Equipotentials form closed ovals around +Q and -Q with V = 0 straight down x = 0; E lines leave +Q, cross x = 0 perpendicularly pointing +x, and terminate on -Q.',
        'Although V(0) = 0, V rises to the left (toward +Q), so an electron reduces its potential energy U = (-e)V by accelerating in the -x direction.',
        'While entering (0 < t < L/v), flux into page increases at BLv -> CCW current I = BLv/R and leftward magnetic braking force balanced by +F_ext; fully inside -> dPhi/dt = 0 so I = 0 and F_ext = 0; exiting -> CW current and +F_ext again.',
      ],
      commonPitfalls: [
        'Claiming E = 0 at the origin because V(0) = 0.',
        'Drawing nonzero induced current while the square loop translates completely inside the uniform magnetic field.',
        'Reversing the sign of F_ext during exit—magnetic braking opposes motion BOTH while entering and while exiting!',
      ],
      references: unitReferences(12),
    },
    {
      id: 'ap-phys2-ws-03',
      domainId: unitId(5),
      chapterId: chId(5),
      title: 'FRQ Workshop 3 (Experimental Design & Analysis): Determining Focal Length & Laser Wavelength',
      frqType: 'Experimental Design and Analysis (AP Physics 2 Revised FRQ 3 Style)',
      scored: false,
      automatedGrading: false,
      officialPrompt: false,
      prompt: 'A student team has an optical bench, illuminated arrow object, unknown thin converging lens, movable viewing screen, meterstick, double-slit slide of known spacing d = 0.25 mm, and an unknown monochromatic laser. (a) Design an experimental procedure to determine the focal length f of the converging lens using multiple object distances s_o > f, identifying independent, dependent, and controlled variables and how to minimize random error. (b) Specify which transformed quantities to plot on horizontal and vertical axes to produce a linear graph and explain how to extract f from the graph intercepts. (c) In Part 2, the team measures fringe separation dy versus screen distance L with the laser and double slit. Explain which linear graph yields laser wavelength lambda from the slope and predict how the slope changes if the entire setup is submerged in water (n = 1.33).',
      planningFrame: [
        'Part (a): Mount lens on bench, vary s_o across at least 6 distances exceeding f, adjust screen until sharpest real inverted arrow forms, record s_o and s_i with repeated trials.',
        'Part (b): Linearize 1/s_i = -1/s_o + 1/f by plotting 1/s_i (vertical) versus 1/s_o (horizontal); slope = -1 and both intercepts equal 1/f.',
        'Part (c): Linearize dy = (lambda / d) L by plotting dy vs. L (slope = lambda / d -> lambda = d * slope); in water, lambda drops to lambda_0 / 1.33 so slope shrinks by 1/1.33.',
      ],
      successCriteria: [
        'Details clear, repeatable alignment and sharp-focus measurement protocol across multiple s_o > f without assuming f beforehand.',
        'Selects 1/s_i vs. 1/s_o linear plot (expected slope -1) and extracts f = 1 / (y-intercept) cleanly.',
        'Uses dy vs. L (or y_m vs. m) to compute lambda = d * slope and justifies smaller slope in water because wavelength shrinks by 1/n while f stays constant.',
      ],
      sampleOutline: [
        'Procedure: Fix object at 0 cm, set lens at 6 positions s_o from 20 cm to 70 cm, slide screen to sharpest focus, measure s_i three times per setting, and average.',
        'Linearization: Rearranging 1/s_o + 1/s_i = 1/f yields 1/s_i = -(1/s_o) + 1/f; graphing 1/s_i vs. 1/s_o gives a best-fit line of slope -1 and y-intercept b = 1/f, so f = 1/b.',
        'Double-Slit Analysis: Plotting fringe spacing dy vs. L yields slope m = lambda / d, so lambda = m d. Submerging in water reduces wavelength to lambda / 1.33, reducing the slope by factor 1/1.33.',
      ],
      commonPitfalls: [
        'Plotting raw s_i versus s_o and expecting a straight line (it is a hyperbola, not linear!).',
        'Placing the object inside the focal point (s_o < f) where no real image can be focused on the screen.',
        'Claiming double-slit fringes spread wider in water; shorter wavelength in water packs fringes CLOSER together.',
      ],
      references: unitReferences(13),
    },
    {
      id: 'ap-phys2-ws-04',
      domainId: unitId(7),
      chapterId: chId(7),
      title: 'FRQ Workshop 4 (Qualitative/Quantitative Translation): Photoelectric Stopping Potential & Standing Sound Waves',
      frqType: 'Qualitative/Quantitative Translation (AP Physics 2 Revised FRQ 4 Style)',
      scored: false,
      automatedGrading: false,
      officialPrompt: false,
      prompt: 'Monochromatic light of variable frequency f illuminates a clean cesium cathode inside an evacuated phototube connected to a variable reverse voltage supply and microammeter. (a) Qualitatively explain why classical wave theory fails to predict (i) the existence of a sharp cutoff frequency f_0 below which zero current flows regardless of brightness and (ii) the insensitivity of stopping potential V_stop to light intensity above f_0. (b) Derive the linear equation relating V_stop to frequency f, state what the slope and horizontal intercept represent physically, and sketch how the graph shifts if cesium (phi = 2.1 eV) is replaced by zinc (phi = 4.3 eV). (c) Separately, compare qualitatively and quantitatively the harmonic spectra of a 0.85 m open-open tube versus a 0.85 m open-closed tube in 340 m/s air.',
      planningFrame: [
        'Part (a): Contrast classical continuous wave energy absorption (proportional to intensity) with Einstein single-photon interaction E = hf.',
        'Part (b): Derive V_stop = (h/e) f - phi/e; identify universal slope h/e and material-dependent x-intercept f_0 = phi/h; shift line parallel to the right for zinc.',
        'Part (c): Contrast open-open f_n = n(200 Hz) (all n: 200, 400, 600 Hz) with open-closed f_n = n(100 Hz) (odd n only: 100, 300, 500 Hz) via boundary nodes/antinodes.',
      ],
      successCriteria: [
        'Clearly explains single-photon threshold (hf >= phi) and why doubling intensity doubles photon count/current without changing individual photon energy hf.',
        'Derives V_stop = (h/e)f - phi/e, states slope h/e is metal-independent, and draws zinc line parallel to cesium shifted to higher f_0 (and lower y-intercept -phi/e).',
        'Calculates exact resonances for both pipes (open-open: 200, 400, 600 Hz; open-closed: 100, 300, 500 Hz) justified by displacement node at closed end.',
      ],
      sampleOutline: [
        'Classical waves distribute energy continuously across wavefronts, predicting delayed emission at any frequency and higher K_max at higher intensity; photon quantization (E = hf) explains instantaneous cutoff at f_0 = phi/h and intensity-independent V_stop.',
        'From e V_stop = hf - phi, V_stop = (h/e)f - phi/e. Replacing cesium with higher-work-function zinc keeps slope h/e identical while shifting the x-intercept f_0 rightward from 5.07e14 Hz to 1.04e15 Hz.',
        'Open-open pipe (antinodes at both ends) fits L = n lambda/2 -> f_1 = 340/(1.70) = 200 Hz (all integer multiples). Open-closed pipe (node at closed end) fits L = n lambda/4 -> f_1 = 340/(3.40) = 100 Hz (odd harmonics 100, 300, 500 Hz only).',
      ],
      commonPitfalls: [
        'Drawing a steeper slope for zinc than cesium on the V_stop versus f graph (slope h/e is universal!).',
        'Claiming higher intensity raises K_max slightly when frequency is above threshold.',
        'Listing 200 Hz as the second resonance of the 0.85 m open-closed pipe (even harmonics are forbidden).',
      ],
      references: unitReferences(15),
    },
  ];

  // 5. Flashcards (21 — 3 per unit, every back >= 80 chars!)
  const flashcardSpecs = [
    [1, 'Under the AP Physics 2 First Law convention dU = Q + W, what is the sign of W during gas expansion versus compression?', 'W = -P dV is work done ON the gas: negative during expansion (dV > 0, gas pushes piston) and positive during compression (dV < 0, piston compresses gas).'],
    [1, 'How do average molecular kinetic energy K_avg and root-mean-square speed v_rms compare for helium and argon at the same temperature T?', 'Both gases share identical average kinetic energy K_avg = (3/2) k_B T at the same Kelvin temperature, while lighter helium has larger v_rms = sqrt(3 k_B T / m).'],
    [1, 'How does an isothermal process differ from an adiabatic process on a PV diagram and in the First Law?', 'An isothermal process keeps temperature constant (dU = 0, so Q = -W), whereas an adiabatic process allows zero heat transfer (Q = 0, so dU = W) and drops more steeply.'],
    [2, 'Can electric potential V equal zero at a point where electric field E is nonzero, and vice versa?', 'Yes: at the midpoint of an equal +q and -q dipole, scalar V = 0 while vector E points strongly toward -q; at the midpoint of two +q charges, E = 0 while V > 0.'],
    [2, 'In which direction does a free electron spontaneously accelerate in a uniform electric field, and why?', 'A free negative electron accelerates opposite the electric field toward HIGHER electric potential V so that its potential energy dU = (-e)(+dV) decreases and KE rises.'],
    [2, 'How does inserting a dielectric slab (kappa) affect stored energy U_C for a connected versus disconnected capacitor?', 'Connected (fixed V): C, Q, and U_C = (1/2) C V^2 all multiply by kappa. Disconnected (fixed Q): C multiplies by kappa while V, E, and U_C = Q^2 / (2 C) divide by kappa.'],
    [3, 'Which electric power formula should you use to compare bulb brightness in series versus in parallel?', 'In series, elements share current I, so use P = I^2 R (larger R glows brighter); in parallel, elements share voltage V, so use P = V^2 / R (smaller R glows brighter).'],
    [3, 'How are ideal ammeters and ideal voltmeters wired into a circuit, and what are their ideal resistances?', 'An ideal ammeter is wired in SERIES with nearly zero internal resistance so it does not alter current; an ideal voltmeter is wired in PARALLEL with nearly infinite resistance.'],
    [3, 'How does an initially uncharged capacitor behave at t = 0+ immediately after closing a DC switch versus at steady state t -> inf?', 'At t = 0+, an uncharged capacitor has V_C = 0 and acts like an ideal zero-resistance wire; at steady state t -> inf, current through it drops to zero so it acts like an open switch.'],
    [4, 'Why can a uniform static magnetic field curve a moving proton into a circle without ever changing its kinetic energy?', 'Magnetic force F = q v x B is always strictly perpendicular to velocity v, so magnetic force performs zero work (W_B = 0) and changes only direction, never speed or kinetic energy.'],
    [4, 'Do two long parallel wires carrying electric currents in the same direction attract or repel, and how do their force magnitudes compare?', 'Parallel currents in the same direction ATTRACT (opposite currents repel), and by Newton Third Law the force magnitudes on the two wires are strictly equal even if I_1 != I_2.'],
    [4, 'What physical change is required by Faraday Law to induce an emf, and how does Lenz Law fix current direction?', 'Faraday Law requires changing magnetic flux dPhi_B / dt (changing B, area A, or angle theta); Lenz Law directs induced current to create B_ind opposing that flux change.'],
    [5, 'What happens to frequency f, wave speed v, and wavelength lambda when monochromatic light refracts from air into glass (n = 1.5)?', 'Frequency f stays strictly unchanged (set by the light source), while wave speed drops to c / n and wavelength shortens to lambda_0 / n inside the higher-index glass.'],
    [5, 'What two strict conditions are required for Total Internal Reflection (TIR) to occur at a transparent boundary?', 'Light must travel from a HIGHER refractive index n_1 toward a LOWER index n_2 (n_1 > n_2) AND strike at an angle from the normal theta_1 >= theta_c = arcsin(n_2 / n_1).'],
    [5, 'What happens to the real image projected by a converging lens if an opaque card covers the entire bottom half of the lens?', 'The entire real inverted image remains completely intact in the exact same position, but its overall brightness drops by half because fewer rays from every object point reach the screen.'],
    [6, 'What determines mechanical wave speed v versus wave frequency f, and how does wavelength respond across a boundary?', 'Medium properties (such as tension and linear density v = sqrt(T/mu)) exclusively set wave speed v, the source sets frequency f, and wavelength lambda = v / f adjusts at boundaries.'],
    [6, 'Compare the allowed resonant harmonics of an open-open pipe (or string) versus an open-closed pipe of length L.', 'Strings and open-open pipes support ALL integer harmonics f_n = n v / (2 L) (n = 1, 2, 3...), whereas open-closed pipes support ONLY ODD harmonics f_n = n v / (4 L) (n = 1, 3, 5...).'],
    [6, 'How do you determine whether constructive thin-film reflection requires 2 n t = m lambda_0 or (m + 1/2) lambda_0?', 'Count reflections off higher-index boundaries (each adds a half-wave phase flip): one net phase flip uses 2 n t = (m + 1/2) lambda_0 for constructive reflection; zero or two flips use m lambda_0.'],
    [7, 'In the photoelectric effect (for f > f_0), what changes when you increase light frequency versus when you increase light intensity?', 'Increasing light frequency raises per-photon energy hf, K_max = hf - phi, and stopping potential V_stop; increasing intensity raises only the photon arrival rate and photocurrent without changing K_max.'],
    [7, 'Why does Compton scattering provide direct experimental evidence that photons carry linear momentum as well as energy?', 'An X-ray photon colliding with a nearly free electron transfers kinetic energy and momentum to the recoiling electron and emerges at angle theta with a longer wavelength dLambda = (h/(m_e c))(1 - cos theta).'],
    [7, 'Why do both fission of heavy nuclei (U-235) and fusion of light nuclei (H isotopes) release net nuclear energy?', 'Both reactions move products closer to the peak binding energy per nucleon near iron-56, decreasing total rest mass (dm > 0) and releasing energy E = dm c^2 as kinetic and photon energy.'],
  ];

  const flashcards = flashcardSpecs.map(([ch, front, back], idx) => ({
    id: `ap-phys2-fc-${String(idx + 1).padStart(2, '0')}`,
    domainId: unitId(ch),
    chapterId: chId(ch),
    front,
    back,
    references: unitReferences(PHYSICS_2_UNITS[ch - 1].unitNumber),
  }));

  // 6. Memory Aids (7 — 1 per unit)
  const memoryAidSpecs = [
    [1, 'KELVIN + WORK-ON LEDGER', 'Convert Celsius to Kelvin first; in dU = Q + W, gas EXPANSION makes W negative while COMPRESSION makes W positive.'],
    [2, 'VEC-E vs. SCAL-V + CAP LOCK', 'E is Vector (components), V is Scalar (algebraic sum); Connected capacitor locks V (1/2 CV^2), Isolated locks Q (Q^2 / 2C).'],
    [3, 'SER-I / PAR-V + WIRE-TO-OPEN', 'Series shares I (P = I^2 R), Parallel shares V (P = V^2 / R); Uncharged capacitor runs from WIRE at t = 0+ to OPEN at t -> inf.'],
    [4, 'ZERO MAGNETIC WORK + LENZ CHANGE', 'Static B does zero work (constant speed); parallel currents ATTRACT; Lenz opposes CHANGE in flux, never just B itself.'],
    [5, 'NORMAL ANGLES + CONSTANT f', 'Always measure optics angles from the NORMAL; frequency f never changes across boundaries; TIR strictly needs n_1 > n_2.'],
    [6, 'MEDIUM SETS v + FLIP COUNT', 'Medium sets v, source sets f; Open-Closed pipes play ODD harmonics only (nv/4L); count higher-n flips before writing 2nt.'],
    [7, 'FREQ->K_MAX / INTENS->CURRENT', 'Frequency drives K_max and V_stop; Intensity drives photocurrent; Exothermic nuclear reactions always LOSE total rest mass.'],
  ];

  const memoryAids = memoryAidSpecs.map(([ch, title, mnemonic], idx) => ({
    id: `ap-phys2-aid-${String(idx + 1).padStart(2, '0')}`,
    domainId: unitId(ch),
    chapterId: chId(ch),
    title,
    mnemonic,
    applicationTip: `Apply this memory anchor during timed ${PHYSICS_2_UNITS[ch - 1].shortLabel} practice before writing equations.`,
    references: unitReferences(PHYSICS_2_UNITS[ch - 1].unitNumber),
  }));

  // 7. Topic Diagnostic Routes (21 — 1 per section across all 7 chapters)
  const topicDiagnosticRoutes = [];
  let routeIdx = 0;
  for (const ch of chapters) {
    for (const sec of ch.sections) {
      routeIdx += 1;
      const matchingItems = items.filter((it) => it.learningSectionId === sec.id);
      topicDiagnosticRoutes.push({
        id: `ap-phys2-route-${String(routeIdx).padStart(2, '0')}`,
        domainId: ch.domainId,
        chapterId: ch.id,
        sectionId: sec.id,
        title: sec.heading,
        targetItemIds: matchingItems.map((it) => it.id),
        recommendedAction: `Study ${sec.heading}, review worked examples and traps, and complete ${matchingItems.length} aligned AP Physics 2 items.`,
      });
    }
  }

  // 8. Study Session Plans (9 — 7 unit sprints + 2 cross-unit synthesis sprints)
  const studySessionPlans = [
    ...PHYSICS_2_UNITS.map((u, idx) => ({
      id: `ap-phys2-session-${String(idx + 1).padStart(2, '0')}`,
      domainId: u.id,
      chapterId: chId(u.chapterIndex),
      title: `Session ${idx + 1}: Unit ${u.unitNumber} (${u.shortLabel}) Mastery Sprint`,
      durationMinutes: 50,
      focus: `Master ${u.label} (${u.officialWeightMin}%-${u.officialWeightMax}% exam weight) across all 3 chapter sections and aligned MCQs.`,
      steps: [
        `Read all 3 sections of ${chapters[idx].title} and trace the 4-node concept-flow diagram.`,
        'Complete all 3 inline knowledge checks cleanly before checking rationales.',
        `Solve ${u.targetItems} unit-aligned AP Physics 2 items focusing on sign conventions and proportional scaling.`,
        'Close with the unit quick-reference sheet and memory aid.',
      ],
      sectionIds: chapters[idx].sections.map((s) => s.id),
    })),
    {
      id: 'ap-phys2-session-08',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Session 8: Electromagnetism & Thermodynamics Quantitative FRQ Synthesis (MR + TBR)',
      durationMinutes: 60,
      focus: 'Integrate PV cycles, equipotential maps, RC transients, and Faraday-Lenz induction under timed FRQ 1 and FRQ 2 conditions.',
      steps: [
        'Complete FRQ Workshop 1 (Mathematical Routines) and verify every sign against the First Law ledger.',
        'Complete FRQ Workshop 2 (Translation Between Representations) linking V(x) curves to E vectors and Phi_B(t) to I(t).',
        'Review Playbooks 1-4 to patch any lingering sign or constraint errors.',
      ],
      sectionIds: [chapters[0].sections[1].id, chapters[1].sections[1].id, chapters[2].sections[2].id, chapters[3].sections[2].id],
    },
    {
      id: 'ap-phys2-session-09',
      domainId: unitId(6),
      chapterId: chId(6),
      title: 'Session 9: Optics, Waves & Modern Physics Lab + QQT Exam Readiness',
      durationMinutes: 60,
      focus: 'Practice experimental linearization (1/s_i vs 1/s_o, dy vs L), standing waves, thin films, photoelectric graphs, and a timed 40-MCQ form.',
      steps: [
        'Complete FRQ Workshop 3 (Experimental Design & Analysis) and FRQ Workshop 4 (Qualitative/Quantitative Translation).',
        'Run a timed 40-question Practice Form A simulation (80 minutes) and audit missed topics via diagnostic routes.',
        'Review Playbooks 5-6 and all 21 flashcards before test day.',
      ],
      sectionIds: [chapters[4].sections[2].id, chapters[5].sections[1].id, chapters[5].sections[2].id, chapters[6].sections[1].id],
    },
  ];

  // 9. Spaced Review Plans (7 — 1 per unit)
  const spacedReviewPlans = PHYSICS_2_UNITS.map((u, idx) => ({
    id: `ap-phys2-spaced-${String(idx + 1).padStart(2, '0')}`,
    domainId: u.id,
    chapterId: chId(u.chapterIndex),
    title: `Spaced Retention Cadence: Unit ${u.unitNumber} (${u.shortLabel})`,
    intervalsDays: [1, 3, 7, 14, 30],
    flashcardIds: flashcards.filter((fc) => fc.domainId === u.id).map((fc) => fc.id),
    checkpointNote: `Re-test core equations, sign rules, and proportional reasoning for ${u.shortLabel} at expanding intervals.`,
  }));

  // 10. Unit Review Routes (7 — 1 per unit)
  const unitReviewRoutes = PHYSICS_2_UNITS.map((u, idx) => ({
    id: `ap-phys2-unit-route-${String(idx + 1).padStart(2, '0')}`,
    domainId: u.id,
    chapterId: chId(u.chapterIndex),
    title: `Unit ${u.unitNumber} Complete Review: ${u.shortLabel}`,
    sectionIds: chapters[idx].sections.map((s) => s.id),
    itemIds: items.filter((it) => it.domainId === u.id).map((it) => it.id),
    officialWeightRange: `${u.officialWeightMin}%-${u.officialWeightMax}%`,
  }));

  // 11. Review Ladders (3 progressive tiers)
  const reviewLadders = [
    {
      id: 'ap-phys2-ladder-01',
      title: 'Tier 1: Energy & Field Foundations (Units 9-10)',
      description: 'Lock in kinetic theory, PV diagrams, First Law ledgers, vector E vs. scalar V, and connected vs. isolated capacitor constraints.',
      chapterIds: [chId(1), chId(2)],
      workshopIds: [constructedResponseWorkshops[0].id],
    },
    {
      id: 'ap-phys2-ladder-02',
      title: 'Tier 2: Circuits, Magnetism & Electromagnetic Induction (Units 11-12)',
      description: 'Master DC power comparisons, Kirchhoff conservation, RC boundary snapshots, Lorentz motion, and Faraday-Lenz induction.',
      chapterIds: [chId(3), chId(4)],
      workshopIds: [constructedResponseWorkshops[1].id],
    },
    {
      id: 'ap-phys2-ladder-03',
      title: 'Tier 3: Optics, Revised Waves/Sound & Modern Physics Mastery (Units 13-15)',
      description: 'Synthesize mirrors/lenses, Snell/TIR, mechanical & sound waves, interference/thin films, photoelectric effect, and nuclear decay.',
      chapterIds: [chId(5), chId(6), chId(7)],
      workshopIds: [constructedResponseWorkshops[2].id, constructedResponseWorkshops[3].id],
    },
  ];

  // 12. Practice Forms (3 full-length 40-MCQ revised Fall 2024 AP Physics 2 simulations)
  const pickBalancedForm = (offset) => {
    const picked = [];
    const seen = new Set();
    for (let i = 0; picked.length < 40 && i < items.length * 2; i += 1) {
      const id = items[(offset + i * 5) % items.length].id;
      if (!seen.has(id)) {
        seen.add(id);
        picked.push(id);
      }
    }
    return picked;
  };

  const practiceForms = [
    {
      id: 'ap-phys2-form-a',
      title: 'Practice Form A: Balanced Revised AP Physics 2 40-MCQ Simulation',
      description: '40 original single-choice items sampling all 7 revised CED units (Units 9-15) under the 80-minute Fall 2024 MCQ format.',
      estimatedMinutes: 80,
      itemIds: pickBalancedForm(0),
    },
    {
      id: 'ap-phys2-form-b',
      title: 'Practice Form B: Quantitative & Representation Translation 40-MCQ Simulation',
      description: '40 original single-choice items emphasizing PV graphs, field/potential maps, RC circuits, optics, standing waves, and modern physics.',
      estimatedMinutes: 80,
      itemIds: pickBalancedForm(1),
    },
    {
      id: 'ap-phys2-form-c',
      title: 'Practice Form C: Comprehensive 7-Unit Synthesis & Lab Reasoning 40-MCQ',
      description: '40 original single-choice items integrating experimental design, proportional reasoning, and cross-unit physical argumentation.',
      estimatedMinutes: 80,
      itemIds: pickBalancedForm(2),
    },
  ];

  return {
    quickReference,
    glossary,
    misconceptionRemediationPlaybooks,
    constructedResponseWorkshops,
    flashcards,
    memoryAids,
    topicDiagnosticRoutes,
    studySessionPlans,
    spacedReviewPlans,
    unitReviewRoutes,
    reviewLadders,
    practiceForms,
  };
}

module.exports = { buildPhysics2StudyLayers };
