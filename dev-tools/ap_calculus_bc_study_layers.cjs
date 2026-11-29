#!/usr/bin/env node
'use strict';

// Native AP Calculus BC Study Layers:
// 10 quickReference cards, 40 glossary terms, 6 misconception playbooks,
// 6 unscored AP Calculus BC FRQ workshops (planningFrame, successCriteria, sampleOutline, commonPitfalls),
// 30 flashcards, 10 memory aids, 30 topicDiagnosticRoutes, 10 studySessionPlans,
// 10 spacedReviewPlans, 10 unitReviewRoutes, 3 reviewLadders, 3 practiceForms (45 MCQs each).

const { CALC_BC_UNITS, unitReferences } = require('./ap_calculus_bc_blueprint.cjs');

function buildCalcBcStudyLayers(chapters, items) {
  const unitId = (n) => CALC_BC_UNITS[n - 1].id;
  const chId = (n) => chapters[n - 1].id;
  const secId = (n, s) => chapters[n - 1].sections[s].id;

  // 1. Quick Reference Cards (10 — 1 per unit)
  const quickReference = [
    {
      id: 'ap-calcbc-qr-01',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Limits, Radical Signs at -inf, Continuity & IVT',
      summary: 'Two-sided limits need matching one-sided limits; watch sqrt(x^2) = -x for x < 0; continuity has 3 parts.',
      bullets: [
        'Canonical trig limits: lim_{u->0} sin(u)/u = 1 and (1 - cos u)/u = 0.',
        'At x -> -inf, sqrt(a x^2 + b) = -x sqrt(a + b/x^2), reversing sign.',
        'Continuity at c: (1) f(c) defined, (2) lim_{x->c} f(x) exists, (3) lim = f(c).',
        'IVT requires f continuous on closed [a, b] and target W between f(a) and f(b).',
      ],
      references: unitReferences(1),
    },
    {
      id: 'ap-calcbc-qr-02',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Derivative Definitions, Product/Quotient & 6 Trig Rules',
      summary: 'Recognize difference quotients instantly and attach negative signs to all three co-function derivatives.',
      bullets: [
        'f-prime(a) = lim_{h->0} (f(a+h)-f(a))/h = lim_{x->a} (f(x)-f(a))/(x-a).',
        'Differentiable => continuous (converse FALSE at corners, cusps, vertical tangents).',
        '(f g)-prime = f-prime g + f g-prime; (f / g)-prime = (f-prime g - f g-prime) / g^2.',
        'd/dx[tan]=sec^2, [sec]=sec tan, [cot]=-csc^2, [csc]=-csc cot, [a^x]=a^x ln(a).',
      ],
      references: unitReferences(2),
    },
    {
      id: 'ap-calcbc-qr-03',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Chain, Implicit, Inverse & Inverse Trig Derivatives',
      summary: 'Peel nested layers outer-to-inner, attach dy/dx on y-terms, and invert at a = f^(-1)(b).',
      bullets: [
        'Chain: d/dx[f(g(x))] = f-prime(g(x)) g-prime(x).',
        'Inverse rule: (f^(-1))-prime(b) = 1 / f-prime(a) where f(a) = b (NOT 1/f-prime(b)).',
        'd/dx[arcsin u] = u-prime / sqrt(1 - u^2); d/dx[arctan u] = u-prime / (1 + u^2).',
        'Logarithmic diff: y = x^x -> ln y = x ln x -> y-prime = x^x (ln x + 1).',
      ],
      references: unitReferences(3),
    },
    {
      id: 'ap-calcbc-qr-04',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'Motion Speed, Related Rates, Linearization & L-Hopital',
      summary: 'Verify separate 0/0 or inf/inf limits before L-Hopital and differentiate BEFORE substituting snapshot values.',
      bullets: [
        'Speed |v(t)| increases iff v(t) and a(t) have the SAME sign.',
        'Related rates: write general geometric relation, apply d/dt, THEN plug snapshot values.',
        'Tangent line L(x) = f(a) + f-prime(a)(x - a): concave up => underestimate; concave down => overestimate.',
        'L-Hopital on 1^inf / 0^0 / inf^0: take ln(y) first, convert to 0/0 or inf/inf, then exponentiate.',
      ],
      references: unitReferences(4),
    },
    {
      id: 'ap-calcbc-qr-05',
      domainId: unitId(5),
      chapterId: chId(5),
      title: 'MVT, Candidates Test, Derivative Tests & f-prime Graphs',
      summary: 'Justify extrema via sign changes of f-prime or f-double-prime at stationary points, never bare sign charts.',
      bullets: [
        'MVT: continuous on [a, b], diff on (a, b) => f-prime(c) = (f(b)-f(a))/(b-a).',
        'Candidates Test on [a, b]: test ALL interior critical points AND both endpoints.',
        '2nd Derivative Test at f-prime(c)=0: f-double-prime > 0 => local min; < 0 => local max; = 0 => inconclusive.',
        'On graph of f-prime: zeros with sign flip = extrema of f; extrema of f-prime = inflection points of f.',
      ],
      references: unitReferences(5),
    },
    {
      id: 'ap-calcbc-qr-06',
      domainId: unitId(6),
      chapterId: chId(6),
      title: 'BC Integration Toolkit: Parts, Partial Fractions & Improper Integrals',
      summary: 'Match integrands cleanly to u-sub, LIATE Integration by Parts, distinct linear partial fractions, or formal limits.',
      bullets: [
        'FTC + Chain: d/dx int_a^(g(x)) f(t) dt = f(g(x)) g-prime(x).',
        'Integration by Parts: int u dv = u v - int v du (LIATE order; tabular for x^k trig/exp).',
        'Linear Partial Fractions: divide first if deg(P)>=deg(Q), split A/(x-r1) + B/(x-r2) -> logs.',
        'Improper Integrals: ALWAYS write lim_{b->inf} or lim_{t->c}; int_1^inf 1/x^p conv iff p > 1; int_0^1 conv iff p < 1.',
      ],
      references: unitReferences(6),
    },
    {
      id: 'ap-calcbc-qr-07',
      domainId: unitId(7),
      chapterId: chId(7),
      title: 'Euler Method, Separable ODEs & Logistic Growth Invariants',
      summary: 'Recompute F(x_k, y_k) at every Euler step and read K, K/2, and kK/4 directly off logistic ODEs.',
      bullets: [
        'Euler Method: x_{k+1} = x_k + h, y_{k+1} = y_k + h * F(x_k, y_k).',
        'Separation of variables: isolate y dy = g(x) dx, add +C right after integrating, solve C from IC.',
        'Logistic dP/dt = k P (1 - P / K): lim_{t->inf} P(t) = K for all P(0) > 0.',
        'Logistic inflection / fastest growth happens at P = K / 2 with max rate k K / 4.',
      ],
      references: unitReferences(7),
    },
    {
      id: 'ap-calcbc-qr-08',
      domainId: unitId(8),
      chapterId: chId(8),
      title: 'Average Value, Cross Sections, Washers & BC Arc Length',
      summary: 'Square washer radii separately, halve semicircle diameters, and differentiate before squaring in arc length.',
      bullets: [
        'Average value = (1/(b-a)) int_a^b f(x) dx; Total distance = int_a^b |v(t)| dt.',
        'Cross-sections (base s): square s^2, equilat tri (sqrt(3)/4)s^2, semicircle (pi/8)s^2.',
        'Washer: pi int (R^2 - r^2) dx (NEVER (R - r)^2); measure R, r positively from axis.',
        'BC Arc Length: L = int_a^b sqrt(1 + (dy/dx)^2) dx (or int_c^d sqrt(1 + (dx/dy)^2) dy).',
      ],
      references: unitReferences(8),
    },
    {
      id: 'ap-calcbc-qr-09',
      domainId: unitId(9),
      chapterId: chId(9),
      title: 'Parametric d^2y/dx^2, 2D Vector Motion & Polar Area/Slopes',
      summary: 'Divide by dx/dt twice for parametric concavity and keep the 1/2 factor with separate squares in polar area.',
      bullets: [
        'Parametric: dy/dx = (dy/dt)/(dx/dt); d^2y/dx^2 = d/dt(dy/dx) / (dx/dt).',
        'Vectors: v = <x-prime, y-prime>, speed = ||v|| = sqrt((x-prime)^2 + (y-prime)^2), dist = int ||v|| dt.',
        'Polar slope: x = r cos t, y = r sin t -> dy/dx = (r-prime sin t + r cos t)/(r-prime cos t - r sin t).',
        'Polar area: (1/2) int r^2 dt (single) or (1/2) int (R^2 - r^2) dt (between two curves).',
      ],
      references: unitReferences(9),
    },
    {
      id: 'ap-calcbc-qr-10',
      domainId: unitId(10),
      chapterId: chId(10),
      title: 'Series Convergence Tests, Error Bounds & Maclaurin Benchmarks',
      summary: 'Never conclude convergence from nth-term = 0, test BOTH IOC endpoints, and memorize the 4 core Maclaurin series.',
      bullets: [
        'Geometric sum = first_term / (1 - r) iff |r| < 1; p-series sum 1/n^p conv iff p > 1.',
        'AST Error Bound: |S - S_N| <= |a_{N+1}| (first omitted term); Lagrange: <= M |x-a|^(n+1) / (n+1)! factorial.',
        'IOC: Ratio Test finds R (|x - a| < R), then test x = a - R and x = a + R individually.',
        'Core Maclaurin: e^x = sum x^n/n!; sin x = sum (-1)^n x^(2n+1)/(2n+1)!; cos x = sum (-1)^n x^(2n)/(2n)!; 1/(1-x) = sum x^n.',
      ],
      references: unitReferences(10),
    },
  ];

  // 2. Glossary (40 terms — 4 per unit)
  const glossarySpecs = [
    // Unit 1
    [1, 'Indeterminate Form 0/0', 'A limit ratio whose numerator and denominator both approach zero, requiring algebraic manipulation, squeeze bounds, or L-Hopital Rule.'],
    [1, 'Squeeze Theorem', 'Theorem proving lim g(x) = L when f(x) <= g(x) <= h(x) near c and both bounding functions approach L.'],
    [1, 'Removable Discontinuity', 'A point x = c where the two-sided finite limit exists yet fails to equal f(c) or f(c) is undefined.'],
    [1, 'Intermediate Value Theorem', 'Guarantees that a function continuous on closed [a, b] attains every value strictly between f(a) and f(b) at least once on (a, b).'],
    // Unit 2
    [2, 'Difference Quotient', 'The secant slope (f(a + h) - f(a)) / h whose limit as h -> 0 defines the instantaneous derivative f-prime(a).'],
    [2, 'Differentiability', 'Existence of a finite two-sided derivative at x = a, which always guarantees continuity at x = a.'],
    [2, 'Product Rule', 'Differentiation identity d/dx[f(x)g(x)] = f-prime(x)g(x) + f(x)g-prime(x).'],
    [2, 'Quotient Rule', 'Differentiation identity d/dx[f(x)/g(x)] = (f-prime(x)g(x) - f(x)g-prime(x)) / (g(x))^2 for g(x) != 0.'],
    // Unit 3
    [3, 'Chain Rule', 'Differentiation rule for composite functions: d/dx[f(g(x))] = f-prime(g(x)) * g-prime(x).'],
    [3, 'Implicit Differentiation', 'Differentiating both sides of an equation F(x, y) = c with respect to x while attaching dy/dx to every y-term.'],
    [3, 'Inverse Function Derivative', 'Identity (f^(-1))-prime(b) = 1 / f-prime(a) whenever f(a) = b and f-prime(a) != 0.'],
    [3, 'Logarithmic Differentiation', 'Taking ln of both sides before differentiating to handle variable exponents such as y = x^x or complex products.'],
    // Unit 4
    [4, 'Rectilinear Motion', 'One-dimensional particle motion along a line governed by position x(t), velocity v(t) = x-prime(t), and acceleration a(t) = v-prime(t).'],
    [4, 'Related Rates', 'Implicit time differentiation of geometric or physical constraints linking multiple time-varying quantities.'],
    [4, 'Local Linearity', 'Approximating a differentiable curve near x = a using its tangent line L(x) = f(a) + f-prime(a)(x - a).'],
    [4, 'L-Hopital Rule', 'Evaluating verified 0/0 or +-inf/+-inf limits via lim f(x)/g(x) = lim f-prime(x)/g-prime(x) when the latter limit exists.'],
    // Unit 5
    [5, 'Mean Value Theorem', 'Guarantees c in (a, b) with f-prime(c) = (f(b) - f(a)) / (b - a) when f is continuous on [a, b] and differentiable on (a, b).'],
    [5, 'Candidates Test', 'Closed-interval EVT procedure comparing f(x) at every interior critical point and both endpoints to prove global extrema.'],
    [5, 'First Derivative Test', 'Classifies local maxima (f-prime switches + to -) and local minima (f-prime switches - to +) at critical points.'],
    [5, 'Point of Inflection', 'Point on a continuous curve where concavity (sign of f-double-prime) changes from positive to negative or negative to positive.'],
    // Unit 6
    [6, 'Fundamental Theorem of Calculus', 'Links accumulation derivatives (d/dx int_a^x f(t) dt = f(x)) with definite integral evaluation (int_a^b f(x) dx = F(b) - F(a)).'],
    [6, 'Integration by Parts', 'BC technique int u dv = u v - int v du derived from reversing the Product Rule.'],
    [6, 'Linear Partial Fractions', 'BC algebraic splitting of proper rational functions with distinct linear denominator factors into integrable logarithmic terms.'],
    [6, 'Improper Integral', 'Definite integral with an infinite limit of integration or an integrand vertical asymptote, evaluated strictly as a formal limit.'],
    // Unit 7
    [7, 'Slope Field', 'Grid of short line segments displaying tangent slopes dy/dx = F(x, y) across the coordinate plane.'],
    [7, 'Euler Method', 'BC numerical iteration y_{k+1} = y_k + h * F(x_k, y_k) stepping along local tangent lines to approximate ODE solutions.'],
    [7, 'Separation of Variables', 'Exact analytical method rewriting dy/dx = g(x)h(y) as (1/h(y)) dy = g(x) dx before integrating both sides.'],
    [7, 'Logistic Differential Equation', 'BC bounded-growth model dP/dt = k P (1 - P / K) with carrying capacity K and peak growth rate kK/4 at P = K/2.'],
    // Unit 8
    [8, 'Average Value of a Function', 'Mean height (1 / (b - a)) int_a^b f(x) dx of an integrable function across [a, b].'],
    [8, 'Total Distance Traveled', 'Integral of scalar speed int_a^b |v(t)| dt (or int_a^b ||v(t)|| dt in 2D), distinct from signed net displacement.'],
    [8, 'Washer Method', 'Volume of revolution pi int (R^2 - r^2) dx obtained by subtracting inner radius squared from outer radius squared.'],
    [8, 'Planar Arc Length', 'BC length integral L = int_a^b sqrt(1 + (dy/dx)^2) dx measuring exact distance along a smooth curve.'],
    // Unit 9
    [9, 'Parametric Second Derivative', 'BC concavity formula d^2y/dx^2 = (d/dt[dy/dx]) / (dx/dt) for curves defined by (x(t), y(t)).'],
    [9, 'Vector-Valued Function', 'Planar position/velocity/acceleration mapping r(t) = <x(t), y(t)> differentiated and integrated component by component.'],
    [9, 'Planar Speed', 'Non-negative scalar magnitude ||v(t)|| = sqrt((x-prime(t))^2 + (y-prime(t))^2) of a 2D velocity vector.'],
    [9, 'Polar Sector Area', 'BC area formula A = (1/2) int_alpha^beta (r(theta))^2 dtheta (or (1/2) int (R^2 - r^2) dtheta between two polar curves).'],
    // Unit 10
    [10, 'Conditional Convergence', 'Property of a series sum a_n that converges while its absolute series sum |a_n| diverges (e.g., alternating harmonic series).'],
    [10, 'Alternating Series Error Bound', 'Guarantees |S - S_N| <= |a_{N+1}| (first omitted term) when terms alternate and decrease in magnitude to zero.'],
    [10, 'Lagrange Error Bound', 'Guarantees Taylor truncation error |R_n(x)| <= M |x - a|^(n+1) / (n + 1)! where M bounds |f^(n+1)(z)| between a and x.'],
    [10, 'Interval of Convergence', 'Exact set of x-values where a power series converges, determined by Ratio Test radius R plus individual testing of both endpoints.'],
  ];

  const glossary = glossarySpecs.map(([u, term, definition], idx) => ({
    id: `ap-calcbc-gloss-${String(idx + 1).padStart(2, '0')}`,
    domainId: unitId(u),
    chapterId: chId(u),
    term,
    definition,
    references: unitReferences(u),
  }));

  // 3. Misconception Remediation Playbooks (6 high-value BC playbooks)
  const misconceptionRemediationPlaybooks = [
    {
      id: 'ap-calcbc-play-01',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'L-Hopital Misuse and Bare Sign-Chart Justifications',
      misconception: 'Applying L-Hopital Rule to non-indeterminate ratios (or writing = 0/0 inline) and using bare sign charts without explicit derivative sign-change prose.',
      diagnosticSignal: 'Student differentiates non-0/0 quotients or loses AP justification points on local extrema and MVT proofs.',
      remediationSteps: [
        'Write two separate limit lines (lim numerator and lim denominator) BEFORE invoking L-Hopital Rule.',
        'For 1^inf forms, introduce ln(y) explicitly and exponentiate the final limit at the end.',
        'Replace sign-chart shorthand with complete sentences stating "f-prime changes from positive to negative at x = c."',
      ],
      targetSectionIds: [secId(4, 2), secId(5, 0)],
      references: unitReferences(4),
    },
    {
      id: 'ap-calcbc-play-02',
      domainId: unitId(6),
      chapterId: chId(6),
      title: 'Integration Technique Mix-Ups and Hidden Improper Discontinuities',
      misconception: 'Using Integration by Parts when u-sub works, omitting limits on improper integrals, or missing interior vertical asymptotes inside [a, b].',
      diagnosticSignal: 'Student obtains negative answers for positive improper integrands (like int_{-1}^1 1/x^2 dx) or loses limit notation points.',
      remediationSteps: [
        'Run a 3-second triage on every integral: direct/u-sub -> completing square/long division -> Parts -> linear partial fractions.',
        'Scan [a, b] for interior denominator zeros BEFORE applying FTC Part 2.',
        'Replace every infinity or singular endpoint with lim_{b -> inf} or lim_{t -> c^+-} explicitly.',
      ],
      targetSectionIds: [secId(6, 1), secId(6, 2)],
      references: unitReferences(6),
    },
    {
      id: 'ap-calcbc-play-03',
      domainId: unitId(7),
      chapterId: chId(7),
      title: 'Euler Step Stale Slopes and Logistic Parameter Confusion',
      misconception: 'Reusing the initial slope across all Euler steps, adding +C after exponentiation, or confusing k with k/K in dP/dt = c P (K - P).',
      diagnosticSignal: 'Student produces linear tangent estimates instead of multi-step Euler updates or misreads k = 0.002 instead of 0.8 in 0.002 P(400 - P).',
      remediationSteps: [
        'Use a 4-column Euler table (x, y, dy/dx, h * dy/dx) forcing fresh slope evaluation at every node.',
        'In separation of variables, add +C immediately upon integrating and determine C before solving for y.',
        'Rewrite every logistic ODE into k P (1 - P / K) to read K, K/2, and max rate kK/4 effortlessly.',
      ],
      targetSectionIds: [secId(7, 1), secId(7, 2)],
      references: unitReferences(7),
    },
    {
      id: 'ap-calcbc-play-04',
      domainId: unitId(9),
      chapterId: chId(9),
      title: 'Parametric Second Derivative Trap (y-double-prime / x-double-prime)',
      misconception: 'Computing d^2y/dx^2 as (d^2y/dt^2) / (d^2x/dt^2) instead of dividing d/dt[dy/dx] by dx/dt, or forgetting initial r(a) in 2D vector position.',
      diagnosticSignal: 'Student misidentifies concavity of parametric curves or reports displacement instead of final position vector.',
      remediationSteps: [
        'Always write d^2y/dx^2 = (d/dt[dy/dx]) / (dx/dt) and verify the extra division by dx/dt.',
        'Keep 2D velocity/acceleration/position in angle-bracket vectors <x, y>, and keep speed ||v|| and total distance as non-negative scalars.',
        'Always add initial position <x(a), y(a)> to the velocity component integrals.',
      ],
      targetSectionIds: [secId(9, 0), secId(9, 1)],
      references: unitReferences(9),
    },
    {
      id: 'ap-calcbc-play-05',
      domainId: unitId(9),
      chapterId: chId(9),
      title: 'Polar Slope vs. dr/dtheta and Polar Area (R - r)^2 Errors',
      misconception: 'Treating dr/dtheta as Cartesian tangent slope dy/dx, dropping the 1/2 in polar area, or integrating (r_outer - r_inner)^2 instead of r_outer^2 - r_inner^2.',
      diagnosticSignal: 'Student writes polar area without 1/2, double-counts odd rose petals on [0, 2pi], or conflates distance-to-pole rate dr/dtheta with tangent slope.',
      remediationSteps: [
        'Distinguish dr/dtheta (change in radius) from dy/dx = (r-prime sin t + r cos t) / (r-prime cos t - r sin t).',
        'Solve r = 0 (petals) or r_1 = r_2 (intersections) explicitly to lock theta limits before integrating.',
        'Always write (1/2) int (R^2 - r^2) dtheta with separate squares and check symmetry multipliers carefully.',
      ],
      targetSectionIds: [secId(9, 2), secId(8, 2)],
      references: unitReferences(9),
    },
    {
      id: 'ap-calcbc-play-06',
      domainId: unitId(10),
      chapterId: chId(10),
      title: 'nth-Term Convergence Fallacy, Omitted IOC Endpoints & Error Bound Mix-Ups',
      misconception: 'Concluding convergence from lim a_n = 0, skipping endpoint checks on intervals of convergence, or confusing AST vs. Lagrange error bounds.',
      diagnosticSignal: 'Student claims harmonic series converges, omits brackets on [a-R, a+R), or plugs n! instead of (n+1)! into Lagrange remainder.',
      remediationSteps: [
        'Remember: nth-Term Test proves DIVERGENCE ONLY; lim a_n = 0 merely permits further testing.',
        'After Ratio Test gives open (a - R, a + R), run separate numerical convergence tests at BOTH x = a - R and x = a + R.',
        'Match AST error bound (|first omitted term|, requires alternating decreasing to 0) vs. Lagrange bound (M |x - a|^(n+1) / (n+1)!).',
      ],
      targetSectionIds: [secId(10, 0), secId(10, 1), secId(10, 2)],
      references: unitReferences(10),
    },
  ];

  // 4. Unscored AP Calculus BC FRQ Workshops (6 — mirroring all 6 classic BC FRQ archetypes!)
  const constructedResponseWorkshops = [
    {
      id: 'ap-calcbc-ws-01',
      domainId: unitId(6),
      chapterId: chId(6),
      title: 'FRQ Workshop 1: Rate-In / Rate-Out Accumulation and Integration Techniques',
      frqType: 'Rate & Accumulation + Integration (BC FRQ 1 Style)',
      scored: false,
      automatedGrading: false,
      officialPrompt: false,
      prompt: 'A municipal water reservoir begins at `t = 0` hours with `120` thousand liters of water. Water enters at rate `E(t) = 18 t e^(-0.2 t)` thousand liters per hour and drains at rate `D(t) = 12 / ((t + 1)(t + 3))` thousand liters per hour for `0 <= t <= 10`. (a) Write and interpret an integral for total water entering over `[0, 10]` using Integration by Parts. (b) Evaluate the exact total drained volume `int_0^10 D(t) dt` via linear partial fractions. (c) Determine whether the reservoir volume is increasing or decreasing at `t = 4` and find the time of absolute maximum volume on `[0, 10]` using the Candidates Test.',
      planningFrame: [
        'Part (a): Set up `int_0^10 18 t e^(-0.2 t) dt` with `u = 18t` and `dv = e^(-0.2t) dt`, stating final units in thousands of liters.',
        'Part (b): Decompose `12 / ((t + 1)(t + 3)) = 6 / (t + 1) - 6 / (t + 3)` and evaluate cleanly over `[0, 10]` into exact logarithm form.',
        'Part (c): Compare `E(4)` against `D(4)` to justify increasing/decreasing volume at `t = 4`.',
        'Part (c) Global Max: Solve `E(t) - D(t) = 0` for interior critical times and compare `V(t) = 120 + int_0^t (E(s) - D(s)) ds` at `t = 0`, critical times, and `t = 10`.',
      ],
      successCriteria: [
        'Applies Integration by Parts accurately with `v = -5 e^(-0.2t)` and evaluates both boundary limits `0` and `10`.',
        'Decomposes `12 / ((t + 1)(t + 3))` into `6 / (t + 1) - 6 / (t + 3)` yielding `6 ln(11 / 13) - 6 ln(1 / 3) = 6 ln(33 / 13)`.',
        'Includes initial volume `120` in the Candidates Test table and cites `E(t) - D(t)` explicitly as `V-prime(t)`.',
        'Attaches explicit contextual units (`thousand liters` for amounts, `thousand liters per hour` for rates) on every answer.',
      ],
      sampleOutline: [
        'Parts (a)-(b): `int_0^10 18 t e^(-0.2t) dt = [-90 t e^(-0.2t) - 450 e^(-0.2t)]_0^10 = 450 - 1350 e^(-2)` thousand liters entered; `int_0^10 (6/(t+1) - 6/(t+3)) dt = 6 ln(33/13)` thousand liters drained.',
        'Part (c): Compute `V-prime(4) = E(4) - D(4) > 0` (volume increasing); run Candidates Test on `V(t) = 120 + int_0^t (E(s) - D(s)) ds` across endpoints `0, 10` and any interior root of `E(t) = D(t)`.',
      ],
      commonPitfalls: [
        'Forgetting the initial volume `120` thousand liters when computing total reservoir volume `V(t)`.',
        'Dropping the factor `1 / (-0.2) = -5` when integrating `e^(-0.2t)` inside Integration by Parts.',
        'Claiming a global maximum without checking endpoints `t = 0` and `t = 10` in the Candidates Test.',
      ],
      references: unitReferences(6),
    },
    {
      id: 'ap-calcbc-ws-02',
      domainId: unitId(9),
      chapterId: chId(9),
      title: 'FRQ Workshop 2: Parametric & Vector-Valued Planar Motion',
      frqType: 'Parametric / Vector Motion (BC FRQ 2 Style)',
      scored: false,
      automatedGrading: false,
      officialPrompt: false,
      prompt: 'An autonomous rover moves in the xy-plane for `t >= 0` with velocity vector `v(t) = <4t - 6, 3t^2 - 12>` meters per second and initial position `r(0) = <2, 5>`. (a) Find the acceleration vector `a(2)` and scalar speed `||v(2)||` at `t = 2`. (b) Compute the exact slope `dy/dx` and concavity `d^2y/dx^2` of the rover trajectory at `t = 3`. (c) Find the exact position vector `r(3)` and set up (without evaluating numerically) an integral for the total distance traveled on `[0, 3]`. (d) Determine all times `t >= 0` when the rover path has a vertical or horizontal tangent line.',
      planningFrame: [
        'Part (a): Differentiate each component of `v(t)` for `a(t) = <4, 6t>` and compute Euclidean norm `sqrt((x-prime(2))^2 + (y-prime(2))^2)`.',
        'Part (b): Compute `dy/dx = (3t^2 - 12) / (4t - 6)`, differentiate with respect to `t` via Quotient Rule, then divide by `dx/dt = 4t - 6` at `t = 3`.',
        'Part (c): Integrate `x-prime` and `y-prime` from `0` to `3` adding initial `<2, 5>`; write `int_0^3 sqrt((4t - 6)^2 + (3t^2 - 12)^2) dt` for total distance.',
        'Part (d): Solve `dx/dt = 0` (checking `dy/dt != 0`) for vertical tangents, and `dy/dt = 0` (checking `dx/dt != 0`) for horizontal tangents.',
      ],
      successCriteria: [
        'Reports `a(2) = <4, 12>` in vector notation and `||v(2)|| = sqrt(2^2 + 0^2) = 2 m/s` as a non-negative scalar.',
        'Computes `dy/dx` at `t = 3` (`15 / 6 = 5 / 2`) and divides `d/dt[dy/dx]` by `dx/dt = 6` to obtain `d^2y/dx^2` accurately.',
        'Adds initial position `<2, 5>` to displacement `<int_0^3 (4t-6) dt, int_0^3 (3t^2-12) dt> = <0, -9>` yielding `r(3) = <2, -4>`.',
        'Identifies vertical tangent at `t = 1.5` (`dx/dt = 0, dy/dt = -5.25 != 0`) and horizontal tangent at `t = 2` (`dy/dt = 0, dx/dt = 2 != 0`).',
      ],
      sampleOutline: [
        'Parts (a)-(b): `a(2) = <4, 12>`, `v(2) = <2, 0>` so speed is `2 m/s`. At `t = 3`, `dy/dx = 15 / 6 = 5/2`; `d/dt[(3t^2-12)/(4t-6)] = (6t(4t-6) - (3t^2-12)(4))/(4t-6)^2 = (108 - 60)/36 = 4/3`, so `d^2y/dx^2 = (4/3)/6 = 2/9`.',
        'Parts (c)-(d): `r(3) = <2 + 0, 5 - 9> = <2, -4>`, total distance `int_0^3 sqrt((4t-6)^2 + (3t^2-12)^2) dt`; vertical tangent at `t = 1.5`, horizontal tangent at `t = 2`.',
      ],
      commonPitfalls: [
        'Computing `d^2y/dx^2` as `a_y(3) / a_x(3) = 18 / 4 = 4.5` instead of dividing `d/dt[dy/dx]` by `dx/dt = 6`.',
        'Omitting initial position `<2, 5>` when asked for position `r(3)`.',
        'Failing to confirm the other derivative component is nonzero when classifying vertical/horizontal tangents.',
      ],
      references: unitReferences(9),
    },
    {
      id: 'ap-calcbc-ws-03',
      domainId: unitId(9),
      chapterId: chId(9),
      title: 'FRQ Workshop 3: Polar Curves, Tangent Slopes, and Area Between Polar Regions',
      frqType: 'Polar Calculus (BC FRQ 2 / 5 Style)',
      scored: false,
      automatedGrading: false,
      officialPrompt: false,
      prompt: 'Consider the circle `r_1(theta) = 3 cos(theta)` and the cardioid `r_2(theta) = 1 + cos(theta)` on `-pi / 2 <= theta <= pi / 2`. (a) Find the exact intersection angles in `(-pi / 2, pi / 2)` where `r_1(theta) = r_2(theta)`. (b) Evaluate the exact area of the region INSIDE the circle `r_1` and OUTSIDE the cardioid `r_2`. (c) Set up a sum of integrals representing the area SHARED inside BOTH curves. (d) At `theta = pi / 3` on the cardioid `r_2`, compute `dr_2/dtheta` and Cartesian slope `dy/dx`, interpreting what the sign of `dr_2/dtheta` means for distance to the origin.',
      planningFrame: [
        'Part (a): Solve `3 cos(theta) = 1 + cos(theta) -> cos(theta) = 1 / 2 -> theta = +-pi / 3`.',
        'Part (b): Use symmetry (`2 * (1/2)`) over `[0, pi / 3]` with `r_1^2 - r_2^2 = 9 cos^2(theta) - (1 + cos(theta))^2`.',
        'Part (c): Split shared interior at `theta = pi / 3`: cardioid bounds `[0, pi / 3]`, circle bounds `[pi / 3, pi / 2]`, doubled by symmetry.',
        'Part (d): Compute `r_2(pi/3) = 1.5`, `r_2-prime(pi/3) = -sqrt(3)/2`, evaluate `dy/dx = (r-prime sin t + r cos t)/(r-prime cos t - r sin t)`, and link `r > 0, r-prime < 0` to moving closer to the origin.',
      ],
      successCriteria: [
        'Finds both intersection angles `-pi / 3` and `pi / 3` explicitly.',
        'Evaluates `int_0^(pi/3) (8 cos^2 t - 2 cos t - 1) dt = int_0^(pi/3) (3 + 4 cos(2t) - 2 cos t) dt = pi` cleanly.',
        'Sets up shared area as `int_0^(pi/3) (1 + cos t)^2 dt + int_(pi/3)^(pi/2) (3 cos t)^2 dt` (properly applying `2 * (1/2) = 1`).',
        'Distinguishes `dr/dtheta = -sqrt(3)/2` (curve moves closer to origin since `r > 0`) from Cartesian slope `dy/dx = 0` (horizontal tangent at `theta = pi / 3`!).',
      ],
      sampleOutline: [
        'Parts (a)-(b): Intersections at `theta = +-pi / 3`; inside circle & outside cardioid has exact area `int_0^(pi/3) (9 cos^2 t - (1 + 2 cos t + cos^2 t)) dt = [3t + 2 sin(2t) - 2 sin t]_0^(pi/3) = pi`.',
        'Parts (c)-(d): Shared area `= int_0^(pi/3) (1 + cos t)^2 dt + int_(pi/3)^(pi/2) 9 cos^2 t dt`. At `theta = pi/3`, `dr/dt = -sqrt(3)/2 < 0` with `r = 3/2 > 0` (moving closer to pole), while `dy/dt = (-sqrt(3)/2)(sqrt(3)/2) + (3/2)(1/2) = 0` gives horizontal tangent `dy/dx = 0`.',
      ],
      commonPitfalls: [
        'Writing `(3 cos t - (1 + cos t))^2` instead of `(3 cos t)^2 - (1 + cos t)^2`.',
        'Forgetting to split the shared region at `theta = pi / 3` where the outer bounding curve switches from cardioid to circle.',
        'Confusing `dr/dtheta` with Cartesian tangent slope `dy/dx`.',
      ],
      references: unitReferences(9),
    },
    {
      id: 'ap-calcbc-ws-04',
      domainId: unitId(7),
      chapterId: chId(7),
      title: 'FRQ Workshop 4: Differential Equations, Euler Method, and Logistic Growth',
      frqType: 'Differential Equations + Euler / Logistic (BC FRQ 4 / 5 Style)',
      scored: false,
      automatedGrading: false,
      officialPrompt: false,
      prompt: 'Consider the differential equation `dy/dx = 2x - y` with initial condition `y(1) = 3`. (a) Use Euler Method starting at `x = 1` with two steps of equal size `h = 0.5` to approximate `y(2)`. (b) Compute `d^2y/dx^2` at `(1, 3)` and explain what concavity implies about a tangent-line estimate near `x = 1`. (c) Separately, a fish population satisfies the logistic differential equation `dP/dt = 0.002 P (400 - P)` with `P(0) = 50`. State `lim_{t -> inf} P(t)`, determine the population `P` where growth is fastest, compute the maximum growth rate, and determine whether `P(t)` is concave up or concave down when `P = 120`.',
      planningFrame: [
        'Part (a): Build the 2-step Euler table from `(1, 3)` to `(1.5, 2.5)` to `(2, 2.75)` recomputing `2x - y` at each node.',
        'Part (b): Differentiate `dy/dx = 2x - y` implicitly to get `d^2y/dx^2 = 2 - dy/dx = 2 - 2x + y`, evaluate at `(1, 3)`, and connect positive concavity to underestimate.',
        'Part (c): Rewrite `0.002 P (400 - P) = 0.8 P (1 - P / 400)` to identify `K = 400`, inflection `P = 200`, and peak rate `80`.',
        'Part (c) Concavity: Differentiate `dP/dt` via Chain Rule (`d^2P/dt^2 = 0.002(400 - 2P)(dP/dt)`) to prove `d^2P/dt^2 > 0` at `P = 120 < 200`.',
      ],
      successCriteria: [
        'Shows clear step-by-step Euler arithmetic reaching `y(1.5) = 2.5` and `y(2) ~ 2.75`.',
        'Computes `d^2y/dx^2 = 2 - (2x - y)` = `3 > 0` at `(1, 3)` and states tangent line underestimates because the curve is concave up.',
        'Identifies carrying capacity `K = 400`, fastest growth at `P = 200`, and maximum growth rate `80` fish per time unit.',
        'Justifies concave UP at `P = 120` because `0 < P = 120 < K / 2 = 200` (so `d^2P/dt^2 > 0`).',
      ],
      sampleOutline: [
        'Parts (a)-(b): `y(1.5) = 3 + 0.5(2 - 3) = 2.5`; `y(2) = 2.5 + 0.5(3 - 2.5) = 2.75`. Implicitly `y-double-prime = 2 - y-prime = 2 - (-1) = 3 > 0`, so curve is concave up near `x = 1` and tangent estimates lie below `y(x)`.',
        'Part (c): `lim_{t -> inf} P(t) = 400`; peak growth occurs at `P = 200` with `dP/dt = 0.002(200)(200) = 80`; at `P = 120 < 200`, `dP/dt > 0` and `400 - 2P > 0`, so `d^2P/dt^2 > 0` (concave up).',
      ],
      commonPitfalls: [
        'Forgetting to substitute `dy/dx = 2x - y` when differentiating `dy/dx` for `d^2y/dx^2`.',
        'Keeping slope `-1` for both Euler steps instead of updating to `0.5` at `(1.5, 2.5)`.',
        'Misreading carrying capacity or claiming `k = 0.002` instead of `0.8`.',
      ],
      references: unitReferences(7),
    },
    {
      id: 'ap-calcbc-ws-05',
      domainId: unitId(8),
      chapterId: chId(8),
      title: 'FRQ Workshop 5: Graphical FTC Analysis, Arc Length, and Improper Integrals',
      frqType: 'Graphical FTC + Arc Length / Improper Integral (BC FRQ 3 / 5 Style)',
      scored: false,
      automatedGrading: false,
      officialPrompt: false,
      prompt: 'Let `g(x) = int_0^x f(t) dt`, where the continuous function `f` consists of a straight line from `(0, 4)` to `(2, 0)` followed by a semicircle of radius `2` below the x-axis from `(2, 0)` to `(6, 0)`. (a) Compute exact values `g(2)`, `g(6)`, `g-prime(2)`, and `g-double-prime(1)`. (b) Find the absolute maximum and absolute minimum of `g` on `[0, 6]` using the Candidates Test. (c) Separately, find the exact arc length of the curve `y = (2 / 3) x^(3/2)` on `[0, 3]`. (d) Evaluate the improper integral `int_1^inf 1 / x^3 dx` using proper limit notation.',
      planningFrame: [
        'Part (a): Use signed geometric areas (triangle `+4`, lower semicircle `-2 pi`) for `g(2)` and `g(6)`; apply FTC `g-prime = f` and `g-double-prime = f-prime`.',
        'Part (b): Identify critical point `x = 2` where `g-prime = f = 0` and compare `g(0), g(2), g(6)` explicitly.',
        'Part (c): Differentiate `y-prime = sqrt(x)`, assemble `int_0^3 sqrt(1 + x) dx`, and evaluate to `14 / 3`.',
        'Part (d): Replace upper bound `inf` with `lim_{b -> inf} int_1^b x^(-3) dx` and take the limit cleanly to `1 / 2`.',
      ],
      successCriteria: [
        'States `g-prime(x) = f(x)` explicitly and evaluates `g(2) = 4`, `g(6) = 4 - 2 pi`, `g-prime(2) = 0`, and `g-double-prime(1) = -2`.',
        'Runs Candidates Test on `[0, 6]` showing global max `4` at `x = 2` and global min `4 - 2 pi` at `x = 6`.',
        'Evaluates exact arc length `int_0^3 sqrt(1 + x) dx = [(2/3)(1 + x)^(3/2)]_0^3 = 14 / 3`.',
        'Writes `lim_{b -> inf} [-1 / (2x^2)]_1^b = lim_{b -> inf} (-1 / (2b^2) + 1 / 2) = 1 / 2` with rigorous limit notation.',
      ],
      sampleOutline: [
        'Parts (a)-(b): `g(0) = 0`, `g(2) = (1/2)(2)(4) = 4`, `g(6) = 4 - (1/2)pi(2^2) = 4 - 2pi ~ -2.283`. Since `g-prime = f` changes `+` to `-` only at `x = 2`, Candidates Test confirms global max `4` at `x = 2` and global min `4 - 2pi` at `x = 6`.',
        'Parts (c)-(d): Arc length `= int_0^3 sqrt(1 + x) dx = 14 / 3`. Improper integral `= lim_{b -> inf} [-1/(2x^2)]_1^b = 1 / 2`.',
      ],
      commonPitfalls: [
        'Treating the lower semicircle area as positive `+2 pi` instead of signed `-2 pi`.',
        'Forgetting `g(0) = 0` in the Candidates Test.',
        'Evaluating `[-1 / (2x^2)]_1^inf` directly without writing `lim_{b -> inf}`.',
      ],
      references: unitReferences(8),
    },
    {
      id: 'ap-calcbc-ws-06',
      domainId: unitId(10),
      chapterId: chId(10),
      title: 'FRQ Workshop 6: Taylor Series, Interval of Convergence, and Error Bounds',
      frqType: 'Taylor & Power Series (BC FRQ 6 Style)',
      scored: false,
      automatedGrading: false,
      officialPrompt: false,
      prompt: 'Let `f(x) = ln(x)` centered at `a = 1`, and separately consider the power series `G(x) = sum_{n=1}^inf (x - 3)^n / (n * 2^n)`. (a) Write the third-degree Taylor polynomial `P_3(x)` for `f(x) = ln(x)` about `a = 1`, and use `P_3(1.2)` to approximate `ln(1.2)`. (b) Use the Alternating Series Error Bound (and compare with the Lagrange Error Bound using `|f^(4)(z)| <= 6` on `[1, 1.2]`) to bound `|ln(1.2) - P_3(1.2)|`. (c) Find the exact radius and interval of convergence of `G(x)`, showing explicit convergence tests at BOTH endpoints. (d) Write the first four nonzero terms and general term of the Maclaurin series for `h(x) = x^2 e^(-3x)` and extract `h^(5)(0)`.',
      planningFrame: [
        'Part (a): Compute `f(1) = 0, f-prime(1) = 1, f-double-prime(1) = -1, f^(3)(1) = 2`, assemble `P_3(x) = (x - 1) - (x - 1)^2/2 + (x - 1)^3/3`, and plug `x = 1.2`.',
        'Part (b): Cite alternating decreasing terms to get AST bound `(0.2)^4 / 4 = 0.0004`, matching Lagrange `6 * (0.2)^4 / 4! = 0.0004`.',
        'Part (c): Run Ratio Test on `G(x)` to get `R = 2` (`1 < x < 5`), then test `x = 1` (AST converges) and `x = 5` (harmonic diverges) for `[1, 5)`.',
        'Part (d): Substitute `-3x` into `e^u` and multiply by `x^2` to get `sum_{n=0}^inf (-3)^n x^(n+2) / n!`, then use `c_5 = h^(5)(0) / 5!` to find `h^(5)(0)`.',
      ],
      successCriteria: [
        'Writes `P_3(x) = (x - 1) - (x - 1)^2 / 2 + (x - 1)^3 / 3` and evaluates `P_3(1.2) = 0.2 - 0.02 + 0.002667 = 0.182667`.',
        'Verifies AST criteria explicitly and obtains exact error bound `0.0004` (`1 / 2500`) under both AST and Lagrange.',
        'Shows full Ratio Test (`lim |x - 3| / 2 < 1 -> R = 2`) plus separate named tests at `x = 1` and `x = 5` yielding `[1, 5)`.',
        'Obtains `x^2 - 3x^3 + (9/2)x^4 - (9/2)x^5 + ...` and computes `h^(5)(0) = 5! * (-9/2) = -540`.',
      ],
      sampleOutline: [
        'Parts (a)-(b): `P_3(1.2) = 0.2 - 0.02 + 0.008/3 = 137 / 750 ~ 0.18267`; since terms of `ln(1.2)` alternate and decrease to `0`, `|R_3(1.2)| <= (0.2)^4 / 4 = 0.0004`, confirmed by Lagrange `6(0.2)^4 / 24 = 0.0004`.',
        'Parts (c)-(d): `G(x)` has `R = 2` and IOC `[1, 5)`. For `h(x) = x^2 e^(-3x) = sum_{n=0}^inf (-3)^n x^(n+2) / n!`, the `x^5` coefficient (`n = 3`) is `-27 / 6 = -9 / 2`, so `h^(5)(0) = 120 * (-9 / 2) = -540`.',
      ],
      commonPitfalls: [
        'Forgetting to divide by `k!` in Taylor terms or forgetting to multiply by `5!` when converting coefficient `c_5` into `h^(5)(0)`.',
        'Skipping endpoint tests at `x = 1` and `x = 5` for `G(x)`.',
        'Omitting verification that terms alternate and decrease to `0` before invoking the Alternating Series Error Bound.',
      ],
      references: unitReferences(10),
    },
  ];

  // 5. Flashcards (30 — 3 per unit)
  const flashcardSpecs = [
    [1, 'What is `lim_{x -> -inf} (3x + 5) / sqrt(4x^2 + 9)` and why is the sign negative?', '`-3 / 2`, because for `x < 0`, `sqrt(x^2) = |x| = -x`, flipping the denominator sign.'],
    [1, 'State the three formal conditions required for `f` to be continuous at `x = c`.', '(1) `f(c)` is defined, (2) `lim_{x -> c} f(x)` exists finitely, and (3) `lim_{x -> c} f(x) = f(c)`.'],
    [1, 'State the Intermediate Value Theorem (IVT) hypothesis and guarantee.', 'If `f` is continuous on closed `[a, b]` and `W` lies between `f(a)` and `f(b)`, then `f(c) = W` for at least one `c` in `(a, b)`.'],
    [2, 'How do you recognize `lim_{h -> 0} ((2 + h)^4 - 16) / h` instantaneously?', 'It is `f-prime(2)` for `f(x) = x^4`, giving `4(2)^3 = 32` without expanding.'],
    [2, 'Which way does the implication run between differentiability and continuity?', 'Differentiability ALWAYS implies continuity; continuity does NOT imply differentiability (corners, cusps, vertical tangents).'],
    [2, 'List the derivatives of `tan(x)`, `sec(x)`, `cot(x)`, `csc(x)`, and `a^x`.', '`sec^2(x)`, `sec(x)tan(x)`, `-csc^2(x)`, `-csc(x)cot(x)`, and `a^x ln(a)`.'],
    [3, 'State the Inverse Function Derivative Formula for `g = f^(-1)` at `b`.', '`g-prime(b) = 1 / f-prime(a)` where `f(a) = b` (evaluate `f-prime` at `a`, NOT at `b`).'],
    [3, 'What are the derivatives of `arcsin(u)` and `arctan(u)`?', '`d/dx[arcsin(u)] = u-prime / sqrt(1 - u^2)` and `d/dx[arctan(u)] = u-prime / (1 + u^2)` (always include the Chain Rule factor `u-prime`).'],
    [3, 'How do you differentiate `y = x^x` (`x > 0`)?', 'Take `ln y = x ln x`, differentiate to `y-prime / y = ln x + 1`, giving `dy/dx = x^x (ln x + 1)`.'],
    [4, 'When is a rectilinear particle speeding up versus slowing down?', 'Speeding up when `v(t)` and `a(t)` have the SAME sign; slowing down when `v(t)` and `a(t)` have OPPOSITE signs.'],
    [4, 'How does concavity determine whether a tangent-line estimate is too high or too low?', 'Concave UP (`f-double-prime > 0`) -> tangent sits below curve (UNDERESTIMATE); concave DOWN (`f-double-prime < 0`) -> OVERESTIMATE.'],
    [4, 'How do you evaluate a `1^inf` limit such as `lim_{x -> inf} (1 + 3/x)^(2x)`?', 'Take `ln y`, rewrite as `0/0` or `inf/inf`, apply L-Hopital Rule to get `6`, then exponentiate to `e^6`.'],
    [5, 'State the hypotheses and conclusion of the Mean Value Theorem (MVT).', 'If `f` is continuous on `[a, b]` and differentiable on `(a, b)`, some `c` in `(a, b)` satisfies `f-prime(c) = (f(b) - f(a)) / (b - a)`.'],
    [5, 'What does the Second Derivative Test conclude when `f-prime(c) = 0` and `f-double-prime(c) = 0`?', 'It is INCONCLUSIVE; you must return to the First Derivative Test (`f-prime` sign change).'],
    [5, 'On a graph of `f-prime`, where are local extrema and inflection points of `f`?', 'Extrema of `f` occur where `f-prime` crosses zero (sign change); inflection points of `f` occur at local extrema of `f-prime`.'],
    [6, 'State the Integration by Parts formula and LIATE priority order.', '`int u dv = u v - int v du`; pick `u` by Logarithmic, Inverse trig, Algebraic, Trig, Exponential.'],
    [6, 'When does `int_1^inf 1 / x^p dx` converge versus `int_0^1 1 / x^p dx`?', '`int_1^inf 1 / x^p dx` converges iff `p > 1`; `int_0^1 1 / x^p dx` converges iff `p < 1`.'],
    [6, 'What must you check FIRST before applying partial fractions to `P(x) / Q(x)`?', 'Verify `deg(P) < deg(Q)`; if `deg(P) >= deg(Q)`, perform polynomial long division first!'],
    [7, 'State the Euler Method iteration step for `dy/dx = F(x, y)` with step size `h`.', '`x_{k+1} = x_k + h` and `y_{k+1} = y_k + h * F(x_k, y_k)`, recomputing slope `F` at every node.'],
    [7, 'For logistic `dP/dt = k P (1 - P / K)`, state carrying capacity, inflection population, and peak rate.', 'Carrying capacity `K`, inflection / fastest growth at `P = K / 2`, peak rate `k K / 4`.'],
    [7, 'What is `lim_{t -> inf} P(t)` for a logistic model if initial `P(0) > K`?', 'Still `K`! Population decreases concave up down toward the carrying capacity `K`.'],
    [8, 'Write cross-section area formulas (base `s`) for square, equilateral triangle, and semicircle.', 'Square `s^2`, equilateral triangle `(sqrt(3) / 4) s^2`, semicircle `(pi / 8) s^2`.'],
    [8, 'Write the Washer Method formula and its #1 algebraic pitfall.', '`V = pi int_a^b (R^2 - r^2) dx`; NEVER replace `R^2 - r^2` with `(R - r)^2`.'],
    [8, 'State the BC arc length formula for smooth `y = f(x)` on `[a, b]`.', '`L = int_a^b sqrt(1 + (f-prime(x))^2) dx` (remember to differentiate `f` BEFORE squaring!).'],
    [9, 'Write the exact BC parametric second-derivative formula `d^2y/dx^2`.', '`d^2y/dx^2 = (d/dt[dy/dx]) / (dx/dt)` (divide by `dx/dt` twice; NEVER `y-double-prime / x-double-prime`).'],
    [9, 'Write 2D scalar speed and total distance traveled for velocity `v(t) = <x-prime(t), y-prime(t)>`.', 'Speed `||v(t)|| = sqrt((x-prime)^2 + (y-prime)^2)`; total distance `= int_a^b ||v(t)|| dt`.'],
    [9, 'Write the polar area formulas for a single curve and between two polar curves.', 'Single: `(1/2) int r^2 dtheta`; Between: `(1/2) int (r_outer^2 - r_inner^2) dtheta`.'],
    [10, 'What can the nth-Term Test prove, and what can it NEVER prove?', 'If `lim a_n != 0`, the series DIVERGES; if `lim a_n = 0`, it is INCONCLUSIVE (never proves convergence).'],
    [10, 'Compare the Alternating Series Error Bound and the Lagrange Error Bound.', 'AST: `|S - S_N| <= |a_{N+1}|` (first omitted term); Lagrange: `|R_n(x)| <= M |x - a|^(n+1) / (n + 1)!`.'],
    [10, 'List the four essential Maclaurin series memorized for AP Calculus BC.', '`e^x = sum x^n/n!`, `sin x = sum (-1)^n x^(2n+1)/(2n+1)!`, `cos x = sum (-1)^n x^(2n)/(2n)!`, `1/(1-x) = sum x^n` (`|x| < 1`).'],
  ];

  const flashcards = flashcardSpecs.map(([u, front, back], idx) => ({
    id: `ap-calcbc-fc-${String(idx + 1).padStart(2, '0')}`,
    domainId: unitId(u),
    chapterId: chId(u),
    front,
    back,
    references: unitReferences(u),
  }));

  // 6. Memory Aids (10 — 1 per unit)
  const memoryAidSpecs = [
    [1, '3-Part Continuity & Radical Sign Guard', 'Defined -> Limit Exists -> Equal; and when x -> -inf, sqrt(x^2) wears a MINUS sign (-x).'],
    [2, 'Co-Function Negatives & Low-d-High', 'Every "co-" trig derivative (cos, cot, csc) is NEGATIVE; Quotient numerator starts with LOW d-HIGH.'],
    [3, 'Swap Before You Invert', 'For (f^-1)-prime(b): write f(a) = b first, then take 1 / f-prime(a)—never plug b into f-prime.'],
    [4, 'Same Sign Speeds Up; Separate 0/0', 'Same v & a signs -> speed rises; write separate numerator/denominator limits before every L-Hopital step.'],
    [5, 'Zeros vs. Peaks on f-prime', 'Sign-changing ZEROS of f-prime give EXTREMA of f; PEAKS/VALLEYS of f-prime give INFLECTION POINTS of f.'],
    [6, 'LIATE + Opposite p-Thresholds', 'Parts priority: Log, Inverse trig, Algebraic, Trig, Exp. Improper 1/x^p: [1, inf) needs p > 1; (0, 1] needs p < 1.'],
    [7, 'Logistic Half-K Peak', 'Factor into k P (1 - P / K): Limit = K, Inflection = K/2, Max Rate = k K / 4.'],
    [8, 'Half-Diameter Semicircle & Separate Squares', 'Semicircle diameter s -> (pi/8) s^2; Washers -> pi(R^2 - r^2); Arc length -> sqrt(1 + (y-prime)^2).'],
    [9, 'Divide by dx/dt Twice; Keep 1/2 in Polar', 'Parametric d^2y/dx^2 = d/dt(dy/dx) / (dx/dt); Polar area always carries 1/2 and separate squares R^2 - r^2.'],
    [10, 'Test Both Endpoints + (n+1)! Remainder', 'Ratio Test gives open (a-R, a+R) only; test BOTH endpoints separately; Lagrange uses the (n+1)th derivative over (n+1)! factorial.'],
  ];

  const memoryAids = memoryAidSpecs.map(([u, title, mnemonic], idx) => ({
    id: `ap-calcbc-aid-${String(idx + 1).padStart(2, '0')}`,
    domainId: unitId(u),
    chapterId: chId(u),
    title,
    mnemonic,
    applicationTip: `Apply this memory anchor during timed ${CALC_BC_UNITS[u - 1].shortLabel} practice before writing any final response.`,
    references: unitReferences(u),
  }));

  // 7. Topic Diagnostic Routes (30 — 1 per section across all 10 chapters)
  const topicDiagnosticRoutes = [];
  let routeIdx = 0;
  for (const ch of chapters) {
    for (const sec of ch.sections) {
      routeIdx += 1;
      const matchingItems = items.filter((it) => it.learningSectionId === sec.id);
      topicDiagnosticRoutes.push({
        id: `ap-calcbc-route-${String(routeIdx).padStart(2, '0')}`,
        domainId: ch.domainId,
        chapterId: ch.id,
        sectionId: sec.id,
        title: sec.heading,
        targetItemIds: matchingItems.map((it) => it.id),
        recommendedAction: `Review ${sec.heading}, verify worked examples, and complete ${matchingItems.length} aligned BC practice items.`,
      });
    }
  }

  // 8. Study Session Plans (10 — 1 per unit)
  const studySessionPlans = CALC_BC_UNITS.map((u, idx) => ({
    id: `ap-calcbc-session-${String(idx + 1).padStart(2, '0')}`,
    domainId: u.id,
    chapterId: chId(u.unitNumber),
    title: `Session ${u.unitNumber}: ${u.shortLabel} Mastery Sprint`,
    durationMinutes: u.unitNumber >= 6 ? 60 : 45,
    focus: `Master ${u.label} (${u.officialWeightMin}%-${u.officialWeightMax}% exam weight) across all 3 chapter sections and aligned MCQs.`,
    steps: [
      `Read all 3 sections of ${chapters[idx].title} and inspect the unit concept-flow diagram.`,
      'Answer all 3 inline knowledge checks without peeking at rationales.',
      `Drill ${u.targetItems} aligned BC items and review any missed choice rationales.`,
      'Close with the unit quick-reference card and memory aid.',
    ],
    sectionIds: chapters[idx].sections.map((s) => s.id),
  }));

  // 9. Spaced Review Plans (10 — 1 per unit)
  const spacedReviewPlans = CALC_BC_UNITS.map((u, idx) => ({
    id: `ap-calcbc-spaced-${String(idx + 1).padStart(2, '0')}`,
    domainId: u.id,
    chapterId: chId(u.unitNumber),
    title: `Spaced Retention Cadence: Unit ${u.unitNumber} (${u.shortLabel})`,
    intervalsDays: [1, 3, 7, 14, 30],
    flashcardIds: flashcards.filter((fc) => fc.domainId === u.id).map((fc) => fc.id),
    checkpointNote: `Re-test core formulas and justification templates for ${u.shortLabel} at expanding intervals.`,
  }));

  // 10. Unit Review Routes (10 — 1 per unit)
  const unitReviewRoutes = CALC_BC_UNITS.map((u, idx) => ({
    id: `ap-calcbc-unit-route-${String(idx + 1).padStart(2, '0')}`,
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
      id: 'ap-calcbc-ladder-01',
      title: 'Tier 1: Core AB-Shared Calculus Fluency (Units 1-5)',
      description: 'Consolidate limits, L-Hopital, chain/implicit/inverse derivatives, MVT, and analytical curve analysis.',
      chapterIds: [chId(1), chId(2), chId(3), chId(4), chId(5)],
      workshopIds: [constructedResponseWorkshops[4].id],
    },
    {
      id: 'ap-calcbc-ladder-02',
      title: 'Tier 2: BC-Exclusive Integration, Diff Eq & Planar Geometry (Units 6-9)',
      description: 'Master Parts, Partial Fractions, Improper Integrals, Euler, Logistic models, Arc Length, Parametric, Vectors, and Polar.',
      chapterIds: [chId(6), chId(7), chId(8), chId(9)],
      workshopIds: [constructedResponseWorkshops[0].id, constructedResponseWorkshops[1].id, constructedResponseWorkshops[2].id, constructedResponseWorkshops[3].id],
    },
    {
      id: 'ap-calcbc-ladder-03',
      title: 'Tier 3: Infinite Series, Taylor Polynomials & Full BC Exam Integration (Unit 10 + Full Mock)',
      description: 'Lock in all convergence tests, AST & Lagrange error bounds, IOC endpoint testing, and Maclaurin manipulations.',
      chapterIds: [chId(10), chId(9), chId(6)],
      workshopIds: [constructedResponseWorkshops[5].id],
    },
  ];

  // 12. Practice Forms (3 full-length 45-question AP Calculus BC MCQ mock forms!)
  const pickBalancedForm = (offset) => {
    const picked = [];
    for (let i = 0; i < 45; i += 1) {
      picked.push(items[(offset + i * 5) % items.length].id);
    }
    return picked;
  };

  const practiceForms = [
    {
      id: 'ap-calcbc-form-a',
      title: 'Practice Form A: Balanced AP Calculus BC 45-MCQ Simulation',
      description: '45 original BC-fresh single-choice items sampling all 10 CED units (Part A no-calc + Part B calc structure).',
      estimatedMinutes: 105,
      itemIds: pickBalancedForm(0),
    },
    {
      id: 'ap-calcbc-form-b',
      title: 'Practice Form B: BC-Heavy Techniques, Parametric/Polar & Series 45-MCQ',
      description: '45 original single-choice items emphasizing Units 6-10 BC-exclusive methods and analytical reasoning.',
      estimatedMinutes: 105,
      itemIds: pickBalancedForm(1),
    },
    {
      id: 'ap-calcbc-form-c',
      title: 'Practice Form C: Comprehensive 10-Unit Mixed Review 45-MCQ',
      description: '45 original single-choice items testing theorems, justifications, computation, and representation transfer.',
      estimatedMinutes: 105,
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

module.exports = { buildCalcBcStudyLayers };
