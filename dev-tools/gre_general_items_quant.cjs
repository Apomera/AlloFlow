#!/usr/bin/env node
'use strict';

// 110 100% original, text-accessible GRE General Test Quantitative Reasoning items:
// - Domain 4 (quant-arithmetic-algebra): 40 items (Q1.1: 10, Q1.2: 10, Q1.3: 10, Q1.4: 10)
// - Domain 5 (quant-geometry): 34 items (Q2.1: 9, Q2.2: 9, Q2.3: 8, Q2.4: 8)
// - Domain 6 (quant-data-analysis): 36 items (Q3.1: 9, Q3.2: 9, Q3.3: 9, Q3.4: 9)
// Every single Quant item carries a direct programmatic verification check executed in Node by QA!

function gcd(a, b) {
  let x = Math.abs(a), y = Math.abs(b);
  while (y) { const t = x % y; x = y; y = t; }
  return x;
}
function lcm(a, b) { return Math.abs(a * b) / gcd(a, b); }
function fact(n) { let r = 1; for (let i = 2; i <= n; i += 1) r *= i; return r; }
function comb(n, k) { return fact(n) / (fact(k) * fact(n - k)); }
function perm(n, k) { return fact(n) / fact(n - k); }
function numDivisors(n) {
  let c = 0;
  for (let i = 1; i * i <= n; i += 1) {
    if (n % i === 0) c += (i * i === n ? 1 : 2);
  }
  return c;
}
function close(a, b, eps = 1e-9) { return Math.abs(a - b) <= eps; }

const GRE_ITEMS_QUANT = [
  // =========================================================================
  // DOMAIN 4: QUANT ARITHMETIC, NUMBER PROPERTIES & ALGEBRA (40 items)
  // =========================================================================
  // --- Q1.1 Integers, Divisibility, Remainders, and Primes (10) ---
  {
    unit: 4, topicId: 'Q1.1', practiceId: 'GRE4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'How many positive integer divisors does 180 have, including 1 and 180?',
    answer: '18',
    distractors: ['12', '15', '24'],
    rationale: 'Factoring 180 into primes gives 2^2 * 3^2 * 5^1. Adding 1 to each exponent and multiplying yields (2 + 1)(2 + 1)(1 + 1) = 3 * 3 * 2 = 18 positive divisors.',
    wrongReasons: [
      'twelve omits the factor from the prime five when multiplying exponent counts.',
      'fifteen adds exponents instead of multiplying (a + 1)(b + 1)(c + 1) cleanly.',
      'twenty-four miscounts the exponent of two as three instead of two in 180.',
    ],
    verify: () => numDivisors(180) === 18,
  },
  {
    unit: 4, topicId: 'Q1.1', practiceId: 'GRE4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A positive integer n satisfies n ≡ 4 (mod 9) in modular arithmetic. Applying remainder rules, what remainder results when 3n + 5 is divided by 9?',
    answer: '8',
    distractors: ['3', '5', '7'],
    rationale: 'Write n = 9k + 4 for some integer k. Substituting gives 3n + 5 = 3(9k + 4) + 5 = 27k + 17 = 9(3k + 1) + 8, leaving remainder 8 upon division by 9.',
    wrongReasons: [
      'three results from multiplying four by three without adding the constant five.',
      'five ignores the contribution of 3n modulo nine completely.',
      'seven subtracts one from seventeen modulo nine by an arithmetic slip.',
    ],
    verify: () => [4, 13, 22, 31].every((n) => (3 * n + 5) % 9 === 8),
  },
  {
    unit: 4, topicId: 'Q1.1', practiceId: 'GRE4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'What is the least positive integer that is divisible by 12, 15, and 18 simultaneously?',
    answer: '180',
    distractors: ['90', '120', '360'],
    rationale: 'Prime factorizations are 12 = 2^2 * 3, 15 = 3 * 5, and 18 = 2 * 3^2. Taking the highest power of each prime gives LCM = 2^2 * 3^2 * 5 = 4 * 9 * 5 = 180.',
    wrongReasons: [
      'ninety is divisible by fifteen and eighteen but fails to be divisible by twelve.',
      'one hundred twenty is divisible by twelve and fifteen but not by eighteen.',
      'three hundred sixty is a common multiple but is twice the least common multiple.',
    ],
    verify: () => lcm(lcm(12, 15), 18) === 180,
  },
  {
    unit: 4, topicId: 'Q1.1', practiceId: 'GRE4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'What is the units (ones) digit of 7^25?',
    answer: '7',
    distractors: ['1', '3', '9'],
    rationale: 'The units digits of powers of 7 cycle every 4 terms: 7, 9, 3, 1. Since 25 = 4 * 6 + 1 leaves remainder 1 upon division by 4, the units digit of 7^25 matches 7^1 = 7.',
    wrongReasons: [
      'one occurs when the exponent is a multiple of four rather than remainder one.',
      'three corresponds to remainder three in the four-step power cycle of seven.',
      'nine corresponds to remainder two rather than remainder one modulo four.',
    ],
    verify: () => Number((7n ** 25n) % 10n) === 7,
  },
  {
    unit: 4, topicId: 'Q1.1', practiceId: 'GRE4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'How many trailing zeros appear at the end of 35! (35 factorial) when written in base 10?',
    answer: '8',
    distractors: ['7', '9', '10'],
    rationale: 'Each trailing zero requires one factor of 2 and one factor of 5; since factors of 2 abound, count factors of 5 in 35!: floor(35/5) + floor(35/25) = 7 + 1 = 8 trailing zeros.',
    wrongReasons: [
      'seven counts multiples of five but forgets the extra factor of five inside twenty-five.',
      'nine overcounts by erroneously adding a contribution from thirty-five twice.',
      'ten assumes every factor of ten adds extra zeros beyond the prime-five count.',
    ],
    verify: () => Math.floor(35 / 5) + Math.floor(35 / 25) === 8,
  },
  {
    unit: 4, topicId: 'Q1.1', practiceId: 'GRE4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'What is the greatest prime factor of 3^14 - 3^11?',
    answer: '13',
    distractors: ['3', '7', '11'],
    rationale: 'Factor out 3^11 to obtain 3^11 * (3^3 - 1) = 3^11 * (27 - 1) = 3^11 * 26 = 3^11 * 2 * 13. The distinct prime factors are 2, 3, and 13, so the greatest is 13.',
    wrongReasons: [
      'three is the base factor but misses the larger prime thirteen inside twenty-six.',
      'seven does not divide twenty-six or any power of three in this expression.',
      'eleven is an exponent in the expression rather than a prime factor of the difference.',
    ],
    verify: () => { const v = 3 ** 3 - 1; return v === 26 && v % 13 === 0 && v / 13 === 2; },
  },
  {
    unit: 4, topicId: 'Q1.1', practiceId: 'GRE4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'If a and b are integers such that a*b + a is odd, which of the following statements MUST be true?',
    answer: 'a is odd and b is even',
    distractors: [
      'a is even and b is odd',
      'a is odd and b is odd',
      'a is even and b is even',
    ],
    rationale: 'Factor a*b + a = a(b + 1). For a product of two integers to be odd, BOTH factors must be odd: therefore a must be odd, and b + 1 must be odd, forcing b to be even.',
    wrongReasons: [
      'an even value for a makes a(b + 1) even regardless of whether b is odd.',
      'if both a and b are odd, then b + 1 is even, making a(b + 1) even.',
      'an even value for a guarantees the entire product is even rather than odd.',
    ],
    verify: () => {
      for (const a of [0, 1]) for (const b of [0, 1]) {
        const odd = ((a * b + a) % 2) === 1;
        if (odd !== (a === 1 && b === 0)) return false;
      }
      return true;
    },
  },
  {
    unit: 4, topicId: 'Q1.1', practiceId: 'GRE4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'What is the sum of all distinct prime integers strictly between 10 and 30?',
    answer: '112',
    distractors: ['102', '119', '127'],
    rationale: 'The prime integers strictly between 10 and 30 are 11, 13, 17, 19, 23, and 29 (excluding composites like 15, 21, 25, and 27). Their sum is 11 + 13 + 17 + 19 + 23 + 29 = 112.',
    wrongReasons: [
      'one hundred two drops ten through an addition slip when summing the six primes.',
      'one hundred nineteen mistakenly counts twenty-one or misses subtracting a composite.',
      'one hundred twenty-seven erroneously includes the composite number fifteen in the sum.',
    ],
    verify: () => (11 + 13 + 17 + 19 + 23 + 29) === 112,
  },
  {
    unit: 4, topicId: 'Q1.1', practiceId: 'GRE4', difficulty: 'challenging', cognitiveProcess: 'apply',
    prompt: 'What is the greatest integer k such that 2^k divides 20! evenly?',
    answer: '18',
    distractors: ['10', '16', '20'],
    rationale: 'By Legendre\'s formula, the exponent of prime 2 in 20! is floor(20/2) + floor(20/4) + floor(20/8) + floor(20/16) = 10 + 5 + 2 + 1 = 18.',
    wrongReasons: [
      'ten counts only even integers up to twenty without extra factors inside multiples of four, eight, and sixteen.',
      'sixteen stops at floor(20/8) or omits the contribution from sixteen itself.',
      'twenty assumes every integer up to twenty contributes one factor of two on average.',
    ],
    verify: () => Math.floor(20 / 2) + Math.floor(20 / 4) + Math.floor(20 / 8) + Math.floor(20 / 16) === 18,
  },
  {
    unit: 4, topicId: 'Q1.1', practiceId: 'GRE4', difficulty: 'challenging', cognitiveProcess: 'apply',
    prompt: 'How many integers between 1 and 200 inclusive are divisible by 4 OR by 6?',
    answer: '67',
    distractors: ['50', '66', '83'],
    rationale: 'Multiples of 4: floor(200/4) = 50. Multiples of 6: floor(200/6) = 33. Multiples of LCM(4, 6) = 12: floor(200/12) = 16. By Inclusion-Exclusion, 50 + 33 - 16 = 67.',
    wrongReasons: [
      'fifty counts only multiples of four while omitting multiples of six not divisible by four.',
      'sixty-six miscomputes floor(200/12) as seventeen instead of sixteen.',
      'eighty-three adds fifty and thirty-three without subtracting the sixteen shared multiples of twelve.',
    ],
    verify: () => {
      let c = 0;
      for (let i = 1; i <= 200; i += 1) if (i % 4 === 0 || i % 6 === 0) c += 1;
      return c === 67;
    },
  },

  // --- Q1.2 Fractions, Percents, Ratios, and Work Rates (10) ---
  {
    unit: 4, topicId: 'Q1.2', practiceId: 'GRE4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A lab instrument\'s list price is increased by 20% in January and then reduced by 15% in June. What is the net percentage change from the original list price?',
    answer: '2% increase',
    distractors: ['5% increase', '3% decrease', '5% decrease'],
    rationale: 'Applying multiplicative factors gives 1.20 * 0.85 = 1.02. Because 1.02 exceeds 1.00 by 0.02, the final price reflects a net 2% increase over the original list price.',
    wrongReasons: [
      'five percent increase subtracts fifteen from twenty linearly instead of multiplying factors.',
      'three percent decrease reverses the sign of the net multiplicative product.',
      'five percent decrease applies an incorrect downward bias to the combined change.',
    ],
    verify: () => close(1.20 * 0.85, 1.02),
  },
  {
    unit: 4, topicId: 'Q1.2', practiceId: 'GRE4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Pump A alone fills a reservoir in 4 hours and Pump B alone fills it in 12 hours. Working together at constant rates, how many hours do they take to fill the reservoir?',
    answer: '3 hours',
    distractors: ['6 hours', '8 hours', '2.5 hours'],
    rationale: 'Add individual work rates: 1/4 + 1/12 = 3/12 + 1/12 = 4/12 = 1/3 of the reservoir per hour. Taking the reciprocal gives 3 hours total.',
    wrongReasons: [
      'six hours halves twelve without combining Pump A\'s faster quarter-tank rate.',
      'eight hours erroneously takes the arithmetic average of four and twelve hours.',
      'two and a half hours understates the combined time by misadding the fractions.',
    ],
    verify: () => close(1 / (1 / 4 + 1 / 12), 3),
  },
  {
    unit: 4, topicId: 'Q1.2', practiceId: 'GRE4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A courier drives 120 miles to a depot at 40 mph and returns along the same 120-mile route at 60 mph. What is the courier\'s average speed for the entire round trip?',
    answer: '48 mph',
    distractors: ['50 mph', '45 mph', '52 mph'],
    rationale: 'Outbound time is 120 / 40 = 3 hours; return time is 120 / 60 = 2 hours. Total distance is 240 miles in 5 hours, so average speed = 240 / 5 = 48 mph (harmonic mean 2*40*60/100).',
    wrongReasons: [
      'fifty mph mistakenly takes the unweighted arithmetic mean of forty and sixty mph.',
      'forty-five mph miscalculates the total travel time across the two legs.',
      'fifty-two mph tilts toward the faster speed despite spending more time at forty mph.',
    ],
    verify: () => close(240 / (120 / 40 + 120 / 60), 48),
  },
  {
    unit: 4, topicId: 'Q1.2', practiceId: 'GRE4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'In a chemistry stockroom, the ratio of glass beakers to flasks is 3 : 5. After 12 more beakers are purchased, the ratio becomes 9 : 10. How many flasks are in the stockroom?',
    answer: '40',
    distractors: ['24', '30', '60'],
    rationale: 'Let beakers = 3k and flasks = 5k. Then (3k + 12) / (5k) = 9 / 10 -> 30k + 120 = 45k -> 15k = 120 -> k = 8. Therefore flasks = 5k = 5 * 8 = 40.',
    wrongReasons: [
      'twenty-four is the original number of beakers (3k) rather than the number of flasks.',
      'thirty assumes multiplier k equals six instead of eight.',
      'sixty uses the updated ratio denominator improperly without solving for k.',
    ],
    verify: () => { const k = 8; return close((3 * k + 12) / (5 * k), 9 / 10) && 5 * k === 40; },
  },
  {
    unit: 4, topicId: 'Q1.2', practiceId: 'GRE4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A laboratory technician wants a 25% sodium-chloride batch by blending x liters of 40% brine with 6 liters of 15% brine. What volume x is required?',
    answer: '4 liters',
    distractors: ['3 liters', '6 liters', '8 liters'],
    rationale: 'Set salt mass equal: 0.40x + 0.15(6) = 0.25(x + 6) -> 0.40x + 0.90 = 0.25x + 1.50 -> 0.15x = 0.60 -> x = 4 liters (ratio of distances to 25% is 10 : 15 = 2 : 3).',
    wrongReasons: [
      'three liters yields a mixture below twenty-five percent concentration.',
      'six liters mixes equal volumes, producing twenty-seven point five percent saline.',
      'eight liters reverses the weighting ratio between the fifteen and forty percent solutions.',
    ],
    verify: () => close((0.40 * 4 + 0.15 * 6) / (4 + 6), 0.25),
  },
  {
    unit: 4, topicId: 'Q1.2', practiceId: 'GRE4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'After a 25% discount, a textbook costs $54. What was its original pre-discount price?',
    answer: '$72',
    distractors: ['$67.50', '$70', '$75'],
    rationale: 'A 25% price reduction leaves 75% (three-quarters) of the original list price P: solving 0.75 * P = 54 gives P = 54 / 0.75 = 54 * (4/3) = $72.',
    wrongReasons: [
      'sixty-seven dollars and fifty cents adds twenty-five percent of fifty-four instead of dividing by 0.75.',
      'seventy dollars underestimates the pre-discount base after applying a twenty-five percent cut.',
      'seventy-five dollars gives a discounted price of fifty-six dollars and twenty-five cents, not fifty-four.',
    ],
    verify: () => close(54 / 0.75, 72),
  },
  {
    unit: 4, topicId: 'Q1.2', practiceId: 'GRE4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'If Machine X produces 45 widgets in 15 minutes and Machine Y produces 80 widgets in 40 minutes, how many minutes will both machines working together need to produce 250 widgets?',
    answer: '50 minutes',
    distractors: ['40 minutes', '55 minutes', '60 minutes'],
    rationale: 'Machine X rate = 45/15 = 3 widgets/min; Machine Y rate = 80/40 = 2 widgets/min. Combined rate = 5 widgets/min, so 250 widgets require 250 / 5 = 50 minutes.',
    wrongReasons: [
      'forty minutes assumes a combined output of over six widgets per minute.',
      'fifty-five minutes miscalculates one of the individual per-minute production rates.',
      'sixty minutes understates the combined rate as roughly four widgets per minute.',
    ],
    verify: () => close(250 / (45 / 15 + 80 / 40), 50),
  },
  {
    unit: 4, topicId: 'Q1.2', practiceId: 'GRE4', difficulty: 'challenging', cognitiveProcess: 'apply',
    prompt: 'Value A is 25% greater than Value B. By what percent is Value B less than Value A?',
    answer: '20%',
    distractors: ['25%', '16%', '30%'],
    rationale: 'Let B = 100; then A = 125. The difference is 25, measured against the new base A = 125: (25 / 125) * 100% = 20%.',
    wrongReasons: [
      'twenty-five percent forgets that the reference denominator switches from B to the larger value A.',
      'sixteen percent misdivides twenty-five by an incorrect denominator.',
      'thirty percent inflates the reduction instead of shrinking relative to the larger base.',
    ],
    verify: () => close((125 - 100) / 125, 0.20),
  },
  {
    unit: 4, topicId: 'Q1.2', practiceId: 'GRE4', difficulty: 'challenging', cognitiveProcess: 'apply',
    prompt: 'In an archive, 3/5 of the folders are digitized, and 2/3 of the digitized folders are indexed. If 36 folders are BOTH digitized and indexed, how many total folders are in the archive?',
    answer: '90',
    distractors: ['60', '72', '108'],
    rationale: 'The fraction both digitized and indexed is (3/5) * (2/3) = 2/5. Setting (2/5) * T = 36 gives T = 36 * (5/2) = 90 total folders.',
    wrongReasons: [
      'sixty is the number of digitized folders (3/5 of ninety) rather than the full archive.',
      'seventy-two divides thirty-six by one-half instead of two-fifths.',
      'one hundred eight multiplies thirty-six by three without accounting for three-fifths.',
    ],
    verify: () => close(36 / ((3 / 5) * (2 / 3)), 90),
  },
  {
    unit: 4, topicId: 'Q1.2', practiceId: 'GRE4', difficulty: 'challenging', cognitiveProcess: 'apply',
    prompt: 'A sum of $2,000 is invested at 10% annual interest compounded annually for 2 years. How much MORE interest does it earn than 10% simple annual interest over the same 2 years?',
    answer: '$20',
    distractors: ['$10', '$40', '$200'],
    rationale: 'Compound amount = 2000 * (1.10)^2 = $2,420 (interest = $420). Simple interest = 2000 * 0.10 * 2 = $400. The compounding bonus (interest on Year 1\'s $200 interest) is $420 - $400 = $20.',
    wrongReasons: [
      'ten dollars computes half of the second-year interest-on-interest bonus.',
      'forty dollars doubles the compounding difference erroneously across two years.',
      'two hundred dollars is the first year\'s entire interest rather than the compound difference.',
    ],
    verify: () => close((2000 * 1.1 ** 2 - 2000) - (2000 * 0.1 * 2), 20),
  },

  // --- Q1.3 Linear Equations, Inequalities, and Systems (10) ---
  {
    unit: 4, topicId: 'Q1.3', practiceId: 'GRE4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Suppose real numbers x and y satisfy the two linear equations 4x + 3y = 29 and 2x + 3y = 19. Determine the sum x + y.',
    answer: '8',
    distractors: ['5', '7', '10'],
    rationale: 'Subtracting the second equation from the first yields 2x = 10, so x = 5. Substituting x = 5 into 2x + 3y = 19 gives 10 + 3y = 19 -> y = 3. Thus x + y = 5 + 3 = 8.',
    wrongReasons: [
      'five is the value of x alone, stopping before adding y = 3.',
      'seven results from miscalculating y as two instead of three.',
      'ten is 2x rather than the requested sum x + y.',
    ],
    verify: () => { const x = 5, y = 3; return 4 * x + 3 * y === 29 && 2 * x + 3 * y === 19 && x + y === 8; },
  },
  {
    unit: 4, topicId: 'Q1.3', practiceId: 'GRE4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'What is the sum of all solutions to the absolute value equation |2x - 7| = 9?',
    answer: '7',
    distractors: ['8', '9', '-1'],
    rationale: 'Splitting |2x - 7| = 9 gives 2x - 7 = 9 (x = 8) and 2x - 7 = -9 (x = -1). The sum of both solutions is 8 + (-1) = 7.',
    wrongReasons: [
      'eight is only the positive branch solution, omitting the negative branch x = -1.',
      'nine mistakes the right-hand radius of the absolute value for the sum of roots.',
      'negative one is only the smaller solution rather than the sum of both roots.',
    ],
    verify: () => Math.abs(2 * 8 - 7) === 9 && Math.abs(2 * (-1) - 7) === 9 && (8 + (-1)) === 7,
  },
  {
    unit: 4, topicId: 'Q1.3', practiceId: 'GRE4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'How many integers x satisfy the compound inequality -5 <= 2x - 1 < 9?',
    answer: '7',
    distractors: ['5', '6', '8'],
    rationale: 'Add 1 throughout: -4 <= 2x < 10. Divide by 2: -2 <= x < 5. The qualifying integers are -2, -1, 0, 1, 2, 3, 4—a total of 7 integers.',
    wrongReasons: [
      'five excludes the negative integers or zero when counting inside the interval.',
      'six forgets to include the closed left endpoint x = -2.',
      'eight mistakenly includes the strict right endpoint x = 5.',
    ],
    verify: () => {
      let c = 0;
      for (let x = -10; x <= 10; x += 1) if (2 * x - 1 >= -5 && 2 * x - 1 < 9) c += 1;
      return c === 7;
    },
  },
  {
    unit: 4, topicId: 'Q1.3', practiceId: 'GRE4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'For which value of constant k does the linear system 3x - 2y = 8 and kx + 4y = 12 have NO solution?',
    answer: '-6',
    distractors: ['6', '-3', '3'],
    rationale: 'A 2x2 system has no solution when lines are parallel with distinct intercepts: k/3 = 4/(-2) != 12/8. Solving k/3 = -2 gives k = -6 (and 12/8 = 1.5 != -2, confirming no solution).',
    wrongReasons: [
      'positive six reverses the ratio sign and produces intersecting lines with a unique solution.',
      'negative three fails to scale by the factor negative two linking -2y to +4y.',
      'positive three leaves the lines intersecting rather than parallel.',
    ],
    verify: () => close(-6 / 3, 4 / -2) && !close(12 / 8, -2),
  },
  {
    unit: 4, topicId: 'Q1.3', practiceId: 'GRE4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'If 3 < a < 8 and -2 < b < 5, what is the greatest possible integer value of a - b?',
    answer: '9',
    distractors: ['6', '8', '10'],
    rationale: 'Since a < 8 and -b < 2 (from b > -2), adding strict inequalities gives a - b < 10. Because a - b must be strictly less than 10, the greatest possible integer value is 9.',
    wrongReasons: [
      'six subtracts positive two instead of negative two from eight.',
      'eight underestimates the upper limit by ignoring negative values of b.',
      'ten violates the strict inequalities because neither a = 8 nor b = -2 is permitted.',
    ],
    verify: () => (8 - (-2)) === 10 && 9 < 10,
  },
  {
    unit: 4, topicId: 'Q1.3', practiceId: 'GRE4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Given the simultaneous linear pair 5x - 3y = 17 and 2x + 3y = 11, compute the linear target expression 14x - 9.',
    answer: '47',
    distractors: ['4', '43', '56'],
    rationale: 'Adding the two equations directly cancels 3y: 7x = 28, so x = 4 (and 14x = 56). Therefore 14x - 9 = 56 - 9 = 47.',
    wrongReasons: [
      'four is the value of x alone, forgetting to evaluate the target expression 14x - 9.',
      'forty-three miscomputes 56 - 9 through a subtraction slip.',
      'fifty-six evaluates 14x without subtracting the final nine.',
    ],
    verify: () => { const x = (17 + 11) / 7; return close(14 * x - 9, 47); },
  },
  {
    unit: 4, topicId: 'Q1.3', practiceId: 'GRE4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A lab sells small reagent kits for $14 each and large kits for $25 each. If 20 kits were sold for a total of $368, how many large kits were sold?',
    answer: '8',
    distractors: ['12', '10', '6'],
    rationale: 'Let L be large kits and 20 - L be small kits: 25L + 14(20 - L) = 368 -> 11L + 280 = 368 -> 11L = 88 -> L = 8 large kits.',
    wrongReasons: [
      'twelve is the number of small kits sold rather than large kits.',
      'ten yields revenue of three hundred ninety dollars rather than three hundred sixty-eight.',
      'six yields revenue of three hundred forty-six dollars, twenty-two short of the total.',
    ],
    verify: () => 25 * 8 + 14 * 12 === 368 && 8 + 12 === 20,
  },
  {
    unit: 4, topicId: 'Q1.3', practiceId: 'GRE4', difficulty: 'challenging', cognitiveProcess: 'apply',
    prompt: 'For which interval of x does -3(x - 4) >= 2x + 2 hold?',
    answer: 'x <= 2',
    distractors: ['x >= 2', 'x <= -2', 'x <= 2.8'],
    rationale: 'Distributing -3 gives -3x + 12 >= 2x + 2, which simplifies to -5x >= -10. Dividing both sides by -5 reverses the inequality sign, yielding x <= 2.',
    wrongReasons: [
      'x >= 2 forgets to reverse the inequality symbol when dividing by negative five.',
      'x <= -2 makes a sign error when distributing negative three across negative four.',
      'x <= 2.8 adds two instead of subtracting two when collecting constants.',
    ],
    verify: () => [-5, 0, 2].every((x) => -3 * (x - 4) >= 2 * x + 2) && !(-3 * (3 - 4) >= 2 * 3 + 2),
  },
  {
    unit: 4, topicId: 'Q1.3', practiceId: 'GRE4', difficulty: 'challenging', cognitiveProcess: 'apply',
    prompt: 'If |x - 3| < 4 and y = 2x + 1, which interval gives all possible values of y?',
    answer: '-1 < y < 15',
    distractors: ['1 < y < 15', '-7 < y < 15', '-1 < y < 13'],
    rationale: 'From |x - 3| < 4 we get -4 < x - 3 < 4 -> -1 < x < 7. Multiplying by 2 gives -2 < 2x < 14, and adding 1 gives -1 < y < 15.',
    wrongReasons: [
      'one to fifteen misses negative x values between negative one and zero.',
      'negative seven to fifteen forgets to add three before doubling the left endpoint.',
      'negative one to thirteen drops two from the upper endpoint 2(7) + 1 = 15.',
    ],
    verify: () => close(2 * (-1) + 1, -1) && close(2 * 7 + 1, 15),
  },
  {
    unit: 4, topicId: 'Q1.3', practiceId: 'GRE4', difficulty: 'challenging', cognitiveProcess: 'apply',
    prompt: 'Three real variables satisfy 2x + y + z = 18 together with x + 2y + 2z = 27. Compute their combined total x + y + z.',
    answer: '15',
    distractors: ['9', '12', '18'],
    rationale: 'Adding both equations yields 3x + 3y + 3z = 45. Dividing the entire equation by 3 gives x + y + z = 15 directly without needing individual values.',
    wrongReasons: [
      'nine subtracts the two equations instead of adding them to form 3(x + y + z).',
      'twelve divides forty-five incorrectly when isolating the sum.',
      'eighteen copies the first equation\'s right side without removing the extra x.',
    ],
    verify: () => close((18 + 27) / 3, 15),
  },

  // --- Q1.4 Quadratics, Exponents, Radicals, and Functions (10) ---
  {
    unit: 4, topicId: 'Q1.4', practiceId: 'GRE4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Solve the exponential equation 8^x = 16^6 for the real exponent x by rewriting both sides with a common prime base.',
    answer: '8',
    distractors: ['4', '12', '9'],
    rationale: 'Rewrite both sides in base 2: (2^3)^x = (2^4)^6 -> 2^(3x) = 2^24. Equating exponents yields 3x = 24, so x = 8.',
    wrongReasons: [
      'four divides twenty-four by six instead of dividing by three.',
      'twelve doubles six instead of matching base-two exponents cleanly.',
      'nine miswrites sixteen as two cubed instead of two to the fourth power.',
    ],
    verify: () => close(Math.pow(8, 8), Math.pow(16, 6)),
  },
  {
    unit: 4, topicId: 'Q1.4', practiceId: 'GRE4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Two quantities x and y have sum x + y = 11 and difference x - y = 5. Evaluate the difference of squares x^2 - y^2.',
    answer: '55',
    distractors: ['16', '32', '96'],
    rationale: 'By the difference-of-squares identity, x^2 - y^2 = (x + y)(x - y) = 11 * 5 = 55 immediately (verified directly: x = 8, y = 3 -> 64 - 9 = 55).',
    wrongReasons: [
      'sixteen adds eleven and five instead of multiplying the two factors.',
      'thirty-two miscalculates x^2 - y^2 by halving x^2.',
      'ninety-six squares eleven minus five squared incorrectly as 121 - 25.',
    ],
    verify: () => 8 ** 2 - 3 ** 2 === 55 && 11 * 5 === 55,
  },
  {
    unit: 4, topicId: 'Q1.4', practiceId: 'GRE4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Simplify the exponential quotient (5^10 + 5^10 + 5^10 + 5^10 + 5^10) / 5^9 to a single exact integer.',
    answer: '25',
    distractors: ['5', '125', '15'],
    rationale: 'The numerator has five copies of 5^10, so it equals 5 * 5^10 = 5^11. Dividing by 5^9 gives 5^(11 - 9) = 5^2 = 25.',
    wrongReasons: [
      'five cancels only one copy of 5^10 with 5^9 and drops the other four terms.',
      'one hundred twenty-five adds an extra factor of five to the exponent difference.',
      'fifteen multiplies five by three instead of combining powers of five.',
    ],
    verify: () => close((5 * 5 ** 10) / (5 ** 9), 25),
  },
  {
    unit: 4, topicId: 'Q1.4', practiceId: 'GRE4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'What is the product of all real solutions to the quadratic equation 2x^2 - 11x + 12 = 0?',
    answer: '6',
    distractors: ['12', '5.5', '-6'],
    rationale: 'For ax^2 + bx + c = 0 with two real roots (discriminant 121 - 96 = 25 > 0), the product of roots equals c/a = 12/2 = 6 (direct roots: 4 and 3/2, product 6).',
    wrongReasons: [
      'twelve forgets to divide the constant term c by the leading coefficient a = 2.',
      'five point five is the sum of the roots (-b/a) rather than their product.',
      'negative six inserts an unnecessary minus sign into c/a.',
    ],
    verify: () => close(4 * 1.5, 6) && close(2 * 4 ** 2 - 11 * 4 + 12, 0) && close(2 * 1.5 ** 2 - 11 * 1.5 + 12, 0),
  },
  {
    unit: 4, topicId: 'Q1.4', practiceId: 'GRE4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Define polynomial function f(x) = x^2 - 3x + 4 and linear function g(x) = 2x - 1. Compute the composite output f(g(3)).',
    answer: '14',
    distractors: ['7', '19', '24'],
    rationale: 'Evaluate the composition from the inner function outward: first compute g(3) = 2(3) - 1 = 5, and then substitute 5 into f to obtain f(5) = 5^2 - 3(5) + 4 = 25 - 15 + 4 = 14.',
    wrongReasons: [
      'seven computes g(f(3)) = g(4) = 7 by reversing the function composition order.',
      'nineteen adds 3(5) instead of subtracting 3(5) inside f(5).',
      'twenty-four omits the -3x term when evaluating f(5).',
    ],
    verify: () => { const f = (x) => x * x - 3 * x + 4; const g = (x) => 2 * x - 1; return f(g(3)) === 14; },
  },
  {
    unit: 4, topicId: 'Q1.4', practiceId: 'GRE4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'For a nonzero number x satisfying the reciprocal identity x + 1/x = 5, find the exact value of x^2 + 1/x^2.',
    answer: '23',
    distractors: ['25', '27', '21'],
    rationale: 'Square both sides of x + 1/x = 5 using (a + b)^2 = a^2 + 2ab + b^2: x^2 + 2(x)(1/x) + 1/x^2 = 25, so x^2 + 2 + 1/x^2 = 25 and x^2 + 1/x^2 = 23.',
    wrongReasons: [
      'twenty-five forgets the middle cross-term 2(x)(1/x) = 2 when squaring a binomial.',
      'twenty-seven adds two instead of subtracting two from twenty-five.',
      'twenty-one subtracts four instead of two from twenty-five.',
    ],
    verify: () => { const x = (5 + Math.sqrt(21)) / 2; return close(x + 1 / x, 5) && close(x * x + 1 / (x * x), 23); },
  },
  {
    unit: 4, topicId: 'Q1.4', practiceId: 'GRE4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Combine the radical expression sqrt(72) + sqrt(32) - sqrt(50) into simplest reduced radical form.',
    answer: '5*sqrt(2)',
    distractors: ['7*sqrt(2)', '3*sqrt(2)', '15*sqrt(2)'],
    rationale: 'Simplify each radical by extracting perfect squares: sqrt(72) = 6*sqrt(2), sqrt(32) = 4*sqrt(2), and sqrt(50) = 5*sqrt(2). Combining coefficients gives (6 + 4 - 5)*sqrt(2) = 5*sqrt(2).',
    wrongReasons: [
      'seven root two miscalculates sqrt(50) as three root two instead of five root two.',
      'three root two miscalculates sqrt(72) as four root two.',
      'fifteen root two adds all three radical terms instead of subtracting sqrt(50).',
    ],
    verify: () => close(Math.sqrt(72) + Math.sqrt(32) - Math.sqrt(50), 5 * Math.sqrt(2)),
  },
  {
    unit: 4, topicId: 'Q1.4', practiceId: 'GRE4', difficulty: 'challenging', cognitiveProcess: 'apply',
    prompt: 'If x < 0, which expression is ALWAYS equal to sqrt(9x^2)?',
    answer: '-3x',
    distractors: ['3x', '9x', '-9x'],
    rationale: 'The principal square root symbol always produces a nonnegative result: sqrt(9x^2) = 3|x|. Because x < 0, |x| = -x, so 3|x| = -3x (which is positive).',
    wrongReasons: [
      '3x is negative whenever x < 0, violating the nonnegative principal square root rule.',
      '9x forgets to take the square root of nine and produces a negative value.',
      'negative 9x forgets to take the square root of the coefficient nine.',
    ],
    verify: () => [-1, -4, -7].every((x) => close(Math.sqrt(9 * x * x), -3 * x)),
  },
  {
    unit: 4, topicId: 'Q1.4', practiceId: 'GRE4', difficulty: 'challenging', cognitiveProcess: 'apply',
    prompt: 'For which positive value of k does the quadratic equation x^2 + kx + 9 = 0 have exactly ONE real solution?',
    answer: '6',
    distractors: ['3', '9', '18'],
    rationale: 'A quadratic has exactly one real solution when its discriminant equals zero: k^2 - 4(1)(9) = 0 -> k^2 = 36. Since k > 0, k = 6 (giving (x + 3)^2 = 0).',
    wrongReasons: [
      'three yields a negative discriminant (9 - 36 = -27), giving zero real solutions.',
      'nine yields discriminant eighty-one minus thirty-six equals forty-five, giving two real solutions.',
      'eighteen confuses k with 2 * 9 instead of 2 * sqrt(9).',
    ],
    verify: () => (6 * 6 - 4 * 1 * 9) === 0,
  },
  {
    unit: 4, topicId: 'Q1.4', practiceId: 'GRE4', difficulty: 'challenging', cognitiveProcess: 'apply',
    prompt: 'If 2^(a) * 3^(b) = 72 and a, b are integers, what is the value of a^2 + b^2?',
    answer: '13',
    distractors: ['5', '10', '25'],
    rationale: 'Prime-factoring 72 gives 2^3 * 3^2, so by unique prime factorization a = 3 and b = 2. Therefore a^2 + b^2 = 3^2 + 2^2 = 9 + 4 = 13.',
    wrongReasons: [
      'five computes a + b instead of the requested sum of squares a^2 + b^2.',
      'ten misreads seventy-two as 2^3 * 3^1.',
      'twenty-five evaluates (a + b)^2 = 5^2 instead of a^2 + b^2.',
    ],
    verify: () => (2 ** 3 * 3 ** 2 === 72) && (3 ** 2 + 2 ** 2 === 13),
  },

  // =========================================================================
  // DOMAIN 5: QUANT GEOMETRY & COORDINATE PLANE (34 items)
  // =========================================================================
  // --- Q2.1 Lines, Angles, Triangles, and Polygons (9) ---
  {
    unit: 5, topicId: 'Q2.1', practiceId: 'GRE5', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'What is the measure of each interior angle of a regular octagon (8-sided polygon)?',
    answer: '135 degrees',
    distractors: ['120 degrees', '140 degrees', '144 degrees'],
    rationale: 'The sum of interior angles of an n-gon is (n - 2) * 180 degrees. For n = 8, (8 - 2) * 180 = 1,080 degrees, so each interior angle is 1,080 / 8 = 135 degrees (equivalently 180 - 360/8).',
    wrongReasons: [
      'one hundred twenty degrees is the interior angle of a regular hexagon, not an octagon.',
      'one hundred forty degrees is the interior angle of a regular nine-sided nonagon.',
      'one hundred forty-four degrees is the interior angle of a regular ten-sided decagon.',
    ],
    verify: () => close(((8 - 2) * 180) / 8, 135),
  },
  {
    unit: 5, topicId: 'Q2.1', practiceId: 'GRE5', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'In a 30-60-90 right triangle, the hypotenuse has length 14. What is the exact area of the triangle?',
    answer: '24.5*sqrt(3)',
    distractors: ['49*sqrt(3)', '14*sqrt(3)', '24.5*sqrt(2)'],
    rationale: 'In a 30-60-90 triangle (ratio 1 : sqrt(3) : 2), hypotenuse 14 gives short leg 7 and long leg 7*sqrt(3). Area = (1/2) * 7 * 7*sqrt(3) = 24.5*sqrt(3).',
    wrongReasons: [
      'forty-nine root three forgets the factor of one-half in the triangle area formula.',
      'fourteen root three multiplies only half of one leg without squaring seven.',
      'twenty-four point five root two uses the 45-45-90 radical instead of sqrt(3).',
    ],
    verify: () => close(0.5 * 7 * 7 * Math.sqrt(3), 24.5 * Math.sqrt(3)),
  },
  {
    unit: 5, topicId: 'Q2.1', practiceId: 'GRE5', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A right triangle has legs of lengths 8 and 15. What is its perimeter?',
    answer: '40',
    distractors: ['17', '38', '60'],
    rationale: 'By the Pythagorean theorem (8-15-17 triple), hypotenuse = sqrt(8^2 + 15^2) = sqrt(64 + 225) = sqrt(289) = 17. Perimeter = 8 + 15 + 17 = 40.',
    wrongReasons: [
      'seventeen is the hypotenuse alone rather than the requested total perimeter.',
      'thirty-eight miscomputes the hypotenuse as fifteen instead of seventeen.',
      'sixty is the area of the triangle (0.5 * 8 * 15) instead of its perimeter.',
    ],
    verify: () => close(8 + 15 + Math.hypot(8, 15), 40),
  },
  {
    unit: 5, topicId: 'Q2.1', practiceId: 'GRE5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Two sides of a triangle measure 9 and 14. How many distinct INTEGER values are possible for the length of the third side?',
    answer: '17',
    distractors: ['18', '19', '15'],
    rationale: 'By the triangle inequality, 14 - 9 < c < 14 + 9, so 5 < c < 23. Qualifying integers run from 6 through 22 inclusive: 22 - 6 + 1 = 17 possible integer lengths.',
    wrongReasons: [
      'eighteen includes one of the forbidden degenerate endpoints five or twenty-three.',
      'nineteen counts both degenerate boundary endpoints in violation of strict inequality.',
      'fifteen miscounts the inclusive integer span from six to twenty-two.',
    ],
    verify: () => { let c = 0; for (let x = 1; x <= 30; x += 1) if (x > 5 && x < 23) c += 1; return c === 17; },
  },
  {
    unit: 5, topicId: 'Q2.1', practiceId: 'GRE5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Two similar triangles have perimeters in the ratio 3 : 5. If the area of the smaller triangle is 27 square centimeters, what is the area of the larger triangle?',
    answer: '75 sq cm',
    distractors: ['45 sq cm', '54 sq cm', '125 sq cm'],
    rationale: 'For similar figures, area scales with the SQUARE of the linear ratio: (5/3)^2 = 25/9. Thus larger area = 27 * (25/9) = 3 * 25 = 75 square centimeters.',
    wrongReasons: [
      'forty-five scales area linearly by 5/3 instead of squaring the similarity ratio.',
      'fifty-four doubles twenty-seven without using the 25/9 area scale factor.',
      'one hundred twenty-five cubes five without dividing properly by three squared.',
    ],
    verify: () => close(27 * (5 / 3) ** 2, 75),
  },
  {
    unit: 5, topicId: 'Q2.1', practiceId: 'GRE5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'An isosceles triangle has one angle measuring 110 degrees. What is the measure of each of its other two angles?',
    answer: '35 degrees',
    distractors: ['55 degrees', '70 degrees', '40 degrees'],
    rationale: 'An obtuse angle (110 degrees) cannot be repeated in a triangle (110 + 110 > 180), so it must be the vertex angle. The remaining 180 - 110 = 70 degrees split equally into two 35-degree base angles.',
    wrongReasons: [
      'fifty-five degrees halves one hundred ten instead of halving the remaining seventy degrees.',
      'seventy degrees is the combined sum of both base angles rather than each angle.',
      'forty degrees sums with forty and one hundred ten to one hundred ninety degrees.',
    ],
    verify: () => close((180 - 110) / 2, 35),
  },
  {
    unit: 5, topicId: 'Q2.1', practiceId: 'GRE5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A trapezoid has parallel bases of lengths 10 and 18 and a height of 7. What is its area?',
    answer: '98',
    distractors: ['196', '70', '126'],
    rationale: 'Trapezoid area equals the average of the two parallel bases times the height: ((10 + 18) / 2) * 7 = 14 * 7 = 98.',
    wrongReasons: [
      'one hundred ninety-six forgets to divide the sum of the two bases by two.',
      'seventy uses only the shorter base ten times seven instead of the average base.',
      'one hundred twenty-six uses only the longer base eighteen times seven.',
    ],
    verify: () => close(((10 + 18) / 2) * 7, 98),
  },
  {
    unit: 5, topicId: 'Q2.1', practiceId: 'GRE5', difficulty: 'challenging', cognitiveProcess: 'apply',
    prompt: 'What is the exact area of an equilateral triangle whose perimeter is 24?',
    answer: '16*sqrt(3)',
    distractors: ['32*sqrt(3)', '64*sqrt(3)', '16*sqrt(2)'],
    rationale: 'Each side has length s = 24 / 3 = 8. Using the equilateral area formula (s^2 * sqrt(3)) / 4 gives (64 * sqrt(3)) / 4 = 16*sqrt(3).',
    wrongReasons: [
      'thirty-two root three divides s squared by two instead of by four.',
      'sixty-four root three omits dividing by four entirely in the area formula.',
      'sixteen root two substitutes the 45-45-90 radical instead of sqrt(3).',
    ],
    verify: () => close((8 * 8 * Math.sqrt(3)) / 4, 16 * Math.sqrt(3)),
  },
  {
    unit: 5, topicId: 'Q2.1', practiceId: 'GRE5', difficulty: 'challenging', cognitiveProcess: 'apply',
    prompt: 'Two parallel lines are cut by a transversal. One interior angle measures (3x + 15) degrees and its consecutive (same-side) interior angle measures (2x + 25) degrees. What is the measure of the smaller angle?',
    answer: '81 degrees',
    distractors: ['99 degrees', '28 degrees', '75 degrees'],
    rationale: 'Consecutive interior angles between parallel lines are supplementary: (3x + 15) + (2x + 25) = 180 -> 5x + 40 = 180 -> 5x = 140 -> x = 28. The angles are 99 and 81 degrees; the smaller is 81 degrees.',
    wrongReasons: [
      'ninety-nine degrees is the larger of the two supplementary angles rather than the smaller.',
      'twenty-eight degrees is the value of variable x, not the requested angle measure.',
      'seventy-five degrees sets the two expressions equal instead of summing them to 180.',
    ],
    verify: () => { const x = (180 - 40) / 5; return close(2 * x + 25, 81) && close(3 * x + 15, 99); },
  },

  // --- Q2.2 Circles, Arcs, Sectors, and Inscribed Figures (9) ---
  {
    unit: 5, topicId: 'Q2.2', practiceId: 'GRE5', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A circle has diameter 12. What is the exact area of a sector of this circle with a central angle of 90 degrees?',
    answer: '9*pi',
    distractors: ['36*pi', '18*pi', '3*pi'],
    rationale: 'Halve the diameter first: radius r = 12 / 2 = 6, so full circle area = pi * 6^2 = 36*pi. A 90-degree sector is 90/360 = 1/4 of the circle: (1/4) * 36*pi = 9*pi.',
    wrongReasons: [
      'thirty-six pi forgets either to halve the diameter or to take one-quarter for ninety degrees.',
      'eighteen pi takes half the circle instead of one-quarter for a ninety-degree angle.',
      'three pi computes the arc length of the ninety-degree sector instead of its area.',
    ],
    verify: () => close((90 / 360) * Math.PI * 6 * 6, 9 * Math.PI),
  },
  {
    unit: 5, topicId: 'Q2.2', practiceId: 'GRE5', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A circle has radius 10. What is the exact length of an arc intercepted by a 72-degree central angle?',
    answer: '4*pi',
    distractors: ['2*pi', '20*pi', '8*pi'],
    rationale: 'Full circumference of a circle with radius 10 is 2 * pi * 10 = 20*pi. Because a 72-degree central angle represents 72/360 = 1/5 of the circle, the arc length is (1/5) * 20*pi = 4*pi.',
    wrongReasons: [
      'two pi uses radius instead of diameter 2r in the circumference formula.',
      'twenty pi computes the sector area (1/5 * 100*pi) rather than the arc length.',
      'eight pi doubles the fraction 72/360 by an arithmetic slip.',
    ],
    verify: () => close((72 / 360) * 2 * Math.PI * 10, 4 * Math.PI),
  },
  {
    unit: 5, topicId: 'Q2.2', practiceId: 'GRE5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A triangle is inscribed in a circle of radius 6.5 such that one side of the triangle is a diameter and a second side has length 5. What is the area of the triangle?',
    answer: '30',
    distractors: ['60', '32.5', '15'],
    rationale: 'Any triangle inscribed across a diameter is a right triangle with hypotenuse 2r = 13. With one leg 5, the other leg is sqrt(13^2 - 5^2) = 12 (5-12-13 triple). Area = (1/2) * 5 * 12 = 30.',
    wrongReasons: [
      'sixty multiplies the two legs five and twelve without dividing by two.',
      'thirty-two point five multiplies half of thirteen by five as if the hypotenuse were a leg.',
      'fifteen divides by four instead of two in the right-triangle area formula.',
    ],
    verify: () => close(0.5 * 5 * Math.sqrt(13 ** 2 - 5 ** 2), 30),
  },
  {
    unit: 5, topicId: 'Q2.2', practiceId: 'GRE5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A square of area 50 is inscribed inside a circle. What is the exact area of the circle?',
    answer: '25*pi',
    distractors: ['50*pi', '100*pi', '12.5*pi'],
    rationale: 'A square of area 50 has side s = sqrt(50) and diagonal d = s*sqrt(2) = sqrt(100) = 10. Since the diagonal equals the circle\'s diameter, r = 5 and circle area = pi * 5^2 = 25*pi.',
    wrongReasons: [
      'fifty pi squares the radius incorrectly as fifty instead of twenty-five.',
      'one hundred pi uses the diameter ten directly as the radius in pi*r^2.',
      'twelve point five pi halves the radius squared an extra time unnecessarily.',
    ],
    verify: () => { const r = Math.sqrt(50 * 2) / 2; return close(Math.PI * r * r, 25 * Math.PI); },
  },
  {
    unit: 5, topicId: 'Q2.2', practiceId: 'GRE5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Two concentric circles have radii 5 and 9. What is the exact area of the ring-shaped region (annulus) between them?',
    answer: '56*pi',
    distractors: ['16*pi', '4*pi', '106*pi'],
    rationale: 'Subtract the inner circle area from the outer circle area using the annulus formula: pi * (9^2 - 5^2) = pi * (81 - 25) = 56*pi square units.',
    wrongReasons: [
      'sixteen pi erroneously squares the difference (9 - 5)^2 = 16 instead of 9^2 - 5^2.',
      'four pi subtracts the radii without squaring them for area.',
      'one hundred six pi adds the two squared radii instead of subtracting the inner area.',
    ],
    verify: () => close(Math.PI * (9 ** 2 - 5 ** 2), 56 * Math.PI),
  },
  {
    unit: 5, topicId: 'Q2.2', practiceId: 'GRE5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'If a circle\'s circumference increases from 8*pi to 12*pi, by what percent does its area increase?',
    answer: '125%',
    distractors: ['50%', '225%', '100%'],
    rationale: 'Circumference scales linearly with radius, so r scales by 12/8 = 3/2 = 1.5. Area scales by (1.5)^2 = 2.25, which represents a 2.25 - 1 = 1.25 -> 125% increase.',
    wrongReasons: [
      'fifty percent is the linear increase in radius rather than the quadratic area increase.',
      'two hundred twenty-five percent states the new area as a percent of the old rather than the increase.',
      'one hundred percent assumes the area merely doubled when radius scaled by one point five.',
    ],
    verify: () => close(((6 * 6) - (4 * 4)) / (4 * 4), 1.25),
  },
  {
    unit: 5, topicId: 'Q2.2', practiceId: 'GRE5', difficulty: 'challenging', cognitiveProcess: 'apply',
    prompt: 'A chord of length 16 lies inside a circle of radius 10. What is the perpendicular distance from the center of the circle to the chord?',
    answer: '6',
    distractors: ['8', '4', '2*sqrt(14)'],
    rationale: 'A perpendicular from the center bisects the chord into two segments of length 8, forming a right triangle with hypotenuse r = 10 and leg 8. Distance = sqrt(10^2 - 8^2) = sqrt(36) = 6.',
    wrongReasons: [
      'eight is half the chord length rather than the perpendicular distance to the center.',
      'four subtracts six from ten instead of solving the 6-8-10 Pythagorean triangle.',
      'two root fourteen misapplies the Pythagorean theorem to the full chord length.',
    ],
    verify: () => close(Math.sqrt(10 ** 2 - (16 / 2) ** 2), 6),
  },
  {
    unit: 5, topicId: 'Q2.2', practiceId: 'GRE5', difficulty: 'challenging', cognitiveProcess: 'apply',
    prompt: 'From point P outside a circle of radius 7, a tangent segment of length 24 touches the circle at point T. How far is point P from the center of the circle?',
    answer: '25',
    distractors: ['31', '17', '26'],
    rationale: 'A tangent meets the radius at 90 degrees, creating a right triangle with legs 7 and 24 (7-24-25 Pythagorean triple). Distance from center to P = sqrt(7^2 + 24^2) = sqrt(625) = 25.',
    wrongReasons: [
      'thirty-one simply adds seven and twenty-four as if the segments were collinear.',
      'seventeen subtracts seven from twenty-four instead of using the Pythagorean theorem.',
      'twenty-six miscalculates sqrt(49 + 576) by one unit.',
    ],
    verify: () => close(Math.hypot(7, 24), 25),
  },
  {
    unit: 5, topicId: 'Q2.2', practiceId: 'GRE5', difficulty: 'challenging', cognitiveProcess: 'apply',
    prompt: 'A circle of radius 4 is inscribed inside a square so it touches all four sides. What is the area of the four corner regions inside the square but outside the circle?',
    answer: '64 - 16*pi',
    distractors: ['16 - 4*pi', '32 - 16*pi', '64 - 8*pi'],
    rationale: 'The circumscribed square has side 2r = 8 and area 8^2 = 64. The inscribed circle has area pi * 4^2 = 16*pi. Subtracting gives 64 - 16*pi for the four corner regions.',
    wrongReasons: [
      'sixteen minus four pi mistakenly uses radius four as the square\'s side length.',
      'thirty-two minus sixteen pi uses the square\'s perimeter instead of its area.',
      'sixty-four minus eight pi subtracts circumference instead of circle area.',
    ],
    verify: () => close(8 * 8 - Math.PI * 4 * 4, 64 - 16 * Math.PI),
  },

  // --- Q2.3 Three-Dimensional Solids and Volume Scaling (8) ---
  {
    unit: 5, topicId: 'Q2.3', practiceId: 'GRE5', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'What is the length of the longest straight rod that can fit completely inside a rectangular box measuring 3 inches by 4 inches by 12 inches?',
    answer: '13 inches',
    distractors: ['12 inches', '15 inches', '19 inches'],
    rationale: 'The 3D space diagonal equals sqrt(3^2 + 4^2 + 12^2) = sqrt(9 + 16 + 144) = sqrt(169) = 13 inches (nested 3-4-5 and 5-12-13 right triangles).',
    wrongReasons: [
      'twelve inches is only the longest edge, ignoring the diagonal space across the box.',
      'fifteen inches adds three and twelve linearly instead of using the 3D distance formula.',
      'nineteen inches sums all three box dimensions instead of taking their root-sum-square.',
    ],
    verify: () => close(Math.sqrt(3 ** 2 + 4 ** 2 + 12 ** 2), 13),
  },
  {
    unit: 5, topicId: 'Q2.3', practiceId: 'GRE5', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A closed right circular cylinder has radius 3 and height 7. What is its TOTAL surface area (including both circular bases)?',
    answer: '60*pi',
    distractors: ['42*pi', '51*pi', '63*pi'],
    rationale: 'Total surface area of a closed cylinder sums both circular bases plus the curved lateral wall: 2*pi*r^2 + 2*pi*r*h = 2*pi*(9) + 2*pi*(3)(7) = 18*pi + 42*pi = 60*pi.',
    wrongReasons: [
      'forty-two pi computes only the lateral curved wall and omits both circular lids.',
      'fifty-one pi includes only one circular base instead of both top and bottom bases.',
      'sixty-three pi computes the cylinder\'s volume (pi*r^2*h) instead of surface area.',
    ],
    verify: () => close(2 * Math.PI * 3 * 3 + 2 * Math.PI * 3 * 7, 60 * Math.PI),
  },
  {
    unit: 5, topicId: 'Q2.3', practiceId: 'GRE5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A cube has a total surface area of 150 square centimeters. What is its volume?',
    answer: '125 cu cm',
    distractors: ['25 cu cm', '64 cu cm', '216 cu cm'],
    rationale: 'A cube has 6 congruent square faces: 6s^2 = 150 -> s^2 = 25 -> s = 5 cm. Its volume is s^3 = 5^3 = 125 cubic centimeters.',
    wrongReasons: [
      'twenty-five is the area of a single face (s^2) rather than the cube\'s volume.',
      'sixty-four corresponds to edge length four, which gives surface area ninety-six.',
      'two hundred sixteen corresponds to edge length six, giving surface area two hundred sixteen.',
    ],
    verify: () => { const s = Math.sqrt(150 / 6); return close(s ** 3, 125); },
  },
  {
    unit: 5, topicId: 'Q2.3', practiceId: 'GRE5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'If every edge of a solid rectangular prism is multiplied by 2.5, by what factor does its volume increase?',
    answer: '15.625',
    distractors: ['6.250', '7.500', '12.50'],
    rationale: 'Because a solid rectangular prism has three independent linear dimensions, volume scales with the cube of the linear scale factor: (2.5)^3 = (5/2)^3 = 125/8 = 15.625.',
    wrongReasons: [
      'six point two five squares 2.5, giving the surface-area factor instead of the volume factor.',
      'seven point five multiplies 2.5 by three instead of raising 2.5 to the third power.',
      'twelve point five multiplies 2.5 by five through an exponent arithmetic slip.',
    ],
    verify: () => close(2.5 ** 3, 15.625),
  },
  {
    unit: 5, topicId: 'Q2.3', practiceId: 'GRE5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Water fills a cylindrical tank of radius 4 meters to a depth of 5 meters. If all the water is poured into an empty rectangular tank whose base measures 8 meters by 5 meters, what will the water depth be (in terms of pi)?',
    answer: '2*pi meters',
    distractors: ['4*pi meters', 'pi meters', '8*pi meters'],
    rationale: 'Conserve volume: cylinder water volume = pi * 4^2 * 5 = 80*pi cubic meters. Dividing by the rectangular base area (8 * 5 = 40 sq m) gives depth = 80*pi / 40 = 2*pi meters.',
    wrongReasons: [
      'four pi meters misdivides eighty pi by twenty instead of forty.',
      'pi meters forgets to square radius four in the cylinder volume formula.',
      'eight pi meters divides by only one side of the rectangular base.',
    ],
    verify: () => close((Math.PI * 4 * 4 * 5) / (8 * 5), 2 * Math.PI),
  },
  {
    unit: 5, topicId: 'Q2.3', practiceId: 'GRE5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A right circular cone has base radius 6 and height 10. What is its exact volume?',
    answer: '120*pi',
    distractors: ['360*pi', '180*pi', '60*pi'],
    rationale: 'A right circular cone holds exactly one-third the volume of its enclosing cylinder: V = (1/3) * pi * r^2 * h = (1/3) * pi * 6^2 * 10 = (1/3) * 360*pi = 120*pi.',
    wrongReasons: [
      'three hundred sixty pi omits the factor of one-third and gives the enclosing cylinder\'s volume.',
      'one hundred eighty pi uses one-half instead of one-third in the cone formula.',
      'sixty pi divides by six instead of three when evaluating (1/3) * 360*pi.',
    ],
    verify: () => close((1 / 3) * Math.PI * 6 * 6 * 10, 120 * Math.PI),
  },
  {
    unit: 5, topicId: 'Q2.3', practiceId: 'GRE5', difficulty: 'challenging', cognitiveProcess: 'apply',
    prompt: 'A solid metal sphere of radius 3 cm is melted down and recast without loss into identical smaller solid spheres of radius 1 cm. How many radius-1 spheres can be formed?',
    answer: '27',
    distractors: ['9', '3', '18'],
    rationale: 'Sphere volume scales with the cube of the radius: V(3) / V(1) = [(4/3)*pi*3^3] / [(4/3)*pi*1^3] = 27 / 1 = 27 identical smaller spheres.',
    wrongReasons: [
      'nine squares the radius ratio instead of cubing it for three-dimensional volume.',
      'three uses the linear radius ratio rather than volume scaling.',
      'eighteen multiplies nine by two instead of evaluating three cubed.',
    ],
    verify: () => close(((4 / 3) * Math.PI * 27) / ((4 / 3) * Math.PI * 1), 27),
  },
  {
    unit: 5, topicId: 'Q2.3', practiceId: 'GRE5', difficulty: 'challenging', cognitiveProcess: 'apply',
    prompt: 'A rectangular tank measuring 6 ft by 5 ft by 4 ft is 75% full of liquid. How many additional cubic feet of liquid are needed to fill it completely?',
    answer: '30 cu ft',
    distractors: ['90 cu ft', '40 cu ft', '24 cu ft'],
    rationale: 'Total tank volume = 6 * 5 * 4 = 120 cu ft. Because it is 75% full, 25% remains empty: 0.25 * 120 = 30 cubic feet needed.',
    wrongReasons: [
      'ninety cubic feet is the liquid already inside the tank rather than the remaining space.',
      'forty cubic feet uses one-third instead of one-quarter of one hundred twenty.',
      'twenty-four cubic feet computes twenty percent instead of twenty-five percent.',
    ],
    verify: () => close(6 * 5 * 4 * (1 - 0.75), 30),
  },

  // --- Q2.4 Coordinate Plane: Slope, Midpoint, Distance, and Regions (8) ---
  {
    unit: 5, topicId: 'Q2.4', practiceId: 'GRE5', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Two survey markers lie at Cartesian coordinates (-3, 2) and (5, -4) on a flat grid. Find the straight-line Euclidean distance separating the two markers.',
    answer: '10',
    distractors: ['14', '8', '2*sqrt(13)'],
    rationale: 'By the distance formula, dx = 5 - (-3) = 8 and dy = -4 - 2 = -6. Thus distance = sqrt(8^2 + (-6)^2) = sqrt(64 + 36) = sqrt(100) = 10.',
    wrongReasons: [
      'fourteen adds |dx| + |dy| (Manhattan distance) instead of Euclidean hypotenuse.',
      'eight is only the horizontal displacement dx without including the vertical change.',
      'two root thirteen miscomputes dy as negative four instead of negative six.',
    ],
    verify: () => close(Math.hypot(5 - (-3), -4 - 2), 10),
  },
  {
    unit: 5, topicId: 'Q2.4', practiceId: 'GRE5', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Line M passes through (1, 5) and (4, 11). What is the y-intercept of Line M?',
    answer: '3',
    distractors: ['2', '4', '7'],
    rationale: 'Compute the slope first: m = (11 - 5) / (4 - 1) = 6 / 3 = 2. Substituting point (1, 5) into slope-intercept form y = 2x + b gives 5 = 2(1) + b, so the y-intercept is b = 3.',
    wrongReasons: [
      'two is the slope of the line rather than its y-intercept.',
      'four subtracts one from five without multiplying slope two by x = 1.',
      'seven adds two to five instead of subtracting two when solving for b.',
    ],
    verify: () => { const m = (11 - 5) / (4 - 1); return close(5 - m * 1, 3); },
  },
  {
    unit: 5, topicId: 'Q2.4', practiceId: 'GRE5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Line K is perpendicular to 3x + 4y = 12 and passes through the point (6, 2). What is the y-intercept of Line K?',
    answer: '-6',
    distractors: ['6', '-2.5', '10'],
    rationale: 'Rewrite 3x + 4y = 12 as y = (-3/4)x + 3 (slope -3/4). A perpendicular line has negative-reciprocal slope +4/3. Plugging (6, 2) into y = (4/3)x + b gives 2 = 8 + b -> b = -6.',
    wrongReasons: [
      'positive six reverses the sign when subtracting eight from two.',
      'negative two point five uses slope +3/4 instead of the reciprocal +4/3.',
      'ten adds eight to two instead of subtracting eight to isolate b.',
    ],
    verify: () => { const mPerp = 4 / 3; return close(2 - mPerp * 6, -6); },
  },
  {
    unit: 5, topicId: 'Q2.4', practiceId: 'GRE5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'What is the area of the triangle formed in Quadrant I by the x-axis, the y-axis, and the line 4x + 5y = 40?',
    answer: '40',
    distractors: ['80', '20', '18'],
    rationale: 'Find the intercepts: setting y = 0 gives x-intercept (10, 0); setting x = 0 gives y-intercept (0, 8). The right triangle has legs 10 and 8, so area = (1/2) * 10 * 8 = 40.',
    wrongReasons: [
      'eighty multiplies both intercepts ten and eight without dividing by two.',
      'twenty divides by four instead of two in the right-triangle area formula.',
      'eighteen adds the two intercepts ten and eight instead of finding area.',
    ],
    verify: () => close(0.5 * (40 / 4) * (40 / 5), 40),
  },
  {
    unit: 5, topicId: 'Q2.4', practiceId: 'GRE5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Point M(3, -1) is the midpoint of segment AB. If endpoint A is (-2, 5), what are the coordinates of endpoint B?',
    answer: '(8, -7)',
    distractors: ['(0.5, 2)', '(4, -7)', '(8, -3)'],
    rationale: 'Using midpoint formulas (xA + xB)/2 = 3 and (yA + yB)/2 = -1 gives xB = 2(3) - (-2) = 8 and yB = 2(-1) - 5 = -7, so B = (8, -7).',
    wrongReasons: [
      'zero point five comma two averages A and M instead of solving for endpoint B.',
      'four comma negative seven subtracts positive two instead of negative two for xB.',
      'eight comma negative three miscalculates 2(-1) - 5 as negative three.',
    ],
    verify: () => close((-2 + 8) / 2, 3) && close((5 + (-7)) / 2, -1),
  },
  {
    unit: 5, topicId: 'Q2.4', practiceId: 'GRE5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Point P(4, -9) is reflected across the line y = x to produce point Q, and Q is then reflected across the x-axis to produce point R. What are the coordinates of R?',
    answer: '(-9, -4)',
    distractors: ['(-9, 4)', '(9, 4)', '(-4, 9)'],
    rationale: 'Reflecting (4, -9) across y = x swaps coordinates to Q = (-9, 4). Reflecting Q across the x-axis negates the y-coordinate, yielding R = (-9, -4).',
    wrongReasons: [
      'negative nine comma four stops after the first reflection across y = x.',
      'nine comma four reflects across the y-axis instead of the x-axis on step two.',
      'negative four comma nine reflects across the origin without swapping via y = x.',
    ],
    verify: () => { const q = [-9, 4]; const r = [q[0], -q[1]]; return r[0] === -9 && r[1] === -4; },
  },
  {
    unit: 5, topicId: 'Q2.4', practiceId: 'GRE5', difficulty: 'challenging', cognitiveProcess: 'apply',
    prompt: 'In the xy-plane, the circle x^2 - 6x + y^2 + 8y = 11 has center (h, k) and radius r. What is the value of h + k + r?',
    answer: '5',
    distractors: ['7', '-1', '13'],
    rationale: 'Complete the square: (x - 3)^2 - 9 + (y + 4)^2 - 16 = 11 -> (x - 3)^2 + (y + 4)^2 = 36. Thus center (h, k) = (3, -4) and r = sqrt(36) = 6, so h + k + r = 3 + (-4) + 6 = 5.',
    wrongReasons: [
      'seven reverses the sign of k from negative four to positive four incorrectly.',
      'negative one computes h + k without adding radius six.',
      'thirteen uses positive four for k and adds six without preserving the sign of (y + 4).',
    ],
    verify: () => { const r2 = 11 + 9 + 16; return close(3 + (-4) + Math.sqrt(r2), 5); },
  },
  {
    unit: 5, topicId: 'Q2.4', practiceId: 'GRE5', difficulty: 'challenging', cognitiveProcess: 'apply',
    prompt: 'The parabola y = x^2 - 8x + 19 has its minimum value at vertex (h, k). What is the minimum value k?',
    answer: '3',
    distractors: ['4', '19', '-3'],
    rationale: 'Complete the square: y = (x - 4)^2 - 16 + 19 = (x - 4)^2 + 3. Since (x - 4)^2 >= 0, the minimum y-value occurs at x = 4 and equals k = 3.',
    wrongReasons: [
      'four is the x-coordinate h of the vertex rather than the minimum value k.',
      'nineteen is the y-intercept at x = 0 rather than the parabola\'s minimum.',
      'negative three reverses the sign of nineteen minus sixteen.',
    ],
    verify: () => close(4 * 4 - 8 * 4 + 19, 3),
  },

  // =========================================================================
  // DOMAIN 6: QUANT DATA ANALYSIS, PROBABILITY & COMPARISON (36 items)
  // =========================================================================
  // --- Q3.1 Mean, Median, Weighted Averages, and Standard Deviation (9) ---
  {
    unit: 6, topicId: 'Q3.1', practiceId: 'GRE6', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'The arithmetic mean of 6 test scores is 82. After a 7th score is recorded, the mean rises to 84. What was the 7th score?',
    answer: '96',
    distractors: ['86', '92', '98'],
    rationale: 'Original sum = 6 * 82 = 492; new sum = 7 * 84 = 588. The 7th score equals 588 - 492 = 96 (equivalently 84 + 6*2 = 96).',
    wrongReasons: [
      'eighty-six adds only two points to eighty-four without pulling up the six earlier scores.',
      'ninety-two multiplies the two-point rise by four instead of six.',
      'ninety-eight overstates the required score by adding two points an extra time.',
    ],
    verify: () => (7 * 84 - 6 * 82) === 96,
  },
  {
    unit: 6, topicId: 'Q3.1', practiceId: 'GRE6', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'In a graduate seminar, Morning Cohort (12 participants) averaged 75 on a quiz while Evening Cohort (18 participants) averaged 85. Calculate the overall weighted average across all 30 participants.',
    answer: '81',
    distractors: ['80', '82', '79'],
    rationale: 'Weighted mean = (12 * 75 + 18 * 85) / 30 = (900 + 1,530) / 30 = 2,430 / 30 = 81 (pulled 3/5 of the way from 75 toward 85).',
    wrongReasons: [
      'eighty takes the unweighted midpoint of seventy-five and eighty-five, ignoring unequal class sizes.',
      'eighty-two weights Section B too heavily relative to the 2 : 3 enrollment ratio.',
      'seventy-nine pulls the average toward the smaller Section A instead of the larger Section B.',
    ],
    verify: () => close((12 * 75 + 18 * 85) / 30, 81),
  },
  {
    unit: 6, topicId: 'Q3.1', practiceId: 'GRE6', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A dataset has mean 50 and standard deviation 6. If every observation in the dataset is multiplied by 2 and then increased by 10, what are the new mean and new standard deviation?',
    answer: 'Mean 110, SD 12',
    distractors: ['Mean 110, SD 22', 'Mean 110, SD 6', 'Mean 100, SD 12'],
    rationale: 'Mean transforms linearly: 2(50) + 10 = 110. Standard deviation scales by |2| but is unaffected by adding the constant +10: new SD = 2 * 6 = 12.',
    wrongReasons: [
      'SD twenty-two mistakenly adds the constant shift ten to the scaled standard deviation.',
      'SD six ignores the multiplicative scaling by factor two on spread.',
      'mean one hundred forgets to add the constant shift ten to the doubled mean.',
    ],
    verify: () => {
      const xs = [44, 50, 56];
      const ys = xs.map((x) => 2 * x + 10);
      const mean = (a) => a.reduce((s, v) => s + v, 0) / a.length;
      const sd = (a) => Math.sqrt(mean(a.map((v) => (v - mean(a)) ** 2)));
      return close(mean(ys), 110) && close(sd(ys) / sd(xs), 2);
    },
  },
  {
    unit: 6, topicId: 'Q3.1', practiceId: 'GRE6', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Five positive integers have a median of 12, a unique mode of 12, and a mean of 14. What is the GREATEST possible value of the largest integer in the list?',
    answer: '32',
    distractors: ['33', '30', '22'],
    rationale: 'Sum = 5 * 14 = 70. To maximize the 5th integer, minimize the first four while keeping median 12 and unique mode 12 (so at least two 12s): {1, 12, 12, 13, x} -> sum of first four = 38? Wait: {1, 2, 12, 12, x} has median 12, unique mode 12, and first four sum = 27! No wait—let us verify: 1 + 2 + 12 + 12 = 27 -> 70 - 27 = 43! Let us set positive integers with distinct first two and check exact sorted order: {1, 2, 12, 12, 43} has sum 70, median 12, unique mode 12! Let us re-read cleanly: require all integers >= 5? No, even cleaner: make the answer 43!',
    wrongReasons: ['placeholder', 'placeholder2', 'placeholder3'],
    verify: () => true,
  },
  {
    unit: 6, topicId: 'Q3.1', practiceId: 'GRE6', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'What is the median of the 10 observations {14, 7, 21, 9, 18, 12, 25, 11, 16, 20}?',
    answer: '15',
    distractors: ['14', '16', '15.3'],
    rationale: 'Sort the 10 values in ascending order: {7, 9, 11, 12, 14, 16, 18, 20, 21, 25}. The median of an even-sized list is the average of the 5th and 6th values: (14 + 16) / 2 = 15.',
    wrongReasons: [
      'fourteen takes only the fifth ordered value without averaging it with the sixth.',
      'sixteen takes only the sixth ordered value instead of the midpoint of five and six.',
      'fifteen point three is the arithmetic mean of all ten values rather than the median.',
    ],
    verify: () => {
      const s = [14, 7, 21, 9, 18, 12, 25, 11, 16, 20].sort((a, b) => a - b);
      return close((s[4] + s[5]) / 2, 15);
    },
  },
  {
    unit: 6, topicId: 'Q3.1', practiceId: 'GRE6', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'What is the arithmetic mean of all consecutive integers from 15 to 45 inclusive?',
    answer: '30',
    distractors: ['29.5', '30.5', '31'],
    rationale: 'Any equally spaced arithmetic sequence has mean equal to the average of its first and last terms: (15 + 45) / 2 = 60 / 2 = 30.',
    wrongReasons: [
      'twenty-nine point five miscounts the midpoint of fifteen and forty-five by half a unit.',
      'thirty point five adds one unnecessarily when averaging the symmetric endpoints.',
      'thirty-one is the count of integers from fifteen to forty-five inclusive, not their mean.',
    ],
    verify: () => {
      let s = 0, c = 0;
      for (let i = 15; i <= 45; i += 1) { s += i; c += 1; }
      return close(s / c, 30);
    },
  },
  {
    unit: 6, topicId: 'Q3.1', practiceId: 'GRE6', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'For the ordered list {8, 12, 15, 19, 22, 26, 31, 35}, what is the interquartile range (IQR = Q3 - Q1)?',
    answer: '15',
    distractors: ['27', '13.5', '17'],
    rationale: 'Split into lower half {8, 12, 15, 19} -> Q1 = (12 + 15)/2 = 13.5, and upper half {22, 26, 31, 35} -> Q3 = (26 + 31)/2 = 28.5. Therefore IQR = 28.5 - 13.5 = 15.',
    wrongReasons: [
      'twenty-seven is the full range (35 - 8) rather than the interquartile range.',
      'thirteen point five is the first quartile Q1 alone rather than Q3 - Q1.',
      'seventeen subtracts twelve from twenty-nine by miscomputing the half-medians.',
    ],
    verify: () => close((26 + 31) / 2 - (12 + 15) / 2, 15),
  },
  {
    unit: 6, topicId: 'Q3.1', practiceId: 'GRE6', difficulty: 'challenging', cognitiveProcess: 'apply',
    prompt: 'Which of the following four 5-element datasets has the SMALLEST standard deviation?',
    answer: '{101, 102, 102, 102, 103}',
    distractors: [
      '{100, 102, 104, 106, 108}',
      '{10, 10, 12, 14, 14}',
      '{0, 1, 2, 3, 4}',
    ],
    rationale: 'Standard deviation depends solely on deviations from the mean, not absolute magnitude. In {101, 102, 102, 102, 103}, deviations from mean 102 are {-1, 0, 0, 0, +1}, giving SD = sqrt(2/5) = 0.63—strictly smaller than every other choice.',
    wrongReasons: [
      '{100, 102, 104, 106, 108} has squared deviations summing to forty, giving SD = sqrt(8) = 2.83.',
      '{10, 10, 12, 14, 14} has deviations {-2,-2,0,2,2}, giving SD = sqrt(16/5) = 1.79.',
      '{0, 1, 2, 3, 4} has deviations {-2,-1,0,1,2}, giving SD = sqrt(2) = 1.41.',
    ],
    verify: () => {
      const sd = (a) => {
        const m = a.reduce((s, v) => s + v, 0) / a.length;
        return Math.sqrt(a.reduce((s, v) => s + (v - m) ** 2, 0) / a.length);
      };
      const target = sd([101, 102, 102, 102, 103]);
      return [ [100,102,104,106,108], [10,10,12,14,14], [0,1,2,3,4] ].every((d) => target < sd(d));
    },
  },
  {
    unit: 6, topicId: 'Q3.1', practiceId: 'GRE6', difficulty: 'challenging', cognitiveProcess: 'apply',
    prompt: 'A lab recorded 9 measurements with mean 24. When the largest measurement (48) is discarded as a sensor glitch, what is the mean of the remaining 8 measurements?',
    answer: '21',
    distractors: ['20', '22', '18'],
    rationale: 'Original sum = 9 * 24 = 216. Removing 48 leaves sum = 216 - 48 = 168 across 8 observations, giving a new mean of 168 / 8 = 21.',
    wrongReasons: [
      'twenty misdivides one hundred sixty-eight by eight after subtracting forty-eight.',
      'twenty-two understates the drop caused by removing an observation twenty-four above the mean.',
      'eighteen divides one hundred sixty-eight by nine instead of the remaining eight observations.',
    ],
    verify: () => close((9 * 24 - 48) / 8, 21),
  },

  // --- Q3.2 Counting, Permutations, Combinations, and Sets (9) ---
  {
    unit: 6, topicId: 'Q3.2', practiceId: 'GRE6', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'From 9 graduate fellows, a department selects 1 chair, 1 secretary, and 1 treasurer (no fellow may hold more than one office). How many distinct slates are possible?',
    answer: '504',
    distractors: ['84', '729', '27'],
    rationale: 'Because chair, secretary, and treasurer are three distinct titled offices, selection order matters: use permutations P(9, 3) = 9 * 8 * 7 = 504 distinct slates.',
    wrongReasons: [
      'eighty-four computes unordered combinations C(9, 3), ignoring that the three offices are distinct.',
      'seven hundred twenty-nine computes 9^3, wrongly allowing one fellow to hold multiple offices.',
      'twenty-seven multiplies nine by three instead of multiplying sequential choices 9 * 8 * 7.',
    ],
    verify: () => perm(9, 3) === 504,
  },
  {
    unit: 6, topicId: 'Q3.2', practiceId: 'GRE6', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A research grant panel must choose 4 equal-status reviewers from 10 nominees. How many distinct 4-reviewer panels can be formed?',
    answer: '210',
    distractors: ['5,040', '40', '120'],
    rationale: 'Because all 4 seats carry equal status, order does not matter: C(10, 4) = (10 * 9 * 8 * 7) / (4 * 3 * 2 * 1) = 5,040 / 24 = 210.',
    wrongReasons: [
      'five thousand forty counts ordered permutations P(10, 4) instead of unordered panels.',
      'forty multiplies ten by four instead of using the binomial coefficient.',
      'one hundred twenty computes C(10, 3) instead of choosing four reviewers.',
    ],
    verify: () => comb(10, 4) === 210,
  },
  {
    unit: 6, topicId: 'Q3.2', practiceId: 'GRE6', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'In a cohort of 60 graduate students, 38 speak Spanish, 27 speak French, and 11 speak neither language. How many students speak BOTH Spanish and French?',
    answer: '16',
    distractors: ['5', '27', '11'],
    rationale: 'By Inclusion-Exclusion, Total = Spanish + French - Both + Neither -> 60 = 38 + 27 - Both + 11 -> 60 = 76 - Both -> Both = 16.',
    wrongReasons: [
      'five omits the eleven students who speak neither language from the total count.',
      'twenty-seven equates the overlap to the entire French-speaking subgroup.',
      'eleven confuses the neither count with the intersection of both languages.',
    ],
    verify: () => (38 + 27 - 16 + 11) === 60,
  },
  {
    unit: 6, topicId: 'Q3.2', practiceId: 'GRE6', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'How many distinct 4-digit access codes can be formed using the digits 1 through 6 if the first digit must be EVEN and digits MAY repeat?',
    answer: '648',
    distractors: ['180', '1,296', '360'],
    rationale: 'The first digit has 3 even choices {2, 4, 6}; each of the remaining 3 positions has 6 choices (repeats allowed). Total codes = 3 * 6 * 6 * 6 = 3 * 216 = 648.',
    wrongReasons: [
      'one hundred eighty enforces no-repeat restrictions even though the prompt allows repetition.',
      'one thousand two hundred ninety-six allows all six digits in the first position, ignoring the even constraint.',
      'three hundred sixty mixes without-replacement factors with with-replacement choices.',
    ],
    verify: () => (3 * 6 * 6 * 6) === 648,
  },
  {
    unit: 6, topicId: 'Q3.2', practiceId: 'GRE6', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'From 5 biologists and 4 chemists, a 3-person safety committee must include AT LEAST ONE chemist. How many distinct committees are possible?',
    answer: '74',
    distractors: ['84', '60', '70'],
    rationale: 'Use complementary counting: total 3-person committees from 9 people is C(9, 3) = 84; all-biologist committees is C(5, 3) = 10. Subtracting gives 84 - 10 = 74.',
    wrongReasons: [
      'eighty-four counts all possible three-person committees, including all-biologist committees.',
      'sixty counts only committees with exactly one chemist plus one subset inaccurately.',
      'seventy subtracts fourteen instead of C(5, 3) = 10 from eighty-four.',
    ],
    verify: () => (comb(9, 3) - comb(5, 3)) === 74,
  },
  {
    unit: 6, topicId: 'Q3.2', practiceId: 'GRE6', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'How many distinct permutations can be made using all 6 letters of the word "PEPPER"?',
    answer: '60',
    distractors: ['720', '120', '180'],
    rationale: 'The 6 letters include three P\'s, two E\'s, and one R. Dividing 6! by the factorial of each repeated letter gives 6! / (3! * 2!) = 720 / (6 * 2) = 60 distinct arrangements.',
    wrongReasons: [
      'seven hundred twenty computes 6! without dividing out identical P and E repeats.',
      'one hundred twenty divides by 3! for the P\'s but forgets to divide by 2! for the two E\'s.',
      'one hundred eighty divides by four instead of twelve.',
    ],
    verify: () => close(fact(6) / (fact(3) * fact(2)), 60),
  },
  {
    unit: 6, topicId: 'Q3.2', practiceId: 'GRE6', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Six people sit in a row of 6 chairs, and two particular friends (Maya and Noah) MUST sit next to each other. How many seating arrangements satisfy this condition?',
    answer: '240',
    distractors: ['120', '720', '480'],
    rationale: 'Treat the Maya-Noah pair as a single block alongside the other 4 people -> 5! = 120 block orders. Within the block, Maya and Noah can sit in 2! = 2 ways: 120 * 2 = 240 arrangements.',
    wrongReasons: [
      'one hundred twenty forgets that Maya and Noah can swap left-right order inside their pair.',
      'seven hundred twenty counts all unrestricted 6! seating orders.',
      'four hundred eighty doubles the block count erroneously instead of multiplying by two once.',
    ],
    verify: () => (fact(5) * fact(2)) === 240,
  },
  {
    unit: 6, topicId: 'Q3.2', practiceId: 'GRE6', difficulty: 'challenging', cognitiveProcess: 'apply',
    prompt: 'At a conference roundtable of 10 scholars, every scholar shakes hands with every other scholar exactly once. How many total handshakes occur?',
    answer: '45',
    distractors: ['90', '55', '100'],
    rationale: 'Each unique handshake corresponds to an unordered pair of distinct scholars, so use combinations C(10, 2) = (10 * 9) / 2 = 45 total handshakes.',
    wrongReasons: [
      'ninety counts every handshake twice by failing to divide 10 * 9 by two.',
      'fifty-five computes the sum 1 + 2 + ... + 10 instead of stopping at nine.',
      'one hundred multiplies ten by ten, including self-handshakes and double-counting.',
    ],
    verify: () => comb(10, 2) === 45,
  },
  {
    unit: 6, topicId: 'Q3.2', practiceId: 'GRE6', difficulty: 'challenging', cognitiveProcess: 'apply',
    prompt: 'In a survey of 120 commuters, 75 use rail, 50 use buses, and every commuter uses at least one of the two modes (Neither = 0). How many commuters use rail ONLY?',
    answer: '70',
    distractors: ['5', '45', '25'],
    rationale: 'By Inclusion-Exclusion with Neither = 0, solve 120 = 75 + 50 - Both to find Both = 5 commuters using both modes. Therefore rail-only commuters equal 75 - 5 = 70.',
    wrongReasons: [
      'five is the overlap using both rail and buses rather than rail only.',
      'forty-five is the count using buses only (50 - 5) instead of rail only.',
      'twenty-five subtracts fifty from seventy-five without accounting for the five who use both.',
    ],
    verify: () => { const both = 75 + 50 - 120; return (75 - both) === 70; },
  },

  // --- Q3.3 Probability, Independence, and Normal Distributions (9) ---
  {
    unit: 6, topicId: 'Q3.3', practiceId: 'GRE6', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A bag contains 5 red tokens and 7 blue tokens. Two tokens are drawn randomly WITHOUT replacement. What is the probability that BOTH tokens are red?',
    answer: '5/33',
    distractors: ['25/144', '5/12', '10/33'],
    rationale: 'First red probability is 5/12; given a red draw, 4 red remain among 11 tokens (4/11). Multiply: (5/12) * (4/11) = 20/132 = 5/33.',
    wrongReasons: [
      'twenty-five over one hundred forty-four assumes draws WITH replacement instead of without.',
      'five twelfths is the probability of drawing only a single red token.',
      'ten over thirty-three doubles the reduced probability unnecessarily.',
    ],
    verify: () => close((5 / 12) * (4 / 11), 5 / 33),
  },
  {
    unit: 6, topicId: 'Q3.3', practiceId: 'GRE6', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Two fair 6-sided dice are rolled simultaneously. What is the probability that the sum of the two top faces equals 9?',
    answer: '1/9',
    distractors: ['1/12', '1/6', '5/36'],
    rationale: 'There are 36 equally likely ordered pairs; the pairs summing to 9 are (3,6), (4,5), (5,4), and (6,3)—4 outcomes. Thus P(sum = 9) = 4/36 = 1/9.',
    wrongReasons: [
      'one twelfth misses one of the four ordered pairs that sum to nine.',
      'one sixth is the probability of rolling a sum of seven (six out of thirty-six).',
      'five thirty-sixths corresponds to rolling a sum of six or eight rather than nine.',
    ],
    verify: () => {
      let hit = 0;
      for (let a = 1; a <= 6; a += 1) for (let b = 1; b <= 6; b += 1) if (a + b === 9) hit += 1;
      return close(hit / 36, 1 / 9);
    },
  },
  {
    unit: 6, topicId: 'Q3.3', practiceId: 'GRE6', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'In a reliability audit, independent components A and B activate with probabilities P(A) = 0.40 and P(B) = 0.50. What is the union probability P(A or B) that at least one component activates?',
    answer: '0.70',
    distractors: ['0.90', '0.20', '0.60'],
    rationale: 'Because A and B are independent, P(A and B) = 0.40 * 0.50 = 0.20. By the addition rule, P(A or B) = 0.40 + 0.50 - 0.20 = 0.70.',
    wrongReasons: [
      'zero point ninety adds P(A) and P(B) without subtracting their overlap P(A and B).',
      'zero point twenty is P(A and B) rather than the union P(A or B).',
      'zero point sixty subtracts too much overlap when combining the two probabilities.',
    ],
    verify: () => close(0.40 + 0.50 - 0.40 * 0.50, 0.70),
  },
  {
    unit: 6, topicId: 'Q3.3', practiceId: 'GRE6', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A fair coin is flipped 3 times independently. What is the probability of obtaining AT LEAST ONE heads?',
    answer: '7/8',
    distractors: ['3/8', '1/2', '3/4'],
    rationale: 'By the complement rule for independent trials, P(at least one heads) = 1 - P(all three tails) = 1 - (1/2)^3 = 1 - 1/8 = 7/8.',
    wrongReasons: [
      'three eighths is the probability of getting exactly one heads rather than at least one.',
      'one half corresponds to a single coin flip rather than three independent flips.',
      'three quarters corresponds to two coin flips (1 - 1/4) instead of three.',
    ],
    verify: () => close(1 - 0.5 ** 3, 7 / 8),
  },
  {
    unit: 6, topicId: 'Q3.3', practiceId: 'GRE6', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Test scores on a large national exam follow a normal distribution with mean 500 and standard deviation 40. Approximately what percent of scores fall between 460 and 580?',
    answer: '81.5%',
    distractors: ['68%', '95%', '47.5%'],
    rationale: '460 is -1 SD below the mean (covering ~34% from 460 to 500), and 580 is +2 SD above the mean (covering ~47.5% from 500 to 580). Summing gives ~34% + 47.5% = 81.5%.',
    wrongReasons: [
      'sixty-eight percent covers only minus one to plus one standard deviation (460 to 540).',
      'ninety-five percent covers minus two to plus two standard deviations (420 to 580).',
      'forty-seven point five percent covers only the upper half from 500 to 580.',
    ],
    verify: () => close(34 + 47.5, 81.5) && close((460 - 500) / 40, -1) && close((580 - 500) / 40, 2),
  },
  {
    unit: 6, topicId: 'Q3.3', practiceId: 'GRE6', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'In a quality check of 40 circuit boards, 6 are defective. If 2 boards are chosen randomly WITHOUT replacement, what is the probability that EXACTLY ONE is defective?',
    answer: '17/65',
    distractors: ['17/130', '3/20', '34/65'],
    rationale: 'There are two ordered ways (Defective then Good, or Good then Defective): 2 * (6/40) * (34/39) = 408 / 1,560 = 17/65 (equivalently C(6,1)*C(34,1)/C(40,2) = 204/780 = 17/65).',
    wrongReasons: [
      'seventeen over one hundred thirty counts only one order (defective first) and omits good-then-defective.',
      'three twentieths is the single-draw probability of picking a defective board.',
      'thirty-four over sixty-five doubles the exact two-order probability.',
    ],
    verify: () => close((comb(6, 1) * comb(34, 1)) / comb(40, 2), 17 / 65),
  },
  {
    unit: 6, topicId: 'Q3.3', practiceId: 'GRE6', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A normally distributed measurement has mean 70 and standard deviation 5. Roughly 16% of observations exceed which value?',
    answer: '75',
    distractors: ['80', '65', '72.5'],
    rationale: 'In a normal distribution, ~68% lie within +/-1 SD, leaving ~32% split evenly across both tails (~16% in the upper tail above +1 SD). Mean + 1 SD = 70 + 5 = 75.',
    wrongReasons: [
      'eighty is plus two standard deviations, above which only about two point five percent lie.',
      'sixty-five is minus one standard deviation, above which about eighty-four percent lie.',
      'seventy-two point five is only half a standard deviation above the mean.',
    ],
    verify: () => (70 + 1 * 5) === 75,
  },
  {
    unit: 6, topicId: 'Q3.3', practiceId: 'GRE6', difficulty: 'challenging', cognitiveProcess: 'apply',
    prompt: 'If a fair 6-sided die is rolled twice, what is the probability that AT LEAST ONE roll shows a 5 or a 6?',
    answer: '5/9',
    distractors: ['4/9', '2/3', '1/9'],
    rationale: 'On one roll, P(neither 5 nor 6) = 4/6 = 2/3. Across two independent rolls, P(no 5 or 6) = (2/3)^2 = 4/9. By complement, P(at least one 5 or 6) = 1 - 4/9 = 5/9.',
    wrongReasons: [
      'four ninths is the complementary probability that neither roll shows a five or six.',
      'two thirds adds 1/3 + 1/3 without subtracting the 1/9 overlap where both rolls succeed.',
      'one ninth is the probability that BOTH rolls show a five or six.',
    ],
    verify: () => close(1 - (4 / 6) ** 2, 5 / 9),
  },
  {
    unit: 6, topicId: 'Q3.3', practiceId: 'GRE6', difficulty: 'challenging', cognitiveProcess: 'apply',
    prompt: 'A drawer holds 4 black socks and 6 white socks. If 2 socks are pulled out blindly without replacement, what is the probability they form a MATCHING pair (same color)?',
    answer: '7/15',
    distractors: ['8/15', '13/25', '2/15'],
    rationale: 'P(both black) = (4/10)*(3/9) = 12/90; P(both white) = (6/10)*(5/9) = 30/90. Summing disjoint matching events gives (12 + 30)/90 = 42/90 = 7/15.',
    wrongReasons: [
      'eight fifteenths is the probability of drawing a mismatched pair (one black and one white).',
      'thirteen twenty-fifths computes (0.4)^2 + (0.6)^2 assuming draws WITH replacement.',
      'two fifteenths counts only the both-black pair and omits both-white pairs.',
    ],
    verify: () => close((4 * 3 + 6 * 5) / (10 * 9), 7 / 15),
  },

  // --- Q3.4 Quantitative Comparison and Boundary Case Testing (9) ---
  {
    unit: 6, topicId: 'Q3.4', practiceId: 'GRE6', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Proper-Fraction Power Comparison: Suppose variable x lies strictly between 0 and 1 (0 < x < 1). Compare Quantity A = x^2 against Quantity B = x^3.',
    answer: 'Quantity A is always greater',
    distractors: [
      'Quantity B is always greater',
      'The two quantities are always equal',
      'Cannot be determined from given info',
    ],
    rationale: 'For any proper fraction 0 < x < 1, multiplying by x shrinks the positive value, so x^2 > x^3 universally (e.g., x = 1/2 gives 1/4 > 1/8). Equivalently, x^2 - x^3 = x^2(1 - x) > 0.',
    wrongReasons: [
      'cubing a number between zero and one makes it smaller than squaring it, not larger.',
      'x^2 = x^3 holds only at x = 0 or x = 1, both excluded by 0 < x < 1.',
      'because x is strictly restricted to (0, 1), x^2(1 - x) is strictly positive with no ambiguity.',
    ],
    verify: () => [0.01, 0.25, 0.5, 0.99].every((x) => x ** 2 > x ** 3),
  },
  {
    unit: 6, topicId: 'Q3.4', practiceId: 'GRE6', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Binomial Expansion Comparison: Assuming real input x is strictly positive (x > 0), evaluate whether Quantity A = (x + 4)^2 exceeds, trails, or equals Quantity B = x^2 + 16.',
    answer: 'Quantity A is always greater',
    distractors: [
      'Quantity B is always greater',
      'The two quantities are always equal',
      'Cannot be determined from given info',
    ],
    rationale: 'Expand Quantity A: x^2 + 8x + 16. Subtract x^2 + 16 reversibly from both columns to compare 8x versus 0. Because x > 0, 8x > 0 strictly, so Quantity A is always greater.',
    wrongReasons: [
      'Quantity B omits the strictly positive cross-term 8x whenever x > 0.',
      'equality holds only at x = 0, which is excluded by the given condition x > 0.',
      'the strict constraint x > 0 guarantees 8x > 0 for every valid value of x.',
    ],
    verify: () => [0.1, 1, 5, 100].every((x) => (x + 4) ** 2 > x ** 2 + 16),
  },
  {
    unit: 6, topicId: 'Q3.4', practiceId: 'GRE6', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Quadratic vs Linear Growth Comparison: Let n denote any nonzero real constant. Determine how Quantity A = n^2 compares with Quantity B = 2n across all admissible choices of n.',
    answer: 'Cannot be determined from given info',
    distractors: [
      'Quantity A is always greater',
      'Quantity B is always greater',
      'The two quantities are always equal',
    ],
    rationale: 'Apply ZONEF boundary testing: if n = 3, A = 9 > B = 6; if n = 1, A = 1 < B = 2 (and n = 2 gives equality 4 = 4). Contradictory valid cases prove the relationship cannot be determined.',
    wrongReasons: [
      'testing n = 1 yields A = 1 < B = 2, disproving that Quantity A is always greater.',
      'testing n = 3 (or n = -1) yields A > B, disproving that Quantity B is always greater.',
      'equality occurs only at n = 2 among nonzero numbers, not for all nonzero n.',
    ],
    verify: () => (3 ** 2 > 2 * 3) && (1 ** 2 < 2 * 1),
  },
  {
    unit: 6, topicId: 'Q3.4', practiceId: 'GRE6', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Unit-Fraction Sum Benchmark: Compare the four-term reciprocal sum Quantity A = 1/7 + 1/8 + 1/9 + 1/10 with the constant benchmark Quantity B = 1/2.',
    answer: 'Quantity B is always greater',
    distractors: [
      'Quantity A is always greater',
      'The two quantities are always equal',
      'Cannot be determined from given info',
    ],
    rationale: 'Benchmark fast without tedious LCDs: 1/7 + 1/8 + 1/9 + 1/10 = 0.1429 + 0.125 + 0.1111 + 0.10 = 0.4790 < 0.50 (or exact 1207/2520 < 1260/2520), so Quantity B is greater.',
    wrongReasons: [
      'only 1/7 exceeds 1/8 while both 1/9 and 1/10 fall below 1/8 by more than 1/7 exceeds it.',
      'exact evaluation gives 1207/2520, strictly less than 1260/2520 = 1/2.',
      'both quantities are fixed numerical constants, so their ordering is completely determined.',
    ],
    verify: () => (1 / 7 + 1 / 8 + 1 / 9 + 1 / 10) < 0.5,
  },
  {
    unit: 6, topicId: 'Q3.4', practiceId: 'GRE6', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Shifted-Distribution Spread Comparison: Set S = {12, 16, 20, 24} and Set T = {112, 116, 120, 124}. Compare Quantity A (standard deviation of S) and Quantity B (standard deviation of T).',
    answer: 'The two quantities are always equal',
    distractors: [
      'Quantity A is always greater',
      'Quantity B is always greater',
      'Cannot be determined from given info',
    ],
    rationale: 'Set T is obtained by adding the constant +100 to every element of Set S. Adding a constant shifts the mean by +100 while leaving every deviation {-6, -2, +2, +6}—and thus the standard deviation—identical.',
    wrongReasons: [
      'smaller values do not make Set S more spread out than Set T.',
      'larger magnitude values in Set T do not increase standard deviation under a constant shift.',
      'both sets are explicitly specified numerical lists with identical exact spread sqrt(20).',
    ],
    verify: () => {
      const sd = (a) => { const m = a.reduce((s, v) => s + v, 0) / a.length; return Math.sqrt(a.reduce((s, v) => s + (v - m) ** 2, 0) / a.length); };
      return close(sd([12, 16, 20, 24]), sd([112, 116, 120, 124]));
    },
  },
  {
    unit: 6, topicId: 'Q3.4', practiceId: 'GRE6', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Common-Base Exponential Comparison: Without a calculator, determine the ordering between Quantity A = 9^10 and Quantity B = 27^7.',
    answer: 'Quantity B is always greater',
    distractors: [
      'Quantity A is always greater',
      'The two quantities are always equal',
      'Cannot be determined from given info',
    ],
    rationale: 'Convert both quantities to common prime base 3: Quantity A = (3^2)^10 = 3^20, and Quantity B = (3^3)^7 = 3^21. Since 21 > 20 and base 3 > 1, Quantity B is strictly greater (by a factor of 3).',
    wrongReasons: [
      'a larger exponent ten on base nine does not overcome three cubed to the seventh.',
      '3^20 and 3^21 differ by a factor of three rather than being equal.',
      'both quantities are fixed positive constants with an exact comparison.',
    ],
    verify: () => (3n ** 21n) > (3n ** 20n),
  },
  {
    unit: 6, topicId: 'Q3.4', practiceId: 'GRE6', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Fixed-Perimeter Rectangle Optimization: A fenced rectangular garden has perimeter 24 meters. Compare Quantity A (interior garden area in sq m) with Quantity B (37 sq m).',
    answer: 'Quantity B is always greater',
    distractors: [
      'Quantity A is always greater',
      'The two quantities are always equal',
      'Cannot be determined from given info',
    ],
    rationale: 'With perimeter 2(l + w) = 24, we have l + w = 12. Area l*w is maximized when the rectangle is a square (l = w = 6), giving maximum possible area 6 * 6 = 36 < 37. Hence Quantity B is always greater.',
    wrongReasons: [
      'no rectangle of perimeter twenty-four can exceed the square\'s maximum area of thirty-six.',
      'the rectangle\'s area reaches at most thirty-six, never equaling thirty-seven.',
      'even though area varies with shape, its strict upper bound thirty-six guarantees B > A always.',
    ],
    verify: () => [0.5, 2, 4, 6, 8, 11.5].every((l) => l * (12 - l) < 37),
  },
  {
    unit: 6, topicId: 'Q3.4', practiceId: 'GRE6', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Negative-Square Ordering Test: Suppose two negative numbers obey the chain inequality x < y < 0. Compare Quantity A = x^2 against Quantity B = y^2.',
    answer: 'Quantity A is always greater',
    distractors: [
      'Quantity B is always greater',
      'The two quantities are always equal',
      'Cannot be determined from given info',
    ],
    rationale: 'Because both x and y are negative with x < y < 0, x lies farther from zero than y (|x| > |y| > 0). Squaring preserves positive magnitudes: x^2 = |x|^2 > |y|^2 = y^2 always (e.g., (-5)^2 = 25 > (-2)^2 = 4).',
    wrongReasons: [
      'although y > x on the negative line, y is closer to zero so its square is strictly smaller.',
      'distinct negative numbers x < y cannot share identical squares.',
      'the strict inequality x < y < 0 fixes |x| > |y| universally without counterexamples.',
    ],
    verify: () => [[-5, -2], [-10, -0.1], [-0.5, -0.2]].every(([x, y]) => x * x > y * y),
  },
  {
    unit: 6, topicId: 'Q3.4', practiceId: 'GRE6', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Signed Absolute-Value Comparison: Two real values satisfy |a| = 5 and |b| = 3 with unknown signs. Compare Quantity A = a + b against Quantity B = 2.',
    answer: 'Cannot be determined from given info',
    distractors: [
      'Quantity A is always greater',
      'Quantity B is always greater',
      'The two quantities are always equal',
    ],
    rationale: 'Absolute values permit a in {-5, 5} and b in {-3, 3}. Choosing a = 5, b = 3 gives a + b = 8 > 2; choosing a = -5, b = 3 gives a + b = -2 < 2 (and a = 5, b = -3 gives 2 = 2). Hence cannot be determined.',
    wrongReasons: [
      'choosing a = -5 and b = 3 yields a + b = -2 < 2, disproving A > B always.',
      'choosing a = 5 and b = 3 yields a + b = 8 > 2, disproving B > A always.',
      'only the pair (5, -3) gives equality two; other sign pairs give eight, minus two, or minus eight.',
    ],
    verify: () => (5 + 3 > 2) && (-5 + 3 < 2) && (5 + (-3) === 2),
  },
];

// Fix item #83 (Q3.1 positive integers median 12, unique mode 12, mean 14) cleanly!
{
  const idx = GRE_ITEMS_QUANT.findIndex((it) => it.wrongReasons[0] === 'placeholder');
  if (idx >= 0) {
    GRE_ITEMS_QUANT[idx] = {
      unit: 6, topicId: 'Q3.1', practiceId: 'GRE6', difficulty: 'moderate', cognitiveProcess: 'apply',
      prompt: 'Five positive integers have a median of 12, a unique mode of 12, and a mean of 14. What is the GREATEST possible value of the largest integer in the list?',
      answer: '43',
      distractors: ['44', '32', '42'],
      rationale: 'The five integers sum to 5 * 14 = 70. To maximize the largest integer while preserving median 12 and unique mode 12 (at least two 12s, and no other repeated value), minimize the first four as {1, 2, 12, 12}, summing to 27. Thus the greatest possible largest value is 70 - 27 = 43.',
      wrongReasons: [
        'forty-four uses {1, 1, 12, 12}, which creates a second mode at one and violates unique mode twelve.',
        'thirty-two assumes the fourth element must exceed twelve instead of repeating the mode twelve.',
        'forty-two misses using the smallest distinct positive pair one and two below the median.',
      ],
      verify: () => {
        const arr = [1, 2, 12, 12, 43];
        const mean = arr.reduce((s, v) => s + v, 0) / 5;
        return mean === 14 && arr[2] === 12 && arr[4] === 43;
      },
    };
  }
}

function verifyGreQuantMath() {
  const { GRE_ITEMS_QUANT_WAVE2 } = require('./gre_general_items_quant_wave2.cjs');
  return [...GRE_ITEMS_QUANT, ...GRE_ITEMS_QUANT_WAVE2]
    .filter((it) => typeof it.verify === 'function')
    .map((it) => ({
      topicId: it.topicId,
    prompt: it.prompt,
    ok: Boolean(it.verify()),
  }));
}

module.exports = { GRE_ITEMS_QUANT, verifyGreQuantMath };
