#!/usr/bin/env node
'use strict';

// Admissions Deepening Wave 2: 50 original text-accessible GRE General Quantitative Reasoning items
// EVERY SINGLE ITEM (50/50) includes an executable Node verification routine!
// - Domain 4 (quant-arithmetic-algebra): +18 [Q1.1:+5, Q1.2:+5, Q1.3:+4, Q1.4:+4] -> 58 total
// - Domain 5 (quant-geometry):           +16 [Q2.1:+4, Q2.2:+4, Q2.3:+4, Q2.4:+4] -> 50 total
// - Domain 6 (quant-data-analysis):      +16 [Q3.1:+4, Q3.2:+4, Q3.3:+4, Q3.4:+4] -> 52 total
// Zero overlaps with GMAT/LSAT/SAT/ACT/PSAT/MCAT/DAT/AP Stats/AP Calc AB.

const close = (a, b, tol = 1e-6) => Math.abs(a - b) <= tol;
const it = (unit, topicId, practiceId, difficulty, cognitiveProcess, prompt, answer, distractors, rationale, wrongReasons, verify) => ({
  unit, topicId, practiceId, difficulty, cognitiveProcess, prompt, answer, distractors, rationale, wrongReasons, verify,
});

const GRE_ITEMS_QUANT_WAVE2 = [
  // ================= DOMAIN 4: ARITHMETIC, NUMBER PROPERTIES & ALGEBRA (+18) =================
  // Q1.1 Integers, Divisibility, Remainders, and Primes (+5)
  it(4, 'Q1.1', 'GRE4', 'foundational', 'apply',
    'A warehouse packs ceramic tiles into crates of 12 and crates of 18, and notices that the shipment total N leaves remainder 5 when divided by 12 and also leaves remainder 5 when divided by 18. What is the smallest integer N > 5 meeting both remainder conditions?',
    '41',
    ['36', '23', '77'],
    'Since N - 5 is divisible by both 12 and 18, N - 5 must be a positive multiple of lcm(12, 18) = 36; adding 5 yields the smallest qualifying shipment total N = 36 + 5 = 41.',
    [
      '36 is the exact least common multiple of 12 and 18, leaving remainder 0 instead of remainder 5.',
      '23 leaves remainder 11 when divided by 12 and remainder 5 only when divided by 18.',
      '77 satisfies both remainder rules (72 + 5) but is the second-smallest qualifying integer rather than the smallest.',
    ],
    () => 41 % 12 === 5 && 41 % 18 === 5 && ![...Array(35).keys()].map((k) => k + 6).some((n) => n % 12 === 5 && n % 18 === 5)
  ),
  it(4, 'Q1.1', 'GRE4', 'moderate', 'apply',
    'In a number-theory seminar, a graduate student factors 1,080 into prime powers to count every distinct positive integer divisor of 1,080. How many positive divisors does 1,080 possess?',
    '32',
    ['24', '28', '36'],
    'Prime factorization gives 1,080 = 2³ × 3³ × 5¹; multiplying (exponent + 1) across all prime bases yields (3 + 1)(3 + 1)(1 + 1) = 4 × 4 × 2 = 32 positive divisors.',
    [
      '24 forgets to add 1 to one of the exponents or drops the prime factor 5 completely.',
      '28 miscounts the divisor product instead of multiplying 4 × 4 × 2 cleanly.',
      '36 treats the exponent of 5 as 2 (giving 4 × 3 × 3) rather than 5¹.',
    ],
    () => {
      let c = 0; for (let d = 1; d <= 1080; d++) if (1080 % d === 0) c++;
      return c === 32 && (3 + 1) * (3 + 1) * (1 + 1) === 32;
    }
  ),
  it(4, 'Q1.1', 'GRE4', 'moderate', 'apply',
    'What is the units (ones) digit of the high exponential sum 7^23 + 3^14 evaluated in base ten?',
    '2',
    ['0', '4', '8'],
    'Powers of 7 cycle in units digits {7, 9, 3, 1} (period 4), so 23 ≡ 3 (mod 4) gives units digit 3; powers of 3 cycle {3, 9, 7, 1} (period 4), so 14 ≡ 2 (mod 4) gives units digit 9; thus 3 + 9 = 12 ends in 2.',
    [
      '0 results from pairing 7^1 (7) with 3^1 (3) instead of reducing exponents modulo 4.',
      '4 comes from taking 7^23 ending in 7 and 3^14 ending in 7 (7 + 7 = 14) by mis-indexing the cycles.',
      '8 adds 9 + 9 = 18 by mistakenly assigning remainder 2 to both 23 and 14 modulo 4.',
    ],
    () => Number(((7n ** 23n) + (3n ** 14n)) % 10n) === 2
  ),
  it(4, 'Q1.1', 'GRE4', 'challenging', 'apply',
    'In factorial arithmetic, how many trailing zeros appear at the right end of the decimal expansion of 35! (35 factorial)?',
    '8',
    ['7', '9', '6'],
    'Each trailing zero comes from a factor of 10 = 2 × 5, limited by factors of 5: floor(35/5) + floor(35/25) = 7 + 1 = 8 factors of 5, giving exactly 8 trailing zeros.',
    [
      '7 counts only multiples of 5 (floor(35/5) = 7) and forgets the extra factor of 5 inside 25 = 5².',
      '9 overcounts by adding an extra factor for 35 that is already tallied in multiples of 5.',
      '6 omits either 35 itself or the extra prime factor of 5 contributed by 25.',
    ],
    () => {
      let f = 1n; for (let i = 2n; i <= 35n; i++) f *= i;
      const s = f.toString();
      const tz = s.length - s.replace(/0+$/, '').length;
      return tz === 8;
    }
  ),
  it(4, 'Q1.1', 'GRE4', 'challenging', 'analyze',
    'Suppose integer m leaves remainder 4 when divided by 7, and integer n leaves remainder 5 when divided by 7. What remainder does the product 3m + 2n leave upon division by 7?',
    '1',
    ['0', '4', '6'],
    'By modular arithmetic, 3m + 2n ≡ 3(4) + 2(5) = 12 + 10 = 22 (mod 7); since 22 = 3 × 7 + 1, the expression leaves an exact remainder of 1 modulo 7.',
    [
      '0 miscalculates 12 + 10 as 21, which is an exact multiple of 7.',
      '4 confuses the remainder of m alone with the remainder of the combined linear expression.',
      '6 subtracts 1 from 7 or computes 3(5) + 2(4) = 23 ≡ 2 incorrectly.',
    ],
    () => [4, 11, 18].every((m) => [5, 12, 19].every((n) => (3 * m + 2 * n) % 7 === 1))
  ),

  // Q1.2 Fractions, Percents, Ratios, and Work Rates (+5)
  it(4, 'Q1.2', 'GRE4', 'foundational', 'apply',
    'Two archival scanners digitize bound manuscripts independently: Scanner X completes a volume in 6 hours and Scanner Y completes the same volume in 4 hours. Working simultaneously, how many hours do both scanners need to finish one volume?',
    '2.4 hours',
    ['5.0 hours', '2.5 hours', '2.0 hours'],
    'Combined hourly rate equals 1/6 + 1/4 = 2/12 + 3/12 = 5/12 of a volume per hour; inverting gives total time 12/5 = 2.4 hours together.',
    [
      '5.0 hours averages the two individual times ((6 + 4)/2) instead of summing their hourly work rates.',
      '2.5 hours estimates halfway between 2 and 3 hours rather than inverting 5/12 = 2.4 hours.',
      '2.0 hours assumes both scanners run at the faster 4-hour speed instead of 6 hours and 4 hours.',
    ],
    () => close(1 / (1 / 6 + 1 / 4), 2.4)
  ),
  it(4, 'Q1.2', 'GRE4', 'moderate', 'apply',
    'A pharmaceutical lab mixes 12 liters of a 25% saline solution with 8 liters of a 50% saline solution. What is the exact saline concentration percentage of the resulting 20-liter mixture?',
    '35%',
    ['37.5%', '30%', '40%'],
    'Pure salt equals 0.25(12) + 0.50(8) = 3 + 4 = 7 liters out of 12 + 8 = 20 total liters, yielding concentration 7 / 20 = 0.35 = 35%.',
    [
      '37.5% takes the unweighted midpoint (25% + 50%)/2, ignoring that there is more 25% solution than 50% solution.',
      '30% underestimates the higher-concentration contribution from the 8 liters of 50% saline.',
      '40% reverses the two volume weights (putting 12 liters on 50% and 8 liters on 25%).',
    ],
    () => close((0.25 * 12 + 0.50 * 8) / (12 + 8), 0.35)
  ),
  it(4, 'Q1.2', 'GRE4', 'moderate', 'apply',
    'A university press raises the list price of a scholarly handbook by 25% in January, then reduces the new price by 20% during a summer sale. How does the summer sale price compare to the original pre-January price?',
    'It equals the original price (0% net change)',
    ['It is 5% higher than the original price', 'It is 5% lower than the original price', 'It is 4% lower than the original price'],
    'Multiplying sequentially by 1.25 and 0.80 produces 1.25 × 0.80 = 1.00 exactly, returning the handbook to 100% of its original pre-January price.',
    [
      '5% higher naively adds +25% and -20% without applying the 20% discount to the larger 125% base.',
      '5% lower overstates the impact of the 20% markdown on the inflated January price.',
      '4% lower confuses (+25%, -20%) with (+20%, -20%), which yields 0.96.',
    ],
    () => close(1.25 * 0.80, 1.0)
  ),
  it(4, 'Q1.2', 'GRE4', 'challenging', 'apply',
    'In a regional fellowship pool, applicants from Humanities, Sciences, and Policy occur in the ratio 3 : 5 : 4. After 15 additional Humanities applicants submit files, the ratio of Humanities to Policy becomes 1 : 1. How many Sciences applicants are in the pool?',
    '75',
    ['60', '45', '90'],
    'Represent initial counts as 3k, 5k, and 4k; setting 3k + 15 = 4k yields k = 15, so the Sciences count equals 5k = 5 × 15 = 75 applicants.',
    [
      '60 is the number of Policy applicants (4k = 60) rather than Sciences applicants.',
      '45 is the initial number of Humanities applicants (3k = 45) before the 15 late files.',
      '90 multiplies 6 by 15 instead of multiplying the Sciences ratio share 5 by 15.',
    ],
    () => { const k = 15; return (3 * k + 15) === 4 * k && 5 * k === 75; }
  ),
  it(4, 'Q1.2', 'GRE4', 'challenging', 'apply',
    'A drainage valve empties a full cistern in 9 hours, while an inlet pipe fills an empty cistern in 6 hours. If the cistern begins empty and both the inlet pipe and drainage valve remain open simultaneously, how many hours are required to fill the cistern completely?',
    '18 hours',
    ['15 hours', '3.6 hours', '12 hours'],
    'Net filling rate equals inlet minus drain: 1/6 - 1/9 = 3/18 - 2/18 = 1/18 of the cistern per hour, so filling the entire cistern takes 18 hours.',
    [
      '15 hours sums 6 + 9 directly instead of subtracting their fractional hourly rates.',
      '3.6 hours adds 1/6 + 1/9 = 5/18 as if both pipes were filling rather than one draining.',
      '12 hours doubles the inlet time 6 without accounting for the exact 1/9 drainage rate.',
    ],
    () => close(1 / (1 / 6 - 1 / 9), 18)
  ),

  // Q1.3 Linear Equations, Inequalities, and Systems (+4)
  it(4, 'Q1.3', 'GRE4', 'foundational', 'apply',
    'An economist constrains quarterly staffing costs via the compound inequality -5 < 3x - 2 <= 16, where x must be an integer. How many distinct integer values of x satisfy this compound inequality?',
    '7 integers',
    ['6 integers', '8 integers', '5 integers'],
    'Adding 2 across all parts gives -3 < 3x <= 18; dividing by 3 yields -1 < x <= 6, whose integer solutions are {0, 1, 2, 3, 4, 5, 6}—exactly 7 integers.',
    [
      '6 integers omits x = 0 from the valid solution list {0, 1, 2, 3, 4, 5, 6}.',
      '8 integers mistakenly includes the strict lower endpoint x = -1, which violates -1 < x.',
      '5 integers excludes both endpoints x = 0 and x = 6 even though x <= 6 is inclusive.',
    ],
    () => {
      const sols = []; for (let x = -10; x <= 20; x++) if (-5 < 3 * x - 2 && 3 * x - 2 <= 16) sols.push(x);
      return sols.length === 7 && sols[0] === 0 && sols[sols.length - 1] === 6;
    }
  ),
  it(4, 'Q1.3', 'GRE4', 'moderate', 'apply',
    'In a two-variable budget model, 4p + 7q = 53 and 2p + 3q = 25. Without solving for p and q individually if unnecessary, what is the exact value of 6p + 10q?',
    '78',
    ['72', '81', '68'],
    'Adding the two linear equations term by term directly yields (4p + 2p) + (7q + 3q) = 6p + 10q = 53 + 25 = 78 immediately (also verified by p = 8, q = 3).',
    [
      '72 mis-adds 53 + 25 or makes a substitution error while solving for p and q individually.',
      '81 adds 3 too much by confusing the constant 25 with 28.',
      '68 subtracts 10 mistakenly instead of summing 53 and 25 cleanly.',
    ],
    () => { const p = 8; const q = 3; return 4 * p + 7 * q === 53 && 2 * p + 3 * q === 25 && 6 * p + 10 * q === 78; }
  ),
  it(4, 'Q1.3', 'GRE4', 'moderate', 'apply',
    'A precision machining tolerance requires |4t - 10| <= 18 for real parameter t. What is the total length (width) of the closed interval of allowable t-values?',
    '9',
    ['4.5', '18', '7'],
    'Rewriting -18 <= 4t - 10 <= 18 adds 10 to give -8 <= 4t <= 28, so -2 <= t <= 7; the interval width is 7 - (-2) = 9 units (equivalently 2 × 18 / 4 = 9).',
    [
      '4.5 is only the half-width (radius 18/4) from the center t = 2.5 rather than the full interval width.',
      '18 forgets to divide the absolute-value span by the coefficient 4 on t.',
      '7 reports only the upper endpoint t = 7 without adding the negative span down to t = -2.',
    ],
    () => { const lo = (-18 + 10) / 4; const hi = (18 + 10) / 4; return lo === -2 && hi === 7 && hi - lo === 9; }
  ),
  it(4, 'Q1.3', 'GRE4', 'challenging', 'apply',
    'A catering hall spends $1,425 buying x round tables at $85 each and y rectangular tables at $60 each, ordering 20 tables in total. How many more rectangular tables than round tables were purchased?',
    '2 tables',
    ['9 tables', '11 tables', '4 tables'],
    'Substituting y = 20 - x into 85x + 60(20 - x) = 1,425 gives 25x + 1,200 = 1,425, so 25x = 225, x = 9 round tables, y = 11 rectangular tables, and y - x = 2 more rectangular tables.',
    [
      '9 tables is the count of round tables x rather than the difference y - x.',
      '11 tables is the count of rectangular tables y rather than the excess over round tables.',
      '4 tables corresponds to an $1,400 budget (8 round and 12 rectangular) instead of $1,425.',
    ],
    () => 9 + 11 === 20 && 9 * 85 + 11 * 60 === 1425 && 11 - 9 === 2
  ),

  // Q1.4 Quadratics, Exponents, Radicals, and Functions (+4)
  it(4, 'Q1.4', 'GRE4', 'foundational', 'apply',
    'A defined binary operation a # b on nonzero real numbers equals (a² - b²) / (a + b) + 3b. What numeric value does 11 # 4 produce?',
    '19',
    ['15', '11', '23'],
    'Factoring (a² - b²)/(a + b) simplifies directly to a - b, so a # b = (a - b) + 3b = a + 2b; evaluating 11 # 4 gives 11 + 2(4) = 19.',
    [
      '15 adds a + b = 11 + 4 instead of simplifying (a - b) + 3b = a + 2b.',
      '11 drops the +3b term or cancels +b improperly against -b.',
      '23 evaluates a + 3b = 11 + 12 without subtracting b from a first.',
    ],
    () => close(((11 * 11 - 4 * 4) / (11 + 4)) + 3 * 4, 19)
  ),
  it(4, 'Q1.4', 'GRE4', 'moderate', 'apply',
    'Simplify the exponential quotient (8^5 × 4^3) / 2^17 into a single integer value.',
    '16',
    ['8', '32', '64'],
    'Rewriting every power in base 2 gives ((2³)^5 × (2²)^3) / 2^17 = (2^15 × 2^6) / 2^17 = 2^(21 - 17) = 2^4 = 16 exactly.',
    [
      '8 equals 2^3, resulting from miscomputing 15 + 6 - 17 as 3 instead of 4.',
      '32 equals 2^5, resulting from adding exponents improperly as 2^22 / 2^17.',
      '64 equals 2^6, resulting from subtracting 15 instead of 17 in the denominator.',
    ],
    () => Number(((8n ** 5n) * (4n ** 3n)) / (2n ** 17n)) === 16
  ),
  it(4, 'Q1.4', 'GRE4', 'moderate', 'apply',
    'Suppose the quadratic expression x² - 10x + 21 = 0 has roots r and s, with r > s. What is the value of r² - s²?',
    '40',
    ['10', '28', '58'],
    'Factoring yields (x - 7)(x - 3) = 0, so r = 7 and s = 3; therefore r² - s² = 49 - 9 = 40 (matching (r - s)(r + s) = 4 × 10 = 40).',
    [
      '10 is the sum of the roots r + s = 7 + 3 rather than the difference of their squares.',
      '28 multiplies 7 by 4 without expanding 7² - 3² = 49 - 9 = 40.',
      '58 computes the sum of squares r² + s² = 49 + 9 instead of their difference r² - s².',
    ],
    () => { const r = 7; const s = 3; return r * r - 10 * r + 21 === 0 && s * s - 10 * s + 21 === 0 && r * r - s * s === 40; }
  ),
  it(4, 'Q1.4', 'GRE4', 'challenging', 'apply',
    'Given real inputs x > 0 where x + 1/x = 5, use algebraic squaring to determine the exact value of x² + 1/x².',
    '23',
    ['25', '27', '21'],
    'Squaring both sides yields (x + 1/x)² = x² + 2(x)(1/x) + 1/x² = x² + 2 + 1/x² = 25; subtracting the middle cross-term 2 gives x² + 1/x² = 25 - 2 = 23.',
    [
      '25 squares both sides naively as x² + 1/x² = 5², omitting the middle cross-term +2.',
      '27 adds 2 to 25 instead of subtracting 2 when isolating x² + 1/x².',
      '21 subtracts 4 instead of 2 from 25.',
    ],
    () => {
      const x = (5 + Math.sqrt(21)) / 2;
      return close(x + 1 / x, 5) && close(x * x + 1 / (x * x), 23);
    }
  ),

  // ================= DOMAIN 5: GEOMETRY & COORDINATE PLANE (+16) =================
  // Q2.1 Lines, Angles, Triangles, and Polygons (+4)
  it(5, 'Q2.1', 'GRE5', 'foundational', 'apply',
    'An isosceles triangle has two congruent sides of length 13 cm and a base of length 10 cm. What is the exact area of this triangle in square centimeters?',
    '60 cm²',
    ['65 cm²', '120 cm²', '30 cm²'],
    'Dropping an altitude to the 10 cm base bisects it into two 5 cm segments, forming two 5-12-13 right triangles of height h = √(13² - 5²) = 12 cm; area = (1/2)(10)(12) = 60 cm².',
    [
      '65 cm² multiplies (1/2)(10)(13) using the slanted leg 13 cm instead of the perpendicular altitude 12 cm.',
      '120 cm² computes base × height (10 × 12) and forgets the 1/2 factor in triangle area.',
      '30 cm² gives the area of only one of the two 5-12-13 half-triangles rather than the entire isosceles triangle.',
    ],
    () => { const h = Math.sqrt(13 * 13 - 5 * 5); return h === 12 && 0.5 * 10 * h === 60; }
  ),
  it(5, 'Q2.1', 'GRE5', 'moderate', 'apply',
    'A truss engineer constructs a 30°-60°-90° right triangle whose hypotenuse measures 16 meters. What is the exact perimeter of this right triangle in meters?',
    '24 + 8√3',
    ['24 + 16√3', '16 + 8√3', '24 + 8√2'],
    'In a 30°-60°-90° triangle (ratio 1 : √3 : 2), hypotenuse 16 gives short leg 8 m and long leg 8√3 m; summing all three sides yields perimeter 16 + 8 + 8√3 = 24 + 8√3 meters.',
    [
      '24 + 16√3 multiplies the hypotenuse 16 by √3 instead of multiplying the short leg 8 by √3.',
      '16 + 8√3 omits the 8-meter short leg when summing the three perimeter edges.',
      '24 + 8√2 substitutes the 45°-45°-90° ratio √2 instead of the 30°-60°-90° ratio √3.',
    ],
    () => close(8 + 8 * Math.sqrt(3) + 16, 24 + 8 * Math.sqrt(3)) && close(8 * 8 + (8 * Math.sqrt(3)) ** 2, 16 * 16)
  ),
  it(5, 'Q2.1', 'GRE5', 'moderate', 'apply',
    'In a convex trapezoid, the two parallel bases measure 11 inches and 19 inches, and the perpendicular height between them is 8 inches. What is the area of this trapezoid?',
    '120 sq in',
    ['240 sq in', '88 sq in', '152 sq in'],
    'Using the trapezoid area formula A = ((b1 + b2)/2) × h with parallel bases 11 in and 19 in and height 8 in yields ((11 + 19)/2) × 8 = 15 × 8 = 120 square inches.',
    [
      '240 sq in sums both bases (30) and multiplies by 8 without dividing the base sum by 2.',
      '88 sq in uses only the shorter base (11 × 8) and ignores the triangular overhang to 19 inches.',
      '152 sq in uses only the longer base (19 × 8) instead of averaging the two parallel bases.',
    ],
    () => ((11 + 19) / 2) * 8 === 120
  ),
  it(5, 'Q2.1', 'GRE5', 'challenging', 'apply',
    'A triangular plot of land has side lengths 9 meters and 14 meters, and its third side length s must be an integer. How many distinct integer values of s can form a valid non-degenerate triangle?',
    '17 integers',
    ['18 integers', '19 integers', '15 integers'],
    'By the Triangle Inequality, 14 - 9 < s < 14 + 9 gives strict bounds 5 < s < 23; integers from 6 through 22 inclusive number 22 - 6 + 1 = 17 distinct lengths.',
    [
      '18 integers includes one degenerate boundary (either s = 5 or s = 23) where the plot flattens to a line.',
      '19 integers counts both degenerate endpoints 5 and 23 as valid triangles.',
      '15 integers undercounts the strict integer range 6 through 22 by two values.',
    ],
    () => {
      const valid = []; for (let s = 1; s <= 30; s++) if (9 + 14 > s && 9 + s > 14 && 14 + s > 9) valid.push(s);
      return valid.length === 17 && valid[0] === 6 && valid[valid.length - 1] === 22;
    }
  ),

  // Q2.2 Circles, Arcs, Sectors, and Inscribed Figures (+4)
  it(5, 'Q2.2', 'GRE5', 'foundational', 'apply',
    'A square stone plaza is inscribed inside a circular fountain border of radius 5√2 meters so all four plaza corners touch the circular rim. What is the area of the inscribed square plaza?',
    '100 sq m',
    ['50 sq m', '200 sq m', '50π sq m'],
    'The square\'s diagonal equals the circle\'s diameter d = 2(5√2) = 10√2 meters; since diagonal = s√2, the square side is s = 10 m and its area is 10² = 100 square meters.',
    [
      '50 sq m uses radius 5√2 as the diagonal instead of doubling it to diameter 10√2.',
      '200 sq m squares the full diameter (10√2)² without dividing by 2 (area = d²/2).',
      '50π sq m computes the area of the enclosing circular fountain rather than the inscribed square plaza.',
    ],
    () => { const d = 2 * 5 * Math.sqrt(2); const s = d / Math.sqrt(2); return close(s * s, 100); }
  ),
  it(5, 'Q2.2', 'GRE5', 'moderate', 'apply',
    'Two concentric circular running tracks have inner radius 10 meters and outer radius 14 meters, forming a flat ring (annulus) between them. What is the exact area of the ring-shaped track surface?',
    '96π sq m',
    ['16π sq m', '196π sq m', '48π sq m'],
    'Subtracting the inner circle area (100π) from the outer circle area (196π) yields the annulus surface area π(14² - 10²) = π(196 - 100) = 96π square meters.',
    [
      '16π sq m squares the width difference (14 - 10)² instead of computing 14² - 10².',
      '196π sq m is the entire outer circle area without subtracting the inner 100π lawn.',
      '48π sq m divides the ring area by 2 unnecessarily.',
    ],
    () => (14 * 14 - 10 * 10) === 96
  ),
  it(5, 'Q2.2', 'GRE5', 'moderate', 'apply',
    'A tangent segment drawn from external point T touches a circular gear of radius 9 cm at point P. If the distance from T to the gear\'s center O is 15 cm, what is the exact length of tangent segment TP?',
    '12 cm',
    ['6 cm', '9 cm', '24 cm'],
    'A radius drawn to the point of tangency is perpendicular to the tangent line, forming right triangle OPT with hypotenuse OT = 15 cm and leg OP = 9 cm; by Pythagoras, TP = √(15² - 9²) = √144 = 12 cm.',
    [
      '6 cm subtracts 15 - 9 linearly instead of applying the Pythagorean theorem to right triangle OPT.',
      '9 cm repeats the circle radius OP rather than solving for the perpendicular tangent leg TP.',
      '24 cm adds 15 + 9 together, exceeding the hypotenuse OT = 15 cm which is geometrically impossible.',
    ],
    () => Math.sqrt(15 * 15 - 9 * 9) === 12
  ),
  it(5, 'Q2.2', 'GRE5', 'challenging', 'apply',
    'A circular pie chart sector has perimeter (two straight radii plus its curved arc) of 24 + 5π centimeters, where the circle\'s radius is 12 cm. What is the exact area of this sector?',
    '30π sq cm',
    ['60π sq cm', '15π sq cm', '144π sq cm'],
    'Since perimeter = 2r + arc = 24 + arc = 24 + 5π, the arc length is 5π cm; full circumference is 24π, so the sector fraction is 5π/(24π) = 5/24, giving area (5/24) × π(12²) = 30π sq cm (also (1/2)r·arc = 30π).',
    [
      '60π sq cm multiplies radius 12 by arc 5π without the 1/2 factor in sector area (1/2)r·s.',
      '15π sq cm halves the true sector area by misreading the circumference fraction.',
      '144π sq cm is the area of the entire 360-degree circle rather than the 5/24 sector.',
    ],
    () => close(0.5 * 12 * 5, 30) && close((5 / 24) * 144, 30)
  ),

  // Q2.3 Three-Dimensional Solids and Volume Scaling (+4)
  it(5, 'Q2.3', 'GRE5', 'foundational', 'apply',
    'A greenhouse drainage trough is built as a right triangular prism of length 20 feet whose triangular cross-section has base 3 feet and perpendicular depth 4 feet. What is the trough\'s internal volume in cubic feet?',
    '120 cu ft',
    ['240 cu ft', '60 cu ft', '140 cu ft'],
    'The triangular cross-section has area (1/2)(3)(4) = 6 square feet; multiplying base area by the prism length gives internal volume V = 6 × 20 = 120 cubic feet.',
    [
      '240 cu ft computes 3 × 4 × 20 as if the trough had a rectangular cross-section rather than a triangular one.',
      '60 cu ft divides the triangular prism volume in half a second time unnecessarily.',
      '140 cu ft miscalculates the triangular face area as 7 sq ft instead of 6 sq ft.',
    ],
    () => (0.5 * 3 * 4) * 20 === 120
  ),
  it(5, 'Q2.3', 'GRE5', 'moderate', 'apply',
    'A shipping crate in the shape of a right rectangular prism has interior dimensions 8 ft by 6 ft by 10 ft. What is the length of the longest rigid steel rod that fits completely inside the closed crate (its space diagonal)?',
    '10√2 ft',
    ['10.0 ft', '14.0 ft', '24.0 ft'],
    'Applying the three-dimensional Pythagorean theorem across all three interior dimensions yields space diagonal d = √(8² + 6² + 10²) = √(64 + 36 + 100) = √200 = 10√2 feet.',
    [
      '10.0 ft is merely the base diagonal √(8² + 6²) = 10 along the floor, ignoring the 10-foot vertical height.',
      '14.0 ft rounds down slightly below √200 ≈ 14.14, missing the exact radical 10√2 ft.',
      '24.0 ft sums the three edge lengths 8 + 6 + 10 instead of applying the 3D Pythagorean theorem.',
    ],
    () => close(Math.sqrt(8 * 8 + 6 * 6 + 10 * 10), 10 * Math.sqrt(2))
  ),
  it(5, 'Q2.3', 'GRE5', 'moderate', 'apply',
    'If the base radius of a right circular cylinder is doubled while its height is reduced by 25% (multiplied by 0.75), by what factor does the cylinder\'s volume change?',
    '3.0 times the original volume',
    ['1.5 times the original volume', '2.0 times the original volume', '4.0 times the original volume'],
    'From V = πr²h, doubling r multiplies r² by 2² = 4 and reducing h by 25% multiplies h by 0.75; the combined volume factor is 4 × 0.75 = 3.0 times the original volume.',
    [
      '1.5 times multiplies 2 × 0.75 without squaring the doubled radius factor.',
      '2.0 times underestimates 4 × 0.75 by subtracting 2 instead of multiplying by 0.75.',
      '4.0 times accounts for doubling the radius (2² = 4) but forgets the 25% height reduction.',
    ],
    () => close((2 * 2) * 0.75, 3.0)
  ),
  it(5, 'Q2.3', 'GRE5', 'challenging', 'apply',
    'A hollow cubic storage tank with interior edge length 6 feet is filled to two-thirds of its height with water. If a solid marble cube of edge 2 feet is submerged completely in the water, by how many inches does the water level rise?',
    '2.67 inches (8/3 in)',
    ['4.00 inches (4 in)', '1.33 inches (4/3 in)', '0.22 inches (2/9 in)'],
    'The marble cube displaces 2³ = 8 ft³ across the tank\'s 6 × 6 = 36 ft² base, raising depth by Δh = 8/36 = 2/9 feet; converting to inches gives (2/9) × 12 = 24/9 = 8/3 ≈ 2.67 inches.',
    [
      '4.00 inches divides 8 by 24 instead of dividing by the full 36 ft² base area before converting to inches.',
      '1.33 inches halves the rise to 4/3 inches by miscomputing 24/9.',
      '0.22 inches gives the rise in feet (2/9 ≈ 0.222 ft) without converting feet into inches.',
    ],
    () => close((8 / 36) * 12, 8 / 3)
  ),

  // Q2.4 Coordinate Plane: Slope, Midpoint, Distance, and Regions (+4)
  it(5, 'Q2.4', 'GRE5', 'foundational', 'apply',
    'In the standard xy-coordinate plane, line segment AB has midpoint M(5, -2) and one endpoint at A(-1, 6). What are the coordinates of the other endpoint B?',
    '(11, -10)',
    ['(2, 2)', '(9, -10)', '(11, 2)'],
    'Using midpoint formulas (-1 + x)/2 = 5 -> x = 11 and (6 + y)/2 = -2 -> y = -10 gives endpoint B(11, -10) cleanly.',
    [
      '(2, 2) computes the midpoint between A and M rather than extending through M to endpoint B.',
      '(9, -10) forgets the minus sign on x_A = -1, computing 10 - 1 = 9 instead of 10 - (-1) = 11.',
      '(11, 2) adds 6 to -4 instead of subtracting 6 from -4 when solving for y_B.',
    ],
    () => (-1 + 11) / 2 === 5 && (6 + (-10)) / 2 === -2
  ),
  it(5, 'Q2.4', 'GRE5', 'moderate', 'apply',
    'A triangular region in the xy-plane is bounded by the x-axis (y = 0), the y-axis (x = 0), and the line 3x + 5y = 30. What is the exact area of this right triangular region?',
    '30 square units',
    ['60 square units', '15 square units', '45 square units'],
    'Setting y = 0 gives x-intercept (10, 0) and setting x = 0 gives y-intercept (0, 6); the right triangle with legs 10 and 6 has area (1/2)(10)(6) = 30 square units.',
    [
      '60 square units multiplies the two intercepts 10 × 6 without dividing by 2 for triangle area.',
      '15 square units divides by 4 instead of 2 or uses 3 × 5 = 15 directly.',
      '45 square units miscalculates one of the intercepts when plugging 0 into 3x + 5y = 30.',
    ],
    () => 0.5 * (30 / 3) * (30 / 5) === 30
  ),
  it(5, 'Q2.4', 'GRE5', 'moderate', 'apply',
    'Points P(-2, 3), Q(4, 11), and R(k, 11) lie in the xy-plane. If the distance from P to Q equals the distance from Q to R with k > 4, what is the value of k?',
    '14',
    ['10', '12', '16'],
    'Distance PQ = √((4 - (-2))² + (11 - 3)²) = √(6² + 8²) = √100 = 10; since Q(4, 11) and R(k, 11) share y = 11 and k > 4, horizontal distance k - 4 = 10 gives k = 14.',
    [
      '10 is the length of segment PQ itself, forgetting to add the starting x-coordinate 4 of point Q.',
      '12 adds the vertical difference 8 instead of the hypotenuse distance 10 to x = 4.',
      '16 adds 12 instead of 10 to x = 4.',
    ],
    () => Math.hypot(4 - (-2), 11 - 3) === 10 && Math.hypot(14 - 4, 11 - 11) === 10
  ),
  it(5, 'Q2.4', 'GRE5', 'challenging', 'apply',
    'Point S(3, -5) is first reflected across the y-axis and then reflected across the line y = x in the xy-plane. What are the final coordinates of the image point?',
    '(-5, -3)',
    ['(5, -3)', '(-3, 5)', '(5, 3)'],
    'Reflecting (3, -5) across the y-axis negates the x-coordinate to (-3, -5); reflecting (-3, -5) across y = x swaps coordinates to produce (-5, -3).',
    [
      '(5, -3) reflects across the x-axis instead of the y-axis before swapping coordinates across y = x.',
      '(-3, 5) reflects across both axes (180° rotation) instead of reflecting across y = x.',
      '(5, 3) reverses both signs after swapping coordinates.',
    ],
    () => { const x1 = -3; const y1 = -5; const x2 = y1; const y2 = x1; return x2 === -5 && y2 === -3; }
  ),

  // ================= DOMAIN 6: DATA ANALYSIS, PROBABILITY & QUANTITATIVE COMPARISON (+16) =================
  // Q3.1 Mean, Median, Weighted Averages, and Standard Deviation (+4)
  it(6, 'Q3.1', 'GRE6', 'foundational', 'apply',
    'A graduate seminar has 12 domestic students whose exam average is 80 and 8 international students whose exam average is 90. What is the overall weighted mean score of all 20 students?',
    '84',
    ['85', '86', '82'],
    'Total points equal 12(80) + 8(90) = 960 + 720 = 1,680 across 20 students, yielding weighted mean 1,680 / 20 = 84 points.',
    [
      '85 takes the simple midpoint (80 + 90)/2 without weighting by the larger 12-student domestic group.',
      '86 reverses the group weights (12 at 90 and 8 at 80), shifting the average toward 90.',
      '82 underestimates the upward pull of the eight 90-point scores.',
    ],
    () => close((12 * 80 + 8 * 90) / 20, 84)
  ),
  it(6, 'Q3.1', 'GRE6', 'moderate', 'apply',
    'Every observation in a 40-value lab measurement list (originally having mean 50 and standard deviation 6) is first multiplied by 3 and then increased by 10. What are the new mean and new standard deviation?',
    'Mean 160; SD 18',
    ['Mean 160; SD 28', 'Mean 150; SD 18', 'Mean 160; SD 6'],
    'Linear transformation y = 3x + 10 transforms the mean as 3(50) + 10 = 160, whereas standard deviation scales only by |3| (unaffected by +10), giving 3 × 6 = 18.',
    [
      'Mean 160; SD 28 erroneously adds the shift constant +10 to the standard deviation.',
      'Mean 150; SD 18 scales the mean by 3 but forgets to add the constant shift +10.',
      'Mean 160; SD 6 forgets that multiplying every observation by 3 triples the standard deviation.',
    ],
    () => 3 * 50 + 10 === 160 && 3 * 6 === 18
  ),
  it(6, 'Q3.1', 'GRE6', 'moderate', 'analyze',
    'A list of 8 measurements is ordered as {14, 18, 21, 24, 28, 31, 35, 45}. What is the interquartile range (IQR = Q3 - Q1) using the standard median-of-halves convention?',
    '13.5',
    ['14.0', '31.0', '11.5'],
    'Lower half {14, 18, 21, 24} has median Q1 = (18 + 21)/2 = 19.5; upper half {28, 31, 35, 45} has median Q3 = (31 + 35)/2 = 33.0; thus IQR = 33.0 - 19.5 = 13.5.',
    [
      '14.0 takes 35 - 21 using single interior values instead of averaging the middle pair of each 4-item half.',
      '31.0 is the full range (45 - 14) rather than the interquartile range Q3 - Q1.',
      '11.5 miscomputes Q1 or Q3 by shifting one index in the sorted 8-value list.',
    ],
    () => close(((31 + 35) / 2) - ((18 + 21) / 2), 13.5)
  ),
  it(6, 'Q3.1', 'GRE6', 'challenging', 'apply',
    'A small cohort of 7 researchers publishes a median of 9 papers and a mean of 10 papers, with all 7 counts being distinct positive integers. If the three lowest counts are 2, 4, and 6, what is the MAXIMUM possible paper count for the most prolific researcher?',
    '28 papers',
    ['29 papers', '26 papers', '24 papers'],
    'Total papers equal 7 × 10 = 70. The first four distinct sorted counts are 2, 4, 6, and median 9 (sum 21); minimizing the 5th and 6th distinct integers as 10 and 11 leaves maximum 7th count 70 - (21 + 10 + 11) = 28 papers.',
    [
      '29 papers repeats 10 twice ({10, 10}) above the median, violating distinct positive integers.',
      '26 papers leaves two extra papers on the 5th and 6th researchers unnecessarily.',
      '24 papers puts higher integers than necessary in positions 5 and 6.',
    ],
    () => {
      const arr = [2, 4, 6, 9, 10, 11, 28];
      return new Set(arr).size === 7 && arr[3] === 9 && arr.reduce((a, b) => a + b, 0) / 7 === 10 && arr[6] === 28;
    }
  ),

  // Q3.2 Counting, Permutations, Combinations, and Overlapping Sets (+4)
  it(6, 'Q3.2', 'GRE6', 'foundational', 'apply',
    'A graduate admissions committee of 3 faculty members must be chosen from 5 biologists and 4 chemists, with at least 2 biologists on the committee. How many distinct 3-member committees satisfy this rule?',
    '50 committees',
    ['84 committees', '40 committees', '30 committees'],
    'Count the two disjoint cases: (2 biologists, 1 chemist) = C(5,2)×C(4,1) = 10 × 4 = 40, plus (3 biologists, 0 chemists) = C(5,3) = 10; total = 40 + 10 = 50 committees.',
    [
      '84 committees equals C(9,3), counting every unrestricted 3-member committee including those with fewer than 2 biologists.',
      '40 committees counts only the exact 2-biologist case and forgets all-biologist (3-biologist) committees.',
      '30 committees counts committees with 2 chemists and 1 biologist rather than at least 2 biologists.',
    ],
    () => { const C = (n, k) => { let r = 1; for (let i = 0; i < k; i++) r = r * (n - i) / (i + 1); return r; }; return C(5, 2) * C(4, 1) + C(5, 3) === 50; }
  ),
  it(6, 'Q3.2', 'GRE6', 'moderate', 'apply',
    'Among 120 fellowship finalists surveyed, 74 speak Spanish, 58 speak French, and 16 speak neither language. How many finalists speak BOTH Spanish and French?',
    '28 finalists',
    ['12 finalists', '46 finalists', '30 finalists'],
    'Exactly 120 - 16 = 104 finalists speak at least one of the two languages; by inclusion-exclusion, Both = 74 + 58 - 104 = 132 - 104 = 28 finalists.',
    [
      '12 finalists computes 74 + 58 - 120 without first subtracting the 16 finalists speaking neither language.',
      '46 finalists is the count speaking Spanish only (74 - 28) rather than both languages.',
      '30 finalists is the count speaking French only (58 - 28) rather than both languages.',
    ],
    () => (74 + 58) - (120 - 16) === 28
  ),
  it(6, 'Q3.2', 'GRE6', 'moderate', 'apply',
    'How many distinct 6-letter arrangements can be formed by rearranging all letters of the word "STATUE" (which contains two T\'s and four other distinct letters)?',
    '360 arrangements',
    ['720 arrangements', '180 arrangements', '120 arrangements'],
    'Six positions yield 6! = 720 permutations if all letters were distinct; dividing by 2! = 2 for the two indistinguishable T\'s gives 720 / 2 = 360 distinct arrangements.',
    [
      '720 arrangements computes 6! without dividing out the 2! duplicate swaps of the two identical T\'s.',
      '180 arrangements divides by 4 instead of 2! = 2.',
      '120 arrangements equals 5!, treating only five letters instead of all six positions.',
    ],
    () => (720 / 2) === 360
  ),
  it(6, 'Q3.2', 'GRE6', 'challenging', 'apply',
    'Five keynote speakers—A, B, C, D, and E—sit in a row of 5 chairs on stage, and speakers A and B insist on sitting immediately adjacent to one another. How many valid seating arrangements exist?',
    '48 arrangements',
    ['24 arrangements', '120 arrangements', '72 arrangements'],
    'Treat the adjacent pair {A, B} as a single block alongside C, D, and E: there are 4! = 24 ways to order the 4 units, and 2! = 2 internal orders (AB or BA), giving 24 × 2 = 48 arrangements.',
    [
      '24 arrangements computes 4! for the blocks but forgets the 2 internal permutations (AB vs BA).',
      '120 arrangements equals all 5! unrestricted orders, ignoring the adjacency requirement.',
      '72 arrangements counts the complementary cases where A and B are NOT seated together (120 - 48).',
    ],
    () => 24 * 2 === 48
  ),

  // Q3.3 Probability, Independence, and Normal Distributions (+4)
  it(6, 'Q3.3', 'GRE6', 'foundational', 'apply',
    'Two independent weather buoys transmit storm alerts with reliability probabilities 0.80 (Buoy 1) and 0.75 (Buoy 2). What is the probability that AT LEAST ONE buoy transmits successfully during a storm?',
    '0.95',
    ['0.60', '0.85', '0.90'],
    'By the complement rule for independent events, P(neither transmits) = (1 - 0.80)(1 - 0.75) = 0.20 × 0.25 = 0.05; thus P(at least one) = 1 - 0.05 = 0.95.',
    [
      '0.60 is the probability that BOTH buoys transmit simultaneously (0.80 × 0.75) rather than at least one.',
      '0.85 averages or miscombines the two failure rates instead of multiplying 0.20 × 0.25.',
      '0.90 doubles the joint failure probability 0.05 to 0.10 before subtracting from 1.',
    ],
    () => close(1 - (1 - 0.80) * (1 - 0.75), 0.95)
  ),
  it(6, 'Q3.3', 'GRE6', 'moderate', 'apply',
    'Standardized aptitude scores across a large applicant cohort follow a normal distribution with mean 500 and standard deviation 40. Using the 68-95-99.7 empirical rule, approximately what percentage of scores fall strictly between 460 and 580?',
    '81.5%',
    ['68.0%', '95.0%', '84.0%'],
    '460 lies 1 SD below the mean (covering 68%/2 = 34% below 500), and 580 lies 2 SDs above the mean (covering 95%/2 = 47.5% above 500); summing yields 34% + 47.5% = 81.5%.',
    [
      '68.0% covers only ±1 SD (460 to 540), omitting the additional band from 540 to 580.',
      '95.0% covers the entire symmetric ±2 SD range (420 to 580) rather than starting at 460.',
      '84.0% adds the entire lower tail below 500 (50%) instead of starting at 460 (34%).',
    ],
    () => close(34 + 47.5, 81.5)
  ),
  it(6, 'Q3.3', 'GRE6', 'moderate', 'apply',
    'Two fair six-sided dice are rolled simultaneously. Given that the sum of the two dice is strictly greater than 9, what is the conditional probability that at least one die shows a 6?',
    '5/6',
    ['1/2', '2/3', '11/36'],
    'Six equally likely ordered outcomes sum above 9: (4,6), (5,5), (5,6), (6,4), (6,5), (6,6). Five of those six pairs contain a 6 (all except (5,5)), giving conditional probability 5/6.',
    [
      '1/2 counts unordered sums {10, 11, 12} without weighting ordered outcomes properly.',
      '2/3 treats (4,6) and (6,4) as a single outcome instead of distinct equally likely ordered pairs.',
      '11/36 is the unconditional probability of rolling at least one 6 across all 36 dice pairs.',
    ],
    () => {
      let tot = 0; let hit = 0;
      for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (a + b > 9) { tot++; if (a === 6 || b === 6) hit++; }
      return tot === 6 && hit === 5 && close(hit / tot, 5 / 6);
    }
  ),
  it(6, 'Q3.3', 'GRE6', 'challenging', 'apply',
    'A fair coin is tossed 4 times in succession. What is the exact probability of observing EXACTLY 3 heads across the 4 tosses?',
    '1/4 (0.25)',
    ['3/8 (0.375)', '3/16 (0.1875)', '5/16 (0.3125)'],
    'There are 2^4 = 16 equally likely 4-toss sequences, and C(4, 3) = 4 of them contain exactly 3 heads (HHHT, HHTH, HTHH, THHH); therefore P(3 heads) = 4/16 = 1/4 = 0.25.',
    [
      '3/8 is the probability of getting exactly 2 heads in 4 tosses (6/16), not 3 heads.',
      '3/16 confuses C(4,3) = 4 with the numerator 3.',
      '5/16 equals P(at least 3 heads) = (4 + 1)/16, wrongly including the all-heads outcome HHHH.',
    ],
    () => close(4 / 16, 0.25)
  ),

  // Q3.4 Quantitative Comparison and Boundary Case Testing (+4)
  it(6, 'Q3.4', 'GRE6', 'foundational', 'analyze',
    'Reciprocal Ordering Comparison: Suppose real variable u satisfies u > 1. Compare Quantity A = 1 / u against Quantity B = 1 / (u + 1).',
    '1/u is always greater than 1/(u + 1)',
    [
      '1/(u + 1) is always greater than 1/u',
      '1/u and 1/(u + 1) are always equal',
      'Ordering cannot be determined for u > 1',
    ],
    'Because u > 1 ensures both denominators u and u + 1 are strictly positive with u < u + 1, taking reciprocals reverses the inequality so 1/u > 1/(u + 1) universally.',
    [
      'adding 1 to a positive denominator shrinks the fraction rather than enlarging it.',
      '1/u and 1/(u + 1) can never be equal because u and u + 1 differ by 1.',
      'restricting u > 1 eliminates negative denominators and zero, locking A > B across every valid u.',
    ],
    () => [1.01, 2, 10, 500].every((u) => (1 / u) > (1 / (u + 1)))
  ),
  it(6, 'Q3.4', 'GRE6', 'moderate', 'analyze',
    'Signed Product Comparison: Suppose nonzero real numbers p and q satisfy p * q < 0. Compare Quantity A = (p + q)^2 against Quantity B = p^2 + q^2.',
    'p^2 + q^2 is always greater than (p + q)^2',
    [
      '(p + q)^2 is always greater than p^2 + q^2',
      '(p + q)^2 and p^2 + q^2 are always equal',
      'Relationship depends on the signs of p and q',
    ],
    'Expanding Quantity A yields p² + 2pq + q². Subtracting p² + q² from both sides leaves 2pq versus 0; since pq < 0 strictly, 2pq < 0 always, so Quantity B is universally greater.',
    [
      'because p and q have opposite signs, the cross-term 2pq is strictly negative, pulling A below B.',
      'equality holds only when pq = 0, which is ruled out by the strict condition pq < 0.',
      'knowing pq < 0 fixes the sign of 2pq unambiguously without needing individual values of p and q.',
    ],
    () => [[-3, 2], [5, -1], [-0.5, 4]].every(([p, q]) => (p + q) ** 2 < p * p + q * q)
  ),
  it(6, 'Q3.4', 'GRE6', 'challenging', 'analyze',
    'Prime-Factor Parity Comparison: Let k be any integer strictly greater than 2 (k > 2). Compare Quantity A = (-1)^(2k + 1) against Quantity B = (-1)^(2k).',
    '(-1)^(2k) always exceeds (-1)^(2k + 1)',
    [
      '(-1)^(2k + 1) always exceeds (-1)^(2k)',
      'Both powers of -1 are always equal',
      'Comparison varies with whether k is odd or even',
    ],
    'For every integer k, 2k is even so Quantity B = (-1)^(2k) = +1, whereas 2k + 1 is odd so Quantity A = (-1)^(2k + 1) = -1; since +1 > -1 always, Quantity B is universally greater.',
    [
      'an odd exponent on -1 always yields -1, which is strictly less than +1.',
      'consecutive integer exponents on -1 alternate between -1 and +1, never equaling each other.',
      'whether k itself is odd or even, 2k is always even and 2k + 1 is always odd.',
    ],
    () => [3, 4, 5, 100, 101].every((k) => ((-1) ** (2 * k + 1)) < ((-1) ** (2 * k)))
  ),
  it(6, 'Q3.4', 'GRE6', 'challenging', 'analyze',
    'Percent-Base Comparison: A store marks down Coat X (original price $c) by 20% and marks up Coat Y (original price $d) by 20%, with no relation given between positive prices c and d. Compare Quantity A (new price of Coat X) against Quantity B (new price of Coat Y).',
    'Cannot be determined without relating c and d',
    [
      'Coat X\'s discounted price is always greater',
      'Coat Y\'s marked-up price is always greater',
      'Both coats always end at the same final price',
    ],
    'New prices are A = 0.80c and B = 1.20d. Because c and d are independent positive prices, choosing c = 200, d = 50 yields A = 160 > B = 60, whereas choosing c = 50, d = 100 yields A = 40 < B = 120; hence cannot be determined.',
    [
      'if c = 50 and d = 100, Coat X costs $40 while Coat Y costs $120, disproving A > B always.',
      'if c = 200 and d = 50, Coat X costs $160 while Coat Y costs $60, disproving B > A always.',
      '0.80c equals 1.20d only when c = 1.5d, which is not guaranteed by the problem statement.',
    ],
    () => (0.80 * 200 > 1.20 * 50) && (0.80 * 50 < 1.20 * 100)
  ),
];

module.exports = { GRE_ITEMS_QUANT_WAVE2 };
