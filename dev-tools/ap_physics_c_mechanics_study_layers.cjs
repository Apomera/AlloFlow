#!/usr/bin/env node
'use strict';

// Study layers for the AP Physics C: Mechanics Native Learning Library (Revised Fall 2024/2025/2026 7-Unit CED):
// 7 quickReference cards, 28 glossary terms, 6 misconceptionRemediationPlaybooks,
// 4 unscored revised-format FRQ workshops (MR, TBR, LAB, QQT),
// 21 flashcards (all back >= 80c), 7 memoryAids, 21 topicDiagnosticRoutes,
// 9 studySessionPlans, 7 spacedReviewPlans, 7 unitReviewRoutes, 3 reviewLadders, 3 practiceForms.

const { PHYS_C_MECH_UNITS, unitReferences } = require('./ap_physics_c_mechanics_blueprint.cjs');

function chId(unitNum) {
  return `ap-physc-mech-ch-${String(unitNum).padStart(2, '0')}`;
}

function unitId(unitNum) {
  return PHYS_C_MECH_UNITS[unitNum - 1].id;
}

function buildPhysCMechStudyLayers(chapters, items) {
  // 1. Quick Reference Cards (7 — 1 per unit)
  const quickReference = [
    {
      id: 'ap-physc-mech-qr-01',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Unit 1 Quick Reference: Calculus Kinematics & 2D Vectors',
      formulas: [
        '1D Calculus: v(t) = dx/dt; a(t) = dv/dt = d^2x/dt^2 = v (dv/dx).',
        'Definite Integrals: dv = int a(t) dt; dx = int v(t) dt; distance = int |v(t)| dt.',
        'Exponential Decay: v(t) = v_0 e^(-k t) -> total stopping distance x_max = v_0 / k.',
        '2D Vectors: r(t) = <x(t), y(t)>; speed ||v|| = sqrt(v_x^2 + v_y^2); a_t = d||v||/dt, a_c = v^2 / R.',
        'Projectiles & Relative Frames: R = v_0^2 sin(2 theta) / g; v_AC = v_AB + v_BC.',
      ],
      decisionRules: [
        'Abandon algebraic kinematics whenever a(t) or a(x) is non-constant; integrate or differentiate directly.',
        'Split int |v(t)| dt at every turning point where v(t) = 0 to obtain total distance traveled.',
        'Check sign of v dot a in 2D: positive means speeding up, negative means slowing down.',
      ],
      references: unitReferences(1),
    },
    {
      id: 'ap-physc-mech-qr-02',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Unit 2 Quick Reference: Newton Dynamics, Drag ODEs & Gravitation',
      formulas: [
        'Continuous COM: M = int lambda(x) dx; x_cm = (1 / M) int x lambda(x) dx.',
        'Newton Second Law: F_ext = M a_cm; friction f_s <= mu_s N, f_k = mu_k N; Hooke F = -k x.',
        'Linear Drag ODE: m dv/dt = m g - b v -> v_t = m g / b; v(t) = v_t (1 - e^(-b t / m)); tau = m / b.',
        'Quadratic Drag: F_d = -c v^2 -> terminal speed v_t = sqrt(m g / c).',
        'Circular & Gravity: F_rad = m v^2 / r; uniform solid sphere (r < R): g(r) = g_0 (r / R); hollow shell: g = 0.',
      ],
      decisionRules: [
        'Solve terminal velocity FIRST by setting dv/dt = 0 before separating variables to integrate v(t).',
        'Never draw a fictitious outward centrifugal arrow on an inertial-frame free-body diagram.',
        'Series springs add reciprocally (1/k_s = 1/k_1 + 1/k_2); cutting spring k in half makes each half 2k.',
      ],
      references: unitReferences(2),
    },
    {
      id: 'ap-physc-mech-qr-03',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Unit 3 Quick Reference: Integral Work, Potential Wells & Orbital Energy',
      formulas: [
        'Work Integral & Theorem: W = int F(x) dx = int F dot dr; W_net = dK.',
        'Potential Gradient: F_x(x) = -dU / dx; U(x) - U(x_0) = -int_{x_0}^x F_c(x) dx.',
        'Equilibrium Stability: dU/dx = 0; stable if d^2U/dx^2 > 0 (k_eff = U\'\'), unstable if d^2U/dx^2 < 0.',
        'Universal & Orbital Energy: U_g = -G M m / r; circular orbit E = -K = U / 2 = -G M m / (2 r); v_esc = sqrt(2 G M / R).',
        'Instantaneous Power: P = dW / dt = F dot v = dK / dt (net force).',
      ],
      decisionRules: [
        'Never include gravity both inside W_nc and inside dU_g at the same time.',
        'Force points strictly downhill on U(x); turning points (K = 0) are NOT equilibria unless dU/dx = 0.',
        'Climbing to a higher circular orbit increases E while decreasing orbital speed v and kinetic energy K.',
      ],
      references: unitReferences(3),
    },
    {
      id: 'ap-physc-mech-qr-04',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'Unit 4 Quick Reference: Calculus Impulse & 1D/2D Collisions',
      formulas: [
        'Impulse-Momentum: J = int_{t_1}^{t_2} F(t) dt = p_f - p_i; F_avg = J / dt.',
        'System Momentum & COM: P_total = M v_cm; dP_total / dt = F_ext.',
        '1D Elastic (stationary m_2): v_1f = ((m_1 - m_2)/(m_1 + m_2)) v_1i; v_2f = (2 m_1/(m_1 + m_2)) v_1i.',
        '1D Perfectly Inelastic (stationary m_2): v_f = m_1 v_1i / (m_1 + m_2); K_f / K_i = m_1 / (m_1 + m_2).',
        'Recoil Energy Split (P = 0): K = p^2 / (2 m) -> K_1 / K_2 = m_2 / m_1.',
      ],
      decisionRules: [
        'Keep signed velocity directions explicitly on rebounds: |m(-v) - m(+v)| = 2 m v.',
        'Split ballistic pendulums strictly into Stage 1 (Momentum ONLY) and Stage 2 (Mechanical Energy).',
        'Equal-mass 2D glancing elastic collisions with a stationary target always separate at 90 degrees.',
      ],
      references: unitReferences(4),
    },
    {
      id: 'ap-physc-mech-qr-05',
      domainId: unitId(5),
      chapterId: chId(5),
      title: 'Unit 5 Quick Reference: Vector Torque, Inertia Integrals & tau = I alpha',
      formulas: [
        'Angular Calculus: omega = dtheta/dt; alpha = domega/dt; a_total = sqrt((r alpha)^2 + (r omega^2)^2).',
        'Cross-Product Torque: tau = r x F; 2D tau_z = x F_y - y F_x = r F sin(theta).',
        'Rotational Inertia: I = int r^2 dm; Parallel-Axis Theorem I = I_cm + M d^2.',
        'Benchmarks: Hoop MR^2, Disk (1/2)MR^2, Solid Sphere (2/5)MR^2, Rod COM (1/12)ML^2, Rod End (1/3)ML^2.',
        'Massive Pulley Atwood: a = (m_1 - m_2) g / (m_1 + m_2 + I / R^2); T_1 > T_2.',
      ],
      decisionRules: [
        'For non-uniform lambda(x) rods, integrate BOTH M = int lambda dx and I = int r^2 lambda dx.',
        'Always anchor the Parallel-Axis shift distance d strictly from the center of mass I_cm.',
        'Choose static equilibrium pivot at the unknown hinge or contact force so its lever arm vanishes.',
      ],
      references: unitReferences(5),
    },
    {
      id: 'ap-physc-mech-qr-06',
      domainId: unitId(6),
      chapterId: chId(6),
      title: 'Unit 6 Quick Reference: Rotational Energy, Angular Momentum & Rolling',
      formulas: [
        'Rotational Work & Energy: K_tot = (1/2) M v_cm^2 + (1/2) I_cm omega^2; W = int tau dtheta; P = tau omega.',
        'Angular Momentum: Particle L = r x p (L_z = m(x v_y - y v_x)); Rigid body L = I omega; dL = int tau dt.',
        'Rolling Incline (beta = I/(MR^2)): a = g sin(theta) / (1 + beta); v = sqrt(2 g h / (1 + beta)); f_s = beta M a.',
        'Slipping-to-Rolling (v_0, w_0 = 0): conserve L about floor -> v_f = v_0 / (1 + beta).',
        'Kepler Orbits: r_p v_p = r_a v_a (L conserved); T^2 = (4 pi^2 / (G M)) a^3.',
      ],
      decisionRules: [
        'Hinged-rod collisions conserve angular momentum ABOUT THE HINGE, never linear momentum.',
        'Pulling spinning masses inward keeps L fixed while INCREASING K = L^2 / (2 I) via internal work.',
        'Downhill rolling races are won by smallest beta (solid sphere 2/5 < disk 1/2 < hoop 1), independent of M and R.',
      ],
      references: unitReferences(6),
    },
    {
      id: 'ap-physc-mech-qr-07',
      domainId: unitId(7),
      chapterId: chId(7),
      title: 'Unit 7 Quick Reference: SHM ODE, Energy Splits & Physical Pendulums',
      formulas: [
        'SHM Differential Equation: d^2q / dt^2 = -omega^2 q -> T = 2 pi / omega (amplitude independent!).',
        'Kinematics: x(t) = A cos(omega t + phi); v_max = A omega; a_max = A omega^2; v = omega sqrt(A^2 - x^2).',
        'Oscillator Periods: Spring 2 pi sqrt(m/k); Torsion 2 pi sqrt(I/kappa); Simple Pendulum 2 pi sqrt(L/g).',
        'Physical Pendulum: T = 2 pi sqrt(I_pivot / (M g d)), where I_pivot = I_cm + M d^2 and L_eff = I_pivot / (M d).',
        'Energy Partition: E = (1/2) k A^2; U / E = (x / A)^2; K / E = 1 - (x / A)^2 (K = U at x = A / sqrt(2)).',
      ],
      decisionRules: [
        'Vertical gravity shifts a mass-spring equilibrium by mg/k without changing its period T = 2 pi sqrt(m/k).',
        'Always compute I_pivot = I_cm + M d^2 (NOT I_cm!) before plugging into physical pendulum T.',
        'For any unfamiliar small-oscillation system, derive d^2q/dt^2 = -omega^2 q directly to extract T.',
      ],
      references: unitReferences(7),
    },
  ];

  // 2. Glossary (28 terms — 4 per unit)
  const glossarySpecs = [
    [1, 'Chain-Rule Acceleration (v dv/dx)', 'Calculus transformation of a = dv/dt into v (dv/dx), allowing velocity-versus-position functions v(x) to yield acceleration without time t.'],
    [1, 'Total Distance Traveled', 'Integral of scalar speed int |v(t)| dt computed by splitting the time interval at every velocity turning point where v(t) = 0.'],
    [1, 'Tangential Acceleration (a_t)', 'Component of acceleration parallel to velocity (d||v||/dt) responsible strictly for changing scalar speed along a curved path.'],
    [1, 'Centripetal Acceleration (a_c)', 'Inward normal component of acceleration (v^2 / R) perpendicular to velocity responsible strictly for curving the trajectory.'],
    [2, 'Integral Center of Mass', 'Mass-weighted spatial average x_cm = (1/M) int x lambda(x) dx for continuous bodies with non-uniform linear density lambda(x).'],
    [2, 'Linear Drag Time Constant (tau)', 'Characteristic exponential timescale tau = m / b governing a falling mass under F_d = -b v approaching terminal velocity v_t = m g / b.'],
    [2, 'Terminal Velocity (v_t)', 'Asymptotic steady speed reached when velocity-dependent drag exactly balances gravity so acceleration dv/dt vanishes.'],
    [2, 'Newton Shell Theorem', 'Gravitational law proving a uniform spherical shell exerts zero net force anywhere inside it and acts as a central point mass outside it.'],
    [3, 'Conservative Force', 'Force whose line-integral work around any closed loop is zero, allowing definition of scalar potential energy U(x) with F_x = -dU / dx.'],
    [3, 'Stable Equilibrium', 'Point where net force vanishes (dU/dx = 0) and potential energy reaches a local minimum (d^2U/dx^2 > 0), producing a restoring force.'],
    [3, 'Escape Velocity', 'Minimum launch speed v_esc = sqrt(2 G M / R) giving zero total mechanical energy E = 0 so a projectile reaches infinity at rest.'],
    [3, 'Instantaneous Mechanical Power', 'Time rate of mechanical work P = dW/dt = F dot v; for net force, equals dK/dt = m v dot a.'],
    [4, 'Calculus Impulse (J)', 'Definite time integral of net force J = int F(t) dt equal to the exact vector change in linear momentum dp = p_f - p_i.'],
    [4, 'Center-of-Mass Velocity (v_cm)', 'Total system momentum divided by total mass (P_total / M), remaining strictly invariant whenever net external force F_ext = 0.'],
    [4, 'Elastic Collision', 'Isolated interaction conserving both vector momentum and total kinetic energy, reversing relative approach velocity in 1D.'],
    [4, 'Perfectly Inelastic Collision', 'Collision in which colliding bodies stick together at v_cm, dissipating the maximum kinetic energy permitted by momentum conservation.'],
    [5, 'Vector Torque (r x F)', 'Rotational analog of force equal to cross product r x F (2D component tau_z = x F_y - y F_x), measuring turning tendency about a pivot.'],
    [5, 'Rotational Inertia Integral', 'Continuous mass-weighted second moment I = int r^2 dm quantifying a rigid body resistance to angular acceleration about a specific axis.'],
    [5, 'Parallel-Axis Theorem', 'Exact identity I = I_cm + M d^2 relating rotational inertia about any parallel axis distance d from the center of mass to I_cm.'],
    [5, 'Effective Pulley Inertia (I / R^2)', 'Equivalent translational mass added by a massive rotating pulley to the denominator of coupled Atwood acceleration.'],
    [6, 'Particle Angular Momentum (r x p)', 'Cross product of pivot-to-particle vector r and linear momentum p, nonzero even for straight-line motion missing the pivot.'],
    [6, 'Rolling Without Slipping', 'Kinematic constraint v_cm = R omega and a_cm = R alpha ensuring instantaneous bottom contact point is at rest so static friction does zero work.'],
    [6, 'Slipping-to-Rolling Transition', 'Phase where kinetic friction slows translation while spinning up rotation until v = R omega, conserving L about any floor point.'],
    [6, 'Kepler Second Law', 'Equal-areas-in-equal-times orbital law directly equivalent to angular momentum conservation r_p v_p = r_a v_a under central gravity.'],
    [7, 'SHM Differential Equation', 'Linear restoring ODE d^2q/dt^2 = -omega^2 q whose coefficient omega^2 fixes exact amplitude-independent period T = 2 pi / omega.'],
    [7, 'Torsion Pendulum', 'Rotational oscillator driven by wire restoring torque tau = -kappa theta with exact harmonic period T = 2 pi sqrt(I / kappa).'],
    [7, 'Physical Pendulum', 'Extended rigid body swinging about a non-COM pivot under gravity with small-angle period T = 2 pi sqrt(I_pivot / (M g d)).'],
    [7, 'Effective Pendulum Length (L_eff)', 'Length I_pivot / (M d) of the simple pendulum having the exact same small-angle oscillation period as a given physical pendulum.'],
  ];

  const glossary = glossarySpecs.map(([unit, term, definition], idx) => ({
    id: `ap-physc-mech-gloss-${String(idx + 1).padStart(2, '0')}`,
    domainId: unitId(unit),
    chapterId: chId(unit),
    term,
    definition,
    references: unitReferences(unit),
  }));

  // 3. Misconception Remediation Playbooks (6)
  const misconceptionRemediationPlaybooks = [
    {
      id: 'ap-physc-mech-pb-01',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Replacing Algebraic Kinematics with Calculus Integrals & Splitting Total Distance',
      targetMisconception: 'Using v = v_0 + a t on time-varying a(t) or reporting |int v dt| when velocity reverses direction.',
      stages: [
        { stage: 1, title: 'Screen for Non-Constant a(t)', instruction: 'Check immediately whether a depends on t, v, or x; if non-constant, write dv = a(t) dt or v dv = a(x) dx and abandon algebraic formulas.' },
        { stage: 2, title: 'Attach Initial Conditions', instruction: 'Write v(t) = v(0) + int_0^t a(u) du explicitly so initial velocity v(0) and position x(0) are never dropped.' },
        { stage: 3, title: 'Locate Turning Points First', instruction: 'Solve v(t) = 0 inside [t_1, t_2] and sum absolute values of each sub-interval displacement to get total distance.' },
      ],
      references: unitReferences(1),
    },
    {
      id: 'ap-physc-mech-pb-02',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Solving Linear Drag Differential Equations and Shell-Theorem Internal Gravity',
      targetMisconception: 'Setting a(t) constant under drag or applying GMm/r^2 with full planet mass inside a solid sphere.',
      stages: [
        { stage: 1, title: 'Extract Terminal Velocity First', instruction: 'Write m dv/dt = m g - b v, set dv/dt = 0 to lock v_t = m g / b, and identify tau = m / b.' },
        { stage: 2, title: 'Separate & Verify Boundary Limits', instruction: 'Confirm v(0) = 0, a(0) = g, v(tau) = 0.632 v_t, and v(inf) = v_t after integrating.' },
        { stage: 3, title: 'Compute Enclosed Mass M_enc', instruction: 'Inside uniform sphere r < R, substitute M_enc = M (r / R)^3 so g(r) scales linearly with r (and vanishes inside a hollow shell).' },
      ],
      references: unitReferences(2),
    },
    {
      id: 'ap-physc-mech-pb-03',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Fixing Potential-Energy Sign Flips (F = -dU/dx) and Orbital Virial Intuition',
      targetMisconception: 'Dropping the minus sign in F = -dU/dx, confusing turning points with equilibria, or assuming higher orbits move faster.',
      stages: [
        { stage: 1, title: 'Apply Downhill Marble Rule', instruction: 'Evaluate F = -dU/dx carefully: positive U-slope pushes LEFT (-x), negative U-slope pushes RIGHT (+x).' },
        { stage: 2, title: 'Separate K = 0 from dU/dx = 0', instruction: 'Check dU/dx = 0 and sign of d^2U/dx^2 for equilibria versus E = U(x) for turning points where force is nonzero.' },
        { stage: 3, title: 'Lock Circular Orbit Virial Ratios', instruction: 'Verify K = +GMm/(2r), U = -GMm/r, and E = -GMm/(2r) = -K so larger radius means higher E yet smaller speed v.' },
      ],
      references: unitReferences(3),
    },
    {
      id: 'ap-physc-mech-pb-04',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'Separating Multi-Stage Collision Momentum from Post-Collision Energy Conservation',
      targetMisconception: 'Equating initial kinetic energy directly to final swing height in an inelastic ballistic pendulum or ignoring vector rebound signs.',
      stages: [
        { stage: 1, title: 'Draw Explicit Phase Boundary', instruction: 'Divide every bullet-pendulum or block-spring impact into Phase 1 (brief impact -> Momentum ONLY) and Phase 2 (post-impact motion -> Energy).' },
        { stage: 2, title: 'Check External Impulses by Axis', instruction: 'Audit F_ext separately along x and y; conserve linear momentum only along axes with zero external impulse.' },
        { stage: 3, title: 'Apply Linear Elastic Shortcut', instruction: 'For 1D elastic collisions, pair p_i = p_f with v_1i - v_2i = v_2f - v_1f to avoid sign errors.' },
      ],
      references: unitReferences(4),
    },
    {
      id: 'ap-physc-mech-pb-05',
      domainId: unitId(5),
      chapterId: chId(5),
      title: 'Mastering Continuous Inertia Integrals, Parallel-Axis Anchoring, and Massive Pulleys',
      targetMisconception: 'Shifting I directly between two non-COM axes or setting T_1 = T_2 across a massive accelerating pulley.',
      stages: [
        { stage: 1, title: 'Pair M and I Integrals Together', instruction: 'For lambda(x) rods, compute BOTH M = int lambda dx and I = int r^2 lambda dx to eliminate the density constant cleanly.' },
        { stage: 2, title: 'Pass Strictly Through I_cm', instruction: 'Always solve I_cm first before applying I = I_cm + M d^2 to any parallel axis.' },
        { stage: 3, title: 'Split Tensions on Massive Pulleys', instruction: 'Label T_1 != T_2 on opposite pulley sides so (T_1 - T_2) R = I alpha adds effective mass I / R^2 to the system denominator.' },
      ],
      references: unitReferences(5),
    },
    {
      id: 'ap-physc-mech-pb-06',
      domainId: unitId(6),
      chapterId: chId(6),
      title: 'Distinguishing Pivoted Angular Momentum, Slipping-to-Rolling L, and Physical Pendulum I_pivot',
      targetMisconception: 'Conserving linear momentum on hinged impacts, conserving energy during slip-to-roll transitions, or using I_cm in physical pendulums.',
      stages: [
        { stage: 1, title: 'Spot Fixed Pivots Immediately', instruction: 'When a hinge/pin is present, linear p is NOT conserved; immediately conserve L about the hinge (tau_pivot = 0).' },
        { stage: 2, title: 'Use Floor-Point L for Slipping', instruction: 'During sliding-to-rolling transitions, friction acts along the floor (zero lever arm), conserving L_floor -> v_f = v_0 / (1 + beta).' },
        { stage: 3, title: 'Shift Inertia to Pivot in Pendulums', instruction: 'Compute I_pivot = I_cm + M d^2 and COM distance d BEFORE plugging into T = 2 pi sqrt(I_pivot / (M g d)).' },
      ],
      references: unitReferences(7),
    },
  ];

  // 4. Four Unscored Revised-Format FRQ Workshops (MR, TBR, LAB, QQT)
  const constructedResponseWorkshops = [
    {
      id: 'ap-physc-mech-ws-01',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'FRQ Workshop 1 (Mathematical Routines): Linear Drag ODE Derivation & Non-Uniform Rod Inertia',
      frqType: 'Mathematical Routines (AP Physics C: Mechanics Revised FRQ 1 Style)',
      scored: false,
      automatedGrading: false,
      officialPrompt: false,
      prompt: 'Part 1: A small sphere of mass m is released from rest in a viscous oil column exerting linear upward drag F_d = -b v (downward positive). (a) Write the differential equation for v(t), determine terminal velocity v_t, and separate variables and integrate explicitly to derive v(t) and acceleration a(t). (b) Integrate v(t) from 0 to t to derive vertical position y(t). Part 2: Independently, a thin rod of length L lies on [0, L] with linear mass density lambda(x) = c x^2. (c) Derive total mass M, center of mass x_cm, and rotational inertia I_0 about x = 0 in terms of M and L, then use the Parallel-Axis Theorem to find I_cm.',
      planningFrame: [
        'Part 1(a): Write m dv/dt = mg - bv, set dv/dt = 0 for v_t = mg/b, separate dv/(mg/b - v) = (b/m) dt, integrate 0 -> v and 0 -> t to get v(t) = v_t(1 - e^(-bt/m)), differentiate for a(t) = g e^(-bt/m).',
        'Part 1(b): Integrate y(t) = int_0^t v_t(1 - e^(-bu/m)) du = v_t t - (m v_t / b)(1 - e^(-bt/m)) and verify y(0) = 0.',
        'Part 2(c): Integrate M = c L^3 / 3, x_cm = (3/4) L, I_0 = int_0^L c x^4 dx = c L^5 / 5 = (3/5) M L^2; subtract M (3L/4)^2 to get I_cm = (3/5 - 9/16) M L^2 = (3/80) M L^2.',
      ],
      successCriteria: [
        'Shows clean variable separation with proper integral bounds (or explicit constant of integration solved from v(0) = 0).',
        'Derives v(t) = (mg/b)(1 - e^(-bt/m)), a(t) = g e^(-bt/m), and y(t) = (mg/b) t - (m^2 g / b^2)(1 - e^(-bt/m)) with consistent SI units.',
        'Integrates M = cL^3/3, x_cm = 3L/4, I_0 = (3/5)ML^2, and subtracts (not adds!) M d^2 to obtain I_cm = (3/80) M L^2.',
      ],
      sampleOutline: [
        'Drag ODE: dv / (v - v_t) = -(b/m) dt -> ln((v_t - v)/v_t) = -bt/m -> v(t) = (mg/b)(1 - e^(-bt/m)). Differentiating yields a(t) = g e^(-bt/m); integrating yields y(t) = v_t t - (m/b) v_t (1 - e^(-bt/m)).',
        'Non-Uniform Rod: M = int_0^L c x^2 dx = c L^3 / 3 -> c = 3M / L^3. Then x_cm = (1/M)(c L^4 / 4) = 3L / 4 and I_0 = int_0^L c x^4 dx = (3M/L^3)(L^5/5) = (3/5) M L^2.',
        'Parallel-Axis Inversion: Since I_0 = I_cm + M x_cm^2, I_cm = (3/5 - 9/16) M L^2 = (48 - 45)/80 M L^2 = (3/80) M L^2.',
      ],
      commonPitfalls: [
        'Forgetting the minus sign inside ln(v_t - v) when integrating dv / (v_t - v).',
        'Adding M x_cm^2 to I_0 instead of subtracting when shifting FROM the end TO the center of mass.',
        'Leaving the density constant c in the final expression for I_0 instead of eliminating it via M = c L^3 / 3.',
      ],
      references: unitReferences(2),
    },
    {
      id: 'ap-physc-mech-ws-02',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'FRQ Workshop 2 (Translation Between Representations): Potential Well U(x), Force Curve & SHM Phase',
      frqType: 'Translation Between Representations (AP Physics C: Mechanics Revised FRQ 2 Style)',
      scored: false,
      automatedGrading: false,
      officialPrompt: false,
      prompt: 'A 2.0 kg particle moves along the x-axis under a conservative potential energy U(x) = 2x^2 - x^4 / 4 (in joules, x in meters). (a) Derive F(x) = -dU/dx, find all equilibrium positions, and classify each using d^2U/dx^2. (b) Sketch aligned graphs of U(x) and F(x) over -3 m <= x <= 3 m, marking total energy E_1 = 3.0 J and shading the classically forbidden barrier zones. (c) For small displacements near x = 0 (where the x^4 term is negligible), extract the effective spring constant k_eff and angular frequency omega, and sketch x(t), v(t), and K(t) over one full period starting from x(0) = +0.20 m at rest.',
      planningFrame: [
        'Part (a): Differentiate F(x) = -4x + x^3 = x(x^2 - 4) -> equilibria at x = 0, -2, +2 m; evaluate d^2U/dx^2 = 4 - 3x^2 (+4 stable at 0; -8 unstable at +-2).',
        'Part (b): Plot W-shaped U(x) peaking at U(+-2) = 4.0 J with well U(0) = 0; plot cubic F(x) crossing zero at -2, 0, +2 with negative slope at 0; draw horizontal line E_1 = 3.0 J showing bounded oscillation inside (-2, +2).',
        'Part (c): Read k_eff = U\'\'(0) = 4.0 N/m -> omega = sqrt(4.0 / 2.0) = sqrt(2) rad/s; sketch cosine x(t), negative sine v(t), and double-frequency sin^2 K(t).',
      ],
      successCriteria: [
        'Correctly obtains F(x) = x^3 - 4x with minus sign intact, proving x = 0 is stable (U\'\' = +4 > 0) and x = +-2 m are unstable maxima (U = 4.0 J).',
        'Aligns zeros of F(x) strictly under extrema of U(x) and identifies turning points where 2x^2 - x^4/4 = 3 -> x^2 = 2 -> x = +-sqrt(2) m for E_1 = 3.0 J.',
        'Extracts k_eff = 4.0 N/m, omega = sqrt(2) rad/s, T = pi sqrt(2) s, and draws K(t) oscillating between 0 and 0.080 J at TWICE the frequency of x(t).',
      ],
      sampleOutline: [
        'Equilibria: F(x) = -dU/dx = -4x + x^3 = 0 at x = 0, +-2 m. Second derivative U\'\'(x) = 4 - 3x^2 gives +4 (stable minimum at x = 0) and -8 (unstable maxima of 4.0 J at x = +-2 m).',
        'With E_1 = 3.0 J < 4.0 J, particle started at x = 0 is trapped between turning points x = +-sqrt(2) m (regions sqrt(2) < |x| < sqrt(6) are classically forbidden).',
        'Near x = 0, U(x) ~ (1/2)(4)x^2 -> k_eff = 4.0 N/m, omega = sqrt(4/2) = sqrt(2) rad/s; x(t) = 0.20 cos(sqrt(2) t), v(t) = -0.20 sqrt(2) sin(sqrt(2) t), K(t) = 0.080 sin^2(sqrt(2) t).',
      ],
      commonPitfalls: [
        'Omitting the negative sign in F = -dU/dx, which flips the force graph upside down.',
        'Reading k_eff as 2 N/m from 2 x^2 instead of comparing to (1/2) k x^2 (which gives k_eff = 4 N/m!).',
        'Drawing kinetic energy K(t) at the same period T as x(t) instead of half the period T / 2.',
      ],
      references: unitReferences(3),
    },
    {
      id: 'ap-physc-mech-ws-03',
      domainId: unitId(7),
      chapterId: chId(7),
      title: 'FRQ Workshop 3 (Experimental Design & Analysis): Physical Pendulum I_cm & Rolling Beta Lab',
      frqType: 'Experimental Design and Analysis (AP Physics C: Mechanics Revised FRQ 3 Style)',
      scored: false,
      automatedGrading: false,
      officialPrompt: false,
      prompt: 'A rigid metal bar of known mass M = 0.80 kg has small holes drilled along its centerline at several measured distances d from its known center of mass. You have a frictionless pivot pin, photogate timer, meterstick, and clamp stand. (a) Design an experimental procedure to measure small-angle oscillation period T as a function of pivot distance d across at least 6 holes, controlling amplitude below 10 degrees and minimizing timing uncertainty. (b) Rearrange the physical pendulum period equation T = 2 pi sqrt((I_cm + M d^2) / (M g d)) into a LINEAR equation y = m x + b so you can determine BOTH local gravity g AND unknown I_cm directly from the slope and vertical intercept of one straight-line graph. (c) State the exact physical expressions for the slope and y-intercept and explain how to extract g and I_cm.',
      planningFrame: [
        'Part (a): Hang bar from each hole d, pull back < 10 deg (small-angle sin(theta) ~ theta), time 10 consecutive full cycles with photogate to divide out timing jitter, repeat 3 trials per hole.',
        'Part (b): Square T and multiply through by d: T^2 d = (4 pi^2 / g) d^2 + (4 pi^2 I_cm / (M g)).',
        'Part (c): Plot y = T^2 d (vertical) versus x = d^2 (horizontal); slope S = 4 pi^2 / g -> g = 4 pi^2 / S; y-intercept b = 4 pi^2 I_cm / (M g) = S I_cm / M -> I_cm = M b / S.',
      ],
      successCriteria: [
        'Enforces small angle (< 10 deg) so sin(theta) ~ theta holds and averages multi-cycle photogate timings across >= 6 distinct distances d.',
        'Derives linearized equation T^2 d = (4 pi^2 / g) d^2 + (4 pi^2 I_cm / (M g)) accurately.',
        'Extracts g = 4 pi^2 / slope and I_cm = M * (y-intercept) / slope cleanly with proper SI units (m/s^2 and kg m^2).',
      ],
      sampleOutline: [
        'Procedure: Measure COM distance d for 6 holes using meterstick; mount at each hole, displace by ~6 degrees, measure 10 full oscillation periods via photogate three times, divide by 10 to get mean T(d).',
        'Linearization: Squaring T^2 = 4 pi^2 (I_cm + M d^2) / (M g d) and multiplying by d produces T^2 d = (4 pi^2 / g) d^2 + (4 pi^2 I_cm / (M g)).',
        'Graph Analysis: Plotting T^2 d on the vertical axis versus d^2 on the horizontal axis yields a straight line with slope S = 4 pi^2 / g (so g = 4 pi^2 / S) and y-intercept b = (4 pi^2 / g)(I_cm / M) = S I_cm / M (so I_cm = M b / S).',
      ],
      commonPitfalls: [
        'Plotting T^2 versus d directly (which is nonlinear because of the 1/d term in I_cm / (M g d)!).',
        'Pulling the bar back 45 degrees where sin(theta) deviates significantly from theta and increases measured T.',
        'Forgetting to divide the 10-cycle elapsed time by 10 before squaring T.',
      ],
      references: unitReferences(7),
    },
    {
      id: 'ap-physc-mech-ws-04',
      domainId: unitId(6),
      chapterId: chId(6),
      title: 'FRQ Workshop 4 (Qualitative/Quantitative Translation): Pivoted Rod Impact, Rolling Race & Orbit Shift',
      frqType: 'Qualitative/Quantitative Translation (AP Physics C: Mechanics Revised FRQ 4 Style)',
      scored: false,
      automatedGrading: false,
      officialPrompt: false,
      prompt: 'A uniform vertical rod of mass M and length L hangs from a frictionless ceiling hinge. A clay wad of mass m moving horizontally at v_0 strikes and sticks to the rod at distance x below the hinge (0 < x <= L). (a) Explain qualitatively why linear momentum is NOT conserved during the impact while angular momentum about the hinge IS conserved, and explain why the hinge impulse reverses direction depending on x. (b) Derive symbolic expressions for angular speed omega immediately after impact and the maximum swing angle theta_max reached afterward. (c) Separately, a uniform solid sphere and a thin hollow hoop of equal mass M and radius R are released from rest at the top of an incline. Prove quantitatively which object reaches the bottom first and compare the static friction forces acting on each during descent.',
      planningFrame: [
        'Part (a): Hinge pin exerts horizontal external impulse during collision (breaking linear p), yet has zero lever arm about the hinge (preserving L_hinge); impact below center of percussion (2L/3) pushes hinge backward.',
        'Part (b): Conserve L: m v_0 x = (m x^2 + M L^2 / 3) omega -> omega(x); then conserve post-impact energy (1/2) I_f omega^2 = (m x + M L / 2) g (1 - cos theta_max).',
        'Part (c): Show a = g sin(theta)/(1 + beta) gives sphere a = (5/7) g sin(theta) > hoop a = (1/2) g sin(theta); show f_s = (beta/(1+beta)) M g sin(theta) so the HOOP needs larger friction (1/2 vs 2/7)!',
      ],
      successCriteria: [
        'Correctly identifies the external horizontal hinge impulse breaking linear momentum while having zero torque about the hinge.',
        'Derives omega = m v_0 x / (m x^2 + M L^2 / 3) and applies post-impact COM height gain (m x + M L/2) g (1 - cos theta_max) without applying energy conservation during the impact.',
        'Proves solid sphere wins (5/7 > 1/2) while hollow hoop experiences larger static friction force (1/2 M g sin theta > 2/7 M g sin theta).',
      ],
      sampleOutline: [
        'Impact Conservation: External hinge force changes system linear momentum (unless x = 2L/3, the center of percussion), but passes through the pivot (tau = 0), strictly conserving L_hinge = m v_0 x.',
        'Post-Impact Swing: Immediately after sticking, omega = m v_0 x / (m x^2 + M L^2 / 3). During the frictionless swing, mechanical energy converts (1/2)(m x^2 + ML^2/3) omega^2 into (m x + M L/2) g (1 - cos theta_max).',
        'Rolling Comparison: Using a = g sin(theta)/(1 + beta), sphere (beta = 2/5) has a = (5/7) g sin(theta) and wins over hoop (beta = 1, a = (1/2) g sin(theta)). From f_s = beta M a = (beta/(1+beta)) M g sin(theta), the hoop needs larger static friction (0.50 vs 0.286 M g sin theta).',
      ],
      commonPitfalls: [
        'Equating initial clay kinetic energy (1/2) m v_0^2 directly to final gravitational potential energy (ignores inelastic collision heat loss!).',
        'Assuming the faster-accelerating solid sphere experiences the larger static friction force (actually the hoop requires MORE friction torque to spin its larger I!).',
        'Forgetting to include the clay inertia m x^2 inside total post-impact inertia I_f.',
      ],
      references: unitReferences(6),
    },
  ];

  // 5. Flashcards (21 — 3 per unit, every back >= 80 chars!)
  const flashcardSpecs = [
    [1, 'How do you compute acceleration a when velocity is given as a function of position v(x) instead of time t?', 'Apply the Chain Rule a = dv/dt = (dv/dx)(dx/dt) = v (dv/dx), multiplying the velocity function directly by its spatial derivative dv/dx.'],
    [1, 'How does total distance traveled differ mathematically from net signed displacement on [t_1, t_2]?', 'Signed displacement is int_{t_1}^{t_2} v(t) dt, whereas total distance is int_{t_1}^{t_2} |v(t)| dt, requiring splitting the integral at every root where v(t) = 0.'],
    [1, 'What finite total distance does an object with exponentially decaying velocity v(t) = v_0 e^(-k t) travel from t = 0 to infinity?', 'Integrating int_0^inf v_0 e^(-k t) dt evaluates cleanly to [-v_0/k e^(-kt)]_0^inf = v_0 / k, showing asymptotic stopping still covers a finite distance.'],
    [2, 'How do you compute the center of mass of a non-uniform rod with linear mass density lambda(x) on [0, L]?', 'Evaluate total mass M = int_0^L lambda(x) dx and first moment int_0^L x lambda(x) dx, then divide x_cm = (1 / M) int_0^L x lambda(x) dx (e.g., (2/3)L for lambda = c x).'],
    [2, 'What are the terminal velocity v_t, time constant tau, and speed function v(t) for mass m falling from rest with linear drag F_d = -b v?', 'Setting dv/dt = 0 gives v_t = m g / b and tau = m / b; separating variables yields v(t) = (m g / b)(1 - e^(-b t / m)) and acceleration a(t) = g e^(-b t / m).'],
    [2, 'By Newton Shell Theorem, how does gravitational field g(r) behave inside a uniform solid sphere versus inside a hollow spherical shell?', 'Inside a uniform solid sphere (r < R), enclosed mass scales as r^3 so g(r) = g_0 (r / R) rises linearly from zero; inside a hollow shell, g(r) = 0 everywhere.'],
    [3, 'How do you identify force direction and classify equilibria directly from a 1D potential energy curve U(x)?', 'Force is F_x = -dU / dx (always pointing downhill); equilibria satisfy dU/dx = 0 and are stable at minima (d^2U/dx^2 > 0) or unstable at maxima (d^2U/dx^2 < 0).'],
    [3, 'For a satellite in a circular orbit of radius r, how are kinetic energy K, potential energy U, and total energy E related?', 'Equating GMm/r^2 = mv^2/r gives K = +GMm/(2r), U = -GMm/r, and total bound energy E = -GMm/(2r) = -K = U / 2 (so climbing higher raises E while slowing speed v).'],
    [3, 'What is the potential energy function U(x) of a nonlinear restoring spring obeying F(x) = -k x^3 (taking U(0) = 0)?', 'Integrating U(x) = -int_0^x (-k u^3) du yields U(x) = (1/4) k x^4, carrying a 1/4 prefactor rather than the 1/2 prefactor of a linear Hooke spring.'],
    [4, 'Why must a ballistic pendulum problem be split into two separate conservation phases rather than equating initial KE to final mgh?', 'The rapid bullet-block impact is perfectly inelastic (dissipating most KE as heat) and conserves ONLY linear momentum; mechanical energy is conserved strictly during the post-impact swing.'],
    [4, 'When a compressed spring blasts unequal masses m_1 and m_2 apart from rest on a frictionless floor, how does kinetic energy split?', 'Momentum conservation gives equal opposite momentum magnitudes p_1 = p_2; by K = p^2 / (2 m), kinetic energy splits inversely with mass (K_1 / K_2 = m_2 / m_1), favoring the lighter mass.'],
    [4, 'What linear shortcut replaces the messy quadratic kinetic-energy equation in 1D elastic collisions?', 'Combining momentum and kinetic energy conservation proves relative approach velocity reverses exactly: v_1i - v_2i = -(v_1f - v_2f), linearizing any 1D elastic collision.'],
    [5, 'How do you compute the total linear acceleration magnitude of a point at radius r on a spinning wheel with angular velocity omega and acceleration alpha?', 'Combine perpendicular tangential acceleration a_t = r alpha and inward centripetal acceleration a_c = r omega^2 via a_total = sqrt((r alpha)^2 + (r omega^2)^2).'],
    [5, 'What strict rule governs the reference axis in the Parallel-Axis Theorem I = I_cm + M d^2?', 'One of the two parallel axes MUST pass strictly through the body center of mass (I_cm); to shift between two non-COM axes, shift to I_cm first and then shift out.'],
    [5, 'How does replacing a massless Atwood pulley with a massive solid-disk pulley of mass M change string tensions and system acceleration?', 'Opposite tensions become unequal (T_1 > T_2) to supply torque (T_1 - T_2) R = I alpha, adding effective inertia I / R^2 = M / 2 into the acceleration denominator.'],
    [6, 'Why is angular momentum about the pivot conserved when a projectile sticks to a hinged rod even though linear momentum is NOT conserved?', 'The ceiling hinge exerts an external horizontal impulse (breaking linear momentum conservation) whose line of action passes right through the pivot (zero lever arm, zero torque).'],
    [6, 'How does the downhill rolling acceleration a_cm of a uniform solid sphere compare to a disk and hoop, and does mass M or radius R affect the winner?', 'Pure rolling gives a_cm = g sin(theta) / (1 + beta) with beta = I/(MR^2); mass and radius cancel completely, so smallest beta wins: solid sphere (2/5) > disk (1/2) > hoop (1).'],
    [6, 'Which quantity is conserved when a sliding non-spinning bowling ball transitions to pure rolling on a rough horizontal lane, and what is v_f?', 'Kinetic friction dissipates mechanical energy yet exerts zero torque about any point on the floor, conserving L_floor = M v_0 R = M v_f R + I(v_f/R) to give v_f = v_0 / (1 + beta).'],
    [7, 'How does hanging a mass-spring system vertically on Earth or moving it to the Moon change its oscillation period T?', 'Neither vertical gravity nor reduced lunar gravity alters period T = 2 pi sqrt(m / k); steady weight only shifts the static equilibrium stretch downward by y_eq = m g / k.'],
    [7, 'At what displacement fraction x / A does a simple harmonic oscillator have equal kinetic energy and potential energy (K = U = E/2)?', 'Since U / E = (x / A)^2, setting (x / A)^2 = 1/2 gives x = +-A / sqrt(2) ~ +-0.707 A (whereas at x = A/2, potential energy is only 1/4 and kinetic energy is 3/4).'],
    [7, 'How do you calculate the small-angle oscillation period of a rigid body pivoted distance d from its center of mass?', 'Shift rotational inertia to the pivot via I_pivot = I_cm + M d^2 and substitute into the linearized physical pendulum formula T = 2 pi sqrt(I_pivot / (M g d)).'],
  ];

  const flashcards = flashcardSpecs.map(([unit, front, back], idx) => ({
    id: `ap-physc-mech-fc-${String(idx + 1).padStart(2, '0')}`,
    domainId: unitId(unit),
    chapterId: chId(unit),
    front,
    back,
    references: unitReferences(unit),
  }));

  // 6. Memory Aids (7 — 1 per unit)
  const memoryAidSpecs = [
    [1, 'CHAIN v dv/dx + SPLIT AT v = 0', 'Use a = v dv/dx whenever v(x) appears; split int |v| dt at every root v(t) = 0 for total distance.'],
    [2, 'SET dv/dt = 0 FIRST + SHELL LINEAR', 'Solve terminal speed v_t first before integrating drag ODEs; inside solid sphere g(r) scales linearly with r, inside hollow shell g = 0.'],
    [3, 'DOWNHILL MARBLE + VIRIAL E = -K', 'Force F = -dU/dx always pushes downhill on U(x); circular orbits obey E = -K = U/2 so higher orbit means slower speed.'],
    [4, 'PHASE 1 MOMENTUM / PHASE 2 ENERGY', 'Never conserve energy across inelastic impacts; use linear v_1i - v_2i = v_2f - v_1f for 1D elastic collisions.'],
    [5, 'PAIR M & I + ANCHOR AT I_cm', 'Integrate both M and I for non-uniform rods; shift Parallel-Axis strictly from I_cm; massive pulley adds I/R^2 to denominator.'],
    [6, 'HINGE SAVES L + SMALLEST BETA WINS', 'Fixed hinge breaks linear p yet preserves L_hinge; rolling incline race and slip-to-roll depend purely on beta = I/(MR^2).'],
    [7, 'MATCH -omega^2 q + SHIFT TO PIVOT', 'Extract period of any oscillator from d^2q/dt^2 = -omega^2 q; always put I_pivot = I_cm + M d^2 inside physical pendulum T.'],
  ];

  const memoryAids = memoryAidSpecs.map(([unit, title, mnemonic], idx) => ({
    id: `ap-physc-mech-aid-${String(idx + 1).padStart(2, '0')}`,
    domainId: unitId(unit),
    chapterId: chId(unit),
    title,
    mnemonic,
    applicationTip: `Invoke this calculus-mechanics anchor before starting ${PHYS_C_MECH_UNITS[unit - 1].shortLabel} derivations or FRQs.`,
    references: unitReferences(unit),
  }));

  // 7. Topic Diagnostic Routes (21 — 1 per section across all 7 chapters)
  const topicDiagnosticRoutes = [];
  let routeIdx = 0;
  for (const ch of chapters) {
    for (const sec of ch.sections) {
      routeIdx += 1;
      const matchingItems = items.filter((it) => it.learningSectionId === sec.id);
      topicDiagnosticRoutes.push({
        id: `ap-physc-mech-route-${String(routeIdx).padStart(2, '0')}`,
        domainId: ch.domainId,
        chapterId: ch.id,
        sectionId: sec.id,
        title: sec.heading,
        targetItemIds: matchingItems.map((it) => it.id),
        recommendedAction: `Study ${sec.heading}, execute the calculus derivations, and solve ${matchingItems.length} aligned Mechanics items.`,
      });
    }
  }

  // 8. Study Session Plans (9 — 7 unit sprints + 2 cross-unit synthesis sprints)
  const studySessionPlans = [
    ...PHYS_C_MECH_UNITS.map((u, idx) => ({
      id: `ap-physc-mech-session-${String(idx + 1).padStart(2, '0')}`,
      domainId: u.id,
      chapterId: chId(u.unitNumber),
      title: `Session ${idx + 1}: Unit ${u.unitNumber} (${u.shortLabel}) Calculus Mastery Sprint`,
      durationMinutes: 55,
      focus: `Master ${u.label} (${u.officialWeightMin}%-${u.officialWeightMax}% exam weight) across all 3 chapter sections and calculus MCQs.`,
      steps: [
        `Read all 3 sections of ${chapters[idx].title} and review the 4-node derivation diagram.`,
        'Complete all 3 inline calculus knowledge checks without checking rationales.',
        `Drill ${u.targetItems} unit-aligned Mechanics items checking units and limiting cases.`,
        'Close with the unit quick-reference sheet and memory aid.',
      ],
      sectionIds: chapters[idx].sections.map((s) => s.id),
    })),
    {
      id: 'ap-physc-mech-session-08',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Session 8: Calculus ODEs, Potential Wells & Momentum Synthesis (FRQ 1 + FRQ 2)',
      durationMinutes: 60,
      focus: 'Practice separable drag ODEs, non-uniform rod integrals, U(x) <-> F(x) translation, and multi-stage collision splits.',
      steps: [
        'Complete FRQ Workshop 1 (Mathematical Routines) checking integral limits and Parallel-Axis subtraction.',
        'Complete FRQ Workshop 2 (Translation Between Representations) aligning U(x), F(x), and SHM phase graphs.',
        'Review Playbooks 1-4 and verify every calculus shortcut.',
      ],
      sectionIds: [chapters[0].sections[1].id, chapters[1].sections[2].id, chapters[2].sections[1].id, chapters[3].sections[1].id],
    },
    {
      id: 'ap-physc-mech-session-09',
      domainId: unitId(6),
      chapterId: chId(6),
      title: 'Session 9: Rotational Systems, Physical Pendulums & Timed 40-MCQ Readiness (FRQ 3 + FRQ 4)',
      durationMinutes: 60,
      focus: 'Linearize physical pendulum lab data (T^2 d vs. d^2), master pivoted L conservation and rolling beta races, and run Practice Form A.',
      steps: [
        'Complete FRQ Workshop 3 (Experimental Design & Analysis) and FRQ Workshop 4 (Qualitative/Quantitative Translation).',
        'Run a timed 40-question Practice Form A simulation (80 minutes) under revised Fall 2024 AP Physics C timing.',
        'Audit any missed items with Playbooks 5-6 and all 21 flashcards.',
      ],
      sectionIds: [chapters[4].sections[1].id, chapters[5].sections[1].id, chapters[5].sections[2].id, chapters[6].sections[2].id],
    },
  ];

  // 9. Spaced Review Plans (7 — 1 per unit)
  const spacedReviewPlans = PHYS_C_MECH_UNITS.map((u, idx) => ({
    id: `ap-physc-mech-spaced-${String(idx + 1).padStart(2, '0')}`,
    domainId: u.id,
    chapterId: chId(u.unitNumber),
    title: `Spaced Retention Cadence: Unit ${u.unitNumber} (${u.shortLabel})`,
    intervalsDays: [1, 3, 7, 14, 30],
    flashcardIds: flashcards.filter((fc) => fc.domainId === u.id).map((fc) => fc.id),
    checkpointNote: `Re-derive core calculus formulas, inertia benchmarks, and ODE solutions for ${u.shortLabel} at expanding intervals.`,
  }));

  // 10. Unit Review Routes (7 — 1 per unit)
  const unitReviewRoutes = PHYS_C_MECH_UNITS.map((u, idx) => ({
    id: `ap-physc-mech-unit-route-${String(idx + 1).padStart(2, '0')}`,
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
      id: 'ap-physc-mech-ladder-01',
      title: 'Tier 1: Calculus Kinematics, Integral COM & Drag ODEs (Units 1-2)',
      description: 'Solidify derivatives/integrals of motion, non-uniform COM, coupled FBDs, drag ODEs, and shell-theorem gravity.',
      chapterIds: [chId(1), chId(2)],
      workshopIds: [constructedResponseWorkshops[0].id],
    },
    {
      id: 'ap-physc-mech-ladder-02',
      title: 'Tier 2: Potential Wells, Orbital Energy & Calculus Collisions (Units 3-4)',
      description: 'Master variable work integrals, F = -dU/dx stability, orbital virial relations, variable impulses, and 1D/2D collisions.',
      chapterIds: [chId(3), chId(4)],
      workshopIds: [constructedResponseWorkshops[1].id],
    },
    {
      id: 'ap-physc-mech-ladder-03',
      title: 'Tier 3: Rigid-Body Rotation, Rolling & SHM Linearization (Units 5-7)',
      description: 'Synthesize I = int r^2 dm, Parallel-Axis Theorem, massive pulleys, pivoted L, rolling beta races, and physical pendulums.',
      chapterIds: [chId(5), chId(6), chId(7)],
      workshopIds: [constructedResponseWorkshops[2].id, constructedResponseWorkshops[3].id],
    },
  ];

  // 12. Practice Forms (3 full-length 40-MCQ revised Fall 2024 AP Physics C: Mechanics simulations)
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
      id: 'ap-physc-mech-form-a',
      title: 'Practice Form A: Balanced Revised AP Physics C: Mechanics 40-MCQ Simulation',
      description: '40 original calculus-based single-choice items sampling all 7 CED units under the revised Fall 2024 80-minute MCQ format.',
      estimatedMinutes: 80,
      itemIds: pickBalancedForm(0),
    },
    {
      id: 'ap-physc-mech-form-b',
      title: 'Practice Form B: Calculus Derivations, ODEs & Rotational Dynamics 40-MCQ',
      description: '40 original single-choice items emphasizing drag ODEs, potential wells, continuous inertia integrals, rolling, and SHM.',
      estimatedMinutes: 80,
      itemIds: pickBalancedForm(1),
    },
    {
      id: 'ap-physc-mech-form-c',
      title: 'Practice Form C: Comprehensive 7-Unit Synthesis & Limiting-Case Analysis 40-MCQ',
      description: '40 original single-choice items integrating experimental linearization, conservation laws, and cross-unit mechanics.',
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

module.exports = { buildPhysCMechStudyLayers };
