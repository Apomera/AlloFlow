'use strict';

// 70 original GMAT Focus Edition Wave 2 deepening items (Quant +35, Data Insights +35):
// - Unit 1 Quantitative Reasoning (+35: 1.1x6, 1.2x6, 1.3x6, 1.4x6, 1.5x6, 1.6x5; ZERO pure geometry)
// - Unit 3 Data Insights (+35: 3.1x6, 3.2x6, 3.3x6, 3.4x6, 3.5x6, 3.6x5)
// ALL 70 items carry executable Node-verified mathCheck() routines!

const { assertClose, assertEqual } = require('./gmat_focus_blueprint.cjs');

function mk(unit, topicId, practiceId, difficulty, cognitiveProcess, prompt, answer, distractors, rationale, wrongReasons, mathCheck) {
  return {
    unit, topicId, practiceId, difficulty, cognitiveProcess,
    prompt, answer, distractors, rationale, wrongReasons,
    mathCheck,
  };
}

const fact = (n) => (n <= 1 ? 1 : n * fact(n - 1));
const comb = (n, r) => fact(n) / (fact(r) * fact(n - r));

const QUANT_WAVE2 = [
  // ---- 1.1 Number Properties, Primes, Divisibility & Remainders (+6 items) ----
  mk(1, '1.1', 'G1', 'intermediate', 'Count trailing zeros in a large factorial product',
    'A logistics algorithm evaluates 45! (45 factorial) when enumerating container routing permutations. How many consecutive trailing zeros terminate the decimal representation of 45!?',
    '10 trailing zeros',
    ['9 trailing zeros', '11 trailing zeros', '8 trailing zeros'],
    'Each trailing zero comes from a 2 × 5 factor pair, limited by factors of 5: floor(45/5) + floor(45/25) = 9 + 1 = 10 trailing zeros.',
    ['9 trailing zeros counts single multiples of 5 while omitting the extra factor of 5 inside 25 = 5^2.', '11 trailing zeros erroneously adds an extra zero from 45 as if 45 contained two factors of 5.', '8 trailing zeros stops at 40 and overlooks the factor of 5 contributed by 45 itself.'],
    () => assertEqual(Math.floor(45 / 5) + Math.floor(45 / 25), 10, 'gmat-w2-q1.1-1')),
  mk(1, '1.1', 'G1', 'intermediate', 'Determine positive divisor count from prime factorization',
    'A warehouse packs 540 identical hardware kits into equal-sized cartons with no kits left over. Including 1-kit and 540-kit packs, how many positive integer carton sizes divide 540 evenly?',
    '24 carton sizes',
    ['18 carton sizes', '16 carton sizes', '30 carton sizes'],
    'Factoring 540 = 2^2 × 3^3 × 5^1 yields total positive divisors (2 + 1)(3 + 1)(1 + 1) = 3 × 4 × 2 = 24 exact integer carton sizes.',
    ['18 carton sizes omits adding 1 to one prime exponent or miscomputes 540 as 2^2 × 3^2 × 5.', '16 carton sizes miscounts 3^3 as 3^2 and drops half the multiples of 27.', '30 carton sizes multiplies 3 × 5 × 2 erroneously by adding 2 instead of 1 to the exponent of 3.'],
    () => {
      let c = 0;
      for (let d = 1; d <= 540; d += 1) if (540 % d === 0) c += 1;
      assertEqual(c, 24, 'gmat-w2-q1.1-2');
    }),
  mk(1, '1.1', 'G1', 'advanced', 'Determine maximum composite prime-factor power dividing a product',
    'A data-compression hash evaluates the integer product N = 12^4 * 15^3. What is the largest positive integer k such that 6^k divides N evenly with zero remainder?',
    'k = 7',
    ['k = 8', 'k = 4', 'k = 11'],
    'Prime-factoring yields 12^4 × 15^3 = (2^8 × 3^4) × (3^3 × 5^3) = 2^8 × 3^7 × 5^3; since 6 = 2 × 3, the maximum power 6^k is limited by min(8, 7) = 7.',
    ['k = 8 counts the eight factors of 2 inside 12^4 while overlooking that only seven factors of 3 exist.', 'k = 4 counts only the four factors of 3 inside 12^4 while ignoring the three extra factors of 3 inside 15^3.', 'k = 11 adds exponents 8 + 3 erroneously instead of taking the limiting minimum of 2-factors and 3-factors.'],
    () => {
      const n = (12n ** 4n) * (15n ** 3n);
      assertEqual(n % (6n ** 7n) === 0n && n % (6n ** 8n) !== 0n, true, 'gmat-w2-q1.1-3');
    }),
  mk(1, '1.1', 'G1', 'foundational', 'Compute LCM and GCD relationship for synchronized factory cycles',
    'Two bottling lines start together at 8:00 a.m.: Line A completes a sanitation flush every 18 minutes and Line B every 24 minutes. How many minutes later do both lines next flush simultaneously?',
    '72 minutes later',
    ['42 minutes later', '144 minutes later', '6 minutes later'],
    'Because gcd(18, 24) = 6, their least common multiple is lcm(18, 24) = (18 × 24) / 6 = 432 / 6 = 72 minutes (9:12 a.m.).',
    ['42 minutes adds 18 + 24 linearly instead of computing the least common multiple of both cycle periods.', '144 minutes is a common multiple (2 × 72) rather than the earliest simultaneous flush at 72 minutes.', '6 minutes equals the greatest common divisor gcd(18, 24) rather than the least common multiple.'],
    () => assertEqual((18 * 24) / 6, 72, 'gmat-w2-q1.1-4')),
  mk(1, '1.1', 'G1', 'advanced', 'Find the units digit of a large integer power',
    'In a cryptographic audit exercise, an analyst computes 7^53 + 3^22. What is the units (ones) digit of this integer sum?',
    '6',
    ['0', '4', '8'],
    'Units digits of 7^k cycle [7, 9, 3, 1] (53 mod 4 = 1 -> 7), and 3^k cycle [3, 9, 7, 1] (22 mod 4 = 2 -> 9); summing 7 + 9 = 16 gives units digit 6.',
    ['0 adds 7 + 3 = 10 using base units digits directly while ignoring the exponents 53 and 22.', '4 evaluates 3^22 as ending in 7 instead of 9, yielding 7 + 7 = 14.', '8 evaluates 7^53 as ending in 9 instead of 7, yielding 9 + 9 = 18.'],
    () => {
      const u7 = [1, 7, 9, 3][53 % 4];
      const u3 = [1, 3, 9, 7][22 % 4];
      assertEqual((u7 + u3) % 10, 6, 'gmat-w2-q1.1-5');
    }),
  mk(1, '1.1', 'G1', 'intermediate', 'Determine smallest multiplier making a product a perfect square',
    'What is the smallest positive integer k such that the product 180k is a perfect square of an integer?',
    'k = 5',
    ['k = 10', 'k = 15', 'k = 20'],
    'Prime factoring 180 = 2^2 × 3^2 × 5^1 shows 2 and 3 already carry even exponents while 5 has exponent 1, so multiplying by k = 5 produces 900 = 30^2.',
    ['k = 10 yields 1,800 = 2^3 × 3^2 × 5^2, introducing an odd exponent on 2 so it is not a square.', 'k = 15 yields 2,700 = 2^2 × 3^3 × 5^2, turning the exponent of 3 odd erroneously.', 'k = 20 yields 3,600 = 60^2, which is a perfect square but four times larger than minimal k = 5.'],
    () => {
      let k = 1;
      while (!Number.isInteger(Math.sqrt(180 * k))) k += 1;
      assertEqual(k, 5, 'gmat-w2-q1.1-6');
    }),

  // ---- 1.2 Ratios, Proportions, Fractions & Successive Percent Change (+6 items) ----
  mk(1, '1.2', 'G1', 'foundational', 'Compute reverse percentage before a markdown',
    'After a software vendor applies a 15% annual enterprise discount, a hospital pays $5,100 for a license renewal. What was the original list price before the 15% discount?',
    '$6,000',
    ['$5,865', '$6,120', '$5,950'],
    'Because $5,100 represents 100% - 15% = 85% (0.85) of list price, dividing $5,100 / 0.85 yields exact original list price $6,000.',
    ['$5,865 adds 15% of the discounted $5,100 back ($5,100 × 1.15) instead of dividing by 0.85.', '$6,120 multiplies $5,100 by 1.20 erroneously instead of solving 0.85 × P = 5,100.', '$5,950 adds a flat $850 estimate rather than applying the exact 0.85 divisor.'],
    () => assertClose(5100 / 0.85, 6000, 1e-9, 'gmat-w2-q1.2-1')),
  mk(1, '1.2', 'G1', 'intermediate', 'Calculate net effect of successive quarterly revenue changes',
    'A SaaS startup\'s monthly recurring revenue rises 40% in Q1 and then falls 25% in Q2. Compared with the start of Q1, what is the net percentage change by the end of Q2?',
    '+5% net increase',
    ['+15% net increase', '-5% net decrease', '+10% net increase'],
    'Chaining multiplicative factors gives 1.40 × 0.75 = 1.05, indicating an exact +5% net increase over the Q1 baseline.',
    ['+15% adds +40% and -25% linearly without applying the 25% drop to the higher post-Q1 base.', '-5% reverses the sign after computing 1.05 instead of recognizing 1.05 exceeds 1.00 by 5%.', '+10% miscalculates 1.40 × 0.75 as 1.10 rather than 1.05.'],
    () => assertClose((1.40 * 0.75 - 1) * 100, 5, 1e-9, 'gmat-w2-q1.2-2')),
  mk(1, '1.2', 'G1', 'intermediate', 'Link two pairwise business ratios into a combined three-way ratio',
    'In a consulting firm, the ratio of analysts to associates is 5 : 3 and the ratio of associates to partners is 6 : 1. If the firm employs 12 partners, how many analysts does it employ?',
    '120 analysts',
    ['60 analysts', '72 analysts', '90 analysts'],
    'Scaling analysts : associates = 5 : 3 = 10 : 6 links directly to associates : partners = 6 : 1, yielding 10 : 6 : 1; with 12 partners, analysts = 10 × 12 = 120.',
    ['60 analysts uses the unscaled 5 : 1 ratio without doubling 5 : 3 to match the 6 associate parts.', '72 analysts computes the number of associates (6 × 12) instead of the number of analysts.', '90 analysts uses an incorrect multiplier of 7.5 per partner instead of 10 per partner.'],
    () => assertEqual(12 * 6 * (5 / 3), 120, 'gmat-w2-q1.2-3')),
  mk(1, '1.2', 'G1', 'advanced', 'Compute required gross margin markup from target margin percentage',
    'A medical-device distributor buys diagnostic cartridges at $48 wholesale and wants a 40% gross margin measured as a percentage of the final selling price (Margin = (Price - Cost) / Price). What selling price must it set?',
    '$80.00',
    ['$67.20', '$72.00', '$86.40'],
    'If margin is 40% of selling price P, then wholesale cost $48 equals 60% of P: 0.60P = 48 -> P = 48 / 0.60 = $80.00 (margin $32 / $80 = 40%).',
    ['$67.20 applies a 40% markup on cost ($48 × 1.40), which yields only a 28.6% margin on selling price.', '$72.00 applies a 50% markup on cost ($48 × 1.50), yielding only a 33.3% gross margin.', '$86.40 adds 80% to cost instead of solving 0.60P = $48 cleanly.'],
    () => assertClose(48 / (1 - 0.40), 80, 1e-9, 'gmat-w2-q1.2-4')),
  mk(1, '1.2', 'G1', 'intermediate', 'Track remaining capital fraction across sequential budget allocations',
    'A municipal transit fund spends 1/3 of its reserve on charging depots, then spends 2/5 of the remaining reserve on electric buses, leaving $18 million unspent. What was the initial reserve?',
    '$45 million',
    ['$67.5 million', '$30 million', '$54 million'],
    'After spending 1/3, 2/3 remains; spending 2/5 of that leaves (3/5)(2/3) = 2/5 of the initial reserve. Setting (2/5)R = $18M yields R = $18M × 5 / 2 = $45 million.',
    ['$67.5 million subtracts 1/3 + 2/5 = 11/15 directly from the original total instead of taking 2/5 of the remainder.', '$30 million divides $18M by 3/5 alone while ignoring the initial 1/3 depot expenditure.', '$54 million multiplies $18M by 3 erroneously instead of dividing by the remaining 2/5 fraction.'],
    () => assertClose(18 / ((1 - 1 / 3) * (1 - 2 / 5)), 45, 1e-9, 'gmat-w2-q1.2-5')),
  mk(1, '1.2', 'G1', 'foundational', 'Compare unit-cost ratio savings across bulk supplier tiers',
    'Supplier X sells 250 kg of coffee beans for $1,625, while Supplier Y sells 400 kg of equal-grade beans for $2,480. How much cheaper per kilogram is Supplier Y than Supplier X?',
    '$0.30 per kg cheaper',
    ['$0.20 per kg cheaper', '$0.45 per kg cheaper', '$0.62 per kg cheaper'],
    'Supplier X charges $1,625 / 250 = $6.50/kg and Supplier Y charges $2,480 / 400 = $6.20/kg, so Supplier Y saves $6.50 - $6.20 = $0.30 per kilogram.',
    ['$0.20 per kg miscalculates Supplier X\'s unit rate as $6.40/kg instead of $6.50/kg.', '$0.45 per kg miscalculates Supplier Y\'s unit rate as $6.05/kg instead of $6.20/kg.', '$0.62 per kg divides $2,480 by 4,000 instead of subtracting $6.20 from $6.50.'],
    () => assertClose(1625 / 250 - 2480 / 400, 0.30, 1e-9, 'gmat-w2-q1.2-6')),

  // ---- 1.3 Linear & Quadratic Equations, Systems, Exponents & Roots (+6 items) ----
  mk(1, '1.3', 'G1', 'intermediate', 'Simplify exponential equation by matching common prime base',
    'If 8^(x + 1) = 4^(2x - 1), what real value of x satisfies this exponential equation?',
    'x = 5',
    ['x = 2', 'x = 3', 'x = -1'],
    'Rewriting both bases as powers of 2 gives (2^3)^(x + 1) = (2^2)^(2x - 1) -> 3x + 3 = 4x - 2 -> x = 5 (verified: 2^18 = 2^18).',
    ['x = 2 equates x + 1 = 2x - 1 directly while ignoring that bases 8 and 4 have different powers of 2.', 'x = 3 drops the distributive multiplication on 3(1) or 2(-1) when expanding exponents.', 'x = -1 subtracts 2 from 3 instead of adding +2 to +3 when moving constants across the equals sign.'],
    () => {
      const x = 5;
      assertClose(8 ** (x + 1), 4 ** (2 * x - 1), 1e-6, 'gmat-w2-q1.3-1');
    }),
  mk(1, '1.3', 'G1', 'intermediate', 'Compute sum and product of quadratic roots via Vieta\'s formulas',
    'If r and s are the two real roots of 2x^2 - 14x + 18 = 0, what is the exact value of r^2 + s^2?',
    '31',
    ['49', '40', '67'],
    'Dividing by 2 gives x^2 - 7x + 9 = 0, so r + s = 7 and rs = 9; applying r^2 + s^2 = (r + s)^2 - 2rs yields 7^2 - 2(9) = 49 - 18 = 31.',
    ['49 computes (r + s)^2 = 49 while forgetting to subtract the cross-term 2rs = 18.', '40 subtracts rs = 9 only once instead of subtracting 2rs = 18 from 49.', '67 adds +2rs (49 + 18) instead of subtracting 2rs from (r + s)^2.'],
    () => assertClose(7 * 7 - 2 * 9, 31, 1e-9, 'gmat-w2-q1.3-2')),
  mk(1, '1.3', 'G1', 'advanced', 'Factor high-exponent difference of terms cleanly',
    'What is the simplified numerical value of (3^12 - 3^10) / (3^10 - 3^9)?',
    '12',
    ['9', '6', '24'],
    'Factoring out common prime powers yields [3^10(3^2 - 1)] / [3^9(3 - 1)] = [3^10 × 8] / [3^9 × 2], which reduces cleanly to 3 × 4 = 12.',
    ['9 cancels 3^10 against 3^9 to get 3 and mistakenly evaluates (9 - 1)/(3 - 1) as 3 instead of 4.', '6 divides 8 by 4 instead of 2 after factoring out 3^9 from the denominator.', '24 forgets to divide by (3 - 1) = 2 in the denominator, leaving 3 × 8 = 24.'],
    () => assertClose((3 ** 12 - 3 ** 10) / (3 ** 10 - 3 ** 9), 12, 1e-9, 'gmat-w2-q1.3-3')),
  mk(1, '1.3', 'G1', 'foundational', 'Solve a linear three-variable bundle pricing system',
    'At an office depot, 2 toner cartridges plus 3 paper reams cost $134, while 2 toner cartridges plus 7 paper reams cost $166. What is the price of 1 toner cartridge?',
    '$55',
    ['$47', '$63', '$59'],
    'Subtracting the first bundle from the second gives 4 reams = $32 -> 1 ream = $8; substituting back gives 2 cartridges = $134 - $24 = $110 -> 1 cartridge = $55.',
    ['$47 subtracts an extra ream cost ($8) from $55 erroneously after solving the system.', '$63 adds $8 to $55 instead of subtracting $24 (3 reams) from $134.', '$59 divides $134 - $16 by 2 erroneously by using 2 reams instead of 3 reams.'],
    () => {
      const ream = (166 - 134) / 4;
      assertClose((134 - 3 * ream) / 2, 55, 1e-9, 'gmat-w2-q1.3-4');
    }),
  mk(1, '1.3', 'G1', 'intermediate', 'Rationalize a conjugate radical denominator accurately',
    'Rationalizing the denominator of 12 / (sqrt(7) - sqrt(3)) produces which exact equivalent expression?',
    '3*(sqrt(7) + sqrt(3))',
    ['3*(sqrt(7) - sqrt(3))', '12*(sqrt(7) + sqrt(3))', '4*(sqrt(7) + sqrt(3))'],
    'Multiplying top and bottom by (sqrt(7) + sqrt(3)) yields 12(sqrt(7) + sqrt(3)) / (7 - 3) = 12(sqrt(7) + sqrt(3)) / 4 = 3(sqrt(7) + sqrt(3)).',
    ['3*(sqrt(7) - sqrt(3)) fails to flip the middle minus sign to plus when applying the conjugate.', '12*(sqrt(7) + sqrt(3)) forgets to divide by the rationalized denominator 7 - 3 = 4.', '4*(sqrt(7) + sqrt(3)) divides 12 by 3 instead of dividing 12 by 7 - 3 = 4.'],
    () => assertClose(12 / (Math.sqrt(7) - Math.sqrt(3)), 3 * (Math.sqrt(7) + Math.sqrt(3)), 1e-9, 'gmat-w2-q1.3-5')),
  mk(1, '1.3', 'G1', 'advanced', 'Solve a quadratic disguised in reciprocal/radical form',
    'If positive real number x satisfies x - 5*sqrt(x) + 6 = 0, what is the sum of all valid values of x?',
    '13',
    ['5', '25', '7'],
    'Let u = sqrt(x) > 0: u^2 - 5u + 6 = (u - 2)(u - 3) = 0 gives u = 2 or u = 3, so x = u^2 = 4 or 9, and their sum is 4 + 9 = 13.',
    ['5 reports the sum of u = sqrt(x) roots (2 + 3) without squaring back to recover x = 4 and 9.', '25 computes (2 + 3)^2 instead of summing the individual squares 2^2 + 3^2 = 13.', '7 adds 4 + 3 erroneously, squaring only one of the two valid radical roots.'],
    () => assertEqual(2 * 2 + 3 * 3, 13, 'gmat-w2-q1.3-6')),

  // ---- 1.4 Inequalities, Absolute Value & Algebraic Functions (+6 items) ----
  mk(1, '1.4', 'G1', 'intermediate', 'Compute product bounds from signed interval inequalities',
    'If -4 <= a <= 3 and -5 <= b <= 2, what is the greatest possible value of the product ab?',
    '20',
    ['6', '15', '12'],
    'Checking all four endpoint products gives (-4)(-5) = 20, (-4)(2) = -8, (3)(-5) = -15, and (3)(2) = 6; two negative extremes produce the maximum product +20.',
    ['6 multiplies only the two positive upper bounds (3)(2) while overlooking that (-4)(-5) = +20 is far larger.', '15 takes the magnitude of (3)(-5) without noticing the actual product is negative (-15).', '12 miscalculates (-4)(-3) instead of multiplying the two negative bounds -4 and -5.'],
    () => {
      const prods = [-4 * -5, -4 * 2, 3 * -5, 3 * 2];
      assertEqual(Math.max(...prods), 20, 'gmat-w2-q1.4-1');
    }),
  mk(1, '1.4', 'G2', 'intermediate', 'Solve a quadratic inequality for integer count',
    'How many integers k satisfy the strict quadratic inequality k^2 - 4k - 12 < 0?',
    '7 integers',
    ['8 integers', '9 integers', '5 integers'],
    'Factoring (k - 6)(k + 2) < 0 bounds k strictly between -2 and 6 (-2 < k < 6), containing integers {-1, 0, 1, 2, 3, 4, 5} — exactly 7 integers.',
    ['8 integers includes one of the boundary roots (-2 or 6), violating the strict < 0 inequality.', '9 integers includes both boundary roots -2 and 6 where the quadratic equals 0 rather than < 0.', '5 integers counts only positive integers 1 through 5 while forgetting 0 and -1.'],
    () => {
      let c = 0;
      for (let k = -10; k <= 10; k += 1) if (k * k - 4 * k - 12 < 0) c += 1;
      assertEqual(c, 7, 'gmat-w2-q1.4-2');
    }),
  mk(1, '1.4', 'G1', 'advanced', 'Evaluate a custom binary algebraic operator defined in GMAT style',
    'For all nonzero real numbers a and b, define the operation a # b = (a^2 - b^2) / (a + b) + 2b. What is the exact value of (9 # 4) # 3?',
    '16',
    ['13', '19', '10'],
    'Simplifying first shows a # b = (a - b) + 2b = a + b for a + b != 0; thus 9 # 4 = 13, and 13 # 3 = 13 + 3 = 16.',
    ['13 stops after evaluating the inner operation 9 # 4 without applying the outer # 3 step.', '19 adds 2(3) = 6 to 13 without subtracting b = 3 from the simplified (a - b) + 2b rule.', '10 subtracts 3 from 13 instead of adding 3 under the simplified a + b equivalence.'],
    () => {
      const op = (a, b) => (a * a - b * b) / (a + b) + 2 * b;
      assertClose(op(op(9, 4), 3), 16, 1e-9, 'gmat-w2-q1.4-3');
    }),
  mk(1, '1.4', 'G2', 'intermediate', 'Find all real solutions to a nested absolute-value equation',
    'What is the sum of all real numbers x satisfying the equation ||x - 3| - 5| = 2?',
    '12',
    ['6', '10', '9'],
    'Unpacking gives |x - 3| - 5 = ±2 -> |x - 3| = 7 (x = 10, -4) or |x - 3| = 3 (x = 6, 0); summing all four roots 10 + (-4) + 6 + 0 = 12 (each symmetric pair averages 3).',
    ['6 sums only one symmetric pair of roots (6 + 0 or 10 - 4) while dropping the other pair.', '10 reports only the largest single root x = 10 instead of summing all four real roots.', '9 omits the negative root x = -4 or miscalculates symmetry around x = 3.'],
    () => {
      const roots = [10, -4, 6, 0];
      for (const x of roots) assertEqual(Math.abs(Math.abs(x - 3) - 5), 2, 'gmat-w2-q1.4-4-root');
      assertEqual(roots.reduce((a, b) => a + b, 0), 12, 'gmat-w2-q1.4-4');
    }),
  mk(1, '1.4', 'G1', 'foundational', 'Compute recursive sequence term using an algebraic recurrence',
    'A sequence is defined by a_1 = 3 and a_n = 2*a_(n-1) - 1 for every integer n >= 2. What is the value of a_5?',
    '33',
    ['17', '31', '65'],
    'Iterating step-by-step: a_1 = 3, a_2 = 2(3) - 1 = 5, a_3 = 2(5) - 1 = 9, a_4 = 2(9) - 1 = 17, and a_5 = 2(17) - 1 = 33 (closed form 2^n + 1).',
    ['17 is the fourth term a_4 rather than the fifth term a_5 in this recurrence.', '31 computes 2^5 - 1 instead of applying the recurrence 2(17) - 1 = 33 cleanly.', '65 is the sixth term a_6 = 2(33) - 1 rather than the requested fifth term a_5.'],
    () => {
      let a = 3;
      for (let n = 2; n <= 5; n += 1) a = 2 * a - 1;
      assertEqual(a, 33, 'gmat-w2-q1.4-5');
    }),
  mk(1, '1.4', 'G2', 'advanced', 'Maximize a constrained linear objective on an integer budget',
    'A cloud team buys x high-CPU nodes ($50 each) and y storage nodes ($30 each) with a $400 budget, requiring at least 2 high-CPU nodes and at least 2 storage nodes. What is the maximum total number of nodes (x + y) they can buy?',
    '12 nodes',
    ['13 nodes', '10 nodes', '11 nodes'],
    'To maximize total count, buy the minimum 2 expensive CPU nodes ($100) and spend the remaining $300 on cheaper $30 storage nodes ($300 / $30 = 10), giving 2 + 10 = 12 nodes.',
    ['13 nodes spends $390 on 13 storage nodes while violating the requirement of at least 2 high-CPU nodes.', '10 nodes reports only the 10 storage nodes without adding the 2 required high-CPU nodes.', '11 nodes stops short at $370 spent instead of utilizing the full $400 budget cleanly.'],
    () => {
      let best = 0;
      for (let x = 2; x <= 8; x += 1) {
        for (let y = 2; y <= 14; y += 1) {
          if (50 * x + 30 * y <= 400 && x + y > best) best = x + y;
        }
      }
      assertEqual(best, 12, 'gmat-w2-q1.4-6');
    }),

  // ---- 1.5 Rates, Combined Work, Mixtures & Weighted Averages (+6 items) ----
  mk(1, '1.5', 'G1', 'intermediate', 'Solve a combined-work pipe filling and draining problem',
    'Inlet Pipe A can fill an empty cooling tank in 6 hours, Inlet Pipe B can fill it in 10 hours, and Drain Valve C can empty a full tank in 15 hours. With all three open together, how many hours does it take to fill the empty tank?',
    '5.0 hours',
    ['3.75 hours', '6.0 hours', '4.5 hours'],
    'Combining net hourly rates gives 1/6 + 1/10 - 1/15 = (5 + 3 - 2) / 30 = 6 / 30 = 1/5 tank per hour, filling the tank in exactly 5.0 hours.',
    ['3.75 hours adds the drain rate +1/15 instead of subtracting it (10/30 -> 3 hr) or miscomputes 15/4.', '6.0 hours forgets that Pipe B outpaces Drain C by +1/30 tank per hour.', '4.5 hours averages the filling times without properly subtracting the draining rate.'],
    () => assertClose(1 / (1 / 6 + 1 / 10 - 1 / 15), 5.0, 1e-9, 'gmat-w2-q1.5-1')),
  mk(1, '1.5', 'G1', 'intermediate', 'Compute catch-up overtake time for staggered freight trains',
    'A freight train leaves Depot East at 50 mph. Two hours later, an express train departs the same depot along a parallel track at 75 mph. How many hours after the express train departs will it overtake the freight train?',
    '4.0 hours',
    ['6.0 hours', '2.0 hours', '3.0 hours'],
    'The freight train holds a 2 × 50 = 100-mile head start; the express closes the gap at 75 - 50 = 25 mph, overtaking in 100 / 25 = 4.0 hours.',
    ['6.0 hours reports total elapsed time since the freight train left (2 + 4 hr) rather than after the express left.', '2.0 hours divides 100 miles by 50 mph instead of by the 25 mph closing speed difference.', '3.0 hours miscomputes the head start as 75 miles instead of 100 miles.'],
    () => assertClose((2 * 50) / (75 - 50), 4.0, 1e-9, 'gmat-w2-q1.5-2')),
  mk(1, '1.5', 'G4', 'intermediate', 'Apply mixture replacement concentration formula',
    'A 20-liter industrial vat contains a 30% glycol solution. How many liters of pure 100% glycol must be added to raise the vat\'s concentration to exactly 50%?',
    '8.0 liters',
    ['4.0 liters', '10.0 liters', '6.0 liters'],
    'Current glycol is 0.30 × 20 = 6 L; solving (6 + x) / (20 + x) = 0.50 gives 6 + x = 10 + 0.5x -> 0.5x = 4 -> x = 8.0 liters of pure glycol.',
    ['4.0 liters computes 20% of 20 L without adding x into the denominator\'s total volume (20 + x).', '10.0 liters raises glycol to 16 / 30 = 53.3%, overshooting the exact 50% target.', '6.0 liters yields 12 / 26 = 46.2%, falling short of the 50% concentration mark.'],
    () => assertClose((6 + 8) / (20 + 8), 0.50, 1e-9, 'gmat-w2-q1.5-3')),
  mk(1, '1.5', 'G4', 'advanced', 'Compute weighted average payroll split across two divisions',
    'At an engineering firm, Division A averages $120,000 salary and Division B averages $80,000 salary, while the entire firm averages $92,000. What percentage of the firm\'s employees work in Division A?',
    '30%',
    ['40%', '70%', '25%'],
    'By alligation, distances from overall mean $92k are |120 - 92| = 28 and |92 - 80| = 12, giving ratio A : B = 12 : 28 = 3 : 7 -> Division A is 3 / 10 = 30%.',
    ['40% averages 30% and 50% erroneously instead of using the exact 12 : 28 inverse-distance balance.', '70% is the share of employees in lower-paid Division B rather than Division A.', '25% divides $12k by $48k erroneously instead of dividing $12k by the $40k salary spread ($120k - $80k).'],
    () => assertClose(((92 - 80) / (120 - 80)) * 100, 30, 1e-9, 'gmat-w2-q1.5-4')),
  mk(1, '1.5', 'G1', 'foundational', 'Calculate average round-trip speed using harmonic distance weighting',
    'A courier van drives 120 miles outbound at 60 mph and returns along the same 120-mile route in traffic at 40 mph. What is the van\'s average speed for the entire 240-mile round trip?',
    '48 mph',
    ['50 mph', '45 mph', '52 mph'],
    'Total time is 120/60 + 120/40 = 2 + 3 = 5 hours; dividing total distance 240 miles by 5 hours gives 240 / 5 = 48 mph (strictly below the 50 mph midpoint).',
    ['50 mph takes the unweighted arithmetic midpoint (60 + 40)/2 while ignoring the extra hour spent at 40 mph.', '45 mph underestimates the harmonic mean by weighting the slow leg too heavily.', '52 mph shifts above the 50 mph midpoint, which is impossible when more time is spent at the slower speed.'],
    () => assertClose(240 / (120 / 60 + 120 / 40), 48, 1e-9, 'gmat-w2-q1.5-5')),
  mk(1, '1.5', 'G4', 'advanced', 'Solve a staggered-crew work completion problem',
    'Four identical automated printers can finish a catalog run in 15 hours. After all 4 printers run together for 6 hours, 1 printer breaks down and the remaining 3 finish the job. How many additional hours do the 3 printers take?',
    '12 hours',
    ['9 hours', '15 hours', '8 hours'],
    'Total job = 4 × 15 = 60 printer-hours; 4 printers complete 4 × 6 = 24 printer-hours in 6 hours, leaving 36 printer-hours that 3 printers finish in 36 / 3 = 12 additional hours.',
    ['9 hours reports the remaining time if all 4 printers had kept running (15 - 6 = 9 hr).', '15 hours forgets to subtract the 6 hours of work already completed by all 4 printers.', '8 hours divides 24 completed printer-hours by 3 instead of dividing the 36 remaining printer-hours by 3.'],
    () => assertClose((4 * 15 - 4 * 6) / 3, 12, 1e-9, 'gmat-w2-q1.5-6')),

  // ---- 1.6 Overlapping Sets, Combinatorics & Discrete Probability (+5 items) ----
  mk(1, '1.6', 'G4', 'intermediate', 'Compute exact overlap in a three-set Venn business survey',
    'Of 100 MBA candidates, 55 speak Spanish, 45 speak Mandarin, and 40 speak French; 20 speak both Spanish and Mandarin, 15 speak both Spanish and French, 12 speak both Mandarin and French, and 5 speak none of the three. How many speak all three languages?',
    '2 candidates',
    ['5 candidates', '7 candidates', '9 candidates'],
    'Because 5 candidates speak none, 95 speak at least one language. Inclusion-exclusion gives 95 = (55 + 45 + 40) - (20 + 15 + 12) + x = 93 + x, so x = 2 candidates speak all three.',
    ['5 candidates reports the number who speak none of the three languages instead of the triple overlap.', '7 candidates adds the 5 non-speakers to 2 instead of subtracting 5 from 100 first.', '9 candidates uses 100 rather than 95 for the union while subtracting pairwise intersections incorrectly.'],
    () => assertEqual(140 - 47 + 2, 95, 'gmat-w2-q1.6-1')),
  mk(1, '1.6', 'G1', 'intermediate', 'Calculate constrained seating permutations with an adjacent pair',
    'Five executives (A, B, C, D, E) sit in a single 5-chair boardroom row. If Executives A and B must sit directly adjacent to each other, how many distinct row arrangements are possible?',
    '48 arrangements',
    ['24 arrangements', '120 arrangements', '72 arrangements'],
    'Treat the adjacent {A, B} block as 1 super-unit alongside C, D, E: 4! = 24 orderings of the 4 units multiplied by 2! = 2 internal orders (AB or BA) yields 24 × 2 = 48 arrangements.',
    ['24 arrangements forgets that Executives A and B can swap left-right order (AB vs. BA) inside their block.', '120 arrangements counts all 5! unconstrained seatings without enforcing adjacency between A and B.', '72 arrangements counts seatings where A and B are NOT adjacent (120 - 48 = 72) rather than adjacent.'],
    () => assertEqual(fact(4) * fact(2), 48, 'gmat-w2-q1.6-2')),
  mk(1, '1.6', 'G4', 'advanced', 'Compute hypergeometric probability without replacement',
    'A quality audit box holds 10 microchips, 3 of which are defective. If an inspector draws 2 microchips at random without replacement, what is the probability that BOTH drawn microchips are functional?',
    '7/15',
    ['49/100', '1/15', '8/15'],
    'With 7 functional chips out of 10, P(both functional) = (7/10)(6/9) = 42 / 90 = 7/15 (equivalently C(7,2) / C(10,2) = 21 / 45 = 7/15).',
    ['49/100 = (7/10)^2 assumes sampling WITH replacement rather than drawing 2 distinct chips without replacement.', '1/15 = (3/10)(2/9) is the probability that both drawn microchips are defective rather than functional.', '8/15 = 1 - 7/15 is the complementary probability of drawing at least one defective microchip.'],
    () => assertClose((7 / 10) * (6 / 9), 7 / 15, 1e-9, 'gmat-w2-q1.6-3')),
  mk(1, '1.6', 'G1', 'intermediate', 'Count distinct anagram permutations with repeated letters',
    'How many distinct 6-letter security codes can be formed by rearranging all six letters of the word "ASSESS"?',
    '30 codes',
    ['720 codes', '120 codes', '60 codes'],
    '"ASSESS" has 6 letters with four identical S\'s (1 A, 1 E, 4 S): distinct permutations = 6! / 4! = 720 / 24 = 30 unique security codes.',
    ['720 codes computes 6! while failing to divide out the 4! = 24 indistinguishable swaps of the four S\'s.', '120 codes divides 6! by 6 instead of dividing by 4! = 24.', '60 codes divides 6! by 12 instead of 4! = 24, double-counting repeated S arrangements.'],
    () => assertEqual(fact(6) / fact(4), 30, 'gmat-w2-q1.6-4')),
  mk(1, '1.6', 'G4', 'advanced', 'Calculate expected financial payoff of a discrete venture scenario',
    'A venture syndicate evaluates a seed deal with 30% chance of a $200,000 net profit, 50% chance of a $20,000 net profit, and 20% chance of a $100,000 net loss. What is the expected net payoff?',
    '+$50,000',
    ['+$40,000', '+$70,000', '+$90,000'],
    'Weighting each outcome by probability gives E[X] = 0.30($200k) + 0.50($20k) + 0.20(-$100k) = $60k + $10k - $20k = +$50,000.',
    ['+$40,000 takes an unweighted average ($120k / 3) instead of weighting outcomes by 0.30, 0.50, and 0.20.', '+$70,000 sums only the positive profit terms ($60k + $10k) while forgetting to subtract the -$20k loss term.', '+$90,000 adds +$20k instead of subtracting -$20k for the 20% loss scenario.'],
    () => assertClose(0.30 * 200000 + 0.50 * 20000 - 0.20 * 100000, 50000, 1e-9, 'gmat-w2-q1.6-5')),
];

const DI_WAVE2 = [
  // ---- 3.1 Data Sufficiency: Value Questions & Unique-Solution Boundaries (+6 items) ----
  mk(3, '3.1', 'G2', 'intermediate', 'Evaluate GMAT Data Sufficiency on a linear two-variable cost question',
    'Data Sufficiency: What is the exact unit price of 1 ergonomic desk chair? (1) Two desk chairs and three filing cabinets cost $1,140. (2) Four desk chairs and six filing cabinets cost $2,280.',
    'Statements (1) and (2) TOGETHER are NOT sufficient.',
    ['Statement (1) ALONE is sufficient, but Statement (2) alone is not.', 'Statement (2) ALONE is sufficient, but Statement (1) alone is not.', 'BOTH statements TOGETHER are sufficient, but NEITHER alone is sufficient.'],
    'Statement (2) is strictly 2 × Statement (1) (4c + 6f = 2(2c + 3f) = 2,280), so both statements convey one dependent equation with two unknowns—leaving infinitely many valid chair prices.',
    ['Statement (1) leaves two unknowns (chair and cabinet prices) inside a single linear equation.', 'Statement (2) is just double Statement (1) and cannot isolate chair price without cabinet price.', 'Dependent scaled equations supply no second independent constraint, so combining them still fails.'],
    () => assertEqual(2 * 1140, 2280, 'gmat-w2-di3.1-1')),
  mk(3, '3.1', 'G2', 'intermediate', 'Evaluate Data Sufficiency on a linear fixed-plus-mileage freight billing model',
    'Data Sufficiency: A freight carrier bills fixed base fee B plus $4 per mile M. What is the total bill for a 50-mile shipment? (1) A 30-mile shipment costs $195 total. (2) Increasing distance by 20 miles always raises any bill by $80.',
    'Statement (1) ALONE is sufficient, but Statement (2) alone is not.',
    ['Statement (2) ALONE is sufficient, but Statement (1) alone is not.', 'BOTH statements TOGETHER are sufficient, but NEITHER alone is sufficient.', 'Statements (1) and (2) TOGETHER are NOT sufficient to answer.'],
    'Statement (1) fixes B + 4(30) = $195 -> B = $75, uniquely giving 50-mile total = $75 + 4(50) = $275; Statement (2) merely restates the $4/mile rate without revealing fixed fee B.',
    ['Statement (2) supplies zero information about fixed base fee B since 20 × $4 = $80 already follows from the stem.', 'Statement (1) already solves for base fee B = $75 and total $275 independently without needing Statement (2).', 'Because Statement (1) yields a single unique total of $275, the information is clearly sufficient.'],
    () => assertEqual((195 - 4 * 30) + 4 * 50, 275, 'gmat-w2-di3.1-2')),
  mk(3, '3.1', 'G2', 'advanced', 'Test integer-constraint sufficiency in a discrete pricing problem',
    'Data Sufficiency: A bookstore sells hardcover novels at $12 each and notebooks at $5 each. If Priya spent exactly $89 buying at least one of each item, how many hardcover novels did she buy? (1) She bought fewer than 10 total items. (2) She bought more than 5 hardcover novels.',
    'EACH statement ALONE is sufficient to answer the question.',
    ['Statement (1) ALONE is sufficient, but Statement (2) alone is not.', 'Statement (2) ALONE is sufficient, but Statement (1) alone is not.', 'BOTH statements TOGETHER are sufficient, but NEITHER alone is sufficient.'],
    'Testing 12h + 5n = 89 for positive integers yields exactly two solutions: (h = 2, n = 13, total 15 items) and (h = 7, n = 1, total 8 items). Statement (1) eliminates 15 items -> h = 7 uniquely, and Statement (2) eliminates h = 2 -> h = 7 uniquely.',
    ['Statement (2) also eliminates (h = 2, n = 13) on its own because 2 is not greater than 5.', 'Statement (1) also eliminates (h = 2, n = 13) on its own because 2 + 13 = 15 is not under 10.', 'Combining both statements is unnecessary because each statement independently isolates h = 7, n = 1.'],
    () => {
      const sols = [];
      for (let h = 1; h <= 10; h += 1) {
        const rem = 89 - 12 * h;
        if (rem > 0 && rem % 5 === 0) sols.push([h, rem / 5]);
      }
      assertEqual(sols.length, 2, 'gmat-w2-di3.1-3a');
      assertEqual(sols.filter(([h, n]) => h + n < 10)[0][0], 7, 'gmat-w2-di3.1-3b');
      assertEqual(sols.filter(([h]) => h > 5)[0][0], 7, 'gmat-w2-di3.1-3c');
    }),
  mk(3, '3.1', 'G2', 'intermediate', 'Test unique quadratic root sufficiency in Data Sufficiency',
    'Data Sufficiency: What is the exact value of integer n? (1) n^2 - 7n + 10 = 0. (2) n is a prime number greater than 3.',
    'BOTH statements TOGETHER are sufficient, but NEITHER alone is sufficient.',
    ['Statement (1) ALONE is sufficient, but Statement (2) alone is not.', 'Statement (2) ALONE is sufficient, but Statement (1) alone is not.', 'EACH statement ALONE is sufficient to determine n uniquely.'],
    'Statement (1) factors to (n - 2)(n - 5) = 0, allowing n = 2 or n = 5 (insufficient alone); Statement (2) allows 5, 7, 11... (insufficient alone); together, only n = 5 satisfies both.',
    ['Statement (1) leaves two distinct integer roots (n = 2 and n = 5), so it cannot pin down one unique value.', 'Statement (2) permits infinitely many primes above 3 (5, 7, 11, 13...) without fixing n.', 'Neither statement alone produces a single value, so each alone is insufficient.'],
    () => {
      const s1 = [2, 5].filter((n) => n * n - 7 * n + 10 === 0);
      const both = s1.filter((n) => n > 3);
      assertEqual(s1.length, 2, 'gmat-w2-di3.1-4a');
      assertEqual(both[0], 5, 'gmat-w2-di3.1-4b');
    }),
  mk(3, '3.1', 'G2', 'foundational', 'Test weighted average total-sum sufficiency in Data Sufficiency',
    'Data Sufficiency: What is the average (arithmetic mean) score of all 25 analysts on a compliance exam? (1) The 15 junior analysts averaged 82. (2) The 10 senior analysts averaged 92.',
    'BOTH statements TOGETHER are sufficient, but NEITHER alone is sufficient.',
    ['Statement (1) ALONE is sufficient, but Statement (2) alone is not.', 'Statement (2) ALONE is sufficient, but Statement (1) alone is not.', 'Statements (1) and (2) TOGETHER are NOT sufficient.'],
    'Neither subgroup alone reveals the remaining analysts\' scores, but together total points = 15(82) + 10(92) = 1,230 + 920 = 2,150, fixing overall mean = 2,150 / 25 = 86 uniquely.',
    ['Statement (1) leaves the 10 senior analysts\' scores completely unknown, making the combined mean indeterminate.', 'Statement (2) leaves the 15 junior analysts\' scores completely unknown, so overall mean cannot be found.', 'Because both exact subgroup sizes (15 and 10) and means are known, combining them determines 86 exactly.'],
    () => assertClose((15 * 82 + 10 * 92) / 25, 86, 1e-9, 'gmat-w2-di3.1-5')),
  mk(3, '3.1', 'G2', 'advanced', 'Evaluate Data Sufficiency on percent profit vs. dollar profit',
    'Data Sufficiency: By how many dollars did Firm Q\'s net profit rise from 2024 to 2025? (1) Net profit increased by 25% from 2024 to 2025. (2) Net profit in 2025 was $1.50 million.',
    'BOTH statements TOGETHER are sufficient, but NEITHER alone is sufficient.',
    ['Statement (1) ALONE is sufficient, but Statement (2) alone is not.', 'Statement (2) ALONE is sufficient, but Statement (1) alone is not.', 'Statements (1) and (2) TOGETHER are NOT sufficient.'],
    'Statement (1) gives only a relative percentage without dollar scale, and Statement (2) lacks 2024 baseline; together, 1.25 × P_2024 = $1.50M -> P_2024 = $1.20M -> dollar rise = $0.30M.',
    ['A 25% jump could be $250 or $25 million without a dollar anchor from either year.', 'Knowing 2025 profit was $1.50M says nothing about 2024 profit or the year-over-year change.', 'Combining 25% growth with $1.50M in 2025 pins down 2024 profit at $1.20M and exact increase $300,000.'],
    () => assertClose(1.50 - 1.50 / 1.25, 0.30, 1e-9, 'gmat-w2-di3.1-6')),

  // ---- 3.2 Data Sufficiency: Yes/No Logic & Counterexample Testing (+6 items) ----
  mk(3, '3.2', 'G2', 'intermediate', 'Apply Definite-NO sufficiency in a parity Yes/No Data Sufficiency question',
    'Data Sufficiency: If k is a positive integer, is k^2 + k an odd integer? (1) k is a prime number. (2) k is divisible by 3.',
    'EACH statement ALONE is sufficient to answer the question cleanly.',
    ['Statement (1) ALONE is sufficient, but Statement (2) alone is not.', 'BOTH statements TOGETHER are sufficient, but NEITHER alone is sufficient.', 'Statements (1) and (2) TOGETHER are NOT sufficient.'],
    'Because k^2 + k = k(k + 1) is the product of two consecutive integers, one factor is always even, making k^2 + k ALWAYS even (definite NO) under Statement (1) alone AND under Statement (2) alone.',
    ['A definite NO is 100% sufficient on GMAT Yes/No questions, and both statements independently guarantee NO.', 'No combination is required when consecutive-integer parity already guarantees an even product every time.', 'Consecutive integers k and k + 1 never multiply to an odd integer, so the answer is always a definite NO.'],
    () => {
      for (let k = 1; k <= 20; k += 1) assertEqual((k * k + k) % 2, 0, `gmat-w2-di3.2-1-${k}`);
    }),
  mk(3, '3.2', 'G2', 'advanced', 'Test fractional counterexamples (0 < x < 1) in inequality Data Sufficiency',
    'Data Sufficiency: Is x^3 > x^2 for real number x? (1) x > 0. (2) x > 1.',
    'Statement (2) ALONE is sufficient, but Statement (1) alone is NOT sufficient.',
    ['Statement (1) ALONE is sufficient, but Statement (2) alone is not.', 'BOTH statements TOGETHER are sufficient, but NEITHER alone is sufficient.', 'EACH statement ALONE is sufficient to answer the question.'],
    'Under (1), x = 2 gives 8 > 4 (YES) while x = 0.5 gives 0.125 < 0.25 (NO), so (1) fails; under (2), multiplying x > 1 by positive x^2 always guarantees x^3 > x^2 (definite YES).',
    ['Statement (1) misses proper fractions like x = 0.5 where cubing shrinks the number below its square.', 'Statement (2) already proves x^3 > x^2 on its own without needing Statement (1).', 'Because x = 0.5 and x = 2 give opposite answers under Statement (1), Statement (1) alone is insufficient.'],
    () => {
      assertEqual(0.5 ** 3 > 0.5 ** 2, false, 'gmat-w2-di3.2-2a');
      assertEqual(2 ** 3 > 2 ** 2, true, 'gmat-w2-di3.2-2b');
    }),
  mk(3, '3.2', 'G2', 'intermediate', 'Check sign flips across negative numbers in Yes/No Data Sufficiency',
    'Data Sufficiency: Is ab > 0? (1) a + b > 0. (2) a^2 * b > 0 and a < 0.',
    'Statement (2) ALONE is sufficient, but Statement (1) alone is NOT sufficient.',
    ['Statement (1) ALONE is sufficient, but Statement (2) alone is not.', 'BOTH statements TOGETHER are sufficient, but NEITHER alone is sufficient.', 'Statements (1) and (2) TOGETHER are NOT sufficient.'],
    'Under (1), (a=2, b=3) gives ab > 0 (YES) while (a=5, b=-1) gives ab < 0 (NO); under (2), since a^2 > 0, a^2*b > 0 forces b > 0, and paired with a < 0 forces ab < 0 (definite NO!).',
    ['Statement (1) allows opposite signs like a = 5, b = -1 (sum 4 > 0, product -5 < 0), failing sufficiency.', 'Statement (2) locks b > 0 and a < 0 by itself, guaranteeing definite NO without Statement (1).', 'A definite NO (ab < 0 always) is completely sufficient in GMAT Data Sufficiency logic.'],
    () => {
      assertEqual((-2) * (-2) * 3 > 0 && -2 < 0 && -2 * 3 < 0, true, 'gmat-w2-di3.2-3');
    }),
  mk(3, '3.2', 'G2', 'intermediate', 'Check divisibility boundary counterexamples in Yes/No Data Sufficiency',
    'Data Sufficiency: Is positive integer m divisible by 12? (1) m is divisible by 6. (2) m is divisible by 4.',
    'BOTH statements TOGETHER are sufficient, but NEITHER alone is sufficient.',
    ['Statement (1) ALONE is sufficient, but Statement (2) alone is not.', 'Statement (2) ALONE is sufficient, but Statement (1) alone is not.', 'Statements (1) and (2) TOGETHER are NOT sufficient.'],
    'Under (1), m = 6 (NO) vs m = 12 (YES); under (2), m = 4 (NO) vs m = 12 (YES); together, m must be a multiple of lcm(6, 4) = 12, guaranteeing definite YES.',
    ['Statement (1) allows m = 6 or 18, which are divisible by 6 but not by 12.', 'Statement (2) allows m = 4 or 8, which are divisible by 4 but not by 12.', 'Combining divisibility by 6 and 4 guarantees divisibility by lcm(6, 4) = 12, making both together sufficient.'],
    () => assertEqual((6 * 4) / 2, 12, 'gmat-w2-di3.2-4')),
  mk(3, '3.2', 'G2', 'advanced', 'Test median vs. mean inequality counterexamples in Data Sufficiency',
    'Data Sufficiency: In a set of 5 distinct positive integers, is the arithmetic mean strictly greater than the median? (1) The largest integer is 100 and the smallest is 1. (2) The four smallest integers are 1, 2, 3, and 4.',
    'BOTH statements TOGETHER are sufficient, but NEITHER alone is sufficient.',
    ['Statement (1) ALONE is sufficient, but Statement (2) alone is not.', 'Statement (2) ALONE is sufficient, but Statement (1) alone is not.', 'Statements (1) and (2) TOGETHER are NOT sufficient to answer.'],
    'Statement (1) permits {1, 2, 3, 4, 100} (mean 22 > median 3, YES) and {1, 97, 98, 99, 100} (mean 79 < median 98, NO); Statement (2) permits {1, 2, 3, 4, 5} (mean 3 = median 3, NO) and {1, 2, 3, 4, 10} (mean 4 > 3, YES); together they lock {1, 2, 3, 4, 100}, guaranteeing mean 22 > 3 (YES).',
    ['Statement (1) allows a left-skewed set like {1, 97, 98, 99, 100} where mean 79 falls below median 98.', 'Statement (2) allows the consecutive set {1, 2, 3, 4, 5}, where mean equals median (3 = 3) rather than strictly exceeding it.', 'Combining both statements fixes all five integers uniquely as {1, 2, 3, 4, 100}, giving a definite YES answer.'],
    () => {
      assertClose((1 + 2 + 3 + 4 + 5) / 5, 3, 1e-9, 'gmat-w2-di3.2-5a');
      assertClose((1 + 97 + 98 + 99 + 100) / 5, 79, 1e-9, 'gmat-w2-di3.2-5b');
      assertClose((1 + 2 + 3 + 4 + 100) / 5, 22, 1e-9, 'gmat-w2-di3.2-5c');
    }),
  mk(3, '3.2', 'G2', 'foundational', 'Test absolute-value sign sufficiency in Yes/No Data Sufficiency',
    'Data Sufficiency: Is |p - 4| < 3? (1) p > 2. (2) 2 < p < 6.',
    'Statement (2) ALONE is sufficient, but Statement (1) alone is NOT sufficient.',
    ['Statement (1) ALONE is sufficient, but Statement (2) alone is not.', 'BOTH statements TOGETHER are sufficient, but NEITHER alone is sufficient.', 'EACH statement ALONE is sufficient to answer the question.'],
    '|p - 4| < 3 holds strictly when 1 < p < 7. Statement (1) allows p = 10 (NO) and p = 4 (YES); Statement (2) restricts 2 < p < 6 entirely inside (1, 7), guaranteeing definite YES.',
    ['Statement (1) places no upper bound on p, so p = 10 fails |10 - 4| = 6 < 3 while p = 4 passes.', 'Statement (2) alone already locks p inside (1, 7) without needing Statement (1).', 'Statement (1) permits both YES (p = 4) and NO (p = 10), so it cannot suffice alone.'],
    () => {
      assertEqual(Math.abs(2.1 - 4) < 3 && Math.abs(5.9 - 4) < 3, true, 'gmat-w2-di3.2-6');
    }),

  // ---- 3.3 Multi-Source Reasoning: Cross-Document Audit & Policy Synthesis (+6 items) ----
  mk(3, '3.3', 'G4', 'intermediate', 'Reconcile procurement discount rules across two internal memos',
    'Memo A (Procurement): Orders >= 500 units earn a 10% unit discount off the $40 list price. Memo B (Finance): Rush air freight adds $4 per unit, waived only on orders >= 1,000 units. What is the total delivered cost of a rush order for 600 units?',
    '$24,000',
    ['$21,600', '$26,400', '$22,560'],
    'Because 600 >= 500, unit price drops 10% to $36; because 600 < 1,000, $4/unit rush freight still applies, giving $36 + $4 = $40/unit × 600 = $24,000.',
    ['$21,600 waives the $4/unit rush freight prematurely even though 600 units falls below the 1,000-unit waiver threshold.', '$26,400 adds $4/unit rush freight onto full $40 list price while forgetting the 10% discount for >= 500 units.', '$22,560 applies the 10% discount to the $4 freight fee erroneously after adding freight to list price.'],
    () => assertClose(600 * (40 * 0.90 + 4), 24000, 1e-9, 'gmat-w2-di3.3-1')),
  mk(3, '3.3', 'G4', 'intermediate', 'Synthesize cloud uptime SLA credit across contract and outage log',
    'Contract Tab: Monthly uptime below 99.5% triggers a 10% credit; below 99.0% triggers a 25% credit on the $40,000 monthly fee. Outage Log (30-day month = 43,200 minutes): Two incidents caused 180 min and 108 min of downtime. What credit is owed?',
    '$4,000 (10% credit)',
    ['$10,000 (25% credit)', '$0 (no credit owed)', '$6,000 (15% credit)'],
    'Total downtime = 180 + 108 = 288 min out of 43,200 min = 0.667% downtime -> 99.333% uptime, which falls between 99.0% and 99.5%, triggering the 10% credit ($4,000).',
    ['$10,000 (25% credit) requires uptime below 99.0% (> 432 min downtime), whereas actual downtime is 288 min.', '$0 assumes 288 min stays above 99.5% (216 min cap), overlooking that 288 > 216 minutes.', '$6,000 invents a 15% tier absent from the contract\'s 10% and 25% credit schedule.'],
    () => {
      const up = (43200 - (180 + 108)) / 43200;
      assertEqual(up < 0.995 && up >= 0.990, true, 'gmat-w2-di3.3-2a');
      assertClose(0.10 * 40000, 4000, 1e-9, 'gmat-w2-di3.3-2b');
    }),
  mk(3, '3.3', 'G4', 'advanced', 'Cross-check multi-region tax and FX conversion across two tabs',
    'Tab 1 (Sales): European subsidiary booked EUR 500,000 gross revenue with EUR 320,000 operating expenses. Tab 2 (Treasury): Corporate tax is 25% on net operating profit, and FX rate is $1.10 per EUR. What is post-tax profit in USD?',
    '$148,500',
    ['$198,000', '$135,000', '$122,727'],
    'Pre-tax profit = EUR 500,000 - EUR 320,000 = EUR 180,000; after 25% tax, net profit = 0.75 × 180,000 = EUR 135,000; converting at $1.10/EUR yields $148,500.',
    ['$198,000 converts pre-tax EUR 180,000 directly into USD without deducting the 25% corporate tax.', '$135,000 reports the post-tax profit in euros without applying the $1.10 per EUR exchange rate.', '$122,727 divides EUR 135,000 by 1.10 instead of multiplying by $1.10 per euro.'],
    () => assertClose((500000 - 320000) * 0.75 * 1.10, 148500, 1e-9, 'gmat-w2-di3.3-3')),
  mk(3, '3.3', 'G4', 'intermediate', 'Audit staffing capacity across HR memo and clinic demand log',
    'HR Policy: Each physical therapist treats at most 6 patients/day for 5 days/week (max 30 visits/week). Clinic Schedule: Next week requires 255 patient visits, and 2 of the clinic\'s 10 therapists are on paid leave. How many visits exceed remaining in-house capacity?',
    '15 visits over capacity',
    ['45 visits over capacity', '0 visits (45 spare slots)', '30 visits over capacity'],
    'With 10 - 2 = 8 active therapists available, weekly capacity is 8 × 30 = 240 visits; demand of 255 visits exceeds capacity by 255 - 240 = 15 visits.',
    ['45 visits over capacity miscounts active therapists as 7 instead of 10 - 2 = 8 therapists.', '0 visits uses all 10 therapists (300 capacity) while forgetting the 2 therapists away on paid leave.', '30 visits over capacity subtracts an extra therapist\'s full 30-visit load erroneously.'],
    () => assertEqual(255 - (10 - 2) * 30, 15, 'gmat-w2-di3.3-4')),
  mk(3, '3.3', 'G4', 'advanced', 'Compare payback period of two warehouse automation bids across memos',
    'Bid A costs $180,000 upfront and saves $45,000/year in labor plus $15,000/year in energy. Bid B costs $250,000 upfront and saves $100,000/year gross, but requires $20,000/year in software maintenance. By how many months is Bid A\'s simple payback shorter than Bid B\'s?',
    '1.5 months shorter',
    ['6.0 months shorter', '12.0 months shorter', '3.0 months shorter'],
    'Bid A net annual savings = $60k -> payback = $180k / $60k = 3.00 yr (36.0 mo); Bid B net savings = $100k - $20k = $80k -> payback = $250k / $80k = 3.125 yr (37.5 mo); difference = 1.5 months.',
    ['6.0 months omits Bid B\'s $20k annual maintenance (giving 30 mo vs 36 mo, reversing which bid is faster).', '12.0 months ignores Bid A\'s $15k energy savings, inflating Bid A\'s payback to 48 months.', '3.0 months miscalculates 0.125 years as 3 months instead of 0.125 × 12 = 1.5 months.'],
    () => assertClose((250 / (100 - 20) - 180 / (45 + 15)) * 12, 1.5, 1e-9, 'gmat-w2-di3.3-5')),
  mk(3, '3.3', 'G4', 'foundational', 'Verify compliance threshold across supplier quality tabs',
    'Quality Charter: Suppliers pass only if defect rate <= 1.5% AND on-time delivery >= 96.0%. Batch Report for Vendor K: 18 defects across 1,500 units shipped, with 470 of 500 shipments on time. Does Vendor K pass?',
    'No—defect rate passes (1.2%), but on-time delivery fails (94.0%).',
    ['Yes—both defect rate (1.2%) and on-time delivery (96.0%) meet policy.', 'No—on-time delivery passes (97.0%), but defect rate fails (1.8%).', 'No—both defect rate (1.8%) and on-time delivery (94.0%) fail policy.'],
    'Defect rate = 18 / 1,500 = 1.2% (<= 1.5%, passes), whereas on-time rate = 470 / 500 = 94.0% (< 96.0%, fails), so Vendor K fails overall compliance.',
    ['On-time rate is 470 / 500 = 94.0%, not 96.0%, failing the delivery benchmark.', 'Defect rate is 18 / 1,500 = 1.2% (passing), not 1.8%, and on-time delivery is 94.0%, not 97.0%.', '18 / 1,500 equals 1.2% rather than 1.8%, so Vendor K passes the defect check cleanly.'],
    () => {
      assertClose((18 / 1500) * 100, 1.2, 1e-9, 'gmat-w2-di3.3-6a');
      assertClose((470 / 500) * 100, 94.0, 1e-9, 'gmat-w2-di3.3-6b');
    }),

  // ---- 3.4 Table Analysis: Sorting, Medians, Margin Ratios & Thresholds (+6 items) ----
  mk(3, '3.4', 'G4', 'foundational', 'Compute sorted median operating margin from a multi-store table',
    'Store Table (Operating Margin %): North 14.2%, South 9.8%, East 18.6%, West 12.4%, Central 15.0%, Harbor 11.0%. What is the median operating margin across all six stores?',
    '13.3%',
    ['13.5%', '12.4%', '14.2%'],
    'Sorting ascending gives [9.8, 11.0, 12.4, 14.2, 15.0, 18.6]; averaging the two middle stores (12.4% and 14.2%) yields (12.4 + 14.2) / 2 = 13.3%.',
    ['13.5% computes the arithmetic mean (81.0 / 6) rather than the sorted median of the six stores.', '12.4% picks only the 3rd sorted store without averaging it with the 4th sorted store 14.2%.', '14.2% picks only the 4th sorted store instead of the exact midpoint between 12.4% and 14.2%.'],
    () => {
      const a = [14.2, 9.8, 18.6, 12.4, 15.0, 11.0].sort((x, y) => x - y);
      assertClose((a[2] + a[3]) / 2, 13.3, 1e-9, 'gmat-w2-di3.4-1');
    }),
  mk(3, '3.4', 'G4', 'intermediate', 'Identify highest revenue-per-employee ratio in a corporate table',
    'Division Table (Revenue $M / Headcount): Cloud $84M / 140; Robotics $105M / 210; Payments $72M / 90; Retail $130M / 260. Which division achieves the highest revenue per employee, and what is that figure?',
    'Payments at $800,000 per employee',
    ['Cloud at $600,000 per employee', 'Retail at $500,000 per employee', 'Robotics at $500,000 per employee'],
    'Computing ratios gives Payments = $72M / 90 = $0.80M ($800k), Cloud = $84M / 140 = $600k, Robotics = $105M / 210 = $500k, and Retail = $130M / 260 = $500k.',
    ['Cloud generates $600,000 per employee, trailing Payments\' $800,000 per employee by $200,000.', 'Retail leads total revenue ($130M) yet averages only $500,000 per employee across 260 staff.', 'Robotics likewise averages $500,000 per employee, ranking below both Payments and Cloud.'],
    () => {
      assertClose(72e6 / 90, 800000, 1e-9, 'gmat-w2-di3.4-2a');
      assertClose(84e6 / 140, 600000, 1e-9, 'gmat-w2-di3.4-2b');
    }),
  mk(3, '3.4', 'G4', 'intermediate', 'Calculate portfolio-weighted gross margin from a product-line table',
    'Product Table (Sales $M, Gross Margin %): Line 1 ($20M, 50%), Line 2 ($30M, 40%), Line 3 ($50M, 20%). What is the company\'s overall sales-weighted gross margin percentage?',
    '32.0%',
    ['36.7%', '35.0%', '28.0%'],
    'Total gross profit = 0.50($20M) + 0.40($30M) + 0.20($50M) = $10M + $12M + $10M = $32M on $100M total sales, giving exactly 32.0% weighted gross margin.',
    ['36.7% takes the unweighted average (50% + 40% + 20%) / 3, over-weighting smaller Line 1.', '35.0% averages the highest and lowest lines (50% + 20%) / 2 instead of weighting by sales.', '28.0% miscalculates Line 2\'s profit as $8M instead of $12M (40% of $30M).'],
    () => assertClose(((0.5 * 20 + 0.4 * 30 + 0.2 * 50) / (20 + 30 + 50)) * 100, 32.0, 1e-9, 'gmat-w2-di3.4-3')),
  mk(3, '3.4', 'G4', 'advanced', 'Compute interquartile range (IQR) after sorting a regional table',
    'Delivery Lead-Time Table (hours across 7 depots): [18, 9, 25, 14, 11, 21, 16]. Using standard quartile medians of lower and upper halves (excluding median), what is the interquartile range (Q3 - Q1)?',
    '10 hours',
    ['16 hours', '7 hours', '12 hours'],
    'Sorted data: [9, 11, 14, 16, 18, 21, 25]. Median = 16; lower half [9, 11, 14] -> Q1 = 11; upper half [18, 21, 25] -> Q3 = 21; IQR = 21 - 11 = 10 hours.',
    ['16 hours computes full max-minus-min range (25 - 9) rather than interquartile range Q3 - Q1.', '7 hours subtracts 11 from 18 instead of taking the median 21 of the upper three depots.', '12 hours misidentifies Q1 as 9 instead of the lower-half median 11.'],
    () => assertEqual(21 - 11, 10, 'gmat-w2-di3.4-4')),
  mk(3, '3.4', 'G4', 'intermediate', 'Evaluate dual-filter table count for supplier audit shortlisting',
    'Supplier Table (Lead Days, Cost/Unit): S1 (4, $18), S2 (7, $14), S3 (5, $16), S4 (3, $21), S5 (6, $15), S6 (5, $19). What fraction of suppliers satisfy BOTH Lead Days <= 5 AND Cost/Unit <= $19?',
    '1/2 (3 of 6 suppliers)',
    ['2/3 (4 of 6 suppliers)', '1/3 (2 of 6 suppliers)', '5/6 (5 of 6 suppliers)'],
    'Checking both conditions: S1 (4, $18) passes, S2 fails lead (7 > 5), S3 (5, $16) passes, S4 fails cost ($21 > $19), S5 fails lead (6 > 5), S6 (5, $19) passes -> 3 / 6 = 1/2.',
    ['2/3 mistakenly includes S4 (which violates Cost <= $19) or S5 (which violates Lead Days <= 5).', '1/3 uses strict inequalities (< 5 and < $19), wrongly excluding boundary passes S3 and S6.', '5/6 applies an OR filter instead of requiring BOTH lead-time and unit-cost criteria simultaneously.'],
    () => {
      const rows = [[4, 18], [7, 14], [5, 16], [3, 21], [6, 15], [5, 19]];
      assertEqual(rows.filter(([d, c]) => d <= 5 && c <= 19).length, 3, 'gmat-w2-di3.4-5');
    }),
  mk(3, '3.4', 'G4', 'foundational', 'Calculate compound 2-year percent growth from a regional sales table',
    'Annual Table for Region East: 2023 sales = $80M, 2024 sales = $96M, 2025 sales = $115.2M. What consistent annual percentage growth rate links 2023 to 2024 and 2024 to 2025?',
    '20% annual growth',
    ['22% annual growth', '18% annual growth', '44% annual growth'],
    'Checking both steps gives 96 / 80 = 1.20 (+20%) and 115.2 / 96 = 1.20 (+20%), confirming an exact 20% compound annual growth rate (CAGR).',
    ['22% divides the total 2-year 44% gain by 2 linearly instead of taking sqrt(1.44) - 1 = 20%.', '18% understates annual compounding by miscalculating 96 / 80 as 1.18.', '44% reports the cumulative two-year percentage increase rather than the single-year annual rate.'],
    () => {
      assertClose(96 / 80 - 1, 0.20, 1e-9, 'gmat-w2-di3.4-6a');
      assertClose(115.2 / 96 - 1, 0.20, 1e-9, 'gmat-w2-di3.4-6b');
    }),

  // ---- 3.5 Two-Part Analysis: Joint Equations & Paired Resource Decisions (+6 items) ----
  mk(3, '3.5', 'G4', 'intermediate', 'Solve a Two-Part Analysis joint budget and unit-volume pair',
    'Two-Part Analysis: A conference organizer buys x standard passes ($120 each) and y VIP passes ($200 each), spending exactly $3,200 for 22 total passes. Which ordered pair (x, y) satisfies both constraints?',
    'x = 15 standard passes and y = 7 VIP passes',
    ['x = 12 standard passes and y = 10 VIP passes', 'x = 17 standard passes and y = 5 VIP passes', 'x = 10 standard passes and y = 12 VIP passes'],
    'Solving x + y = 22 and 120x + 200y = 3,200 gives 120(22 - y) + 200y = 3,200 -> 2,640 + 80y = 3,200 -> 80y = 560 -> y = 7 VIP and x = 15 standard passes.',
    ['(12, 10) totals $1,440 + $2,000 = $3,440, overshooting the $3,200 conference budget by $240.', '(17, 5) totals $2,040 + $1,000 = $3,040, falling $160 short of the exact $3,200 expenditure.', '(10, 12) totals $1,200 + $2,400 = $3,600, exceeding budget by $400.'],
    () => {
      assertEqual(15 + 7, 22, 'gmat-w2-di3.5-1a');
      assertEqual(120 * 15 + 200 * 7, 3200, 'gmat-w2-di3.5-1b');
    }),
  mk(3, '3.5', 'G2', 'advanced', 'Solve a Two-Part Analysis paired investment return allocation',
    'Two-Part Analysis: An endowment splits $500,000 between Bond Fund A (4% annual yield) and Equity Fund B (9% annual yield) to earn exactly $31,000 in annual interest. Which allocation (Fund A, Fund B) achieves this target?',
    '$280,000 in Fund A and $220,000 in Fund B',
    ['$220,000 in Fund A and $280,000 in Fund B', '$300,000 in Fund A and $200,000 in Fund B', '$250,000 in Fund A and $250,000 in Fund B'],
    'Setting 0.04(500k - B) + 0.09B = 31k yields 20k + 0.05B = 31k -> 0.05B = 11k -> B = $220,000 and A = $280,000 (verified: $11.2k + $19.8k = $31.0k).',
    ['($220k, $280k) swaps the two funds and yields $8.8k + $25.2k = $34,000 instead of $31,000.', '($300k, $200k) yields $12.0k + $18.0k = $30,000, missing the $31,000 target by $1,000.', '($250k, $250k) averages 6.5% yield to earn $32,500 rather than $31,000.'],
    () => assertClose(0.04 * 280000 + 0.09 * 220000, 31000, 1e-9, 'gmat-w2-di3.5-2')),
  mk(3, '3.5', 'G4', 'intermediate', 'Select paired shift-scheduling hours in Two-Part Analysis',
    'Two-Part Analysis: A help desk needs at least 110 resolved tickets using Senior agents (10 tickets/hr, $60/hr) and Junior agents (6 tickets/hr, $30/hr), with at most 14 combined agent-hours. Which pair (Senior hrs, Junior hrs) meets >= 110 tickets at minimum payroll cost?',
    '7 Senior hours and 7 Junior hours ($630)',
    ['11 Senior hours and 0 Junior hours ($660)', '6 Senior hours and 8 Junior hours ($600)', '8 Senior hours and 6 Junior hours ($660)'],
    'Checking ticket capacity: 10S + 6J >= 110 with S + J <= 14 -> 4S + 84 >= 110 -> 4S >= 26 -> minimum integer S = 7, J = 7 gives 70 + 42 = 112 tickets at $420 + $210 = $630.',
    ['(11, 0) resolves 110 tickets cleanly yet costs $660—$30 more expensive than the optimal (7, 7) pair.', '(6, 8) costs $600 yet resolves only 60 + 48 = 108 tickets, failing the 110-ticket minimum.', '(8, 6) resolves 116 tickets yet costs $480 + $180 = $660, $30 above optimal $630.'],
    () => {
      assertEqual(10 * 7 + 6 * 7 >= 110 && 60 * 7 + 30 * 7 === 630, true, 'gmat-w2-di3.5-3a');
      assertEqual(10 * 6 + 6 * 8 < 110, true, 'gmat-w2-di3.5-3b');
    }),
  mk(3, '3.5', 'G2', 'advanced', 'Determine paired break-even price and volume in Two-Part Analysis',
    'Two-Part Analysis: A hardware kit has $12,000 monthly fixed overhead and $30 variable manufacturing cost per kit. Which pair (Selling Price P, Monthly Units Q) yields an exact $6,000 monthly operating profit?',
    'P = $75 per kit and Q = 400 kits',
    ['P = $60 per kit and Q = 400 kits', 'P = $70 per kit and Q = 350 kits', 'P = $80 per kit and Q = 300 kits'],
    'Profit = (P - 30)Q - 12,000 = 6,000 requires total contribution (P - 30)Q = $18,000; testing P = $75 and Q = 400 gives ($45)(400) = $18,000 exactly.',
    ['($60, 400) yields contribution ($30)(400) = $12,000, which merely breaks even ($0 profit).', '($70, 350) yields contribution ($40)(350) = $14,000 -> only $2,000 profit after $12,000 overhead.', '($80, 300) yields contribution ($50)(300) = $15,000 -> only $3,000 profit after $12,000 overhead.'],
    () => assertEqual((75 - 30) * 400 - 12000, 6000, 'gmat-w2-di3.5-4')),
  mk(3, '3.5', 'G4', 'intermediate', 'Identify paired compound-ratio integer values in Two-Part Analysis',
    'Two-Part Analysis: Positive integers M and N satisfy M / N = 5 / 8 and M + N = 104. Which ordered pair (M, N) satisfies both equations?',
    'M = 40 and N = 64',
    ['M = 35 and N = 69', 'M = 45 and N = 59', 'M = 48 and N = 56'],
    'Summing ratio parts 5 + 8 = 13 gives 104 / 13 = 8 per part, so M = 5 × 8 = 40 and N = 8 × 8 = 64 (40 + 64 = 104, 40/64 = 5/8).',
    ['(35, 69) sums to 104 yet fails the 5 : 8 ratio (35/69 = 0.507 != 0.625).', '(45, 59) sums to 104 yet yields ratio 45/59 = 0.763 instead of 5/8 = 0.625.', '(48, 56) simplifies to ratio 6 : 7 rather than the required 5 : 8 ratio.'],
    () => {
      assertEqual(40 + 64, 104, 'gmat-w2-di3.5-5a');
      assertClose(40 / 64, 5 / 8, 1e-9, 'gmat-w2-di3.5-5b');
    }),
  mk(3, '3.5', 'G2', 'intermediate', 'Solve a Two-Part Analysis chemical blend dilution pair',
    'Two-Part Analysis: A lab mixes X liters of 15% saline and Y liters of 45% saline to create 30 liters of 25% saline. Which pair (X, Y) produces the exact target blend?',
    'X = 20 liters and Y = 10 liters',
    ['X = 15 liters and Y = 15 liters', 'X = 10 liters and Y = 20 liters', 'X = 24 liters and Y = 6 liters'],
    'By alligation, 25% sits 10 points from 15% and 20 points from 45%, requiring a 2 : 1 ratio of 15% to 45% saline -> 20 L of 15% and 10 L of 45% (3.0 + 4.5 = 7.5 L salt / 30 L = 25%).',
    ['(15, 15) averages halfway to 30% saline rather than the required 25% saline concentration.', '(10, 20) swaps the two volumes and produces 35% saline instead of 25% saline.', '(24, 6) produces (3.6 + 2.7) / 30 = 21% saline, under-shooting the 25% target.'],
    () => assertClose((0.15 * 20 + 0.45 * 10) / 30, 0.25, 1e-9, 'gmat-w2-di3.5-6')),

  // ---- 3.6 Text-Accessible Graphics Interpretation: Trends, Correlation & Spread (+5 items) ----
  mk(3, '3.6', 'G4', 'foundational', 'Compute percent change from a text-described bar-chart series',
    'Chart Description (Quarterly EV Deliveries, thousands): Q1 = 40, Q2 = 52, Q3 = 65, Q4 = 78. Between which two consecutive quarters was the percentage growth rate highest, and what was that rate?',
    'Q1 to Q2 at +30.0% growth',
    ['Q2 to Q3 at +25.0% growth', 'Q3 to Q4 at +20.0% growth', 'Q2 to Q3 and Q3 to Q4 tied at +13.0%'],
    'Computing quarter-over-quarter rates gives Q1->Q2 = (52 - 40)/40 = +30.0%, Q2->Q3 = (65 - 52)/52 = +25.0%, and Q3->Q4 = (78 - 65)/65 = +20.0% — peaking in Q1->Q2.',
    ['Q2 to Q3 grew by +13k on a larger 52k base (+25.0%), lower than Q1 to Q2\'s +30.0%.', 'Q3 to Q4 grew by +13k on a 65k base (+20.0%), the smallest percentage rate despite equal raw gain.', '+13k is the raw unit increase in thousands, not the percentage growth rate.'],
    () => {
      assertClose((52 - 40) / 40, 0.30, 1e-9, 'gmat-w2-di3.6-1a');
      assertClose((65 - 52) / 52, 0.25, 1e-9, 'gmat-w2-di3.6-1b');
      assertClose((78 - 65) / 65, 0.20, 1e-9, 'gmat-w2-di3.6-1c');
    }),
  mk(3, '3.6', 'G4', 'intermediate', 'Interpret regression trendline residual from a text-described scatter plot',
    'Scatter-Plot Model: Monthly ad spend x ($ thousands) predicts online revenue y ($ thousands) via linear fit y_hat = 4.5x + 12. If Store M spends $20k and achieves actual revenue $115k, what is Store M\'s residual (actual minus predicted)?',
    '+$13,000 above the trendline',
    ['-$13,000 below the trendline', '+$25,000 above the trendline', '+$102,000 above the trendline'],
    'Predicted revenue is y_hat = 4.5(20) + 12 = 90 + 12 = $102k; residual = actual - predicted = $115k - $102k = +$13k above trend.',
    ['-$13,000 reverses the residual definition into predicted minus actual instead of actual minus predicted.', '+$25,000 omits the +$12k y-intercept when calculating y_hat = 4.5(20) = $90k.', '+$102,000 reports the predicted trendline value itself rather than the residual gap above it.'],
    () => assertClose(115 - (4.5 * 20 + 12), 13, 1e-9, 'gmat-w2-di3.6-2')),
  mk(3, '3.6', 'G4', 'intermediate', 'Calculate sector revenue difference from a text-described stacked bar chart',
    'Stacked Bar Description: Total FY2025 revenue was $240M split into Subscriptions (55%), Hardware (30%), and Services (15%). By how many million dollars did Subscriptions revenue exceed Hardware revenue?',
    '$60 million',
    ['$25 million', '$96 million', '$36 million'],
    'Subscriptions ($240M × 0.55 = $132M) minus Hardware ($240M × 0.30 = $72M) equals $240M × (0.55 - 0.30) = $240M × 0.25 = $60 million.',
    ['$25 million reports the 25-percentage-point share gap as raw millions without multiplying by $240M.', '$96 million computes Subscriptions minus Services (40% of $240M) instead of minus Hardware.', '$36 million equals Services revenue alone (15% of $240M) rather than the Subscriptions-Hardware gap.'],
    () => assertClose(240 * (0.55 - 0.30), 60, 1e-9, 'gmat-w2-di3.6-3')),
  mk(3, '3.6', 'G4', 'advanced', 'Compare standard deviations of two text-described frequency distributions',
    'Dot-Plot Summary: Plant Alpha daily defects over 5 days are [10, 10, 10, 10, 10]; Plant Beta daily defects are [6, 8, 10, 12, 14]. What is the exact population standard deviation of Plant Beta (rounded to 2 decimals)?',
    '2.83 defects (sqrt(8))',
    ['2.00 defects (sqrt(4))', '3.16 defects (sqrt(10))', '8.00 defects (variance)'],
    'Plant Beta mean = 10; squared deviations are [16, 4, 0, 4, 16] summing to 40; population variance = 40 / 5 = 8, so population SD = sqrt(8) = 2.83 defects.',
    ['2.00 takes the mean absolute deviation (|dev| sum 12 / 5 = 2.4 -> ~2) rather than root-mean-square deviation.', '3.16 computes sample SD dividing by n - 1 = 4 (sqrt(40/4) = sqrt(10)) instead of population SD dividing by 5.', '8.00 reports population variance sigma^2 without taking the square root for standard deviation.'],
    () => {
      const xs = [6, 8, 10, 12, 14];
      const sd = Math.sqrt(xs.reduce((s, x) => s + (x - 10) ** 2, 0) / xs.length);
      assertClose(sd, Math.sqrt(8), 1e-9, 'gmat-w2-di3.6-4');
    }),
  mk(3, '3.6', 'G4', 'intermediate', 'Identify breakeven crossover point from a text-described dual-line chart',
    'Dual-Line Cost Chart: Plan X starts at $0 fixed fee and rises linearly at $0.18 per gigabyte; Plan Y starts at $36 fixed fee and rises linearly at $0.10 per gigabyte. At what monthly gigabyte usage do both plotted cost lines intersect?',
    '450 gigabytes ($81 total)',
    ['360 gigabytes ($64.80 total)', '200 gigabytes ($36 total)', '600 gigabytes ($96 total)'],
    'Setting 0.18g = 36 + 0.10g gives 0.08g = 36 -> g = 36 / 0.08 = 450 gigabytes, where both plans cost 0.18 × 450 = $81.00.',
    ['360 GB divides $36 by $0.10/GB instead of by the $0.08/GB slope difference between plans.', '200 GB divides $36 by $0.18/GB, ignoring that Plan Y also charges $0.10 per gigabyte.', '600 GB yields $108 on Plan X vs. $96 on Plan Y, well past the $81 crossover point.'],
    () => assertClose(36 / (0.18 - 0.10), 450, 1e-9, 'gmat-w2-di3.6-5')),
];

module.exports = { GMAT_ITEMS_WAVE2_QUANT_DI: [...QUANT_WAVE2, ...DI_WAVE2] };
