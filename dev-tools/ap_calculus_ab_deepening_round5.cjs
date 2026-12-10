'use strict';

// Wave 7 deepening: 80 original AP Calculus AB items (Round 5), two per topic
// route across all 40 routes and all 8 units (10 per unit). Each route gains a
// foundation-stage item (sequence 9) followed by a depth-stage item
// (sequence 10). Computational items carry a programmatic `verify` routine that
// both the expansion script and the foundation QA execute directly in Node.

const approx = (a, b, tol = 1e-6) => Math.abs(a - b) <= tol;
const deriv = (f, x, h = 1e-5) => (f(x + h) - f(x - h)) / (2 * h);
function simpson(f, a, b, n = 2000) {
  const h = (b - a) / n;
  let s = f(a) + f(b);
  for (let i = 1; i < n; i += 1) s += f(a + i * h) * (i % 2 ? 4 : 2);
  return (s * h) / 3;
}

function item(unit, topicId, practiceId, representation, prompt, answer, distractors, rationale, distractorFeedback, cognitiveProcess = 'calculate', verify = null) {
  return { unit, topicId, practiceId, representation, prompt, answer, distractors, rationale, distractorFeedback, cognitiveProcess, verify };
}

const round5U1U4 = [
  // === UNIT 1: LIMITS AND CONTINUITY ===
  item(1, '1.2', 'MP2', 'tabular',
    'A table shows g(0.9) = 2.81, g(0.99) = 2.98, g(1.01) = 3.02, and g(1.1) = 3.21, while g(1) = 5. Which statement about x approaching 1 is best supported?',
    'lim g(x) appears to be 3, and g(1) = 5',
    ['lim g(x) appears to be 5, matching g(1)', 'The limit does not exist because g(1) differs', 'lim g(x) appears to be 1, the input value'],
    'Outputs from both sides cluster near 3 as x gets closer to 1, so the limit appears to be 3; the separately defined value g(1) = 5 does not change the two-sided limit.',
    [
      '5 is the value g(1), but a limit describes outputs near x = 1, and the table\'s values 2.98 and 3.02 close in on 3 from both sides.',
      'A limit can exist even when the function value differs from it; both sides of the table approach 3, so the limit exists, whatever g(1) equals.',
      '1 is the input being approached, not an output; the limit is read from the g-values in the table, which settle near 3 as x gets close to 1.',
    ],
    'interpret',
    () => approx((2.98 + 3.02) / 2, 3, 1e-9) && Math.abs(3.02 - 2.98) < 0.05 && 5 !== 3
  ),
  item(1, '1.2', 'MP1', 'analytical',
    'The one-sided limits of h(x) as x approaches 2 from the left and from the right both equal 4, and h(2) is undefined. What is lim as x approaches 2 of [h(x)]^2 - 3h(x)?',
    '4',
    ['-2', '16', 'The limit does not exist'],
    'Both one-sided limits equal 4, so lim h(x) = 4; by the product and difference limit laws the expression approaches 4^2 - 3(4) = 16 - 12 = 4, regardless of h(2) being undefined.',
    [
      '-2 comes from evaluating 4 - 3(2) instead of squaring the limit; the correct computation is 16 - 12 = 4.',
      '16 is the limit of [h(x)]^2 alone; the expression also subtracts 3h(x), whose limit is 3(4) = 12, so both terms must be combined.',
      'Both one-sided limits of h equal 4, so the limit of h exists, and the limit laws then give the limit of h^2 - 3h; h(2) being undefined does not matter.',
    ],
    'calculate',
    () => 4 * 4 - 3 * 4 === 4
  ),
  item(1, '1.6', 'MP1', 'analytical',
    'After factoring to remove the zero denominator, what is the limit as x approaches -5 of the rational expression (x^2 + 2x - 15)/(x + 5)?',
    '-8',
    ['2', '-2', 'The limit does not exist'],
    'Factoring gives (x + 5)(x - 3)/(x + 5); canceling the common factor for x not equal to -5 leaves x - 3, which approaches -5 - 3 = -8 as x approaches -5.',
    [
      '2 evaluates x - 3 at x = 5, losing the sign; after canceling x + 5 the remaining factor is x - 3, which must be evaluated at x = -5.',
      '-2 evaluates x + 3 at -5, but x^2 + 2x - 15 factors as (x + 5)(x - 3); the factor left after canceling is x - 3, not x + 3.',
      'The 0/0 form here comes from a common factor x + 5; after canceling it, x - 3 has a finite value at x = -5, so the limit exists.',
    ],
    'calculate',
    () => {
      const f = (x) => (x * x + 2 * x - 15) / (x + 5);
      return approx(f(-5 + 1e-7), -8, 1e-4) && approx(f(-5 - 1e-7), -8, 1e-4);
    }
  ),
  item(1, '1.6', 'MP1', 'analytical',
    'By multiplying numerator and denominator by the radical conjugate, compute lim as x approaches 16 of (sqrt(x) - 4)/(x - 16).',
    '1/8',
    ['1/4', '0', '8'],
    'Multiply by the conjugate sqrt(x) + 4 to get (x - 16)/[(x - 16)(sqrt(x) + 4)] = 1/(sqrt(x) + 4) for x not equal to 16, which approaches 1/(4 + 4) = 1/8.',
    [
      '1/4 uses only sqrt(16) = 4 in the denominator; after multiplying by the conjugate the denominator is sqrt(x) + 4, which equals 4 + 4 at x = 16.',
      'Substituting x = 16 gives 0/0, not 0; multiplying by sqrt(x) + 4 turns x - 16 into a factor that cancels, leaving 1/(sqrt(x) + 4).',
      '8 is sqrt(16) + 4, the simplified denominator, not the limit; after canceling, the expression is 1/(sqrt(x) + 4), so 8 belongs underneath.',
    ],
    'calculate',
    () => {
      const f = (x) => (Math.sqrt(x) - 4) / (x - 16);
      return approx(f(16 + 1e-6), 1 / 8, 1e-4) && approx(f(16 - 1e-6), 1 / 8, 1e-4);
    }
  ),
  item(1, '1.10', 'MP3', 'analytical',
    'Let f(x) = (x^2 - 1)/(x - 1) for x not equal to 1, with f(1) = 5. Which type of discontinuity occurs at x = 1?',
    'Removable, since the limit is 2 but f(1) = 5',
    ['Jump, since the one-sided limits differ', 'Infinite, since the denominator becomes zero', 'None, since f(1) is defined'],
    'For x not equal to 1, f(x) = x + 1, so the two-sided limit at 1 is 2; because f(1) = 5 differs from that limit, the discontinuity is removable by redefining f(1) = 2.',
    [
      'Both one-sided limits are 2, because (x^2 - 1)/(x - 1) = x + 1 for x not 1; a jump needs the left and right limits to differ.',
      'The zero denominator cancels with the factor x - 1 in the numerator, so near x = 1 the values stay close to 2 and never blow up.',
      'Being defined is not enough for continuity; f(1) must also equal the limit, and here f(1) = 5 while the limit is 2.',
    ],
    'classify',
    () => {
      const f = (x) => (x * x - 1) / (x - 1);
      return approx(f(1 + 1e-7), 2, 1e-5) && approx(f(1 - 1e-7), 2, 1e-5) && 5 !== 2;
    }
  ),
  item(1, '1.10', 'MP1', 'analytical',
    'For what value of k is g continuous at x = 2 if g(x) = kx + 1 for x < 2 and g(x) = x^2 - k for x >= 2?',
    'k = 1',
    ['k = 3', 'k = 4/3', 'k = -1'],
    'Continuity at 2 requires the left limit 2k + 1 to equal the right limit and value 4 - k; solving 2k + 1 = 4 - k gives 3k = 3, so k = 1 and both pieces meet at 3.',
    [
      'k = 3 solves 2k + 1 = 4 + k, adding k on the right; the right piece is x^2 - k, so at x = 2 its value is 4 - k, and continuity needs 2k + 1 = 4 - k.',
      'k = 4/3 solves 2k = 4 - k, dropping the +1 from the left piece; at x = 2 the left side approaches 2k + 1, which must equal 4 - k.',
      'With k = -1 the left piece approaches -2 + 1 = -1 while the right piece gives 4 + 1 = 5 at x = 2, so the graph still has a jump there.',
    ],
    'calculate',
    () => 2 * 1 + 1 === 4 - 1 && 2 * 3 + 1 !== 4 - 3 && 2 * -1 + 1 !== 4 + 1
  ),
  item(1, '1.14', 'MP1', 'analytical',
    'Determine the end-behavior limit as x grows without bound of the cubic rational function (6x^3 - 2x)/(3x^3 + 5x^2).',
    '2',
    ['0', '-2/5', 'Infinity'],
    'Divide numerator and denominator by x^3, the highest power present, to get (6 - 2/x^2)/(3 + 5/x), which approaches 6/3 = 2 as x grows without bound.',
    [
      '0 would follow only if the denominator had higher degree than the numerator; here both have degree 3.',
      '-2/5 divides the lower-degree coefficients -2 and 5; when numerator and denominator are both degree 3, the end behavior is the ratio of the x^3 coefficients.',
      'The degrees match, so the ratio approaches the finite ratio of leading coefficients rather than infinity.',
    ],
    'calculate',
    () => {
      const f = (x) => (6 * x ** 3 - 2 * x) / (3 * x ** 3 + 5 * x ** 2);
      return approx(f(1e7), 2, 1e-5);
    }
  ),
  item(1, '1.14', 'MP2', 'analytical',
    'As x approaches 4 from the right, what does (x + 1)/(4 - x) approach?',
    'Negative infinity',
    ['Positive infinity', '5', '0'],
    'As x approaches 4 from the right, the numerator approaches 5 while 4 - x is a small negative number, so the quotient takes large negative values and decreases without bound.',
    [
      'From the right, 4 - x is negative, so a positive numerator over it gives negative, not positive, values.',
      '5 is the limit of the numerator alone; dividing by a denominator near zero makes the quotient unbounded.',
      '0 would require the numerator to approach zero; instead the denominator approaches zero, so the values blow up.',
    ],
    'interpret',
    () => {
      const f = (x) => (x + 1) / (4 - x);
      return f(4 + 1e-6) < -1e5 && f(4 + 1e-7) < f(4 + 1e-6);
    }
  ),
  item(1, '1.16', 'MP3', 'verbal',
    'A continuous function h on [0, 6] has h(0) = 10 and h(6) = -4. How many values c in (0, 6) with h(c) = 3 does the Intermediate Value Theorem guarantee?',
    'At least one',
    ['Exactly one', 'None', 'At least two'],
    'Because h is continuous on [0, 6] and 3 lies between h(6) = -4 and h(0) = 10, IVT guarantees at least one c in (0, 6) with h(c) = 3, though more may exist.',
    [
      'IVT guarantees that a value is reached, not how many times; a continuous h could cross the height 3 several times between x = 0 and x = 6.',
      '3 lies between h(6) = -4 and h(0) = 10, and h is continuous on [0, 6], so IVT guarantees the graph reaches the height 3 somewhere in between.',
      'Nothing forces a second crossing; a steadily decreasing h from 10 to -4 would pass the height 3 exactly once, so only one is guaranteed.',
    ],
    'justify',
    () => (3 - 10) * (3 - -4) < 0
  ),
  item(1, '1.16', 'MP3', 'analytical',
    'Let f(x) = x^3 + x - 5. Which interval must contain a zero of f by the Intermediate Value Theorem?',
    '(1, 2)',
    ['(0, 1)', '(2, 3)', '(-1, 0)'],
    'f is a polynomial, so it is continuous everywhere; f(1) = 1 + 1 - 5 = -3 and f(2) = 8 + 2 - 5 = 5 have opposite signs, so IVT guarantees a zero in (1, 2).',
    [
      'f(0) = -5 and f(1) = 1 + 1 - 5 = -3 are both negative, so there is no sign change on [0, 1] and IVT guarantees nothing there.',
      'f(2) = 8 + 2 - 5 = 5 and f(3) = 27 + 3 - 5 = 25 are both positive, so there is no sign change on [2, 3] to force a zero.',
      'f(-1) = -1 - 1 - 5 = -7 and f(0) = -5 are both negative, so IVT cannot guarantee a zero between them.',
    ],
    'justify',
    () => {
      const f = (x) => x ** 3 + x - 5;
      return f(1) < 0 && f(2) > 0 && f(0) < 0 && f(3) > 0 && f(-1) < 0;
    }
  ),

  // === UNIT 2: DIFFERENTIATION DEFINITION AND FUNDAMENTAL PROPERTIES ===
  item(2, '2.2', 'MP2', 'analytical',
    "If f(x) = 3x^2, which limit equals f'(2)?",
    'lim as h->0 of [3(2 + h)^2 - 12]/h',
    ['lim as h->0 of [3(2 + h)^2 - 3h^2]/h', 'lim as h->0 of [3(2 + h)^2 - 12]', 'lim as h->0 of [3h^2 - 12]/h'],
    "The derivative at 2 is the limit of [f(2 + h) - f(2)]/h; with f(2) = 3(2)^2 = 12, this is lim [3(2 + h)^2 - 12]/h, which evaluates to f'(2) = 12.",
    [
      '3h^2 is f(h), not f(2); the limit definition subtracts the fixed value f(2) = 3(2)^2 = 12 from f(2 + h) and divides by h.',
      'Without dividing by h this is only the change f(2 + h) - f(2), which goes to 0; the slope comes from the difference quotient, change divided by h.',
      '3h^2 evaluates f at h instead of at 2 + h; the difference quotient for f\'(2) compares f(2 + h) = 3(2 + h)^2 with f(2) = 12.',
    ],
    'represent',
    () => approx((3 * (2 + 1e-6) ** 2 - 12) / 1e-6, 12, 1e-4)
  ),
  item(2, '2.2', 'MP2', 'analytical',
    "The limit as h approaches 0 of [(1 + h)^5 - 1]/h represents f'(a) for which function f and number a?",
    'f(x) = x^5 at a = 1',
    ['f(x) = x^5 at a = 0', 'f(x) = (1 + x)^5 at a = 1', 'f(x) = 5x^4 at a = 1'],
    "Matching [f(a + h) - f(a)]/h with f(x) = x^5 and a = 1 gives f(1) = 1 and f(1 + h) = (1 + h)^5, so the limit equals f'(1) = 5(1)^4 = 5.",
    [
      'At a = 0 the quotient for x^5 would be [(0 + h)^5 - 0]/h = h^5/h; the given (1 + h)^5 - 1 compares f(1 + h) with f(1) = 1.',
      'For (1 + x)^5 at a = 1 the quotient would compare (2 + h)^5 with 2^5 = 32; the given expression compares (1 + h)^5 with 1.',
      '5x^4 is the derivative of x^5, the result of the limit, not the function inside it; the quotient [(1 + h)^5 - 1]/h is built from f(x) = x^5.',
    ],
    'interpret',
    () => approx(((1 + 1e-7) ** 5 - 1) / 1e-7, 5, 1e-4)
  ),
  item(2, '2.4', 'MP3', 'analytical',
    'Let f(x) = x^2 for x <= 1 and f(x) = 2x - 1 for x > 1. Is f differentiable at x = 1?',
    'Yes, it is continuous and both slopes equal 2',
    ['No, because the piecewise rule changes at x = 1', 'No, because the one-sided slopes are 2 and 1', 'No, because f fails continuity at x = 1'],
    'Both pieces give f(1) = 1, so f is continuous, and the left slope 2x = 2 matches the right slope 2 at x = 1, so the derivative exists there and equals 2.',
    [
      'A change of formula does not by itself break differentiability; here both pieces equal 1 at x = 1 and both have slope 2, so the graph joins smoothly.',
      'The right piece 2x - 1 has slope 2, not 1, and the left piece x^2 has slope 2x = 2 at x = 1, so the one-sided slopes agree.',
      'Both pieces give 1 at x = 1, since 1^2 = 1 and 2(1) - 1 = 1, so f is continuous there; continuity is not the issue.',
    ],
    'justify',
    () => 1 ** 2 === 2 * 1 - 1 && approx(deriv((x) => x * x, 1), 2, 1e-6)
  ),
  item(2, '2.4', 'MP3', 'analytical',
    'At which x in the open interval (0, 5) is g(x) = |x^2 - 4| not differentiable?',
    'x = 2',
    ['x = 0', 'x = 4', 'x = sqrt(2)'],
    "On (0, 5), x^2 - 4 changes sign only at x = 2, where the absolute value creates a corner: the left slope is -2x = -4 and the right slope is 2x = 4, so g'(2) does not exist.",
    [
      'x = 0 lies outside the open interval (0, 5), and the inner expression does not change sign there anyway.',
      'At x = 4, x^2 - 4 = 12 is positive, so g = x^2 - 4 near there and has slope 2x = 8; corners occur only where x^2 - 4 changes sign.',
      'At x = sqrt(2), x^2 - 4 = -2 is negative, so g = 4 - x^2 near there, a smooth curve; the absolute value creates a corner only where x^2 - 4 = 0.',
    ],
    'analyze',
    () => {
      const g = (x) => Math.abs(x * x - 4);
      const left = (g(2) - g(2 - 1e-6)) / 1e-6;
      const right = (g(2 + 1e-6) - g(2)) / 1e-6;
      return approx(left, -4, 1e-3) && approx(right, 4, 1e-3);
    }
  ),
  item(2, '2.5', 'MP1', 'analytical',
    'Applying the power rule to polynomial and negative-exponent terms, find the derivative of f(x) = 4x^3 - 5x + 7/x.',
    '12x^2 - 5 - 7/x^2',
    ['12x^2 - 5 + 7/x^2', '12x^2 - 5x - 7/x^2', '12x^2 - 5 + 7'],
    "Rewrite 7/x as 7x^(-1); the power rule gives 12x^2 from 4x^3, -5 from -5x, and -7x^(-2) = -7/x^2 from 7x^(-1), so f'(x) = 12x^2 - 5 - 7/x^2.",
    [
      '7/x = 7x^(-1), and the power rule gives -7x^(-2); the exponent -1 brings down a negative sign, so this term is -7/x^2.',
      'The derivative of -5x is the constant -5; the power rule lowers the exponent of x from 1 to 0, so the x disappears.',
      '7/x is not a constant, since x is in the denominator; writing it as 7x^(-1) and applying the power rule gives -7x^(-2) = -7/x^2.',
    ],
    'calculate',
    () => approx(deriv((x) => 4 * x ** 3 - 5 * x + 7 / x, 2), 12 * 4 - 5 - 7 / 4, 1e-5)
  ),
  item(2, '2.5', 'MP1', 'analytical',
    'At the point where x = 4, compute the exact tangent-line slope to the fractional-power curve y = 2sqrt(x) + x^(3/2).',
    '7/2',
    ['3', '5/2', '4'],
    'Write 2sqrt(x) as 2x^(1/2); differentiating gives x^(-1/2) + (3/2)x^(1/2), and at x = 4 this is 1/2 + (3/2)(2) = 1/2 + 3 = 7/2.',
    [
      '3 is only the derivative of x^(3/2), which is (3/2)sqrt(x) = 3 at x = 4; the term 2sqrt(x) adds its own derivative 1/sqrt(x) = 1/2.',
      '5/2 uses sqrt(x) as the derivative of x^(3/2); the power rule gives (3/2)x^(1/2), which is 3 at x = 4, plus 1/2 from 2sqrt(x).',
      '4 uses 1 for the derivative of 2sqrt(x); that derivative is 2 times (1/2)x^(-1/2) = 1/sqrt(x), which equals 1/2 at x = 4.',
    ],
    'calculate',
    () => approx(deriv((x) => 2 * Math.sqrt(x) + x ** 1.5, 4), 3.5, 1e-6)
  ),
  item(2, '2.7', 'MP1', 'analytical',
    "If f(x) = 3sin x - 2e^x, what is f'(0)?",
    '1',
    ['5', '-2', '-5'],
    "Differentiate term by term: d/dx of 3sin x is 3cos x and d/dx of -2e^x is -2e^x, so f'(0) = 3cos 0 - 2e^0 = 3 - 2 = 1.",
    [
      '5 adds 3 and 2, but the exponential term is subtracted: f\'(x) = 3cos(x) - 2e^x, so at x = 0 it is 3 - 2.',
      '-2 drops the 3cos(x) term, as if 3sin(x) had derivative 3sin(0) = 0; the derivative of sin(x) is cos(x), which is 1 at x = 0.',
      '-5 differentiates sin(x) as -cos(x); the minus sign belongs to the derivative of cos(x), while the derivative of sin(x) is +cos(x).',
    ],
    'calculate',
    () => approx(deriv((x) => 3 * Math.sin(x) - 2 * Math.exp(x), 0), 1, 1e-6)
  ),
  item(2, '2.7', 'MP2', 'analytical',
    'Which equation is the tangent line to y = ln x + cos x at x = pi/2?',
    'y = ln(pi/2) + (2/pi - 1)(x - pi/2)',
    ['y = ln(pi/2) + (2/pi + 1)(x - pi/2)', 'y = (2/pi - 1)(x - pi/2)', 'y = ln(pi/2) + (pi/2 - 1)(x - pi/2)'],
    'At x = pi/2 the point is (pi/2, ln(pi/2)) because cos(pi/2) = 0, and the slope is 1/x - sin x = 2/pi - 1, giving y = ln(pi/2) + (2/pi - 1)(x - pi/2).',
    [
      'The derivative of cos(x) is -sin(x), which equals -1 at x = pi/2, so the slope of the tangent line is 2/pi minus 1, not 2/pi plus 1.',
      'This line has the right slope but passes through (pi/2, 0); the point of tangency is (pi/2, ln(pi/2) + cos(pi/2)) = (pi/2, ln(pi/2)).',
      'The derivative of ln(x) is 1/x, which is 2/pi at x = pi/2, not pi/2; the slope is 2/pi minus sin(pi/2).',
    ],
    'calculate',
    () => approx(deriv((x) => Math.log(x) + Math.cos(x), Math.PI / 2), 2 / Math.PI - 1, 1e-6)
  ),
  item(2, '2.8', 'MP1', 'analytical',
    'Using the product rule on the polynomial-exponential product f(x) = x^2 e^x, compute the instantaneous slope at x = 1.',
    '3e',
    ['2e', 'e', '4e'],
    "The product rule gives f'(x) = 2xe^x + x^2e^x; at x = 1 this is 2e + e = 3e, since each factor's derivative is multiplied by the other factor.",
    [
      '2e keeps only 2x e^x; the product rule also has x^2 times the derivative of e^x, which is x^2 e^x = e at x = 1.',
      'e keeps only x^2 e^x, as if x^2 were a constant; the product rule adds the derivative of x^2, which gives 2x e^x = 2e at x = 1.',
      '4e treats the derivative of e^x as 2e^x, doubling the second term; e^x is its own derivative, so the second term is x^2 e^x = e at x = 1.',
    ],
    'calculate',
    () => approx(deriv((x) => x * x * Math.exp(x), 1), 3 * Math.E, 1e-5)
  ),
  item(2, '2.8', 'MP1', 'analytical',
    'Apply the quotient rule to differentiate the linear rational function g(x) = (3x + 1)/(x - 2) for x not equal to 2.',
    '-7/(x - 2)^2',
    ['7/(x - 2)^2', '3/(x - 2)^2', '-5/(x - 2)^2'],
    "By the quotient rule, g'(x) = [3(x - 2) - (3x + 1)(1)]/(x - 2)^2 = (3x - 6 - 3x - 1)/(x - 2)^2 = -7/(x - 2)^2.",
    [
      'This reverses the numerator: the quotient rule is (bottom)(top\') - (top)(bottom\') = 3(x - 2) - (3x + 1), which simplifies to a negative constant.',
      "3/(x - 2)^2 divides only the numerator's derivative by the squared denominator, skipping the full rule.",
      'This distributes the minus sign to 3x only, writing -(3x + 1) as -3x + 1; it should be -3x - 1, so the numerator is 3x - 6 - 3x - 1.',
    ],
    'calculate',
    () => approx(deriv((x) => (3 * x + 1) / (x - 2), 3), -7, 1e-5)
  ),

  // === UNIT 3: COMPOSITE, IMPLICIT, AND INVERSE FUNCTIONS ===
  item(3, '3.1', 'MP1', 'analytical',
    'For the composite fourth-power function y = (2x^2 + 1)^4, apply the chain rule to compute dy/dx at x = 1.',
    '432',
    ['108', '216', '4'],
    'Applying the chain rule gives dy/dx = 4(2x^2 + 1)^3 times 4x; substituting x = 1 makes the inner base equal to 3, so dy/dx = 4(27)(4) = 432.',
    [
      '108 is 4(3)^3, the outer power rule only; the chain rule also multiplies by the inner derivative 4x, which is 4 at x = 1.',
      '216 uses 2x as the inner derivative; the derivative of 2x^2 + 1 is 4x, which is 4 at x = 1, multiplying 4(3)^3 = 108.',
      '4 is only the inner derivative 4x at x = 1; the chain rule multiplies it by the outer derivative 4(2x^2 + 1)^3, which is 4(3)^3 at x = 1.',
    ],
    'calculate',
    () => 4 * 27 * 4 === 432 && approx(deriv((x) => (2 * x * x + 1) ** 4, 1), 432, 1e-3)
  ),
  item(3, '3.1', 'MP1', 'analytical',
    "If h(x) = sin(3x^2), what is h'(x)?",
    '6x cos(3x^2)',
    ['cos(3x^2)', '-6x cos(3x^2)', '6x sin(3x^2)'],
    "The outer function sin u has derivative cos u and the inner function u = 3x^2 has derivative 6x, so the chain rule gives h'(x) = cos(3x^2) * 6x = 6x cos(3x^2).",
    [
      'cos(3x^2) differentiates the outer sine but skips the inner function; the chain rule multiplies by the derivative of 3x^2, which is 6x.',
      'The derivative of sin(u) is +cos(u); the negative sign belongs to the derivative of cos(u), so h\' keeps a positive sign here.',
      'This keeps sine; differentiating sin(u) gives cos(u), so the outer function must change to cosine before multiplying by 6x.',
    ],
    'calculate',
    () => approx(deriv((x) => Math.sin(3 * x * x), 0.7), 6 * 0.7 * Math.cos(3 * 0.49), 1e-5)
  ),
  item(3, '3.2', 'MP1', 'analytical',
    'For the circle x^2 + y^2 = 169, what is dy/dx at the point (5, -12)?',
    '5/12',
    ['-5/12', '12/5', '-12/5'],
    'Implicit differentiation gives 2x + 2y(dy/dx) = 0, so dy/dx = -x/y; at (5, -12) this is -5/(-12) = 5/12, perpendicular to the radius whose slope is -12/5.',
    [
      '-5/12 ignores that y = -12 is negative; dy/dx = -x/y = -5/(-12), and dividing by a negative makes the slope positive.',
      '12/5 inverts the slope to -y/x; differentiating x^2 + y^2 = 169 gives 2x + 2y(dy/dx) = 0, so dy/dx = -x/y.',
      '-12/5 is the slope of the radius from (0, 0) to (5, -12); the tangent line is perpendicular to that radius, so its slope is the negative reciprocal.',
    ],
    'calculate',
    () => 25 + 144 === 169 && approx(-5 / -12, 5 / 12)
  ),
  item(3, '3.2', 'MP1', 'analytical',
    'Along the implicit curve defined by xy + y^3 = 10, compute the tangent slope dy/dx at the point (9, 1).',
    '-1/12',
    ['-1/9', '1/12', '-1/10'],
    'Differentiating gives y + x(dy/dx) + 3y^2(dy/dx) = 0, so dy/dx = -y/(x + 3y^2); at (9, 1) this is -1/(9 + 3) = -1/12.',
    [
      '-1/9 drops the 3y^2(dy/dx) term, treating y^3 as a constant; y depends on x, so differentiating y^3 implicitly gives 3y^2(dy/dx), which adds 3 to the denominator at (9, 1).',
      '1/12 loses the negative sign when moving y to the other side; from y + (x + 3y^2)(dy/dx) = 0 the slope is -y/(x + 3y^2), and every value in it is positive at (9, 1).',
      '-1/10 differentiates y^3 as y^2(dy/dx), dropping the power-rule coefficient 3; the term is 3y^2(dy/dx), so the denominator at (9, 1) is 9 + 3(1)^2, not 9 + 1.',
    ],
    'calculate',
    () => 9 * 1 + 1 ** 3 === 10 && approx(-1 / (9 + 3 * 1), -1 / 12) && approx(-1 / 9, -1 / (9 + 0)) && approx(-1 / (9 + 1 ** 2), -1 / 10)
  ),
  item(3, '3.3', 'MP1', 'analytical',
    "Let f(x) = x^3 + 2x + 1 and let g be the inverse of f. What is g'(4)?",
    '1/5',
    ['1/50', '5', '1/4'],
    "Since f(1) = 1 + 2 + 1 = 4, g(4) = 1, and the inverse derivative is g'(4) = 1/f'(g(4)) = 1/f'(1) = 1/(3 + 2) = 1/5.",
    [
      "1/50 is 1/f'(4), evaluating f' at the output 4; g'(4) = 1/f'(g(4)), and g(4) = 1 because f(1) = 1 + 2 + 1 = 4.",
      "5 is f'(1), the slope of f at (1, 4); the inverse function's slope at (4, 1) is the reciprocal of that slope.",
      "1/4 inverts the input 4; the inverse-function rule inverts a slope, g'(4) = 1/f'(1), with f'(x) = 3x^2 + 2.",
    ],
    'calculate',
    () => 1 + 2 + 1 === 4 && approx(1 / (3 * 1 + 2), 1 / 5)
  ),
  item(3, '3.3', 'MP1', 'analytical',
    'What is the derivative of y = arctan(2x) at x = 1/2?',
    '1',
    ['1/2', '2', '2/5'],
    "The derivative of arctan u is u'/(1 + u^2); with u = 2x, y' = 2/(1 + 4x^2), and at x = 1/2 this equals 2/(1 + 1) = 1.",
    [
      '1/2 is 1/(1 + (2x)^2) at x = 1/2 without the chain factor; with u = 2x the derivative is u\'/(1 + u^2), and u\' = 2 multiplies it.',
      '2 is the chain factor alone; the full derivative 2/(1 + (2x)^2) still divides by 1 + 1 = 2 when x = 1/2, so the 2 must be divided.',
      '2/5 is 2/(1 + 4x^2) evaluated at x = 1; the question asks for x = 1/2, where 4x^2 = 1 and the denominator is 2.',
    ],
    'calculate',
    () => approx(deriv((x) => Math.atan(2 * x), 0.5), 1, 1e-6)
  ),
  item(3, '3.5', 'MP1', 'verbal',
    'Which method is most efficient for differentiating y = (x^2 + 1)^3 (x - 4)^2?',
    'Product rule combined with the chain rule',
    ['Quotient rule after rewriting as a fraction', 'Power rule applied to each factor separately', 'Implicit differentiation with respect to y'],
    'The function is a product of two composite factors, so the product rule organizes the structure and the chain rule differentiates each power, giving 6x(x^2 + 1)^2(x - 4)^2 + 2(x^2 + 1)^3(x - 4).',
    [
      'There is no division in y, so rewriting it as a fraction only adds steps; y is a product of two powers, which calls for the product rule with the chain rule.',
      "The derivative of a product is not the product of derivatives; the product rule needs each factor's derivative times the other factor, added together.",
      'y is already given explicitly as a function of x, so implicit differentiation is not needed; the expression is a product of two chain-rule powers.',
    ],
    'select-procedure',
    () => {
      const f = (x) => (x * x + 1) ** 3 * (x - 4) ** 2;
      const fp = (x) => 6 * x * (x * x + 1) ** 2 * (x - 4) ** 2 + 2 * (x * x + 1) ** 3 * (x - 4);
      return approx(deriv(f, 1), fp(1), 1e-3);
    }
  ),
  item(3, '3.5', 'MP1', 'analytical',
    'Combine differentiation rules to find the derivative value at x = 1 for the exponential quotient f(x) = e^(x^2)/x.',
    'e',
    ['2e', '3e', '0'],
    "Writing f(x) = x^(-1)e^(x^2), the product and chain rules give f'(x) = -x^(-2)e^(x^2) + 2e^(x^2), so f'(1) = -e + 2e = e.",
    [
      '2e keeps only the chain-rule term 2e^(x^2) and drops -x^(-2)e^(x^2), which comes from differentiating the factor x^(-1); the product rule needs both terms.',
      '3e adds the two terms, giving e + 2e; the derivative of x^(-1) is -x^(-2), so the first term is negative and the sum at x = 1 is -e + 2e.',
      '0 differentiates e^(x^2) as e^(x^2), leaving out the chain-rule factor 2x; the terms then become -e + e at x = 1, but the inner derivative 2x doubles the second term.',
    ],
    'calculate',
    () => approx(deriv((x) => Math.exp(x * x) / x, 1), Math.E, 1e-5)
      && approx((1 * Math.E - Math.E) / 1, 0) && approx(Math.E + 2 * Math.E, 3 * Math.E)
  ),
  item(3, '3.6', 'MP1', 'analytical',
    'Differentiate the quartic polynomial f(x) = x^4 - 3x^2 twice in succession to determine its second derivative value at x = 2.',
    '42',
    ['20', '48', '18'],
    "Differentiating twice yields first derivative f'(x) = 4x^3 - 6x and second derivative f''(x) = 12x^2 - 6, so evaluating at x = 2 gives f''(2) = 12(4) - 6 = 42.",
    [
      "20 is the first derivative 4x^3 - 6x at x = 2, which is 32 - 12; the question asks for the second derivative, 12x^2 - 6.",
      '48 is 12x^2 at x = 2 alone; differentiating -6x in the first derivative gives -6, so the second derivative is 12x^2 - 6.',
      '18 is 12x - 6 at x = 2, using x instead of x^2; the derivative of 4x^3 is 12x^2, which is 48 at x = 2, before subtracting 6.',
    ],
    'calculate',
    () => 12 * 4 - 6 === 42 && approx(deriv((x) => 4 * x ** 3 - 6 * x, 2), 42, 1e-5)
  ),
  item(3, '3.6', 'MP2', 'analytical',
    'If y = e^(-2x), which expression equals the third derivative of y?',
    '-8e^(-2x)',
    ['8e^(-2x)', '-6e^(-2x)', '-2e^(-2x)'],
    'Each differentiation multiplies by the inner derivative -2, so the third derivative is (-2)^3 e^(-2x) = -8e^(-2x); the sign stays negative because three negative factors multiply.',
    [
      'Each derivative multiplies by -2, so three derivatives multiply by (-2)^3 = -8; an odd number of negative factors leaves the result negative.',
      '-6 adds three factors of -2; the chain rule multiplies them, giving (-2)(-2)(-2) = -8 for the third derivative.',
      '-2e^(-2x) is only the first derivative; the second and third derivatives each multiply by another -2, giving (-2)^3 e^(-2x).',
    ],
    'calculate',
    () => (-2) ** 3 === -8 && approx(deriv((x) => 4 * Math.exp(-2 * x), 0.3), -8 * Math.exp(-0.6), 1e-5)
  ),

  // === UNIT 4: CONTEXTUAL APPLICATIONS OF DIFFERENTIATION ===
  item(4, '4.1', 'MP4', 'verbal',
    "The volume V(t) of water in a tank, in liters, satisfies V'(10) = -3, where t is measured in minutes. Which interpretation is correct?",
    'At t = 10 min, volume is falling at 3 liters per minute',
    ['At t = 10 min, the tank holds -3 liters of water', 'Over the first 10 min, the volume fell by 3 liters', 'At t = 10 min, volume is rising at 3 liters per minute'],
    "V'(10) is an instantaneous rate of change with units of liters per minute; its negative sign means that at the moment t = 10 minutes the water volume is decreasing at 3 liters per minute.",
    [
      "V'(10) is a rate in liters per minute, not an amount of water; it says how fast the volume changes at t = 10, and a tank cannot hold a negative volume.",
      'A derivative at one instant describes the rate at t = 10 only; the total change over the first 10 minutes would come from integrating V\' from 0 to 10.',
      'The size 3 liters per minute is right, but V\'(10) = -3 is negative, which means the volume is decreasing at that moment, not increasing.',
    ],
    'interpret'
  ),
  item(4, '4.1', 'MP4', 'analytical',
    'A population is modeled by P(t) = 200e^(0.05t), with t in years. What is the rate of change of P at t = 0?',
    '10 organisms per year',
    ['200 organisms per year', '0.05 organisms per year', '210 organisms per year'],
    "Differentiating gives P'(t) = 200(0.05)e^(0.05t) = 10e^(0.05t), so at t = 0 the population grows at 10e^0 = 10 organisms per year.",
    [
      '200 is P(0), the starting population, an amount; the rate of change is the derivative P\'(t) = 200(0.05)e^(0.05t), evaluated at t = 0.',
      '0.05 is the relative growth rate, a fraction of the population per year; the actual rate is 0.05 times the population, so it must be multiplied by P(0) = 200.',
      '210 adds the rate 10 to the population 200, mixing an amount with a rate; P\'(0) is the rate alone, measured in organisms per year.',
    ],
    'calculate',
    () => approx(deriv((t) => 200 * Math.exp(0.05 * t), 0), 10, 1e-6)
  ),
  item(4, '4.2', 'MP4', 'analytical',
    'A particle has position s(t) = t^3 - 6t^2 + 9t meters for t >= 0 seconds. At what times is the particle at rest?',
    't = 1 s and t = 3 s',
    ['t = 0 s and t = 3 s', 't = 2 s only', 't = 3 s only'],
    'The particle is at rest when velocity is zero; v(t) = 3t^2 - 12t + 9 = 3(t - 1)(t - 3), which equals zero at t = 1 second and t = 3 seconds.',
    [
      'At t = 0 the velocity v(0) = 9 m/s, so the particle is moving even though s(0) = 0; rest means v(t) = 3t^2 - 12t + 9 = 0.',
      't = 2 is where the acceleration 6t - 12 is zero; the particle is at rest where velocity is zero, and v(2) = 12 - 24 + 9 = -3.',
      't = 3 is one rest time, but v(t) = 3(t - 1)(t - 3) is also zero at t = 1, so a complete answer must include both times.',
    ],
    'calculate',
    () => {
      const v = (t) => 3 * t * t - 12 * t + 9;
      return v(1) === 0 && v(3) === 0 && v(0) === 9 && v(2) !== 0;
    }
  ),
  item(4, '4.2', 'MP3', 'analytical',
    'A particle moves with velocity v(t) = 3t^2 - 12t + 9 m/s. At t = 2.5 s, is the particle speeding up or slowing down?',
    'Slowing down, since v and a have opposite signs',
    ['Speeding up, since acceleration is positive', 'Speeding up, since v and a have the same sign', 'Slowing down, since velocity is decreasing'],
    'At t = 2.5, v = 18.75 - 30 + 9 = -2.25 m/s and a = 6(2.5) - 12 = 3 m/s^2; because velocity and acceleration have opposite signs, the speed is decreasing.',
    [
      'Positive acceleration speeds a particle up only if it is moving in the positive direction; here v(2.5) = -2.25 is negative, so the speed shrinks.',
      'The signs differ: v(2.5) = 18.75 - 30 + 9 = -2.25 is negative while a(2.5) = 6(2.5) - 12 = 3 is positive, which means slowing down.',
      'The conclusion is right but the reason is not: a(2.5) = 3 is positive, so velocity is increasing; speed falls because velocity is negative and moving toward 0.',
    ],
    'justify',
    () => {
      const v = 3 * 2.5 ** 2 - 12 * 2.5 + 9;
      const a = 6 * 2.5 - 12;
      return approx(v, -2.25) && a === 3 && v * a < 0;
    }
  ),
  item(4, '4.5', 'MP4', 'analytical',
    "A circle's radius increases at 2 cm per second. How fast is the circle's area increasing at the instant the radius is 5 cm?",
    '20pi cm^2/s',
    ['10pi cm^2/s', '25pi cm^2/s', '4pi cm^2/s'],
    'Differentiate A = pi r^2 with respect to time: dA/dt = 2pi r(dr/dt) = 2pi(5)(2) = 20pi square centimeters per second at the instant r = 5 cm.',
    [
      '10pi is dA/dr = 2 pi r at r = 5, the rate per centimeter of radius; the chain rule multiplies by dr/dt = 2 cm/s to get the rate per second.',
      '25pi is the area pi r^2 at r = 5, an amount in square centimeters, not a rate; the rate is dA/dt = 2 pi r (dr/dt).',
      '4pi uses r = 1 in 2 pi r (dr/dt); the rate is needed at the instant the radius is 5 cm, so r = 5 must be substituted.',
    ],
    'calculate',
    () => approx(2 * Math.PI * 5 * 2, 20 * Math.PI)
  ),
  item(4, '4.5', 'MP4', 'analytical',
    'A 25-ft ladder leans against a wall, and its base slides away from the wall at 3 ft/s. How fast is the top sliding down the wall when the base is 7 ft from the wall?',
    '7/8 ft/s',
    ['72/7 ft/s', '3 ft/s', '7/24 ft/s'],
    'With x^2 + y^2 = 625, x = 7 gives y = 24; differentiating gives 2x(dx/dt) + 2y(dy/dt) = 0, so dy/dt = -(7)(3)/24 = -7/8, meaning the top slides down at 7/8 ft/s.',
    [
      '72/7 inverts the ratio, computing (24/7)(3); solving x(dx/dt) + y(dy/dt) = 0 for dy/dt gives -(x/y)(dx/dt), so the base distance 7 goes on top and the height 24 below.',
      "3 ft/s is the base's speed; differentiating x^2 + y^2 = 625 gives x x' + y y' = 0, so the top's speed depends on x = 7 and y = 24 at that moment.",
      '7/24 is x/y without the base\'s speed; solving x x\' + y y\' = 0 gives y\' = -(x/y)(dx/dt), so it must be multiplied by 3 ft/s.',
    ],
    'calculate',
    () => Math.sqrt(625 - 49) === 24 && approx(-(7 * 3) / 24, -7 / 8) && approx((24 / 7) * 3, 72 / 7)
  ),
  item(4, '4.6', 'MP1', 'analytical',
    'Use the tangent line to f(x) = sqrt(x) at x = 16 to approximate sqrt(16.4).',
    '4.05',
    ['4.1', '4.4', '6.05'],
    "f(16) = 4 and f'(x) = 1/(2sqrt(x)) gives f'(16) = 1/8, so L(x) = 4 + (1/8)(x - 16) and L(16.4) = 4 + 0.05 = 4.05, close to the true value.",
    [
      '4.1 uses slope 1/sqrt(16) = 1/4, leaving the 2 out of the derivative; the derivative of x^(1/2) is (1/2)x^(-1/2), so the slope at x = 16 is 1/(2 times 4) = 1/8.',
      '4.4 adds the full input change 0.4 without multiplying it by the slope 1/8; the tangent line rises only (slope) times (change in x) above the point (16, 4).',
      '6.05 multiplies the slope by x = 16.4 instead of by the change x - 16 = 0.4; the tangent line is L(x) = f(16) + f\'(16)(x - 16), measured from the point of tangency.',
    ],
    'approximate',
    () => approx(4 + 0.4 / 8, 4.05) && Math.abs(Math.sqrt(16.4) - 4.05) < 0.001
      && approx(4 + 0.4 / 4, 4.1) && approx(4 + 0.4, 4.4) && approx(4 + 16.4 / 8, 6.05)
  ),
  item(4, '4.6', 'MP3', 'verbal',
    "The tangent line to g at x = 2 gives the approximation g(2.1) is about 5.3. If g(2) = 5 and g''(x) > 0 near x = 2, which statement is true?",
    '5.3 underestimates the true value g(2.1)',
    ['5.3 overestimates the true value g(2.1)', '5.3 equals g(2.1) exactly', "g'(2) must be negative"],
    'When g is concave up near x = 2, its graph lies above each tangent line, so the tangent-line value 5.3 is smaller than the true g(2.1), an underestimate.',
    [
      'With g\'\' > 0 the graph is concave up and lies above its tangent line, so tangent-line values come out too low, not too high.',
      'The tangent line touches g only at x = 2; at x = 2.1 the curve bends away from it, and with g\'\' > 0 it bends upward, above the line.',
      "The tangent line rises from g(2) = 5 to 5.3 over a step of 0.1, so its slope g'(2) = 0.3/0.1 = 3 is positive, not negative.",
    ],
    'justify',
    () => {
      const g = (x) => 5 + 3 * (x - 2) + (x - 2) ** 2;
      return approx((5.3 - 5) / 0.1, 3) && g(2.1) > 5.3;
    }
  ),
  item(4, '4.7', 'MP1', 'analytical',
    "Use L'Hospital's Rule to evaluate lim as x approaches 0 of sin(7x)/(3x).",
    '7/3',
    ['1', '3/7', '7'],
    "At x = 0 the quotient has the form 0/0, so L'Hospital's Rule applies: the limit equals lim 7cos(7x)/3 = 7(1)/3 = 7/3.",
    [
      '1 is the limit of sin(u)/u with the same u on top and bottom; here the arguments differ, and L\'Hospital\'s Rule gives 7cos(7x)/3, which is 7/3 at x = 0.',
      '3/7 flips the chain factors; differentiating sin(7x) gives 7cos(7x) on top, and differentiating 3x gives 3 on the bottom.',
      "7 differentiates the numerator to 7cos(7x) but leaves out the denominator's derivative; L'Hospital's Rule divides by the derivative of 3x, which is 3.",
    ],
    'calculate',
    () => approx(Math.sin(7e-6) / 3e-6, 7 / 3, 1e-6)
  ),
  item(4, '4.7', 'MP3', 'analytical',
    'Compare quadratic and exponential growth rates to evaluate the indeterminate limit as x approaches infinity of x^2/e^(x/2).',
    '0',
    ['Infinity', '8', 'Does not exist'],
    "The form is infinity/infinity; applying L'Hospital's Rule twice gives 2/[(1/4)e^(x/2)] = 8/e^(x/2), which approaches 0 because the exponential grows faster than any polynomial.",
    [
      'Although x^2 grows without bound, the exponential denominator e^(x/2) eventually dominates every polynomial, so the quotient shrinks toward zero rather than growing.',
      '8 stops after computing 2/(1/4) and drops the e^(x/2) factor that is still in the denominator; 8/e^(x/2) keeps shrinking as x grows, so 8 is not the limit.',
      'Does not exist reads the indeterminate form infinity/infinity as a missing limit; that form only means more work is needed, and L\'Hospital\'s Rule shows the quotient settles.',
    ],
    'calculate',
    () => 200 ** 2 / Math.exp(100) < 1e-30 && 2 / (1 / 4) === 8
  ),
];

const round5U5U8 = [
  // === UNIT 5: ANALYTICAL APPLICATIONS OF DIFFERENTIATION ===
  item(5, '5.1', 'MP1', 'analytical',
    'On the closed interval [0, 5], find the interior number c guaranteed by the Mean Value Theorem for the parabola f(x) = x^2 - 4x.',
    'c = 5/2',
    ['c = 2.0', 'c = 1.0', 'c = 5.0'],
    "The average rate of change is [f(5) - f(0)]/(5 - 0) = (5 - 0)/5 = 1; setting f'(c) = 2c - 4 equal to 1 gives c = 5/2, which lies inside (0, 5).",
    [
      "c = 2 solves f'(c) = 2c - 4 = 0, a horizontal tangent; MVT needs f'(c) to equal the average slope (f(5) - f(0))/5 = 1, which gives 2c - 4 = 1.",
      '1 is the average slope itself, not the input; MVT asks for the c where f\'(c) = 2c - 4 equals that average slope of 1.',
      '5 is an endpoint, but MVT guarantees a point strictly inside (0, 5); also f\'(5) = 6, which does not equal the average slope 1.',
    ],
    'calculate',
    () => {
      const f = (x) => x * x - 4 * x;
      return approx((f(5) - f(0)) / 5, 1) && approx(2 * 2.5 - 4, 1);
    }
  ),
  item(5, '5.1', 'MP3', 'verbal',
    "A car's odometer reads 30 miles at 1:00 pm and 150 miles at 3:00 pm, and its position is differentiable. What does the Mean Value Theorem guarantee?",
    'Its speedometer read 60 mph at some instant',
    ['It drove exactly 60 mph the entire time', 'Its top speed was exactly 120 mph', 'It never exceeded 60 mph during the trip'],
    'The average velocity is (150 - 30)/(3 - 1) = 60 mph; because position is differentiable, the Mean Value Theorem guarantees at least one instant when the instantaneous velocity equals 60 mph.',
    [
      'MVT guarantees one instant at the average speed of 60 mph; it does not say the speed was constant, and the car could speed up and slow down.',
      '120 is the distance in miles, not a speed; MVT says nothing about the top speed, only that the speed equaled the average 60 mph at some instant.',
      'An average of 60 mph allows faster and slower stretches; MVT only promises that the speedometer read 60 mph at some instant.',
    ],
    'justify',
    () => (150 - 30) / (3 - 1) === 60
  ),
  item(5, '5.2', 'MP1', 'analytical',
    'What is the absolute maximum value of f(x) = x^3 - 3x on the closed interval [-2, 3]?',
    '18',
    ['2', '-2', '27'],
    'Compare f at the critical points x = -1 and x = 1 and at the endpoints: f(-2) = -2, f(-1) = 2, f(1) = -2, and f(3) = 18, so the absolute maximum is 18 at x = 3.',
    [
      '2 is the local maximum f(-1) = -1 + 3, but the endpoint x = 3 gives f(3) = 27 - 9 = 18, which is larger, so 2 is not the absolute maximum.',
      '-2 is the smallest value, reached at x = -2 and x = 1, so it is the absolute minimum; the question asks for the largest value.',
      '27 is only x^3 at x = 3; the function also subtracts 3x, so f(3) = 27 - 9, and that value must be compared with the others.',
    ],
    'calculate',
    () => {
      const f = (x) => x ** 3 - 3 * x;
      return Math.max(f(-2), f(-1), f(1), f(3)) === 18 && f(-1) === 2;
    }
  ),
  item(5, '5.2', 'MP3', 'analytical',
    'Which values are critical numbers of g(x) = x^(2/3)(x - 5)?',
    'x = 0 and x = 2',
    ['x = 2 only', 'x = 0 and x = 5', 'x = 5 only'],
    "Writing g(x) = x^(5/3) - 5x^(2/3) gives g'(x) = (5/3)x^(-1/3)(x - 2); g' is zero at x = 2 and undefined at x = 0, which is in the domain, so both are critical numbers.",
    [
      "x = 2 makes g'(x) = (5x - 10)/(3x^(1/3)) zero, but x = 0 is also critical: g(0) is defined while g'(0) is undefined, a cusp.",
      "x = 5 is a zero of g itself, not of g'; at x = 5 the derivative (5x - 10)/(3x^(1/3)) is nonzero, so 5 is not critical.",
      'g(5) = 0 is an x-intercept; critical numbers are where g\' is zero or undefined, which happens at x = 2 and x = 0, not at x = 5.',
    ],
    'analyze',
    () => {
      const g = (x) => Math.cbrt(x * x) * (x - 5);
      const gp = (x) => (5 / 3) * (x - 2) / Math.cbrt(x);
      return approx(deriv(g, 2), 0, 1e-5) && approx(deriv(g, 4), gp(4), 1e-5) && Math.abs(gp(5)) > 0.1;
    }
  ),
  item(5, '5.3', 'MP2', 'analytical',
    'On which interval is f(x) = x^3 - 12x decreasing?',
    '(-2, 2)',
    ['(-infinity, -2)', '(2, infinity)', '(0, 2) only'],
    "f'(x) = 3x^2 - 12 = 3(x - 2)(x + 2) is negative exactly when -2 < x < 2, so f decreases on (-2, 2) and increases on both outer intervals.",
    [
      "On (-infinity, -2), f'(x) = 3x^2 - 12 is positive, for example f'(-3) = 15, so f is increasing there, not decreasing.",
      "On (2, infinity), f'(x) = 3x^2 - 12 is positive, for example f'(3) = 15, so f is increasing there, not decreasing.",
      "f'(x) = 3x^2 - 12 is negative on all of (-2, 2), including (-2, 0), so (0, 2) is only part of the decreasing interval.",
    ],
    'analyze',
    () => {
      const fp = (x) => 3 * x * x - 12;
      return fp(-1.9) < 0 && fp(1.9) < 0 && fp(-2.1) > 0 && fp(2.1) > 0 && fp(-1) < 0;
    }
  ),
  item(5, '5.3', 'MP3', 'analytical',
    "Suppose f'(x) = (x + 1)^2 (x - 3). Where does f have a local extremum, and of what kind?",
    'A local minimum at x = 3 only',
    ['A local maximum at x = -1 only', 'A local minimum at both x = -1 and x = 3', 'A local maximum at x = 3 only'],
    "The factor (x + 1)^2 never changes sign, so f' stays negative on both sides of -1; f' changes from negative to positive at x = 3, giving only a local minimum there.",
    [
      "(x + 1)^2 is never negative, so f' has the sign of x - 3 on both sides of -1; f keeps decreasing through x = -1 and has no extremum there.",
      "The squared factor (x + 1)^2 does not change sign, so f' stays negative through x = -1; only x = 3, where x - 3 changes sign, gives an extremum.",
      "f' goes from negative to positive at x = 3, so f falls and then rises, which is a local minimum, not a maximum.",
    ],
    'justify',
    () => {
      const fp = (x) => (x + 1) ** 2 * (x - 3);
      return fp(-1.1) < 0 && fp(-0.9) < 0 && fp(2.9) < 0 && fp(3.1) > 0;
    }
  ),
  item(5, '5.6', 'MP2', 'analytical',
    'Where does f(x) = x^3 - 6x^2 + 4 have an inflection point?',
    'x = 2',
    ['x = 0', 'x = 4', 'x = 6'],
    "f''(x) = 6x - 12 is negative for x < 2 and positive for x > 2, so concavity changes from down to up at x = 2, which is therefore an inflection point.",
    [
      "x = 0 is a critical number, where f'(x) = 3x^2 - 12x is zero; an inflection point is where f''(x) = 6x - 12 changes sign.",
      "x = 4 is the other critical number of f, and f''(4) = 12 is positive there; concavity changes only where f''(x) = 6x - 12 crosses zero.",
      "6 is a coefficient in the formula, not a location; setting f''(x) = 6x - 12 equal to zero and checking the sign change gives the inflection point.",
    ],
    'analyze',
    () => {
      const fpp = (x) => 6 * x - 12;
      return fpp(1.9) < 0 && fpp(2.1) > 0 && fpp(4) === 12;
    }
  ),
  item(5, '5.6', 'MP3', 'analytical',
    'For g(x) = x^4 - 4x^3, what does the second derivative test show at the critical number x = 3?',
    "A local minimum, since g''(3) = 36 > 0",
    ["A local maximum, since g''(3) = 36 > 0", "No conclusion, since g''(3) = 0", "An inflection point, since g'(3) = 0"],
    "g'(x) = 4x^2(x - 3) is zero at x = 3, and g''(x) = 12x^2 - 24x gives g''(3) = 108 - 72 = 36 > 0, so the graph is concave up there and g has a local minimum.",
    [
      'A positive second derivative means concave up, so the graph cups upward at the critical point, which makes it a local minimum, not a maximum.',
      "g''(x) = 12x^2 - 24x gives g''(3) = 108 - 72 = 36, not 0, so the second derivative test does reach a conclusion here.",
      "g'(3) = 0 marks a critical point, not an inflection point; inflection needs g'' to change sign, and g''(3) = 36 is positive.",
    ],
    'justify',
    () => 4 * 9 * (3 - 3) === 0 && 12 * 9 - 24 * 3 === 36
  ),
  item(5, '5.9', 'MP4', 'analytical',
    'A rectangle has a perimeter of 60 meters. Which dimensions maximize its area?',
    '15 m by 15 m',
    ['10 m by 20 m', '12 m by 18 m', '30 m by 30 m'],
    "With perimeter 60, the sides are x and 30 - x, so A(x) = 30x - x^2; A'(x) = 30 - 2x = 0 gives x = 15, and A''(x) = -2 < 0 confirms a maximum area of 225 square meters.",
    [
      '10 by 20 uses the full 60 m perimeter but has area 200 square meters; with sides x and 30 - x, area x(30 - x) is largest at x = 15.',
      '12 by 18 meets the perimeter but has area 216 square meters, below the maximum; area x(30 - x) peaks where its derivative 30 - 2x is zero.',
      '30 by 30 has perimeter 120 m, twice the allowed 60 m; with the constraint, the two side lengths must add to 30, not 60.',
    ],
    'optimize',
    () => {
      const A = (x) => x * (30 - x);
      return A(15) === 225 && A(15) > A(14.9) && A(15) > A(15.1) && A(10) === 200 && A(12) === 216;
    }
  ),
  item(5, '5.9', 'MP4', 'analytical',
    'An open box is made from a 12-inch square sheet by cutting equal squares of side x from each corner and folding up the sides. Which x maximizes the volume?',
    'x = 2 in',
    ['x = 6 in', 'x = 3 in', 'x = 4 in'],
    "V(x) = x(12 - 2x)^2 has V'(x) = (12 - 2x)(12 - 6x), which is zero at x = 2 and x = 6; x = 6 gives zero volume, so x = 2 inches maximizes V at 128 cubic inches.",
    [
      'x = 6 makes the base side 12 - 2(6) = 0, so the box has zero volume; the maximum lies strictly between x = 0 and x = 6.',
      'x = 3 gives V = 3(12 - 6)^2 = 108 cubic inches, less than V(2) = 2(8)^2 = 128; the maximum is where V\'(x) = 0 inside (0, 6).',
      'x = 4 gives V = 4(12 - 8)^2 = 64 cubic inches, far below V(2) = 128; setting V\'(x) = (12 - 2x)(12 - 6x) = 0 gives the maximizing cut.',
    ],
    'optimize',
    () => {
      const V = (x) => x * (12 - 2 * x) ** 2;
      return V(2) === 128 && V(2) > V(1.9) && V(2) > V(2.1) && V(3) === 108 && V(4) === 64 && V(6) === 0;
    }
  ),

  // === UNIT 6: INTEGRATION AND ACCUMULATION OF CHANGE ===
  item(6, '6.1', 'MP4', 'verbal',
    'Water flows into a tank at a constant rate of 4 liters per minute for 15 minutes. How much water enters the tank?',
    '60 liters',
    ['19 liters', '4 liters', '3.75 liters'],
    'For a constant rate, accumulated change equals rate times elapsed time, which is the area of a rectangle under the rate graph: 4 liters per minute times 15 minutes equals 60 liters.',
    [
      '19 adds the rate and the time; amount equals rate times time, so 4 liters per minute for 15 minutes gives 4 times 15 liters.',
      '4 liters is the amount entering in one minute; over 15 minutes at that constant rate the total is 15 times as much.',
      '3.75 divides 15 by 4, which gives minutes per liter, not liters; the total is the rate times the time, 4 times 15.',
    ],
    'interpret',
    () => 4 * 15 === 60
  ),
  item(6, '6.1', 'MP4', 'analytical',
    'A flow rate r(t), in gallons per hour, equals 2 for 0 <= t < 3 and equals 5 for 3 <= t <= 7. How many gallons accumulate from t = 0 to t = 7?',
    '26 gallons',
    ['35 gallons', '14 gallons', '7 gallons'],
    'Accumulation is the area under the rate graph: 2 gallons per hour for 3 hours gives 6 gallons, and 5 gallons per hour for 4 hours gives 20 gallons, for a total of 26 gallons.',
    [
      '35 multiplies the larger rate 5 by the full 7 hours, ignoring the lower rate during the first 3 hours.',
      '14 is 2 times 7, using the first rate for all 7 hours; after t = 3 the rate is 5, so the total is 2(3) for the first part plus 5(4) for the second.',
      '7 adds the two rates 2 + 5, ignoring time; each rate must be multiplied by how long it lasts, 3 hours at 2 and 4 hours at 5.',
    ],
    'calculate',
    () => 2 * 3 + 5 * 4 === 26
  ),
  item(6, '6.2', 'MP2', 'analytical',
    'Use a left Riemann sum with 4 equal subintervals to approximate the integral of x^2 from 0 to 4.',
    '14',
    ['30', '21', '22'],
    'With width 1, the left endpoints are 0, 1, 2, and 3, so the sum is 1(0^2 + 1^2 + 2^2 + 3^2) = 0 + 1 + 4 + 9 = 14, an underestimate because x^2 increases on [0, 4].',
    [
      '30 uses the right endpoints 1, 2, 3 and 4, giving 1 + 4 + 9 + 16; a left sum uses the left endpoints 0, 1, 2 and 3, each times the width 1.',
      '21 uses the midpoints 0.5, 1.5, 2.5 and 3.5; a left Riemann sum evaluates x^2 at the left endpoints 0, 1, 2 and 3.',
      '22 averages the left sum 14 and the right sum 30, which is the trapezoidal approximation; the left sum uses only the left endpoints.',
    ],
    'approximate',
    () => {
      const f = (x) => x * x;
      const left = [0, 1, 2, 3].reduce((s, x) => s + f(x), 0);
      const right = [1, 2, 3, 4].reduce((s, x) => s + f(x), 0);
      const mid = [0.5, 1.5, 2.5, 3.5].reduce((s, x) => s + f(x), 0);
      return left === 14 && right === 30 && mid === 21 && (left + right) / 2 === 22;
    }
  ),
  item(6, '6.2', 'MP2', 'tabular',
    'A table gives v(0) = 4, v(2) = 7, v(5) = 9, and v(9) = 5 in meters per second. Using a trapezoidal sum on these uneven subintervals, approximate the integral of v(t) from 0 to 9.',
    '63 meters',
    ['65 meters', '61 meters', '25 meters'],
    'Each trapezoid uses width times the average of its endpoint values: 2(4 + 7)/2 + 3(7 + 9)/2 + 4(9 + 5)/2 = 11 + 24 + 28 = 63 meters of displacement.',
    [
      '65 is the left Riemann sum, 2(4) + 3(7) + 4(9); the trapezoidal sum averages both endpoint values on each subinterval before multiplying by its width.',
      '61 is the right Riemann sum, 2(7) + 3(9) + 4(5); trapezoids use the average of each pair of endpoint values, times the subinterval width.',
      '25 adds the four velocity values with no widths; each trapezoid\'s area is (width)(average of the two heights), with widths 2, 3 and 4.',
    ],
    'approximate',
    () => {
      const trap = 2 * (4 + 7) / 2 + 3 * (7 + 9) / 2 + 4 * (9 + 5) / 2;
      const left = 4 * 2 + 7 * 3 + 9 * 4;
      const right = 7 * 2 + 9 * 3 + 5 * 4;
      return trap === 63 && left === 65 && right === 61;
    }
  ),
  item(6, '6.4', 'MP1', 'analytical',
    'Let F(x) denote the accumulation integral from lower bound 2 to upper bound x of (t^2 + 1) dt. Compute F prime(3).',
    '10',
    ['22/3', '6', '5'],
    "By the Fundamental Theorem of Calculus Part 1, F'(x) equals the integrand evaluated at x, so F'(x) = x^2 + 1 and F'(3) = 9 + 1 = 10.",
    [
      '22/3 is F(3), the accumulated integral from 2 to 3; by the Fundamental Theorem the derivative F\'(x) is the integrand itself, x^2 + 1.',
      "6 differentiates the integrand to 2t at t = 3, which is F''(3); the first derivative F'(x) is just the integrand x^2 + 1 at x = 3.",
      '5 evaluates the integrand at the fixed lower limit 2; F\'(x) is the integrand at the variable upper limit, so it is 3^2 + 1 at x = 3.',
    ],
    'calculate',
    () => {
      const F = (x) => simpson((t) => t * t + 1, 2, x);
      return approx(deriv(F, 3, 1e-4), 10, 1e-4) && approx(F(3), 22 / 3, 1e-8);
    }
  ),
  item(6, '6.4', 'MP1', 'analytical',
    'An accumulation function G(x) integrates cos(t) dt from 0 to the variable upper limit x^2. Differentiate G(x) with respect to x.',
    '2x cos(x^2)',
    ['cos(x^2)', '2x sin(x^2)', 'cos(2x)'],
    "By FTC Part 1 with the chain rule, G'(x) equals cos(x^2) times the derivative of the upper limit x^2, giving G'(x) = 2x cos(x^2); equivalently, G(x) = sin(x^2).",
    [
      'cos(x^2) applies the Fundamental Theorem but stops early; because the upper limit is x^2, the chain rule multiplies by its derivative 2x.',
      "This uses the antiderivative sin(t) instead of the integrand cos(t); the Fundamental Theorem plugs the upper limit into the integrand itself, then multiplies by 2x.",
      'cos(2x) substitutes the derivative of the limit into the integrand; the integrand is evaluated at the limit x^2, and 2x multiplies outside as the chain factor.',
    ],
    'calculate',
    () => approx(deriv((x) => Math.sin(x * x), 0.8), 2 * 0.8 * Math.cos(0.64), 1e-6)
  ),
  item(6, '6.6', 'MP1', 'analytical',
    'Given that the definite integral of f over [1, 5] equals 8 and over the left subinterval [1, 3] equals 3, find the integral over [3, 5].',
    '5',
    ['11', '-5', '4'],
    'Integrals over adjacent intervals add, so the integral from 1 to 3 plus the integral from 3 to 5 equals the integral from 1 to 5; therefore the missing piece is 8 - 3 = 5.',
    [
      '11 adds the two integrals, but [1, 3] is already part of [1, 5]; by additivity the [3, 5] piece is the whole minus the left part, 8 - 3.',
      '-5 is 3 - 8, the subtraction reversed; additivity gives integral over [1, 3] plus integral over [3, 5] = 8, so the unknown piece is 8 - 3.',
      '4 splits the total 8 evenly because [1, 3] and [3, 5] are both 2 units wide; that would hold only for a constant f, and the given left piece is 3, so the right piece is what remains.',
    ],
    'calculate',
    () => 8 - 3 === 5 && 8 / 2 === 4
  ),
  item(6, '6.6', 'MP1', 'analytical',
    'Suppose the definite integral of g(x) over [0, 4] equals 6. Reversing the integration bounds, evaluate the integral from 4 down to 0 of [3g(x) - 2] dx.',
    '-10',
    ['10', '-16', '16'],
    'First, the integral from 0 to 4 of [3g(x) - 2] is 3(6) - 2(4) = 18 - 8 = 10; reversing the limits of integration changes the sign, so the integral from 4 to 0 equals -10.',
    [
      '10 is the integral from 0 to 4, 3(6) - 2(4) = 18 - 8; integrating from 4 down to 0 reverses the limits, which changes the sign.',
      '-16 integrates the constant -2 as just -2; over an interval of width 4 it contributes -2(4) = -8, so the 0-to-4 value is 18 - 8 before reversing.',
      '16 is 18 - 2, which misses the width on the constant and ignores the reversed limits; the 0-to-4 integral is 18 - 8, and reversing negates it.',
    ],
    'calculate',
    () => -(3 * 6 - 2 * 4) === -10 && -(3 * 6 - 2) === -16
  ),
  item(6, '6.8', 'MP1', 'analytical',
    'Which expression gives all antiderivatives of f(x) = 6x^2 - 4/x?',
    '2x^3 - 4ln|x| + C',
    ['2x^3 + 4/x^2 + C', '12x + 4/x^2 + C', '3x^3 - 4ln|x| + C'],
    'Antidifferentiate term by term: 6x^2 integrates to 2x^3 and -4/x integrates to -4ln|x|, so every antiderivative has the form 2x^3 - 4ln|x| + C.',
    [
      '4/x^2 comes from differentiating -4/x, not antidifferentiating it; the antiderivative of 1/x is ln|x|, so -4/x integrates to -4ln|x|.',
      "This differentiates both terms, giving f'(x) plus a constant; antiderivatives raise exponents, so 6x^2 becomes 2x^3 and -4/x becomes -4ln|x|.",
      '3x^3 divides the coefficient 6 by the old exponent 2; antidifferentiating raises the power first and divides by the new exponent 3, giving 6x^3/3 = 2x^3.',
    ],
    'calculate',
    () => approx(deriv((x) => 2 * x ** 3 - 4 * Math.log(Math.abs(x)), 2), 6 * 4 - 4 / 2, 1e-5)
  ),
  item(6, '6.8', 'MP1', 'analytical',
    'Use u-substitution with matching transformed limits to evaluate the definite integral from 0 to 1 of 2x(x^2 + 1)^3 dx.',
    '15/4',
    ['4', '15/2', '1/4'],
    'Let u = x^2 + 1, so du = 2x dx and the limits become u = 1 to u = 2; the integral becomes the integral of u^3 du from 1 to 2, which equals (16 - 1)/4 = 15/4.',
    [
      '4 is u^4/4 at the upper limit u = 2 only; with u = x^2 + 1 the lower limit becomes u = 1, and its value 1/4 must be subtracted.',
      '15/2 is twice the correct value: it keeps the factor 2 from 2x even after 2x dx has become du, so the 2 is counted twice; the result is (2^4 - 1^4)/4.',
      '1/4 keeps the x-limits 0 and 1 after switching to u; with u = x^2 + 1 the limits become u = 1 and u = 2, giving (16 - 1)/4.',
    ],
    'calculate',
    () => approx(simpson((x) => 2 * x * (x * x + 1) ** 3, 0, 1), 15 / 4, 1e-9)
  ),

  // === UNIT 7: DIFFERENTIAL EQUATIONS ===
  item(7, '7.1', 'MP4', 'verbal',
    'The rate of change of a quantity Q with respect to time is proportional to the square root of Q. Which differential equation models this?',
    'dQ/dt = k sqrt(Q)',
    ['dQ/dt = kQ^2', 'Q = k sqrt(t)', 'dQ/dt = sqrt(kt)'],
    'Proportional means equal to a constant times, so the rate dQ/dt equals k times sqrt(Q); the rate depends on the current amount Q rather than directly on the time t.',
    [
      'kQ^2 makes the rate proportional to the square of Q; proportional to the square root means the rate is a constant times sqrt(Q).',
      'This gives Q itself as a function of time, not a rate; the statement describes dQ/dt, and it ties that rate to the current amount Q.',
      'sqrt(kt) makes the rate depend on time t; the statement says the rate depends on the amount Q, so Q must appear on the right side.',
    ],
    'model'
  ),
  item(7, '7.1', 'MP4', 'verbal',
    "By Newton's law of cooling, a drink's temperature T changes at a rate proportional to the difference between T and a 70-degree room. Which model fits a drink that starts at 40 degrees?",
    'dT/dt = k(T - 70) with k < 0, T(0) = 40',
    ['dT/dt = k(T - 70) with k > 0, T(0) = 40', 'dT/dt = kT with k < 0, T(0) = 70', 'dT/dt = k(T - 40) with k < 0, T(0) = 70'],
    'The rate depends on the difference T - 70, and the drink warms toward 70, so dT/dt must be positive while T < 70; that requires k < 0 because T - 70 is negative, with initial condition T(0) = 40.',
    [
      'With k > 0 and T below 70, dT/dt would be negative, so the drink would get colder and move away from the room temperature instead of warming toward it.',
      'kT ignores the room temperature, so T would decay toward 0 degrees; the law uses the difference T - 70, and the drink starts at 40, not 70.',
      'This swaps the numbers: 70 is the room temperature the drink approaches, so it belongs in T - 70, while 40 is the starting value T(0).',
    ],
    'model',
    () => -0.1 * (40 - 70) > 0 && 0.1 * (40 - 70) < 0
  ),
  item(7, '7.2', 'MP3', 'analytical',
    'Which function is a solution of the differential equation dy/dx = 3y?',
    'y = 5e^(3x)',
    ['y = 3e^(5x)', 'y = e^(3x) + 5', 'y = 3x^2'],
    'For y = 5e^(3x), dy/dx = 15e^(3x), which equals 3(5e^(3x)) = 3y for every x, so the function satisfies the differential equation identically.',
    [
      'y = 3e^(5x) has derivative 15e^(5x) = 5y, so it solves dy/dx = 5y; for dy/dx = 3y the exponent\'s coefficient must be 3.',
      'The added 5 breaks proportionality: dy/dx = 3e^(3x), but 3y = 3e^(3x) + 15, so the two sides differ by 15 everywhere.',
      'y = 3x^2 gives dy/dx = 6x, while 3y = 9x^2; a function proportional to its own derivative must be exponential, not a power of x.',
    ],
    'verify',
    () => {
      const y = (x) => 5 * Math.exp(3 * x);
      return approx(deriv(y, 0.3), 3 * y(0.3), 1e-5) && !approx(deriv((x) => Math.exp(3 * x) + 5, 0.3), 3 * (Math.exp(0.9) + 5), 1e-3);
    }
  ),
  item(7, '7.2', 'MP3', 'analytical',
    "For which positive value of k is y = e^(kx) a solution of y'' - y' - 6y = 0?",
    'k = 3',
    ['k = 2', 'k = 6', 'k = 1'],
    'Substituting y = e^(kx) gives (k^2 - k - 6)e^(kx) = 0, so k^2 - k - 6 = (k - 3)(k + 2) = 0; the positive root is k = 3.',
    [
      'k = 2 gives 4 - 2 - 6 = -4, not 0; the characteristic equation k^2 - k - 6 = (k - 3)(k + 2) = 0 has roots 3 and -2, not 2.',
      'k = 6 gives 36 - 6 - 6 = 24, not 0; substituting y = e^(kx) leads to k^2 - k - 6 = 0, which factors as (k - 3)(k + 2).',
      'k = 1 gives 1 - 1 - 6 = -6, not 0; the value must solve k^2 - k - 6 = 0, which factors as (k - 3)(k + 2) = 0.',
    ],
    'verify',
    () => 9 - 3 - 6 === 0 && 4 - 2 - 6 !== 0 && 36 - 6 - 6 !== 0 && 1 - 1 - 6 !== 0
  ),
  item(7, '7.4', 'MP2', 'graphical-text',
    'In the slope field for dy/dx = x - y, what is the slope of the segment drawn at the point (3, 1)?',
    '2',
    ['-2', '4', '3'],
    'A slope field segment at (x, y) has slope given by the differential equation evaluated at that point, so at (3, 1) the slope is dy/dx = 3 - 1 = 2.',
    [
      '-2 is y - x = 1 - 3, the subtraction done in the wrong order; the differential equation gives the slope as x - y, which at the point (3, 1) is 3 - 1.',
      '4 adds the coordinates, 3 + 1; the differential equation subtracts y from x, so the slope at (3, 1) is 3 - 1.',
      '3 uses only the x-coordinate; the slope x - y also depends on y, so at (3, 1) the value 1 is subtracted from 3.',
    ],
    'calculate',
    () => 3 - 1 === 2
  ),
  item(7, '7.4', 'MP2', 'graphical-text',
    'For the differential equation dy/dx = y(4 - y), where are the slope field segments horizontal?',
    'Along the lines y = 0 and y = 4',
    ['Along the vertical line x = 4 only', 'Along the lines y = 2 and y = -2', 'Along the diagonal line y = x'],
    'Segments are horizontal where dy/dx = 0; since y(4 - y) = 0 exactly when y = 0 or y = 4, every point on those two horizontal lines has slope zero regardless of x.',
    [
      'The slope y(4 - y) depends only on y, so fixing x = 4 does not make it zero; segments are horizontal where y(4 - y) = 0.',
      'At y = 2 the slope is 2(2) = 4, the largest value, and at y = -2 it is -2(6) = -12; horizontal segments need y(4 - y) = 0.',
      'On y = x the slope is x(4 - x), zero only at the two points (0, 0) and (4, 4); a whole line of zeros needs y(4 - y) = 0 for every x.',
    ],
    'analyze',
    () => {
      const s = (y) => y * (4 - y);
      return s(0) === 0 && s(4) === 0 && s(2) === 4 && s(-2) === -12;
    }
  ),
  item(7, '7.6', 'MP1', 'analytical',
    'Solve dy/dx = 2xy with the initial condition y(0) = 3.',
    'y = 3e^(x^2)',
    ['y = e^(x^2) + 2', 'y = 3e^(2x)', 'y = 3x^2 + 3'],
    'Separating gives (1/y) dy = 2x dx, so ln|y| = x^2 + C and y = Ae^(x^2); the condition y(0) = 3 gives A = 3, so y = 3e^(x^2).',
    [
      'This meets y(0) = 3, but its derivative 2x e^(x^2) is not 2xy = 2x(e^(x^2) + 2); the constant must multiply the exponential, not be added.',
      '3e^(2x) integrates 2x as 2x; separating gives dy/y = 2x dx, and the antiderivative of 2x is x^2, so the exponent must be x^2.',
      'Its derivative is 6x, not 2xy = 2x(3x^2 + 3); the equation needs separation, dy/y = 2x dx, because y appears on the right side.',
    ],
    'calculate',
    () => {
      const y = (x) => 3 * Math.exp(x * x);
      return y(0) === 3 && approx(deriv(y, 0.5), 2 * 0.5 * y(0.5), 1e-5);
    }
  ),
  item(7, '7.6', 'MP1', 'analytical',
    'Solve dy/dx = y^2 cos x with y(0) = 1, for x near 0.',
    'y = 1/(1 - sin x)',
    ['y = 1/(1 + sin x)', 'y = 1 - sin x', 'y = e^(sin x)'],
    'Separate as y^(-2) dy = cos x dx to get -1/y = sin x + C; y(0) = 1 gives C = -1, so -1/y = sin x - 1 and y = 1/(1 - sin x).',
    [
      'This loses a sign: integrating y^(-2) gives -1/y, so -1/y = sin x + C with C = -1, and solving gives y = 1/(1 - sin x).',
      '1 - sin x is the reciprocal of the solution; from 1/y = 1 - sin x you must still flip both sides to get y = 1/(1 - sin x).',
      'e^(sin x) solves dy/dx = y cos x, with y to the first power; with y^2 the separation gives -1/y, which leads to a reciprocal, not an exponential.',
    ],
    'calculate',
    () => {
      const y = (x) => 1 / (1 - Math.sin(x));
      return y(0) === 1 && approx(deriv(y, 0.3), y(0.3) ** 2 * Math.cos(0.3), 1e-5);
    }
  ),
  item(7, '7.8', 'MP4', 'analytical',
    'A bacteria culture grows according to dP/dt = 0.4P with P(0) = 500, where t is in hours. What is P(5)?',
    '500e^2',
    ['500e^(0.4)', '1500', '500e^5'],
    'The solution of dP/dt = kP is P(t) = P(0)e^(kt), so P(t) = 500e^(0.4t) and P(5) = 500e^(0.4 * 5) = 500e^2, about 3,695 bacteria.',
    [
      '500e^(0.4) is the value at t = 1 hour; the model P(t) = 500e^(0.4t) at t = 5 has exponent 0.4(5) = 2.',
      '1500 adds 40 percent of the starting 500 each hour, which is linear growth; dP/dt = 0.4P means exponential growth, P(t) = 500e^(0.4t).',
      '500e^5 drops the growth constant; the exponent is kt = 0.4 times 5, not t alone, so the solution at t = 5 is 500e^2.',
    ],
    'calculate',
    () => approx(500 * Math.exp(0.4 * 5), 500 * Math.exp(2)) && Math.round(500 * Math.exp(2)) === 3695
  ),
  item(7, '7.8', 'MP4', 'analytical',
    'A substance decays according to dy/dt = -ky and has a half-life of 10 years. What is the value of k?',
    '(ln 2)/10',
    ['10/(ln 2)', '1/20', '-(ln 2)/10'],
    'Half-life means y(10) = (1/2)y(0), so e^(-10k) = 1/2; taking logarithms gives -10k = -ln 2, and therefore k = (ln 2)/10, about 0.0693 per year.',
    [
      '10/(ln 2) inverts the relationship; from e^(-10k) = 1/2 you get 10k = ln 2, so k is ln 2 divided by the half-life 10.',
      '1/20 assumes linear decay, losing 5 percent of the original each year; exponential decay solves e^(-10k) = 1/2, which gives k = (ln 2)/10.',
      '-(ln 2)/10 solves e^(10k) = 1/2, the growth form y = y(0)e^(kt); this model already has the minus sign in dy/dt = -ky, so y = y(0)e^(-kt) and k comes out positive.',
    ],
    'calculate',
    () => approx(Math.exp(-10 * (Math.LN2 / 10)), 0.5) && approx(Math.exp(10 * (-Math.LN2 / 10)), 0.5)
  ),

  // === UNIT 8: APPLICATIONS OF INTEGRATION ===
  item(8, '8.1', 'MP1', 'analytical',
    'Compute the mean (average) function value attained by the quadratic f(x) = 3x^2 across the closed interval [0, 2].',
    '4',
    ['8', '6', '12'],
    'The average value is 1/(b - a) times the integral, so it equals (1/2) times the integral of 3x^2 from 0 to 2, which is (1/2)(8) = 4.',
    [
      '8 is the integral of 3x^2 from 0 to 2; the average value divides that integral by the interval width 2.',
      '6 averages only the endpoint values f(0) = 0 and f(2) = 12; for a curve the average value is the integral divided by the width, not the endpoint average.',
      '12 is the largest value f(2) on the interval, not the average; the average value is (1/2) times the integral of 3x^2 from 0 to 2.',
    ],
    'calculate',
    () => approx(simpson((x) => 3 * x * x, 0, 2) / 2, 4, 1e-9)
  ),
  item(8, '8.1', 'MP1', 'analytical',
    'Divide the definite integral by interval width to determine the average value of the cosine curve 4cos x across [0, pi/2].',
    '8/pi',
    ['4/pi', '2', '4'],
    'The average value is 1/(pi/2) times the integral of 4cos x from 0 to pi/2, which is (2/pi)(4)(sin(pi/2) - sin 0) = 8/pi, about 2.55.',
    [
      '4/pi divides the integral 4 by pi; the interval [0, pi/2] has width pi/2, and dividing by pi/2 means multiplying by 2/pi.',
      '2 averages the endpoint values 4 and 0; the average of a curve is the integral of 4cos x over [0, pi/2] divided by the width pi/2.',
      '4 is the integral of 4cos x from 0 to pi/2, which equals 4sin(pi/2) - 4sin(0); the average divides it by the width pi/2.',
    ],
    'calculate',
    () => approx(simpson((x) => 4 * Math.cos(x), 0, Math.PI / 2) / (Math.PI / 2), 8 / Math.PI, 1e-9)
  ),
  item(8, '8.2', 'MP4', 'analytical',
    'A particle has velocity v(t) = 2t - 4 m/s and position x(0) = 3 m. What is its position at t = 5 s?',
    '8 m',
    ['5 m', '6 m', '13 m'],
    'Position equals the initial position plus displacement: x(5) = 3 + integral of (2t - 4) from 0 to 5 = 3 + (25 - 20) = 8 meters.',
    [
      '5 is the displacement, the integral of 2t - 4 from 0 to 5; the position adds that change to the starting position x(0) = 3.',
      '6 is v(5) = 2(5) - 4, a velocity in meters per second; position comes from adding the integral of v from 0 to 5 to x(0) = 3.',
      '13 is the total distance, counting the 4 meters of backward motion on [0, 2] as positive; position uses signed displacement added to x(0) = 3.',
    ],
    'calculate',
    () => {
      const disp = simpson((t) => 2 * t - 4, 0, 5);
      const dist = simpson((t) => Math.abs(2 * t - 4), 0, 2) + simpson((t) => Math.abs(2 * t - 4), 2, 5);
      return approx(3 + disp, 8, 1e-9) && approx(dist, 13, 1e-9);
    }
  ),
  item(8, '8.2', 'MP4', 'analytical',
    'A particle moves with velocity v(t) = t^2 - 4t + 3 m/s on [0, 3]. What total distance does it travel?',
    '8/3 m',
    ['0 m', '4/3 m', '3 m'],
    'v(t) = (t - 1)(t - 3) is positive on (0, 1) and negative on (1, 3); the distances are 4/3 and |-4/3| = 4/3, so the total distance is 8/3 meters even though displacement is 0.',
    [
      '0 is the net displacement, where the forward 4/3 m on [0, 1] cancels the backward 4/3 m on [1, 3]; distance adds both legs as positive.',
      '4/3 counts only one leg; the particle moves forward 4/3 m on [0, 1] and back 4/3 m on [1, 3], since v = (t - 1)(t - 3) changes sign at t = 1.',
      '3 is the length of the time interval in seconds; distance comes from integrating |v(t)|, which means adding the forward and backward legs.',
    ],
    'calculate',
    () => {
      const v = (t) => t * t - 4 * t + 3;
      const dist = simpson((t) => Math.abs(v(t)), 0, 1) + simpson((t) => Math.abs(v(t)), 1, 3);
      return approx(dist, 8 / 3, 1e-9) && approx(simpson(v, 0, 3), 0, 1e-9);
    }
  ),
  item(8, '8.4', 'MP1', 'analytical',
    'Find the exact positive planar area trapped between the straight line y = 2x and the upward parabola y = x^2.',
    '4/3',
    ['8/3', '4', '-4/3'],
    'The curves intersect where 2x = x^2, at x = 0 and x = 2; since 2x lies above x^2 there, the area is the integral of (2x - x^2) from 0 to 2, which is 4 - 8/3 = 4/3.',
    [
      '8/3 is the integral of x^2 from 0 to 2, the area under the parabola alone; the area between curves integrates top minus bottom, 2x - x^2.',
      '4 is the integral of 2x from 0 to 2, the area under the line alone; the region between the curves integrates top minus bottom, 2x - x^2, over [0, 2].',
      '-4/3 integrates x^2 - 2x, bottom minus top; on [0, 2] the line y = 2x is above the parabola, so the integrand must be 2x - x^2.',
    ],
    'calculate',
    () => approx(simpson((x) => 2 * x - x * x, 0, 2), 4 / 3, 1e-9)
  ),
  item(8, '8.4', 'MP1', 'analytical',
    'Integrating with respect to y, what is the area enclosed by x = y^2 and x = y + 2?',
    '9/2',
    ['7/6', '10/3', '3'],
    'The curves meet where y^2 = y + 2, at y = -1 and y = 2; the line lies to the right, so the area is the integral of (y + 2 - y^2) dy from -1 to 2, which equals 9/2.',
    [
      '7/6 comes from evaluating the antiderivative only at the lower limit y = -1 and ignoring the upper limit.',
      '10/3 is the antiderivative y^2/2 + 2y - y^3/3 at y = 2 only; the value at the lower limit y = -1, which is -7/6, must be subtracted.',
      '3 is the length of the y-interval from -1 to 2, not an area; the area integrates the horizontal width (y + 2) - y^2 over that interval.',
    ],
    'calculate',
    () => {
      const F = (y) => y * y / 2 + 2 * y - y ** 3 / 3;
      return approx(simpson((y) => y + 2 - y * y, -1, 2), 9 / 2, 1e-9) && approx(F(2), 10 / 3) && approx(-F(-1), 7 / 6);
    }
  ),
  item(8, '8.7', 'MP1', 'analytical',
    'A solid has as its base the region under y = sqrt(x) from x = 0 to x = 4, and its cross sections perpendicular to the x-axis are squares. What is its volume?',
    '8',
    ['16/3', '8pi', '32'],
    'Each square has side sqrt(x), so its area is x; the volume is the integral of x from 0 to 4, which equals 16/2 = 8 cubic units.',
    [
      '16/3 is the area of the base, the integral of sqrt(x) from 0 to 4; each square slice has area (sqrt(x))^2 = x, which is what gets integrated.',
      '8pi comes from revolving the region into discs; the slices here are squares with side sqrt(x), so their areas have no factor of pi.',
      '32 uses side 2sqrt(x), as if the base ran from -sqrt(x) to sqrt(x); here the base runs from y = 0 up to y = sqrt(x), so the side is sqrt(x).',
    ],
    'calculate',
    () => approx(simpson((x) => x, 0, 4), 8, 1e-9) && approx(simpson((x) => Math.sqrt(x), 0, 4, 20000), 16 / 3, 1e-3)
  ),
  item(8, '8.7', 'MP2', 'analytical',
    'A solid has as its base the region between y = 4 - x^2 and the x-axis, and its cross sections perpendicular to the x-axis are semicircles with diameters in the base. Which integral gives the volume?',
    '(pi/8) integral from -2 to 2 of (4 - x^2)^2 dx',
    ['(pi/2) integral from -2 to 2 of (4 - x^2)^2 dx', 'pi integral from -2 to 2 of (4 - x^2)^2 dx', '(pi/8) integral from 0 to 4 of (4 - x^2)^2 dx'],
    'A semicircle with diameter d has area (1/2)pi(d/2)^2 = (pi/8)d^2; the diameter is 4 - x^2 and the base spans x = -2 to x = 2, giving (pi/8) times the integral of (4 - x^2)^2.',
    [
      "pi/2 uses the diameter as if it were the radius, overstating each semicircle's area by a factor of 4.",
      'This uses pi times the diameter squared, a full disc whose radius equals the diameter; a semicircle with diameter 4 - x^2 has area (pi/8)(4 - x^2)^2.',
      'The base runs from x = -2 to x = 2, where 4 - x^2 meets the x-axis; 0 to 4 uses the height of the parabola as if it were an x-interval.',
    ],
    'represent',
    () => approx((Math.PI / 8) * simpson((x) => (4 - x * x) ** 2, -2, 2), 64 * Math.PI / 15, 1e-9)
  ),
  item(8, '8.9', 'MP1', 'analytical',
    'The region under y = x^2 from x = 0 to x = 2 is revolved about the x-axis. What is the volume of the resulting solid?',
    '32pi/5',
    ['8pi/3', '16pi/5', '32/5'],
    'Disks perpendicular to the x-axis have radius x^2, so the volume is pi times the integral of x^4 from 0 to 2, which equals pi(32/5) = 32pi/5 cubic units.',
    [
      '8pi/3 integrates pi x^2, using the radius without squaring it; a disc has area pi R^2 = pi(x^2)^2 = pi x^4, integrated from 0 to 2.',
      '16pi/5 evaluates 2^4/5 instead of 2^5/5; the antiderivative of x^4 is x^5/5, so pi times that from 0 to 2 is pi(32/5), not pi(16/5).',
      '32/5 leaves out pi; each disc has area pi R^2, so the volume is pi times the integral of x^4 from 0 to 2.',
    ],
    'calculate',
    () => approx(Math.PI * simpson((x) => x ** 4, 0, 2), 32 * Math.PI / 5, 1e-9)
  ),
  item(8, '8.9', 'MP2', 'analytical',
    'The region between y = x and y = x^2 on [0, 1] is revolved about the x-axis. Which expression gives the volume?',
    'pi integral from 0 to 1 of (x^2 - x^4) dx',
    ['pi integral from 0 to 1 of (x - x^2)^2 dx', 'pi integral from 0 to 1 of (x^4 - x^2) dx', '2pi integral from 0 to 1 of (x - x^2) dx'],
    'Washers have outer radius x and inner radius x^2 on [0, 1], so the volume is pi times the integral of (x^2 - x^4), which equals pi(1/3 - 1/5) = 2pi/15.',
    [
      'Squaring the difference is not the same as subtracting squares; a washer\'s area is pi(R^2 - r^2) = pi(x^2 - x^4), not pi(x - x^2)^2.',
      'This subtracts the outer squared radius from the inner one; on [0, 1] the line y = x is outside y = x^2, so the integrand is x^2 - x^4.',
      '2pi times the height x - x^2 is a shell-style expression missing its radius factor; revolving about the x-axis with vertical slices uses washers, pi(x^2 - x^4).',
    ],
    'represent',
    () => approx(Math.PI * simpson((x) => x * x - x ** 4, 0, 1), 2 * Math.PI / 15, 1e-9)
  ),
];

function verifyRound5Math() {
  const specs = [...round5U1U4, ...round5U5U8];
  return specs.filter((spec) => typeof spec.verify === 'function').map((spec) => ({ prompt: spec.prompt, answer: spec.answer, ok: spec.verify() === true }));
}

module.exports = { round5U1U4, round5U5U8, verifyRound5Math };
