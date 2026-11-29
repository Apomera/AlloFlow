#!/usr/bin/env node
'use strict';

// Study layers for the AP Physics C: Electricity and Magnetism Native Learning Library (Revised Fall 2024/2025/2026 6-Unit CED, Units 8-13):
// 6 quickReference cards, 24 glossary terms, 6 misconceptionRemediationPlaybooks,
// 4 unscored revised-format FRQ workshops (MR, TBR, LAB, QQT),
// 18 flashcards (all back >= 80c), 6 memoryAids, 18 topicDiagnosticRoutes,
// 9 studySessionPlans, 6 spacedReviewPlans, 6 unitReviewRoutes, 3 reviewLadders, 3 practiceForms.

const { PHYS_C_EM_UNITS, unitReferences } = require('./ap_physics_c_em_blueprint.cjs');

function chId(unitNum) {
  return `ap-physc-em-ch-${String(unitNum).padStart(2, '0')}`;
}

function unitId(unitNum) {
  return PHYS_C_EM_UNITS[unitNum - 8].id;
}

function buildPhysCEmStudyLayers(chapters, items) {
  // 1. Quick Reference Cards (6 — 1 per unit)
  const quickReference = [
    {
      id: 'ap-physc-em-qr-01',
      domainId: unitId(8),
      chapterId: chId(8),
      title: 'Unit 8 Quick Reference: Coulomb, Continuous Charge Integrals & Gauss Law',
      formulas: [
        'Coulomb & Field: F = k |q_1 q_2| / r^2; E = (1 / (4 pi eps_0)) int (dq / r^2) r_hat.',
        'Ring & Disk on Axis: E_ring = k Q z / (z^2 + R^2)^(3/2) (max at R/sqrt(2)); E_disk = (sigma/(2 eps_0))(1 - z/sqrt(z^2+R^2)).',
        'Gauss Law: Phi_E = oint E dot dA = Q_enc / eps_0.',
        'Uniform Insulating Sphere: E(r < R) = rho r / (3 eps_0) = k Q r / R^3; E(r > R) = k Q / r^2.',
        'Infinite Line & Plane: E_line = lambda / (2 pi eps_0 r); E_plane = sigma / (2 eps_0) (between +-sigma: sigma / eps_0).',
      ],
      decisionRules: [
        'Integrate Q_enc(r) explicitly via 4 pi r^2 dr or 2 pi r L dr whenever charge density rho(r) is non-uniform.',
        'Run a far-field limit check (r >> L): every finite charge body must reduce to point-charge E = k Q_total / r^2.',
        'Check E(r) continuity at boundary r = R unless an explicit surface charge sheet sigma sits on the boundary.',
      ],
      references: unitReferences(8),
    },
    {
      id: 'ap-physc-em-qr-02',
      domainId: unitId(9),
      chapterId: chId(9),
      title: 'Unit 9 Quick Reference: Electric Potential, Gradients & Energy Conservation',
      formulas: [
        'System Potential Energy: U_sys = sum_{i < j} k q_i q_j / r_{ij} (N(N-1)/2 unique pairs).',
        'Line Integral & Gradient: V(b) - V(a) = -int_a^b E dot dr; E_x = -dV/dx, E_y = -dV/dy, E_z = -dV/dz.',
        'Continuous Scalar V: V_ring(z) = k Q / sqrt(z^2 + R^2); coaxial Delta V = (lambda / (2 pi eps_0)) ln(b / a).',
        'Uniform Insulating Sphere Interior: V(r < R) = (k Q / (2 R))(3 - r^2 / R^2) -> V(0) = 1.5 V(R).',
        'Energy Conservation: K_i + q V_i = K_f + q V_f; mutual two-charge recoil splits K_1 / K_2 = m_2 / m_1.',
      ],
      decisionRules: [
        'NEVER equate E = 0 with V = 0; electric field is the negative spatial SLOPE of potential V.',
        'Positive charges accelerate spontaneously toward LOWER V; negative electrons accelerate toward HIGHER V.',
        'For infinite lines/cylinders, define Delta V between finite radii a and b (V(infinity) diverges logarithmically).',
      ],
      references: unitReferences(9),
    },
    {
      id: 'ap-physc-em-qr-03',
      domainId: unitId(10),
      chapterId: chId(10),
      title: 'Unit 10 Quick Reference: Conductors, Geometric Capacitance & Dielectrics',
      formulas: [
        'Conductors in Equilibrium: E_inside = 0; V = const; surface field E_surf = sigma / eps_0.',
        'Connected Spheres (V_1 = V_2): Q_1 / Q_2 = R_1 / R_2; surface field ratio E_1 / E_2 = R_2 / R_1.',
        'Geometric C: Planar eps_0 A / d; Cylindrical 2 pi eps_0 L / ln(b/a); Spherical 4 pi eps_0 a b / (b - a).',
        'Energy & Density: U_C = (1/2) C V^2 = Q^2 / (2 C) = (1/2) Q V; field energy density u_E = (1/2) eps_0 E^2.',
        'Dielectrics (C = kappa C_0): Battery connected (V fixed) -> U = kappa U_0; Isolated (Q fixed) -> U = U_0 / kappa.',
      ],
      decisionRules: [
        'Circle the fixed variable FIRST before evaluating dielectric insertion: V fixed uses (1/2) C V^2; Q fixed uses Q^2 / (2 C).',
        'Charge sharing between capacitors conserves Q_total, NEVER total electrostatic energy U.',
        'Split partial dielectrics side-by-side into parallel capacitors and stacked layers into series capacitors.',
      ],
      references: unitReferences(10),
    },
    {
      id: 'ap-physc-em-qr-04',
      domainId: unitId(11),
      chapterId: chId(11),
      title: 'Unit 11 Quick Reference: J(r), Non-Uniform R, Kirchhoff & RC ODEs',
      formulas: [
        'Microscopic Conduction: I = int J dot dA; J = n q v_d; E = rho J.',
        'Non-Uniform Resistance: R = int rho dx / A(x); Cone R = rho L / (pi r_1 r_2); Radial Coax R = (rho / (2 pi L)) ln(b / a).',
        'Real Battery & Power: V_term = emf - I r; P_load = emf^2 R / (R + r)^2 peaks at R = r with P_max = emf^2 / (4 r).',
        'RC Charging (q(0) = 0): q(t) = C emf (1 - e^(-t / (R C))); i(t) = (emf / R) e^(-t / (R C)); tau = R C.',
        'RC Charging Energy: W_battery = C emf^2 = U_C ((1/2) C emf^2) + Q_heat ((1/2) C emf^2) independent of R.',
      ],
      decisionRules: [
        'Uncharged capacitor acts as an ideal WIRE at t = 0+ and an ideal OPEN gap at steady state t -> infinity.',
        'Capacitor voltage V_C MUST stay continuous across switching instants; current i CAN jump instantaneously.',
        'For multi-resistor RC discharge, find the Thevenin equivalent resistance R_th across the capacitor terminals to get tau = R_th C.',
      ],
      references: unitReferences(11),
    },
    {
      id: 'ap-physc-em-qr-05',
      domainId: unitId(12),
      chapterId: chId(12),
      title: 'Unit 12 Quick Reference: Lorentz Force, Biot-Savart & Ampere Law',
      formulas: [
        'Lorentz & Cyclotron: F = q(E + v x B); r = m v / (|q| B); T = 2 pi m / (|q| B); velocity selector v = E / B.',
        'Current Force & Torque: F = int I dl x B; loop dipole mu = N I A; tau = mu x B; Hall V_H = I B / (n |q| t).',
        'Biot-Savart: dB = (mu_0 / (4 pi)) (I dl x r_hat) / r^2; arc B = (mu_0 I / (2 R))(phi / (2 pi)); loop axis B = mu_0 I R^2 / (2 (z^2 + R^2)^(3/2)).',
        'Parallel Conductors: F / L = mu_0 I_1 I_2 / (2 pi d) (parallel ATTRACT, antiparallel REPEL).',
        'Ampere Law: oint B dot dl = mu_0 I_enc; Solenoid B = mu_0 n I; Toroid B = mu_0 N I / (2 pi r); Sheet B = mu_0 K / 2.',
      ],
      decisionRules: [
        'Static magnetic fields do ZERO work and leave kinetic energy and cyclotron period T strictly unchanged.',
        'Straight radial wire segments aimed at the target point give dl x r_hat = 0 (zero Biot-Savart contribution).',
        'Inside thick wires with non-uniform J(r), integrate I_enc(r) = int_0^r J(u) 2 pi u du before dividing by 2 pi r.',
      ],
      references: unitReferences(12),
    },
    {
      id: 'ap-physc-em-qr-06',
      domainId: unitId(13),
      chapterId: chId(13),
      title: 'Unit 13 Quick Reference: Faraday Induction, LR/LC Circuits & Maxwell',
      formulas: [
        'Flux & Faraday Law: Phi_B = int B dot dA; emf = -N dPhi_B / dt; wire-beside-loop Phi_B = (mu_0 I w / (2 pi)) ln((a+b)/a).',
        'Motional EMF & Braking: emf = B L v; rotating rod (1/2) B omega L^2; falling bar v_t = m g R / (B^2 L^2); tau = m R / (B^2 L^2).',
        'Induced E & Inductance: oint E dot dl = -dPhi_B / dt; solenoid L = mu_0 N^2 A / l; U_L = (1/2) L I^2; u_B = B^2 / (2 mu_0).',
        'LR Transients: i(t) = (emf / R)(1 - e^(-t / tau)) with tau = L / R; V_L(t) = emf e^(-t / tau).',
        'LC & Maxwell: omega = 1 / sqrt(L C); T = 2 pi sqrt(L C); I_d = eps_0 dPhi_E / dt; c = 1 / sqrt(mu_0 eps_0).',
      ],
      decisionRules: [
        'Lenz law opposes the CHANGE in magnetic flux (reinforces B when B shrinks, opposes B when B grows).',
        'Unenergized inductor acts as an OPEN switch at t = 0+ and an ideal WIRE at t -> infinity; current I_L cannot jump.',
        'Larger resistance R SHORTENS LR time constant tau = L / R while LENGTHENING RC time constant tau = R C.',
      ],
      references: unitReferences(13),
    },
  ];

  // 2. Glossary (24 terms — 4 per unit)
  const glossarySpecs = [
    [8, 'Electric Flux (Phi_E)', 'Surface integral oint E dot dA measuring electric field lines piercing a closed surface, fixed strictly by Q_enc / eps_0.'],
    [8, 'Gauss Law', 'Fundamental Maxwell equation oint E dot dA = Q_enc / eps_0 yielding exact E(r) for spherical, cylindrical, and planar charge symmetries.'],
    [8, 'Volume Charge Density rho(r)', 'Local charge per unit volume (C/m^3) integrated over dV = 4 pi r^2 dr or 2 pi r L dr to evaluate enclosed charge Q_enc(r).'],
    [8, 'Far-Field Point-Charge Limit', 'Asymptotic sanity check requiring the electric field of any finite charged body at r >> size to collapse to k Q_total / r^2.'],
    [9, 'Electric Potential Gradient', 'Vector identity E = -grad V (E_x = -dV/dx) stating electric field points perpendicular to equipotentials strictly from high toward low V.'],
    [9, 'Pairwise Electrostatic Energy', 'Total assembly work U_sys = sum_{i<j} k q_i q_j / r_{ij} summing every distinct unordered charge pair without double counting.'],
    [9, 'Equipotential Surface', 'Locus of points sharing identical scalar electric potential V across which moving any test charge requires zero net electrostatic work.'],
    [9, 'Distance of Closest Approach', 'Minimum separation r_min where an incoming charged projectile converts 100% of its initial kinetic energy into repulsive potential energy.'],
    [10, 'Faraday Cavity Shielding', 'Electrostatic equilibrium effect where mobile conductor charges induce -q on an inner cavity wall so E = 0 inside the conducting metal.'],
    [10, 'Geometric Capacitance (C)', 'Geometry-fixed charge-to-voltage ratio C = Q / Delta V determined solely by conductor dimensions and dielectric constant kappa.'],
    [10, 'Dielectric Constant (kappa)', 'Dimensionless factor by which an insulating polarization medium multiplies capacitance (C = kappa C_0) and reduces field at fixed charge.'],
    [10, 'Electric Field Energy Density', 'Volumetric energy stored per cubic meter of electric field given by u_E = (1/2) eps_0 E^2 (or (1/2) kappa eps_0 E^2 inside a dielectric).'],
    [11, 'Current Density (J)', 'Vector current per unit cross-sectional area (A/m^2) integrated via I = int J dot dA and tied locally to electric field by E = rho J.'],
    [11, 'Maximum Power Transfer', 'Calculus optimization result showing a real battery (emf, r) delivers maximum load power emf^2 / (4 r) strictly when load R = r.'],
    [11, 'RC Time Constant (tau = R C)', 'Characteristic exponential timescale governing charging/discharging of a capacitor through Thevenin equivalent resistance R.'],
    [11, 'Capacitor Boundary Dual', 'Circuit rule treating an uncharged capacitor as a zero-resistance short at t = 0+ and an open circuit at steady state t -> infinity.'],
    [12, 'Lorentz Force', 'Total electromagnetic force F = q(E + v x B) whose magnetic component acts strictly perpendicular to velocity and performs zero work.'],
    [12, 'Cyclotron Period', 'Speed-independent circular orbit period T = 2 pi m / (|q| B) of a charged particle moving perpendicular to a uniform magnetic field.'],
    [12, 'Biot-Savart Law', 'Integral law dB = (mu_0 / (4 pi)) (I dl x r_hat) / r^2 computing exact magnetic field contributions from arbitrary current-carrying paths.'],
    [12, 'Ampere Law', 'Circulation law oint B dot dl = mu_0 I_enc yielding exact B(r) for symmetric wires, coaxial cables, solenoids, toroids, and sheets.'],
    [13, 'Faraday-Lenz Law', 'Induction law emf = -N dPhi_B / dt relating induced electromotive force to the negative time rate of change of enclosed magnetic flux.'],
    [13, 'Induced Electric Field', 'Non-conservative circular electric field driven by changing magnetic flux via oint E dot dl = -dPhi_B / dt even in empty space.'],
    [13, 'Self-Inductance (L)', 'Geometric flux-per-ampere ratio L = N Phi_B / I opposing current changes via emf_L = -L di/dt and storing magnetic energy (1/2) L I^2.'],
    [13, 'Maxwell Displacement Current', 'Time-varying electric flux term I_d = eps_0 dPhi_E / dt added to Ampere law to preserve continuity across charging capacitor gaps.'],
  ];

  const glossary = glossarySpecs.map(([unit, term, definition], idx) => ({
    id: `ap-physc-em-gloss-${String(idx + 1).padStart(2, '0')}`,
    domainId: unitId(unit),
    chapterId: chId(unit),
    term,
    definition,
    references: unitReferences(unit),
  }));

  // 3. Misconception Remediation Playbooks (6)
  const misconceptionRemediationPlaybooks = [
    {
      id: 'ap-physc-em-pb-01',
      domainId: unitId(8),
      chapterId: chId(8),
      title: 'Integrating Non-Uniform Q_enc(r) in Gauss Law & Avoiding Scalar Field Sums',
      targetMisconception: 'Multiplying radially varying rho(r) by total volume (4/3) pi r^3 or applying Gauss law to non-symmetric point-charge geometries.',
      stages: [
        { stage: 1, title: 'Screen Symmetry First', instruction: 'Confirm spherical, cylindrical, or planar symmetry before pulling E outside oint E dot dA; otherwise use direct Biot-style dq integration.' },
        { stage: 2, title: 'Integrate Differential Shells', instruction: 'Write Q_enc(r) = int_0^r rho(u) 4 pi u^2 du (sphere) or int_0^r rho(u) 2 pi u L du (cylinder) whenever rho depends on r.' },
        { stage: 3, title: 'Verify r = R Continuity & Far Limit', instruction: 'Check that E_in(R) matches E_out(R) when no surface sheet exists and that r >> R collapses to k Q_total / r^2.' },
      ],
      references: unitReferences(8),
    },
    {
      id: 'ap-physc-em-pb-02',
      domainId: unitId(9),
      chapterId: chId(9),
      title: 'Separating Zero Field from Zero Potential & Enforcing E = -dV/dr Signs',
      targetMisconception: 'Equating E = 0 with V = 0, setting V constant inside an insulating sphere, or dropping the minus sign in E_x = -dV/dx.',
      stages: [
        { stage: 1, title: 'Distinguish Slope from Value', instruction: 'Treat E as the negative spatial slope of V: midpoint of (+q, +q) has E = 0, V > 0; midpoint of (+q, -q) has V = 0, E != 0.' },
        { stage: 2, title: 'Integrate Inward from Surface', instruction: 'Inside an insulating sphere where E != 0, integrate V(r) = V(R) - int_R^r E(u) du to capture the extra interior rise V(0) = 1.5 V(R).' },
        { stage: 3, title: 'Track Charge Sign on Acceleration', instruction: 'Always check sign of q in Delta K = -q Delta V: positive q speeds up toward lower V, electrons speed up toward higher V.' },
      ],
      references: unitReferences(9),
    },
    {
      id: 'ap-physc-em-pb-03',
      domainId: unitId(10),
      chapterId: chId(10),
      title: 'Mastering Conductor Sharing (E ~ 1/R) & Battery-Connected vs. Isolated Dielectrics',
      targetMisconception: 'Assuming larger connected spheres have stronger surface E or claiming dielectric insertion always raises stored capacitor energy U.',
      stages: [
        { stage: 1, title: 'Equate Potential on Connected Conductors', instruction: 'Write V_1 = V_2 -> Q_1/R_1 = Q_2/R_2, then immediately compute E = V / R to prove smaller radius carries STRONGER surface field.' },
        { stage: 2, title: 'Lock Fixed Variable for Dielectrics', instruction: 'Identify whether battery stays connected (V fixed -> U = (1/2) C V^2 rises by kappa) or disconnected (Q fixed -> U = Q^2/(2C) drops by 1/kappa).' },
        { stage: 3, title: 'Decompose Composite Slabs', instruction: 'Split side-by-side area fractions into parallel C_1 + C_2 and stacked thickness layers into series 1/(1/C_1 + 1/C_2).' },
      ],
      references: unitReferences(10),
    },
    {
      id: 'ap-physc-em-pb-04',
      domainId: unitId(11),
      chapterId: chId(11),
      title: 'Pinning RC Boundary Conditions (t = 0+ vs. t -> inf) & Thevenin Time Constants',
      targetMisconception: 'Setting steady-state capacitor voltage equal to battery emf in voltage dividers or assuming larger R reduces total charging Joule heat.',
      stages: [
        { stage: 1, title: 'Evaluate t = 0+ and t -> inf First', instruction: 'Replace uncharged C with an ideal wire at t = 0+ and an open gap at t -> infinity to lock exact initial current and final V_C.' },
        { stage: 2, title: 'Compute Thevenin R_th Across C', instruction: 'Short ideal batteries and compute equivalent resistance seen between the capacitor terminals to lock exact tau = R_th C.' },
        { stage: 3, title: 'Enforce 50/50 Charging Energy Balance', instruction: 'Verify that ideal-battery charging always stores (1/2) C V^2 and dissipates (1/2) C V^2 in R independent of R.' },
      ],
      references: unitReferences(11),
    },
    {
      id: 'ap-physc-em-pb-05',
      domainId: unitId(12),
      chapterId: chId(12),
      title: 'Fixing Magnetic Work, Parallel-Wire Attraction & Non-Uniform Ampere I_enc(r)',
      targetMisconception: 'Assuming parallel currents repel similar to same-sign charges, claiming static B increases particle speed, or dropping radial J(r) integrals.',
      stages: [
        { stage: 1, title: 'Audit Work and Cross-Product Polarity', instruction: 'Confirm F_B = q v x B is always perpendicular to v (zero work, constant speed, speed-independent cyclotron period T).' },
        { stage: 2, title: 'Zero Out Radial Biot-Savart Leads', instruction: 'Discard every straight wire segment collinear with the target point (dl x r_hat = 0) before summing arc and loop fields.' },
        { stage: 3, title: 'Integrate Cylindrical I_enc(r)', instruction: 'For J(r) wires, evaluate I_enc(r) = int_0^r J(u) 2 pi u du explicitly and verify B(r) continuity at r = R.' },
      ],
      references: unitReferences(12),
    },
    {
      id: 'ap-physc-em-pb-06',
      domainId: unitId(13),
      chapterId: chId(13),
      title: 'Distinguishing Lenz Flux-Change Opposition, Induced E Outside Solenoids & LR Duals',
      targetMisconception: 'Assuming E = 0 outside a ramping solenoid, treating inductors as shorts at t = 0+, or writing tau = R L for LR circuits.',
      stages: [
        { stage: 1, title: 'Separate B Direction from dPhi_B/dt Sign', instruction: 'Determine whether flux is INCREASING (oppose B) or DECREASING (reinforce B) before applying the right-hand rule for induced current.' },
        { stage: 2, title: 'Keep Enclosed Flux Inside Solenoid R', instruction: 'For r > R outside a ramping solenoid, enclosed flux pi R^2 B(t) is nonzero, producing circular E(r) = (R^2/(2r))|dB/dt| != 0.' },
        { stage: 3, title: 'Apply Capacitor/Inductor Duality', instruction: 'Lock inductor limits (OPEN at t = 0+, WIRE at t -> inf, tau = L / R) opposite to capacitor limits (WIRE at 0+, OPEN at inf, tau = R C).' },
      ],
      references: unitReferences(13),
    },
  ];

  // 4. Four Unscored Revised-Format FRQ Workshops (MR, TBR, LAB, QQT)
  const constructedResponseWorkshops = [
    {
      id: 'ap-physc-em-ws-01',
      domainId: unitId(8),
      chapterId: chId(8),
      title: 'FRQ Workshop 1 (Mathematical Routines): Non-Uniform Insulating Sphere Gauss Law & Potential Integration',
      frqType: 'Mathematical Routines (AP Physics C: E&M Revised FRQ 1 Style)',
      scored: false,
      automatedGrading: false,
      officialPrompt: false,
      prompt: 'A solid insulating sphere of radius R carries radially varying volume charge density rho(r) = A r for 0 <= r <= R (where A is a positive constant), surrounded by a concentric thin neutral conducting shell of inner radius 2R and outer radius 3R. (a) Integrate to find the total charge Q on the insulating sphere in terms of A and R. (b) Apply Gauss law to derive E(r) in all four regions: r < R, R < r < 2R, 2R < r < 3R, and r > 3R, in terms of Q, R, r, and eps_0. (c) State the induced charges on the inner (2R) and outer (3R) surfaces of the conducting shell. (d) Taking V(infinity) = 0, integrate E(r) inward to derive the electric potential V(0) at the exact center of the insulating sphere.',
      taskParts: ['(a) Integrate total charge Q from rho(r) = A r', '(b) Derive piecewise E(r) across all 4 radial zones via Gauss law', '(c) Identify induced conducting-shell surface charges at 2R and 3R', '(d) Integrate piecewise E(r) from infinity to r = 0 for V(0)'],
      planningFrame: [
        'Part (a): Q = int_0^R (A r)(4 pi r^2 dr) = pi A R^4 -> A = Q / (pi R^4).',
        'Part (b): r < R gives Q_enc = Q(r/R)^4 -> E = k Q r^2 / R^4; R < r < 2R gives k Q / r^2; inside conductor 2R < r < 3R gives E = 0; r > 3R gives k Q / r^2.',
        'Part (c)-(d): q(2R) = -Q, q(3R) = +Q; V(0) = int_0^inf E dr = kQ[1/(3R) + (1/R - 1/(2R)) + (1/(3R))] = (7/6) k Q / R.',
      ],
      successCriteria: [
        'Integrates spherical shell volume 4 pi r^2 dr cleanly to obtain Q = pi A R^4 and E(r < R) = k Q r^2 / R^4.',
        'Shows E = 0 inside the conducting wall (2R < r < 3R) and deduces q_inner = -Q and q_outer = +Q via a Gaussian sphere inside the metal.',
        'Splits potential integral across all four zones cleanly (skipping zero-field metal gap) to obtain V(0) = k Q (1/3 + 1/2 + 1/3) / R = (7/6) k Q / R.',
      ],
      sampleOutline: [
        'Total Charge: Q = int_0^R 4 pi A r^3 dr = pi A R^4, so A = Q / (pi R^4) and Q_enc(r) = Q (r / R)^4 for r <= R.',
        'Gauss Law Fields: (1) r < R: E = Q r^2 / (4 pi eps_0 R^4); (2) R < r < 2R: E = Q / (4 pi eps_0 r^2); (3) 2R < r < 3R: E = 0 (conductor); (4) r > 3R: E = Q / (4 pi eps_0 r^2).',
        'Potential at Center: V(0) = int_3R^inf (kQ/r^2)dr + 0 + int_R^2R (kQ/r^2)dr + int_0^R (kQ r^2/R^4)dr = kQ/(3R) + kQ/(2R) + kQ/(3R) = (7/6) k Q / R.',
      ],
      commonPitfalls: [
        'Forgetting that V(3R) = kQ/(3R) stays constant across the conducting wall to r = 2R rather than continuing 1/r^2 integration through the metal.',
        'Integrating rho(r) = A r using (4/3) pi r^3 A r instead of integrating 4 pi r^2 dr.',
        'Evaluating int_0^R (r^2 / R^4) dr as 1/(2R) instead of 1/(3R) by copying the uniform-sphere 1/2 factor.',
      ],
      references: unitReferences(8),
    },
    {
      id: 'ap-physc-em-ws-02',
      domainId: unitId(11),
      chapterId: chId(11),
      title: 'FRQ Workshop 2 (Translation Between Representations): Compound RC vs. LR Circuit Transient Graphs',
      frqType: 'Translation Between Representations (AP Physics C: E&M Revised FRQ 2 Style)',
      scored: false,
      automatedGrading: false,
      officialPrompt: false,
      prompt: 'Circuit A connects an ideal battery of emf V_0 through a switch S and series resistor R_1 to a parallel combination of resistor R_2 and an initially uncharged capacitor C. Circuit B replaces capacitor C with an ideal unenergized inductor L in the exact same parallel position. (a) For BOTH circuits, determine the current through R_1, current through R_2, and voltage across the parallel branch at t = 0+ (immediately after closing S) and as t -> infinity (steady state). (b) Sketch side-by-side graphs of battery current I_1(t) and parallel-branch voltage V_par(t) for Circuit A (RC) and Circuit B (LR) from t = 0 to t >> tau, labeling all exact vertical intercepts and horizontal asymptotes. (c) After steady state is reached in both circuits, switch S is opened. Write the differential equation and exact decay time constant tau_off for each parallel loop.',
      taskParts: ['(a) Evaluate exact t = 0+ and t -> inf limits for both RC and LR circuits', '(b) Sketch aligned I_1(t) and V_par(t) curves with intercepts and asymptotes', '(c) Derive post-opening discharge ODE and tau_off for both loops'],
      planningFrame: [
        'Circuit A (RC): t = 0+ (C short) -> I_1 = V_0/R_1, V_par = 0; t -> inf (C open) -> I_1 = V_0/(R_1+R_2), V_par = V_0 R_2/(R_1+R_2); charging tau_on = (R_1||R_2) C.',
        'Circuit B (LR): t = 0+ (L open) -> I_1 = V_0/(R_1+R_2), V_par = V_0 R_2/(R_1+R_2); t -> inf (L short) -> I_1 = V_0/R_1, V_par = 0; tau_on = L / (R_1||R_2).',
        'Switch Opened: RC discharges through R_2 alone (R_2 dq/dt + q/C = 0, tau_off = R_2 C); LR decays through R_2 alone (L di/dt + i R_2 = 0, tau_off = L / R_2).',
      ],
      successCriteria: [
        'Demonstrates exact RC/LR temporal duality: RC starts at V_0/R_1 and decays to V_0/(R_1+R_2), whereas LR starts at V_0/(R_1+R_2) and rises to V_0/R_1.',
        'Plots smooth exponential asymptotes with exact labeled endpoints and no discontinuities in V_C (Circuit A) or I_L (Circuit B).',
        'Correctly isolates R_2 alone after switch S opens so tau_off(RC) = R_2 C and tau_off(LR) = L / R_2.',
      ],
      sampleOutline: [
        'RC Limits: At t = 0+, uncharged C shorts R_2 so I_1(0+) = V_0/R_1 and V_par(0+) = 0. At steady state, I_C = 0 so I_1(inf) = V_0/(R_1+R_2) and V_par(inf) = V_0 R_2 / (R_1 + R_2).',
        'LR Limits: At t = 0+, inductor L blocks current so I_1(0+) = V_0/(R_1+R_2) and V_par(0+) = V_0 R_2 / (R_1 + R_2). At steady state, L shorts R_2 so I_1(inf) = V_0/R_1 and V_par(inf) = 0.',
        'Switch Opened: R_1 disconnects cleanly; capacitor discharges via R_2 dq/dt + q/C = 0 (tau = R_2 C) while inductor maintains current through R_2 via L di/dt + i R_2 = 0 (tau = L / R_2).',
      ],
      commonPitfalls: [
        'Claiming steady-state voltage across C equals full battery V_0 instead of voltage-divider fraction V_0 R_2 / (R_1 + R_2).',
        'Leaving R_1 inside the decay time constant after switch S physically opens the battery branch.',
        'Swapping open/short t = 0+ behavior between capacitor C and inductor L.',
      ],
      references: unitReferences(11),
    },
    {
      id: 'ap-physc-em-ws-03',
      domainId: unitId(13),
      chapterId: chId(13),
      title: 'FRQ Workshop 3 (Experimental Design & Analysis): Linearizing RC Discharge & Solenoid Self-Inductance',
      frqType: 'Experimental Design and Analysis (AP Physics C: E&M Revised FRQ 3 Style)',
      scored: false,
      automatedGrading: false,
      officialPrompt: false,
      prompt: 'You are given a sealed unknown capacitor C, a known precision resistor R = 10.0 kOhm, a 12 V DC power supply, a single-pole double-throw switch, a high-impedance digital voltmeter, and a stopwatch (or digital voltage logger). (a) Design a repeatable experimental procedure to measure capacitor voltage V(t) during discharge over at least 3 time constants without drawing significant voltmeter current. (b) Linearize the exponential decay equation V(t) = V_0 e^(-t / (R C)) so you can extract BOTH initial voltage V_0 and unknown capacitance C directly from the vertical intercept and slope of one straight-line graph. (c) Explain how a systematic nonzero voltmeter internal resistance R_V placed in parallel with R biases the measured apparent capacitance C_meas (higher or lower than true C) and prove your answer algebraically.',
      taskParts: ['(a) Design discharge measurement protocol across >= 3 tau', '(b) Linearize ln(V(t)) vs. t to extract V_0 and C from intercept and slope', '(c) Quantify parallel voltmeter loading bias on measured capacitance C_meas'],
      planningFrame: [
        'Part (a): Charge C fully to V_0 via switch position 1, flip to position 2 to discharge through R = 10 kOhm, record V(t) at regular intervals across >= 3 tau, repeat 3 trials and average.',
        'Part (b): Take natural log: ln(V(t)) = ln(V_0) - (1 / (R C)) t; plot y = ln(V) vs. x = t -> slope m = -1 / (R C) so C = -1 / (R m), y-intercept b = ln(V_0) so V_0 = e^b.',
        'Part (c): Finite voltmeter resistance R_V sits in PARALLEL with R, lowering R_eff = R R_V / (R + R_V) < R, shortening tau_true = R_eff C -> steeper |m| = 1/(R_eff C) -> dividing by nominal R yields C_meas = C (R_eff / R) < C (UNDERESTIMATES true C!).',
      ],
      successCriteria: [
        'Specifies full charging before flipping switch to discharge and collects multi-point V(t) data spanning at least 3 time constants.',
        'Correctly linearizes to ln(V) = ln(V_0) - t / (R C), extracting C = -1 / (R * slope) with proper units (farads).',
        'Proves that parallel voltmeter leakage R_V decreases effective resistance R_eff, steepens decay slope |m|, and causes C_meas to UNDERESTIMATE true capacitance C.',
      ],
      sampleOutline: [
        'Procedure: Fully charge C to 12 V, flip SPDT switch to disconnect supply and discharge through R = 10.0 kOhm, log V(t) every 0.5 s until V drops below 0.6 V (~3 tau), and average three repeated discharges.',
        'Linearization: Taking natural logarithms of V(t) = V_0 e^(-t / (R C)) gives ln(V) = -(1 / (R C)) t + ln(V_0). Plotting ln(V) versus t gives straight-line slope m = -1 / (R C), so C = -1 / (R m), and y-intercept ln(V_0).',
        'Loading Error: A non-ideal voltmeter with finite R_V in parallel lowers R_eff = R R_V / (R + R_V) < R, making the capacitor discharge FASTER (larger |m| = 1 / (R_eff C)). Computing C_meas = 1 / (R |m|) = (R_eff / R) C strictly underestimates true C.',
      ],
      commonPitfalls: [
        'Plotting V(t) vs. t directly and taking an average linear slope across an exponential curve.',
        'Using base-10 log10(V) without multiplying by ln(10) = 2.303 when extracting R C.',
        'Claiming parallel voltmeter resistance R_V increases total discharge resistance instead of lowering R_eff.',
      ],
      references: unitReferences(13),
    },
    {
      id: 'ap-physc-em-ws-04',
      domainId: unitId(13),
      chapterId: chId(13),
      title: 'FRQ Workshop 4 (Qualitative/Quantitative Translation): Falling Rail Bar ODE & Induced Solenoid E-Field',
      frqType: 'Qualitative/Quantitative Translation (AP Physics C: E&M Revised FRQ 4 Style)',
      scored: false,
      automatedGrading: false,
      officialPrompt: false,
      prompt: 'A conducting bar of mass m, length L, and resistance R slides without friction down two vertical zero-resistance rails connected at the top by an ideal wire, immersed in a uniform horizontal magnetic field B pointing into the page. (a) Using Lenz law and the right-hand rule, explain qualitatively the direction of induced current in the bar and why the bar acceleration decreases monotonically from g toward zero. (b) Write the differential equation for downward speed v(t), derive terminal speed v_t, and separate variables to derive v(t) starting from rest at t = 0. (c) Show quantitatively that at terminal speed v_t, the rate of gravitational potential energy loss equals the rate of Joule thermal dissipation in the bar, and explain what happens to v_t if magnetic field B is doubled.',
      taskParts: ['(a) Justify induced current direction and monotonic acceleration decay via Lenz law', '(b) Derive ODE m dv/dt = mg - (B^2 L^2 / R) v, v_t, and explicit v(t)', '(c) Prove mechanical-to-thermal power balance at v_t and evaluate B -> 2B scaling'],
      planningFrame: [
        'Part (a): Downward motion enlarges enclosed loop area into page -> increasing flux into page -> Lenz drives counterclockwise current (left-to-right across bar) -> F_B = I L x B points UPWARD, growing linearly with v until balancing mg.',
        'Part (b): emf = B L v -> I = B L v / R -> m dv/dt = m g - (B^2 L^2 / R) v -> v_t = m g R / (B^2 L^2), tau = m R / (B^2 L^2), v(t) = v_t (1 - e^(-t / tau)).',
        'Part (c): At v_t, P_grav = m g v_t = m^2 g^2 R / (B^2 L^2) equals P_elec = I^2 R = (B L v_t)^2 / R = m^2 g^2 R / (B^2 L^2); doubling B reduces v_t to ONE-FOURTH (v_t ~ 1/B^2)!',
      ],
      successCriteria: [
        'Correctly links expanding flux into page -> CCW loop current (rightward in bar) -> upward magnetic force F_B = B^2 L^2 v / R.',
        'Separates variables cleanly to obtain v(t) = (m g R / (B^2 L^2))(1 - e^(-B^2 L^2 t / (m R))) matching v(0) = 0 and a(0) = g.',
        'Proves exact power equality P_grav = P_Joule at v_t and identifies quadratic 1/4 reduction when B doubles.',
      ],
      sampleOutline: [
        'Lenz Analysis: As the bar drops, magnetic flux into the page grows; induced current flows counterclockwise (rightward through the bar) creating an opposing outward flux and an upward braking force F_B = I L B = (B^2 L^2 / R) v that grows until F_B = m g.',
        'ODE Solution: Writing m dv/dt = m g - (B^2 L^2 / R) v yields v_t = m g R / (B^2 L^2) and tau = m R / (B^2 L^2); separating dv / (v_t - v) = dt / tau and integrating from 0 gives v(t) = v_t (1 - e^(-t / tau)).',
        'Energy Balance & Scaling: At terminal speed, kinetic energy is constant, so P_grav = m g v_t = (B^2 L^2 v_t / R) v_t = (B L v_t)^2 / R = I^2 R. Doubling B quadruples the denominator B^2, cutting v_t to 1/4 its original value.',
      ],
      commonPitfalls: [
        'Forgetting one factor of B L (writing F_B = B L v / R instead of B^2 L^2 v / R) and concluding v_t scales as 1/B instead of 1/B^2.',
        'Saying induced current reverses when the bar reaches terminal speed (flux continues growing steadily at v_t, maintaining constant nonzero current I = m g / (B L)!).',
        'Dropping the negative sign inside ln(v_t - v) during variable separation.',
      ],
      references: unitReferences(13),
    },
  ];

  // 5. Flashcards (18 — 3 per unit, every back >= 85 chars!)
  const flashcardSpecs = [
    [8, 'Where does the electric field peak along the central axis of a uniformly charged thin ring of radius R and total charge +Q?', 'Differentiating E_z = k Q z / (z^2 + R^2)^(3/2) sets dE_z/dz = 0 at z = +-R / sqrt(2), whereas right at the center z = 0 opposite ring elements cancel to E = 0.'],
    [8, 'How do you compute the interior electric field E(r < R) of a solid insulating sphere with radially varying charge density rho(r) = A r?', 'Integrate spherical shells Q_enc(r) = int_0^r A u (4 pi u^2 du) = pi A r^4 and apply Gauss law E(4 pi r^2) = Q_enc / eps_0 to obtain E(r) = A r^2 / (4 eps_0).'],
    [8, 'What does the electric field of a uniformly charged disk of radius R reduce to in the near-field (z << R) and far-field (z >> R) limits?', 'For z << R the disk acts like an infinite sheet with uniform E = sigma / (2 eps_0); for z >> R binomial expansion collapses it cleanly to point-charge E = k Q / z^2.'],
    [9, 'How does electric potential V(0) at the center of a uniformly charged solid insulating sphere compare to its surface potential V(R)?', 'Integrating E(r) = k Q r / R^3 inward from r = R to r = 0 adds (1/2) k Q / R onto V(R) = k Q / R, giving V(0) = (3/2) k Q / R = 1.5 V(R).'],
    [9, 'Why can electric field E be zero where electric potential V is nonzero (and vice versa)?', 'Electric field is the negative spatial gradient (slope) E = -grad V, not the value of V: midway between (+q, +q) E = 0 while V > 0; midway between (+q, -q) V = 0 while E != 0.'],
    [9, 'How does kinetic energy split when two free point charges of masses m_1 and m_2 repel from rest to infinite separation?', 'Zero net external force conserves p = 0 (equal momentum magnitudes p_1 = p_2), so K = p^2 / (2 m) splits initial potential energy inversely with mass: K_1 / K_2 = m_2 / m_1.'],
    [10, 'When two distant conducting spheres of radii R_1 and R_2 are connected by a thin wire, how do their final charges and surface fields compare?', 'Equating potentials k Q_1 / R_1 = k Q_2 / R_2 gives Q_1 / Q_2 = R_1 / R_2 (larger sphere holds more charge), while surface field E = V / R scales inversely: E_1 / E_2 = R_2 / R_1.'],
    [10, 'What are the exact geometric capacitance formulas for coaxial cylindrical shells (radii a < b, length L) and concentric spherical shells (radii a < b)?', 'Integrating Gauss-law E between conductors yields cylindrical C = 2 pi eps_0 L / ln(b / a) and concentric spherical C = 4 pi eps_0 a b / (b - a).'],
    [10, 'How does inserting a dielectric slab (kappa > 1) change stored capacitor energy U when the battery stays connected versus when the capacitor is isolated?', 'With battery connected (V fixed), U = (1/2) C V^2 INCREASES to kappa U_0; when isolated (Q fixed), U = Q^2 / (2 C) DECREASES to U_0 / kappa as the field pulls the slab inward.'],
    [11, 'How do you find the total current I in a cylindrical wire of radius R carrying non-uniform axial current density J(r) = J_0 (r / R)?', 'Integrate over concentric annular rings dA = 2 pi r dr from 0 to R: I = int_0^R J_0 (r / R)(2 pi r dr) = (2/3) pi R^2 J_0 rather than multiplying J_0 by pi R^2.'],
    [11, 'What load resistance R maximizes power delivered by a real battery (emf, internal resistance r), and what is the efficiency at that operating point?', 'Setting d/dR [emf^2 R / (R + r)^2] = 0 yields R = r, delivering peak load power P_max = emf^2 / (4 r) while dissipating an equal 50% inside internal resistance r.'],
    [11, 'How much thermal energy is dissipated in resistor R while charging an uncharged capacitor C from 0 to V_0 using an ideal constant-voltage battery?', 'Integrating int_0^inf i(t)^2 R dt yields exactly (1/2) C V_0^2—equal to the energy stored on C and strictly independent of resistance R for any finite R > 0.'],
    [12, 'Why does doubling the speed of a charged particle entering a uniform perpendicular magnetic field leave its circular cyclotron period T unchanged?', 'Doubling speed doubles orbit radius r = m v / (|q| B) and circumference 2 pi r by the exact same factor 2, so period T = 2 pi r / v = 2 pi m / (|q| B) cancels speed completely.'],
    [12, 'Why do straight radial wire leads contribute zero magnetic field at the center of a circular current arc, and what is the field of a 90-degree arc?', 'Along any straight line pointing directly toward or away from the observation point, dl x r_hat = 0 in Biot-Savart; a quarter-circle arc produces (1/4)(mu_0 I / (2 R)) = mu_0 I / (8 R).'],
    [12, 'How does the magnetic field inside an ideal long solenoid compare geometrically to the field inside an ideal toroid?', 'Both have zero external field; inside a solenoid B = mu_0 n I is spatially uniform, whereas inside a toroid B(r) = mu_0 N I / (2 pi r) decreases inversely with radius r.'],
    [13, 'What are the terminal speed v_t and exponential time constant tau for a conducting bar (m, L, R) falling down vertical rails in perpendicular magnetic field B?', 'Balancing weight against upward braking force F_B = B^2 L^2 v / R gives v_t = m g R / (B^2 L^2) and exponential approach time constant tau = m R / (B^2 L^2).'],
    [13, 'How does the induced electric field magnitude E(r) behave inside (r < R) versus outside (r > R) a long solenoid carrying uniformly ramping current?', 'Faraday integral oint E dot dl = -dPhi_B/dt yields E(r < R) = (r / 2)|dB/dt| rising linearly inside and nonzero E(r > R) = (R^2 / (2 r))|dB/dt| falling as 1/r outside!'],
    [13, 'How do the t = 0+ and t -> infinity limits and time constant of an LR circuit compare to those of an RC circuit?', 'Unenergized inductor L acts as an OPEN switch at t = 0+ and an ideal WIRE at t -> infinity with tau = L / R—the exact dual of an uncharged capacitor (wire at 0+, open at inf, tau = R C).'],
  ];

  const flashcards = flashcardSpecs.map(([unit, front, back], idx) => ({
    id: `ap-physc-em-fc-${String(idx + 1).padStart(2, '0')}`,
    domainId: unitId(unit),
    chapterId: chId(unit),
    front,
    back,
    references: unitReferences(unit),
  }));

  // 6. Memory Aids (6 — 1 per unit)
  const memoryAidSpecs = [
    [8, 'SYMMETRY -> INTEGRATE Q_enc(r) -> FAR LIMIT', 'Check spherical/cylindrical/planar symmetry first, integrate shell volume for non-uniform rho(r), and test r >> size -> kQ/r^2.'],
    [9, 'SLOPE IS NOT HEIGHT + V(0) = 1.5 V(R)', 'E = -dV/dr is negative slope (never equate E=0 with V=0); insulating sphere peaks 50% higher at center than surface.'],
    [10, 'CIRCLE V-FIXED OR Q-FIXED FIRST', 'Battery connected locks V (U -> kU); isolated locks Q (U -> U/k); connected spheres share V so smaller R has stronger E.'],
    [11, 'CAPACITOR: WIRE AT 0+ / OPEN AT INF', 'Uncharged C shorts at t = 0+ and opens at t -> inf; Thevenin R_th sets tau = R_th C; ideal charging splits heat/energy 50/50.'],
    [12, 'ZERO MAGNETIC WORK + PARALLEL ATTRACT', 'Static B keeps speed and cyclotron T invariant; parallel currents attract; cross out radial Biot-Savart leads immediately.'],
    [13, 'INDUCTOR DUAL: OPEN AT 0+ / WIRE AT INF', 'Unenergized L blocks at t = 0+ and shorts at t -> inf with tau = L / R; ramping solenoid induces circular E ~ 1/r even outside!'],
  ];

  const memoryAids = memoryAidSpecs.map(([unit, title, mnemonic], idx) => ({
    id: `ap-physc-em-aid-${String(idx + 1).padStart(2, '0')}`,
    domainId: unitId(unit),
    chapterId: chId(unit),
    title,
    mnemonic,
    applicationTip: `Recall this calculus-E&M anchor before solving ${PHYS_C_EM_UNITS[unit - 8].shortLabel} derivations or FRQs.`,
    references: unitReferences(unit),
  }));

  // 7. Topic Diagnostic Routes (18 — 1 per section across all 6 chapters)
  const topicDiagnosticRoutes = [];
  let routeIdx = 0;
  for (const ch of chapters) {
    for (const sec of ch.sections) {
      routeIdx += 1;
      const matchingItems = items.filter((it) => it.learningSectionId === sec.id);
      topicDiagnosticRoutes.push({
        id: `ap-physc-em-route-${String(routeIdx).padStart(2, '0')}`,
        domainId: ch.domainId,
        chapterId: ch.id,
        sectionId: sec.id,
        title: sec.heading,
        targetItemIds: matchingItems.map((it) => it.id),
        recommendedAction: `Study ${sec.heading}, walk through the calculus derivations, and complete ${matchingItems.length} aligned E&M items.`,
      });
    }
  }

  // 8. Study Session Plans (9 — 6 unit sprints + 3 cross-unit synthesis sprints)
  const studySessionPlans = [
    ...PHYS_C_EM_UNITS.map((u, idx) => ({
      id: `ap-physc-em-session-${String(idx + 1).padStart(2, '0')}`,
      domainId: u.id,
      chapterId: chId(u.unitNumber),
      title: `Session ${idx + 1}: Unit ${u.unitNumber} (${u.shortLabel}) Calculus Mastery Sprint`,
      durationMinutes: 55,
      focus: `Master ${u.label} (${u.officialWeightMin}%-${u.officialWeightMax}% exam weight) across all 3 chapter sections and calculus MCQs.`,
      steps: [
        `Read all 3 sections of ${chapters[idx].title} and review the 4-node derivation diagram.`,
        'Complete all 3 inline calculus E&M knowledge checks without peaking at rationales.',
        `Drill ${u.targetItems} unit-aligned E&M items verifying boundary continuity and limiting cases.`,
        'Close with the unit quick-reference card and memory aid.',
      ],
      sectionIds: chapters[idx].sections.map((s) => s.id),
    })),
    {
      id: 'ap-physc-em-session-07',
      domainId: unitId(8),
      chapterId: chId(8),
      title: 'Session 7: Electrostatics Synthesis — Gauss Law, Potential & Dielectrics (FRQ 1)',
      durationMinutes: 60,
      focus: 'Connect non-uniform Gauss law integrals to piecewise potential V(r), cavity shielding, and dielectric constraint rules.',
      steps: [
        'Complete FRQ Workshop 1 (Mathematical Routines) checking piecewise integration across conducting shell walls.',
        'Audit Playbooks 1-3 and verify all 9 electrostatics flashcards (Units 8-10).',
        'Solve a mixed 25-item electrostatics block checking signs and far-field limits.',
      ],
      sectionIds: [chapters[0].sections[2].id, chapters[1].sections[1].id, chapters[2].sections[0].id, chapters[2].sections[2].id],
    },
    {
      id: 'ap-physc-em-session-08',
      domainId: unitId(11),
      chapterId: chId(11),
      title: 'Session 8: RC/LR Circuit Duality, Experimental Linearization & Transient Plots (FRQ 2 + FRQ 3)',
      durationMinutes: 60,
      focus: 'Master t = 0+ and t -> infinity limits for RC and LR networks, ln(V) vs. t linearization, and voltmeter loading analysis.',
      steps: [
        'Complete FRQ Workshop 2 (Translation Between Representations) comparing RC and LR curves side-by-side.',
        'Complete FRQ Workshop 3 (Experimental Design & Analysis) deriving C from ln(V) slope and analyzing R_V error.',
        'Review Playbook 4 and Unit 11/13 quick-reference sheets.',
      ],
      sectionIds: [chapters[3].sections[0].id, chapters[3].sections[2].id, chapters[5].sections[2].id],
    },
    {
      id: 'ap-physc-em-session-09',
      domainId: unitId(13),
      chapterId: chId(13),
      title: 'Session 9: Magnetism, Faraday Induction, Maxwell Synthesis & Timed 40-MCQ Readiness (FRQ 4)',
      durationMinutes: 60,
      focus: 'Unify Biot-Savart, Ampere law, falling-bar braking ODEs, induced E fields, LC resonance, and Practice Form A.',
      steps: [
        'Complete FRQ Workshop 4 (Qualitative/Quantitative Translation) verifying energy balance at terminal speed v_t.',
        'Run a timed 40-question Practice Form A simulation (80 minutes) under revised Fall 2024 AP Physics C: E&M timing.',
        'Audit missed items with Playbooks 5-6 and all 18 flashcards.',
      ],
      sectionIds: [chapters[4].sections[1].id, chapters[4].sections[2].id, chapters[5].sections[0].id, chapters[5].sections[1].id],
    },
  ];

  // 9. Spaced Review Plans (6 — 1 per unit)
  const spacedReviewPlans = PHYS_C_EM_UNITS.map((u, idx) => ({
    id: `ap-physc-em-spaced-${String(idx + 1).padStart(2, '0')}`,
    domainId: u.id,
    chapterId: chId(u.unitNumber),
    title: `Spaced Retention Cadence: Unit ${u.unitNumber} (${u.shortLabel})`,
    intervalsDays: [1, 3, 7, 14, 30],
    flashcardIds: flashcards.filter((fc) => fc.domainId === u.id).map((fc) => fc.id),
    checkpointNote: `Re-derive core integral laws, geometric formulas, and ODE limits for ${u.shortLabel} at expanding intervals.`,
  }));

  // 10. Unit Review Routes (6 — 1 per unit)
  const unitReviewRoutes = PHYS_C_EM_UNITS.map((u, idx) => ({
    id: `ap-physc-em-unit-route-${String(idx + 1).padStart(2, '0')}`,
    domainId: u.id,
    chapterId: chId(u.unitNumber),
    title: `Unit ${u.unitNumber} Complete Review: ${u.shortLabel}`,
    sectionIds: chapters[idx].sections.map((s) => s.id),
    itemIds: items.filter((it) => it.domainId === u.id).map((it) => it.id),
    officialWeightRange: `${u.officialWeightMin}%-${u.officialWeightMax}%`,
  }));

  // 11. Review Ladders (3 progressive tiers)
  const reviewLadders = [
    {
      id: 'ap-physc-em-ladder-01',
      title: 'Tier 1: Electrostatics — Gauss Law, Potential & Conductors/Dielectrics (Units 8-10)',
      description: 'Solidify continuous dq integrals, non-uniform Gauss law, E = -grad V, cavity shielding, geometric C, and dielectric constraints.',
      chapterIds: [chId(8), chId(9), chId(10)],
      workshopIds: [constructedResponseWorkshops[0].id],
    },
    {
      id: 'ap-physc-em-ladder-02',
      title: 'Tier 2: Conduction, Kirchhoff Networks & RC Transient ODEs (Unit 11)',
      description: 'Master non-uniform J(r) and R integrals, maximum power transfer, multi-loop Kirchhoff systems, and RC transient/energy balance.',
      chapterIds: [chId(11)],
      workshopIds: [constructedResponseWorkshops[1].id, constructedResponseWorkshops[2].id],
    },
    {
      id: 'ap-physc-em-ladder-03',
      title: 'Tier 3: Magnetism, Biot-Savart, Ampere, Faraday, LR/LC & Maxwell (Units 12-13)',
      description: 'Synthesize Lorentz/cyclotron motion, Biot-Savart arcs, Ampere symmetry, Faraday/Lenz braking ODEs, induced E, LR/LC circuits, and displacement current.',
      chapterIds: [chId(12), chId(13)],
      workshopIds: [constructedResponseWorkshops[3].id],
    },
  ];

  // 12. Practice Forms (3 full-length 40-MCQ revised Fall 2024 AP Physics C: E&M simulations)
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
      id: 'ap-physc-em-form-a',
      title: 'Practice Form A: Balanced Revised AP Physics C: E&M 40-MCQ Simulation',
      description: '40 original calculus-based E&M single-choice items sampling all 6 CED units (Units 8-13) under the revised Fall 2024 80-minute MCQ format.',
      estimatedMinutes: 80,
      itemIds: pickBalancedForm(0),
    },
    {
      id: 'ap-physc-em-form-b',
      title: 'Practice Form B: Gauss/Ampere Symmetry, Capacitors & RC/LR Transients 40-MCQ',
      description: '40 original single-choice items emphasizing non-uniform charge/current integrals, dielectric constraints, and RC/LR differential equations.',
      estimatedMinutes: 80,
      itemIds: pickBalancedForm(1),
    },
    {
      id: 'ap-physc-em-form-c',
      title: 'Practice Form C: Comprehensive 6-Unit Induction, LC Resonance & Maxwell Synthesis 40-MCQ',
      description: '40 original single-choice items integrating Biot-Savart, Faraday braking, induced electric fields, LC oscillations, and Maxwell equations.',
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

module.exports = { buildPhysCEmStudyLayers };
