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
      'The limit describes nearby outputs, which approach 3, so the point value g(1) = 5 is not the limit.',
      'A limit can exist even when it differs from the function value; here both sides approach 3.',
      'The number 1 is the input being approached, while the outputs near it settle around 3.',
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
      '16 squares the limit of h but omits subtracting 3 times that limit, which is 12.',
      'Both one-sided limits agree at 4, so the two-sided limit exists even though h(2) is undefined.',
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
      '2 evaluates x - 3 at x = 5 instead of x = -5, losing the sign of the input being approached.',
      '-2 evaluates x + 3 rather than x - 3, mismatching the factor that remains after canceling.',
      'The 0/0 form signals a removable factor; after canceling x + 5, the limit is the finite value -8.',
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
      '1/4 uses only sqrt(16) = 4 in the denominator, forgetting to add 4 from the conjugate factor.',
      '0 treats the indeterminate 0/0 form as zero instead of rationalizing and simplifying first.',
      '8 inverts the simplified expression, reporting sqrt(x) + 4 instead of its reciprocal.',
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
      'Both one-sided limits equal 2, so there is no jump between different left and right values.',
      'The zero in the denominator cancels with a numerator factor, so the outputs stay bounded near 2.',
      'A defined point value is not enough for continuity; f(1) must also equal the limit, which is 2.',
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
      'k = 3 adds k on the right side instead of subtracting it, solving 2k + 1 = 4 + k.',
      'k = 4/3 drops the +1 from the left piece, solving 2k = 4 - k instead of 2k + 1 = 4 - k.',
      'k = -1 makes the left limit -1 and the right value 5, so the pieces do not meet at x = 2.',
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
      '-2/5 divides the lower-degree coefficients -2 and 5 instead of the leading coefficients 6 and 3.',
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
      'IVT guarantees existence, not uniqueness; the graph could cross the value 3 more than once.',
      'Since 3 lies between -4 and 10 for a continuous function, at least one crossing must exist.',
      'Nothing forces a second crossing; a strictly decreasing h would reach 3 exactly once.',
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
      'f(0) = -5 and f(1) = -3 are both negative, so IVT gives no guarantee of a zero on (0, 1).',
      'f(2) = 5 and f(3) = 25 are both positive, so no sign change guarantees a zero on (2, 3).',
      'f(-1) = -7 and f(0) = -5 are both negative, so IVT cannot guarantee a zero on (-1, 0).',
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
      'Subtracting 3h^2 replaces f(2) with f(h); the definition subtracts the fixed value f(2) = 12.',
      'Without dividing by h, the expression approaches 0 rather than the slope of the tangent line.',
      'Using 3h^2 in place of f(2 + h) evaluates f at h instead of at 2 + h.',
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
      'At a = 0, the quotient for x^5 would be [h^5 - 0]/h, not [(1 + h)^5 - 1]/h.',
      'With f(x) = (1 + x)^5 and a = 1, the quotient would use (2 + h)^5 - 32 instead.',
      '5x^4 is the derivative of x^5, not the function whose difference quotient appears here.',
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
      'A change of formula alone does not prevent differentiability when values and slopes match.',
      'The right piece 2x - 1 has slope 2, not 1, so the one-sided slopes actually agree.',
      'Both pieces equal 1 at x = 1, so f is continuous there.',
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
      'At x = 4, x^2 - 4 = 12 is positive, so g is smooth there with slope 2x = 8.',
      'At x = sqrt(2), x^2 - 4 = -2 is negative, so g = 4 - x^2 is smooth with a defined slope.',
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
      'The derivative of 7x^(-1) is -7x^(-2); the negative exponent makes this term negative.',
      'The derivative of -5x is the constant -5, not -5x.',
      '7/x is not a constant; its derivative is -7/x^2, not 7.',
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
      '3 keeps only the derivative of x^(3/2) and drops the 1/2 contributed by 2sqrt(x).',
      '5/2 uses coefficient 1 instead of 3/2 when differentiating x^(3/2).',
      '4 treats the derivative of 2sqrt(x) as 1 at x = 4 instead of 1/sqrt(4) = 1/2.',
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
      '5 adds 3 and 2, missing that the exponential term carries a negative coefficient.',
      '-2 drops the 3cos x term, perhaps by using sin 0 = 0 in place of its derivative.',
      '-5 differentiates sin x as -cos x, giving -3 - 2 instead of 3 - 2.',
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
      'The derivative of cos x is -sin x, so the slope subtracts 1 rather than adding it.',
      'This line omits the y-coordinate ln(pi/2), so it does not pass through the point of tangency.',
      'The derivative of ln x is 1/x, which equals 2/pi at pi/2, not pi/2.',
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
      '2e keeps only 2xe^x and drops the x^2e^x term from the product rule.',
      'e keeps only x^2e^x, forgetting to differentiate the factor x^2.',
      '4e doubles the second term, treating the derivative of e^x as 2e^x.',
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
      '7/(x - 2)^2 reverses the numerator order, computing (3x + 1) - 3(x - 2) instead.',
      "3/(x - 2)^2 divides only the numerator's derivative by the squared denominator, skipping the full rule.",
      '-5/(x - 2)^2 distributes incorrectly, treating -(3x + 1) as -3x + 1.',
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
      '108 applies the outer power rule, 4(3)^3, but omits the inner derivative 4x.',
      '216 uses the inner derivative 2x instead of 4x when differentiating 2x^2 + 1.',
      '4 is the inner derivative 4x at x = 1 alone, omitting the outer factor 4(3)^3.',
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
      'cos(3x^2) differentiates the outer function but omits multiplying by the inner derivative 6x.',
      'The derivative of sin u is positive cos u; the negative sign belongs to the derivative of cos u.',
      'Differentiating sine should produce cosine; keeping sine leaves the outer function unchanged.',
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
      '-5/12 drops the negative sign of y = -12 when evaluating -x/y.',
      '12/5 inverts the slope, computing -y/x instead of -x/y.',
      '-12/5 is the slope of the radius to (5, -12), not of the tangent line.',
    ],
    'calculate',
    () => 25 + 144 === 169 && approx(-5 / -12, 5 / 12)
  ),
  item(3, '3.2', 'MP1', 'analytical',
    'Along the implicit curve defined by xy + y^3 = 10, compute the tangent slope dy/dx at the point (9, 1).',
    '-1/12',
    ['-1/9', '1/12', '-1/15'],
    'Differentiating gives y + x(dy/dx) + 3y^2(dy/dx) = 0, so dy/dx = -y/(x + 3y^2); at (9, 1) this is -1/(9 + 3) = -1/12.',
    [
      '-1/9 drops the 3y^2(dy/dx) term, which comes from differentiating y^3 implicitly.',
      '1/12 loses the negative sign when moving y to the other side of the equation.',
      '-1/3 omits the x(dy/dx) term produced by the product rule applied to xy.',
    ],
    'calculate',
    () => 9 * 1 + 1 ** 3 === 10 && approx(-1 / (9 + 3 * 1), -1 / 12)
  ),
  item(3, '3.3', 'MP1', 'analytical',
    "Let f(x) = x^3 + 2x + 1 and let g be the inverse of f. What is g'(4)?",
    '1/5',
    ['1/50', '5', '1/4'],
    "Since f(1) = 1 + 2 + 1 = 4, g(4) = 1, and the inverse derivative is g'(4) = 1/f'(g(4)) = 1/f'(1) = 1/(3 + 2) = 1/5.",
    [
      "1/50 evaluates f' at 4 instead of at g(4) = 1.",
      "5 is f'(1) itself; the inverse function's derivative is its reciprocal.",
      "1/4 takes the reciprocal of the input 4 rather than of the slope f'(1).",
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
      '1/2 uses 1/(1 + (2x)^2) and omits the chain-rule factor 2 from u = 2x.',
      '2 multiplies by the inner derivative but omits dividing by 1 + (2x)^2 = 2.',
      '2/5 evaluates 2/(1 + 4x^2) at x = 1 instead of x = 1/2.',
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
      'There is no division in the expression, so forcing a quotient-rule setup only adds steps.',
      "Differentiating factors separately and multiplying ignores the product rule's cross terms.",
      'y is given explicitly as a function of x, so implicit differentiation is unnecessary.',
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
      '2e keeps only the chain-rule term 2e^(x^2) and drops the -x^(-2)e^(x^2) term.',
      '3e adds the two terms instead of subtracting, giving e + 2e rather than -e + 2e.',
      '0 treats the two terms as canceling exactly, but their coefficients are -1 and 2.',
    ],
    'calculate',
    () => approx(deriv((x) => Math.exp(x * x) / x, 1), Math.E, 1e-5)
  ),
  item(3, '3.6', 'MP1', 'analytical',
    'Differentiate the quartic polynomial f(x) = x^4 - 3x^2 twice in succession to determine its second derivative value at x = 2.',
    '42',
    ['20', '48', '18'],
    "Differentiating twice yields first derivative f'(x) = 4x^3 - 6x and second derivative f''(x) = 12x^2 - 6, so evaluating at x = 2 gives f''(2) = 12(4) - 6 = 42.",
    [
      "20 is the first derivative f'(2) = 32 - 12, not the second derivative.",
      '48 evaluates 12x^2 but drops the constant -6 from differentiating -6x.',
      '18 evaluates 12x - 6 at x = 2, using x instead of x^2 in the first term.',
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
      '(-2)^3 equals -8, so the third derivative keeps a negative sign.',
      '-6e^(-2x) adds the chain factors (three times -2) instead of multiplying them.',
      '-2e^(-2x) is only the first derivative of e^(-2x).',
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
      "V'(10) is a rate, not an amount, so it does not report how much water is in the tank.",
      'A derivative at one instant does not give the total change over the first 10 minutes.',
      'The negative sign indicates the volume is decreasing, not increasing, at t = 10.',
    ],
    'interpret'
  ),
  item(4, '4.1', 'MP4', 'analytical',
    'A population is modeled by P(t) = 200e^(0.05t), with t in years. What is the rate of change of P at t = 0?',
    '10 organisms per year',
    ['200 organisms per year', '0.05 organisms per year', '210 organisms per year'],
    "Differentiating gives P'(t) = 200(0.05)e^(0.05t) = 10e^(0.05t), so at t = 0 the population grows at 10e^0 = 10 organisms per year.",
    [
      '200 is the initial population P(0), an amount rather than a rate of change.',
      '0.05 is the relative growth rate; multiplying it by P(0) = 200 gives the actual rate.',
      '210 adds the rate to the initial amount, mixing a population size with a rate.',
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
      'At t = 0, v(0) = 9 m/s, so the particle is moving; s(0) = 0 describes position, not rest.',
      't = 2 is where acceleration 6t - 12 equals zero, not where velocity equals zero.',
      'Velocity is also zero at t = 1, so t = 3 alone misses one rest time.',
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
      'Positive acceleration alone does not mean speeding up; velocity here is negative, so speed decreases.',
      'v(2.5) is negative and a(2.5) is positive, so their signs differ rather than match.',
      'Since a(2.5) = 3 is positive, velocity is increasing; the speed falls because velocity is negative.',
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
      '10pi omits the factor dr/dt = 2 from the chain rule.',
      '25pi is the area at r = 5, an amount rather than a rate of change.',
      '4pi uses r = 1 in 2pi r(dr/dt) instead of the given radius r = 5.',
    ],
    'calculate',
    () => approx(2 * Math.PI * 5 * 2, 20 * Math.PI)
  ),
  item(4, '4.5', 'MP4', 'analytical',
    'A 25-ft ladder leans against a wall, and its base slides away from the wall at 3 ft/s. How fast is the top sliding down the wall when the base is 7 ft from the wall?',
    '7/8 ft/s',
    ['24/7 ft/s', '3 ft/s', '7/24 ft/s'],
    'With x^2 + y^2 = 625, x = 7 gives y = 24; differentiating gives 2x(dx/dt) + 2y(dy/dt) = 0, so dy/dt = -(7)(3)/24 = -7/8, meaning the top slides down at 7/8 ft/s.',
    [
      '24/7 inverts the ratio, using y/x instead of x/y when solving for dy/dt.',
      "3 ft/s is the base's speed; the top's speed depends on the changing triangle shape.",
      '7/24 omits the factor dx/dt = 3 when solving for dy/dt.',
    ],
    'calculate',
    () => Math.sqrt(625 - 49) === 24 && approx(-(7 * 3) / 24, -7 / 8)
  ),
  item(4, '4.6', 'MP1', 'analytical',
    'Use the tangent line to f(x) = sqrt(x) at x = 16 to approximate sqrt(16.4).',
    '4.05',
    ['4.1', '4.4', '4.005'],
    "f(16) = 4 and f'(x) = 1/(2sqrt(x)) gives f'(16) = 1/8, so L(x) = 4 + (1/8)(x - 16) and L(16.4) = 4 + 0.05 = 4.05, close to the true value.",
    [
      '4.1 uses slope 1/4 instead of 1/(2sqrt(16)) = 1/8.',
      '4.4 adds the full input change 0.4 without multiplying by the slope 1/8.',
      '4.005 uses slope 1/80, misplacing a decimal in the derivative value.',
    ],
    'approximate',
    () => approx(4 + 0.4 / 8, 4.05) && Math.abs(Math.sqrt(16.4) - 4.05) < 0.001
  ),
  item(4, '4.6', 'MP3', 'verbal',
    "The tangent line to g at x = 2 gives the approximation g(2.1) is about 5.3. If g(2) = 5 and g''(x) > 0 near x = 2, which statement is true?",
    '5.3 underestimates the true value g(2.1)',
    ['5.3 overestimates the true value g(2.1)', '5.3 equals g(2.1) exactly', "g'(2) must be negative"],
    'When g is concave up near x = 2, its graph lies above each tangent line, so the tangent-line value 5.3 is smaller than the true g(2.1), an underestimate.',
    [
      'Overestimates occur when the graph is concave down and lies below its tangent line.',
      'A tangent-line value matches the function exactly only at the point of tangency, x = 2.',
      "The tangent line rises from 5 to 5.3 over 0.1, so its slope g'(2) = 3 is positive.",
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
      '1 assumes sin(u)/u = 1 without matching the different arguments 7x and 3x.',
      '3/7 inverts the ratio of the chain-rule factors 7 and 3.',
      "7 differentiates the numerator but forgets the denominator's derivative 3.",
    ],
    'calculate',
    () => approx(Math.sin(7e-6) / 3e-6, 7 / 3, 1e-6)
  ),
  item(4, '4.7', 'MP3', 'analytical',
    'Compare quadratic and exponential growth rates to evaluate the indeterminate limit as x approaches infinity of x^2/e^(x/2).',
    '0',
    ['Infinity', '8', '1/4'],
    "The form is infinity/infinity; applying L'Hospital's Rule twice gives 2/[(1/4)e^(x/2)] = 8/e^(x/2), which approaches 0 because the exponential grows faster than any polynomial.",
    [
      'The exponential denominator eventually dominates x^2, so the quotient shrinks rather than growing.',
      '8 stops after computing 2/(1/4) and drops the e^(x/2) factor still in the denominator.',
      '1/4 reports the coefficient from differentiating e^(x/2) twice rather than the limit of the quotient.',
    ],
    'calculate',
    () => 200 ** 2 / Math.exp(100) < 1e-30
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
      "c = 2 solves f'(c) = 0, the horizontal-tangent condition, not f'(c) = 1.",
      'c = 1 is the average slope itself, not the input where the derivative equals it.',
      'c = 5 is an endpoint; the Mean Value Theorem guarantees a point strictly inside (0, 5).',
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
      'The theorem guarantees one instant with velocity 60 mph, not a constant speed throughout.',
      '120 miles is the distance traveled, not a speed, and the theorem says nothing about maximum speed.',
      'An average of 60 mph allows faster and slower stretches; the theorem does not cap the speed.',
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
      '2 is only a local maximum at x = -1; the endpoint value f(3) = 18 is larger.',
      '-2 is the minimum value, attained at x = -2 and at x = 1.',
      '27 evaluates only x^3 at x = 3 and drops the -3x term.',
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
      "x = 0 is also critical because g'(0) does not exist while g(0) is defined.",
      "x = 5 is a zero of g, not of g'; the derivative is nonzero there.",
      'g(5) = 0 marks an x-intercept; critical numbers come from the derivative being zero or undefined.',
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
      "On (-infinity, -2), f' is positive, so f increases there.",
      "On (2, infinity), f' is positive, so f increases there.",
      "f' is also negative on (-2, 0), so (0, 2) is only part of the decreasing interval.",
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
      "f' is negative on both sides of x = -1, so f keeps decreasing and has no extremum there.",
      "Because (x + 1)^2 is nonnegative, f' does not change sign at x = -1, ruling out an extremum there.",
      "f' changes from negative to positive at x = 3, which signals a minimum, not a maximum.",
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
      "x = 0 is a critical number where f'(x) = 3x^2 - 12x equals zero, not where concavity changes.",
      "x = 4 is the other critical number of f; f''(4) = 12 is positive, with no sign change there.",
      "x = 6 is a coefficient in the formula, not a point where f'' changes sign.",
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
      'A positive second derivative means concave up, which indicates a minimum, not a maximum.',
      "g''(3) = 36 is not zero, so the second derivative test does give a conclusion.",
      "g'(3) = 0 identifies a critical point; an inflection point requires a change in concavity.",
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
      '10 m by 20 m has area 200 square meters, less than the 225 achieved by a 15 by 15 square.',
      '12 m by 18 m has area 216 square meters, close to but less than the maximum of 225.',
      '30 m by 30 m has perimeter 120 m, which violates the 60 m constraint.',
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
      'x = 6 makes the base side 12 - 2(6) = 0, producing zero volume.',
      'x = 3 gives V = 3(6)^2 = 108 cubic inches, less than V(2) = 128.',
      'x = 4 gives V = 4(4)^2 = 64 cubic inches, far below the maximum.',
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
      '19 adds the rate and the time instead of multiplying them.',
      '4 liters is the amount entering each minute, not the total over 15 minutes.',
      '3.75 divides 15 by 4, which has units of minutes per liter, not liters.',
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
      '14 multiplies the smaller rate 2 by all 7 hours, ignoring the later increase to 5.',
      '7 adds the two rates, which does not account for how long each rate lasted.',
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
      '30 uses right endpoints 1, 2, 3, and 4 instead of left endpoints.',
      '21 uses midpoints 0.5, 1.5, 2.5, and 3.5 rather than left endpoints.',
      '22 averages the left and right sums, which is the trapezoidal approximation.',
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
      '65 is the left Riemann sum, which uses only the left endpoint value on each subinterval.',
      '61 is the right Riemann sum, which uses only the right endpoint value on each subinterval.',
      '25 adds the velocity values without multiplying by the unequal subinterval widths.',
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
      '22/3 is F(3), the accumulated area from 2 to 3, rather than its rate of change.',
      "6 differentiates the integrand, giving 2t at t = 3, which is F''(3) rather than F'(3).",
      '5 evaluates the integrand at the lower limit 2 instead of at the variable upper limit 3.',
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
      'cos(x^2) applies FTC but omits multiplying by the derivative 2x of the upper limit.',
      "2x sin(x^2) integrates cosine instead of evaluating it, confusing G with G'.",
      'cos(2x) substitutes the derivative of x^2 into the integrand rather than x^2 itself.',
    ],
    'calculate',
    () => approx(deriv((x) => Math.sin(x * x), 0.8), 2 * 0.8 * Math.cos(0.64), 1e-6)
  ),
  item(6, '6.6', 'MP1', 'analytical',
    'Given that the definite integral of f over [1, 5] equals 8 and over the left subinterval [1, 3] equals 3, find the integral over [3, 5].',
    '5',
    ['11', '-5', '8/3'],
    'Integrals over adjacent intervals add, so the integral from 1 to 3 plus the integral from 3 to 5 equals the integral from 1 to 5; therefore the missing piece is 8 - 3 = 5.',
    [
      '11 adds the two given integrals, but the 1-to-3 piece is already part of the 1-to-5 total.',
      '-5 reverses the subtraction order; the 3-to-5 integral is 8 minus 3, not 3 minus 8.',
      '8/3 divides the two integrals, which has no basis in the additivity property.',
    ],
    'calculate',
    () => 8 - 3 === 5
  ),
  item(6, '6.6', 'MP1', 'analytical',
    'Suppose the definite integral of g(x) over [0, 4] equals 6. Reversing the integration bounds, evaluate the integral from 4 down to 0 of [3g(x) - 2] dx.',
    '-10',
    ['10', '-16', '16'],
    'First, the integral from 0 to 4 of [3g(x) - 2] is 3(6) - 2(4) = 18 - 8 = 10; reversing the limits of integration changes the sign, so the integral from 4 to 0 equals -10.',
    [
      '10 is the value from 0 to 4; reversing the limits of integration negates it.',
      '-16 treats the integral of the constant -2 as -2 rather than -2 times the width 4.',
      '16 ignores the reversal and integrates the constant without its width, giving 18 - 2.',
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
      '4/x^2 differentiates -4/x instead of antidifferentiating it; the antiderivative of 1/x is ln|x|.',
      "12x + 4/x^2 differentiates every term, producing f'(x) instead of an antiderivative.",
      '3x^3 multiplies by the old exponent instead of dividing by the new exponent 3.',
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
      '4 evaluates u^4/4 only at the upper limit u = 2 and omits subtracting its value at u = 1.',
      '15/2 divides by 2 instead of 4 when antidifferentiating u^3.',
      '1/4 keeps the original x-limits 0 and 1 after switching to the variable u.',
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
      'kQ^2 makes the rate proportional to the square of Q, not its square root.',
      'Q = k sqrt(t) describes the quantity itself as a function of time, not its rate of change.',
      'sqrt(kt) makes the rate depend on time rather than on the current amount Q.',
    ],
    'model'
  ),
  item(7, '7.1', 'MP4', 'verbal',
    "By Newton's law of cooling, a drink's temperature T changes at a rate proportional to the difference between T and a 70-degree room. Which model fits a drink that starts at 40 degrees?",
    'dT/dt = k(T - 70) with k < 0, T(0) = 40',
    ['dT/dt = k(T - 70) with k > 0, T(0) = 40', 'dT/dt = kT with k < 0, T(0) = 70', 'dT/dt = k(T - 40) with k < 0, T(0) = 70'],
    'The rate depends on the difference T - 70, and the drink warms toward 70, so dT/dt must be positive while T < 70; that requires k < 0 because T - 70 is negative, with initial condition T(0) = 40.',
    [
      'With k > 0 and T < 70, dT/dt would be negative, so the drink would cool away from room temperature.',
      'dT/dt = kT ignores the room temperature, and T(0) = 70 swaps the starting and room temperatures.',
      'This swaps the roles of 40 and 70, treating the starting temperature as the room temperature.',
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
      'y = 3e^(5x) gives dy/dx = 15e^(5x) = 5y, which matches dy/dx = 5y instead.',
      'Adding 5 breaks proportionality: dy/dx = 3e^(3x), but 3y = 3e^(3x) + 15.',
      'y = 3x^2 gives dy/dx = 6x, which is not 3(3x^2) = 9x^2 for all x.',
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
      'k = 2 gives 4 - 2 - 6 = -4, not zero; the root -2 has the opposite sign.',
      'k = 6 gives 36 - 6 - 6 = 24, so it does not satisfy the characteristic equation.',
      'k = 1 gives 1 - 1 - 6 = -6, which is not zero.',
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
      '-2 computes y - x instead of x - y at the point.',
      '4 adds the coordinates instead of subtracting y from x.',
      '3 uses only the x-coordinate and ignores the -y term.',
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
      'The slope depends only on y, so setting x = 4 does not make the slope zero.',
      'At y = 2 the slope is 2(2) = 4, its largest value, not zero.',
      'Along y = x the slope is x(4 - x), which is zero only at isolated points.',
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
      'Adding 2 instead of multiplying fits y(0) = 3 but does not satisfy dy/dx = 2xy.',
      'y = 3e^(2x) integrates 2x as 2x instead of x^2.',
      'y = 3x^2 + 3 treats the equation as dy/dx = 6x, ignoring the factor y.',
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
      '1/(1 + sin x) loses the negative sign from integrating y^(-2), which gives -1/y.',
      '1 - sin x is the reciprocal of the solution, from forgetting to solve -1/y for y.',
      'e^(sin x) solves dy/dx = y cos x, not dy/dx = y^2 cos x.',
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
      '500e^(0.4) evaluates the model at t = 1 hour instead of t = 5 hours.',
      '1500 assumes linear growth of 40 percent of the initial amount each hour.',
      '500e^5 omits the growth constant k = 0.4 from the exponent.',
    ],
    'calculate',
    () => approx(500 * Math.exp(0.4 * 5), 500 * Math.exp(2)) && Math.round(500 * Math.exp(2)) === 3695
  ),
  item(7, '7.8', 'MP4', 'analytical',
    'A substance decays according to dy/dt = -ky and has a half-life of 10 years. What is the value of k?',
    '(ln 2)/10',
    ['10/(ln 2)', '1/20', 'ln 10'],
    'Half-life means y(10) = (1/2)y(0), so e^(-10k) = 1/2; taking logarithms gives -10k = -ln 2, and therefore k = (ln 2)/10, about 0.0693 per year.',
    [
      '10/(ln 2) inverts the relationship between k and the half-life.',
      '1/20 assumes half the substance disappears linearly, losing 5 percent per year.',
      'ln 10 takes the logarithm of the half-life instead of solving e^(-10k) = 1/2.',
    ],
    'calculate',
    () => approx(Math.exp(-10 * (Math.LN2 / 10)), 0.5)
  ),

  // === UNIT 8: APPLICATIONS OF INTEGRATION ===
  item(8, '8.1', 'MP1', 'analytical',
    'Compute the mean (average) function value attained by the quadratic f(x) = 3x^2 across the closed interval [0, 2].',
    '4',
    ['8', '6', '12'],
    'The average value is 1/(b - a) times the integral, so it equals (1/2) times the integral of 3x^2 from 0 to 2, which is (1/2)(8) = 4.',
    [
      '8 is the integral itself; it still needs to be divided by the interval length 2.',
      '6 averages the endpoint values f(0) = 0 and f(2) = 12 instead of integrating.',
      '12 is the maximum value f(2), not the average value over the interval.',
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
      '4/pi divides the integral by pi instead of by the interval length pi/2.',
      '2 averages the endpoint values 4cos 0 = 4 and 4cos(pi/2) = 0 instead of integrating.',
      '4 is the integral of 4cos x over [0, pi/2], not yet divided by the interval length.',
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
      '5 m is the displacement alone; the initial position x(0) = 3 must be added.',
      '6 is the velocity v(5) in meters per second, a rate rather than a position.',
      '13 m is the total distance traveled, which counts the backward motion before t = 2 as positive.',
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
      '0 m is the net displacement; forward and backward motion cancel only in that signed total.',
      '4/3 m counts only one of the two legs of the motion.',
      '3 is the length of the time interval in seconds, not a distance traveled.',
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
      '8/3 is the integral of x^2 alone from 0 to 2, the area under the lower curve.',
      '4 is the integral of 2x alone from 0 to 2, the area under the upper curve.',
      '-4/3 subtracts the curves in the wrong order; an area must be positive.',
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
      '10/3 evaluates the antiderivative only at the upper limit y = 2, omitting the lower-limit value.',
      '3 is the length of the interval from y = -1 to y = 2, not the enclosed area.',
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
      '16/3 is the area of the base region, the integral of sqrt(x), not the volume.',
      '8pi revolves the region into disks; square cross sections have no factor of pi.',
      '32 uses side length 2sqrt(x), as if the base extended symmetrically below the x-axis.',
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
      'pi times the squared diameter treats each cross section as a full disk of radius 4 - x^2.',
      'The base runs from x = -2 to x = 2, where 4 - x^2 meets the x-axis, not from 0 to 4.',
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
      '8pi/3 integrates the radius x^2 instead of the squared radius x^4.',
      '16pi/5 divides by an extra factor of 2 when evaluating x^5/5 at x = 2.',
      '32/5 omits the factor pi from the disk area pi r^2.',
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
      'Squaring the difference (x - x^2) is not the same as subtracting the squared radii x^2 - x^4.',
      'x^4 - x^2 subtracts the outer squared radius from the inner one, giving a negative volume.',
      '2pi times the integral of (x - x^2) is not a valid washer setup for revolving about the x-axis.',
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
