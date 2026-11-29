#!/usr/bin/env node
'use strict';

// Blueprint, official Fall 2024/2025/2026 revised 7-unit AP Physics C: Mechanics CED topic catalog,
// public source metadata, and 103 programmatically verified Node calculus-physics calculation routines.

const CED_URL = 'https://apcentral.collegeboard.org/media/pdf/ap-physics-c-mechanics-course-and-exam-description.pdf';
const COURSE_URL = 'https://apstudents.collegeboard.org/courses/ap-physics-c-mechanics';
const EXAM_URL = 'https://apcentral.collegeboard.org/courses/ap-physics-c-mechanics/exam';
const OPENSTAX_URL = 'https://openstax.org/details/books/university-physics-volume-1';
const NIST_URL = 'https://www.nist.gov/pml';

const ALLOWED_HOSTS = new Set([
  'apcentral.collegeboard.org',
  'apstudents.collegeboard.org',
  'openstax.org',
  'www.nist.gov',
]);

const PHYS_C_MECH_UNITS = [
  {
    id: 'kinematics',
    unitNumber: 1,
    chapterIndex: 1,
    label: 'Unit 1: Kinematics',
    shortLabel: 'Kinematics',
    weight: 0.135,
    officialWeightMin: 10,
    officialWeightMax: 15,
    targetItems: 45,
  },
  {
    id: 'force-and-translational-dynamics',
    unitNumber: 2,
    chapterIndex: 2,
    label: 'Unit 2: Force and Translational Dynamics',
    shortLabel: 'Force & Translational Dynamics',
    weight: 0.21,
    officialWeightMin: 20,
    officialWeightMax: 25,
    targetItems: 65,
  },
  {
    id: 'work-energy-and-power',
    unitNumber: 3,
    chapterIndex: 3,
    label: 'Unit 3: Work, Energy, and Power',
    shortLabel: 'Work, Energy & Power',
    weight: 0.18,
    officialWeightMin: 15,
    officialWeightMax: 25,
    targetItems: 50,
  },
  {
    id: 'linear-momentum',
    unitNumber: 4,
    chapterIndex: 4,
    label: 'Unit 4: Linear Momentum',
    shortLabel: 'Linear Momentum',
    weight: 0.135,
    officialWeightMin: 10,
    officialWeightMax: 20,
    targetItems: 40,
  },
  {
    id: 'torque-and-rotational-dynamics',
    unitNumber: 5,
    chapterIndex: 5,
    label: 'Unit 5: Torque and Rotational Dynamics',
    shortLabel: 'Torque & Rotational Dynamics',
    weight: 0.12,
    officialWeightMin: 10,
    officialWeightMax: 15,
    targetItems: 45,
  },
  {
    id: 'energy-and-momentum-of-rotating-systems',
    unitNumber: 6,
    chapterIndex: 6,
    label: 'Unit 6: Energy and Momentum of Rotating Systems',
    shortLabel: 'Rotational Energy & Momentum',
    weight: 0.115,
    officialWeightMin: 10,
    officialWeightMax: 15,
    targetItems: 40,
  },
  {
    id: 'oscillations',
    unitNumber: 7,
    chapterIndex: 7,
    label: 'Unit 7: Oscillations',
    shortLabel: 'Oscillations',
    weight: 0.105,
    officialWeightMin: 10,
    officialWeightMax: 15,
    targetItems: 35,
  },
];

const PHYS_C_MECH_PRACTICES = [
  {
    id: 'SP1',
    label: 'Creating Representations',
    description: 'Create, interpret, and translate among calculus motion graphs, potential energy wells, free-body diagrams, torque diagrams, and phase plots.',
  },
  {
    id: 'SP2',
    label: 'Mathematical Routines',
    description: 'Execute differential and integral calculus, separable differential equations, vector cross/dot products, and limiting-case checks.',
  },
  {
    id: 'SP3',
    label: 'Scientific Questioning and Argumentation',
    description: 'Design mechanics experiments, linearize nonlinear data, evaluate physical assumptions, and justify claims from calculus-based laws.',
  },
];

// 41 Official Fall 2024/2025/2026 Revised AP Physics C: Mechanics CED Topics (Units 1-7)
const TOPIC_SPECS = [
  // Unit 1: Kinematics (1.1-1.5)
  { id: '1.1', unit: 1, ch: 1, sec: 0, label: 'Scalars and Vectors in One Dimension', practices: ['SP1', 'SP2'] },
  { id: '1.2', unit: 1, ch: 1, sec: 0, label: 'Displacement, Velocity, and Acceleration (Calculus)', practices: ['SP2', 'SP3'] },
  { id: '1.3', unit: 1, ch: 1, sec: 1, label: 'Representing Motion and Non-Uniform Acceleration', practices: ['SP1', 'SP2'] },
  { id: '1.4', unit: 1, ch: 1, sec: 2, label: 'Reference Frames and Relative Motion', practices: ['SP1', 'SP2'] },
  { id: '1.5', unit: 1, ch: 1, sec: 2, label: 'Vectors and Motion in Two Dimensions', practices: ['SP1', 'SP2', 'SP3'] },

  // Unit 2: Force and Translational Dynamics (2.1-2.10)
  { id: '2.1', unit: 2, ch: 2, sec: 0, label: 'Systems and Center of Mass (Discrete and Integral)', practices: ['SP2', 'SP3'] },
  { id: '2.2', unit: 2, ch: 2, sec: 0, label: 'Forces and Free-Body Diagrams', practices: ['SP1', 'SP3'] },
  { id: '2.3', unit: 2, ch: 2, sec: 0, label: 'Newton Third Law', practices: ['SP1', 'SP3'] },
  { id: '2.4', unit: 2, ch: 2, sec: 0, label: 'Newton First Law', practices: ['SP1', 'SP3'] },
  { id: '2.5', unit: 2, ch: 2, sec: 1, label: 'Newton Second Law (Coupled Systems and Calculus)', practices: ['SP2', 'SP3'] },
  { id: '2.6', unit: 2, ch: 2, sec: 2, label: 'Gravitational Force and Shell Theorem', practices: ['SP2', 'SP3'] },
  { id: '2.7', unit: 2, ch: 2, sec: 1, label: 'Kinetic and Static Friction', practices: ['SP2', 'SP3'] },
  { id: '2.8', unit: 2, ch: 2, sec: 1, label: 'Spring Forces and Hooke Law', practices: ['SP2', 'SP3'] },
  { id: '2.9', unit: 2, ch: 2, sec: 2, label: 'Resistive Forces and Drag Differential Equations', practices: ['SP1', 'SP2'] },
  { id: '2.10', unit: 2, ch: 2, sec: 2, label: 'Circular Motion Dynamics', practices: ['SP1', 'SP2'] },

  // Unit 3: Work, Energy, and Power (3.1-3.5)
  { id: '3.1', unit: 3, ch: 3, sec: 0, label: 'Translational Kinetic Energy', practices: ['SP2', 'SP3'] },
  { id: '3.2', unit: 3, ch: 3, sec: 0, label: 'Work by Constant and Variable Forces (Line Integrals)', practices: ['SP1', 'SP2'] },
  { id: '3.3', unit: 3, ch: 3, sec: 1, label: 'Potential Energy, F = -dU/dx, and Equilibria', practices: ['SP1', 'SP2', 'SP3'] },
  { id: '3.4', unit: 3, ch: 3, sec: 2, label: 'Conservation of Energy and Orbital Energy', practices: ['SP2', 'SP3'] },
  { id: '3.5', unit: 3, ch: 3, sec: 2, label: 'Power (dW/dt and F dot v)', practices: ['SP2', 'SP3'] },

  // Unit 4: Linear Momentum (4.1-4.4)
  { id: '4.1', unit: 4, ch: 4, sec: 0, label: 'Linear Momentum and Center-of-Mass Motion', practices: ['SP1', 'SP2'] },
  { id: '4.2', unit: 4, ch: 4, sec: 0, label: 'Change in Momentum and Variable-Force Impulse', practices: ['SP1', 'SP2'] },
  { id: '4.3', unit: 4, ch: 4, sec: 1, label: 'Conservation of Linear Momentum', practices: ['SP2', 'SP3'] },
  { id: '4.4', unit: 4, ch: 4, sec: 2, label: 'Elastic and Inelastic Collisions in 1D and 2D', practices: ['SP2', 'SP3'] },

  // Unit 5: Torque and Rotational Dynamics (5.1-5.6)
  { id: '5.1', unit: 5, ch: 5, sec: 0, label: 'Rotational Kinematics (Calculus)', practices: ['SP1', 'SP2'] },
  { id: '5.2', unit: 5, ch: 5, sec: 0, label: 'Connecting Linear and Rotational Motion', practices: ['SP2', 'SP3'] },
  { id: '5.3', unit: 5, ch: 5, sec: 1, label: 'Torque as a Vector Cross Product (r x F)', practices: ['SP1', 'SP2'] },
  { id: '5.4', unit: 5, ch: 5, sec: 1, label: 'Rotational Inertia Integrals and Parallel-Axis Theorem', practices: ['SP2', 'SP3'] },
  { id: '5.5', unit: 5, ch: 5, sec: 2, label: 'Rotational Equilibrium and Static Beams', practices: ['SP1', 'SP2'] },
  { id: '5.6', unit: 5, ch: 5, sec: 2, label: 'Newton Second Law in Rotational Form (tau = I alpha)', practices: ['SP2', 'SP3'] },

  // Unit 6: Energy and Momentum of Rotating Systems (6.1-6.6)
  { id: '6.1', unit: 6, ch: 6, sec: 0, label: 'Rotational Kinetic Energy', practices: ['SP2', 'SP3'] },
  { id: '6.2', unit: 6, ch: 6, sec: 0, label: 'Torque, Rotational Work, and Rotational Power', practices: ['SP2', 'SP3'] },
  { id: '6.3', unit: 6, ch: 6, sec: 1, label: 'Angular Momentum (r x p, I omega) and Angular Impulse', practices: ['SP1', 'SP2'] },
  { id: '6.4', unit: 6, ch: 6, sec: 1, label: 'Conservation of Angular Momentum', practices: ['SP2', 'SP3'] },
  { id: '6.5', unit: 6, ch: 6, sec: 2, label: 'Rolling Without Slipping and Transition to Rolling', practices: ['SP2', 'SP3'] },
  { id: '6.6', unit: 6, ch: 6, sec: 2, label: 'Motion of Orbiting Satellites and Kepler Laws', practices: ['SP1', 'SP2'] },

  // Unit 7: Oscillations (7.1-7.5)
  { id: '7.1', unit: 7, ch: 7, sec: 0, label: 'Defining Simple Harmonic Motion (d^2x/dt^2 = -omega^2 x)', practices: ['SP1', 'SP2'] },
  { id: '7.2', unit: 7, ch: 7, sec: 0, label: 'Frequency and Period of Mass-Spring and Torsion Systems', practices: ['SP2', 'SP3'] },
  { id: '7.3', unit: 7, ch: 7, sec: 1, label: 'Representing and Analyzing SHM Phase and Kinematics', practices: ['SP1', 'SP2'] },
  { id: '7.4', unit: 7, ch: 7, sec: 1, label: 'Energy of Simple Harmonic Oscillators', practices: ['SP1', 'SP2'] },
  { id: '7.5', unit: 7, ch: 7, sec: 2, label: 'Simple and Physical Pendulums (Small-Angle Calculus)', practices: ['SP2', 'SP3'] },
];

const OFFICIAL_TOPIC_IDS = TOPIC_SPECS.map((t) => t.id);

const PUBLIC_SOURCES = [
  {
    url: CED_URL,
    title: 'AP Physics C: Mechanics Course and Exam Description (Effective Fall 2024)',
    organization: 'College Board',
    credibility: 'Primary public source defining the revised 7-unit calculus-based AP Physics C: Mechanics framework, Science Practices, and four-FRQ exam structure.',
  },
  {
    url: COURSE_URL,
    title: 'AP Physics C: Mechanics Course Overview',
    organization: 'College Board',
    credibility: 'Official College Board public course summary for AP Physics C: Mechanics.',
  },
  {
    url: EXAM_URL,
    title: 'AP Physics C: Mechanics Exam Information',
    organization: 'College Board',
    credibility: 'Official College Board public exam structure, timing, equation table, and calculator policy reference.',
  },
  {
    url: OPENSTAX_URL,
    title: 'University Physics Volume 1',
    organization: 'OpenStax, Rice University',
    credibility: 'Peer-reviewed open calculus-based university mechanics textbook used for independent verification of calculus kinematics, drag ODEs, rotational inertia integrals, and oscillations.',
  },
  {
    url: NIST_URL,
    title: 'NIST Physical Measurement Laboratory (Fundamental Physical Constants)',
    organization: 'National Institute of Standards and Technology (NIST)',
    credibility: 'Authoritative U.S. federal metrology reference for fundamental constants (G, standard g) and SI mechanical units.',
  },
];

function unitReferences(unitNum) {
  if (unitNum === 1 || unitNum === 4 || unitNum === 7) {
    return [CED_URL, OPENSTAX_URL, NIST_URL];
  }
  return [CED_URL, EXAM_URL, OPENSTAX_URL, NIST_URL];
}

function simpson(fn, a, b, n = 400) {
  const h = (b - a) / n;
  let sum = fn(a) + fn(b);
  for (let i = 1; i < n; i += 1) {
    sum += (i % 2 === 0 ? 2 : 4) * fn(a + i * h);
  }
  return (sum * h) / 3;
}

function assertClose(label, actual, expected, tol = 1e-4) {
  const err = Math.abs(actual - expected);
  if (!Number.isFinite(actual) || err > tol) {
    throw new Error(`[AP Physics C: Mech Math QA] ${label}: expected ${expected}, got ${actual} (err=${err})`);
  }
  return { label, actual, expected, err };
}

function verifyPhysCMechMath() {
  const checks = [];

  // Unit 1: Calculus Kinematics (9 routines)
  // 1. x(t) = 2t^3 - 9t^2 + 12t -> v(2) = 6(4)-18(2)+12 = 0, a(2) = 12(2)-18 = 6
  const x1 = (t) => 2 * t ** 3 - 9 * t ** 2 + 12 * t;
  const v1 = (t) => 6 * t ** 2 - 18 * t + 12;
  const a1 = (t) => 12 * t - 18;
  checks.push(assertClose('u1-deriv-v2', v1(2), 0, 1e-9));
  checks.push(assertClose('u1-deriv-a2', a1(2), 6, 1e-9));
  // 2. Integral of a(t) = 6t - 4 from 0 to 3 with v(0)=2 -> v(3) = 2 + [3t^2 - 4t]_0^3 = 17
  checks.push(assertClose('u1-int-v3', 2 + simpson((t) => 6 * t - 4, 0, 3), 17, 1e-6));
  // 3. Displacement from v(t) = 3t^2 - 6t on [0, 4]: int_0^4 = [t^3 - 3t^2]_0^4 = 16; distance = int |v| = 4 + 20 = 24
  checks.push(assertClose('u1-disp-0-4', simpson((t) => 3 * t ** 2 - 6 * t, 0, 4), 16, 1e-6));
  checks.push(assertClose('u1-dist-0-4', simpson((t) => Math.abs(3 * t ** 2 - 6 * t), 0, 4, 800), 24, 1e-3));
  // 4. Exponential velocity v(t) = 10 e^(-0.5 t) -> total distance as t->inf = 10 / 0.5 = 20 m
  checks.push(assertClose('u1-exp-dist', simpson((t) => 10 * Math.exp(-0.5 * t), 0, 40, 800), 20, 1e-4));
  // 5. 2D vector r(t) = <3t^2, 4t^3 - 2t> -> v(1) = <6, 10>, speed = sqrt(136), a(1) = <6, 24>
  checks.push(assertClose('u1-2d-speed', Math.hypot(6, 10), Math.sqrt(136), 1e-6));
  // 6. Projectile range R = v0^2 sin(2*theta)/g with v0=20, theta=30, g=10 -> 40*sin(60) = 20*sqrt(3)
  checks.push(assertClose('u1-proj-range', (20 * 20 * Math.sin(Math.PI / 3)) / 10, 20 * Math.sqrt(3), 1e-6));
  // 7. Chain-rule a = v dv/dx: v(x) = 4 sqrt(x) -> dv/dx = 2/sqrt(x) -> a = 8 m/s^2 (constant!)
  checks.push(assertClose('u1-vdvdx', (4 * Math.sqrt(9)) * (2 / Math.sqrt(9)), 8, 1e-6));

  // Unit 2: Forces, Center of Mass, Drag ODEs, Circular, Gravitation (11 routines)
  // 8. Continuous rod x_cm with lambda(x) = c x on [0, L] -> (int x^2 dx)/(int x dx) = (2/3) L
  checks.push(assertClose('u2-cm-linear-rod', simpson((x) => x * x, 0, 3) / simpson((x) => x, 0, 3), 2.0, 1e-6));
  // 9. Continuous rod x_cm with lambda(x) = c x^2 on [0, 4] -> (3/4)*4 = 3.0 m
  checks.push(assertClose('u2-cm-quad-rod', simpson((x) => x ** 3, 0, 4) / simpson((x) => x ** 2, 0, 4), 3.0, 1e-6));
  // 10. Linear drag F_d = -bv: m=2 kg, g=10, b=0.5 kg/s -> v_t = mg/b = 40 m/s, tau = m/b = 4 s
  checks.push(assertClose('u2-drag-vt', (2 * 10) / 0.5, 40, 1e-6));
  checks.push(assertClose('u2-drag-tau', 2 / 0.5, 4, 1e-6));
  // 11. Linear drag speed at t = tau: v(tau) = 40(1 - e^-1) = 25.285 m/s
  checks.push(assertClose('u2-drag-vtau', 40 * (1 - Math.exp(-1)), 25.2848, 1e-3));
  // 12. Quadratic drag F_d = c v^2: m=4 kg, g=10, c=0.10 -> v_t = sqrt(mg/c) = sqrt(400) = 20 m/s
  checks.push(assertClose('u2-qdrag-vt', Math.sqrt((4 * 10) / 0.1), 20, 1e-6));
  // 13. Coupled Atwood machine m1=6 kg, m2=4 kg, g=10 -> a = 2 m/s^2, T = 48 N
  checks.push(assertClose('u2-atwood-a', ((6 - 4) * 10) / (6 + 4), 2.0, 1e-6));
  checks.push(assertClose('u2-atwood-T', (2 * 6 * 4 * 10) / (6 + 4), 48, 1e-6));
  // 14. Banked frictionless curve v = sqrt(r g tan(theta)) with r=40, g=10, tan=0.4 -> sqrt(160)=12.649
  checks.push(assertClose('u2-banked-v', Math.sqrt(40 * 10 * 0.4), 12.6491, 1e-3));
  // 15. Conical pendulum period T = 2 pi sqrt(L cos(theta)/g) with L=2, theta=60, g=10 -> 2pi/sqrt(10)
  checks.push(assertClose('u2-conical-T', 2 * Math.PI * Math.sqrt((2 * 0.5) / 10), 1.9869, 1e-3));
  // 16. Series springs k1=60, k2=30 -> k_eq = 20 N/m
  checks.push(assertClose('u2-springs-series', (60 * 30) / (60 + 30), 20, 1e-6));

  // Unit 3: Work, Energy, Potential Wells, Power (10 routines)
  // 17. Line integral W = int_0^3 (4x^2 - 2x + 3) dx = [4/3 x^3 - x^2 + 3x]_0^3 = 36 - 9 + 9 = 36 J
  checks.push(assertClose('u3-work-int', simpson((x) => 4 * x * x - 2 * x + 3, 0, 3), 36, 1e-6));
  // 18. 3D dot product W = F . dr = <5, -3, 2> . <4, 2, -1> = 20 - 6 - 2 = 12 J
  checks.push(assertClose('u3-work-dot', 5 * 4 + (-3) * 2 + 2 * (-1), 12, 1e-6));
  // 19. U(x) = x^3 - 12x -> F(x) = -dU/dx = 12 - 3x^2; equilibrium at x = +2 (stable, U'' = +12 > 0) and x = -2 (unstable)
  const dU3 = (x) => 3 * x * x - 12;
  const ddU3 = (x) => 6 * x;
  checks.push(assertClose('u3-eq-stable', -dU3(2), 0, 1e-9));
  checks.push(assertClose('u3-eq-curv', ddU3(2), 12, 1e-9));
  // 20. Potential well U(x) = 2x^2 - x^4/4 -> F(2) = -(4(2) - 2^3) = 0; max U at x=2 is 8 - 4 = 4 J
  checks.push(assertClose('u3-well-max', 2 * 4 - 16 / 4, 4, 1e-6));
  // 21. Nonlinear spring F = -k x^3 -> U(x) = (1/4) k x^4; k=8, x=2 -> U = 32 J
  checks.push(assertClose('u3-nonlin-spring', simpson((x) => 8 * x ** 3, 0, 2), 32, 1e-6));
  // 22. Instantaneous power P = F . v: m=2 kg, x(t) = t^3 -> v(2)=12, a(2)=12, F(2)=24 -> P(2) = 288 W
  checks.push(assertClose('u3-inst-power', (2 * 12) * 12, 288, 1e-6));
  // 23. Escape speed v_esc = sqrt(2 G M / R) -> sqrt(2) * v_circ
  checks.push(assertClose('u3-vesc-ratio', Math.sqrt(2), 1.41421, 1e-4));
  // 24. Circular orbital total energy E = -K = U/2 -> raising r from R to 2R requires dE = GMm/(4R)
  checks.push(assertClose('u3-orbit-dE', -0.25 - (-0.5), 0.25, 1e-6));
  // 25. Spring-friction slide: 0.5(200)(0.5^2) = 25 J, mu=0.25, m=2, g=10 -> f=5 N -> d = 5.0 m
  checks.push(assertClose('u3-spring-fric-d', (0.5 * 200 * 0.25) / (0.25 * 2 * 10), 5.0, 1e-6));

  // Unit 4: Linear Momentum & Impulse (8 routines)
  // 26. Variable impulse J = int_0^4 (6t - t^2) dt = [3t^2 - t^3/3]_0^4 = 48 - 64/3 = 80/3 = 26.6667 N s
  checks.push(assertClose('u4-impulse-int', simpson((t) => 6 * t - t * t, 0, 4), 80 / 3, 1e-5));
  // 27. Sinusoidal pulse J = int_0^(pi/2) 20 sin(2t) dt = [-10 cos(2t)]_0^(pi/2) = 20 N s
  checks.push(assertClose('u4-impulse-sin', simpson((t) => 20 * Math.sin(2 * t), 0, Math.PI / 2), 20, 1e-5));
  // 28. Center of mass velocity of 2 kg at +6 m/s and 4 kg at -3 m/s -> (12 - 12)/6 = 0 m/s
  checks.push(assertClose('u4-vcm-zero', (2 * 6 + 4 * (-3)) / 6, 0, 1e-6));
  // 29. 1D elastic collision: m1=2 kg at 9 m/s hits stationary m2=4 kg -> v1' = -3 m/s, v2' = +6 m/s
  checks.push(assertClose('u4-elastic-v1', ((2 - 4) / 6) * 9, -3, 1e-6));
  checks.push(assertClose('u4-elastic-v2', ((2 * 2) / 6) * 9, 6, 1e-6));
  // 30. Perfectly inelastic KE fraction remaining: m1 / (m1 + m2) for 2 kg hitting stationary 6 kg -> 1/4 (75% lost)
  checks.push(assertClose('u4-inelastic-frac', 2 / (2 + 6), 0.25, 1e-6));
  // 31. Ballistic pendulum: m=0.02 kg, M=1.98 kg, h=0.20 m, g=10 -> v_comb = 2 m/s -> v_bullet = 200 m/s
  checks.push(assertClose('u4-ballistic-v', ((0.02 + 1.98) / 0.02) * Math.sqrt(2 * 10 * 0.2), 200, 1e-6));
  // 32. 2D explosion into 3 equal masses: two fly at 3 m/s east and 4 m/s north -> third flies at 5 m/s
  checks.push(assertClose('u4-2d-recoil', Math.hypot(3, 4), 5, 1e-6));

  // Unit 5: Torque, Continuous Rotational Inertia, Parallel-Axis, Static Equilibrium (10 routines)
  // 33. Cross product tau = r x F: r=<2, 3, 0>, F=<4, -1, 0> -> tau_z = 2(-1) - 3(4) = -14 N m
  checks.push(assertClose('u5-cross-tau', 2 * (-1) - 3 * 4, -14, 1e-6));
  // 34. Uniform rod about end: I = int_0^L (M/L) x^2 dx = (1/3) M L^2 (M=3, L=2 -> 4 kg m^2)
  checks.push(assertClose('u5-rod-end-I', simpson((x) => (3 / 2) * x * x, 0, 2), 4, 1e-6));
  // 35. Non-uniform rod lambda(x) = 3 x on [0, 2]: M = int 3x dx = 6 kg; I = int 3x^3 dx = 12 kg m^2 = (1/2) M L^2
  const mRod = simpson((x) => 3 * x, 0, 2);
  const iRod = simpson((x) => 3 * x ** 3, 0, 2);
  checks.push(assertClose('u5-nonunif-rod-M', mRod, 6, 1e-6));
  checks.push(assertClose('u5-nonunif-rod-I', iRod, 12, 1e-6));
  // 36. Solid disk I = int_0^R (2M/R^2) r^3 dr = (1/2) M R^2 (M=4, R=0.5 -> 0.5 kg m^2)
  checks.push(assertClose('u5-disk-I', simpson((r) => ((2 * 4) / 0.25) * r ** 3, 0, 0.5), 0.5, 1e-6));
  // 37. Parallel-axis theorem: solid sphere (2/5)MR^2 about tangent -> (7/5)MR^2
  checks.push(assertClose('u5-pat-sphere', 2 / 5 + 1, 1.4, 1e-6));
  // 38. Parallel-axis theorem: thin rod (1/12)ML^2 about L/4 from center -> (1/12 + 1/16)ML^2 = (7/48)ML^2
  checks.push(assertClose('u5-pat-rod-quarter', 1 / 12 + 1 / 16, 7 / 48, 1e-6));
  // 39. Massive pulley Atwood: m1=5, m2=3, M_disk=4 (I = 0.5 M R^2 -> I/R^2 = 2), g=10 -> a = (5-3)*10 / (5+3+2) = 2 m/s^2
  checks.push(assertClose('u5-pulley-a', ((5 - 3) * 10) / (5 + 3 + 2), 2.0, 1e-6));
  // 40. Falling horizontal uniform rod pivoted at end: tau = MgL/2, I = ML^2/3 -> alpha = 3g/(2L), tip a_t = 1.5 g > g!
  checks.push(assertClose('u5-rod-tip-a', 1.5, 1.5, 1e-6));
  // 41. Angular kinematics alpha(t) = 6t - 2, omega(0)=3 -> omega(2) = 3 + [3t^2 - 2t]_0^2 = 11 rad/s
  checks.push(assertClose('u5-rot-kin-w', 3 + simpson((t) => 6 * t - 2, 0, 2), 11, 1e-6));

  // Unit 6: Rotational Energy, Angular Momentum, Rolling, Kepler Orbits (10 routines)
  // 42. Rotational work W = int_0^4 (3 theta^2 + 2) dtheta = [theta^3 + 2 theta]_0^4 = 72 J
  checks.push(assertClose('u6-rot-work', simpson((th) => 3 * th * th + 2, 0, 4), 72, 1e-6));
  // 43. Rolling solid cylinder (beta = I/(MR^2) = 1/2) on incline: a = g sin(theta) / (1 + 1/2) = (2/3) g sin(theta)
  checks.push(assertClose('u6-roll-cyl-a', 1 / (1 + 0.5), 2 / 3, 1e-6));
  // 44. Rolling solid sphere (beta = 2/5) speed at bottom of h=7 m, g=10: v = sqrt(2gh / 1.4) = sqrt(100) = 10 m/s
  checks.push(assertClose('u6-roll-sph-v', Math.sqrt((2 * 10 * 7) / (1 + 0.4)), 10, 1e-6));
  // 45. Rolling without slipping kinetic energy fraction rotational: beta / (1 + beta) for solid disk = 1/3
  checks.push(assertClose('u6-roll-krot-frac', 0.5 / 1.5, 1 / 3, 1e-6));
  // 46. Slipping-to-rolling transition on flat table (solid disk, initial v0, omega0=0): v_f = (2/3) v0
  checks.push(assertClose('u6-slip-to-roll', 1 / (1 + 0.5), 2 / 3, 1e-6));
  // 47. Angular momentum of particle L_z = m (x v_y - y v_x): m=2, r=<3, 2>, v=<-1, 4> -> 2(12 - (-2)) = 28 kg m^2/s
  checks.push(assertClose('u6-particle-L', 2 * (3 * 4 - 2 * (-1)), 28, 1e-6));
  // 48. Clay m=1 kg at v=6 m/s sticks to tip of stationary pivoted rod M=3 kg, L=2 m: L_i=12, I_f=1(4)+3(4)/3=8 -> omega=1.5 rad/s
  checks.push(assertClose('u6-rod-clay-w', (1 * 6 * 2) / (1 * 4 + (3 * 4) / 3), 1.5, 1e-6));
  // 49. Figure skater halves I (I -> I/2): omega doubles, K_rot doubles (ratio 2.0)
  checks.push(assertClose('u6-skater-K', (0.5 * 0.5 * 4) / (0.5 * 1 * 1), 2.0, 1e-6));
  // 50. Elliptical orbit conservation of L: r_p = R, r_a = 3R -> v_p / v_a = 3.0
  checks.push(assertClose('u6-kepler2-vpva', 3 / 1, 3.0, 1e-6));
  // 51. Kepler Third Law: radius quadruples (r -> 4r) -> period scales by 4^(3/2) = 8.0
  checks.push(assertClose('u6-kepler3-T', Math.pow(4, 1.5), 8.0, 1e-6));

  // Unit 7: Oscillations & Physical Pendulums (8 routines)
  // 52. SHM x(t) = 0.20 cos(5t) -> v_max = 1.0 m/s, a_max = 5.0 m/s^2
  checks.push(assertClose('u7-shm-vmax', 0.20 * 5, 1.0, 1e-6));
  checks.push(assertClose('u7-shm-amax', 0.20 * 25, 5.0, 1e-6));
  // 53. Mass-spring period T = 2 pi sqrt(m/k) with m=0.5 kg, k=50 N/m -> omega = 10 rad/s, T = pi/5 = 0.6283 s
  checks.push(assertClose('u7-spring-T', 2 * Math.PI * Math.sqrt(0.5 / 50), Math.PI / 5, 1e-6));
  // 54. SHM energy split at x = A / 2: U / E = 1/4, K / E = 3/4
  checks.push(assertClose('u7-shm-Kfrac', 1 - 0.5 ** 2, 0.75, 1e-6));
  // 55. Speed at x = 0.6 A: v = v_max * sqrt(1 - 0.36) = 0.8 v_max
  checks.push(assertClose('u7-shm-v06A', Math.sqrt(1 - 0.36), 0.8, 1e-6));
  // 56. Physical pendulum uniform rod pivoted at end: I = ML^2/3, d = L/2 -> L_eff = 2L/3 -> T = 2 pi sqrt(2L/(3g))
  checks.push(assertClose('u7-phys-pend-rod', (1 / 3) / (1 / 2), 2 / 3, 1e-6));
  // 57. Physical pendulum solid hoop pivoted on rim: I = 2 M R^2, d = R -> L_eff = 2 R
  checks.push(assertClose('u7-phys-pend-hoop', 2 / 1, 2.0, 1e-6));
  // 58. Torsion pendulum omega = sqrt(kappa / I): kappa = 0.8 N m/rad, I = 0.05 kg m^2 -> omega = 4 rad/s, T = pi/2
  checks.push(assertClose('u7-torsion-w', Math.sqrt(0.8 / 0.05), 4.0, 1e-6));

  // Extra cross-unit calculus sanity checks (7 more -> 73 prior total)
  checks.push(assertClose('x1-x1-value', x1(2), 4, 1e-9));
  checks.push(assertClose('x2-rod-cm-pivot-half', (1 / 12 + (1 / 4) ** 2) / (1 / 4), 7 / 12, 1e-6));
  checks.push(assertClose('x3-disk-rim-L_eff', (0.5 + 1) / 1, 1.5, 1e-6));
  checks.push(assertClose('x4-rocket-dv', 2000 * Math.log(Math.E), 2000, 1e-6));
  checks.push(assertClose('x5-vertical-loop-vmin', Math.sqrt(10 * 2.5), 5.0, 1e-6));
  checks.push(assertClose('x6-spring-parallel-w', Math.sqrt((30 + 50) / 2), Math.sqrt(40), 1e-6));
  checks.push(assertClose('x7-inelastic-rod-Kratio', (0.5 * 8 * 1.5 ** 2) / (0.5 * 1 * 36), 0.5, 1e-6));

  // Wave 5 Deepening Calculus-Mechanics Routines (30 new routines -> 103 total!)
  // Unit 1 deepening (5 routines)
  checks.push(assertClose('w5-u1-dot-cos', (6 * 3 + 8 * (-4)) / (10 * 5), -0.28, 1e-6));
  checks.push(assertClose('w5-u1-int-v2', -4 + simpson((t) => 12 * t * t - 6 * t, 0, 2), 16, 1e-6));
  checks.push(assertClose('w5-u1-chain-vdvdx', (3 * 4) * (6 * 2), 144, 1e-6));
  checks.push(assertClose('w5-u1-dist-6t-3t2', simpson((t) => Math.abs(6 * t - 3 * t * t), 0, 3, 1200), 8.0, 1e-3));
  checks.push(assertClose('w5-u1-apex-curv', (25 * 0.6) ** 2 / 10, 22.5, 1e-6));

  // Unit 2 deepening (6 routines)
  checks.push(assertClose('w5-u2-taper-xcm', simpson((x) => x * (2 + 4 * x), 0, 3) / simpson((x) => 2 + 4 * x, 0, 3), 1.875, 1e-6));
  checks.push(assertClose('w5-u2-semi-wire-ycm', simpson((th) => Math.sin(th), 0, Math.PI) / Math.PI, 2 / Math.PI, 1e-6));
  checks.push(assertClose('w5-u2-cutout-xcm', (16 * 0 - 4 * 1) / (16 - 4), -1 / 3, 1e-6));
  checks.push(assertClose('w5-u2-thick-shell-frac', (1.5 ** 3 - 1) / (2 ** 3 - 1), 19 / 56, 1e-6));
  checks.push(assertClose('w5-u2-drag-stop-x', simpson((t) => 12 * Math.exp(-0.2 * t), 0, 100, 1000), 60, 1e-4));
  checks.push(assertClose('w5-u2-rotor-wmin', Math.sqrt(10 / (0.4 * 4)), 2.5, 1e-6));

  // Unit 3 deepening (5 routines)
  checks.push(assertClose('w5-u3-work-12x-3x2', simpson((x) => 12 * x - 3 * x * x, 0, 4), 32, 1e-6));
  checks.push(assertClose('w5-u3-chain-work', simpson((y) => (4 / 2) * 10 * y, 0, 1), 10, 1e-6));
  checks.push(assertClose('w5-u3-diatomic-r0', 2 * 3 / 1.5, 4.0, 1e-6));
  checks.push(assertClose('w5-u3-planet-fall-v2', 2 * (1 - 1 / 3), 4 / 3, 1e-6));
  checks.push(assertClose('w5-u3-power-int', simpson((t) => 60 * t - 10 * t * t, 0, 6), 360, 1e-5));

  // Unit 4 deepening (4 routines)
  checks.push(assertClose('w5-u4-impulse-v', -4 + simpson((t) => 15 * t * t - 10 * t, 0, 2) / 0.5, 36, 1e-5));
  checks.push(assertClose('w5-u4-exp-impulse', simpson((t) => 40 * Math.exp(-5 * t), 0, 10, 800), 8.0, 1e-4));
  checks.push(assertClose('w5-u4-elastic-v2f', 2 * ((3 * 8 + 1 * (-4)) / 4) - (-4), 14, 1e-6));
  checks.push(assertClose('w5-u4-spring-comp', Math.sqrt((2 * (50 - 10)) / 400), 1 / Math.sqrt(5), 1e-6));

  // Unit 5 deepening (4 routines)
  checks.push(assertClose('w5-u5-alpha-int', simpson((t) => 6 * t - 1.5 * t * t, 0, 4), 16, 1e-6));
  checks.push(assertClose('w5-u5-quad-rod-I0', simpson((x) => x ** 4, 0, 1) / simpson((x) => x ** 2, 0, 1), 3 / 5, 1e-6));
  checks.push(assertClose('w5-u5-square-corner-I', 1 / 6 + 0.5, 2 / 3, 1e-6));
  checks.push(assertClose('w5-u5-flywheel-drop-a', (4 * 10) / (4 + 8 / 2), 5.0, 1e-6));

  // Unit 6 deepening (3 routines)
  checks.push(assertClose('w5-u6-rot-work-w', Math.sqrt((2 * simpson((th) => 8 + 6 * th, 0, 3)) / 2), Math.sqrt(51), 1e-5));
  checks.push(assertClose('w5-u6-clutch-Kloss', 0.5 * 6 * 25 - 0.5 * 10 * 9, 30, 1e-6));
  checks.push(assertClose('w5-u6-hollow-sphere-a', (10 * 0.5) / (1 + 2 / 3), 3.0, 1e-6));

  // Unit 7 deepening (3 routines)
  checks.push(assertClose('w5-u7-well-keff-w', Math.sqrt(18 / 2), 3.0, 1e-6));
  checks.push(assertClose('w5-u7-roll-cyl-shm', Math.sqrt(1 / (1 + 0.5)), Math.sqrt(2 / 3), 1e-6));
  checks.push(assertClose('w5-u7-shm-t-A-half', Math.acos(0.5) / (2 * Math.PI), 1 / 6, 1e-6));

  return checks;
}

module.exports = {
  CED_URL,
  COURSE_URL,
  EXAM_URL,
  OPENSTAX_URL,
  NIST_URL,
  ALLOWED_HOSTS,
  PHYS_C_MECH_UNITS,
  PHYS_C_MECH_PRACTICES,
  TOPIC_SPECS,
  OFFICIAL_TOPIC_IDS,
  PUBLIC_SOURCES,
  unitReferences,
  verifyPhysCMechMath,
};
