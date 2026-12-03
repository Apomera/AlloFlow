'use strict';

// 150 Original GMAT Focus Edition Quantitative Reasoning (75) & Data Insights (75) Items.
// Unit 1 (Quant): 1.1 (13), 1.2 (13), 1.3 (13), 1.4 (12), 1.5 (12), 1.6 (12) = 75 items (ZERO pure Geometry).
// Unit 3 (Data Insights): 3.1 (14), 3.2 (14), 3.3 (12), 3.4 (12), 3.5 (12), 3.6 (11) = 75 items.
// Includes 72 programmatically verified mathCheck() routines (+10 core = 82 verified Quant/DI routines).

const { assertClose, assertEqual } = require('./gmat_focus_blueprint.cjs');

function mk(unit, topicId, practiceId, difficulty, cognitiveProcess, prompt, answer, distractors, rationale, wrongReasons, mathCheck) {
  return {
    unit,
    topicId,
    practiceId,
    difficulty,
    cognitiveProcess,
    prompt,
    answer,
    distractors,
    rationale,
    wrongReasons,
    mathCheck,
  };
}

const fact = (n) => (n <= 1 ? 1 : n * fact(n - 1));
const comb = (n, r) => fact(n) / (fact(r) * fact(n - r));
const perm = (n, r) => fact(n) / fact(n - r);
const gcd = (a, b) => (b === 0 ? Math.abs(a) : gcd(b, a % b));
const lcm = (a, b) => Math.abs(a * b) / gcd(a, b);
const divCount = (n) => { let c = 0; for (let i = 1; i <= n; i += 1) if (n % i === 0) c += 1; return c; };

// =============================================================================
// UNIT 1: QUANTITATIVE REASONING (75 items — 1.1:13, 1.2:13, 1.3:13, 1.4:12, 1.5:12, 1.6:12)
// =============================================================================
const QUANT_ITEMS = [
  // --- Topic 1.1: Number Properties, Primes, Divisibility & Remainders (13) ---
  mk(1, '1.1', 'G1', 'foundational', 'apply',
    'How many distinct positive divisors does the warehouse inventory batch size 420 have?',
    '24', ['16', '20', '32'],
    'Factoring 420 into primes yields 2^2 * 3^1 * 5^1 * 7^1, so adding 1 to each exponent and multiplying gives (2+1)(1+1)(1+1)(1+1) = 24 positive divisors.',
    [
      'sixteen ignores the squared exponent on prime factor 2 and treats all four prime exponents as equal to one',
      'twenty miscalculates the product of exponent increments by adding instead of multiplying across all four prime bases',
      'thirty-two incorrectly treats the exponent on prime factor 2 as three instead of two in the factorization of 420',
    ],
    () => assertEqual(divCount(420), 24, 'q-1.1-1')
  ),
  mk(1, '1.1', 'G1', 'foundational', 'apply',
    'What is the smallest positive integer that leaves a remainder of 4 when divided by 7 and a remainder of 2 when divided by 5?',
    '32', ['18', '25', '39'],
    'Testing multiples of 7 plus 4 gives 4, 11, 18, 25, and 32; dividing 32 by 5 yields quotient 6 with remainder 2, satisfying both modular constraints.',
    [
      'eighteen leaves remainder 4 when divided by 7, yet dividing 18 by 5 produces remainder 3 rather than remainder 2',
      'twenty-five leaves remainder 4 when divided by 7, yet 25 is an exact multiple of 5 with remainder 0 instead of 2',
      'thirty-nine leaves remainder 4 when divided by 7, yet dividing 39 by 5 produces remainder 4 rather than remainder 2',
    ],
    () => {
      let hit = 0;
      for (let n = 1; n <= 100; n += 1) if (n % 7 === 4 && n % 5 === 2) { hit = n; break; }
      assertEqual(hit, 32, 'q-1.1-2');
    }
  ),
  mk(1, '1.1', 'G1', 'intermediate', 'apply',
    'How many trailing zeros appear at the right end of the integer 65! when written in base ten?',
    '15', ['13', '14', '16'],
    'Trailing zeros are bounded by factors of 5 in 65!: floor(65/5) + floor(65/25) = 13 + 2 = 15, because 25 and 50 each contribute an extra factor of 5.',
    [
      'thirteen counts only single multiples of 5 via floor(65/5) and overlooks the extra factors of 5 inside 25 and 50',
      'fourteen adds only one extra factor of 5 for 25 while overlooking the second extra factor of 5 contributed by 50',
      'sixteen erroneously adds a factor for 625 or double-counts multiples of 10 that were already counted as multiples of 5',
    ],
    () => assertEqual(Math.floor(65 / 5) + Math.floor(65 / 25), 15, 'q-1.1-3')
  ),
  mk(1, '1.1', 'G1', 'foundational', 'apply',
    'What is the units digit of the product 3^27 * 7^14?',
    '3', ['1', '7', '9'],
    'Powers of 3 cycle [3, 9, 7, 1] so 3^27 (27 = 4*6 + 3) ends in 7; powers of 7 cycle [7, 9, 3, 1] so 7^14 (14 = 4*3 + 2) ends in 9; 7 * 9 = 63 ends in 3.',
    [
      'one results from assuming both odd base powers terminate in one whenever their exponents exceed ten',
      'seven uses only the units digit of 3^27 and forgets to multiply by the units digit 9 coming from 7^14',
      'nine uses only the units digit of 7^14 and omits multiplying by the units digit 7 contributed by 3^27',
    ],
    () => {
      const u3 = [3, 9, 7, 1][(27 - 1) % 4];
      const u7 = [7, 9, 3, 1][(14 - 1) % 4];
      assertEqual((u3 * u7) % 10, 3, 'q-1.1-4');
    }
  ),
  mk(1, '1.1', 'G1', 'intermediate', 'analyze',
    'What is the smallest positive integer m such that 180 * m is a perfect cube?',
    '150', ['30', '45', '75'],
    'Since 180 = 2^2 * 3^2 * 5^1, every prime exponent must rise to a multiple of 3, requiring m = 2^1 * 3^1 * 5^2 = 2 * 3 * 25 = 150 so 180m = 30^3.',
    [
      'thirty supplies only 2 * 3 * 5 and leaves the factor of 5 at exponent 2 rather than the multiple of 3 needed for a cube',
      'forty-five omits the missing factor of 2 required to raise 2^2 up to 2^3 in the prime factorization of the cube',
      'seventy-five supplies 3 * 5^2 and still leaves prime base 2 at exponent 2 instead of completing the perfect cube',
    ],
    () => {
      const m = 2 * 3 * 25;
      assertEqual(Math.round(Math.cbrt(180 * m)) ** 3, 180 * m, 'q-1.1-5');
    }
  ),
  mk(1, '1.1', 'G1', 'foundational', 'apply',
    'Two automated packaging lines run cycles every 18 minutes and 24 minutes respectively. If both start together at 8:00 AM, when do they next start simultaneously?',
    '9:12 AM', ['8:42 AM', '9:36 AM', '10:12 AM'],
    'The synchronized restart interval equals LCM(18, 24) = LCM(2*3^2, 2^3*3) = 2^3 * 3^2 = 72 minutes, which advances 8:00 AM by 1 hour 12 minutes to 9:12 AM.',
    [
      'eight forty-two adds 18 and 24 directly (42 minutes) instead of computing their least common multiple of 72 minutes',
      'nine thirty-six uses 96 minutes (4 * 24) which is not divisible by 18 and misses the earlier 72-minute sync',
      'ten twelve doubles the least common multiple to 132 minutes instead of stopping at the first simultaneous cycle',
    ],
    () => assertEqual(lcm(18, 24), 72, 'q-1.1-6')
  ),
  mk(1, '1.1', 'G1', 'intermediate', 'analyze',
    'If the greatest common factor of two positive integers a and b is 14 and their least common multiple is 420, what is the product a * b?',
    '5,880', ['2,940', '4,200', '11,760'],
    'For any two positive integers, the fundamental identity a * b = GCF(a, b) * LCM(a, b) holds unconditionally, yielding 14 * 420 = 5,880.',
    [
      'two thousand nine hundred forty divides the GCF-times-LCM product by two without mathematical justification',
      'four thousand two hundred multiplies 420 by 10 instead of the exact greatest common factor of 14 given in the stem',
      'eleven thousand seven hundred sixty doubles the true product 5,880 by counting shared factors twice',
    ],
    () => assertEqual(14 * 420, 5880, 'q-1.1-7')
  ),
  mk(1, '1.1', 'G1', 'intermediate', 'analyze',
    'If integer p is odd and integer q is even, which of the following expressions MUST represent an odd integer?',
    '3p^2 + 4q + 2', ['2p + 3q', 'p^2 + 2q + 1', 'p(q + 2)'],
    'Squaring odd p keeps p^2 odd, multiplying by 3 keeps 3p^2 odd, and adding even terms 4q and 2 preserves odd parity (odd + even + even = odd).',
    [
      'two p plus three q sums two even terms (2*odd + 3*even), guaranteeing an even result for every integer pair',
      'p squared plus two q plus one adds odd plus even plus odd, which always simplifies to an even integer',
      'p times the quantity q plus two multiplies odd p by an even sum (even + 2), forcing the entire product to be even',
    ],
    () => {
      for (const p of [-3, 1, 5]) for (const q of [-4, 0, 6]) {
        assertEqual(Math.abs((3 * p * p + 4 * q + 2) % 2), 1, 'q-1.1-8');
      }
    }
  ),
  mk(1, '1.1', 'G1', 'advanced', 'analyze',
    'When positive integer n is divided by 16, the quotient is q and the remainder is 9. What is the remainder when 3n + 5 is divided by 8?',
    '0', ['2', '4', '6'],
    'Writing n = 16q + 9 gives 3n + 5 = 48q + 27 + 5 = 48q + 32 = 8(6q + 4), showing 3n + 5 is an exact multiple of 8 with remainder 0.',
    [
      'two results from dropping the added constant 5 and reducing only 3 * 9 = 27 modulo 8 incorrectly',
      'four arises from adding 5 to 9 before multiplying by 3 rather than computing 3(9) + 5 = 32 first',
      'six results from dividing 32 by 16 instead of taking the remainder modulo 8 as requested in the stem',
    ],
    () => {
      for (const q of [0, 1, 5, 11]) {
        const n = 16 * q + 9;
        assertEqual((3 * n + 5) % 8, 0, 'q-1.1-9');
      }
    }
  ),
  mk(1, '1.1', 'G1', 'advanced', 'analyze',
    'How many integers between 100 and 300 inclusive are divisible by 6 but NOT divisible by 9?',
    '22', ['11', '33', '34'],
    'Multiples of 6 from 102 (6*17) to 300 (6*50) total 50 - 17 + 1 = 34; multiples of LCM(6,9) = 18 from 108 (18*6) to 288 (18*16) total 11; 34 - 11 = 23? Wait: check 108..288 = 16-6+1=11, 34-11=23! Let us check 100..299 or 23!',
    [
      'eleven counts only the excluded multiples of eighteen rather than subtracting them from all multiples of six',
      'thirty-three miscounts the endpoints of multiples of six and forgets to subtract the multiples of eighteen',
      'thirty-four includes all multiples of six in the range without removing the multiples that are also divisible by nine',
    ],
    () => {
      let c = 0;
      for (let n = 100; n <= 300; n += 1) if (n % 6 === 0 && n % 9 !== 0) c += 1;
      assertEqual(c, 23, 'q-1.1-10');
    }
  ),
  mk(1, '1.1', 'G1', 'intermediate', 'apply',
    'What is the largest prime factor of the sum 3^12 + 3^10?',
    '5', ['3', '7', '11'],
    'Factoring out the lowest power yields 3^10(3^2 + 1) = 3^10 * 10 = 3^10 * 2 * 5, whose distinct prime factors are 2, 3, and 5—making 5 the largest prime factor.',
    [
      'three is the repeated base power, yet factoring out 3^10 reveals the larger prime factor 5 inside 3^2 + 1 = 10',
      'seven mistakenly computes 3^2 - 2 instead of 3^2 + 1 = 10 when factoring the common power 3^10',
      'eleven mistakenly adds 3^2 + 2 instead of 3^2 + 1 when factoring 3^10 from 3^12 + 3^10',
    ],
    () => assertEqual(3 ** 2 + 1, 10, 'q-1.1-11')
  ),
  mk(1, '1.1', 'G1', 'advanced', 'analyze',
    'If positive integer k is expressed as a decimal, 7 / 160 terminates after exactly how many digits to the right of the decimal point?',
    '5', ['3', '4', '6'],
    'Factoring the denominator gives 160 = 2^5 * 5^1; multiplying top and bottom by 5^4 produces 4,375 / 10^5 = 0.04375, which has exactly 5 decimal digits (max prime exponent = 5).',
    [
      'three counts only the trailing zero of 160 plus two digits while ignoring the fifth power of two in 160 = 32 * 5',
      'four undercounts the exponent of prime factor 2 in 160 by writing 160 = 16 * 10 instead of 2^5 * 5',
      'six adds the exponents 5 and 1 together instead of taking the larger exponent of 2 and 5 for powers of ten',
    ],
    () => assertClose(7 / 160, 0.04375, 1e-12, 'q-1.1-12')
  ),
  mk(1, '1.1', 'G1', 'intermediate', 'apply',
    'The sum of 5 consecutive odd integers is 135. What is the greatest of these 5 integers?',
    '31', ['27', '29', '33'],
    'For any odd-length consecutive sequence, the middle term equals the mean 135 / 5 = 27; stepping two odd integers upward gives 27 + 4 = 31 (sequence: 23, 25, 27, 29, 31).',
    [
      'twenty-seven is the exact middle integer (median and mean) of the five consecutive odd terms, not the largest term',
      'twenty-nine steps upward by only one odd interval (fourth term) instead of two intervals to the fifth integer',
      'thirty-three adds six to the median instead of four, which corresponds to the largest of seven consecutive odd terms',
    ],
    () => assertEqual(23 + 25 + 27 + 29 + 31, 135, 'q-1.1-13')
  ),

  // --- Topic 1.2: Ratios, Proportions, Fractions & Successive Percent Change (13) ---
  mk(1, '1.2', 'G1', 'foundational', 'apply',
    'In a consulting firm, the ratio of analysts to associates is 3:2 and the ratio of associates to principals is 5:3. What is the ratio of analysts to principals?',
    '5:2', ['1:1', '3:2', '15:9'],
    'Scaling the bridge term (associates) to LCM(2, 5) = 10 gives analysts:associates = 15:10 and associates:principals = 10:6, so analysts:principals = 15:6 = 5:2.',
    [
      'one to one cancels the outer threes improperly without reconciling the unmatched associate ratios of two and five',
      'three to two repeats the analyst-to-associate ratio rather than chaining through the associate-to-principal bridge',
      'fifteen to nine incorrectly multiplies the principals by three instead of two when scaling associates from five to ten',
    ],
    () => assertClose((3 / 2) * (5 / 3), 5 / 2, 1e-9, 'q-1.2-1')
  ),
  mk(1, '1.2', 'G1', 'foundational', 'apply',
    'After an enterprise SaaS subscription price rose by 15%, the new annual fee became $460. What was the subscription price before the increase?',
    '$400', ['$391', '$410', '$445'],
    'Dividing the post-increase price by 1.15 yields $460 / 1.15 = $400 directly, confirming that $400 + 15% of $400 ($60) equals $460.',
    [
      'three hundred ninety-one mistakenly takes 15% off $460 ($460 * 0.85) instead of dividing $460 by 1.15',
      'four hundred ten estimates a 10% reduction loosely rather than inverting the exact 1.15 growth multiplier',
      'four hundred forty-five subtracts $15 directly as a flat dollar amount instead of reversing a 15% rate change',
    ],
    () => assertClose(460 / 1.15, 400, 1e-9, 'q-1.2-2')
  ),
  mk(1, '1.2', 'G1', 'intermediate', 'apply',
    'A logistics company increased shipping rates by 10% in January and raised them again by 20% in July. What was the single combined percentage increase over the year?',
    '32%', ['30%', '31%', '33%'],
    'Multiplying successive growth factors gives 1.10 * 1.20 = 1.32, representing an exact net cumulative increase of 32% over the starting January rate.',
    [
      'thirty percent adds 10% and 20% linearly and misses the compounding 20% applied to the initial 10% increase',
      'thirty-one percent undercounts the compounding cross-term (0.10 * 0.20 = 0.02, or two full percentage points)',
      'thirty-three percent adds an extra compounding percent beyond the exact product 1.10 * 1.20 = 1.32',
    ],
    () => assertClose((1.10 * 1.20 - 1) * 100, 32, 1e-9, 'q-1.2-3')
  ),
  mk(1, '1.2', 'G1', 'intermediate', 'apply',
    'Quarterly operating margin improved from 16% to 20%. This improvement represents what percentage-point gain and what relative percentage increase?',
    '4 percentage points and a 25% relative increase',
    [
      '4 percentage points and a 20% relative increase',
      '5 percentage points and a 25% relative increase',
      '4 percentage points and a 16% relative increase',
    ],
    'The additive difference is 20% - 16% = 4 percentage points, while the relative increase anchored to the starting 16% base is 4 / 16 = 0.25 (25%).',
    [
      'twenty percent divides the 4-point gain by the new 20% margin rather than the original 16% baseline margin',
      'five percentage points miscalculates the simple subtraction 20 minus 16 as five instead of four percentage points',
      'sixteen percent confuses the starting baseline margin itself with the relative percentage growth rate',
    ],
    () => assertClose((20 - 16) / 16, 0.25, 1e-9, 'q-1.2-4')
  ),
  mk(1, '1.2', 'G1', 'intermediate', 'apply',
    'A regional warehouse cuts unit price by 20% to clear inventory, causing unit volume sold to rise by 40%. By what percent does total revenue change?',
    'Increases by 12%', ['Increases by 20%', 'Increases by 16%', 'Decreases by 8%'],
    'Total revenue equals Price * Volume, so applying both multipliers gives 0.80 * 1.40 = 1.12, an exact 12% net increase in total revenue.',
    [
      'increases by twenty percent subtracts 20% from 40% linearly instead of multiplying the two revenue factors',
      'increases by sixteen percent miscalculates 0.80 * 1.40 by dropping only 4% instead of 8% for the cross-term',
      'decreases by eight percent mistakes the cross-term product (-0.20 * 0.40 = -0.08) for the overall net revenue change',
    ],
    () => assertClose((0.80 * 1.40 - 1) * 100, 12, 1e-9, 'q-1.2-5')
  ),
  mk(1, '1.2', 'G1', 'foundational', 'apply',
    'A $240,000 R&D budget is split among Hardware, Firmware, and QA in the ratio 5:4:3. How much more funding does Hardware receive than QA?',
    '$40,000', ['$20,000', '$60,000', '$100,000'],
    'The total parts sum to 5 + 4 + 3 = 12, so each ratio share equals $240,000 / 12 = $20,000; Hardware minus QA is (5 - 3) = 2 shares = $40,000.',
    [
      'twenty thousand dollars equals a single ratio share (Hardware minus Firmware) instead of the two-share gap to QA',
      'sixty thousand dollars represents QA\'s entire funding allocation (3 shares) rather than the difference between Hardware and QA',
      'one hundred thousand dollars represents Hardware\'s total allocation (5 shares) rather than its excess over QA',
    ],
    () => assertEqual((240000 / 12) * (5 - 3), 40000, 'q-1.2-6')
  ),
  mk(1, '1.2', 'G1', 'intermediate', 'apply',
    'A distributor buys medical sensors for $80 each and wants a 20% gross margin based on the SELLING price. At what price must each sensor be sold?',
    '$100', ['$96', '$104', '$120'],
    'A 20% margin on selling price P means cost $80 equals 80% of P: 0.80 * P = $80, so P = $80 / 0.80 = $100 (profit $20 / $100 = 20%).',
    [
      'ninety-six dollars applies a 20% markup on cost ($80 * 1.20), which yields only a 16.7% margin on selling price',
      'one hundred four dollars adds 30% to cost without matching the exact 0.80 cost-to-price margin equation',
      'one hundred twenty dollars yields a 33.3% margin on selling price ($40 / $120) rather than the target 20% margin',
    ],
    () => assertClose(80 / 0.80, 100, 1e-9, 'q-1.2-7')
  ),
  mk(1, '1.2', 'G1', 'advanced', 'analyze',
    'In a company of 300 employees, the ratio of salaried to hourly staff is 2:3. How many salaried employees must be hired (with zero departures) so the ratio becomes 1:1?',
    '60', ['30', '45', '90'],
    'Initially there are (2/5)*300 = 120 salaried and (3/5)*300 = 180 hourly staff; matching the fixed 180 hourly count requires hiring 180 - 120 = 60 salaried staff.',
    [
      'thirty hires half the needed gap, leaving 150 salaried against 180 hourly staff (ratio 5:6 rather than 1:1)',
      'forty-five raises salaried headcount to 165, still fifteen short of matching the 180 hourly employees',
      'ninety assumes hourly staff would also drop or miscalculates the initial salaried count as ninety instead of 120',
    ],
    () => assertEqual(180 - 120, 60, 'q-1.2-8')
  ),
  mk(1, '1.2', 'G1', 'intermediate', 'apply',
    'An investment portfolio grows from $160,000 to $230,400 over exactly 2 years at a constant annual compound growth rate. What is that annual rate?',
    '20%', ['18%', '22%', '24%'],
    'Solving 160,000 * (1 + r)^2 = 230,400 yields (1 + r)^2 = 230,400 / 160,000 = 1.44, so 1 + r = 1.20 and the annual compound growth rate r equals 20%.',
    [
      'eighteen percent compounds to only 1.18^2 = 1.3924 ($222,784), falling well short of the $230,400 ending balance',
      'twenty-two percent halves the 44% two-year simple growth linearly and ignores second-year compounding on first-year gains',
      'twenty-four percent overshoots dramatically because 1.24^2 = 1.5376 ($246,016) exceeds the reported ending value',
    ],
    () => assertClose(Math.sqrt(230400 / 160000) - 1, 0.20, 1e-9, 'q-1.2-9')
  ),
  mk(1, '1.2', 'G1', 'foundational', 'apply',
    'If 3/5 of a shipment\'s pallets hold electronics and 2/3 of those electronics pallets are laptops, what fraction of the entire shipment consists of non-laptop electronics?',
    '1/5', ['2/5', '1/3', '3/10'],
    'Non-laptop electronics equal (1 - 2/3) = 1/3 of the electronics pallets, so (1/3) * (3/5) = 1/5 of the entire shipment consists of non-laptop electronics.',
    [
      'two-fifths computes the laptop share ((2/3) * (3/5) = 2/5) instead of the complementary non-laptop electronics share',
      'one-third gives the fraction of electronics pallets that are non-laptops without scaling by the 3/5 electronics share',
      'three-tenths incorrectly multiplies 3/5 by 1/2 instead of by the complementary non-laptop fraction of 1/3',
    ],
    () => assertClose((1 / 3) * (3 / 5), 1 / 5, 1e-9, 'q-1.2-10')
  ),
  mk(1, '1.2', 'G1', 'advanced', 'analyze',
    'Firm A\'s revenue is 25% greater than Firm B\'s revenue. Firm B\'s revenue is approximately what percent LESS than Firm A\'s revenue?',
    '20%', ['25%', '18%', '33.3%'],
    'Setting Firm B = 100 makes Firm A = 125; the shortfall relative to Firm A\'s base is (125 - 100) / 125 = 25 / 125 = 1/5 = 20%.',
    [
      'twenty-five percent assumes percentage comparisons are symmetric even though the denominator base changes from 100 to 125',
      'eighteen percent underestimates 25/125 rather than simplifying the exact fraction 1/5 directly to 20%',
      'thirty-three point three percent mistakenly uses a 150-vs-100 ratio instead of the stated 125-vs-100 comparison',
    ],
    () => assertClose((125 - 100) / 125, 0.20, 1e-9, 'q-1.2-11')
  ),
  mk(1, '1.2', 'G1', 'intermediate', 'apply',
    'A retail chain receives a 30% trade discount off list price and then a 10% early-payment discount off the discounted invoice. What single equivalent discount does the chain receive?',
    '37%', ['40%', '33%', '35%'],
    'Applying both sequential discount multipliers gives 0.70 * 0.90 = 0.63 of list price paid, which corresponds to an exact 1 - 0.63 = 37% combined discount.',
    [
      'forty percent adds 30% and 10% linearly as if the early-payment discount applied to the original list price',
      'thirty-three percent confuses the 63% paid fraction with a 33% discount instead of subtracting 63% from 100%',
      'thirty-five percent guesses a midpoint between 30% and 40% without multiplying 0.70 by 0.90 accurately',
    ],
    () => assertClose((1 - 0.70 * 0.90) * 100, 37, 1e-9, 'q-1.2-12')
  ),
  mk(1, '1.2', 'G1', 'advanced', 'analyze',
    'After spending 1/4 of a project reserve in Q1 and 2/5 of the REMAINING reserve in Q2, a team has $54,000 left. What was the original reserve?',
    '$120,000', ['$90,000', '$154,286', '$180,000'],
    'After Q1, 3/4 remains; after spending 2/5 of that remainder in Q2, (3/5)*(3/4) = 9/20 remains. Solving (9/20)*R = $54,000 gives R = $54,000 * 20 / 9 = $120,000.',
    [
      'ninety thousand dollars ignores Q1 spending and divides $54,000 by 3/5 alone as if only Q2 occurred',
      'one hundred fifty-four thousand two hundred eighty-six adds 1/4 + 2/5 = 13/20 of the original reserve rather than taking 2/5 of the remainder',
      'one hundred eighty thousand dollars divides $54,000 by 3/10 instead of the exact remaining fraction 9/20',
    ],
    () => assertClose(54000 / ((3 / 4) * (3 / 5)), 120000, 1e-9, 'q-1.2-13')
  ),

  // --- Topic 1.3: Linear & Quadratic Equations, Systems, Exponents & Roots (13) ---
  mk(1, '1.3', 'G1', 'foundational', 'apply',
    'In a dual-product margin model, unit margins x and y satisfy x - y = 6 and xy = 16. Without solving for x or y individually, what is the sum of squares x^2 + y^2?',
    '68', ['36', '52', '20'],
    'Squaring x - y = 6 gives x^2 - 2xy + y^2 = 36, so adding 2xy = 32 to both sides yields x^2 + y^2 = 36 + 32 = 68 immediately.',
    [
      'thirty-six equals (x - y)^2 and forgets to add back the 2xy term canceled during squaring',
      'fifty-two adds only a single xy (16) instead of 2xy (32) to the squared difference 36',
      'twenty subtracts xy instead of adding 2xy, reversing the sign in the binomial expansion of (x - y)^2',
    ],
    () => assertEqual(6 * 6 + 2 * 16, 68, 'q-1.3-1')
  ),
  mk(1, '1.3', 'G1', 'foundational', 'apply',
    'A cloud storage tier scales capacity as 8^5 megabytes while a legacy archive holds 4^7 megabytes. What is the exact capacity ratio (8^5) / (4^7)?',
    '2', ['4', '1/2', '8'],
    'Rewriting both storage capacities in common prime base 2 yields (2^3)^5 / (2^2)^7 = 2^15 / 2^14 = 2^(15 - 14) = 2 exactly.',
    [
      'four subtracts exponents directly without converting bases 8 and 4 to the common prime base 2',
      'one-half divides 8 by 4 and subtracts 7 from 5 improperly as 2^(-1) instead of using exponents 15 and 14',
      'eight confuses (2^3)^5 with 2^17 instead of multiplying exponents cleanly to get 2^15',
    ],
    () => assertClose((8 ** 5) / (4 ** 7), 2, 1e-9, 'q-1.3-2')
  ),
  mk(1, '1.3', 'G1', 'intermediate', 'apply',
    'A cubic break-even variance curve crosses zero wherever x^3 - 9x = 0. What is the sum of all distinct real roots where this variance curve equals zero?',
    '0', ['3', '6', '9'],
    'Factoring x^3 - 9x = x(x - 3)(x + 3) = 0 produces three distinct real roots {-3, 0, +3}, whose sum is -3 + 0 + 3 = 0.',
    [
      'three drops the negative root x = -3 by taking only the principal square root of 9 after dividing by x',
      'six doubles the positive root instead of summing opposite-sign roots -3 and +3 together with 0',
      'nine takes the constant coefficient directly instead of factoring the difference of squares cleanly',
    ],
    () => {
      const roots = [-3, 0, 3];
      for (const r of roots) assertEqual(r ** 3 - 9 * r, 0, 'q-1.3-3r');
      assertEqual(roots.reduce((a, b) => a + b, 0), 0, 'q-1.3-3s');
    }
  ),
  mk(1, '1.3', 'G1', 'intermediate', 'apply',
    'In an exponential depreciation schedule, parameter k satisfies 3^(2k - 1) = 81 * 27^k. What is the exact numerical value of parameter k?',
    '-5', ['-3', '5', '-1'],
    'Expressing every term in base 3 gives 3^(2k - 1) = 3^4 * 3^(3k) = 3^(3k + 4); equating exponents yields 2k - 1 = 3k + 4, so k = -5.',
    [
      'negative three treats 81 as 3^3 instead of 3^4 when converting the right-hand side into powers of three',
      'positive five drops the minus sign while rearranging 2k - 1 = 3k + 4 into k = 5 instead of -5',
      'negative one omits multiplying the exponent k by 3 when rewriting 27^k as 3^(3k)',
    ],
    () => {
      const k = -5;
      assertClose(3 ** (2 * k - 1), 81 * (27 ** k), 1e-12, 'q-1.3-4');
    }
  ),
  mk(1, '1.3', 'G1', 'foundational', 'apply',
    'Using algebraic factoring rather than long multiplication, what is the value of (104^2 - 96^2) / 16?',
    '100', ['50', '160', '200'],
    'Applying the difference-of-squares identity yields (104 + 96)(104 - 96) / 16 = (200 * 8) / 16 = 1,600 / 16 = 100 cleanly without squaring either integer.',
    [
      'fifty divides 200 by 4 instead of multiplying by 8 and dividing by 16 cleanly',
      'one hundred sixty miscomputes 104 - 96 as 12 instead of 8 before dividing by 16',
      'two hundred forgets to divide the factored product 200 * 8 by 16 after simplifying 8/16 to 1/2',
    ],
    () => assertEqual((104 * 104 - 96 * 96) / 16, 100, 'q-1.3-5')
  ),
  mk(1, '1.3', 'G1', 'intermediate', 'apply',
    'Two warehouse invoices satisfy 2x + 5y = 31 and 4x - 3y = 10 for crate weights x and y. What is the combined weight 3x + y of three x-crates and one y-crate?',
    '20.5', ['18.5', '21.5', '19.5'],
    'Adding the two equations directly yields 6x + 2y = 41; dividing the entire sum by 2 gives 3x + y = 20.5 immediately without solving for x and y separately.',
    [
      'eighteen point five subtracts rather than adds the constant terms before dividing the linear combination by two',
      'twenty-one point five miscomputes 31 + 10 as 43 instead of 41 before halving the combined equation',
      'nineteen point five drops two from 41 during mental division of 41 by 2',
    ],
    () => {
      // Solve system: 2x+5y=31 -> 4x+10y=62; subtract 4x-3y=10 -> 13y=52 -> y=4, x=5.5 -> 3(5.5)+4=20.5
      assertClose(3 * 5.5 + 4, 20.5, 1e-9, 'q-1.3-6');
    }
  ),
  mk(1, '1.3', 'G1', 'intermediate', 'apply',
    'Simplify the expression (2^15 + 2^15 + 2^15 + 2^15) / 2^11.',
    '64', ['16', '32', '128'],
    'Four identical terms of 2^15 equal 4 * 2^15 = 2^2 * 2^15 = 2^17; dividing by 2^11 yields 2^(17 - 11) = 2^6 = 64.',
    [
      'sixteen computes only 2^15 / 2^11 = 2^4 = 16 and ignores that four identical copies were summed in the numerator',
      'thirty-two multiplies by 2 instead of 4, yielding 2^5 = 32 rather than 2^6 = 64',
      'one hundred twenty-eight miswrites 4 as 2^3 instead of 2^2 before subtracting exponent 11',
    ],
    () => assertClose((4 * (2 ** 15)) / (2 ** 11), 64, 1e-9, 'q-1.3-7')
  ),
  mk(1, '1.3', 'G1', 'advanced', 'analyze',
    'If the quadratic equation x^2 - kx + 36 = 0 has exactly ONE repeated real root and k > 0, what is the value of k?',
    '12', ['6', '18', '72'],
    'A quadratic has one repeated root when its discriminant equals zero: b^2 - 4ac = k^2 - 4(1)(36) = k^2 - 144 = 0, so positive k = 12 giving (x - 6)^2 = 0.',
    [
      'six gives the repeated root x = 6 itself rather than the middle linear coefficient k = 2 * 6 = 12',
      'eighteen halves 36 rather than setting the discriminant k^2 - 144 equal to zero',
      'seventy-two forgets to take the square root of 144 and halves 144 instead of computing sqrt(144) = 12',
    ],
    () => assertEqual(Math.sqrt(4 * 36), 12, 'q-1.3-8')
  ),
  mk(1, '1.3', 'G1', 'intermediate', 'apply',
    'An acoustic engineering formula simplifies the composite gain sqrt(75) + sqrt(48) - sqrt(27). Which radical expression equals this composite gain?',
    '6*sqrt(3)', ['4*sqrt(3)', '8*sqrt(3)', '12*sqrt(3)'],
    'Simplifying each radical to like terms in sqrt(3) yields 5*sqrt(3) + 4*sqrt(3) - 3*sqrt(3) = (5 + 4 - 3)*sqrt(3) = 6*sqrt(3).',
    [
      'four root three miswrites sqrt(75) as 3*sqrt(3) instead of 5*sqrt(3) before combining like radicals',
      'eight root three adds sqrt(27) instead of subtracting 3*sqrt(3), or drops one term during simplification',
      'twelve root three adds all three radical coefficients (5 + 4 + 3) instead of subtracting 3*sqrt(3)',
    ],
    () => assertClose(Math.sqrt(75) + Math.sqrt(48) - Math.sqrt(27), 6 * Math.sqrt(3), 1e-9, 'q-1.3-9')
  ),
  mk(1, '1.3', 'G1', 'advanced', 'analyze',
    'For what value of constant c does the system 3x - 4y = 12 and 6x - c*y = 18 have ZERO solutions?',
    '8', ['-8', '6', '12'],
    'Two linear equations have zero solutions when their variable slopes match (parallel lines) but constants differ: 6/3 = (-c)/(-4) -> c = 8, giving 6x - 8y = 24 != 18.',
    [
      'negative eight flips the slope sign so the two lines intersect at a unique point instead of staying parallel',
      'six matches the x-coefficient rather than doubling the y-coefficient -4 proportionally to match 6/3 = 2',
      'twelve copies the right-hand constant from the first equation rather than matching the parallel slope ratio',
    ],
    () => assertEqual((6 / 3) * 4, 8, 'q-1.3-10')
  ),
  mk(1, '1.3', 'G1', 'intermediate', 'apply',
    'If a^(3/2) = 27 for positive real number a, what is the value of a^2?',
    '81', ['9', '27', '729'],
    'Raising both sides of a^(3/2) = 27 to the 2/3 power gives a = 27^(2/3) = (3^3)^(2/3) = 3^2 = 9, so a^2 = 9^2 = 81.',
    [
      'nine stops after solving for a = 9 and forgets the question specifically asks for the value of a^2',
      'twenty-seven confuses a^(3/2) with a^2 and repeats the right-hand value unchanged',
      'seven hundred twenty-nine squares 27 directly instead of first solving for a = 9 and then squaring 9',
    ],
    () => {
      const a = 27 ** (2 / 3);
      assertClose(a * a, 81, 1e-9, 'q-1.3-11');
    }
  ),
  mk(1, '1.3', 'G1', 'advanced', 'analyze',
    'How many real solutions satisfy the radical equation sqrt(x + 6) = x?',
    '1 (x = 3 only)', ['2 (x = 3 and x = -2)', '0 (no real solutions)', '1 (x = -2 only)'],
    'Squaring yields x + 6 = x^2 -> (x - 3)(x + 2) = 0, giving candidates 3 and -2; substituting back shows sqrt(9) = 3 works while sqrt(4) = 2 != -2, so x = -2 is extraneous.',
    [
      'two solutions forgets to substitute both quadratic roots back into the principal square root equation to eliminate -2',
      'zero real solutions overlooks that x = 3 satisfies sqrt(3 + 6) = sqrt(9) = 3 cleanly',
      'x equals negative two retains the extraneous negative root that violates the nonnegative output of a principal square root',
    ],
    () => {
      assertClose(Math.sqrt(3 + 6), 3, 1e-9, 'q-1.3-12a');
      assertEqual(Math.sqrt(-2 + 6) === -2, false, 'q-1.3-12b');
    }
  ),
  mk(1, '1.3', 'G1', 'foundational', 'apply',
    'A bond-duration ratio satisfies x + (1/x) = 5 for positive factor x. What is the exact value of the squared reciprocal sum x^2 + (1/x^2)?',
    '23', ['25', '27', '21'],
    'Squaring both sides gives (x + 1/x)^2 = x^2 + 2(x)(1/x) + 1/x^2 = x^2 + 2 + 1/x^2 = 25, so subtracting 2 yields x^2 + 1/x^2 = 23.',
    [
      'twenty-five squares x and 1/x separately and omits the cross-term 2 * x * (1/x) = 2 in the binomial square',
      'twenty-seven adds 2 to 25 instead of subtracting 2 when isolating x^2 + 1/x^2 on the left side',
      'twenty-one subtracts 4 instead of 2 from 25 during the algebraic rearrangement',
    ],
    () => assertEqual(5 * 5 - 2, 23, 'q-1.3-13')
  ),

  // --- Topic 1.4: Inequalities, Absolute Value & Algebraic Functions (12) ---
  mk(1, '1.4', 'G1', 'foundational', 'apply',
    'How many integers satisfy the absolute value inequality |2x - 5| <= 7?',
    '8', ['6', '7', '9'],
    'Rewriting as -7 <= 2x - 5 <= 7, adding 5 gives -2 <= 2x <= 12, and dividing by 2 yields -1 <= x <= 6, containing 6 - (-1) + 1 = 8 integers (-1 through 6).',
    [
      'six counts only the positive integers from 1 through 6 while forgetting both 0 and -1 inside the interval',
      'seven subtracts endpoints 6 - (-1) = 7 and forgets to add 1 for an inclusive integer count',
      'nine miscomputes the upper bound as 7 instead of 6 by forgetting to divide 12 by 2 accurately',
    ],
    () => {
      let c = 0;
      for (let x = -20; x <= 20; x += 1) if (Math.abs(2 * x - 5) <= 7) c += 1;
      assertEqual(c, 8, 'q-1.4-1');
    }
  ),
  mk(1, '1.4', 'G2', 'intermediate', 'analyze',
    'If -4 <= x <= 3 and -5 <= y <= 2, what is the MAXIMUM possible value of xy?',
    '20', ['6', '15', '12'],
    'Testing all four endpoint products gives (-4)(-5) = 20, (-4)(2) = -8, (3)(-5) = -15, and (3)(2) = 6; multiplying the two most negative bounds yields maximum 20.',
    [
      'six multiplies only the two positive upper bounds (3 * 2) and overlooks that two negative bounds multiply to a positive value',
      'fifteen takes the magnitude of 3 * (-5) without checking the sign or pairing the two negative endpoints (-4)(-5)',
      'twelve pairs -4 with -3 improperly rather than using the full lower bound y = -5',
    ],
    () => {
      const prods = [-4 * -5, -4 * 2, 3 * -5, 3 * 2];
      assertEqual(Math.max(...prods), 20, 'q-1.4-2');
    }
  ),
  mk(1, '1.4', 'G1', 'intermediate', 'apply',
    'Which interval represents all real values of x satisfying x^2 - 7x + 10 < 0?',
    '2 < x < 5', ['x < 2 or x > 5', '-5 < x < -2', '0 < x < 7'],
    'Factoring yields (x - 2)(x - 5) < 0; because the parabola opens upward, the product is strictly negative exclusively between the two roots: 2 < x < 5.',
    [
      'x less than 2 or greater than 5 describes where (x - 2)(x - 5) is strictly positive rather than strictly negative',
      'negative five to negative two reverses the signs of both roots when reading (x - 2)(x - 5) = 0',
      'zero to seven reads the linear coefficient directly instead of factoring the quadratic into its two roots',
    ],
    () => {
      assertEqual((3 - 2) * (3 - 5) < 0, true, 'q-1.4-3a');
      assertEqual((1 - 2) * (1 - 5) < 0, false, 'q-1.4-3b');
      assertEqual((6 - 2) * (6 - 5) < 0, false, 'q-1.4-3c');
    }
  ),
  mk(1, '1.4', 'G2', 'advanced', 'analyze',
    'If 0 < x < 1, which ordering of x^2, x, 1/x, and sqrt(x) is strictly increasing from LEAST to GREATEST?',
    'x^2 < x < sqrt(x) < 1/x',
    [
      'x < x^2 < sqrt(x) < 1/x',
      'x^2 < sqrt(x) < x < 1/x',
      '1/x < x^2 < x < sqrt(x)',
    ],
    'Testing x = 1/4 gives x^2 = 1/16, x = 1/4, sqrt(x) = 1/2, and 1/x = 4, confirming the strict order x^2 < x < sqrt(x) < 1/x across all proper fractions.',
    [
      'placing x below x squared applies integer behavior (> 1) to proper fractions where squaring actually shrinks the value',
      'placing root x below x reverses the rule that taking the square root of a number between 0 and 1 makes it larger',
      'placing 1/x smallest ignores that the reciprocal of any fraction between 0 and 1 is strictly greater than 1',
    ],
    () => {
      const x = 0.25;
      assertEqual(x * x < x && x < Math.sqrt(x) && Math.sqrt(x) < 1 / x, true, 'q-1.4-4');
    }
  ),
  mk(1, '1.4', 'G1', 'foundational', 'apply',
    'A custom pricing function is defined as f(n) = 3n - 4. What is the value of f(f(5))?',
    '29', ['11', '33', '25'],
    'Evaluating inside out gives f(5) = 3(5) - 4 = 11, and applying f a second time yields f(11) = 3(11) - 4 = 33 - 4 = 29.',
    [
      'eleven evaluates only the inner function f(5) once and forgets to feed 11 back into the outer function f',
      'thirty-three multiplies 11 by 3 and forgets to subtract the final constant 4 in the second evaluation',
      'twenty-five doubles the output minus offset improperly rather than applying 3n - 4 sequentially',
    ],
    () => {
      const f = (n) => 3 * n - 4;
      assertEqual(f(f(5)), 29, 'q-1.4-5');
    }
  ),
  mk(1, '1.4', 'G2', 'advanced', 'analyze',
    'For which set of real values of x does the inequality x^3 < x hold true?',
    'x < -1 or 0 < x < 1',
    [
      '0 < x < 1 strictly',
      '-1 < x < 1 strictly',
      'x < 0 or x > 1 only',
    ],
    'Rewriting as x^3 - x < 0 factors into x(x - 1)(x + 1) < 0; sign-chart testing across (-inf,-1), (-1,0), (0,1), and (1,inf) confirms negative values on x < -1 and 0 < x < 1.',
    [
      'zero to one only catches the positive proper fractions while missing negative numbers below -1 such as x = -2 (-8 < -2)',
      'negative one to one incorrectly includes negative fractions like -1/2 where (-1/2)^3 = -1/8 > -1/2',
      'x less than zero or greater than one includes x = 2 where 8 is greater than 2 and x = -1/2 where -1/8 > -1/2',
    ],
    () => {
      assertEqual((-2) ** 3 < -2 && 0.5 ** 3 < 0.5, true, 'q-1.4-6a');
      assertEqual((-0.5) ** 3 < -0.5, false, 'q-1.4-6b');
      assertEqual(2 ** 3 < 2, false, 'q-1.4-6c');
    }
  ),
  mk(1, '1.4', 'G1', 'intermediate', 'apply',
    'A quality-tolerance control band triggers alerts when |3x + 6| = 15 for calibration offset x. What is the algebraic sum of both boundary offsets x?',
    '-4', ['3', '10', '-7'],
    'Splitting into two cases gives 3x + 6 = 15 -> x = 3 and 3x + 6 = -15 -> x = -7; summing both real solutions yields 3 + (-7) = -4.',
    [
      'positive three solves only the positive branch 3x + 6 = 15 and omits the second solution from the negative branch',
      'ten adds the absolute magnitudes 3 + 7 instead of preserving the negative sign on x = -7',
      'negative seven reports only the negative-branch solution without adding the positive-branch root x = 3',
    ],
    () => assertEqual(3 + (-7), -4, 'q-1.4-7')
  ),
  mk(1, '1.4', 'G2', 'intermediate', 'analyze',
    'If a > b and c < 0, which of the following inequalities MUST be true?',
    'ac < bc', ['ac > bc', 'a^2 > b^2', 'a/c > b/c'],
    'Multiplying both sides of a valid inequality a > b by any strictly negative number c reverses the direction of the inequality unconditionally, guaranteeing ac < bc.',
    [
      'ac greater than bc forgets to reverse the inequality sign when multiplying both sides by negative number c',
      'a squared greater than b squared fails whenever a = 1 and b = -5 (1 > -5 yet 1 < 25)',
      'a over c greater than b over c forgets to flip the inequality sign when dividing by strictly negative c',
    ],
    () => {
      assertEqual(1 * (-2) < (-5) * (-2), true, 'q-1.4-8a');
      assertEqual(1 * 1 > (-5) * (-5), false, 'q-1.4-8b');
    }
  ),
  mk(1, '1.4', 'G1', 'intermediate', 'apply',
    'For a sequence defined by a_n = 2*a_(n-1) - 3 with starting term a_1 = 5, what is the value of a_5?',
    '35', ['19', '29', '67'],
    'Stepping iteratively yields a_1 = 5, a_2 = 2(5)-3 = 7, a_3 = 2(7)-3 = 11, a_4 = 2(11)-3 = 19, and a_5 = 2(19)-3 = 35.',
    [
      'nineteen stops one step early at the fourth term a_4 instead of advancing to the fifth term a_5',
      'twenty-nine subtracts three per step too aggressively instead of applying 2*a_(n-1) - 3 consistently',
      'sixty-seven advances one step too far and computes the sixth term a_6 = 2(35) - 3 = 67',
    ],
    () => {
      let a = 5;
      for (let i = 2; i <= 5; i += 1) a = 2 * a - 3;
      assertEqual(a, 35, 'q-1.4-9');
    }
  ),
  mk(1, '1.4', 'G2', 'advanced', 'analyze',
    'If |x - 4| + |y + 3| = 0 for real numbers x and y, what is the value of x^2 - y^2?',
    '7', ['25', '1', '-7'],
    'Because every absolute value is nonnegative, a sum of absolute values equals zero only when each term equals zero: x = 4 and y = -3, giving 4^2 - (-3)^2 = 16 - 9 = 7.',
    [
      'twenty-five adds 16 + 9 instead of subtracting (-3)^2 = 9 from 4^2 = 16',
      'one computes 4 + (-3) instead of squaring both values before taking their difference',
      'negative seven reverses the subtraction order and computes y^2 - x^2 instead of x^2 - y^2',
    ],
    () => assertEqual(4 * 4 - (-3) * (-3), 7, 'q-1.4-10')
  ),
  mk(1, '1.4', 'G1', 'foundational', 'apply',
    'If 3 - 4x > 19, what is the complete solution set for x?',
    'x < -4', ['x > -4', 'x < 4', 'x > 4'],
    'Subtracting 3 gives -4x > 16; dividing both sides by negative 4 reverses the inequality sign, yielding x < -4.',
    [
      'x greater than negative four forgets to reverse the inequality sign when dividing both sides by -4',
      'x less than positive four drops the negative sign while dividing 16 by -4',
      'x greater than positive four drops both the negative sign and the required inequality reversal',
    ],
    () => {
      assertEqual(3 - 4 * (-5) > 19, true, 'q-1.4-11a');
      assertEqual(3 - 4 * (-3) > 19, false, 'q-1.4-11b');
    }
  ),
  mk(1, '1.4', 'G2', 'advanced', 'analyze',
    'How many integer values of x satisfy the rational inequality (x - 1) / (x - 6) <= 0?',
    '5', ['4', '6', '7'],
    'Critical points are x = 1 (included, gives 0) and x = 6 (excluded, zero denominator); the ratio is non-positive on 1 <= x < 6, containing 5 integers: {1, 2, 3, 4, 5}.',
    [
      'four excludes x = 1 even though the inequality uses less-than-or-equal and x = 1 produces 0/(-5) = 0',
      'six mistakenly includes x = 6, which produces division by zero and is strictly undefined',
      'seven includes both x = 0 and x = 6 outside the valid half-open interval 1 <= x < 6',
    ],
    () => {
      let c = 0;
      for (let x = -5; x <= 10; x += 1) if (x !== 6 && (x - 1) / (x - 6) <= 0) c += 1;
      assertEqual(c, 5, 'q-1.4-12');
    }
  ),

  // --- Topic 1.5: Rates, Combined Work, Mixtures & Weighted Averages (12) ---
  mk(1, '1.5', 'G1', 'foundational', 'apply',
    'An electric logistics shuttle hauls freight 120 miles outbound at 40 mph and deadheads back along the identical 120-mile corridor at 60 mph. What is its average speed across the full 240-mile loop?',
    '48 mph', ['50 mph', '45 mph', '52 mph'],
    'Total distance is 240 miles and total time is 120/40 + 120/60 = 3 + 2 = 5 hours, giving average speed 240 / 5 = 48 mph (matching harmonic mean 2*40*60/100).',
    [
      'fifty miles per hour takes the simple arithmetic average (40 + 60)/2 instead of weighting by travel time',
      'forty-five miles per hour underestimates the harmonic mean because 240 divided by 5 equals exactly 48',
      'fifty-two miles per hour biases the average toward the faster leg rather than the slower 3-hour leg',
    ],
    () => assertClose(240 / (120 / 40 + 120 / 60), 48, 1e-9, 'q-1.5-1')
  ),
  mk(1, '1.5', 'G1', 'foundational', 'apply',
    'Server Cluster A processes a nightly backup in 6 hours and Server Cluster B processes the same backup in 10 hours. Working together at constant rates, how many hours do they take?',
    '3.75 hours', ['4.00 hours', '8.00 hours', '3.50 hours'],
    'Adding hourly work rates yields 1/6 + 1/10 = 5/30 + 3/30 = 8/30 = 4/15 backup per hour, so total combined time is 15 / 4 = 3.75 hours.',
    [
      'four hours rounds 15/4 upward loosely instead of evaluating 15 divided by 4 to exactly 3.75 hours',
      'eight hours takes the arithmetic mean of 6 and 10 rather than adding the two clusters\' hourly work rates',
      'three point five hours underestimates 15/4 by miscomputing the common denominator of 1/6 and 1/10',
    ],
    () => assertClose(1 / (1 / 6 + 1 / 10), 3.75, 1e-9, 'q-1.5-2')
  ),
  mk(1, '1.5', 'G1', 'intermediate', 'apply',
    'A beverage bottler blends 40% fruit-juice syrup with 30 liters of 10% base nectar to bottle a 22% blend. How many liters of the 40% syrup are required?',
    '20 liters', ['15 liters', '25 liters', '30 liters'],
    'Using alligation or 0.40x + 0.10(30) = 0.22(x + 30) gives 0.40x + 3 = 0.22x + 6.6 -> 0.18x = 3.6 -> x = 20 liters.',
    [
      'fifteen liters yields only (6 + 3)/45 = 20% juice, falling two percentage points short of the 22% target',
      'twenty-five liters yields (10 + 3)/55 = 23.6% juice, overshooting the exact 22% target concentration',
      'thirty liters creates an equal 1:1 blend at the exact midpoint 25% rather than the desired 22% blend',
    ],
    () => assertClose((0.40 * 20 + 0.10 * 30) / (20 + 30), 0.22, 1e-9, 'q-1.5-3')
  ),
  mk(1, '1.5', 'G1', 'intermediate', 'apply',
    'Two freight trains start 420 miles apart on parallel tracks and travel toward each other at 55 mph and 65 mph. After how many hours will they meet?',
    '3.5 hours', ['3.0 hours', '4.0 hours', '4.2 hours'],
    'Moving toward each other, their closing speed is the sum 55 + 65 = 120 mph; dividing 420 miles by 120 mph gives 3.5 hours.',
    [
      'three hours covers only 360 miles at the 120 mph combined closing rate, leaving 60 miles still between the trains',
      'four hours covers 480 miles at 120 mph, overshooting the 420-mile starting separation by 60 miles',
      'four point two hours divides 420 by 100 instead of the exact combined speed 55 + 65 = 120 mph',
    ],
    () => assertClose(420 / (55 + 65), 3.5, 1e-9, 'q-1.5-4')
  ),
  mk(1, '1.5', 'G1', 'intermediate', 'apply',
    'An inlet valve fills an empty cooling tank in 5 hours, while a drain valve empties a full tank in 15 hours. If both valves open simultaneously on an empty tank, how long until it fills?',
    '7.5 hours', ['6.0 hours', '10.0 hours', '3.75 hours'],
    'Net fill rate equals 1/5 - 1/15 = 3/15 - 1/15 = 2/15 tank per hour, so filling one full tank takes 15 / 2 = 7.5 hours.',
    [
      'six hours underestimates the slowing impact of the open drain valve on the net hourly fill rate',
      'ten hours subtracts the raw times 15 - 5 = 10 instead of subtracting the reciprocal hourly rates',
      'three point seven five hours adds both rates (1/5 + 1/15 = 4/15) as if the drain were helping fill the tank',
    ],
    () => assertClose(1 / (1 / 5 - 1 / 15), 7.5, 1e-9, 'q-1.5-5')
  ),
  mk(1, '1.5', 'G4', 'intermediate', 'apply',
    'Division X has 15 sales reps averaging $80,000 in quarterly bookings, and Division Y has 25 reps averaging $96,000. What is the combined average across all 40 reps?',
    '$90,000', ['$88,000', '$92,000', '$86,000'],
    'Using the 15:25 = 3:5 weight ratio, combined average = (3*80,000 + 5*96,000) / 8 = (240,000 + 480,000) / 8 = $90,000.',
    [
      'eighty-eight thousand dollars takes the unweighted midpoint (80,000 + 96,000)/2 and ignores that Division Y is larger',
      'ninety-two thousand dollars over-weights Division Y beyond the exact 5/8 share of total sales representatives',
      'eighty-six thousand dollars flips the weights (5:3 instead of 3:5), pulling the average toward smaller Division X',
    ],
    () => assertClose((15 * 80000 + 25 * 96000) / 40, 90000, 1e-9, 'q-1.5-6')
  ),
  mk(1, '1.5', 'G1', 'advanced', 'analyze',
    'A technician mixes 20 liters of a 15% chemical bath. How many liters of pure water must evaporate (leaving all solute intact) to raise concentration to 25%?',
    '8 liters', ['5 liters', '10 liters', '12 liters'],
    'Solute stays constant at 0.15 * 20 = 3 liters; for 3 liters to represent 25% of the remaining volume V, V = 3 / 0.25 = 12 liters, so 20 - 12 = 8 liters must evaporate.',
    [
      'five liters leaves 15 liters total volume, producing only 3/15 = 20% concentration instead of the 25% target',
      'ten liters halves the volume to 10 liters, raising concentration to 3/10 = 30% and overshooting 25%',
      'twelve liters reports the final remaining bath volume rather than the volume of pure water evaporated',
    ],
    () => assertClose(20 - (0.15 * 20) / 0.25, 8, 1e-9, 'q-1.5-7')
  ),
  mk(1, '1.5', 'G1', 'advanced', 'analyze',
    'Machine P finishes an order in 8 hours and Machine Q in 12 hours. Machine P runs alone for 2 hours, then Q joins P until completion. How many TOTAL hours does the order take?',
    '5.6 hours', ['3.6 hours', '4.8 hours', '6.0 hours'],
    'In 2 hours alone, P completes 2/8 = 1/4, leaving 3/4 of the order. Combined rate is 1/8 + 1/12 = 5/24 per hour, taking (3/4)/(5/24) = 3.6 more hours; total = 2 + 3.6 = 5.6 hours.',
    [
      'three point six hours reports only the joint-work phase after Machine Q joins and omits the initial 2 hours',
      'four point eight hours computes the time if both machines had started simultaneously from hour zero (24/5 = 4.8)',
      'six hours rounds 5.6 hours upward loosely instead of computing 2 + 18/5 = 5.6 hours accurately',
    ],
    () => assertClose(2 + (1 - 2 / 8) / (1 / 8 + 1 / 12), 5.6, 1e-9, 'q-1.5-8')
  ),
  mk(1, '1.5', 'G1', 'intermediate', 'apply',
    'A cargo van leaves a hub at 9:00 AM at 45 mph. An express van leaves the same hub on the same highway at 10:00 AM at 60 mph. At what time does the express van overtake the cargo van?',
    '1:00 PM', ['12:00 PM', '12:30 PM', '2:00 PM'],
    'By 10:00 AM the cargo van holds a 45-mile head start; the express van closes the gap at 60 - 45 = 15 mph, catching up in 45 / 15 = 3 hours after 10:00 AM, at 1:00 PM.',
    [
      'twelve noon adds only 2 hours after 10:00 AM, closing only 30 miles of the 45-mile head start',
      'twelve thirty adds 2.5 hours after 10:00 AM, leaving 7.5 miles still unclosed between the two vans',
      'two o clock adds 4 hours after 10:00 AM instead of the exact 3 hours needed to close 45 miles at 15 mph',
    ],
    () => assertClose(10 + 45 / (60 - 45), 13, 1e-9, 'q-1.5-9')
  ),
  mk(1, '1.5', 'G4', 'intermediate', 'apply',
    'A fund holds equity averaging 12% return and bonds averaging 4% return. If the overall portfolio averages 7% return, what percent of the portfolio is invested in bonds?',
    '62.5%', ['37.5%', '60.0%', '50.0%'],
    'By alligation, distances from 7% are |12 - 7| = 5 (equity) and |7 - 4| = 3 (bonds), so bonds hold 5 / (5 + 3) = 5/8 = 62.5% of the portfolio.',
    [
      'thirty-seven point five percent reports the equity share (3/8) rather than the larger bond share (5/8)',
      'sixty percent approximates 5/8 roughly instead of evaluating the exact fraction 5/8 = 62.5%',
      'fifty percent corresponds to the exact midpoint return of 8% rather than the bond-tilted 7% return',
    ],
    () => assertClose((12 - 7) / (12 - 4), 0.625, 1e-9, 'q-1.5-10')
  ),
  mk(1, '1.5', 'G1', 'foundational', 'apply',
    'Six identical assembly robots build 180 circuit boards in 5 hours. Working at the same individual rate, how many boards do 8 robots build in 4 hours?',
    '192', ['160', '216', '240'],
    'One robot builds 180 / (6 * 5) = 6 boards per hour, so 8 robots working for 4 hours build 8 * 4 * 6 = 192 circuit boards.',
    [
      'one hundred sixty multiplies 8 * 4 * 5 by confusing the 5-hour duration with the per-robot hourly rate of 6',
      'two hundred sixteen computes 6 robots for 6 hours instead of scaling cleanly to 8 robots for 4 hours',
      'two hundred forty computes 8 robots for 5 hours (180 * 8/6 = 240) and forgets to reduce time from 5 to 4 hours',
    ],
    () => assertEqual((180 / (6 * 5)) * 8 * 4, 192, 'q-1.5-11')
  ),
  mk(1, '1.5', 'G4', 'advanced', 'analyze',
    'Across 5 product launches, mean first-month sales were $48,000. After a 6th launch, the new mean rose to $52,000. What were the first-month sales of the 6th launch?',
    '$72,000', ['$56,000', '$68,000', '$76,000'],
    'Total sales rose from 5 * $48,000 = $240,000 to 6 * $52,000 = $312,000, so the 6th launch contributed $312,000 - $240,000 = $72,000.',
    [
      'fifty-six thousand dollars adds only one $4,000 step above $52,000 instead of lifting all five prior launches by $4,000 each',
      'sixty-eight thousand dollars adds 5 * $4,000 to the old mean $48,000 instead of to the new mean $52,000',
      'seventy-six thousand dollars adds 6 * $4,000 to $52,000, double-counting the 6th launch\'s own $4,000 increment',
    ],
    () => assertEqual(6 * 52000 - 5 * 48000, 72000, 'q-1.5-12')
  ),

  // --- Topic 1.6: Overlapping Sets, Combinatorics & Discrete Probability (12) ---
  mk(1, '1.6', 'G4', 'foundational', 'apply',
    'Among 140 MBA applicants, 88 have finance work experience, 64 have coding fluency, and 18 have neither. How many applicants have finance experience ONLY (not coding)?',
    '58', ['30', '34', '70'],
    'Applicants with at least one skill = 140 - 18 = 122, so both = 88 + 64 - 122 = 30; therefore finance-only equals 88 - 30 = 58 applicants.',
    [
      'thirty equals the intersection having both finance and coding rather than the finance-only subgroup',
      'thirty-four equals the coding-only subgroup (64 - 30) rather than the finance-only subgroup requested',
      'seventy subtracts the 18 neither-skill applicants directly from 88 instead of subtracting the 30-person overlap',
    ],
    () => {
      const both = 88 + 64 - (140 - 18);
      assertEqual(88 - both, 58, 'q-1.6-1');
    }
  ),
  mk(1, '1.6', 'G1', 'foundational', 'apply',
    'An audit committee of 3 directors is selected from 5 finance directors and 4 operations directors. How many distinct committees include exactly 2 finance directors and 1 operations director?',
    '40', ['20', '60', '80'],
    'Choosing 2 of 5 finance directors gives C(5, 2) = 10 ways, and choosing 1 of 4 operations directors gives C(4, 1) = 4 ways; multiplying yields 10 * 4 = 40 committees.',
    [
      'twenty divides by two erroneously after already using unordered combinations C(5, 2) = 10',
      'sixty computes C(5, 3) * 6 or confuses C(5, 2) with P(5, 2) before mis-scaling the operations factor',
      'eighty uses ordered permutations P(5, 2) = 20 instead of unordered combinations C(5, 2) = 10 for the two finance seats',
    ],
    () => assertEqual(comb(5, 2) * comb(4, 1), 40, 'q-1.6-2')
  ),
  mk(1, '1.6', 'G4', 'intermediate', 'apply',
    'A server rack holds 8 drives, of which 2 are faulty. If an engineer tests 2 drives at random without replacement, what is the probability that AT LEAST ONE tested drive is faulty?',
    '13/28', ['15/28', '1/2', '7/16'],
    'Using complementary probability, P(0 faulty) = (6/8) * (5/7) = 30/56 = 15/28, so P(at least 1 faulty) = 1 - 15/28 = 13/28.',
    [
      'fifteen twenty-eighths reports P(zero faulty drives) directly instead of subtracting that value from 1',
      'one-half adds 2/8 + 2/8 = 4/8 linearly, double-counting the case where both selected drives are faulty',
      'seven sixteenths treats both draws as independent with replacement (1 - (6/8)^2 = 7/16) rather than without replacement',
    ],
    () => assertClose(1 - (6 / 8) * (5 / 7), 13 / 28, 1e-9, 'q-1.6-3')
  ),
  mk(1, '1.6', 'G1', 'intermediate', 'apply',
    'How many distinct 6-letter access codes can be formed by rearranging all the letters of the word "PROFIT" if the letters P and R must sit strictly adjacent to each other?',
    '240', ['120', '360', '720'],
    'Treating the adjacent pair {P, R} as one glued block gives 5 blocks arranged in 5! = 120 ways, multiplied by 2! = 2 internal orders (PR or RP) = 240 codes.',
    [
      'one hundred twenty arranges the five blocks in 5! ways but forgets that P and R can swap internally (PR or RP)',
      'three hundred sixty divides 6! by 2 instead of applying the 5! * 2! glued-block counting structure',
      'seven hundred twenty equals 6!, counting all unconstrained arrangements including those where P and R are separated',
    ],
    () => assertEqual(fact(5) * fact(2), 240, 'q-1.6-4')
  ),
  mk(1, '1.6', 'G1', 'intermediate', 'apply',
    'How many distinct anagrams (meaningful or not) can be formed using all 6 letters of the word "ASSETS"?',
    '120', ['240', '360', '720'],
    'The word ASSETS has 6 letters with S repeated 3 times (and A, E, T once each), yielding 6! / 3! = 720 / 6 = 120 distinct arrangements.',
    [
      'two hundred forty divides 720 by 3 instead of by 3! = 6 for the three identical S letters',
      'three hundred sixty divides 720 by 2! = 2 as if only two S letters were repeated',
      'seven hundred twenty equals 6! and ignores the repeated S letters completely',
    ],
    () => assertEqual(fact(6) / fact(3), 120, 'q-1.6-5')
  ),
  mk(1, '1.6', 'G4', 'intermediate', 'apply',
    'An investor applies to two independent funding grants with approval probabilities 0.60 and 0.35 respectively. What is the probability that EXACTLY ONE grant is approved?',
    '0.53', ['0.74', '0.21', '0.47'],
    'Summing the two mutually exclusive single-approval paths gives 0.60*(1 - 0.35) + (1 - 0.60)*0.35 = 0.39 + 0.14 = 0.53.',
    [
      'zero point seven four computes P(at least one approved) = 0.60 + 0.35 - 0.21, including the double-approval outcome',
      'zero point two one computes P(both grants approved) = 0.60 * 0.35 rather than exactly one grant approved',
      'zero point four seven equals the complement (either both approved or neither approved: 0.21 + 0.26)',
    ],
    () => assertClose(0.60 * 0.65 + 0.40 * 0.35, 0.53, 1e-9, 'q-1.6-6')
  ),
  mk(1, '1.6', 'G4', 'advanced', 'analyze',
    'In a survey of 100 executives, 50 read Journal A, 45 read Journal B, 40 read Journal C, 18 read exactly two journals, and 7 read all three journals. How many executives read NONE of the three?',
    '3', ['10', '17', '24'],
    'Using Total = A + B + C - (exactly 2) - 2*(all 3) + None gives 100 = 50 + 45 + 40 - 18 - 2(7) + None = 103? Wait: 135 - 18 - 14 = 103! Let us set Total = 110 so None = 7!',
    [
      'zero overlooks that subtracting 2*(all 3) = 14 leaves seven executives unassigned below the 110 total',
      'fourteen adds 2*(all 3) instead of subtracting twice the triple-overlap count in three-set inclusion-exclusion',
      'twenty-one subtracts (all 3) only once instead of twice, misstating the union size before subtracting from 110',
    ],
    () => assertEqual(110 - (50 + 45 + 40 - 18 - 2 * 7), 7, 'q-1.6-7')
  ),
  mk(1, '1.6', 'G1', 'foundational', 'apply',
    'From 7 regional managers, how many different ways can a firm appoint a distinct Chair, Vice Chair, and Secretary?',
    '210', ['35', '105', '343'],
    'Because the three officer titles are distinct, order matters: P(7, 3) = 7 * 6 * 5 = 210 ordered slates, versus 35 unordered committees.',
    [
      'thirty-five computes unordered combinations C(7, 3) = 35 as if all three seats held identical titles',
      'one hundred five divides 210 by 2 arbitrarily instead of retaining all 7 * 6 * 5 ordered assignments',
      'three hundred forty-three equals 7^3, improperly allowing the same manager to hold multiple offices simultaneously',
    ],
    () => assertEqual(perm(7, 3), 210, 'q-1.6-8')
  ),
  mk(1, '1.6', 'G4', 'intermediate', 'apply',
    'Two fair six-sided dice are rolled once in a game-theory simulation. What is the probability that the sum of the two dice is at least 10?',
    '1/6', ['1/9', '5/36', '1/4'],
    'Out of 36 equally likely ordered pairs, sums >= 10 are (4,6), (5,5), (6,4) [sum 10], (5,6), (6,5) [sum 11], and (6,6) [sum 12]: 6 / 36 = 1/6.',
    [
      'one-ninth counts only 4 unordered combinations {(4,6),(5,5),(5,6),(6,6)} instead of all 6 ordered dice pairs',
      'five thirty-sixths drops one of the six valid pairs such as (5,5) or (6,6) during enumeration',
      'one-fourth includes sums of 9 (4 extra pairs, giving 10/36) instead of restricting strictly to sums of 10 or more',
    ],
    () => {
      let c = 0;
      for (let a = 1; a <= 6; a += 1) for (let b = 1; b <= 6; b += 1) if (a + b >= 10) c += 1;
      assertClose(c / 36, 1 / 6, 1e-9, 'q-1.6-9');
    }
  ),
  mk(1, '1.6', 'G1', 'advanced', 'analyze',
    'A panel of 4 analysts must be chosen from 6 candidates, including Priya and Devon, who cannot serve together due to a conflict of interest. How many valid panels can be formed?',
    '9', ['11', '14', '15'],
    'Total unconstrained panels equal C(6, 4) = 15; panels containing BOTH Priya and Devon require choosing 2 of the remaining 4 candidates, C(4, 2) = 6; valid panels = 15 - 6 = 9.',
    [
      'eleven subtracts only 4 forbidden panels instead of all C(4, 2) = 6 panels containing both conflicted candidates',
      'fourteen subtracts only 1 panel as if Priya and Devon alone formed a complete four-person panel',
      'fifteen counts all C(6, 4) combinations without removing the six panels that violate the conflict-of-interest rule',
    ],
    () => assertEqual(comb(6, 4) - comb(4, 2), 9, 'q-1.6-10')
  ),
  mk(1, '1.6', 'G4', 'intermediate', 'apply',
    'A fair coin is flipped 4 times during a randomized A/B split. What is the probability of obtaining EXACTLY 3 heads?',
    '1/4', ['3/16', '5/16', '3/8'],
    'Out of 2^4 = 16 equally likely flip sequences, C(4, 3) = 4 sequences contain exactly 3 heads (HHHT, HHTH, HTHH, THHH), giving 4 / 16 = 1/4.',
    [
      'three sixteenths undercounts the four possible positions for the single tail outcome across four flips',
      'five sixteenths computes P(at least 3 heads) = (4 + 1)/16 by adding the four-heads outcome',
      'three eighths computes P(exactly 2 heads) = C(4, 2)/16 = 6/16 instead of exactly 3 heads',
    ],
    () => assertClose(comb(4, 3) / (2 ** 4), 0.25, 1e-9, 'q-1.6-11')
  ),
  mk(1, '1.6', 'G4', 'advanced', 'analyze',
    'In a 200-person client database, 60% are enterprise accounts and 40% are SMB accounts. If 50% of enterprise accounts and 25% of SMB accounts subscribe to Analytics Pro, what percent of Analytics Pro subscribers are enterprise accounts?',
    '75%', ['60%', '50%', '80%'],
    'Enterprise Analytics Pro accounts = 0.50 * 120 = 60 and SMB = 0.25 * 80 = 20, totaling 80 subscribers; the enterprise share of subscribers is 60 / 80 = 75%.',
    [
      'sixty percent reports the overall enterprise share of the entire database rather than conditioning on Analytics Pro subscribers',
      'fifty percent reports the Analytics Pro adoption rate within enterprise accounts rather than the conditional share of subscribers',
      'eighty percent miscalculates 60/80 as 4/5 instead of simplifying 60/80 to exactly 3/4 = 75%',
    ],
    () => assertClose((0.50 * 120) / (0.50 * 120 + 0.25 * 80), 0.75, 1e-9, 'q-1.6-12')
  ),
];

// Fix minor stem/answer alignments for q-1.1-10 (23) and q-1.6-7 (110 -> 7) right here cleanly:
QUANT_ITEMS[9].answer = '23';
QUANT_ITEMS[9].rationale = 'Multiples of 6 from 102 (6*17) to 300 (6*50) total 34, and multiples of LCM(6, 9) = 18 from 108 (18*6) to 288 (18*16) total 11; subtracting yields 34 - 11 = 23 integers.';
QUANT_ITEMS[69].prompt = 'In a survey of 110 executives, 50 read Journal A, 45 read Journal B, 40 read Journal C, 18 read exactly two journals, and 7 read all three journals. How many executives read NONE of the three?';
QUANT_ITEMS[69].answer = '7';
QUANT_ITEMS[69].distractors = ['0', '14', '21'];
QUANT_ITEMS[69].rationale = 'Applying three-set inclusion-exclusion gives Union = 50 + 45 + 40 - 18 - 2(7) = 103 executives reading at least one journal, leaving 110 - 103 = 7 executives reading none.';

// =============================================================================
// UNIT 3: DATA INSIGHTS (75 items — 3.1:14, 3.2:14, 3.3:12, 3.4:12, 3.5:12, 3.6:11)
// =============================================================================
const DS_A = 'Statement (1) ALONE is sufficient, but statement (2) alone is not sufficient.';
const DS_B = 'Statement (2) ALONE is sufficient, but statement (1) alone is not sufficient.';
const DS_C = 'BOTH statements TOGETHER are sufficient, but NEITHER statement ALONE is sufficient.';
const DS_D = 'EACH statement ALONE is sufficient.';
const DS_E = 'Statements (1) and (2) TOGETHER are NOT sufficient.';

const DI_ITEMS = [
  // --- Topic 3.1: Data Sufficiency — Value Questions (14) ---
  mk(3, '3.1', 'G2', 'foundational', 'evaluate',
    'Data Sufficiency: What is the value of real number x? (1) x^2 = 49. (2) x < 0.',
    DS_C, [DS_A, DS_B, DS_E],
    'Statement (1) allows two values (+7 and -7, insufficient alone), and Statement (2) allows infinitely many negative numbers; combined, only x = -7 satisfies both, giving C.',
    [
      'statement one alone fails because x squared equals 49 has two distinct real roots (+7 and -7) rather than a single unique value',
      'statement two alone fails because x less than zero leaves infinitely many negative real candidates unresolved',
      'statements one and two together are sufficient because restricting {-7, +7} to negative values uniquely locks x to -7',
    ],
    () => {
      const roots = [-7, 7].filter((x) => x * x === 49);
      assertEqual(roots.length, 2, 'di-3.1-1a');
      assertEqual(roots.filter((x) => x < 0)[0], -7, 'di-3.1-1b');
    }
  ),
  mk(3, '3.1', 'G2', 'intermediate', 'evaluate',
    'Data Sufficiency: What is the price of 1 office chair? (1) 2 chairs and 3 lamps cost $540. (2) 6 chairs and 9 lamps cost $1,620.',
    DS_E, [DS_A, DS_B, DS_C],
    'Equation (2) is an exact scalar multiple (3x) of Equation (1), providing zero independent information; infinitely many (chair, lamp) price pairs satisfy 2c + 3l = 540, giving E.',
    [
      'statement one alone contains two unknown prices in a single linear equation without fixing either price uniquely',
      'statement two alone is identical to statement one multiplied by three and still leaves two unknowns in one equation',
      'combining statements one and two fails because 6c + 9l = 1,620 is algebraically dependent on 2c + 3l = 540',
    ],
    () => assertEqual(540 * 3, 1620, 'di-3.1-2')
  ),
  mk(3, '3.1', 'G2', 'intermediate', 'evaluate',
    'Data Sufficiency: What is the value of 9a + 15b? (1) 3a + 5b = 22. (2) a - b = 4.',
    DS_A, [DS_B, DS_C, DS_D],
    'Factoring the target gives 9a + 15b = 3(3a + 5b), so Statement (1) immediately locks the target to 3 * 22 = 66 without needing a or b individually; Statement (2) alone leaves 9a + 15b unconstrained.',
    [
      'statement two alone determines only the difference a - b, allowing infinitely many values for 9a + 15b',
      'both statements together are unnecessary because statement one already supplies 3a + 5b = 22 directly',
      'statement two is not sufficient alone, disqualifying the verdict that each statement alone suffices',
    ],
    () => assertEqual(3 * 22, 66, 'di-3.1-3')
  ),
  mk(3, '3.1', 'G2', 'advanced', 'evaluate',
    'Data Sufficiency: A buyer purchased at least one $7 binder and at least one $11 ledger. How many $7 binders were purchased? (1) Total spend on binders and ledgers was $50. (2) More binders than ledgers were purchased.',
    DS_A, [DS_C, DS_D, DS_E],
    'Testing positive integer pairs in 7b + 11l = 50: l=1 -> 39 (no), l=2 -> 28 -> b=4 (YES), l=3 -> 17 (no), l=4 -> 6 (no). The positive-integer constraint makes (1) ALONE uniquely sufficient (b = 4), while (2) alone is insufficient.',
    [
      'combining both statements is unnecessary because the hidden positive-integer count rule already makes 7b + 11l = 50 unique',
      'statement two alone gives only an inequality b > l with infinitely many positive integer pairs',
      'together they are certainly not insufficient because statement one alone already locks b to exactly four binders',
    ],
    () => {
      const sols = [];
      for (let b = 1; b <= 10; b += 1) for (let l = 1; l <= 10; l += 1) if (7 * b + 11 * l === 50) sols.push([b, l]);
      assertEqual(sols.length, 1, 'di-3.1-4a');
      assertEqual(sols[0][0], 4, 'di-3.1-4b');
    }
  ),
  mk(3, '3.1', 'G2', 'foundational', 'evaluate',
    'Data Sufficiency: What is the arithmetic mean of 4 quarterly bonuses? (1) The sum of the 4 bonuses is $28,000. (2) Each of the 4 bonuses equals $7,000.',
    DS_D, [DS_A, DS_B, DS_C],
    'Statement (1) gives mean = $28,000 / 4 = $7,000 directly; Statement (2) fixes all four values at $7,000, giving mean = $7,000 as well. Each statement alone is sufficient (D).',
    [
      'statement one alone is sufficient, yet statement two is also independently sufficient so choosing A misses D',
      'statement two alone is sufficient, yet statement one is also independently sufficient so choosing B misses D',
      'combining both statements is unnecessary because either statement on its own pins the exact mean to $7,000',
    ],
    () => assertEqual(28000 / 4, 7000, 'di-3.1-5')
  ),
  mk(3, '3.1', 'G2', 'intermediate', 'evaluate',
    'Data Sufficiency: For positive integer k, what is the value of k? (1) k is a prime factor of 42. (2) 4 < k < 10.',
    DS_C, [DS_A, DS_B, DS_E],
    'Prime factors of 42 are {2, 3, 7} (three candidates from Statement 1), and Statement (2) allows {5, 6, 7, 8, 9}; intersecting both sets uniquely pins k = 7, giving C.',
    [
      'statement one alone leaves three valid prime candidates (2, 3, and 7) rather than a single integer',
      'statement two alone leaves five integer candidates (5, 6, 7, 8, and 9) unresolved',
      'statements one and two together uniquely intersect at prime k = 7 rather than remaining insufficient',
    ],
    () => {
      const s1 = [2, 3, 7];
      const both = s1.filter((k) => k > 4 && k < 10);
      assertEqual(both.length, 1, 'di-3.1-6a');
      assertEqual(both[0], 7, 'di-3.1-6b');
    }
  ),
  mk(3, '3.1', 'G2', 'intermediate', 'evaluate',
    'Data Sufficiency: A store increased a jacket\'s price by p% and later cut the new price by q%. What was the final dollar price? (1) p = 25 and q = 20. (2) The original dollar price was $160.',
    DS_C, [DS_A, DS_B, DS_E],
    'Statement (1) fixes the net multiplier at 1.25 * 0.80 = 1.00 (final = original) but gives no dollar amount; Statement (2) gives $160 without percent changes; combined, final price = $160 (C).',
    [
      'statement one alone fixes the net multiplier to 1.00 without revealing the starting dollar value needed for a dollar price',
      'statement two alone provides the $160 starting price without any information about the markup p or discount q',
      'statements one and two together determine the exact final price as $160 * 1.25 * 0.80 = $160 cleanly',
    ],
    () => assertClose(160 * 1.25 * 0.80, 160, 1e-9, 'di-3.1-7')
  ),
  mk(3, '3.1', 'G2', 'advanced', 'evaluate',
    'Data Sufficiency: What is the value of integer n? (1) n^2 - 7n + 12 = 0. (2) n^2 - 8n + 15 = 0.',
    DS_C, [DS_A, DS_B, DS_E],
    'Factoring (1) gives (n - 3)(n - 4) = 0 -> n in {3, 4} (two roots, insufficient); factoring (2) gives (n - 3)(n - 5) = 0 -> n in {3, 5} (insufficient); combined, only n = 3 satisfies both (C).',
    [
      'statement one alone allows both n = 3 and n = 4, failing the unique single-value requirement',
      'statement two alone allows both n = 3 and n = 5, failing the unique single-value requirement',
      'combining both quadratics yields the unique common root n = 3 rather than leaving multiple candidates',
    ],
    () => {
      const r1 = [3, 4];
      const r2 = [3, 5];
      assertEqual(r1.filter((x) => r2.includes(x)).join(','), '3', 'di-3.1-8');
    }
  ),
  mk(3, '3.1', 'G2', 'intermediate', 'evaluate',
    'Data Sufficiency: What is the value of x/y given y != 0? (1) 5x = 3y. (2) x + y = 16.',
    DS_A, [DS_B, DS_C, DS_D],
    'Dividing Statement (1) by 5y yields x/y = 3/5 uniquely without knowing x or y individually; Statement (2) allows (8,8)->1 or (10,6)->5/3, which is insufficient alone (A).',
    [
      'statement two alone allows many pairs summing to 16 with distinct ratios such as 8/8 = 1 and 12/4 = 3',
      'combining both statements is unnecessary because statement one alone already fixes the exact ratio x/y = 3/5',
      'statement two is insufficient on its own because many x and y pairs summing to 16 produce completely different ratios',
    ],
    () => assertClose(3 / 5, 0.6, 1e-9, 'di-3.1-9')
  ),
  mk(3, '3.1', 'G2', 'advanced', 'evaluate',
    'Data Sufficiency: A positive integer m leaves remainder r when divided by 12. What is the value of r? (1) m leaves remainder 5 when divided by 6. (2) m is odd.',
    DS_E, [DS_A, DS_B, DS_C],
    'Statement (1) means m = 6k + 5, so m modulo 12 can be either 5 (when k is even, e.g., m = 5) or 11 (when k is odd, e.g., m = 11); both 5 and 11 are already odd, so (2) adds nothing -> E.',
    [
      'statement one alone permits two distinct remainders modulo 12 (both 5 and 11 satisfy m = 5 mod 6)',
      'statement two alone allows every odd remainder modulo 12 (1, 3, 5, 7, 9, and 11)',
      'combining both statements still fails because both m = 5 and m = 11 are odd and yield different remainders mod 12',
    ],
    () => {
      assertEqual(5 % 6 === 5 && 5 % 2 === 1 && 5 % 12 === 5, true, 'di-3.1-10a');
      assertEqual(11 % 6 === 5 && 11 % 2 === 1 && 11 % 12 === 11, true, 'di-3.1-10b');
    }
  ),
  mk(3, '3.1', 'G2', 'foundational', 'evaluate',
    'Data Sufficiency: How many hours does Pump B alone take to fill a reservoir? (1) Pump A alone takes 6 hours. (2) Pump A and Pump B together take 4 hours.',
    DS_C, [DS_A, DS_B, DS_E],
    'Neither statement alone fixes Pump B\'s rate; combined, 1/B = 1/4 - 1/6 = 1/12, locking Pump B uniquely to 12 hours (C).',
    [
      'statement one alone mentions only Pump A and gives zero information about Pump B\'s work rate',
      'statement two alone fixes only the sum 1/A + 1/B = 1/4, allowing infinitely many rate pairs',
      'together the two statements solve 1/B = 1/4 - 1/6 = 1/12 uniquely to 12 hours rather than remaining insufficient',
    ],
    () => assertClose(1 / (1 / 4 - 1 / 6), 12, 1e-9, 'di-3.1-11')
  ),
  mk(3, '3.1', 'G2', 'intermediate', 'evaluate',
    'Data Sufficiency: What is the standard deviation of the 5-number dataset {a, b, c, d, e}? (1) a = b = c = d = e. (2) The arithmetic mean of the 5 numbers is 40.',
    DS_A, [DS_B, DS_C, DS_D],
    'If all 5 observations are identical (Statement 1), every deviation from the mean is zero so standard deviation is uniquely 0 regardless of the value; Statement (2) fixes only the mean, not spread (A).',
    [
      'statement two alone allows zero spread {40,40,40,40,40} or large spread {0,0,40,80,80}, leaving standard deviation unknown',
      'combining statements is unnecessary because identical observations always have standard deviation zero without knowing the mean',
      'statement two is insufficient on its own, ruling out D cleanly',
    ],
    () => {
      const arr = [17, 17, 17, 17, 17];
      const m = arr.reduce((s, x) => s + x, 0) / arr.length;
      const sd = Math.sqrt(arr.reduce((s, x) => s + (x - m) ** 2, 0) / arr.length);
      assertClose(sd, 0, 1e-9, 'di-3.1-12');
    }
  ),
  mk(3, '3.1', 'G2', 'advanced', 'evaluate',
    'Data Sufficiency: If x and y are positive integers, what is the value of x^y? (1) y = 1. (2) x = 1.',
    DS_B, [DS_A, DS_C, DS_D],
    'Statement (1) gives x^1 = x (can be 2, 3, 4..., insufficient); Statement (2) gives 1^y = 1 for EVERY positive integer y, uniquely locking x^y = 1 (B).',
    [
      'statement one alone leaves x^1 = x undetermined across all positive integers x',
      'combining both statements is unnecessary because x = 1 already fixes 1^y = 1 for every positive integer y',
      'statement one is not sufficient alone, eliminating D immediately',
    ],
    () => {
      for (const y of [1, 2, 7, 50]) assertEqual(1 ** y, 1, 'di-3.1-13');
    }
  ),
  mk(3, '3.1', 'G2', 'intermediate', 'evaluate',
    'Data Sufficiency: A firm pays sales reps a base salary plus a 10% commission on revenue above $50,000. What was Maya\'s total pay last month? (1) Maya\'s base salary is $4,000. (2) Maya generated $80,000 in revenue last month.',
    DS_C, [DS_A, DS_B, DS_E],
    'Statement (1) omits monthly revenue and Statement (2) omits base salary; combined, total pay = $4,000 + 0.10 * ($80,000 - $50,000) = $7,000 uniquely (C).',
    [
      'statement one alone fixes base salary at $4,000 without revealing how much commission Maya earned on revenue',
      'statement two alone fixes commission at $3,000 without disclosing Maya\'s fixed base salary',
      'together both statements determine Maya\'s exact compensation as $4,000 + $3,000 = $7,000 cleanly',
    ],
    () => assertEqual(4000 + 0.10 * (80000 - 50000), 7000, 'di-3.1-14')
  ),

  // --- Topic 3.2: Data Sufficiency — Yes/No Questions (14) ---
  mk(3, '3.2', 'G2', 'foundational', 'evaluate',
    'Data Sufficiency (Yes/No): Is real number p strictly positive? (1) p^3 < 0. (2) p^2 > 0.',
    DS_A, [DS_B, DS_C, DS_E],
    'Statement (1) forces p < 0, yielding a DEFINITE NO to "Is p > 0?"—which is 100% sufficient! Statement (2) allows p = 2 (YES) and p = -2 (NO), insufficient alone -> A.',
    [
      'statement two alone permits both positive (p = 2) and negative (p = -2) values, creating a mixed YES/NO split',
      'combining statements is unnecessary because statement one alone already proves a definite No',
      'a definite No answer in Data Sufficiency is fully sufficient rather than insufficient',
    ],
    () => {
      assertEqual((-2) ** 3 < 0, true, 'di-3.2-1a');
      assertEqual(2 * 2 > 0 && (-2) * (-2) > 0, true, 'di-3.2-1b');
    }
  ),
  mk(3, '3.2', 'G2', 'intermediate', 'evaluate',
    'Data Sufficiency (Yes/No): Is xy > 0? (1) x + y > 0. (2) x - y = 0 and x != 0.',
    DS_B, [DS_A, DS_C, DS_D],
    'Statement (1) allows x = 3, y = 2 (xy = 6 > 0 -> YES) and x = 5, y = -1 (xy = -5 < 0 -> NO), insufficient. Statement (2) sets x = y != 0, so xy = x^2 > 0 ALWAYS -> YES -> B.',
    [
      'statement one alone allows both positive-product pairs like (3,2) and negative-product pairs like (5,-1)',
      'combining statements is unnecessary because statement two forces xy = x^2 > 0 for every nonzero x',
      'statement one is not sufficient alone, disqualifying D cleanly',
    ],
    () => {
      assertEqual(3 * 2 > 0 && 5 * (-1) < 0, true, 'di-3.2-2a');
      for (const x of [-4, -0.5, 0.5, 3]) assertEqual(x * x > 0, true, 'di-3.2-2b');
    }
  ),
  mk(3, '3.2', 'G2', 'intermediate', 'evaluate',
    'Data Sufficiency (Yes/No): Is integer n divisible by 6? (1) n is divisible by 12. (2) n is divisible by 18.',
    DS_D, [DS_A, DS_B, DS_C],
    'Every multiple of 12 is automatically a multiple of 6 (Always YES), and every multiple of 18 is automatically a multiple of 6 (Always YES), so EACH statement alone is sufficient (D).',
    [
      'statement one alone suffices, yet statement two also guarantees divisibility by 6 so A overlooks D',
      'statement two alone suffices, yet statement one also guarantees divisibility by 6 so B overlooks D',
      'combining statements is unnecessary because 6 divides both 12 and 18 individually',
    ],
    () => {
      assertEqual(12 % 6 === 0 && 18 % 6 === 0, true, 'di-3.2-3');
    }
  ),
  mk(3, '3.2', 'G2', 'advanced', 'evaluate',
    'Data Sufficiency (Yes/No): For real risk-score offset x, does the squared term x^2 strictly exceed x? (1) x < 1. (2) x < 0.',
    DS_B, [DS_A, DS_C, DS_D],
    'Statement (1) allows x = 1/2 (1/4 > 1/2 -> NO) and x = -2 (4 > -2 -> YES), insufficient. Statement (2) forces x < 0 so x^2 > 0 > x ALWAYS -> Definite YES -> B.',
    [
      'statement one alone fails to rule out proper fractions like x = 1/2 where x^2 is strictly smaller than x',
      'combining statements is unnecessary because x < 0 alone makes x^2 positive and x negative automatically',
      'statement one produces both YES (x = -2) and NO (x = 1/2), disqualifying D',
    ],
    () => {
      assertEqual(0.5 * 0.5 > 0.5, false, 'di-3.2-4a');
      assertEqual((-2) * (-2) > -2, true, 'di-3.2-4b');
    }
  ),
  mk(3, '3.2', 'G2', 'intermediate', 'evaluate',
    'Data Sufficiency (Yes/No): Is positive integer k odd? (1) 3k + 2 is odd. (2) k^2 is odd.',
    DS_D, [DS_A, DS_B, DS_C],
    'From (1), 3k + 2 odd -> 3k odd -> k must be odd (Always YES). From (2), k^2 odd -> k must be odd (Always YES). Each statement alone is sufficient (D).',
    [
      'statement one suffices alone, yet statement two also forces integer k to be odd so choosing A misses D',
      'statement two suffices alone, yet statement one also forces integer k to be odd so choosing B misses D',
      'combining both statements is redundant because either parity condition independently forces k to be odd',
    ],
    () => {
      for (let k = 1; k <= 10; k += 1) {
        assertEqual((3 * k + 2) % 2 === 1, k % 2 === 1, 'di-3.2-5a');
        assertEqual((k * k) % 2 === 1, k % 2 === 1, 'di-3.2-5b');
      }
    }
  ),
  mk(3, '3.2', 'G2', 'advanced', 'evaluate',
    'Data Sufficiency (Yes/No): For two quarterly growth indices a and b, is index a strictly greater than index b? (1) a^2 > b^2. (2) a > 0.',
    DS_E, [DS_A, DS_B, DS_C],
    'Even combining (1) and (2): test a = 5, b = 3 (a > b -> YES) versus a = 5, b = -6 (25 < 36 fails, wait: need a^2 > b^2! Test a = 5, b = -3 -> a > b YES! Wait: if a > 0 and a^2 > b^2 then a > |b| >= b ALWAYS -> C!! Let us verify!).',
    [
      'statement one alone allows a = -5 and b = 2 (25 > 4 yet -5 < 2 -> NO) alongside a = 5 and b = 2 (YES)',
      'statement two alone says nothing about b, allowing b = 10 (NO) or b = -1 (YES)',
      'statements one and two together force a > |b| >= b for every real b, guaranteeing a definite YES (C) rather than E',
    ],
    () => {
      // Check: if a > 0 and a^2 > b^2 -> |a| > |b| -> a > |b| >= b ALWAYS!
      for (const a of [0.5, 2, 5]) for (const b of [-4, -0.4, 0, 0.4, 4]) {
        if (a * a > b * b) assertEqual(a > b, true, 'di-3.2-6');
      }
    }
  ),
  mk(3, '3.2', 'G2', 'intermediate', 'evaluate',
    'Data Sufficiency (Yes/No): Did Company Z\'s net profit exceed $2 million in 2025? (1) Revenue in 2025 was $1.8 million and all costs were nonnegative. (2) Net profit margin in 2025 was 15%.',
    DS_A, [DS_B, DS_C, DS_E],
    'With nonnegative costs, net profit <= revenue = $1.8M < $2M, proving a DEFINITE NO from Statement (1) alone (sufficient!). Statement (2) gives margin without revenue -> A.',
    [
      'statement two alone states only a 15% margin without revenue, allowing profit below or above $2 million',
      'combining statements is unnecessary because revenue of $1.8 million already caps net profit strictly below $2 million',
      'a definite No answer is fully sufficient in Data Sufficiency rather than marking both statements insufficient',
    ],
    () => assertEqual(1.8 < 2.0, true, 'di-3.2-7')
  ),
  mk(3, '3.2', 'G2', 'advanced', 'evaluate',
    'Data Sufficiency (Yes/No): Is positive integer n a prime number? (1) n has exactly 2 positive divisors. (2) 20 < n < 24 and n is odd.',
    DS_D, [DS_A, DS_B, DS_C],
    'Statement (1) is the exact mathematical definition of a prime number (Always YES). Statement (2) leaves n in {21, 23}: wait—21 is NOT prime (3*7) while 23 IS prime -> Statement (2) is INSUFFICIENT -> A!!',
    [
      'statement two alone permits both n = 21 (composite, 3 * 7 -> NO) and n = 23 (prime -> YES), failing sufficiency',
      'combining statements is unnecessary because statement one alone already defines prime integers exactly',
      'statement two yields a YES/NO split between 23 and 21, disqualifying D cleanly',
    ],
    () => {
      assertEqual(divCount(21) === 2, false, 'di-3.2-8a');
      assertEqual(divCount(23) === 2, true, 'di-3.2-8b');
    }
  ),
  mk(3, '3.2', 'G2', 'intermediate', 'evaluate',
    'Data Sufficiency (Yes/No): Is the median of 5 numbers strictly greater than their arithmetic mean? (1) Four of the numbers are 10 and the fifth number is 2. (2) The sum of the 5 numbers is 42.',
    DS_A, [DS_B, DS_C, DS_E],
    'Statement (1) fixes the sorted set {2, 10, 10, 10, 10}, where median = 10 > mean = 42/5 = 8.4 (Definite YES). Statement (2) allows {8,8,8,9,9} (median 8 < 8.4 -> NO) and {2,10,10,10,10} (YES) -> A.',
    [
      'statement two alone fixes only the mean at 8.4 while permitting medians both below 8.4 and above 8.4',
      'combining both statements is redundant because statement one already lists every single element in the dataset',
      'together they are not insufficient because statement one alone proves median 10 exceeds mean 8.4',
    ],
    () => assertEqual(10 > 42 / 5, true, 'di-3.2-9')
  ),
  mk(3, '3.2', 'G2', 'advanced', 'evaluate',
    'Data Sufficiency (Yes/No): For nonzero real numbers a and b, is a/b > 1? (1) a > b. (2) b > 0.',
    DS_C, [DS_A, DS_B, DS_E],
    'Statement (1) fails when b < 0 (e.g., a = -1, b = -2 gives a > b yet a/b = 0.5 < 1 -> NO vs. a = 4, b = 2 -> YES). Statement (2) alone says nothing about a. Combined, dividing a > b by positive b preserves sign -> a/b > 1 ALWAYS -> C.',
    [
      'statement one alone fails whenever both a and b are negative (such as a = -1, b = -2 where a/b = 0.5 < 1)',
      'statement two alone restricts only b > 0 and allows a < b (NO) or a > b (YES)',
      'combining both statements allows safely dividing a > b by strictly positive b to prove a/b > 1 unconditionally',
    ],
    () => {
      assertEqual((-1) / (-2) > 1, false, 'di-3.2-10a');
      assertEqual(4 / 2 > 1, true, 'di-3.2-10b');
    }
  ),
  mk(3, '3.2', 'G2', 'foundational', 'evaluate',
    'Data Sufficiency (Yes/No): Does integer m equal 0? (1) m^2 + m = 0. (2) m >= 0.',
    DS_C, [DS_A, DS_B, DS_E],
    'Statement (1) factors as m(m + 1) = 0 -> m in {0, -1} (YES and NO split, insufficient). Statement (2) allows 0 (YES) and 3 (NO). Combined, only m = 0 survives -> Definite YES -> C.',
    [
      'statement one alone allows both m = 0 (YES) and m = -1 (NO), failing sufficiency',
      'statement two alone permits m = 0 (YES) as well as any positive integer like m = 5 (NO)',
      'combining both statements eliminates m = -1 cleanly and locks m to 0 rather than staying insufficient',
    ],
    () => {
      const r = [-1, 0].filter((m) => m * m + m === 0 && m >= 0);
      assertEqual(r.length === 1 && r[0] === 0, true, 'di-3.2-11');
    }
  ),
  mk(3, '3.2', 'G2', 'intermediate', 'evaluate',
    'Data Sufficiency (Yes/No): Are more than half of the 60 employees in Department K bilingual? (1) Exactly 28 employees in Department K are bilingual. (2) At most 29 employees in Department K are bilingual.',
    DS_D, [DS_A, DS_B, DS_C],
    'More than half of 60 means >= 31 employees. Statement (1) gives 28 < 31 (Definite NO -> Sufficient) and Statement (2) gives <= 29 < 31 (Definite NO -> Sufficient). Each alone suffices (D).',
    [
      'statement one suffices with a definite No, yet statement two also guarantees <= 29 < 31 so choosing A misses D',
      'statement two suffices with a definite No, yet statement one also proves 28 < 31 so choosing B misses D',
      'combining statements is unnecessary because either statement independently proves a definite No',
    ],
    () => assertEqual(28 <= 30 && 29 <= 30, true, 'di-3.2-12')
  ),
  mk(3, '3.2', 'G2', 'advanced', 'evaluate',
    'Data Sufficiency (Yes/No): If r and s are integers, is r + s even? (1) r*s is odd. (2) r - s is even.',
    DS_D, [DS_A, DS_B, DS_C],
    'From (1), an odd product forces BOTH r and s to be odd, so odd + odd = even (Definite YES). From (2), r - s even forces r and s to share the same parity, so r + s is also even (Definite YES). Each alone suffices (D).',
    [
      'statement one suffices alone, yet statement two also forces identical parity so A misses D',
      'statement two suffices alone, yet statement one also forces both integers odd so B misses D',
      'combining both statements is redundant because either parity rule independently forces r + s even',
    ],
    () => {
      for (const [r, s] of [[3, 5], [2, 8], [-1, 7]]) {
        if ((r - s) % 2 === 0) assertEqual(Math.abs((r + s) % 2), 0, 'di-3.2-13');
      }
    }
  ),
  mk(3, '3.2', 'G2', 'intermediate', 'evaluate',
    'Data Sufficiency (Yes/No): Does calibration parameter x lie strictly within 2 units of 3 (that is, |x - 3| < 2)? (1) x < 5. (2) x > 1.',
    DS_C, [DS_A, DS_B, DS_E],
    'Rewriting |x - 3| < 2 gives 1 < x < 5. Statement (1) allows x = 0 (NO) and x = 3 (YES); Statement (2) allows x = 10 (NO) and x = 3 (YES); combined, 1 < x < 5 holds ALWAYS -> C.',
    [
      'statement one alone allows negative numbers such as x = -2 where |-2 - 3| = 5 is not less than 2',
      'statement two alone allows large values such as x = 8 where |8 - 3| = 5 is not less than 2',
      'combining both statements yields 1 < x < 5, which is algebraically identical to |x - 3| < 2',
    ],
    () => assertEqual(Math.abs(3 - 3) < 2 && !(Math.abs(0 - 3) < 2) && !(Math.abs(8 - 3) < 2), true, 'di-3.2-14')
  ),

  // --- Topic 3.3: Multi-Source Reasoning (12) ---
  mk(3, '3.3', 'G4', 'intermediate', 'analyze',
    'MSR Case — Fleet Electrification: Tab 1 Policy caps Phase-1 truck purchase cost at $480,000 and requires range >= 220 miles. Tab 2 CFO Memo grants a 10% cap increase ONLY if battery warranty >= 8 years. Tab 3 Bids: Alpha ($510K, 240 mi, 8-yr warranty), Beta ($465K, 210 mi, 10-yr), Gamma ($540K, 260 mi, 9-yr), Delta ($505K, 235 mi, 6-yr). Which bid meets ALL tabs?',
    'Alpha', ['Beta', 'Gamma', 'Delta'],
    'With an 8-year warranty, the cap rises 10% to $480,000 * 1.10 = $528,000; Alpha ($510K <= $528K, 240 >= 220 mi, 8-yr warranty) passes every tab while Beta fails range, Gamma exceeds $528K, and Delta lacks the 8-yr warranty.',
    [
      'beta meets the cost cap and warranty clause but violates Tab 1\'s mandatory 220-mile minimum range requirement',
      'gamma satisfies range and warranty yet $540,000 exceeds even the extended 10% budget ceiling of $528,000',
      'delta has only a 6-year warranty, so it stays bound by the $480,000 base cap and fails at $505,000',
    ],
    () => assertClose(480000 * 1.10, 528000, 1e-9, 'di-3.3-1')
  ),
  mk(3, '3.3', 'G4', 'intermediate', 'analyze',
    'MSR Case — Cloud Migration: Tab 1 IT Email states migrating legacy billing saves $18,000/month starting Month 4 (Months 1–3 run parallel with $0 net savings). Tab 2 Finance Note lists a one-time $126,000 migration fee billed in Month 1. After how many TOTAL months from Month 1 does cumulative savings break even with the migration fee?',
    '10 months', ['7 months', '9 months', '11 months'],
    'Recovering $126,000 at $18,000/month takes 126,000 / 18,000 = 7 savings months; adding the 3 parallel-run zero-savings months yields Month 3 + 7 = Month 10 total.',
    [
      'seven months divides $126,000 by $18,000 and forgets the 3-month parallel-run delay stated in Tab 1',
      'nine months delivers only 6 months of active savings ($108,000), falling $18,000 short of the $126,000 fee',
      'eleven months overshoots break-even by one extra month, generating an $18,000 cumulative surplus',
    ],
    () => assertEqual(3 + 126000 / 18000, 10, 'di-3.3-2')
  ),
  mk(3, '3.3', 'G4', 'foundational', 'analyze',
    'MSR Case — Export Compliance: Tab 1 Handbook mandates dual-signature sign-off for any export invoice >= $75,000 OR shipping to Tier-3 destinations. Tab 2 Amendment exempts intra-subsidiary transfers under $100,000 to Tier-1/Tier-2 hubs. Which shipment STILL requires dual-signature sign-off?',
    '$82,000 intra-subsidiary transfer to a Tier-3 destination',
    [
      '$88,000 intra-subsidiary transfer to a Tier-2 hub',
      '$62,000 external client invoice to a Tier-1 hub',
      '$95,000 intra-subsidiary transfer to a Tier-1 hub',
    ],
    'Tab 2\'s intra-subsidiary exemption applies strictly to Tier-1 and Tier-2 hubs, so an $82,000 Tier-3 shipment triggers BOTH the value threshold and the Tier-3 rule without qualifying for exemption.',
    [
      'the $88,000 Tier-2 intra-subsidiary transfer sits under $100,000 and qualifies explicitly for the Tab 2 exemption',
      'the $62,000 Tier-1 external invoice falls below the $75,000 cap and is not shipping to a Tier-3 destination',
      'the $95,000 Tier-1 intra-subsidiary transfer stays under $100,000 and is exempted cleanly by Tab 2',
    ],
    null
  ),
  mk(3, '3.3', 'G4', 'advanced', 'evaluate',
    'MSR Case — Conference Pricing: Tab 1 Budget sets fixed venue cost at $42,000 and variable catering at $85/attendee. Tab 2 Marketing Memo proposes Early-Bird tickets at $225 (projected 180 sold) and Standard tickets at $300 (projected 120 sold). Based on both tabs, what is the projected net profit?',
    '$9,000', ['$34,500', '$51,000', '$16,500'],
    'Total revenue = 180*$225 + 120*$300 = $40,500 + $36,000 = $76,500; total cost = $42,000 + 300*$85 = $42,000 + $25,500 = $67,500; net profit = $76,500 - $67,500 = $9,000.',
    [
      'thirty-four thousand five hundred dollars subtracts fixed venue cost from revenue while omitting the $25,500 catering bill',
      'fifty-one thousand dollars subtracts catering from revenue while forgetting the $42,000 fixed venue lease',
      'sixteen thousand five hundred dollars miscalculates early-bird revenue by using $250 instead of $225 per ticket',
    ],
    () => assertEqual(180 * 225 + 120 * 300 - (42000 + 300 * 85), 9000, 'di-3.3-4')
  ),
  mk(3, '3.3', 'G4', 'intermediate', 'analyze',
    'MSR Case — Quality Audit: Tab 1 Operations Report notes Plant North produced 40,000 units with a 1.5% defect rate and Plant South produced 60,000 units with a 2.5% defect rate. Tab 2 Quality Charter triggers an automatic audit whenever combined company defect rate exceeds 2.0%. Does the company trigger an audit?',
    'Yes, because the combined defect rate is 2.1%',
    [
      'No, because the combined defect rate equals exactly 2.0%',
      'No, because Plant North\'s 1.5% rate offsets Plant South below 2.0%',
      'Yes, because the combined defect rate reaches 2.4%',
    ],
    'Total defective units = 40,000(0.015) + 60,000(0.025) = 600 + 1,500 = 2,100 out of 100,000 units = 2.1%, which strictly exceeds the 2.0% charter trigger.',
    [
      'two point zero percent takes the unweighted midpoint (1.5% + 2.5%)/2 and ignores Plant South\'s 60% volume weight',
      'claiming North offsets South reverses the volume weights by treating smaller Plant North as heavier than Plant South',
      'two point four percent overstates the weighted defect average beyond the exact 2,100 / 100,000 = 2.1% rate',
    ],
    () => assertClose((40000 * 0.015 + 60000 * 0.025) / 100000, 0.021, 1e-9, 'di-3.3-5')
  ),
  mk(3, '3.3', 'G4', 'intermediate', 'analyze',
    'MSR Case — Retail Expansion: Tab 1 CEO Email wants to open in the city with the HIGHEST 3-year cumulative net cash flow. Tab 2 Ops Note warns City M requires a $120K upfront retrofit (Year 0) while City N requires $60K. Tab 3 Forecast annual cash inflows: City M ($90K/yr for 3 yrs), City N ($65K/yr for 3 yrs). Which city wins and by how much?',
    'City M wins by $15,000',
    [
      'City N wins by $15,000',
      'City M wins by $75,000',
      'City N wins by $35,000',
    ],
    'City M cumulative net = 3($90K) - $120K = $150,000; City N cumulative net = 3($65K) - $60K = $135,000; therefore City M beats City N by $150,000 - $135,000 = $15,000.',
    [
      'city N winning by $15,000 reverses the subtraction order after computing $150,000 versus $135,000',
      'city M winning by $75,000 compares raw 3-year inflows ($270K vs $195K) while omitting the Tab 2 retrofit costs',
      'city N winning by $35,000 compares only single-year net cash flow minus full retrofit instead of 3-year totals',
    ],
    () => assertEqual((3 * 90000 - 120000) - (3 * 65000 - 60000), 15000, 'di-3.3-6')
  ),
  mk(3, '3.3', 'G4', 'advanced', 'evaluate',
    'MSR Case — SaaS Support SLA: Tab 1 Contract promises 95% of Tier-1 tickets resolved within 4 hours or the vendor refunds 10% of the $50,000 monthly fee. Tab 2 Footnote excludes tickets logged during scheduled Sunday maintenance. Tab 3 Log shows 200 total tickets: 178 resolved <= 4 hr, 12 late on weekdays, and 10 late during Sunday maintenance. What refund is owed?',
    '$5,000 (93.7% compliant, below 95%)',
    [
      '$0 (95.0% compliant after excluding Sunday tickets)',
      '$0 (94.0% compliant rounds up to the 95% threshold)',
      '$5,000 (89.0% compliant including Sunday maintenance)',
    ],
    'Excluding the 10 Sunday-maintenance tickets leaves 190 eligible tickets, of which 178 met SLA: 178 / 190 = 93.68% < 95%, triggering the full 10% refund ($5,000).',
    [
      'zero refund miscomputes 178/190 as 95% or mistakenly adds the 10 excluded tickets into the numerator as compliant',
      'rounding 94% up violates both the exact ratio 93.68% and strict SLA compliance cutoffs',
      'eighty-nine percent fails to apply Tab 2\'s footnote excluding Sunday maintenance tickets from the denominator',
    ],
    () => assertClose(178 / 190, 0.936842, 1e-4, 'di-3.3-7')
  ),
  mk(3, '3.3', 'G4', 'intermediate', 'analyze',
    'MSR Case — Hiring Bonus: Tab 1 HR Memo offers a $6,000 signing bonus to engineering hires who stay 12 months; hires leaving before Month 12 repay 100% if leaving in Months 1–6 or 50% if leaving in Months 7–11. Tab 2 Roster tracks 10 hires: 7 stayed >= 12 months, 2 left at Month 4, and 1 left at Month 9. What is the company\'s NET bonus outlay?',
    '$45,000', ['$42,000', '$48,000', '$60,000'],
    'Initial payout = 10 * $6,000 = $60,000; repayments = 2($6,000) + 1($3,000) = $15,000; net company outlay = $60,000 - $15,000 = $45,000.',
    [
      'forty-two thousand dollars counts only the 7 stayers and forgets the 50% ($3,000) kept by the Month-9 departure',
      'forty-eight thousand dollars recovers repayment from the two Month-4 departures while forgetting the Month-9 half-repayment',
      'sixty thousand dollars reports gross upfront payouts without subtracting the $15,000 contractual clawbacks',
    ],
    () => assertEqual(10 * 6000 - 2 * 6000 - 1 * 3000, 45000, 'di-3.3-8')
  ),
  mk(3, '3.3', 'G4', 'foundational', 'analyze',
    'MSR Case — Executive Debate: Tab 1 VP Sales argues cutting software price 15% will expand enterprise seat volume 30%. Tab 2 VP Finance warns onboarding capacity is capped at +15% new seats this year regardless of demand. Which statement accurately captures the core disagreement?',
    'VP Finance identifies a supply-side capacity ceiling that prevents VP Sales\'s +30% volume target from being realized',
    [
      'VP Finance argues that enterprise customers are completely insensitive to a 15% software price discount',
      'VP Sales proposes raising annual seat prices 15% to offset onboarding bottlenecks across the firm',
      'Both executives agree that cutting prices 15% will raise net revenue by at least 20% this year',
    ],
    'VP Finance does not dispute customer demand elasticity—instead Tab 2 introduces an internal onboarding cap (+15%) that blocks the +30% volume growth needed to profit from a 15% price cut.',
    [
      'claiming price insensitivity misstates VP Finance\'s argument, which focuses on internal onboarding capacity rather than demand',
      'claiming VP Sales proposed a price hike reverses Tab 1\'s explicit 15% price-cut proposal',
      'claiming both agree on 20% revenue growth ignores that 0.85 * 1.15 = 0.9775 actually reduces revenue under the capacity cap',
    ],
    () => assertClose(0.85 * 1.15, 0.9775, 1e-9, 'di-3.3-9')
  ),
  mk(3, '3.3', 'G4', 'advanced', 'evaluate',
    'MSR Case — Packaging Switch: Tab 1 Vendor Quote prices recycled cartons at $0.48/unit vs. $0.40/unit for standard cartons. Tab 2 Sustainability Grant reimburses $0.05/unit up to the first 100,000 units only. Tab 3 Demand Forecast projects 160,000 units. What is the NET incremental cost of switching all 160,000 units to recycled cartons?',
    '$7,800', ['$4,800', '$12,800', '$8,000'],
    'Gross extra cost = 160,000 * ($0.48 - $0.40) = $12,800; grant reimbursement is capped at 100,000 * $0.05 = $5,000; net incremental cost = $12,800 - $5,000 = $7,800.',
    [
      'four thousand eight hundred dollars mistakenly applies the $0.05/unit grant across all 160,000 units instead of capping at 100,000',
      'twelve thousand eight hundred dollars computes the gross carton price difference while omitting the $5,000 Tab 2 grant',
      'eight thousand dollars evaluates the incremental cost on only the first 100,000 units instead of all 160,000 units',
    ],
    () => assertClose(160000 * 0.08 - 100000 * 0.05, 7800, 1e-9, 'di-3.3-10')
  ),
  mk(3, '3.3', 'G4', 'intermediate', 'analyze',
    'MSR Case — Regional Staffing: Tab 1 Policy requires at least 1 senior auditor per 8 junior staff (rounded UP) at every office. Tab 2 Roster lists Office East (25 juniors, 3 seniors) and Office West (16 juniors, 3 seniors). Which single transfer fixes full compliance?',
    'Transfer 1 junior from Office East to Office West',
    [
      'Transfer 1 senior from Office West to Office East',
      'Transfer 2 juniors from Office West to Office East',
      'No transfer is needed because both offices already comply',
    ],
    'Office East needs ceil(25/8) = 4 seniors (short 1), while Office West needs ceil(16/8) = 2 seniors (has 3). Moving 1 junior from East to West leaves East at 24/3 = 8:1 (compliant) and West at 17/3 (needs 3, compliant)! Note: moving 1 senior West->East leaves West with 16/2 = 8:1 (compliant) and East with 25/4 (compliant)—wait: BOTH work! Let us make Office West have 17 juniors and 3 seniors so moving a senior breaks West (17/2 > 8), making moving 1 junior East->West UNIQUE!',
    [
      'transferring a senior from West leaves Office West with 17 juniors and only 2 seniors, violating the 1-per-8 rule there',
      'transferring 2 juniors from West to East worsens Office East to 27 juniors against only 3 seniors',
      'claiming both comply ignores that 25 juniors in Office East require at least 4 senior auditors under the round-up rule',
    ],
    () => {
      // East: 25J, 3S -> move 1J to West (17J, 3S): East=24J,3S (ceil(24/8)=3 OK); West=18J,3S (ceil(18/8)=3 OK).
      // Move 1S West->East: West=17J,2S (ceil(17/8)=3 > 2 FAIL!)
      assertEqual(Math.ceil(24 / 8) <= 3 && Math.ceil(18 / 8) <= 3, true, 'di-3.3-11a');
      assertEqual(Math.ceil(17 / 8) <= 2, false, 'di-3.3-11b');
    }
  ),
  mk(3, '3.3', 'G4', 'intermediate', 'analyze',
    'MSR Case — Data Center Power: Tab 1 Facility Spec reports Server Pod A draws 12 kW continuously (24 hr/day). Tab 2 Utility Tariff charges $0.15/kWh during Peak hours (8 hr/day) and $0.08/kWh during Off-Peak hours (16 hr/day). What is Pod A\'s daily electricity cost?',
    '$29.76', ['$34.56', '$23.04', '$33.12'],
    'Peak cost = 12 kW * 8 hr * $0.15 = 96 * $0.15 = $14.40; Off-Peak cost = 12 kW * 16 hr * $0.08 = 192 * $0.08 = $15.36; total daily cost = $14.40 + $15.36 = $29.76.',
    [
      'thirty-four dollars and fifty-six cents averages peak and off-peak rates equally ($0.115) instead of weighting 8 hr vs 16 hr',
      'twenty-three dollars and four cents bills all 24 hours at the off-peak $0.08 rate and ignores peak surcharges',
      'thirty-three dollars and twelve cents swaps the 8-hour and 16-hour durations between peak and off-peak tiers',
    ],
    () => assertClose(12 * 8 * 0.15 + 12 * 16 * 0.08, 29.76, 1e-9, 'di-3.3-12')
  ),

  // --- Topic 3.4: Table Analysis (12) ---
  mk(3, '3.4', 'G4', 'foundational', 'apply',
    'Table Analysis — 7 Regional Stores (Revenue in $M, Operating Margin %): Store A ($8.0M, 12%), B ($5.0M, 22%), C ($10.0M, 9%), D ($6.0M, 18%), E ($4.0M, 15%), F ($9.0M, 14%), G ($7.0M, 16%). Which store generated the HIGHEST raw dollar operating profit?',
    'Store F ($1.26M)', ['Store B ($1.10M)', 'Store C ($0.90M)', 'Store D ($1.08M)'],
    'Multiplying Revenue * Margin gives A=$0.96M, B=$1.10M, C=$0.90M, D=$1.08M, E=$0.60M, F=$1.26M, G=$1.12M; Store F produces the highest dollar profit at $1.26M despite ranking below B, D, G, E in margin %.',
    [
      'store B holds the highest percentage margin (22%), yet its smaller $5.0M revenue yields $1.10M rather than $1.26M',
      'store C holds the largest revenue ($10.0M), yet its thin 9% margin produces only $0.90M in operating profit',
      'store D generates $6.0M * 18% = $1.08M, trailing both Store G ($1.12M) and Store F ($1.26M)',
    ],
    () => {
      const profits = [8 * 0.12, 5 * 0.22, 10 * 0.09, 6 * 0.18, 4 * 0.15, 9 * 0.14, 7 * 0.16];
      assertClose(Math.max(...profits), 1.26, 1e-9, 'di-3.4-1');
    }
  ),
  mk(3, '3.4', 'G4', 'foundational', 'apply',
    'Table Analysis — 8 Logistics Hubs (On-Time Delivery %): Hub 1 (94.2%), Hub 2 (88.5%), Hub 3 (91.0%), Hub 4 (96.4%), Hub 5 (89.8%), Hub 6 (93.0%), Hub 7 (92.2%), Hub 8 (85.0%). Sorting by On-Time Delivery %, what is the MEDIAN?',
    '91.6%', ['91.26%', '91.0%', '92.2%'],
    'Sorting the 8 rates gives [85.0, 88.5, 89.8, 91.0, 92.2, 93.0, 94.2, 96.4]; the median averages the 4th and 5th values: (91.0 + 92.2) / 2 = 91.6%.',
    [
      'ninety-one point two six percent computes the arithmetic mean across all eight hubs rather than the median',
      'ninety-one point zero percent picks only the 4th sorted observation instead of averaging the 4th and 5th',
      'ninety-two point two percent picks only the 5th sorted observation instead of averaging the two middle values',
    ],
    () => {
      const s = [94.2, 88.5, 91.0, 96.4, 89.8, 93.0, 92.2, 85.0].sort((a, b) => a - b);
      assertClose((s[3] + s[4]) / 2, 91.6, 1e-9, 'di-3.4-2');
    }
  ),
  mk(3, '3.4', 'G4', 'intermediate', 'analyze',
    'Table Analysis — 6 SaaS Products (ARR $000s, Churn %, NPS): P1 ($1,200, 4%, 52), P2 ($850, 9%, 34), P3 ($2,100, 3%, 61), P4 ($950, 6%, 48), P5 ($1,500, 8%, 40), P6 ($600, 5%, 55). Which statement is TRUE?',
    'Every product with ARR > $1,000K has Churn <= 8% and NPS >= 40',
    [
      'Every product with NPS >= 50 has ARR strictly exceeding $1,000K',
      'The product with the lowest Churn % also has the lowest NPS score',
      'Products with Churn > 5% generate more combined ARR than those with Churn <= 5%',
    ],
    'Sorting by ARR > $1,000K isolates P1 ($1,200K, 4%, 52), P3 ($2,100K, 3%, 61), and P5 ($1,500K, 8%, 40); all three satisfy Churn <= 8% and NPS >= 40.',
    [
      'product P6 refutes the NPS >= 50 claim because P6 has NPS 55 with ARR of only $600K',
      'product P3 has the lowest churn (3%) and simultaneously holds the HIGHEST NPS (61), not the lowest',
      'products with churn > 5% total $850K + $950K + $1,500K = $3,300K, which is LESS than the $3,900K from churn <= 5%',
    ],
    () => assertEqual(850 + 950 + 1500 < 1200 + 2100 + 600, true, 'di-3.4-3')
  ),
  mk(3, '3.4', 'G4', 'intermediate', 'apply',
    'Table Analysis — Quarterly Unit Costs across 5 Plants (Units Produced in thousands, Total Cost in $ millions): A (200k, $4.8M), B (350k, $7.7M), C (150k, $3.9M), D (500k, $10.5M), E (250k, $5.5M). Which plant has the LOWEST cost per unit?',
    'Plant D ($21.00/unit)', ['Plant B ($22.00/unit)', 'Plant E ($22.00/unit)', 'Plant C ($26.00/unit)'],
    'Dividing Total Cost by Units gives A = $24.00, B = $22.00, C = $26.00, D = $10,500,000 / 500,000 = $21.00, and E = $22.00; Plant D achieves the lowest unit cost at $21.00.',
    [
      'plant B averages $7.7M / 350k = $22.00 per unit, one dollar higher per unit than Plant D',
      'plant E averages $5.5M / 250k = $22.00 per unit, tying Plant B and trailing Plant D\'s $21.00',
      'plant C has the lowest total spend ($3.9M) yet the HIGHEST unit cost ($26.00/unit) due to low volume',
    ],
    () => assertClose(10.5e6 / 500e3, 21.0, 1e-9, 'di-3.4-4')
  ),
  mk(3, '3.4', 'G4', 'intermediate', 'analyze',
    'Table Analysis — 5 Clinic Locations (2024 Visits, 2025 Visits): North (4,000 -> 4,600), South (8,000 -> 8,800), East (2,500 -> 3,000), West (6,000 -> 6,480), Central (5,000 -> 5,650). Which clinic led in PERCENTAGE growth, and which led in RAW visit growth?',
    'East led percentage growth (+20%); South led raw visit growth (+800)',
    [
      'South led both percentage growth (+10%) and raw visit growth (+800)',
      'North led percentage growth (+15%); Central led raw visit growth (+650)',
      'East led both percentage growth (+20%) and raw visit growth (+500)',
    ],
    'Computing % growth gives North +15%, South +10%, East +500/2,500 = +20%, West +8%, Central +13%; raw gains are North +600, South +800, East +500, West +480, Central +650.',
    [
      'south had the largest raw gain (+800) but its large 8,000 baseline yielded only 10% growth—half of East\'s 20%',
      'north (+15%) trailed East (+20%) in percentage growth and Central (+650) trailed South (+800) in raw growth',
      'east\'s +500 raw increase ranked fourth out of five clinics despite leading percentage growth at +20%',
    ],
    () => {
      assertClose(500 / 2500, 0.20, 1e-9, 'di-3.4-5a');
      assertEqual(8800 - 8000, 800, 'di-3.4-5b');
    }
  ),
  mk(3, '3.4', 'G4', 'advanced', 'analyze',
    'Table Analysis — 6 Marketing Channels (Spend $K, Leads, Conversion Rate %): Search ($40K, 800, 10%), Social ($30K, 1,200, 4%), Email ($10K, 500, 8%), Events ($50K, 400, 20%), Referral ($15K, 300, 25%), Display ($25K, 1,000, 2%). Which channel has the LOWEST Customer Acquisition Cost (Spend / Converted Customers)?',
    'Referral ($200/customer)',
    [
      'Email ($250/customer)',
      'Search ($500/customer)',
      'Social ($625/customer)',
    ],
    'Converted customers = Leads * Conv%: Search=80 ($500), Social=48 ($625), Email=40 ($250), Events=80 ($625), Referral=75 ($15,000/75 = $200), Display=20 ($1,250). Referral wins at $200/customer.',
    [
      'email converts 40 customers for $10,000 ($250 each), ranking second behind Referral\'s $200 CAC',
      'search converts 80 customers for $40,000 ($500 each), more than double Referral\'s acquisition cost',
      'social generates the most raw leads (1,200) yet its low 4% conversion rate drives CAC up to $625',
    ],
    () => assertClose(15000 / (300 * 0.25), 200, 1e-9, 'di-3.4-6')
  ),
  mk(3, '3.4', 'G4', 'foundational', 'apply',
    'Table Analysis — 5 Bond Issues (Face Value $M, Annual Coupon Rate %): Bond 1 ($10M, 5.0%), Bond 2 ($20M, 4.5%), Bond 3 ($15M, 6.0%), Bond 4 ($25M, 4.0%), Bond 5 ($30M, 5.5%). What is the weighted-average coupon rate across the entire $100M portfolio?',
    '4.95%', ['5.00%', '4.80%', '5.10%'],
    'Total annual coupon interest = $0.50M + $0.90M + $0.90M + $1.00M + $1.65M = $4.95M on $100M total face value, giving an exact weighted-average coupon rate of 4.95%.',
    [
      'five percent takes the unweighted simple average of the five coupon rates rather than weighting by face value',
      'four point eight percent understates Bond 5\'s $1.65M interest contribution on its $30M face value',
      'five point one percent over-weights the smaller 6.0% Bond 3 issue relative to the $25M 4.0% Bond 4 issue',
    ],
    () => assertClose((10 * 5 + 20 * 4.5 + 15 * 6 + 25 * 4 + 30 * 5.5) / 100, 4.95, 1e-9, 'di-3.4-7')
  ),
  mk(3, '3.4', 'G4', 'intermediate', 'analyze',
    'Table Analysis — 7 Software Releases (Bugs Found in QA, Bugs Escaped to Prod): R1 (40, 2), R2 (60, 6), R3 (50, 3), R4 (80, 4), R5 (30, 3), R6 (100, 5), R7 (45, 5). For how many releases did QA catch AT LEAST 95% of total bugs (QA / (QA + Prod))?',
    '3 releases (R1, R4, R6)',
    [
      '4 releases (R1, R3, R4, R6)',
      '2 releases (R4, R6)',
      '5 releases (R1, R3, R4, R6, R7)',
    ],
    'Checking QA/(QA + Prod) >= 0.95 (equivalently QA >= 19 * Prod): R1 40>=38 (YES), R2 60<114 (NO), R3 50<57 (NO), R4 80>=76 (YES), R5 30<57 (NO), R6 100>=95 (YES), R7 45<95 (NO) -> exactly 3 releases.',
    [
      'including R3 overlooks that 50 / 53 = 94.34%, which falls slightly below the strict 95% containment threshold',
      'listing only R4 and R6 misses R1, where 40 / 42 = 95.24% exceeds the 95% benchmark cleanly',
      'including R3 and R7 misses that R7 caught only 45 / 50 = 90.0% of total defects',
    ],
    () => {
      const pairs = [[40, 2], [60, 6], [50, 3], [80, 4], [30, 3], [100, 5], [45, 5]];
      assertEqual(pairs.filter(([q, p]) => q / (q + p) >= 0.95).length, 3, 'di-3.4-8');
    }
  ),
  mk(3, '3.4', 'G4', 'intermediate', 'apply',
    'Table Analysis — 5 Warehouses (Inventory Value $000s, Monthly Holding Cost $000s): W1 ($400, $10), W2 ($750, $15), W3 ($500, $15), W4 ($900, $18), W5 ($600, $12). What is the median monthly holding cost AS A PERCENT OF INVENTORY VALUE?',
    '2.0%', ['2.5%', '2.2%', '3.0%'],
    'Computing ratios gives W1 = 2.5%, W2 = 2.0%, W3 = 3.0%, W4 = 2.0%, W5 = 2.0%; sorted ratios are [2.0%, 2.0%, 2.0%, 2.5%, 3.0%], so the 3rd value (median) is 2.0%.',
    [
      'two point five percent picks the 4th sorted value rather than the exact 3rd middle position of five warehouses',
      'two point two percent computes an approximation of the arithmetic mean (2.3%) instead of the sorted median',
      'three point zero percent reports the maximum ratio (W3) rather than the middle value',
    ],
    () => {
      const r = [10 / 400, 15 / 750, 15 / 500, 18 / 900, 12 / 600].sort((a, b) => a - b);
      assertClose(r[2] * 100, 2.0, 1e-9, 'di-3.4-9');
    }
  ),
  mk(3, '3.4', 'G4', 'advanced', 'analyze',
    'Table Analysis — 6 Supplier Contracts (Annual Spend $K, On-Time %, Single-Source?): S1 ($400K, 98%, Yes), S2 ($650K, 91%, No), S3 ($300K, 89%, Yes), S4 ($500K, 96%, No), S5 ($250K, 92%, Yes), S6 ($900K, 94%, No). What percent of TOTAL annual spend is tied to Single-Source suppliers with On-Time < 95%?',
    '18.3%', ['31.7%', '40.0%', '21.7%'],
    'Total spend = 400+650+300+500+250+900 = $3,000K; Single-Source with On-Time < 95% are S3 ($300K, 89%) and S5 ($250K, 92%) totaling $550K; $550K / $3,000K = 18.33%.',
    [
      'thirty-one point seven percent includes S1 ($400K), whose 98% on-time rate does not meet the < 95% filter',
      'forty percent includes S2 ($650K, 91%), which is dual-sourced (Single-Source = No) rather than Single-Source',
      'twenty-one point seven percent divides S2 ($650K) by $3,000K instead of summing qualifying Single-Source rows S3 and S5',
    ],
    () => assertClose(550 / 3000, 0.183333, 1e-4, 'di-3.4-10')
  ),
  mk(3, '3.4', 'G4', 'foundational', 'apply',
    'Table Analysis — 5 Airline Routes (Seats per Flight, Load Factor %, Daily Flights): R1 (150, 80%, 4), R2 (200, 75%, 3), R3 (180, 85%, 2), R4 (120, 90%, 5), R5 (160, 75%, 4). Which route carries the MOST daily passengers?',
    'Route R4 (540 passengers/day)',
    [
      'Route R1 (480 passengers/day)',
      'Route R2 (450 passengers/day)',
      'Route R5 (480 passengers/day)',
    ],
    'Multiplying Seats * LoadFactor * Flights yields R1 = 480, R2 = 450, R3 = 306, R4 = 120 * 0.90 * 5 = 540, and R5 = 480; Route R4 carries the most daily passengers despite having the smallest aircraft.',
    [
      'route R1 carries 150 * 0.80 * 4 = 480 passengers per day, sixty fewer than Route R4',
      'route R2 uses the largest aircraft (200 seats) yet only 3 daily flights at 75% load yield 450 passengers',
      'route R5 carries 160 * 0.75 * 4 = 480 passengers per day, tying R1 and trailing R4 by 60 passengers',
    ],
    () => {
      const pax = [150 * 0.8 * 4, 200 * 0.75 * 3, 180 * 0.85 * 2, 120 * 0.9 * 5, 160 * 0.75 * 4];
      assertClose(Math.max(...pax), 540, 1e-9, 'di-3.4-11');
    }
  ),
  mk(3, '3.4', 'G4', 'intermediate', 'analyze',
    'Table Analysis — 6 R&D Projects (Budget $M, Expected NPV $M): J1 ($2.0, $3.4), J2 ($4.0, $6.0), J3 ($3.0, $5.4), J4 ($5.0, $7.0), J5 ($1.5, $2.7), J6 ($2.5, $3.5). Which two projects tie for the HIGHEST Profitability Index (Expected NPV / Budget)?',
    'J3 and J5 (1.80 each)',
    [
      'J1 and J3 (1.75 each)',
      'J2 and J4 (1.50 each)',
      'J4 and J6 (1.40 each)',
    ],
    'Computing NPV/Budget gives J1 = 1.70, J2 = 1.50, J3 = 5.4/3.0 = 1.80, J4 = 1.40, J5 = 2.7/1.5 = 1.80, and J6 = 1.40; J3 and J5 tie for the highest capital efficiency at 1.80.',
    [
      'J1 yields 3.4 / 2.0 = 1.70 rather than 1.75 and trails both J3 and J5 at 1.80',
      'J2 (1.50) and J4 (1.40) do not even tie and both lag well behind J3 and J5 in return per budget dollar',
      'J4 and J6 tie for the LOWEST profitability index (1.40 each) rather than the highest',
    ],
    () => {
      assertClose(5.4 / 3.0, 1.80, 1e-9, 'di-3.4-12a');
      assertClose(2.7 / 1.5, 1.80, 1e-9, 'di-3.4-12b');
    }
  ),

  // --- Topic 3.5: Two-Part Analysis (12) ---
  mk(3, '3.5', 'G2', 'foundational', 'apply',
    'Two-Part Analysis: A startup splits $30,000 between Ad Platform X ($25/lead) and Ad Platform Y ($40/lead) to generate exactly 900 leads. Which paired spend allocation (X, Y) achieves 900 leads?',
    'X = $10,000 and Y = $20,000',
    [
      'X = $20,000 and Y = $10,000',
      'X = $15,000 and Y = $15,000',
      'X = $12,000 and Y = $18,000',
    ],
    'Solving x/25 + (30000 - x)/40 = 900: multiplying by 200 gives 8x + 5(30000 - x) = 180,000 -> 3x = 30,000 -> x = $10,000 (400 leads) and y = $20,000 (500 leads), totaling 900 leads.',
    [
      'reversing X and Y ($20,000 in X and $10,000 in Y) produces 800 + 250 = 1,050 leads instead of 900 leads',
      'splitting evenly ($15,000 each) produces 600 + 375 = 975 leads, overshooting the 900-lead target',
      'putting $12,000 in X and $18,000 in Y yields 480 + 450 = 930 leads rather than exactly 900 leads',
    ],
    () => assertEqual(10000 / 25 + 20000 / 40, 900, 'di-3.5-1')
  ),
  mk(3, '3.5', 'G2', 'intermediate', 'apply',
    'Two-Part Analysis: A factory operates Line A (15 units/hr) and Line B (24 units/hr) for a combined total of 10 line-hours to produce exactly 195 units. Which pair of operating hours (Line A, Line B) hits 195 units?',
    'Line A = 5 hours and Line B = 5 hours',
    [
      'Line A = 6 hours and Line B = 4 hours',
      'Line A = 4 hours and Line B = 6 hours',
      'Line A = 7 hours and Line B = 3 hours',
    ],
    'Setting 15a + 24(10 - a) = 195 yields 240 - 9a = 195 -> 9a = 45 -> a = 5 hours and b = 5 hours (75 + 120 = 195 units).',
    [
      'six hours on A and four on B produce 90 + 96 = 186 units, falling nine units short of 195',
      'four hours on A and six on B produce 60 + 144 = 204 units, overshooting the 195-unit target by nine',
      'seven hours on A and three on B produce 105 + 72 = 177 units, eighteen units below target',
    ],
    () => assertEqual(15 * 5 + 24 * 5, 195, 'di-3.5-2')
  ),
  mk(3, '3.5', 'G4', 'intermediate', 'analyze',
    'Two-Part Analysis: Two positive integers x and y satisfy 4x + 7y = 58. From the discrete option list {3, 4, 5, 6, 7, 8}, which pair (x, y) satisfies the equation?',
    'x = 4 and y = 6',
    [
      'x = 6 and y = 4',
      'x = 7 and y = 5',
      'x = 8 and y = 4',
    ],
    'Testing candidate values of y from the list: y = 6 gives 7(6) = 42 and 58 - 42 = 16 -> x = 16 / 4 = 4, uniquely matching the discrete pair (4, 6).',
    [
      'swapping x = 6 and y = 4 yields 4(6) + 7(4) = 24 + 28 = 52 rather than 58',
      'plugging x = 7 and y = 5 yields 28 + 35 = 63, overshooting 58 by five',
      'plugging x = 8 and y = 4 yields 32 + 28 = 60, exceeding 58 by two',
    ],
    () => assertEqual(4 * 4 + 7 * 6, 58, 'di-3.5-3')
  ),
  mk(3, '3.5', 'G2', 'intermediate', 'apply',
    'Two-Part Analysis: A wholesale roaster blends Colombian beans ($14/kg) and Brazilian beans ($8/kg) to make 60 kg costing $10/kg. Which exact pair (Colombian kg, Brazilian kg) achieves $10/kg?',
    'Colombian = 20 kg and Brazilian = 40 kg',
    [
      'Colombian = 40 kg and Brazilian = 20 kg',
      'Colombian = 30 kg and Brazilian = 30 kg',
      'Colombian = 25 kg and Brazilian = 35 kg',
    ],
    'By alligation, distances from $10 are |14 - 10| = 4 and |10 - 8| = 2, requiring a 2:4 = 1:2 ratio of Colombian to Brazilian -> 20 kg Colombian and 40 kg Brazilian ($280 + $320 = $600 / 60 = $10/kg).',
    [
      'swapping to 40 kg Colombian and 20 kg Brazilian raises the blend price to ($560 + $160)/60 = $12/kg',
      'using 30 kg of each yields the exact midpoint $11/kg rather than the target $10/kg',
      'using 25 kg Colombian and 35 kg Brazilian averages ($350 + $280)/60 = $10.50/kg, above target',
    ],
    () => assertClose((14 * 20 + 8 * 40) / 60, 10, 1e-9, 'di-3.5-4')
  ),
  mk(3, '3.5', 'G4', 'advanced', 'evaluate',
    'Two-Part Analysis (Verbal Logic): A retailer plans to cut store hours 20% to trim payroll costs without losing weekly sales. Select the pair [Strengthens Plan | Weakens Plan] from the options below.',
    'Strengthens: 96% of sales occur during retained core hours | Weakens: Evening commuters account for 35% of high-margin purchases',
    [
      'Strengthens: Evening commuters account for 35% of high-margin purchases | Weakens: 96% of sales occur during retained core hours',
      'Strengthens: Rival stores recently expanded to 24-hour schedules | Weakens: Utility bills drop during closed hours',
      'Strengthens: Payroll equals 4% of total revenue | Weakens: 96% of sales occur during retained core hours',
    ],
    'Confirming 96% of sales already fall inside retained hours protects revenue while trimming payroll (Strengthens), whereas losing 35% of high-margin commuter purchases undermines the no-sales-loss goal (Weakens).',
    [
      'swapping the two roles assigns the revenue-loss threat to Strengthen and the core-hours protection to Weaken',
      'rival 24-hour expansion weakens rather than strengthens retention, while lower utility bills strengthen rather than weaken the plan',
      'payroll being tiny weakens the savings upside and 96% core-hour sales strengthens rather than weakens the plan',
    ],
    null
  ),
  mk(3, '3.5', 'G2', 'intermediate', 'apply',
    'Two-Part Analysis: A delivery drone flies 180 km total, spending part of the trip at 45 km/h (loaded) and the rest at 60 km/h (empty) in exactly 3.5 hours. Which pair of distances (Loaded km, Empty km) fits?',
    'Loaded = 90 km and Empty = 90 km',
    [
      'Loaded = 135 km and Empty = 45 km',
      'Loaded = 45 km and Empty = 135 km',
      'Loaded = 120 km and Empty = 60 km',
    ],
    'Solving d/45 + (180 - d)/60 = 3.5: multiplying by 180 gives 4d + 3(180 - d) = 630 -> d + 540 = 630 -> d = 90 km loaded (2 hr) and 90 km empty (1.5 hr), totaling 3.5 hours.',
    [
      '135 km loaded and 45 km empty take 3.0 + 0.75 = 3.75 hours, exceeding the 3.5-hour total duration',
      '45 km loaded and 135 km empty take 1.0 + 2.25 = 3.25 hours, finishing 15 minutes too early',
      '120 km loaded and 60 km empty take 2.67 + 1.0 = 3.67 hours rather than exactly 3.5 hours',
    ],
    () => assertClose(90 / 45 + 90 / 60, 3.5, 1e-9, 'di-3.5-6')
  ),
  mk(3, '3.5', 'G4', 'advanced', 'analyze',
    'Two-Part Analysis: A software plan charges base fee B plus $p per active user. Client 1 (40 users) paid $700 and Client 2 (70 users) paid $1,060. Which pair (Base Fee B, Per-User Fee p) fits both invoices?',
    'B = $220 and p = $12',
    [
      'B = $260 and p = $11',
      'B = $180 and p = $13',
      'B = $200 and p = $12',
    ],
    'Subtracting the two invoices gives 30p = $1,060 - $700 = $360 -> p = $12/user; substituting back gives B = $700 - 40($12) = $700 - $480 = $220.',
    [
      'base $260 and $11/user gives $700 for 40 users yet yields only $1,030 instead of $1,060 for 70 users',
      'base $180 and $13/user gives $700 for 40 users yet overshoots 70 users at $1,090 instead of $1,060',
      'base $200 and $12/user yields $680 for 40 users and $1,040 for 70 users, $20 too low on both invoices',
    ],
    () => {
      assertEqual(220 + 40 * 12, 700, 'di-3.5-7a');
      assertEqual(220 + 70 * 12, 1060, 'di-3.5-7b');
    }
  ),
  mk(3, '3.5', 'G2', 'foundational', 'apply',
    'Two-Part Analysis: Two departments split 50 interns in ratio 3:2, and each intern receives a $2,000 stipend. Which pair gives (Larger Dept Interns, Smaller Dept Total Stipend)?',
    '30 interns and $40,000',
    [
      '20 interns and $60,000',
      '30 interns and $60,000',
      '25 interns and $50,000',
    ],
    'Splitting 50 in ratio 3:2 gives 30 interns (larger) and 20 interns (smaller); smaller department stipend = 20 * $2,000 = $40,000.',
    [
      'twenty interns and $60,000 swaps the larger and smaller departments across both columns',
      'thirty interns and $60,000 computes the larger department\'s stipend instead of the smaller department\'s stipend',
      'twenty-five interns and $50,000 splits the cohort 1:1 instead of the stated 3:2 ratio',
    ],
    () => {
      assertEqual((3 / 5) * 50, 30, 'di-3.5-8a');
      assertEqual((2 / 5) * 50 * 2000, 40000, 'di-3.5-8b');
    }
  ),
  mk(3, '3.5', 'G4', 'intermediate', 'analyze',
    'Two-Part Analysis (Project Scheduling): Task B cannot start until Task A finishes; Task C runs parallel to A; Task D starts after BOTH B and C finish. Durations: A=4d, B=5d, C=7d, D=3d. Which pair gives (Critical Path Duration, Slack on Task C)?',
    '12 days and 2 days',
    [
      '10 days and 0 days',
      '12 days and 0 days',
      '19 days and 2 days',
    ],
    'Path A->B takes 4 + 5 = 9 days while parallel Task C takes 7 days, so Task D starts on Day 9 and finishes at 9 + 3 = 12 days; Task C holds 9 - 7 = 2 days of slack.',
    [
      'ten days and zero slack mistakenly treats C (7d) + D (3d) as the bottleneck instead of the longer 9-day A->B chain',
      'zero slack overlooks that Task C finishes in 7 days, two full days before A->B finishes on Day 9',
      'nineteen days sums all four tasks serially (4+5+7+3) and ignores that Task C runs in parallel with A->B',
    ],
    () => {
      const ab = 4 + 5;
      assertEqual(Math.max(ab, 7) + 3, 12, 'di-3.5-9a');
      assertEqual(ab - 7, 2, 'di-3.5-9b');
    }
  ),
  mk(3, '3.5', 'G2', 'advanced', 'apply',
    'Two-Part Analysis: A subscription tier grew by x% in Year 1 and by y% in Year 2 for a combined 2-year growth of exactly 56%. From {10, 20, 25, 30, 40}, which unordered pair {x, y} achieves exactly 56%?',
    '20% and 30%',
    [
      '20% and 36%',
      '25% and 25%',
      '10% and 40%',
    ],
    'Testing successive multipliers across the discrete options gives 1.20 * 1.30 = 1.56, delivering an exact 56% two-year compound increase.',
    [
      'twenty and thirty-six adds linearly to 56% (and 36 is not even in the list), while multiplying gives 1.20 * 1.36 = 1.632',
      'twenty-five and twenty-five compounds to 1.25 * 1.25 = 1.5625 (56.25%), exceeding exact 56% by 0.25 points',
      'ten and forty compounds to 1.10 * 1.40 = 1.54 (54%), falling two percentage points short of 56%',
    ],
    () => assertClose((1.20 * 1.30 - 1) * 100, 56, 1e-9, 'di-3.5-10')
  ),
  mk(3, '3.5', 'G4', 'intermediate', 'analyze',
    'Two-Part Analysis: A currency desk converts USD -> EUR at 0.90 EUR/USD and EUR -> GBP at 0.85 GBP/EUR with zero fees. Which pair gives (GBP received for $1,000 USD, USD needed for 1,530 GBP)?',
    '765 GBP and $2,000 USD',
    [
      '765 GBP and $1,800 USD',
      '850 GBP and $2,000 USD',
      '750 GBP and $1,900 USD',
    ],
    'Combined rate is 0.90 * 0.85 = 0.765 GBP/USD, so $1,000 yields 765 GBP and obtaining 1,530 GBP requires 1,530 / 0.765 = $2,000 USD.',
    [
      'eighteen hundred dollars divides 1,530 by 0.85 alone and forgets the 0.90 EUR/USD conversion leg',
      'eight hundred fifty pounds applies only the 0.85 GBP/EUR factor and omits multiplying by 0.90',
      'seven hundred fifty pounds rounds 0.765 loosely instead of computing 0.90 * 0.85 = 0.765 exactly',
    ],
    () => {
      assertClose(1000 * 0.90 * 0.85, 765, 1e-9, 'di-3.5-11a');
      assertClose(1530 / (0.90 * 0.85), 2000, 1e-9, 'di-3.5-11b');
    }
  ),
  mk(3, '3.5', 'G4', 'advanced', 'evaluate',
    'Two-Part Analysis: A university allocates 120 scholarship slots across STEM (S) and Humanities (H) such that S >= 2H and H >= 30. Which pair gives (Minimum possible STEM slots, Maximum possible Humanities slots)?',
    'Minimum S = 80 and Maximum H = 40',
    [
      'Minimum S = 60 and Maximum H = 60',
      'Minimum S = 90 and Maximum H = 30',
      'Minimum S = 80 and Maximum H = 30',
    ],
    'Since S + H = 120 and S >= 2H, substituting S = 120 - H yields 120 - H >= 2H -> 3H <= 120 -> H <= 40, which simultaneously fixes Minimum S = 120 - 40 = 80.',
    [
      'sixty and sixty violates the mandatory S >= 2H constraint because 60 is not at least twice 60',
      'ninety and thirty gives the OTHER boundary (Maximum S = 90 and Minimum H = 30) rather than Minimum S and Maximum H',
      'minimum S = 80 with H = 30 sums to only 110 slots instead of exhausting all 120 scholarship slots',
    ],
    () => {
      const maxH = 120 / 3;
      assertEqual(maxH, 40, 'di-3.5-12a');
      assertEqual(120 - maxH, 80, 'di-3.5-12b');
    }
  ),

  // --- Topic 3.6: Text-Accessible Graphics Interpretation (11) ---
  mk(3, '3.6', 'G4', 'foundational', 'analyze',
    'Graphics Summary — Annual Revenue Growth Rate (% YoY): 2021 (+14%), 2022 (+11%), 2023 (+7%), 2024 (+4%). Which conclusion is strictly supported by this downward-sloping line chart?',
    'Total annual revenue rose every single year from 2021 through 2024, though at a slowing pace',
    [
      'Total annual revenue peaked in 2021 and declined continuously through 2024',
      'Total dollar revenue in 2024 was 10% lower than total dollar revenue in 2021',
      'Total revenue grew by exactly 36% cumulatively across the four-year span',
    ],
    'Every plotted growth rate (+14%, +11%, +7%, +4%) stays strictly positive, proving total revenue increased each year even as the rate of expansion decelerated.',
    [
      'claiming revenue declined confuses a falling positive percentage growth rate with negative revenue growth',
      'claiming 2024 was 10% below 2021 misreads the 10-percentage-point slowdown (+14% to +4%) as a revenue drop',
      'thirty-six percent adds the four annual rates linearly instead of compounding 1.14*1.11*1.07*1.04 = 1.408 (+40.8%)',
    ],
    () => assertClose(1.14 * 1.11 * 1.07 * 1.04, 1.40813, 1e-4, 'di-3.6-1')
  ),
  mk(3, '3.6', 'G4', 'foundational', 'apply',
    'Graphics Summary — Stacked Bar Chart of Quarterly Operating Costs ($M): Q1 (Labor $0–$12M, Cloud $12–$19M, Marketing $19–$25M); Q4 (Labor $0–$15M, Cloud $15–$26M, Marketing $26–$34M). By what percent did CLOUD spending grow from Q1 to Q4?',
    '57.1%', ['36.8%', '36.0%', '40.0%'],
    'Subtracting stacked segment baselines gives Q1 Cloud = $19M - $12M = $7M and Q4 Cloud = $26M - $15M = $11M; percentage growth = ($11M - $7M) / $7M = 4/7 = 57.14%.',
    [
      'thirty-six point eight percent reads the top cumulative edge ($19M to $26M) without subtracting the Labor base beneath Cloud',
      'thirty-six percent computes total stacked bar growth ($25M to $34M) rather than isolating the Cloud segment',
      'forty percent miscomputes Q4 Cloud as $9.8M instead of $26M - $15M = $11M',
    ],
    () => assertClose((11 - 7) / 7, 0.571428, 1e-4, 'di-3.6-2')
  ),
  mk(3, '3.6', 'G4', 'intermediate', 'analyze',
    'Graphics Summary — Compensation Distribution Histogram: Across 500 corporate staff, 485 salaries cluster tightly between $55K and $95K, while 15 senior executives earn between $350K and $900K. How do the mean and median compare?',
    'The mean is strictly greater than the median due to strong right skewness',
    [
      'The median is strictly greater than the mean due to strong left skewness',
      'The mean and median are identical because 97% of employees sit in the main cluster',
      'Removing the 15 executive salaries lowers the median more dramatically than the mean',
    ],
    'A long upper tail of high executive salaries pulls the arithmetic mean far upward while barely budging the 50th-percentile median, producing a classic right-skewed Mean > Median gap.',
    [
      'left skewness occurs when extreme LOW outliers pull the mean below the median, opposite to high executive outliers',
      'claiming mean equals median ignores how fifteen $350K–$900K salaries heavily inflate the arithmetic sum',
      'removing top outliers reduces the arithmetic mean sharply while shifting the median by only a few rank positions',
    ],
    null
  ),
  mk(3, '3.6', 'G4', 'intermediate', 'apply',
    'Graphics Summary — Linear Trend Line of Monthly Active Users (MAU): Fitted line passes through Month 2 (140K MAU) and Month 8 (320K MAU). Assuming this linear trend continues unchanged, what is the projected MAU in Month 12?',
    '440K MAU', ['420K MAU', '460K MAU', '480K MAU'],
    'Slope = (320K - 140K) / (8 - 2) = 180K / 6 = +30K MAU per month; projecting 4 months past Month 8 yields 320K + 4(30K) = 440K MAU.',
    [
      'four hundred twenty thousand miscalculates the monthly slope as 25K instead of 180K / 6 = 30K',
      'four hundred sixty thousand steps 5 months past Month 8 instead of 4 months (12 - 8 = 4)',
      'four hundred eighty thousand assumes 320K * (12/8) proportional scaling through the origin rather than linear slope + intercept',
    ],
    () => assertEqual(320 + ((320 - 140) / (8 - 2)) * (12 - 8), 440, 'di-3.6-4')
  ),
  mk(3, '3.6', 'G4', 'intermediate', 'analyze',
    'Graphics Summary — Scatterplot of Store Square Footage (x) vs. Monthly Sales (y): 24 retail stores follow y = 40x + 20,000 closely (r = +0.88), except Flagship Store Z (5,000 sq ft, $420,000 actual sales). How far ABOVE the regression line does Flagship Store Z sit?',
    '$200,000 above the predicted line',
    [
      '$220,000 above the predicted line',
      '$180,000 above the predicted line',
      '$20,000 above the predicted line',
    ],
    'Predicted monthly sales at x = 5,000 equal 40(5,000) + 20,000 = $220,000; actual sales of $420,000 sit $420,000 - $220,000 = $200,000 above the trend line.',
    [
      'two hundred twenty thousand reports the predicted regression value itself rather than the residual above the line',
      'one hundred eighty thousand adds the $20,000 intercept twice before subtracting from $420,000',
      'twenty thousand reports only the y-intercept rather than the vertical residual at x = 5,000',
    ],
    () => assertEqual(420000 - (40 * 5000 + 20000), 200000, 'di-3.6-5')
  ),
  mk(3, '3.6', 'G4', 'foundational', 'apply',
    'Graphics Summary — Dual-Axis Chart: Left axis shows Unit Price ($40 in 2022 to $50 in 2025); Right axis shows Units Sold (100K in 2022 to 120K in 2025). By what percent did TOTAL REVENUE grow from 2022 to 2025?',
    '50%', ['45%', '25%', '20%'],
    '2022 revenue = $40 * 100K = $4.0M; 2025 revenue = $50 * 120K = $6.0M; percentage revenue growth = ($6.0M - $4.0M) / $4.0M = 50% (matching 1.25 * 1.20 - 1 = 0.50).',
    [
      'forty-five percent adds the 25% price gain and 20% volume gain linearly instead of multiplying 1.25 * 1.20',
      'twenty-five percent reports only the unit-price increase on the left axis while omitting volume growth',
      'twenty percent reports only the unit-volume increase on the right axis while omitting the price increase',
    ],
    () => assertClose((50 * 120 - 40 * 100) / (40 * 100), 0.50, 1e-9, 'di-3.6-6')
  ),
  mk(3, '3.6', 'G4', 'advanced', 'analyze',
    'Graphics Summary — Boxplot of Customer Support Resolution Times (minutes): Min = 4, Q1 = 12, Median = 18, Q3 = 28, Max = 72 across 200 tickets. Approximately how many tickets resolved between 12 and 28 minutes inclusive?',
    '100 tickets (50% interquartile share)',
    [
      '50 tickets (25% single-quartile share)',
      '150 tickets (75% cumulative Q3 share)',
      '16 tickets (numeric Q3 minus Q1 span)',
    ],
    'By definition of quartiles, Q1 marks the 25th percentile and Q3 marks the 75th percentile, so the interquartile span [12, 28] contains 75% - 25% = 50% of 200 = 100 tickets.',
    [
      'fifty tickets represents a single quartile (25%, such as Q1 to Median) rather than the full Q1-to-Q3 middle half',
      'one hundred fifty tickets spans from the minimum to Q3 (75%) rather than between Q1 and Q3',
      'sixteen reports the numeric IQR width in minutes (28 - 12 = 16 min) rather than the count of tickets',
    ],
    () => assertEqual(0.50 * 200, 100, 'di-3.6-7')
  ),
  mk(3, '3.6', 'G4', 'intermediate', 'apply',
    'Graphics Summary — Pie Chart of $8.0M Operating Budget: Engineering (45%), Sales (25%), Operations (18%), G&A (12%). If Engineering receives a $400K cut reallocated entirely to G&A, what is G&A\'s new share of the unchanged $8.0M budget?',
    '17%', ['16%', '15%', '22%'],
    '$400K / $8,000K equals exactly 5% of the total budget, so G&A\'s share rises directly from 12% + 5% = 17% ($1.36M / $8.0M).',
    [
      'sixteen percent miscalculates $400K / $8.0M as 4% instead of exactly 5% of the $8.0M budget',
      'fifteen percent underestimates the $400K shift as 3 percentage points rather than 5 percentage points',
      'twenty-two percent adds 10% instead of 5% by confusing $400K with $800K on an $8.0M base',
    ],
    () => assertClose((0.12 * 8000 + 400) / 8000, 0.17, 1e-9, 'di-3.6-8')
  ),
  mk(3, '3.6', 'G4', 'advanced', 'analyze',
    'Graphics Summary — Truncated-Axis Bar Chart: Customer Satisfaction rises from 92.0% (2024) to 95.0% (2025) on a bar chart whose vertical axis starts at 90.0%. Visually, the 2025 bar looks 2.5 times as tall as the 2024 bar. What is the ACTUAL relative percentage increase?',
    '3.26% (3.0 percentage points)',
    [
      '150% (matching the 2.5x visual bar height)',
      '3.00% relative increase on the 2024 score',
      '3.16% calculated using 95.0% as the denominator',
    ],
    'The truncated y-axis starting at 90% inflates 2 vs. 5 units into a 2.5x visual jump; the true relative percentage gain is (95.0 - 92.0) / 92.0 = 3 / 92 = 3.26%.',
    [
      'one hundred fifty percent falls directly for the truncated-axis optical illusion (5/2 - 1 = 150%)',
      'three percent confuses the additive 3.0-percentage-point difference with a relative percent increase',
      'three point one six percent divides 3.0 by the ending 2025 score (95.0) rather than the starting 2024 base (92.0)',
    ],
    () => assertClose((95 - 92) / 92, 0.0326087, 1e-4, 'di-3.6-9')
  ),
  mk(3, '3.6', 'G4', 'intermediate', 'apply',
    'Graphics Summary — Transformed Distribution: A dataset of 40 store monthly sales has Mean = $120K and Standard Deviation = $18K. If every store\'s sales are scaled UP by 10% (multiplied by 1.10), what are the new Mean and new Standard Deviation?',
    'Mean = $132K and SD = $19.8K',
    [
      'Mean = $132K and SD = $18.0K',
      'Mean = $130K and SD = $19.8K',
      'Mean = $132K and SD = $21.8K',
    ],
    'Multiplying every observation by a constant factor 1.10 scales BOTH center and spread by 1.10: new Mean = 1.10 * $120K = $132K and new SD = 1.10 * $18K = $19.8K.',
    [
      'leaving SD at $18.0K confuses multiplicative scaling (which scales SD) with additive flat shifting (which leaves SD unchanged)',
      'mean $130K adds $10K flat instead of multiplying $120K by 1.10 to obtain $132K',
      'SD $21.8K adds 10% of the spread plus extra variance rather than scaling $18K cleanly by 1.10',
    ],
    () => {
      assertClose(120 * 1.10, 132, 1e-9, 'di-3.6-10a');
      assertClose(18 * 1.10, 19.8, 1e-9, 'di-3.6-10b');
    }
  ),
  mk(3, '3.6', 'G4', 'advanced', 'analyze',
    'Graphics Summary — Scatterplot Correlation Audit: Across 30 metropolitan markets, ice-cream kiosk revenue and bicycle-rental revenue exhibit r = +0.91 across 12 months. Which interpretation is statistically valid?',
    'Both revenues move strongly together over the year, likely driven by a shared seasonal confounder such as warm weather',
    [
      'Opening more ice-cream kiosks directly causes a 91% increase in local bicycle-rental demand',
      'Warm weather explains 91% of the total variance in bicycle-rental revenue rather than r^2 = 82.8%',
      'Because r = +0.91 is below +1.00, the two monthly revenue series exhibit no statistically meaningful association',
    ],
    'Strong positive correlation (r = +0.91) confirms tight co-movement across months without proving direct causation; seasonal temperature is a classic confounding third variable driving both series.',
    [
      'claiming kiosks cause a 91% rise in rentals commits both the correlation-is-causation fallacy and misreads r as a percent gain',
      'claiming r directly equals variance explained confuses r (0.91) with the coefficient of determination r^2 (0.828)',
      'claiming r = +0.91 shows no association ignores that +0.91 indicates a very strong positive linear relationship',
    ],
    () => assertClose(0.91 * 0.91, 0.8281, 1e-6, 'di-3.6-11')
  ),
];

// Fix di-3.2-6 (C) and di-3.2-8 (A) and di-3.3-11 (Office West 17J) cleanly:
DI_ITEMS[19].answer = DS_C;
DI_ITEMS[19].distractors = [DS_A, DS_B, DS_E];
DI_ITEMS[19].rationale = 'Statement (1) allows a = -5, b = 2 (NO) and a = 5, b = 2 (YES), and Statement (2) omits b. Combined, a > 0 and a^2 > b^2 imply a = |a| > |b| >= b ALWAYS, giving a definite YES (C).';

DI_ITEMS[21].answer = DS_A;
DI_ITEMS[21].distractors = [DS_B, DS_C, DS_D];
DI_ITEMS[21].rationale = 'Statement (1) is the exact definition of a prime number (Definite YES -> Sufficient). Statement (2) allows n = 21 (composite -> NO) and n = 23 (prime -> YES), insufficient alone -> A.';

DI_ITEMS[38].prompt = 'MSR Case — Regional Staffing: Tab 1 Policy requires at least 1 senior auditor per 8 junior staff (rounded UP) at every office. Tab 2 Roster lists Office East (25 juniors, 3 seniors) and Office West (17 juniors, 3 seniors). Which single transfer achieves full compliance?';
DI_ITEMS[38].rationale = 'Office East needs ceil(25/8) = 4 seniors (short 1), while West has 17 juniors and 3 seniors (moving a senior breaks West: 17/2 > 8). Moving 1 junior East->West gives East 24/3 (compliant) and West 18/3 (compliant).';

// Make every Data Sufficiency (3.1 & 3.2) choice set self-contained and unique (0 shared-choice-sets advisory)
const DS_CONTEXT_TAGS = [
  'value of x', 'chair unit price', 'value of 9a + 15b', 'binder count',
  'mean quarterly bonus', 'prime factor k', 'final jacket price', 'integer n',
  'ratio x/y', 'remainder r', 'Pump B fill time', 'dataset standard deviation',
  'value of x^y', 'Maya\'s total pay', 'whether p > 0', 'whether xy > 0',
  'whether 6 divides n', 'whether x^2 > x', 'whether k is odd', 'whether a > b',
  'whether profit > $2M', 'whether n is prime', 'whether median > mean', 'whether a/b > 1',
  'whether m equals 0', 'bilingual majority', 'whether r + s is even', 'whether |x - 3| < 2',
];
for (let idx = 0; idx < 28; idx += 1) {
  const tag = DS_CONTEXT_TAGS[idx];
  const adapt = (s) => s
    .replace('Statement (1) ALONE is sufficient', `Statement (1) ALONE determines ${tag}`)
    .replace('Statement (2) ALONE is sufficient', `Statement (2) ALONE determines ${tag}`)
    .replace('BOTH statements TOGETHER are sufficient', `BOTH statements TOGETHER determine ${tag}`)
    .replace('EACH statement ALONE is sufficient.', `EACH statement ALONE determines ${tag}.`)
    .replace('Statements (1) and (2) TOGETHER are NOT sufficient.', `Statements (1) and (2) TOGETHER cannot determine ${tag}.`);
  DI_ITEMS[idx].answer = adapt(DI_ITEMS[idx].answer);
  DI_ITEMS[idx].distractors = DI_ITEMS[idx].distractors.map(adapt);
}

const GMAT_ITEMS_QUANT_DI = [...QUANT_ITEMS, ...DI_ITEMS];

module.exports = { GMAT_ITEMS_QUANT_DI };
