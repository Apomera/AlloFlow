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
      '-2 is the input being approached, not the limiting output value of f(x).',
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
      '-1 reverses the subtraction order, computing 8 - 9 instead of -8 + 9.',
      '-17 subtracts 3(3) instead of adding it, giving -8 - 9 rather than -8 + 9.',
      '17 drops the negative sign on f(x), computing 2(4) + 3(3) instead of 2(-4) + 3(3).',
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
      '4/5 evaluates x/(x + 1) instead of (x + 4)/(x + 1) after factoring the difference of squares.',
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
      '1/9 loses the negative sign when subtracting (x + 3) from 3 in the common-denominator numerator.',
      '-1/3 omits one factor of 3 from the denominator 3(x + 3) when substituting x = 0.',
      '0 treats the 0/0 indeterminate form as zero without simplifying the compound fraction first.',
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
      '-1 solves 8 + c = 7 by reversing the sign in front of c in the second piece.',
      '5 uses 2 + 3 = 5 instead of 2^2 + 3 = 7 for the left-hand limit at x = 2.',
      '7 sets c equal to the left-hand limit itself rather than solving 8 - c = 7.',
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
      '3 divides the leading coefficients 6/2 while ignoring that the denominator has a higher power of x.',
      'Positive infinity applies when the numerator degree exceeds the denominator degree, which is the reverse of this rational function.',
      '1/7 uses constant and linear coefficients instead of comparing the dominant highest-degree terms.',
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
      '4 replaces sqrt(x^2) with +x instead of -x when x approaches negative infinity.',
      '0 assumes the denominator grows strictly faster than the numerator, overlooking that sqrt(x^2) grows linearly.',
      'Negative infinity overlooks that numerator and denominator have the same effective degree of 1.',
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
      'Sign change alone is insufficient for IVT when continuity fails on the closed interval [0, 4].',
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
      'g(5) is the function value at x = 5, not the limiting slope of secant lines through (5, g(5)).',
      "g''(5) is the limit of difference quotients of g'(x), not of g(x).",
      'Average value divides a definite integral by interval length rather than taking the limit of a difference quotient.',
    ],
    'identify'
  ),
  item(2, '2.2', 'MP1', 'analytical',
    'Evaluate lim as h approaches 0 of [(2 + h)^3 - 8]/h by recognizing it as a derivative.',
    '12',
    ['6', '8', '24'],
    'This limit is the derivative of f(x) = x^3 at x = 2. Since f\'(x) = 3x^2, evaluating at x = 2 gives 3(2^2) = 12.',
    [
      '6 computes 3(2) instead of 3(2^2), forgetting to square x = 2 in the power-rule derivative.',
      '8 is the function value 2^3 rather than the derivative of x^3 at x = 2.',
      '24 doubles the derivative or evaluates 6(2^2) instead of 3(2^2).',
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
      'Cube-root functions are continuous for all real numbers, including x = 1 where f(1) = 0.',
      'Finite unequal one-sided slopes produce a corner, whereas here both one-sided slopes approach positive infinity.',
      'Real cube roots are defined for negative inputs as well as nonnegative inputs.',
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
      'The derivative of x^2 at x = 1 is 2(1) = 2, not 1, so both one-sided slopes actually match.',
      'Continuity alone does not imply differentiability; matching one-sided derivatives must also be verified.',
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
      '17.5 subtracts 8/16 instead of adding it, missing the double negative when differentiating -8x^(-1).',
      '15.5 uses the wrong power-rule coefficient on 6x^(3/2) or drops part of the derivative.',
      '20.0 divides 8 by 4 instead of 4^2 = 16 in the derivative 8/x^2.',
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
      '1 drops the derivative of -4/x, keeping only the derivative of the leading term x.',
      '0 subtracts 4/x^2 instead of adding it, computing 1 - 4/4 = 0.',
      '3 computes 1 + 4/2 instead of squaring x = 2 in the denominator 4/x^2.',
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
      '1 evaluates 4 - 3 cos(0) instead of differentiating cos(x) to -sin(x).',
      '7 uses cos(0) = 1 in the second term instead of sin(0) = 0 after differentiating.',
      '-4 assigns the wrong sign to the derivative of tan(x).',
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
      '5e^2 - 4/2^2 uses 1/x^2 instead of 1/x for the derivative of ln(x).',
      '5e - 2 evaluates e^(2-1) by wrongly applying the power rule to e^x.',
      '5e^2 - 4 ln(2) leaves ln(x) undifferentiated when substituting x = 2.',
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
      '7/16 adds 2(4) - 1 incorrectly or fails to distribute the minus sign to +1 in -(2x + 1).',
      '5/4 forgets to square the denominator (x + 3) in the quotient rule.',
      '-5/16 reverses the numerator subtraction order in the quotient rule.',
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
      '-20 multiplies the two derivatives u\'(2)v\'(2) = (-4)(5) instead of applying the product rule.',
      '11 loses a negative sign on (-4)(-1) and computes -4 + 15 = 11.',
      '-11 subtracts the two product-rule terms in the wrong order, giving 4 - 15 = -11.',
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
      '-5 evaluates f\'(g(1)) alone and forgets to multiply by the inner derivative g\'(1) = 4.',
      '8 multiplies f(3) by g\'(1) instead of using the outer derivative f\'(3).',
      '-15 multiplies f\'(3) by g(1) = 3 rather than multiplying by the inner derivative g\'(1) = 4.',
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
      '4/5 forgets a factor of 2 when differentiating 4x^2 to 8x.',
      '16/5 omits the factor of 1/2 from the outer square-root derivative.',
      '2/5 evaluates 1/(2sqrt(25)) * 2 instead of multiplying by the full inner derivative 8x.',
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
      '-4 inverts the ratio to -y^2/x^2 instead of solving for dy/dx = -x^2/y^2.',
      '1/4 drops the negative sign when moving 3x^2 to the right-hand side.',
      '-1/2 uses -x/y instead of squaring both coordinates in -x^2/y^2.',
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
      '2 omits the negative sign when isolating cos(y)(dy/dx) = -2x.',
      '0 treats sin(y) as a constant or replaces cos(0) with sin(0) in the numerator.',
      '-1/2 inverts the fraction to -cos(y)/(2x) instead of -2x/cos(y).',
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
      '1/4 takes the reciprocal of the output value 4 instead of the reciprocal of f\'(1).',
      '5 computes f\'(1) without taking its reciprocal for the inverse derivative.',
      '1/50 mistakenly evaluates 1/f\'(4) = 1/(3*16 + 2) instead of 1/f\'(1).',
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
      '1/2 forgets the chain-rule factor u\' = 1/2, computing 1/(1 + 1) = 1/2.',
      '1/5 evaluates 1/(1 + 2^2) without dividing x by 2 inside the square.',
      '1/8 multiplies by 1/2 twice, yielding (1/4)/(1 + 1) instead of (1/2)/(1 + 1).',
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
      '2e differentiates only x^2 and forgets the second product-rule term x^2(1/x) = x.',
      'e computes 2e(1/e) + e incorrectly or drops the 2x ln(x) term.',
      '2e + 1 forgets to multiply 1/x by x^2, leaving 1 instead of x in the second term.',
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
      'This adds the two logarithms instead of subtracting the logarithm of the denominator.',
      'This divides logarithms instead of rewriting the logarithm of a quotient as a difference of logarithms.',
      'Neither sqrt(ln(x + 1)) nor ln(3x - 6) follows valid logarithm exponent properties.',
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
      '-3 sin(3x) is the first derivative f\'(x), not the second derivative f\'\'(x).',
      '9 cos(3x) drops the negative sign when differentiating -3 sin(3x).',
      '-9 sin(3x) fails to switch sine back to cosine on the second differentiation.',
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
      '8 multiplies 2 by 4 instead of raising 2 to the fourth power (2^4 = 16).',
      '2 is the first derivative at x = 0 rather than the fourth derivative.',
      '32 computes 2^5, applying one extra chain-rule factor of 2.',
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
      'B\'(15) is a rate of change, not the battery charge level B(15) itself.',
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
      '3 cm/hour is the average rate on [2, 5], which does not enclose t = 6.',
      '8 cm/hour is the change D(7) - D(5) without dividing by the time interval length 2 hours.',
      '3.4 cm/hour is the average rate over the whole interval [2, 7], which is wider than [5, 7].',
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
      't = 2 is where acceleration a(t) = 6t - 12 equals zero, not where velocity equals zero.',
      't = 0 and t = 4 give v(0) = 9 and v(4) = 9, neither of which is zero.',
      'The factored roots have positive signs (t - 1)(t - 3) = 0, not negative signs.',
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
      '48 cm^3/s computes 3s^2 = 48 while omitting the time-rate factor ds/dt = 3.',
      '36 cm^3/s uses 3s(ds/dt) instead of 3s^2(ds/dt), forgetting to square s = 4.',
      '192 cm^3/s computes s^3 * ds/dt = 64 * 3 without differentiating s^3 first.',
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
      '144 pi cm^3/s computes 4 pi r^2 at r = 6 without multiplying by dr/dt = 0.5.',
      '36 pi cm^3/s loses a factor of 2 in the surface-area derivative 4 pi r^2.',
      '12 pi cm^3/s uses 4 pi r (dr/dt) instead of squaring the radius r = 6.',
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
      '5.6 adds 3(0.2) instead of subtracting it, reversing the sign of the slope f\'(2) = -3.',
      '4.7 subtracts 0.3 instead of 0.6, computing 3(0.1) rather than 3(0.2).',
      '3.8 subtracts 1.2, doubling the step size x - 2 = 0.2.',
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
      'Overestimation occurs when a curve is concave down (f\'\' < 0), bending below its tangent line.',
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
      '0 stops prematurely or mistakenly substitutes cos(0) = 0 in the final step.',
      '1 forgets the factor of 2 in the derivative of x^2.',
      '1/4 divides by 4 instead of 2 after differentiating 2x a second time.',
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
      'L\'Hospital\'s Rule applies to any differentiable ratio producing 0/0 or infinity/infinity, not just trig functions.',
      'The derivative of x + 1 is 1, which is nonzero everywhere.',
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
      '0 is the input being approached, not the shared limit 3 of the upper and lower bounding functions.',
      '6 adds the two bounding limits 3 + 3 instead of recognizing that both squeeze g(x) to 3.',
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
      '0 averages -10 and 10; unequal one-sided limits never average to form a two-sided limit.',
      '10 is only the right-hand limit as x approaches 3 from values greater than 3.',
      '-10 is only the left-hand limit as x approaches 3 from values less than 3.',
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
      '0 evaluates 1 - cos(0) = 0 without canceling the matching zero factor in the denominator.',
      '1 uses sin(x)/x -> 1 while overlooking the remaining factor 1/(1 + cos(0)) = 1/2.',
      'After canceling sin(x), both factors have finite nonzero limits, so the two-sided limit exists.',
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
      '1/3 evaluates 1/sqrt(9) instead of adding both conjugate terms 3 + 3 = 6 in the denominator.',
      '6 takes the reciprocal of the rationalized limit 1/6 instead of keeping 1 in the numerator.',
      '0 substitutes x = 5 directly into the numerator without canceling (x - 5).',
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
    ['1', '-3', '0'],
    'Factoring gives (x - 3)(x - 4)/(x - 3) = x - 4 for x != 3. Thus lim as x approaches 3 of f(x) = 3 - 4 = -1, so setting f(3) = -1 makes f continuous.',
    [
      '1 reverses the subtraction 3 - 4 to 4 - 3 after canceling (x - 3).',
      '-3 uses the negated root of x - 3 = 0 rather than evaluating the reduced factor x - 4 at x = 3.',
      '0 assumes the limit of a 0/0 form must be zero instead of factoring first.',
    ],
    'calculate',
    () => {
      const f = (x) => (x * x - 7 * x + 12) / (x - 3);
      return approx(f(3 + 1e-6), -1, 1e-4);
    }
  ),
  item(1, '1.10', 'MP3', 'analytical',
    'How is the discontinuity of g(x) = |x - 4| / (x - 4) at x = 4 classified?',
    'A jump discontinuity',
    ['A removable discontinuity', 'An infinite discontinuity', 'Continuous at x = 4'],
    'For x < 4, g(x) = -1, and for x > 4, g(x) = 1. Because the left-hand and right-hand limits are finite but unequal (-1 vs. 1), x = 4 is a jump discontinuity.',
    [
      'A removable discontinuity requires equal finite one-sided limits, whereas -1 and 1 disagree.',
      'The function stays bounded between -1 and 1 near x = 4, so there is no vertical asymptote.',
      'g(4) is undefined and the two-sided limit does not exist, so g cannot be continuous at x = 4.',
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
      'Checking only x -> +infinity misses the distinct limit 1/2 as x -> -infinity where e^x vanishes.',
      'Checking only x -> -infinity misses the limit 3 as x -> +infinity where e^x dominates.',
      'As x -> -infinity, the constant terms 1 and 2 remain, giving 1/2 rather than 0.',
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
      'Negative infinity occurs when approaching x = 2 from the left, where x - 2 is negative.',
      '1 is the limit as x approaches infinity, not as x approaches the vertical asymptote x = 2.',
      '5 is the limit of the numerator alone, ignoring division by x - 2 approaching zero.',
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
      '2 misses one of the three sign changes between consecutive table entries.',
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
      'We are not given monotonicity, and even monotonic crossings need not occur at the midpoint x = 1.5.',
      'Equal average values are neither given nor required to establish a crossing via IVT.',
      'Equal derivatives mean parallel tangents, not equal function values, and differentiability is not even given.',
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
      '1/2 is sin(pi/6) itself rather than the derivative cos(pi/6).',
      '-sqrt(3)/2 applies the negative sign from differentiating cosine instead of sine.',
      '0 misreads the 0/0 difference quotient as zero without recognizing the derivative of sine.',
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
      'y = 10x - 12 uses f(2) = 8 instead of f(2) = 4 when solving for the y-intercept.',
      'y = 12x - 20 omits the -2 term in f\'(x) = 3x^2 - 2, using slope 12 instead of 10.',
      'y = 10x + 4 plugs f(2) = 4 directly in as the y-intercept instead of solving 4 = 10(2) + b.',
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
      'a = 6, b = -2 sets a equal to the slope 6 instead of solving 2a = 6.',
      'a = 3, b = -1 gives f(1) = 2 from the left, failing continuity against 6(1) - 2 = 4.',
      'a = 2, b = 2 makes f continuous (2 + 2 = 4) but gives left slope 4 instead of 6.',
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
      'A cusp is a point of continuity; unbounded slopes do not break continuity of the curve.',
      'The opposite infinite slopes do not cancel to 0; a derivative must be a single finite limit.',
      'A horizontal tangent requires f\'(3) = 0, whereas here the tangent is vertical.',
    ],
    'justify'
  ),
  item(2, '2.5', 'MP1', 'analytical',
    'At which x-value does f(x) = x^3 - 6x^2 + 12x - 5 have a horizontal tangent line?',
    'x = 2',
    ['x = 0', 'x = 4', 'x = -2'],
    'A horizontal tangent occurs where f\'(x) = 0. Factoring f\'(x) = 3x^2 - 12x + 12 = 3(x - 2)^2 = 0 gives the unique horizontal tangent at x = 2.',
    [
      'At x = 0, f\'(0) = 12 is nonzero, so the tangent line slopes upward rather than horizontally.',
      'At x = 4, f\'(4) = 3(4 - 2)^2 = 12, which is nonzero.',
      'At x = -2, f\'(-2) = 3(-4)^2 = 48, reversing the sign of the root in (x - 2)^2 = 0.',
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
    ['11/4', '15/2', '7/2'],
    'Rewrite g(x) = x^(3/2) + 3x^(1/2). Then g\'(x) = (3/2)x^(1/2) + (3/2)x^(-1/2). At x = 4, g\'(4) = (3/2)(2) + (3/2)(1/2) = 3 + 3/4 = 15/4.',
    [
      '11/4 uses 1/2 instead of 3/2 in the second derivative term.',
      '15/2 omits the factor of 1/2 when differentiating both fractional powers.',
      '7/2 differentiates numerator and denominator separately instead of simplifying first.',
    ],
    'calculate',
    () => {
      const g = (x) => (x * x + 3 * x) / Math.sqrt(x);
      return approx((g(4 + 1e-6) - g(4 - 1e-6)) / 2e-6, 15 / 4, 1e-4);
    }
  ),
  item(2, '2.7', 'MP1', 'analytical',
    'Find the slope of the tangent line to y = sec(x) + 2x at x = pi/3.',
    '2sqrt(3) + 2',
    ['sqrt(3) + 2', '4 + 2', '2sqrt(3)'],
    'Differentiating term by term gives dy/dx = sec(x)tan(x) + 2. At x = pi/3, sec(pi/3) = 2 and tan(pi/3) = sqrt(3), so the slope is 2sqrt(3) + 2.',
    [
      'sqrt(3) + 2 evaluates tan(pi/3) + 2 while omitting the sec(pi/3) = 2 factor in d/dx[sec(x)].',
      '4 + 2 computes sec^2(pi/3) + 2, confusing the derivative of sec(x) with the derivative of tan(x).',
      '2sqrt(3) drops the derivative of the linear term 2x.',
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
      'This applies the power rule to 3^x and omits the base-conversion factor ln(2) in log_2(x).',
      'This divides by ln(3) instead of multiplying, and multiplies by ln(2) instead of dividing.',
      'This differentiates 3^x correctly but treats log_2(x) as if it were the natural logarithm ln(x).',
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
      'pi^2 + 1 uses cos(pi) = +1 instead of cos(pi) = -1.',
      '2pi differentiates only the first factor and omits the cos(x) factor.',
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
    ['-13.5', '14.5', '-10.5'],
    'Let N(x) = f(x) + 2x, so N(3) = 10 and N\'(3) = 4. Then q\'(3) = [N\'(3)g(3) - N(3)g\'(3)]/[g(3)]^2 = [4(-2) - 10(5)]/4 = -58/4 = -14.5.',
    [
      '-13.5 forgets to differentiate the 2x term inside N\'(3), using N\'(3) = 2 instead of 4.',
      '14.5 reverses the quotient-rule subtraction order in the numerator.',
      '-10.5 computes [4(-2) - 4(5)]/4, replacing N(3) = 10 with f(3) = 4.',
    ],
    'calculate',
    () => approx((4 * (-2) - 10 * 5) / ((-2) ** 2), -14.5)
  ),

  // === UNIT 3 (Round 4: 10 items, 2 per topic route) ===
  item(3, '3.1', 'MP1', 'analytical',
    'Differentiate f(x) = cos^3(2x) and evaluate f\'(pi/8).',
    '-3/sqrt(2)',
    ['3/sqrt(2)', '-3/(2sqrt(2))', '-6/sqrt(2)'],
    'f\'(x) = 3 cos^2(2x) * (-sin(2x)) * 2 = -6 cos^2(2x) sin(2x). At x = pi/8, 2x = pi/4, so f\'(pi/8) = -6(1/2)(1/sqrt(2)) = -3/sqrt(2).',
    [
      '3/sqrt(2) drops the negative sign when differentiating cos(2x) to -sin(2x).',
      '-3/(2sqrt(2)) omits the inner chain-rule factor of 2 from d/dx(2x).',
      '-6/sqrt(2) forgets to square cos(pi/4) = 1/sqrt(2) inside cos^2(2x).',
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
      '-10 omits the innermost factor g\'(2) = 3 when applying the nested chain rule.',
      '-15 forgets the power-rule factor of 2 from differentiating the outer square.',
      '30 drops the negative sign on f\'(2) = -1.',
    ],
    'calculate',
    () => 2 * 5 * (-1) * 3 === -30
  ),
  item(3, '3.2', 'MP1', 'analytical',
    'For the implicit curve x^2 - 2xy + y^2 = 4, find dy/dx at any point where x != y.',
    '1',
    ['-1', 'x/y', '(x - y)/(x + y)'],
    'Differentiating gives 2x - 2y - 2x(dy/dx) + 2y(dy/dx) = 0, so 2(y - x)(dy/dx) = 2(y - x), giving dy/dx = 1 whenever y != x. (Indeed, (x - y)^2 = 4 means y = x +/- 2.)',
    [
      '-1 reverses the sign when moving 2x - 2y to the other side of the equation.',
      'x/y drops the product-rule cross term -2xy when differentiating.',
      '(x - y)/(x + y) misapplies the sign in the product rule on -2xy.',
    ],
    'calculate',
    () => {
      // On y = x + 2, x^2 - 2x(x+2) + (x+2)^2 = 4 identically, slope is 1.
      const x = 3, y = 5;
      return approx((2 * y - 2 * x) / (2 * y - 2 * x), 1);
    }
  ),
  item(3, '3.2', 'MP1', 'analytical',
    'If e^(xy) = x + y, what is dy/dx at the point (0, 1)?',
    '0',
    ['1', '-1', '1/2'],
    'Implicit differentiation yields e^(xy)(y + x dy/dx) = 1 + dy/dx. At (0, 1), e^0(1 + 0) = 1 + dy/dx, so 1 = 1 + dy/dx and dy/dx = 0.',
    [
      '1 ignores the right-hand derivative of x (which equals 1) when isolating dy/dx.',
      '-1 evaluates e^0 as 0 instead of 1 on the left-hand side.',
      '1/2 mistakenly keeps x = 1 instead of x = 0 in the coefficient of dy/dx.',
    ],
    'calculate',
    () => {
      // At (0,1): e^(0)*(1 + 0*y') = 1 + y' => y' = 0
      const x = 0, y = 1;
      const dydx = (1 - Math.exp(x * y) * y) / (Math.exp(x * y) * x - 1);
      return approx(dydx, 0);
    }
  ),
  item(3, '3.3', 'MP2', 'tabular',
    'A strictly increasing differentiable function f has f(0) = 2, f\'(0) = 5, f(2) = 7, and f\'(2) = 4. If g = f^-1, what is g\'(7)?',
    '1/4',
    ['1/5', '1/7', '4'],
    'Because f(2) = 7, the corresponding inverse value is g(7) = 2. Applying the reciprocal-slope rule gives g\'(7) = 1/f\'(g(7)) = 1/f\'(2) = 1/4.',
    [
      '1/5 uses f\'(0) = 5 instead of matching the input 2 whose output is 7.',
      '1/7 takes the reciprocal of the input 7 rather than the reciprocal of the derivative f\'(2).',
      '4 reports f\'(2) directly instead of taking its reciprocal.',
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
      '1 forgets the inner chain-rule derivative d/dx(x/3) = 1/3.',
      '3 multiplies by 3 instead of dividing by 3 in the inner derivative.',
      '1/9 squares the chain-rule factor 1/3 outside the square root.',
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
    ['1', 'ln(2)', 'e'],
    'Taking logs gives ln(y) = x ln(x + 1). Differentiating gives y\'/y = ln(x + 1) + x/(x + 1). At x = 0, y = 1 and y\' = 1 * [ln(1) + 0] = 0.',
    [
      '1 treats (x + 1)^x as if the exponent were a constant 1.',
      'ln(2) evaluates the derivative at x = 1 instead of x = 0.',
      'e confuses the derivative at x = 0 with the limit of (1 + 1/x)^x.',
    ],
    'calculate',
    () => {
      const f = (x) => (x + 1) ** x;
      return approx((f(1e-6) - f(-1e-6)) / 2e-6, 0, 1e-4);
    }
  ),
  item(3, '3.5', 'MP1', 'analytical',
    'Evaluate the derivative of f(x) = e^(2x)/(x + 1) at x = 0.',
    '1',
    ['2', '3', '-1'],
    'By the quotient and chain rules, f\'(x) = [2e^(2x)(x + 1) - e^(2x)(1)]/(x + 1)^2 = e^(2x)(2x + 1)/(x + 1)^2. At x = 0, f\'(0) = 1(1)/1 = 1.',
    [
      '2 differentiates numerator and denominator separately without using the quotient rule.',
      '3 adds the two numerator terms instead of subtracting them in the quotient rule.',
      '-1 reverses the order of subtraction in the quotient-rule numerator.',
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
      '-3/4 is the first derivative dy/dx at (3, 4), not the second derivative.',
      '-25/16 divides by y^2 = 16 instead of y^3 = 64 after clearing the inner fraction.',
      '25/64 drops the negative sign, even though the upper semicircle is concave down at (3, 4).',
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
      '1 is f\'(0) rather than the third derivative f\'\'\'(0).',
      '2 is f\'\'(0) rather than the third derivative f\'\'\'(0).',
      '4 is the fourth derivative f^(4)(0), going one differentiation too far.',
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
      'R\'(8) < 0 tells us the inflow rate is decreasing, not that water is flowing out of the basin.',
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
      '$3,500 is the total revenue R(100), not the marginal rate R\'(100).',
      '$40 per unit drops the derivative of the quadratic term -0.05q^2.',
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
      '0 <= t < 3 is where acceleration a(t) = 2t - 6 is negative, not where velocity is negative.',
      'For t > 4, both factors (t - 2) and (t - 4) are positive, so the particle moves to the right.',
      'For 0 <= t < 2, both factors are negative, so their product v(t) is positive (moving right).',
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
      'At t = 1.5, v(1.5) = 6(0.5)(-0.5) = -1.5, which is negative (left), not positive.',
      'Velocity is zero at t = 1 and t = 2, not at t = 1.5, and a(1.5) = 0 rather than negative.',
      'a(1.5) = 12(1.5) - 18 = 0, not positive.',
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
      '70 mph simply adds the two speeds 30 + 40 instead of differentiating the Pythagorean relation.',
      '35 mph averages the two speeds instead of computing (x dx/dt + y dy/dt)/z.',
      '25 mph divides by 2z = 10 after already canceling the factor of 2 from the left-hand side.',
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
      '3 ft/min divides 9 pi by 3 pi instead of pi h^2 = 9 pi.',
      '1/3 ft/min forgets to cancel the factor of 3 when differentiating (1/3)pi h^3.',
      '3 pi ft/min leaves pi uncanceled after dividing 9 pi by 9 pi.',
    ],
    'calculate',
    () => approx((9 * Math.PI) / (Math.PI * 3 * 3), 1)
  ),
  item(4, '4.6', 'MP1', 'analytical',
    'Use the local linearization of f(x) = ln(x) at x = 1 to approximate ln(1.08).',
    '0.08',
    ['1.08', '0.04', '0.16'],
    'Since f(1) = ln(1) = 0 and f\'(1) = 1/1 = 1, the linearization is L(x) = 0 + 1(x - 1) = x - 1. Thus L(1.08) = 0.08.',
    [
      '1.08 uses f(1) = 1 instead of ln(1) = 0 as the anchor value.',
      '0.04 halves the increment (x - 1) instead of multiplying by slope f\'(1) = 1.',
      '0.16 doubles the increment (x - 1) instead of using f\'(1) = 1.',
    ],
    'approximate',
    () => approx(Math.log(1) + (1 / 1) * (1.08 - 1), 0.08)
  ),
  item(4, '4.6', 'MP3', 'analytical',
    'For f(x) = sqrt(x), the tangent line at x = 9 gives L(9.6) = 3.1. Does this overestimate or underestimate sqrt(9.6)?',
    'Overestimate, because f\'\'(x) = -1/(4x^(3/2)) < 0 for x > 0.',
    ['Underestimate, because f\'(x) = 1/(2sqrt(x)) > 0 for x > 0.', 'Overestimate, because f\'(x) = 1/(2sqrt(x)) is positive.', 'Underestimate, because f\'\'(x) > 0 for all positive x.'],
    'Because f\'\'(x) = -1/(4x^(3/2)) < 0, the graph of sqrt(x) is concave down on (0, infinity), so its tangent line lies above the curve and overestimates sqrt(9.6).',
    [
      'Whether a tangent line over- or underestimates depends on concavity (f\'\'), not whether f is increasing (f\' > 0).',
      'Positive first derivative means the graph rises, not that the tangent line lies above the curve.',
      'The derivative of (1/2)x^(-1/2) is (-1/4)x^(-3/2), which is negative rather than positive.',
    ],
    'justify',
    () => (3 + (1 / 6) * 0.6) > Math.sqrt(9.6)
  ),
  item(4, '4.7', 'MP1', 'analytical',
    'Evaluate lim as x approaches 1 of ln(x) / (x^2 - 1) using L\'Hospital\'s Rule.',
    '1/2',
    ['1', '0', '1/4'],
    'Direct substitution gives 0/0. Differentiating numerator and denominator gives lim (1/x)/(2x) = 1/(2x^2), which equals 1/2 at x = 1.',
    [
      '1 uses denominator derivative x instead of 2x.',
      '0 substitutes x = 1 into ln(x) without applying L\'Hospital\'s Rule to the 0/0 form.',
      '1/4 squares the factor of 2 in the denominator derivative 2x instead of evaluating 1/(2*1^2).',
    ],
    'calculate',
    () => {
      const f = (x) => Math.log(x) / (x * x - 1);
      return approx(f(1 + 1e-6), 0.5, 1e-4);
    }
  ),
  item(4, '4.7', 'MP1', 'analytical',
    'Evaluate lim as x approaches positive infinity of x^2 / e^(2x) using L\'Hospital\'s Rule.',
    '0',
    ['1/2', '1/4', 'Positive infinity'],
    'This is an infinity/infinity form. Applying L\'Hospital\'s Rule twice gives lim (2x)/(2e^(2x)) = lim 2/(4e^(2x)) = 0.',
    [
      '1/2 stops after taking coefficients 2/4 or confuses the limit with x -> 0.',
      '1/4 drops the exponential factor e^(2x) in the denominator after differentiating twice.',
      'Positive infinity assumes the quadratic x^2 grows faster than the exponential e^(2x).',
    ],
    'calculate',
    () => (100 ** 2) / Math.exp(200) < 1e-50
  ),
];

module.exports = { round3U1U4, round4U1U4 };
