'use strict';

// 80 original AP Calculus AB deepening items for Units 5-8 (20 per unit: 4 new
// items per topic route, split across Round 3 and Round 4). Every computational
// item carries a programmatic `verify` check executed by the expansion script.

const approx = (a, b, tol = 1e-6) => Math.abs(a - b) <= tol;
const simpson = (f, a, b, n = 400) => {
  const h = (b - a) / n;
  let sum = f(a) + f(b);
  for (let i = 1; i < n; i += 1) sum += (i % 2 === 0 ? 2 : 4) * f(a + i * h);
  return (sum * h) / 3;
};

function item(unit, topicId, practiceId, representation, prompt, answer, distractors, rationale, distractorFeedback, cognitiveProcess = 'calculate', verify = null) {
  return { unit, topicId, practiceId, representation, prompt, answer, distractors, rationale, distractorFeedback, cognitiveProcess, verify };
}

const round3U5U8 = [
  // === UNIT 5 (Round 3: 10 items, 2 per topic route) ===
  item(5, '5.1', 'MP1', 'analytical',
    'For f(x) = x^3 - 3x on [0, 3], what value c in (0, 3) satisfies the conclusion of the Mean Value Theorem?',
    'sqrt(3)',
    ['3/2', '3', 'sqrt(2)'],
    'The average rate of change is [f(3) - f(0)]/(3 - 0) = (18 - 0)/3 = 6. Setting f\'(c) = 3c^2 - 3 = 6 gives c^2 = 3, so c = sqrt(3) in (0, 3).',
    [
      '3/2 is the midpoint of [0, 3], which only works for quadratics; for this cubic the average slope is (18 - 0)/3 = 6, so c must solve f\'(c) = 3c^2 - 3 = 6.',
      '3 is an endpoint of the interval, whereas MVT guarantees an interior point c in (0, 3) where f\'(c) = 6.',
      'sqrt(2) solves 3c^2 = 6, dropping the -3 in f\'(c) = 3c^2 - 3; setting the full derivative equal to the average slope 6 gives 3c^2 = 9 instead.',
    ],
    'calculate',
    () => {
      const f = (x) => x ** 3 - 3 * x;
      const avg = (f(3) - f(0)) / 3;
      const df = (x) => 3 * x * x - 3;
      return approx(df(Math.sqrt(3)), avg);
    }
  ),
  item(5, '5.1', 'MP3', 'tabular',
    'A differentiable function g satisfies g(1) = 4 and g(5) = 16. What does the Mean Value Theorem guarantee on [1, 5]?',
    'There is at least one c in (1, 5) with g\'(c) = 3.',
    ['There is at least one c in (1, 5) with g(c) = 3.', 'The derivative g\'(x) equals 3 for every x in (1, 5).', 'There is at least one c in (1, 5) with g\'\'(c) = 3.'],
    'Since g is differentiable (hence continuous) on [1, 5], MVT guarantees some c in (1, 5) with g\'(c) = (16 - 4)/(5 - 1) = 12/4 = 3.',
    [
      '3 is the average rate of change (16 - 4)/(5 - 1), a slope, so MVT says the derivative equals 3 somewhere; g itself runs from 4 to 16, so g(c) = 3 is not guaranteed.',
      'MVT guarantees at least one interior point matching the secant slope, not that the function is linear.',
      'MVT links the average rate of change of g to its first derivative, not its second; nothing in the given data says anything about how g\' itself changes on [1, 5].',
    ],
    'justify',
    () => (16 - 4) / (5 - 1) === 3
  ),
  item(5, '5.2', 'MP1', 'analytical',
    'Find the absolute maximum value of f(x) = x^3 - 3x^2 + 1 on the closed interval [-1, 4].',
    '17',
    ['1', '-3', '5'],
    'f\'(x) = 3x^2 - 6x = 3x(x - 2) gives critical points x = 0 and x = 2. Comparing candidates f(-1) = -3, f(0) = 1, f(2) = -3, and f(4) = 17 shows the absolute maximum is 17.',
    [
      '1 is the local maximum f(0), but an absolute maximum on a closed interval must also check the endpoints, and f(4) = 64 - 48 + 1 = 17 is larger.',
      '-3 is the smallest value, reached at x = -1 and x = 2, so it is the absolute minimum; the question asks for the largest value among the critical points and endpoints.',
      '5 is not a value f reaches at any candidate point: the critical numbers x = 0 and x = 2 and the endpoints x = -1 and x = 4 give 1, -3, -3 and 17.',
    ],
    'calculate',
    () => {
      const f = (x) => x ** 3 - 3 * x * x + 1;
      return Math.max(f(-1), f(0), f(2), f(4)) === 17;
    }
  ),
  item(5, '5.2', 'MP1', 'analytical',
    'What are all critical numbers of f(x) = x^(2/3)(x - 5)?',
    'x = 0 and x = 2',
    ['x = 2 only', 'x = 0 and x = 5', 'x = 2 and x = 5'],
    'Expand f(x) = x^(5/3) - 5x^(2/3), so f\'(x) = (5/3)x^(2/3) - (10/3)x^(-1/3) = 5(x - 2)/(3x^(1/3)). Thus f\'(x) = 0 at x = 2 and f\'(x) is undefined at x = 0 (where f is defined).',
    [
      'x = 2 makes f\'(x) = (5x - 10)/(3x^(1/3)) zero, but x = 0 is also critical because f(0) exists while f\'(0) is undefined there, giving a cusp.',
      'x = 5 is a zero of f itself, not of f\'; critical numbers are where f\' is zero or undefined, and f\'(x) = (5x - 10)/(3x^(1/3)) is zero at x = 2.',
      'x = 5 is not a critical number, and omitting x = 0 overlooks the vertical-tangent/cusp critical point.',
    ],
    'calculate',
    () => {
      const df = (x) => (5 * (x - 2)) / (3 * Math.cbrt(x));
      return approx(df(2), 0);
    }
  ),
  item(5, '5.3', 'MP2', 'analytical',
    'Suppose f\'(x) = x(x - 3)^2. On which interval is f decreasing?',
    'x < 0',
    ['0 < x < 3', 'x < 0 and 0 < x < 3', 'x > 3'],
    'Because (x - 3)^2 >= 0 for all x, the sign of f\'(x) matches the sign of x (except being 0 at x = 3). Thus f\'(x) < 0 only when x < 0.',
    [
      'For 0 < x < 3 both x and (x - 3)^2 are positive, so f\'(x) > 0 and f is increasing there; f decreases only where the factor x is negative.',
      'f\' changes from negative to positive at x = 0, so f stops decreasing there; on 0 < x < 3 the derivative x(x - 3)^2 is positive and f is increasing.',
      'For x > 3 both factors are positive, so f\'(x) > 0 and f is increasing; the squared factor (x - 3)^2 never turns negative, so f\' does not change sign at x = 3.',
    ],
    'analyze',
    () => {
      const df = (x) => x * (x - 3) ** 2;
      return df(-1) < 0 && df(1) > 0 && df(4) > 0;
    }
  ),
  item(5, '5.3', 'MP3', 'analytical',
    'Given f\'(x) = (x + 1)(x - 2)^2(x - 5), how many local extrema does f have?',
    '2',
    ['3', '1', '0'],
    'f\'(x) changes sign at x = -1 (+ to -, local max) and at x = 5 (- to +, local min), while (x - 2)^2 keeps the same negative sign across x = 2. So f has exactly 2 local extrema.',
    [
      '3 counts x = 2 as an extremum, but (x - 2)^2 is never negative, so f\' keeps the same sign on both sides of x = 2; only x = -1 and x = 5 produce sign changes.',
      '1 misses one sign change: f\' changes sign at both odd-multiplicity roots, x = -1 and x = 5, and each sign change marks a local maximum or minimum.',
      '0 ignores that f\' changes sign at x = -1 and again at x = 5, where the factors (x + 1) and (x - 5) switch sign; each of those points is a local extremum.',
    ],
    'justify',
    () => {
      const df = (x) => (x + 1) * (x - 2) ** 2 * (x - 5);
      const changes = [df(-2) * df(0) < 0, df(1) * df(3) < 0, df(4) * df(6) < 0].filter(Boolean).length;
      return changes === 2;
    }
  ),
  item(5, '5.6', 'MP1', 'analytical',
    'Find the x-coordinate of the inflection point of f(x) = x^3 - 9x^2 + 24x - 7.',
    'x = 3',
    ['x = 2', 'x = 4', 'x = 0'],
    'f\'(x) = 3x^2 - 18x + 24 and f\'\'(x) = 6x - 18 = 6(x - 3), which changes sign from negative to positive at x = 3.',
    [
      'x = 2 is where f\'(x) = 3(x - 2)(x - 4) is zero, a local maximum; an inflection point is where f\'\'(x) = 6x - 18 changes sign, which is a different place.',
      'x = 4 is where f\' = 3(x - 2)(x - 4) is zero, a local minimum; inflection needs f\'\'(x) = 6x - 18 to change sign, and f\'\'(4) = 6 is not zero.',
      'x = 0 gives f\'\'(0) = -18, so the graph is concave down there with no change; concavity switches only where f\'\'(x) = 6x - 18 crosses zero.',
    ],
    'calculate',
    () => {
      const d2 = (x) => 6 * x - 18;
      return d2(3) === 0 && d2(2.9) < 0 && d2(3.1) > 0;
    }
  ),
  item(5, '5.6', 'MP3', 'analytical',
    'For f(x) = x^4, f\'\'(0) = 0. Is (0, 0) a point of inflection?',
    'No, because f\'\'(x) = 12x^2 does not change sign at x = 0.',
    ['Yes, because every solution to f\'\'(x) = 0 is an inflection point.', 'Yes, because f\'(0) = 0 and f\'\'(0) = 0 occur together.', 'No, because f(x) = x^4 is not continuous at x = 0.'],
    'An inflection point requires a change in concavity (sign change in f\'\'). Since f\'\'(x) = 12x^2 >= 0 on both sides of 0, f remains concave up and (0, 0) is a local minimum.',
    [
      'f\'\'(c) = 0 only makes c a candidate; an inflection point needs concavity to change, and f\'\'(x) = 12x^2 is positive on both sides of 0, so x^4 stays concave up.',
      'Having both f\'(0) = 0 and f\'\'(0) = 0 makes the Second Derivative Test inconclusive rather than guaranteeing inflection.',
      'x^4 is a polynomial, continuous and smooth everywhere; the reason (0, 0) is not an inflection point is that concavity does not change sign there, not a break in the graph.',
    ],
    'justify',
    () => 12 * (-0.5) ** 2 > 0 && 12 * (0.5) ** 2 > 0
  ),
  item(5, '5.9', 'MP1', 'analytical',
    'A farmer builds a rectangular pen along a straight barn wall using 80 meters of fencing for the three remaining sides. What is the maximum possible area?',
    '800 m^2',
    ['400 m^2', '600 m^2', '1600 m^2'],
    'With two sides of length x perpendicular to the wall and one side 80 - 2x parallel to it, A(x) = x(80 - 2x) = 80x - 2x^2. Setting A\'(x) = 80 - 4x = 0 gives x = 20 and A(20) = 20(40) = 800 m^2.',
    [
      '400 is a 20 by 20 square fenced on four sides, but the barn wall replaces one side, so all 80 m go to three sides; area x(80 - 2x) is largest at x = 20, not 20 by 20.',
      '600 comes from dimensions like 10 by 60 or 30 by 20, which use all 80 m but are not optimal; maximize A(x) = x(80 - 2x) by setting A\'(x) = 80 - 4x equal to 0.',
      '1600 maximizes x(80 - x), which fences only two sides; with the barn as the fourth side, the three fenced sides give 2x + y = 80 and area x(80 - 2x).',
    ],
    'optimize',
    () => {
      const A = (x) => x * (80 - 2 * x);
      return A(20) === 800 && A(19.9) < 800 && A(20.1) < 800;
    }
  ),
  item(5, '5.9', 'MP2', 'graphical-text',
    'On (a, b), the graph of f\' is below the x-axis and increasing. How does the graph of f behave on (a, b)?',
    'Decreasing and concave up',
    ['Decreasing and concave down', 'Increasing and concave up', 'Increasing and concave down'],
    'Because f\'(x) < 0 across the interval, f is decreasing; because f\' is increasing, its derivative f\'\'(x) > 0, so f is concave up.',
    [
      'Decreasing is right because f\' < 0, but concave down needs f\' to be decreasing; here f\' is increasing, which means f\'\' > 0 and the graph of f is concave up.',
      'Concave up is right because f\' is increasing, but f increases only where f\' > 0; with the graph of f\' below the x-axis, f\' < 0 and f is decreasing.',
      'Both parts are reversed: f\' below the axis means f\' < 0, so f decreases, and f\' increasing means f\'\' > 0, so f is concave up on (a, b).',
    ],
    'translate'
  ),

  // === UNIT 6 (Round 3: 10 items, 2 per topic route) ===
  item(6, '6.1', 'MP4', 'analytical',
    'Electricity is used at a rate of P(t) = 4 + 2t kilowatts for t in hours. How many kilowatt-hours are used from t = 0 to t = 3?',
    '21 kilowatt-hours',
    ['10 kilowatt-hours', '12 kilowatt-hours', '30 kilowatt-hours'],
    'Integrating the rate gives integral from 0 to 3 of (4 + 2t) dt = [4t + t^2] from 0 to 3 = 12 + 9 = 21 kilowatt-hours.',
    [
      '10 kilowatt-hours evaluates the instantaneous rate P(3) = 4 + 6 = 10 instead of integrating over [0, 3].',
      '12 integrates only the constant 4 over 3 hours; the 2t term also adds energy, and its integral from 0 to 3 is t^2 evaluated from 0 to 3, which is 9 kilowatt-hours.',
      '30 multiplies the final rate P(3) = 10 by 3 hours, but the rate was lower earlier; total energy is the integral of 4 + 2t from 0 to 3, the area of a trapezoid.',
    ],
    'calculate',
    () => approx(simpson((t) => 4 + 2 * t, 0, 3), 21)
  ),
  item(6, '6.1', 'MP2', 'graphical-text',
    'The graph of a continuous rate f(t) forms a triangle of base 4 and height 6 above the t-axis on [0, 4], and a rectangle of width 2 and height 5 below the t-axis on [4, 6]. What is integral from 0 to 6 of f(t) dt?',
    '2',
    ['22', '14', '-2'],
    'The signed area above is (1/2)(4)(6) = 12 and the signed area below is -(2)(5) = -10, so the net definite integral is 12 - 10 = 2.',
    [
      '22 adds the areas 12 + 10 without signs; a definite integral counts the region below the t-axis as negative, so the rectangle\'s 10 must be subtracted.',
      '14 uses 4 times 6 = 24 for the triangle, but a triangle\'s area is half of base times height, (1/2)(4)(6) = 12, before the rectangle\'s 10 is subtracted.',
      '-2 is 10 - 12, the wrong way around; the triangle above the axis counts as positive and the rectangle below as negative, so the integral is 12 - 10.',
    ],
    'interpret',
    () => 0.5 * 4 * 6 - 2 * 5 === 2
  ),
  item(6, '6.2', 'MP1', 'tabular',
    'A table gives f(0) = 2, f(1) = 5, f(4) = 3, and f(6) = 7. What is the left Riemann sum on [0, 6] using the three unequal subintervals [0, 1], [1, 4], and [4, 6]?',
    '23',
    ['28', '20', '34'],
    'Multiply each unequal subinterval width by its left-endpoint height and sum: 1(2) + 3(5) + 2(3) = 2 + 15 + 6 = 23.',
    [
      '28 is 1(5) + 3(3) + 2(7), which uses the right endpoint of each subinterval; a left Riemann sum uses each subinterval\'s left endpoint, f(0), f(1) and f(4), times its width.',
      '20 is 2(2 + 5 + 3), which treats every subinterval as width 2; the widths here are 1, 3 and 2, so each left-endpoint value must be multiplied by its own width.',
      '34 is 2(2 + 5 + 3 + 7), which uses all four table values and a common width of 2; a left sum uses only the three left endpoints, each times its own width 1, 3 or 2.',
    ],
    'calculate',
    () => 1 * 2 + 3 * 5 + 2 * 3 === 23
  ),
  item(6, '6.2', 'MP1', 'tabular',
    'Using the table f(0) = 2, f(1) = 5, f(4) = 3, and f(6) = 7, what is the trapezoidal sum on [0, 6] with subintervals [0, 1], [1, 4], and [4, 6]?',
    '25.5',
    ['23.0', '28.0', '51.0'],
    'Sum the three trapezoid areas using each unequal width: (1/2)(2 + 5)(1) + (1/2)(5 + 3)(3) + (1/2)(3 + 7)(2) = 3.5 + 12 + 10 = 25.5.',
    [
      '23.0 is the left Riemann sum, which uses only left endpoints; a trapezoid averages both ends of each subinterval, so the trapezoidal sum is the average of the left and right sums.',
      '28.0 is the right Riemann sum, which uses only right endpoints; each trapezoid uses the average of both endpoint values times the width, which averages the left and right sums.',
      '51.0 is the sum of the left and right sums without the 1/2; each trapezoid\'s area is (1/2)(width)(sum of the two heights), so the total must be halved.',
    ],
    'calculate',
    () => approx(0.5 * (2 + 5) * 1 + 0.5 * (5 + 3) * 3 + 0.5 * (3 + 7) * 2, 25.5)
  ),
  item(6, '6.4', 'MP1', 'analytical',
    'If F(x) = integral from 2 to 3x of (t^2 + 4) dt, what is F\'(1)?',
    '39',
    ['13', '15', '21'],
    'By FTC Part 1 together with the chain rule on upper bound 3x, F\'(x) = [(3x)^2 + 4] * 3 = 3(9x^2 + 4), so F\'(1) = 3(9 + 4) = 39.',
    [
      '13 evaluates (3x)^2 + 4 at x = 1 while forgetting to multiply by the chain-rule factor d/dx(3x) = 3.',
      '15 plugs x = 1 directly into t^2 + 4 (giving 5) and multiplies by 3, instead of substituting 3x = 3.',
      '21 is 3(3(1)^2 + 4) = 3(7), which substitutes 3x^2 instead of (3x)^2 = 9x^2; the integrand at the upper limit is (3x)^2 + 4, then times the chain factor 3.',
    ],
    'calculate',
    () => {
      const F = (x) => simpson((t) => t * t + 4, 2, 3 * x);
      return approx((F(1 + 1e-4) - F(1 - 1e-4)) / 2e-4, 39, 1e-2);
    }
  ),
  item(6, '6.4', 'MP1', 'analytical',
    'If G(x) = integral from 2x to x^2 of (t + 1) dt, what is G\'(3)?',
    '46',
    ['60', '3', '53'],
    'By FTC Part 1 with two moving bounds, G\'(x) = (x^2 + 1)(2x) - (2x + 1)(2). Evaluating at x = 3 yields (10)(6) - (7)(2) = 60 - 14 = 46.',
    [
      '60 is only the upper-bound term (9 + 1)(6); the lower bound 2x also moves with x, so FTC subtracts its term (2x + 1)(2), which is (7)(2) at x = 3.',
      '3 is (9 + 1) - (6 + 1), the integrand at each bound with no chain-rule factors; each bound term must be multiplied by that bound\'s derivative, 2x for the top and 2 for the bottom.',
      '53 is (10)(6) - 7: the lower-bound term is subtracted without its chain-rule factor d/dx(2x) = 2, so it should be (2(3) + 1)(2) = 14, not 7.',
    ],
    'calculate',
    () => {
      const G = (x) => simpson((t) => t + 1, 2 * x, x * x);
      return approx((G(3 + 1e-4) - G(3 - 1e-4)) / 2e-4, 46, 1e-2)
        && 10 * 6 === 60 && 10 - 7 === 3 && 10 * 6 - 7 === 53;
    }
  ),
  item(6, '6.6', 'MP1', 'analytical',
    'Suppose integral from 1 to 5 of f(x) dx = 10 and integral from 1 to 5 of g(x) dx = -3. What is integral from 1 to 5 of [2f(x) - 3g(x) + 4] dx?',
    '45',
    ['33', '27', '41'],
    'By definite-integral linearity and integrating the constant 4 over width 5 - 1 = 4, the result is 2(10) - 3(-3) + 4(4) = 20 + 9 + 16 = 45.',
    [
      '33 treats the integral of the constant 4 as 4, but integrating a constant over [1, 5] multiplies it by the width 4, giving 16 to add to 2(10) - 3(-3) = 29.',
      '27 uses 20 - 9 + 16, mishandling the sign: -3 times the integral of g is -3(-3) = +9, so that term adds 9 rather than subtracting it.',
      '41 multiplies the constant 4 by 3 instead of by the interval width 5 - 1 = 4; the integral of 4 from 1 to 5 is 16, which then adds to 2(10) - 3(-3).',
    ],
    'calculate',
    () => 2 * 10 - 3 * (-3) + 4 * (5 - 1) === 45
  ),
  item(6, '6.6', 'MP3', 'analytical',
    'If f is an odd continuous function on [-5, 5], what is integral from -5 to 5 of [f(x) + 3] dx?',
    '30',
    ['0', '15', '60'],
    'Because f is odd, integral from -5 to 5 of f(x) dx = 0. Adding the integral of the constant 3 over length 10 gives 0 + 3(10) = 30.',
    [
      '0 treats the whole integrand f(x) + 3 as odd, but only f is odd; the odd part integrates to 0 over [-5, 5], while the constant 3 contributes 3 times the width 10.',
      '15 multiplies 3 by 5, the length of only half the interval; the integral of 3 over [-5, 5] uses the full width 5 - (-5) = 10, and the odd part f adds 0.',
      '60 doubles 30, as if the symmetry trick for even functions applied to the full interval; the constant 3 over a width of 10 gives 30 once, and f adds 0 because it is odd.',
    ],
    'calculate',
    () => 0 + 3 * (5 - (-5)) === 30
  ),
  item(6, '6.8', 'MP1', 'analytical',
    'Evaluate the definite integral from 0 to 2 of x * sqrt(x^2 + 5) dx.',
    '(27 - 5sqrt(5))/3',
    ['(27 - 5sqrt(5))/2', '27 - 5sqrt(5)', '(9 - 5sqrt(5))/3'],
    'Let u = x^2 + 5, du = 2x dx, with bounds u = 5 to u = 9. The integral becomes (1/2) integral from 5 to 9 of u^(1/2) du = (1/3)[u^(3/2)]_5^9 = (27 - 5sqrt(5))/3.',
    [
      'This keeps the 1/2 from du = 2x dx but forgets that integrating u^(1/2) gives (2/3)u^(3/2); the combined factor is (1/2)(2/3) = 1/3, not 1/2.',
      'This drops both constants: substituting u = x^2 + 5 gives (1/2) du, and the antiderivative of u^(1/2) is (2/3)u^(3/2), so the bracket must be multiplied by 1/3.',
      'This uses 9 for 9^(3/2), but 9^(3/2) = (sqrt(9))^3 = 27; with u running from 5 to 9 the bracket is 27 - 5sqrt(5), which is positive as the area must be.',
    ],
    'calculate',
    () => approx(simpson((x) => x * Math.sqrt(x * x + 5), 0, 2), (27 - 5 * Math.sqrt(5)) / 3, 1e-5)
  ),
  item(6, '6.8', 'MP1', 'analytical',
    'Evaluate the definite integral from 0 to pi/2 of sin(x) e^(cos x) dx.',
    'e - 1',
    ['1 - e', 'e', 'e + 1'],
    'Let u = cos(x), so du = -sin(x) dx. As x goes from 0 to pi/2, u goes from 1 to 0, giving -integral_1^0 e^u du = integral_0^1 e^u du = e - 1.',
    [
      '1 - e has the wrong sign: with u = cos(x), du = -sin(x) dx, and the limits run from u = 1 down to u = 0, so the minus sign flips them back to the integral of e^u from 0 to 1.',
      'e is only the top value e^1; the substituted integral is e^u evaluated from 0 to 1, which also subtracts e^0 = 1 at the lower limit.',
      'e + 1 adds e^0 = 1 instead of subtracting it; evaluating e^u from u = 0 to u = 1 means F(1) - F(0) = e - 1, never a sum.',
    ],
    'calculate',
    () => approx(simpson((x) => Math.sin(x) * Math.exp(Math.cos(x)), 0, Math.PI / 2), Math.E - 1, 1e-5)
  ),

  // === UNIT 7 (Round 3: 10 items, 2 per topic route) ===
  item(7, '7.1', 'MP4', 'verbal',
    'A hot metal bar cools in a 25 C room so its temperature T changes at a rate proportional to the difference between T and 25, with proportionality constant k > 0. Which differential equation models T(t)?',
    'dT/dt = -k(T - 25)',
    ['dT/dt = k(T - 25)', 'dT/dt = -kT - 25', 'dT/dt = -k(T + 25)'],
    'Newton\'s Law of Cooling gives a negative rate when T > 25 and zero rate at equilibrium T = 25, so dT/dt = -k(T - 25) with k > 0.',
    [
      'With k > 0 and T > 25, dT/dt = k(T - 25) is positive, meaning the bar would heat up away from room temperature.',
      'This rate is zero at T = -25/k, not at the room temperature 25; Newton\'s law of cooling uses the difference T - 25, so the whole difference must be inside the parentheses.',
      'This uses T + 25, which is zero at T = -25; cooling depends on the difference between the bar and the 25 degree room, so the model needs T - 25.',
    ],
    'translate'
  ),
  item(7, '7.1', 'MP2', 'verbal',
    'A tank initially holds 50 liters of brine. Salt enters at 6 g/min and leaves at rate 0.1S g/min, where S(t) is the grams of salt at time t. Which differential equation describes S(t)?',
    'dS/dt = 6 - 0.1S',
    ['dS/dt = 6 + 0.1S', 'dS/dt = 0.1S - 6', 'dS/dt = 50 - 0.1S'],
    'In a mixing model, the net rate of change of salt equals the inflow rate minus the outflow rate: dS/dt = 6 - 0.1S grams per minute.',
    [
      'Adding 0.1S treats the salt leaving as more salt entering; the net rate is rate in minus rate out, so the outflow 0.1S must be subtracted from 6.',
      'This is rate out minus rate in, which reverses the sign; with no salt in the tank (S = 0) it would predict salt decreasing, though salt is still entering at 6 g/min.',
      '50 is the tank volume in liters, not a rate of salt entering; the inflow term must be the 6 g/min of salt, and the outflow is 0.1S g/min.',
    ],
    'translate'
  ),
  item(7, '7.2', 'MP3', 'analytical',
    'For which constant k does y = sin(3x) satisfy the second-order differential equation y\'\' + ky = 0?',
    'k = 9',
    ['k = -9', 'k = 3', 'k = -3'],
    'y\' = 3 cos(3x) and y\'\' = -9 sin(3x) = -9y. Substituting into y\'\' + ky = 0 gives (-9 + k)sin(3x) = 0, so k = 9.',
    [
      'With k = -9 the equation becomes y\'\' - 9y, which equals -9sin(3x) - 9sin(3x) = -18sin(3x), not zero; since y\'\' = -9sin(3x), k must cancel that term.',
      'k = 3 uses only one chain-rule factor of 3; differentiating sin(3x) twice multiplies by 3 each time, so y\'\' = -9sin(3x), not -3sin(3x).',
      'k = -3 misses the second factor of 3 and also flips the sign; y\'\' = -9sin(3x), so y\'\' + ky = 0 needs k times sin(3x) to cancel -9sin(3x).',
    ],
    'verify',
    () => (-9 + 9) === 0
  ),
  item(7, '7.2', 'MP3', 'analytical',
    'Which function is a solution to the differential equation dy/dx = 2x + 3 with initial condition y(1) = 5?',
    'y = x^2 + 3x + 1',
    ['y = x^2 + 3x + 5', 'y = 2x^2 + 3x', 'y = x^2 + 3x - 1'],
    'Integrating gives y = x^2 + 3x + C. Applying y(1) = 1 + 3 + C = 5 gives C = 1, and differentiating confirms dy/dx = 2x + 3.',
    [
      'This sets C equal to 5, but the condition is y(1) = 5, not y(0) = 5; here y(1) = 1 + 3 + 5 = 9, so C must solve 1 + 3 + C = 5.',
      'This passes through (1, 5), but its derivative is 4x + 3, not 2x + 3; the antiderivative of 2x is x^2, so the x^2 term must have coefficient 1.',
      'This has the right derivative 2x + 3 but the wrong constant: y(1) = 1 + 3 - 1 = 3, not 5, so it fails the initial condition y(1) = 5.',
    ],
    'verify',
    () => (1 * 1 + 3 * 1 + 1 === 5) && (2 * 1 + 3 === 5)
  ),
  item(7, '7.4', 'MP2', 'graphical-text',
    'In a slope field, all segments along any vertical line x = c have identical slopes, and all segments along the y-axis are horizontal. Which differential equation matches?',
    'dy/dx = x^2',
    ['dy/dx = y^2', 'dy/dx = x + y', 'dy/dx = x^2 + 1'],
    'Identical slopes along every vertical line mean dy/dx depends only on x (not y), and horizontal segments along x = 0 require dy/dx = 0 when x = 0, which matches dy/dx = x^2.',
    [
      'dy/dx = y^2 depends only on y, so segments would be identical along horizontal lines rather than vertical lines.',
      'x + y changes as y changes, so slopes along a vertical line x = c would differ from point to point; the description needs a slope that depends on x alone.',
      'x^2 + 1 depends only on x, but on the y-axis it gives slope 0 + 1 = 1, so the segments there would not be horizontal as the description requires.',
    ],
    'translate',
    () => (0 ** 2 === 0) && (0 ** 2 + 1 !== 0)
  ),
  item(7, '7.4', 'MP2', 'graphical-text',
    'Consider the differential equation dy/dx = y(2 - x). At which of the following points is the slope-field segment negative?',
    '(3, 1)',
    ['(1, 2)', '(2, 5)', '(3, -1)'],
    'Substituting the coordinates (3, 1) into dy/dx = y(2 - x) gives dy/dx = 1(2 - 3) = -1 < 0, so the slope-field segment slopes downward.',
    [
      'At (1, 2) the slope is 2(2 - 1) = 2, which is positive; a negative slope needs y and 2 - x to have opposite signs, which is not the case here.',
      'At (2, 5) the factor 2 - x is 0, so the slope is 5(0) = 0, a horizontal segment; zero is neither positive nor negative.',
      'At (3, -1) both factors are negative, y = -1 and 2 - x = -1, so the slope is (-1)(-1) = +1, which is positive, not negative.',
    ],
    'calculate',
    () => (1 * (2 - 3) < 0) && (2 * (2 - 1) > 0) && (5 * (2 - 2) === 0) && ((-1) * (2 - 3) > 0)
  ),
  item(7, '7.6', 'MP1', 'analytical',
    'Solve the initial-value problem dy/dx = 2x y^2 with y(0) = 1.',
    'y = 1/(1 - x^2)',
    ['y = 1/(1 + x^2)', 'y = 1/(x^2 - 1)', 'y = e^(x^2)'],
    'Separating variables gives y^(-2) dy = 2x dx. Integrating gives -1/y = x^2 + C. From y(0) = 1, C = -1, so -1/y = x^2 - 1 and y = 1/(1 - x^2).',
    [
      'This drops a sign: the integral of y^(-2) is -1/y, so -1/y = x^2 + C with C = -1, which gives y = 1/(1 - x^2) after solving, not 1/(1 + x^2).',
      'This gives y(0) = -1, not 1; from -1/y = x^2 - 1 you must negate both sides before taking reciprocals, which puts 1 - x^2 in the denominator.',
      'e^(x^2) solves dy/dx = 2xy, where y appears to the first power; with y^2 the separation gives an integral of y^(-2), which leads to a reciprocal, not an exponential.',
    ],
    'calculate',
    () => {
      const y = (x) => 1 / (1 - x * x);
      const x = 0.4;
      const dy = (y(x + 1e-6) - y(x - 1e-6)) / 2e-6;
      return approx(y(0), 1) && approx(dy, 2 * x * y(x) ** 2, 1e-4);
    }
  ),
  item(7, '7.6', 'MP1', 'analytical',
    'Solve the separable differential equation dy/dx = (y - 3) with initial condition y(0) = 7.',
    'y = 3 + 4e^x',
    ['y = 7e^x', 'y = 3 + 7e^x', 'y = 4 + 3e^x'],
    'Separating gives dy/(y - 3) = dx, so ln|y - 3| = x + C and y = 3 + A e^x. Using y(0) = 7 gives 3 + A = 7, so A = 4 and y = 3 + 4e^x.',
    [
      '7e^x solves dy/dx = y with y(0) = 7, ignoring the -3; the equation dy/dx = y - 3 has equilibrium y = 3, so solutions have the form 3 + Ae^x.',
      'This uses A = 7, but then y(0) = 3 + 7 = 10; with y = 3 + Ae^x the condition y(0) = 7 gives A = 7 - 3 = 4.',
      'This swaps the equilibrium and the starting distance: its derivative 3e^x does not equal y - 3 = 1 + 3e^x, because the constant term must be the equilibrium 3.',
    ],
    'calculate',
    () => {
      const y = (x) => 3 + 4 * Math.exp(x);
      return approx(y(0), 7) && approx(4 * Math.exp(1.2), y(1.2) - 3);
    }
  ),
  item(7, '7.8', 'MP1', 'analytical',
    'A bacterial culture grows exponentially with dP/dt = kP. If P(0) = 200 and P(3) = 800, what is P(6)?',
    '3200',
    ['1400', '1600', '12800'],
    'In 3 hours the population quadruples (800/200 = 4), so over the next 3 hours it quadruples again: P(6) = 800 * 4 = 3200.',
    [
      '1400 adds the same 600 again over the second 3 hours, which is linear growth; dP/dt = kP means equal time steps multiply P by the same factor, here 800/200 = 4.',
      '1600 treats P as proportional to t, doubling 800 because 6 is twice 3; exponential growth multiplies by the 3-hour factor 4 for each further 3 hours instead.',
      '12800 starts from P(3) = 800 but applies the growth for a full 6 hours (two factors of 4); only 3 hours remain between t = 3 and t = 6, so one more factor of 4 is applied.',
    ],
    'calculate',
    () => {
      const k = Math.log(4) / 3;
      return approx(200 * Math.exp(k * 6), 3200) && approx(800 * Math.exp(k * 6), 12800, 1e-6) && 800 * (6 / 3) === 1600;
    }
  ),
  item(7, '7.8', 'MP2', 'analytical',
    'A population satisfies the logistic equation dP/dt = 0.002P(400 - P) with P(0) = 50. What is lim as t approaches infinity of P(t)?',
    '400',
    ['200', '800', '0'],
    'Rewriting as dP/dt = 0.8P(1 - P/400) shows the carrying capacity is K = 400. Since 0 < P(0) < 400, P(t) increases toward 400.',
    [
      '200 is half the carrying capacity, where the logistic growth rate is fastest; the long-run limit is the stable equilibrium where 400 - P = 0.',
      '800 doubles the carrying capacity; in dP/dt = 0.002P(400 - P) the growth stops when P = 400, and populations starting at 50 rise toward that value.',
      '0 is an unstable equilibrium; populations starting above 0 grow toward 400 rather than decaying to 0.',
    ],
    'interpret',
    () => 0.002 * 400 * (400 - 400) === 0
  ),

  // === UNIT 8 (Round 3: 10 items, 2 per topic route) ===
  item(8, '8.1', 'MP1', 'analytical',
    'What is the average value of f(x) = 3x^2 + 2 on the interval [1, 3]?',
    '15',
    ['30', '14', '10'],
    'The definite integral is [x^3 + 2x]_1^3 = (27 + 6) - (1 + 2) = 30. Dividing by the interval width 3 - 1 = 2 gives 30/2 = 15.',
    [
      '30 is the definite integral (total accumulation), forgetting to divide by interval length 3 - 1 = 2.',
      '14 is (1/2)(26 + 2), which integrates the constant 2 as just 2; over [1, 3] it contributes 2 times the width 2, so the integral is 26 + 4 before dividing by 2.',
      '10 divides the integral 30 by 3, the upper endpoint; the average value divides by the interval\'s width, which is 3 - 1 = 2.',
    ],
    'calculate',
    () => approx(simpson((x) => 3 * x * x + 2, 1, 3) / (3 - 1), 15)
  ),
  item(8, '8.1', 'MP1', 'analytical',
    'Find the average value of g(x) = sin(x) on the interval [0, pi].',
    '2/pi',
    ['1/pi', '2', '0'],
    'The integral from 0 to pi of sin(x) dx is [-cos(x)]_0^pi = 1 - (-1) = 2. Dividing by interval width pi gives 2/pi.',
    [
      '1/pi uses 1 for the integral, but -cos(x) from 0 to pi is -cos(pi) + cos(0) = 1 + 1 = 2; that integral is then divided by the width pi.',
      '2 is the integral of sin(x) from 0 to pi, not its average; the average value divides that integral by the interval width pi.',
      '0 is the integral of sin(x) over a full period [0, 2pi]; on [0, pi] sine stays nonnegative, so its integral and average are positive.',
    ],
    'calculate',
    () => approx(simpson(Math.sin, 0, Math.PI) / Math.PI, 2 / Math.PI)
  ),
  item(8, '8.2', 'MP1', 'analytical',
    'A particle has velocity v(t) = 2t - 4 m/s for 0 <= t <= 3. What is the total distance traveled over [0, 3]?',
    '5 meters',
    ['-3 meters', '3 meters', '4 meters'],
    'v(t) = 0 at t = 2. On [0, 2], integral of v is -4 (distance 4); on [2, 3], integral of v is +1 (distance 1). Total distance is |-4| + |1| = 5 meters.',
    [
      '-3 is the integral of v from 0 to 3, which is net displacement; distance counts every meter moved, so the backward motion on [0, 2] and the forward motion on [2, 3] must both be added.',
      '3 is the absolute value of the net displacement -3, but the particle reverses at t = 2; total distance integrates |v(t)|, adding 4 meters on [0, 2] and 1 meter on [2, 3].',
      '4 is the distance on [0, 2] only, while v < 0; after t = 2 the velocity is positive and the particle moves another 1 meter on [2, 3], which also counts toward total distance.',
    ],
    'calculate',
    () => approx(simpson((t) => Math.abs(2 * t - 4), 0, 3, 600), 5, 1e-4)
  ),
  item(8, '8.2', 'MP4', 'analytical',
    'A warehouse holds 120 boxes at t = 0. Boxes arrive at rate A(t) = 10 boxes/hour and ship out at rate S(t) = 4t boxes/hour. How many boxes are in the warehouse at t = 3?',
    '132 boxes',
    ['12 boxes', '150 boxes', '168 boxes'],
    'Net change is integral from 0 to 3 of (10 - 4t) dt = [10t - 2t^2]_0^3 = 30 - 18 = 12. Adding the initial 120 boxes gives 120 + 12 = 132 boxes.',
    [
      '12 is the net change, 30 boxes in minus 18 out over [0, 3]; the amount at t = 3 is the starting 120 boxes plus that net change, not the change alone.',
      '150 adds the 30 boxes that arrive but ignores shipments; the outflow integral of 4t from 0 to 3 is 2t^2 evaluated at 3, which is 18 boxes to subtract.',
      '168 adds the 18 boxes shipped out as if they arrived; shipments leave the warehouse, so the amount is 120 plus the 30 arriving minus the 18 leaving.',
    ],
    'calculate',
    () => approx(120 + simpson((t) => 10 - 4 * t, 0, 3), 132)
  ),
  item(8, '8.4', 'MP1', 'analytical',
    'Find the area of the region enclosed between y = 2x and y = x^2.',
    '4/3',
    ['2/3', '8/3', '4'],
    'The curves intersect at x = 0 and x = 2, with 2x >= x^2 on [0, 2]. Integrating (2x - x^2) from 0 to 2 gives [x^2 - x^3/3]_0^2 = 4 - 8/3 = 4/3.',
    [
      '2/3 is the integral of 2x - x^2 from 0 to 1 only; the curves meet where 2x = x^2, at x = 0 and x = 2, so the region runs all the way to x = 2.',
      '8/3 is the integral of x^2 from 0 to 2, the area under the lower curve; the area between curves integrates top minus bottom, 2x - x^2, on [0, 2].',
      '4 is the integral of 2x from 0 to 2, the area under the upper curve alone; the region between curves must subtract the area under y = x^2 on the same interval.',
    ],
    'calculate',
    () => approx(simpson((x) => 2 * x - x * x, 0, 2), 4 / 3)
  ),
  item(8, '8.4', 'MP1', 'analytical',
    'What is the total area bounded by y = x^3 - x and the x-axis on [-1, 1]?',
    '1/2',
    ['0', '1/4', '1'],
    'The curve crosses 0 at x = -1, 0, 1, lying above the axis on [-1, 0] and below on [0, 1]. By symmetry, total area is 2 * integral from 0 to 1 of (x - x^3) dx = 2(1/2 - 1/4) = 1/2.',
    [
      '0 is the signed integral, where the lobe above the axis on [-1, 0] cancels the lobe below it on [0, 1]; total area counts both lobes as positive.',
      '1/4 is the area of just one lobe, for example the integral of x^3 - x from -1 to 0; the curve has a second, equal lobe below the axis on [0, 1].',
      '1 is four times one lobe\'s area of 1/4, as if the symmetry doubling were applied twice; there are exactly two lobes, each with area 1/4, so they are added once.',
    ],
    'calculate',
    () => approx(simpson((x) => Math.abs(x ** 3 - x), -1, 1, 600), 0.5, 1e-4)
  ),
  item(8, '8.7', 'MP1', 'analytical',
    'The base of a solid is the region under y = 2x on [0, 3]. Cross sections perpendicular to the x-axis are squares. What is the volume?',
    '36',
    ['9', '18', '36 pi'],
    'Each square has side s(x) = 2x and area A(x) = 4x^2. Volume is integral from 0 to 3 of 4x^2 dx = [4x^3/3]_0^3 = 36.',
    [
      '9 is the integral of 2x from 0 to 3, the area of the triangular base; volume needs the area of each square slice, (2x)^2, integrated over [0, 3].',
      '18 integrates 2x^2, squaring x but not the 2; the side of each square is 2x, so its area is (2x)^2 = 4x^2 before integrating from 0 to 3.',
      'pi belongs to circular cross sections; each slice here is a square with side 2x and area 4x^2, so no factor of pi appears in the volume.',
    ],
    'calculate',
    () => approx(simpson((x) => (2 * x) ** 2, 0, 3), 36)
  ),
  item(8, '8.7', 'MP1', 'analytical',
    'A solid has base bounded by y = 3 - x, x = 0, and y = 0. Cross sections perpendicular to the x-axis are isosceles right triangles with one leg in the base. What is the volume?',
    '9/2',
    ['9', '27/4', '9 pi/2'],
    'Each triangle has leg b = 3 - x and area A(x) = (1/2)(3 - x)^2. Integrating from 0 to 3 gives (1/2)[-(3 - x)^3/3]_0^3 = (1/2)(27/3) = 9/2.',
    [
      '9 is the integral of (3 - x)^2, the area of a full square on each leg; an isosceles right triangle with leg 3 - x has half that area, (1/2)(3 - x)^2.',
      '27/4 uses the area formula (1/4)b^2 (which applies when the hypotenuse, not a leg, lies in the base).',
      'pi belongs to circular or semicircular cross sections; a right triangle with leg 3 - x has area (1/2)(3 - x)^2, so the volume has no factor of pi.',
    ],
    'calculate',
    () => approx(simpson((x) => 0.5 * (3 - x) ** 2, 0, 3), 4.5)
  ),
  item(8, '8.9', 'MP1', 'analytical',
    'The region bounded by y = x^2, y = 0, and x = 2 revolves about the x-axis. What is the volume of the solid?',
    '32 pi/5',
    ['8 pi/3', '16 pi/5', '64 pi/5'],
    'Using the disc method about the x-axis with radius R(x) = x^2 gives V = pi * integral from 0 to 2 of (x^2)^2 dx = pi * [x^5/5]_0^2 = 32 pi/5.',
    [
      '8 pi/3 integrates pi x^2, using the radius x^2 without squaring it; a disc\'s area is pi R^2 = pi (x^2)^2 = pi x^4, integrated from 0 to 2.',
      '16 pi/5 uses 2^4 = 16 when evaluating x^5/5 at x = 2; the antiderivative of x^4 is x^5/5, so the upper bound gives 2^5/5 = 32/5.',
      '64 pi/5 doubles the disc volume; the disc method is the integral of pi R^2 with no extra factor of 2, which appears only in the shell formula 2 pi r h.',
    ],
    'calculate',
    () => approx(Math.PI * simpson((x) => (x * x) ** 2, 0, 2), (32 * Math.PI) / 5)
  ),
  item(8, '8.9', 'MP1', 'analytical',
    'The region bounded by y = sqrt(x), y = 0, and x = 4 revolves about the y-axis. What is the volume?',
    '128 pi/5',
    ['64 pi/5', '32 pi/5', '256 pi/15'],
    'For 0 <= y <= 2, outer radius is R(y) = 4 and inner radius is r(y) = y^2. Washer volume is pi * integral from 0 to 2 of (16 - y^4) dy = pi(32 - 32/5) = 128 pi/5.',
    [
      '64 pi/5 is the shell integral with pi in place of 2 pi: pi times the integral from 0 to 4 of x sqrt(x) dx; a shell of radius x and height sqrt(x) has volume 2 pi x sqrt(x) dx.',
      '32 pi/5 is pi times the integral from 0 to 2 of y^4 dy, which is only the hollow inner part; the washer volume subtracts that cavity from the outer disk of radius 4, so the integrand is 16 - y^4.',
      '256 pi/15 squares the difference of the radii, pi(4 - y^2)^2, instead of subtracting the squares; a washer\'s area is pi R^2 - pi r^2, so the integrand must be pi(16 - y^4).',
    ],
    'calculate',
    () => approx(Math.PI * simpson((y) => 16 - y ** 4, 0, 2), (128 * Math.PI) / 5)
      && approx(Math.PI * simpson((x) => x * Math.sqrt(x), 0, 4), (64 * Math.PI) / 5, 1e-5)
      && approx(Math.PI * simpson((y) => (4 - y * y) ** 2, 0, 2), (256 * Math.PI) / 15, 1e-6)
  ),
];

const round4U5U8 = [
  // === UNIT 5 (Round 4: 10 items, 2 per topic route) ===
  item(5, '5.1', 'MP3', 'analytical',
    'Suppose f is differentiable everywhere, f(2) = 5, and f\'(x) <= 3 for all x. What is the largest possible value of f(6)?',
    '17',
    ['11', '23', '12'],
    'By the Mean Value Theorem on [2, 6], [f(6) - f(2)]/(6 - 2) = f\'(c) <= 3, so f(6) - 5 <= 12 and the largest possible value is f(6) = 17.',
    [
      '11 is 5 + 3(2), multiplying the slope bound by the starting input 2; the Mean Value Theorem uses the run from x = 2 to x = 6, which is 6 - 2 = 4 units long.',
      '23 is 5 + 3(6), using 6 as the run as if the interval started at x = 0; the change in f is bounded over [2, 6], whose length is 6 - 2 = 4, not 6.',
      '12 is 3(4), the largest possible increase in f over [2, 6], not the value of f(6); that increase still has to be added to the starting value f(2) = 5.',
    ],
    'justify',
    () => 5 + 3 * (6 - 2) === 17 && 5 + 3 * 2 === 11 && 5 + 3 * 6 === 23 && 3 * (6 - 2) === 12
  ),
  item(5, '5.1', 'MP3', 'analytical',
    'For f(x) = 1/x on [-1, 1], f\'(x) = -1/x^2 is never equal to [f(1) - f(-1)]/2 = 1. Why does this not contradict the Mean Value Theorem?',
    'f is not continuous at x = 0 in [-1, 1].',
    ['The secant slope is positive while f(x) is odd.', 'The interval [-1, 1] is symmetric around zero.', 'The derivative f\'(x) has no roots on [-1, 1].'],
    'MVT requires continuity on the entire closed interval [-1, 1] and differentiability on (-1, 1); because 1/x has an infinite discontinuity at x = 0, MVT does not apply.',
    [
      'Odd symmetry does not prevent MVT from applying; continuous odd functions like x^3 obey MVT on [-1, 1].',
      'Symmetry of the interval is not one of the MVT hypotheses; the theorem needs continuity on [-1, 1] and differentiability inside, and 1/x is undefined at x = 0.',
      'MVT promises a point where f\' equals the secant slope, here 1, not a point where f\' is 0; and it fails here because 1/x is not continuous at x = 0.',
    ],
    'justify'
  ),
  item(5, '5.2', 'MP1', 'analytical',
    'Find the absolute minimum value of f(x) = x + 4/x on the closed interval [1, 4].',
    '4',
    ['5', '2', '3'],
    'f\'(x) = 1 - 4/x^2 = 0 gives x = 2 in (1, 4). Comparing candidates f(1) = 5, f(2) = 4, and f(4) = 5 confirms the absolute minimum value is 4.',
    [
      '5 is the endpoint value at x = 1 and x = 4, which is the absolute maximum on [1, 4], not the minimum.',
      '2 is the x-value where the minimum occurs, not the minimum value; the question asks for f at that point, f(2) = 2 + 4/2, compared with f(1) and f(4).',
      '3 equals 2 + 4/2^2, which puts 4/x^2 from the derivative in place of 4/x; the function value at x = 2 is 2 + 4/2, and the endpoints give f(1) = f(4) = 5.',
    ],
    'calculate',
    () => {
      const f = (x) => x + 4 / x;
      return Math.min(f(1), f(2), f(4)) === 4;
    }
  ),
  item(5, '5.2', 'MP1', 'analytical',
    'Find the absolute maximum value of g(x) = x e^(-x) on [0, 3].',
    '1/e',
    ['0', '3/e^3', 'e'],
    'g\'(x) = (1 - x)e^(-x) = 0 at x = 1. Comparing g(0) = 0, g(1) = 1/e (~0.368), and g(3) = 3/e^3 (~0.149) shows the absolute maximum is 1/e.',
    [
      '0 is g(0), the smallest value on [0, 3], so it is the minimum; the maximum is where g\'(x) = e^(-x)(1 - x) changes from positive to negative, at x = 1.',
      '3/e^3 is the right endpoint value, about 0.15; g rises until x = 1 and then falls, so its largest value is g(1) = 1/e, about 0.37.',
      'e comes from evaluating 1 times e^(+1), dropping the negative sign in e^(-x); at the critical point x = 1 the value is 1 times e^(-1) = 1/e.',
    ],
    'calculate',
    () => {
      const g = (x) => x * Math.exp(-x);
      return approx(g(1), 1 / Math.E) && g(1) > g(0) && g(1) > g(3);
    }
  ),
  item(5, '5.3', 'MP2', 'tabular',
    'A continuous function f has f\'(x) > 0 on (-infinity, -1), f\'(-1) undefined, and f\'(x) < 0 on (-1, infinity). What occurs at x = -1?',
    'A local maximum at x = -1',
    ['A local minimum at x = -1', 'Neither a local maximum nor minimum', 'An inflection point at x = -1'],
    'Because f is continuous at x = -1 and f\' changes from positive to negative across x = -1, the First Derivative Test identifies a local maximum (for example, a sharp peak).',
    [
      'f\' goes from positive to negative at x = -1, so f rises and then falls; a local minimum needs the opposite change, from falling to rising.',
      'An undefined derivative at a continuous point can still be a local extremum whenever f\' changes sign.',
      'An inflection point is where concavity changes, a sign change in f\'\'; here f\' itself changes sign from positive to negative, which marks a local maximum of f.',
    ],
    'justify'
  ),
  item(5, '5.3', 'MP1', 'analytical',
    'On which interval is f(x) = ln(x)/x increasing for x > 0?',
    '0 < x < e',
    ['x > e', '0 < x < 1', 'x > 1'],
    'By the quotient rule, f\'(x) = (1 - ln x)/x^2. For x > 0, f\'(x) > 0 when 1 - ln x > 0, i.e., ln x < 1, which is 0 < x < e.',
    [
      'f\'(x) = (1 - ln x)/x^2, and for x > e, ln x > 1, so f\' < 0 and f is decreasing; the function increases only where ln x < 1.',
      '0 < x < 1 is where f(x) = ln(x)/x is negative, but increasing depends on f\' = (1 - ln x)/x^2, which is positive on a longer interval up to x = e.',
      'x > 1 is where f is positive, but f\' = (1 - ln x)/x^2 turns negative after x = e, so f increases only up to e and decreases after.',
    ],
    'analyze',
    () => {
      const df = (x) => (1 - Math.log(x)) / (x * x);
      return df(1) > 0 && df(2) > 0 && approx(df(Math.E), 0) && df(4) < 0;
    }
  ),
  item(5, '5.6', 'MP1', 'analytical',
    'For f(x) = x^4 - 6x^2 + 5, on which interval is the graph of f concave down?',
    '(-1, 1)',
    ['(-sqrt(3), sqrt(3))', '(-infinity, -1) and (1, infinity)', '(0, infinity)'],
    'Differentiating twice gives f\'(x) = 4x^3 - 12x and f\'\'(x) = 12x^2 - 12 = 12(x - 1)(x + 1), which is strictly negative on the interval (-1, 1).',
    [
      '+/- sqrt(3) are zeros of f\'(x) = 4x^3 - 12x, which locate extrema; concavity depends on f\'\'(x) = 12x^2 - 12, which is negative only between -1 and 1.',
      'On those intervals f\'\'(x) = 12x^2 - 12 is positive, so the graph is concave up there; concave down needs f\'\' < 0, which happens between the zeros of f\'\'.',
      'f\'\'(x) = 12x^2 - 12 is positive for x > 1, so the graph is not concave down on all of (0, infinity); the sign of f\'\' changes at x = -1 and x = 1.',
    ],
    'analyze',
    () => {
      const d2 = (x) => 12 * x * x - 12;
      return d2(0) < 0 && d2(-2) > 0 && d2(2) > 0 && d2(1) === 0 && d2(-1) === 0;
    }
  ),
  item(5, '5.6', 'MP3', 'analytical',
    'Suppose f\'(4) = 0 and f\'\'(4) = 5. Which conclusion is justified by the Second Derivative Test?',
    'f has a local minimum at x = 4.',
    ['f has a local maximum at x = 4.', 'f has an inflection point at x = 4.', 'The Second Derivative Test is inconclusive at x = 4.'],
    'Because f\'(4) = 0 (horizontal tangent) and f\'\'(4) > 0 (concave up), the graph sits at the bottom of a local trough, confirming a local minimum at x = 4.',
    [
      'A local maximum needs f\'(4) = 0 with f\'\'(4) < 0, concave down; here f\'\'(4) = 5 is positive, so the graph is concave up at the critical point.',
      'An inflection point needs f\'\' to change sign, and f\'\'(4) = 5 is not even zero; with f\'(4) = 0 and f\'\'(4) > 0 the test classifies the critical point instead.',
      'The test is inconclusive only when f\'\'(c) = 0; here f\'\'(4) = 5 is positive, so the test gives a definite answer about the critical point x = 4.',
    ],
    'justify'
  ),
  item(5, '5.9', 'MP1', 'analytical',
    'An open-top box with a square base of side x and height h must have volume 32 cm^3. What base side x minimizes the surface area S = x^2 + 4xh?',
    'x = 4 cm',
    ['x = 2 cm', 'x = 8 cm', 'x = 32^(1/3) cm'],
    'Since h = 32/x^2, S(x) = x^2 + 128/x. Setting S\'(x) = 2x - 128/x^2 = 0 gives x^3 = 64, so x = 4 cm (with S\'\'(4) = 2 + 256/64 = 6 > 0 confirming a minimum).',
    [
      'x = 2 forces h = 32/4 = 8, so S = 4 + 4(2)(8) = 68, more than at the optimum; setting S\'(x) = 2x - 128/x^2 = 0 gives the minimizing side.',
      'x = 8 forces h = 32/64 = 0.5, so S = 64 + 4(8)(0.5) = 80, more than at the optimum; the minimum is where S\'(x) = 2x - 128/x^2 equals zero.',
      '32^(1/3) makes the box a cube, which is not optimal for an open top; with S = x^2 + 128/x, setting S\' = 0 gives x^3 = 64, not x^3 = 32.',
    ],
    'optimize',
    () => {
      const S = (x) => x * x + 128 / x;
      return approx(S(4), 48) && S(3.9) > S(4) && S(4.1) > S(4);
    }
  ),
  item(5, '5.9', 'MP2', 'graphical-text',
    'The graph of f\' has a local minimum at x = 2 and crosses the x-axis from negative to positive at x = 5. Which statement about f is true?',
    'f has an inflection point at x = 2 and a local minimum at x = 5.',
    ['f has a local minimum at x = 2 and an inflection point at x = 5.', 'f has local minima at both x = 2 and x = 5.', 'f has an inflection point at x = 5 and a local maximum at x = 2.'],
    'A local extremum of f\' means f\'\' changes sign (inflection point of f at x = 2), while f\' crossing from negative to positive gives a local minimum of f at x = 5.',
    [
      'This swaps the roles: a local minimum of f\' is where f\'\' changes sign, an inflection point of f, while f\' crossing zero from negative to positive marks f\'s minimum.',
      'An extremum of f\' indicates where concavity of f changes, not where f itself reaches a local minimum.',
      'f\' crossing from negative to positive at x = 5 makes f fall then rise, a local minimum; and x = 2, a minimum of f\', is an inflection point of f, not a maximum.',
    ],
    'translate'
  ),

  // === UNIT 6 (Round 4: 10 items, 2 per topic route) ===
  item(6, '6.1', 'MP2', 'analytical',
    'A pump drains water from a tank at rate D(t) = 6 - 0.5t liters/min for 0 <= t <= 12. How many liters drain during the first 6 minutes?',
    '27 liters',
    ['18 liters', '36 liters', '3 liters'],
    'Total water drained equals the definite integral of the drainage rate D(t) from 0 to 6: [6t - 0.25t^2]_0^6 = 36 - 9 = 27 liters.',
    [
      '18 liters multiplies the ending rate D(6) = 3 by 6 minutes, undercounting the earlier faster drainage.',
      '36 is the starting rate 6 L/min times 6 minutes, as if the rate never dropped; the rate falls to 3 L/min, so the amount is the integral of 6 - 0.5t from 0 to 6.',
      '3 is D(6), the drain rate in liters per minute at t = 6, not an amount; the liters drained come from integrating the rate over the first 6 minutes.',
    ],
    'calculate',
    () => approx(simpson((t) => 6 - 0.5 * t, 0, 6), 27)
  ),
  item(6, '6.1', 'MP3', 'verbal',
    'An object\'s acceleration is a(t) m/s^2 for t in seconds. What does integral from 2 to 7 of a(t) dt represent?',
    'The net change in velocity from t = 2 to t = 7 seconds',
    ['The object\'s velocity at the instant t = 7 seconds', 'The total distance traveled from t = 2 to t = 7 seconds', 'The average acceleration from t = 2 to t = 7 seconds'],
    'Because a(t) = v\'(t), by the Net Change Theorem the definite integral of a(t) from 2 to 7 equals v(7) - v(2), the net change in velocity.',
    [
      'The integral of acceleration gives a change in velocity; to get v(7) you would add that change to the starting velocity v(2), which is not given here.',
      'Distance comes from integrating speed |v(t)|; integrating acceleration a(t) gives how much the velocity changed between t = 2 and t = 7.',
      'Average acceleration is that integral divided by the elapsed time 7 - 2 = 5 seconds; the integral itself is the net change in velocity over the interval.',
    ],
    'interpret'
  ),
  item(6, '6.2', 'MP3', 'verbal',
    'Suppose f is continuous, positive, increasing, and concave up on [a, b]. Which statement about Riemann and trapezoidal sums on [a, b] is always true?',
    'Left sum < Exact integral < Right sum, and Trapezoidal sum > Exact integral.',
    ['Right sum < Exact integral < Left sum, and Trapezoidal sum < Exact integral.', 'Left sum < Exact integral < Right sum, and Trapezoidal sum < Exact integral.', 'Trapezoidal sum < Left sum < Exact integral < Right sum.'],
    'Because f is increasing, left rectangles lie below and right rectangles lie above the curve; because f is concave up, secant chords lie above the curve so trapezoids overestimate.',
    [
      'For an increasing function the left sum underestimates and the right sum overestimates, and a concave-up curve lies below its chords, so trapezoids overestimate.',
      'The Riemann part is right, but a concave-up curve sags below each chord, so each trapezoid\'s top lies above the curve and the trapezoidal sum overestimates.',
      'For an increasing function, the trapezoidal sum is the average of the left and right sums, so it always lies between them.',
    ],
    'justify'
  ),
  item(6, '6.2', 'MP2', 'analytical',
    'Which definite integral equals lim as n approaches infinity of sum from k = 1 to n of (2/n) * (1 + 2k/n)^3?',
    'Integral from 1 to 3 of x^3 dx',
    ['Integral from 0 to 2 of x^3 dx', 'Integral from 1 to 2 of (1 + 2x)^3 dx', 'Integral from 0 to 3 of x^3 dx'],
    'With Delta x = 2/n and sample points x_k = 1 + k(2/n) spanning from 1 to 1 + 2 = 3, the Riemann sum converges to integral from 1 to 3 of x^3 dx.',
    [
      'The sample points are x_k = 1 + 2k/n, which start at 1 and end at 3; dropping the +1 shifts the interval to [0, 2], which describes a different sum.',
      'Here the whole quantity 1 + 2k/n plays the role of x, with width 2/n, so the integrand is x^3 on [1, 3]; (1 + 2x)^3 on [1, 2] does not match that sum.',
      'The width of each piece is 2/n, so the interval has length 2, and x_k = 1 + 2k/n runs from 1 to 3; an interval from 0 to 3 would have length 3.',
    ],
    'translate',
    () => {
      const n = 2000;
      let rSum = 0;
      for (let k = 1; k <= n; k += 1) rSum += (2 / n) * (1 + (2 * k) / n) ** 3;
      return approx(rSum, (3 ** 4 - 1 ** 4) / 4, 0.05);
    }
  ),
  item(6, '6.4', 'MP1', 'analytical',
    'Let g(x) = integral from 0 to x of f(t) dt, where f(t) = t^2 - 4. At which x > 0 does g(x) attain a local minimum?',
    'x = 2',
    ['x = 0', 'x = 4', 'x = -2'],
    'By FTC Part 1, g\'(x) = f(x) = x^2 - 4, which changes from negative to positive at x = 2, giving a local minimum of g at x = 2.',
    [
      'At x = 0, g\'(0) = 0^2 - 4 = -4, so g is decreasing there, not at a minimum; a local minimum needs g\' = t^2 - 4 to change from negative to positive.',
      'At x = 4, g\'(4) = 16 - 4 = 12 is positive, so g is increasing and has no extremum there; g\' changes sign only where x^2 - 4 = 0.',
      'x = -2 is not positive, and g\' = x^2 - 4 changes from positive to negative there, which would be a local maximum of g, not a minimum.',
    ],
    'analyze',
    () => (1.9 ** 2 - 4 < 0) && (2.1 ** 2 - 4 > 0)
  ),
  item(6, '6.4', 'MP1', 'analytical',
    'Given f\'(x) is continuous, f(1) = 4, and integral from 1 to 5 of f\'(x) dx = -9, what is f(5)?',
    '-5',
    ['13', '-13', '5'],
    'By the Fundamental Theorem of Calculus Part 2, f(5) - f(1) = integral from 1 to 5 of f\'(x) dx = -9, so f(5) = 4 + (-9) = -5.',
    [
      '13 adds 9, but the integral of f\' from 1 to 5 is -9, the change f(5) - f(1); so f(5) = 4 + (-9), and the change is a decrease.',
      '-13 subtracts the starting value 4 from -9; the Fundamental Theorem gives f(5) = f(1) plus the change, which is 4 + (-9), not -9 - 4.',
      '5 is the absolute value of the correct result; f(5) = f(1) + (-9) = 4 - 9 is negative, and an integral of f\' keeps its sign.',
    ],
    'calculate',
    () => 4 + (-9) === -5
  ),
  item(6, '6.6', 'MP1', 'analytical',
    'Suppose integral from 0 to 6 of f(x) dx = 14 and integral from 2 to 6 of f(x) dx = 5. What is integral from 2 to 0 of f(x) dx?',
    '-9',
    ['9', '-19', '19'],
    'By additivity, integral from 0 to 2 of f(x) dx = 14 - 5 = 9. Reversing the limits from 2 to 0 negates the value, giving -9.',
    [
      '9 is the integral from 0 to 2, found as 14 - 5; reversing the limits to go from 2 to 0 changes the sign of the integral.',
      '-19 adds 14 and 5, but the [0, 2] piece is the whole [0, 6] minus the [2, 6] piece, 14 - 5; the reversed limits then change its sign.',
      '19 adds the two integrals and keeps the sign; the [0, 2] piece is 14 - 5 = 9, and integrating from 2 down to 0 makes it negative.',
    ],
    'calculate',
    () => -(14 - 5) === -9
  ),
  item(6, '6.6', 'MP1', 'analytical',
    'Evaluate integral from -2 to 3 of |x| dx.',
    '6.5',
    ['2.5', '13.0', '5.0'],
    'Split the piecewise absolute-value integral at x = 0: integral from -2 to 0 of (-x) dx plus integral from 0 to 3 of x dx = 2 + 4.5 = 6.5.',
    [
      '2.5 integrates x without the absolute value, letting the negative interval cancel part of the positive interval.',
      '13.0 drops the 1/2: |x| forms two triangles, with areas (1/2)(2)(2) = 2 on [-2, 0] and (1/2)(3)(3) = 4.5 on [0, 3].',
      '5.0 adds the distances 2 + 3, which is the width of the interval, not an area; the region under |x| is two triangles with areas 2 and 4.5.',
    ],
    'calculate',
    () => approx(simpson((x) => Math.abs(x), -2, 3, 600), 6.5, 1e-4)
  ),
  item(6, '6.8', 'MP1', 'analytical',
    'Evaluate the definite integral from 1 to e of [ln(x)]/x dx.',
    '1/2',
    ['1', '(e^2 - 1)/2', '0'],
    'Let u = ln(x), du = (1/x) dx. Bounds change from x = 1, e to u = 0, 1, giving integral from 0 to 1 of u du = [u^2/2]_0^1 = 1/2.',
    [
      '1 uses u^2, not u^2/2, as the antiderivative of u; the power rule for integrals divides by the new exponent, so the u-integral from 0 to 1 is half of what this choice gives.',
      '(e^2 - 1)/2 keeps the x-bounds 1 and e after switching to u; with u = ln(x) the bounds must also change, to u = ln(1) = 0 and u = ln(e) = 1, before evaluating u^2/2.',
      '0 uses u = ln(1) = 0 for both bounds, so the integral collapses to zero width; the upper bound x = e becomes u = ln(e) = 1, and the integral of u from 0 to 1 is positive.',
    ],
    'calculate',
    () => approx(simpson((x) => Math.log(x) / x, 1, Math.E), 0.5, 1e-5)
      && approx((Math.E ** 2) / 2 - 1 / 2, (Math.E ** 2 - 1) / 2)
  ),
  item(6, '6.8', 'MP1', 'analytical',
    'Evaluate the indefinite integral of x/(x^2 + 4) dx.',
    '(1/2)ln(x^2 + 4) + C',
    ['ln(x^2 + 4) + C', '2 ln(x^2 + 4) + C', '(1/2)arctan(x/2) + C'],
    'Let u = x^2 + 4, so du = 2x dx and x dx = (1/2) du. Integrating (1/2)(1/u) du yields (1/2)ln(x^2 + 4) + C (absolute value unneeded since x^2 + 4 > 0).',
    [
      'With u = x^2 + 4, du = 2x dx, so x dx = (1/2) du; this answer drops that 1/2, and its derivative is 2x/(x^2 + 4), twice the integrand.',
      'This multiplies by 2 instead of dividing; x dx = (1/2) du, so the antiderivative has a factor 1/2, and this answer\'s derivative is four times the integrand.',
      'arctan comes from integrating 1/(x^2 + 4) with a constant numerator; here the numerator x is the derivative\'s partner, which signals u-substitution and a logarithm.',
    ],
    'calculate',
    () => {
      const F = (x) => 0.5 * Math.log(x * x + 4);
      const x = 1.5;
      return approx((F(x + 1e-6) - F(x - 1e-6)) / 2e-6, x / (x * x + 4), 1e-4);
    }
  ),

  // === UNIT 7 (Round 4: 10 items, 2 per topic route) ===
  item(7, '7.1', 'MP3', 'analytical',
    'A quantity y satisfies dy/dt = 0.5y(10 - y). If y(0) = 14, how does y(t) behave as t increases?',
    'y(t) decreases toward 10.',
    ['y(t) increases without bound.', 'y(t) decreases toward 0.', 'y(t) remains constant at 14.'],
    'For y > 10, 10 - y < 0 so dy/dt < 0. As y decreases toward the stable equilibrium y = 10, dy/dt approaches 0 and y(t) approaches 10 from above.',
    [
      'Because 10 - 14 = -4 < 0, the derivative is negative above y = 10, so y decreases rather than growing.',
      'Solutions cannot cross the equilibrium y = 10; starting above it at 14, where dy/dt = 0.5(14)(-4) is negative, y falls but levels off at 10, never reaching 0.',
      'A constant solution needs dy/dt = 0, which happens only at y = 0 and y = 10; at y = 14 the rate 0.5(14)(10 - 14) = -28 is not zero, so y changes.',
    ],
    'analyze',
    () => 0.5 * 14 * (10 - 14) < 0 && 0.5 * 10 * (10 - 10) === 0
  ),
  item(7, '7.1', 'MP2', 'analytical',
    'A substance decays so its mass M satisfies dM/dt = -0.2M, with M(0) = 50 grams. What is the initial rate of decay at t = 0?',
    '-10 grams per unit time',
    ['-0.2 grams per unit time', '-50 grams per unit time', '10 grams per unit time'],
    'Evaluating the differential equation dM/dt = -0.2M directly at the initial mass M(0) = 50 gives dM/dt = -0.2(50) = -10 grams per unit time.',
    [
      '-0.2 is the relative rate k, the fraction lost per unit time; the actual rate in grams is dM/dt = -0.2M, which at M(0) = 50 is -0.2 times 50.',
      '-50 is just the starting mass with a minus sign; the rate is the decay constant times the mass, dM/dt = -0.2(50), so the factor 0.2 must be included.',
      'The size is right but the sign is wrong; dM/dt = -0.2M is negative whenever M is positive, because the mass is decreasing, so the rate carries a minus sign.',
    ],
    'calculate',
    () => approx(-0.2 * 50, -10)
  ),
  item(7, '7.2', 'MP3', 'analytical',
    'Which particular solution satisfies both dy/dx = 2y/x (for x > 0) and y(2) = 12?',
    'y = 3x^2',
    ['y = 6x', 'y = 3x^2 + 12', 'y = 12e^(2x)'],
    'For y = 3x^2, dy/dx = 6x and 2y/x = 2(3x^2)/x = 6x, so the differential equation holds, and y(2) = 3(4) = 12 matches the initial condition.',
    [
      'y = 6x passes through (2, 12), but its derivative is 6 while 2y/x = 2(6x)/x = 12, so it does not satisfy the differential equation.',
      'This fails the condition, since y(2) = 12 + 12 = 24, and its derivative 6x does not equal 2y/x = 6x + 24/x, so the added constant breaks the equation.',
      '12e^(2x) solves dy/dx = 2y, without the division by x; it also gives y(2) = 12e^4, not 12, so it fails both the equation and the condition.',
    ],
    'verify',
    () => {
      const y = (x) => 3 * x * x;
      const dy = (x) => 6 * x;
      return y(2) === 12 && approx(dy(3), (2 * y(3)) / 3);
    }
  ),
  item(7, '7.2', 'MP3', 'analytical',
    'If y = f(x) satisfies dy/dx = x^2 - y and f(2) = 1, what is d^2y/dx^2 at the point (2, 1)?',
    '1',
    ['3', '4', '-3'],
    'Differentiating implicitly gives d^2y/dx^2 = 2x - dy/dx. At (2, 1), dy/dx = 2^2 - 1 = 3, so d^2y/dx^2 = 2(2) - 3 = 1.',
    [
      '3 is dy/dx = 2^2 - 1 at (2, 1), the first derivative; the second derivative differentiates x^2 - y again, giving 2x - dy/dx.',
      '4 is 2x at x = 2 without the second term; differentiating x^2 - y gives 2x - dy/dx, and dy/dx = 3 at (2, 1) must be subtracted.',
      '-3 keeps only -dy/dx and drops 2x, the derivative of x^2; the second derivative is 2x - dy/dx, which is 4 - 3 at the point (2, 1).',
    ],
    'calculate',
    () => {
      const dydx = 2 * 2 - 1;
      return 2 * 2 - dydx === 1;
    }
  ),
  item(7, '7.4', 'MP2', 'graphical-text',
    'In a slope field, segments are positive in Quadrants I and III, negative in Quadrants II and IV, and horizontal along both coordinate axes. Which differential equation fits?',
    'dy/dx = xy',
    ['dy/dx = x/y', 'dy/dx = x + y', 'dy/dx = x^2 y'],
    'The product xy is positive when x and y share a sign (Q I and III), negative when they have opposite signs (Q II and IV), and zero whenever x = 0 or y = 0.',
    [
      'x/y is undefined on the x-axis, where y = 0, so it cannot give horizontal segments there; it is horizontal only along the y-axis, so it matches just one of the two axes.',
      'x + y is negative throughout Quadrant III and is zero along the line y = -x, not along the axes; on the x-axis its slope is x, not 0.',
      'Because x^2 is never negative, x^2 y has the sign of y: positive in Quadrant II and negative in Quadrant III, the opposite of the described pattern.',
    ],
    'translate',
    () => (1 * 1 > 0) && ((-1) * (-1) > 0) && ((-1) * 1 < 0) && (1 * (-1) < 0) && (0 * 3 === 0) && (3 * 0 === 0)
  ),
  item(7, '7.4', 'MP3', 'analytical',
    'For dy/dx = (y - 1)(y - 4), along which horizontal lines are all slope-field segments horizontal?',
    'y = 1 and y = 4',
    ['y = -1 and y = -4', 'x = 1 and x = 4', 'y = 2.5 only'],
    'Horizontal segments occur where dy/dx = 0, so (y - 1)(y - 4) = 0 yields the equilibrium lines y = 1 and y = 4.',
    [
      'These flip the signs of the roots; (y - 1)(y - 4) is zero when y = 1 or y = 4, and at y = -1 it equals (-2)(-5) = 10, not 0.',
      'The equation depends on y rather than x, so the zero-slope lines are horizontal (y = 1, y = 4), not vertical.',
      'At y = 2.5 the slope is (1.5)(-1.5) = -2.25, not 0; 2.5 is midway between the equilibria, where the segments are steepest downward.',
    ],
    'analyze',
    () => (1 - 1) * (1 - 4) === 0 && (4 - 1) * (4 - 4) === 0
  ),
  item(7, '7.6', 'MP1', 'analytical',
    'Solve the initial-value problem dy/dx = (3x^2)/(2y) with y(1) = -2.',
    'y = -sqrt(x^3 + 3)',
    ['y = sqrt(x^3 + 3)', 'y = -sqrt(x^3 + 4)', 'y = -sqrt(3x^3 + 1)'],
    'Separating gives 2y dy = 3x^2 dx, so y^2 = x^3 + C. Applying y(1) = -2 gives 4 = 1 + C => C = 3. Because y(1) < 0, choose the negative branch y = -sqrt(x^3 + 3).',
    [
      'The positive square-root branch gives y(1) = +2 instead of matching the negative initial value y(1) = -2.',
      'This sets C = 4 from y^2 = 4 without subtracting x^3 = 1; from y^2 = x^3 + C and y(1) = -2, the condition gives 4 = 1 + C.',
      'This integrates 3x^2 as 3x^3; the antiderivative of 3x^2 is x^3, so separating 2y dy = 3x^2 dx gives y^2 = x^3 + C.',
    ],
    'calculate',
    () => {
      const y = (x) => -Math.sqrt(x ** 3 + 3);
      const x = 1.5;
      const dy = (y(x + 1e-6) - y(x - 1e-6)) / 2e-6;
      return approx(y(1), -2) && approx(dy, (3 * x * x) / (2 * y(x)), 1e-4);
    }
  ),
  item(7, '7.6', 'MP1', 'analytical',
    'Solve the separable differential equation dy/dx = e^(x - y) with initial condition y(0) = 0.',
    'y = ln(e^x)',
    ['y = e^x - 1', 'y = ln(e^x + 1)', 'y = x + 1'],
    'Rewrite dy/dx = e^x / e^y, separate to e^y dy = e^x dx, and integrate to get e^y = e^x + C. From y(0) = 0, 1 = 1 + C so C = 0 and y = ln(e^x) = x.',
    [
      'This treats e^y as if it were y; separating gives e^y dy = e^x dx, so e^y = e^x + C, and the condition y(0) = 0 gives C = 0 before taking ln.',
      'This uses C = 1, which gives y(0) = ln(2), not 0; from e^y = e^x + C and y(0) = 0 the condition is 1 = 1 + C, so C = 0.',
      'y = x + 1 gives y(0) = 1, failing the condition y(0) = 0, and its derivative 1 differs from e^(x - y) = e^(-1) at every point.',
    ],
    'calculate',
    () => {
      const y = (x) => Math.log(Math.exp(x));
      return approx(y(0), 0) && approx(1, Math.exp(2 - y(2)));
    }
  ),
  item(7, '7.8', 'MP1', 'analytical',
    'A radioactive sample obeys dA/dt = kA and drops from 80 mg to 20 mg in 10 days. What is its half-life?',
    '5 days',
    ['2.5 days', '10 days', '20 days'],
    'Dropping from 80 mg to 20 mg is a factor of 1/4 = (1/2)^2, which equals two half-lives in 10 days, so one half-life is 10/2 = 5 days.',
    [
      '2.5 divides 10 days by 4; dropping to one quarter takes two halvings, since (1/2)^2 = 1/4, so 10 days is two half-lives, not four.',
      '10 days is the time to fall to one quarter, from 80 to 20 mg; one half-life takes it only from 80 to 40 mg, which is half that time.',
      '20 days doubles the interval; the sample halves twice in 10 days (80 to 40 to 20), so each half-life is shorter than 10 days, not longer.',
    ],
    'calculate',
    () => {
      const k = Math.log(20 / 80) / 10;
      const halfLife = Math.log(0.5) / k;
      return approx(halfLife, 5);
    }
  ),
  item(7, '7.8', 'MP2', 'analytical',
    'A population satisfies dP/dt = 0.04P(1 - P/600). What is the maximum possible growth rate dP/dt (for 0 <= P <= 600)?',
    '6',
    ['12', '24', '300'],
    'Logistic growth reaches its maximum rate at half the carrying capacity P = K/2 = 300, where dP/dt = 0.04(300)(1 - 300/600) = 12(0.5) = 6.',
    [
      '12 is 0.04 times 300 without the factor (1 - P/600); at P = 300 that factor is 1/2, so the growth rate is half of 12.',
      '24 is 0.04 times 600, using the carrying capacity; growth is fastest at P = 300, where dP/dt = 0.04(300)(1 - 300/600).',
      '300 is the population where growth is fastest, not the rate itself; the question asks for dP/dt at that population, 0.04(300)(1/2).',
    ],
    'calculate',
    () => approx(0.04 * 300 * (1 - 300 / 600), 6)
  ),

  // === UNIT 8 (Round 4: 10 items, 2 per topic route) ===
  item(8, '8.1', 'MP1', 'analytical',
    'What is the average value of f(x) = e^(2x) on [0, ln 3]?',
    '4 / ln(3)',
    ['8 / ln(3)', '4', '9 / (2 ln(3))'],
    'The definite integral is [(1/2)e^(2x)]_0^(ln 3) = (1/2)(9 - 1) = 4. Dividing by interval width ln(3) - 0 gives 4 / ln(3).',
    [
      '8 / ln(3) uses e^(2x) as its own antiderivative; by the chain rule in reverse, an antiderivative of e^(2x) is (1/2)e^(2x), so the integral is half of e^(2 ln 3) - e^0.',
      '4 is the value of the definite integral, the total accumulation on [0, ln 3]; an average value divides that integral by the interval length ln(3) - 0.',
      '9 / (2 ln(3)) treats the lower limit as contributing nothing, using (1/2)e^(2 ln 3) = 9/2 alone; at x = 0 the antiderivative is (1/2)e^0 = 1/2, which must be subtracted.',
    ],
    'calculate',
    () => approx(simpson((x) => Math.exp(2 * x), 0, Math.log(3)) / Math.log(3), 4 / Math.log(3), 1e-5)
      && approx((Math.exp(2 * Math.log(3)) - 1) / Math.log(3), 8 / Math.log(3), 1e-9)
      && approx((0.5 * Math.exp(2 * Math.log(3))) / Math.log(3), 9 / (2 * Math.log(3)))
  ),
  item(8, '8.1', 'MP2', 'analytical',
    'For f(x) = 3x^2 on [0, 2], what value c in (0, 2) satisfies the Mean Value Theorem for Integrals (f(c) equals the average value of f on [0, 2])?',
    '2/sqrt(3)',
    ['1', '4', '4/sqrt(3)'],
    'The average value is (1/2) integral from 0 to 2 of 3x^2 dx = (1/2)(8) = 4. Setting 3c^2 = 4 gives c = 2/sqrt(3) in (0, 2).',
    [
      '1 is the midpoint of [0, 2], but f(1) = 3 while the average value is (1/2) times the integral, 8/2 = 4; c must solve 3c^2 = 4.',
      '4 is the average value of f, an output; the question asks for the input c in (0, 2) where f(c) = 4, and 4 is not even inside the interval.',
      '4/sqrt(3) takes the square root of the denominator 3 without taking the square root of the numerator 4 in c^2 = 4/3.',
    ],
    'calculate',
    () => {
      const avg = simpson((x) => 3 * x * x, 0, 2) / 2;
      const c = 2 / Math.sqrt(3);
      return approx(3 * c * c, avg);
    }
  ),
  item(8, '8.2', 'MP1', 'analytical',
    'A particle starts at x(0) = 3 and has velocity v(t) = 6t - 3t^2 for t >= 0. What is its position at t = 3?',
    '3',
    ['0', '11', '-9'],
    'Displacement is integral from 0 to 3 of (6t - 3t^2) dt = [3t^2 - t^3]_0^3 = 27 - 27 = 0. Thus x(3) = 3 + 0 = 3.',
    [
      '0 is the net displacement, the integral of v from 0 to 3; position at t = 3 is the starting position x(0) = 3 plus that displacement, so the start cannot be left out.',
      '11 adds the total distance traveled, 4 + 4 = 8, to the start; position uses the signed integral of v, so the backward motion on [2, 3] cancels the forward motion on [0, 2].',
      '-9 is the velocity v(3) = 18 - 27, a rate at one instant; position comes from accumulating velocity, x(0) plus the integral of v(t) from 0 to 3, not from v at t = 3.',
    ],
    'calculate',
    () => approx(3 + simpson((t) => 6 * t - 3 * t * t, 0, 3), 3)
      && approx(3 + simpson((t) => Math.abs(6 * t - 3 * t * t), 0, 3, 600), 11, 1e-4)
      && 6 * 3 - 3 * 3 * 3 === -9
  ),
  item(8, '8.2', 'MP1', 'analytical',
    'For a particle with velocity v(t) = 6t - 3t^2 on [0, 3], what is the total distance traveled?',
    '8',
    ['0', '4', '54'],
    'v(t) = 3t(2 - t) changes sign at t = 2. Distance on [0, 2] is [3t^2 - t^3]_0^2 = 4, and on [2, 3] is |0 - 4| = 4, so total distance is 4 + 4 = 8.',
    [
      '0 is the signed displacement over [0, 3], where the forward and backward motion cancel; distance integrates speed |v(t)|, so the backward part counts as positive.',
      '4 counts only the forward distance on [0, 2] and omits the return trip on [2, 3]; after v changes sign at t = 2 the particle moves back 4 more units, which also counts.',
      '54 makes every term positive, integrating 6t + 3t^2; the absolute value applies to the whole velocity, |6t - 3t^2|, so split at t = 2 where v changes sign instead.',
    ],
    'calculate',
    () => approx(simpson((t) => Math.abs(6 * t - 3 * t * t), 0, 3, 600), 8, 1e-4)
      && approx(simpson((t) => 6 * t + 3 * t * t, 0, 3), 54, 1e-6)
  ),
  item(8, '8.4', 'MP1', 'analytical',
    'Find the area of the region enclosed by x = y^2 and x = y + 2.',
    '9/2',
    ['-9/2', '3/2', '3'],
    'Set y^2 = y + 2 => (y - 2)(y + 1) = 0, so y ranges from -1 to 2 with y + 2 >= y^2. Integrating (y + 2 - y^2) dy from -1 to 2 gives [y^2/2 + 2y - y^3/3]_{-1}^2 = (2 + 4 - 8/3) - (1/2 - 2 + 1/3) = 9/2.',
    [
      '-9/2 integrates y^2 - (y + 2), the left curve minus the right one; with horizontal strips the length is right minus left, and an area can never be negative.',
      '3/2 factors y^2 - y - 2 as (y + 2)(y - 1), giving bounds y = -2 and y = 1; the correct factors are (y - 2)(y + 1), so the curves meet at y = -1 and y = 2.',
      '3 is only the length of the y-interval, 2 - (-1); the area adds up strips whose length is the horizontal gap (y + 2) - y^2, so that gap must be integrated over the interval.',
    ],
    'calculate',
    () => approx(simpson((y) => y + 2 - y * y, -1, 2), 4.5)
      && approx(simpson((y) => y * y - y - 2, -1, 2), -4.5) && approx(simpson((y) => y + 2 - y * y, -2, 1), 1.5)
  ),
  item(8, '8.4', 'MP2', 'analytical',
    'The curves y = sin(x) and y = cos(x) intersect at x = pi/4 on [0, pi/2]. Which expression gives the total area between them on [0, pi/2]?',
    'Integral_0^(pi/4) (cos x - sin x) dx + Integral_(pi/4)^(pi/2) (sin x - cos x) dx',
    ['Integral_0^(pi/2) (cos x - sin x) dx', 'Integral_0^(pi/2) (sin x - cos x) dx', 'Integral_0^(pi/4) (sin x - cos x) dx + Integral_(pi/4)^(pi/2) (cos x - sin x) dx'],
    'Because cos(x) >= sin(x) on [0, pi/4] and sin(x) >= cos(x) on [pi/4, pi/2], splitting at x = pi/4 with upper minus lower keeps both integrands nonnegative (total area 2sqrt(2) - 2).',
    [
      'cos x is on top only until pi/4; after that sin x is larger, so this single integral counts that part as negative and the two halves cancel to 0.',
      'sin x is on top only after pi/4; over the whole interval the positive and negative parts cancel to 0, so total area needs a split at pi/4.',
      'This uses bottom minus top on each piece: cos x is larger on [0, pi/4] and sin x on [pi/4, pi/2], so both pieces come out negative.',
    ],
    'translate',
    () => {
      const a1 = simpson((x) => Math.cos(x) - Math.sin(x), 0, Math.PI / 4);
      const a2 = simpson((x) => Math.sin(x) - Math.cos(x), Math.PI / 4, Math.PI / 2);
      return approx(a1 + a2, 2 * Math.sqrt(2) - 2, 1e-5) && a1 > 0 && a2 > 0;
    }
  ),
  item(8, '8.7', 'MP1', 'analytical',
    'A solid has base bounded by y = x, y = 0, and x = 2. Cross sections perpendicular to the x-axis are semicircles with diameters in the base. What is the volume?',
    'pi/3',
    ['4 pi/3', '2 pi/3', 'pi/6'],
    'Diameter is d(x) = x, so radius is x/2 and area is (1/2)pi(x/2)^2 = (pi/8)x^2. Integrating from 0 to 2 gives (pi/8)[x^3/3]_0^2 = (pi/8)(8/3) = pi/3.',
    [
      '4 pi/3 uses x as the radius; the diameter lies in the base and equals x, so the radius is x/2 and each semicircle has area (1/2)pi(x/2)^2.',
      '2 pi/3 uses full circles of diameter x; the cross sections are semicircles, so each area is half of pi(x/2)^2, which halves the volume.',
      'pi/6 halves the semicircle area a second time; each slice has area (1/2)pi(x/2)^2 = pi x^2/8, and integrating that from 0 to 2 gives the volume.',
    ],
    'calculate',
    () => approx(simpson((x) => (Math.PI / 8) * x * x, 0, 2), Math.PI / 3)
  ),
  item(8, '8.7', 'MP1', 'analytical',
    'A solid has base bounded by y = 1 - x^2 and y = 0 on [-1, 1]. Cross sections perpendicular to the x-axis are rectangles of height 3. What is the volume?',
    '4',
    ['4/3', '2', '8'],
    'Each rectangle has base (1 - x^2) and height 3, so A(x) = 3(1 - x^2). Integrating from -1 to 1 gives 3[x - x^3/3]_{-1}^1 = 3(4/3) = 4.',
    [
      '4/3 is the area of the base region, the integral of 1 - x^2 from -1 to 1; each rectangle has height 3, so the volume is 3 times that area.',
      '2 integrates 3(1 - x^2) only on [0, 1]; the base runs from -1 to 1, so the symmetric left half adds the same amount again.',
      '8 doubles the correct volume; the integral of 3(1 - x^2) from -1 to 1 already covers the whole base, so no extra symmetry factor is needed.',
    ],
    'calculate',
    () => approx(simpson((x) => 3 * (1 - x * x), -1, 1), 4)
  ),
  item(8, '8.9', 'MP2', 'analytical',
    'The region bounded by y = x^2 and y = 4 for 0 <= x <= 2 revolves about the horizontal line y = 4. Which integral gives its volume?',
    'pi * Integral_0^2 (4 - x^2)^2 dx',
    ['pi * Integral_0^2 (16 - x^4) dx', 'pi * Integral_0^2 (4 + x^2)^2 dx', 'pi * Integral_0^2 (x^2 - 4) dx'],
    'Because the axis y = 4 forms the top boundary of the region, cross sections are solid discs with radius R(x) = 4 - x^2, so V = pi * integral from 0 to 2 of (4 - x^2)^2 dx.',
    [
      '16 - x^4 is the washer for spinning about the x-axis; about y = 4 the radius is the distance from y = 4 down to the curve, 4 - x^2, with no hole.',
      '4 + x^2 is the distance from the curve to y = -4; the axis here is y = 4, which lies above the region, so the radius is 4 - x^2.',
      'x^2 - 4 is negative on [0, 2] and is not squared; a disc\'s area is pi times radius squared, with radius 4 - x^2, the distance to y = 4.',
    ],
    'translate',
    () => approx(Math.PI * simpson((x) => (4 - x * x) ** 2, 0, 2), (256 * Math.PI) / 15)
  ),
  item(8, '8.9', 'MP1', 'analytical',
    'The region bounded by y = 2, y = 1, x = 0, and x = 3 revolves about the x-axis. What is the volume of the resulting hollow cylinder?',
    '9 pi',
    ['3 pi', '12 pi', '15 pi'],
    'Using the washer method with constant radii R = 2 and r = 1 gives V = pi * integral from 0 to 3 of (2^2 - 1^2) dx = pi * 3 * 3 = 9 pi.',
    [
      '3 pi uses (R - r)^2 = 1; a washer\'s area is pi(R^2 - r^2) = pi(4 - 1), and over a length of 3 that gives three times as much.',
      '12 pi is the solid outer cylinder pi(2^2)(3); the region starts at y = 1, so the inner cylinder pi(1^2)(3) must be removed as a hole.',
      '15 pi adds the two cylinders, pi(4 + 1)(3); the inner cylinder is a hole, so its volume is subtracted, using R^2 - r^2 = 3.',
    ],
    'calculate',
    () => approx(Math.PI * simpson(() => 2 * 2 - 1 * 1, 0, 3), 9 * Math.PI)
  ),
];

module.exports = { round3U5U8, round4U5U8 };
