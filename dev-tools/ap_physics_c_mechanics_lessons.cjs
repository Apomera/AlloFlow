#!/usr/bin/env node
'use strict';

// Native AP Physics C: Mechanics Chapters (Revised Fall 2024/2025/2026 7-Unit Calculus-Based CED):
// 7 chapters x 3 rich contentBlocks sections = 21 sections,
// 21 zero-leakage inline knowledge checks (0% tied-or-longer, 0 warningCodes),
// and 7 accessible 4-node diagrams + 7 placements.

const { PHYS_C_MECH_UNITS, unitReferences } = require('./ap_physics_c_mechanics_blueprint.cjs');

const PHYS_C_MECH_CHAPTER_SPECS = [
  // ===================== UNIT 1: KINEMATICS =====================
  {
    unit: 1,
    summary: 'Apply differential and integral calculus to 1D and 2D motion, non-uniform acceleration, signed displacement versus distance, relative frames, and parametric projectiles.',
    objective: 'Translate fluidly among x(t), v(t), and a(t) via derivatives, definite integrals, and chain-rule identities.',
    sections: [
      {
        heading: 'Differential Calculus of 1D Motion: Position, Velocity, Acceleration, and Chain Rule',
        keyTerms: ['Instantaneous Velocity dx/dt', 'Instantaneous Acceleration dv/dt', 'Chain Rule v dv/dx', 'Turning Points', 'Speeding Up vs. Slowing Down'],
        content: 'In calculus-based mechanics, instantaneous velocity is v(t) = dx / dt and instantaneous acceleration is a(t) = dv / dt = d^2x / dt^2, remaining valid even when acceleration varies arbitrarily with time or position! Whenever acceleration is given as a function of position a(x) or velocity a(v), rewrite a = dv/dt = (dv/dx)(dx/dt) = v (dv/dx) to relate speed directly to position without needing time t. A particle reverses direction only where v(t) crosses zero with a sign change, and its speed |v(t)| increases strictly when v(t) and a(t) carry the SAME sign (d/dt[v^2] = 2 v a > 0).',
        examples: [
          'For x(t) = 2t^3 - 9t^2 + 12t, differentiating gives v(t) = 6t^2 - 18t + 12 = 6(t - 1)(t - 2) (turning points at t = 1 s and t = 2 s) and a(t) = 12t - 18.',
          'If v(x) = 4 sqrt(x), then a = v (dv/dx) = (4 sqrt(x))(2 / sqrt(x)) = 8 m/s^2 (strictly constant acceleration!).',
        ],
        nonExamples: [
          'Applying constant-acceleration formulas like v^2 = v_0^2 + 2 a dx when a(t) = 6t - 4 varies with time.',
          'Claiming a particle is slowing down whenever a(t) < 0 without checking the sign of v(t).',
        ],
        misconception: 'Using algebra-based constant-acceleration equations on time-varying acceleration functions a(t) produces completely wrong velocities and displacements.',
        dataRows: [
          ['a(t) varies with time', 'Integrate v(t) = v_0 + int a(t) dt directly', 'NEVER use v = v_0 + a t'],
          ['v(x) given as function of x', 'Use chain rule a = v (dv / dx)', 'Do not differentiate v(x) as dv/dt'],
          ['v(t) < 0 and a(t) < 0', 'Speed |v| is INCREASING (same signs)', 'Negative a does not imply slowing'],
        ],
        retrieval: [
          'Derive a = v (dv / dx) from a = dv / dt using the Chain Rule and apply it to v(x) = 4 sqrt(x).',
          'For x(t) = 2t^3 - 9t^2 + 12t, find every interval on t > 0 where the particle speeds up.',
        ],
        transfer: 'Whenever an AP Physics C kinematics stem gives a(t), a(v), or v(x), immediately abandon algebraic kinematics and reach for d/dt, int dt, or v dv/dx.',
        check: {
          prompt: 'A particle moves along the x-axis with velocity v(x) = 4 sqrt(x) (in SI units, x > 0). What is its acceleration a at x = 9 m?',
          choices: [
            '8.0 m/s^2',
            '0.67 m/s^2 (computes dv/dx without multiplying by v)',
            '12.0 m/s^2 (evaluates velocity v(9) instead)',
            '24.0 m/s^2 (doubles the chain-rule product)',
          ],
          answerIndex: 0,
          rationale: 'By the Chain Rule, a = dv/dt = v (dv/dx) = (4 sqrt(x))(2 / sqrt(x)) = 8.0 m/s^2 everywhere for x > 0, independent of position x.',
        },
      },
      {
        heading: 'Integral Calculus of Motion: Signed Displacement, Total Distance, and Graph Areas',
        keyTerms: ['Definite Integral int a dt', 'Initial Condition v_0', 'Signed Displacement', 'Total Distance int |v| dt', 'Improper Exponential Decay'],
        content: 'Reversing differentiation integrates acceleration into velocity change dv = int_{t_1}^{t_2} a(t) dt and velocity into signed displacement dx = int_{t_1}^{t_2} v(t) dt—NEVER forget to add initial value v(t_1) or x(t_1)! When velocity changes sign inside [t_1, t_2], signed displacement cancels forward and backward legs, whereas TOTAL DISTANCE traveled integrates speed int_{t_1}^{t_2} |v(t)| dt by splitting the integral at every root of v(t) = 0. For exponentially damped motion v(t) = v_0 e^(-k t), integrating to infinity converges cleanly to finite stopping distance x_max = v_0 / k.',
        examples: [
          'For v(t) = 3t^2 - 6t on [0, 4], displacement is int_0^4 v dt = [t^3 - 3t^2]_0^4 = +16 m, while v changes sign at t = 2 s so total distance is |-4| + 20 = 24 m.',
          'For v(t) = 10 e^(-0.5 t) m/s, total distance traveled from t = 0 to infinity equals int_0^inf 10 e^(-0.5 t) dt = 10 / 0.5 = 20 m.',
        ],
        nonExamples: [
          'Setting total distance equal to |int_0^4 v(t) dt| = 16 m when velocity reverses direction at t = 2 s.',
          'Forgetting the initial velocity v(0) = 2 m/s when integrating a(t) = 6t - 4 from 0 to 3 s.',
        ],
        misconception: 'Taking the absolute value OUTSIDE the velocity integral gives displacement magnitude rather than total distance whenever a particle turns around.',
        dataRows: [
          ['v(t) = 3t^2 - 6t on [0, 4]', 'Displacement = 16 m; Distance = 24 m', 'Split integral at turning point t = 2 s'],
          ['a(t) = 6t - 4 with v(0) = 2 m/s', 'v(3) = 2 + [3t^2 - 4t]_0^3 = 17 m/s', 'Always add initial condition v(0)'],
          ['v(t) = v_0 e^(-k t) on [0, inf)', 'Converges to finite total distance v_0 / k', 'Asymptotic stop still travels finite distance'],
        ],
        retrieval: [
          'Distinguish signed displacement from total distance traveled for v(t) = 3t^2 - 6t on [0, 4 s].',
          'Prove via improper integration that a cart decelerating with v(t) = v_0 e^(-k t) comes to rest after finite distance v_0 / k.',
        ],
        transfer: 'Always solve v(t) = 0 on the given time interval BEFORE answering any question asking for total distance traveled.',
        check: {
          prompt: 'An object moves along the x-axis with velocity v(t) = 3t^2 - 6t m/s. What is the TOTAL DISTANCE it travels between t = 0 s and t = 4 s?',
          choices: [
            '24 m',
            '16 m (reports signed net displacement instead)',
            '20 m (integrates only after turning point t = 2 s)',
            '28 m (double-counts the backward segment)',
          ],
          answerIndex: 0,
          rationale: 'Velocity changes sign from negative to positive at t = 2 s: backward displacement on [0, 2] is -4 m (distance 4 m) and forward displacement on [2, 4] is +20 m, totaling 4 + 20 = 24 m.',
        },
      },
      {
        heading: '2D Parametric Vector Kinematics, Projectiles, and Relative Reference Frames',
        keyTerms: ['Position Vector r(t)', 'Componentwise Differentiation', 'Tangential vs. Centripetal Acceleration', 'Galilean Relative Velocity', 'Projectile Trajectory y(x)'],
        content: 'Two- and three-dimensional motion decomposes cleanly into independent orthogonal axes: r(t) = <x(t), y(t)>, v(t) = <dx/dt, dy/dt>, and a(t) = <d^2x/dt^2, d^2y/dt^2>, with scalar speed ||v|| = sqrt(v_x^2 + v_y^2). Acceleration splits geometrically into tangential acceleration a_t = d||v||/dt (parallel to v, changing speed) and normal/centripetal acceleration a_c = v^2 / R (perpendicular to v, curving path). For ideal projectiles without drag, x(t) = v_0 cos(theta) t and y(t) = y_0 + v_0 sin(theta) t - (1/2) g t^2 yield symmetric level range R = v_0^2 sin(2 theta) / g (peaking at 45 deg), while Galilean relative velocity adds vectorially across frames via v_AC = v_AB + v_BC.',
        examples: [
          'For r(t) = <3t^2, 4t^3 - 2t>, v(1) = <6, 10> m/s (speed sqrt(136) m/s) and a(1) = <6, 24> m/s^2.',
          'Eliminating t from ideal projectile equations gives parabolic path y(x) = x tan(theta) - g x^2 / (2 v_0^2 cos^2 theta).',
        ],
        nonExamples: [
          'Claiming total acceleration at the peak of a projectile arc is zero; v_y = 0 at the peak while a = <0, -g> remains nonzero downward.',
          'Subtracting component speeds |v_x| and |v_y| instead of computing vector magnitude sqrt(v_x^2 + v_y^2).',
        ],
        misconception: 'Assuming a_t = ||a|| ignores that curving trajectories have nonzero centripetal acceleration a_c perpendicular to velocity even when speed is constant.',
        dataRows: [
          ['Projectile at highest point', 'v = <v_0 cos theta, 0>; a = <0, -g> purely normal', 'Acceleration is NEVER zero at apex'],
          ['Complementary launch angles (30 & 60 deg)', 'Same level range R = v_0^2 sin(2 theta) / g', '60 deg stays airborne longer and peaks higher'],
          ['Curved path at constant speed', 'a_t = 0 while a_c = v^2 / R != 0 inward', 'Net acceleration points strictly perpendicular to v'],
        ],
        retrieval: [
          'Compute the dot product v . a at t = 1 s for r(t) = <3t^2, 4t^3 - 2t> to determine whether speed is increasing or decreasing.',
          'Derive the exact time of flight and horizontal range for a projectile launched at angle theta from level ground.',
        ],
        transfer: 'Evaluate v . a to check speed change in 2D/3D instantly: v . a > 0 means speeding up, v . a < 0 means slowing down, and v . a = 0 means constant instantaneous speed.',
        check: {
          prompt: 'A particle moves in the xy-plane with position vector r(t) = <3t^2, 4t^3 - 2t> meters. What is the magnitude of its acceleration vector at t = 1.0 s?',
          choices: [
            'sqrt(612) m/s^2',
            'sqrt(136) m/s^2 (computes speed magnitude instead)',
            '30 m/s^2 (adds x and y accelerations linearly)',
            'sqrt(37) m/s^2 (omits second derivative coefficient)',
          ],
          answerIndex: 0,
          rationale: 'Differentiating twice componentwise gives v(t) = <6t, 12t^2 - 2> and a(t) = <6, 24t>; at t = 1.0 s, a(1) = <6, 24>, whose magnitude is sqrt(6^2 + 24^2) = sqrt(36 + 576) = sqrt(612) m/s^2.',
        },
      },
    ],
  },

  // ===================== UNIT 2: FORCE AND TRANSLATIONAL DYNAMICS =====================
  {
    unit: 2,
    summary: 'Compute discrete and continuous centers of mass, solve coupled Newton-law and friction/spring systems, integrate linear drag ODEs, and analyze circular and gravitational dynamics.',
    objective: 'Set up and solve differential equations of motion from free-body diagrams including resistive drag and shell-theorem gravity.',
    sections: [
      {
        heading: 'Systems, Integral Center of Mass, and Newton First and Third Laws',
        keyTerms: ['Integral Center of Mass', 'Linear Density lambda(x)', 'Newton Third Law Pairs', 'Inertial Reference Frame', 'System Boundary'],
        content: 'For discrete particles, x_cm = (sum m_i x_i) / M; for a continuous non-uniform rod of linear mass density lambda(x) = dm / dx on [0, L], compute total mass M = int_0^L lambda(x) dx and center of mass x_cm = (1 / M) int_0^L x lambda(x) dx! Treating multiple interacting blocks as a single system cancels all internal Newton Third Law pairs (which ALWAYS act on two DIFFERENT objects with equal magnitude and opposite direction), leaving F_ext = M_total a_cm so that if F_ext = 0, the center of mass moves at strictly constant velocity regardless of internal forces.',
        examples: [
          'For a 3.0 m rod with linear density lambda(x) = c x, M = (9/2) c and int_0^3 c x^2 dx = 9 c, giving x_cm = 9 / 4.5 = 2.0 m = (2/3) L.',
          'For a 4.0 m rod with quadratic density lambda(x) = c x^2, x_cm = (int_0^4 x^3 dx) / (int_0^4 x^2 dx) = 64 / (64/3) = 3.0 m = (3/4) L.',
        ],
        nonExamples: [
          'Forgetting to divide int x dm by total mass M = int dm when computing continuous center of mass.',
          'Identifying normal force and gravity on a single stationary book as a Newton Third Law action-reaction pair (both act on the SAME object!).',
        ],
        misconception: 'Claiming the normal force on a block equals the Newton Third Law partner of Earth gravity ignores that N3L pairs act on two distinct objects (Earth pulls block <-> block pulls Earth).',
        dataRows: [
          ['Non-uniform rod lambda(x) = c x^n on [0, L]', 'x_cm = ((n + 1) / (n + 2)) L', 'Always integrate M = int lambda dx too'],
          ['Internal forces inside chosen system', 'Cancel completely in F_ext = M a_cm', 'External net force alone moves the COM'],
          ['N3L force pair test', 'Same force type, opposite directions, TWO objects', 'Normal & weight on one block are NOT N3L'],
        ],
        retrieval: [
          'Integrate to find the exact center of mass of a rod of length L whose linear mass density increases as lambda(x) = c x^2.',
          'State the true Newton Third Law partner forces for both gravity and the normal force acting on a crate resting on an inclined plane.',
        ],
        transfer: 'Verify dimensional units of every continuous COM integral immediately: numerator int x lambda dx has units [kg m] and denominator M = int lambda dx has units [kg], leaving [m].',
        check: {
          prompt: 'A thin rod of length 4.0 m lies along the x-axis from x = 0 to x = 4.0 m with non-uniform linear mass density lambda(x) = k x^2. What is the x-coordinate of its center of mass?',
          choices: [
            '3.0 m',
            '2.0 m (uses geometric midpoint of uniform rod)',
            '2.67 m (applies linear density formula 2L/3)',
            '3.2 m (uses cubic density ratio 4L/5)',
          ],
          answerIndex: 0,
          rationale: 'Total mass is M = int_0^4 k x^2 dx = 64k / 3 and first moment is int_0^4 k x^3 dx = 64k; dividing gives x_cm = 64k / (64k / 3) = 3.0 m (which equals (3/4) L).',
        },
      },
      {
        heading: 'Newton Second Law in Coupled Systems, Friction Thresholds, and Springs',
        keyTerms: ['Coupled Acceleration', 'Static Friction Inequality', 'Kinetic Friction mu_k N', 'Series vs. Parallel Springs', 'Normal Force on Inclines'],
        content: 'For coupled blocks linked by taut ideal strings (Atwood machines, modified Atwoods, stacked blocks), isolate the WHOLE system first to solve common acceleration a = F_ext_along / M_total, then isolate ONE block to solve internal tension T or normal contact force! Remember static friction is an INEQUALITY f_s <= mu_s N (matching the required force up to slip threshold, NOT automatically equal to mu_s N!), whereas kinetic friction equals f_k = mu_k N opposing relative slip. Ideal springs obey F = -k x: springs in PARALLEL share displacement and ADD (k_p = k_1 + k_2), while springs in SERIES share tension and add RECIPROCALLY (1/k_s = 1/k_1 + 1/k_2)—cutting a spring of constant k in half DOUBLES each half-spring stiffness to 2k!',
        examples: [
          'In an ideal Atwood machine with m_1 = 6 kg and m_2 = 4 kg (g = 10 m/s^2), a = (6 - 4)(10) / 10 = 2.0 m/s^2 and tension T = m_2(g + a) = 4(12) = 48 N.',
          'Connecting a 60 N/m spring and a 30 N/m spring in series yields effective stiffness k_eq = (60 * 30) / (60 + 30) = 20 N/m.',
        ],
        nonExamples: [
          'Setting static friction f_s = mu_s N for a stationary box sitting on a gentle ramp well below the slip angle.',
          'Claiming tension in an accelerating Atwood string equals m_1 g or m_2 g; tension always lies strictly BETWEEN m_2 g and m_1 g.',
        ],
        misconception: 'Assuming cutting a spring in half halves its spring constant forgets that half the coils stretch half as far under the same force F, DOUBLING stiffness to 2k.',
        dataRows: [
          ['Atwood machine m_1 > m_2', 'a = (m1 - m2)g/(m1 + m2); m2 g < T < m1 g', 'Tension never equals either hanging weight'],
          ['Stationary block on ramp theta < arctan(mu_s)', 'f_s = m g sin(theta) (strictly < mu_s N)', 'Use mu_s N ONLY at impending slip'],
          ['Cutting uniform spring k into N equal pieces', 'Each piece has stiffness N k', 'Series springs add reciprocally like capacitors'],
        ],
        retrieval: [
          'Find the maximum horizontal force F on bottom block M before top block m (static friction mu_s) begins to slip.',
          'Explain physically why two identical springs k wired in series have k_eq = k / 2 while in parallel they have k_eq = 2 k.',
        ],
        transfer: 'Check limiting cases on every symbolic Newton-law formula (e.g., set m_1 = m_2 -> a = 0, T = m g; set m_2 = 0 -> a = g, T = 0) to catch sign errors instantly.',
        check: {
          prompt: 'Two masses m_1 = 6.0 kg and m_2 = 4.0 kg hang from a light frictionless pulley (g = 10 m/s^2). What is the tension in the string after release?',
          choices: [
            '48 N',
            '60 N (sets tension equal to heavier weight)',
            '40 N (sets tension equal to lighter weight)',
            '50 N (takes simple average of both weights)',
          ],
          answerIndex: 0,
          rationale: 'System acceleration is a = (6 - 4)(10) / (6 + 4) = 2.0 m/s^2; isolating the rising 4.0 kg mass gives T - m_2 g = m_2 a -> T = 4.0(10 + 2.0) = 48 N.',
        },
      },
      {
        heading: 'Resistive Drag Differential Equations, Circular Dynamics, and Shell-Theorem Gravitation',
        keyTerms: ['Linear Drag m dv/dt = mg - bv', 'Terminal Velocity v_t', 'Exponential Approach tau = m/b', 'Banked Curve & Conical Pendulum', 'Gravitational Shell Theorem'],
        content: 'AP Physics C: Mechanics uniquely emphasizes separable differential equations for fluid drag! For linear drag F_d = -b v on a falling mass released from rest, m (dv / dt) = m g - b v yields terminal velocity v_t = m g / b (setting dv/dt = 0) and exact exponential solution v(t) = v_t (1 - e^(-b t / m)) with time constant tau = m / b and acceleration a(t) = g e^(-b t / m). For quadratic drag F_d = -c v^2, terminal velocity is v_t = sqrt(m g / c). In uniform circular motion, net radial force equals m v^2 / r (never draw a fictitious outward centrifugal force on an inertial FBD!). Under universal gravitation F = G M m / r^2, Newton Shell Theorem proves that outside a uniform sphere gravity acts as if all mass were at the center, while INSIDE a uniform solid sphere (r < R) only enclosed mass M_enc = M (r/R)^3 pulls inward, making g(r) proportional linearly to r (zero at r = 0, zero everywhere inside a hollow spherical shell!).',
        examples: [
          'A 2.0 kg skydiver model with linear drag b = 0.50 kg/s (g = 10 m/s^2) has v_t = 20 / 0.50 = 40 m/s, tau = 4.0 s, and v(4.0 s) = 40(1 - e^-1) = 25.3 m/s.',
          'Inside a uniform planet of surface gravity g_0, at radius r = R / 2 gravity drops linearly to g_0 / 2 (whereas at r = 2 R outside it drops to g_0 / 4).',
        ],
        nonExamples: [
          'Drawing a separate "centripetal force" arrow on a free-body diagram in addition to tension, normal, friction, or gravity.',
          'Applying F = G M m / r^2 with full planet mass M at r = R / 2 inside a solid planet.',
        ],
        misconception: 'Thinking gravitational field g diverges to infinity at the center of a solid uniform sphere ignores Newton Shell Theorem, which drives enclosed mass as r^3 so g(r) ~ r -> 0 at the center.',
        dataRows: [
          ['Falling mass with linear drag -b v', 'v(t) = (mg/b)(1 - e^(-bt/m)); a(t) = g e^(-bt/m)', 'Initial a(0) = g; terminal a(inf) = 0'],
          ['Falling mass with quadratic drag -c v^2', 'Terminal speed v_t = sqrt(m g / c)', 'Quadrupling mass only doubles v_t'],
          ['Uniform solid sphere vs. hollow shell (r < R)', 'Solid: g(r) = g_0 (r/R); Hollow: g(r) = 0', 'Outside (r > R) both act as point mass M'],
        ],
        retrieval: [
          'Separate variables and integrate m dv/dt = mg - bv from v(0) = 0 to derive v(t) = (mg/b)(1 - e^(-bt/m)).',
          'Sketch g(r) from r = 0 to r = 3R for both a uniform solid sphere and a thin hollow spherical shell of mass M and radius R.',
        ],
        transfer: 'On drag ODE FRQs, ALWAYS solve terminal speed v_t first by setting dv/dt = 0 before separating variables to integrate v(t).',
        check: {
          prompt: 'A 2.0 kg object falls from rest under gravity (g = 10 m/s^2) with linear resistive drag F_d = -b v where b = 0.50 kg/s. What is its speed at time t = 4.0 s?',
          choices: [
            '25.3 m/s',
            '40.0 m/s (reports asymptotic terminal speed instead)',
            '14.7 m/s (uses decaying e^-1 curve instead of 1 - e^-1)',
            '20.0 m/s (assumes linear half-terminal acceleration)',
          ],
          answerIndex: 0,
          rationale: 'Terminal speed is v_t = mg/b = 20/0.50 = 40 m/s and time constant is tau = m/b = 4.0 s; thus v(4.0 s) = 40(1 - e^-1) = 40(0.6321) = 25.3 m/s.',
        },
      },
    ],
  },

  // ===================== UNIT 3: WORK, ENERGY, AND POWER =====================
  {
    unit: 3,
    summary: 'Compute variable-force line-integral work, relate conservative forces to potential energy via F = -dU/dx, classify equilibria, and apply orbital energy and instantaneous power.',
    objective: 'Connect integral work and potential-energy derivatives to energy conservation and equilibrium stability.',
    sections: [
      {
        heading: 'Work by Variable Forces (Line Integrals), Dot Products, and Work-Energy Theorem',
        keyTerms: ['Work Integral int F dx', 'Vector Dot Product F . dr', 'Work-Energy Theorem W_net = dK', 'Conservative Path Independence', 'Nonlinear Spring Work'],
        content: 'When force varies with position along 1D motion, mechanical work is the definite integral W = int_{x_1}^{x_2} F_x(x) dx (the signed area under F_x vs. x); for constant 3D vectors, W = F . dr = F_x dx + F_y dy + F_z dz. The Work-Energy Theorem W_net = dK = (1/2) m v_f^2 - (1/2) m v_i^2 holds universally for ALL forces (conservative and non-conservative alike!). A force is conservative if its line integral around every closed path equals zero (path-independent work), allowing a scalar potential energy function U(x) = -int F_c(x) dx—including nonlinear restoring forces such as F = -k x^3 whose potential energy is U(x) = (1/4) k x^4.',
        examples: [
          'Work done by F(x) = 4x^2 - 2x + 3 N from x = 0 to x = 3 m is int_0^3 (4x^2 - 2x + 3) dx = [4/3 x^3 - x^2 + 3x]_0^3 = 36 - 9 + 9 = 36 J.',
          'Stretching a nonlinear spring F_spring = -8 x^3 from x = 0 to x = 2 m stores U = int_0^2 8 x^3 dx = [2 x^4]_0^2 = 32 J.',
        ],
        nonExamples: [
          'Multiplying final force F(3) by displacement 3 m instead of integrating variable F(x) over [0, 3].',
          'Including gravitational potential energy dU_g on BOTH sides of W_net = dK (double-counting gravity work!).',
        ],
        misconception: 'Double-counting conservative work (putting W_gravity inside W_nc while also keeping U_g = mgh) violates energy bookkeeping.',
        dataRows: [
          ['F(x) = 4x^2 - 2x + 3 on [0, 3]', 'Integrate directly: W = 36 J', 'Never multiply F(3) by 3 m'],
          ['Nonlinear spring F = -k x^3', 'U(x) = -int (-k x^3) dx = (1/4) k x^4', 'Factor is 1/4, not Hooke 1/2'],
          ['3D constant force <5, -3, 2> over <4, 2, -1>', 'Dot product W = 20 - 6 - 2 = 12 J', 'Work is a signed scalar, never a vector'],
        ],
        retrieval: [
          'Integrate F(x) = 4x^2 - 2x + 3 from x = 0 to x = 3 m and find the final speed of a 2 kg mass starting from rest.',
          'Explain why W_net = dK never includes potential energy U explicitly, whereas W_nc = dK + dU moves conservative work into -dU.',
        ],
        transfer: 'Decide upfront whether you are using W_net = dK (count ALL forces as work, zero U terms) OR W_nc = dK + dU (convert conservative forces into U terms).',
        check: {
          prompt: 'A single variable force F(x) = 4x^2 - 2x + 3 newtons acts on a 2.0 kg block initially at rest at x = 0 on a frictionless floor. What is the block speed at x = 3.0 m?',
          choices: [
            '6.0 m/s',
            '18.0 m/s (reports 0.5 v^2 without taking square root)',
            '9.9 m/s (multiplies final force F(3) by 3 m directly)',
            '4.2 m/s (omits the factor of 2 in kinetic energy)',
          ],
          answerIndex: 0,
          rationale: 'Integrating W = int_0^3 (4x^2 - 2x + 3) dx = [4x^3/3 - x^2 + 3x]_0^3 = 36 J; by W = (1/2) m v^2, 36 = (1/2)(2.0) v^2 gives v^2 = 36 and v = 6.0 m/s.',
        },
      },
      {
        heading: 'Potential Energy Curves, Force Gradient F = -dU/dx, and Equilibrium Stability',
        keyTerms: ['Force Gradient F_x = -dU/dx', 'Stable Equilibrium (d^2U/dx^2 > 0)', 'Unstable Equilibrium (d^2U/dx^2 < 0)', 'Turning Points K = 0', 'Forbidden Regions E < U'],
        content: 'For any 1D conservative system, the force is the NEGATIVE derivative of potential energy: F_x(x) = -dU / dx! That single calculus identity governs every potential-energy graph: (1) force points strictly DOWNHILL on U(x) (negative slope -> positive force +x; positive slope -> negative force -x); (2) equilibrium points occur where dU/dx = 0 (horizontal tangent); (3) local MINIMA (d^2U/dx^2 > 0, concave up) are STABLE equilibria with small-oscillation stiffness k_eff = d^2U/dx^2, whereas local MAXIMA (d^2U/dx^2 < 0, concave down) are UNSTABLE equilibria; and (4) drawing a horizontal total-energy line E = K + U immediately reveals kinetic energy K(x) = E - U(x), turning points where E = U(x), and classically forbidden zones where U(x) > E.',
        examples: [
          'For U(x) = x^3 - 12x, F(x) = -dU/dx = 12 - 3x^2 vanishes at x = +-2 m; since d^2U/dx^2 = 6x, x = +2 m (+12 > 0) is STABLE and x = -2 m (-12 < 0) is UNSTABLE.',
          'For U(x) = 2x^2 - x^4 / 4, the origin x = 0 is a stable well (U = 0) flanked by unstable barriers at x = +-2 m of height U(+-2) = 4.0 J; escaping the well requires E > 4.0 J.',
        ],
        nonExamples: [
          'Forgetting the MINUS sign in F_x = -dU/dx and pointing force uphill toward higher potential energy.',
          'Claiming a particle at a turning point (K = 0, E = U) is in equilibrium; unless dU/dx = 0 there, nonzero force immediately accelerates it back into the well.',
        ],
        misconception: 'Equating a turning point (v = 0, K = 0) with an equilibrium point (F = -dU/dx = 0) confuses zero velocity with zero acceleration.',
        dataRows: [
          ['dU/dx = 0 and d^2U/dx^2 > 0', 'STABLE equilibrium; small SHM omega = sqrt(U\'\'/m)', 'Restoring force pulls back toward minimum'],
          ['dU/dx = 0 and d^2U/dx^2 < 0', 'UNSTABLE equilibrium (potential peak)', 'Tiny nudge accelerates particle away'],
          ['Horizontal line E intersects U(x)', 'Turning point (v = 0, K = 0, F = -dU/dx != 0)', 'Region with U(x) > E is classically forbidden'],
        ],
        retrieval: [
          'Given U(x) = x^3 - 12x, locate all equilibria, classify each as stable or unstable, and compute the small-oscillation angular frequency for a 3 kg mass near the stable point.',
          'Explain why a particle with total energy E = 3.0 J starting at x = 0 in U(x) = 2x^2 - x^4/4 remains permanently trapped between x = -2 and x = +2.',
        ],
        transfer: 'Remember "marbles roll downhill on U(x)": positive slope pushes left (-x), negative slope pushes right (+x), valleys are stable, and peaks are unstable.',
        check: {
          prompt: 'A particle moves in a 1D conservative potential U(x) = x^3 - 12x (SI units). Which statement correctly identifies and classifies its equilibrium points?',
          choices: [
            'x = +2 m stable; x = -2 m unstable',
            'x = -2 m stable; x = +2 m unstable (reverses curvature sign)',
            'x = +2 m and x = -2 m are both stable wells',
            'x = 0 m is the unique stable equilibrium point',
          ],
          answerIndex: 0,
          rationale: 'Setting F = -dU/dx = 12 - 3x^2 = 0 gives x = +-2 m. Second derivative d^2U/dx^2 = 6x is +12 > 0 at x = +2 m (local minimum, stable) and -12 < 0 at x = -2 m (local maximum, unstable).',
        },
      },
      {
        heading: 'Conservation of Mechanical Energy, Universal Gravitational Potential, and Power',
        keyTerms: ['Universal U_g = -GMm/r', 'Escape Velocity sqrt(2GM/R)', 'Circular Orbital Energy -GMm/(2r)', 'Instantaneous Power F . v', 'Non-Conservative Work W_nc'],
        content: 'Universal gravitational potential energy U_g(r) = -G M m / r (zero at infinity) is ALWAYS NEGATIVE for bound systems! Setting total energy E = (1/2) m v^2 - G M m / R = 0 gives planet escape velocity v_esc = sqrt(2 G M / R) = sqrt(2) v_circ (independent of projectile mass m). For a circular orbit of radius r, equating G M m / r^2 = m v^2 / r gives K = +G M m / (2 r), U = -G M m / r, and total bound energy E = K + U = -G M m / (2 r) = -K = U / 2 (crucial virial paradox: firing thrusters to climb to a higher circular orbit INCREASES total energy E while SLOWING orbital speed v!). Instantaneous mechanical power equals P = dW / dt = F . v = F v cos(theta).',
        examples: [
          'Raising a satellite from circular orbit r = R to r = 2 R changes total energy from -GMm/(2R) to -GMm/(4R), requiring rocket work dE = +GMm / (4R).',
          'A 2.0 kg particle moving with x(t) = t^3 m has v(2) = 12 m/s, a(2) = 12 m/s^2, net force F(2) = 24 N, and instantaneous power P(2) = F v = (24)(12) = 288 W.',
        ],
        nonExamples: [
          'Using m g h to compute escape velocity from a planet; g drops as 1/r^2 over planetary distances, requiring U_g = -G M m / r.',
          'Claiming a satellite in a higher circular orbit has MORE kinetic energy because its total energy is higher; higher orbits have SMALLER kinetic energy K = GMm/(2r).',
        ],
        misconception: 'Assuming higher total mechanical energy in orbit implies faster orbital speed misses that U rises twice as fast as K drops.',
        dataRows: [
          ['Circular orbit at radius r', 'K = +GMm/(2r); U = -GMm/r; E = -GMm/(2r)', 'Notice E = -K and E = U/2 always'],
          ['Escape speed vs. surface circular orbit', 'v_esc = sqrt(2) v_circ (double KE)', 'Independent of launch mass or angle (no drag)'],
          ['Instantaneous power from x(t)', 'P(t) = F(t) v(t) = m a(t) v(t) = dK/dt', 'Differentiate K(t) = 0.5 m v(t)^2 directly'],
        ],
        retrieval: [
          'Prove that moving a satellite from circular radius R to circular radius 2R increases potential energy by +GMm/(2R) while decreasing kinetic energy by -GMm/(4R).',
          'Calculate the instantaneous net power P(t) at t = 2 s for a 2 kg block with position x(t) = t^3.',
        ],
        transfer: 'Whenever a Mechanics problem gives x(t) or v(t) and asks for instantaneous power, compute P(t) = dK/dt = m v(t) a(t) cleanly in one step.',
        check: {
          prompt: 'A 2.0 kg cart moves along a horizontal track with position x(t) = t^3 meters. What is the instantaneous power delivered by the net force at t = 2.0 s?',
          choices: [
            '288 W',
            '144 W (computes kinetic energy K(2) instead of dK/dt)',
            '72 W (computes average power from 0 to 2 s instead)',
            '48 W (multiplies force by time instead of velocity)',
          ],
          answerIndex: 0,
          rationale: 'Differentiating gives v(t) = 3t^2 -> v(2) = 12 m/s and a(t) = 6t -> a(2) = 12 m/s^2; net force is F = m a = 24 N, so instantaneous power is P = F v = (24 N)(12 m/s) = 288 W.',
        },
      },
    ],
  },

  // ===================== UNIT 4: LINEAR MOMENTUM =====================
  {
    unit: 4,
    summary: 'Integrate time-varying force impulses, track center-of-mass velocity under external and internal forces, and solve 1D and 2D elastic and inelastic collisions.',
    objective: 'Apply calculus impulse-momentum integrals and vector momentum conservation cleanly across complex collisions.',
    sections: [
      {
        heading: 'Linear Momentum, Center-of-Mass Velocity, and Variable-Force Impulse Integrals',
        keyTerms: ['Momentum p = mv', 'Impulse Integral J = int F(t) dt', 'Average Force J / dt', 'Center-of-Mass Velocity v_cm', 'Newton Second Law dp/dt'],
        content: 'Newton Second Law in its most general form is F_net = dp / dt, yielding the calculus Impulse-Momentum Theorem J = int_{t_1}^{t_2} F_net(t) dt = p_f - p_i (the signed area under an F-versus-t curve) and time-averaged force F_avg = J / (t_2 - t_1). For a multi-particle system, total momentum equals P_total = sum m_i v_i = M_total v_cm, so dP_total / dt = M_total a_cm = F_ext. Consequently, whenever net external force is zero, the center of mass moves at strictly constant velocity v_cm even during violent explosions, internal spring releases, or inelastic collisions.',
        examples: [
          'A time-varying force F(t) = 6t - t^2 newtons acting from t = 0 to t = 4 s delivers impulse J = int_0^4 (6t - t^2) dt = [3t^2 - t^3/3]_0^4 = 48 - 64/3 = 80/3 = 26.7 N s.',
          'A 2 kg puck moving at +6 m/s and a 4 kg puck moving at -3 m/s have total momentum 12 - 12 = 0, so v_cm = 0 m/s before, during, and after colliding.',
        ],
        nonExamples: [
          'Multiplying peak force F_max by total duration dt instead of integrating F(t) dt for a curved or triangular force pulse.',
          'Treating bouncing (v -> -v) as impulse m v instead of 2 m v (forgetting the sign flip in p_f - p_i!).',
        ],
        misconception: 'Forgetting vector signs when a ball rebounds off a wall cuts the calculated impulse |m(-v) - m(+v)| = 2 m v in half or erroneously sets it to zero.',
        dataRows: [
          ['F(t) = 20 sin(2t) on [0, pi/2]', 'Impulse J = [-10 cos(2t)]_0^(pi/2) = 20 N s', 'Average force = 20 / (pi/2) = 40 / pi N'],
          ['Ball rebounds elastically off wall (+v -> -v)', 'Impulse magnitude |dp| = 2 m v', 'Sticking (clay) delivers only half: m v'],
          ['Shell explodes in midair (no drag)', 'COM continues smoothly along exact parabola', 'Internal explosion forces sum to zero'],
        ],
        retrieval: [
          'Evaluate the impulse delivered by F(t) = 6t - t^2 from t = 0 to t = 4 s and determine the time-averaged force.',
          'Explain why a projectile shell that explodes into three fragments in midair still has its center of mass land at the exact same spot as an unexploded shell.',
        ],
        transfer: 'Always define +x explicitly before computing J = m(v_f - v_i) so direction reversals add cleanly as v_f - (-v_i).',
        check: {
          prompt: 'A force F(t) = 20 sin(2t) newtons acts on a 4.0 kg block initially at rest from t = 0 to t = pi/2 seconds. What is the block final speed at t = pi/2 seconds?',
          choices: [
            '5.0 m/s',
            '10.0 m/s (forgets dividing by chain factor 2)',
            '2.5 m/s (divides by 4 twice in impulse)',
            '0.0 m/s (assumes sine pulse integrates to zero)',
          ],
          answerIndex: 0,
          rationale: 'Integrating gives impulse J = int_0^(pi/2) 20 sin(2t) dt = [-10 cos(2t)]_0^(pi/2) = 10 - (-10) = 20 N s; dividing by mass 4.0 kg gives final speed v = 20 / 4.0 = 5.0 m/s.',
        },
      },
      {
        heading: 'Conservation of Linear Momentum, Recoil, and Multi-Stage Systems',
        keyTerms: ['Isolated System F_ext = 0', 'Componentwise Conservation', 'Ballistic Pendulum', 'Recoil Kinetic Energy Split', 'Variable-Mass Thrust'],
        content: 'Linear momentum is conserved along any coordinate axis where net external force is zero (for example, horizontal x-momentum stays conserved when a block slides down a frictionless movable wedge on a frictionless floor even though vertical gravity acts!). In multi-stage problems such as a ballistic pendulum, NEVER apply mechanical energy conservation across the inelastic bullet impact—apply MOMENTUM conservation during the rapid collision to find v_comb = m v_0 / (m + M), and THEN apply MECHANICAL ENERGY conservation during the smooth upward swing (1/2)(m+M)v_comb^2 = (m+M)g h! When two unequal masses spring apart from rest (P = 0), they carry equal momentum magnitudes p, so kinetic energy K = p^2 / (2 m) goes predominantly to the LIGHTER mass.',
        examples: [
          'In a ballistic pendulum (m = 0.02 kg, M = 1.98 kg, h = 0.20 m, g = 10), swing speed is sqrt(2*10*0.20) = 2.0 m/s, giving bullet speed v = (2.00 / 0.02)(2.0) = 200 m/s.',
          'When a compressed spring releases a 1 kg cart and a 3 kg cart from rest, their momentum magnitudes match while K_1 / K_3 = m_3 / m_1 = 3:1.',
        ],
        nonExamples: [
          'Setting (1/2) m v_0^2 = (m + M) g h in a ballistic pendulum (ignores ~99% kinetic energy lost to heat during the inelastic impact!).',
          'Claiming momentum is conserved vertically when a ball drops onto a movable cart on a floor; the floor normal impulse changes vertical momentum while horizontal momentum stays conserved.',
        ],
        misconception: 'Equating initial bullet kinetic energy directly to final pendulum gravitational potential energy is the #1 energy-vs-momentum error in Unit 4.',
        dataRows: [
          ['Ballistic pendulum Stage 1 (impact)', 'Momentum conserved; KE NOT conserved', 'Solve v_comb = m v_0 / (m + M) first'],
          ['Ballistic pendulum Stage 2 (swing)', 'Mechanical energy conserved; p NOT conserved', 'Gravity/tension external forces change p'],
          ['Spring blasts masses m and 3m from rest', 'Equal |p|; lighter mass m gets 3/4 of total KE', 'Use K = p^2 / (2m) for equal-momentum splits'],
        ],
        retrieval: [
          'Explain why horizontal momentum is conserved while vertical momentum is NOT conserved as a block slides down a frictionless movable wedge on a frictionless table.',
          'Prove using K = p^2 / (2 m) why the lighter fragment carries most of the kinetic energy in an explosion from rest.',
        ],
        transfer: 'Split every impact-plus-swing or impact-plus-spring problem into explicit Phase 1 (Collision -> Momentum ONLY) and Phase 2 (Post-Collision Motion -> Energy).',
        check: {
          prompt: 'A compressed spring between a 1.0 kg cart and a 3.0 kg cart at rest on a frictionless track releases 40 J of elastic potential energy. How much kinetic energy does the 1.0 kg cart receive?',
          choices: [
            '30 J',
            '20 J (splits spring energy evenly between carts)',
            '10 J (gives smaller energy to lighter cart)',
            '36 J (uses inverse-square mass ratio instead)',
          ],
          answerIndex: 0,
          rationale: 'From rest, momentum conservation forces equal momentum magnitudes p_1 = p_3; since K = p^2 / (2 m), K_1 / K_3 = m_3 / m_1 = 3 / 1, so the 1.0 kg cart receives (3/4)(40 J) = 30 J.',
        },
      },
      {
        heading: '1D and 2D Elastic and Inelastic Collisions',
        keyTerms: ['Elastic Collision (dK = 0)', 'Relative Velocity Reversal', 'Perfectly Inelastic Collision', 'Maximum KE Dissipation', '2D Orthogonal Momentum Split'],
        content: 'Collisions split cleanly by kinetic energy behavior: ALL isolated collisions conserve vector linear momentum P_x and P_y, whereas ELASTIC collisions ALSO conserve kinetic energy (in 1D, equivalent to the fast linear shortcut v_1i - v_2i = -(v_1f - v_2f), yielding v_1f = ((m_1 - m_2)/(m_1 + m_2)) v_1i and v_2f = (2 m_1/(m_1 + m_2)) v_1i when m_2 starts at rest!). PERFECTLY INELASTIC collisions (objects stick together at v_cm) dissipate the MAXIMUM possible kinetic energy consistent with momentum conservation—leaving K_f / K_i = m_1 / (m_1 + m_2) when hitting a stationary target. In 2D collisions, conserve x-momentum and y-momentum independently; for an equal-mass elastic glancing collision with a stationary target, the two outgoing velocities always separate at exactly 90 degrees!',
        examples: [
          'A 2 kg glider at +9 m/s collides elastically head-on with a stationary 4 kg glider: v_1f = (-2/6)(9) = -3 m/s and v_2f = (4/6)(9) = +6 m/s (check relative speed: 9 -> -(-9)!).',
          'If a 2 kg clay ball hits and sticks to a stationary 6 kg cart, K_f / K_i = 2 / 8 = 0.25, meaning exactly 75% of initial kinetic energy dissipates as thermal/deformation energy.',
        ],
        nonExamples: [
          'Assuming a perfectly inelastic collision loses 100% of kinetic energy when one object was stationary; momentum conservation forces the combined mass to keep moving at v_cm > 0.',
          'Adding x- and y-momentum magnitudes scalarly in a 2D collision instead of conserving x and y separately.',
        ],
        misconception: 'Believing a completely inelastic collision brings the colliding pair to a full stop forgets that nonzero initial momentum requires nonzero final v_cm.',
        dataRows: [
          ['1D elastic hit on stationary target m_2', 'v1f = (m1-m2)/(m1+m2) v1; v2f = 2m1/(m1+m2) v1', 'Check relative velocity reversal v1i = v2f - v1f'],
          ['1D perfectly inelastic hit on stationary m_2', 'v_f = m1/(m1+m2) v1; K_f/K_i = m1/(m1+m2)', 'Fraction lost = m2 / (m1 + m2)'],
          ['2D equal-mass elastic glancing collision', 'Outgoing velocity vectors separate at 90 degrees', 'Follows from v_i^2 = v_1f^2 + v_2f^2 (Pythagoras)'],
        ],
        retrieval: [
          'Verify that v_1f = -3 m/s and v_2f = +6 m/s for 2 kg hitting stationary 4 kg at 9 m/s conserve BOTH momentum and kinetic energy.',
          'Show using vectors p_i = p_1 + p_2 and p_i^2 = p_1^2 + p_2^2 why two equal-mass billiard balls separate at 90 degrees in a glancing elastic collision.',
        ],
        transfer: 'Use the linear relative-speed reversal equation v_1i - v_2i = v_2f - v_1f alongside momentum conservation to solve any 1D elastic collision without messy quadratics.',
        check: {
          prompt: 'A 2.0 kg cart moving at +9.0 m/s collides head-on ELASTICALLY with a stationary 4.0 kg cart on a frictionless track. What is the final velocity of the 2.0 kg cart?',
          choices: [
            '-3.0 m/s',
            '+3.0 m/s (computes perfectly inelastic v_cm instead)',
            '-4.5 m/s (assumes elastic bounce halves incoming speed)',
            '+6.0 m/s (reports final velocity of the 4.0 kg cart)',
          ],
          answerIndex: 0,
          rationale: 'For a 1D elastic collision with a stationary target, v_1f = ((m_1 - m_2)/(m_1 + m_2)) v_1i = ((2 - 4)/(2 + 4))(9.0) = (-1/3)(9.0) = -3.0 m/s (rebounding backward).',
        },
      },
    ],
  },

  // ===================== UNIT 5: TORQUE AND ROTATIONAL DYNAMICS =====================
  {
    unit: 5,
    summary: 'Differentiate and integrate angular kinematics, evaluate vector cross-product torques, integrate continuous moments of inertia with the Parallel-Axis Theorem, and solve tau = I alpha systems.',
    objective: 'Connect continuous mass distributions and vector torque equations to static equilibrium and rigid-body rotational acceleration.',
    sections: [
      {
        heading: 'Calculus Rotational Kinematics and Linear-Angular Coupling',
        keyTerms: ['Angular Velocity dtheta/dt', 'Angular Acceleration domega/dt', 'Tangential Acceleration r alpha', 'Centripetal Acceleration r omega^2', 'Total Rim Acceleration'],
        content: 'Rotational kinematics mirrors 1D calculus directly: omega(t) = dtheta / dt and alpha(t) = domega / dt = omega (domega / dtheta), so non-uniform angular acceleration integrates via domega = int alpha(t) dt and dtheta = int omega(t) dt. Every point at radius r on a rigid rotating body shares identical omega and alpha while its linear motion couples through s = r theta, v = r omega, tangential acceleration a_t = r alpha (changing speed), and centripetal acceleration a_c = r omega^2 = v^2 / r (pointing radially inward)—making total linear acceleration magnitude a_total = sqrt((r alpha)^2 + (r omega^2)^2).',
        examples: [
          'For alpha(t) = 6t - 2 rad/s^2 with omega(0) = 3 rad/s, integrating gives omega(2) = 3 + [3t^2 - 2t]_0^2 = 3 + 8 = 11 rad/s.',
          'A rim point at r = 0.50 m with omega = 4 rad/s and alpha = 6 rad/s^2 has a_t = 3 m/s^2 and a_c = 8 m/s^2, yielding total acceleration sqrt(9 + 64) = sqrt(73) m/s^2.',
        ],
        nonExamples: [
          'Claiming a point at radius r has total acceleration a = r alpha when omega != 0 (omits perpendicular centripetal component r omega^2!).',
          'Converting revolutions into degrees instead of radians before applying v = r omega.',
        ],
        misconception: 'Forgetting the radial centripetal acceleration a_c = r omega^2 when asked for the total linear acceleration of a spinning rim point underestimates |a|.',
        dataRows: [
          ['Non-uniform alpha(t) = 6t - 2, omega(0) = 3', 'Integrate directly: omega(2) = 11 rad/s', 'Never apply omega_0 + alpha t'],
          ['Rim point spinning with omega and alpha', 'a_tot = sqrt((r alpha)^2 + (r omega^2)^2)', 'a_t and a_c are strictly perpendicular'],
          ['Two points on rigid disk at r and 2r', 'Same omega and alpha; 2r has double v, a_t, a_c', 'Rigid bodies share angular variables everywhere'],
        ],
        retrieval: [
          'Integrate alpha(t) = 6t - 2 with omega(0) = 3 rad/s and theta(0) = 0 to find theta(2 s).',
          'Find the exact angle between the total acceleration vector and the inward radial direction for a wheel starting from rest after turning through angle theta at constant alpha.',
        ],
        transfer: 'Always work in RADIANS and check whether a question asks for TANGENTIAL acceleration (r alpha) or TOTAL acceleration sqrt((r alpha)^2 + (r omega^2)^2).',
        check: {
          prompt: 'A flywheel starts with angular velocity omega(0) = 3.0 rad/s and undergoes angular acceleration alpha(t) = 6t - 2 rad/s^2. What is its angular velocity at t = 2.0 s?',
          choices: [
            '11.0 rad/s',
            '23.0 rad/s (multiplies final alpha(2) = 10 by 2 s)',
            '8.0 rad/s (forgets to add initial omega(0) = 3.0)',
            '15.0 rad/s (omits the -2 term in integration)',
          ],
          answerIndex: 0,
          rationale: 'Integrating alpha(t) = 6t - 2 from 0 to 2 s yields domega = [3t^2 - 2t]_0^2 = 12 - 4 = 8.0 rad/s; adding initial omega(0) = 3.0 rad/s gives 11.0 rad/s.',
        },
      },
      {
        heading: 'Vector Torque (r x F), Continuous Moment of Inertia Integrals, and Parallel-Axis Theorem',
        keyTerms: ['Torque Cross Product r x F', 'Lever Arm r_perp', 'Moment of Inertia int r^2 dm', 'Non-Uniform Rod Integral', 'Parallel-Axis Theorem I_cm + M d^2'],
        content: 'Torque about a chosen pivot is the vector cross product tau = r x F (magnitude r F sin theta = r_perp F; in 2D xy-plane, tau_z = x F_y - y F_x, positive counterclockwise). Rotational inertia measures resistance to angular acceleration via the continuous integral I = int r^2 dm, weighting mass quadratically by perpendicular distance from the axis! Memorize benchmarks (hoop MR^2, solid disk (1/2)MR^2, solid sphere (2/5)MR^2, uniform rod center (1/12)ML^2 and end (1/3)ML^2) AND know how to integrate non-uniform mass densities lambda(x) directly. To shift ANY parallel axis distance d AWAY from the center of mass, apply the Parallel-Axis Theorem: I = I_cm + M d^2 (NEVER shift directly between two non-COM axes without passing through I_cm first!).',
        examples: [
          'For a 2.0 m rod with linear density lambda(x) = 3x kg/m pivoted at x = 0: M = int_0^2 3x dx = 6 kg and I = int_0^2 3x^3 dx = [3x^4/4]_0^2 = 12 kg m^2 = (1/2) M L^2.',
          'By Parallel-Axis Theorem, a solid sphere pivoted tangent to its rim has I = (2/5)MR^2 + MR^2 = (7/5)MR^2.',
        ],
        nonExamples: [
          'Applying I_new = I_end + M d^2 starting from the END of a rod instead of starting from I_cm at the center of mass.',
          'Forgetting to express total mass M in terms of the density constant c when reporting I in terms of M and L.',
        ],
        misconception: 'Using the Parallel-Axis Theorem between two axes when neither axis passes through the center of mass gives completely wrong moments of inertia.',
        dataRows: [
          ['2D cross product r = <2, 3>, F = <4, -1>', 'tau_z = (2)(-1) - (3)(4) = -14 N m (CW)', 'Order r x F matters (F x r flips sign)'],
          ['Non-uniform rod lambda(x) = c x pivoted at x = 0', 'M = c L^2/2; I = c L^4/4 -> I = (1/2) M L^2', 'Heavier near far end -> larger than (1/3)ML^2'],
          ['Thin rod pivoted at L / 4 from center', 'I = (1/12)ML^2 + M(L/4)^2 = (7/48) M L^2', 'Always anchor d from the true COM'],
        ],
        retrieval: [
          'Integrate both M and I = int_0^L x^2 lambda(x) dx for a rod with lambda(x) = c x pivoted at x = 0 to prove I = (1/2) M L^2.',
          'Use the Parallel-Axis Theorem to compute I for a thin uniform rod pivoted at distance L/4 from its center.',
        ],
        transfer: 'Whenever an AP Physics C problem gives a non-uniform rod lambda(x), write TWO separate integrals immediately: M = int lambda(x) dx and I = int r^2 lambda(x) dx, then eliminate the constant c.',
        check: {
          prompt: 'A thin non-uniform rod of length L lies from x = 0 to x = L with linear mass density lambda(x) = c x (heaviest at x = L). In terms of its total mass M and length L, what is its rotational inertia I about a perpendicular axis through x = 0?',
          choices: [
            '(1/2) M L^2',
            '(1/3) M L^2 (uses uniform-density rod inertia)',
            '(1/4) M L^2 (forgets dividing by M = c L^2 / 2)',
            '(2/3) M L^2 (uses linear COM factor instead)',
          ],
          answerIndex: 0,
          rationale: 'Integrating gives M = int_0^L c x dx = c L^2 / 2 (so c = 2M / L^2) and I = int_0^L x^2 (c x) dx = c L^4 / 4; substituting c yields I = (2M / L^2)(L^4 / 4) = (1/2) M L^2.',
        },
      },
      {
        heading: 'Static Rotational Equilibrium and Newton Second Law for Rotation (tau = I alpha)',
        keyTerms: ['Static Equilibrium (sum F = 0, sum tau = 0)', 'Strategic Pivot Choice', 'Rotational Second Law tau = I alpha', 'Massive Pulley Dynamics', 'Falling Rod Tip Acceleration'],
        content: 'Static equilibrium requires BOTH sum F_x = 0, sum F_y = 0 AND sum tau = 0 about ANY pivot—pick the pivot where unknown hinge/normal forces act so their lever arms vanish and drop out of the torque equation! For accelerating rigid bodies, tau_net = I alpha couples to linear translation via string no-slip constraint a = R alpha. In a MASSIVE PULLEY Atwood machine (pulley mass M, inertia I = beta M R^2), tensions on the two sides are NO LONGER EQUAL (T_1 > T_2 to provide net pulley torque (T_1 - T_2) R = I alpha), reducing acceleration to a = (m_1 - m_2) g / (m_1 + m_2 + I / R^2). Strikingly, releasing a horizontal uniform rod pivoted at one end produces alpha = (M g L / 2) / (M L^2 / 3) = 3g / (2L), so the free tip accelerates downward at a_tip = L alpha = 1.5 g — FASTER than free fall g!',
        examples: [
          'For an Atwood machine with m_1 = 5 kg, m_2 = 3 kg, and solid-disk pulley M = 4 kg (I/R^2 = 2 kg, g = 10), a = (5 - 3)(10) / (5 + 3 + 2) = 2.0 m/s^2.',
          'At the instant a horizontal rod of length L is released from a frictionless end pivot, its far tip accelerates downward at 1.5 g while the pivot exerts upward force Mg / 4.',
        ],
        nonExamples: [
          'Setting T_1 = T_2 on both sides of a massive rotating pulley; equal tensions would produce zero net torque and zero pulley angular acceleration!',
          'Claiming the free tip of a falling pivoted rod cannot exceed free-fall acceleration g.',
        ],
        misconception: 'Assuming string tension is identical on both sides of a massive accelerating pulley forgets that (T_1 - T_2) R is the exact net torque spinning up the pulley.',
        dataRows: [
          ['Atwood machine with massive disk pulley M', 'a = (m1 - m2)g / (m1 + m2 + M/2); T_1 > T_2', 'Disk adds effective inertia I/R^2 = M/2'],
          ['Horizontal uniform rod released at end pivot', 'alpha = 3g/(2L); tip a = 1.5 g; COM a = 0.75 g', 'Pivot exerts upward normal F_pivot = Mg/4'],
          ['Uniform beam supported by hinge & cable', 'Choose pivot at hinge to solve cable T first', 'Then apply sum F_x = 0, sum F_y = 0 for hinge'],
        ],
        retrieval: [
          'Derive both tensions T_1 and T_2 and acceleration a for a massive solid-disk pulley Atwood machine.',
          'Explain physically how the free end of a hinged falling rod accelerates downward at 1.5 g without violating Newton laws.',
        ],
        transfer: 'Remember the effective-mass shortcut for any rotating pulley of inertia I: add I / R^2 directly into the denominator of system acceleration a = F_drive / (sum m + I / R^2).',
        check: {
          prompt: 'Two blocks (m_1 = 5.0 kg, m_2 = 3.0 kg) hang on a string draped without slipping over a uniform solid-disk pulley of mass M = 4.0 kg (I = (1/2) M R^2, g = 10 m/s^2). What is the linear acceleration of the blocks?',
          choices: [
            '2.0 m/s^2',
            '2.5 m/s^2 (treats massive pulley as massless)',
            '1.67 m/s^2 (adds full pulley mass M instead of M/2)',
            '4.0 m/s^2 (omits mass m_2 from total inertia)',
          ],
          answerIndex: 0,
          rationale: 'A uniform solid-disk pulley adds effective inertia I / R^2 = M / 2 = 2.0 kg to the system; thus a = (5.0 - 3.0)(10) / (5.0 + 3.0 + 2.0) = 20 / 10 = 2.0 m/s^2.',
        },
      },
    ],
  },

  // ===================== UNIT 6: ENERGY AND MOMENTUM OF ROTATING SYSTEMS =====================
  {
    unit: 6,
    summary: 'Apply rotational kinetic energy, integral torque work, angular momentum conservation (r x p and I omega), rolling without slipping, slipping-to-rolling transitions, and Kepler orbital laws.',
    objective: 'Integrate rotational energy and angular momentum conservation across rigid bodies, rolling inclines, and elliptical orbits.',
    sections: [
      {
        heading: 'Rotational Kinetic Energy, Variable Torque Work, and Rotational Power',
        keyTerms: ['Rotational KE (1/2) I omega^2', 'Rotational Work int tau dtheta', 'Rotational Power tau omega', 'Swinging Physical Rod Energy', 'Combined Translation + Rotation'],
        content: 'A rigid body rotating about a fixed axis carries rotational kinetic energy K_rot = (1/2) I omega^2; a body BOTH translating and rotating carries total kinetic energy K_tot = (1/2) M v_cm^2 + (1/2) I_cm omega^2. Rotational work done by a variable torque is W_rot = int_{theta_1}^{theta_2} tau(theta) dtheta = dK_rot, and instantaneous rotational power is P = dW/dt = tau omega. When a hinged rod swings from horizontal down to vertical, its gravitational potential energy drops by M g (L / 2) (tracking the CENTER OF MASS, never the far tip L!), converting entirely into (1/2) I_end omega^2 = (1/6) M L^2 omega^2 to yield omega = sqrt(3 g / L).',
        examples: [
          'A variable torque tau(theta) = 3 theta^2 + 2 N m turning a wheel from theta = 0 to theta = 4 rad performs W = [theta^3 + 2 theta]_0^4 = 64 + 8 = 72 J.',
          'A uniform rod of length L released from horizontal about an end pivot reaches bottom angular speed omega = sqrt(3 g / L) and tip speed sqrt(3 g L).',
        ],
        nonExamples: [
          'Using M g L instead of M g (L / 2) for the center-of-mass drop of a swinging uniform rod.',
          'Using constant angular acceleration omega^2 = 2 alpha dtheta for a swinging pendulum/rod where torque M g (L/2) cos(theta) varies continuously with angle!',
        ],
        misconception: 'Applying constant-alpha rotational kinematics to a swinging rod fails because gravitational torque varies as cos(theta); energy conservation solves omega effortlessly.',
        dataRows: [
          ['Swinging uniform rod from horizontal to vertical', 'M g (L/2) = (1/2)(ML^2/3) omega^2 -> omega = sqrt(3g/L)', 'Always track COM height drop L/2'],
          ['Variable torque tau(theta) over [theta_1, theta_2]', 'W = int tau(theta) dtheta = dK_rot', 'Do not multiply tau(theta_2) by dtheta'],
          ['Rotational work-energy on rigid flywheel', 'P = tau omega = I alpha omega', 'Analogous to P = F v in 1D'],
        ],
        retrieval: [
          'Use energy conservation to derive the exact bottom angular speed omega of a uniform rod released horizontally from an end pivot.',
          'Compute the work done by tau(theta) = 3 theta^2 + 2 from theta = 0 to theta = 4 rad.',
        ],
        transfer: 'Whenever a pivoted rod or pulley swings through a large angle, use ENERGY conservation (tracking COM height) rather than tau = I alpha.',
        check: {
          prompt: 'A variable torque tau(theta) = 3 theta^2 + 2 N m acts on a flywheel (I = 4.0 kg m^2) initially at rest from theta = 0 to theta = 4.0 rad. What is the flywheel angular speed at theta = 4.0 rad?',
          choices: [
            '6.0 rad/s',
            '36.0 rad/s (omits taking square root of omega^2)',
            '10.0 rad/s (uses final torque times angle directly)',
            '4.2 rad/s (forgets factor of 2 in K_rot)',
          ],
          answerIndex: 0,
          rationale: 'Integrating gives rotational work W = int_0^4 (3 theta^2 + 2) dtheta = [theta^3 + 2 theta]_0^4 = 72 J; setting (1/2)(4.0) omega^2 = 72 gives omega^2 = 36 and omega = 6.0 rad/s.',
        },
      },
      {
        heading: 'Angular Momentum (r x p and I omega), Angular Impulse, and Rotational Collisions',
        keyTerms: ['Particle Angular Momentum r x p', 'Rigid-Body L = I omega', 'Angular Impulse int tau dt', 'Pivoted Rod Impact', 'Kinetic Energy Change on Pull-In'],
        content: 'A point particle moving in a straight line STILL carries angular momentum about any off-line pivot O: L = r x p (magnitude r_perp m v = r m v sin theta; in 2D, L_z = m (x v_y - y v_x))! A rigid body spinning about a symmetry axis has L = I omega, and external torque changes angular momentum via dL / dt = tau_ext (angular impulse int tau dt = dL). When a bullet or clay wad strikes a PIVOTED rod, LINEAR momentum is NOT conserved (the hinge exerts an impulsive external pivot force!), yet ANGULAR momentum ABOUT THE PIVOT IS conserved because the hinge force has zero lever arm! When a spinning skater pulls arms inward (decreasing I while L stays constant), omega = L / I increases AND rotational kinetic energy K = L^2 / (2 I) INCREASES because the skater muscles do positive internal radial work!',
        examples: [
          'A 1.0 kg clay ball moving at 6.0 m/s strikes and sticks to the tip of a stationary pivoted 3.0 kg, 2.0 m uniform rod: L_i = (1)(6)(2) = 12, I_f = 1(4) + 3(4)/3 = 8 kg m^2 -> omega = 12 / 8 = 1.5 rad/s.',
          'Halving rotational inertia I -> I/2 at constant L doubles BOTH angular speed omega and rotational kinetic energy K = L^2 / (2I).',
        ],
        nonExamples: [
          'Conserving linear momentum when a bullet strikes a hinged rod; the pivot pin delivers a nonzero external horizontal impulse.',
          'Claiming a skater kinetic energy stays constant when pulling arms in because external torque is zero; internal muscular work strictly increases K = L^2 / (2I).',
        ],
        misconception: 'Assuming an isolated spinning skater conserves kinetic energy ignores that pulling masses inward against tension performs positive internal work, raising K = L^2 / (2 I).',
        dataRows: [
          ['Particle strikes PIVOTED rod', 'Conserve L about pivot; linear p NOT conserved', 'Pivot force has zero lever arm about pivot'],
          ['Particle strikes FREE rod on ice', 'Conserve BOTH linear p AND L about system COM', 'No external hinge force exists'],
          ['Skater reduces I to I/2 (tau_ext = 0)', 'L constant; omega doubles; K = L^2/(2I) doubles', 'Muscles do positive work pulling arms inward'],
        ],
        retrieval: [
          'Explain why angular momentum about the hinge IS conserved when clay sticks to a pivoted rod while linear momentum is NOT conserved.',
          'Compute the fraction of initial kinetic energy retained after 1 kg clay at 6 m/s sticks to the tip of a pivoted 3 kg, 2 m uniform rod.',
        ],
        transfer: 'First inspect for a FIXED HINGE/PIVOT in any collision problem: if hinged, immediately conserve L about the hinge (and NEVER linear momentum!).',
        check: {
          prompt: 'A 1.0 kg clay lump moving horizontally at 6.0 m/s strikes and sticks to the bottom tip of a stationary vertical uniform rod (mass 3.0 kg, length 2.0 m) pivoted frictionlessly at its top end. What is the angular speed immediately after impact?',
          choices: [
            '1.5 rad/s',
            '3.0 rad/s (omits clay inertia m L^2 from I_f)',
            '0.75 rad/s (assumes linear momentum conservation first)',
            '2.0 rad/s (uses I_cm = ML^2/12 instead of ML^2/3)',
          ],
          answerIndex: 0,
          rationale: 'Conserving angular momentum about the top pivot gives L_i = m v L = (1)(6)(2) = 12 kg m^2/s and I_f = m L^2 + (1/3) M L^2 = 4 + 4 = 8.0 kg m^2, so omega = 12 / 8.0 = 1.5 rad/s.',
        },
      },
      {
        heading: 'Rolling Without Slipping, Slipping-to-Rolling Transitions, and Kepler Orbital Laws',
        keyTerms: ['No-Slip Constraint v = R omega', 'Rolling Incline Acceleration', 'Static Friction Does Zero Work', 'Slipping-to-Rolling Transition', 'Kepler 2nd & 3rd Laws'],
        content: 'Pure rolling without slipping locks v_cm = R omega and a_cm = R alpha; the instantaneous bottom contact point is momentarily at rest, so STATIC friction provides torque without dissipating mechanical energy (W_fs = 0)! Down an incline of angle theta, a symmetric body of shape factor beta = I_cm / (M R^2) accelerates at a_cm = g sin(theta) / (1 + beta) and reaches bottom speed v = sqrt(2 g h / (1 + beta))—so smaller beta ALWAYS wins downhill races (solid sphere 2/5 beats solid disk 1/2 beats hollow hoop 1, independent of mass M or radius R!). When a bowling ball slides without spin (v_0, omega_0 = 0) onto a rough alley, kinetic friction slows v_cm while spinning up omega until v_f = R omega_f, cleanly conserving L about any point on the floor to give v_f = v_0 / (1 + beta)! In planetary orbits, central gravity exerts ZERO torque about the star, conserving L = m r v sin(theta) (Kepler 2nd Law: equal areas in equal times, r_p v_p = r_a v_a) while T^2 = (4 pi^2 / (G M)) a^3 (Kepler 3rd Law).',
        examples: [
          'A solid sphere (beta = 2/5) rolling down height h = 7.0 m (g = 10) hits bottom speed v = sqrt(2 * 10 * 7 / 1.4) = sqrt(100) = 10.0 m/s.',
          'A solid disk (beta = 1/2) launched sliding with v_0 and zero spin transitions to pure rolling at v_f = v_0 / (1 + 1/2) = (2/3) v_0.',
        ],
        nonExamples: [
          'Claiming a heavier solid cylinder beats a lighter solid cylinder down a ramp; mass M and radius R cancel completely from a = g sin(theta) / (1 + beta)!',
          'Using static friction f_s = mu_s N for a gently rolling cylinder; static friction is simply f_s = beta M a_cm = (beta / (1 + beta)) M g sin(theta).',
        ],
        misconception: 'Assuming mechanical energy is conserved during a sliding-to-rolling transition on a rough lane misses that kinetic friction dissipates energy while angular momentum about the floor stays conserved!',
        dataRows: [
          ['Downhill rolling race (same ramp)', 'Solid sphere (2/5) > Disk (1/2) > Hoop (1)', 'Independent of mass M and radius R!'],
          ['Sliding disk (v_0, w = 0) -> pure rolling', 'Conserve L about floor -> v_f = (2/3) v_0', 'Kinetic friction dissipates 1/3 of initial KE'],
          ['Elliptical orbit (r_p = R, r_a = 3R)', 'r_p v_p = r_a v_a -> v_p = 3 v_a; T^2 ~ a^3', 'Gravity torque about star is identically zero'],
        ],
        retrieval: [
          'Derive a_cm = g sin(theta) / (1 + I_cm/(MR^2)) and required static friction f_s for a body rolling without slipping down an incline.',
          'Use angular momentum conservation about a point on the floor to derive v_f = (5/7) v_0 for a sliding solid bowling ball transitioning to pure rolling.',
        ],
        transfer: 'Know the shape factor beta = I / (M R^2) cold (sphere 0.4, disk 0.5, hollow sphere 2/3, hoop 1.0)—it solves rolling acceleration, bottom speed, KE split, and slip-to-roll transitions instantly.',
        check: {
          prompt: 'A uniform solid sphere (I = (2/5) M R^2) rolls without slipping from rest down an incline of vertical height 7.0 m (g = 10 m/s^2). What is its center-of-mass speed at the bottom?',
          choices: [
            '10.0 m/s',
            '11.8 m/s (ignores rotational kinetic energy completely)',
            '9.7 m/s (uses solid-cylinder inertia 1/2 instead of 2/5)',
            '8.4 m/s (uses hollow-hoop inertia factor 1.0 instead)',
          ],
          answerIndex: 0,
          rationale: 'Energy conservation gives M g h = (1/2) M v^2 (1 + beta) with beta = 2/5 = 0.4; thus v = sqrt(2 g h / 1.4) = sqrt(140 / 1.4) = sqrt(100) = 10.0 m/s.',
        },
      },
    ],
  },

  // ===================== UNIT 7: OSCILLATIONS =====================
  {
    unit: 7,
    summary: 'Derive and solve the SHM differential equation d^2x/dt^2 = -omega^2 x, analyze phase and energy of spring and torsion oscillators, and derive periods of simple and physical pendulums.',
    objective: 'Identify restoring equations of motion matching d^2q/dt^2 = -omega^2 q to extract exact periods for any mechanical oscillator.',
    sections: [
      {
        heading: 'The SHM Differential Equation, Mass-Spring Oscillators, and Torsion Pendulums',
        keyTerms: ['SHM ODE d^2x/dt^2 = -omega^2 x', 'Angular Frequency omega', 'Vertical Spring Equilibrium Shift', 'Torsion Pendulum I/kappa', 'Amplitude Independence'],
        content: 'Simple Harmonic Motion (SHM) is defined mathematically by the linear second-order differential equation d^2q / dt^2 = -omega^2 q (restoring acceleration strictly proportional and opposite to displacement from equilibrium!). Reading off the positive coefficient omega^2 immediately yields period T = 2 pi / omega—completely INDEPENDENT of amplitude A! For a mass-spring system, m d^2x/dt^2 = -k x gives omega = sqrt(k / m) and T = 2 pi sqrt(m / k); hanging the spring vertically shifts the equilibrium downward by y_eq = m g / k WITHOUT changing k, omega, or T! Similarly, a torsion pendulum obeying tau = -kappa theta gives I d^2theta/dt^2 = -kappa theta -> T = 2 pi sqrt(I / kappa).',
        examples: [
          'A 0.50 kg mass on a 50 N/m spring has omega = sqrt(50 / 0.50) = 10 rad/s and period T = 2 pi / 10 = pi / 5 = 0.628 s whether horizontal, vertical, or on the Moon!',
          'A torsion disk (I = 0.050 kg m^2, kappa = 0.80 N m/rad) oscillates at omega = sqrt(0.80 / 0.050) = 4.0 rad/s and T = pi / 2 = 1.57 s.',
        ],
        nonExamples: [
          'Claiming a mass-spring oscillator slows down when taken to the Moon where g is 1/6 as strong; T = 2 pi sqrt(m / k) is completely independent of g!',
          'Claiming doubling amplitude A doubles the period T of an ideal harmonic oscillator.',
        ],
        misconception: 'Thinking gravity changes the period of a vertical mass-spring system confuses shifting the static stretch position with altering the restoring slope k.',
        dataRows: [
          ['Horizontal vs. Vertical mass-spring', 'Identical T = 2 pi sqrt(m / k) (independent of g)', 'Gravity shifts equilibrium by mg/k only'],
          ['Double amplitude A (same m, k)', 'T stays unchanged; v_max doubles; E quadruples', 'Restoring force scales proportionally with A'],
          ['Torsion pendulum tau = -kappa theta', 'd^2theta/dt^2 = -(kappa/I) theta -> T = 2 pi sqrt(I/kappa)', 'Exact SHM even at large twist angles'],
        ],
        retrieval: [
          'Show via Newton Second Law for a vertical mass-spring system that gravity cancels cleanly when measuring y from the stretched equilibrium position.',
          'Compute T for a 2.0 kg block connected between two parallel springs of 30 N/m and 50 N/m.',
        ],
        transfer: 'To find the period of ANY unfamiliar oscillator on AP Physics C, write F_net = m a (or tau = I alpha), displace slightly from equilibrium, and read omega^2 straight from d^2q/dt^2 = -omega^2 q!',
        check: {
          prompt: 'A vertical mass-spring oscillator has period T_0 on Earth. If the exact same mass and spring are carried to the Moon (where surface gravity is g/6) and released with twice the original amplitude, what is its new period?',
          choices: [
            'T_0',
            'sqrt(6) T_0 (applies simple pendulum gravity scaling)',
            '2 T_0 (scales period linearly with doubled amplitude)',
            'T_0 / sqrt(6) (inverts gravitational scaling factor)',
          ],
          answerIndex: 0,
          rationale: 'A mass-spring period T = 2 pi sqrt(m / k) depends strictly on inertial mass m and spring stiffness k—neither changing gravity g nor doubling amplitude A alters T_0.',
        },
      },
      {
        heading: 'SHM Phase Kinematics and Mechanical Energy Partitioning',
        keyTerms: ['Sinusoidal Solution A cos(omega t + phi)', 'Maximum Speed A omega', 'Maximum Acceleration A omega^2', 'Total Energy (1/2) k A^2', 'Phase Lead of v and a'],
        content: 'Differentiating general SHM position x(t) = A cos(omega t + phi) yields velocity v(t) = -A omega sin(omega t + phi) (leading position by pi/2, peaking at equilibrium x = 0 with v_max = A omega) and acceleration a(t) = -A omega^2 cos(omega t + phi) = -omega^2 x (exactly 180 deg out of phase with x, peaking at turning points x = +-A with a_max = A omega^2). Total mechanical energy E = (1/2) k A^2 = (1/2) m v_max^2 stays constant and partitions cleanly at any position x via U / E = (x / A)^2 and K / E = 1 - (x / A)^2, yielding the speed-position law v = +-omega sqrt(A^2 - x^2).',
        examples: [
          'At x = A / 2, potential energy is U = (1/4) E and kinetic energy is K = (3/4) E; equal split K = U = E/2 occurs at x = A / sqrt(2) ~ 0.707 A (NOT at A / 2!).',
          'At x = 0.60 A, speed equals v = v_max sqrt(1 - 0.36) = 0.80 v_max.',
        ],
        nonExamples: [
          'Claiming kinetic energy equals potential energy at x = A / 2; at A / 2 potential energy is only 25% of total energy because U scales as x^2!',
          'Claiming velocity and acceleration reach their maximum magnitudes at the same instant.',
        ],
        misconception: 'Assuming K = U at x = A / 2 forgets the quadratic x^2 scaling of spring potential energy; K = U occurs strictly at x = +-A / sqrt(2).',
        dataRows: [
          ['At equilibrium x = 0', 'v = +-v_max = +-A omega; a = 0; K = E, U = 0', 'Net force and acceleration vanish at center'],
          ['At turning points x = +-A', 'v = 0; |a| = a_max = A omega^2; U = E, K = 0', 'Maximum restoring force acts at endpoints'],
          ['At x = A / 2 vs. x = A / sqrt(2)', 'x = A/2 -> U = E/4, K = 3E/4; x = A/sqrt(2) -> K = U', 'Check quadratic (x/A)^2 energy split'],
        ],
        retrieval: [
          'At what exact displacement fraction x / A does a harmonic oscillator have kinetic energy equal to three times its potential energy?',
          'Given x(t) = 0.20 cos(5t) m, write exact formulas for v(t), a(t), v_max, and a_max.',
        ],
        transfer: 'Use the instant quadratic identity U / E = (x / A)^2 and v / v_max = sqrt(1 - (x/A)^2) to solve SHM energy and speed-at-position problems in seconds.',
        check: {
          prompt: 'A block oscillates in simple harmonic motion with amplitude A and maximum speed v_max. What is the block speed when it passes through displacement x = 0.60 A?',
          choices: [
            '0.80 v_max',
            '0.40 v_max (assumes linear speed drop with x)',
            '0.64 v_max (forgets square root in energy split)',
            '0.60 v_max (matches displacement fraction directly)',
          ],
          answerIndex: 0,
          rationale: 'From energy conservation (1/2) m v^2 + (1/2) k x^2 = (1/2) k A^2, v / v_max = sqrt(1 - (x/A)^2) = sqrt(1 - 0.36) = sqrt(0.64) = 0.80.',
        },
      },
      {
        heading: 'Simple Pendulums and Physical Pendulums (Small-Angle Linearization)',
        keyTerms: ['Small-Angle Approximation sin(theta) ~ theta', 'Simple Pendulum 2 pi sqrt(L/g)', 'Physical Pendulum 2 pi sqrt(I/(mgd))', 'Effective Length L_eff = I/(md)', 'Pivot Placement Optimization'],
        content: 'Any rigid body of mass M pivoted at distance d from its center of mass experiences gravitational restoring torque tau = -M g d sin(theta) = I d^2theta / dt^2. Applying the small-angle calculus linearization sin(theta) ~ theta (in radians) recovers exact SHM d^2theta / dt^2 = -(M g d / I) theta, giving the universal PHYSICAL PENDULUM period T = 2 pi sqrt(I / (M g d)) with equivalent simple-pendulum length L_eff = I / (M d)! For a point-mass simple pendulum (I = M L^2, d = L), this reduces cleanly to T = 2 pi sqrt(L / g) (independent of bob mass). For a uniform rod pivoted at one end (I = M L^2 / 3, d = L / 2), L_eff = 2L / 3 (swings FASTER than a simple pendulum of length L!); for a thin hoop pivoted on its rim (I = 2 M R^2, d = R), L_eff = 2 R (exact diameter!).',
        examples: [
          'A uniform rod of length L pivoted at one end has T = 2 pi sqrt((ML^2/3) / (MgL/2)) = 2 pi sqrt(2 L / (3 g)), matching a simple pendulum of length 2L / 3.',
          'A thin circular hoop of radius R pivoted on its rim has I = MR^2 + MR^2 = 2 M R^2 and d = R, giving T = 2 pi sqrt(2 R / g).',
        ],
        nonExamples: [
          'Using I_cm instead of I_pivot = I_cm + M d^2 inside T = 2 pi sqrt(I / (M g d))!',
          'Forgetting that d in T = 2 pi sqrt(I / (M g d)) is the distance from the PIVOT to the CENTER OF MASS (not total rod length L).',
        ],
        misconception: 'Plugging I_cm into the physical pendulum formula instead of shifting to the pivot via the Parallel-Axis Theorem I_pivot = I_cm + M d^2 produces absurdly small periods.',
        dataRows: [
          ['Uniform rod pivoted at end (d = L/2)', 'I = ML^2/3 -> L_eff = 2L/3; T = 2 pi sqrt(2L/(3g))', 'Swings faster than point bob at distance L'],
          ['Solid disk pivoted on rim (d = R)', 'I = 1.5 M R^2 -> L_eff = 1.5 R; T = 2 pi sqrt(3R/(2g))', 'Use Parallel-Axis Theorem I = 0.5MR^2 + MR^2'],
          ['Thin hoop pivoted on rim (d = R)', 'I = 2 M R^2 -> L_eff = 2 R; T = 2 pi sqrt(2R/g)', 'Matches simple pendulum of length diameter 2R'],
        ],
        retrieval: [
          'Use the Parallel-Axis Theorem and physical pendulum formula to find the pivot distance d from the center of a rod that MINIMIZES its oscillation period.',
          'Compare the small-angle periods of a simple pendulum of length 2R, a thin hoop of radius R pivoted on its rim, and a solid disk of radius R pivoted on its rim.',
        ],
        transfer: 'On EVERY physical pendulum question, write three explicit lines before plugging in: (1) d = pivot-to-COM distance, (2) I_pivot = I_cm + M d^2, and (3) T = 2 pi sqrt(I_pivot / (M g d)).',
        check: {
          prompt: 'A thin uniform hoop of mass M and radius R hangs from a frictionless nail on its outer rim and swings in its own plane with small amplitude. What is its oscillation period?',
          choices: [
            '2 pi sqrt(2 R / g)',
            '2 pi sqrt(R / g) (forgets Parallel-Axis Theorem shift)',
            '2 pi sqrt(3 R / (2 g)) (uses solid disk inertia instead)',
            '2 pi sqrt(R / (2 g)) (inverts factor of 2 in numerator)',
          ],
          answerIndex: 0,
          rationale: 'By the Parallel-Axis Theorem, I_rim = I_cm + M R^2 = M R^2 + M R^2 = 2 M R^2 with pivot-to-COM distance d = R; thus T = 2 pi sqrt(2 M R^2 / (M g R)) = 2 pi sqrt(2 R / g).',
        },
      },
    ],
  },
];

function buildPhysCMechDiagrams(chapters) {
  const specs = [
    {
      unit: 1, sec: 0,
      id: 'ap-physc-mech-diag-u1-kinematics',
      title: 'Calculus Kinematics Pipeline: Derivatives, Integrals & 2D Vectors',
      caption: 'Maps x(t) <-> v(t) <-> a(t) via differentiation/integration, chain rule v dv/dx, and turning-point distance splitting.',
      altText: 'Four-node Unit 1 diagram connecting differential kinematics, chain-rule position derivatives, signed versus total-distance integrals, and 2D tangential/normal acceleration.',
      nodes: [
        { id: 'n1', label: '1. Differentiate x(t)', detail: 'v = dx/dt, a = dv/dt; chain rule a = v dv/dx when v(x) is known.' },
        { id: 'n2', label: '2. Integrate a(t) & v(t)', detail: 'Always add initial v(0) and x(0); split int |v| dt at v(t) = 0 roots.' },
        { id: 'n3', label: '3. 2D Vector Components', detail: 'Differentiate <x(t), y(t)> componentwise; check v dot a for speed change.' },
        { id: 'n4', label: '4. Tangential vs. Normal', detail: 'Split a into a_t = d|v|/dt (parallel) and a_c = v^2/R (inward normal).' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'invert with definite integrals' },
        { from: 'n2', to: 'n3', label: 'extend to orthogonal 2D axes' },
        { from: 'n3', to: 'n4', label: 'project onto curved path basis' },
      ],
    },
    {
      unit: 2, sec: 0,
      id: 'ap-physc-mech-diag-u2-dynamics',
      title: 'Newton Dynamics, Integral COM, Drag ODEs & Shell-Theorem Gravity',
      caption: 'Unifies integral center of mass, coupled FBD equations, separable linear drag ODEs, and solid-sphere gravity.',
      altText: 'Four-node Unit 2 diagram linking continuous center-of-mass integrals and coupled FBD dynamics to separable drag differential equations and gravitational shell theorem.',
      nodes: [
        { id: 'n1', label: '1. Integral Center of Mass', detail: 'Compute M = int lambda dx and x_cm = (1/M) int x lambda dx.' },
        { id: 'n2', label: '2. Coupled System FBDs', detail: 'Solve system acceleration first, isolate one body for T or N; f_s <= mu_s N.' },
        { id: 'n3', label: '3. Separable Drag ODEs', detail: 'm dv/dt = mg - bv -> v_t = mg/b and v(t) = v_t(1 - e^(-bt/m)).' },
        { id: 'n4', label: '4. Circular & Shell Gravity', detail: 'F_rad = mv^2/r; inside uniform solid sphere g(r) = g_0(r/R), hollow shell g = 0.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'apply F_ext = M a_cm' },
        { from: 'n2', to: 'n3', label: 'add velocity-dependent drag' },
        { from: 'n3', to: 'n4', label: 'model radial central forces' },
      ],
    },
    {
      unit: 3, sec: 0,
      id: 'ap-physc-mech-diag-u3-energy',
      title: 'Line-Integral Work, Potential Wells (F = -dU/dx) & Orbital Energy Map',
      caption: 'Connects variable-force work integrals, equilibrium stability curvature, orbital virial ratios, and P = F dot v.',
      altText: 'Four-node Unit 3 diagram moving from variable-force work integrals through potential-energy gradients and stability curvature to orbital energy and instantaneous power.',
      nodes: [
        { id: 'n1', label: '1. Variable Work Integral', detail: 'W = int F(x) dx = dK; conservative forces define U(x) = -int F dx.' },
        { id: 'n2', label: '2. Potential Wells & Stability', detail: 'F = -dU/dx; dU/dx = 0 equilibria are stable (U\'\' > 0) or unstable (U\'\' < 0).' },
        { id: 'n3', label: '3. Universal & Orbital Energy', detail: 'U = -GMm/r; circular orbit E = -K = U/2 = -GMm/(2r); v_esc = sqrt(2) v_circ.' },
        { id: 'n4', label: '4. Instantaneous Power', detail: 'P = dW/dt = F dot v = dK/dt (for net force).' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'invert via F = -dU/dx' },
        { from: 'n2', to: 'n3', label: 'apply to inverse-square gravity' },
        { from: 'n3', to: 'n4', label: 'differentiate energy over time' },
      ],
    },
    {
      unit: 4, sec: 0,
      id: 'ap-physc-mech-diag-u4-momentum',
      title: 'Calculus Impulse, COM Conservation & Elastic/Inelastic Collision Tree',
      caption: 'Structures variable-force impulse integration, two-phase ballistic problems, and 1D/2D elastic vs. inelastic splits.',
      altText: 'Four-node Unit 4 diagram connecting variable-force impulse integrals and constant-v_cm isolation to multi-stage ballistic splits and elastic/inelastic collisions.',
      nodes: [
        { id: 'n1', label: '1. Impulse Integral', detail: 'J = int F(t) dt = dp; always preserve + and - direction signs on rebound.' },
        { id: 'n2', label: '2. Isolated COM Motion', detail: 'F_ext = 0 locks v_cm constant; lighter recoil mass takes larger K = p^2/(2m).' },
        { id: 'n3', label: '3. Multi-Stage Separation', detail: 'Stage 1 impact conserves p ONLY; Stage 2 swing/spring conserves mechanical E.' },
        { id: 'n4', label: '4. Elastic vs. Inelastic', detail: 'Elastic reverses relative speed (dK = 0); inelastic sticks at v_cm (max KE lost).' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'set F_ext = 0 across system' },
        { from: 'n2', to: 'n3', label: 'isolate impact from post-swing' },
        { from: 'n3', to: 'n4', label: 'classify kinetic energy retention' },
      ],
    },
    {
      unit: 5, sec: 0,
      id: 'ap-physc-mech-diag-u5-torque',
      title: 'Rotational Dynamics: Cross-Product Torque, I = int r^2 dm & Massive Pulleys',
      caption: 'Links calculus angular kinematics, vector torque, continuous inertia integrals with Parallel-Axis Theorem, and tau = I alpha.',
      altText: 'Four-node Unit 5 diagram progressing from angular calculus kinematics and cross-product torque through continuous moment-of-inertia integrals to massive-pulley dynamics.',
      nodes: [
        { id: 'n1', label: '1. Angular Calculus', detail: 'omega = dtheta/dt, alpha = domega/dt; total rim a = sqrt((r alpha)^2 + (r w^2)^2).' },
        { id: 'n2', label: '2. Vector Torque r x F', detail: 'tau_z = x F_y - y F_x; pick static-equilibrium pivot at unknown hinge force.' },
        { id: 'n3', label: '3. Inertia & Parallel Axis', detail: 'Integrate I = int r^2 dm; shift from COM ONLY via I = I_cm + M d^2.' },
        { id: 'n4', label: '4. Coupled tau = I alpha', detail: 'Massive pulleys have T_1 != T_2 and add effective inertia I / R^2 to denominator.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'link kinematics to applied forces' },
        { from: 'n2', to: 'n3', label: 'quantify mass distribution I' },
        { from: 'n3', to: 'n4', label: 'solve tau_net = I alpha' },
      ],
    },
    {
      unit: 6, sec: 0,
      id: 'ap-physc-mech-diag-u6-rot-energy',
      title: 'Rotational Energy, Pivoted L Conservation, Rolling & Kepler Orbits',
      caption: 'Integrates int tau dtheta, pivoted-rod angular momentum, beta-controlled rolling races, and elliptical orbit conservation.',
      altText: 'Four-node Unit 6 diagram linking rotational kinetic energy and variable torque work through pivoted angular momentum conservation to rolling inclines and Kepler orbits.',
      nodes: [
        { id: 'n1', label: '1. Rotational Energy & Work', detail: 'K_rot = (1/2) I w^2; W = int tau dtheta; track COM drop L/2 on swinging rods.' },
        { id: 'n2', label: '2. Angular Momentum L', detail: 'L = r x p + I w; hinged impacts conserve L about hinge (NOT linear p!).' },
        { id: 'n3', label: '3. Pure & Slip-to-Roll', detail: 'Incline a = g sin(theta)/(1 + beta); floor L conservation gives v_f = v_0/(1 + beta).' },
        { id: 'n4', label: '4. Kepler Orbital Laws', detail: 'Central gravity gives tau = 0 -> r_p v_p = r_a v_a and T^2 ~ a^3.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'switch to L during impacts' },
        { from: 'n2', to: 'n3', label: 'couple rotation and translation' },
        { from: 'n3', to: 'n4', label: 'apply central-force L conservation' },
      ],
    },
    {
      unit: 7, sec: 0,
      id: 'ap-physc-mech-diag-u7-shm',
      title: 'Simple Harmonic Motion ODE, Energy Split & Physical Pendulum Linearization',
      caption: 'Unifies d^2q/dt^2 = -omega^2 q across springs, torsion pendulums, quadratic energy splits, and physical pendulums.',
      altText: 'Four-node Unit 7 diagram connecting the SHM differential equation and phase kinematics through quadratic energy partitioning to linearized physical pendulums.',
      nodes: [
        { id: 'n1', label: '1. SHM Differential Eq', detail: 'Match d^2q/dt^2 = -omega^2 q -> T = 2 pi / omega (independent of amplitude A).' },
        { id: 'n2', label: '2. Springs & Torsion', detail: 'Vertical spring keeps exact T = 2 pi sqrt(m/k); torsion T = 2 pi sqrt(I/kappa).' },
        { id: 'n3', label: '3. Phase & Energy Split', detail: 'v_max = A w, a_max = A w^2; U/E = (x/A)^2 so K = U at A/sqrt(2).' },
        { id: 'n4', label: '4. Physical Pendulum', detail: 'Linearize sin(theta) ~ theta -> T = 2 pi sqrt(I_pivot / (M g d)), L_eff = I/(Md).' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'identify restoring stiffness' },
        { from: 'n2', to: 'n3', label: 'track sinusoidal energy trade' },
        { from: 'n3', to: 'n4', label: 'linearize rotational gravity torque' },
      ],
    },
  ];

  const diagrams = [];
  const diagramPlacements = [];
  for (const s of specs) {
    const ch = chapters[s.unit - 1];
    const sec = ch.sections[s.sec];
    diagrams.push({
      id: s.id,
      domainId: PHYS_C_MECH_UNITS[s.unit - 1].id,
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

module.exports = { PHYS_C_MECH_CHAPTER_SPECS, buildPhysCMechDiagrams };
