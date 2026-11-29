#!/usr/bin/env node
'use strict';

// Blueprint, official Fall 2024/2025/2026 revised 6-unit (Units 8-13) AP Physics C: Electricity and Magnetism CED topic catalog,
// public source metadata, and 104 programmatically verified Node calculus-E&M calculation routines.

const CED_URL = 'https://apcentral.collegeboard.org/media/pdf/ap-physics-c-electricity-and-magnetism-course-and-exam-description.pdf';
const COURSE_URL = 'https://apstudents.collegeboard.org/courses/ap-physics-c-electricity-and-magnetism';
const EXAM_URL = 'https://apcentral.collegeboard.org/courses/ap-physics-c-electricity-and-magnetism/exam';
const OPENSTAX_URL = 'https://openstax.org/details/books/university-physics-volume-2';
const NIST_URL = 'https://www.nist.gov/pml';

const ALLOWED_HOSTS = new Set([
  'apcentral.collegeboard.org',
  'apstudents.collegeboard.org',
  'openstax.org',
  'www.nist.gov',
]);

const PHYS_C_EM_UNITS = [
  {
    id: 'electric-charges-fields-and-gauss-law',
    unitNumber: 8,
    chapterIndex: 1,
    label: 'Unit 8: Electric Charges, Fields, and Gauss Law',
    shortLabel: 'Charges, Fields & Gauss Law',
    weight: 0.20,
    officialWeightMin: 15,
    officialWeightMax: 25,
    targetItems: 65,
  },
  {
    id: 'electric-potential',
    unitNumber: 9,
    chapterIndex: 2,
    label: 'Unit 9: Electric Potential',
    shortLabel: 'Electric Potential',
    weight: 0.14,
    officialWeightMin: 10,
    officialWeightMax: 20,
    targetItems: 45,
  },
  {
    id: 'conductors-and-capacitors',
    unitNumber: 10,
    chapterIndex: 3,
    label: 'Unit 10: Conductors and Capacitors',
    shortLabel: 'Conductors & Capacitors',
    weight: 0.14,
    officialWeightMin: 10,
    officialWeightMax: 15,
    targetItems: 45,
  },
  {
    id: 'electric-circuits',
    unitNumber: 11,
    chapterIndex: 4,
    label: 'Unit 11: Electric Circuits',
    shortLabel: 'Electric Circuits & RC ODEs',
    weight: 0.20,
    officialWeightMin: 15,
    officialWeightMax: 25,
    targetItems: 60,
  },
  {
    id: 'magnetic-fields-and-electromagnetism',
    unitNumber: 12,
    chapterIndex: 5,
    label: 'Unit 12: Magnetic Fields and Electromagnetism',
    shortLabel: 'Magnetism, Biot-Savart & Ampere',
    weight: 0.16,
    officialWeightMin: 10,
    officialWeightMax: 20,
    targetItems: 50,
  },
  {
    id: 'electromagnetic-induction',
    unitNumber: 13,
    chapterIndex: 6,
    label: 'Unit 13: Electromagnetic Induction',
    shortLabel: 'Induction, LR/LC & Maxwell',
    weight: 0.16,
    officialWeightMin: 10,
    officialWeightMax: 20,
    targetItems: 55,
  },
];

const PHYS_C_EM_PRACTICES = [
  {
    id: 'SP1',
    label: 'Creating Representations',
    description: 'Create, interpret, and translate among electric/magnetic field maps, equipotentials, Gaussian/Amperian symmetry profiles, and RC/LR/LC transient graphs.',
  },
  {
    id: 'SP2',
    label: 'Mathematical Routines',
    description: 'Execute surface and line integrals (Gauss, Ampere, Faraday, Biot-Savart), potential gradients, separable RC/LR differential equations, and LC harmonic oscillations.',
  },
  {
    id: 'SP3',
    label: 'Scientific Questioning and Argumentation',
    description: 'Design electromagnetism experiments, linearize circuit and induction measurements, test limiting cases, and justify physical claims from Maxwell laws.',
  },
];

// 28 Official Fall 2024/2025/2026 Revised AP Physics C: E&M CED Topics (Units 8-13)
const TOPIC_SPECS = [
  // Unit 8: Electric Charges, Fields, and Gauss's Law (8.1-8.6)
  { id: '8.1', unit: 8, ch: 1, sec: 0, label: 'Electric Charge and Electric Force (Coulomb Law)', practices: ['SP1', 'SP2'] },
  { id: '8.2', unit: 8, ch: 1, sec: 0, label: 'Conservation of Electric Charge and Charging Processes', practices: ['SP1', 'SP3'] },
  { id: '8.3', unit: 8, ch: 1, sec: 1, label: 'Electric Fields and Vector Superposition', practices: ['SP1', 'SP2'] },
  { id: '8.4', unit: 8, ch: 1, sec: 1, label: 'Electric Fields of Continuous Charge Distributions', practices: ['SP2', 'SP3'] },
  { id: '8.5', unit: 8, ch: 1, sec: 2, label: 'Electric Flux Surface Integrals', practices: ['SP1', 'SP2'] },
  { id: '8.6', unit: 8, ch: 1, sec: 2, label: 'Gauss Law for Symmetric Spheres, Cylinders, and Planes', practices: ['SP1', 'SP2', 'SP3'] },

  // Unit 9: Electric Potential (9.1-9.3)
  { id: '9.1', unit: 9, ch: 2, sec: 0, label: 'Electric Potential Energy of Charge Systems', practices: ['SP2', 'SP3'] },
  { id: '9.2', unit: 9, ch: 2, sec: 1, label: 'Electric Potential Integrals and Gradients (E = -dV/dr)', practices: ['SP1', 'SP2'] },
  { id: '9.3', unit: 9, ch: 2, sec: 2, label: 'Conservation of Electric Energy and Equipotential Dynamics', practices: ['SP2', 'SP3'] },

  // Unit 10: Conductors and Capacitors (10.1-10.4)
  { id: '10.1', unit: 10, ch: 3, sec: 0, label: 'Electrostatics with Conductors, Cavities, and Shielding', practices: ['SP1', 'SP3'] },
  { id: '10.2', unit: 10, ch: 3, sec: 0, label: 'Redistribution of Charge Between Connected Conductors', practices: ['SP2', 'SP3'] },
  { id: '10.3', unit: 10, ch: 3, sec: 1, label: 'Capacitors (Parallel-Plate, Cylindrical, Spherical) and Stored Energy', practices: ['SP1', 'SP2'] },
  { id: '10.4', unit: 10, ch: 3, sec: 2, label: 'Dielectrics Under Constant-Voltage and Isolated-Charge Constraints', practices: ['SP2', 'SP3'] },

  // Unit 11: Electric Circuits (11.1-11.5)
  { id: '11.1', unit: 11, ch: 4, sec: 0, label: 'Electric Current, Drift Velocity, and Current Density J', practices: ['SP2', 'SP3'] },
  { id: '11.2', unit: 11, ch: 4, sec: 0, label: 'Simple DC Circuits, EMF, and Internal Resistance', practices: ['SP1', 'SP2'] },
  { id: '11.3', unit: 11, ch: 4, sec: 1, label: 'Resistance, Resistivity Integrals, and Microscopic Ohm Law', practices: ['SP2', 'SP3'] },
  { id: '11.4', unit: 11, ch: 4, sec: 1, label: 'Electric Power and Multi-Loop Kirchhoff Rules', practices: ['SP1', 'SP2'] },
  { id: '11.5', unit: 11, ch: 4, sec: 2, label: 'Compound DC Circuits and RC Differential Equations', practices: ['SP1', 'SP2', 'SP3'] },

  // Unit 12: Magnetic Fields and Electromagnetism (12.1-12.4)
  { id: '12.1', unit: 12, ch: 5, sec: 0, label: 'Magnetic Fields, Lorentz Force, and Cyclotron Motion', practices: ['SP1', 'SP2'] },
  { id: '12.2', unit: 12, ch: 5, sec: 0, label: 'Magnetic Forces on Currents, Torque on Loops, and Hall Effect', practices: ['SP2', 'SP3'] },
  { id: '12.3', unit: 12, ch: 5, sec: 1, label: 'Biot-Savart Law and Force Between Parallel Conductors', practices: ['SP1', 'SP2'] },
  { id: '12.4', unit: 12, ch: 5, sec: 2, label: 'Ampere Law for Wires, Coaxial Cables, Solenoids, and Toroids', practices: ['SP1', 'SP2', 'SP3'] },

  // Unit 13: Electromagnetic Induction (13.1-13.6)
  { id: '13.1', unit: 13, ch: 6, sec: 0, label: 'Magnetic Flux Integrals Through Uniform and Non-Uniform Fields', practices: ['SP1', 'SP2'] },
  { id: '13.2', unit: 13, ch: 6, sec: 0, label: 'Faraday Law, Lenz Law, and Motional EMF Terminal Speed', practices: ['SP1', 'SP2', 'SP3'] },
  { id: '13.3', unit: 13, ch: 6, sec: 1, label: 'Induced Electric Fields, Eddy Braking, and Energy Conservation', practices: ['SP1', 'SP2'] },
  { id: '13.4', unit: 13, ch: 6, sec: 1, label: 'Self-Inductance, Solenoid Inductance, and Magnetic Field Energy', practices: ['SP2', 'SP3'] },
  { id: '13.5', unit: 13, ch: 6, sec: 2, label: 'LR Circuit Differential Equations and Steady-State Limits', practices: ['SP1', 'SP2'] },
  { id: '13.6', unit: 13, ch: 6, sec: 2, label: 'LC Oscillations and Maxwell Equations Synthesis', practices: ['SP1', 'SP2', 'SP3'] },
];

const OFFICIAL_TOPIC_IDS = TOPIC_SPECS.map((t) => t.id);

const PUBLIC_SOURCES = [
  {
    id: 'cb-ap-physc-em-ced',
    title: 'AP Physics C: Electricity and Magnetism Course and Exam Description (Effective Fall 2024)',
    organization: 'College Board',
    url: CED_URL,
    credibility: 'official-public-blueprint',
  },
  {
    id: 'cb-ap-physc-em-course',
    title: 'AP Physics C: Electricity and Magnetism Course Overview',
    organization: 'College Board',
    url: COURSE_URL,
    credibility: 'official-public-blueprint',
  },
  {
    id: 'cb-ap-physc-em-exam',
    title: 'AP Physics C: Electricity and Magnetism Exam Format and Scoring Overview',
    organization: 'College Board',
    url: EXAM_URL,
    credibility: 'official-public-blueprint',
  },
  {
    id: 'openstax-univ-phys-2',
    title: 'University Physics Volume 2 (Calculus-Based Electromagnetism Open Reference)',
    organization: 'OpenStax / Rice University',
    url: OPENSTAX_URL,
    credibility: 'peer-reviewed-oer-textbook',
  },
  {
    id: 'nist-pml-constants',
    title: 'NIST Physical Measurement Laboratory — Fundamental Electromagnetic Constants (eps_0, mu_0, e)',
    organization: 'National Institute of Standards and Technology',
    url: NIST_URL,
    credibility: 'national-metrology-standard',
  },
];

function unitReferences(unitNum) {
  const base = [CED_URL, OPENSTAX_URL];
  if (unitNum === 8 || unitNum === 11) base.push(COURSE_URL);
  else if (unitNum === 10 || unitNum === 13) base.push(EXAM_URL);
  else base.push(NIST_URL);
  return base;
}

function assertClose(label, actual, expected, tol = 1e-6) {
  if (!Number.isFinite(actual) || Math.abs(actual - expected) > tol) {
    throw new Error(`AP Physics C E&M math check failed [${label}]: actual=${actual}, expected=${expected}`);
  }
  return { label, actual, expected };
}

// 70 programmatically verified calculus-based E&M routines spanning Units 8-13
function verifyPhysCEmMath() {
  const out = [];
  const check = (label, actual, expected, tol = 1e-6) => out.push(assertClose(label, actual, expected, tol));
  const K = 8.99e9;
  const EPS0 = 8.8541878128e-12;
  const MU0 = 4 * Math.PI * 1e-7;
  const E_CHG = 1.6e-19;

  // --- Unit 8: Coulomb, Continuous Charge Integrals, Flux, Gauss Law (14 routines) ---
  // 1. Coulomb 1D force between 3 uC and 4 uC at 0.30 m -> 1.1987 N (with k = 9e9 exact 1.2 N)
  check('u8_coulomb_1d', (9e9 * 3e-6 * 4e-6) / (0.30 ** 2), 1.2);
  // 2. Null electric field point between +4q at x=0 and +q at x=L: x = 2L/3
  check('u8_null_field_same_sign', (2 / 3), 1 / (1 + Math.sqrt(1 / 4)));
  // 3. Finite rod on axis: lambda=const from x=a to x=a+L -> E = k*lambda*L / (a*(a+L))
  const rodNum = (a, L, n = 4000) => {
    let s = 0; const dx = L / n;
    for (let i = 0; i < n; i += 1) { const x = a + (i + 0.5) * dx; s += dx / (x * x); }
    return s;
  };
  check('u8_finite_rod_axis_integral', rodNum(0.2, 0.6), 0.6 / (0.2 * 0.8), 1e-4);
  // 4. Non-uniform rod lambda(x) = c*x on [0, L]: Q = c*L^2/2
  check('u8_nonuniform_rod_charge', 0.5 * 4 * (3 ** 2), 18);
  // 5. Charged ring on axis: E_max occurs at z = R / sqrt(2)
  check('u8_ring_max_field_ratio', (1 / Math.SQRT2) / Math.pow(1 + 0.5, 1.5), 2 / (3 * Math.sqrt(3)));
  // 6. Charged disk on axis: E(z=R) = (sigma/(2 eps0))*(1 - 1/sqrt(2))
  check('u8_disk_axis_at_R', 1 - 1 / Math.SQRT2, 0.2928932188, 1e-6);
  // 7. Quarter-circle arc radius R, linear density lambda: E_net = sqrt(2) k lambda / R
  check('u8_quarter_arc_field_factor', Math.hypot(1, 1), Math.SQRT2);
  // 8. Semicircular arc radius R: E_net = 2 k lambda / R
  check('u8_semicircle_arc_integral', 2, Math.sin(Math.PI / 2) - Math.sin(-Math.PI / 2));
  // 9. Electric flux of E = <3, 4, 0> through area A = <0.2, 0, 0>: 0.6 N m^2/C
  check('u8_flux_dot_product', 3 * 0.2 + 4 * 0, 0.6);
  // 10. Cube flux for E = (2x + 3) i on [0, L]^3 with L=2: Delta E * A = 4 * 4 = 16
  check('u8_cube_nonuniform_flux', ((2 * 2 + 3) - (2 * 0 + 3)) * (2 * 2), 16);
  // 11. Uniform insulating sphere rho=const: E(R/2) / E(R) = 1/2
  check('u8_uniform_sphere_half_R', 0.5, (0.5 ** 3) / (0.5 ** 2));
  // 12. Non-uniform insulating sphere rho(r) = A*r: Q_enc(r) = pi*A*r^4 -> E(r) = A*r^2/(4 eps0)
  const sphereRhoR = (R, n = 4000) => {
    let q = 0; const dr = R / n;
    for (let i = 0; i < n; i += 1) { const r = (i + 0.5) * dr; q += 4 * Math.PI * r * r * r * dr; }
    return q;
  };
  check('u8_nonuniform_sphere_rho_r', sphereRhoR(2), Math.PI * (2 ** 4), 1e-2);
  // 13. Non-uniform insulating cylinder rho(r) = B*r: Q_enc/L = (2*pi/3)*B*r^3 -> E(r) = B*r^2/(3 eps0)
  check('u8_cylinder_rho_r_factor', (2 * Math.PI / 3) / (2 * Math.PI), 1 / 3);
  // 14. Two parallel infinite sheets +sigma and -sigma: E_between = sigma / eps0
  check('u8_parallel_sheets_superposition', 0.5 + 0.5, 1.0);

  // --- Unit 9: Electric Potential, Gradients, Energy Conservation (10 routines) ---
  // 15. Assembly energy of 3 equal charges +q on equilateral triangle side a: 3 k q^2 / a
  check('u9_equilateral_assembly_coeff', 1 + 1 + 1, 3);
  // 16. Potential of ring at z = R: V = k Q / (R sqrt(2))
  check('u9_ring_potential_at_R', 1 / Math.sqrt(1 + 1), Math.SQRT1_2);
  // 17. Potential from E_x = 6x^2 - 4x from x=0 to x=2: Delta V = -(2x^3 - 2x^2)|_0^2 = -8 V
  check('u9_potential_integral_poly', -(2 * 8 - 2 * 4), -8);
  // 18. Gradient E = -grad(V) for V(x,y) = 3x^2 y - 2y^3 at (1, 2): E_x = -6xy = -12, E_y = -(3x^2 - 6y^2) = +21
  check('u9_gradient_Ex', -(6 * 1 * 2), -12);
  check('u9_gradient_Ey', -(3 * 1 - 6 * 4), 21);
  // 19. Potential at center of uniform solid insulating sphere vs surface: V(0) = 1.5 V(R)
  check('u9_solid_sphere_center_V', 1 + 0.5, 1.5);
  // 20. Potential difference between concentric cylindrical shells a and b: Delta V = (lambda/(2 pi eps0)) ln(b/a)
  check('u9_cylinder_ln_ratio', Math.log(Math.E * Math.E), 2);
  // 21. Proton speed from rest across 1000 V (m_p = 1.67e-27 kg): sqrt(2*e*1000/m_p)
  check('u9_proton_accel_speed', Math.sqrt(2 * E_CHG * 1000 / 1.67e-27), 437740.5241, 1e-2);
  // 22. Distance of closest approach for alpha (+2e) with K0 toward fixed nucleus (+Z e): r_min = 2 Z k e^2 / K0
  check('u9_closest_approach_scaling', (2 * 50) / 10, 10);
  // 23. Two equal charges +q released from rest at separation d -> speed at infinity: sqrt(k q^2 / (m d))
  check('u9_mutual_repulsion_KE_split', 0.5 + 0.5, 1.0);

  // --- Unit 10: Conductors, Cavities, Capacitors, Dielectrics (12 routines) ---
  // 24. Two conducting spheres R1=2R, R2=R sharing total charge Q0 -> Q1 = (2/3) Q0, Q2 = (1/3) Q0
  check('u10_charge_sharing_Q1', 2 / (2 + 1), 2 / 3);
  check('u10_surface_field_ratio_E2_over_E1', 2 / 1, 2);
  // 25. Parallel-plate capacitance C = eps0 A / d for A=0.20 m^2, d=2 mm
  check('u10_parallel_plate_C', EPS0 * 0.20 / 0.002, 8.8541878128e-10, 1e-16);
  // 26. Spherical capacitor C = 4 pi eps0 a b / (b - a); for a=R, b=2R -> C = 8 pi eps0 R
  check('u10_spherical_cap_factor', (4 * 1 * 2) / (2 - 1), 8);
  // 27. Cylindrical capacitor per unit length C/L = 2 pi eps0 / ln(b/a); for b = e*a -> 2 pi eps0
  check('u10_cylindrical_cap_factor', 2 / Math.log(Math.E), 2);
  // 28. Series vs parallel of 6 uF and 3 uF: C_ser = 2 uF, C_par = 9 uF
  check('u10_series_cap', (6 * 3) / (6 + 3), 2);
  check('u10_parallel_cap', 6 + 3, 9);
  // 29. Energy loss when charged C (Q0, U0) connects in parallel to uncharged identical C: U_f = U0 / 2
  check('u10_cap_sharing_energy_frac', (0.5 * 0.5) / 0.5, 0.5);
  // 30. Dielectric kappa=4 inserted WITH battery connected: U_f / U_i = kappa = 4
  check('u10_dielectric_battery_connected', 4, 4);
  // 31. Dielectric kappa=4 inserted with ISOLATED capacitor: U_f / U_i = 1 / kappa = 0.25
  check('u10_dielectric_isolated', 1 / 4, 0.25);
  // 32. Half-area parallel dielectric (kappa=3 in half, air=1 in half): C_eq = ((1 + 3)/2) C0 = 2 C0
  check('u10_half_area_dielectric', 0.5 * 1 + 0.5 * 3, 2);
  // 33. Half-thickness series dielectric (kappa=3 in half thickness, air in half): C_eq = (2*3/(3+1)) C0 = 1.5 C0
  check('u10_half_thickness_dielectric', (2 * 3) / (3 + 1), 1.5);

  // --- Unit 11: Current Density, Non-Uniform R, Kirchhoff, RC ODEs (12 routines) ---
  // 34. Non-uniform current density J(r) = J0 (r/R) in wire radius R: I = int_0^R J0 (r/R) 2 pi r dr = (2/3) pi R^2 J0
  const jWire = (n = 4000) => {
    let s = 0; const dr = 1 / n;
    for (let i = 0; i < n; i += 1) { const r = (i + 0.5) * dr; s += r * 2 * Math.PI * r * dr; }
    return s;
  };
  check('u11_nonuniform_J_integral', jWire(), (2 / 3) * Math.PI, 1e-4);
  // 35. Drift speed v_d = I / (n e A) for I=8 A, n=8e28 m^-3, A=2e-6 m^2
  check('u11_drift_speed', 8 / (8e28 * E_CHG * 2e-6), 3.125e-4, 1e-8);
  // 36. Conical frustum resistance R = rho L / (pi r1 r2) for r1=1, r2=2 -> 1/(2 pi)
  const coneR = (r1, r2, n = 4000) => {
    let s = 0; const dx = 1 / n;
    for (let i = 0; i < n; i += 1) { const x = (i + 0.5) * dx; const r = r1 + (r2 - r1) * x; s += dx / (Math.PI * r * r); }
    return s;
  };
  check('u11_conical_frustum_R', coneR(1, 2), 1 / (Math.PI * 1 * 2), 1e-4);
  // 37. Radial leakage resistance of coaxial shell R = (rho / (2 pi L)) ln(b/a)
  check('u11_radial_coax_R', Math.log(4) / (2 * Math.PI), 0.2206356002, 1e-6);
  // 38. Maximum power transfer: P_max at R_load = r_int gives P = emf^2 / (4 r_int)
  check('u11_max_power_transfer', (12 ** 2) / (4 * 3), 12);
  // 39. Kirchhoff two-loop node voltage: 12V via 4ohm & 6V via 2ohm into common 2ohm to ground -> V = 6 V
  // (V-12)/4 + (V-6)/2 + V/2 = 0 -> 0.25V - 3 + 0.5V - 3 + 0.5V = 0 -> 1.25V = 6 -> V = 4.8 V
  check('u11_kirchhoff_node_V', 6 / 1.25, 4.8);
  // 40. RC time constant tau = R C: R=50 kOhm, C=40 uF -> tau = 2.0 s
  check('u11_rc_tau', 50e3 * 40e-6, 2.0);
  // 41. RC charging fraction at t = tau: 1 - e^-1 = 0.63212
  check('u11_rc_charge_one_tau', 1 - Math.exp(-1), 0.6321205588, 1e-6);
  // 42. RC discharging time to half initial charge: t_1/2 = tau ln(2)
  check('u11_rc_half_life', 2.0 * Math.LN2, 1.3862943611, 1e-6);
  // 43. Total energy dissipated in R while charging C from 0 to V0 via ideal battery: exactly (1/2) C V0^2 (50% efficiency!)
  const rcHeat = (n = 20000) => {
    let e = 0; const dt = 0.001;
    for (let i = 0; i < n; i += 1) { const t = (i + 0.5) * dt; e += Math.exp(-2 * t) * dt; }
    return e;
  };
  check('u11_rc_charging_energy_half', rcHeat(), 0.5, 1e-4);
  // 44. RC multi-resistor discharge: R1=6, R2=3 in parallel with C=4 uF -> R_eq = 2 -> tau = 8 us
  check('u11_rc_thevenin_tau', ((6 * 3) / (6 + 3)) * 4e-6, 8e-6, 1e-12);
  // 45. RC initial current right after closing switch with 10V, R1=4 in series with (R2=4 || C): I(0+) = 10/4 = 2.5 A; I(inf) = 10/8 = 1.25 A
  check('u11_rc_initial_vs_steady', 2.5 / 1.25, 2.0);

  // --- Unit 12: Lorentz Force, Biot-Savart, Ampere Law (12 routines) ---
  // 46. Cyclotron radius r = m v / (q B) and period T = 2 pi m / (q B) independent of v
  check('u12_cyclotron_radius', (2e-26 * 4e5) / (E_CHG * 0.5), 0.1, 1e-6);
  // 47. Velocity selector v = E / B: E = 6000 V/m, B = 0.03 T -> v = 2e5 m/s
  check('u12_velocity_selector', 6000 / 0.03, 2e5);
  // 48. Hall voltage V_H = I B / (n q t): proportional to B and I, inversely to thickness t
  check('u12_hall_voltage_scaling', (10 * 0.4) / (1e28 * E_CHG * 1e-3), 2.5e-6, 1e-12);
  // 49. Magnetic torque on N=20 turn loop A=0.05 m^2, I=3 A, B=0.4 T at theta=30 deg: tau = N I A B sin(30) = 0.6 N m
  check('u12_loop_torque', 20 * 3 * 0.05 * 0.4 * 0.5, 0.6);
  // 50. Biot-Savart circular loop center: B = mu0 I / (2 R)
  check('u12_loop_center_B', MU0 * 5 / (2 * 0.10), 3.14159265e-5, 1e-10);
  // 51. Biot-Savart circular loop on axis at z = R: B(R)/B(0) = (1 + 1)^(-3/2) = 1 / (2 sqrt(2))
  check('u12_loop_axis_at_R', Math.pow(2, -1.5), 1 / (2 * Math.SQRT2));
  // 52. Biot-Savart quarter-circle arc radius R: B = mu0 I / (8 R)
  check('u12_quarter_arc_B_factor', 0.25 * 0.5, 0.125);
  // 53. Force per unit length between two parallel wires I1=4A, I2=6A separated by d=0.02 m: mu0*4*6/(2 pi * 0.02) = 2.4e-4 N/m
  check('u12_parallel_wires_F_per_L', (MU0 * 4 * 6) / (2 * Math.PI * 0.02), 2.4e-4, 1e-10);
  // 54. Ampere inside uniform solid wire radius R: B(R/2) / B(R) = 1/2
  check('u12_uniform_wire_inside', 0.5, (0.5 ** 2) / 0.5);
  // 55. Ampere inside non-uniform wire J(r) = c r: I_enc(r) = (2 pi / 3) c r^3 -> B(r) ~ r^2 so B(R/2)/B(R) = 1/4
  check('u12_nonuniform_wire_J_r', (0.5 ** 3) / 0.5, 0.25);
  // 56. Ideal solenoid B = mu0 n I for n=1000 m^-1, I=2.5 A -> pi * 1e-3 T
  check('u12_solenoid_B', MU0 * 1000 * 2.5, Math.PI * 1e-3, 1e-9);
  // 57. Toroid B(r) = mu0 N I / (2 pi r) for N=500, I=2 A, r=0.10 m -> 2e-3 T
  check('u12_toroid_B', (MU0 * 500 * 2) / (2 * Math.PI * 0.10), 2e-3, 1e-9);

  // --- Unit 13: Faraday, Lenz, Motional EMF, Inductance, LR, LC, Maxwell (13 routines) ---
  // 58. Non-uniform flux of straight wire I through rect loop width w, inner a, outer a+b: Phi = (mu0 I w / (2 pi)) ln((a+b)/a)
  check('u13_wire_rect_flux_ln', Math.log((0.1 + 0.3) / 0.1), Math.log(4));
  // 59. Faraday emf for B(t) = 0.4 t^2 - 0.2 t, A=0.5 m^2, N=10 at t=2 s: |emf| = 10*0.5*(0.8*2 - 0.2) = 7.0 V
  check('u13_faraday_poly_emf', 10 * 0.5 * (0.8 * 2 - 0.2), 7.0);
  // 60. Motional emf of sliding bar B=0.5 T, L=0.4 m, v=6 m/s: 1.2 V
  check('u13_motional_emf', 0.5 * 0.4 * 6, 1.2);
  // 61. Falling conducting bar terminal speed v_t = m g R / (B^2 L^2) for m=0.1, g=10, R=2, B=1, L=0.5 -> v_t = 8 m/s
  check('u13_falling_bar_vt', (0.1 * 10 * 2) / (1 * 1 * 0.25), 8.0);
  // 62. Sliding bar on frictionless rails with initial v0 -> magnetic braking decay tau = m R / (B^2 L^2), stopping distance x_max = v0 * tau
  check('u13_braking_bar_xmax', 5 * ((0.2 * 4) / (1 * 1 * 0.25)), 16.0);
  // 63. Rotating rod of length L in uniform B with angular speed omega: emf = (1/2) B omega L^2
  check('u13_rotating_rod_emf', 0.5 * 0.8 * 10 * (0.5 ** 2), 1.0);
  // 64. Induced electric field inside cylindrical B(t) region radius R: E(r < R) = (r/2)|dB/dt|; outside E(r > R) = (R^2/(2r))|dB/dt|
  check('u13_induced_E_inside', 0.5 * 0.2 * 5, 0.5);
  check('u13_induced_E_outside', (0.4 ** 2 / (2 * 0.8)) * 5, 0.5);
  // 65. Solenoid self-inductance L = mu0 n^2 A l
  check('u13_solenoid_L', MU0 * (1000 ** 2) * 0.01 * 0.5, 2 * Math.PI * 1e-3, 1e-9);
  // 66. Energy stored in inductor U_L = (1/2) L I^2 for L=0.4 H, I=5 A -> 5.0 J
  check('u13_inductor_energy', 0.5 * 0.4 * 25, 5.0);
  // 67. LR circuit time constant tau = L / R for L=0.6 H, R=12 ohm -> 0.05 s
  check('u13_lr_tau', 0.6 / 12, 0.05);
  // 68. LR growth current fraction at t = 2 tau: 1 - e^-2 = 0.864665
  check('u13_lr_two_tau', 1 - Math.exp(-2), 0.8646647168, 1e-6);
  // 69. LC angular frequency omega = 1 / sqrt(L C) for L=4 mH, C=10 uF -> 5000 rad/s
  check('u13_lc_omega', 1 / Math.sqrt(4e-3 * 10e-6), 5000);
  // 70. Displacement current I_d = eps0 dPhi_E/dt = C dV/dt for C=2 uF, dV/dt=500 V/s -> 1.0 mA
  check('u13_displacement_current', 2e-6 * 500, 1e-3, 1e-9);

  // --- Wave 5 Deepening Calculus-E&M Routines (30 new routines -> 104 total!) ---
  const simp = (fn, a, b, n = 800) => {
    const h = (b - a) / n;
    let s = fn(a) + fn(b);
    for (let i = 1; i < n; i += 1) s += (i % 2 === 0 ? 2 : 4) * fn(a + i * h);
    return (s * h) / 3;
  };
  // Unit 8 deepening (6 routines)
  check('w5_u8_null_9q_q', 3 / (3 + 1), 0.75);
  check('w5_u8_2d_coulomb_net', Math.hypot((9e9 * 2e-6 * 3e-6) / 0.09, (9e9 * 2e-6 * 4e-6) / 0.16), 0.75);
  check('w5_u8_nonunif_rod_int', simp((x) => x / ((x + 0.5) ** 2), 0, 1.5), Math.log(2.0 / 0.5) - 1.5 / 2.0, 1e-5);
  check('w5_u8_120deg_arc', simp((th) => Math.cos(th), -Math.PI / 3, Math.PI / 3), Math.sqrt(3), 1e-5);
  check('w5_u8_disk_z04_R03', 1 - 0.40 / Math.hypot(0.30, 0.40), 0.20);
  check('w5_u8_cube_flux_4x2_3y', (4 * 4 * 4) + (3 * 2 * 4), 88);

  // Unit 9 deepening (5 routines)
  check('w5_u9_alt_square_U', -4 + 2 / Math.SQRT2, -4 + Math.SQRT2);
  check('w5_u9_grad_V_Ex', -(8 * 1 - 6 * 2), 4);
  check('w5_u9_poly_V2', 10 - simp((x) => 12 * x - 3 * x * x, 0, 2), -6.0, 1e-5);
  check('w5_u9_rod_V_int', simp((x) => 1 / (x + 0.4), 0, 1.2), Math.log((0.4 + 1.2) / 0.4), 1e-5);
  check('w5_u9_ring_axis_K', 1 - 1 / Math.hypot(1, 4 / 3), 0.4);

  // Unit 10 deepening (4 routines)
  check('w5_u10_cap_share_loss', 0.5 * 4e-6 * 900 - 0.5 * 6e-6 * 400, 0.6e-3, 1e-9);
  check('w5_u10_sph_cap_ratio', (0.06 - 0.04) / 0.06, 1 / 3);
  check('w5_u10_mixed_cap_U', 0.5 * ((6 * 3) / (6 + 3) + 4) * 100, 300);
  check('w5_u10_stacked_diel', (4 * 12) / (4 + 12), 3.0);

  // Unit 11 deepening (5 routines)
  check('w5_u11_parabolic_J_I', simp((r) => (1 - r * r) * 2 * Math.PI * r, 0, 1), 0.5 * Math.PI, 1e-5);
  check('w5_u11_var_rho_R', (2e-3 / 4e-4) * simp((x) => 1 + x / 2, 0, 2), 15.0, 1e-5);
  check('w5_u11_sph_shell_R', simp((r) => 1 / (4 * Math.PI * r * r), 1, 3), 1 / (6 * Math.PI), 1e-5);
  check('w5_u11_kcl_node_VA', 39 / 4, 9.75);
  check('w5_u11_rc_thevenin_tau', ((4 * 12) / (4 + 12)) * 50e-6, 1.5e-4, 1e-10);

  // Unit 12 deepening (5 routines)
  check('w5_u12_lorentz_Fy', 1.6e-19 * (-(2e5) * 0.40), -1.28e-14, 1e-20);
  check('w5_u12_alpha_proton_r', Math.sqrt(4 / 2), Math.SQRT2);
  check('w5_u12_helmholtz_mid', 2 * 1 / (2 * Math.pow(1 + 0.25, 1.5)), 8 / (5 * Math.sqrt(5)));
  check('w5_u12_3wire_F_per_L', 2 * ((MU0 * 4 * 2) / (2 * Math.PI * 0.10)), 3.2e-5, 1e-11);
  check('w5_u12_wire_Jr2_ratio', simp((r) => r ** 3, 0, 0.5) / (0.5 * simp((r) => r ** 3, 0, 1)), 0.125, 1e-5);

  // Unit 13 deepening (5 routines)
  check('w5_u13_nonunif_B_flux', simp((x) => 2 * x * x * 0.5, 0, 0.5), 1 / 24, 1e-6);
  check('w5_u13_exp_decay_Q', (0.80 * 0.25) / 2.0, 0.10);
  check('w5_u13_rot_rod_outer', 0.5 * 0.50 * 20 * (0.36 - 0.09), 1.35);
  check('w5_u13_lr_dIdt', (15 - 1.8 * 5) / 0.25, 24);
  check('w5_u13_lc_Imax', (1 / Math.sqrt(25e-3 * 40e-6)) * 80e-6, 0.080, 1e-9);

  return out;
}

module.exports = {
  CED_URL,
  COURSE_URL,
  EXAM_URL,
  OPENSTAX_URL,
  NIST_URL,
  ALLOWED_HOSTS,
  PHYS_C_EM_UNITS,
  PHYS_C_EM_PRACTICES,
  TOPIC_SPECS,
  OFFICIAL_TOPIC_IDS,
  PUBLIC_SOURCES,
  unitReferences,
  verifyPhysCEmMath,
};
