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
      '3/2 is the midpoint of [0, 3], which works for quadratic functions but not generally for cubics.',
      '3 is an endpoint of the interval, whereas MVT guarantees an interior point c in (0, 3) where f\'(c) = 6.',
      'sqrt(2) solves 3c^2 = 6 instead of 3c^2 - 3 = 6, dropping the -3 term from f\'(c).',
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
      '3 is the average rate of change (slope), not a guaranteed output value of g(c) between 4 and 16.',
      'MVT guarantees at least one interior point matching the secant slope, not that the function is linear.',
      'MVT connects the average rate of g to its first derivative g\'(c), not its second derivative g\'\'(c).',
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
      '1 is the local maximum at x = 0, overlooking that the endpoint f(4) = 17 is much larger.',
      '-3 is the absolute minimum value on [-1, 4], achieved at both x = -1 and x = 2.',
      '5 miscalculates f(4) = 64 - 48 + 1 by dropping a factor when cubing 4.',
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
      'x = 2 alone misses x = 0, which is a critical number because f(0) exists while f\'(0) is undefined.',
      'x = 5 is a zero of f(x), not a zero or undefined point of f\'(x).',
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
      'On 0 < x < 3, both x and (x - 3)^2 are positive, so f\'(x) > 0 and f is increasing.',
      'f\'(x) changes from negative to positive at x = 0, so f increases on (0, 3) rather than decreasing.',
      'For x > 3, f\'(x) > 0 so f is increasing; the even multiplicity at x = 3 prevents a sign change.',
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
      '3 counts x = 2 as an extremum, overlooking that the squared factor (x - 2)^2 causes no sign change.',
      '1 misses one of the two odd-multiplicity roots x = -1 and x = 5 where f\'(x) changes sign.',
      '0 ignores that f\'(x) changes sign twice across the real line.',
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
      'x = 2 is a critical point (local maximum) where f\'(2) = 0, not where f\'\'(x) changes sign.',
      'x = 4 is a critical point (local minimum) where f\'(4) = 0, not an inflection point.',
      'x = 0 gives f\'\'(0) = -18, where the graph is strictly concave down.',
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
      'f\'\'(c) = 0 gives only a candidate for inflection; concavity must actually change sign across c.',
      'Having both f\'(0) = 0 and f\'\'(0) = 0 makes the Second Derivative Test inconclusive rather than guaranteeing inflection.',
      'Polynomials like x^4 are continuous and smooth everywhere.',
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
      '400 m^2 assumes four fenced sides (a 20 by 20 square), ignoring that the barn wall covers one side.',
      '600 m^2 uses non-optimal dimensions such as 10 by 60 or 30 by 20.',
      '1600 m^2 uses A(x) = x(80 - x) as if only two sides needed fencing.',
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
      'Concave down requires f\' to be decreasing (f\'\' < 0), not increasing.',
      'Increasing f requires f\' to be above the x-axis (f\' > 0), not below it.',
      'Both properties are reversed: f\' < 0 means decreasing and increasing f\' means concave up.',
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
      '12 kilowatt-hours integrates only the constant term 4 and drops the 2t term.',
      '30 kilowatt-hours multiplies the endpoint rate P(3) = 10 by 3 hours, overcounting with a rectangle.',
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
      '22 adds the unsigned areas 12 + 10 instead of subtracting the region below the t-axis.',
      '14 omits the 1/2 factor on the triangle area, computing 24 - 10 = 14.',
      '-2 reverses the sign of the net sum, computing 10 - 12.',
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
      '28 uses the right endpoints 1(5) + 3(3) + 2(7) = 28 instead of the left endpoints.',
      '20 mistakenly assumes a uniform width of 2 for every subinterval: 2(2 + 5 + 3) = 20.',
      '34 sums all four y-values and multiplies by 2 without respecting subinterval widths.',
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
      '23 is the left Riemann sum rather than the trapezoidal average of left and right sums.',
      '28 is the right Riemann sum rather than the trapezoidal sum.',
      '51 omits the 1/2 factor in each trapezoid area formula.',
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
      '21 evaluates 3(3x^2 + 4) by squaring x without squaring the coefficient 3.',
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
    ['60', '23', '32'],
    'By FTC Part 1 with two moving bounds, G\'(x) = (x^2 + 1)(2x) - (2x + 1)(2). Evaluating at x = 3 yields (10)(6) - (7)(2) = 60 - 14 = 46.',
    [
      '60 differentiates only the upper bound x^2 and ignores the moving lower bound 2x.',
      '23 evaluates (x^2 + 1) + (2x + 1) or misapplies the chain-rule factors on the limits.',
      '32 subtracts 2x + 1 without multiplying the lower-bound term by d/dx(2x) = 2.',
    ],
    'calculate',
    () => {
      const G = (x) => simpson((t) => t + 1, 2 * x, x * x);
      return approx((G(3 + 1e-4) - G(3 - 1e-4)) / 2e-4, 46, 1e-2);
    }
  ),
  item(6, '6.6', 'MP1', 'analytical',
    'Suppose integral from 1 to 5 of f(x) dx = 10 and integral from 1 to 5 of g(x) dx = -3. What is integral from 1 to 5 of [2f(x) - 3g(x) + 4] dx?',
    '45',
    ['33', '27', '41'],
    'By definite-integral linearity and integrating the constant 4 over width 5 - 1 = 4, the result is 2(10) - 3(-3) + 4(4) = 20 + 9 + 16 = 45.',
    [
      '33 integrates the constant 4 as 4 instead of 4(5 - 1) = 16.',
      '27 drops the negative sign on g(x), computing 20 - 9 + 16 = 27.',
      '41 multiplies 4 by 3 instead of the interval width 5 - 1 = 4.',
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
      '0 assumes the entire integrand f(x) + 3 is odd, overlooking that the constant 3 is even.',
      '15 multiplies 3 by 5 instead of the full symmetric interval length 5 - (-5) = 10.',
      '60 doubles the integral of 3 over [-5, 5] instead of doubling the half-interval [0, 5].',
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
      'This omits the 2/3 factor when integrating u^(1/2), leaving 1/2 instead of (1/2)(2/3) = 1/3.',
      'This drops both the 1/2 from du = 2x dx and the 2/3 from integrating u^(1/2).',
      'This evaluates 9^(3/2) as 9 instead of 27.',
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
      '1 - e forgets the negative sign in du = -sin(x) dx when transforming the integral.',
      'e forgets to subtract e^0 = 1 at the lower bound.',
      'e + 1 adds e^0 = 1 instead of subtracting it in F(1) - F(0).',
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
      '-kT - 25 has equilibrium at T = -25/k instead of room temperature T = 25.',
      '-k(T + 25) has equilibrium at T = -25 instead of T = 25.',
    ],
    'translate'
  ),
  item(7, '7.1', 'MP2', 'verbal',
    'A tank initially holds 50 liters of brine. Salt enters at 6 g/min and leaves at rate 0.1S g/min, where S(t) is the grams of salt at time t. Which differential equation describes S(t)?',
    'dS/dt = 6 - 0.1S',
    ['dS/dt = 6 + 0.1S', 'dS/dt = 0.1S - 6', 'dS/dt = 50 - 0.1S'],
    'In a mixing model, the net rate of change of salt equals the inflow rate minus the outflow rate: dS/dt = 6 - 0.1S grams per minute.',
    [
      'Adding 0.1S treats outflow as additional inflow, causing salt to grow unboundedly.',
      '0.1S - 6 reverses rate in and rate out, making salt decrease when S = 0.',
      '50 is the tank volume in liters, not the salt inflow rate in grams per minute.',
    ],
    'translate'
  ),
  item(7, '7.2', 'MP3', 'analytical',
    'For which constant k does y = sin(3x) satisfy the second-order differential equation y\'\' + ky = 0?',
    'k = 9',
    ['k = -9', 'k = 3', 'k = -3'],
    'y\' = 3 cos(3x) and y\'\' = -9 sin(3x) = -9y. Substituting into y\'\' + ky = 0 gives (-9 + k)sin(3x) = 0, so k = 9.',
    [
      'k = -9 gives y\'\' - 9y = -18 sin(3x), which is not identically zero.',
      'k = 3 forgets the second chain-rule factor of 3 when differentiating 3 cos(3x).',
      'k = -3 both reverses the sign and misses the second factor of 3.',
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
      'y = x^2 + 3x + 5 sets C = 5 directly instead of solving 1 + 3 + C = 5, giving y(1) = 9.',
      'y = 2x^2 + 3x has y(1) = 5 but its derivative is 4x + 3, not 2x + 3.',
      'y = x^2 + 3x - 1 gives y(1) = 3 rather than 5.',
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
      'dy/dx = x + y varies with y along every vertical line x = c.',
      'dy/dx = x^2 + 1 gives slope 1 along the y-axis (x = 0) rather than slope 0.',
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
      'At (1, 2), dy/dx = 2(2 - 1) = 2 > 0, which is positive.',
      'At (2, 5), dy/dx = 5(2 - 2) = 0, which is horizontal.',
      'At (3, -1), dy/dx = (-1)(2 - 3) = +1 > 0, because two negatives multiply to a positive.',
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
      '1/(1 + x^2) drops the negative sign when integrating y^(-2) to -y^(-1).',
      '1/(x^2 - 1) forgets to negate x^2 - 1 when solving -1/y = x^2 - 1, giving y(0) = -1.',
      'e^(x^2) solves dy/dx = 2xy rather than dy/dx = 2xy^2.',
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
      'y = 7e^x solves dy/dx = y, ignoring the equilibrium shift -3.',
      'y = 3 + 7e^x sets A = 7 directly instead of subtracting 3, giving y(0) = 10.',
      'y = 4 + 3e^x swaps the equilibrium value 3 and the initial displacement 4.',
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
    ['1400', '1600', '6400'],
    'In 3 hours the population quadruples (800/200 = 4), so over the next 3 hours it quadruples again: P(6) = 800 * 4 = 3200.',
    [
      '1400 adds 600 linearly over the second 3 hours instead of multiplying by the growth factor 4.',
      '1600 doubles 800 instead of multiplying by the 3-hour factor 4.',
      '6400 squares 800/10 or applies an extra factor of 2.',
    ],
    'calculate',
    () => {
      const k = Math.log(4) / 3;
      return approx(200 * Math.exp(k * 6), 3200);
    }
  ),
  item(7, '7.8', 'MP2', 'analytical',
    'A population satisfies the logistic equation dP/dt = 0.002P(400 - P) with P(0) = 50. What is lim as t approaches infinity of P(t)?',
    '400',
    ['200', '800', '0'],
    'Rewriting as dP/dt = 0.8P(1 - P/400) shows the carrying capacity is K = 400. Since 0 < P(0) < 400, P(t) increases toward 400.',
    [
      '200 is half the carrying capacity, where growth is fastest, not the long-term limit.',
      '800 doubles the carrying capacity 400 rather than identifying the stable equilibrium K = 400.',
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
      '14 averages the endpoint values [f(1) + f(3)]/2 = (5 + 29)/2 = 17 incorrectly or omits the +2 term.',
      '10 divides 30 by the upper endpoint 3 instead of the interval width 3 - 1 = 2.',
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
      '1/pi evaluates [-cos(x)]_0^pi as 1 instead of 1 - (-1) = 2.',
      '2 is the definite integral itself, forgetting to divide by interval length pi.',
      '0 confuses the integral of sin(x) on [0, pi] with its integral over a full period [0, 2pi].',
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
      '-3 meters is the signed displacement integral from 0 to 3 of (2t - 4) dt, not total distance.',
      '3 meters takes the absolute value of net displacement |-3| instead of integrating |v(t)|.',
      '4 meters counts only the distance on [0, 2] and omits the motion on [2, 3].',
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
      '12 boxes is only the net change over [0, 3], forgetting to add the initial 120 boxes.',
      '150 boxes adds the inflow 30 while ignoring the outflow integral of 4t.',
      '168 boxes adds both inflow (30) and outflow (18) to 120 instead of subtracting outflow.',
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
      '2/3 integrates only half the interval or uses an incorrect antiderivative coefficient.',
      '8/3 is the integral of x^2 alone on [0, 2], not the area between the two curves.',
      '4 is the integral of 2x alone on [0, 2], omitting the subtraction of x^2.',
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
      '0 is the signed integral of the odd function x^3 - x on [-1, 1], where the two lobes cancel.',
      '1/4 counts only one of the two congruent lobes on [-1, 0] or [0, 1].',
      '1 doubles 1/2 unnecessarily after already accounting for both lobes.',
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
      '9 integrates (2x) as a triangle area or omits squaring the coefficient 2.',
      '18 forgets to square the coefficient 2, integrating 2x^2 instead of 4x^2.',
      '36 pi multiplies by pi, confusing square cross sections with circular discs.',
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
      '9 omits the 1/2 factor in the triangle area formula (1/2)b^2.',
      '27/4 uses the area formula (1/4)b^2 (which applies when the hypotenuse, not a leg, lies in the base).',
      '9 pi/2 inserts pi as if the cross sections were circular.',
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
      '8 pi/3 forgets to square the radius R(x) = x^2, integrating x^2 instead of x^4.',
      '16 pi/5 evaluates 2^4 = 16 instead of 2^5 = 32 at the upper bound.',
      '64 pi/5 multiplies the disc integral by an extra factor of 2.',
    ],
    'calculate',
    () => approx(Math.PI * simpson((x) => (x * x) ** 2, 0, 2), (32 * Math.PI) / 5)
  ),
  item(8, '8.9', 'MP1', 'analytical',
    'The region bounded by y = sqrt(x), y = 0, and x = 4 revolves about the y-axis. What is the volume?',
    '128 pi/5',
    ['64 pi/5', '32 pi/5', '128 pi/3'],
    'For 0 <= y <= 2, outer radius is R(y) = 4 and inner radius is r(y) = y^2. Washer volume is pi * integral from 0 to 2 of (16 - y^4) dy = pi(32 - 32/5) = 128 pi/5.',
    [
      '64 pi/5 evaluates only half the volume or miscomputes 32 - 32/5.',
      '32 pi/5 integrates only the inner cavity pi * y^4 instead of subtracting it from pi * 4^2.',
      '128 pi/3 uses denominator 3 instead of 5 when integrating y^4.',
    ],
    'calculate',
    () => approx(Math.PI * simpson((y) => 16 - y ** 4, 0, 2), (128 * Math.PI) / 5)
  ),
];

const round4U5U8 = [
  // === UNIT 5 (Round 4: 10 items, 2 per topic route) ===
  item(5, '5.1', 'MP3', 'analytical',
    'Suppose f is differentiable everywhere, f(2) = 5, and f\'(x) <= 3 for all x. What is the largest possible value of f(6)?',
    '17',
    ['11', '18', '20'],
    'By the Mean Value Theorem on [2, 6], [f(6) - f(2)]/(6 - 2) = f\'(c) <= 3, so f(6) - 5 <= 12 and the largest possible value is f(6) = 17.',
    [
      '11 multiplies the bound 3 by 2 instead of the interval width 6 - 2 = 4.',
      '18 multiplies 3 by 6 instead of (6 - 2) = 4, forgetting the starting point x = 2.',
      '20 adds 5 to 15 or uses an incorrect interval length.',
    ],
    'justify',
    () => 5 + 3 * (6 - 2) === 17
  ),
  item(5, '5.1', 'MP3', 'analytical',
    'For f(x) = 1/x on [-1, 1], f\'(x) = -1/x^2 is never equal to [f(1) - f(-1)]/2 = 1. Why does this not contradict the Mean Value Theorem?',
    'f is not continuous at x = 0 in [-1, 1].',
    ['The secant slope is positive while f(x) is odd.', 'The interval [-1, 1] is symmetric around zero.', 'The derivative f\'(x) has no roots on [-1, 1].'],
    'MVT requires continuity on the entire closed interval [-1, 1] and differentiability on (-1, 1); because 1/x has an infinite discontinuity at x = 0, MVT does not apply.',
    [
      'Odd symmetry does not prevent MVT from applying; continuous odd functions like x^3 obey MVT on [-1, 1].',
      'Interval symmetry around zero is irrelevant to MVT hypotheses.',
      'MVT requires matching the secant slope 1, not having a root f\'(c) = 0.',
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
      '2 is the x-coordinate where the minimum occurs, not the minimum function value f(2) = 4.',
      '3 miscalculates f(2) = 2 + 4/2 as 3 instead of 4.',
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
      '0 is the absolute minimum at x = 0, not the maximum.',
      '3/e^3 is the right-endpoint value, which is smaller than 1/e because g decreases for x > 1.',
      'e is the reciprocal of the maximum value 1/e.',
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
      'A local minimum requires f\' to change from negative to positive, which is the opposite sign change.',
      'An undefined derivative at a continuous point can still be a local extremum whenever f\' changes sign.',
      'Inflection requires a sign change in f\'\', not a sign change in f\' from positive to negative.',
    ],
    'justify'
  ),
  item(5, '5.3', 'MP1', 'analytical',
    'On which interval is f(x) = ln(x)/x increasing for x > 0?',
    '0 < x < e',
    ['x > e', '0 < x < 1', 'x > 1'],
    'By the quotient rule, f\'(x) = (1 - ln x)/x^2. For x > 0, f\'(x) > 0 when 1 - ln x > 0, i.e., ln x < 1, which is 0 < x < e.',
    [
      'For x > e, ln x > 1 so f\'(x) < 0 and f is decreasing.',
      '0 < x < 1 is where f(x) = ln(x)/x itself is negative, not where f\'(x) > 0.',
      'x > 1 is where f(x) > 0, but f stops increasing once x passes e.',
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
      '(-sqrt(3), sqrt(3)) uses the critical points of f\'(x) = 0 rather than the zeros of f\'\'(x) = 0.',
      '(-infinity, -1) and (1, infinity) are the intervals where f\'\'(x) > 0 (concave up), not concave down.',
      '(0, infinity) checks neither the symmetry nor the zeros x = +/-1 of f\'\'(x).',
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
      'A local maximum occurs when f\'(c) = 0 and f\'\'(c) < 0 (concave down), not f\'\'(c) > 0.',
      'An inflection point requires f\'\' to change sign, whereas f\'\'(4) = 5 > 0 is strictly positive.',
      'The Second Derivative Test is inconclusive only when f\'\'(c) = 0, not when f\'\'(c) = 5.',
    ],
    'justify'
  ),
  item(5, '5.9', 'MP1', 'analytical',
    'An open-top box with a square base of side x and height h must have volume 32 cm^3. What base side x minimizes the surface area S = x^2 + 4xh?',
    'x = 4 cm',
    ['x = 2 cm', 'x = 8 cm', 'x = 32^(1/3) cm'],
    'Since h = 32/x^2, S(x) = x^2 + 128/x. Setting S\'(x) = 2x - 128/x^2 = 0 gives x^3 = 64, so x = 4 cm (with S\'\'(4) = 2 + 256/64 = 6 > 0 confirming a minimum).',
    [
      'x = 2 cm gives h = 8 cm and S(2) = 68 cm^2, which is larger than S(4) = 48 cm^2.',
      'x = 8 cm gives h = 0.5 cm and S(8) = 80 cm^2, exceeding the minimum surface area.',
      '32^(1/3) minimizes surface area for a closed cube (with top), not an open-top box.',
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
      'This swaps the roles of zeros of f\' (extrema of f) and extrema of f\' (inflection points of f).',
      'An extremum of f\' indicates where concavity of f changes, not where f itself reaches a local minimum.',
      'Crossing from negative to positive in f\' produces a local minimum of f, not an inflection point.',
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
      '36 liters multiplies the initial rate D(0) = 6 by 6 minutes, ignoring the decreasing rate.',
      '3 liters is the instantaneous rate D(6) in liters/min rather than the accumulated volume.',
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
      'To get v(7), you must add the initial velocity v(2) to the integral from 2 to 7 of a(t) dt.',
      'Total distance requires integrating speed |v(t)|, not acceleration a(t).',
      'Average acceleration divides the integral of a(t) by the elapsed time 7 - 2 = 5 seconds.',
    ],
    'interpret'
  ),
  item(6, '6.2', 'MP3', 'verbal',
    'Suppose f is continuous, positive, increasing, and concave up on [a, b]. Which statement about Riemann and trapezoidal sums on [a, b] is always true?',
    'Left sum < Exact integral < Right sum, and Trapezoidal sum > Exact integral.',
    ['Right sum < Exact integral < Left sum, and Trapezoidal sum < Exact integral.', 'Left sum < Exact integral < Right sum, and Trapezoidal sum < Exact integral.', 'Trapezoidal sum < Left sum < Exact integral < Right sum.'],
    'Because f is increasing, left rectangles lie below and right rectangles lie above the curve; because f is concave up, secant chords lie above the curve so trapezoids overestimate.',
    [
      'This describes a decreasing, concave-down function rather than an increasing, concave-up function.',
      'Trapezoidal sums underestimate when a curve is concave down, not concave up.',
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
      'This drops the +1 shift in x_k = 1 + 2k/n, shifting the interval from [1, 3] down to [0, 2].',
      'With x_k = 2k/n on [0, 2], the integrand would be (1 + x)^3 on [0, 2], not (1 + 2x)^3 on [1, 2].',
      'The interval width is Delta x * n = 2, not 3.',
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
      'At x = 0, g\'(0) = -4 is negative (and g\'\'(0) = 0), so x = 0 is not a local minimum of g.',
      'At x = 4, g\'(4) = 12 > 0, so g is strictly increasing there.',
      'x = -2 is not positive, and g\' changes from positive to negative there (a local maximum).',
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
      '13 adds +9 instead of -9 to f(1) = 4, dropping the negative sign of the definite integral.',
      '-13 subtracts 4 from -9 instead of adding f(1) = 4.',
      '5 reverses the subtraction to f(1) - (-9) incorrectly or takes the absolute value of -5.',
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
      '9 is the integral from 0 to 2, forgetting to negate when reversing the limits to 2 to 0.',
      '-19 adds 14 and 5 instead of subtracting to find the [0, 2] piece.',
      '19 both adds instead of subtracting and forgets to negate for reversed limits.',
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
      '13.0 omits the 1/2 factor in the antiderivative x^2/2 (or triangle areas).',
      '5.0 adds the endpoint magnitudes 2 + 3 without squaring and halving.',
    ],
    'calculate',
    () => approx(simpson((x) => Math.abs(x), -2, 3, 600), 6.5, 1e-4)
  ),
  item(6, '6.8', 'MP1', 'analytical',
    'Evaluate the definite integral from 1 to e of [ln(x)]/x dx.',
    '1/2',
    ['1', 'e/2', '0'],
    'Let u = ln(x), du = (1/x) dx. Bounds change from x = 1, e to u = 0, 1, giving integral from 0 to 1 of u du = [u^2/2]_0^1 = 1/2.',
    [
      '1 omits the denominator 2 in the antiderivative u^2/2.',
      'e/2 forgets to convert the upper bound x = e to u = ln(e) = 1.',
      '0 substitutes ln(1) = 0 for both bounds instead of evaluating ln(e) = 1.',
    ],
    'calculate',
    () => approx(simpson((x) => Math.log(x) / x, 1, Math.E), 0.5, 1e-5)
  ),
  item(6, '6.8', 'MP1', 'analytical',
    'Evaluate the indefinite integral of x/(x^2 + 4) dx.',
    '(1/2)ln(x^2 + 4) + C',
    ['ln(x^2 + 4) + C', '2 ln(x^2 + 4) + C', '(1/2)arctan(x/2) + C'],
    'Let u = x^2 + 4, so du = 2x dx and x dx = (1/2) du. Integrating (1/2)(1/u) du yields (1/2)ln(x^2 + 4) + C (absolute value unneeded since x^2 + 4 > 0).',
    [
      'This forgets the factor of 1/2 needed to match du = 2x dx.',
      'This multiplies by 2 instead of dividing by 2 when substituting x dx = (1/2) du.',
      'arctan(x/2) comes from integrating 1/(x^2 + 4), without the factor of x in the numerator.',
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
      'Solution curves cannot cross the equilibrium line y = 10, so y(t) approaches 10 rather than 0.',
      'Constant solutions occur only at equilibria y = 0 and y = 10, not at y = 14.',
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
      '-0.2 is the relative decay constant k, not the instantaneous rate -0.2M(0).',
      '-50 is the negated initial mass rather than the rate -0.2(50).',
      '+10 drops the negative sign indicating mass is decreasing.',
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
      'y = 6x satisfies y(2) = 12, but dy/dx = 6 does not equal 2y/x = 12.',
      'y = 3x^2 + 12 gives y(2) = 24 and 2y/x = 6x + 24/x != 6x.',
      'y = 12e^(2x) solves dy/dx = 2y, not dy/dx = 2y/x, and does not satisfy y(2) = 12.',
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
      '3 is the first derivative dy/dx at (2, 1), not the second derivative.',
      '4 computes 2x = 4 and forgets to subtract dy/dx.',
      '-3 evaluates -dy/dx while omitting the derivative 2x of x^2.',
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
      'dy/dx = x/y is undefined along the x-axis (y = 0) rather than having horizontal segments there.',
      'dy/dx = x + y is negative in Quadrant III and zero along y = -x rather than along both axes.',
      'dy/dx = x^2 y is positive in Quadrant II and negative in Quadrant III because x^2 >= 0.',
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
      'y = -1 and y = -4 reverse the signs of the roots of (y - 1)(y - 4) = 0.',
      'The equation depends on y rather than x, so the zero-slope lines are horizontal (y = 1, y = 4), not vertical.',
      'At y = 2.5, dy/dx = (1.5)(-1.5) = -2.25, which is the steepest negative slope rather than zero.',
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
      'This sets C = (-2)^2 = 4 without subtracting 1^3 = 1.',
      'This forgets to divide 3x^2 by 3 when integrating 3x^2 dx to x^3.',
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
      'e^x - 1 skips taking the natural logarithm of e^y = e^x.',
      'ln(e^x + 1) sets C = 1 instead of C = 0, giving y(0) = ln(2).',
      'x + 1 fails the initial condition y(0) = 0.',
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
      '2.5 days divides 10 by 4 instead of recognizing that 1/4 = (1/2)^2 is two half-lives.',
      '10 days is the time to fall to one quarter of the original mass, not one half.',
      '20 days doubles the 10-day interval instead of halving it.',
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
      '12 omits the factor (1 - P/K) = 0.5 at half carrying capacity.',
      '24 computes 0.04 * 600 without including the factor (1 - P/K) or halving to P = 300.',
      '300 is the population P at which growth is fastest, not the maximum growth rate dP/dt.',
    ],
    'calculate',
    () => approx(0.04 * 300 * (1 - 300 / 600), 6)
  ),

  // === UNIT 8 (Round 4: 10 items, 2 per topic route) ===
  item(8, '8.1', 'MP1', 'analytical',
    'What is the average value of f(x) = e^(2x) on [0, ln 3]?',
    '4 / ln(3)',
    ['8 / ln(3)', '4', '3 / ln(3)'],
    'The definite integral is [(1/2)e^(2x)]_0^(ln 3) = (1/2)(9 - 1) = 4. Dividing by interval width ln(3) - 0 gives 4 / ln(3).',
    [
      '8 / ln(3) omits the 1/2 factor when finding an antiderivative of e^(2x).',
      '4 is the definite integral itself, forgetting to divide by interval length ln(3).',
      '3 / ln(3) evaluates e^(2 ln 3) as 6 or drops the subtraction of e^0 = 1.',
    ],
    'calculate',
    () => approx(simpson((x) => Math.exp(2 * x), 0, Math.log(3)) / Math.log(3), 4 / Math.log(3), 1e-5)
  ),
  item(8, '8.1', 'MP2', 'analytical',
    'For f(x) = 3x^2 on [0, 2], what value c in (0, 2) satisfies the Mean Value Theorem for Integrals (f(c) equals the average value of f on [0, 2])?',
    '2/sqrt(3)',
    ['1', '4', '4/sqrt(3)'],
    'The average value is (1/2) integral from 0 to 2 of 3x^2 dx = (1/2)(8) = 4. Setting 3c^2 = 4 gives c = 2/sqrt(3) in (0, 2).',
    [
      '1 is the midpoint of [0, 2], where f(1) = 3 does not equal the average value 4.',
      '4 is the average value itself rather than the input c where f(c) = 4.',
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
    ['0', '6', '9'],
    'Displacement is integral from 0 to 3 of (6t - 3t^2) dt = [3t^2 - t^3]_0^3 = 27 - 27 = 0. Thus x(3) = 3 + 0 = 3.',
    [
      '0 is the net displacement over [0, 3], forgetting to add the initial position x(0) = 3.',
      '6 miscomputes [3t^2 - t^3]_0^3 or doubles the initial position.',
      '9 evaluates the velocity antiderivative without subtracting t^3 properly.',
    ],
    'calculate',
    () => approx(3 + simpson((t) => 6 * t - 3 * t * t, 0, 3), 3)
  ),
  item(8, '8.2', 'MP1', 'analytical',
    'For a particle with velocity v(t) = 6t - 3t^2 on [0, 3], what is the total distance traveled?',
    '8',
    ['0', '4', '12'],
    'v(t) = 3t(2 - t) changes sign at t = 2. Distance on [0, 2] is [3t^2 - t^3]_0^2 = 4, and on [2, 3] is |0 - 4| = 4, so total distance is 4 + 4 = 8.',
    [
      '0 is the signed displacement over [0, 3], where forward and backward motion cancel completely.',
      '4 counts only the forward distance on [0, 2] and omits the return trip on [2, 3].',
      '12 overcounts by adding 3t^2 and t^3 rather than subtracting them.',
    ],
    'calculate',
    () => approx(simpson((t) => Math.abs(6 * t - 3 * t * t), 0, 3, 600), 8, 1e-4)
  ),
  item(8, '8.4', 'MP1', 'analytical',
    'Find the area of the region enclosed by x = y^2 and x = y + 2.',
    '9/2',
    ['9/4', '11/2', '3'],
    'Set y^2 = y + 2 => (y - 2)(y + 1) = 0, so y ranges from -1 to 2 with y + 2 >= y^2. Integrating (y + 2 - y^2) dy from -1 to 2 gives [y^2/2 + 2y - y^3/3]_{-1}^2 = (2 + 4 - 8/3) - (1/2 - 2 + 1/3) = 9/2.',
    [
      '9/4 integrates only half the region or divides the final area by 2.',
      '11/2 makes a sign error when subtracting the lower-bound evaluation at y = -1.',
      '3 equals the vertical span 2 - (-1) rather than the area integral.',
    ],
    'calculate',
    () => approx(simpson((y) => y + 2 - y * y, -1, 2), 4.5)
  ),
  item(8, '8.4', 'MP2', 'analytical',
    'The curves y = sin(x) and y = cos(x) intersect at x = pi/4 on [0, pi/2]. Which expression gives the total area between them on [0, pi/2]?',
    'Integral_0^(pi/4) (cos x - sin x) dx + Integral_(pi/4)^(pi/2) (sin x - cos x) dx',
    ['Integral_0^(pi/2) (cos x - sin x) dx', 'Integral_0^(pi/2) (sin x - cos x) dx', 'Integral_0^(pi/4) (sin x - cos x) dx + Integral_(pi/4)^(pi/2) (cos x - sin x) dx'],
    'Because cos(x) >= sin(x) on [0, pi/4] and sin(x) >= cos(x) on [pi/4, pi/2], splitting at x = pi/4 with upper minus lower keeps both integrands nonnegative (total area 2sqrt(2) - 2).',
    [
      'Without splitting at pi/4, the positive and negative halves cancel to give 0.',
      'Integrating sin(x) - cos(x) over the entire interval [0, pi/2] also cancels to 0.',
      'This reverses upper and lower curves on both subintervals, producing the negative of the area.',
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
      '4 pi/3 uses radius x instead of diameter x (missing the 1/4 from halving the diameter).',
      '2 pi/3 forgets the 1/2 for a semicircle, using full circles of diameter x.',
      'pi/6 divides by an extra factor of 2 beyond pi/8.',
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
      '4/3 is the area of the base itself, forgetting to multiply by the rectangle height 3.',
      '2 integrates only over [0, 1] instead of the full symmetric interval [-1, 1].',
      '8 doubles the symmetric integral twice by mistake.',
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
      '16 - x^4 is the washer integral for rotating about the x-axis (y = 0), not about y = 4.',
      '(4 + x^2)^2 measures distance from y = -4 rather than from y = 4.',
      '(x^2 - 4) omits squaring the radius and has the wrong sign.',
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
      '3 pi uses (R - r)^2 = (2 - 1)^2 = 1 instead of R^2 - r^2 = 4 - 1 = 3.',
      '12 pi computes the outer solid cylinder pi(2^2)(3) without subtracting the inner hole.',
      '15 pi adds R^2 + r^2 = 5 instead of subtracting R^2 - r^2 = 3.',
    ],
    'calculate',
    () => approx(Math.PI * simpson(() => 2 * 2 - 1 * 1, 0, 3), 9 * Math.PI)
  ),
];

module.exports = { round3U5U8, round4U5U8 };
