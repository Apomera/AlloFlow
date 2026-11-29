#!/usr/bin/env node
'use strict';

// Full AP Precalculus study layers:
// - 6 Quick Reference Cards (2 per Unit)
// - 27 Glossary Terms (9 per Unit)
// - 6 Misconception Families & 4-stage Remediation Playbooks
// - 4 Unscored FRQ Workshops matching all 4 official AP Precalculus FRQ tasks
//   (each includes planningFrame, successCriteria, sampleOutline, commonPitfalls!)
// - 18 Flashcards (6 per Unit), 6 Memory Aids (2 per Unit), 18 topicDiagnosticRoutes,
//   8 studySessionPlans, 6 spacedReviewPlans, 3 unitReviewRoutes, 3 reviewLadders, 3 practiceForms.

const { PRECALC_UNITS, unitReferences } = require('./ap_precalculus_blueprint.cjs');

const WORKSHOP_REVIEW_NOTE = 'Original unscored AP Precalculus Free-Response planning workshop with a synthetic scenario. AlloFlow does not score written math responses. Not an official College Board prompt, scoring guideline, or score; independent subject-expert, accessibility, and rights review remain pending.';

function buildQuickReferenceCards() {
  const specs = [
    {
      unit: 1,
      idx: 1,
      title: 'Covariation, Concavity, Polynomial Zeros & End Behavior',
      purpose: 'Anchors average rate of change, second differences, complex conjugate roots, multiplicity touch/cross rules, and leading-term tails.',
      checklist: [
        'Test equal-step tables with first differences (linear) and second differences `2a(dx)^2` (quadratic).',
        'Verify concavity by checking whether average rates of change are increasing (up) or decreasing (down).',
        'Pair every non-real zero `a + bi` with `a - bi` on real-coefficient polynomials.',
      ],
      formulas: [
        'Average Rate of Change on [a, b]: `(f(b) - f(a)) / (b - a)`.',
        'Quadratic Second Difference: `d2 = 2 a (dx)^2` (constant and nonzero).',
        'Max Local Extrema of Degree-n Polynomial: `n - 1` turning points.',
        'Conjugate Pair Factor: `(x - (a + bi))(x - (a - bi)) = (x - a)^2 + b^2`.',
      ],
      decisionRules: [
        'When average slopes decrease while staying positive -> function is increasing and concave down.',
        'When real zero multiplicity `m` is even -> graph touches x-axis without changing sign.',
        'When `deg(p)` is odd and leading coeff is negative -> left tail `+inf`, right tail `-inf`.',
      ],
      cautions: [
        'Increasing does NOT mean concave up; check whether slopes are growing or shrinking.',
        'A degree-5 polynomial can have fewer than 4 extrema (for example `x^5` has 0).',
        'Do not subtract outputs across unequal `dx` widths without dividing by `dx`.',
      ],
    },
    {
      unit: 1,
      idx: 2,
      title: 'Rational Asymptotes, Holes, Binomial Theorem & Transformations',
      purpose: 'Guides rational factoring, hole vs. VA classification, polynomial division, binomial coefficients, and horizontal shift factoring.',
      checklist: [
        'Factor numerator and denominator completely BEFORE canceling shared factors or naming holes/VAs.',
        'Factor `b` out of `f(bx - c) = f(b(x - c/b))` before reading horizontal shift.',
        'Verify contextual domain limits and inspect residuals for curved misfit patterns.',
      ],
      formulas: [
        'Rational End Behavior: `deg(p)<deg(q) -> y=0` | `deg(p)=deg(q) -> a_n/b_n` | `deg(p)=deg(q)+1 -> slant quotient`.',
        'Remainder Theorem: Remainder of `P(x) / (x - c)` equals `P(c)`.',
        'Binomial Term: `C(n, k) a^(n-k) b^k`.',
        'Point Mapping for `a f(b(x - h)) + k`: `(x0, y0) -> (x0 / b + h, a y0 + k)`.',
      ],
      decisionRules: [
        'When denominator multiplicity `k > m` at shared zero `c` -> vertical asymptote at `x = c`.',
        'When `m >= k` so `(x - c)` cancels completely from denominator -> hole at `(c, r_reduced(c))`.',
        'When residual plot shows a smooth U shape -> reject linear fit and test curved families.',
      ],
      cautions: [
        'Graphs CAN cross horizontal or slant asymptotes at finite `x`; only VAs are never touched.',
        'In `f(2x - 6)`, shift is RIGHT by `3` (`2(x - 3)`), NOT right by `6`.',
        'Remember to raise numeric coefficients inside `(2x)^3` to the power `3` (`8x^3`).',
      ],
    },
    {
      unit: 2,
      idx: 1,
      title: 'Sequences, Exponential Rewriting, Composition & Inverses',
      purpose: 'Secures arithmetic vs. geometric formulas, unit-time exponent conversion, non-commutative composition, and one-to-one inverses.',
      checklist: [
        'Distinguish additive constant differences (linear/arithmetic) from constant ratios (exponential/geometric).',
        'Convert multi-period growth multiplicatively (`(1 + r)^k`), never additively (`k * r`).',
        'Confirm one-to-one behavior (Horizontal Line Test) before inverting and swap `(a, b) -> (b, a)`.',
      ],
      formulas: [
        'Arithmetic Sequence: `a_n = a_k + d(n - k)` ; Geometric Sequence: `g_n = g_k * r^(n - k)`.',
        'Half-Life Decay: `N(t) = N_0 (1/2)^(t / h)` ; Compound Interest: `A = P(1 + r/n)^(nt)` -> `P e^(rt)`.',
        'Exponent Equivalence: `a b^(x + c) = (a b^c) b^x` and `b^(kx) = (b^k)^x`.',
        'Inverse Identity: `f(f^(-1)(x)) = x` and `f^(-1)(f(x)) = x`.',
      ],
      decisionRules: [
        'When given table of `f` and asked for `f^(-1)(k)` -> find `k` in outputs and read its input.',
        'When converting annual `+16%` to a 2-year factor -> square `1.16^2 = 1.3456`.',
        'When finding domain of `f(g(x))` -> enforce BOTH domain of `g` AND `g(x)` in domain of `f`.',
      ],
      cautions: [
        '`f^(-1)(x)` means functional inverse, NEVER reciprocal `1 / f(x)`.',
        'Function composition is NOT commutative (`f(g(x))` generally differs from `g(f(x))`).',
        'Exponential `a b^x` has horizontal asymptote `y = 0` and never crosses zero.',
      ],
    },
    {
      unit: 2,
      idx: 2,
      title: 'Logarithm Laws, Extraneous Checks & Semi-Log Linearization',
      purpose: 'Covers log evaluation, domain restrictions, product/quotient/power condensation, quadratic-in-exp solving, and semi-log plots.',
      checklist: [
        'Enforce strict positivity (`argument > 0`) on EVERY original logarithm to locate asymptotes and reject extraneous roots.',
        'Translate `y = log_b(x)` immediately into `b^y = x` for exact mental evaluation.',
        'Exponentiate semi-log lines `log10(y) = mx + c` into `y = 10^c * (10^m)^x`.',
      ],
      formulas: [
        'Log Laws: `log(MN)=log M + log N` | `log(M/N)=log M - log N` | `log(M^p)=p log M`.',
        'Change of Base: `log_b(x) = ln(x) / ln(b) = log10(x) / log10(b)`.',
        'Logarithm Graph `a log_b(x - h) + k`: Domain `(h, +inf)`, Vertical Asymptote `x = h`.',
        'Semi-Log Bridge: `log10(y) = m x + c` <=> `y = 10^c * (10^m)^x`.',
      ],
      decisionRules: [
        'When condensing `log_2(x-1) + log_2(x-3) = 3` yields `x = 5` and `x = -1` -> reject `-1` immediately.',
        'When raw data forms a straight line on a semi-log plot -> classify raw trend as exponential.',
        'When pH drops by 3 units -> multiply `[H+]` concentration by `10^3 = 1,000`.',
      ],
      cautions: [
        '`log(a + b)` does NOT equal `log(a) + log(b)`.',
        'Logarithmic functions have NO horizontal asymptote (`log_b(x) -> +inf` slowly).',
        'In `log10(y) = 0.5x + 2`, the growth base is `10^0.5`, NOT `0.5`.',
      ],
    },
    {
      unit: 3,
      idx: 1,
      title: 'Unit Circle, Sinusoids, Tangent & Restricted Inverse Trig',
      purpose: 'Secures radian arc length, exact quadrant values, amplitude/period/phase modeling, tangent period, and principal inverse branches.',
      checklist: [
        'Verify angle mode is RADIANS before computing `s = r theta` or period `2pi / |b|`.',
        'Keep amplitude `|a| >= 0` always and factor `b` before reading phase shift `c`.',
        'Restrict `arcsin`/`arctan` outputs to `[-pi/2, pi/2]` and `arccos` outputs to `[0, pi]`.',
      ],
      formulas: [
        'Arc Length: `s = r theta` (`theta` in radians; `pi rad = 180 deg`).',
        'Sinusoid `a cos(b(x - c)) + d`: `|a|=(max-min)/2`, `d=(max+min)/2`, `P = 2pi / |b|`.',
        'Tangent Period: `P = pi / |b|` (vertical asymptotes where `cos = 0`).',
        'Principal Ranges: `arcsin in [-pi/2, pi/2]`, `arccos in [0, pi]`, `arctan in (-pi/2, pi/2)`.',
      ],
      decisionRules: [
        'When a cycle begins at minimum at `t = 0` -> model with `-a cos(b t) + d`.',
        'When evaluating `sin(arccos(3/5))` -> sketch a Q1 right triangle `(3, 4, 5)` to get `4/5`.',
        'When `tan(3x)` period is asked -> divide `pi` (NOT `2pi`) by `3` to get `pi/3`.',
      ],
      cautions: [
        'Amplitude is never negative even when `a < 0` in `a cos(...)`.',
        '`arcsin(-1/2)` is `-pi/6`, NEVER `11pi/6`.',
        'Consecutive max-to-min spans HALF a period (`P / 2`), not a full period.',
      ],
    },
    {
      unit: 3,
      idx: 2,
      title: 'Trig Equations, Identities, Polar Curves & Radial Rates of Change',
      purpose: 'Guides multi-quadrant trig solving, Pythagorean/sum/double-angle identities, rose/limacon geometry, and polar |r| trends.',
      checklist: [
        'Move terms to one side and FACTOR trig equations—never divide away `sin x` or `cos x`.',
        'Verify quadrant signs before applying `sin(2t) = 2 sin t cos t` or `cos(a + b)`.',
        'Check BOTH the sign of `r` AND whether `r` rises or falls before concluding toward vs. away from pole.',
      ],
      formulas: [
        'Identities: `sin^2+cos^2=1` | `1+tan^2=sec^2` | `cos(a+b)=cos a cos b - sin a sin b` | `sin(2t)=2 sin t cos t`.',
        'Polar-Cartesian: `x = r cos theta`, `y = r sin theta`, `r^2 = x^2 + y^2`, `tan theta = y / x`.',
        'Rose Petals (`r = a cos(n theta)`): odd `n` -> `n` petals; even `n` -> `2n` petals.',
        'Limacon (`r = a + b cos theta`): `|a|<|b|` inner loop; `|a|=|b|` cardioid; `|a|>|b|` dimpled/convex.',
      ],
      decisionRules: [
        'When `r < 0` and `r` increases toward `0` -> `|r|` shrinks so point moves CLOSER to the pole.',
        'When `sin(2x) = 1/2` on `[0, 2pi)` -> solve `2x` over `[0, 4pi)` to catch all 4 roots.',
        'When `sec x` or `csc x` appears -> exclude zeros of `cos x` or `sin x` and keep `|y| >= 1`.',
      ],
      cautions: [
        '`cos(a + b)` uses a MINUS sign (`cos a cos b - sin a sin b`), never plus.',
        'Odd `n` rose `r = 4 sin(3 theta)` has `3` petals, NOT `6`.',
        '`r` increasing does NOT mean moving away from the pole when `r` is negative!',
      ],
    },
  ];

  return specs.map((spec) => {
    const unit = PRECALC_UNITS[spec.unit - 1];
    return {
      id: `ap-precalc-qr-u${spec.unit}-${spec.idx}`,
      domainId: unit.id,
      chapterId: `ap-precalc-ch-${String(spec.unit).padStart(2, '0')}`,
      title: spec.title,
      purpose: spec.purpose,
      checklist: spec.checklist,
      formulas: spec.formulas,
      decisionRules: spec.decisionRules,
      cautions: spec.cautions,
      references: unitReferences(spec.unit),
      reviewStatus: 'source-reviewed-editorial-pass',
      reviewNote: 'Original AP Precalculus quick-reference sheet; independent subject-expert review remains pending.',
    };
  });
}

function buildGlossary(chapters) {
  const entries = [
    // Unit 1 (9)
    { unit: 1, sec: 0, term: 'Average Rate of Change', definition: 'The ratio `(f(b) - f(a)) / (b - a)` measuring net output change per unit input change on `[a, b]`, equal to the secant line slope.', contrast: 'Differs from instantaneous rate because it averages over a finite interval `[a, b]`.' },
    { unit: 1, sec: 0, term: 'Concavity', definition: 'Curvature of a graph: concave up when rates of change increase over equal input steps, concave down when rates of change decrease.', contrast: 'Differs from increasing/decreasing, which tracks output values rather than rate trends.' },
    { unit: 1, sec: 0, term: 'Second Differences', definition: 'Differences of consecutive first differences on equal-step tables; nonzero constant second differences (`2a(dx)^2`) uniquely identify a quadratic function.', contrast: 'Differs from constant first differences, which identify linear functions.' },
    { unit: 1, sec: 1, term: 'Zero Multiplicity', definition: 'The exponent `m` on factor `(x - r)^m` of a polynomial; odd `m` crosses the x-axis while even `m` touches tangent without changing sign.', contrast: 'Differs from the number of distinct zeros when repeated roots occur.' },
    { unit: 1, sec: 1, term: 'Complex Conjugate Zeros', definition: 'Paired non-real roots `a + bi` and `a - bi` that always appear together in polynomials with real coefficients.', contrast: 'Differs from real roots, which need not occur in conjugate pairs.' },
    { unit: 1, sec: 2, term: 'Slant (Oblique) Asymptote', definition: 'A non-horizontal linear end-behavior line `y = mx + b` arising when a rational function numerator exceeds denominator degree by exactly 1.', contrast: 'Differs from horizontal asymptotes (`deg(p) <= deg(q)`).' },
    { unit: 1, sec: 3, term: 'Removable Discontinuity (Hole)', definition: 'An excluded input `x = c` where factor `(x - c)` cancels completely from the rational denominator, leaving an open point `(c, r_reduced(c))`.', contrast: 'Differs from a vertical asymptote, where `(x - c)` remains in the reduced denominator.' },
    { unit: 1, sec: 4, term: 'Binomial Theorem', definition: 'Formula expanding `(a + b)^n` as `sum C(n, k) a^(n - k) b^k` using binomial coefficients from Pascal Triangle.', contrast: 'Differs from naive term-by-term exponent distribution `(a + b)^n != a^n + b^n`.' },
    { unit: 1, sec: 5, term: 'Residual', definition: 'The vertical difference `observed - predicted` assessing how closely a mathematical model fits empirical data.', contrast: 'Differs from correlation alone because curved residual patterns diagnose wrong model families.' },
    // Unit 2 (9)
    { unit: 2, sec: 0, term: 'Arithmetic Sequence', definition: 'A discrete sequence `a_n = a_k + d(n - k)` changing additively by constant common difference `d` per index step.', contrast: 'Differs from geometric sequences, which multiply by a constant ratio `r`.' },
    { unit: 2, sec: 0, term: 'Geometric Sequence', definition: 'A discrete sequence `g_n = g_k * r^(n - k)` changing proportionally by constant common ratio `r` per index step.', contrast: 'Differs from arithmetic sequences, which add a constant difference `d`.' },
    { unit: 2, sec: 1, term: 'Exponential Growth / Decay Factor', definition: 'The positive base `b` in `a b^x` multiplying outputs per unit input increase (`b > 1` growth, `0 < b < 1` decay).', contrast: 'Differs from percent growth rate `r`, where `b = 1 + r`.' },
    { unit: 2, sec: 2, term: 'Function Composition', definition: 'Chaining two functions `(f o g)(x) = f(g(x))` so the output of inner `g` serves as the input to outer `f`.', contrast: 'Differs from multiplication `f(x) * g(x)` and is generally non-commutative.' },
    { unit: 2, sec: 2, term: 'One-to-One Inverse Function', definition: 'A function `f^(-1)` reversing input-output pairs of a one-to-one function `f` by reflection across `y = x`.', contrast: 'Differs strictly from the multiplicative reciprocal `1 / f(x)`.' },
    { unit: 2, sec: 3, term: 'Logarithmic Function', definition: 'The inverse `y = log_b(x)` of exponential `b^x`, defined strictly for `x > 0` with vertical asymptote `x = 0` and x-intercept `(1, 0)`.', contrast: 'Differs from exponential functions by swapping domain `(0, inf)` with range `(-inf, inf)`.' },
    { unit: 2, sec: 4, term: 'Change-of-Base Formula', definition: 'Identity `log_b(x) = ln(x) / ln(b)` expressing any logarithm as a constant vertical scaling of the natural or common logarithm.', contrast: 'Differs from quotient rule `log(x / b) = log x - log b`.' },
    { unit: 2, sec: 4, term: 'Extraneous Solution', definition: 'An algebraic root created during equation manipulation (such as condensing logs) that violates the original equation domain (`arg <= 0`).', contrast: 'Differs from valid roots, which satisfy every original domain constraint.' },
    { unit: 2, sec: 5, term: 'Semi-Log Plot', definition: 'Coordinate plot graphing `(x, log_b(y))` where raw exponential data `y = a k^x` linearizes into a straight line with slope `log_b(k)`.', contrast: 'Differs from linear Cartesian plots, where straight lines represent linear rather than exponential growth.' },
    // Unit 3 (9)
    { unit: 3, sec: 0, term: 'Radian Measure', definition: 'Angle measure defined as arc length divided by radius (`theta = s / r`), with a full revolution equal to `2 pi` radians (`360 degrees`).', contrast: 'Differs from degrees, which cannot plug directly into `s = r theta`.' },
    { unit: 3, sec: 1, term: 'Sinusoidal Amplitude & Midline', definition: 'Amplitude `|a| = (max - min) / 2` measures half peak-to-trough height around horizontal midline `y = d = (max + min) / 2`.', contrast: 'Differs from full vertical range `max - min = 2|a|` and is never negative.' },
    { unit: 3, sec: 1, term: 'Phase Shift', definition: 'Horizontal translation `c` of a sinusoid `a cos(b(x - c)) + d`, read only after factoring frequency multiplier `b` out of `bx - k`.', contrast: 'Differs from raw constant `k` in `bx - k`, which equals `b * c`.' },
    { unit: 3, sec: 2, term: 'Principal Inverse Trig Range', definition: 'Restricted angle intervals making trig inverses functions: `arcsin in [-pi/2, pi/2]`, `arccos in [0, pi]`, and `arctan in (-pi/2, pi/2)`.', contrast: 'Differs from unrestricted general solutions spanning infinitely many coterminal angles.' },
    { unit: 3, sec: 3, term: 'Reciprocal Trig Functions', definition: 'Functions `sec x = 1/cos x`, `csc x = 1/sin x`, and `cot x = cos x / sin x` having vertical asymptotes at denominator zeros.', contrast: 'Differs completely from inverse trig functions `arccos`, `arcsin`, and `arctan`.' },
    { unit: 3, sec: 4, term: 'Angle-Sum & Double-Angle Identities', definition: 'Exact identities expanding `sin(a +- b)`, `cos(a +- b)`, `sin(2t) = 2 sin t cos t`, and `cos(2t) = cos^2 t - sin^2 t`.', contrast: 'Differs from illegal linear distribution such as `cos(a + b) != cos a + cos b`.' },
    { unit: 3, sec: 5, term: 'Polar Coordinates (r, theta)', definition: 'Coordinate representation by directed radius `r` and angle `theta` satisfying `x = r cos theta` and `y = r sin theta`, with non-unique representations.', contrast: 'Differs from Cartesian `(x, y)` pairs, which represent every plane point uniquely.' },
    { unit: 3, sec: 5, term: 'Rose Curve & Limacon', definition: 'Classic polar graphs: `r = a cos(n theta)` (`n` petals odd, `2n` even) and `r = a + b cos theta` (inner loop, cardioid, or dimpled by `|a|` vs `|b|`).', contrast: 'Differs from Cartesian circles centered away from the origin without trig polar terms.' },
    { unit: 3, sec: 5, term: 'Polar Distance to Origin |r|', definition: 'Actual distance from `(r, theta)` to the pole equals `|r|`; moving away vs. toward the pole depends on comparing the signs of `r` and `dr/dtheta`.', contrast: 'Differs from signed `r` alone whenever `r < 0`.' },
  ];

  return entries.map((entry, idx) => {
    const unit = PRECALC_UNITS[entry.unit - 1];
    const chapter = chapters[entry.unit - 1];
    return {
      id: `ap-precalc-gloss-${String(idx + 1).padStart(2, '0')}`,
      term: entry.term,
      domainId: unit.id,
      chapterId: chapter.id,
      sectionId: chapter.sections[entry.sec].id,
      definition: entry.definition,
      contrast: entry.contrast,
      references: unitReferences(entry.unit),
      reviewStatus: 'source-reviewed-editorial-pass',
    };
  });
}

function buildMisconceptions(items) {
  const specs = [
    {
      id: 'increasing-vs-concavity',
      unit: 1,
      title: 'Conflating Increasing Outputs with Concave Up & Unequal Step Differences',
      pattern: 'Assuming rising outputs must be concave up or subtracting table outputs across unequal `dx` widths.',
      diagnosis: 'Concavity depends on whether the RATE of change rises or falls, not whether `f(x)` itself rises or falls.',
      fix: 'Divide `dy / dx` on every subinterval first; decreasing positive slopes mean increasing AND concave down.',
      topics: ['1.1', '1.2', '1.3'],
    },
    {
      id: 'hole-va-horizontal-shift',
      unit: 1,
      title: 'Misclassifying Rational Holes vs. VAs & Unfactored Horizontal Shifts',
      pattern: 'Calling every denominator zero a vertical asymptote or reading `f(2x - 6)` as a shift right by 6.',
      diagnosis: 'Shared factors canceling completely create holes, while horizontal shifts appear only after factoring `b` as `2(x - 3)`.',
      fix: 'Factor `p(x)` and `q(x)` completely before classifying discontinuities, and solve `bx - c = x0` for transformed points.',
      topics: ['1.9', '1.10', '1.12'],
    },
    {
      id: 'additive-compounding-inverse-recip',
      unit: 2,
      title: 'Additive Percentage Scaling & Confusing f^(-1)(x) with 1 / f(x)',
      pattern: 'Multiplying a `16%` annual rate by `2` to get `32%` over 2 years, or inverting a function by taking its reciprocal.',
      diagnosis: 'Proportional growth multiplies factors (`1.16^2 = 1.3456`), and `f^(-1)` swaps inputs and outputs rather than taking `1 / y`.',
      fix: 'Raise growth factors to time-ratio exponents (`b^(t/T)`) and swap `x` and `y` when constructing inverses.',
      topics: ['2.4', '2.5', '2.8'],
    },
    {
      id: 'log-domain-semilog-slope',
      unit: 2,
      title: 'Keeping Extraneous Log Roots & Reading Semi-Log Slope as Base Directly',
      pattern: 'Accepting negative roots after condensing `log_2(x-1) + log_2(x-3) = 3` or reading `m = 0.5` as exponential base `0.5`.',
      diagnosis: 'Condensing expands algebraic domains artificially, and a semi-log line graphs `log10(y)` rather than raw `y`.',
      fix: 'Test every candidate log root in ORIGINAL arguments (`> 0`) and exponentiate `10^(mx + c) = 10^c (10^m)^x`.',
      topics: ['2.12', '2.13', '2.15'],
    },
    {
      id: 'sinusoid-neg-amp-inverse-branch',
      unit: 3,
      title: 'Negative Amplitude, b vs. Period Confusion & Out-of-Branch Inverse Trig',
      pattern: 'Writing amplitude `-4`, setting `b = P` instead of `2pi / P`, or writing `arcsin(-1/2) = 11pi/6`.',
      diagnosis: 'Amplitude is `|a| >= 0`, `b = 2pi / P` (`pi / P` for tangent), and `arcsin` outputs strictly in `[-pi/2, pi/2]`.',
      fix: 'Take absolute value for amplitude, compute `b = 2pi / P`, and verify every inverse trig answer lies inside its principal branch.',
      topics: ['3.5', '3.6', '3.8', '3.9'],
    },
    {
      id: 'polar-negative-r-trig-divide',
      unit: 3,
      title: 'Dividing Away Trig Factors & Misreading Polar Distance When r < 0',
      pattern: 'Dividing `cos x sin x = sin x` by `sin x`, or claiming rising negative `r` moves away from the pole.',
      diagnosis: 'Dividing removes zero-factor roots, and polar distance to the pole is `|r|`—so negative `r` rising toward `0` shrinks `|r|`.',
      fix: 'Move all trig terms to one side and factor; check BOTH the sign of `r` and direction of change in `r` on polar intervals.',
      topics: ['3.10', '3.12', '3.14', '3.15'],
    },
  ];

  const misconceptionFamilies = specs.map((s) => {
    const unit = PRECALC_UNITS[s.unit - 1];
    const linked = items.filter((it) => s.topics.includes(it.topicIds[0])).slice(0, 6).map((it) => it.id);
    return {
      id: s.id,
      title: s.title,
      domainId: unit.id,
      chapterId: `ap-precalc-ch-${String(s.unit).padStart(2, '0')}`,
      errorPattern: s.pattern,
      whyItHappens: s.diagnosis,
      correctionRule: s.fix,
      linkedItemIds: linked,
      references: unitReferences(s.unit),
    };
  });

  const misconceptionRemediationPlaybooks = specs.map((s) => {
    const unit = PRECALC_UNITS[s.unit - 1];
    const chapterId = `ap-precalc-ch-${String(s.unit).padStart(2, '0')}`;
    const linked = items.filter((it) => s.topics.includes(it.topicIds[0])).slice(0, 5).map((it) => it.id);
    return {
      id: `ap-precalc-playbook-${s.id}`,
      misconceptionId: s.id,
      title: `Remediation Playbook: ${s.title}`,
      domainId: unit.id,
      chapterId,
      sectionId: `${chapterId}-section-01`,
      stages: [
        { stage: '1-diagnose', label: 'Diagnose the Precalculus trap', action: s.diagnosis },
        { stage: '2-rule', label: 'Lock in the exact rule', action: s.fix },
        { stage: '3-verify', label: 'Check a numeric counterexample', action: 'Evaluate both the faulty and exact formulas at one concrete test value before continuing.' },
        { stage: '4-retest', label: 'Verify mastery on linked items', action: `Solve the ${linked.length} linked practice items and justify every sign, domain, or asymptote aloud.` },
      ],
      linkedItemIds: linked,
      references: unitReferences(s.unit),
      reviewStatus: 'source-reviewed-editorial-pass',
    };
  });

  return { misconceptionFamilies, misconceptionRemediationPlaybooks };
}

function buildPrecalcWorkshops() {
  const workshops = [
    {
      id: 'ap-precalc-frq-01-function-concepts',
      unit: 1,
      taskType: 'FRQ 1: Function Concepts',
      title: 'FRQ 1 Workshop: Composition, Inverses, End Behavior & Rational Analysis',
      prompt: 'Synthetic practice workshop (unscored, graphing-calculator style): Let `f(x) = (2x^2 - 5x - 3) / (x^2 - 9)` and let `g(x) = 3 ln(x + 2) - 1`. (A) Find exact coordinates of any removable discontinuity (hole) and vertical asymptote of `f`, plus `lim_{x -> +inf} f(x)`. (B) Determine `g^(-1)(5)` and state whether `g` is invertible on its full domain `(-2, inf)`, justifying via monotonicity. (C) Compute `f(g(e^2 - 2))` and explain why `x = 3` cannot belong to the domain of `f o g` even if `g(x) = 3` occurs.',
      checklist: [
        'Factor `f(x) = (2x + 1)(x - 3) / ((x - 3)(x + 3))` completely before stating the hole `(3, 7/6)` and VA `x = -3`.',
        'Express end behavior explicitly with limit notation: `lim_{x -> +-inf} f(x) = 2`.',
        'Invert `3 ln(x + 2) - 1 = 5` cleanly to `ln(x + 2) = 2 -> x = e^2 - 2` and cite strictly increasing monotonicity.',
        'Evaluate inner `g(e^2 - 2) = 5` first, then `f(5) = 11 / 8`, and explain composite domain exclusions.',
      ],
      modelOutline: '(A) Factoring gives `(2x + 1)(x - 3) / ((x - 3)(x + 3))`. Canceling `(x - 3)` yields reduced `(2x + 1) / (x + 3)`, producing a hole at `(3, 7/6)`, vertical asymptote at `x = -3`, and horizontal asymptote `lim_{x -> +-inf} f(x) = 2`. (B) Since `g(x)` is strictly increasing on `(-2, inf)`, it is one-to-one and invertible; solving `3 ln(x + 2) - 1 = 5` gives `g^(-1)(5) = e^2 - 2`. (C) `g(e^2 - 2) = 5`, so `f(g(e^2 - 2)) = f(5) = 11 / 8`; any `x` with `g(x) = 3` is excluded from `f o g` because `3` is not in the domain of `f`.',
      pitfalls: [
        'Claiming `x = 3` is a vertical asymptote instead of checking common-factor cancellation.',
        'Writing `g^(-1)(5) = 1 / g(5)` (reciprocal) instead of solving `g(x) = 5`.',
      ],
    },
    {
      id: 'ap-precalc-frq-02-nonperiodic-modeling',
      unit: 2,
      taskType: 'FRQ 2: Modeling a Non-Periodic Context',
      title: 'FRQ 2 Workshop: Exponential Growth/Decay, Average Rate & Residual Validation',
      prompt: 'Synthetic practice workshop (unscored): A regional wildlife sanctuary tracks a recovering owl population: at `t = 0` years, `P(0) = 120` owls; at `t = 4` years, `P(4) = 270` owls. (A) Construct an exponential model `P(t) = a b^t` from these two data points and interpret `b` in context. (B) Compute the average rate of change of `P` over `[0, 4]` with units, and use concavity to state whether `P(2)` predicted by the exponential model is greater than or less than the linear midpoint `195`. (C) Explain how a semi-log plot and residual analysis would test whether a logistic or quadratic model fits later years (`t = 10` to `20`) better.',
      checklist: [
        'Solve `120 b^4 = 270 -> b^4 = 2.25 -> b = 1.5^(1/2) ~ 1.2247` (`22.47%` annual growth).',
        'Include exact units (`owls per year`) on average rate `(270 - 120) / 4 = 37.5 owls/year`.',
        'Justify `P(2) = 120 * 1.5 = 180 < 195` because a concave-up exponential curve bends BELOW its secant line on `[0, 4]`.',
        'Explain that a downward-bending curve on a semi-log plot or systematic negative residuals at large `t` signal slowing growth.',
      ],
      modelOutline: '(A) `a = 120` and `b = (270 / 120)^(1/4) = (9/4)^(1/4) = sqrt(1.5) ~ 1.2247`, meaning the owl population increases by roughly `22.47%` per year. (B) Average rate on `[0, 4]` is `(270 - 120) / 4 = 37.5` owls per year. Because `P(t)` is increasing and concave up, its graph lies below the secant line connecting `(0, 120)` and `(4, 270)`, so `P(2) = 180 < 195`. (C) If habitat carrying capacity slows growth in years 10 to 20, the semi-log plot will flatten downward instead of staying linear, and exponential residuals (`observed - predicted`) will turn systematically negative.',
      pitfalls: [
        'Forgetting units (`owls per year`) or claiming concave-up curves lie ABOVE their secant lines.',
        'Dividing `270 / 120 = 2.25` by `4` linearly instead of taking the 4th root.',
      ],
    },
    {
      id: 'ap-precalc-frq-03-periodic-modeling',
      unit: 3,
      taskType: 'FRQ 3: Modeling a Periodic Context',
      title: 'FRQ 3 Workshop: Sinusoidal Tide/Wheel Modeling, Concavity & Transformations',
      prompt: 'Synthetic practice workshop (unscored, non-calculator style): A coastal tide gauge records low tide of `1.4 meters` at `t = 0` hours and the next high tide of `4.6 meters` at `t = 6` hours, repeating periodically every `12` hours. (A) Write a sinusoidal function `h(t) = a cos(b t) + d` modeling tide depth and clearly show how amplitude, midline, and `b` are calculated. (B) Identify all intervals in `[0, 12]` where `h(t)` is BOTH increasing AND concave down, citing inflection points on the midline. (C) Describe how `h(t)` changes if a storm surge raises every tide level by `0.8 m` while leaving timing unchanged.',
      checklist: [
        'Compute amplitude `|a| = (4.6 - 1.4)/2 = 1.6 m`, midline `d = (4.6 + 1.4)/2 = 3.0 m`, and `b = 2pi / 12 = pi / 6`.',
        'Assign negative `a = -1.6` so `h(0) = -1.6(1) + 3.0 = 1.4 m` matches low tide at `t = 0`.',
        'Identify `[3, 6]` as the interval where `h` rises from midline `3.0` to peak `4.6` (increasing and concave down).',
        'State that a `+0.8 m` storm surge shifts midline `d` from `3.0` to `3.8` with zero change to amplitude `1.6` or period `12`.',
      ],
      modelOutline: '(A) Midline `d = (4.6 + 1.4)/2 = 3.0`, amplitude `|a| = (4.6 - 1.4)/2 = 1.6`, period `P = 12 -> b = 2pi/12 = pi/6`. Starting at minimum `1.4` at `t = 0` gives `h(t) = -1.6 cos(pi t / 6) + 3.0`. (B) `h(t)` increases on `(0, 6)` and crosses its midline inflection point at `t = 3`; on `(0, 3)` it is concave up, while on `(3, 6)` it is increasing and concave down. (C) Adding `+0.8 m` vertically translates the graph upward (`d = 3.8`, range `[2.2, 5.4]`) without altering amplitude `1.6` or period `12`.',
      pitfalls: [
        'Using `P = 6` (low-to-high half-period) instead of `P = 12` (full cycle) when computing `b`.',
        'Confusing `(0, 3)` (concave up) with `(3, 6)` (concave down) on the rising half-wave.',
      ],
    },
    {
      id: 'ap-precalc-frq-04-symbolic-manipulations',
      unit: 3,
      taskType: 'FRQ 4: Symbolic Manipulations',
      title: 'FRQ 4 Workshop: Exact Trig Identities, Equations & Log/Exponential Algebra',
      prompt: 'Synthetic practice workshop (unscored, non-calculator): (A) Rewrite `k(theta) = (sin(2 theta)) / (1 + cos(2 theta))` as a single trigonometric function of `theta` using exact double-angle identities, stating domain exclusions. (B) Solve `2 sin^2(x) - sin(x) - 1 = 0` exactly for all `x` in `[0, 2pi)`. (C) Solve `log_3(x + 4) - log_3(x - 2) = 2` algebraically and confirm the result satisfies every domain restriction.',
      checklist: [
        'Substitute `sin(2 theta) = 2 sin theta cos theta` and `1 + cos(2 theta) = 2 cos^2 theta` to simplify cleanly to `tan theta`.',
        'Factor `(2 sin x + 1)(sin x - 1) = 0` to obtain ALL three solutions on `[0, 2pi)`: `pi/2, 7pi/6, 11pi/6`.',
        'Apply quotient rule `log_3((x + 4)/(x - 2)) = 2`, exponentiate `(x + 4)/(x - 2) = 9`, and solve `x = 11 / 4 = 2.75`.',
        'Confirm `2.75 > 2` so both original log arguments (`6.75` and `0.75`) are strictly positive.',
      ],
      modelOutline: '(A) Using `sin(2t) = 2 sin t cos t` and `cos(2t) = 2 cos^2 t - 1`, the denominator becomes `2 cos^2 t`; canceling `2 cos t` (`cos t != 0`) yields `sin t / cos t = tan t`. (B) Factoring `(2 sin x + 1)(sin x - 1) = 0` gives `sin x = 1` (`x = pi/2`) or `sin x = -1/2` (`x = 7pi/6, 11pi/6`). (C) Condensing yields `(x + 4)/(x - 2) = 3^2 = 9`, so `x + 4 = 9x - 18 -> 8x = 22 -> x = 11/4 = 2.75`; since `2.75 - 2 = 0.75 > 0`, `x = 11/4` is valid.',
      pitfalls: [
        'Choosing `cos(2t) = 1 - 2 sin^2 t` makes canceling the `1` harder than choosing `2 cos^2 t - 1`.',
        'Missing `7pi/6` or `11pi/6` when solving `sin x = -1/2` on `[0, 2pi)`.',
      ],
    },
  ];

  return workshops.map((w) => {
    const unit = PRECALC_UNITS[w.unit - 1];
    return {
      id: w.id,
      domainId: unit.id,
      chapterId: `ap-precalc-ch-${String(w.unit).padStart(2, '0')}`,
      taskType: w.taskType,
      title: w.title,
      scored: false,
      automatedGrading: false,
      officialPrompt: false,
      prompt: w.prompt,
      planningChecklist: w.checklist,
      planningFrame: w.checklist.map((step, i) => ({ step: i + 1, label: `Step ${i + 1}`, guidance: step })),
      successCriteria: w.checklist.slice(),
      modelOutline: w.modelOutline,
      sampleOutline: [w.modelOutline],
      commonPitfalls: w.pitfalls,
      references: unitReferences(w.unit),
      reviewStatus: 'source-reviewed-editorial-pass',
      reviewNote: WORKSHOP_REVIEW_NOTE,
    };
  });
}

function buildFlashcards(chapters) {
  const cardSpecs = [
    // Unit 1 (6)
    { unit: 1, sec: 0, front: 'How do consecutive average rates of change over equal intervals diagnose concave up vs. concave down?', back: 'Increasing rates of change (positive second differences) signify concave UP; decreasing rates of change (negative second differences) signify concave DOWN.' },
    { unit: 1, sec: 1, front: 'If a real-coefficient polynomial has `3 + 2i` as a zero, what partner zero and quadratic factor MUST appear?', back: 'Its conjugate `3 - 2i` must also be a zero, producing the irreducible real quadratic factor `(x - 3)^2 + 4 = x^2 - 6x + 13`.' },
    { unit: 1, sec: 2, front: 'State the three degree-comparison rules for horizontal and slant asymptotes of `r(x) = p(x) / q(x)`.', back: '`deg(p) < deg(q)` gives `y = 0`; `deg(p) = deg(q)` gives leading ratio `a_n / b_n`; `deg(p) = deg(q) + 1` gives a slant line via polynomial division.' },
    { unit: 1, sec: 3, front: 'How do you distinguish a hole from a vertical asymptote at a denominator root `x = c`?', back: 'Factor completely: if `(x - c)` cancels completely from the denominator (`m >= k`), `x = c` is a HOLE; if `(x - c)` remains in the denominator (`k > m`), it is a VERTICAL ASYMPTOTE.' },
    { unit: 1, sec: 4, front: 'What is the `x^3` coefficient in `(2x - 1)^5`, and what is the horizontal shift of `f(2x - 6)`?', back: 'Binomial term `C(5,3)(2x)^3(-1)^2 = 10 * 8 = 80`. Factoring `f(2(x - 3))` reveals a horizontal shift RIGHT by `3` (not 6).' },
    { unit: 1, sec: 5, front: 'What does a smooth U-shaped residual plot tell you about a linear regression model?', back: 'A curved residual pattern signals systematic bias—a nonlinear curved family (quadratic or exponential) fits the data better than a straight line.' },
    // Unit 2 (6)
    { unit: 2, sec: 0, front: 'Given `a_3 = 11, a_7 = 27` (arithmetic) vs. `g_2 = 6, g_5 = 162` (geometric), how do you find `d` and `r`?', back: 'Arithmetic: `d = (27 - 11)/(7 - 3) = 4`. Geometric: `r^3 = 162 / 6 = 27`, so `r = 3`.' },
    { unit: 2, sec: 1, front: 'Convert a `16%` annual growth rate to a 2-year growth factor and rewrite `5 * 8^(x/3)` in `a b^x` form.', back: 'Two-year factor is `1.16^2 = 1.3456` (`+34.56%`), and `5 * (8^(1/3))^x = 5 * 2^x`.' },
    { unit: 2, sec: 2, front: 'How do domain, range, and `(a, b)` points transform between a one-to-one function `f` and its inverse `f^(-1)`?', back: 'Reflecting across `y = x` swaps domain with range, swaps `(a, b)` into `(b, a)`, and swaps horizontal with vertical asymptotes.' },
    { unit: 2, sec: 3, front: 'Evaluate `log_4(8)` and state the domain and vertical asymptote of `f(x) = ln(5 - 2x)`.', back: '`4^y = 8 -> 2^(2y) = 2^3 -> y = 3/2`. Requiring `5 - 2x > 0` gives domain `(-inf, 2.5)` and vertical asymptote `x = 2.5`.' },
    { unit: 2, sec: 4, front: 'Why is `x = -1` rejected after solving `log_2(x - 1) + log_2(x - 3) = 3`?', back: 'Plugging `x = -1` into the original logs gives `log_2(-2)` and `log_2(-4)`, which are undefined over the reals; only `x = 5` is valid.' },
    { unit: 2, sec: 5, front: 'How do you recover an exponential function `y = a b^x` from a semi-log line `log10(y) = 0.5x + 2`?', back: 'Exponentiate base 10: `y = 10^(0.5x + 2) = 10^2 * (10^0.5)^x = 100 * (sqrt(10))^x` (at `x = 4`, `y = 10,000`).' },
    // Unit 3 (6)
    { unit: 3, sec: 0, front: 'Evaluate `sin(7pi/6)`, `cos(5pi/3)`, and arc length `s` for `r = 12, theta = 2pi/3`.', back: '`sin(7pi/6) = -1/2` (Q3), `cos(5pi/3) = +1/2` (Q4), and `s = r theta = 12 * (2pi/3) = 8 pi`.' },
    { unit: 3, sec: 1, front: 'Extract amplitude, period, midline, and range from `y = -4 cos((pi/6)(x - 2)) + 9`.', back: 'Amplitude `|-4| = 4`, period `2pi / (pi/6) = 12`, midline `y = 9`, and range `[9 - 4, 9 + 4] = [5, 13]`.' },
    { unit: 3, sec: 2, front: 'State the principal output intervals of `arcsin`, `arccos`, and `arctan`, plus exact `arccos(-1/2)`.', back: '`arcsin in [-pi/2, pi/2]`, `arccos in [0, pi]`, `arctan in (-pi/2, pi/2)`; thus `arccos(-1/2) = 2pi/3`.' },
    { unit: 3, sec: 3, front: 'How many solutions does `sin(2x) = 1/2` have on `[0, 2pi)`, and why should you never divide by `sin x`?', back: '4 solutions (`2x` spans `[0, 4pi)`). Dividing by `sin x` deletes valid solutions where `sin x = 0`; always factor instead.' },
    { unit: 3, sec: 4, front: 'Compute exact `sin(2t)` when `sin(t) = 5/13` in Q2, and state the sign inside `cos(a + b)`.', back: 'In Q2 `cos(t) = -12/13`, so `sin(2t) = 2(5/13)(-12/13) = -120/169`. `cos(a + b) = cos a cos b - sin a sin b` (minus sign).' },
    { unit: 3, sec: 5, front: 'How many petals do `r = 4 cos(3 theta)` vs. `r = 4 cos(4 theta)` have, and when does negative `r` approach the pole?', back: 'Odd `n = 3` gives `3` petals; even `n = 4` gives `8` petals. When `r < 0` and `r` increases toward `0`, `|r|` shrinks so the point moves TOWARD the pole.' },
  ];

  return cardSpecs.map((spec, idx) => {
    const unit = PRECALC_UNITS[spec.unit - 1];
    const chapter = chapters[spec.unit - 1];
    return {
      id: `ap-precalc-fc-${String(idx + 1).padStart(2, '0')}`,
      domainId: unit.id,
      chapterId: chapter.id,
      sectionId: chapter.sections[spec.sec].id,
      front: spec.front,
      back: spec.back,
      references: unitReferences(spec.unit),
      reviewStatus: 'source-reviewed-editorial-pass',
      reviewNote: 'Original AP Precalculus active-recall flashcard; independent subject-expert review remains pending.',
    };
  });
}

function buildMemoryAids(chapters) {
  const aids = [
    { unit: 1, idx: 1, title: 'RATES-BEND & CONJUGATE-PAIRS (Unit 1 Polynomial Anchor)', cue: 'Rising Rates -> Concave Up; Constant d2 -> Quadratic; Non-Real Roots Pair Up', explanation: 'Judge concavity from whether slopes rise or fall, spot quadratics from constant second differences `2a(dx)^2`, and pair every `a + bi` with `a - bi`.' },
    { unit: 1, idx: 2, title: 'FACTOR-CANCEL-COMPARE (Unit 1 Rational & Shift Anchor)', cue: 'Factor Before Cancel; Cancel Out -> Hole; Factor b Before Shift', explanation: 'Factor numerator and denominator fully to separate holes from vertical asymptotes, compare degrees for end asymptotes, and rewrite `f(bx - c)` as `f(b(x - c/b))`.' },
    { unit: 2, idx: 1, title: 'ADD-VS-MULT & SWAP-XY (Unit 2 Exponential & Inverse Anchor)', cue: 'Constant Diff -> Linear; Constant Ratio -> Exponential; Swap (x, y) -> Inverse', explanation: 'Additive equal steps mean arithmetic/linear, multiplicative ratios mean geometric/exponential, and functional inverses reflect across `y = x` (never `1 / f`).' },
    { unit: 2, idx: 2, title: 'BASE-CHECK-SEMILOG (Unit 2 Log & Semi-Log Anchor)', cue: 'Log Arg > 0 Always; Check Original Domains; 10^(mx+c) Unwraps Semi-Log', explanation: 'Verify original logarithm arguments stay positive to eliminate extraneous roots, and exponentiate `log10(y) = mx + c` into `y = 10^c (10^m)^x`.' },
    { unit: 3, idx: 1, title: 'RADIANS-AMP-BRANCH (Unit 3 Sinusoid & Inverse Trig Anchor)', cue: 'Radians Only; |a| >= 0; b = 2pi/P (pi/P for tan); Right Half for sin/tan, Top for cos', explanation: 'Keep amplitude non-negative, match `b = 2pi / P` (`pi / P` for tangent), and place `arcsin`/`arctan` in `[-pi/2, pi/2]` and `arccos` in `[0, pi]`.' },
    { unit: 3, idx: 2, title: 'ODD-SAME-EVEN-DOUBLE & ABS-R (Unit 3 Identities & Polar Anchor)', cue: 'Cos Flips Sign; Odd n -> n Petals, Even n -> 2n; Distance to Pole is |r|', explanation: 'Remember `cos(a + b)` uses minus, rose petal counts double only for even `n`, and check `|r|` (sign of `r` vs. change in `r`) for polar distance trends.' },
  ];

  return aids.map((aid) => {
    const unit = PRECALC_UNITS[aid.unit - 1];
    const chapter = chapters[aid.unit - 1];
    return {
      id: `ap-precalc-aid-u${aid.unit}-${aid.idx}`,
      domainId: unit.id,
      chapterId: chapter.id,
      title: aid.title,
      cue: aid.cue,
      explanation: aid.explanation,
      references: unitReferences(aid.unit),
      reviewStatus: 'source-reviewed-editorial-pass',
      reviewNote: 'Original AP Precalculus mnemonic aid; independent subject-expert review remains pending.',
    };
  });
}

function buildRoutingAndStudyPlans(chapters, items, flashcards, memoryAids, quickReference, diagrams, playbooks) {
  const topicDiagnosticRoutes = [];
  for (const unit of PRECALC_UNITS) {
    const chapter = chapters[unit.number - 1];
    unit.sectionGroups.forEach((group, secIdx) => {
      const section = chapter.sections[secIdx];
      const matchingItems = items.filter((it) => group.topics.includes(it.topicIds[0])).map((it) => it.id);
      const matchingCards = flashcards.filter((fc) => fc.sectionId === section.id).map((fc) => fc.id);
      const pairIdx = (unit.number - 1) * 2 + (secIdx < 3 ? 0 : 1);
      topicDiagnosticRoutes.push({
        id: `ap-precalc-route-u${unit.number}-s${secIdx + 1}`,
        domainId: unit.id,
        chapterId: chapter.id,
        sectionId: section.id,
        topicIds: group.topics.slice(),
        title: `Unit ${unit.number}.${secIdx + 1}: ${group.heading}`,
        recommendedItemIds: matchingItems.slice(0, 12),
        flashcardIds: matchingCards,
        quickReferenceId: quickReference[pairIdx].id,
        memoryAidId: memoryAids[pairIdx].id,
        diagramId: diagrams[pairIdx].id,
        remediationStep: `Study ${section.heading}, complete its inline check, and solve ${Math.min(12, matchingItems.length)} linked items.`,
      });
    });
  }

  const studySessionPlans = [
    ...PRECALC_UNITS.map((unit) => {
      const unitItems = items.filter((it) => it.domainId === unit.id);
      return {
        id: `ap-precalc-session-u${unit.number}`,
        title: `Unit ${unit.number} Focus: ${unit.shortLabel} Core Sprint`,
        mode: 'unit-focus',
        estimatedMinutes: 35,
        domainIds: [unit.id],
        chapterIds: [`ap-precalc-ch-${String(unit.number).padStart(2, '0')}`],
        itemIds: unitItems.slice(0, 15).map((it) => it.id),
        flashcardIds: flashcards.filter((fc) => fc.domainId === unit.id).map((fc) => fc.id),
        playbookIds: playbooks.filter((pb) => pb.domainId === unit.id).map((pb) => pb.id),
        summary: `Focused conceptual and calculation session across Unit ${unit.number} (${unit.shortLabel}).`,
      };
    }),
    {
      id: 'ap-precalc-session-mixed-01',
      title: 'Algebraic & Non-Periodic Modeling Drill (Units 1-2)',
      mode: 'mixed-review',
      estimatedMinutes: 40,
      domainIds: ['polynomial-and-rational-functions', 'exponential-and-logarithmic-functions'],
      chapterIds: ['ap-precalc-ch-01', 'ap-precalc-ch-02'],
      itemIds: items.filter((it) => it.domainId !== 'trigonometric-and-polar-functions').filter((_, i) => i % 6 === 0).slice(0, 20).map((it) => it.id),
      flashcardIds: flashcards.slice(0, 12).map((fc) => fc.id),
      playbookIds: playbooks.slice(0, 4).map((pb) => pb.id),
      summary: 'Interleaves rational discontinuities, concavity, exponential rewriting, inverses, and semi-log plots.',
    },
    {
      id: 'ap-precalc-session-mixed-02',
      title: 'Transcendental & Periodic Synthesis (Units 2-3)',
      mode: 'mixed-review',
      estimatedMinutes: 40,
      domainIds: ['exponential-and-logarithmic-functions', 'trigonometric-and-polar-functions'],
      chapterIds: ['ap-precalc-ch-02', 'ap-precalc-ch-03'],
      itemIds: items.filter((it) => it.domainId !== 'polynomial-and-rational-functions').filter((_, i) => i % 6 === 0).slice(0, 20).map((it) => it.id),
      flashcardIds: flashcards.slice(6, 18).map((fc) => fc.id),
      playbookIds: playbooks.slice(2, 6).map((pb) => pb.id),
      summary: 'Combines logarithmic solving with sinusoidal modeling, inverse trig, identities, and polar coordinates.',
    },
    {
      id: 'ap-precalc-session-mixed-03',
      title: 'Symbolic Fluency & Exact Calculation Gauntlet (MP1)',
      mode: 'quantitative-drill',
      estimatedMinutes: 45,
      domainIds: PRECALC_UNITS.map((u) => u.id),
      chapterIds: chapters.map((ch) => ch.id),
      itemIds: items.filter((it) => it.practiceId === 'MP1').slice(0, 20).map((it) => it.id),
      flashcardIds: flashcards.filter((_, i) => i % 2 === 0).map((fc) => fc.id),
      playbookIds: playbooks.map((pb) => pb.id),
      summary: 'Non-calculator style exact fluency sprint spanning binomials, logs, unit-circle values, and identities.',
    },
    {
      id: 'ap-precalc-session-mixed-04',
      title: 'Multiple Representations & Reasoning Sampler (MP2 & MP3)',
      mode: 'mixed-review',
      estimatedMinutes: 45,
      domainIds: PRECALC_UNITS.map((u) => u.id),
      chapterIds: chapters.map((ch) => ch.id),
      itemIds: items.filter((it) => it.practiceId !== 'MP1').slice(0, 20).map((it) => it.id),
      flashcardIds: flashcards.filter((_, i) => i % 2 === 1).map((fc) => fc.id),
      playbookIds: playbooks.map((pb) => pb.id),
      summary: 'Connects tables, graphs, residuals, semi-log plots, and polar radial trends across all 3 exam units.',
    },
    {
      id: 'ap-precalc-session-mixed-05',
      title: 'Full 3-Unit AP Precalculus Comprehensive Sampler',
      mode: 'comprehensive-sampler',
      estimatedMinutes: 50,
      domainIds: PRECALC_UNITS.map((u) => u.id),
      chapterIds: chapters.map((ch) => ch.id),
      itemIds: items.filter((_, i) => i % 8 === 0).slice(0, 25).map((it) => it.id),
      flashcardIds: flashcards.map((fc) => fc.id),
      playbookIds: playbooks.map((pb) => pb.id),
      summary: 'Weighted 25-item sampler spanning all 3 exam-assessed AP Precalculus units.',
    },
  ];

  const spacedReviewPlans = [
    { unit: 1, part: 'A', label: 'Unit 1A: Rates, Concavity & Polynomials', secs: [0, 1, 2] },
    { unit: 1, part: 'B', label: 'Unit 1B: Rationals, Binomial & Transformations', secs: [3, 4, 5] },
    { unit: 2, part: 'A', label: 'Unit 2A: Sequences, Exponentials & Inverses', secs: [0, 1, 2] },
    { unit: 2, part: 'B', label: 'Unit 2B: Logarithms, Equations & Semi-Log', secs: [3, 4, 5] },
    { unit: 3, part: 'A', label: 'Unit 3A: Unit Circle, Sinusoids & Inverse Trig', secs: [0, 1, 2] },
    { unit: 3, part: 'B', label: 'Unit 3B: Equations, Identities & Polar Curves', secs: [3, 4, 5] },
  ].map((p) => {
    const unit = PRECALC_UNITS[p.unit - 1];
    const chapter = chapters[p.unit - 1];
    const secIds = new Set(p.secs.map((s) => chapter.sections[s].id));
    return {
      id: `ap-precalc-spaced-u${p.unit}-${p.part.toLowerCase()}`,
      domainId: unit.id,
      chapterId: chapter.id,
      title: `Spaced Recall: ${p.label}`,
      intervalsDays: [1, 3, 7, 14, 28],
      flashcardIds: flashcards.filter((fc) => secIds.has(fc.sectionId)).map((fc) => fc.id),
      checkpointItemIds: items.filter((it) => secIds.has(it.learningSectionId)).slice(0, 6).map((it) => it.id),
    };
  });

  const unitReviewRoutes = PRECALC_UNITS.map((unit) => {
    const unitItems = items.filter((it) => it.domainId === unit.id);
    const pairStart = (unit.number - 1) * 2;
    return {
      id: `ap-precalc-unit-review-u${unit.number}`,
      domainId: unit.id,
      chapterId: `ap-precalc-ch-${String(unit.number).padStart(2, '0')}`,
      title: `Unit ${unit.number} Review Route: ${unit.shortLabel}`,
      quickReferenceId: quickReference[pairStart].id,
      memoryAidId: memoryAids[pairStart].id,
      diagramId: diagrams[pairStart].id,
      itemCount: unitItems.length,
      starterItemIds: unitItems.slice(0, 8).map((it) => it.id),
    };
  });

  const reviewLadders = [
    {
      id: 'ap-precalc-ladder-foundations',
      title: 'Step 1: Core Function Structure & Unit-Circle Fluency Ladder',
      level: 'foundational',
      itemIds: items.filter((it) => it.difficulty === 'foundational').slice(0, 25).map((it) => it.id),
      goal: 'Secure 85%+ accuracy on rates, asymptotes, sequences, basic logs, and exact special-angle values.',
    },
    {
      id: 'ap-precalc-ladder-application',
      title: 'Step 2: Modeling, Transformations & Multi-Step Equations Ladder',
      level: 'moderate',
      itemIds: items.filter((it) => it.difficulty === 'moderate').slice(0, 25).map((it) => it.id),
      goal: 'Master holes, binomial coefficients, log/exp solving, sinusoidal models, identities, and polar conversions.',
    },
    {
      id: 'ap-precalc-ladder-mastery',
      title: 'Step 3: Challenging Synthesis, Semi-Log & Polar Rate Ladder',
      level: 'challenging',
      itemIds: items.filter((it) => it.difficulty === 'challenging').slice(0, 25).map((it) => it.id),
      goal: 'Conquer complex conjugate factoring, extraneous log checks, double-angle Q2/Q3 signs, and negative-r polar trends.',
    },
  ];

  const practiceForms = [
    {
      id: 'ap-precalc-form-a',
      title: 'Pilot Practice Form A (40-Item Balanced 3-Unit Set)',
      unscoredNotice: 'Unofficial internal pilot form; does not predict or report an official AP score.',
      itemIds: items.filter((_, i) => i % 5 === 0).map((it) => it.id),
    },
    {
      id: 'ap-precalc-form-b',
      title: 'Pilot Practice Form B (40-Item Balanced 3-Unit Set)',
      unscoredNotice: 'Unofficial internal pilot form; does not predict or report an official AP score.',
      itemIds: items.filter((_, i) => i % 5 === 1).map((it) => it.id),
    },
    {
      id: 'ap-precalc-form-c',
      title: 'Pilot Practice Form C (40-Item Balanced 3-Unit Set)',
      unscoredNotice: 'Unofficial internal pilot form; does not predict or report an official AP score.',
      itemIds: items.filter((_, i) => i % 5 === 2).map((it) => it.id),
    },
  ];

  return {
    topicDiagnosticRoutes,
    studySessionPlans,
    spacedReviewPlans,
    unitReviewRoutes,
    reviewLadders,
    practiceForms,
  };
}

module.exports = {
  buildQuickReferenceCards,
  buildGlossary,
  buildMisconceptions,
  buildPrecalcWorkshops,
  buildFlashcards,
  buildMemoryAids,
  buildRoutingAndStudyPlans,
};
