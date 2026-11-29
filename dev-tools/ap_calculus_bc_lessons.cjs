#!/usr/bin/env node
'use strict';

// Native AP Calculus BC Chapters:
// 10 chapters x 3 rich contentBlocks sections = 30 sections,
// 30 zero-leakage inline knowledge checks, and 10 accessible 4-node diagrams + 10 placements.

const { CALC_BC_UNITS, unitReferences } = require('./ap_calculus_bc_blueprint.cjs');

const CALC_BC_CHAPTER_SPECS = [
  // ===================== UNIT 1: LIMITS AND CONTINUITY =====================
  {
    unit: 1,
    summary: 'Evaluate finite, algebraic, trigonometric, squeeze, and infinite limits; classify discontinuities; and justify roots with the Intermediate Value Theorem.',
    objective: 'Connect graphical, numerical, and analytical limit behavior to continuity and asymptotic structure.',
    sections: [
      {
        heading: 'Limit Definition, One-Sided Agreement, and Indeterminate Algebraic Manipulation',
        keyTerms: ['Two-Sided Limit', 'One-Sided Limit', 'Indeterminate 0/0', 'Conjugate Rationalization', 'Special Trig Limits'],
        content: 'A two-sided limit `lim_{x -> c} f(x) = L` exists if and only if both one-sided limits exist and equal the same finite number `L`, completely independent of whether `f(c)` is defined or equals `L`. When direct substitution produces the indeterminate form `0 / 0`, rewrite the expression by factoring common `(x - c)` terms, rationalizing square-root numerators or denominators with conjugates, clearing nested fractions, or applying the canonical trigonometric identities `lim_{u -> 0} sin(u) / u = 1` and `lim_{u -> 0} (1 - cos(u)) / u = 0`. Never equate a `0 / 0` expression directly to `0 / 0` in AP free-response work—write separate numerator and denominator limits first.',
        examples: [
          'Rationalizing `lim_{x -> 4} (x^2 - 16) / (sqrt(x) - 2)` factors `(x - 4)(x + 4) = (sqrt(x) - 2)(sqrt(x) + 2)(x + 4)`, canceling cleanly to `(2 + 2)(8) = 32`.',
          'Rewriting `lim_{x -> 0} sin(7x) / (3x) = (7 / 3) * lim_{x -> 0} sin(7x) / (7x)` yields `7 / 3`.',
        ],
        nonExamples: [
          'Declaring `lim_{x -> c} f(x)` does not exist solely because `f(c)` has an open hole; holes do not block finite limits.',
          'Writing `= 0 / 0` inline inside a chain of equalities on an AP FRQ, which loses linkage points.',
        ],
        misconception: 'Students frequently conflate `f(c)` with `lim_{x -> c} f(x)`; limits depend strictly on values arbitrarily close to `c`, never on the isolated point at `x = c`.',
        dataRows: [
          ['`lim_{x -> 4} (x^2 - 16) / (sqrt(x) - 2)`', 'Factors via difference of squares to `32`', 'Does not equal `0` or fail to exist'],
          ['`lim_{x -> 0} sin(7x) / (3x)`', 'Rescales argument `7x` to give `7 / 3`', 'Does not simplify to `sin(7) / 3`'],
          ['Left limit `4`, right limit `-4` at `x = 2`', 'Two-sided limit does not exist (jump)', 'Cannot average `4` and `-4` to `0`'],
        ],
        retrieval: [
          'Evaluate `lim_{x -> 4} (x^2 - 16) / (sqrt(x) - 2)` without L-Hopital Rule.',
          'State the exact condition required for a two-sided limit at `x = c` to exist.',
        ],
        transfer: 'Whenever direct substitution yields `0 / 0`, inspect for factoring, radical conjugates, or `sin(u) / u` before invoking any derivative tool.',
        check: {
          prompt: 'Which exact value equals `lim_{x -> 4} (x^2 - 16) / (sqrt(x) - 2)`?',
          choices: [
            'Positive 32',
            'Positive 16',
            'Positive 8',
            'Does not exist',
          ],
          answerIndex: 0,
          rationale: 'Factoring `x^2 - 16 = (sqrt(x) - 2)(sqrt(x) + 2)(x + 4)` cancels `(sqrt(x) - 2)`, leaving `(2 + 2)(4 + 4) = 32`.',
        },
      },
      {
        heading: 'Squeeze Theorem, Discontinuity Classification, and Pointwise Continuity',
        keyTerms: ['Squeeze Theorem', 'Removable Discontinuity', 'Jump Discontinuity', 'Infinite Discontinuity', 'Three-Part Continuity'],
        content: 'When oscillations like `x^2 sin(1 / x)` resist direct algebraic cancellation near `x = 0`, the Squeeze Theorem traps `g(x)` between lower and upper bounds `f(x) <= g(x) <= h(x)` sharing the same limit `L` (`-x^2 <= x^2 sin(1 / x) <= x^2 -> 0`). Continuity at `x = c` requires three simultaneous statements: (1) `f(c)` is defined, (2) `lim_{x -> c} f(x)` exists finitely, and (3) `lim_{x -> c} f(x) = f(c)`. Discontinuities fall into three classes: removable (finite two-sided limit exists yet mismatches or lacks `f(c)`), jump (finite one-sided limits disagree), and infinite/essential (unbounded asymptote or oscillation).',
        examples: [
          'For piecewise `f(x) = k x^2 - 3` (`x <= 2`) and `2x + 5` (`x > 2`), matching left and right limits sets `4k - 3 = 9`, forcing `k = 3`.',
          'Because `-1 <= cos(1 / x^2) <= 1`, multiplying by `x^4 >= 0` squeezes `lim_{x -> 0} x^4 cos(1 / x^2) = 0`.',
        ],
        nonExamples: [
          'Claiming `f` is continuous at `x = c` after verifying only `lim_{x -> c^-} f(x) = lim_{x -> c^+} f(x)` without confirming equality with `f(c)`.',
          'Calling a jump discontinuity removable; no single point redefinition can bridge unequal left and right limits.',
        ],
        misconception: 'Checking only one-sided limits without explicitly writing `= f(c)` fails the formal three-part AP continuity justification.',
        dataRows: [
          ['`k x^2 - 3` (`x <= 2`) and `2x + 5` (`x > 2`)', 'Continuity at `x = 2` forces `4k - 3 = 9 -> k = 3`', 'Cannot set `k = 2` without checking `x = 2`'],
          ['`-x^2 <= x^2 sin(1 / x) <= x^2`', 'Squeeze Theorem proves limit at `0` equals `0`', 'Cannot split into `0 * lim sin(1 / x)`'],
          ['Finite limit `7` exists while `f(2) = 1`', 'Removable discontinuity at `x = 2`', 'Not a jump or vertical asymptote'],
        ],
        retrieval: [
          'State all three parts of the formal definition of continuity at `x = c`.',
          'Explain why `lim_{x -> 0} x^2 sin(1 / x)` cannot be evaluated by the product rule of limits.',
        ],
        transfer: 'To solve piecewise continuity parameter problems, equate left limit, right limit, and function value explicitly at every boundary point.',
        check: {
          prompt: 'For piecewise `f(x) = k x^2 - 3` when `x <= 2` and `2x + 5` when `x > 2`, what value of `k` makes `f` continuous at `x = 2`?',
          choices: [
            'Constant k = 3',
            'Constant k = 2',
            'Constant k = 4',
            'Constant k = 1.5',
          ],
          answerIndex: 0,
          rationale: 'Continuity at `x = 2` requires left limit `4k - 3` to equal right limit `2(2) + 5 = 9`, solving `4k = 12` to `k = 3`.',
        },
      },
      {
        heading: 'Asymptotic Limits at Infinity and Intermediate Value Theorem (IVT)',
        keyTerms: ['Horizontal Asymptote', 'Vertical Asymptote', 'Radical Sign at -inf', 'Intermediate Value Theorem', 'Closed Interval Continuity'],
        content: 'Vertical asymptotes occur where one-sided limits diverge to `+infinity` or `-infinity` (typically nonzero numerator over zero denominator). Horizontal asymptotes correspond to finite limits as `x -> +infinity` or `x -> -infinity`; watch radical expressions carefully because `sqrt(x^2) = |x| = -x` whenever `x < 0`! Thus `(3x + 5) / sqrt(4x^2 + 9)` has TWO distinct horizontal asymptotes: `+3 / 2` as `x -> +infinity` and `-3 / 2` as `x -> -infinity`. The Intermediate Value Theorem (IVT) guarantees that if `f` is CONTINUOUS on closed `[a, b]` and target `W` lies strictly between `f(a)` and `f(b)`, then at least one `c` in `(a, b)` satisfies `f(c) = W`.',
        examples: [
          'As `x -> -infinity`, dividing `(3x + 5) / sqrt(4x^2 + 9)` by `-x = sqrt(x^2)` gives `(-3 - 5 / x) / sqrt(4 + 9 / x^2) -> -3 / 2`.',
          'If continuous `g` satisfies `g(1) = -2` and `g(5) = 6`, IVT guarantees at least one `c` in `(1, 5)` with `g(c) = 3` (since `-2 < 3 < 6`).',
        ],
        nonExamples: [
          'Replacing `sqrt(x^2)` with `+x` as `x -> -infinity`, which drops the minus sign and misses the second horizontal asymptote.',
          'Invoking IVT on `[a, b]` without stating that `f` is continuous on the closed interval `[a, b]`.',
        ],
        misconception: 'Assuming every function has at most one horizontal asymptote fails immediately on functions containing `sqrt(x^2)`, `e^x`, or `arctan(x)`.',
        dataRows: [
          ['`lim_{x -> -inf} (3x + 5) / sqrt(4x^2 + 9)`', 'Uses `sqrt(x^2) = -x` for `x < 0` -> `-3 / 2`', 'Does not equal `+3 / 2` on the left tail'],
          ['`f` continuous on `[1, 5]`, `f(1) = -2, f(5) = 6`', 'IVT guarantees `f(c) = 0` for some `c` in `(1, 5)`', 'Does not guarantee a unique root'],
          ['`f(x) = 1 / x` on `[-1, 1]`', 'IVT does NOT apply (discontinuous at `x = 0`)', 'Sign change alone is insufficient'],
        ],
        retrieval: [
          'Find BOTH horizontal asymptotes of `y = (3x + 5) / sqrt(4x^2 + 9)`.',
          'Why does `f(x) = 1 / x` fail to satisfy IVT on `[-1, 1]` even though `f(-1) < 0 < f(1)`?',
        ],
        transfer: 'Whenever `x -> -infinity` hits `sqrt(a x^2 + b)`, immediately write `sqrt(x^2) = -x` so sign mistakes never happen.',
        check: {
          prompt: 'What is the exact value of `lim_{x -> -inf} (3x + 5) / sqrt(4x^2 + 9)`?',
          choices: [
            'Negative 3/2',
            'Positive 3/2',
            'Zero (0)',
            'Negative infinity',
          ],
          answerIndex: 0,
          rationale: 'For `x < 0`, `sqrt(4x^2 + 9) = |x| sqrt(4 + 9/x^2) = -x sqrt(4 + 9/x^2)`, so dividing numerator and denominator by `x` yields `3 / (-2) = -3 / 2`.',
        },
      },
    ],
  },

  // ===================== UNIT 2: DIFFERENTIATION FUNDAMENTALS =====================
  {
    unit: 2,
    summary: 'Connect limit definitions of derivatives to differentiability, power/transcendental derivatives, product/quotient rules, and all six trig derivatives.',
    objective: 'Compute elementary derivatives fluently and recognize difference-quotient limits as instantaneous slopes.',
    sections: [
      {
        heading: 'Derivative Limit Definitions, Numerical Estimation, and Differentiability vs. Continuity',
        keyTerms: ['Difference Quotient', 'Alternate Limit Form', 'Symmetric Difference', 'Differentiability', 'Corner / Cusp / Vertical Tangent'],
        content: 'The derivative `f-prime(a)` is defined equivalently by `lim_{h -> 0} (f(a + h) - f(a)) / h` or `lim_{x -> a} (f(x) - f(a)) / (x - a)`. Recognizing these patterns instantly avoids painful algebra (for instance, `lim_{h -> 0} ((2 + h)^4 - 16) / h` is simply `d/dx[x^4]` at `x = 2`, which equals `32`). Differentiability at `x = a` ALWAYS implies continuity at `x = a`, whereas continuity does NOT imply differentiability: sharp corners (`|x|`), cusps (`x^(2/3)`), and vertical tangents (`x^(1/3)`) are continuous yet non-differentiable. From discrete tables, approximate `f-prime(c)` using the secant slope across the tightest interval straddling `c`.',
        examples: [
          '`lim_{h -> 0} ((2 + h)^4 - 16) / h = 4(2)^3 = 32` by recognizing `f(x) = x^4` at `a = 2`.',
          'At `x = 0`, `f(x) = |x|` is continuous (`lim = 0 = f(0)`) yet non-differentiable because left slope `-1` disagrees with right slope `+1`.',
        ],
        nonExamples: [
          'Claiming every continuous function is differentiable everywhere; corners, cusps, and vertical tangents refute this.',
          'Expanding `(2 + h)^4` manually when recognizing `f-prime(2)` solves the limit in two seconds.',
        ],
        misconception: 'Students frequently reverse the implication and claim continuity implies differentiability; the true arrow runs ONLY from differentiability to continuity.',
        dataRows: [
          ['`lim_{h -> 0} ((2 + h)^4 - 16) / h`', 'Equals `f-prime(2)` for `x^4`, giving `32`', 'Do not plug `h = 0` directly (`0/0`)'],
          ['`f(x) = |x - 3|` at `x = 3`', 'Continuous, not differentiable (corner)', 'Left derivative `-1 != +1` right derivative'],
          ['Differentiable at `x = c`', 'Guarantees continuous at `x = c`', 'Converse is FALSE in general'],
        ],
        retrieval: [
          'Identify `f(x)` and `a` to evaluate `lim_{x -> pi/4} (tan(x) - 1) / (x - pi/4)`.',
          'Give three distinct geometric features where a function is continuous yet fails to be differentiable.',
        ],
        transfer: 'Spot `(f(a + h) - f(a)) / h` or `(f(x) - f(a)) / (x - a)` immediately on no-calculator MCQs—they are hidden derivative evaluations.',
        check: {
          prompt: 'Which exact value equals `lim_{h -> 0} ((2 + h)^4 - 16) / h`?',
          choices: [
            'Exact value 32',
            'Positive value 16',
            'Exact value 64',
            'Exact value 8',
          ],
          answerIndex: 0,
          rationale: 'This limit is the definition of `f-prime(2)` for `f(x) = x^4`; applying the power rule gives `4x^3` evaluated at `x = 2`, yielding `4(8) = 32`.',
        },
      },
      {
        heading: 'Power, Sum, Exponential, Logarithmic, and Sine/Cosine Differentiation Rules',
        keyTerms: ['Power Rule', 'Natural Exponential e^x', 'Natural Log ln(x)', 'Negative/Fractional Exponents', 'Linearity'],
        content: 'Differentiation is linear: `d/dx[c f(x) +- g(x)] = c f-prime(x) +- g-prime(x)`. Rewrite radicals and reciprocals as rational or negative powers BEFORE applying the power rule `d/dx[x^n] = n x^(n - 1)` (for example, `3 / x^2 = 3 x^(-2) -> -6 x^(-3)`). Core transcendental derivatives must be automatic: `d/dx[e^x] = e^x`, `d/dx[a^x] = a^x ln(a)`, `d/dx[ln(x)] = 1 / x`, `d/dx[sin(x)] = cos(x)`, and `d/dx[cos(x)] = -sin(x)`. Watch the minus sign on every co-function derivative (`cos`, `cot`, `csc` all carry negative signs), and never confuse a constant exponential such as `e^3` with a variable function `e^x` when evaluating slopes.',
        examples: [
          'For `f(x) = 4 sqrt(x) - 5 / x + 3 e^x`, rewriting as `4 x^(1/2) - 5 x^(-1) + 3 e^x` yields `f-prime(x) = 2 x^(-1/2) + 5 x^(-2) + 3 e^x`.',
          'For `g(x) = 2^x + 3 ln(x)`, `g-prime(x) = 2^x ln(2) + 3 / x`.',
        ],
        nonExamples: [
          'Differentiating `e^3` as `3 e^2` or `e^3`; `e^3` is a constant whose derivative is `0`!',
          'Applying the power rule to `2^x` as `x * 2^(x - 1)`; variable exponents require `a^x ln(a)`.',
        ],
        misconception: 'Treating constants like `pi^2` or `e^4` as variable powers—or differentiating `2^x` with the power rule—causes avoidable errors.',
        dataRows: [
          ['`d/dx[5 / x^2]`', 'Rewrite `5 x^(-2)` -> `-10 / x^3`', 'Do not write `5 / (2x)`'],
          ['`d/dx[2^x]`', 'Exponential rule gives `2^x ln(2)`', 'Never apply power rule `x * 2^(x-1)`'],
          ['`d/dx[pi^3 + e^2]`', 'Constant expression -> derivative is `0`', 'Neither `pi` nor `e` is a variable'],
        ],
        retrieval: [
          'State the derivative of `a^x` for any positive base `a != 1` and verify when `a = e`.',
          'Differentiate `f(x) = 6 / sqrt(x) - 4 cos(x) + e^5` cleanly.',
        ],
        transfer: 'Before differentiating any algebraic term, simplify fractions and radicals into `c x^p` power form whenever possible.',
        check: {
          prompt: 'What is the derivative of `f(x) = 3^x - 4 cos(x) + e^2` with respect to `x`?',
          choices: [
            '3^x ln(3) + 4 sin(x)',
            'x * 3^(x - 1) + 4 sin(x)',
            '3^x ln(3) - 4 sin(x) + 2e',
            '3^x + 4 sin(x) + e^2',
          ],
          answerIndex: 0,
          rationale: 'Differentiating term by term gives `3^x ln(3)`, `-4(-sin(x)) = +4 sin(x)`, and `0` for the constant `e^2`.',
        },
      },
      {
        heading: 'Product Rule, Quotient Rule, and All Six Trigonometric Derivatives',
        keyTerms: ['Product Rule', 'Quotient Rule', 'sec^2(x)', 'sec(x)tan(x)', 'Co-Function Negatives'],
        content: 'Never distribute derivatives across products or quotients! Use the Product Rule `(f g)-prime = f-prime g + f g-prime` and Quotient Rule `(f / g)-prime = (f-prime g - f g-prime) / g^2` (notice the order in the numerator matters because of subtraction). Combining the Quotient Rule with `sin` and `cos` establishes the remaining four trig derivatives: `d/dx[tan(x)] = sec^2(x)`, `d/dx[sec(x)] = sec(x) tan(x)`, `d/dx[cot(x)] = -csc^2(x)`, and `d/dx[csc(x)] = -csc(x) cot(x)`. On table-based AP questions, plug tabular values directly into `(f g)-prime(c)` or `(f / g)-prime(c)` without inventing formulas.',
        examples: [
          'For `q(x) = (x^2 + 1) / (x - 3)`, `q-prime(2) = (2(2)(2 - 3) - (4 + 1)(1)) / (2 - 3)^2 = (-4 - 5) / 1 = -9`.',
          'For `p(x) = x^2 tan(x)`, `p-prime(x) = 2x tan(x) + x^2 sec^2(x)`.',
        ],
        nonExamples: [
          'Writing `(f g)-prime = f-prime * g-prime` or reversing the Quotient Rule numerator to `f g-prime - f-prime g`.',
          'Forgetting the negative sign on `d/dx[cot(x)] = -csc^2(x)` or `d/dx[csc(x)] = -csc(x) cot(x)`.',
        ],
        misconception: 'Reversing the subtraction order in the Quotient Rule flips the sign of every computed slope.',
        dataRows: [
          ['`q(x) = (x^2 + 1) / (x - 3)` at `x = 2`', 'Quotient rule gives `(-4 - 5) / 1 = -9`', 'Reversing numerator gives wrong `+9`'],
          ['`d/dx[sec(x)]` and `d/dx[tan(x)]`', '`sec(x) tan(x)` and `sec^2(x)`', 'Both are positive (non-co-functions)'],
          ['`d/dx[csc(x)]` and `d/dx[cot(x)]`', '`-csc(x) cot(x)` and `-csc^2(x)`', 'Both carry mandatory negative signs'],
        ],
        retrieval: [
          'Evaluate `d/dx[(x^2 + 1) / (x - 3)]` at `x = 2` using the Quotient Rule.',
          'Derive `d/dx[tan(x)] = sec^2(x)` from `sin(x) / cos(x)` using the Quotient Rule.',
        ],
        transfer: 'Remember "low d-high minus high d-low, square the bottom and away we go" and verify that all three co-function derivatives carry minus signs.',
        check: {
          prompt: 'What is the exact value of `f-prime(2)` for `f(x) = (x^2 + 1) / (x - 3)`?',
          choices: [
            'Negative 9',
            'Positive slope 9',
            'Negative 1',
            'Positive 4',
          ],
          answerIndex: 0,
          rationale: 'By the Quotient Rule, `f-prime(2) = (2(2)(2 - 3) - (2^2 + 1)(1)) / (2 - 3)^2 = (-4 - 5) / 1 = -9`.',
        },
      },
    ],
  },

  // ===================== UNIT 3: CHAIN, IMPLICIT, AND INVERSE DIFFERENTIATION =====================
  {
    unit: 3,
    summary: 'Differentiate nested composites with the Chain Rule, implicit curves, inverse functions, inverse trig expressions, and higher-order derivatives.',
    objective: 'Master multi-layer differentiation techniques essential for AP Calculus BC parametric, differential-equation, and Taylor-series work.',
    sections: [
      {
        heading: 'The Chain Rule and Implicit Differentiation',
        keyTerms: ['Chain Rule', 'Nested Composition', 'Implicit Differentiation', 'dy/dx Factor', 'Tangent to Implicit Curve'],
        content: 'The Chain Rule differentiates nested compositions from outside in: `d/dx[f(g(x))] = f-prime(g(x)) * g-prime(x)`, extending cleanly to three or more layers (`d/dx[ln(sec(3x))] = (1 / sec(3x)) * sec(3x) tan(3x) * 3 = 3 tan(3x)`). When `y` is defined implicitly as a function of `x` (such as `x^3 + y^3 = 9 x y`), differentiate BOTH sides with respect to `x`, attaching a `dy/dx` Chain Rule factor to every `y`-term (and applying Product Rule to mixed `x y` terms!), then group every term carrying `dy/dx` on one side, factor `dy/dx` out cleanly, and divide to isolate the exact implicit slope formula at any smooth point on the relation.',
        examples: [
          'For `x^3 + y^3 = 9xy`: `3x^2 + 3y^2 (dy/dx) = 9y + 9x (dy/dx)`, yielding `dy/dx = (9y - 3x^2) / (3y^2 - 9x)`; at `(2, 4)`, `dy/dx = 24 / 30 = 4 / 5`.',
          'For `h(x) = ln(sec(3x))`, `h-prime(x) = 3 tan(3x)`, so `h-prime(pi / 12) = 3 tan(pi / 4) = 3`.',
        ],
        nonExamples: [
          'Differentiating `y^3` with respect to `x` as `3y^2` without multiplying by `dy/dx`.',
          'Forgetting the Product Rule on `9 x y` (`9y + 9x dy/dx`, not `9 dy/dx`).',
        ],
        misconception: 'Omitting the inner derivative on nested trig/exponential functions or omitting `dy/dx` on `y`-terms is the #1 algebraic slip in Unit 3.',
        dataRows: [
          ['`d/dx[ln(sec(3x))]` at `x = pi / 12`', 'Simplifies to `3 tan(3x)` -> `3`', 'Do not drop inner factor `3`'],
          ['`x^3 + y^3 = 9xy` at `(2, 4)`', '`dy/dx = (9y - 3x^2) / (3y^2 - 9x) = 4 / 5`', 'Must apply Product Rule to `9xy`'],
          ['Horizontal vs. vertical tangent on implicit curve', 'Horizontal: numerator `= 0`; vertical: denom `= 0`', 'Verify the point actually lies on the curve'],
        ],
        retrieval: [
          'Find `dy/dx` at `(2, 4)` on the curve `x^3 + y^3 = 9xy`.',
          'Differentiate `f(x) = sin^3(2x^2 + 1)` cleanly through all three nested layers.',
        ],
        transfer: 'Whenever differentiating an implicit equation at a GIVEN numerical point `(x0, y0)`, plug in `x0` and `y0` right after differentiating to solve for `dy/dx` faster.',
        check: {
          prompt: 'For the implicit curve `x^3 + y^3 = 9xy`, what is the slope `dy/dx` at the point `(2, 4)`?',
          choices: [
            'Positive slope 4/5',
            'Positive slope 5/4',
            'Negative slope -4/5',
            'Positive slope 2/3',
          ],
          answerIndex: 0,
          rationale: 'Differentiating gives `3x^2 + 3y^2 y-prime = 9y + 9x y-prime`; substituting `(2, 4)` yields `12 + 48 y-prime = 36 + 18 y-prime`, so `30 y-prime = 24` and `y-prime = 4 / 5`.',
        },
      },
      {
        heading: 'Derivatives of Inverse Functions and Inverse Trigonometric Functions',
        keyTerms: ['Inverse Derivative Rule', 'Reciprocal Slope', 'd/dx[arcsin(x)]', 'd/dx[arctan(x)]', 'd/dx[arcsec(x)]'],
        content: 'If `g = f^(-1)` is differentiable at `b` where `f(a) = b` and `f-prime(a) != 0`, differentiating `f(g(x)) = x` via the Chain Rule gives `g-prime(b) = 1 / f-prime(g(b)) = 1 / f-prime(a)`. Crucially, evaluate `f-prime` at the INPUT `a = f^(-1)(b)`, NOT at `b`! Applying this method to restricted trig functions produces the essential AP Calculus BC inverse-trig derivatives (which double as crucial antiderivatives in Unit 6!): `d/dx[arcsin(u)] = u-prime / sqrt(1 - u^2)`, `d/dx[arccos(u)] = -u-prime / sqrt(1 - u^2)`, and `d/dx[arctan(u)] = u-prime / (1 + u^2)`.',
        examples: [
          'For `f(x) = x^3 + 2x - 1`, `f(2) = 11` and `f-prime(2) = 3(4) + 2 = 14`, so `(f^(-1))-prime(11) = 1 / 14`.',
          'For `y = arctan(2x)`, `dy/dx = 2 / (1 + 4x^2)`; at `x = 1 / 2`, `dy/dx = 2 / (1 + 1) = 1`.',
        ],
        nonExamples: [
          'Computing `(f^(-1))-prime(11)` as `1 / f-prime(11)` instead of `1 / f-prime(2)`.',
          'Writing `d/dx[arctan(2x)] = 1 / (1 + 2x^2)` by forgetting to square `2` (`(2x)^2 = 4x^2`) and forgetting chain factor `2`.',
        ],
        misconception: 'Plugging `b` directly into `1 / f-prime(b)` instead of first solving `f(a) = b` for `a` is the single most common inverse-derivative trap.',
        dataRows: [
          ['`f(x) = x^3 + 2x - 1`, find `(f^(-1))-prime(11)`', 'Solve `f(2) = 11`, then `1 / f-prime(2) = 1 / 14`', 'Do NOT compute `1 / f-prime(11)`'],
          ['`d/dx[arctan(2x)]` at `x = 1 / 2`', '`2 / (1 + 4x^2)` evaluates to `1`', 'Square entire `2x` to `4x^2`'],
          ['`d/dx[arcsin(3x)]`', '`3 / sqrt(1 - 9x^2)`', 'Do not omit the radical or chain factor `3`'],
        ],
        retrieval: [
          'Compute `(f^(-1))-prime(11)` for `f(x) = x^3 + 2x - 1` without solving for `f^(-1)(x)`.',
          'Differentiate `arctan(2x)` and `arcsin(x^2)` using the Chain Rule.',
        ],
        transfer: 'Always start inverse-derivative problems with a two-column swap: `f(a) = b` <-> `g(b) = a`, then write `g-prime(b) = 1 / f-prime(a)`.',
        check: {
          prompt: 'Given the strictly increasing function `f(x) = x^3 + 2x - 1` with `f(2) = 11`, what is the exact value of `(f^(-1))-prime(11)`?',
          choices: [
            'Reciprocal 1/14',
            'Reciprocal 1/365',
            'Slope 14',
            'Reciprocal 1/11',
          ],
          answerIndex: 0,
          rationale: 'Since `f(2) = 11`, `f^(-1)(11) = 2`; using `f-prime(x) = 3x^2 + 2`, we get `f-prime(2) = 14`, so `(f^(-1))-prime(11) = 1 / 14`.',
        },
      },
      {
        heading: 'Logarithmic Differentiation, Procedure Selection, and Higher-Order Derivatives',
        keyTerms: ['Logarithmic Differentiation', 'Second Implicit Derivative', 'Higher-Order Pattern', 'Factorial Derivatives', 'Technique Selection'],
        content: 'Choosing the cleanest differentiation path saves minutes: simplify algebraic products/quotients first when possible, use logarithmic differentiation (`ln y = ...`) for variable-base/variable-exponent forms like `y = x^x` (`dy/dx = x^x (ln x + 1)`), and track higher-order derivative patterns (`d^n/dx^n[e^(kx)] = k^n e^(kx)` and 4-cycle trig derivatives—vital for BC Taylor polynomials!). When computing an implicit second derivative `d^2y/dx^2`, differentiate `dy/dx` using the Quotient/Chain Rule AND substitute the known expression for `dy/dx` back in so `d^2y/dx^2` depends strictly on `x` and `y`, enabling immediate evaluation of concavity at any point along an implicit curve without ever solving explicitly for `y(x)`.',
        examples: [
          'For `y = x^x` (`x > 0`), `ln y = x ln x -> y-prime / y = ln x + 1 -> y-prime = x^x (ln x + 1)`.',
          'For `x^2 + y^2 = 25`, `dy/dx = -x / y`, so `d^2y/dx^2 = -(y - x(-x/y)) / y^2 = -(x^2 + y^2) / y^3 = -25 / y^3`.',
        ],
        nonExamples: [
          'Differentiating `x^x` as `x * x^(x - 1) = x^x` (treating exponent as constant) or `x^x ln(x)` (treating base as constant).',
          'Leaving an unsubstituted `dy/dx` inside an implicit `d^2y/dx^2` answer.',
        ],
        misconception: 'Applying either the power rule or exponential rule alone to `x^x` misses half the derivative; logarithmic differentiation captures both simultaneously.',
        dataRows: [
          ['`y = x^x` (`x > 0`)', 'Logarithmic diff yields `x^x (ln x + 1)`', 'Neither `x^x` nor `x^x ln x` alone is valid'],
          ['`x^2 + y^2 = 25` -> `d^2y/dx^2`', 'Substitute `y-prime = -x/y` to get `-25 / y^3`', 'Do not leave `dy/dx` unsubstituted'],
          ['`f(x) = sin(2x)` -> `f^(4)(x)`', '4-cycle gives `+16 sin(2x)`', 'Each step multiplies by chain factor `2`'],
        ],
        retrieval: [
          'Use logarithmic differentiation to find `dy/dx` for `y = x^(sin x)`.',
          'Compute `d^2y/dx^2` in terms of `x` and `y` for the circle `x^2 + y^2 = 25`.',
        ],
        transfer: 'Whenever BOTH base and exponent contain `x`, immediately take `ln` of both sides before differentiating.',
        check: {
          prompt: 'Using logarithmic differentiation on `y = x^x` (`x > 0`), what is `dy/dx`?',
          choices: [
            'Product x^x (ln(x) + 1)',
            'Power form x * x^(x - 1)',
            'Log product x^x ln(x)',
            'Quotient x^x / (x + 1)',
          ],
          answerIndex: 0,
          rationale: 'Taking logarithms gives `ln(y) = x ln(x)`; differentiating yields `y-prime / y = ln(x) + x(1/x) = ln(x) + 1`, so `dy/dx = x^x (ln(x) + 1)`.',
        },
      },
    ],
  },

  // ===================== UNIT 4: CONTEXTUAL APPLICATIONS OF DIFFERENTIATION =====================
  {
    unit: 4,
    summary: 'Interpret contextual rates with units, analyze rectilinear motion, solve related-rates systems, apply local linearity, and justify L-Hopital Rule.',
    objective: 'Connect derivatives to real-world rates, motion dynamics, tangent approximations, and indeterminate limits.',
    sections: [
      {
        heading: 'Contextual Rate Interpretation and Straight-Line (Rectilinear) Motion',
        keyTerms: ['Contextual Units', 'Velocity v(t)', 'Acceleration a(t)', 'Speed |v(t)|', 'Speeding Up vs. Slowing Down'],
        content: 'Every contextual derivative `f-prime(a) = k` must state three elements: WHAT quantity is changing, WHETHER it is increasing or decreasing (sign of `k`), and AT WHAT INSTANT (`t = a`) with exact output-per-input units. In 1D rectilinear motion along a line, velocity is `v(t) = x-prime(t)`, acceleration is `a(t) = v-prime(t) = x-double-prime(t)`, and speed is `|v(t)|`. A particle is SPEEDING UP when `v(t)` and `a(t)` share the SAME sign (both positive or both negative) and SLOWING DOWN when `v(t)` and `a(t)` have OPPOSITE signs, because the derivative of `|v(t)|` takes the exact sign of the product `v(t) * a(t)` whenever velocity is nonzero.',
        examples: [
          'If `v(3) = -4 m/s` and `a(3) = -2 m/s^2`, both are negative, so the particle is moving left and SPEEDING UP.',
          'If `W-prime(5) = -1.8` liters/min, at `t = 5` minutes the tank water volume is decreasing at a rate of `1.8` liters per minute.',
        ],
        nonExamples: [
          'Claiming a particle is slowing down whenever `a(t) < 0`; if `v(t) < 0` too, negative acceleration pushes speed higher in the negative direction.',
          'Reporting units of `W-prime(t)` as liters instead of liters per minute.',
        ],
        misconception: 'Equating negative acceleration with slowing down ignores the direction of velocity; speed changes according to the product `v(t) * a(t)`.',
        dataRows: [
          ['`v(3) = -4`, `a(3) = -2`', 'Same sign -> particle is SPEEDING UP', 'Negative `a(3)` does NOT mean slowing down'],
          ['`v(3) = -4`, `a(3) = +2`', 'Opposite signs -> particle is SLOWING DOWN', 'Velocity rises toward zero, shrinking `|v|`'],
          ['`W-prime(5) = -1.8 L/min`', 'Volume decreases at `1.8 L/min` at `t = 5`', 'Avoid double-negative "decreasing at `-1.8`"'],
        ],
        retrieval: [
          'Explain mathematically why `d/dt[|v(t)|] > 0` precisely when `v(t)` and `a(t)` share the same sign.',
          'Write a complete AP-style interpretation sentence for `P-prime(10) = 24` where `P(t)` is bacteria count and `t` is hours.',
        ],
        transfer: 'Always check BOTH `v(t)` and `a(t)` signs before answering any speed question—and carry compound units (`output / input`) on every contextual rate.',
        check: {
          prompt: 'At `t = 3` seconds, a particle moving along the x-axis has velocity `v(3) = -4 m/s` and acceleration `a(3) = -2 m/s^2`. How is its speed changing at `t = 3`?',
          choices: [
            'Increasing because velocity and acceleration share signs',
            'Decreasing because negative acceleration slows speed down',
            'Constant because both velocity and acceleration exist',
            'Zero because velocity is moving toward the left',
          ],
          answerIndex: 0,
          rationale: 'Because `v(3) < 0` and `a(3) < 0` have the same sign, the velocity becomes more negative and its magnitude `|v(t)|` (speed) is increasing.',
        },
      },
      {
        heading: 'Related Rates Equations and Implicit Time Differentiation',
        keyTerms: ['Related Rates', 'Chain Rule in Time t', 'Geometric Constraint', 'Instantaneous Substitution', 'Similar Triangles'],
        content: 'Related-rates problems connect two or more time-varying quantities through a geometric or physical equation (Pythagorean theorem, similar triangles, cone/sphere volume, trigonometry). Follow a strict four-step discipline: (1) write the general relation valid at ALL times `t` (eliminating extra variables via constraints such as `r = h / 2` in a cone), (2) differentiate BOTH sides implicitly with respect to `t`, (3) ONLY THEN substitute the frozen snapshot measurements at the target instant, and (4) solve for the unknown rate with signed units, explicitly verifying whether increasing or decreasing physical dimensions require positive or negative derivative signs throughout the computation.',
        examples: [
          'In a conical tank with `r = h / 2`, `V = (pi/3) r^2 h = (pi/12) h^3`, so `dV/dt = (pi/4) h^2 (dh/dt)`; with `dV/dt = 6` and `h = 4`, `dh/dt = 6 / (4 pi) = 3 / (2 pi)`.',
          'For a `13 ft` ladder sliding down a wall (`x^2 + y^2 = 169`), `2x dx/dt + 2y dy/dt = 0`; when `x = 5, y = 12, dx/dt = 2`, `dy/dt = -5 / 6 ft/s`.',
        ],
        nonExamples: [
          'Plugging `h = 4` into `V = (pi/12) h^3` BEFORE differentiating with respect to `t` (producing `dV/dt = 0`).',
          'Forgetting to attach a negative sign to a decreasing quantity such as draining volume or falling ladder height.',
        ],
        misconception: 'Substituting snapshot numerical values too early freezes a changing variable into a constant and wipes out its time derivative.',
        dataRows: [
          ['Cone `r = h / 2`, `dV/dt = 6`, `h = 4`', '`V = (pi/12) h^3` -> `dh/dt = 3 / (2 pi)`', 'Eliminate `r` BEFORE differentiating'],
          ['Sliding ladder `x^2 + y^2 = L^2`', '`x dx/dt + y dy/dt = 0` (`dL/dt = 0`)', 'Do not substitute `x = 5` before differentiating'],
          ['Draining tank at `4 L/min`', 'Encode as `dV/dt = -4` (negative)', 'Dropping the minus sign flips answer sign'],
        ],
        retrieval: [
          'Solve for `dh/dt` when water fills a cone (`r = h / 2`) at `6 m^3/min` at height `h = 4 m`.',
          'Why can the constant ladder length `L = 13` be substituted before differentiating while `x = 5` cannot?',
        ],
        transfer: 'Label every given number as "ALWAYS constant" (substitute before `d/dt`) or "AT THIS INSTANT" (substitute strictly AFTER `d/dt`).',
        check: {
          prompt: 'Water pours at `6 m^3/min` into an inverted conical tank whose radius always equals half its height (`r = h / 2`). How fast is height `h` rising when `h = 4 m`?',
          choices: [
            'Exact rate 3 / (2 pi) m/min',
            'Exact rate 3 / (8 pi) m per min',
            'Exact rate 6 / pi m/min',
            'Exact rate 3 / (4 pi) m/min',
          ],
          answerIndex: 0,
          rationale: 'Substituting `r = h / 2` gives `V = (pi / 12) h^3`, so `dV/dt = (pi / 4) h^2 (dh/dt)`; plugging `dV/dt = 6` and `h = 4` yields `6 = 4 pi (dh/dt)` -> `dh/dt = 3 / (2 pi)`.',
        },
      },
      {
        heading: 'Local Linearity (Tangent Approximation) and L-Hopital Rule for Indeterminate Forms',
        keyTerms: ['Tangent Line Approximation', 'Overestimate vs. Underestimate', 'L-Hopital Rule', 'Separate Limit Check', 'Logarithmic Indeterminate 1^inf'],
        content: 'Near `x = a`, the tangent line `L(x) = f(a) + f-prime(a)(x - a)` approximates `f(x)`. Concavity immediately determines error sign: if `f-double-prime > 0` (concave UP), the tangent sits BELOW the curve (UNDERESTIMATE); if `f-double-prime < 0` (concave DOWN), the tangent sits ABOVE the curve (OVERESTIMATE). L-Hopital Rule evaluates `0 / 0` or `+-inf / +-inf` limits via `lim f(x) / g(x) = lim f-prime(x) / g-prime(x)`—ALWAYS verify numerator and denominator limits separately first! Exponential indeterminate forms (`1^inf`, `0^0`, `inf^0`) convert cleanly via `y = f^g -> ln y = g ln f` before applying L-Hopital Rule.',
        examples: [
          'Using `L(x) = 4 + (1/8)(x - 16)` for `sqrt(x)`, `sqrt(16.4) ~ 4.05`, which OVERESTIMATES because `d^2/dx^2[sqrt(x)] < 0` (concave down).',
          'For `lim_{x -> 0} (e^(2x) - 1 - 2x) / x^2` (`0/0`), two L-Hopital steps give `lim (2e^(2x) - 2) / (2x) = lim 4e^(2x) / 2 = 2`.',
        ],
        nonExamples: [
          'Applying L-Hopital Rule to `lim_{x -> 0} cos(x) / (x + 1)` which is `1 / 1 = 1` (NOT indeterminate `0/0`!).',
          'Differentiating `f / g` with the Quotient Rule inside L-Hopital Rule instead of differentiating numerator and denominator independently.',
        ],
        misconception: 'Applying L-Hopital Rule without verifying `0 / 0` or `inf / inf` produces completely false numbers on non-indeterminate quotients.',
        dataRows: [
          ['`sqrt(16.4)` via tangent at `x = 16`', '`L(16.4) = 4.05`, OVERESTIMATE (`f-double-prime < 0`)', 'Concave down -> tangent sits above curve'],
          ['`lim_{x -> 0} (e^(2x) - 1 - 2x) / x^2`', 'Two L-Hopital passes (`0/0` twice) -> `2`', 'Verify `0/0` before each separate pass'],
          ['`lim_{x -> inf} (1 + 3/x)^(2x)` (`1^inf`)', 'Take `ln` -> `lim 2x ln(1 + 3/x) = 6` -> `e^6`', 'Do not assume `1^inf` equals `1`'],
        ],
        retrieval: [
          'Use `ln(y)` and L-Hopital Rule to prove `lim_{x -> +inf} (1 + 3 / x)^(2x) = e^6`.',
          'Why does a tangent-line estimate underestimate a concave-up function?',
        ],
        transfer: 'Before applying L-Hopital on any FRQ, explicitly write two separate lines: `lim num = 0` and `lim den = 0`, never `= 0/0`.',
        check: {
          prompt: 'Evaluate `lim_{x -> +inf} (1 + 3 / x)^(2x)` using logarithmic rewriting and L-Hopital Rule.',
          choices: [
            'Exact limit e^6',
            'Exact limit e^3',
            'Exact limit 1',
            'Exact limit e^(3/2)',
          ],
          answerIndex: 0,
          rationale: 'Setting `ln y = 2x ln(1 + 3/x) = ln(1 + 3/x) / (1 / (2x))` (`0/0`), L-Hopital gives `((-3/x^2)/(1+3/x)) / (-1/(2x^2)) -> 6`, so `y -> e^6`.',
        },
      },
    ],
  },

  // ===================== UNIT 5: ANALYTICAL APPLICATIONS OF DIFFERENTIATION =====================
  {
    unit: 5,
    summary: 'Apply MVT and EVT/Candidates Test, classify extrema and inflection points using f-prime and f-double-prime, solve optimization, and analyze implicit curves.',
    objective: 'Justify global/local extrema, concavity, and curve-sketching conclusions with rigorous derivative tests.',
    sections: [
      {
        heading: 'Mean Value Theorem (MVT), Extreme Value Theorem (EVT), and First Derivative Test',
        keyTerms: ['Mean Value Theorem', 'Extreme Value Theorem', 'Critical Point', 'First Derivative Test', 'Sign Change Justification'],
        content: 'The Mean Value Theorem (MVT) states that if `f` is CONTINUOUS on `[a, b]` and DIFFERENTIABLE on `(a, b)`, then some `c` in `(a, b)` satisfies `f-prime(c) = (f(b) - f(a)) / (b - a)` (instantaneous slope equals average secant slope). The Extreme Value Theorem (EVT) guarantees that any function continuous on closed `[a, b]` achieves an absolute maximum and minimum—either at interior critical points (`f-prime = 0` or undefined) or at endpoints `a, b`. The First Derivative Test justifies a local maximum strictly by `f-prime` changing from POSITIVE to NEGATIVE, and a local minimum by `f-prime` changing from NEGATIVE to POSITIVE.',
        examples: [
          'For `f(x) = x^3 - 3x` on `[0, 3]`, average slope is `(18 - 0) / 3 = 6`; solving `3c^2 - 3 = 6` gives `c = sqrt(3)` in `(0, 3)`.',
          'For `f-prime(x) = (x - 1)^2 (x - 4)`, `f-prime` does NOT change sign at `x = 1` (neither max nor min), while it changes `-` to `+` at `x = 4` (local min).',
        ],
        nonExamples: [
          'Claiming `f-prime(c) = 0` alone guarantees a local extremum; `f(x) = x^3` has `f-prime(0) = 0` with no extremum.',
          'Invoking MVT on `f(x) = |x|` over `[-2, 2]`; non-differentiability at `x = 0` breaks the MVT hypothesis.',
        ],
        misconception: 'Writing "local max because the sign chart has + then -" earns ZERO AP justification credit—always state explicitly "`f-prime` changes from positive to negative at `x = c`."',
        dataRows: [
          ['MVT for `x^3 - 3x` on `[0, 3]`', '`3c^2 - 3 = 6` -> unique `c = sqrt(3)` in `(0, 3)`', 'Reject `-sqrt(3)` outside `(0, 3)`'],
          ['`f-prime(c) = 0` with no sign change', 'Stationary terrace/inflection, NOT an extremum', 'Must check sign change of `f-prime`'],
          ['EVT on closed `[a, b]`', 'Compare `f` at ALL critical points AND endpoints', 'Never omit endpoints `a` and `b`'],
        ],
        retrieval: [
          'State both hypotheses required to invoke the Mean Value Theorem on `[a, b]`.',
          'Find the MVT value `c` for `f(x) = x^3 - 3x` on `[0, 3]`.',
        ],
        transfer: 'Every MVT response starts with "Since `f` is continuous on `[a, b]` and differentiable on `(a, b)`, by MVT..." before computing `(f(b) - f(a)) / (b - a)`.',
        check: {
          prompt: 'For `f(x) = x^3 - 3x` on `[0, 3]`, which value `c` in `(0, 3)` satisfies the conclusion of the Mean Value Theorem?',
          choices: [
            'Exact value sqrt(3)',
            'Exact value 3/2',
            'Exact value 3 sqrt(2)',
            'Exact value 2',
          ],
          answerIndex: 0,
          rationale: 'Average rate of change is `(f(3) - f(0)) / (3 - 0) = 18 / 3 = 6`; setting `f-prime(c) = 3c^2 - 3 = 6` yields `c^2 = 3`, so `c = sqrt(3)` in `(0, 3)`.',
        },
      },
      {
        heading: 'Candidates Test, Concavity, Inflection Points, and Second Derivative Test',
        keyTerms: ['Candidates Test', 'Inflection Point', 'Concavity', 'Second Derivative Test', 'Inconclusive f-double-prime = 0'],
        content: 'To prove an absolute extremum on closed `[a, b]`, apply the Candidates Test: list every interior critical point (`f-prime = 0` or DNE) plus both endpoints `a, b`, compute `f(x)` at each, and compare values directly. A point of inflection occurs ONLY where `f-double-prime` CHANGES SIGN (not merely where `f-double-prime = 0`!). The Second Derivative Test classifies a stationary point `f-prime(c) = 0`: if `f-double-prime(c) > 0` (concave up), `c` is a local MINIMUM; if `f-double-prime(c) < 0` (concave down), `c` is a local MAXIMUM; if `f-double-prime(c) = 0`, the test is INCONCLUSIVE and you must return to the First Derivative Test.',
        examples: [
          'If `f-prime(5) = 0` and `f-double-prime(5) = -7 < 0`, the Second Derivative Test proves a local maximum at `x = 5`.',
          'For `f(x) = x^4`, `f-double-prime(0) = 0`, yet `f-double-prime(x) = 12x^2 >= 0` never changes sign—so `x = 0` is NOT an inflection point (it is a global minimum).',
        ],
        nonExamples: [
          'Calling `x = 0` an inflection point of `x^4` simply because `f-double-prime(0) = 0`.',
          'Declaring no extremum when `f-prime(c) = 0` and `f-double-prime(c) = 0`; `x^4` proves an extremum can still exist.',
        ],
        misconception: 'Assuming `f-double-prime(c) = 0` automatically proves an inflection point ignores even-multiplicity roots like `12x^2` that keep the same sign.',
        dataRows: [
          ['`f-prime(c) = 0` and `f-double-prime(c) > 0`', 'Local MINIMUM by Second Derivative Test', 'Concave up holds a valley, not a peak'],
          ['`f-prime(c) = 0` and `f-double-prime(c) = 0`', 'Second Derivative Test is INCONCLUSIVE', 'Must check sign change of `f-prime`'],
          ['`f-double-prime` changes sign at `x = c`', 'True point of inflection of `f`', 'Zero alone without sign flip is insufficient'],
        ],
        retrieval: [
          'State all three outcomes of the Second Derivative Test when `f-prime(c) = 0`.',
          'Explain why `f(x) = x^4` has no inflection point at `x = 0` despite `f-double-prime(0) = 0`.',
        ],
        transfer: 'Use the Second Derivative Test whenever a table gives `f-prime(c) = 0` and `f-double-prime(c)` directly without nearby values of `f-prime`.',
        check: {
          prompt: 'Suppose a twice-differentiable function satisfies `f-prime(5) = 0` and `f-double-prime(5) = -7`. Which conclusion follows rigorously?',
          choices: [
            'Local maximum at x = 5 by Second Derivative Test',
            'Local minimum at x = 5 by Second Derivative Test',
            'Point of inflection at x = 5 because f-double-prime < 0',
            'Inconclusive until nearby values of f-prime are tested',
          ],
          answerIndex: 0,
          rationale: 'Because `f-prime(5) = 0` and `f-double-prime(5) = -7 < 0` (concave down at a horizontal tangent), the Second Derivative Test guarantees a local maximum at `x = 5`.',
        },
      },
      {
        heading: 'Graph Analysis of f-prime, Applied Optimization, and Implicit Curve Behavior',
        keyTerms: ['Graph of f-prime', 'Optimization Constraint', 'Single-Variable Objective', 'Global Justification', 'Implicit Concavity'],
        content: 'Reading a GIVEN graph of `f-prime` (NOT `f`!) is a cornerstone AP skill: `f` increases where `f-prime > 0` (above x-axis), `f` has local extrema where `f-prime` crosses zero, `f` is concave up where `f-prime` is INCREASING, and `f` has inflection points where `f-prime` has local extrema (switches between increasing and decreasing). For applied optimization, express the objective in ONE variable via the constraint, state its feasible domain, find critical points, and JUSTIFY global optimality (either via Candidates Test on closed domain or showing `f-prime` changes sign ONLY ONCE on an open domain).',
        examples: [
          'Minimizing surface area `S = 2pi r^2 + 2pi r h` of a closed cylinder with volume `V = pi r^2 h = 16 pi` gives `S(r) = 2pi r^2 + 32 pi / r`; `S-prime(r) = 4pi r - 32pi / r^2 = 0 -> r = 2`, giving minimum `S(2) = 24 pi`.',
          'Where the graph of `f-prime` changes from increasing to decreasing at `x = 3`, `f-double-prime` changes `+` to `-`, so `f` has an inflection point at `x = 3`.',
        ],
        nonExamples: [
          'Identifying local extrema of `f` at the peaks of the `f-prime` graph instead of at the x-intercepts where `f-prime` changes sign.',
          'Stopping an optimization proof at `S-prime(r) = 0` without proving it is a GLOBAL minimum.',
        ],
        misconception: 'Peaks and valleys of the `f-prime` graph correspond to INFLECTION POINTS of `f`, whereas sign-changing zeros of `f-prime` correspond to EXTREMA of `f`.',
        dataRows: [
          ['Graph of `f-prime` has a local peak at `x = 3`', '`f` has an INFLECTION POINT at `x = 3`', 'Not a local maximum of `f`'],
          ['Closed cylinder `V = 16 pi`, min surface area', '`r = 2, h = 4`, minimum area `24 pi`', 'Verify `S-double-prime > 0` for all `r > 0`'],
          ['Single sign change `-` to `+` of `S-prime` on `(0, inf)`', 'Proves GLOBAL minimum on open domain', 'Local test alone does not cover global without sign rule'],
        ],
        retrieval: [
          'Given the graph of `f-prime`, how do you locate (a) local maxima of `f` and (b) inflection points of `f`?',
          'Minimize the surface area of a closed right circular cylinder holding volume `16 pi`.',
        ],
        transfer: 'Write a 3-line key at the top of every `f-prime` graph problem: `f inc <-> f-prime > 0`; `f CU <-> f-prime inc`; `f POI <-> f-prime extrema`.',
        check: {
          prompt: 'A closed right circular cylinder must hold exact volume `16 pi` cubic units. What radius `r` minimizes its total surface area `2 pi r^2 + 2 pi r h`?',
          choices: [
            'Radius r = 2 units',
            'Radius r = 4.0 units',
            'Radius r = 1 unit',
            'Radius r = 8 units',
          ],
          answerIndex: 0,
          rationale: 'Substituting `h = 16 / r^2` yields `S(r) = 2 pi r^2 + 32 pi / r`; solving `S-prime(r) = 4 pi r - 32 pi / r^2 = 0` gives `r^3 = 8`, so `r = 2` (with `S-double-prime(r) > 0` globally).',
        },
      },
    ],
  },

  // ===================== UNIT 6: INTEGRATION AND BC TECHNIQUES =====================
  {
    unit: 6,
    summary: 'Master Riemann sums, FTC accumulation/evaluation, u-substitution, completing the square, Integration by Parts, Linear Partial Fractions, and Improper Integrals.',
    objective: 'Select and execute both foundational and BC-exclusive integration methods with rigorous limit notation.',
    sections: [
      {
        heading: 'Riemann Sums, Definite Integral Limits, FTC, and u-Substitution',
        keyTerms: ['Trapezoidal Sum', 'Riemann Limit', 'FTC Part 1 (Accumulation)', 'FTC Part 2 (Evaluation)', 'u-Substitution Limit Change'],
        content: 'Riemann and trapezoidal sums approximate definite integrals from tabular rate data—always read potentially UNEQUAL subinterval widths `dx_i` directly from the table (`Trap = sum (dx_i / 2)(f(x_{i-1}) + f(x_i))`). Recognize Riemann limits `lim_{n -> inf} sum_{k=1}^n f(a + k(b-a)/n) * (b-a)/n = int_a^b f(x) dx`. By FTC Part 1 with Chain Rule, `d/dx int_a^(g(x)) f(t) dt = f(g(x)) * g-prime(x)`. When applying `u`-substitution to a definite integral, ALWAYS convert the integration bounds `x = a, b` into `u = u(a), u(b)` so you never mismatch variables, and remember long division (`deg(num) >= deg(den)`) and completing the square (`arctan`/`arcsin` forms).',
        examples: [
          'For `g(x) = int_2^(x^3) cos(t^2) dt`, FTC + Chain Rule gives `g-prime(x) = 3x^2 cos(x^6)`, so `g-prime(1) = 3 cos(1)`.',
          'For `int_0^1 dx / (x^2 + 2x + 2)`, completing the square gives `int_0^1 dx / ((x + 1)^2 + 1) = arctan(2) - arctan(1) = arctan(2) - pi / 4`.',
        ],
        nonExamples: [
          'Keeping the original `x`-limits `[0, 2]` on a converted `u`-integral `int_0^2 e^u du` instead of changing limits to `[0, 4]`.',
          'Dropping the chain factor `g-prime(x)` when differentiating `int_2^(x^3) f(t) dt`.',
        ],
        misconception: 'Assuming every tabular Riemann/trapezoidal sum has equal subinterval spacing ruins the computation whenever `x`-values are unevenly spaced.',
        dataRows: [
          ['`int_2^(x^3) cos(t^2) dt` differentiated', '`3x^2 cos(x^6)` via FTC + Chain Rule', 'Do not omit `d/dx[x^3] = 3x^2`'],
          ['`lim_{n->inf} sum (2/n)(1 + 2k/n)^2`', 'Equals `int_1^3 x^2 dx = 26 / 3`', 'Match `dx = 2/n` with interval width `3 - 1 = 2`'],
          ['`int_0^1 dx / (x^2 + 2x + 2)`', 'Complete square `(x+1)^2 + 1` -> `arctan(2) - pi/4`', 'Do not attempt real partial fractions (irreducible)'],
        ],
        retrieval: [
          'Convert `lim_{n -> inf} sum_{k=1}^n (2 / n)(1 + 2k / n)^2` into a definite integral and evaluate it.',
          'Compute `int_0^1 1 / (x^2 + 2x + 2) dx` by completing the square.',
        ],
        transfer: 'For definite `u`-substitution, change bounds immediately—it eliminates back-substitution and makes AP MCQs twice as fast.',
        check: {
          prompt: 'Evaluate the definite integral `int_0^1 1 / (x^2 + 2x + 2) dx` by completing the square.',
          choices: [
            'Difference arctan(2) - pi/4',
            'Sum arctan(2) + pi/4',
            'Log difference ln(5) - ln(2)',
            'Single constant pi/4',
          ],
          answerIndex: 0,
          rationale: 'Rewriting `x^2 + 2x + 2 = (x + 1)^2 + 1` gives antiderivative `arctan(x + 1)`; evaluating from `0` to `1` yields `arctan(2) - arctan(1) = arctan(2) - pi / 4`.',
        },
      },
      {
        heading: 'Integration by Parts, Tabular Method, and Cyclic Integration (BC Only)',
        keyTerms: ['Integration by Parts', 'LIATE Priority', 'Tabular Integration', 'Cyclic Parts', 'u dv = uv - int v du'],
        content: 'Reversing the Product Rule yields Integration by Parts: `int u dv = u v - int v du`. Choose `u` so that `du` simplifies (the LIATE heuristic: Logarithmic, Inverse trig, Algebraic polynomial, Trigonometric, Exponential) while `dv` stays easy to integrate. For `int ln(x) dx` or `int arctan(x) dx`, set `u = ln(x)` (or `arctan(x)`) and `dv = 1 dx`! Repeated polynomial-times-trig/exp integrals like `int x^2 sin(x) dx` collapse rapidly via the Tabular Method (differentiating `x^2` to `0`, integrating `sin(x)`, alternating `+ - +` signs). Cyclic pairs like `int e^x cos(x) dx` apply Parts twice, move the repeated integral to the left side, and divide by `2`.',
        examples: [
          'For `int_0^1 x e^x dx`: `u = x, dv = e^x dx` -> `[x e^x - e^x]_0^1 = (e - e) - (0 - 1) = 1`.',
          'For `int_0^pi x^2 sin(x) dx`, tabular Parts yields `[-x^2 cos x + 2x sin x + 2 cos x]_0^pi = (pi^2 + 0 - 2) - (0 + 0 + 2) = pi^2 - 4`.',
        ],
        nonExamples: [
          'Setting `u = e^x` and `dv = x dx` in `int x e^x dx`, which raises polynomial degree to `x^2 / 2` instead of lowering it.',
          'Evaluating `[u v]_a^b` without applying the definite bounds `[a, b]` to `u v` as well as `int_a^b v du`.',
        ],
        misconception: 'Forgetting to evaluate the boundary term `[u v]_a^b`—or forgetting the negative sign in `- int v du`—accounts for most Integration by Parts errors.',
        dataRows: [
          ['`int_1^e ln(x) dx`', '`u = ln x, dv = dx` -> `[x ln x - x]_1^e = 1`', 'Do not claim `int ln(x) dx = 1 / x`'],
          ['`int_0^pi x^2 sin(x) dx`', 'Tabular IBP yields `pi^2 - 4`', 'Alternate signs `+ - +` across rows'],
          ['`int_0^(pi/2) e^x cos(x) dx`', 'Cyclic IBP yields `(e^(pi/2) - 1) / 2`', 'Move `-I` to left as `2I`, then divide by `2`'],
        ],
        retrieval: [
          'Use Integration by Parts to evaluate `int_1^e ln(x) dx` and `int_0^1 x e^x dx`.',
          'Explain how to solve the cyclic integral `int e^x cos(x) dx` after two Integration by Parts passes.',
        ],
        transfer: 'Always check whether simple `u`-substitution works FIRST (e.g., `int x e^(x^2) dx` is `u`-sub, whereas `int x e^x dx` is Parts).',
        check: {
          prompt: 'Using Integration by Parts, what is the exact value of `int_0^pi x^2 sin(x) dx`?',
          choices: [
            'Difference pi^2 - 4',
            'Sum pi^2 + 4',
            'Difference pi^2 - 2',
            'Doubled 2 pi^2 - 4',
          ],
          answerIndex: 0,
          rationale: 'Tabular Integration by Parts yields antiderivative `-x^2 cos(x) + 2x sin(x) + 2 cos(x)`; evaluating at `pi` (`pi^2 - 2`) minus at `0` (`2`) gives `pi^2 - 4`.',
        },
      },
      {
        heading: 'Linear Partial Fractions and Improper Integrals (BC Only)',
        keyTerms: ['Partial Fraction Decomposition', 'Cover-Up Method', 'Improper Integral Type I', 'Improper Integral Type II', 'Limit Notation Requirement'],
        content: 'AP Calculus BC tests partial fraction decomposition with NON-REPEATED LINEAR FACTORS: for proper rational `P(x) / ((x - r_1)(x - r_2))`, write `A / (x - r_1) + B / (x - r_2)`, solve cleanly for `A, B` (Heaviside cover-up or equating numerators), and integrate into logarithms `A ln|x - r_1| + B ln|x - r_2| + C` (if `deg(P) >= deg(Q)`, do polynomial long division FIRST!). Improper integrals involve an infinite bound (`int_a^inf`) or an interior/endpoint vertical asymptote (`int_0^4 x^(-1/2) dx`). ALWAYS replace the infinite or singular bound with a formal limit (`lim_{b -> inf} int_a^b` or `lim_{t -> 0^+} int_t^4`)! Recall the `p`-integral benchmark: `int_1^inf 1 / x^p dx` converges iff `p > 1`, whereas `int_0^1 1 / x^p dx` converges iff `p < 1`.',
        examples: [
          'Decomposing `5 / ((x - 1)(x + 4)) = 1 / (x - 1) - 1 / (x + 4)` integrates over `[2, 4]` to `[ln|(x - 1)/(x + 4)|]_2^4 = ln(3/8) - ln(1/6) = ln(9 / 4)`.',
          'For `int_0^4 1 / sqrt(x) dx = lim_{t -> 0^+} [2 sqrt(x)]_t^4 = 4 - 0 = 4` (converges since `p = 1/2 < 1`).',
        ],
        nonExamples: [
          'Evaluating `int_(-1)^1 1 / x^2 dx = [-1/x]_(-1)^1 = -2` without noticing the vertical asymptote at `x = 0`—in fact this integral DIVERGES to `+infinity`!',
          'Writing `= [ -1 / (2x^2) ]_1^inf` on an FRQ without replacing `inf` with `lim_{b -> inf}`.',
        ],
        misconception: 'Missing an INTERIOR vertical asymptote (like `x = 0` inside `[-1, 1]` for `1 / x^2`) produces absurd negative answers for positive integrands.',
        dataRows: [
          ['`int_2^4 5 / ((x - 1)(x + 4)) dx`', 'Splits to `1/(x-1) - 1/(x+4)` -> `ln(9 / 4)`', 'Check sign of `B = -1` carefully'],
          ['`int_1^inf 1 / x^p dx`', 'Converges iff `p > 1` (value `1 / (p - 1)`)', 'Diverges at `p = 1` (`ln b -> inf`)'],
          ['`int_0^1 1 / x^p dx`', 'Converges iff `p < 1` (value `1 / (1 - p)`)', 'Opposite threshold from `[1, inf)`!'],
        ],
        retrieval: [
          'Decompose `(7x + 2) / ((x + 1)(x + 2))` and integrate on `[0, 1]`.',
          'Explain why `int_(-1)^1 1 / x^2 dx` diverges even though `[-1 / x]_(-1)^1` looks like `-2`.',
        ],
        transfer: 'Before integrating ANY definite integral `int_a^b f(x) dx`, scan `[a, b]` for hidden denominator zeros so you never overlook a Type II improper integral.',
        check: {
          prompt: 'Which exact value equals `int_2^4 5 / ((x - 1)(x + 4)) dx` via partial fractions?',
          choices: [
            'Exact value ln(9/4)',
            'Exact value ln(4/9)',
            'Exact value 5 ln(9/4)',
            'Exact value ln(3/2)',
          ],
          answerIndex: 0,
          rationale: 'Decomposing gives `1 / (x - 1) - 1 / (x + 4)`, whose antiderivative `ln|(x - 1) / (x + 4)|` from `2` to `4` equals `ln(3/8) - ln(1/6) = ln(18/8) = ln(9/4)`.',
        },
      },
    ],
  },

  // ===================== UNIT 7: DIFFERENTIAL EQUATIONS, EULER & LOGISTIC =====================
  {
    unit: 7,
    summary: 'Interpret slope fields, step numerically with Euler Method, solve separable differential equations with initial conditions, and master BC logistic growth models.',
    objective: 'Connect geometric, numerical, and analytical solutions to first-order differential equations.',
    sections: [
      {
        heading: 'Modeling Differential Equations, Solution Verification, and Slope Fields',
        keyTerms: ['Differential Equation', 'General vs. Particular Solution', 'Slope Field', 'Autonomous ODE', 'Equilibrium Solution'],
        content: 'A first-order differential equation `dy/dx = F(x, y)` prescribes the tangent slope at every point `(x, y)` in the plane. To VERIFY that a proposed function `y(x)` solves a differential equation, compute `dy/dx` and substitute BOTH `y` and `dy/dx` into the equation to confirm an identity (and verify the initial condition `y(x_0) = y_0`). Slope fields visualize solution families immediately: if `dy/dx` depends ONLY on `x`, slopes are identical along vertical columns; if `dy/dx` depends ONLY on `y` (autonomous), slopes are identical along horizontal rows, and horizontal lines where `dy/dx = 0` represent constant equilibrium solutions.',
        examples: [
          'For `dy/dx = y(2 - y)`, slopes depend only on `y` (identical along rows) with horizontal equilibria at `y = 0` and `y = 2`.',
          'For `dy/dx = x / y`, slopes are `0` along the y-axis (`x = 0, y != 0`) and undefined (vertical) along the x-axis (`y = 0`), tracing hyperbolas `y^2 - x^2 = C`.',
        ],
        nonExamples: [
          'Integrating `dy/dx = 2y` directly with respect to `x` as `y = y^2 + C` without separating variables.',
          'Sketching a solution curve through a slope field that crosses an equilibrium asymptote.',
        ],
        misconception: 'Matching slope fields solely by checking `(0, 0)` misses key symmetries—always test three features: zero-slope loci (`dy/dx = 0`), column/row constancy, and quadrant signs.',
        dataRows: [
          ['`dy/dx = F(x)` (no `y`)', 'Identical slopes along vertical lines `x = c`', 'Does NOT repeat along horizontal rows'],
          ['`dy/dx = F(y)` (no `x`)', 'Identical slopes along horizontal lines `y = c`', 'Zero rows are equilibrium solutions'],
          ['Verifying `y = 3e^(-2x)` solves `y-prime + 2y = 0`', 'Substitute `-6e^(-2x) + 2(3e^(-2x)) = 0`', 'Verify initial condition `y(0) = 3` too'],
        ],
        retrieval: [
          'How can you tell instantly from a slope field whether `dy/dx` depends only on `x`, only on `y`, or on both?',
          'Verify whether `y = x^2 + 3e^(-x)` satisfies `dy/dx + y = x^2 + 2x`.',
        ],
        transfer: 'Eliminate wrong slope-field equations by testing zero slopes (`dy/dx = 0`) and one sample point in Quadrant I and Quadrant II.',
        check: {
          prompt: 'A slope field has identical slope segments along every horizontal line `y = c`, with zero slope along `y = 0` and `y = 4` and positive slopes for `0 < y < 4`. Which differential equation matches?',
          choices: [
            'Autonomous dy/dx = 0.25 y (4 - y)',
            'Non-autonomous dy/dx = 0.25 x (4 - x)',
            'Autonomous dy/dx = 0.25 y (y - 4)',
            'Linear dy/dx = 4 - x - y',
          ],
          answerIndex: 0,
          rationale: 'Horizontal invariance proves `dy/dx` depends solely on `y`, zeros at `y = 0` and `y = 4` give factor `y(4 - y)`, and `y(4 - y) > 0` for `0 < y < 4`.',
        },
      },
      {
        heading: 'Euler Method Numerical Approximation and Separation of Variables (BC Focus)',
        keyTerms: ['Euler Method', 'Step Size dx', 'Over/Under Concavity Check', 'Separation of Variables', 'Domain of Particular Solution'],
        content: 'Euler Method (BC-exclusive!) marches along local tangent segments using equal steps `h = dx`: `x_{k+1} = x_k + h` and `y_{k+1} = y_k + h * F(x_k, y_k)`. Just like tangent lines, Euler Method UNDERESTIMATES when the solution curve is concave UP (`d^2y/dx^2 > 0`) and OVERESTIMATES when concave DOWN (`d^2y/dx^2 < 0`). To find an EXACT particular solution via Separation of Variables: (1) divide/multiply to put all `y` with `dy` and all `x` with `dx`, (2) integrate both sides adding `+ C` IMMEDIATELY, (3) solve for `C` using the initial condition (preserving the correct branch sign of `|y|` or `+-sqrt(...)`!), and (4) solve explicitly for `y` and state its open domain interval containing `x_0`.',
        examples: [
          'Euler Method for `dy/dx = 2x - y`, `y(1) = 3`, `h = 0.5`: Step 1 slope `2(1) - 3 = -1` -> `y(1.5) = 3 + 0.5(-1) = 2.5`; Step 2 slope `2(1.5) - 2.5 = 0.5` -> `y(2) = 2.5 + 0.5(0.5) = 2.75`.',
          'Separating `dy/dx = 2x y^2`, `y(0) = 1 / 3`: `-1 / y = x^2 + C -> C = -3 -> y = 1 / (3 - x^2)` on `(-sqrt(3), sqrt(3))`.',
        ],
        nonExamples: [
          'Adding `+ C` AFTER exponentiating `ln|y| = x^2` (writing `y = e^(x^2) + C` instead of `y = A e^(x^2)`).',
          'Forgetting to update BOTH `x_k` and `y_k` when computing the next slope in Euler Method.',
        ],
        misconception: 'Using the initial slope `F(x_0, y_0)` for every Euler step reduces multi-step Euler to a single tangent line; you MUST recompute `F(x_k, y_k)` at each step.',
        dataRows: [
          ['Euler: `y-prime = 2x - y, y(1)=3, h=0.5`', '`(1,3) -> (1.5, 2.5) -> (2.0, 2.75)`', 'Recompute `2x - y` at `(1.5, 2.5)`!'],
          ['`dy/dx = 2x y^2, y(0) = 1/3`', '`y(x) = 1 / (3 - x^2)`, `y(1) = 1 / 2`', 'Domain is `(-sqrt(3), sqrt(3))` containing `0`'],
          ['`y-double-prime = 2 - (2x - y) > 0`', 'Curve is concave up -> Euler UNDERESTIMATES', 'Check `y-double-prime` via implicit diff'],
        ],
        retrieval: [
          'Perform two steps of Euler Method with `h = 0.5` for `dy/dx = 2x - y`, `y(1) = 3`, to approximate `y(2)`.',
          'Solve `dy/dx = 2x y^2` with `y(0) = 1 / 3` and specify the open domain of the particular solution.',
        ],
        transfer: 'Organize every Euler Method problem in a 4-column table `(x, y, dy/dx, dy = h * dy/dx)`—it virtually eliminates arithmetic slips.',
        check: {
          prompt: 'Using Euler Method with step size `h = 0.5` starting at `(1, 3)` for `dy/dx = 2x - y`, what is the approximation for `y(2)`?',
          choices: [
            'Approximate value 2.75',
            'Approximate value 2.000',
            'Approximate value 2.50',
            'Approximate value 3.25',
          ],
          answerIndex: 0,
          rationale: 'Step 1 at `(1, 3)`: slope `2(1) - 3 = -1`, so `y(1.5) = 3 + 0.5(-1) = 2.5`. Step 2 at `(1.5, 2.5)`: slope `2(1.5) - 2.5 = 0.5`, so `y(2) = 2.5 + 0.5(0.5) = 2.75`.',
        },
      },
      {
        heading: 'Exponential and Logistic Differential Equation Models (BC Only)',
        keyTerms: ['Exponential Growth/Decay', 'Logistic ODE', 'Carrying Capacity K', 'Half Carrying Capacity K/2', 'Logistic Inflection Point'],
        content: 'Unconstrained proportional growth `dP/dt = k P` yields `P(t) = P_0 e^(k t)`. In contrast, the BC-exclusive LOGISTIC differential equation `dP/dt = k P (1 - P / K)` (equivalently `(k / K) P (K - P)`) models resource-limited growth toward CARRYING CAPACITY `K`! Memorize four instant logistic facts without re-integrating: (1) for ANY `P_0 > 0`, `lim_{t -> inf} P(t) = K` (if `0 < P_0 < K`, `P` rises to `K`; if `P_0 > K`, `P` decays down to `K`); (2) growth rate `dP/dt` is a downward parabola in `P` peaking at `P = K / 2` (exact inflection point where `d^2P/dt^2 = 0`!); (3) maximum growth rate equals `k K / 4`; and (4) explicit solution is `P(t) = K / (1 + A e^(-k t))` with `A = (K - P_0) / P_0`.',
        examples: [
          'For `dP/dt = 0.002 P (400 - P) = 0.8 P (1 - P / 400)`: `K = 400`, `k = 0.8`, fastest growth occurs at `P = 200` with peak rate `0.002(200)(200) = 80`.',
          'For `P(t) = 600 / (1 + 5 e^(-0.2 t))`, `P(0) = 100`, carrying capacity `K = 600`, and `P(t) = 300` (`K / 2`) occurs when `5 e^(-0.2t) = 1 -> t = 5 ln(5)`.',
        ],
        nonExamples: [
          'Reading carrying capacity as `1` instead of `K = 400` in `dP/dt = 0.002 P (400 - P)`.',
          'Assuming `P(t)` has an inflection point when `P_0 = 350 > K / 2 = 200`; since `P` starts above `K / 2`, it stays strictly concave DOWN toward `400` with no inflection for `t > 0`.',
        ],
        misconception: 'Reading `0.002` as `k` in `dP/dt = 0.002 P (400 - P)` forgets to factor out `400`: `0.002 * 400 = 0.8` is `k`, while `400` is `K`.',
        dataRows: [
          ['`dP/dt = 0.4 P (1 - P / 500)`', '`K = 500`, max rate at `P = 250` equals `50`', 'Limit is `500` for any `P(0) > 0`'],
          ['`dP/dt = 0.002 P (400 - P)`', 'Factor `400` -> `k = 0.8, K = 400`, max rate `80`', '`k` is `0.8`, NOT `0.002`'],
          ['`P(0) = 600` with carrying capacity `K = 400`', '`dP/dt < 0`: `P(t)` decreases concave UP to `400`', 'Does NOT drop to `0`'],
        ],
        retrieval: [
          'From `dP/dt = 0.002 P (400 - P)`, determine `K`, `k`, the population of fastest growth, and the maximum growth rate.',
          'For `P(t) = 600 / (1 + 5 e^(-0.2 t))`, find `P(0)`, `lim_{t -> inf} P(t)`, and the exact time `t` of fastest growth.',
        ],
        transfer: 'Factor EVERY logistic ODE into `k P (1 - P / K)` immediately; `K`, `K / 2`, and `k K / 4` then fall out in seconds.',
        check: {
          prompt: 'A wildlife population follows `dP/dt = 0.002 P (400 - P)` with `P(0) = 50`. At what population `P` is the growth rate maximized, and what is that maximum rate?',
          choices: [
            'Population P = 200 with rate 80',
            'Population P = 400 with rate 80',
            'Population P = 200 with rate 0.8',
            'Population P = 100 with rate 60',
          ],
          answerIndex: 0,
          rationale: 'Setting `dP/dt = 0` identifies carrying capacity `K = 400`; logistic growth peaks at `P = K / 2 = 200`, where `dP/dt = 0.002(200)(400 - 200) = 80`.',
        },
      },
    ],
  },

  // ===================== UNIT 8: APPLICATIONS OF INTEGRATION & ARC LENGTH =====================
  {
    unit: 8,
    summary: 'Compute average values, motion displacement vs. distance, areas in x or y, cross-sectional and revolution volumes, and BC-exclusive planar arc length.',
    objective: 'Translate geometric regions, physical accumulation, and smooth curve lengths into exact definite integrals.',
    sections: [
      {
        heading: 'Average Value, Net Change Motion, and Area Between Curves (x and y)',
        keyTerms: ['Average Value', 'Displacement vs. Total Distance', 'Top Minus Bottom', 'Right Minus Left', 'Intersection Splitting'],
        content: 'The average value of continuous `f` on `[a, b]` is `f_avg = (1 / (b - a)) int_a^b f(x) dx` (compare carefully with average rate of change `(f(b) - f(a)) / (b - a)`!). For 1D motion, displacement is `int_a^b v(t) dt`, final position is `x(a) + int_a^b v(t) dt`, and TOTAL DISTANCE traveled is `int_a^b |v(t)| dt` (always split where `v(t)` changes sign!). Area between curves uses `int_a^b (top - bottom) dx` when vertically simple, or `int_c^d (right - left) dy` when horizontally simple—switching to `dy` often avoids splitting a region into two integrals.',
        examples: [
          'Average value of `f(x) = 3x^2 - 2` on `[1, 4]` is `(1 / 3) [x^3 - 2x]_1^4 = (1 / 3)(56 - (-1)) = 57 / 3 = 19`.',
          'Area bounded by `y = 4 - x^2` and `y = x + 2` intersects at `x = -2, 1`, giving `int_(-2)^1 (2 - x - x^2) dx = 9 / 2`.',
        ],
        nonExamples: [
          'Forgetting the initial position `x(0)` when computing `x(5) = x(0) + int_0^5 v(t) dt`.',
          'Computing total distance as `|int_a^b v(t) dt|` instead of `int_a^b |v(t)| dt`.',
        ],
        misconception: 'Putting the absolute value OUTSIDE the integral computes magnitude of net displacement, NOT total distance traveled whenever velocity reverses sign.',
        dataRows: [
          ['Average value of `3x^2 - 2` on `[1, 4]`', '`(1 / 3) int_1^4 (3x^2 - 2) dx = 19`', 'Divide by `4 - 1 = 3`, not `4`'],
          ['Displacement vs. Total Distance', '`int v(t) dt` vs. `int |v(t)| dt`', '`|int v|` is NOT total distance'],
          ['Area between `4 - x^2` and `x + 2`', 'Intersects at `-2, 1` -> area `9 / 2`', 'Check which curve is on TOP inside `(-2, 1)`'],
        ],
        retrieval: [
          'Contrast `f_avg` on `[a, b]` with the average rate of change of `f` on `[a, b]`.',
          'Find the exact area enclosed between `y = 4 - x^2` and `y = x + 2`.',
        ],
        transfer: 'Whenever a problem asks for position `x(b)` given `x(a)` and `v(t)`, immediately write `x(b) = x(a) + int_a^b v(t) dt` before plugging numbers.',
        check: {
          prompt: 'What is the exact average value of `f(x) = 3x^2 - 2` on the closed interval `[1, 4]`?',
          choices: [
            'Average value 19',
            'Average value 57/2',
            'Average value 15',
            'Average value 21',
          ],
          answerIndex: 0,
          rationale: 'Computing `int_1^4 (3x^2 - 2) dx = [x^3 - 2x]_1^4 = (64 - 8) - (1 - 2) = 57`, then dividing by interval width `4 - 1 = 3` gives `19`.',
        },
      },
      {
        heading: 'Volumes by Known Cross Sections, Disc Method, and Washer Method',
        keyTerms: ['Cross-Section Area A(x)', 'Equilateral Triangle (sqrt(3)/4)s^2', 'Semicircle (pi/8)d^2', 'Washer pi(R^2 - r^2)', 'Shifted Axis of Revolution'],
        content: 'Solids with known cross sections perpendicular to the x-axis have volume `V = int_a^b A(x) dx`, where base span `s = top - bottom` determines area: square `s^2`, equilateral triangle `(sqrt(3) / 4) s^2`, isosceles right triangle (leg `s`) `s^2 / 2`, or semicircle (diameter `s`) `(pi / 8) s^2`. Solids of revolution perpendicular to the axis use discs `pi int R^2 dx` or washers `pi int (R^2 - r^2) dx`—ALWAYS square outer radius `R` and inner radius `r` SEPARATELY (`R^2 - r^2`, NEVER `(R - r)^2`!). For shifted axes like `y = k` above the region, measure distance positively as `k - curve`; for `y = k` below, measure as `curve - k`.',
        examples: [
          'Revolving `y = x` and `y = x^2` on `[0, 1]` about the x-axis: `V = pi int_0^1 (x^2 - x^4) dx = pi(1/3 - 1/5) = 2 pi / 15`.',
          'Revolving `y = sqrt(x)` and `y = 0` on `[0, 4]` about `y = -1`: `R = sqrt(x) + 1`, `r = 1`, giving `V = pi int_0^4 ((sqrt(x) + 1)^2 - 1^2) dx = 56 pi / 3`.',
        ],
        nonExamples: [
          'Using `pi (R - r)^2` instead of `pi (R^2 - r^2)` in the Washer Method.',
          'Using `(pi / 2) s^2` for a semicircle with DIAMETER `s`; since radius is `s / 2`, area is `(pi / 2)(s / 2)^2 = (pi / 8) s^2`!',
        ],
        misconception: 'Forgetting to halve diameter `s` into radius `s / 2` makes semicircle cross-section volumes 4 times too large.',
        dataRows: [
          ['Semicircle cross-section, diameter `s`', 'Area `A(x) = (pi / 8) s^2`', 'NOT `(pi / 2) s^2` (radius is `s / 2`)'],
          ['Washer `y = x` & `y = x^2` around x-axis', '`pi int_0^1 (x^2 - x^4) dx = 2 pi / 15`', 'Never write `(x - x^2)^2`'],
          ['Revolving around `y = -1` (below region)', '`R = top - (-1) = top + 1`, `r = bottom + 1`', 'Always compute `larger - smaller`'],
        ],
        retrieval: [
          'Write the cross-sectional area formulas in terms of base `s` for squares, equilateral triangles, and semicircles.',
          'Set up and evaluate the washer volume revolving `y = x` and `y = x^2` about the x-axis.',
        ],
        transfer: 'Draw ONE vertical slice arrow from the axis of revolution to the far boundary (`R`) and near boundary (`r`) before writing any washer integral.',
        check: {
          prompt: 'The region bounded by `y = x` and `y = x^2` on `[0, 1]` is revolved around the x-axis. What is the exact volume of the resulting solid?',
          choices: [
            'Volume 2 pi / 15',
            'Volume pi / 30',
            'Volume pi / 6',
            'Volume 4 pi / 15',
          ],
          answerIndex: 0,
          rationale: 'On `[0, 1]`, outer radius is `R = x` and inner radius is `r = x^2`; washer integration gives `pi int_0^1 (x^2 - x^4) dx = pi (1/3 - 1/5) = 2 pi / 15`.',
        },
      },
      {
        heading: 'Arc Length of Smooth Planar Curves (BC Only)',
        keyTerms: ['Arc Length Integral', 'Pythagorean Differential ds', 'sqrt(1 + (dy/dx)^2)', 'dx/dy Form', 'Perfect-Square Radical Trick'],
        content: 'AP Calculus BC introduces exact arc length of a smooth curve `y = f(x)` (`f-prime` continuous on `[a, b]`): slicing the curve into tiny hypotenuse segments `ds = sqrt(dx^2 + dy^2)` yields `L = int_a^b sqrt(1 + (dy/dx)^2) dx` (or `int_c^d sqrt(1 + (dx/dy)^2) dy` when `x = g(y)` is simpler). Notice the mandatory `1 +` inside the square root and the squaring of `f-prime(x)`—NOT `f(x)`! On non-calculator AP questions, `1 + (f-prime(x))^2` either simplifies directly via `u`-substitution (as in `y = (2/3) x^(3/2)` -> `sqrt(1 + x)`) or collapses into a perfect square (`a^2 + 2ab + b^2` or `1 + sinh^2 x = cosh^2 x`).',
        examples: [
          'For `y = (2 / 3) x^(3/2)` on `[0, 3]`, `dy/dx = x^(1/2)`, so `L = int_0^3 sqrt(1 + x) dx = [(2/3)(1 + x)^(3/2)]_0^3 = (2/3)(8 - 1) = 14 / 3`.',
          'For `y = cosh(x)` on `[0, ln(2)]`, `1 + sinh^2(x) = cosh^2(x)`, giving `L = int_0^(ln 2) cosh(x) dx = sinh(ln 2) = (2 - 1/2) / 2 = 3 / 4`.',
        ],
        nonExamples: [
          'Writing `int_a^b sqrt(1 + (f(x))^2) dx` using `f(x)` instead of `f-prime(x)`.',
          'Dropping the `1 +` inside the radical and computing `int_a^b |f-prime(x)| dx` (which measures vertical variation only, never arc length).',
        ],
        misconception: 'Forgetting to differentiate `f(x)` BEFORE squaring inside `sqrt(1 + (f-prime(x))^2)` is the most frequent arc-length setup error.',
        dataRows: [
          ['`y = (2/3) x^(3/2)` on `[0, 3]`', '`y-prime = sqrt(x)` -> `int_0^3 sqrt(1 + x) dx = 14/3`', 'Do NOT square `y` instead of `y-prime`'],
          ['`y = cosh(x)` on `[0, ln 2]`', '`sqrt(1 + sinh^2 x) = cosh x` -> `3 / 4`', 'Use hyperbolic identity cleanly'],
          ['`y = sin(x)` on `[0, pi]`', 'Setup `int_0^pi sqrt(1 + cos^2(x)) dx`', 'Keep `+ cos^2(x)`, not `+ sin^2(x)`'],
        ],
        retrieval: [
          'Compute the exact arc length of `y = (2 / 3) x^(3/2)` from `x = 0` to `x = 3`.',
          'Write the exact arc-length integral for `y = ln(sec(x))` on `[0, pi / 4]` and simplify the radical.',
        ],
        transfer: 'Always compute `dy/dx` on its own line first, square it, add `1`, and check for a trig/algebraic simplification before integrating.',
        check: {
          prompt: 'Find the exact arc length of the smooth curve `y = (2 / 3) x^(3/2)` on the interval `[0, 3]`.',
          choices: [
            'Exact length 14/3',
            'Exact length 16/3 units',
            'Exact length 8/3',
            'Exact length 7/3',
          ],
          answerIndex: 0,
          rationale: 'Since `dy/dx = x^(1/2)`, `L = int_0^3 sqrt(1 + x) dx = [(2 / 3)(1 + x)^(3/2)]_0^3 = (2 / 3)(8 - 1) = 14 / 3`.',
        },
      },
    ],
  },

  // ===================== UNIT 9: PARAMETRIC, POLAR, AND VECTOR-VALUED FUNCTIONS =====================
  {
    unit: 9,
    summary: 'Differentiate parametric curves (first and second derivatives), compute parametric arc length, analyze 2D vector motion, and compute polar slopes and polar areas.',
    objective: 'Master all 9 BC-exclusive Unit 9 topics across parametric, vector-valued, and polar representations.',
    sections: [
      {
        heading: 'Parametric First/Second Derivatives and Parametric Arc Length',
        keyTerms: ['Parametric Slope dy/dx', 'Second Derivative d^2y/dx^2', 'Horizontal/Vertical Tangents', 'Parametric Arc Length', 'dt Chain Factor'],
        content: 'For a parametric curve `(x(t), y(t))`, the Chain Rule yields slope `dy/dx = (dy/dt) / (dx/dt)` (`dx/dt != 0`). Horizontal tangents occur where `dy/dt = 0` AND `dx/dt != 0`; vertical tangents occur where `dx/dt = 0` AND `dy/dt != 0`. CRITICAL BC FORMULA: the second derivative `d^2y/dx^2` is NOT `(d^2y/dt^2) / (d^2x/dt^2)`! Because you are differentiating `dy/dx` with respect to `x`, you MUST divide by `dx/dt` a SECOND time: `d^2y/dx^2 = (d/dt[dy/dx]) / (dx/dt)`. Parametric arc length over `[a, b]` (traversed once) integrates speed: `L = int_a^b sqrt((dx/dt)^2 + (dy/dt)^2) dt`.',
        examples: [
          'For `x = t^2 + 1, y = t^3 - 3t`: `dy/dx = (3t^2 - 3) / (2t)` (at `t = 2`, slope `9 / 4`), and `d^2y/dx^2 = (d/dt[(3/2)t - (3/2)t^(-1)]) / (2t) = (3/2 + 3/(2t^2)) / (2t) = 15 / 32` at `t = 2`.',
          'For `x = 3t^2, y = 2t^3` on `[0, 2]`: `L = int_0^2 sqrt(36t^2 + 36t^4) dt = int_0^2 6t sqrt(1 + t^2) dt = 2(5^(3/2) - 1)`.',
        ],
        nonExamples: [
          'Computing `d^2y/dx^2` as `y-double-prime(t) / x-double-prime(t)`, which fails completely (`12 / 2 = 6 != 15 / 32` above!).',
          'Forgetting to check whether `dx/dt` and `dy/dt` vanish simultaneously (which requires L-Hopital Rule).',
        ],
        misconception: 'Dividing `y-double-prime(t)` by `x-double-prime(t)` for `d^2y/dx^2` is the #1 Unit 9 trap on the AP Calculus BC exam.',
        dataRows: [
          ['`x = t^2 + 1, y = t^3 - 3t` at `t = 2`', '`dy/dx = 9 / 4`, `d^2y/dx^2 = 15 / 32`', 'NEVER divide `y-double-prime` by `x-double-prime`'],
          ['Horizontal vs. Vertical tangent', 'Horiz: `dy/dt = 0, dx/dt != 0`; Vert: reverse', 'Both zero -> indeterminate (`0/0`)'],
          ['`x = 5 cos(2t), y = 5 sin(2t)` on `[0, pi]`', 'Speed `10` -> length `int_0^pi 10 dt = 10 pi`', 'Watch `2t` traversing circle cleanly once'],
        ],
        retrieval: [
          'Compute BOTH `dy/dx` and `d^2y/dx^2` at `t = 2` for `x(t) = t^2 + 1, y(t) = t^3 - 3t`.',
          'Compute the exact arc length of `x = 3t^2, y = 2t^3` for `0 <= t <= 2`.',
        ],
        transfer: 'Every time a problem asks for concavity `d^2y/dx^2` of a parametric curve, write `d/dt(dy/dx) / (dx/dt)` in bold before differentiating.',
        check: {
          prompt: 'For the parametric curve `x(t) = t^2 + 1` and `y(t) = t^3 - 3t`, what is the exact value of `d^2y/dx^2` at `t = 2`?',
          choices: [
            'Exact value 15/32',
            'Exact value 6',
            'Exact quotient 15/8',
            'Exact value 9/4',
          ],
          answerIndex: 0,
          rationale: 'First `dy/dx = (3t^2 - 3) / (2t) = 1.5t - 1.5t^(-1)`, so `d/dt[dy/dx] = 1.5 + 1.5t^(-2) = 15/8` at `t = 2`; dividing by `dx/dt = 4` gives `15 / 32`.',
        },
      },
      {
        heading: 'Vector-Valued Functions, 2D Velocity/Acceleration, Speed, and Total Distance',
        keyTerms: ['Position Vector r(t)', 'Velocity Vector v(t)', 'Acceleration Vector a(t)', 'Scalar Speed ||v(t)||', 'Componentwise Integration'],
        content: 'A planar particle position vector `r(t) = <x(t), y(t)>` differentiates and integrates COMPONENTWISE: velocity is `v(t) = <x-prime(t), y-prime(t)>` (a vector), acceleration is `a(t) = <x-double-prime(t), y-double-prime(t)>` (a vector), and SPEED is the non-negative scalar magnitude `||v(t)|| = sqrt((x-prime(t))^2 + (y-prime(t))^2)`. Given initial position `r(a) = <x_0, y_0>` and velocity `v(t)`, position at time `b` is `r(b) = <x_0 + int_a^b x-prime(t) dt, y_0 + int_a^b y-prime(t) dt>`, displacement vector is `<int_a^b x-prime dt, int_a^b y-prime dt>`, and TOTAL DISTANCE traveled is `int_a^b sqrt((x-prime(t))^2 + (y-prime(t))^2) dt` (identical to parametric arc length!).',
        examples: [
          'If `v(t) = <3t^2, 4t^2>`, at `t = 2`, `v(2) = <12, 16>`, giving scalar speed `sqrt(144 + 256) = 20` and acceleration `a(2) = <12, 16>`.',
          'If `r(0) = <2, -1>` and `v(t) = <4t, 3t^2>`, then `r(2) = <2 + 8, -1 + 8> = <10, 7>`.',
        ],
        nonExamples: [
          'Adding component speeds `|x-prime| + |y-prime|` instead of Euclidean magnitude `sqrt((x-prime)^2 + (y-prime)^2)`.',
          'Forgetting the initial coordinates `<x_0, y_0>` when finding position `r(b)` from `v(t)`.',
        ],
        misconception: 'Reporting velocity or acceleration as a single scalar slope `dy/dx` instead of a 2D vector `<dx/dt, dy/dt>` loses AP vector-notation points.',
        dataRows: [
          ['`v(t) = <3t^2, 4t^2>` at `t = 2`', 'Speed `||v(2)|| = sqrt(12^2 + 16^2) = 20`', 'Speed is a scalar, never a vector'],
          ['`r(0) = <2, -1>`, `v(t) = <4t, 3t^2>`', '`r(2) = <10, 7>` via component integrals', 'Must add initial `<2, -1>`!'],
          ['`v(t) = <cos t, sin t>` on `[0, pi]`', 'Displacement `<0, 2>`, total distance `pi`', 'Distance integrates `||v(t)|| = 1`'],
        ],
        retrieval: [
          'Distinguish displacement vector, final position vector, and total distance traveled for a 2D particle.',
          'Given `r(0) = <2, -1>` and `v(t) = <4t, 3t^2>`, find `r(2)` and `a(2)`.',
        ],
        transfer: 'Keep vectors in angle brackets `< , >` for position, velocity, acceleration, and displacement; keep speed and total distance as non-negative scalars.',
        check: {
          prompt: 'A particle moves with velocity `v(t) = <4t, 3t^2>` and initial position `r(0) = <2, -1>`. What is its exact position vector `r(2)`?',
          choices: [
            'Position vector <10, 7>',
            'Position vector <8, 8>',
            'Position vector <10, 9>',
            'Position vector <6, 7>',
          ],
          answerIndex: 0,
          rationale: 'Integrating componentwise gives `x(2) = 2 + int_0^2 4t dt = 2 + 8 = 10` and `y(2) = -1 + int_0^2 3t^2 dt = -1 + 8 = 7`, yielding `<10, 7>`.',
        },
      },
      {
        heading: 'Polar Derivatives (dy/dx) and Polar Area (Single Curve and Between Two Curves)',
        keyTerms: ['Polar Slope dy/dx', 'x = r cos(theta), y = r sin(theta)', 'Single Polar Area (1/2) int r^2 dtheta', 'Shared Polar Area', 'Outer^2 - Inner^2'],
        content: 'For a polar curve `r = f(theta)`, treat `theta` as a parameter via `x(theta) = r cos(theta)` and `y(theta) = r sin(theta)`. By the Product Rule, `dy/dx = (r-prime sin(theta) + r cos(theta)) / (r-prime cos(theta) - r sin(theta))` (note: `dr/dtheta` is the rate of change of radial distance, NOT the Cartesian slope `dy/dx`!). Polar area sweeps infinitesimal circular sectors `dA = (1/2) r^2 dtheta`: for a single curve, `A = (1/2) int_alpha^beta (r(theta))^2 dtheta`. Between two curves (`r_outer >= r_inner >= 0` on `[alpha, beta]`), `A = (1/2) int_alpha^beta (r_outer^2 - r_inner^2) dtheta`—NEVER `(r_outer - r_inner)^2`! For overlapping regions (shared interior of two curves), find intersection angles first and split into two separate single-curve sector integrals.',
        examples: [
          'For cardioid `r = 2 + 2 cos(theta)`, at `theta = pi / 2` (`r = 2, r-prime = -2`), `dy/dx = (-2(1) + 0) / (0 - 2(1)) = 1`, and full area is `(1/2) int_0^(2pi) (2 + 2 cos t)^2 dt = 6 pi`.',
          'Area inside `r = 3 cos(theta)` and outside `r = 1 + cos(theta)` intersects at `theta = +-pi / 3`, giving `2 * (1/2) int_0^(pi/3) (9 cos^2 t - (1 + cos t)^2) dt = pi`.',
        ],
        nonExamples: [
          'Forgetting the leading `1 / 2` factor in polar area `(1/2) int r^2 dtheta`.',
          'Integrating an odd-petal rose `r = 4 cos(3 theta)` from `0` to `2 pi` instead of `0` to `pi` (which double-counts every petal!).',
        ],
        misconception: 'Using `(r_outer - r_inner)^2` instead of `r_outer^2 - r_inner^2` or misidentifying the `theta`-limits where `r = 0` is the main cause of lost polar-area points.',
        dataRows: [
          ['Cardioid `r = 2 + 2 cos(theta)` at `pi / 2`', 'Slope `dy/dx = 1`; total area `= 6 pi`', 'Do NOT report `dr/dtheta = -2` as slope'],
          ['One petal of rose `r = 4 cos(3 theta)`', '`(1/2) int_(-pi/6)^(pi/6) 16 cos^2(3t) dt = 4 pi / 3`', 'Solve `cos(3t) = 0` for petal bounds `+-pi/6`'],
          ['Inside `3 cos t`, outside `1 + cos t`', '`int_0^(pi/3) (9 cos^2 t - (1 + cos t)^2) dt = pi`', 'Square EACH `r` separately (`R^2 - r^2`)'],
        ],
        retrieval: [
          'Compute `dy/dx` at `theta = pi / 2` and the full enclosed area of `r = 2 + 2 cos(theta)`.',
          'Find the exact area inside one petal of `r = 4 cos(3 theta)`.',
        ],
        transfer: 'Always solve `r(theta) = 0` for petal bounds and `r_1(theta) = r_2(theta)` for intersection bounds BEFORE writing any polar area integral.',
        check: {
          prompt: 'What is the exact area enclosed by ONE petal of the three-petal rose `r = 4 cos(3 theta)`?',
          choices: [
            'Area 4 pi / 3',
            'Area 8 pi / 3',
            'Area 4 pi',
            'Area 2 pi / 3',
          ],
          answerIndex: 0,
          rationale: 'Setting `cos(3 theta) = 0` bounds one petal on `[-pi/6, pi/6]`; integrating `(1/2) int_(-pi/6)^(pi/6) 16 cos^2(3t) dt = 4 int (1 + cos(6t)) dt` gives `4(pi/3) = 4 pi / 3`.',
        },
      },
    ],
  },

  // ===================== UNIT 10: INFINITE SEQUENCES AND SERIES =====================
  {
    unit: 10,
    summary: 'Test convergence of infinite series, distinguish absolute vs. conditional convergence, bound alternating and Taylor errors, and build power/Maclaurin series.',
    objective: 'Master the complete BC convergence toolkit, Alternating & Lagrange error bounds, intervals of convergence, and Taylor/Maclaurin representations.',
    sections: [
      {
        heading: 'Partial Sums, Geometric & Telescoping Series, nth-Term, Integral, and p-Series Tests',
        keyTerms: ['Sequence of Partial Sums', 'Geometric Sum a / (1 - r)', 'nth-Term Test for Divergence', 'Integral Test', 'p-Series & Harmonic'],
        content: 'An infinite series `sum a_n` converges to `S` if and only if its sequence of PARTIAL SUMS `S_N = sum_{n=1}^N a_n` converges to finite `S`. Always run the nth-Term Test first: if `lim_{n -> inf} a_n != 0`, the series DIVERGES immediately—CAUTION: `lim a_n = 0` proves NOTHING by itself (the Harmonic Series `sum 1/n` diverges!). Exact sums come mainly from Geometric series (`sum a r^n = first_term / (1 - r)` iff `|r| < 1`), Telescoping series, and known Maclaurin values. For positive continuous decreasing `f(n) = a_n`, the Integral Test states `sum a_n` and `int_k^inf f(x) dx` share convergence (establishing `p`-series `sum 1 / n^p` converges iff `p > 1`).',
        examples: [
          'Shifted geometric `sum_{n=2}^inf 3 (-1/4)^n` has first term `a = 3/16` and ratio `r = -1/4`, summing to `(3/16) / (1 - (-1/4)) = 3 / 20`.',
          'For `sum_{n=2}^inf 1 / (n (ln n)^2)`, `f(x)` is positive, continuous, decreasing for `x >= 2`, and `int_2^inf dx / (x (ln x)^2) = 1 / ln(2) < inf`, proving convergence.',
        ],
        nonExamples: [
          'Claiming `sum 1 / n` converges because `lim_{n -> inf} 1 / n = 0`; the nth-Term Test can ONLY prove divergence, NEVER convergence!',
          'Using `a = 3` instead of the actual starting term `3/16` in `sum_{n=2}^inf 3 (-1/4)^n`.',
        ],
        misconception: 'Using the nth-Term Test to claim convergence when `a_n -> 0` is the single deadliest conceptual error in AP Calculus BC Unit 10.',
        dataRows: [
          ['`sum_{n=2}^inf 3 (-1/4)^n`', 'First term `3/16`, `r = -1/4` -> sum `3 / 20`', 'Always plug starting index `n = 2` for `a`'],
          ['`lim a_n = 0` (e.g., `1 / n`)', 'nth-Term Test is INCONCLUSIVE', 'Can NEVER prove convergence'],
          ['`sum 1 / n^p` (`p`-series)', 'Converges iff `p > 1`; diverges for `p <= 1`', 'Harmonic `p = 1` diverges'],
        ],
        retrieval: [
          'Compute the exact sum of `sum_{n=2}^inf 3 (-1/4)^n`.',
          'State all three conditions required before invoking the Integral Test on `sum_{n=2}^inf 1 / (n (ln n)^2)`.',
        ],
        transfer: 'Before computing any geometric sum, circle the starting index (`n = 0, 1, 2, ...`) and write `first_term = ...` explicitly.',
        check: {
          prompt: 'What is the exact sum of the shifted geometric series `sum_{n=2}^inf 3 * (-1 / 4)^n`?',
          choices: [
            'Exact sum 3/20',
            'Exact value 12/5',
            'Exact sum 1/4',
            'Exact sum 3/12',
          ],
          answerIndex: 0,
          rationale: 'Since `|r| = |-1/4| < 1`, the series converges to `first_term / (1 - r) = (3 / 16) / (1 + 1 / 4) = (3 / 16) * (4 / 5) = 3 / 20`.',
        },
      },
      {
        heading: 'Comparison, Alternating Series, Ratio Test, Absolute/Conditional Convergence, and AST Error Bound',
        keyTerms: ['Direct & Limit Comparison', 'Alternating Series Test', 'Ratio Test', 'Absolute vs. Conditional Convergence', 'Alternating Series Error Bound'],
        content: 'For positive series resembling `p`-series or geometric series, use Direct Comparison or Limit Comparison (`lim a_n / b_n = L`, finite `L > 0` -> both behave identically). For factorials (`n!`) or exponentials (`c^n`), use the Ratio Test (`L = lim |a_{n+1} / a_n|`: converges absolutely if `L < 1`, diverges if `L > 1`, inconclusive if `L = 1`—so Ratio Test NEVER resolves pure `p`-series!). For alternating `sum (-1)^n b_n` (`b_n > 0`), the Alternating Series Test (AST) proves convergence if `b_n` decreases to `0`. A series converges ABSOLUTELY if `sum |a_n|` converges, and CONDITIONALLY if `sum a_n` converges while `sum |a_n|` diverges (classic example: alternating harmonic `sum (-1)^(n+1) / n`). When AST conditions hold, the truncation error `|S - S_N|` is strictly bounded by the magnitude of the FIRST OMITTED TERM `b_{N+1}`!',
        examples: [
          'For `sum_{n=1}^inf (-1)^(n+1) / n^3`, approximating with the first 3 terms leaves `|S - S_3| <= |a_4| = 1 / 4^3 = 1 / 64`.',
          'For `sum (-1)^n / sqrt(n)`, `sum 1 / n^(1/2)` diverges (`p = 1/2 <= 1`) while AST confirms convergence, proving CONDITIONAL convergence.',
        ],
        nonExamples: [
          'Applying the Alternating Series Error Bound to a non-alternating series or one whose terms do not decrease monotonically to `0`.',
          'Using the Ratio Test on `sum 1 / (n^2 + 3)` (yields `L = 1`, inconclusive—use Limit Comparison with `1 / n^2` instead!).',
        ],
        misconception: 'Using the `N`th included term `|a_N|` instead of the `(N + 1)`st FIRST OMITTED term `|a_{N+1}|` for the Alternating Series Error Bound.',
        dataRows: [
          ['`sum (-1)^(n+1) / n^3` using `S_3`', 'AST error bound `|R_3| <= 1 / 4^3 = 1 / 64`', 'Use FIRST omitted term (`n = 4`), not `n = 3`'],
          ['`sum (-1)^n / sqrt(n)`', 'Conditionally convergent (AST yes, `p=1/2` no)', 'NOT absolutely convergent'],
          ['`sum 3^n / n!`', 'Ratio Test `L = lim 3 / (n + 1) = 0 < 1`', 'Factorials beat all exponentials'],
        ],
        retrieval: [
          'Distinguish absolute convergence from conditional convergence using `sum (-1)^n / n` and `sum (-1)^n / n^2`.',
          'Bound the error in approximating `sum_{n=1}^inf (-1)^(n+1) / n^3` with its first three terms.',
        ],
        transfer: 'On FRQs, explicitly state ALL THREE AST criteria ("alternates in sign, `|a_n|` decreases to `0`") before invoking the Alternating Series Error Bound.',
        check: {
          prompt: 'The convergent alternating series `sum_{n=1}^inf (-1)^(n + 1) / n^3` is approximated using its first 3 terms (`S_3`). What is the tightest Alternating Series Error Bound on `|S - S_3|`?',
          choices: [
            'Error bound 1/64',
            'Error bound 1/27',
            'Error bound 1/125',
            'Error bound 1/16',
          ],
          answerIndex: 0,
          rationale: 'Because terms alternate and decrease to `0`, `|S - S_3|` is bounded by the magnitude of the first omitted (`n = 4`) term: `|a_4| = 1 / 4^3 = 1 / 64`.',
        },
      },
      {
        heading: 'Taylor/Maclaurin Series, Lagrange Error Bound, and Interval of Convergence',
        keyTerms: ['Taylor Polynomial P_n(x)', 'Lagrange Error Bound', 'Radius & Interval of Convergence', 'Endpoint Testing', 'Known Maclaurin Benchmarks'],
        content: 'The `n`th-degree Taylor polynomial centered at `x = a` is `P_n(x) = sum_{k=0}^n (f^(k)(a) / k!) (x - a)^k`. Its remainder satisfies the LAGRANGE ERROR BOUND `|R_n(x)| <= (M / (n + 1)!) |x - a|^(n + 1)`, where `M = max |f^(n+1)(z)|` over all `z` between `a` and `x`. To find the Interval of Convergence of a power series `sum c_n (x - a)^n`, apply the Ratio Test to find radius `R` (`|x - a| < R`), then TEST BOTH ENDPOINTS `x = a - R` and `x = a + R` individually using numerical series tests! Memorize four core Maclaurin series and manipulate them by substitution, multiplication, differentiation, and term-by-term integration: `e^x = sum x^n / n!`, `sin(x) = sum (-1)^n x^(2n+1) / (2n+1)!`, `cos(x) = sum (-1)^n x^(2n) / (2n)!`, and `1 / (1 - x) = sum x^n` (`|x| < 1`).',
        examples: [
          'For `sum_{n=1}^inf (x - 3)^n / (n * 2^n)`: Ratio Test gives `|x - 3| / 2 < 1 -> R = 2`, open `(1, 5)`. At `x = 1`, `sum (-1)^n / n` converges (AST); at `x = 5`, `sum 1 / n` diverges (harmonic) -> IOC is `[1, 5)`.',
          'For `f(x) = x^2 e^(-3x)`, substituting `-3x` into `e^u` and multiplying by `x^2` makes the `x^5` term `x^2 * (-3x)^3 / 3! = (-27 / 6) x^5 = -4.5 x^5`.',
        ],
        nonExamples: [
          'Reporting open `(1, 5)` as the Interval of Convergence without testing endpoints `x = 1` and `x = 5`.',
          'Using `n!` instead of `(n + 1)!` (or `f^(n)` instead of `f^(n+1)`) in the Lagrange Error Bound.',
        ],
        misconception: 'Forgetting to test BOTH endpoints of a power series interval of convergence—or forgetting `k!` in `c_k = f^(k)(a) / k!`—costs points on nearly every BC FRQ #6.',
        dataRows: [
          ['`sum (x - 3)^n / (n * 2^n)`', 'Radius `R = 2`, Interval of Convergence `[1, 5)`', 'Must test `x = 1` (conv) and `x = 5` (div)'],
          ['Lagrange bound for `P_3(0.5)` of `e^x` (`M = 2`)', '`|R_3(0.5)| <= 2 * (0.5)^4 / 4! = 1 / 192`', 'Use `(n + 1) = 4` exponent and `4!`'],
          ['Coeff of `x^5` in `x^2 e^(-3x)`', '`(-3)^3 / 3! = -27 / 6 = -9 / 2`', 'Do NOT differentiate `x^2 e^(-3x)` five times!'],
        ],
        retrieval: [
          'Find the exact radius and interval of convergence of `sum_{n=1}^inf (x - 3)^n / (n * 2^n)`.',
          'Compute the Lagrange Error Bound for approximating `e^(0.5)` with `P_3(x)` centered at `0` using `e^(0.5) < 2`.',
        ],
        transfer: 'NEVER differentiate a composite like `x^2 e^(-3x)` or `sin(x^2)` five times—substitute into the memorized Maclaurin expansion and read off `f^(k)(0) = k! * c_k`!',
        check: {
          prompt: 'What is the exact interval of convergence of the power series `sum_{n=1}^inf (x - 3)^n / (n * 2^n)`?',
          choices: [
            'Left-closed interval [1, 5)',
            'Open interval (1, 5)',
            'Closed interval [1, 5]',
            'Right-closed interval (1, 5]',
          ],
          answerIndex: 0,
          rationale: 'Ratio Test gives `|x - 3| / 2 < 1`, so `1 < x < 5` (`R = 2`). At `x = 1`, `sum (-1)^n / n` converges by AST; at `x = 5`, `sum 1 / n` diverges (harmonic), yielding `[1, 5)`.',
        },
      },
    ],
  },
];

function buildCalcBcDiagrams(chapters) {
  const specs = [
    {
      unit: 1,
      sec: 0,
      id: 'ap-calcbc-diag-u1-limits',
      title: 'Limit Evaluation, Continuity, Asymptotes, and IVT Pipeline',
      caption: 'Maps direct substitution, 0/0 algebraic cleanup, three-part continuity, radical signs at -inf, and IVT guarantees.',
      altText: 'Four-node Unit 1 flowchart moving from limit evaluation and squeeze bounds through continuity verification to asymptotic sign checks and IVT existence.',
      nodes: [
        { id: 'n1', label: '1. Evaluate Limit', detail: 'Try direct substitution; resolve 0/0 via factoring, conjugates, or sin(u)/u.' },
        { id: 'n2', label: '2. Squeeze & Bounds', detail: 'Trap oscillating terms between shared-limit bounds when algebra stalls.' },
        { id: 'n3', label: '3. Three-Part Continuity', detail: 'Confirm f(c) defined, two-sided limit exists, and lim f(x) = f(c).' },
        { id: 'n4', label: '4. Asymptotes & IVT', detail: 'Track sqrt(x^2) = -x for x < 0; apply IVT only on closed continuous intervals.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'oscillating 0/0 forms' },
        { from: 'n2', to: 'n3', label: 'compare limit against f(c)' },
        { from: 'n3', to: 'n4', label: 'continuous on [a, b] unlocks IVT' },
      ],
    },
    {
      unit: 2,
      sec: 0,
      id: 'ap-calcbc-diag-u2-diff-basics',
      title: 'Derivative Definition, Differentiability, and Core Differentiation Rules',
      caption: 'Connects difference quotients and differentiability to power, exponential, logarithmic, product, quotient, and trig rules.',
      altText: 'Four-node Unit 2 diagram linking limit definitions and differentiability to core algebraic, transcendental, and product/quotient derivative rules.',
      nodes: [
        { id: 'n1', label: '1. Limit Definition', detail: 'Spot (f(a+h)-f(a))/h and (f(x)-f(a))/(x-a) as instant slopes f-prime(a).' },
        { id: 'n2', label: '2. Diff -> Continuous', detail: 'Differentiable implies continuous; corners, cusps, vertical tangents fail.' },
        { id: 'n3', label: '3. Power & Transcendental', detail: 'Rewrite radicals/fractions to x^p; apply e^x, a^x ln(a), 1/x, sin/cos.' },
        { id: 'n4', label: '4. Product/Quotient/Trig', detail: 'Apply f-prime g + f g-prime and (f-prime g - f g-prime)/g^2; negate co-functions.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'existence of finite derivative' },
        { from: 'n2', to: 'n3', label: 'apply symbolic rules' },
        { from: 'n3', to: 'n4', label: 'combine via product & quotient rules' },
      ],
    },
    {
      unit: 3,
      sec: 0,
      id: 'ap-calcbc-diag-u3-chain-implicit',
      title: 'Chain Rule, Implicit Curves, Inverse Slopes, and Higher-Order Patterns',
      caption: 'Visualizes nested differentiation layers, implicit dy/dx isolation, reciprocal inverse slopes, and logarithmic differentiation.',
      altText: 'Four-stage Unit 3 flow from Chain Rule composition through implicit differentiation and inverse-function reciprocal slopes to higher-order derivatives.',
      nodes: [
        { id: 'n1', label: '1. Chain Rule Layers', detail: 'Differentiate outer-to-inner multiplying by every inner derivative.' },
        { id: 'n2', label: '2. Implicit dy/dx', detail: 'Attach dy/dx to every y-term; apply Product Rule to xy; isolate dy/dx.' },
        { id: 'n3', label: '3. Inverse & Inverse Trig', detail: '(f^-1)-prime(b) = 1 / f-prime(a) where f(a) = b; master arcsin & arctan.' },
        { id: 'n4', label: '4. Log Diff & Higher Order', detail: 'Take ln(y) for x^x; substitute dy/dx when finding implicit d^2y/dx^2.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'treat y as y(x)' },
        { from: 'n2', to: 'n3', label: 'differentiate f(g(x)) = x' },
        { from: 'n3', to: 'n4', label: 'repeat for higher-order slopes' },
      ],
    },
    {
      unit: 4,
      sec: 1,
      id: 'ap-calcbc-diag-u4-context',
      title: 'Contextual Rates, Motion Speed, Related Rates, and L-Hopital Workflow',
      caption: 'Organizes contextual unit statements, v/a speed sign checks, related-rates timing, tangent error signs, and L-Hopital prerequisites.',
      altText: 'Four-node Unit 4 diagram connecting contextual rate interpretation, rectilinear speed checks, related-rates implicit d/dt, and L-Hopital limit verification.',
      nodes: [
        { id: 'n1', label: '1. Motion & Units', detail: 'Speed increases iff v(t) and a(t) share sign; always pair output/input units.' },
        { id: 'n2', label: '2. Related Rates d/dt', detail: 'Write general equation, differentiate w.r.t. t, THEN plug snapshot values.' },
        { id: 'n3', label: '3. Tangent Concavity', detail: 'Concave up -> tangent underestimates; concave down -> tangent overestimates.' },
        { id: 'n4', label: '4. L-Hopital Guard', detail: 'Confirm separate 0/0 or inf/inf limits first; use ln(y) for 1^inf forms.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'link multiple time rates' },
        { from: 'n2', to: 'n3', label: 'linearize local change' },
        { from: 'n3', to: 'n4', label: 'resolve indeterminate ratios' },
      ],
    },
    {
      unit: 5,
      sec: 0,
      id: 'ap-calcbc-diag-u5-analytical',
      title: 'MVT, Candidates Test, Derivative Sign Tests, and Global Optimization',
      caption: 'Shows how theorem hypotheses, f-prime sign changes, and f-double-prime concavity prove local and global extrema rigorously.',
      altText: 'Four-node Unit 5 flow linking MVT/EVT hypotheses through First and Second Derivative Tests to f-prime graph translation and applied optimization.',
      nodes: [
        { id: 'n1', label: '1. MVT & EVT Setup', detail: 'Verify closed continuity [a,b] and open differentiability (a,b) upfront.' },
        { id: 'n2', label: '2. Extrema Tests', detail: '1st Deriv Test checks f-prime sign flip; 2nd Deriv checks f-double-prime at f-prime=0.' },
        { id: 'n3', label: '3. Inflection & f-prime Graph', detail: 'Inflection requires f-double-prime sign change (extrema of f-prime graph).' },
        { id: 'n4', label: '4. Global Justification', detail: 'Compare critical points + endpoints (Candidates Test) or single sign change.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'locate critical points' },
        { from: 'n2', to: 'n3', label: 'classify curvature & shifts' },
        { from: 'n3', to: 'n4', label: 'prove absolute optimum' },
      ],
    },
    {
      unit: 6,
      sec: 1,
      id: 'ap-calcbc-diag-u6-integration',
      title: 'AP Calculus BC Integration Technique Selection & Improper Limit Guard',
      caption: 'Guides rapid selection among u-substitution, completing the square, Integration by Parts, Linear Partial Fractions, and Improper Integrals.',
      altText: 'Four-stage Unit 6 integration decision flow moving from FTC and u-sub through BC Integration by Parts and Partial Fractions to Improper Integral limit evaluation.',
      nodes: [
        { id: 'n1', label: '1. FTC & u-Sub First', detail: 'Check direct antiderivatives, u-sub (convert bounds!), and long division.' },
        { id: 'n2', label: '2. Parts (BC Only)', detail: 'Use LIATE for products, ln(x), arctan(x), tabular x^k trig/exp, or cyclic pairs.' },
        { id: 'n3', label: '3. Partial Fractions (BC)', detail: 'Factor distinct linear denominators into A/(x-r1) + B/(x-r2) -> logs.' },
        { id: 'n4', label: '4. Improper Limits (BC)', detail: 'Replace inf or vertical-asymptote bounds with formal lim; check p-thresholds.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'products resisting u-sub' },
        { from: 'n2', to: 'n3', label: 'rational factorable denominators' },
        { from: 'n3', to: 'n4', label: 'unbounded domains or singularities' },
      ],
    },
    {
      unit: 7,
      sec: 1,
      id: 'ap-calcbc-diag-u7-diffeq',
      title: 'Differential Equations: Slope Fields, Euler Steps, Separation, and Logistic Curves',
      caption: 'Integrates qualitative slope fields, numerical Euler stepping, exact separable solutions, and BC logistic growth invariants.',
      altText: 'Four-stage Unit 7 differential equation workflow spanning slope-field inspection, Euler stepping, separation of variables, and logistic carrying-capacity analysis.',
      nodes: [
        { id: 'n1', label: '1. Slope Fields', detail: 'Test vertical/horizontal invariance, zero slopes, and quadrant signs.' },
        { id: 'n2', label: '2. Euler Method (BC)', detail: 'Iterate y_{k+1} = y_k + h*F(x_k, y_k); concavity tells over/underestimate.' },
        { id: 'n3', label: '3. Separate & Solve', detail: 'Separate y dy = g(x) dx, add +C immediately, solve C from (x0, y0).' },
        { id: 'n4', label: '4. Logistic Model (BC)', detail: 'dP/dt = kP(1-P/K): limit K, inflection at K/2, peak rate kK/4.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'march numerically along slopes' },
        { from: 'n2', to: 'n3', label: 'find exact closed form when separable' },
        { from: 'n3', to: 'n4', label: 'apply partial-fraction logistic model' },
      ],
    },
    {
      unit: 8,
      sec: 2,
      id: 'ap-calcbc-diag-u8-apps',
      title: 'Accumulation, Areas, Cross-Section/Washer Volumes, and BC Arc Length',
      caption: 'Summarizes how definite integrals compute average values, areas, 3D volumes, and smooth planar curve lengths.',
      altText: 'Four-node Unit 8 integration-applications diagram covering average value and distance, 2D area setup, 3D cross-section and washer volumes, and BC arc length.',
      nodes: [
        { id: 'n1', label: '1. Average & Distance', detail: 'f_avg = (1/(b-a)) int f; total distance = int |v(t)| dt (never |int v|).' },
        { id: 'n2', label: '2. Area in x or y', detail: 'Integrate (top - bottom) dx or (right - left) dy; split at intersections.' },
        { id: 'n3', label: '3. Cross Sections & Washers', detail: 'Integrate A(x) dx or pi(R^2 - r^2) dx; measure radii positively from axis.' },
        { id: 'n4', label: '4. Arc Length (BC)', detail: 'Integrate sqrt(1 + (dy/dx)^2) dx (or dx/dy); simplify radical cleanly.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'signed vs unsigned region measures' },
        { from: 'n2', to: 'n3', label: 'sweep 2D slices into 3D solids' },
        { from: 'n3', to: 'n4', label: 'accumulate differential arc ds' },
      ],
    },
    {
      unit: 9,
      sec: 1,
      id: 'ap-calcbc-diag-u9-param-polar',
      title: 'Parametric Calculus, 2D Vector Motion, and Polar Geometry (BC Unit 9)',
      caption: 'Connects parametric first/second derivatives, vector speed/position integrals, polar dy/dx, and polar sector area.',
      altText: 'Four-node Unit 9 BC diagram mapping parametric slope and concavity, vector motion components, polar slopes via Product Rule, and polar sector areas.',
      nodes: [
        { id: 'n1', label: '1. Parametric Slopes', detail: 'dy/dx = (dy/dt)/(dx/dt); d^2y/dx^2 = d/dt(dy/dx) / (dx/dt).' },
        { id: 'n2', label: '2. Vector Motion', detail: 'v = <x-prime, y-prime>; speed = ||v||; distance = int ||v|| dt; add r(a).' },
        { id: 'n3', label: '3. Polar dy/dx', detail: 'Differentiate x = r cos t, y = r sin t via Product Rule; divide dy/dt by dx/dt.' },
        { id: 'n4', label: '4. Polar Area', detail: '(1/2) int r^2 dt (single) or (1/2) int (R^2 - r^2) dt (between); find theta bounds.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'interpret (x(t), y(t)) as motion' },
        { from: 'n2', to: 'n3', label: 'parametrize polar curves by theta' },
        { from: 'n3', to: 'n4', label: 'integrate circular sector elements' },
      ],
    },
    {
      unit: 10,
      sec: 2,
      id: 'ap-calcbc-diag-u10-series',
      title: 'Infinite Series Convergence Tests, Error Bounds, and Taylor Power Series',
      caption: 'Organizes the full BC Unit 10 workflow from nth-term divergence and test selection through error bounds to Taylor series and endpoints.',
      altText: 'Four-stage Unit 10 BC series flowchart spanning nth-term/geometric/p-series triage, comparison/AST/Ratio tests, Alternating & Lagrange error bounds, and Taylor IOC.',
      nodes: [
        { id: 'n1', label: '1. Triage & Exact Sums', detail: 'Check nth-term != 0 first; spot geometric a/(1-r), telescoping, and p-series.' },
        { id: 'n2', label: '2. Convergence Tests', detail: 'Ratio for n!/c^n; Limit Comp for rational powers; AST for alternating terms.' },
        { id: 'n3', label: '3. Error Bounds', detail: 'AST bound <= |first omitted term|; Lagrange <= M |x-a|^(n+1) divided by (n+1)! factorial.' },
        { id: 'n4', label: '4. Taylor & IOC', detail: 'Build from e^x, sin x, cos x, 1/(1-x); Ratio Test for R + test BOTH endpoints.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'when a_n -> 0, run convergence test' },
        { from: 'n2', to: 'n3', label: 'quantify partial-sum truncation error' },
        { from: 'n3', to: 'n4', label: 'represent functions as power series' },
      ],
    },
  ];

  const diagrams = specs.map((spec) => {
    const unit = CALC_BC_UNITS[spec.unit - 1];
    const chapter = chapters[spec.unit - 1];
    return {
      id: spec.id,
      title: spec.title,
      domainId: unit.id,
      chapterId: chapter.id,
      kind: 'concept-flow',
      caption: spec.caption,
      altText: spec.altText,
      textEquivalent: spec.nodes.map((n) => `${n.label}: ${n.detail}`).join(' -> '),
      nodes: spec.nodes,
      edges: spec.edges,
      references: unitReferences(spec.unit),
      originalSpecification: true,
      essentialVisual: false,
      reviewStatus: 'source-reviewed-editorial-pass',
      reviewNote: 'Original text-first accessible AP Calculus BC concept-flow specification; independent accessibility and mathematics subject-expert review remain pending.',
    };
  });

  const diagramPlacements = specs.map((spec, idx) => ({
    id: `${spec.id}-placement`,
    diagramId: diagrams[idx].id,
    chapterId: chapters[spec.unit - 1].id,
    sectionId: chapters[spec.unit - 1].sections[spec.sec].id,
    position: 'after-section-intro',
    purpose: `Reinforces ${CALC_BC_UNITS[spec.unit - 1].shortLabel} calculus structure with an ordered text-equivalent alternative.`,
  }));

  return { diagrams, diagramPlacements };
}

module.exports = { CALC_BC_CHAPTER_SPECS, buildCalcBcDiagrams };
