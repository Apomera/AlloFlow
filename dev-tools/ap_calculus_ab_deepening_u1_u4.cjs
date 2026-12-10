'use strict';

// 80 original AP Calculus AB deepening items for Units 1-4 (20 per unit: 4 new
// items per topic route, split across Round 3 and Round 4). Every computational
// item carries a programmatic `verify` check executed by the expansion script.

const approx = (a, b, tol = 1e-6) => Math.abs(a - b) <= tol;

function item(unit, topicId, practiceId, representation, prompt, answer, distractors, rationale, distractorFeedback, cognitiveProcess = 'calculate', verify = null) {
  return { unit, topicId, practiceId, representation, prompt, answer, distractors, rationale, distractorFeedback, cognitiveProcess, verify };
}

const round3U1U4 = [
  // === UNIT 1 (Round 3: 10 items, 2 per topic route) ===
  item(1, '1.2', 'MP2', 'tabular',
    'A table of f(x) near x = -2 shows f(-2.01) = 6.97, f(-2.001) = 6.997, f(-1.999) = 7.003, and f(-1.99) = 7.03, while f(-2) = 1. What is lim as x approaches -2 of f(x)?',
    '7',
    ['1', '-2', 'The limit does not exist'],
    'As x approaches -2 from both the left and the right, the outputs converge to 7; the isolated function value f(-2) = 1 does not affect the limit.',
    [
      '1 is the point value f(-2), whereas a limit depends strictly on nearby behavior on both sides of -2.',
      '-2 is the input x is approaching, not an output; a limit asks what value f(x) gets close to, and the table\'s outputs near x = -2 cluster around 7 from both sides.',
      'Both one-sided limits exist and equal 7, so the two-sided limit exists even though f(-2) differs from 7.',
    ],
    'interpret',
    () => approx((6.997 + 7.003) / 2, 7)
  ),
  item(1, '1.2', 'MP2', 'analytical',
    'Suppose lim as x approaches 5 of f(x) = -4 and lim as x approaches 5 of g(x) = 3. What is lim as x approaches 5 of [2f(x) + 3g(x)]?',
    '1',
    ['-1', '-17', '17'],
    'By the linearity limit laws for finite limits, lim [2f(x) + 3g(x)] = 2 lim f(x) + 3 lim g(x) = 2(-4) + 3(3) = -8 + 9 = 1.',
    [
      '-1 comes from 8 - 9, which flips both signs; the sum and constant-multiple laws give 2 times the limit of f plus 3 times the limit of g, that is 2(-4) + 3(3).',
      '-17 comes from -8 - 9, subtracting the g term; the expression adds 3g(x), so its limit adds 3 times the limit of g, which is +9, to 2(-4) = -8.',
      '17 comes from 2(4) + 3(3), dropping the negative sign of the limit of f, which is -4; the constant-multiple law keeps that sign, so the f term contributes 2(-4) = -8.',
    ],
    'calculate',
    () => 2 * (-4) + 3 * 3 === 1
  ),
  item(1, '1.6', 'MP1', 'analytical',
    'Evaluate lim as x approaches 4 of (x^2 - 16)/(x^2 - 3x - 4).',
    '8/5',
    ['0', '4/5', 'The limit does not exist'],
    'Factor numerator and denominator as (x - 4)(x + 4) / [(x - 4)(x + 1)]. Canceling (x - 4) for x != 4 leaves (x + 4)/(x + 1), which approaches 8/5 at x = 4.',
    [
      '0 treats the 0/0 indeterminate form as zero without factoring and canceling the common factor (x - 4).',
      '4/5 is x/(x + 1) at x = 4, but after canceling x - 4 the numerator factor left is x + 4, not x; the simplified expression is (x + 4)/(x + 1), evaluated at x = 4.',
      'The removable factor (x - 4) cancels from both numerator and denominator, leaving a finite nonzero limit.',
    ],
    'calculate',
    () => {
      const f = (x) => (x * x - 16) / (x * x - 3 * x - 4);
      return approx(f(4 + 1e-7), 8 / 5, 1e-4) && approx(f(4 - 1e-7), 8 / 5, 1e-4);
    }
  ),
  item(1, '1.6', 'MP1', 'analytical',
    'Evaluate lim as x approaches 0 of [1/(x + 3) - 1/3]/x.',
    '-1/9',
    ['1/9', '-1/3', '0'],
    'Combine the fractions in the numerator to obtain -x/[3(x + 3)], divide by x to get -1/[3(x + 3)], and evaluate as x approaches 0 to get -1/9.',
    [
      '1/9 has the wrong sign: 1/(x + 3) - 1/3 combines to (3 - (x + 3))/(3(x + 3)) = -x/(3(x + 3)), so the quotient keeps a negative sign after dividing by x.',
      '-1/3 is -1/(x + 3) at x = 0, which drops the 3 from the common denominator 3(x + 3); after dividing by x the expression is -1/(3(x + 3)) before you substitute x = 0.',
      'Direct substitution gives 0/0, an indeterminate form that says nothing about the limit; combine the fractions, cancel the factor x, and only then substitute x = 0 to find the actual value.',
    ],
    'calculate',
    () => {
      const f = (x) => (1 / (x + 3) - 1 / 3) / x;
      return approx(f(1e-7), -1 / 9, 1e-4) && approx(f(-1e-7), -1 / 9, 1e-4);
    }
  ),
  item(1, '1.10', 'MP1', 'analytical',
    'Let f(x) = x^2 + 3 for x < 2 and f(x) = 4x - c for x >= 2. What value of c makes f continuous at x = 2?',
    '1',
    ['-1', '5', '7'],
    'The left-hand limit at x = 2 is 2^2 + 3 = 7, and the right-hand limit and value are 4(2) - c = 8 - c. Setting 8 - c = 7 yields c = 1.',
    [
      '-1 solves 8 + c = 7, flipping the sign in front of c; continuity needs 4(2) - c to equal the left-hand limit 7, so the equation is 8 - c = 7 and c is positive.',
      'With c = 5 the right piece gives 4(2) - 5 = 3 at x = 2 while the left piece approaches 2^2 + 3 = 7, so a jump remains; 5 matches 2 + 3, a left-hand limit computed without squaring.',
      '7 is the left-hand limit itself, not c; continuity requires the right piece 4(2) - c to equal 7, so c must solve 8 - c = 7 rather than equal 7.',
    ],
    'calculate',
    () => (2 * 2 + 3) === (4 * 2 - 1)
  ),
  item(1, '1.10', 'MP3', 'analytical',
    'For f(x) = (x - 5)/(x^2 - 25), how are the discontinuities at x = 5 and x = -5 classified?',
    'Removable at x = 5 and infinite at x = -5',
    ['Infinite at x = 5 and removable at x = -5', 'Removable at both x = 5 and x = -5', 'Jump at x = 5 and infinite at x = -5'],
    'Factoring gives (x - 5)/[(x - 5)(x + 5)] = 1/(x + 5) for x != 5. The canceled factor at x = 5 yields a removable hole with limit 1/10, while x = -5 gives a vertical asymptote.',
    [
      'This swaps the two factors: (x - 5) cancels to give a hole at x = 5, while (x + 5) remains in the denominator at x = -5.',
      'Only (x - 5) cancels; (x + 5) stays in the denominator so f(x) is unbounded near x = -5 rather than having a hole.',
      'Both one-sided limits at x = 5 equal 1/10, so x = 5 is a removable discontinuity rather than a jump.',
    ],
    'classify',
    () => approx((5 + 1e-6 - 5) / ((5 + 1e-6) ** 2 - 25), 0.1, 1e-4)
  ),
  item(1, '1.14', 'MP1', 'analytical',
    'Evaluate lim as x approaches positive infinity of (6x^2 - 5x + 1)/(2x^3 + 7x).',
    '0',
    ['3', 'Positive infinity', '1/7'],
    'Because the denominator degree (3) exceeds the numerator degree (2), dividing numerator and denominator by x^3 gives terms approaching 0/2 = 0.',
    [
      '3 is the ratio of leading coefficients 6/2, which gives the limit only when the degrees match; here the denominator has degree 3 and the numerator degree 2, so the denominator dominates.',
      'Positive infinity applies when the numerator degree exceeds the denominator degree, which is the reverse of this rational function.',
      '1/7 pairs the constant term 1 with the coefficient 7 of the linear term; as x grows only the highest-degree terms matter, and the x^3 in the denominator outgrows the x^2 on top.',
    ],
    'calculate',
    () => {
      const f = (x) => (6 * x * x - 5 * x + 1) / (2 * x ** 3 + 7 * x);
      return Math.abs(f(1e5)) < 1e-4;
    }
  ),
  item(1, '1.14', 'MP2', 'analytical',
    'What is lim as x approaches negative infinity of (4x - 9)/sqrt(x^2 + 5)?',
    '-4',
    ['4', '0', 'Negative infinity'],
    'For x < 0, sqrt(x^2) = |x| = -x. Dividing numerator and denominator by x yields (4 - 9/x)/(-sqrt(1 + 5/x^2)), which approaches 4/(-1) = -4.',
    [
      '4 treats sqrt(x^2) as x, but for negative x it equals |x| = -x; dividing top and bottom by x flips the sign of the square-root part, so the limit is negative.',
      '0 assumes the denominator outgrows the numerator, but sqrt(x^2 + 5) behaves like |x|, which grows at the same linear rate as 4x - 9, so the ratio approaches a finite nonzero number.',
      'The ratio cannot grow without bound because numerator and denominator are both effectively degree 1; sqrt(x^2 + 5) behaves like |x|, so the quotient levels off at a finite value.',
    ],
    'analyze',
    () => {
      const f = (x) => (4 * x - 9) / Math.sqrt(x * x + 5);
      return approx(f(-1e6), -4, 1e-4);
    }
  ),
  item(1, '1.16', 'MP3', 'analytical',
    'The function f(x) = x^3 + 2x - 5 is continuous everywhere. On which interval does the Intermediate Value Theorem guarantee a root f(c) = 0?',
    '[1, 2]',
    ['[-1, 0]', '[0, 1]', '[2, 3]'],
    'Evaluating endpoints gives f(1) = 1 + 2 - 5 = -2 and f(2) = 8 + 4 - 5 = 7. Since f is continuous on [1, 2] and -2 < 0 < 7, IVT guarantees a root in (1, 2).',
    [
      'On [-1, 0], f(-1) = -8 and f(0) = -5 are both negative, so 0 does not lie between the endpoint values.',
      'On [0, 1], f(0) = -5 and f(1) = -2 are both negative, so IVT does not guarantee a zero on that interval.',
      'On [2, 3], f(2) = 7 and f(3) = 28 are both positive, so 0 does not lie between the endpoint outputs.',
    ],
    'justify',
    () => {
      const f = (x) => x ** 3 + 2 * x - 5;
      return f(1) < 0 && f(2) > 0 && f(-1) < 0 && f(0) < 0 && f(3) > 0;
    }
  ),
  item(1, '1.16', 'MP3', 'verbal',
    'A function g satisfies g(0) = -3 and g(4) = 5, but g has a jump discontinuity at x = 2. What can be concluded from the Intermediate Value Theorem on [0, 4]?',
    'IVT does not apply because g is not continuous on [0, 4].',
    ['IVT guarantees at least one c in (0, 4) with g(c) = 0.', 'IVT proves that g cannot take the value 0 anywhere on [0, 4].', 'IVT guarantees a root only if g is differentiable on (0, 4).'],
    'Continuity on the entire closed interval [0, 4] is a required hypothesis of IVT; a jump discontinuity prevents invoking the theorem.',
    [
      'IVT needs g continuous on all of [0, 4]; with a jump at x = 2 the sign change from -3 to 5 no longer guarantees a zero, since g could jump over 0 without ever equaling it.',
      'When IVT hypotheses fail, the theorem yields no guarantee either way; a discontinuous function might still cross 0 elsewhere.',
      'IVT requires continuity on [a, b], not differentiability on (a, b), which belongs to the Mean Value Theorem.',
    ],
    'justify'
  ),

  // === UNIT 2 (Round 3: 10 items, 2 per topic route) ===
  item(2, '2.2', 'MP2', 'analytical',
    'What does lim as x approaches 5 of [g(x) - g(5)]/(x - 5) represent when the limit exists?',
    "g'(5)",
    ['g(5)', "g''(5)", 'The average value of g on [0, 5]'],
    'This is the alternate form of the limit definition of the derivative of g at x = 5, measuring the instantaneous rate of change at x = 5.',
    [
      'g(5) is a single function value, but the expression is the limit of secant slopes (g(x) - g(5))/(x - 5) as x approaches 5, which measures the instantaneous rate of change there.',
      "The second derivative would need difference quotients of g', not of g; this expression uses g itself, so it gives the first derivative, the slope of g at x = 5.",
      'Averaging g over [0, 5] means (1/5) times the integral of g from 0 to 5, a whole-interval quantity, not the limit of secant slopes at x = 5.',
    ],
    'identify'
  ),
  item(2, '2.2', 'MP1', 'analytical',
    'Evaluate lim as h approaches 0 of [(2 + h)^3 - 8]/h by recognizing it as a derivative.',
    '12',
    ['6', '8', '24'],
    'This limit is the derivative of f(x) = x^3 at x = 2. Since f\'(x) = 3x^2, evaluating at x = 2 gives 3(2^2) = 12.',
    [
      '6 is 3(2), forgetting to square x in the power rule; the limit is the derivative of x^3 at x = 2, and the derivative 3x^2 must be evaluated with x^2 = 4.',
      '8 is 2^3, the function value at x = 2, but the limit of this difference quotient is a slope, the derivative of x^3 at x = 2, not the height of the curve.',
      '24 is 6(2^2), using 6 in place of the power-rule coefficient 3; the derivative of x^3 is 3x^2, so the coefficient comes from the exponent 3, not from doubling it.',
    ],
    'calculate',
    () => approx(((2 + 1e-6) ** 3 - 8) / 1e-6, 12, 1e-3)
  ),
  item(2, '2.4', 'MP3', 'analytical',
    'Why is f(x) = (x - 1)^(1/3) not differentiable at x = 1?',
    'The graph has a vertical tangent line at x = 1.',
    ['The function is not continuous at x = 1.', 'The one-sided slopes are finite but unequal at x = 1.', 'The function is undefined for values x < 1.'],
    'f\'(x) = (1/3)(x - 1)^(-2/3) increases without bound as x approaches 1 from both sides, so the continuous curve has a vertical tangent at x = 1.',
    [
      'Cube-root functions are continuous everywhere, including x = 1 where f(1) = 0; the failure is in the slope, since f\'(x) = (1/3)(x - 1)^(-2/3) grows without bound near x = 1.',
      'Finite but unequal one-sided slopes describe a corner; here both one-sided slopes grow toward positive infinity as x approaches 1, so neither of them is finite.',
      'Cube roots, unlike square roots, are defined for negative numbers, so (x - 1)^(1/3) exists for x < 1; the problem at x = 1 is an infinite slope, not a gap in the domain.',
    ],
    'justify',
    () => {
      const slope = (h) => (Math.cbrt(h) - 0) / h;
      return slope(1e-9) > 1e5 && slope(-1e-9) > 1e5;
    }
  ),
  item(2, '2.4', 'MP3', 'analytical',
    'For f(x) = x^2 when x <= 1 and f(x) = 2x - 1 when x > 1, is f differentiable at x = 1?',
    'Yes, because f is continuous at x = 1 and both one-sided derivatives equal 2.',
    ['No, because piecewise functions are never differentiable at a join point.', 'No, because the left-hand derivative is 1 while the right-hand derivative is 2.', 'Yes, because any continuous function at x = 1 is automatically differentiable.'],
    'At x = 1, both pieces equal 1 (continuous), and the left derivative 2(1) = 2 matches the right derivative 2, so f\'(1) = 2 exists.',
    [
      'A piecewise function is differentiable at a join whenever it is continuous there and the one-sided derivatives match.',
      'The left piece x^2 has derivative 2x, which is 2 at x = 1, not 1; it matches the right piece\'s slope of 2, and the two pieces also meet at the same value 1.',
      'Continuity does not imply differentiability, as the corner of |x| at 0 shows; here differentiability holds only because both one-sided derivatives also equal 2.',
    ],
    'justify',
    () => (1 * 1 === 2 * 1 - 1) && (2 * 1 === 2)
  ),
  item(2, '2.5', 'MP1', 'analytical',
    'Find the derivative of f(x) = 6x^(3/2) - 8/x + 5 and evaluate f\'(4).',
    '18.5',
    ['17.5', '15.5', '20.0'],
    'Rewrite -8/x as -8x^(-1) and differentiate term by term: f\'(x) = 9x^(1/2) + 8x^(-2), so f\'(4) = 9(2) + 8/16 = 18 + 0.5 = 18.5.',
    [
      '17.5 comes from 18 - 0.5, missing the double negative: -8/x = -8x^(-1) differentiates to +8x^(-2), so the second term adds 8/16 = 0.5 to 9 times sqrt(4).',
      '15.5 does not come from the correct term-by-term derivative: 6x^(3/2) gives 9x^(1/2), which is 9(2) = 18 at x = 4, and -8/x gives +8/x^2 = 0.5, while the constant 5 gives 0.',
      '20.0 comes from 18 + 8/4, using x instead of x^2 in the second term; the derivative of -8x^(-1) is 8x^(-2) = 8/x^2, which is 8/16 at x = 4.',
    ],
    'calculate',
    () => {
      const df = (x) => 9 * Math.sqrt(x) + 8 / (x * x);
      return approx(df(4), 18.5);
    }
  ),
  item(2, '2.5', 'MP1', 'analytical',
    'What is the slope of the tangent line to y = (x^3 - 4x)/x^2 at x = 2?',
    '2',
    ['1', '0', '3'],
    'Divide through by x^2 to rewrite y = x - 4x^(-1) for x != 0. Differentiating gives dy/dx = 1 + 4/x^2, so at x = 2 the tangent slope is 1 + 4/4 = 2.',
    [
      '1 is only the derivative of the x term; simplifying y gives x - 4/x, and the -4/x term also changes, adding 4/x^2 to the slope at x = 2.',
      '0 comes from 1 - 4/4, but -4/x = -4x^(-1) differentiates to +4x^(-2), so the second term adds 4/x^2 to 1 instead of subtracting it.',
      '3 comes from 1 + 4/2, using x instead of x^2 in the denominator; the derivative of -4/x is 4/x^2, which equals 4/4 = 1 at x = 2.',
    ],
    'calculate',
    () => {
      const f = (x) => (x ** 3 - 4 * x) / (x * x);
      const numDeriv = (f(2 + 1e-6) - f(2 - 1e-6)) / 2e-6;
      return approx(numDeriv, 2, 1e-4);
    }
  ),
  item(2, '2.7', 'MP1', 'analytical',
    'Evaluate the derivative of f(x) = 4 tan(x) - 3 cos(x) at x = 0.',
    '4',
    ['1', '7', '-4'],
    'Using standard trigonometric derivatives gives f\'(x) = 4 sec^2(x) + 3 sin(x). At x = 0, sec(0) = 1 and sin(0) = 0, so f\'(0) = 4(1) + 0 = 4.',
    [
      '1 is 4 - 3cos(0), which plugs x = 0 into the original pieces rather than differentiating; the derivative needs 4sec^2(x) for 4tan(x) and +3sin(x) for -3cos(x).',
      '7 uses cos(0) = 1 in the second term, but the derivative of -3cos(x) is 3sin(x), which is 0 at x = 0, so only the 4sec^2(0) term contributes.',
      '-4 gives tan(x) a negative derivative, but the derivative of tan(x) is sec^2(x), which is positive; at x = 0 the term 4sec^2(0) contributes +4.',
    ],
    'calculate',
    () => {
      const f = (x) => 4 * Math.tan(x) - 3 * Math.cos(x);
      return approx((f(1e-6) - f(-1e-6)) / 2e-6, 4, 1e-4);
    }
  ),
  item(2, '2.7', 'MP1', 'analytical',
    'What is the derivative of g(x) = 5e^x - 4 ln(x) evaluated at x = 2?',
    '5e^2 - 2',
    ['5e^2 - 4/2^2', '5e - 2', '5e^2 - 4 ln(2)'],
    'Differentiating term by term using d/dx(e^x) = e^x and d/dx(ln x) = 1/x gives g\'(x) = 5e^x - 4/x, so g\'(2) = 5e^2 - 4/2 = 5e^2 - 2.',
    [
      'This uses 1/x^2 as the derivative of ln(x); the correct derivative is 1/x, so the -4ln(x) term contributes -4/x, which is -4/2 at x = 2.',
      '5e - 2 treats e^x like a power of x; the exponential e^x is its own derivative, so 5e^x stays 5e^2 at x = 2, while -4ln(x) becomes -4/2.',
      'This leaves ln(x) undifferentiated; the derivative of ln(x) is 1/x, so the term -4ln(x) becomes -4/x, which equals -2 at x = 2.',
    ],
    'calculate',
    () => {
      const g = (x) => 5 * Math.exp(x) - 4 * Math.log(x);
      return approx((g(2 + 1e-6) - g(2 - 1e-6)) / 2e-6, 5 * Math.exp(2) - 2, 1e-4);
    }
  ),
  item(2, '2.8', 'MP1', 'analytical',
    'Use the quotient rule to evaluate the derivative of f(x) = (2x + 1)/(x + 3) at x = 1.',
    '5/16',
    ['7/16', '5/4', '-5/16'],
    'By the quotient rule, f\'(x) = [2(x + 3) - (2x + 1)(1)]/(x + 3)^2 = 5/(x + 3)^2. Substituting x = 1 yields f\'(1) = 5/4^2 = 5/16.',
    [
      '7/16 mis-distributes the minus sign, writing 2(x + 3) - 2x + 1 = 7; the numerator is 2(x + 3) - (2x + 1) = 5, and the denominator is (x + 3)^2 = 16 at x = 1.',
      '5/4 forgets to square the denominator; the quotient rule divides by (x + 3)^2, which is 16 at x = 1, not by x + 3 = 4.',
      '-5/16 reverses the quotient-rule numerator; it must be (bottom)(top\') - (top)(bottom\'), that is 2(x + 3) - (2x + 1)(1), which is positive.',
    ],
    'calculate',
    () => {
      const f = (x) => (2 * x + 1) / (x + 3);
      return approx((f(1 + 1e-6) - f(1 - 1e-6)) / 2e-6, 5 / 16, 1e-4);
    }
  ),
  item(2, '2.8', 'MP2', 'tabular',
    'Given u(2) = 3, u\'(2) = -4, v(2) = -1, and v\'(2) = 5, find the derivative of p(x) = u(x)v(x) at x = 2.',
    '19',
    ['-20', '11', '-11'],
    'By the product rule (uv)\' = u\'v + uv\', evaluating at x = 2 gives p\'(2) = u\'(2)v(2) + u(2)v\'(2) = (-4)(-1) + (3)(5) = 4 + 15 = 19.',
    [
      '-20 multiplies the two derivatives, (-4)(5); the product rule is u\'v + uv\', which pairs each derivative with the other function\'s value: (-4)(-1) + (3)(5).',
      '11 comes from -4 + 15, losing the sign in u\'(2)v(2) = (-4)(-1), which is +4; the product rule adds u\'v and uv\', and both terms are positive here.',
      '-11 comes from 4 - 15, subtracting the terms; the product rule adds them, u\'v + uv\' = (-4)(-1) + (3)(5), and only the quotient rule has a minus sign.',
    ],
    'calculate',
    () => (-4) * (-1) + 3 * 5 === 19
  ),

  // === UNIT 3 (Round 3: 10 items, 2 per topic route) ===
  item(3, '3.1', 'MP2', 'tabular',
    'Suppose f(3) = 2, f\'(3) = -5, g(1) = 3, and g\'(1) = 4. If h(x) = f(g(x)), what is h\'(1)?',
    '-20',
    ['-5', '8', '-15'],
    'By the chain rule, h\'(1) = f\'(g(1)) * g\'(1). Substituting g(1) = 3, f\'(3) = -5, and g\'(1) = 4 yields h\'(1) = (-5)(4) = -20.',
    [
      '-5 is f\'(g(1)) = f\'(3) alone; the chain rule multiplies the outer derivative by the inner derivative, so it still needs the factor g\'(1) = 4.',
      '8 is f(3) times g\'(1), using the outer function value instead of its derivative; the chain rule uses f\'(g(1)) = f\'(3) = -5 times g\'(1).',
      '-15 multiplies f\'(3) by g(1) = 3, the inner function value; the chain rule multiplies the outer derivative by the inner derivative g\'(1) = 4 instead.',
    ],
    'calculate',
    () => (-5) * 4 === -20
  ),
  item(3, '3.1', 'MP1', 'analytical',
    'Differentiate f(x) = sqrt(4x^2 + 9) and evaluate f\'(2).',
    '8/5',
    ['4/5', '16/5', '2/5'],
    'Applying the chain rule gives f\'(x) = (1/2)(4x^2 + 9)^(-1/2) * 8x = 4x / sqrt(4x^2 + 9). Evaluating at x = 2 gives f\'(2) = 8 / sqrt(25) = 8/5.',
    [
      '4/5 differentiates 4x^2 as 4x instead of 8x; the chain rule gives f\'(x) = 8x/(2sqrt(4x^2 + 9)), and at x = 2 the square root is sqrt(25) = 5.',
      '16/5 drops the 1/2 from the square-root rule; the derivative of sqrt(u) is u\'/(2sqrt(u)), so 8x must be divided by 2sqrt(4x^2 + 9), not just by the root.',
      '2/5 equals 4/(2sqrt(25)), which multiplies by 4 instead of by the full inner derivative 8x; at x = 2 the inner derivative is 8(2) = 16.',
    ],
    'calculate',
    () => {
      const f = (x) => Math.sqrt(4 * x * x + 9);
      return approx((f(2 + 1e-6) - f(2 - 1e-6)) / 2e-6, 8 / 5, 1e-4);
    }
  ),
  item(3, '3.2', 'MP1', 'analytical',
    'If x^3 + y^3 = 9, what is dy/dx at the point (1, 2)?',
    '-1/4',
    ['-4', '1/4', '-1/2'],
    'Implicit differentiation with respect to x gives 3x^2 + 3y^2(dy/dx) = 0, so dy/dx = -x^2/y^2. Substituting (1, 2) yields dy/dx = -1/4.',
    [
      '-4 is -y^2/x^2, the ratio upside down; differentiating gives 3x^2 + 3y^2(dy/dx) = 0, so dy/dx = -x^2/y^2 with x^2 on top.',
      '1/4 drops the negative sign; moving 3x^2 across gives 3y^2(dy/dx) = -3x^2, so the slope at (1, 2) is negative.',
      '-1/2 uses -x/y, as if the curve were a circle; for x^3 + y^3 = 9 the derivative gives -x^2/y^2, so both coordinates must be squared.',
    ],
    'calculate',
    () => approx(-(1 ** 2) / (2 ** 2), -0.25)
  ),
  item(3, '3.2', 'MP1', 'analytical',
    'For the curve sin(y) + x^2 = 1, what is dy/dx at the point (1, 0)?',
    '-2',
    ['2', '0', '-1/2'],
    'Differentiating implicitly gives cos(y)(dy/dx) + 2x = 0, so dy/dx = -2x/cos(y). At (1, 0), cos(0) = 1 and dy/dx = -2.',
    [
      '2 omits the negative sign; differentiating gives cos(y)(dy/dx) + 2x = 0, so cos(y)(dy/dx) = -2x and the slope at (1, 0) is negative.',
      'A slope of 0 would need -2x to be 0, but x = 1 here; sin(y) must be differentiated with the chain rule as cos(y)(dy/dx), not treated as a constant.',
      '-1/2 inverts the fraction; solving cos(y)(dy/dx) = -2x gives dy/dx = -2x/cos(y), with cos(y) in the denominator, not -cos(y)/(2x).',
    ],
    'calculate',
    () => approx((-2 * 1) / Math.cos(0), -2)
  ),
  item(3, '3.3', 'MP1', 'analytical',
    'Let f(x) = x^3 + 2x + 1. Since f(1) = 4 and f is strictly increasing, what is (f^-1)\'(4)?',
    '1/5',
    ['1/4', '5', '1/50'],
    'Since f(1) = 4, we have f^-1(4) = 1. Differentiating gives f\'(x) = 3x^2 + 2 so f\'(1) = 5, and the inverse-derivative rule yields (f^-1)\'(4) = 1/f\'(1) = 1/5.',
    [
      '1/4 takes the reciprocal of the output 4; the inverse-function rule uses the reciprocal of a slope, (f^-1)\'(4) = 1/f\'(1), where f\'(x) = 3x^2 + 2.',
      '5 is f\'(1), the slope of f itself; the inverse\'s slope at the point (4, 1) is the reciprocal of f\'s slope at (1, 4), so the answer must be 1/f\'(1).',
      '1/50 is 1/f\'(4), evaluating the derivative at the output 4; the inverse-function rule evaluates f\' at the input where f(x) = 4, which is x = 1.',
    ],
    'calculate',
    () => approx(1 / (3 * 1 * 1 + 2), 0.2)
  ),
  item(3, '3.3', 'MP1', 'analytical',
    'Evaluate the derivative of y = arctan(x/2) at x = 2.',
    '1/4',
    ['1/2', '1/5', '1/8'],
    'Using d/dx[arctan(u)] = u\'/(1 + u^2) with u = x/2 gives (1/2)/[1 + (x/2)^2]. At x = 2, this is (1/2)/(1 + 1) = 1/4.',
    [
      '1/2 is 1/(1 + 1) without the chain-rule factor; with u = x/2, the derivative is u\'/(1 + u^2), and u\' = 1/2 must multiply the result.',
      '1/5 is 1/(1 + 2^2), which both skips dividing x by 2 inside the square and drops the chain factor 1/2; with u = x/2, u equals 1 at x = 2.',
      '1/8 applies the factor 1/2 twice, giving (1/4)/(1 + 1); the derivative of arctan(x/2) is (1/2)/(1 + (x/2)^2), with the 1/2 used only once.',
    ],
    'calculate',
    () => {
      const f = (x) => Math.atan(x / 2);
      return approx((f(2 + 1e-6) - f(2 - 1e-6)) / 2e-6, 0.25, 1e-4);
    }
  ),
  item(3, '3.5', 'MP1', 'analytical',
    'Evaluate the derivative of f(x) = x^2 ln(x) at x = e.',
    '3e',
    ['2e', 'e', '2e + 1'],
    'By the product rule, f\'(x) = 2x ln(x) + x^2(1/x) = 2x ln(x) + x. At x = e, since ln(e) = 1, f\'(e) = 2e + e = 3e.',
    [
      '2e keeps only the term 2x ln(x), which is 2e at x = e; the product rule also needs x^2 times the derivative of ln(x), that is x^2(1/x) = x, which adds another e.',
      'e keeps only the second product-rule term x^2(1/x) = x and drops 2x ln(x); at x = e that dropped term is 2e(1) = 2e, so it cannot be left out.',
      '2e + 1 uses 1/x without multiplying it by x^2; the product rule term is x^2 times 1/x, which simplifies to x and equals e at x = e, not 1.',
    ],
    'calculate',
    () => {
      const f = (x) => x * x * Math.log(x);
      const e = Math.E;
      return approx((f(e + 1e-6) - f(e - 1e-6)) / 2e-6, 3 * e, 1e-4);
    }
  ),
  item(3, '3.5', 'MP4', 'analytical',
    'Which algebraic rewrite makes differentiating y = ln[sqrt(x + 1)/(x - 2)^3] most direct for x > 2?',
    'y = (1/2)ln(x + 1) - 3 ln(x - 2)',
    ['y = (1/2)ln(x + 1) + 3 ln(x - 2)', 'y = ln(x + 1)/2 / [3 ln(x - 2)]', 'y = sqrt(ln(x + 1)) - ln(3x - 6)'],
    'Logarithm laws convert division into subtraction and exponents into constant multiples: ln(a/b) = ln(a) - ln(b) and ln(a^p) = p ln(a).',
    [
      'The log of a quotient is the log of the numerator minus the log of the denominator, so the (x - 2)^3 term must be subtracted; adding it treats the denominator as a factor on top.',
      'This divides logarithms instead of rewriting the logarithm of a quotient as a difference of logarithms.',
      'Log rules move exponents in front as multipliers: ln of a square root becomes (1/2)ln(x + 1), not a square root of the log, and ln((x - 2)^3) becomes 3ln(x - 2), not ln(3x - 6).',
    ],
    'select',
    () => {
      const x = 5;
      const lhs = Math.log(Math.sqrt(x + 1) / (x - 2) ** 3);
      const rhs = 0.5 * Math.log(x + 1) - 3 * Math.log(x - 2);
      return approx(lhs, rhs);
    }
  ),
  item(3, '3.6', 'MP1', 'analytical',
    'If f(x) = cos(3x), what is f\'\'(x)?',
    '-9 cos(3x)',
    ['-3 sin(3x)', '9 cos(3x)', '-9 sin(3x)'],
    'The first derivative is f\'(x) = -3 sin(3x), and differentiating again with the chain rule gives f\'\'(x) = -9 cos(3x).',
    [
      '-3sin(3x) is only the first derivative; differentiating it again with the chain rule turns sine into cosine and brings in another factor of 3, giving the second derivative.',
      '9cos(3x) loses the sign: the derivative of -3sin(3x) is -3 times 3cos(3x), so the second derivative keeps the negative sign and is a negative multiple of cos(3x).',
      '-9sin(3x) multiplies by 3 again but never changes the function; the derivative of sin(3x) is 3cos(3x), so the second derivative must involve cosine, not sine.',
    ],
    'calculate',
    () => {
      const f = (x) => Math.cos(3 * x);
      const h = 1e-4;
      const x = 0.7;
      const d2 = (f(x + h) - 2 * f(x) + f(x - h)) / (h * h);
      return approx(d2, -9 * Math.cos(3 * x), 1e-3);
    }
  ),
  item(3, '3.6', 'MP1', 'analytical',
    'For y = e^(2x), what is the fourth derivative d^4y/dx^4 evaluated at x = 0?',
    '16',
    ['8', '2', '32'],
    'By repeated chain-rule differentiation, each derivative multiplies by 2, so d^n y/dx^n = 2^n e^(2x). For n = 4 at x = 0, 2^4 e^0 = 16.',
    [
      '8 is 2 times 4, but each derivative of e^(2x) multiplies by another factor of 2, so four derivatives give 2^4 e^(2x), which is 2^4 = 16 at x = 0.',
      '2 is the first derivative 2e^(2x) at x = 0; the fourth derivative applies the chain-rule factor 2 four times, giving 2^4 e^(2x) before substituting x = 0.',
      '32 is 2^5, one chain-rule factor too many; each of the four derivatives contributes exactly one factor of 2, so the fourth derivative is 2^4 e^(2x).',
    ],
    'calculate',
    () => 2 ** 4 * Math.exp(0) === 16
  ),

  // === UNIT 4 (Round 3: 10 items, 2 per topic route) ===
  item(4, '4.1', 'MP4', 'verbal',
    'A battery charge B(t) is measured in percentage points and t in minutes. What does B\'(15) = -1.4 mean?',
    'At 15 minutes, the charge is decreasing at 1.4 percentage points per minute.',
    ['After 15 minutes, the remaining battery charge is -1.4 percent.', 'Over the first 15 minutes, the battery lost 1.4 percentage points total.', 'At 1.4 minutes, the charge is decreasing at 15 percentage points per minute.'],
    'A derivative gives the instantaneous rate of change at t = 15 minutes, with negative sign indicating decrease and units of output per input.',
    [
      'A derivative is a rate, not an amount: B\'(15) = -1.4 gives how fast the charge changes, in percentage points per minute, and a charge level cannot be negative anyway.',
      'Total loss over an interval requires integrating the rate, whereas B\'(15) is an instantaneous rate at t = 15.',
      'This reverses the input time (15 minutes) and the rate magnitude (1.4 percentage points per minute).',
    ],
    'interpret'
  ),
  item(4, '4.1', 'MP2', 'tabular',
    'A table gives snow depth D(t) in centimeters: D(2) = 12, D(5) = 21, D(7) = 29. Which is the best estimate of D\'(6) using the table?',
    '4 cm/hour',
    ['3 cm/hour', '8 cm/hour', '3.4 cm/hour'],
    'Since t = 6 is the midpoint of the tightest enclosing interval [5, 7], the secant slope [D(7) - D(5)]/(7 - 5) = (29 - 21)/2 = 4 cm/hour best estimates D\'(6).',
    [
      '3 cm/hour is (21 - 12)/(5 - 2), the average rate on [2, 5], an interval that does not contain t = 6; the closest data around t = 6 are t = 5 and t = 7.',
      '8 is the change D(7) - D(5) = 29 - 21 in centimeters, not a rate; dividing by the 2 hours between t = 5 and t = 7 turns it into centimeters per hour.',
      '3.4 cm/hour is (29 - 12)/(7 - 2), the average over all of [2, 7]; the best estimate of D\'(6) uses the smallest interval around t = 6, which is [5, 7].',
    ],
    'approximate',
    () => (29 - 21) / (7 - 5) === 4
  ),
  item(4, '4.2', 'MP1', 'analytical',
    'A particle moves along the x-axis with velocity v(t) = 3t^2 - 12t + 9 for t >= 0. At which times is the particle at rest?',
    't = 1 and t = 3',
    ['t = 2 only', 't = 0 and t = 4', 't = -1 and t = -3'],
    'A particle is at rest whenever v(t) = 0. Factoring 3(t^2 - 4t + 3) = 3(t - 1)(t - 3) = 0 shows the particle stops at t = 1 and t = 3.',
    [
      't = 2 is where the acceleration 6t - 12 is zero; a particle is at rest when velocity is zero, and v(2) = 12 - 24 + 9 = -3, so it is moving at t = 2.',
      'v(0) = 9 and v(4) = 48 - 48 + 9 = 9, so the particle is moving at both times; rest requires solving 3t^2 - 12t + 9 = 0, which factors as 3(t - 1)(t - 3) = 0.',
      'These signs are flipped: 3(t - 1)(t - 3) = 0 gives positive roots, and negative times are outside the domain t >= 0 anyway, so they cannot be rest times.',
    ],
    'calculate',
    () => {
      const v = (t) => 3 * t * t - 12 * t + 9;
      return v(1) === 0 && v(3) === 0 && v(2) !== 0;
    }
  ),
  item(4, '4.2', 'MP3', 'analytical',
    'At t = 2, a particle has velocity v(2) = -4 m/s and acceleration a(2) = 3 m/s^2. Is its speed increasing or decreasing at t = 2?',
    'Decreasing, because velocity and acceleration have opposite signs.',
    ['Increasing, because the acceleration at t = 2 is positive.', 'Increasing, because the speed magnitude 4 exceeds the acceleration 3.', 'Decreasing, because the velocity at t = 2 is negative.'],
    'Speed decreases when velocity and acceleration have opposite signs, because acceleration opposes the current direction of motion.',
    [
      'Positive acceleration increases velocity, not necessarily speed; when velocity is negative, positive acceleration slows the particle down.',
      'Comparing magnitudes of velocity and acceleration does not determine whether speed is increasing; only their signs matter.',
      'Negative velocity alone does not mean slowing down; if acceleration were also negative, speed would increase.',
    ],
    'justify'
  ),
  item(4, '4.5', 'MP1', 'analytical',
    'The edge s of a cube expands at ds/dt = 3 cm/s. How fast is the volume V = s^3 changing when s = 4 cm?',
    '144 cm^3/s',
    ['48 cm^3/s', '36 cm^3/s', '192 cm^3/s'],
    'Differentiating V = s^3 with respect to time gives dV/dt = 3s^2(ds/dt). Substituting s = 4 and ds/dt = 3 gives 3(16)(3) = 144 cm^3/s.',
    [
      '48 is dV/ds = 3s^2 at s = 4, the rate per centimeter of edge; the chain rule needs dV/dt = 3s^2(ds/dt), so it must still be multiplied by 3 cm/s.',
      '36 is 3s(ds/dt) = 3(4)(3), which forgets to square s; the derivative of s^3 is 3s^2, so the factor at s = 4 is 3(16) = 48 before multiplying by ds/dt.',
      '192 is s^3 times ds/dt = 64(3), which multiplies the volume by the rate without differentiating; related rates need dV/dt = 3s^2(ds/dt).',
    ],
    'calculate',
    () => 3 * 4 * 4 * 3 === 144
  ),
  item(4, '4.5', 'MP1', 'analytical',
    'A spherical balloon is inflated so its radius grows at dr/dt = 0.5 cm/s. At what rate is its volume V = (4/3)pi r^3 increasing when r = 6 cm?',
    '72 pi cm^3/s',
    ['144 pi cm^3/s', '36 pi cm^3/s', '12 pi cm^3/s'],
    'Differentiating V = (4/3)pi r^3 gives dV/dt = 4 pi r^2 (dr/dt). At r = 6 and dr/dt = 0.5, dV/dt = 4 pi (36)(0.5) = 72 pi cm^3/s.',
    [
      '144 pi is dV/dr = 4 pi r^2 at r = 6, the rate per centimeter of radius; the chain rule still multiplies by dr/dt = 0.5 cm/s to get the rate per second.',
      '36 pi uses 2 pi r^2 in place of 4 pi r^2; differentiating (4/3) pi r^3 gives 4 pi r^2, which is 144 pi at r = 6, before multiplying by dr/dt = 0.5.',
      '12 pi is 4 pi r(dr/dt) = 4 pi(6)(0.5), which forgets to square r; the derivative of (4/3) pi r^3 is 4 pi r^2, so r = 6 enters as 36.',
    ],
    'calculate',
    () => approx(4 * 36 * 0.5, 72)
  ),
  item(4, '4.6', 'MP1', 'analytical',
    'A differentiable function satisfies f(2) = 5 and f\'(2) = -3. Use the tangent line at x = 2 to approximate f(2.2).',
    '4.4',
    ['5.6', '4.7', '3.8'],
    'Using L(x) = f(2) + f\'(2)(x - 2) gives the local linearization L(x) = 5 - 3(x - 2). Evaluating at x = 2.2 yields L(2.2) = 5 - 3(0.2) = 4.4.',
    [
      '5.6 adds 3(0.2), ignoring that the slope f\'(2) = -3 is negative; the tangent line is L(x) = 5 - 3(x - 2), so the estimate goes down as x moves from 2 to 2.2.',
      '4.7 subtracts 3(0.1), using a step of 0.1; the step from x = 2 to x = 2.2 is 0.2, so the tangent line drops 3(0.2) = 0.6 from f(2) = 5.',
      '3.8 subtracts 1.2, which is 3 times 0.4, double the actual step; moving from x = 2 to x = 2.2 is a step of 0.2, so the drop along the tangent line is 0.6.',
    ],
    'approximate',
    () => approx(5 + (-3) * (2.2 - 2), 4.4)
  ),
  item(4, '4.6', 'MP3', 'verbal',
    'A twice-differentiable function f is concave up on an interval containing a = 3. How does the tangent line at x = 3 compare to f(x) near x = 3?',
    'The tangent line underestimates f(x) for nearby x != 3.',
    ['The tangent line overestimates f(x) for nearby x != 3.', 'The tangent line equals f(x) on the whole interval.', 'Concavity cannot determine over- or underestimation.'],
    'When f\'\'(x) > 0, the curve bends upward above its tangent line, so the tangent-line approximation lies below f(x) and underestimates it.',
    [
      'Tangent lines overestimate when the curve is concave down and bends below them; a concave-up curve bends above its tangent line, so the line sits below the curve near x = 3.',
      'A tangent line matches f(x) everywhere on an interval only if f is linear (f\'\' = 0), not strictly concave up.',
      'The sign of f\'\'(x) on an interval directly determines whether tangent lines lie below or above the graph.',
    ],
    'justify'
  ),
  item(4, '4.7', 'MP1', 'analytical',
    'Evaluate lim as x approaches 0 of [1 - cos(x)] / x^2 using L\'Hospital\'s Rule.',
    '1/2',
    ['0', '1', '1/4'],
    'Both numerator and denominator approach 0. Applying L\'Hospital\'s Rule gives lim sin(x)/(2x) (still 0/0), and a second application gives lim cos(x)/2 = 1/2.',
    [
      '0 comes from evaluating only the numerator sin(0) = 0 after one application; the denominator 2x is also 0, so it is still 0/0 and the rule must be applied a second time.',
      '1 drops the factor 2 from the derivative of x^2; one application gives sin(x)/(2x), and the 2 stays in the denominator through the second application as well.',
      '1/4 divides by 4, but differentiating twice gives cos(x)/2, since the derivative of 2x is just 2; at x = 0 that is cos(0)/2, with 2 in the denominator, not 4.',
    ],
    'calculate',
    () => {
      const f = (x) => (1 - Math.cos(x)) / (x * x);
      return approx(f(1e-4), 0.5, 1e-4);
    }
  ),
  item(4, '4.7', 'MP3', 'analytical',
    'A student tries to apply L\'Hospital\'s Rule to lim as x approaches 0 of (x + 2)/(x + 1) and gets 1/1 = 1. Why is that invalid?',
    'Direct substitution gives 2, not an indeterminate form.',
    ['L\'Hospital\'s Rule applies only to trigonometric limits.', 'The denominator derivative is zero at x = 0.', 'L\'Hospital\'s Rule applies only as x approaches infinity.'],
    'L\'Hospital\'s Rule requires an indeterminate form such as 0/0 or infinity/infinity. Here direct substitution immediately yields (0 + 2)/(0 + 1) = 2.',
    [
      'L\'Hospital\'s Rule works for any differentiable ratio that gives 0/0 or infinity/infinity, trigonometric or not; the problem here is that the limit is not indeterminate at all.',
      'The derivative of x + 1 is 1, which is never zero, so that is not the flaw; the rule is invalid here because substituting x = 0 gives 2/1, which is not an indeterminate form.',
      'L\'Hospital\'s Rule applies to finite limits as well as limits at infinity whenever the form is indeterminate.',
    ],
    'justify',
    () => (0 + 2) / (0 + 1) === 2
  ),
];

const round4U1U4 = [
  // === UNIT 1 (Round 4: 10 items, 2 per topic route) ===
  item(1, '1.2', 'MP3', 'analytical',
    'If 3 - x^2 <= g(x) <= 3 + x^2 for all x near 0, what is lim as x approaches 0 of g(x)?',
    '3',
    ['0', '6', 'Cannot be determined without a formula for g(x)'],
    'Both bounding functions 3 - x^2 and 3 + x^2 approach 3 as x approaches 0, so by the Squeeze Theorem lim g(x) = 3.',
    [
      '0 is the input x approaches, not a limit value; both bounds 3 - x^2 and 3 + x^2 approach 3 as x goes to 0, so the squeeze theorem pins g between them.',
      '6 adds the two bounding limits 3 + 3; the squeeze theorem says g is trapped between functions that both approach 3, so g approaches that common value.',
      'The Squeeze Theorem determines the limit from the matching bounds even without an explicit formula for g(x).',
    ],
    'justify',
    () => (3 - 0) === 3 && (3 + 0) === 3
  ),
  item(1, '1.2', 'MP2', 'graphical-text',
    'As x approaches 3 from the left, f(x) approaches 2 and g(x) approaches -5; from the right, f(x) approaches 2 and g(x) approaches 5. What is lim as x approaches 3 of [f(x)g(x)]?',
    'The limit does not exist',
    ['0, the average of -10 and 10', '10, matching the right limit', '-10, matching the left limit'],
    'The left-hand limit of f(x)g(x) is (2)(-5) = -10, while the right-hand limit is (2)(5) = 10. Because the one-sided limits disagree, the two-sided limit does not exist.',
    [
      'Limits are never found by averaging; the one-sided limits of fg are 2(-5) = -10 from the left and 2(5) = 10 from the right, and they disagree.',
      '10 is only the right-hand limit 2(5); from the left fg approaches 2(-5) = -10, and a two-sided limit exists only when both sides agree.',
      '-10 is only the left-hand limit 2(-5); from the right fg approaches 2(5) = 10, and a two-sided limit exists only when both sides agree.',
    ],
    'analyze',
    () => (2 * -5) !== (2 * 5)
  ),
  item(1, '1.6', 'MP1', 'analytical',
    'Evaluate lim as x approaches 0 of [1 - cos(x)] / [x sin(x)] using algebraic identities.',
    '1/2',
    ['0', '1', 'The limit does not exist'],
    'Multiply numerator and denominator by 1 + cos(x) to get sin^2(x) / [x sin(x)(1 + cos(x))] = [sin(x)/x] * [1/(1 + cos(x))], which approaches 1 * (1/2) = 1/2.',
    [
      'Substituting gives 0/0, not 0; multiply by 1 + cos(x) to get sin^2(x)/[x sin(x)(1 + cos(x))], cancel sin(x), and the remaining pieces have nonzero limits.',
      '1 uses sin(x)/x approaching 1 but drops the factor 1/(1 + cos(x)) from the conjugate step; that factor approaches 1/(1 + 1) = 1/2 at x = 0.',
      'After multiplying by the conjugate and canceling sin(x), the expression is (sin(x)/x)/(1 + cos(x)), and both parts have finite limits, so the limit exists.',
    ],
    'calculate',
    () => {
      const f = (x) => (1 - Math.cos(x)) / (x * Math.sin(x));
      return approx(f(1e-4), 0.5, 1e-4) && approx(f(-1e-4), 0.5, 1e-4);
    }
  ),
  item(1, '1.6', 'MP1', 'analytical',
    'Evaluate lim as x approaches 5 of [sqrt(x + 4) - 3] / (x - 5).',
    '1/6',
    ['1/3', '6', '0'],
    'Multiply numerator and denominator by sqrt(x + 4) + 3 to get (x - 5) / [(x - 5)(sqrt(x + 4) + 3)] = 1/(sqrt(x + 4) + 3), which approaches 1/(3 + 3) = 1/6.',
    [
      '1/3 is 1/sqrt(9), using only one term of the conjugate; after rationalizing, the denominator is sqrt(x + 4) + 3, which is 3 + 3 = 6 at x = 5.',
      '6 is the denominator sqrt(9) + 3 after rationalizing, not the limit; the simplified expression is 1/(sqrt(x + 4) + 3), so the 6 ends up in the denominator.',
      'Substituting x = 5 gives 0/0, not 0; multiply by the conjugate sqrt(x + 4) + 3 so that the factor x - 5 cancels, then substitute.',
    ],
    'calculate',
    () => {
      const f = (x) => (Math.sqrt(x + 4) - 3) / (x - 5);
      return approx(f(5 + 1e-6), 1 / 6, 1e-4);
    }
  ),
  item(1, '1.10', 'MP1', 'analytical',
    'Let f(x) = (x^2 - 7x + 12)/(x - 3) for x != 3. What value of f(3) removes the discontinuity at x = 3?',
    '-1',
    ['1', '-7', '0'],
    'Factoring gives (x - 3)(x - 4)/(x - 3) = x - 4 for x != 3. Thus lim as x approaches 3 of f(x) = 3 - 4 = -1, so setting f(3) = -1 makes f continuous.',
    [
      '1 reverses the subtraction, computing 4 - 3 after canceling (x - 3); the reduced expression is x - 4, and substituting x = 3 into it gives a negative value.',
      '-7 substitutes x = -3 into the reduced factor x - 4, a sign slip when solving x - 3 = 0; the hole is at x = 3, so the reduced factor must be evaluated at x = 3.',
      '0 treats the 0/0 form as a limit of zero; 0/0 only signals that a common factor can be canceled, and after canceling (x - 3) the reduced factor x - 4 gives the limit.',
    ],
    'calculate',
    () => {
      const f = (x) => (x * x - 7 * x + 12) / (x - 3);
      return approx(f(3 + 1e-6), -1, 1e-4) && 4 - 3 === 1 && -3 - 4 === -7;
    }
  ),
  item(1, '1.10', 'MP3', 'analytical',
    'How is the discontinuity of g(x) = |x - 4| / (x - 4) at x = 4 classified?',
    'A jump discontinuity',
    ['A removable discontinuity', 'An infinite discontinuity', 'Continuous at x = 4'],
    'For x < 4, g(x) = -1, and for x > 4, g(x) = 1. Because the left-hand and right-hand limits are finite but unequal (-1 vs. 1), x = 4 is a jump discontinuity.',
    [
      'Removable means both one-sided limits agree and only the point is missing or misplaced; here g is -1 to the left of 4 and 1 to the right, so the one-sided limits disagree.',
      'A vertical asymptote at x = 4 would need g to grow without bound there, but g only takes the values -1 and 1, so it stays bounded on both sides of x = 4.',
      'Continuity needs g(4) to exist and equal the limit, but g(4) is undefined because of division by 0, and the one-sided limits -1 and 1 do not match.',
    ],
    'classify',
    () => Math.abs(3.99 - 4) / (3.99 - 4) === -1 && Math.abs(4.01 - 4) / (4.01 - 4) === 1
  ),
  item(1, '1.14', 'MP2', 'analytical',
    'Find all horizontal asymptotes of y = (3e^x + 1)/(e^x + 2).',
    'y = 3 and y = 1/2',
    ['y = 3 only', 'y = 1/2 only', 'y = 3 and y = 0'],
    'Checking both end behaviors: as x -> +infinity, e^x dominates so y -> 3/1 = 3; as x -> -infinity, e^x -> 0 so y -> (0 + 1)/(0 + 2) = 1/2.',
    [
      'y = 3 is the limit as x goes to positive infinity, where e^x dominates; as x goes to negative infinity e^x shrinks to 0 and the ratio approaches 1/2, a second asymptote.',
      'y = 1/2 is the limit as x goes to negative infinity, where e^x vanishes; as x goes to positive infinity the e^x terms dominate and the ratio approaches 3/1 = 3.',
      'As x goes to negative infinity e^x goes to 0, but the constants remain, so the ratio approaches (0 + 1)/(0 + 2) = 1/2, not 0.',
    ],
    'analyze',
    () => {
      const f = (x) => (3 * Math.exp(x) + 1) / (Math.exp(x) + 2);
      return approx(f(30), 3, 1e-5) && approx(f(-30), 0.5, 1e-5);
    }
  ),
  item(1, '1.14', 'MP1', 'analytical',
    'What is lim as x approaches 2 from the right of (x + 3)/(x - 2)?',
    'Positive infinity',
    ['Negative infinity', '1', '5'],
    'As x approaches 2 from the right, the numerator approaches 5 (positive) while the denominator approaches 0 through positive values, so the quotient grows without bound.',
    [
      'Negative infinity is the limit from the left, where x - 2 is a small negative number; from the right x - 2 is a small positive number and the numerator approaches 5.',
      '1 is the limit as x goes to infinity, where the leading terms x/x dominate; near x = 2 the denominator shrinks to 0 while the numerator approaches 5.',
      '5 is the limit of the numerator x + 3 alone; dividing it by x - 2, which approaches 0 from the positive side, makes the quotient grow without bound.',
    ],
    'analyze',
    () => (2.0001 + 3) / (2.0001 - 2) > 1e4
  ),
  item(1, '1.16', 'MP3', 'tabular',
    'A continuous function h has table values h(0) = 4, h(2) = -1, h(5) = 3, and h(8) = -2. What is the minimum number of solutions to h(x) = 0 on [0, 8] guaranteed by IVT?',
    '3',
    ['1', '2', '4'],
    'The outputs change sign across three disjoint subintervals: [0, 2] (4 to -1), [2, 5] (-1 to 3), and [5, 8] (3 to -2). IVT guarantees at least one root in each, totaling at least 3.',
    [
      '1 counts only the overall endpoints h(0) = 4 and h(8) = -2, overlooking two interior sign reversals.',
      '2 misses one sign change: h goes from 4 to -1, then from -1 to 3, then from 3 to -2, and IVT guarantees a zero in each of those three intervals.',
      '4 equals the number of tabulated points rather than the number of sign-changing intervals between them.',
    ],
    'justify',
    () => (4 * -1 < 0) && (-1 * 3 < 0) && (3 * -2 < 0)
  ),
  item(1, '1.16', 'MP3', 'analytical',
    'Continuous functions f and g satisfy f(0) = 1, g(0) = 4, f(3) = 7, and g(3) = 2. Why must there exist c in (0, 3) where f(c) = g(c)?',
    'h(x) = f(x) - g(x) is continuous on [0, 3] with h(0) = -3 and h(3) = 5, so IVT guarantees h(c) = 0.',
    ['Because f and g are both strictly increasing on [0, 3], their graphs must cross at x = 1.5.', 'Because the average values of f and g on [0, 3] are equal, their curves intersect.', 'Because f\'(c) = g\'(c) by the Mean Value Theorem, f(c) must equal g(c) at that point.'],
    'Defining h(x) = f(x) - g(x) creates a continuous function changing from -3 to 5 on [0, 3], so IVT guarantees a point c in (0, 3) where h(c) = 0, i.e., f(c) = g(c).',
    [
      'Monotonicity is not given, and g actually falls from 4 to 2; even for increasing functions nothing forces a crossing at the midpoint 1.5, so IVT on f - g is the right tool.',
      'Nothing about average values is given, and equal averages would not force a crossing anyway; the argument applies IVT to the continuous difference f - g.',
      'Equal derivatives mean parallel tangent lines, not equal heights, and differentiability is not even given; the crossing comes from IVT on the continuous function f - g.',
    ],
    'justify',
    () => (1 - 4) < 0 && (7 - 2) > 0
  ),

  // === UNIT 2 (Round 4: 10 items, 2 per topic route) ===
  item(2, '2.2', 'MP2', 'analytical',
    'Evaluate lim as h approaches 0 of [sin(pi/6 + h) - 1/2] / h.',
    'sqrt(3)/2',
    ['1/2', '-sqrt(3)/2', '0'],
    'Because sin(pi/6) = 1/2, this limit is the derivative of sin(x) at x = pi/6, which equals cos(pi/6) = sqrt(3)/2.',
    [
      '1/2 is sin(pi/6), the function value; the expression is the difference quotient for sin(x) at pi/6, so its limit is the derivative cos(pi/6).',
      'The negative sign belongs to the derivative of cosine, not sine; the derivative of sin(x) is cos(x), and cos(pi/6) = sqrt(3)/2 is positive.',
      'Substituting h = 0 gives 0/0, not 0; the expression is the limit definition of the derivative of sin(x) at pi/6, which is cos(pi/6).',
    ],
    'calculate',
    () => approx((Math.sin(Math.PI / 6 + 1e-6) - 0.5) / 1e-6, Math.sqrt(3) / 2, 1e-4)
  ),
  item(2, '2.2', 'MP1', 'analytical',
    'Find the equation of the tangent line to f(x) = x^3 - 2x at x = 2.',
    'y = 10x - 16',
    ['y = 10x - 12', 'y = 12x - 20', 'y = 10x + 4'],
    'Evaluating at x = 2 gives f(2) = 8 - 4 = 4 and f\'(x) = 3x^2 - 2 gives slope f\'(2) = 10. Substituting into y - 4 = 10(x - 2) yields y = 10x - 16.',
    [
      'This uses f(2) = 8, which is just 2^3; the function value is f(2) = 8 - 4 = 4, so the line through (2, 4) with slope 10 has a different intercept.',
      'Slope 12 comes from 3x^2 alone; the derivative of x^3 - 2x is 3x^2 - 2, so the slope at x = 2 is 12 - 2 = 10, and the line must use that slope.',
      'This uses f(2) = 4 as the y-intercept, but 4 is the height at x = 2, not at x = 0; point-slope form gives y - 4 = 10(x - 2), which then simplifies.',
    ],
    'calculate',
    () => {
      const f = (x) => x ** 3 - 2 * x;
      const slope = 3 * 4 - 2;
      return slope === 10 && f(2) === 4 && (10 * 2 - 16) === 4;
    }
  ),
  item(2, '2.4', 'MP1', 'analytical',
    'For what values of a and b is f(x) = ax^2 + b (x <= 1) and f(x) = 6x - 2 (x > 1) differentiable at x = 1?',
    'a = 3, b = 1',
    ['a = 6, b = -2', 'a = 3, b = -1', 'a = 2, b = 2'],
    'Matching derivatives at x = 1 gives 2a(1) = 6, so a = 3. Matching function values at x = 1 gives a + b = 6(1) - 2 = 4, so b = 1.',
    [
      'This copies the coefficients of 6x - 2 into ax^2 + b; differentiability needs the slopes to match, 2a(1) = 6, and the values to match, a + b = 4.',
      'a = 3 matches the slopes, but then the left piece gives 3 - 1 = 2 at x = 1 while the right side approaches 6 - 2 = 4, so f is not even continuous.',
      'These make the pieces meet, since 2 + 2 = 4, but the left slope 2a = 4 does not match the right slope 6, so the graph has a corner at x = 1.',
    ],
    'calculate',
    () => (2 * 3 * 1 === 6) && (3 * 1 + 1 === 6 * 1 - 2)
  ),
  item(2, '2.4', 'MP3', 'graphical-text',
    'A continuous function f has a cusp at x = 3 where lim as x->3- f\'(x) = -infinity and lim as x->3+ f\'(x) = +infinity. What is true at x = 3?',
    'f is continuous at x = 3, but f\'(3) does not exist.',
    ['f is discontinuous at x = 3 and f\'(3) does not exist.', 'f is differentiable at x = 3 with f\'(3) = 0.', 'f has a horizontal tangent line at x = 3.'],
    'A cusp occurs at a continuous point where the one-sided derivatives are infinite with opposite signs, so no finite derivative exists.',
    [
      'The function is stated to be continuous, and a cusp is a point where a continuous graph has slopes running off to opposite infinities; the graph does not break there.',
      'Slopes of minus infinity on the left and plus infinity on the right do not average to 0; a derivative must be one finite limit, and here no such limit exists.',
      'A horizontal tangent needs f\'(3) = 0, but the one-sided slopes grow without bound in opposite directions, so the graph comes to a vertical point, not a flat one.',
    ],
    'justify'
  ),
  item(2, '2.5', 'MP1', 'analytical',
    'At which x-value does f(x) = x^3 - 6x^2 + 12x - 5 have a horizontal tangent line?',
    'x = 2',
    ['x = 0', 'x = 4', 'x = -2'],
    'A horizontal tangent occurs where f\'(x) = 0. Factoring f\'(x) = 3x^2 - 12x + 12 = 3(x - 2)^2 = 0 gives the unique horizontal tangent at x = 2.',
    [
      'At x = 0 the derivative 3x^2 - 12x + 12 equals 12, not 0; a horizontal tangent needs f\'(x) = 3(x - 2)^2 = 0, which happens at only one x.',
      'At x = 4 the derivative is 3(4 - 2)^2 = 12, not 0, so the tangent there slopes upward; the factor (x - 2)^2 is zero only at one point.',
      'x = -2 flips the sign of the root; f\'(x) = 3(x - 2)^2 is zero when x - 2 = 0, and at x = -2 it equals 3(-4)^2 = 48 instead.',
    ],
    'calculate',
    () => {
      const df = (x) => 3 * x * x - 12 * x + 12;
      return df(2) === 0 && df(0) !== 0 && df(4) !== 0 && df(-2) !== 0;
    }
  ),
  item(2, '2.5', 'MP1', 'analytical',
    'Find the derivative of g(x) = (x^2 + 3x)/sqrt(x) at x = 4.',
    '15/4',
    ['13/4', '15/2', '44'],
    'Rewrite g(x) = x^(3/2) + 3x^(1/2). Then g\'(x) = (3/2)x^(1/2) + (3/2)x^(-1/2). At x = 4, g\'(4) = (3/2)(2) + (3/2)(1/2) = 3 + 3/4 = 15/4.',
    [
      '13/4 drops the constant 3 when differentiating 3x^(1/2), writing (1/2)x^(-1/2); the constant multiple stays, so that term is (3/2)x^(-1/2), which is 3/4 at x = 4.',
      '15/2 uses the quotient rule but divides by sqrt(x) instead of its square; the quotient-rule denominator is (sqrt(x))^2 = x, which is 4 here, not 2.',
      '44 divides the derivative of the numerator, 2x + 3 = 11, by the derivative of the denominator, 1/(2 sqrt(x)) = 1/4; a quotient is not differentiated piece by piece.',
    ],
    'calculate',
    () => {
      const g = (x) => (x * x + 3 * x) / Math.sqrt(x);
      const wrong = approx(1.5 * 2 + 0.5 * 0.5, 13 / 4) && approx((11 * 2 - 28 * 0.25) / 2, 15 / 2) && approx(11 / 0.25, 44);
      return wrong && approx((g(4 + 1e-6) - g(4 - 1e-6)) / 2e-6, 15 / 4, 1e-4);
    }
  ),
  item(2, '2.7', 'MP1', 'analytical',
    'Find the slope of the tangent line to y = sec(x) + 2x at x = pi/3.',
    '2sqrt(3) + 2',
    ['sqrt(3) + 2', '4 + 2', '2sqrt(3)'],
    'Differentiating term by term gives dy/dx = sec(x)tan(x) + 2. At x = pi/3, sec(pi/3) = 2 and tan(pi/3) = sqrt(3), so the slope is 2sqrt(3) + 2.',
    [
      'sqrt(3) + 2 uses only tan(pi/3) from the derivative of sec(x); that derivative is sec(x)tan(x), and sec(pi/3) = 2 also multiplies, giving 2sqrt(3).',
      '4 is sec^2(pi/3), which is the derivative of tan(x), not of sec(x); the derivative of sec(x) is sec(x)tan(x), evaluated at pi/3.',
      '2sqrt(3) is only the sec(x) part; the 2x term also has a derivative, 2, which must be added to sec(pi/3)tan(pi/3) for the slope.',
    ],
    'calculate',
    () => {
      const f = (x) => 1 / Math.cos(x) + 2 * x;
      const x = Math.PI / 3;
      return approx((f(x + 1e-6) - f(x - 1e-6)) / 2e-6, 2 * Math.sqrt(3) + 2, 1e-4);
    }
  ),
  item(2, '2.7', 'MP1', 'analytical',
    'Differentiate f(x) = 3^x + log_2(x) for x > 0.',
    '3^x ln(3) + 1/(x ln 2)',
    ['x 3^(x-1) + 1/x', '3^x / ln(3) + ln(2)/x', '3^x ln(3) + 1/x'],
    'Using general exponential and logarithmic rules, d/dx(a^x) = a^x ln(a) and d/dx(log_b x) = 1/(x ln b), yielding 3^x ln(3) + 1/(x ln 2).',
    [
      'The power rule is for x^n with a fixed exponent; for 3^x the variable is in the exponent, so the derivative is 3^x ln(3), and log_2(x) differentiates to 1/(x ln 2).',
      'Both ln factors are on the wrong side: the derivative of a^x is a^x ln(a), a product, and the derivative of log_a(x) is 1/(x ln a), with ln a in the denominator.',
      'The 3^x part is right, but 1/x is the derivative of ln(x) only; changing base gives log_2(x) = ln(x)/ln(2), so its derivative is 1/(x ln 2).',
    ],
    'calculate',
    () => {
      const f = (x) => 3 ** x + Math.log2(x);
      const x = 1.7;
      const exact = 3 ** x * Math.log(3) + 1 / (x * Math.log(2));
      return approx((f(x + 1e-6) - f(x - 1e-6)) / 2e-6, exact, 1e-4);
    }
  ),
  item(2, '2.8', 'MP1', 'analytical',
    'Evaluate the derivative of f(x) = (x^2 + 1)sin(x) at x = pi.',
    '-pi^2 - 1',
    ['pi^2 + 1', '2pi', '0'],
    'By the product rule, f\'(x) = 2x sin(x) + (x^2 + 1)cos(x). At x = pi, sin(pi) = 0 and cos(pi) = -1, giving -(pi^2 + 1).',
    [
      'This uses cos(pi) = 1, but cos(pi) = -1; at x = pi the term 2x sin(x) is 0 and the term (x^2 + 1)cos(x) is (pi^2 + 1)(-1).',
      '2pi is just the derivative 2x of the first factor, ignoring sin(x) entirely; the product rule gives 2x sin(x) + (x^2 + 1)cos(x), and at x = pi the first term is 0.',
      '0 substitutes sin(pi) = 0 into the original function instead of differentiating via the product rule.',
    ],
    'calculate',
    () => {
      const f = (x) => (x * x + 1) * Math.sin(x);
      const x = Math.PI;
      return approx((f(x + 1e-6) - f(x - 1e-6)) / 2e-6, -(x * x + 1), 1e-4);
    }
  ),
  item(2, '2.8', 'MP2', 'tabular',
    'At x = 3, f(3) = 4, f\'(3) = 2, g(3) = -2, and g\'(3) = 5. If q(x) = [f(x) + 2x]/g(x), what is q\'(3)?',
    '-14.5',
    ['-13.5', '14.5', '29'],
    'Let N(x) = f(x) + 2x, so N(3) = 10 and N\'(3) = 4. Then q\'(3) = [N\'(3)g(3) - N(3)g\'(3)]/[g(3)]^2 = [4(-2) - 10(5)]/4 = -58/4 = -14.5.',
    [
      '-13.5 leaves the 2x term out of the numerator\'s derivative, using N\'(3) = f\'(3) = 2; the derivative of f(x) + 2x is f\'(x) + 2, which is 4 at x = 3.',
      '14.5 reverses the quotient-rule numerator, computing N(3)g\'(3) - N\'(3)g(3); the rule is (bottom times derivative of top) minus (top times derivative of bottom).',
      '29 divides by g(3) = -2 instead of its square; the quotient rule puts [g(3)]^2 = 4 in the denominator, so the numerator -58 is divided by a positive 4.',
    ],
    'calculate',
    () => approx((4 * (-2) - 10 * 5) / ((-2) ** 2), -14.5)
      && approx((2 * (-2) - 10 * 5) / 4, -13.5) && approx((10 * 5 - 4 * (-2)) / 4, 14.5) && approx((4 * (-2) - 10 * 5) / (-2), 29)
  ),

  // === UNIT 3 (Round 4: 10 items, 2 per topic route) ===
  item(3, '3.1', 'MP1', 'analytical',
    'Differentiate f(x) = cos^3(2x) and evaluate f\'(pi/8).',
    '-3/sqrt(2)',
    ['3/sqrt(2)', '-3/(2sqrt(2))', '-6/sqrt(2)'],
    'f\'(x) = 3 cos^2(2x) * (-sin(2x)) * 2 = -6 cos^2(2x) sin(2x). At x = pi/8, 2x = pi/4, so f\'(pi/8) = -6(1/2)(1/sqrt(2)) = -3/sqrt(2).',
    [
      'This drops the minus sign from the derivative of cos(2x), which is -2sin(2x); at x = pi/8 every factor of -6cos^2(2x)sin(2x) is positive except that sign.',
      'This leaves out the inner factor 2 from d/dx(2x); the full chain gives f\'(x) = 3cos^2(2x)(-sin(2x))(2), so the coefficient is -6, not -3.',
      'This leaves out the factor cos^2(2x), which is (1/sqrt(2))^2 = 1/2 at x = pi/8; the power rule keeps 3cos^2(2x) in front of the derivative of cos(2x).',
    ],
    'calculate',
    () => {
      const f = (x) => Math.cos(2 * x) ** 3;
      const x = Math.PI / 8;
      return approx((f(x + 1e-6) - f(x - 1e-6)) / 2e-6, -3 / Math.sqrt(2), 1e-4);
    }
  ),
  item(3, '3.1', 'MP2', 'tabular',
    'Given f(2) = 5, f\'(2) = -1, g(2) = 2, and g\'(2) = 3, find the derivative of k(x) = [f(g(x))]^2 at x = 2.',
    '-30',
    ['-10', '-15', '30'],
    'By the nested chain rule, k\'(x) = 2 f(g(x)) * f\'(g(x)) * g\'(x). Substituting g(2) = 2 and the given table values gives k\'(2) = 2(5)(-1)(3) = -30.',
    [
      '-10 is 2f(2)f\'(2), which stops one layer early; k involves f(g(x)), so the chain rule also multiplies by the innermost derivative g\'(2) = 3.',
      '-15 is f(2)f\'(2)g\'(2), missing the 2 from differentiating the outer square; the derivative of u^2 is 2u times u\', so the factor 2 stays.',
      '30 loses the sign of f\'(2) = -1; the product 2f(g(2))f\'(g(2))g\'(2) = 2(5)(-1)(3) contains exactly one negative factor, so the result is negative.',
    ],
    'calculate',
    () => 2 * 5 * (-1) * 3 === -30
  ),
  item(3, '3.2', 'MP1', 'analytical',
    'For the implicit curve x^2 - 2xy + y^2 = 4, find dy/dx at any point where x != y.',
    '1',
    ['-1', '(y - x)/y', '(y - x)/(x + y)'],
    'Differentiating gives 2x - 2y - 2x(dy/dx) + 2y(dy/dx) = 0, so 2(y - x)(dy/dx) = 2(y - x), giving dy/dx = 1 whenever y != x. (Indeed, (x - y)^2 = 4 means y = x +/- 2.)',
    [
      '-1 keeps the sign of 2x - 2y when moving it across the equals sign; from (2y - 2x)(dy/dx) + (2x - 2y) = 0 the right side becomes 2y - 2x, the same factor as on the left.',
      '(y - x)/y differentiates -2xy as -2y, treating y as a constant; the product rule gives -2y - 2x(dy/dx), and that missing -2x(dy/dx) term changes the coefficient of dy/dx.',
      '(y - x)/(x + y) writes the derivative of -2xy as -2y + 2x(dy/dx), flipping one sign; the product rule applied to -2xy gives -2y - 2x(dy/dx), with both terms negative.',
    ],
    'calculate',
    () => {
      // On y = x + 2, x^2 - 2x(x+2) + (x+2)^2 = 4 identically, slope is 1.
      const x = 3, y = 5;
      // Wrong slopes solve (rest) + (coef)(dy/dx) = 0 for the slipped derivative of -2xy.
      const wrong = approx(-(2 * x - 2 * y) / (2 * y), (y - x) / y) && approx(-(2 * x - 2 * y) / (2 * x + 2 * y), (y - x) / (x + y));
      return wrong && approx((2 * y - 2 * x) / (2 * y - 2 * x), 1);
    }
  ),
  item(3, '3.2', 'MP1', 'analytical',
    'If e^(xy) = x + y, what is dy/dx at the point (0, 1)?',
    '0',
    ['1', '-1', 'Undefined'],
    'Implicit differentiation yields e^(xy)(y + x dy/dx) = 1 + dy/dx. At (0, 1), e^0(1 + 0) = 1 + dy/dx, so 1 = 1 + dy/dx and dy/dx = 0.',
    [
      '1 differentiates the right side x + y as just dy/dx, dropping the derivative of x, which is 1; with 1 + dy/dx on the right, the equation at (0, 1) becomes 1 = 1 + dy/dx.',
      '-1 evaluates e^0 as 0 on the left side, giving 0 = 1 + dy/dx; any nonzero number to the power 0 is 1, so the left side at (0, 1) is 1 times (1 + 0) = 1.',
      'Undefined comes from substituting x = 1 and y = 0, the coordinates swapped; that point is also on the curve and has a vertical tangent there, but the question asks about (0, 1).',
    ],
    'calculate',
    () => {
      // At (0,1): e^(0)*(1 + 0*y') = 1 + y' => y' = 0
      const x = 0, y = 1;
      const dydx = (1 - Math.exp(x * y) * y) / (Math.exp(x * y) * x - 1);
      // Swapped point (1, 0) lies on the curve and zeroes the denominator.
      return approx(dydx, 0) && Math.exp(0) === 1 + 0 && Math.exp(1 * 0) * 1 - 1 === 0;
    }
  ),
  item(3, '3.3', 'MP2', 'tabular',
    'A strictly increasing differentiable function f has f(0) = 2, f\'(0) = 5, f(2) = 7, and f\'(2) = 4. If g = f^-1, what is g\'(7)?',
    '1/4',
    ['1/5', '1/7', '4'],
    'Because f(2) = 7, the corresponding inverse value is g(7) = 2. Applying the reciprocal-slope rule gives g\'(7) = 1/f\'(g(7)) = 1/f\'(2) = 1/4.',
    [
      '1/5 uses f\'(0), but 0 is the input whose output is 2, not 7; g\'(7) needs the input with f(x) = 7, which is x = 2, so the slope to invert is f\'(2) = 4.',
      '1/7 inverts the input 7; the inverse-function rule inverts a slope, g\'(7) = 1/f\'(2), where 2 is the point with f(2) = 7.',
      '4 is f\'(2), the slope of f at (2, 7); the inverse function\'s graph is the reflection, so its slope at (7, 2) is the reciprocal of that value.',
    ],
    'translate',
    () => approx(1 / 4, 0.25)
  ),
  item(3, '3.3', 'MP1', 'analytical',
    'Evaluate the derivative of y = arcsin(x/3) at x = 0.',
    '1/3',
    ['1', '3', '1/9'],
    'By the arcsin derivative and chain rule with u = x/3, dy/dx = (1/3)/sqrt(1 - (x/3)^2). Evaluating at x = 0 gives dy/dx = (1/3)/1 = 1/3.',
    [
      '1 is 1/sqrt(1 - 0) without the chain-rule factor; the inner function x/3 has derivative 1/3, which multiplies the arcsine derivative.',
      '3 multiplies by 3, but the inner function is x/3, whose derivative is 1/3; the chain rule multiplies 1/sqrt(1 - (x/3)^2) by that 1/3.',
      '1/9 squares the chain factor; (x/3)^2 appears inside the root, but the factor outside is the derivative of x/3, which is 1/3, used once.',
    ],
    'calculate',
    () => {
      const f = (x) => Math.asin(x / 3);
      return approx((f(1e-6) - f(-1e-6)) / 2e-6, 1 / 3, 1e-4);
    }
  ),
  item(3, '3.5', 'MP1', 'analytical',
    'Use logarithmic differentiation to find the slope of y = (x + 1)^x at x = 0.',
    '0',
    ['1', '1 + 2 ln(2)', 'Undefined'],
    'Taking logs gives ln(y) = x ln(x + 1). Differentiating gives y\'/y = ln(x + 1) + x/(x + 1). At x = 0, y = 1 and y\' = 1 * [ln(1) + 0] = 0.',
    [
      '1 differentiates x ln(x + 1) as the product of the two derivatives, 1 times 1/(x + 1); the product rule gives ln(x + 1) + x/(x + 1), and both terms are 0 at x = 0.',
      '1 + 2 ln(2) is the slope at x = 1, where y = 2 and y\'/y = ln(2) + 1/2; the question asks for x = 0, where y = 1 and both terms of y\'/y are 0.',
      'Undefined comes from writing ln(y) = x ln(x), dropping the + 1, so that ln(0) appears; the base is x + 1, so the logarithm is ln(x + 1), which equals ln(1) = 0 at x = 0.',
    ],
    'calculate',
    () => {
      const f = (x) => (x + 1) ** x;
      const slope = (x) => f(x) * (Math.log(x + 1) + x / (x + 1));
      return approx((f(1e-6) - f(-1e-6)) / 2e-6, 0, 1e-4) && approx(slope(1), 1 + 2 * Math.log(2)) && approx(f(0) * (1 / (0 + 1)), 1);
    }
  ),
  item(3, '3.5', 'MP1', 'analytical',
    'Evaluate the derivative of f(x) = e^(2x)/(x + 1) at x = 0.',
    '1',
    ['2', '3', '-1'],
    'By the quotient and chain rules, f\'(x) = [2e^(2x)(x + 1) - e^(2x)(1)]/(x + 1)^2 = e^(2x)(2x + 1)/(x + 1)^2. At x = 0, f\'(0) = 1(1)/1 = 1.',
    [
      '2 is the derivative of the top over the derivative of the bottom, 2e^0/1; a quotient\'s derivative needs the quotient rule, [2e^(2x)(x + 1) - e^(2x)]/(x + 1)^2.',
      '3 adds the quotient-rule terms, 2 + 1; the rule is (bottom)(top\') minus (top)(bottom\'), all over the bottom squared, so the terms are subtracted.',
      '-1 subtracts in the wrong order, (top)(bottom\') - (bottom)(top\'); the rule starts with the bottom times the top\'s derivative, 1(2), then subtracts 1(1).',
    ],
    'calculate',
    () => {
      const f = (x) => Math.exp(2 * x) / (x + 1);
      return approx((f(1e-6) - f(-1e-6)) / 2e-6, 1, 1e-4);
    }
  ),
  item(3, '3.6', 'MP1', 'analytical',
    'For the implicit curve x^2 + y^2 = 25, what is d^2y/dx^2 at the point (3, 4)?',
    '-25/64',
    ['-3/4', '-25/16', '25/64'],
    'Since dy/dx = -x/y, differentiating again gives d^2y/dx^2 = -(y - x dy/dx)/y^2 = -(y + x^2/y)/y^2 = -(x^2 + y^2)/y^3 = -25/y^3. At (3, 4), this is -25/64.',
    [
      '-3/4 is the first derivative -x/y at (3, 4); the second derivative comes from differentiating -x/y again with the quotient rule and substituting dy/dx = -3/4.',
      '-25/16 divides by y^2 = 16, but substituting dy/dx = -x/y into the quotient rule gives -(x^2 + y^2)/y^3, and y^3 = 64 at (3, 4).',
      '25/64 drops the sign; d^2y/dx^2 = -(x^2 + y^2)/y^3 is negative where y > 0, matching the concave-down shape of the upper half of the circle.',
    ],
    'calculate',
    () => {
      const f = (x) => Math.sqrt(25 - x * x);
      const h = 1e-4;
      const d2 = (f(3 + h) - 2 * f(3) + f(3 - h)) / (h * h);
      return approx(d2, -25 / 64, 1e-3);
    }
  ),
  item(3, '3.6', 'MP1', 'analytical',
    'If f(x) = x e^x, what is f\'\'\'(0)?',
    '3',
    ['1', '2', '4'],
    'Successive product-rule derivatives give f\'(x) = (x + 1)e^x, f\'\'(x) = (x + 2)e^x, and f\'\'\'(x) = (x + 3)e^x. Evaluating at x = 0 yields 3.',
    [
      '1 is f\'(0), the first derivative; each derivative of x e^x adds another e^x, so the n-th derivative is (x + n)e^x, and the third one is needed here.',
      '2 is f\'\'(0), the second derivative; differentiating (x + 2)e^x once more gives (x + 3)e^x, the third derivative, which is then evaluated at x = 0.',
      '4 is the fourth derivative (x + 4)e^x at x = 0, one step too far; the pattern f^(n)(x) = (x + n)e^x gives the third derivative with n = 3.',
    ],
    'calculate',
    () => {
      // f^(n)(x) = (x + n)e^x => at x=0, n=3 gives 3
      return (0 + 3) * Math.exp(0) === 3;
    }
  ),

  // === UNIT 4 (Round 4: 10 items, 2 per topic route) ===
  item(4, '4.1', 'MP4', 'verbal',
    'Water flows into a basin at rate R(t) gallons per minute, where t is in minutes. What are the units and meaning of R\'(8) = -0.5?',
    'At t = 8 min, the inflow rate is decreasing at 0.5 gallons per minute per minute.',
    ['At t = 8 min, the water volume is decreasing at 0.5 gallons per minute.', 'Between t = 0 and t = 8 min, 0.5 fewer gallons entered the basin.', 'At t = 8 min, 0.5 gallons per minute are leaving the basin.'],
    'Because R(t) is already a rate (gal/min), its derivative R\'(t) is the rate of change of the inflow rate, measured in (gal/min)/min = gal/min^2.',
    [
      'Water volume changes at rate R(t), not R\'(t); a negative R\'(8) means the inflow is slowing down, not necessarily that volume is falling.',
      'Total change in rate or volume over [0, 8] requires an integral, not an instantaneous derivative at t = 8.',
      'R is the inflow rate, so R\' tells how that rate is changing; a negative R\' means water still enters but more slowly, not that water drains out.',
    ],
    'interpret'
  ),
  item(4, '4.1', 'MP2', 'analytical',
    'A company\'s revenue is R(q) = 40q - 0.05q^2 dollars when q units are sold. What is the marginal revenue R\'(100)?',
    '$30 per unit',
    ['$35 per unit', '$3,500', '$40 per unit'],
    'Marginal revenue is the instantaneous derivative R\'(q) = 40 - 0.10q dollars per unit. At q = 100 units, R\'(100) = 40 - 10 = $30 per unit.',
    [
      '$35 per unit uses 0.05q instead of 0.10q, forgetting the exponent factor 2 when differentiating 0.05q^2.',
      '$3,500 is R(100) = 4000 - 500, the total revenue; marginal revenue is the derivative R\'(q) = 40 - 0.1q, a rate in dollars per unit, at q = 100.',
      '$40 differentiates only 40q; the term -0.05q^2 also has a derivative, -0.1q, which is -10 at q = 100 and lowers the marginal revenue.',
    ],
    'calculate',
    () => approx(40 - 0.10 * 100, 30)
  ),
  item(4, '4.2', 'MP1', 'analytical',
    'A particle has velocity v(t) = t^2 - 6t + 8 for t >= 0. On which time interval is the particle moving to the left?',
    '2 < t < 4',
    ['0 <= t < 3', 't > 4', '0 <= t < 2'],
    'Motion to the left occurs where v(t) < 0. Factoring v(t) = (t - 2)(t - 4) shows v(t) < 0 strictly between t = 2 and t = 4.',
    [
      '0 <= t < 3 is where the acceleration 2t - 6 is negative; moving left means velocity is negative, and v(t) = (t - 2)(t - 4) is negative only between its roots.',
      'For t > 4 both factors t - 2 and t - 4 are positive, so v(t) > 0 and the particle moves right; left motion needs the factors to have opposite signs.',
      'For 0 <= t < 2 both factors t - 2 and t - 4 are negative, so their product v(t) is positive and the particle moves right, not left.',
    ],
    'analyze',
    () => {
      const v = (t) => t * t - 6 * t + 8;
      return v(1) > 0 && v(3) < 0 && v(5) > 0 && v(2) === 0 && v(4) === 0;
    }
  ),
  item(4, '4.2', 'MP3', 'analytical',
    'A particle moves with position s(t) = 2t^3 - 9t^2 + 12t for t >= 0. At t = 1.5, what is the particle\'s acceleration and direction of motion?',
    'Acceleration is 0 and the particle is moving to the left.',
    ['Acceleration is 0 and the particle is moving to the right.', 'Acceleration is negative and the particle is at rest.', 'Acceleration is positive and the particle is moving to the left.'],
    'v(t) = 6t^2 - 18t + 12 = 6(t - 1)(t - 2) gives v(1.5) = -1.5 < 0 (moving left), and a(t) = 12t - 18 gives a(1.5) = 0.',
    [
      'The acceleration part is right, but v(1.5) = 6(0.5)(-0.5) = -1.5 is negative, so at t = 1.5 the particle is moving to the left.',
      'The particle is at rest only where v(t) = 6(t - 1)(t - 2) = 0, at t = 1 and t = 2; at t = 1.5 it moves, and a(1.5) = 12(1.5) - 18 = 0.',
      'The direction is right, but a(t) = 12t - 18 equals 12(1.5) - 18 = 0 at t = 1.5, so the acceleration is zero there, not positive.',
    ],
    'analyze',
    () => {
      const v = (t) => 6 * t * t - 18 * t + 12;
      const a = (t) => 12 * t - 18;
      return approx(a(1.5), 0) && v(1.5) < 0;
    }
  ),
  item(4, '4.5', 'MP1', 'analytical',
    'Two cars leave an intersection at right angles: Car A drives east at 30 mph and Car B drives north at 40 mph. How fast is the distance z between them increasing when Car A is 3 miles east and Car B is 4 miles north?',
    '50 mph',
    ['70 mph', '35 mph', '25 mph'],
    'From x^2 + y^2 = z^2, we have z = 5 and x dx/dt + y dy/dt = z dz/dt. Substituting gives 3(30) + 4(40) = 5 dz/dt, so dz/dt = 250/5 = 50 mph.',
    [
      '70 adds the speeds as if the cars moved along one line; they move at right angles, so the distance obeys z^2 = x^2 + y^2, and z\' = (x x\' + y y\')/z.',
      '35 averages the two speeds; the rate depends on the geometry at that moment, z\' = (x x\' + y y\')/z, using x = 3, y = 4 and z = 5.',
      '25 divides 3(30) + 4(40) = 250 by 2z = 10; differentiating z^2 = x^2 + y^2 puts a 2 on both sides, so the 2s cancel and you divide by z = 5.',
    ],
    'calculate',
    () => approx((3 * 30 + 4 * 40) / Math.hypot(3, 4), 50)
  ),
  item(4, '4.5', 'MP1', 'analytical',
    'A conical tank with radius equal to height (r = h) fills with water at dV/dt = 9 pi ft^3/min, where V = (1/3)pi r^2 h. How fast is the water depth h rising when h = 3 ft?',
    '1 ft/min',
    ['3 ft/min', '1/3 ft/min', '3 pi ft/min'],
    'Substituting r = h gives V = (1/3)pi h^3, so dV/dt = pi h^2 (dh/dt). When h = 3 and dV/dt = 9 pi, 9 pi = 9 pi (dh/dt), so dh/dt = 1 ft/min.',
    [
      '3 divides 9 pi by pi h = 3 pi, using h instead of h^2; with r = h the volume is (1/3) pi h^3, so dV/dt = pi h^2 (dh/dt), and pi h^2 = 9 pi at h = 3.',
      '1/3 drops the 1/3 in front of pi h^3 and divides 9 pi by 3 pi h^2 = 27 pi; the 1/3 and the power-rule 3 cancel, leaving dV/dt = pi h^2 (dh/dt).',
      '3 pi divides 9 pi by the height 3 alone and keeps pi; solving 9 pi = pi h^2 (dh/dt) at h = 3 divides by 9 pi, so pi cancels and the units are ft/min.',
    ],
    'calculate',
    () => approx((9 * Math.PI) / (Math.PI * 3 * 3), 1)
  ),
  item(4, '4.6', 'MP1', 'analytical',
    'Use the local linearization of f(x) = ln(x) at x = 1 to approximate ln(1.08).',
    '0.08',
    ['1.08', '0.074', '1'],
    'Since f(1) = ln(1) = 0 and f\'(1) = 1/1 = 1, the linearization is L(x) = 0 + 1(x - 1) = x - 1. Thus L(1.08) = 0.08.',
    [
      '1.08 starts the line at height 1, as if ln(1) were 1; the tangent line passes through (1, ln(1)) = (1, 0), so the starting value is 0 and only the slope term remains.',
      '0.074 uses the slope at the new input, 1/1.08, instead of at the base point; a linearization at x = 1 uses f\'(1) = 1 times the change in x, which is 0.08.',
      '1 swaps the roles of f(1) and f\'(1), using 1 as the starting value and 0 as the slope; the linearization is L(x) = f(1) + f\'(1)(x - 1), with f(1) = 0 and f\'(1) = 1.',
    ],
    'approximate',
    () => approx(Math.log(1) + (1 / 1) * (1.08 - 1), 0.08)
      && approx(1 + 1 * (1.08 - 1), 1.08) && approx(Math.log(1) + (1 / 1.08) * (1.08 - 1), 0.074, 1e-4) && approx(1 + Math.log(1) * (1.08 - 1), 1)
  ),
  item(4, '4.6', 'MP3', 'analytical',
    'For f(x) = sqrt(x), the tangent line at x = 9 gives L(9.6) = 3.1. Does this overestimate or underestimate sqrt(9.6)?',
    'Overestimate, because f\'\'(x) = -1/(4x^(3/2)) < 0 for x > 0.',
    ['Underestimate, because f\'(x) = 1/(2sqrt(x)) > 0 for x > 0.', 'Overestimate, because f\'(x) = 1/(2sqrt(x)) is positive.', 'Underestimate, because f\'\'(x) > 0 for all positive x.'],
    'Because f\'\'(x) = -1/(4x^(3/2)) < 0, the graph of sqrt(x) is concave down on (0, infinity), so its tangent line lies above the curve and overestimates sqrt(9.6).',
    [
      'Whether a tangent line over- or underestimates depends on concavity (f\'\'), not whether f is increasing (f\' > 0).',
      'The conclusion is right but the reason is not: a positive first derivative only says the graph rises; whether the tangent line lies above the curve depends on concavity, the sign of f\'\'.',
      'The second derivative of sqrt(x) is -1/(4x^(3/2)), which is negative for x > 0; a concave-down curve lies below its tangent lines, so the line overestimates.',
    ],
    'justify',
    () => (3 + (1 / 6) * 0.6) > Math.sqrt(9.6)
  ),
  item(4, '4.7', 'MP1', 'analytical',
    'Evaluate lim as x approaches 1 of ln(x) / (x^2 - 1) using L\'Hospital\'s Rule.',
    '1/2',
    ['1', '0', '-1/2'],
    'Direct substitution gives 0/0. Differentiating numerator and denominator gives lim (1/x)/(2x) = 1/(2x^2), which equals 1/2 at x = 1.',
    [
      '1 differentiates x^2 - 1 as x, dropping the power-rule coefficient 2; the derivative of the denominator is 2x, so the quotient after one step is (1/x)/(2x).',
      '0 substitutes x = 1 into the numerator ln(x) alone and stops; the whole quotient is the 0/0 form, so L\'Hospital\'s Rule must be applied before evaluating anything.',
      '-1/2 applies L\'Hospital\'s Rule a second time, to (1/x)/(2x), which is no longer 0/0 at x = 1; once the form is determinate, substitute instead of differentiating again.',
    ],
    'calculate',
    () => {
      const f = (x) => Math.log(x) / (x * x - 1);
      const once = (x) => (1 / x) / (2 * x);
      const twice = (x) => (-1 / (x * x)) / 2;
      return approx(f(1 + 1e-6), 0.5, 1e-4) && approx(once(1), 0.5) && approx(twice(1), -0.5) && approx((1 / 1) / 1, 1);
    }
  ),
  item(4, '4.7', 'MP1', 'analytical',
    'Evaluate lim as x approaches positive infinity of x^2 / e^(2x) using L\'Hospital\'s Rule.',
    '0',
    ['1/2', '1', 'Positive infinity'],
    'This is an infinity/infinity form. Applying L\'Hospital\'s Rule twice gives lim (2x)/(2e^(2x)) = lim 2/(4e^(2x)) = 0.',
    [
      '1/2 keeps only the coefficients 2/4 after differentiating twice and drops e^(2x); that factor is still in the denominator, 2/(4e^(2x)), and it grows without bound.',
      '1 treats infinity/infinity as if the two parts cancel to 1; that form is indeterminate, and here e^(2x) outgrows x^2, as two rounds of L\'Hospital\'s Rule show.',
      'Positive infinity assumes the quadratic x^2 grows faster than e^(2x); any exponential with a positive rate eventually outgrows every polynomial, so the quotient shrinks.',
    ],
    'calculate',
    () => (100 ** 2) / Math.exp(200) < 1e-50 && 2 / 4 === 0.5
  ),
];

module.exports = { round3U1U4, round4U1U4 };
