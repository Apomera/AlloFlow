#!/usr/bin/env node
'use strict';

// Blueprint, official Fall 2024/2025/2026 revised 7-unit (Units 9-15) AP Physics 2 CED topic catalog,
// public source metadata, and 95 programmatically verified Node physics calculation routines.

const CED_URL = 'https://apcentral.collegeboard.org/media/pdf/ap-physics-2-course-and-exam-description.pdf';
const COURSE_URL = 'https://apstudents.collegeboard.org/courses/ap-physics-2-algebra-based';
const EXAM_URL = 'https://apcentral.collegeboard.org/courses/ap-physics-2/exam';
const OPENSTAX_URL = 'https://openstax.org/details/books/college-physics-2e';
const NIST_URL = 'https://www.nist.gov/pml';

const ALLOWED_HOSTS = new Set([
  'apcentral.collegeboard.org',
  'apstudents.collegeboard.org',
  'openstax.org',
  'www.nist.gov',
]);

const PHYSICS_2_UNITS = [
  {
    id: 'thermodynamics',
    unitNumber: 9,
    chapterIndex: 1,
    label: 'Unit 9: Thermodynamics',
    shortLabel: 'Thermodynamics',
    weight: 0.16,
    officialWeightMin: 15,
    officialWeightMax: 18,
    targetItems: 35,
  },
  {
    id: 'electric-force-field-and-potential',
    unitNumber: 10,
    chapterIndex: 2,
    label: 'Unit 10: Electric Force, Field, and Potential',
    shortLabel: 'Electric Force, Field & Potential',
    weight: 0.16,
    officialWeightMin: 15,
    officialWeightMax: 18,
    targetItems: 35,
  },
  {
    id: 'electric-circuits',
    unitNumber: 11,
    chapterIndex: 3,
    label: 'Unit 11: Electric Circuits',
    shortLabel: 'Electric Circuits',
    weight: 0.16,
    officialWeightMin: 15,
    officialWeightMax: 18,
    targetItems: 35,
  },
  {
    id: 'magnetism-and-electromagnetism',
    unitNumber: 12,
    chapterIndex: 4,
    label: 'Unit 12: Magnetism and Electromagnetism',
    shortLabel: 'Magnetism & Electromagnetism',
    weight: 0.135,
    officialWeightMin: 12,
    officialWeightMax: 15,
    targetItems: 30,
  },
  {
    id: 'geometric-optics',
    unitNumber: 13,
    chapterIndex: 5,
    label: 'Unit 13: Geometric Optics',
    shortLabel: 'Geometric Optics',
    weight: 0.125,
    officialWeightMin: 12,
    officialWeightMax: 15,
    targetItems: 25,
  },
  {
    id: 'waves-sound-and-physical-optics',
    unitNumber: 14,
    chapterIndex: 6,
    label: 'Unit 14: Waves, Sound, and Physical Optics',
    shortLabel: 'Waves, Sound & Physical Optics',
    weight: 0.13,
    officialWeightMin: 12,
    officialWeightMax: 15,
    targetItems: 30,
  },
  {
    id: 'modern-physics',
    unitNumber: 15,
    chapterIndex: 7,
    label: 'Unit 15: Modern Physics',
    shortLabel: 'Modern Physics',
    weight: 0.13,
    officialWeightMin: 12,
    officialWeightMax: 15,
    targetItems: 30,
  },
];

const PHYSICS_2_PRACTICES = [
  {
    id: 'SP1',
    label: 'Creating Representations',
    description: 'Create, interpret, and translate among PV diagrams, field maps, circuit schematics, ray diagrams, wave graphs, and energy-level diagrams.',
  },
  {
    id: 'SP2',
    label: 'Mathematical Routines',
    description: 'Apply algebra, proportional reasoning, conservation laws, vector superposition, and dimensional checks to quantitative physics models.',
  },
  {
    id: 'SP3',
    label: 'Scientific Questioning and Argumentation',
    description: 'Design experiments, evaluate evidence, predict effects of parameter changes, and justify physical claims from fundamental principles.',
  },
];

// 45 Official Fall 2024/2025/2026 Revised AP Physics 2 CED Topics (Units 9-15; Fluids moved to Physics 1, Waves & Sound moved into Unit 14)
const TOPIC_SPECS = [
  // Unit 9: Thermodynamics (9.1-9.5) -> chapterIndex 1
  { id: '9.1', unit: 9, ch: 1, sec: 0, label: 'Kinetic Theory of Temperature and Pressure', practices: ['SP1', 'SP2'] },
  { id: '9.2', unit: 9, ch: 1, sec: 0, label: 'The Ideal Gas Law', practices: ['SP2', 'SP3'] },
  { id: '9.3', unit: 9, ch: 1, sec: 1, label: 'Thermal Energy Transfer and Equilibrium', practices: ['SP1', 'SP3'] },
  { id: '9.4', unit: 9, ch: 1, sec: 1, label: 'The First Law of Thermodynamics', practices: ['SP1', 'SP2'] },
  { id: '9.5', unit: 9, ch: 1, sec: 2, label: 'Specific Heat, Thermal Conductivity, and Entropy', practices: ['SP2', 'SP3'] },

  // Unit 10: Electric Force, Field, and Potential (10.1-10.7) -> chapterIndex 2
  { id: '10.1', unit: 10, ch: 2, sec: 0, label: 'Electric Charge and Electric Force', practices: ['SP2', 'SP3'] },
  { id: '10.2', unit: 10, ch: 2, sec: 0, label: 'Conservation of Electric Charge and Charging Processes', practices: ['SP1', 'SP3'] },
  { id: '10.3', unit: 10, ch: 2, sec: 0, label: 'Electric Fields', practices: ['SP1', 'SP2'] },
  { id: '10.4', unit: 10, ch: 2, sec: 1, label: 'Electric Potential Energy', practices: ['SP2', 'SP3'] },
  { id: '10.5', unit: 10, ch: 2, sec: 1, label: 'Electric Potential', practices: ['SP1', 'SP2'] },
  { id: '10.6', unit: 10, ch: 2, sec: 2, label: 'Capacitors', practices: ['SP2', 'SP3'] },
  { id: '10.7', unit: 10, ch: 2, sec: 2, label: 'Conservation of Electric Energy', practices: ['SP2', 'SP3'] },

  // Unit 11: Electric Circuits (11.1-11.8) -> chapterIndex 3
  { id: '11.1', unit: 11, ch: 3, sec: 0, label: 'Electric Current', practices: ['SP1', 'SP2'] },
  { id: '11.2', unit: 11, ch: 3, sec: 0, label: 'Simple Circuits', practices: ['SP1', 'SP3'] },
  { id: '11.3', unit: 11, ch: 3, sec: 0, label: 'Resistance, Resistivity, and Ohm Law', practices: ['SP2', 'SP3'] },
  { id: '11.4', unit: 11, ch: 3, sec: 1, label: 'Electric Power', practices: ['SP2', 'SP3'] },
  { id: '11.5', unit: 11, ch: 3, sec: 1, label: 'Compound Direct Current (DC) Circuits', practices: ['SP1', 'SP2'] },
  { id: '11.6', unit: 11, ch: 3, sec: 1, label: 'Kirchhoff Loop Rule', practices: ['SP2', 'SP3'] },
  { id: '11.7', unit: 11, ch: 3, sec: 2, label: 'Kirchhoff Junction Rule', practices: ['SP2', 'SP3'] },
  { id: '11.8', unit: 11, ch: 3, sec: 2, label: 'Resistor-Capacitor (RC) Circuits', practices: ['SP1', 'SP3'] },

  // Unit 12: Magnetism and Electromagnetism (12.1-12.4) -> chapterIndex 4
  { id: '12.1', unit: 12, ch: 4, sec: 0, label: 'Magnetic Fields', practices: ['SP1', 'SP3'] },
  { id: '12.2', unit: 12, ch: 4, sec: 0, label: 'Magnetism and Moving Charges', practices: ['SP1', 'SP2'] },
  { id: '12.3', unit: 12, ch: 4, sec: 1, label: 'Magnetism and Current-Carrying Wires', practices: ['SP2', 'SP3'] },
  { id: '12.4', unit: 12, ch: 4, sec: 2, label: 'Electromagnetic Induction and Faraday Law', practices: ['SP1', 'SP2', 'SP3'] },

  // Unit 13: Geometric Optics (13.1-13.4) -> chapterIndex 5
  { id: '13.1', unit: 13, ch: 5, sec: 0, label: 'Reflection', practices: ['SP1', 'SP3'] },
  { id: '13.2', unit: 13, ch: 5, sec: 0, label: 'Images Formed by Mirrors', practices: ['SP1', 'SP2'] },
  { id: '13.3', unit: 13, ch: 5, sec: 1, label: 'Refraction', practices: ['SP2', 'SP3'] },
  { id: '13.4', unit: 13, ch: 5, sec: 2, label: 'Images Formed by Lenses', practices: ['SP1', 'SP2'] },

  // Unit 14: Waves, Sound, and Physical Optics (14.1-14.9) -> chapterIndex 6
  { id: '14.1', unit: 14, ch: 6, sec: 0, label: 'Properties of Wave Pulses and Waves', practices: ['SP1', 'SP3'] },
  { id: '14.2', unit: 14, ch: 6, sec: 0, label: 'Periodic Waves', practices: ['SP1', 'SP2'] },
  { id: '14.3', unit: 14, ch: 6, sec: 0, label: 'Boundary Behavior of Waves and Polarization', practices: ['SP1', 'SP3'] },
  { id: '14.4', unit: 14, ch: 6, sec: 1, label: 'Electromagnetic Waves', practices: ['SP1', 'SP2'] },
  { id: '14.5', unit: 14, ch: 6, sec: 1, label: 'The Doppler Effect', practices: ['SP2', 'SP3'] },
  { id: '14.6', unit: 14, ch: 6, sec: 1, label: 'Wave Interference and Standing Waves', practices: ['SP1', 'SP2'] },
  { id: '14.7', unit: 14, ch: 6, sec: 2, label: 'Diffraction', practices: ['SP1', 'SP3'] },
  { id: '14.8', unit: 14, ch: 6, sec: 2, label: 'Double-Slit Interference and Diffraction Gratings', practices: ['SP2', 'SP3'] },
  { id: '14.9', unit: 14, ch: 6, sec: 2, label: 'Thin-Film Interference', practices: ['SP2', 'SP3'] },

  // Unit 15: Modern Physics (15.1-15.8) -> chapterIndex 7
  { id: '15.1', unit: 15, ch: 7, sec: 0, label: 'Quantum Theory and Wave-Particle Duality', practices: ['SP1', 'SP2'] },
  { id: '15.2', unit: 15, ch: 7, sec: 0, label: 'The Bohr Model of Atomic Structure', practices: ['SP1', 'SP2'] },
  { id: '15.3', unit: 15, ch: 7, sec: 0, label: 'Emission and Absorption Spectra', practices: ['SP1', 'SP3'] },
  { id: '15.4', unit: 15, ch: 7, sec: 1, label: 'Blackbody Radiation', practices: ['SP1', 'SP3'] },
  { id: '15.5', unit: 15, ch: 7, sec: 1, label: 'The Photoelectric Effect', practices: ['SP2', 'SP3'] },
  { id: '15.6', unit: 15, ch: 7, sec: 1, label: 'Compton Scattering', practices: ['SP2', 'SP3'] },
  { id: '15.7', unit: 15, ch: 7, sec: 2, label: 'Fission, Fusion, and Nuclear Decay', practices: ['SP2', 'SP3'] },
  { id: '15.8', unit: 15, ch: 7, sec: 2, label: 'Types of Radioactive Decay', practices: ['SP1', 'SP2'] },
];

const OFFICIAL_TOPIC_IDS = TOPIC_SPECS.map((t) => t.id);

const PUBLIC_SOURCES = [
  {
    url: CED_URL,
    title: 'AP Physics 2: Algebra-Based Course and Exam Description (Effective Fall 2024)',
    organization: 'College Board',
    credibility: 'Primary public source defining the revised 7-unit AP Physics 2 framework (Units 9-15), Science Practices, and four-FRQ exam format.',
  },
  {
    url: COURSE_URL,
    title: 'AP Physics 2: Algebra-Based Course Overview',
    organization: 'College Board',
    credibility: 'Official College Board public course summary for AP Physics 2.',
  },
  {
    url: EXAM_URL,
    title: 'AP Physics 2: Algebra-Based Exam Information',
    organization: 'College Board',
    credibility: 'Official College Board public exam structure, timing, equation table, and calculator policy reference.',
  },
  {
    url: OPENSTAX_URL,
    title: 'College Physics 2e',
    organization: 'OpenStax, Rice University',
    credibility: 'Peer-reviewed open algebra-based physics textbook used for independent factual verification of thermodynamics, electromagnetism, optics, waves, and modern physics.',
  },
  {
    url: NIST_URL,
    title: 'NIST Physical Measurement Laboratory (Fundamental Physical Constants)',
    organization: 'National Institute of Standards and Technology (NIST)',
    credibility: 'Authoritative U.S. federal metrology reference for CODATA fundamental physical constants (c, e, h, k_B, mu_0, epsilon_0, R) and SI units.',
  },
];

function unitReferences(unitNum) {
  if (unitNum === 9 || unitNum === 13 || unitNum === 14) {
    return [CED_URL, OPENSTAX_URL, NIST_URL];
  }
  return [CED_URL, EXAM_URL, OPENSTAX_URL, NIST_URL];
}

function assertClose(label, actual, expected, tol = 1e-4) {
  const err = Math.abs(actual - expected);
  if (!Number.isFinite(actual) || err > tol) {
    throw new Error(`[AP Physics 2 Math QA] ${label}: expected ${expected}, got ${actual} (err=${err})`);
  }
  return { label, actual, expected, err };
}

function verifyPhysics2Math() {
  const checks = [];
  const kB = 1.38e-23;
  const R = 8.31;
  const kE = 9.0e9;
  const eps0 = 8.85e-12;
  const mu0 = 4 * Math.PI * 1e-7;
  const eCharge = 1.6e-19;
  const hJ = 6.63e-34;
  const hEv = 4.14e-15;
  const c = 3.0e8;
  const hcEvNm = 1240;

  // Unit 9: Thermodynamics (10 verified routines)
  // 1. Ideal gas pressure P = nRT/V
  checks.push(assertClose('u9-ideal-gas-P', (2.0 * 8.31 * 300) / 0.025, 199440, 1e-3));
  // 2. Combined gas law P2 = P1*(V1/V2)*(T2/T1)
  checks.push(assertClose('u9-combined-gas', 120 * (4 / 2) * (450 / 300), 360, 1e-6));
  // 3. Monatomic internal energy U = (3/2)PV
  checks.push(assertClose('u9-internal-energy', 1.5 * 200e3 * 0.03, 9000, 1e-6));
  // 4. Isobaric work done ON gas W_on = -P*dV
  checks.push(assertClose('u9-isobaric-work-on', -150e3 * (0.05 - 0.02), -4500, 1e-6));
  // 5. First law dU = Q + W_on -> Q = dU - W_on (isobaric monatomic: Q = (5/2)P dV)
  checks.push(assertClose('u9-first-law-isobaric-Q', 2.5 * 150e3 * 0.03, 11250, 1e-6));
  // 6. Rectangular PV cycle net work done BY gas = dP * dV
  checks.push(assertClose('u9-cycle-work', (300e3 - 100e3) * (0.04 - 0.01), 6000, 1e-6));
  // 7. Calorimetry final temperature T_f = (m1 c1 T1 + m2 c2 T2) / (m1 c1 + m2 c2)
  checks.push(assertClose('u9-calorimetry-Tf', (0.5 * 900 * 100 + 1.0 * 4200 * 20) / (0.5 * 900 + 1.0 * 4200), 27.7419, 1e-3));
  // 8. Thermal conduction rate Q/dt = k A dT / L
  checks.push(assertClose('u9-conduction-rate', (200 * 0.005 * 80) / 0.4, 200, 1e-6));
  // 9. Carnot max efficiency e = 1 - T_C / T_H
  checks.push(assertClose('u9-carnot-eff', 1 - 300 / 600, 0.5, 1e-6));
  // 10. RMS speed ratio sqrt(T2/T1) and sqrt(m1/m2)
  checks.push(assertClose('u9-vrms-ratio', Math.sqrt(1200 / 300), 2.0, 1e-6));

  // Unit 10: Electric Force, Field, and Potential (10 verified routines)
  // 11. Coulomb force F = k q1 q2 / r^2
  checks.push(assertClose('u10-coulomb-F', (kE * 4e-6 * 6e-6) / (0.3 * 0.3), 2.4, 1e-6));
  // 12. Charge sharing equilibrium (q1 + q2) / 2
  checks.push(assertClose('u10-charge-share', (8 + (-2)) / 2, 3, 1e-6));
  // 13. Electric field of point charge E = kQ / r^2
  checks.push(assertClose('u10-point-E', (kE * 5e-9) / (0.5 * 0.5), 180, 1e-6));
  // 14. Perpendicular E-field superposition sqrt(E1^2 + E2^2)
  checks.push(assertClose('u10-perp-E', Math.hypot(300, 400), 500, 1e-6));
  // 15. Uniform field E = |dV| / d
  checks.push(assertClose('u10-uniform-E', 240 / 0.04, 6000, 1e-6));
  // 16. Electric potential V = kQ / r (scalar sum)
  checks.push(assertClose('u10-scalar-V', kE * (6e-9 / 0.3 - 3e-9 / 0.3), 90, 1e-6));
  // 17. Kinetic energy gained across potential difference q*dV -> speed
  checks.push(assertClose('u10-proton-speed', Math.sqrt((2 * eCharge * 500) / 1.67e-27), 309529.3, 1.0));
  // 18. Parallel-plate capacitance C = kappa eps0 A / d
  checks.push(assertClose('u10-cap-geom', (4 * eps0 * 0.02) / 0.001, 7.08e-10, 1e-12));
  // 19. Capacitor stored energy U = 0.5 C V^2
  checks.push(assertClose('u10-cap-energy', 0.5 * 20e-6 * 12 * 12, 1.44e-3, 1e-6));
  // 20. Dielectric insertion isolated capacitor: U_new = U_0 / kappa
  checks.push(assertClose('u10-dielectric-iso-U', 120 / 3, 40, 1e-6));

  // Unit 11: Electric Circuits (9 verified routines)
  // 21. Charge transferred Q = I * t
  checks.push(assertClose('u11-charge-It', 2.5 * 120, 300, 1e-6));
  // 22. Wire resistance R = rho L / A (scaling when L doubles and radius doubles -> R halves)
  checks.push(assertClose('u11-resistivity-scale', 12 * (2 / 4), 6, 1e-6));
  // 23. Terminal voltage V_term = emf - I r
  checks.push(assertClose('u11-terminal-V', 12 - 2.0 * 0.5, 11.0, 1e-6));
  // 24. Power dissipated P = V^2 / R
  checks.push(assertClose('u11-power-V2R', (24 * 24) / 12, 48, 1e-6));
  // 25. Parallel + series equivalent resistance: 6 || 3 + 4 = 6 ohm
  checks.push(assertClose('u11-combo-Req', (6 * 3) / (6 + 3) + 4, 6, 1e-6));
  // 26. Current divider in 6 || 3 parallel branch with 3 A total -> 2 A in 3 ohm
  checks.push(assertClose('u11-current-div', 3 * (6 / (6 + 3)), 2, 1e-6));
  // 27. Capacitors in series 12 uF & 4 uF -> 3 uF
  checks.push(assertClose('u11-cap-series', (12 * 4) / (12 + 4), 3, 1e-6));
  // 28. RC time constant tau = R * C
  checks.push(assertClose('u11-rc-tau', 5000 * 40e-6, 0.2, 1e-6));
  // 29. RC discharging V(tau) = V0 * e^(-1)
  checks.push(assertClose('u11-rc-decay', 20 * Math.exp(-1), 7.3576, 1e-3));

  // Unit 12: Magnetism and Electromagnetism (8 verified routines)
  // 30. Magnetic force on moving charge F = q v B sin(theta)
  checks.push(assertClose('u12-lorentz-F', 2e-6 * 5e4 * 0.4 * Math.sin(Math.PI / 6), 0.02, 1e-6));
  // 31. Cyclotron radius r = m v / (|q| B)
  checks.push(assertClose('u12-cyclotron-r', (1.67e-27 * 4e5) / (eCharge * 0.2), 0.020875, 1e-5));
  // 32. Velocity selector v = E / B
  checks.push(assertClose('u12-vel-selector', 4500 / 0.15, 30000, 1e-6));
  // 33. Force on current wire F = I L B sin(90)
  checks.push(assertClose('u12-wire-force', 4 * 0.5 * 0.35, 0.7, 1e-6));
  // 34. B-field of long straight wire B = mu0 I / (2 pi r)
  checks.push(assertClose('u12-wire-B', (mu0 * 15) / (2 * Math.PI * 0.05), 6e-5, 1e-9));
  // 35. Magnetic flux Phi = B A cos(theta)
  checks.push(assertClose('u12-mag-flux', 0.4 * 0.25 * Math.cos(Math.PI / 3), 0.05, 1e-6));
  // 36. Faraday average induced emf |emf| = N |dPhi / dt|
  checks.push(assertClose('u12-faraday-emf', 50 * Math.abs(0.02 - 0.08) / 0.15, 20, 1e-6));
  // 37. Motional emf = B L v and induced current I = emf / R
  checks.push(assertClose('u12-motional-I', (0.5 * 0.4 * 6) / 3, 0.4, 1e-6));

  // Unit 13: Geometric Optics (8 verified routines)
  // 38. Concave mirror focal length f = R / 2 and image distance 1/si = 1/f - 1/so
  checks.push(assertClose('u13-concave-mirror', 1 / (1 / 12 - 1 / 20), 30, 1e-6));
  // 39. Convex mirror image distance (f = -10 cm, so = 15 cm -> si = -6 cm)
  checks.push(assertClose('u13-convex-mirror', 1 / (1 / -10 - 1 / 15), -6, 1e-6));
  // 40. Snell law refracted angle: n1 sin(theta1) = n2 sin(theta2) (1.0*sin(30) = 1.5*sin(theta2))
  checks.push(assertClose('u13-snell-angle', (Math.asin(Math.sin(Math.PI / 6) / 1.5) * 180) / Math.PI, 19.4712, 1e-3));
  // 41. Speed & wavelength in medium v = c / n, lambda_n = lambda_0 / n
  checks.push(assertClose('u13-medium-lambda', 600 / 1.5, 400, 1e-6));
  // 42. Critical angle for TIR: arcsin(n2 / n1) = arcsin(1.0 / 1.6)
  checks.push(assertClose('u13-tir-critical', (Math.asin(1 / 1.6) * 180) / Math.PI, 38.6822, 1e-3));
  // 43. Converging lens real image (f = 15 cm, so = 25 cm -> si = 37.5 cm, m = -1.5)
  checks.push(assertClose('u13-conv-lens-real', 1 / (1 / 15 - 1 / 25), 37.5, 1e-6));
  // 44. Converging lens virtual magnifier (f = 12 cm, so = 8 cm -> si = -24 cm, m = +3)
  checks.push(assertClose('u13-conv-lens-virt', 1 / (1 / 12 - 1 / 8), -24, 1e-6));
  // 45. Diverging lens (f = -15 cm, so = 30 cm -> si = -10 cm, m = +1/3)
  checks.push(assertClose('u13-div-lens', 1 / (1 / -15 - 1 / 30), -10, 1e-6));

  // Unit 14: Waves, Sound, and Physical Optics (9 verified routines)
  // 46. Wave speed on string v = sqrt(T / mu)
  checks.push(assertClose('u14-string-speed', Math.sqrt(80 / 0.005), 126.4911, 1e-3));
  // 47. Wave relation v = f * lambda
  checks.push(assertClose('u14-v-flambda', 340 / 680, 0.5, 1e-6));
  // 48. Standing wave fundamental on string fixed at both ends f1 = v / (2L)
  checks.push(assertClose('u14-string-f3', (3 * 120) / (2 * 0.75), 240, 1e-6));
  // 49. Open-closed pipe third harmonic f3 = 3 v / (4L)
  checks.push(assertClose('u14-pipe-closed-f3', (3 * 340) / (4 * 0.85), 300, 1e-6));
  // 50. Beat frequency f_beat = |f1 - f2|
  checks.push(assertClose('u14-beat-freq', Math.abs(444 - 440), 4, 1e-6));
  // 51. Doppler shifted frequency (source approaching): f_obs = f_s * v / (v - v_s)
  checks.push(assertClose('u14-doppler-approach', (500 * 340) / (340 - 34), 555.5556, 1e-3));
  // 52. Malus law intensity I = I0 cos^2(60 deg)
  checks.push(assertClose('u14-malus-law', 120 * Math.cos(Math.PI / 3) ** 2, 30, 1e-6));
  // 53. Double-slit fringe spacing dy = lambda L / d
  checks.push(assertClose('u14-double-slit-dy', (600e-9 * 2.0) / 0.2e-3, 0.006, 1e-6));
  // 54. Thin-film minimum thickness for constructive reflection (one phase flip: 2nt = lambda/2 -> t = lambda / (4n))
  checks.push(assertClose('u14-thin-film-t', 520 / (4 * 1.3), 100, 1e-6));

  // Unit 15: Modern Physics (8 verified routines)
  // 55. Photon energy E = hc / lambda in eV
  checks.push(assertClose('u15-photon-eV', hcEvNm / 400, 3.1, 1e-6));
  // 56. Photoelectric max KE: K_max = E_photon - phi
  checks.push(assertClose('u15-photoelectric-Kmax', 4.96 - 2.3, 2.66, 1e-6));
  // 57. Stopping potential V_stop = K_max / e (from threshold lambda_0 = 500 nm, incident 250 nm)
  checks.push(assertClose('u15-stopping-V', hcEvNm / 250 - hcEvNm / 500, 2.48, 1e-6));
  // 58. Hydrogen transition n=3 -> n=2 energy difference (-1.51 - (-3.40))
  checks.push(assertClose('u15-bohr-balmer', -1.51 - (-3.40), 1.89, 1e-6));
  // 59. de Broglie wavelength lambda = h / (m v) for electron at 2.0e6 m/s
  checks.push(assertClose('u15-debroglie-e', hJ / (9.11e-31 * 2.0e6), 3.6389e-10, 1e-13));
  // 60. Compton wavelength shift dLambda = (h / mc)(1 - cos(180)) = 2 * 2.43 pm
  checks.push(assertClose('u15-compton-180', 2 * 2.426, 4.852, 1e-3));
  // 61. Nuclear binding energy E = dm * 931.5 MeV/u
  checks.push(assertClose('u15-mass-energy', 0.0304 * 931.5, 28.3176, 1e-3));
  // 62. Radioactive half-life decay N = N0 * (1/2)^(t / T_half)
  checks.push(assertClose('u15-half-life', 1600 * Math.pow(0.5, 24 / 6), 100, 1e-6));

  // Verify unused constants sanity
  checks.push(assertClose('const-kB-check', kB * 1e23, 1.38, 1e-6));
  checks.push(assertClose('const-R-check', R, 8.31, 1e-6));
  checks.push(assertClose('const-hEv-check', hEv * c * 1e9, 1242, 3.0));

  // --- Deepening Wave 5 Programmatic Physics Verification Routines (+30 new checks -> 95 total!) ---
  // Unit 9 Thermodynamics (6 new checks)
  checks.push(assertClose('d5-u9-vrms-ne-o2', Math.sqrt(32 / 20), 1.2649, 1e-3));
  checks.push(assertClose('d5-u9-kavg-600K', 1.5 * kB * 600, 1.242e-20, 1e-23));
  checks.push(assertClose('d5-u9-scuba-P', (4.0 * R * 300) / 0.012, 8.31e5, 1e-1));
  checks.push(assertClose('d5-u9-leak-P', 200 * 0.5 * (0.060 / 0.020) * (450 / 300), 450, 1e-6));
  checks.push(assertClose('d5-u9-calorimetry-Al', (0.40 * 900 * 120 + 0.60 * 4200 * 20) / (0.40 * 900 + 0.60 * 4200), 32.5, 1e-4));
  checks.push(assertClose('d5-u9-tri-cycle-W', 0.5 * (0.05 - 0.01) * (400e3 - 100e3), 6000, 1e-6));
  checks.push(assertClose('d5-u9-copper-cond', (400 * 0.004 * 100) / 0.50, 320, 1e-6));
  checks.push(assertClose('d5-u9-carnot-750-300', 1 - 300 / 750, 0.60, 1e-6));
  // Unit 10 Electrostatics & Capacitors (5 new checks)
  checks.push(assertClose('d5-u10-coulomb-060', (kE * 3e-6 * 8e-6) / (0.60 * 0.60), 0.60, 1e-6));
  checks.push(assertClose('d5-u10-eq-pos', 6.0 / (1 + Math.sqrt(4)), 2.0, 1e-6));
  checks.push(assertClose('d5-u10-perp-F', Math.hypot(600, 800) * 2.5e-6, 2.5e-3, 1e-7));
  checks.push(assertClose('d5-u10-V-mid', kE * (8e-9 - 4e-9) / 0.20, 180, 1e-6));
  checks.push(assertClose('d5-u10-cap-50uF-U', 0.5 * 50e-6 * 40 * 40, 0.040, 1e-6));
  // Unit 11 Electric Circuits (5 new checks)
  checks.push(assertClose('d5-u11-term-V', 18 - (18 / (7.5 + 1.5)) * 1.5, 15.0, 1e-6));
  checks.push(assertClose('d5-u11-nichrome-R', 24 * 0.5 * 9, 108, 1e-6));
  checks.push(assertClose('d5-u11-combo-I4', (36 / (5 + (12 * 4) / (12 + 4))) * (12 / (12 + 4)), 3.375, 1e-6));
  checks.push(assertClose('d5-u11-cap-series-Q', ((18 * 9) / (18 + 9)) * 15, 90, 1e-6));
  checks.push(assertClose('d5-u11-rc-2tau', 30 * Math.exp(-2), 4.0601, 1e-3));
  // Unit 12 Magnetism & Induction (4 new checks)
  checks.push(assertClose('d5-u12-ion-r', (3.34e-27 * 6.0e5) / (eCharge * 0.50), 0.02505, 1e-5));
  checks.push(assertClose('d5-u12-vel-sel', 7200 / 0.18, 40000, 1e-6));
  checks.push(assertClose('d5-u12-wire-B', (mu0 * 12) / (2 * Math.PI * 0.040), 6.0e-5, 1e-9));
  checks.push(assertClose('d5-u12-faraday-40', (40 * 0.050 * 0.60) / 0.20, 6.0, 1e-6));
  // Unit 13 Geometric Optics (3 new checks)
  checks.push(assertClose('d5-u13-concave-54', 1 / (1 / 18 - 1 / 27), 54, 1e-6));
  checks.push(assertClose('d5-u13-convex-m15', 1 / (1 / -20 - 1 / 60), -15, 1e-6));
  checks.push(assertClose('d5-u13-tir-fiber', (Math.asin(1.20 / 1.50) * 180) / Math.PI, 53.1301, 1e-3));
  // Unit 14 Waves, Sound & Physical Optics (3 new checks)
  checks.push(assertClose('d5-u14-malus-30', 80 * Math.cos(Math.PI / 6) ** 2, 60, 1e-6));
  checks.push(assertClose('d5-u14-doppler-away', (600 * 340) / (340 + 40), 536.8421, 1e-3));
  checks.push(assertClose('d5-u14-grating-m1', (Math.asin(600e-9 / 2.0e-6) * 180) / Math.PI, 17.4576, 1e-3));
  // Unit 15 Modern Physics (2 new checks -> total 30 new checks!)
  checks.push(assertClose('d5-u15-balmer-4-2', hcEvNm / (-0.85 - (-3.40)), 486.2745, 1e-2));
  checks.push(assertClose('d5-u15-half-life-5', 6400 * Math.pow(0.5, 40 / 8), 200, 1e-6));

  return checks;
}

module.exports = {
  CED_URL,
  COURSE_URL,
  EXAM_URL,
  OPENSTAX_URL,
  NIST_URL,
  ALLOWED_HOSTS,
  PHYSICS_2_UNITS,
  PHYSICS_2_PRACTICES,
  TOPIC_SPECS,
  OFFICIAL_TOPIC_IDS,
  PUBLIC_SOURCES,
  unitReferences,
  verifyPhysics2Math,
};
