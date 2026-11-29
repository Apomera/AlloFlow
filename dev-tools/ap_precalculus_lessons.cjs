#!/usr/bin/env node
'use strict';

// Native AP Precalculus Chapters:
// 3 chapters x 6 rich contentBlocks sections = 18 sections,
// 18 zero-leakage inline knowledge checks, and 6 accessible 4-node diagrams + 6 placements (2 per unit).

const { PRECALC_UNITS, unitReferences } = require('./ap_precalculus_blueprint.cjs');

const PRECALC_CHAPTER_SPECS = [
  // ===================== UNIT 1: POLYNOMIAL AND RATIONAL FUNCTIONS =====================
  {
    unit: 1,
    summary: 'Analyze covariation, rates of change, concavity, polynomial zeros and end behavior, rational asymptotes and holes, binomial expansions, transformations, and algebraic model selection.',
    objective: 'Connect symbolic structure, tables of values, and graphical features across polynomial and rational functions.',
    sections: [
      {
        heading: 'Covariation, Average Rate of Change, Concavity, and Second Differences',
        keyTerms: ['Covariation', 'Average Rate of Change', 'Concave Up', 'Concave Down', 'First Differences', 'Second Differences'],
        content: 'AP Precalculus begins with covariation—tracking how output values `f(x)` change in tandem with input values `x`. On `[a, b]`, the average rate of change equals `(f(b) - f(a)) / (b - a)`, representing the slope of the secant line connecting `(a, f(a))` and `(b, f(b))`. A function is concave UP on an interval when its average rate of change is INCREASING over equal-length input intervals (equivalently, positive second differences), and concave DOWN when its average rate of change is DECREASING (negative second differences). Linear functions exhibit constant first differences and zero second differences, whereas quadratic functions `a x^2 + b x + c` exhibit linear first differences and NONZERO CONSTANT second differences equal to `2 a (dx)^2`.',
        examples: [
          'For `f(x) = x^2 + 3x` on `[2, 6]`, `f(6) = 54` and `f(2) = 10`, giving average rate of change `(54 - 10) / (6 - 2) = 11`.',
          'For `f(x) = 3x^2 - 2x + 5` at `x = 0, 1, 2, 3, 4` (`y = 5, 6, 13, 26, 45`), first differences are `1, 7, 13, 19` and second differences are constantly `6 = 2(3)`.',
        ],
        nonExamples: [
          'Claiming a function is concave up merely because its outputs are increasing; an increasing function whose rates shrink (`4, 2.5, 1`) is concave DOWN.',
          'Comparing raw output differences across UNEQUAL input step widths (`dx = 1` then `dx = 3`) without dividing by `dx`.',
        ],
        misconception: 'Students frequently equate "increasing" with "concave up"; concavity tracks whether the RATE OF CHANGE itself rises or falls, independent of whether `f(x)` rises or falls.',
        dataRows: [
          ['Outputs `2, 10, 15, 17` on `[0,2], [2,4], [4,6]`', 'Rates `4, 2.5, 1` decrease -> increasing & concave down', 'Does not imply concave up despite rising values'],
          ['Constant second differences `d2 = 6` (`dx = 1`)', 'Exact quadratic model with leading coeff `a = 3`', 'Does not imply linear or exponential growth'],
          ['Constant first differences `d1 = -4` (`dx = 1`)', 'Exact linear model with slope `m = -4`', 'Second differences equal zero, not `-4`'],
        ],
        retrieval: [
          'Compute the second differences of `f(x) = 3x^2 - 2x + 5` for `x = 0, 1, 2, 3, 4` and link the constant to `a = 3`.',
          'Sketch or describe a function that is simultaneously DECREASING and CONCAVE UP.',
        ],
        transfer: 'Always compute average rates `(dy / dx)` on consecutive intervals first; if those rates rise, the graph bends upward regardless of sign.',
        check: {
          prompt: 'Over three consecutive equal intervals, a table shows average slopes of `4`, `2.5`, and `1`. Which geometric description fits the curve?',
          choices: [
            'Rising overall while bending downward across the domain',
            'Falling overall while bending upward across the domain',
            'Following an exact straight line with unchanging slope',
            'Oscillating symmetrically around a horizontal midline',
          ],
          answerIndex: 0,
          rationale: 'Positive rates (`4, 2.5, 1 > 0`) indicate outputs are rising, while strictly shrinking rates (`4 > 2.5 > 1`) signify downward bending (concave down).',
        },
      },
      {
        heading: 'Polynomial Extrema, Multiplicity, Complex Conjugate Zeros, and End Behavior',
        keyTerms: ['Leading Term', 'Multiplicity', 'Point of Inflection', 'Complex Conjugate', 'End Behavior', 'Local Extremum'],
        content: 'A polynomial of degree `n` with real coefficients has AT MOST `n` real zeros (exactly `n` complex zeros counting multiplicity) and AT MOST `n - 1` local extrema (turning points). Whenever a real polynomial has a non-real complex zero `a + bi`, its complex conjugate `a - bi` MUST also be a zero, producing the irreducible real quadratic factor `(x - a)^2 + b^2`. At a real zero `r` of multiplicity `m`, the graph CROSSES the x-axis if `m` is odd and TOUCHES/BOUNCES off the x-axis without changing sign if `m` is even. End behavior as `x -> +infinity` or `x -> -infinity` is governed entirely by the leading term `a_n x^n`: even degree sends both tails in the same direction (sign of `a_n`), while odd degree sends tails in opposite directions.',
        examples: [
          'If a degree-4 real polynomial has zeros `2`, `-1`, and `3 + 2i`, the fourth zero MUST be `3 - 2i`, contributing `(x - 3)^2 + 4 = x^2 - 6x + 13`.',
          'For `p(x) = -2(x + 1)^2(x - 3)^3`, degree is `5` and leading term is `-2x^5`, so `p(x) -> -infinity` as `x -> +infinity` and `p(x) -> +infinity` as `x -> -infinity`.',
        ],
        nonExamples: [
          'Assuming a degree-5 polynomial MUST have 4 local extrema; `x^5` has degree 5 yet zero local extrema.',
          'Claiming a real cubic can have zero real zeros; complex roots come in conjugate pairs, so every odd-degree real polynomial has at least one real root.',
        ],
        misconception: 'Many learners forget that complex roots of real-coefficient polynomials ALWAYS arrive in conjugate pairs, miscounting minimum degree from listed roots.',
        dataRows: [
          ['Factor `(x + 1)^2` (even multiplicity `m = 2`)', 'Graph is tangent to x-axis at `x = -1`, no sign flip', 'Does not cross cleanly through the x-axis'],
          ['Zero `3 + 2i` on real-coefficient polynomial', 'Forces partner `3 - 2i` and factor `x^2 - 6x + 13`', 'Cannot leave an unpaired non-real root'],
          ['Leading term `-2x^5` (odd degree, negative coeff)', 'Left tail rises to `+inf`; right tail falls to `-inf`', 'Does not send both tails downward'],
        ],
        retrieval: [
          'Explain why a polynomial of degree 4 with real coefficients can have 0, 2, or 4 real zeros (counting multiplicity), never 1 or 3.',
          'State the end behavior of `p(x) = -2(x + 1)^2(x - 3)^3` using limit notation.',
        ],
        transfer: 'Count degree first by summing every factor exponent, then pair each non-real root with its conjugate immediately.',
        check: {
          prompt: 'A real-coefficient degree-4 polynomial has roots at `2`, `-1`, and `3 + 2i`. Which quadratic expression divides this polynomial evenly?',
          choices: [
            'x^2 - 6x + 13 (subtracting 6x)',
            'x^2 + 6x + 13 (adding 6x)',
            'x^2 - 6x + 5 (constant plus 5)',
            'x^2 - 4x + 13 (subtracting 4x)',
          ],
          answerIndex: 0,
          rationale: 'By the Complex Conjugate Root Theorem, `3 - 2i` is also a root; multiplying `(x - 3 - 2i)(x - 3 + 2i) = (x - 3)^2 + 4` yields `x^2 - 6x + 13`.',
        },
      },
      {
        heading: 'Rational End Behavior, Horizontal/Slant Asymptotes, and Real Zeros',
        keyTerms: ['Rational Function', 'Horizontal Asymptote', 'Slant (Oblique) Asymptote', 'Leading Ratio', 'Real Zero'],
        content: 'A rational function `r(x) = p(x) / q(x)` (polynomials with `q(x) != 0`) reveals its end behavior by comparing the degrees `deg(p)` and `deg(q)`. If `deg(p) < deg(q)`, the denominator dominates and `y = 0` is a horizontal asymptote. If `deg(p) == deg(q)`, the horizontal asymptote equals the ratio of leading coefficients `y = a_n / b_n`. If `deg(p) == deg(q) + 1`, polynomial long division yields `r(x) = (mx + b) + rem / q(x)`, producing the slant (oblique) asymptote `y = mx + b`. Real zeros of `r(x)` occur strictly where the numerator vanishes (`p(c) = 0`) AND the denominator stays nonzero (`q(c) != 0`)—or after canceling common factors, where numerator multiplicity strictly exceeds denominator multiplicity.',
        examples: [
          '`r(x) = (6x^2 - 5x + 1) / (2x^2 + 3x - 4)` has equal degrees `2 = 2`, giving horizontal asymptote `y = 6 / 2 = 3`.',
          'Dividing `(x^2 + 2x - 5) / (x - 1)` gives `(x + 3) - 2 / (x - 1)`, establishing slant asymptote `y = x + 3`.',
        ],
        nonExamples: [
          'Claiming a graph can NEVER cross its horizontal asymptote; horizontal asymptotes describe far-tail behavior only and graphs may cross them at finite `x`.',
          'Calling `x = 4` a zero of `(x - 4)(x + 2) / ((x - 4)(x - 5))`; because `(x - 4)` cancels, `x = 4` is a hole, leaving only `x = -2` as a zero.',
        ],
        misconception: 'Students often memorize "a graph never touches an asymptote," which is true for VERTICAL asymptotes (outside the domain) yet FALSE for horizontal and slant asymptotes.',
        dataRows: [
          ['`deg(p) == deg(q)`: `(6x^2 - 5x + 1)/(2x^2 + 3x - 4)`', 'Horizontal asymptote `y = 3` as `x -> +-inf`', 'Does not block crossing `y = 3` at finite x'],
          ['`deg(p) == deg(q) + 1`: `(x^2 + 2x - 5)/(x - 1)`', 'Slant asymptote `y = x + 3` via division', 'Does not have a horizontal asymptote'],
          ['`deg(p) < deg(q)`: `(4x + 1)/(x^2 + 9)`', 'Horizontal asymptote `y = 0` at both ends', 'Does not diverge to infinity'],
        ],
        retrieval: [
          'Use polynomial division to find the slant asymptote of `(x^2 + 2x - 5) / (x - 1)`.',
          'Explain why a rational graph can intersect its horizontal asymptote even though it never touches a vertical asymptote.',
        ],
        transfer: 'Compare numerator and denominator degrees BEFORE expanding anything; three cases (`<`, `=`, `+1`) instantly lock down end behavior.',
        check: {
          prompt: 'Which line describes the far-end trajectory of `f(x) = (x^2 + 2x - 5) / (x - 1)` as `|x|` grows arbitrarily large?',
          choices: [
            'The oblique line y = x + 3',
            'The horizontal line y = 1',
            'The oblique line y = x + 1',
            'The horizontal line y = 0',
          ],
          answerIndex: 0,
          rationale: 'Performing long division gives `(x^2 + 2x - 5) / (x - 1) = x + 3 - 2 / (x - 1)`; since `-2 / (x - 1) -> 0` for large `|x|`, the curve approaches `y = x + 3`.',
        },
      },
      {
        heading: 'Vertical Asymptotes, Removable Discontinuities (Holes), and Sign Charts',
        keyTerms: ['Vertical Asymptote', 'Hole (Removable Discontinuity)', 'Factored Form', 'Multiplicity Comparison', 'Sign Chart'],
        content: 'Always factor both numerator and denominator of a rational function COMPLETELY before classifying discontinuities where `q(c) = 0`. Suppose `(x - c)` appears to power `m` in the numerator and power `k` in the denominator (`k >= 1`). If `k > m`, then after canceling, `(x - c)^(k - m)` remains in the denominator, creating a VERTICAL ASYMPTOTE at `x = c` where `|r(x)| -> infinity`. If `m >= k` (common factor cancels completely from the denominator), then `x = c` is a HOLE (removable discontinuity) whose y-coordinate is found by evaluating the simplified expression at `x = c`. Sign charts split the number line at every real zero and vertical asymptote to solve rational inequalities accurately.',
        examples: [
          'For `r(x) = (x^2 - 9) / (x^2 - 2x - 3) = (x - 3)(x + 3) / ((x - 3)(x + 1))`, canceling `(x - 3)` leaves `(x + 3) / (x + 1)`, so there is a hole at `(3, 3/2)` and a vertical asymptote at `x = -1`.',
          'For `g(x) = (x - 2) / (x - 2)^3 = 1 / (x - 2)^2`, denominator power `3 > 1` so `x = 2` is STILL a vertical asymptote (both sides rise to `+infinity`).',
        ],
        nonExamples: [
          'Assuming ANY shared factor `(x - c)` guarantees a hole; if denominator multiplicity exceeds numerator multiplicity (`(x - 2) / (x - 2)^2`), a vertical asymptote remains.',
          'Multiplying both sides of `(x + 1) / (x - 3) > 0` by `(x - 3)` without accounting for sign reversal when `x < 3`.',
        ],
        misconception: 'Canceling `(x - 3)` from numerator and denominator does NOT enlarge the domain; `x = 3` remains excluded, showing up visually as an open hole at `(3, 1.5)`.',
        dataRows: [
          ['`(x - 3)(x + 3) / ((x - 3)(x + 1))`', 'Hole at `(3, 1.5)` and VA at `x = -1`', 'Does not place a vertical asymptote at `x = 3`'],
          ['`(x - 2) / (x - 2)^3`', 'VA at `x = 2` since `k = 3 > m = 1`', 'Does not become a removable hole'],
          ['Solving `(x + 1) / (x - 3) >= 0`', 'Includes `x = -1`, excludes `x = 3` (VA)', 'Cannot include `x = 3` in the solution set'],
        ],
        retrieval: [
          'Find both coordinates of the hole and the equation of the vertical asymptote for `(x^2 - 9) / (x^2 - 2x - 3)`.',
          'Why must `x = 3` stay excluded when solving `(x + 1) / (x - 3) >= 0`?',
        ],
        transfer: 'Factor first, compare exponents `(m vs k)` at every denominator root, and plug into the reduced form ONLY to get the hole y-coordinate.',
        check: {
          prompt: 'Where does the removable point discontinuity occur on the graph of `r(x) = (x^2 - 9) / (x^2 - 2x - 3)`?',
          choices: [
            'Quadrant I point (3, 1.5)',
            'x-axis point (-1, 0)',
            'x-axis point (3, 0)',
            'Quadrant II point (-3, 1.5)',
          ],
          answerIndex: 0,
          rationale: 'Factoring gives `(x - 3)(x + 3) / ((x - 3)(x + 1))`; canceling `(x - 3)` leaves `(x + 3) / (x + 1)`, which evaluates at `x = 3` to `6 / 4 = 1.5`.',
        },
      },
      {
        heading: 'Polynomial Division, Binomial Theorem, and Function Transformations',
        keyTerms: ['Remainder Theorem', 'Binomial Theorem', 'Pascal Triangle', 'Horizontal Scaling', 'Rigid Transformation'],
        content: 'Polynomial long division writes `P(x) = Q(x) D(x) + R(x)` with `deg(R) < deg(D)`; by the Remainder Theorem, dividing by `(x - c)` leaves constant remainder `P(c)`, so `(x - c)` is a factor if and only if `P(c) = 0`. The Binomial Theorem expands `(a + b)^n = sum_{k=0}^n C(n, k) a^(n - k) b^k`, letting you extract any single term coefficient directly without full expansion. For transformations `g(x) = a f(b(x - h)) + k`, vertical changes (`a`, `k`) apply directly to `y` (`y_new = a y + k`), while horizontal changes (`b`, `h`) act INVERSELY on `x` (`x_new = x / b + h`). Always factor `b` out of `(bx - c)` as `b(x - c / b)` before reading the horizontal shift!',
        examples: [
          'Dividing `P(x) = 2x^3 - 5x^2 + 4x - 7` by `(x - 3)` yields remainder `P(3) = 54 - 45 + 12 - 7 = 14`.',
          'In `(2x - 1)^5`, the `x^3` term is `C(5, 3) (2x)^3 (-1)^2 = 10 * 8x^3 * 1 = 80x^3`.',
        ],
        nonExamples: [
          'Reading `f(2x - 6)` as a horizontal shift RIGHT by `6`; factoring `f(2(x - 3))` reveals the shift is RIGHT by `3` after compressing horizontally by `1/2`.',
          'Forgetting to raise the coefficient `2` to the 3rd power in `(2x)^3` when applying the Binomial Theorem.',
        ],
        misconception: 'Reading horizontal shift directly from `c` in `f(bx - c)` without factoring out `b` is one of the highest-frequency errors on AP Precalculus transformation questions.',
        dataRows: [
          ['`h(x) = f(2x - 6)` on point `(8, 5)`', 'Solve `2x - 6 = 8 -> x = 7`, mapped to `(7, 5)`', 'Does not shift right by 6 to `(14, 5)`'],
          ['`x^3` term in `(2x - 1)^5`', '`C(5,3) * 2^3 * (-1)^2 = 80`', 'Does not equal `C(5,3) * 2 = 20`'],
          ['`P(x)` divided by `(x - 3)`', 'Constant remainder equals `P(3) = 14`', 'Does not equal `P(-3)`'],
        ],
        retrieval: [
          'Find the coefficient of `x^2 y^4` in the expansion of `(x + 3y)^6` using combinations.',
          'Given `(8, 5)` lies on `y = f(x)`, find the corresponding point on `y = f(2x - 6)` and explain why.',
        ],
        transfer: 'To transform a point `(x0, y0)` on `f` into `g(x) = a f(bx - c) + k`, solve `bx - c = x0` for `x` and compute `y = a y0 + k`.',
        check: {
          prompt: 'What is the numerical coefficient multiplying `x^3` when `(2x - 1)^5` is expanded completely?',
          choices: [
            '80',
            '40',
            '10',
            '160',
          ],
          answerIndex: 0,
          rationale: 'By the Binomial Theorem, the `x^3` term equals `C(5, 3) * (2x)^3 * (-1)^2 = 10 * 8x^3 * 1 = 80x^3`.',
        },
      },
      {
        heading: 'Model Selection, Domain Assumptions, Residuals, and Piecewise Contexts',
        keyTerms: ['Model Selection', 'Contextual Domain', 'Extrapolation', 'Residual', 'Piecewise Function', 'Optimization'],
        content: 'Real-world data modeling selects the simplest function family matching observed rate-of-change behavior: constant first differences suggest linear, constant second differences suggest quadratic, constant ratios suggest exponential, and multiple turning points suggest higher-degree polynomials. Every contextual model requires stating its contextual domain (for example, non-negative lengths `0 < w < 60` for fencing along a river where `2w + L = 120` maximizes area at `w = 30, A = 1,800 m^2`) and distinguishing safe interpolation inside observed data from risky extrapolation beyond it. A residual (`observed - predicted`) checks model adequacy: random scatter around zero supports the model, whereas a curved U-shaped residual pattern reveals systematic misfit.',
        examples: [
          'With `120 m` of fencing on three sides (`2w + L = 120`), area `A(w) = w(120 - 2w)` peaks at vertex `w = 30 m` (`A = 1,800 m^2`) with contextual domain `(0, 60)`.',
          'A U-shaped residual plot after fitting a linear regression signals that a quadratic or exponential curve fits the underlying data better.',
        ],
        nonExamples: [
          'Evaluating a projectile height model `h(t)` at `t = -4` seconds or after ground impact without respecting contextual domain bounds.',
          'Assuming a high degree-9 polynomial passing through 10 noisy points predicts future values reliably outside the sample.',
        ],
        misconception: 'Students often assume passing through every data point makes a high-degree polynomial the "best" model; overfitting noise ruins extrapolation and hides the true rate structure.',
        dataRows: [
          ['Randomly scattered residuals near 0', 'Model structure matches data trend well', 'Does not prove exact future extrapolation'],
          ['Curved U-shaped residual pattern', 'Systematic bias; linear fit is inappropriate', 'Cannot be fixed by rounding coefficients'],
          ['`A(w) = w(120 - 2w)` fencing model', 'Domain `(0, 60)`, max `1800` at `w = 30`', 'Negative `w` or `w >= 60` has no physical area'],
        ],
        retrieval: [
          'Why does a curved pattern in a residual plot indicate a poor function-family choice?',
          'Find the contextual domain and maximum area for `A(w) = w(120 - 2w)`.',
        ],
        transfer: 'In modeling FRQs, check three items explicitly: (1) rate/difference signature, (2) physical units & contextual domain, (3) residual pattern.',
        check: {
          prompt: 'After fitting a straight-line model to bivariate measurements, the residual plot displays a smooth upward-opening U shape. What does this reveal?',
          choices: [
            'A nonlinear curved model would capture the trend more accurately',
            'The straight-line model matches the underlying relationship cleanly',
            'Every measurement contains a constant rounding mistake of zero',
            'The horizontal input axis must be restricted to negative integers',
          ],
          answerIndex: 0,
          rationale: 'An appropriate model yields residuals scattered randomly around zero; a curved U-shaped pattern reveals unmodeled curvature requiring a quadratic or exponential family.',
        },
      },
    ],
  },

  // ===================== UNIT 2: EXPONENTIAL AND LOGARITHMIC FUNCTIONS =====================
  {
    unit: 2,
    summary: 'Distinguish arithmetic and geometric change, rewrite exponential models, compose and invert functions, solve exponential/logarithmic equations, and interpret semi-log linearizations.',
    objective: 'Construct, transform, invert, and solve exponential and logarithmic models across algebraic, tabular, and semi-log representations.',
    sections: [
      {
        heading: 'Arithmetic vs. Geometric Sequences and Linear vs. Exponential Growth',
        keyTerms: ['Arithmetic Sequence', 'Common Difference', 'Geometric Sequence', 'Common Ratio', 'Proportional Change'],
        content: 'Arithmetic sequences add a constant common difference `d` at each step (`a_n = a_k + d(n - k)`), mirroring linear functions whose outputs change ADDITIVELY over equal input intervals. Geometric sequences multiply by a constant common ratio `r` at each step (`g_n = g_k * r^(n - k)`), mirroring exponential functions whose outputs change PROPORTIONALLY (constant ratio) over equal input intervals. From any two terms, find `d = (a_m - a_k) / (m - k)` for arithmetic sequences or `r^(m - k) = g_m / g_k` for geometric sequences. On tables with equal `dx`, check consecutive differences (`y_{i+1} - y_i`) for linearity and consecutive ratios (`y_{i+1} / y_i`) for exponential growth or decay.',
        examples: [
          'Arithmetic with `a_3 = 11` and `a_7 = 27`: `d = (27 - 11) / 4 = 4`, so `a_12 = 11 + 4(12 - 3) = 47`.',
          'Geometric with `g_2 = 6` and `g_5 = 162`: `r^3 = 162 / 6 = 27 -> r = 3`, so `g_6 = 162 * 3 = 486`.',
        ],
        nonExamples: [
          'Computing `a_n = a_1 + n d` instead of `a_1 + (n - 1) d`, shifting every term off by one index.',
          'Forgetting the negative root `r = -2` when `r^2 = 4` unless context specifies positive terms.',
        ],
        misconception: 'Using `(n - 1)` when anchored at `a_1` versus `(n - k)` when anchored at `a_k` prevents unnecessary backtracking and off-by-one arithmetic errors.',
        dataRows: [
          ['`a_3 = 11, a_7 = 27` (arithmetic)', '`d = 4`, `a_12 = 47` via `a_3 + 9d`', 'Does not multiply by a fixed ratio'],
          ['`g_2 = 6, g_5 = 162` (geometric)', '`r^3 = 27 -> r = 3`, `g_6 = 486`', 'Does not divide `(162 - 6)` by `3`'],
          ['Equal-step table with constant `y_{i+1}/y_i = 0.85`', 'Exponential decay of 15% per step', 'Does not represent constant subtraction'],
        ],
        retrieval: [
          'Given `g_2 = 6` and `g_5 = 162` in a geometric sequence, find `r` and `g_6`.',
          'Contrast how equal input increments affect outputs in linear versus exponential functions.',
        ],
        transfer: 'Anchor directly at any known term (`a_k` or `g_k`) using `(n - k)` instead of solving back to term 0 or 1.',
        check: {
          prompt: 'In a geometric progression, the second term equals `6` and the fifth term equals `162`. What is the sixth term?',
          choices: [
            '486',
            '214',
            '324',
            '54',
          ],
          answerIndex: 0,
          rationale: 'Three multiplicative steps separate term 2 and term 5: `r^3 = 162 / 6 = 27`, so `r = 3` and the sixth term equals `162 * 3 = 486`.',
        },
      },
      {
        heading: 'Exponential Properties, Exponent Rewriting, and Proportional Context Models',
        keyTerms: ['Growth Factor', 'Decay Factor', 'Half-Life', 'Exponent Rules', 'Continuous Base e', 'Horizontal Asymptote'],
        content: 'An exponential function `f(x) = a b^x` (`a != 0, b > 0, b != 1`) has domain `(-infinity, infinity)`, horizontal asymptote `y = 0`, and never touches zero. When `a > 0`, `b > 1` models growth and `0 < b < 1` models decay; both are concave up. Exponent laws unify horizontal shifts and scaling: `a b^(x + c) = (a b^c) b^x` (a horizontal shift equals a vertical stretch!) and `b^(k x) = (b^k)^x` (converting time units—such as an annual `16%` growth factor `1.16` becoming a 2-year factor `1.16^2 = 1.3456`, or `5 * 8^(x/3) = 5 * 2^x`). Half-life decay uses `N(t) = N_0 (1/2)^(t / h)`, while compound interest uses `P(1 + r / n)^(n t)` approaching `P e^(r t)` continuously.',
        examples: [
          'Rewriting `5 * 8^(x/3)` as `5 * (8^(1/3))^x = 5 * 2^x` shows the base-2 growth rate immediately (`f(4) = 80`).',
          'For half-life `h = 6` hours starting at `400 mg`, `N(18) = 400 * (1/2)^(18/6) = 400 / 8 = 50 mg`.',
        ],
        nonExamples: [
          'Doubling a 16% annual rate to 32% over 2 years; compounding multiplies factors (`1.16^2 = 1.3456` -> `34.56%`, not `32%`).',
          'Claiming `f(x) = 3 * 2^x` has an x-intercept; exponential functions `a b^x` never cross `y = 0`.',
        ],
        misconception: 'Students frequently treat percentage growth additively across multi-year periods (`2 * 16% = 32%`) instead of raising the growth factor `(1.16)^2 = 1.3456`.',
        dataRows: [
          ['Annual `+16%` over 2 years', 'Factor `1.16^2 = 1.3456` (`+34.56%`)', 'Does not add `16% + 16% = 32%`'],
          ['`5 * 8^(x / 3)`', 'Identical to `5 * 2^x` (`8^(1/3) = 2`)', 'Does not equal `40^(x / 3)`'],
          ['`400 * (1/2)^(t / 6)` at `t = 18`', 'Three half-lives elapsed -> `400 / 8 = 50`', 'Does not divide `400` by `6`'],
        ],
        retrieval: [
          'Rewrite `5 * 8^(x / 3)` in the form `a b^x` and verify both forms at `x = 4`.',
          'Explain why a horizontal translation of `2^x` produces the exact same graph as a vertical dilation.',
        ],
        transfer: 'Convert any time-period change via `b^(t / T) = (b^(1 / T))^t` so the base always matches one unit of time.',
        check: {
          prompt: 'A bacteria culture grows by `16%` each year. Which growth factor describes the change across every two-year span?',
          choices: [
            '1.3456',
            '1.3200',
            '0.3456',
            '2.3200',
          ],
          answerIndex: 0,
          rationale: 'Each year multiplies the population by `1.16`, so two consecutive years multiply by `1.16^2 = 1.3456` (a `34.56%` biennial increase).',
        },
      },
      {
        heading: 'Competing Model Residuals, Function Composition, and Inverse Functions',
        keyTerms: ['Function Composition', 'Domain of Composite', 'One-to-One', 'Horizontal Line Test', 'Inverse Function', 'Reflection y = x'],
        content: 'Function composition `(f o g)(x) = f(g(x))` feeds the output of inner `g` into outer `f` and is generally NOT commutative (`f(g(x)) != g(f(x))`); its domain keeps only inputs `x` in the domain of `g` for which `g(x)` lies in the domain of `f`. A function `f` has an inverse function `f^(-1)` if and only if `f` is ONE-TO-ONE (passes the Horizontal Line Test so every output maps back to a unique input). Algebraically, swapping `x` and `y` and solving for `y` yields `f^(-1)`; graphically, `f^(-1)` reflects `f` across the diagonal line `y = x`, swapping domain with range and `(a, b)` with `(b, a)`. Always verify `f(f^(-1)(x)) = x` and check residuals when choosing among linear, quadratic, and exponential regressions.',
        examples: [
          'If `f(x) = 2x - 3` and `g(x) = x^2 + 1`, then `f(g(4)) = f(17) = 31`, whereas `g(f(4)) = g(5) = 26`.',
          'For `f(x) = (3x + 2) / (x - 1)`, solving `x = (3y + 2)/(y - 1)` gives `f^(-1)(x) = (x + 2)/(x - 3)`, so `f^(-1)(5) = 3.5`.',
        ],
        nonExamples: [
          'Confusing inverse function notation `f^(-1)(x)` with the reciprocal `1 / f(x)`; they are completely different operations.',
          'Assuming `f(x) = x^2` has a global inverse without restricting its domain (for example, `x >= 0`).',
        ],
        misconception: 'Reading `f^(-1)(x)` as `1 / f(x)` is a classic notation pitfall; the superscript `-1` on a function name ALWAYS denotes functional inversion, never multiplicative reciprocal.',
        dataRows: [
          ['`f(x) = 2x - 3`, `g(x) = x^2 + 1` at `x = 4`', '`f(g(4)) = 31` vs `g(f(4)) = 26`', 'Composition is NOT commutative'],
          ['Point `(a, b)` on one-to-one `f`', 'Point `(b, a)` on `f^(-1)` across `y = x`', 'Does not map to `(a, 1/b)`'],
          ['`f(x) = (3x + 2) / (x - 1)`', 'Domain `x != 1`, Range `y != 3` -> `f^(-1)` domain `x != 3`', 'Vertical and horizontal asymptotes swap'],
        ],
        retrieval: [
          'Compute both `f(g(4))` and `g(f(4))` for `f(x) = 2x - 3` and `g(x) = x^2 + 1`.',
          'Find the inverse of `f(x) = (3x + 2) / (x - 1)` and state its domain.',
        ],
        transfer: 'Whenever an exam table gives values of `f` and asks for `f^(-1)(k)`, scan the OUTPUT row for `k` and read off the matching INPUT.',
        check: {
          prompt: 'Given `f(x) = 2x - 3` and `g(x) = x^2 + 1`, what numerical result comes from evaluating `f(g(4))`?',
          choices: [
            '31',
            '26',
            '33',
            '29',
          ],
          answerIndex: 0,
          rationale: 'Evaluate the inner function first: `g(4) = 4^2 + 1 = 17`, then substitute `17` into `f`: `f(17) = 2(17) - 3 = 31`.',
        },
      },
      {
        heading: 'Logarithmic Evaluation, Inverse Graphs, Asymptotes, and Domain Restrictions',
        keyTerms: ['Logarithm', 'Base Conversion', 'Natural Log ln', 'Common Log', 'Vertical Asymptote', 'Domain Restriction'],
        content: 'A logarithm is the exact inverse of an exponential function: `y = log_b(x)` means `b^y = x` (for `b > 0, b != 1, x > 0`). Thus `log_b(b^u) = u` and `b^(log_b(x)) = x`. Because exponential `b^x` has range `(0, infinity)` and horizontal asymptote `y = 0`, its reflection `log_b(x)` has DOMAIN `(0, infinity)`, range `(-infinity, infinity)`, x-intercept `(1, 0)`, and VERTICAL ASYMPTOTE `x = 0`. For transformed `g(x) = a log_b(x - h) + k`, the argument must remain strictly positive (`x - h > 0`), shifting the vertical asymptote to `x = h`. While exponential growth accelerates (concave up), logarithmic growth with `b > 1` slows steadily (increasing and concave down): multiplying the input by `b` adds only `+1` to the output.',
        examples: [
          '`log_2(32) = 5` (`2^5 = 32`), `log_3(1 / 27) = -3` (`3^(-3) = 1/27`), and `log_4(8) = 3 / 2` (`4^(3/2) = 8`).',
          'The domain of `h(x) = ln(5 - 2x)` requires `5 - 2x > 0`, giving `x < 2.5` and vertical asymptote `x = 2.5`.',
        ],
        nonExamples: [
          'Evaluating `log_2(0)` or `log_2(-8)` over the reals; logarithms are strictly undefined for zero and negative arguments.',
          'Assuming `log_b(x)` has a horizontal asymptote because its graph flattens; `log_b(x) -> +infinity` slowly without bound as `x -> +infinity`.',
        ],
        misconception: 'Because `log(x)` climbs slowly, learners often mistakenly assign it a horizontal asymptote; in fact its range is all real numbers `(-infinity, infinity)`.',
        dataRows: [
          ['`log_4(8)`', 'Solve `4^y = 8 -> 2^(2y) = 2^3 -> y = 1.5`', 'Does not equal `2` (`4^2 = 16`)'],
          ['`f(x) = log_2(x - 3) + 4`', 'Domain `(3, +inf)`, vertical asymptote `x = 3`', 'Does not have horizontal asymptote `y = 4`'],
          ['Input multiplies by `b` in `log_b(x)`', 'Output increases additively by `+1`', 'Does not multiply output by `b`'],
        ],
        retrieval: [
          'Evaluate `log_3(1 / 27)` and `log_4(8)` without a calculator.',
          'Find the domain and vertical asymptote of `f(x) = 2 ln(5 - 2x) + 1`.',
        ],
        transfer: 'Immediately translate any unfamiliar logarithm `log_b(A) = y` into the exponential sentence `b^y = A`.',
        check: {
          prompt: 'Which exact value equals `log_4(8)`?',
          choices: [
            '3/2 (1.5)',
            '2',
            '1/2 (0.5)',
            '3',
          ],
          answerIndex: 0,
          rationale: 'Rewriting `4^y = 8` in common base 2 yields `(2^2)^y = 2^3`, so `2y = 3` and `y = 3 / 2 = 1.5`.',
        },
      },
      {
        heading: 'Logarithm Properties, Change of Base, and Solving Exponential/Log Equations',
        keyTerms: ['Product Rule', 'Quotient Rule', 'Power Rule', 'Change of Base', 'Extraneous Solution', 'Quadratic Form'],
        content: 'Three core identities mirror exponent rules: Product `log_b(M N) = log_b(M) + log_b(N)`, Quotient `log_b(M / N) = log_b(M) - log_b(N)`, and Power `log_b(M^p) = p log_b(M)` (for `M, N > 0`). Change of base converts any base via `log_b(x) = ln(x) / ln(b)` (a vertical scaling of `ln(x)`). To solve exponential equations like `3 * 2^(x - 1) = 48`, isolate the power (`2^(x - 1) = 16 -> x = 5`) or take `ln` of both sides; quadratic-in-exponential forms like `e^(2x) - 5e^x + 6 = 0` factor as `(e^x - 2)(e^x - 3) = 0 -> x = ln(2), ln(3)`. When solving logarithmic equations by condensing terms, ALWAYS plug candidate roots back into the ORIGINAL equation to reject extraneous values that make any original argument `<= 0`.',
        examples: [
          'Condensing `2 log_6(3) + log_6(4) = log_6(3^2 * 4) = log_6(36) = 2`.',
          'Solving `log_2(x - 1) + log_2(x - 3) = 3` yields `(x - 1)(x - 3) = 8 -> x^2 - 4x - 5 = 0 -> x = 5` or `x = -1`; since `-1 - 3 < 0`, `-1` is extraneous and ONLY `x = 5` is valid.',
        ],
        nonExamples: [
          'Claiming `log(a + b) = log(a) + log(b)`; addition inside a logarithm CANNOT be split.',
          'Dividing `3 * 2^x = 48` by merging `3 * 2` into `6^x`; exponents bind before multiplication.',
        ],
        misconception: 'Forgetting to test algebraic solutions against the ORIGINAL uncondensed logarithm domains lets extraneous negative roots slip through.',
        dataRows: [
          ['`2 log_6(3) + log_6(4)`', 'Condenses to `log_6(9 * 4) = log_6(36) = 2`', 'Does not equal `log_6(6 + 4)`'],
          ['`log_2(x - 1) + log_2(x - 3) = 3`', 'Valid root `x = 5`; `x = -1` rejected as extraneous', 'Cannot accept `x = -1` because `(-1 - 1) < 0`'],
          ['`e^(2x) - 5e^x + 6 = 0`', 'Factors `(e^x - 2)(e^x - 3) = 0 -> ln(2), ln(3)`', 'Does not yield negative `e^x` roots'],
        ],
        retrieval: [
          'Solve `log_2(x - 1) + log_2(x - 3) = 3` and explain why one quadratic root must be discarded.',
          'Solve `e^(2x) - 5e^x + 6 = 0` exactly in terms of natural logarithms.',
        ],
        transfer: 'Make domain-checking the mandatory final line of EVERY logarithmic equation before circling your answer.',
        check: {
          prompt: 'After condensing `log_2(x - 1) + log_2(x - 3) = 3` into a quadratic equation, which solution set satisfies the original equation?',
          choices: [
            'x = 5 only',
            'x = 5 and x = -1',
            'x = -1 only',
            'No real solutions exist',
          ],
          answerIndex: 0,
          rationale: 'Solving `(x - 1)(x - 3) = 2^3 = 8` gives `(x - 5)(x + 1) = 0`; testing original domains (`x > 3`) confirms `x = 5` is valid while `x = -1` is extraneous.',
        },
      },
      {
        heading: 'Logarithmic Context Modeling and Semi-Log Linearization Plots',
        keyTerms: ['Semi-Log Plot', 'Logarithmic Scale', 'pH / Decibel / Richter', 'Linearization', 'Slope on Semi-Log'],
        content: 'Logarithmic scales compress phenomena spanning many orders of magnitude—such as earthquake energy (Richter), sound intensity (decibels), and acidity (`pH = -log10[H+]`, where dropping from pH 6 to pH 3 multiplies hydrogen-ion concentration by `10^3 = 1,000`). A SEMI-LOG PLOT graphs `(x, log_b(y))` (keeping `x` linear while scaling the vertical axis logarithmically). If an exponential model `y = a * k^x` fits the raw data, taking `log10` of both sides yields `log10(y) = log10(a) + (log10(k)) x`, which appears as a STRAIGHT LINE on a semi-log plot! Reading the semi-log line `log10(y) = m x + c` immediately recovers the exact exponential parameters: initial value `a = 10^c` and growth factor `k = 10^m`.',
        examples: [
          'If a semi-log plot follows `log10(y) = 0.5x + 2`, then `y = 10^(0.5x + 2) = 100 * (10^0.5)^x`; at `x = 4`, `y = 10^4 = 10,000`.',
          'A solution with pH `3` has `10^(6 - 3) = 1,000` times the hydrogen-ion concentration of a solution with pH `6`.',
        ],
        nonExamples: [
          'Assuming a straight line on a semi-log plot indicates the RAW variables `(x, y)` have a linear relationship; a straight semi-log line confirms an EXPONENTIAL relationship.',
          'Treating `0.5` in `log10(y) = 0.5x + 2` as the raw growth factor `b = 0.5`; the actual base is `10^0.5 = sqrt(10) ~ 3.162`.',
        ],
        misconception: 'Learners frequently confuse the semi-log slope `m` with the exponential base `b`; always exponentiate (`b = 10^m` and `a = 10^c`) to return to raw coordinates.',
        dataRows: [
          ['Straight line on `(x, log10(y))` semi-log plot', 'Original `(x, y)` data follows exponential `a b^x`', 'Does not mean raw `(x, y)` is linear'],
          ['Semi-log line `log10(y) = 0.5x + 2`', '`a = 10^2 = 100`, `b = 10^0.5`, `y(4) = 10,000`', 'Does not mean `y = 0.5x + 2`'],
          ['pH drops from `6` to `3`', 'Acidity `[H+]` increases by factor `10^3 = 1,000`', 'Does not merely double acidity'],
        ],
        retrieval: [
          'Convert the semi-log line `log10(y) = 0.5x + 2` into an explicit exponential function `y = a b^x` and find `y(4)`.',
          'Explain why semi-log plots are a quick diagnostic tool for testing exponential growth.',
        ],
        transfer: 'Whenever you see a semi-log equation `log10(y) = m x + c`, raise `10` to both sides immediately: `y = 10^c * (10^m)^x`.',
        check: {
          prompt: 'Data plotted with `x` horizontally and `log10(y)` vertically forms the line `log10(y) = 0.5x + 2`. What is `y` when `x = 4`?',
          choices: [
            '10,000',
            '4',
            '400',
            '1,000',
          ],
          answerIndex: 0,
          rationale: 'Substituting `x = 4` gives `log10(y) = 0.5(4) + 2 = 4`; converting back from base-10 logarithm yields `y = 10^4 = 10,000`.',
        },
      },
    ],
  },

  // ===================== UNIT 3: TRIGONOMETRIC AND POLAR FUNCTIONS =====================
  {
    unit: 3,
    summary: 'Master radian unit-circle trigonometry, sinusoidal modeling, tangent and inverse trig branches, trig equations and identities, polar coordinates, rose/limacon curves, and polar rates of change.',
    objective: 'Analyze periodic, trigonometric, inverse trigonometric, and polar functions across analytical, numerical, and geometric representations.',
    sections: [
      {
        heading: 'Periodic Cycles, Radian Measure, Unit Circle Values, and Basic Sine/Cosine Graphs',
        keyTerms: ['Periodic Function', 'Radian', 'Arc Length', 'Unit Circle', 'Reference Angle', 'Coterminal Angles'],
        content: 'A periodic function repeats its output values over every positive period `P`: `f(x + P) = f(x)`. One radian subtends an arc equal in length to the circle radius (`s = r theta`, with `pi` radians `= 180` degrees). On the unit circle `(x, y) = (cos theta, sin theta)`, `cos theta` tracks horizontal displacement, `sin theta` tracks vertical displacement, and `tan theta = sin theta / cos theta` tracks the terminal ray slope. Exact special-angle coordinates (`0, pi/6, pi/4, pi/3, pi/2`) extend across all four quadrants via reference angles and quadrant signs (`All-Students-Take-Calculus`: Q1 all positive, Q2 sin positive, Q3 tan positive, Q4 cos positive). Basic `sin x` starts at midline `(0, 0)` rising, while `cos x` starts at maximum `(0, 1)`, both with period `2 pi`, range `[-1, 1]`, and domain `(-infinity, infinity)`.',
        examples: [
          'At `theta = 7 pi / 6` (Quadrant III, ref `pi/6`), `sin(7pi/6) = -1/2`; at `5 pi / 3` (Quadrant IV, ref `pi/3`), `cos(5pi/3) = +1/2`.',
          'On a circle of radius `12 cm`, a central angle of `2 pi / 3` radians sweeps arc length `s = 12 * (2pi/3) = 8 pi cm`.',
        ],
        nonExamples: [
          'Plugging degrees directly into `s = r theta` (`12 * 120 = 1,440 cm`); `theta` MUST be in radians.',
          'Giving `sin(7pi/6) = +1/2` by ignoring that y-coordinates in Quadrant III are negative.',
        ],
        misconception: 'Dropping quadrant signs on reference-angle evaluations (`sin(7pi/6)` or `tan(3pi/4)`) is the quickest way to lose points on non-calculator AP Precalculus MCQs.',
        dataRows: [
          ['`theta = 7pi/6` (Quadrant III)', '`sin = -1/2`, `cos = -sqrt(3)/2`, `tan = 1/sqrt(3)`', 'Sine and cosine are NOT positive in Q3'],
          ['`s = r theta` with `r = 12, theta = 2pi/3`', 'Exact arc length `s = 8pi`', 'Cannot multiply `r` by degree measure `120`'],
          ['`cos(5pi/3)` (Quadrant IV)', 'Equals `+1/2` since x-coord is positive in Q4', 'Does not equal `-1/2`'],
        ],
        retrieval: [
          'Evaluate `sin(7pi/6)`, `cos(5pi/3)`, and `tan(3pi/4)` from memory using quadrant signs.',
          'Compute the arc length subtended by `2pi/3` radians on a circle of radius `12`.',
        ],
        transfer: 'For every unit-circle angle, run a 2-step check: (1) reference angle value, (2) quadrant sign of `x` (cos) or `y` (sin).',
        check: {
          prompt: 'Which exact value equals `sin(7 pi / 6)` on the unit circle?',
          choices: [
            'Negative 1/2',
            'Positive 1/2',
            'Negative sqrt(3)/2',
            'Positive sqrt(3)/2',
          ],
          answerIndex: 0,
          rationale: '`7 pi / 6` lies in Quadrant III with reference angle `pi / 6`; since `sin(pi/6) = 1/2` and y-coordinates are negative in Q3, `sin(7pi/6) = -1/2`.',
        },
      },
      {
        heading: 'Sinusoidal Amplitude, Period, Midline, Phase Shift, and Periodic Modeling',
        keyTerms: ['Amplitude', 'Period', 'Frequency Factor b', 'Phase Shift', 'Midline', 'Sinusoidal Regression'],
        content: 'General sinusoids `f(x) = a sin(b(x - c)) + d` and `a cos(b(x - c)) + d` encode four physical parameters: amplitude `|a| = (max - min) / 2`, vertical midline `d = (max + min) / 2`, period `P = 2 pi / |b|` (so `|b| = 2 pi / P`), and phase shift `c` (read ONLY after factoring `b` out of `bx - k`!). Range is always `[d - |a|, d + |a|]`. When modeling periodic contexts like Ferris wheels, tides, or daylight hours: choose `-a cos(...) + d` when starting at the MINIMUM at `t = 0`, `+a cos(...) + d` when starting at the MAXIMUM, and `+a sin(...) + d` when starting at the MIDLINE moving upward. Inflection points of any sinusoid sit precisely on the midline `y = d` halfway between each peak and trough.',
        examples: [
          'For `y = -4 cos((pi/6)(x - 2)) + 9`, amplitude is `4` (positive!), period is `2pi / (pi/6) = 12`, midline is `y = 9`, and range is `[5, 13]`.',
          'A Ferris wheel of diameter `40 m`, minimum height `3 m`, period `8 min`, boarding at the bottom (`t = 0`): `h(t) = -20 cos(pi t / 4) + 23`, hitting top `43 m` at `t = 4`.',
        ],
        nonExamples: [
          'Reporting amplitude as `-4` for `y = -4 cos(...) + 9`; amplitude `|a|` is ALWAYS non-negative (`4`), while the minus sign reflects vertically.',
          'Setting `b = 8` for a period-8 wave instead of `b = 2pi / 8 = pi / 4`.',
        ],
        misconception: 'Writing `b = P` instead of `b = 2 pi / P` (and reporting negative amplitude) are the two most frequent sinusoidal-modeling slips.',
        dataRows: [
          ['`y = -4 cos((pi/6)(x - 2)) + 9`', 'Amp `4`, Period `12`, Midline `9`, Range `[5, 13]`', 'Amplitude is NEVER negative `-4`'],
          ['Ferris wheel: min `3`, max `43`, period `8`', '`h(t) = -20 cos(pi t / 4) + 23`, `h(4) = 43`', 'Does not use `b = 8` or `d = 20`'],
          ['Time from consecutive max to min', 'Equals HALF a period (`P / 2`), not full `P`', 'Full period goes max-to-max'],
        ],
        retrieval: [
          'Extract amplitude, period, midline, phase shift, and range from `y = -4 cos((pi/6)(x - 2)) + 9`.',
          'Write a cosine height model for a `40 m` diameter Ferris wheel boarding `3 m` off the ground with an `8 min` rotation.',
        ],
        transfer: 'Always read four numbers directly from min, max, and period: `|a| = (max - min)/2`, `d = (max + min)/2`, `b = 2pi / P`, then pick `+-cos` or `+-sin` from `t = 0`.',
        check: {
          prompt: 'What are the amplitude and period of the wave `y = -4 cos((pi / 6)(x - 2)) + 9`?',
          choices: [
            'Positive amplitude 4 and period 12',
            'Negative amplitude -4 and period 12',
            'Positive amplitude 4 and period pi/6',
            'Positive amplitude 9 and period 6',
          ],
          answerIndex: 0,
          rationale: 'Amplitude is always non-negative (`|-4| = 4`), while the period equals `2 pi / (pi / 6) = 12` units.',
        },
      },
      {
        heading: 'Tangent Period and Asymptotes plus Restricted-Domain Inverse Trig Functions',
        keyTerms: ['Tangent Function', 'Period pi / |b|', 'arcsin', 'arccos', 'arctan', 'Principal Range'],
        content: 'Because `tan x = sin x / cos x` repeats its slope every half-circle, `tan(b(x - c)) + d` has period `pi / |b|` (HALF the period of sine/cosine!) and vertical asymptotes wherever `cos(b(x - c)) = 0` (`b(x - c) = pi/2 + k pi`). Tangent is strictly increasing on every branch between consecutive asymptotes, with inflection points on its midline. Because trig functions are periodic and fail the Horizontal Line Test globally, their inverses restrict input angles to principal intervals: `arcsin(x)` outputs in `[-pi/2, pi/2]` (Q4/Q1), `arccos(x)` outputs in `[0, pi]` (Q1/Q2), and `arctan(x)` outputs in `(-pi/2, pi/2)` (Q4/Q1). Consequently, `arcsin(sin(5pi/6))` equals `pi/6` (NOT `5pi/6`!) because outputs must stay inside the principal branch.',
        examples: [
          '`arcsin(-sqrt(3)/2) = -pi/3` (in `[-pi/2, pi/2]`), `arccos(-1/2) = 2pi/3` (in `[0, pi]`), and `arctan(-1) = -pi/4`.',
          'Evaluating `sin(arccos(3/5))`: draw a Q1 right triangle with adjacent `3`, hypotenuse `5`, opposite `4` -> exact value `4 / 5`.',
        ],
        nonExamples: [
          'Writing `arcsin(-1/2) = 11pi/6`; `11pi/6` lies outside `[-pi/2, pi/2]`, so the principal value is `-pi/6`.',
          'Computing the period of `tan(3x)` as `2pi / 3`; tangent base period is `pi`, making the period `pi / 3`.',
        ],
        misconception: 'Giving a coterminal Quadrant IV angle like `7pi/4` or `11pi/6` for `arcsin` or `arctan` violates their principal output range `[-pi/2, pi/2]`.',
        dataRows: [
          ['`arcsin(-sqrt(3)/2)`', 'Equals `-pi/3` inside `[-pi/2, pi/2]`', 'Does not equal `4pi/3` or `5pi/3`'],
          ['`arccos(-1/2)`', 'Equals `2pi/3` inside `[0, pi]`', 'Does not equal `-pi/3`'],
          ['`tan(3x - pi/2)`', 'Period equals `pi / 3`', 'Does not equal `2pi / 3`'],
        ],
        retrieval: [
          'State the exact principal output intervals for `arcsin`, `arccos`, and `arctan`.',
          'Evaluate `sin(arccos(3 / 5))` and `arccos(-1 / 2)` without a calculator.',
        ],
        transfer: 'Remember: `arcsin` and `arctan` live on the RIGHT half of the unit circle `[-pi/2, pi/2]`, while `arccos` lives on the TOP half `[0, pi]`.',
        check: {
          prompt: 'Which principal radian angle equals `arccos(-1 / 2)`?',
          choices: [
            '2 pi / 3',
            '-pi / 3',
            '4 pi / 3',
            '5 pi / 6',
          ],
          answerIndex: 0,
          rationale: 'Because `arccos` outputs strictly in `[0, pi]`, the unique angle in Quadrant II with cosine `-1 / 2` is `2 pi / 3`.',
        },
      },
      {
        heading: 'Solving Trigonometric Equations/Inequalities and Reciprocal Functions (sec, csc, cot)',
        keyTerms: ['General Solution', 'Interval Solutions', 'Secant', 'Cosecant', 'Cotangent', 'Reciprocal Asymptotes'],
        content: 'Solving trigonometric equations on `[0, 2pi)` requires finding ALL quadrant solutions—not just the single angle from an inverse button (`sin x = 1/2` gives `pi/6` AND `5pi/6`; `sin(2x) = 1/2` multiplies the number of solutions on `[0, 2pi)` to FOUR angles!). Quadratic trig equations like `2 cos^2(x) - cos(x) - 1 = 0` factor as `(2 cos x + 1)(cos x - 1) = 0`. Reciprocal functions are defined by `sec x = 1 / cos x`, `csc x = 1 / sin x`, and `cot x = cos x / sin x`. Where `cos x = 0` (`pi/2 + k pi`), `sec x` has vertical asymptotes; where `sin x = 0` (`k pi`), `csc x` and `cot x` have vertical asymptotes. Both `sec x` and `csc x` have range `(-infinity, -1] U [1, infinity)` and never enter `(-1, 1)`.',
        examples: [
          'Solving `2 sin(x) + 1 = 0` on `[0, 2pi)` gives `sin(x) = -1/2`, producing BOTH `7pi/6` (Q3) and `11pi/6` (Q4).',
          'For `y = 3 csc(x)`, range is `(-infinity, -3] U [3, infinity)` with vertical asymptotes at `x = k pi`.',
        ],
        nonExamples: [
          'Solving `cos(x) sin(x) = sin(x)` by dividing both sides by `sin(x)`; dividing drops all solutions where `sin(x) = 0` (`0, pi`). Factor instead!',
          'Confusing `sec x = 1 / cos x` with `arccos(x)` (`cos^(-1)(x)`); reciprocal and inverse are unrelated.',
        ],
        misconception: 'Dividing both sides of a trigonometric equation by `sin(x)` or `cos(x)` silently deletes valid solutions; always move everything to one side and FACTOR.',
        dataRows: [
          ['`sin(2x) = 1/2` on `[0, 2pi)`', '4 solutions: `pi/12, 5pi/12, 13pi/12, 17pi/12`', 'Does not stop at only 2 angles'],
          ['`sec(x) = 1 / cos(x)`', 'VAs at `pi/2 + k pi`; range `|y| >= 1`', 'Does not equal `arccos(x)`'],
          ['`cos(x) sin(x) = sin(x)`', 'Factor `sin(x)(cos(x) - 1) = 0` -> `0, pi`', 'Never divide away `sin(x)`'],
        ],
        retrieval: [
          'Find all solutions to `2 cos^2(x) - cos(x) - 1 = 0` on `[0, 2pi)`.',
          'State the vertical asymptotes and range of `f(x) = 3 sec(x)`.',
        ],
        transfer: 'Factor rather than divide in trig equations, and double-check every quadrant matching the required sign.',
        check: {
          prompt: 'How many distinct solutions does `sin(2x) = 1 / 2` have on the interval `[0, 2 pi)`?',
          choices: [
            '4 solutions',
            '2 solutions',
            '1 solution',
            '6 solutions',
          ],
          answerIndex: 0,
          rationale: 'With `u = 2x` spanning `[0, 4pi)`, `sin(u) = 1/2` occurs twice per `2pi` cycle (`pi/6, 5pi/6, 13pi/6, 17pi/6`), giving 4 values of `x` in `[0, 2pi)`.',
        },
      },
      {
        heading: 'Pythagorean, Angle-Sum, and Double-Angle Trigonometric Identities',
        keyTerms: ['Pythagorean Identity', 'Angle-Sum Identity', 'Double-Angle Identity', 'Cofunction', 'Even/Odd Parity'],
        content: 'Trigonometric identities convert complex expressions into exact equivalent forms. The Pythagorean identities are `sin^2(t) + cos^2(t) = 1`, `1 + tan^2(t) = sec^2(t)`, and `1 + cot^2(t) = csc^2(t)`. Angle-sum/difference identities expand composite angles: `sin(a +- b) = sin a cos b +- cos a sin b` and `cos(a +- b) = cos a cos b -+ sin a sin b` (note the OPPOSITE sign for cosine!). Setting `a = b` yields the double-angle formulas: `sin(2t) = 2 sin(t) cos(t)` and `cos(2t) = cos^2(t) - sin^2(t) = 2 cos^2(t) - 1 = 1 - 2 sin^2(t)`. Parity identities reflect symmetry: `cos(-t) = cos(t)` (even), while `sin(-t) = -sin(t)` and `tan(-t) = -tan(t)` (odd).',
        examples: [
          'Given `sin(t) = 5/13` in Q2, `cos(t) = -12/13`, so `sin(2t) = 2(5/13)(-12/13) = -120 / 169`.',
          'Exact `cos(75 deg) = cos(45 + 30) = cos 45 cos 30 - sin 45 sin 30 = (sqrt(6) - sqrt(2)) / 4`.',
        ],
        nonExamples: [
          'Distributing `cos(a + b)` as `cos(a) + cos(b)` or `sin(2t)` as `2 sin(t)`; trig functions are nonlinear and never distribute linearly.',
          'Using `+` instead of `-` inside `cos(a + b) = cos a cos b - sin a sin b`.',
        ],
        misconception: 'Assuming `cos(2t) = 2 cos(t)` or `sin(a + b) = sin(a) + sin(b)` breaks immediately at `a = b = pi/4` (`sin(pi/2) = 1 != sqrt(2)`).',
        dataRows: [
          ['`sin(t) = 5/13` in Q2 (`cos(t) = -12/13`)', '`sin(2t) = 2(5/13)(-12/13) = -120/169`', 'Does not equal `2 * (5/13) = 10/13`'],
          ['`cos(45 deg + 30 deg)`', '`cos 45 cos 30 - sin 45 sin 30 = (sqrt(6)-sqrt(2))/4`', 'Uses MINUS sign, not plus'],
          ['`1 + tan^2(t)`', 'Identical to `sec^2(t)` where defined', 'Does not equal `csc^2(t)`'],
        ],
        retrieval: [
          'Compute exact `sin(2t)` when `sin(t) = 5/13` and `pi/2 < t < pi`.',
          'Expand `cos(75 deg)` as `cos(45 deg + 30 deg)` to obtain its exact radical value.',
        ],
        transfer: 'Remember "Cosine flips signs (`cos(a+b)` has minus) and groups `cos cos` together; Sine keeps signs and mixes `sin cos`."',
        check: {
          prompt: 'If `sin(t) = 5 / 13` and `t` lies in Quadrant II, what is the exact value of `sin(2t)`?',
          choices: [
            'Negative 120/169',
            'Positive 120/169',
            'Positive 10/13',
            'Negative 119/169',
          ],
          answerIndex: 0,
          rationale: 'In Quadrant II, `cos(t) = -sqrt(1 - 25/169) = -12/13`; applying `sin(2t) = 2 sin(t) cos(t)` gives `2(5/13)(-12/13) = -120 / 169`.',
        },
      },
      {
        heading: 'Polar Coordinates, Rose/Limacon/Circle Curves, and Polar Rates of Change',
        keyTerms: ['Polar Coordinates', 'r = f(theta)', 'Rose Curve', 'Limacon / Cardioid', 'Distance to Origin', 'Polar AROC'],
        content: 'Polar coordinates `(r, theta)` locate points by directed radius `r` and angle `theta`, converting to rectangular via `x = r cos theta, y = r sin theta` and back via `r^2 = x^2 + y^2, tan theta = y / x` (adjusted for quadrant). Unlike Cartesian pairs, each point has infinitely many polar representations: `(r, theta) = (r, theta + 2pi) = (-r, theta + pi)`. Classic polar families include circles (`r = a`, `r = a cos theta`, `r = a sin theta`), roses (`r = a cos(n theta)` or `a sin(n theta)` having `n` petals if `n` is ODD and `2n` petals if `n` is EVEN), and limacons `r = a + b cos theta` (inner loop if `|a| < |b|`, cardioid if `|a| = |b|`, dimpled/convex if `|a| > |b|`). Crucially for Topic 3.15: distance to the pole is `|r|`, NOT `r`! When `r > 0` and `r` increases (or when `r < 0` and `r` DECREASES, making `|r|` larger), the curve moves AWAY from the origin; when `r` and its rate of change have OPPOSITE signs, the curve moves TOWARD the origin.',
        examples: [
          'Polar `(6, 2pi/3)` converts to `x = 6(-1/2) = -3` and `y = 6(sqrt(3)/2) = 3 sqrt(3)`.',
          'For `r(theta) = 3 + 2 cos(theta)` on `[0, pi/2]`, `r(0) = 5` and `r(pi/2) = 3`, giving polar average rate of change `(3 - 5) / (pi/2) = -4 / pi`.',
        ],
        nonExamples: [
          'Claiming `r = 4 sin(3 theta)` has `6` petals; odd `n = 3` traces `3` petals (even `n` doubles to `2n` petals).',
          'Assuming `r` increasing ALWAYS means moving away from the origin; if `r` goes from `-5` to `-2`, `r` increased yet distance `|r|` shrank from `5` to `2` (moving TOWARD the origin)!',
        ],
        misconception: 'Equating "r is increasing" with "distance from the origin is increasing" fails whenever `r < 0`; distance to the pole is `|r|`, so always check the SIGN of `r` alongside whether `r` rises or falls.',
        dataRows: [
          ['`r < 0` while `r` is increasing (e.g. `-5` to `-2`)', 'Distance `|r|` shrinks -> moving TOWARD pole', 'Does NOT move away from the origin'],
          ['Rose `r = 4 cos(3 theta)` vs `r = 4 cos(4 theta)`', 'Odd `n=3 -> 3` petals; even `n=4 -> 8` petals', 'Does not yield `6` petals for `n = 3`'],
          ['Limacon `r = 2 + 5 cos(theta)` (`|a| < |b|`)', 'Has an inner loop because `2 < 5`', 'Cardioid occurs only when `|a| == |b|`'],
        ],
        retrieval: [
          'Convert rectangular `(-4, 4)` into polar coordinates with `r > 0` and `0 <= theta < 2pi`.',
          'When `r(theta)` is negative and decreasing on an interval, is the curve moving toward or away from the origin? Justify using `|r|`.',
        ],
        transfer: 'On EVERY polar rate-of-change question, check the sign of `r` first: same sign for `r` and change-in-`r` -> AWAY from origin; opposite signs -> TOWARD origin.',
        check: {
          prompt: 'On an interval of angles where `r(theta)` stays strictly negative while its value rises from `-6` toward `-1`, how does the point move relative to the pole?',
          choices: [
            'Closer to the pole because |r| decreases',
            'Farther from the pole because r increases',
            'Along a fixed circle of radius 6 around the pole',
            'Strictly horizontally along the negative x-axis',
          ],
          answerIndex: 0,
          rationale: 'Distance from the pole equals `|r|`; as `r` rises from `-6` to `-1`, `|r|` shrinks from `6` down to `1`, so the curve moves closer to the pole.',
        },
      },
    ],
  },
];

function buildPrecalcDiagrams(chapters) {
  const specs = [
    {
      unit: 1,
      sec: 0,
      id: 'ap-precalc-diag-u1-poly',
      title: 'Covariation, Differences, Concavity, and Polynomial Structure',
      caption: 'Connects equal-step output differences to concavity, polynomial degree, multiplicity, and leading-term end behavior.',
      altText: 'Four-stage polynomial analysis flow from average rates and second differences through multiplicities and complex conjugates to leading-term end behavior.',
      nodes: [
        { id: 'n1', label: '1. Rates & Differences', detail: 'Constant d1 -> linear; constant d2 = 2a -> quadratic; rising rates -> concave up.' },
        { id: 'n2', label: '2. Roots & Multiplicity', detail: 'Odd multiplicity crosses x-axis; even multiplicity bounces tangent without sign change.' },
        { id: 'n3', label: '3. Conjugate Pairs', detail: 'Non-real roots a + bi of real polynomials always pair with a - bi.' },
        { id: 'n4', label: '4. End Behavior', detail: 'Leading term a_n x^n dictates limits as x -> +inf and x -> -inf.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'shape reveals turning points & roots' },
        { from: 'n2', to: 'n3', label: 'remaining degree holds conjugate pairs' },
        { from: 'n3', to: 'n4', label: 'total degree & leading coeff set tails' },
      ],
    },
    {
      unit: 1,
      sec: 2,
      id: 'ap-precalc-diag-u1-rational',
      title: 'Rational Function Anatomy: Factoring, Holes, Asymptotes, and Models',
      caption: 'Maps the exact workflow for classifying zeros, holes, vertical asymptotes, horizontal/slant asymptotes, and transformations.',
      altText: 'Four-stage rational function workflow from full factoring through hole vs vertical asymptote classification to degree-based end behavior and transformations.',
      nodes: [
        { id: 'n1', label: '1. Factor Completely', detail: 'Factor numerator p(x) and denominator q(x) before canceling any common factor.' },
        { id: 'n2', label: '2. Hole vs. VA', detail: 'If (x-c) cancels out of denominator -> hole; if denominator power stays higher -> VA.' },
        { id: 'n3', label: '3. End Asymptote', detail: 'deg(p)<deg(q) -> y=0; equal -> leading ratio; deg(p)=deg(q)+1 -> slant line.' },
        { id: 'n4', label: '4. Transform & Model', detail: 'Factor b in f(b(x-h)) before reading horizontal shift; validate residuals.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'compare shared factor exponents' },
        { from: 'n2', to: 'n3', label: 'compare degrees for far tails' },
        { from: 'n3', to: 'n4', label: 'apply transformations & context bounds' },
      ],
    },
    {
      unit: 2,
      sec: 0,
      id: 'ap-precalc-diag-u2-exp-inv',
      title: 'Sequences, Exponential Growth, Composition, and Inverses',
      caption: 'Contrasts additive vs. proportional change and traces how one-to-one exponential functions invert across y = x.',
      altText: 'Four-node progression from arithmetic/geometric change through exponential rewriting and composition to reflection across y = x for inverses.',
      nodes: [
        { id: 'n1', label: '1. Additive vs. Multiplicative', detail: 'Arithmetic adds d per step; geometric/exponential multiplies by r per step.' },
        { id: 'n2', label: '2. Unit-Period Rewriting', detail: 'Rewrite b^(kx) = (b^k)^x and shift via b^(x+c) = b^c * b^x.' },
        { id: 'n3', label: '3. Composition f(g(x))', detail: 'Feed inner g output into outer f; order matters and domain restricts inner outputs.' },
        { id: 'n4', label: '4. Inverse Reflection', detail: 'One-to-one functions reflect across y = x, swapping domain/range and asymptotes.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'continuous ratios yield a b^x' },
        { from: 'n2', to: 'n3', label: 'combine models by composition' },
        { from: 'n3', to: 'n4', label: 'f(f^-1(x)) = x defines inverse' },
      ],
    },
    {
      unit: 2,
      sec: 3,
      id: 'ap-precalc-diag-u2-log-semilog',
      title: 'Logarithm Properties, Extraneous Checks, and Semi-Log Linearization',
      caption: 'Shows how logarithm laws solve exponential equations, filter extraneous roots, and linearize exponential data on semi-log axes.',
      altText: 'Four-stage logarithmic reasoning pipeline from base conversion through log laws and domain validation to semi-log plot linearization.',
      nodes: [
        { id: 'n1', label: '1. Base Equivalence', detail: 'y = log_b(x) iff b^y = x; domain x > 0 with vertical asymptote x = 0.' },
        { id: 'n2', label: '2. Condense & Expand', detail: 'Use product (+), quotient (-), power (coefficient), and change-of-base rules.' },
        { id: 'n3', label: '3. Domain Guard', detail: 'Check every algebraic solution in original log arguments to discard extraneous roots.' },
        { id: 'n4', label: '4. Semi-Log Line', detail: 'Line log10(y) = mx + c maps directly back to exponential y = 10^c * (10^m)^x.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'rewrite & combine logs' },
        { from: 'n2', to: 'n3', label: 'solve & verify original domains' },
        { from: 'n3', to: 'n4', label: 'linearize exponential datasets' },
      ],
    },
    {
      unit: 3,
      sec: 0,
      id: 'ap-precalc-diag-u3-trig',
      title: 'Unit Circle, Sinusoidal Modeling, Inverse Branches, and Identities',
      caption: 'Links radian coordinates to sinusoidal parameters, principal inverse ranges, and exact trig identity reductions.',
      altText: 'Four-stage trigonometric workflow from unit-circle radians through sinusoidal wave modeling and restricted inverse domains to identity rewriting.',
      nodes: [
        { id: 'n1', label: '1. Unit Circle & Radians', detail: 's = r theta; (cos theta, sin theta) with quadrant sign check.' },
        { id: 'n2', label: '2. Sinusoid Parameters', detail: 'Amp |a|=(max-min)/2, midline d=(max+min)/2, period 2pi/|b|, phase shift c.' },
        { id: 'n3', label: '3. Tangent & Inverses', detail: 'tan period pi/|b|; arcsin/arctan in [-pi/2, pi/2], arccos in [0, pi].' },
        { id: 'n4', label: '4. Equations & Identities', detail: 'Factor trig equations; apply Pythagorean, angle-sum, and double-angle identities.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'unroll circle into periodic waves' },
        { from: 'n2', to: 'n3', label: 'restrict domain to invert cleanly' },
        { from: 'n3', to: 'n4', label: 'solve equations & transform expressions' },
      ],
    },
    {
      unit: 3,
      sec: 5,
      id: 'ap-precalc-diag-u3-polar',
      title: 'Polar Coordinate Conversion, Classic Curves, and Radial Distance Trends',
      caption: 'Illustrates Cartesian-polar bridges, rose/limacon symmetry classification, and how |r| governs distance to the pole.',
      altText: 'Four-node polar analysis diagram moving from coordinate conversion through rose and limacon families to radial distance rate-of-change interpretation.',
      nodes: [
        { id: 'n1', label: '1. Coordinate Bridge', detail: 'x = r cos theta, y = r sin theta; r^2 = x^2 + y^2, quadrant-adjusted theta.' },
        { id: 'n2', label: '2. Rose Petal Count', detail: 'r = a cos(n theta) / sin(n theta): odd n gives n petals; even n gives 2n petals.' },
        { id: 'n3', label: '3. Limacon Shapes', detail: 'r = a + b cos theta: |a|<|b| inner loop; |a|=|b| cardioid; |a|>|b| dimpled/convex.' },
        { id: 'n4', label: '4. Distance to Pole |r|', detail: 'Same sign for r and dr -> away from pole; opposite signs -> closer to pole.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'plot r = f(theta) symmetries' },
        { from: 'n2', to: 'n3', label: 'classify constant-offset families' },
        { from: 'n3', to: 'n4', label: 'track |r| changes across intervals' },
      ],
    },
  ];

  const diagrams = specs.map((spec) => {
    const unit = PRECALC_UNITS[spec.unit - 1];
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
      reviewNote: 'Original text-first accessible AP Precalculus concept-flow specification; independent accessibility and mathematics subject-expert review remain pending.',
    };
  });

  const diagramPlacements = specs.map((spec, idx) => ({
    id: `${spec.id}-placement`,
    diagramId: diagrams[idx].id,
    chapterId: chapters[spec.unit - 1].id,
    sectionId: chapters[spec.unit - 1].sections[spec.sec].id,
    position: 'after-section-intro',
    purpose: `Reinforces ${PRECALC_UNITS[spec.unit - 1].shortLabel} reasoning with an ordered text-equivalent alternative.`,
  }));

  return { diagrams, diagramPlacements };
}

module.exports = { PRECALC_CHAPTER_SPECS, buildPrecalcDiagrams };
