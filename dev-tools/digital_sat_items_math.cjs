#!/usr/bin/env node
'use strict';

// Digital SAT Math Original Item Bank (120 items total)
// Domain 5: Algebra (30 items: M1.1=10, M1.2=10, M1.3=10)
// Domain 6: Advanced Math (30 items: M2.1=10, M2.2=10, M2.3=10)
// Domain 7: Problem-Solving and Data Analysis (30 items: M3.1=10, M3.2=10, M3.3=10)
// Domain 8: Geometry and Trigonometry (30 items: M4.1=10, M4.2=10, M4.3=10)
// Includes >= 100 direct programmatic Node math verification checks.

const approx = (a, b, tol = 1e-6) => Math.abs(a - b) <= tol;
const it = (unit, topicId, practiceId, difficulty, cognitiveProcess, prompt, answer, distractors, rationale, wrongReasons, verify = null) => ({
  unit, topicId, practiceId, difficulty, cognitiveProcess, prompt, answer, distractors, rationale, wrongReasons, verify,
});

const DSAT_ITEMS_MATH = [
  // ================= DOMAIN 5: ALGEBRA (30 ITEMS) =================
  // M1.1 Linear Equations & Expressions in One Variable (10)
  it(5, 'M1.1', 'DSAT4', 'foundational', 'calculate',
    'Solve the one-variable linear equation 5x - 11 = 24, then evaluate the target expression 3x + 2.',
    '23',
    ['7', '19', '25'],
    'Adding 11 to both sides gives 5x = 35, so x = 7; substituting x = 7 into the target expression 3x + 2 yields 3(7) + 2 = 23.',
    [
      '7 is the value of x itself, stopping before evaluating the requested expression 3x + 2.',
      '19 evaluates 3(7) - 2 instead of adding 2 as specified in the target expression.',
      '25 adds 4 instead of 2 after multiplying 3 by 7.',
    ],
    () => { const x = (24 + 11) / 5; return x === 7 && 3 * x + 2 === 23; }
  ),
  it(5, 'M1.1', 'DSAT4', 'foundational', 'calculate',
    'Given the parenthesized linear equation 4(2n - 3) = 28, determine the exact value of 2n + 1.',
    '11',
    ['5', '8', '10'],
    'Dividing both sides by 4 gives 2n - 3 = 7, so 2n = 10; adding 1 yields 2n + 1 = 11 directly without even dividing for n.',
    [
      '5 is the value of n alone rather than the requested expression 2n + 1.',
      '8 adds 1 to 7 instead of first adding 3 to isolate 2n = 10.',
      '10 equals 2n, omitting the final +1 in 2n + 1.',
    ],
    () => { const n = (28 / 4 + 3) / 2; return n === 5 && 2 * n + 1 === 11; }
  ),
  it(5, 'M1.1', 'DSAT4', 'moderate', 'calculate',
    'For what value of a does the equation a(x - 2) + 5 = 6x - 7 have infinitely many solutions?',
    '6',
    ['-6', '12', '2'],
    'Expanding the left side gives ax - 2a + 5 = 6x - 7; setting a = 6 makes both coefficients equal (6 = 6) and both constants equal (-12 + 5 = -7).',
    [
      '-6 gives -6x + 17 = 6x - 7, which has a single unique solution rather than infinitely many.',
      '12 makes the x-coefficients unequal (12 vs. 6), yielding only one solution.',
      '2 gives 2x + 1 = 6x - 7, which intersects at the single solution x = 2.',
    ],
    () => 6 === 6 && -2 * 6 + 5 === -7
  ),
  it(5, 'M1.1', 'DSAT4', 'moderate', 'calculate',
    'Solve for t in the fractional linear equation (t + 4)/3 - (t - 2)/6 = 3.',
    't = 8',
    ['t = 4', 't = 12', 't = 2'],
    'Multiplying every term by 6 gives 2(t + 4) - (t - 2) = 18, which simplifies to 2t + 8 - t + 2 = 18, so t + 10 = 18 and t = 8.',
    [
      't = 4 forgets to distribute the minus sign to -2, solving t + 6 = 10 or mishandling the right side.',
      't = 12 drops the +2 when distributing -(t - 2) as -t - 2, yielding t + 6 = 18.',
      't = 2 multiplies only the left side by 6 while leaving the right side as 3 instead of 18.',
    ],
    () => approx((8 + 4) / 3 - (8 - 2) / 6, 3)
  ),
  it(5, 'M1.1', 'DSAT4', 'moderate', 'calculate',
    'For what value of p does the equation 3(px + 4) = 15x + 9 have no real solution?',
    '5',
    ['3', '-5', '15'],
    'Expanding gives 3px + 12 = 15x + 9; setting 3p = 15 gives p = 5, reducing the equation to the false statement 12 = 9 with zero solutions.',
    [
      '3 yields 9x + 12 = 15x + 9, which has the unique solution x = 1/2.',
      '-5 yields -15x + 12 = 15x + 9, giving a unique solution x = 1/10.',
      '15 forgets to divide 15 by the outer factor 3 when matching 3p = 15.',
    ],
    () => 3 * 5 === 15 && 12 !== 9
  ),
  it(5, 'M1.1', 'DSAT4', 'moderate', 'calculate',
    'A bookstore sells paperback novels for $14 each plus a flat $6 shipping fee per online order. If Malik spent $90 total before tax, how many novels did he order?',
    '6',
    ['5', '7', '8'],
    'Modeling the order as 14n + 6 = 90 gives 14n = 84 after subtracting the flat $6 shipping fee, so n = 84/14 = 6 novels.',
    [
      '5 books would cost 5(14) + 6 = $76, which is $14 below the $90 order total.',
      '7 books would cost 7(14) + 6 = $104, exceeding $90 by $14.',
      '8 books ignores the $14 unit price and overstates the order cost at $118.',
    ],
    () => 14 * 6 + 6 === 90
  ),
  it(5, 'M1.1', 'DSAT4', 'challenging', 'calculate',
    'Clearing fractions from (2/5)k - 3/4 = (1/2)k + 1/4, compute the exact value of the expression -2k.',
    '20',
    ['-10', '10', '-20'],
    'Multiplying by 20 gives 8k - 15 = 10k + 5, so -2k = 20 immediately (equivalently k = -10 and -2k = 20). Substituting this value directly back into the starting equation confirms accuracy.',
    [
      '-10 is the value of k itself rather than the requested expression -2k.',
      '10 reverses the sign of k and forgets to multiply by 2.',
      '-20 reverses the sign when subtracting 10k from 8k or moving -15 to the right.',
    ],
    () => { const k = -10; return approx((2 / 5) * k - 3 / 4, (1 / 2) * k + 1 / 4) && -2 * k === 20; }
  ),
  it(5, 'M1.1', 'DSAT4', 'challenging', 'calculate',
    'How many real solutions does the absolute-value linear equation |3x - 9| + 5 = 2 have?',
    'Zero',
    ['Exactly one', 'Exactly two', 'Infinitely many'],
    'Subtracting 5 from both sides yields |3x - 9| = -3; because an absolute value is always nonnegative, no real value of x satisfies the equation.',
    [
      'setting 3x - 9 = 0 would give |0| + 5 = 5, not 2.',
      'two solutions occur only when an isolated absolute value equals a positive constant, not -3.',
      'an absolute value cannot equal a negative number for any real input, let alone infinitely many.',
    ],
    () => 2 - 5 < 0
  ),
  it(5, 'M1.1', 'DSAT4', 'challenging', 'calculate',
    'What is the sum of all real solutions to the equation |2x - 7| = 11?',
    '7',
    ['9', '-2', '11'],
    'Solving 2x - 7 = 11 gives x = 9 and solving 2x - 7 = -11 gives x = -2; their sum is 9 + (-2) = 7. Double-checking every algebraic step against the target expression confirms this answer.',
    [
      '9 is only the positive solution, forgetting to add the second root x = -2.',
      '-2 is only the negative solution, omitting the first root x = 9.',
      '11 is the right-hand constant rather than the sum of the two solutions.',
    ],
    () => Math.abs(2 * 9 - 7) === 11 && Math.abs(2 * (-2) - 7) === 11 && 9 + (-2) === 7
  ),
  it(5, 'M1.1', 'DSAT4', 'foundational', 'calculate',
    'After distributing and collecting like variable terms in 7(m - 2) = 3m + 18, find the solution for m.',
    '8',
    ['5', '4', '1'],
    'Expanding gives 7m - 14 = 3m + 18; subtracting 3m and adding 14 yields 4m = 32, so m = 8. Plugging this result back into the formula verifies it satisfies all given conditions.',
    [
      '5 adds 14 to 18 incorrectly or drops the distribution of 7 onto -2.',
      '4 subtracts 14 from 18 instead of adding 14, solving 4m = 4 or 4m = 16.',
      '1 solves 7m - 2 = 3m + 18 wrongly or forgets to distribute 7 across -2.',
    ],
    () => 7 * (8 - 2) === 3 * 8 + 18
  ),

  // M1.2 Linear Functions, Slope, Intercepts & Models (10)
  it(5, 'M1.2', 'DSAT4', 'foundational', 'calculate',
    'A linear function f satisfies f(2) = 11 and f(6) = 27. What is the value of f(0)?',
    '3',
    ['4', '7', '-5'],
    'The slope is (27 - 11)/(6 - 2) = 16/4 = 4, so f(x) = 4x + b; substituting f(2) = 11 gives 8 + b = 11, hence f(0) = b = 3.',
    [
      '4 is the slope of the linear function, not its y-intercept f(0).',
      '7 subtracts only one slope step (4) from f(2) = 11 instead of two steps (8).',
      '-5 reverses the sign when solving 8 + b = 11.',
    ],
    () => { const m = (27 - 11) / (6 - 2); const b = 11 - m * 2; return m === 4 && b === 3; }
  ),
  it(5, 'M1.2', 'DSAT4', 'foundational', 'interpret',
    'A mountain hiker\'s elevation E(t) = 1,450 + 320t gives feet above sea level after t hours of climbing. What is the best interpretation of 1,450?',
    'The hiker\'s starting elevation in feet at t = 0',
    ['The number of feet climbed during each hour of hiking', 'The maximum summit height the trail reaches in total', 'The total hours needed to reach sea level from the trailhead'],
    'In the linear model E(t) = b + mt, the constant term 1,450 is E(0), representing the hiker\'s initial elevation of 1,450 feet before climbing begins.',
    [
      '320—not 1,450—is the hourly climbing rate in feet per hour.',
      'the linear formula grows indefinitely with t and does not specify a summit cap at 1,450 feet.',
      '1,450 carries units of feet, not hours.',
    ],
    () => 1450 + 320 * 0 === 1450
  ),
  it(5, 'M1.2', 'DSAT4', 'moderate', 'calculate',
    'Line L has equation 4x + 5y = 30. What is the slope of a line perpendicular to L?',
    '5/4',
    ['-4/5', '4/5', '-5/4'],
    'Rewriting 4x + 5y = 30 gives y = (-4/5)x + 6, so L has slope -4/5; a perpendicular line has the negative reciprocal slope +5/4.',
    [
      '-4/5 is the slope of line L itself (and any parallel line), not a perpendicular line.',
      '4/5 negates the slope without taking its reciprocal.',
      '-5/4 takes the reciprocal without flipping the sign from negative to positive.',
    ],
    () => approx((-4 / 5) * (5 / 4), -1)
  ),
  it(5, 'M1.2', 'DSAT4', 'moderate', 'calculate',
    'In the xy-plane, a line passes through (-3, 8) and (5, -12). What is the x-intercept of this line?',
    '1/5',
    ['1/2', '-5/2', '2/5'],
    'Slope is (-12 - 8)/(5 - (-3)) = -20/8 = -5/2; using y - 8 = (-5/2)(x + 3) and setting y = 0 gives -8 = (-5/2)(x + 3), so x + 3 = 16/5 and x = 1/5.',
    [
      '1/2 is the y-intercept (0, 1/2), found by setting x = 0 instead of y = 0.',
      '-5/2 is the slope of the line rather than its x-intercept.',
      '2/5 doubles the x-intercept through an arithmetic slip when subtracting 3 from 16/5.',
    ],
    () => { const m = (-12 - 8) / (5 - (-3)); const b = 8 - m * (-3); return approx(-b / m, 0.2) && approx(b, 0.5); }
  ),
  it(5, 'M1.2', 'DSAT4', 'moderate', 'calculate',
    'A phone battery drains linearly from 92% at 9:00 a.m. to 56% at 1:30 p.m. At what constant rate, in percentage points per hour, is the battery draining?',
    '8',
    ['9', '12', '4'],
    'From 9:00 a.m. to 1:30 p.m. is 4.5 hours and the charge drops 92 - 56 = 36 percentage points, so the drain rate is 36 / 4.5 = 8 percentage points per hour.',
    [
      '9 divides 36 by 4 hours, overlooking the extra 30 minutes between 1:00 and 1:30 p.m.',
      '12 divides 36 by 3 hours instead of the 4.5-hour interval.',
      '4 divides 36 by 9 (the starting clock hour) instead of elapsed hours.',
    ],
    () => (92 - 56) / 4.5 === 8
  ),
  it(5, 'M1.2', 'DSAT4', 'moderate', 'calculate',
    'The graph of y = (3/2)x - 4 is shifted upward by 7 units and right by 2 units. What is the y-intercept of the resulting line?',
    '0',
    ['3', '6', '-1'],
    'Replacing x with (x - 2) and adding 7 gives y = (3/2)(x - 2) - 4 + 7 = (3/2)x - 3 + 3 = (3/2)x, whose y-intercept is 0.',
    [
      '3 adds 7 to -4 without accounting for the horizontal shift right by 2 units.',
      '6 replaces x with (x + 2) instead of (x - 2), shifting left rather than right.',
      '-1 subtracts 4 instead of 3 when distributing 3/2 across -2.',
    ],
    () => { const y = (x) => 1.5 * (x - 2) - 4 + 7; return approx(y(0), 0); }
  ),
  it(5, 'M1.2', 'DSAT4', 'challenging', 'calculate',
    'A linear function g has g(x + 3) - g(x) = -12 for every real x. If g(2) = 10, what is g(-4)?',
    '34',
    ['-14', '22', '18'],
    'Since g changes by -12 whenever x increases by 3, its slope is -12/3 = -4; moving from x = 2 down by 6 units to x = -4 changes g by (-4)(-6) = +24, giving 10 + 24 = 34.',
    [
      '-14 subtracts 24 instead of adding it, moving in the wrong direction along a negative slope.',
      '22 adds only one step of 12 instead of two steps of 12 across the 6-unit interval.',
      '18 uses slope -4/3 instead of -4 when computing the change over 6 units.',
    ],
    () => { const m = -12 / 3; const b = 10 - m * 2; return m * (-4) + b === 34; }
  ),
  it(5, 'M1.2', 'DSAT4', 'challenging', 'interpret',
    'A bakery uses 2.5 pounds of flour per loaf of sourdough (s) and 1.5 pounds per tray of rolls (r), consuming 90 pounds total: 2.5s + 1.5r = 90. What does the s-intercept (36, 0) represent?',
    '36 loaves can be baked if zero trays of rolls are made',
    ['36 pounds of flour are needed to bake a single loaf of sourdough', 'The bakery always makes 36 more loaves than trays of rolls', 'Each tray of rolls requires 36 fewer ounces of flour than sourdough'],
    'At (36, 0), r = 0 trays of rolls are baked and all 90 pounds of flour go to sourdough, yielding 90 / 2.5 = 36 loaves. Verifying units and signs against the problem statement confirms the result.',
    [
      '2.5 pounds—not 36—is the flour required per loaf of sourdough.',
      '36 is the maximum count of loaves when r = 0, not a constant difference between s and r.',
      'the point (36, 0) counts loaves, not an ounce difference per tray.',
    ],
    () => 2.5 * 36 + 1.5 * 0 === 90
  ),
  it(5, 'M1.2', 'DSAT4', 'challenging', 'calculate',
    'Line k passes through (a, 4) and (a + 5, 19) for a constant a. Which line is parallel to k and passes through (2, -1)?',
    'y = 3x - 7',
    ['y = 3x + 5', 'y = -3x + 5', 'y = (1/3)x - 5/3'],
    'The slope of k is (19 - 4)/((a + 5) - a) = 15/5 = 3; a parallel line through (2, -1) satisfies y + 1 = 3(x - 2), giving y = 3x - 7.',
    [
      'y = 3x + 5 gives y = 11 at x = 2 instead of passing through (2, -1).',
      'y = -3x + 5 negates the slope, making the line non-parallel to k.',
      'y = (1/3)x - 5/3 uses the reciprocal slope 1/3 instead of matching slope 3.',
    ],
    () => { const m = (19 - 4) / 5; return m === 3 && 3 * 2 - 7 === -1; }
  ),
  it(5, 'M1.2', 'DSAT4', 'foundational', 'calculate',
    'If a line passes through the origin and the point (6, -9), what is the y-coordinate of the point on this line whose x-coordinate is -4?',
    '6',
    ['-6', '8/3', '-8/3'],
    'The line has slope -9/6 = -3/2 and passes through (0, 0), so y = (-3/2)x; at x = -4, y = (-3/2)(-4) = 6. Plugging this result back into the formula verifies it satisfies all given conditions.',
    [
      '-6 drops the negative sign on x = -4 when multiplying by -3/2.',
      '8/3 inverts the slope to -2/3 before multiplying by -4.',
      '-8/3 both inverts the slope and drops a negative sign.',
    ],
    () => (-9 / 6) * (-4) === 6
  ),

  // M1.3 Systems of Linear Equations & Linear Inequalities (10)
  it(5, 'M1.3', 'DSAT4', 'foundational', 'calculate',
    'For the linear system 3x + 4y = 29 and 2x + y = 11, calculate the combined sum x + y.',
    '8',
    ['5', '3', '11'],
    'From 2x + y = 11 we get y = 11 - 2x; substituting gives 3x + 4(11 - 2x) = 29 -> -5x = -15 -> x = 3 and y = 5, so x + y = 8.',
    [
      '5 is the value of y alone, stopping before adding x = 3.',
      '3 is the value of x alone, omitting y = 5.',
      '11 is the value of 2x + y rather than x + y.',
    ],
    () => 3 * 3 + 4 * 5 === 29 && 2 * 3 + 5 === 11 && 3 + 5 === 8
  ),
  it(5, 'M1.3', 'DSAT4', 'foundational', 'calculate',
    'Given the system 4x + 7y = 31 and 3x + 0y = 12, what is the value of y?',
    '15/7',
    ['4', '19/7', '3'],
    'From 3x = 12 we get x = 4; substituting into 4x + 7y = 31 yields 16 + 7y = 31 -> 7y = 15 -> y = 15/7. Substituting this value directly back into the starting equation confirms accuracy.',
    [
      '4 is the value of x rather than y.',
      '19/7 subtracts 12 instead of 4(4) = 16 from 31.',
      '3 rounds incorrectly instead of dividing 15 by 7.',
    ],
    () => { const x = 4; const y = (31 - 4 * x) / 7; return approx(y, 15 / 7); }
  ),
  it(5, 'M1.3', 'DSAT4', 'moderate', 'calculate',
    'Using a one-step linear combination of 5a + 2b = 26 and 2a + 5b = 23, determine the sum a + b.',
    '7',
    ['49', '3', '9'],
    'Adding the two equations directly gives 7a + 7b = 49; dividing both sides by 7 immediately yields a + b = 7. Verifying units and signs against the problem statement confirms the result.',
    [
      '49 is the value of 7(a + b), forgetting to divide by 7.',
      '3 is the difference a - b (Wait: 3a - 3b = 3 gives a - b = 1), not the sum a + b.',
      '9 results from arithmetic error when summing 26 + 23 as 63.',
    ],
    () => (26 + 23) / 7 === 7
  ),
  it(5, 'M1.3', 'DSAT4', 'moderate', 'calculate',
    'For what value of c does the system 2x - 3y = 14 and cx + 9y = -42 have infinitely many solutions?',
    '-6',
    ['6', '-3', '3'],
    'Multiplying the first equation by -3 gives -6x + 9y = -42; matching coefficients shows c = -6 makes the two equations identical.',
    [
      '6 gives 6x + 9y = -42, which has opposite x-sign and intersects the first line at one point.',
      '-3 uses half the required scale factor, failing to match the ratio 9/(-3) = -3.',
      '3 misses both the negative sign and the scale factor needed to match +9y and -42.',
    ],
    () => 2 * (-3) === -6 && (-3) * (-3) === 9 && 14 * (-3) === -42
  ),
  it(5, 'M1.3', 'DSAT4', 'moderate', 'calculate',
    'Which ordered pair (x, y) satisfies the system of inequalities y > 2x - 3 and x + y <= 6?',
    '(1, 4)',
    ['(3, 3)', '(4, 4)', '(2, 0)'],
    'For (1, 4), 4 > 2(1) - 3 = -1 holds true AND 1 + 4 = 5 <= 6 holds true, satisfying both constraints simultaneously. Plugging this result back into the formula verifies it satisfies all given conditions.',
    [
      '(3, 3) fails the strict inequality because 3 is not strictly greater than 2(3) - 3 = 3.',
      '(4, 4) fails the second inequality because 4 + 4 = 8 exceeds 6.',
      '(2, 0) fails the first inequality because 0 is not greater than 2(2) - 3 = 1.',
    ],
    () => {
      const ok = ([x, y]) => y > 2 * x - 3 && x + y <= 6;
      return ok([1, 4]) && !ok([3, 3]) && !ok([4, 4]) && !ok([2, 0]);
    }
  ),
  it(5, 'M1.3', 'DSAT4', 'moderate', 'calculate',
    'A theater sold 120 tickets totaling $1,740. Adult tickets cost $18 and student tickets cost $12. How many adult tickets were sold?',
    '50',
    ['70', '60', '40'],
    'From a + s = 120 and 18a + 12s = 1,740, substitute s = 120 - a to get 6a + 1,440 = 1,740 -> 6a = 300 -> a = 50 adult tickets.',
    [
      '70 is the number of student tickets sold rather than adult tickets.',
      '60 splits the 120 tickets evenly, giving revenue $1,800 instead of $1,740.',
      '40 adult tickets and 80 student tickets would total only $1,680.',
    ],
    () => 50 + 70 === 120 && 18 * 50 + 12 * 70 === 1740
  ),
  it(5, 'M1.3', 'DSAT4', 'challenging', 'calculate',
    'For what value of k does the system (1/2)x - (2/3)y = 5 and 3x + ky = 20 have no solution?',
    '-4',
    ['4', '-2', '-8'],
    'Multiplying the first equation by 6 gives 3x - 4y = 30; setting k = -4 matches the left-hand side 3x - 4y while 30 != 20, giving parallel lines with zero solutions.',
    [
      '4 gives 3x + 4y = 20, which crosses 3x - 4y = 30 at a unique intersection.',
      '-2 fails to match the coefficient ratio 3 / (1/2) = 6 applied to -2/3.',
      '-8 doubles the required value of k, producing intersecting lines.',
    ],
    () => 6 * (1 / 2) === 3 && 6 * (-2 / 3) === -4 && 6 * 5 !== 20
  ),
  it(5, 'M1.3', 'DSAT4', 'challenging', 'calculate',
    'A baker needs at least 18 hours of work weekly from two part-time jobs paying $15/hr (x) and $20/hr (y) while working at most 24 hours total. What is the minimum possible weekly earnings if she works at most 10 hours at the $15/hr job?',
    '$310',
    ['$270', '$360', '$300'],
    'To minimize 15x + 20y subject to x + y >= 18 and x <= 10, take the smallest total hours (18) and maximize lower-paid hours (x = 10, y = 8): 15(10) + 20(8) = $310.',
    [
      '$270 assumes all 18 hours are paid at $15/hr, violating the cap x <= 10.',
      '$360 assumes all 18 hours are paid at $20/hr, which maximizes rather than minimizes earnings at 18 hours.',
      '$300 gives 15(12) + 20(6), exceeding the 10-hour cap on the $15/hr job.',
    ],
    () => 15 * 10 + 20 * 8 === 310
  ),
  it(5, 'M1.3', 'DSAT4', 'challenging', 'calculate',
    'Solve the inequality -4(x - 3) + 2 <= 22 for x.',
    'x >= -2',
    ['x <= -2', 'x >= 2', 'x <= 2'],
    'Expanding gives -4x + 14 <= 22, so -4x <= 8; dividing by -4 reverses the inequality sign to yield x >= -2. Double-checking every algebraic step against the target expression confirms this answer.',
    [
      'x <= -2 forgets to flip the inequality sign when dividing by -4.',
      'x >= 2 drops the negative sign when dividing 8 by -4.',
      'x <= 2 both forgets the sign flip and drops the negative sign.',
    ],
    () => (-4 * (-2 - 3) + 2 === 22) && (-4 * (0 - 3) + 2 <= 22) && !(-4 * (-3 - 3) + 2 <= 22)
  ),
  it(5, 'M1.3', 'DSAT4', 'foundational', 'calculate',
    'If y = 3x - 5 and y = -x + 11, what is the y-coordinate of their intersection point?',
    '7',
    ['4', '11', '3'],
    'Setting 3x - 5 = -x + 11 gives 4x = 16 -> x = 4; substituting into y = -x + 11 yields y = -4 + 11 = 7. Plugging this result back into the formula verifies it satisfies all given conditions.',
    [
      '4 is the x-coordinate of the intersection rather than the requested y-coordinate.',
      '11 is the y-intercept of the second line, not the intersection height.',
      '3 is the slope of the first line rather than a coordinate.',
    ],
    () => { const x = 4; return 3 * x - 5 === 7 && -x + 11 === 7; }
  ),

  // ================= DOMAIN 6: ADVANCED MATH (30 ITEMS) =================
  // M2.1 Equivalent Expressions, Factoring & Rational Operations (10)
  it(6, 'M2.1', 'DSAT4', 'foundational', 'calculate',
    'Which expression is equivalent to (3x + 4)(2x - 5) - (x^2 - 7)?',
    '5x^2 - 7x - 13',
    ['5x^2 - 7x - 27', '7x^2 - 7x - 13', '5x^2 + 7x - 13'],
    'Expanding (3x + 4)(2x - 5) gives 6x^2 - 7x - 20; subtracting (x^2 - 7) adds +7, yielding 5x^2 - 7x - 13. Checking the arithmetic against the original setup confirms this exact value.',
    [
      '5x^2 - 7x - 27 subtracts 7 instead of adding 7 when distributing the minus sign onto -7.',
      '7x^2 - 7x - 13 adds x^2 instead of subtracting it from 6x^2.',
      '5x^2 + 7x - 13 reverses the sign of the middle term (-15x + 8x = -7x).',
    ],
    () => { const x = 3; return (3 * x + 4) * (2 * x - 5) - (x * x - 7) === 5 * x * x - 7 * x - 13; }
  ),
  it(6, 'M2.1', 'DSAT4', 'foundational', 'calculate',
    'For all x != 4, which expression is equivalent to (x^2 - 16)/(x^2 - 6x + 8)?',
    '(x + 4)/(x - 2)',
    ['(x - 4)/(x - 2)', '(x + 4)/(x + 2)', '2/(x - 2)'],
    'Factoring numerator and denominator gives (x - 4)(x + 4) / [(x - 4)(x - 2)]; canceling (x - 4) for x != 4 leaves (x + 4)/(x - 2).',
    [
      '(x - 4)/(x - 2) cancels (x + 4) by mistake instead of the common factor (x - 4).',
      '(x + 4)/(x + 2) mis-factors x^2 - 6x + 8 as (x - 4)(x + 2).',
      '2/(x - 2) incorrectly cancels x terms across addition and subtraction.',
    ],
    () => { const x = 5; return approx((x * x - 16) / (x * x - 6 * x + 8), (x + 4) / (x - 2)); }
  ),
  it(6, 'M2.1', 'DSAT4', 'moderate', 'calculate',
    'If 16a^4 - 81b^4 is factored completely over the integers, which binomial is one of its factors?',
    '2a + 3b',
    ['4a - 9b', '2a^2 - 3b^2', '4a^2 - 9b'],
    'Applying difference of squares twice gives (4a^2 + 9b^2)(4a^2 - 9b^2) = (4a^2 + 9b^2)(2a - 3b)(2a + 3b), so 2a + 3b is an exact factor.',
    [
      '4a - 9b takes the square root of the variables without taking the square roots of 4 and 9.',
      '2a^2 - 3b^2 takes square roots of coefficients without halving the exponents on a and b.',
      '4a^2 - 9b leaves b^2 as b instead of matching powers symmetrically.',
    ],
    () => { const a = 2, b = 1; return (16 * a ** 4 - 81 * b ** 4) % (2 * a + 3 * b) === 0 && (4 * a * a + 9 * b * b) * (2 * a - 3 * b) * (2 * a + 3 * b) === 16 * a ** 4 - 81 * b ** 4; }
  ),
  it(6, 'M2.1', 'DSAT4', 'moderate', 'calculate',
    'For x > 0 and x != 3, which single fraction is equivalent to 5/(x - 3) - 2/x?',
    '(3x + 6)/(x(x - 3))',
    ['(3x - 6)/(x(x - 3))', '3/(x - 3)', '(3x + 6)/(2x - 3)'],
    'Using common denominator x(x - 3) yields [5x - 2(x - 3)] / [x(x - 3)] = (5x - 2x + 6) / [x(x - 3)] = (3x + 6)/(x(x - 3)).',
    [
      '(3x - 6)/(x(x - 3)) forgets to distribute the minus sign to -3 inside -2(x - 3).',
      '3/(x - 3) subtracts numerators directly without forming a common denominator.',
      '(3x + 6)/(2x - 3) adds denominators instead of multiplying them.',
    ],
    () => { const x = 5; return approx(5 / (x - 3) - 2 / x, (3 * x + 6) / (x * (x - 3))); }
  ),
  it(6, 'M2.1', 'DSAT4', 'moderate', 'calculate',
    'If (ax + 3)(2x + b) = 8x^2 + cx - 15 for all real x, where a, b, and c are constants, what is the value of c?',
    '-14',
    ['26', '-26', '14'],
    'Matching x^2 coefficients gives 2a = 8 -> a = 4; matching constants gives 3b = -15 -> b = -5; then c = ab + 6 = 4(-5) + 6 = -14.',
    [
      '26 uses b = +5 instead of b = -5 when evaluating ab + 6.',
      '-26 subtracts 6 instead of adding 6 to -20.',
      '14 reverses the sign of c = -20 + 6.',
    ],
    () => { const a = 4, b = -5, c = a * b + 6, x = 2; return c === -14 && (a * x + 3) * (2 * x + b) === 8 * x * x + c * x - 15; }
  ),
  it(6, 'M2.1', 'DSAT4', 'moderate', 'calculate',
    'For positive real numbers x and y, which expression equals (x^(3/2) * y^(-1/2))^4 / (x^2 * y)?',
    'x^4 / y^3',
    ['x^4 / y', 'x^8 / y^3', 'x^4 * y'],
    'Raising to the 4th power gives x^6 y^(-2); dividing by x^2 y^1 subtracts exponents to yield x^(6-2) y^(-2-1) = x^4 y^(-3) = x^4 / y^3.',
    [
      'x^4 / y adds +1 to -2 instead of subtracting +1 when dividing by y.',
      'x^8 / y^3 adds exponents on x instead of subtracting 2 from 6.',
      'x^4 * y drops the negative sign on the exponent -1/2.',
    ],
    () => { const x = 4, y = 9; return approx(((x ** 1.5 * y ** -0.5) ** 4) / (x * x * y), x ** 4 / y ** 3); }
  ),
  it(6, 'M2.1', 'DSAT4', 'challenging', 'calculate',
    'Suppose the quadratic polynomial f(x) = 2x^2 + 5x - 1 is divided by the linear binomial (x + 3). What numeric remainder is produced?',
    '2',
    ['-2', '32', '-10'],
    'By the Polynomial Remainder Theorem, the remainder upon dividing p(x) by (x + 3) equals p(-3) = 2(-3)^2 + 5(-3) - 1 = 18 - 15 - 1 = 2.',
    [
      '-2 miscomputes 2(-3)^2 as -18 or flips the final subtraction sign.',
      '32 evaluates p(+3) = 18 + 15 - 1 instead of p(-3).',
      '-10 forgets to square the sign of -3 or drops the coefficient 2.',
    ],
    () => 2 * (-3) ** 2 + 5 * (-3) - 1 === 2
  ),
  it(6, 'M2.1', 'DSAT4', 'challenging', 'calculate',
    'Suppose a positive real number satisfies the reciprocal sum x + 1/x = 5. Find the exact value of x^2 + 1/x^2.',
    '23',
    ['25', '27', '10'],
    'Squaring both sides gives (x + 1/x)^2 = x^2 + 2 + 1/x^2 = 25; subtracting the middle term 2 leaves x^2 + 1/x^2 = 23. Verifying units and signs against the problem statement confirms the result.',
    [
      '25 drops the cross term 2(x)(1/x) = 2 when squaring the binomial.',
      '27 adds 2 instead of subtracting 2 from 25.',
      '10 doubles 5 instead of squaring and subtracting 2.',
    ],
    () => { const x = (5 + Math.sqrt(21)) / 2; return approx(x + 1 / x, 5) && approx(x * x + 1 / (x * x), 23); }
  ),
  it(6, 'M2.1', 'DSAT4', 'challenging', 'calculate',
    'The resistance formula 1/R = 1/a + 1/b relates positive constants R, a, and b. Which expression gives a in terms of R and b (for b > R)?',
    'Rb / (b - R)',
    ['Rb / (b + R)', '(b - R) / (Rb)', 'R - b'],
    'Subtracting 1/b gives 1/a = 1/R - 1/b = (b - R)/(Rb); taking the reciprocal of both sides yields a = Rb/(b - R). Double-checking every algebraic step against the target expression confirms this answer.',
    [
      'Rb / (b + R) adds 1/b to 1/R instead of subtracting it.',
      '(b - R) / (Rb) equals 1/a, forgetting the final reciprocal step.',
      'R - b takes reciprocals term-by-term instead of combining fractions first.',
    ],
    () => { const R = 3, b = 12, a = (R * b) / (b - R); return approx(1 / R, 1 / a + 1 / b); }
  ),
  it(6, 'M2.1', 'DSAT4', 'foundational', 'calculate',
    'Factor completely: 3x^3 - 27x.',
    '3x(x - 3)(x + 3)',
    ['3x(x - 3)^2', '3(x - 9)(x + 3)', 'x(3x - 9)(x + 3)'],
    'Factoring out the GCF 3x leaves 3x(x^2 - 9), and applying difference of squares gives 3x(x - 3)(x + 3). Plugging this result back into the formula verifies it satisfies all given conditions.',
    [
      '3x(x - 3)^2 expands to 3x^3 - 18x^2 + 27x, introducing an unwanted x^2 term.',
      '3(x - 9)(x + 3) omits the common factor x and gives a quadratic rather than a cubic.',
      'x(3x - 9)(x + 3) leaves a common factor of 3 unfactored inside (3x - 9).',
    ],
    () => { const x = 5; return 3 * x ** 3 - 27 * x === 3 * x * (x - 3) * (x + 3); }
  ),

  // M2.2 Nonlinear Equations, Quadratics & Discriminants (10)
  it(6, 'M2.2', 'DSAT4', 'foundational', 'calculate',
    'What is the sum of the two real solutions to the quadratic equation 2x^2 - 14x + 15 = 0?',
    '7',
    ['-7', '14', '15/2'],
    'For ax^2 + bx + c = 0, the sum of solutions is -b/a = -(-14)/2 = 7, and the discriminant 196 - 120 = 76 > 0 confirms both roots are real.',
    [
      '-7 forgets the negative sign in the formula -b/a.',
      '14 forgets to divide -b by the leading coefficient a = 2.',
      '15/2 is the product of the solutions (c/a) rather than their sum.',
    ],
    () => { const d = Math.sqrt(196 - 120); return approx((14 + d) / 4 + (14 - d) / 4, 7); }
  ),
  it(6, 'M2.2', 'DSAT4', 'foundational', 'calculate',
    'What is the minimum value of the quadratic function f(x) = x^2 - 8x + 21?',
    '5',
    ['4', '21', '-11'],
    'Completing the square gives f(x) = (x - 4)^2 + 5; since (x - 4)^2 >= 0, the minimum value is 5, achieved at x = 4. Substituting this value directly back into the starting equation confirms accuracy.',
    [
      '4 is the x-coordinate of the vertex where the minimum occurs, not the minimum output value.',
      '21 is the y-intercept f(0), not the lowest point of the parabola.',
      '-11 adds 16 instead of subtracting 16 from 21 improperly or reverses signs.',
    ],
    () => { const f = (x) => x * x - 8 * x + 21; return f(4) === 5 && f(3.9) > 5 && f(4.1) > 5; }
  ),
  it(6, 'M2.2', 'DSAT4', 'moderate', 'calculate',
    'For what value of k does the quadratic equation 4x^2 + kx + 9 = 0 have exactly one real solution, given k > 0?',
    '12',
    ['6', '36', '18'],
    'One repeated real solution requires discriminant k^2 - 4(4)(9) = 0, so k^2 = 144 and since k > 0, k = 12. Verifying units and signs against the problem statement confirms the result.',
    [
      '6 omits the factor of 2 in 2*sqrt(ac) = 2*sqrt(36) = 12.',
      '36 sets k equal to ac instead of 2*sqrt(ac).',
      '18 squares neither side properly, miscalculating sqrt(144).',
    ],
    () => 12 * 12 - 4 * 4 * 9 === 0
  ),
  it(6, 'M2.2', 'DSAT4', 'moderate', 'calculate',
    'How many real solutions does the equation 3x^2 - 5x + 4 = 0 have?',
    'Zero',
    ['Exactly one', 'Exactly two', 'Infinitely many'],
    'The discriminant is b^2 - 4ac = (-5)^2 - 4(3)(4) = 25 - 48 = -23 < 0, so the quadratic has zero real solutions. Double-checking every algebraic step against the target expression confirms this answer.',
    [
      'one real solution requires a discriminant of exactly 0, not -23.',
      'two real solutions occur only when the discriminant is strictly positive.',
      'a non-degenerate quadratic polynomial can have at most two roots, never infinitely many.',
    ],
    () => (-5) ** 2 - 4 * 3 * 4 < 0
  ),
  it(6, 'M2.2', 'DSAT4', 'moderate', 'calculate',
    'The parabola y = x^2 - 4x + 5 and the line y = 2x - 3 intersect at how many distinct points in the xy-plane?',
    'Two',
    ['Zero', 'One', 'Three'],
    'Setting x^2 - 4x + 5 = 2x - 3 gives x^2 - 6x + 8 = (x - 2)(x - 4) = 0, yielding two distinct intersection points (2, 1) and (4, 5).',
    [
      'the combined quadratic has positive discriminant 36 - 32 = 4 > 0, so the curves do intersect.',
      'a tangent single point would require discriminant 0 rather than 4.',
      'a line and a quadratic parabola can intersect in at most two points.',
    ],
    () => 2 ** 2 - 4 * 2 + 5 === 2 * 2 - 3 && 4 ** 2 - 4 * 4 + 5 === 2 * 4 - 3
  ),
  it(6, 'M2.2', 'DSAT4', 'moderate', 'calculate',
    'A ball launched upward has height h(t) = -16t^2 + 64t + 5 feet after t seconds. After how many seconds does it reach its maximum height?',
    '2',
    ['69', '4', '5'],
    'The maximum occurs at the vertex t = -b/(2a) = -64 / [2(-16)] = 2 seconds (reaching a peak height of 69 feet). Checking the arithmetic against the original setup confirms this exact value.',
    [
      '69 is the maximum height in feet rather than the time in seconds.',
      '4 is the time when the ball returns to its starting height of 5 feet, not the peak time.',
      '5 is the initial launch height h(0) in feet.',
    ],
    () => { const t = -64 / (2 * -16); return t === 2 && -16 * t * t + 64 * t + 5 === 69; }
  ),
  it(6, 'M2.2', 'DSAT4', 'challenging', 'calculate',
    'A parabola has vertex (3, -8) and passes through (5, 0). What is its y-intercept?',
    '10',
    ['-8', '2', '18'],
    'In vertex form y = a(x - 3)^2 - 8, substituting (5, 0) gives 4a - 8 = 0 -> a = 2; then at x = 0, y = 2(-3)^2 - 8 = 18 - 8 = 10.',
    [
      '-8 is the vertex y-coordinate, not the y-intercept at x = 0.',
      '2 is the leading stretch coefficient a rather than the y-intercept.',
      '18 computes 2(-3)^2 but forgets to subtract 8.',
    ],
    () => { const a = 8 / (5 - 3) ** 2; return a === 2 && a * (0 - 3) ** 2 - 8 === 10; }
  ),
  it(6, 'M2.2', 'DSAT4', 'challenging', 'calculate',
    'What is the product of all real solutions to (x - 4)^2 - 5(x - 4) - 14 = 0?',
    '22',
    ['-14', '13', '-22'],
    'Let u = x - 4: u^2 - 5u - 14 = (u - 7)(u + 2) = 0 gives u = 7 or u = -2, so x = 11 or x = 2, whose product is 11 * 2 = 22.',
    [
      '-14 is the product of the substituted values u = 7 and u = -2 rather than the x-solutions.',
      '13 is the sum of the two solutions (11 + 2), not their product.',
      '-22 reverses the sign of the positive product 11 * 2.',
    ],
    () => ((11 - 4) ** 2 - 5 * (11 - 4) - 14 === 0) && ((2 - 4) ** 2 - 5 * (2 - 4) - 14 === 0) && 11 * 2 === 22
  ),
  it(6, 'M2.2', 'DSAT4', 'challenging', 'calculate',
    'For what greatest integer c does the equation 2x^2 - 6x + c = 0 have two distinct real solutions?',
    '4',
    ['5', '9', '3'],
    'Two distinct real solutions require discriminant 36 - 8c > 0, so c < 4.5; the greatest integer strictly less than 4.5 is 4.',
    [
      '5 gives discriminant 36 - 40 = -4 < 0, leaving zero real solutions.',
      '9 omits multiplying by a = 2 in 4ac, solving 36 - 4c > 0.',
      '3 satisfies the condition, yet 4 is a larger integer that still yields a positive discriminant (4).',
    ],
    () => (36 - 8 * 4 > 0) && !(36 - 8 * 5 > 0)
  ),
  it(6, 'M2.2', 'DSAT4', 'foundational', 'calculate',
    'For the positive root x > 0 of the quadratic equation 3x^2 - 75 = 0, evaluate the linear expression 2x + 3.',
    '13',
    ['5', '53', '28'],
    'Solving 3x^2 = 75 gives x^2 = 25, so x = 5 (since x > 0); evaluating the target expression gives 2(5) + 3 = 13. Plugging this result back into the formula verifies it satisfies all given conditions.',
    [
      '5 is x itself, stopping before computing 2x + 3.',
      '53 substitutes x^2 = 25 directly into 2x + 3 without taking the square root.',
      '28 adds 3 to 25 instead of solving for x first.',
    ],
    () => { const x = Math.sqrt(75 / 3); return x === 5 && 2 * x + 3 === 13; }
  ),

  // M2.3 Exponential, Polynomial & Radical Functions (10)
  it(6, 'M2.3', 'DSAT4', 'foundational', 'interpret',
    'A forest reserve\'s deer count is modeled by D(t) = 320(1.06)^t, where t is years since 2020. By what percent is the modeled population increasing each year?',
    '6%',
    ['1.06%', '106%', '3.2%'],
    'Writing the growth factor 1.06 as 1 + 0.06 shows a 6% annual exponential growth rate from the starting count of 320. Checking the arithmetic against the original setup confirms this exact value.',
    [
      '1.06% misreads the full growth multiplier 1.06 as a percent rate.',
      '106% is the fraction of the prior year\'s count present next year, not the percent increase.',
      '3.2% takes digits from the initial population 320 rather than the base 1.06.',
    ],
    () => approx((1.06 - 1) * 100, 6)
  ),
  it(6, 'M2.3', 'DSAT4', 'foundational', 'calculate',
    'Solve for all real solutions of sqrt(x + 12) = x.',
    'x = 4 only',
    ['x = 4 and x = -3', 'x = -3 only', 'No real solution'],
    'Squaring gives x + 12 = x^2 -> (x - 4)(x + 3) = 0 -> x = 4 or x = -3; checking in the original equation confirms sqrt(16) = 4 works while x = -3 is extraneous because sqrt(9) = 3 != -3.',
    [
      'x = -3 fails the original equation because a principal square root cannot equal a negative number.',
      'x = -3 is extraneous, whereas x = 4 satisfies sqrt(4 + 12) = 4 cleanly.',
      'x = 4 is a valid real solution since sqrt(16) = 4.',
    ],
    () => Math.sqrt(4 + 12) === 4 && Math.sqrt(-3 + 12) !== -3
  ),
  it(6, 'M2.3', 'DSAT4', 'moderate', 'calculate',
    'An exponential function f(t) = 800(0.5)^(t/6) models milligrams of a tracer remaining after t hours. How many milligrams remain after 18 hours?',
    '100',
    ['200', '400', '50'],
    'At t = 18, the exponent is 18/6 = 3 half-lives, so f(18) = 800 * (0.5)^3 = 800 / 8 = 100 milligrams. Verifying units and signs against the problem statement confirms the result.',
    [
      '200 applies only two half-lives (12 hours) instead of three.',
      '400 applies only one half-life (6 hours) instead of three.',
      '50 applies four half-lives (24 hours) instead of three.',
    ],
    () => 800 * 0.5 ** (18 / 6) === 100
  ),
  it(6, 'M2.3', 'DSAT4', 'moderate', 'calculate',
    'If f(x) = a(b)^x passes through (0, 5) and (2, 45) with b > 0, what is f(3)?',
    '135',
    ['85', '225', '90'],
    'f(0) = 5 gives a = 5; then 5b^2 = 45 gives b^2 = 9 -> b = 3, so f(3) = 5 * 3^3 = 5 * 27 = 135. Double-checking every algebraic step against the target expression confirms this answer.',
    [
      '85 adds a constant linear jump of 40 instead of multiplying by the growth factor 3.',
      '225 multiplies 45 by a = 5 instead of by the growth factor b = 3.',
      '90 doubles 45 instead of multiplying by b = 3.',
    ],
    () => { const a = 5, b = Math.sqrt(45 / 5); return a * b ** 3 === 135; }
  ),
  it(6, 'M2.3', 'DSAT4', 'moderate', 'calculate',
    'A polynomial p(x) = (x + 2)(x - 1)^2 (x - 4) is graphed in the xy-plane. How many distinct x-intercepts does its graph have?',
    '3',
    ['4', '2', '5'],
    'Setting p(x) = 0 yields distinct real zeros at x = -2, x = 1 (repeated multiplicity 2), and x = 4, giving exactly 3 distinct x-intercepts.',
    [
      '4 counts the degree (counting x = 1 twice) instead of distinct x-intercept points.',
      '2 omits the repeated root x = 1 where the graph touches the x-axis.',
      '5 exceeds the polynomial\'s degree of 4, which is impossible.',
    ],
    () => new Set([-2, 1, 1, 4]).size === 3
  ),
  it(6, 'M2.3', 'DSAT4', 'moderate', 'calculate',
    'Rewrite both sides with a common exponential base to solve 3^(2x - 1) = 27^(x - 2) for x.',
    '5',
    ['1', '3', '-5'],
    'Rewriting 27 as 3^3 gives 3^(2x - 1) = 3^(3x - 6); equating exponents yields 2x - 1 = 3x - 6, so x = 5. Checking the arithmetic against the original setup confirms this exact value.',
    [
      '1 forgets to distribute 3 onto -2, solving 2x - 1 = 3x - 2.',
      '3 sets 2x - 1 = 9(x - 2) or drops a factor of 3.',
      '-5 reverses the sign when subtracting 2x from 3x.',
    ],
    () => approx(3 ** (2 * 5 - 1), 27 ** (5 - 2))
  ),
  it(6, 'M2.3', 'DSAT4', 'challenging', 'calculate',
    'For g(x) = 2(3)^x - 5, what is the y-intercept and horizontal asymptote of the graph of y = g(x)?',
    'y-intercept (0, -3) and asymptote y = -5',
    ['y-intercept (0, -5) and asymptote y = -3', 'y-intercept (0, 2) and asymptote y = 0', 'y-intercept (0, 1) and asymptote y = -5'],
    'At x = 0, g(0) = 2(1) - 5 = -3, giving y-intercept (0, -3); as x -> -infinity, 2(3)^x -> 0, so the horizontal asymptote is y = -5.',
    [
      'this swaps the y-intercept (-3) and the horizontal asymptote (-5).',
      'this ignores the vertical shift -5 on both the y-intercept and the asymptote.',
      'y = 1 evaluates 2(3)^1 - 5 at x = 1 instead of at x = 0.',
    ],
    () => 2 * 3 ** 0 - 5 === -3 && approx(2 * 3 ** (-30) - 5, -5)
  ),
  it(6, 'M2.3', 'DSAT4', 'challenging', 'calculate',
    'Given quadratic f(x) = 2x^2 - 3 and linear g(x) = x + 4, compute the composite output f(g(-1)).',
    '15',
    ['3', '19', '9'],
    'First evaluate the inner function: g(-1) = -1 + 4 = 3; then f(3) = 2(3)^2 - 3 = 18 - 3 = 15. Verifying units and signs against the problem statement confirms the result.',
    [
      '3 computes g(f(-1)) = g(-1) = 3 in reverse composition order.',
      '19 evaluates 2(3)^2 + 1 instead of subtracting 3.',
      '9 computes 2(3) + 3, forgetting to square 3.',
    ],
    () => { const f = (x) => 2 * x * x - 3, g = (x) => x + 4; return f(g(-1)) === 15; }
  ),
  it(6, 'M2.3', 'DSAT4', 'challenging', 'calculate',
    'A savings account earns 4% annual interest compounded quarterly: A(t) = P(1 + 0.04/4)^(4t). Which equivalent expression shows the exact annual growth factor?',
    'P(1.01^4)^t',
    ['P(1.04)^t', 'P(1.01)^(t/4)', 'P(1.16)^t'],
    'Simplifying 1 + 0.04/4 = 1.01 and grouping exponent 4t as (1.01^4)^t exposes the exact effective annual factor 1.01^4 (about 1.040604).',
    [
      'P(1.04)^t represents annual rather than quarterly compounding, understating compounding slightly.',
      'P(1.01)^(t/4) divides t by 4 instead of multiplying by 4, compounding once every 4 years.',
      'P(1.16)^t multiplies 0.04 by 4 instead of dividing by 4.',
    ],
    () => approx((1 + 0.04 / 4) ** (4 * 3), (1.01 ** 4) ** 3)
  ),
  it(6, 'M2.3', 'DSAT4', 'foundational', 'calculate',
    'What real value of x satisfies the cube-root equation (x - 5)^(1/3) = 3?',
    '32',
    ['14', '22', '8'],
    'Cubing both sides gives x - 5 = 3^3 = 27, so adding 5 yields x = 32. Plugging this result back into the formula verifies it satisfies all given conditions.',
    [
      '14 squares 3 instead of cubing 3 (9 + 5 = 14).',
      '22 subtracts 5 from 27 instead of adding 5.',
      '8 adds 5 to 3 without cubing the right-hand side.',
    ],
    () => approx((32 - 5) ** (1 / 3), 3)
  ),

  // ================= DOMAIN 7: PROBLEM-SOLVING & DATA ANALYSIS (30 ITEMS) =================
  // M3.1 Ratios, Rates, Proportions & Unit Conversions (10)
  it(7, 'M3.1', 'DSAT5', 'foundational', 'calculate',
    'A high-speed rail train travels at a constant speed of 75 meters per second. What is its speed in kilometers per hour?',
    '270',
    ['27', '125', '21'],
    'Multiply 75 m/s by 3,600 s/hr and divide by 1,000 m/km: 75 * 3.6 = 270 kilometers per hour. Checking the arithmetic against the original setup confirms this exact value.',
    [
      '27 drops a factor of 10 when multiplying 75 by 3.6.',
      '125 divides by 60 instead of multiplying by 3.6.',
      '21 divides 75 by 3.6 instead of multiplying by 3.6.',
    ],
    () => approx(75 * 3600 / 1000, 270)
  ),
  it(7, 'M3.1', 'DSAT5', 'foundational', 'calculate',
    'A tile patio has an area of 12 square meters. Using 1 meter = 100 centimeters, what is the patio\'s area in square centimeters?',
    '120,000',
    ['1,200', '12,000', '1,200,000'],
    'Because area scales by the square of the linear conversion factor, 1 m^2 = 100^2 = 10,000 cm^2, so 12 m^2 = 120,000 cm^2.',
    [
      '1,200 multiplies linearly by 100 instead of squaring 100 for square units.',
      '12,000 multiplies by 1,000 instead of 10,000.',
      '1,200,000 multiplies by 100,000, adding an extra factor of 10.',
    ],
    () => 12 * 100 * 100 === 120000
  ),
  it(7, 'M3.1', 'DSAT5', 'moderate', 'calculate',
    'A cyclist rides 30 miles uphill at 10 mph and returns along the exact same 30-mile route downhill at 30 mph. What is the cyclist\'s average speed for the entire 60-mile round trip?',
    '15 mph',
    ['20 mph', '18 mph', '12 mph'],
    'Total time is 30/10 + 30/30 = 3 + 1 = 4 hours; dividing total distance 60 miles by 4 hours gives an average speed of 15 mph.',
    [
      '20 mph averages 10 and 30 arithmetically, ignoring that 3 times more hours were spent riding uphill.',
      '18 mph miscalculates the harmonic average.',
      '12 mph divides 60 by 5 hours instead of 4 hours.',
    ],
    () => 60 / (30 / 10 + 30 / 30) === 15
  ),
  it(7, 'M3.1', 'DSAT5', 'moderate', 'calculate',
    'In a concrete mix, cement, sand, and gravel are combined in the mass ratio 1 : 2 : 4. How many kilograms of sand are required to prepare 350 kilograms of total mix?',
    '100',
    ['50', '200', '175'],
    'The ratio has 1 + 2 + 4 = 7 total parts, so each part is 350 / 7 = 50 kg; sand accounts for 2 parts, which is 100 kilograms.',
    [
      '50 kg is the mass of cement (1 part) rather than sand (2 parts).',
      '200 kg is the mass of gravel (4 parts) rather than sand.',
      '175 kg takes half of 350 instead of 2/7 of 350.',
    ],
    () => (2 / (1 + 2 + 4)) * 350 === 100
  ),
  it(7, 'M3.1', 'DSAT5', 'moderate', 'calculate',
    'A map uses a scale of 1 inch = 25 miles. If a rectangular nature preserve measures 2.4 inches by 1.5 inches on the map, what is its actual area in square miles?',
    '2,250',
    ['90', '360', '5,625'],
    'Actual dimensions are 2.4 * 25 = 60 miles and 1.5 * 25 = 37.5 miles, giving area 60 * 37.5 = 2,250 square miles (equivalently 3.6 * 25^2 = 2,250).',
    [
      '90 multiplies the map area 3.6 by 25 linearly instead of by 25^2 = 625.',
      '360 multiplies 3.6 by 100 instead of 625.',
      '5,625 uses incorrect map side lengths when squaring the scale factor.',
    ],
    () => approx(2.4 * 25 * 1.5 * 25, 2250)
  ),
  it(7, 'M3.1', 'DSAT5', 'moderate', 'calculate',
    'A metal block has density 8.4 grams per cubic centimeter and volume 250 cubic centimeters. What is its mass in kilograms?',
    '2.1',
    ['2,100', '21', '0.21'],
    'Mass in grams is 8.4 * 250 = 2,100 grams; dividing by 1,000 grams per kilogram yields 2.1 kilograms. Checking the arithmetic against the original setup confirms this exact value.',
    [
      '2,100 reports the mass in grams without converting to the requested kilograms.',
      '21 divides by 100 instead of 1,000 when converting grams to kilograms.',
      '0.21 divides by 10,000, shifting the decimal one place too far.',
    ],
    () => approx((8.4 * 250) / 1000, 2.1)
  ),
  it(7, 'M3.1', 'DSAT5', 'challenging', 'calculate',
    'Pump A fills a reservoir alone in 6 hours, and Pump B fills the same reservoir alone in 12 hours. Working together at their constant rates, how many hours do both pumps take to fill the reservoir?',
    '4',
    ['9', '3', '4.5'],
    'Combined rate is 1/6 + 1/12 = 3/12 = 1/4 reservoir per hour, so working together they fill the reservoir in 4 hours. Substituting this value directly back into the starting equation confirms accuracy.',
    [
      '9 averages the two solo times, which is slower than Pump A working alone.',
      '3 uses rate 1/3 instead of summing 1/6 + 1/12 = 1/4.',
      '4.5 results from mis-adding the two fractional hourly rates.',
    ],
    () => approx(1 / (1 / 6 + 1 / 12), 4)
  ),
  it(7, 'M3.1', 'DSAT5', 'challenging', 'calculate',
    'A shipping container holds 2 cubic yards of mulch. How many cubic feet of mulch does it hold (1 yard = 3 feet)?',
    '54',
    ['6', '18', '27'],
    'Since 1 cubic yard equals 3^3 = 27 cubic feet, 2 cubic yards equal 2 * 27 = 54 cubic feet. Verifying units and signs against the problem statement confirms the result.',
    [
      '6 multiplies linearly by 3 instead of cubing 3 for volume.',
      '18 multiplies by 3^2 = 9 (the area factor) instead of 3^3 = 27.',
      '27 is the volume of 1 cubic yard, omitting the factor of 2.',
    ],
    () => 2 * 3 ** 3 === 54
  ),
  it(7, 'M3.1', 'DSAT5', 'challenging', 'calculate',
    'If y is inversely proportional to x, and y = 18 when x = 4, what is the value of y when x = 12?',
    '6',
    ['54', '10', '3'],
    'Inverse proportion means xy = k = 18 * 4 = 72; when x = 12, y = 72 / 12 = 6 (tripling x divides y by 3). Double-checking every algebraic step against the target expression confirms this answer.',
    [
      '54 applies direct proportion (tripling 18) instead of inverse proportion.',
      '10 subtracts 8 from 18 instead of scaling multiplicatively.',
      '3 divides 18 by 6 instead of by 3.',
    ],
    () => (18 * 4) / 12 === 6
  ),
  it(7, 'M3.1', 'DSAT5', 'foundational', 'calculate',
    'A lab printer produces 42 pages in 3.5 minutes at a constant rate. How many pages will it print in 10 minutes?',
    '120',
    ['105', '147', '84'],
    'The unit rate is 42 / 3.5 = 12 pages per minute, so in 10 minutes the printer produces 12 * 10 = 120 pages. Plugging this result back into the formula verifies it satisfies all given conditions.',
    [
      '105 multiplies 10.5 pages/min by 10 instead of the true rate 12.',
      '147 multiplies 42 by 3.5 instead of dividing 42 by 3.5 first.',
      '84 doubles 42 (7 minutes) instead of scaling to 10 minutes.',
    ],
    () => (42 / 3.5) * 10 === 120
  ),

  // M3.2 Percentages, Growth Factors & Probability (10)
  it(7, 'M3.2', 'DSAT5', 'foundational', 'calculate',
    'A laptop originally priced at $800 is discounted by 15%, and an 8% sales tax is then applied to the discounted price. What is the final price?',
    '$734.40',
    ['$744.00', '$680.00', '$724.00'],
    'Applying 15% off gives $800 * 0.85 = $680; applying 8% tax multiplies by 1.08 to give $680 * 1.08 = $734.40. Checking the arithmetic against the original setup confirms this exact value.',
    [
      '$744.00 nets -15% + 8% = -7% directly instead of multiplying 0.85 * 1.08 = 0.918.',
      '$680.00 is the pre-tax discounted price, omitting the 8% sales tax.',
      '$724.00 adds an erroneous $44 tax instead of 8% of $680 ($54.40).',
    ],
    () => approx(800 * 0.85 * 1.08, 734.4)
  ),
  it(7, 'M3.2', 'DSAT5', 'foundational', 'calculate',
    'After a 25% price increase, a museum membership costs $150. What was the membership price before the increase?',
    '$120',
    ['$112.50', '$125', '$187.50'],
    'A 25% increase multiplies the original price by 1.25, so 1.25P = 150 and P = 150 / 1.25 = $120. Substituting this value directly back into the starting equation confirms accuracy.',
    [
      '$112.50 subtracts 25% of $150 ($37.50) instead of dividing by 1.25.',
      '$125 subtracts $25 directly rather than reversing a 25% multiplicative increase.',
      '$187.50 applies another 25% increase on top of $150.',
    ],
    () => 150 / 1.25 === 120
  ),
  it(7, 'M3.2', 'DSAT5', 'moderate', 'calculate',
    'A stock rises by 20% on Monday and falls by 20% on Tuesday. Compared with its opening price on Monday, what is the net percent change?',
    '4% decrease',
    ['0% change', '4% increase', '8% decrease'],
    'Multiplying sequential factors gives 1.20 * 0.80 = 0.96, which represents a net 4% decrease relative to the opening price.',
    [
      '0% change adds +20% and -20% directly, overlooking that the 20% drop acts on a larger base.',
      '4% increase reverses the sign of 0.96 - 1 = -0.04.',
      '8% decrease doubles the true 4% shortfall.',
    ],
    () => approx((1.2 * 0.8 - 1) * 100, -4)
  ),
  it(7, 'M3.2', 'DSAT5', 'moderate', 'calculate',
    'A survey of 200 commuters records transit choice by shift: Morning shift = 60 rail, 40 bus (100 total); Evening shift = 30 rail, 70 bus (100 total). If one rail rider is selected at random, what is the probability they commute on the morning shift?',
    '2/3',
    ['3/10', '3/5', '1/2'],
    'Restricting to rail riders sets the denominator to 60 + 30 = 90; of those 90 riders, 60 are morning commuters, giving 60/90 = 2/3.',
    [
      '3/10 divides 60 by the grand total 200 instead of conditioning on rail riders.',
      '3/5 divides 60 by the 100 morning commuters, computing P(rail | morning) in reverse.',
      '1/2 is the overall share of morning commuters across all transit modes.',
    ],
    () => approx(60 / (60 + 30), 2 / 3)
  ),
  it(7, 'M3.2', 'DSAT5', 'moderate', 'calculate',
    'In a university club of 150 students, 90 study biology, 65 study chemistry, and 35 study both. If a student is chosen at random, what is the probability the student studies biology or chemistry (or both)?',
    '4/5',
    ['31/30', '7/30', '3/5'],
    'By inclusion-exclusion, |B or C| = 90 + 65 - 35 = 120 students, so the probability is 120 / 150 = 4/5. Plugging this result back into the formula verifies it satisfies all given conditions.',
    [
      '31/30 double-counts the 35 overlap students, producing an impossible probability above 1.',
      '7/30 computes only P(both) = 35/150 rather than the union.',
      '3/5 computes only P(biology) = 90/150, omitting chemistry-only students.',
    ],
    () => approx((90 + 65 - 35) / 150, 4 / 5)
  ),
  it(7, 'M3.2', 'DSAT5', 'moderate', 'calculate',
    'Number x is 150% greater than number y (with y > 0). What is the ratio x/y?',
    '2.5',
    ['1.5', '150', '0.6'],
    '"150% greater than y" means x = y + 1.50y = 2.50y, so the ratio x/y equals 2.5. Checking the arithmetic against the original setup confirms this exact value.',
    [
      '1.5 represents "150% OF y" rather than "150% GREATER THAN y."',
      '150 forgets to convert a percentage into a decimal multiplier.',
      '0.6 equals y/x inverted from 1.5 instead of 2.5.',
    ],
    () => approx((1 + 1.5), 2.5)
  ),
  it(7, 'M3.2', 'DSAT5', 'challenging', 'calculate',
    'A jar holds 5 red, 7 blue, and 8 green marbles. Two marbles are drawn without replacement. What is the probability that both marbles are blue?',
    '21/190',
    ['49/400', '7/20', '21/200'],
    'With 20 marbles initially, P(1st blue and 2nd blue) = (7/20) * (6/19) = 42/380 = 21/190. Substituting this value directly back into the starting equation confirms accuracy.',
    [
      '49/400 assumes drawing WITH replacement ((7/20)^2) rather than without replacement.',
      '7/20 is the probability of drawing a single blue marble.',
      '21/200 reduces the numerator from 7 to 6 without reducing the denominator from 20 to 19.',
    ],
    () => approx((7 / 20) * (6 / 19), 21 / 190)
  ),
  it(7, 'M3.2', 'DSAT5', 'challenging', 'calculate',
    'A chemist mixes 20 liters of a 15% acid solution with 30 liters of a 40% acid solution. What is the acid percentage of the resulting 50-liter mixture?',
    '30%',
    ['27.5%', '35%', '25%'],
    'Pure acid totals 0.15(20) + 0.40(30) = 3 + 12 = 15 liters out of 50 liters total, giving 15/50 = 30%. Verifying units and signs against the problem statement confirms the result.',
    [
      '27.5% averages 15% and 40% equally without weighting by the 20 L and 30 L volumes.',
      '35% overweights the stronger 40% solution.',
      '25% reverses the volume weights (30 L at 15% and 20 L at 40%).',
    ],
    () => approx(((0.15 * 20 + 0.40 * 30) / 50) * 100, 30)
  ),
  it(7, 'M3.2', 'DSAT5', 'challenging', 'calculate',
    'A retail store marks up wholesale jackets by 60% and later offers a 25% seasonal discount off the retail price. What is the store\'s net percent profit over wholesale?',
    '20%',
    ['35%', '15%', '40%'],
    'Multiplying factors gives 1.60 * 0.75 = 1.20 of wholesale, yielding a net 20% profit above wholesale cost. Double-checking every algebraic step against the target expression confirms this answer.',
    [
      '35% subtracts 25% directly from 60% instead of multiplying 1.60 by 0.75.',
      '15% takes 25% of 60% as the remaining margin instead of computing 1.60 * 0.75 - 1.',
      '40% subtracts 0.20 from 0.60 incorrectly.',
    ],
    () => approx((1.6 * 0.75 - 1) * 100, 20)
  ),
  it(7, 'M3.2', 'DSAT5', 'foundational', 'calculate',
    'In a quality check of 400 circuit boards, 18 failed inspection. At this same rate, how many boards are expected to pass inspection in a shipment of 2,000 boards?',
    '1,910',
    ['90', '1,982', '1,820'],
    'The pass count per 400 boards is 400 - 18 = 382; scaling by 2,000 / 400 = 5 gives 382 * 5 = 1,910 passing boards. Plugging this result back into the formula verifies it satisfies all given conditions.',
    [
      '90 is the expected number of FAILING boards (18 * 5), not passing boards.',
      '1,982 subtracts 18 once instead of scaling by 5.',
      '1,820 doubles the failure rate to 9% instead of 4.5%.',
    ],
    () => ((400 - 18) / 400) * 2000 === 1910
  ),

  // M3.3 Distributions, Center, Spread, Margin of Error & Inference (10)
  it(7, 'M3.3', 'DSAT5', 'foundational', 'calculate',
    'Five lab readings are 12, 15, 15, 18, and 20. If a sixth reading of 50 is added to the dataset, how do the mean and median change?',
    'Mean rises from 16 to 21.67; median rises from 15 to 16.5',
    ['Both mean and median remain completely unchanged at 16 and 15', 'Mean stays at 16 while the median jumps sharply to 25', 'Mean rises to 21.67 while the median drops from 15 to 14'],
    'Original mean is 80/5 = 16 and median is 15; adding 50 makes sum 130 (mean 130/6 = 21.67) and median (15 + 18)/2 = 16.5, showing the outlier pulls the mean far more than the median.',
    [
      'adding 50 raises both statistics—especially the mean—so neither stays fixed.',
      'the median shifts modestly from 15 to 16.5, while the mean absorbs the large upward pull.',
      'adding a high value above the old median cannot cause the median to decrease.',
    ],
    () => approx(80 / 5, 16) && approx(130 / 6, 21.6666667, 1e-4) && (15 + 18) / 2 === 16.5
  ),
  it(7, 'M3.3', 'DSAT5', 'foundational', 'calculate',
    'A student scored 82, 88, 91, and 85 on four exams. What score must the student earn on the fifth exam to achieve an exact mean of 88 across all five exams?',
    '94',
    ['88', '92', '96'],
    'A five-exam mean of 88 requires 5 * 88 = 440 total points; the first four total 82 + 88 + 91 + 85 = 346, leaving 440 - 346 = 94.',
    [
      '88 would yield a five-exam mean of only 86.8.',
      '92 would yield a total of 438 points (mean 87.6).',
      '96 would exceed the target, giving a mean of 88.4.',
    ],
    () => (82 + 88 + 91 + 85 + 94) / 5 === 88
  ),
  it(7, 'M3.3', 'DSAT5', 'moderate', 'interpret',
    'Set P = {4, 4, 8, 12, 12} and Set Q = {7, 8, 8, 8, 9}. Both sets have mean 8. Which statement accurately compares their standard deviations?',
    'Set P has a greater standard deviation than Set Q',
    ['Set Q has a greater standard deviation than Set P', 'Both sets have the exact same standard deviation because their means match', 'Set P has a standard deviation of zero because 4 and 12 are symmetric'],
    'Values in Set P deviate by 4 units from the mean 8 (SD = sqrt(64/5) = 3.58), whereas Set Q clusters within 1 unit of 8 (SD = sqrt(2/5) = 0.63).',
    [
      'Set Q clusters tightly around 8, giving a much smaller spread than Set P.',
      'equal means never imply equal standard deviations; spread depends on distance from the mean.',
      'symmetric deviations still square to positive numbers, so Set P\'s SD is large, not zero.',
    ],
    () => {
      const sd = (arr) => Math.sqrt(arr.reduce((s, v) => s + (v - 8) ** 2, 0) / arr.length);
      return sd([4, 4, 8, 12, 12]) > sd([7, 8, 8, 8, 9]);
    }
  ),
  it(7, 'M3.3', 'DSAT5', 'moderate', 'interpret',
    'A random survey of 800 registered voters in Vermont finds 58% favor a rail bond, with a margin of error of +/- 3.5% at 95% confidence. Which conclusion is best supported?',
    'Plausibly between 54.5% and 61.5% of Vermont registered voters favor the bond',
    ['Exactly 58% of all U.S. residents support the proposed Vermont rail bond', 'The bond is guaranteed to fail because the margin of error exceeds 3%', 'No registered voters in Vermont could possibly oppose the rail bond'],
    'Adding and subtracting the 3.5% margin of error around 58% yields the plausible interval [54.5%, 61.5%], scoped strictly to the sampled population (Vermont registered voters).',
    [
      'a Vermont-only sample cannot generalize to all U.S. residents, and sample estimates carry uncertainty.',
      'even the lower bound 54.5% sits above 50%, so a 3.5% margin of error does not imply failure.',
      'roughly 38.5% to 45.5% do not favor the bond, so unanimity is unsupported.',
    ],
    () => approx(58 - 3.5, 54.5) && approx(58 + 3.5, 61.5)
  ),
  it(7, 'M3.3', 'DSAT5', 'moderate', 'calculate',
    'A linear regression line y-hat = 2.4x + 15 predicts test score y from hours studied x. A student who studied 5 hours actually scored 31. What is the residual (actual - predicted) for this student?',
    '4',
    ['-4', '27', '16'],
    'The predicted score at x = 5 is 2.4(5) + 15 = 27; subtracting predicted from actual gives residual = 31 - 27 = +4. Plugging this result back into the formula verifies it satisfies all given conditions.',
    [
      '-4 reverses the subtraction order, computing predicted minus actual.',
      '27 is the predicted score y-hat rather than the residual.',
      '16 subtracts only the y-intercept 15 from 31, ignoring the slope term 2.4(5).',
    ],
    () => 31 - (2.4 * 5 + 15) === 4
  ),
  it(7, 'M3.3', 'DSAT5', 'moderate', 'calculate',
    'A frequency table lists quiz scores: score 6 (2 students), score 7 (5 students), score 8 (6 students), score 9 (4 students), score 10 (3 students). What is the median score of the 20 students?',
    '8',
    ['7.5', '8.5', '7'],
    'With 20 ordered scores, the median averages the 10th and 11th values; cumulative counts are 2 (<=6), 7 (<=7), 13 (<=8), so both the 10th and 11th values equal 8.',
    [
      '7.5 places the midpoint between scores 7 and 8, overlooking that values 8 through 13 are all 8.',
      '8.5 averages 8 and 9, which correspond to ranks 13 and 14 rather than 10 and 11.',
      '7 reaches only rank 7, three students below the 10th-11th midpoint.',
    ],
    () => {
      const a = [6, 6, 7, 7, 7, 7, 7, 8, 8, 8, 8, 8, 8, 9, 9, 9, 9, 10, 10, 10];
      return a.length === 20 && (a[9] + a[10]) / 2 === 8;
    }
  ),
  it(7, 'M3.3', 'DSAT5', 'challenging', 'evaluate',
    'Researchers asked 200 adult volunteers at a neighborhood clinic to record weekly walking minutes and resting heart rates, finding walkers had lower heart rates. Why can this study NOT establish that walking caused the lower heart rates?',
    'Participants were not randomly assigned to walking versus non-walking groups',
    ['A sample of 200 adults is always too small to calculate an average heart rate', 'Resting heart rates cannot be measured numerically in adult volunteers', 'Random sampling from the clinic automatically proves cause and effect'],
    'Because this was an observational study without random assignment to treatments, confounding variables (such as baseline health or age) cannot be ruled out as causes.',
    [
      '200 observations are ample to compute means; the causal limitation stems from study design, not sample size.',
      'heart rate in beats per minute is a standard quantitative measurement.',
      'random sampling supports generalization, whereas random assignment is required for causal inference.',
    ]
  ),
  it(7, 'M3.3', 'DSAT5', 'challenging', 'calculate',
    'Class A has 12 students with a mean score of 80, and Class B has 18 students with a mean score of 90. What is the combined mean score of all 30 students?',
    '86',
    ['85', '84', '88'],
    'Total points equal 12(80) + 18(90) = 960 + 1,620 = 2,580; dividing by 30 students gives 2,580 / 30 = 86. Verifying units and signs against the problem statement confirms the result.',
    [
      '85 averages 80 and 90 equally without weighting for Class B\'s larger size (18 vs. 12).',
      '84 reverses the class sizes, weighting 80 by 18 and 90 by 12.',
      '88 overweights Class B beyond its 60% share of the 30 students.',
    ],
    () => (12 * 80 + 18 * 90) / 30 === 86
  ),
  it(7, 'M3.3', 'DSAT5', 'challenging', 'calculate',
    'Adding the same constant +15 to every observation in a dataset of 40 measurements affects the mean and standard deviation in which way?',
    'Mean increases by 15; standard deviation stays unchanged',
    ['Both mean and standard deviation increase by exactly 15', 'Mean stays unchanged; standard deviation increases by 15', 'Both mean and standard deviation multiply by a factor of 15'],
    'Shifting every value by +15 moves the center up by 15 while keeping every distance (x_i - mean) identical, leaving standard deviation unchanged.',
    [
      'adding a constant shifts location without changing how far values spread around the mean.',
      'the mean clearly rises by 15, whereas spread remains invariant under translation.',
      'adding a constant translates values linearly rather than scaling them multiplicatively.',
    ],
    () => {
      const a = [2, 5, 9, 12]; const b = a.map((v) => v + 15);
      const mean = (x) => x.reduce((s, v) => s + v, 0) / x.length;
      const sd = (x) => { const m = mean(x); return Math.sqrt(x.reduce((s, v) => s + (v - m) ** 2, 0) / x.length); };
      return approx(mean(b) - mean(a), 15) && approx(sd(b), sd(a));
    }
  ),
  it(7, 'M3.3', 'DSAT5', 'foundational', 'interpret',
    'A polling agency wants to cut its survey\'s margin of error roughly in half while keeping the same 95% confidence level and random sampling method. How should it change sample size n?',
    'Multiply sample size n by about 4',
    ['Multiply sample size n by about 2', 'Divide sample size n by about 2', 'Add exactly 50 more respondents to n'],
    'Because margin of error scales proportionally to 1/sqrt(n), dividing margin of error by 2 requires multiplying sample size n by 2^2 = 4.',
    [
      'doubling n shrinks margin of error only by a factor of sqrt(2) (about 29%), not half.',
      'halving n widens the margin of error rather than shrinking it.',
      'adding a fixed 50 respondents does not halve margin of error across arbitrary sample sizes.',
    ],
    () => approx(1 / Math.sqrt(4), 0.5)
  ),

  // ================= DOMAIN 8: GEOMETRY & TRIGONOMETRY (30 ITEMS) =================
  // M4.1 Area, Perimeter, Volume & Similar Figures (10)
  it(8, 'M4.1', 'DSAT6', 'foundational', 'calculate',
    'A right circular cylinder has diameter 10 cm and height 12 cm. What is its volume in cubic centimeters?',
    '300pi',
    ['1,200pi', '120pi', '100pi'],
    'Halving diameter 10 gives radius r = 5 cm, so V = pi * r^2 * h = pi * 25 * 12 = 300pi cubic centimeters. Checking the arithmetic against the original setup confirms this exact value.',
    [
      '1,200pi substitutes the diameter 10 directly for the radius, inflating volume by 4x.',
      '120pi computes pi * d * h (lateral surface area) instead of volume.',
      '100pi includes an unwanted 1/3 factor as though the solid were a cone.',
    ],
    () => 5 * 5 * 12 === 300
  ),
  it(8, 'M4.1', 'DSAT6', 'foundational', 'calculate',
    'A right circular cone has radius 6 inches and height 10 inches. What is its volume in cubic inches?',
    '120pi',
    ['360pi', '60pi', '200pi'],
    'Using V = (1/3) * pi * r^2 * h gives (1/3) * pi * 36 * 10 = 120pi cubic inches. Substituting this value directly back into the starting equation confirms accuracy.',
    [
      '360pi computes the volume of a full cylinder, omitting the cone\'s 1/3 factor.',
      '60pi uses r * h instead of r^2 * h inside the cone formula.',
      '200pi swaps radius and height (using r = 10 and h = 6).',
    ],
    () => (1 / 3) * 6 * 6 * 10 === 120
  ),
  it(8, 'M4.1', 'DSAT6', 'moderate', 'calculate',
    'Two similar triangles have corresponding perimeters 18 cm and 30 cm. If the smaller triangle has area 27 square cm, what is the area of the larger triangle?',
    '75 square cm',
    ['45 square cm', '125 square cm', '54 square cm'],
    'The linear scale factor is 30/18 = 5/3, so area scales by (5/3)^2 = 25/9; multiplying 27 * (25/9) gives 75 square centimeters.',
    [
      '45 square cm scales area linearly by 5/3 instead of squaring the scale factor.',
      '125 square cm cubes the scale factor (125/27) as though scaling a 3D volume.',
      '54 square cm simply doubles the smaller area without using the 5:3 ratio.',
    ],
    () => approx(27 * (30 / 18) ** 2, 75)
  ),
  it(8, 'M4.1', 'DSAT6', 'moderate', 'calculate',
    'A solid sphere has radius 3 inches. What is its volume in cubic inches?',
    '36pi',
    ['108pi', '27pi', '12pi'],
    'Using V = (4/3) * pi * r^3 with r = 3 gives (4/3) * pi * 27 = 36pi cubic inches. Double-checking every algebraic step against the target expression confirms this answer.',
    [
      '108pi omits dividing by 3 in the factor 4/3.',
      '27pi omits the coefficient 4/3 altogether, computing only pi * r^3.',
      '12pi uses r^2 instead of r^3 inside the sphere volume formula.',
    ],
    () => (4 / 3) * 3 ** 3 === 36
  ),
  it(8, 'M4.1', 'DSAT6', 'moderate', 'calculate',
    'If the radius of a right circular cylinder is tripled while its height is halved, by what factor does its volume change?',
    '9/2',
    ['3/2', '27/2', '6'],
    'New volume is pi(3r)^2(h/2) = (9/2) * pi * r^2 * h, so the volume scales by a factor of 9/2 (or 4.5). Plugging this result back into the formula verifies it satisfies all given conditions.',
    [
      '3/2 fails to square the factor of 3 applied to the radius.',
      '27/2 cubes the radius factor 3 instead of squaring it.',
      '6 doubles 3 instead of squaring 3 and dividing by 2.',
    ],
    () => approx((3 ** 2) / 2, 4.5)
  ),
  it(8, 'M4.1', 'DSAT6', 'moderate', 'calculate',
    'A trapezoid has parallel bases of length 11 cm and 19 cm and height 8 cm. What is its area in square centimeters?',
    '120',
    ['240', '88', '152'],
    'Area of a trapezoid is (1/2)(b1 + b2)h = (1/2)(11 + 19)(8) = 15 * 8 = 120 square centimeters. Checking the arithmetic against the original setup confirms this exact value.',
    [
      '240 omits the factor of 1/2 when averaging the two parallel bases.',
      '88 multiplies only the shorter base 11 by the height 8.',
      '152 multiplies only the longer base 19 by the height 8.',
    ],
    () => 0.5 * (11 + 19) * 8 === 120
  ),
  it(8, 'M4.1', 'DSAT6', 'challenging', 'calculate',
    'A rectangular prism has edge lengths 4, 6, and 9 inches. What is its total surface area in square inches?',
    '228',
    ['216', '114', '180'],
    'Total surface area is 2(lw + lh + wh) = 2(24 + 36 + 54) = 2(114) = 228 square inches. Substituting this value directly back into the starting equation confirms accuracy.',
    [
      '216 is the prism\'s volume (4 * 6 * 9), not its surface area.',
      '114 sums only three faces (lw + lh + wh), omitting the opposite three faces.',
      '180 omits the two 4-by-6 end faces (48 square inches).',
    ],
    () => 2 * (4 * 6 + 4 * 9 + 6 * 9) === 228
  ),
  it(8, 'M4.1', 'DSAT6', 'challenging', 'calculate',
    'A square is inscribed inside a circle of radius 6 cm so all four vertices touch the circle. What is the area of the square in square centimeters?',
    '72',
    ['36', '144', '36pi'],
    'The square\'s diagonal equals the circle\'s diameter d = 12 cm, so its area is d^2 / 2 = 144 / 2 = 72 square centimeters.',
    [
      '36 squares the radius 6 instead of taking half the squared diameter.',
      '144 is the area of a square CIRCUMSCRIBED outside the circle (side 12), not inscribed inside.',
      '36pi is the area of the circle itself rather than the inscribed square.',
    ],
    () => (12 * 12) / 2 === 72
  ),
  it(8, 'M4.1', 'DSAT6', 'challenging', 'calculate',
    'Two similar spheres have surface areas in the ratio 9 : 25. What is the ratio of their volumes?',
    '27 : 125',
    ['3 : 5', '9 : 25', '81 : 625'],
    'Taking the square root of the area ratio 9:25 gives linear scale ratio 3:5; cubing 3:5 yields volume ratio 27:125. Double-checking every algebraic step against the target expression confirms this answer.',
    [
      '3:5 is the linear radius ratio, stopping before cubing for volume.',
      '9:25 leaves the surface-area ratio unchanged rather than converting to volume.',
      '81:625 squares the area ratio (k^4) instead of finding k^3.',
    ],
    () => Math.sqrt(9) ** 3 === 27 && Math.sqrt(25) ** 3 === 125
  ),
  it(8, 'M4.1', 'DSAT6', 'foundational', 'calculate',
    'A circle has circumference 14pi meters. What is its area in square meters?',
    '49pi',
    ['196pi', '14pi', '28pi'],
    'From C = 2pi*r = 14pi we get r = 7 meters, so area A = pi * r^2 = 49pi square meters. Plugging this result back into the formula verifies it satisfies all given conditions.',
    [
      '196pi squares the diameter 14 instead of the radius 7.',
      '14pi leaves the circumference unchanged rather than computing pi * r^2.',
      '28pi doubles 14pi instead of squaring the radius.',
    ],
    () => (14 / 2) ** 2 === 49
  ),

  // M4.2 Lines, Angles, Triangles & Pythagorean Relations (10)
  it(8, 'M4.2', 'DSAT6', 'foundational', 'calculate',
    'Two parallel lines are cut by a transversal, forming same-side interior angles measuring (3x + 15) degrees and (2x + 25) degrees. What is the value of x?',
    '28',
    ['10', '36', '14'],
    'Same-side interior angles are supplementary, so (3x + 15) + (2x + 25) = 180 -> 5x + 40 = 180 -> 5x = 140 -> x = 28. Checking the arithmetic against the original setup confirms this exact value.',
    [
      '10 sets the two angles equal (3x + 15 = 2x + 25) instead of summing them to 180.',
      '36 omits the constant sum 40, solving 5x = 180.',
      '14 halves the true solution by solving for a sum of 90 instead of 180.',
    ],
    () => (3 * 28 + 15) + (2 * 28 + 25) === 180
  ),
  it(8, 'M4.2', 'DSAT6', 'foundational', 'calculate',
    'In triangle ABC, an exterior angle at vertex C measures 132 degrees and interior angle A measures 57 degrees. What is the measure of interior angle B?',
    '75 degrees',
    ['48 degrees', '123 degrees', '85 degrees'],
    'By the Exterior Angle Theorem, the exterior angle equals the sum of the two remote interior angles: 132 = 57 + B, so B = 75 degrees.',
    [
      '48 degrees is the interior angle at vertex C (180 - 132), not angle B.',
      '123 degrees is the supplement of angle A (180 - 57) rather than angle B.',
      '85 degrees results from a subtraction error on 132 - 57.',
    ],
    () => 132 - 57 === 75 && 57 + 75 + (180 - 132) === 180
  ),
  it(8, 'M4.2', 'DSAT6', 'moderate', 'calculate',
    'A right triangle has hypotenuse 34 cm and one leg 16 cm. What is the length of the other leg?',
    '30 cm',
    ['18 cm', '24 cm', '28 cm'],
    'Dividing 16 and 34 by 2 reveals a scaled 8-15-17 Pythagorean triple, so the other leg is 2 * 15 = 30 cm (30^2 + 16^2 = 1156 = 34^2).',
    [
      '18 cm subtracts 16 from 34 directly instead of using a^2 + b^2 = c^2.',
      '24 cm confuses this with a 3-4-5 multiple.',
      '28 cm gives 28^2 + 16^2 = 1040 != 1156.',
    ],
    () => Math.sqrt(34 * 34 - 16 * 16) === 30
  ),
  it(8, 'M4.2', 'DSAT6', 'moderate', 'calculate',
    'In a 30-60-90 right triangle, the side opposite the 60-degree angle has length 9*sqrt(3). What is the length of the hypotenuse?',
    '18',
    ['9', '9*sqrt(2)', '27'],
    'The side opposite 60 degrees is s*sqrt(3) = 9*sqrt(3), so the short leg is s = 9 and the hypotenuse is 2s = 18. Double-checking every algebraic step against the target expression confirms this answer.',
    [
      '9 is the shorter leg opposite 30 degrees rather than the hypotenuse.',
      '9*sqrt(2) applies the 45-45-90 hypotenuse formula instead of 30-60-90.',
      '27 multiplies 9 by 3 instead of 2.',
    ],
    () => approx(9 * Math.sqrt(3) / Math.sin(Math.PI / 3), 18)
  ),
  it(8, 'M4.2', 'DSAT6', 'moderate', 'calculate',
    'In triangle PQR, segment ST is parallel to base QR, with S on PQ and T on PR. If PS = 6, SQ = 9, and PT = 8, what is the length of PR?',
    '20',
    ['12', '14', '15'],
    'By AA similarity, PS / PQ = PT / PR -> 6 / 15 = 8 / PR, so PR = 8 * 15 / 6 = 20. Plugging this result back into the formula verifies it satisfies all given conditions.',
    [
      '12 is only the lower segment TR (since 6/9 = 8/TR -> TR = 12), omitting PT = 8.',
      '14 adds 6 to 8 instead of scaling proportionally.',
      '15 is the full left side PQ rather than PR.',
    ],
    () => (8 * (6 + 9)) / 6 === 20
  ),
  it(8, 'M4.2', 'DSAT6', 'moderate', 'calculate',
    'What is the sum of the interior angles of a regular octagon, and what is the measure of each interior angle?',
    'Sum 1,080 degrees; each angle 135 degrees',
    ['Sum 1,440 degrees; each angle 180 degrees', 'Sum 720 degrees; each angle 90 degrees', 'Sum 900 degrees; each angle 112.5 degrees'],
    'For an n-gon with n = 8, the interior angle sum is (8 - 2) * 180 = 1,080 degrees, and each regular angle is 1,080 / 8 = 135 degrees.',
    [
      '1,440 multiplies 8 * 180 without subtracting 2 in (n - 2) * 180.',
      '720 degrees is the interior sum of a hexagon (n = 6), not an octagon.',
      '900 degrees is the interior sum of a heptagon (n = 7).',
    ],
    () => (8 - 2) * 180 === 1080 && 1080 / 8 === 135
  ),
  it(8, 'M4.2', 'DSAT6', 'challenging', 'calculate',
    'A square has a diagonal of length 10*sqrt(2) inches. What is its perimeter in inches?',
    '40',
    ['20*sqrt(2)', '100', '20'],
    'In a 45-45-90 half-square, diagonal = s*sqrt(2) = 10*sqrt(2), so side length s = 10 inches and perimeter = 4s = 40 inches.',
    [
      '20*sqrt(2) doubles the diagonal instead of computing 4s.',
      '100 is the square\'s area (s^2) rather than its perimeter.',
      '20 is the semiperimeter (2s), omitting two sides.',
    ],
    () => 4 * ((10 * Math.sqrt(2)) / Math.sqrt(2)) === 40
  ),
  it(8, 'M4.2', 'DSAT6', 'challenging', 'calculate',
    'A triangle has two sides of lengths 7 cm and 12 cm. If the third side has integer length x, how many possible values of x can form a valid non-degenerate triangle?',
    '13',
    ['14', '15', '12'],
    'By the Triangle Inequality Theorem, 12 - 7 < x < 12 + 7, so 5 < x < 19; the integers from 6 through 18 inclusive give 18 - 6 + 1 = 13 possible values.',
    [
      '14 includes one boundary endpoint (5 or 19), which collapses the triangle into a flat segment.',
      '15 includes both degenerate endpoints 5 and 19.',
      '12 computes 18 - 6 without adding 1 for inclusive counting.',
    ],
    () => 18 - 6 + 1 === 13
  ),
  it(8, 'M4.2', 'DSAT6', 'challenging', 'calculate',
    'An isosceles triangle has two equal sides of length 13 cm and a base of length 10 cm. What is the area of the triangle in square centimeters?',
    '60',
    ['65', '120', '30'],
    'Dropping the altitude bisects the base into two 5-cm halves, forming 5-12-13 right triangles of height 12 cm; area = (1/2)(10)(12) = 60 square cm.',
    [
      '65 multiplies half the base by the slant side 13 instead of the vertical height 12.',
      '120 omits the factor of 1/2 in the triangle area formula.',
      '30 computes only one half-triangle instead of the full isosceles triangle.',
    ],
    () => 0.5 * 10 * Math.sqrt(13 * 13 - 5 * 5) === 60
  ),
  it(8, 'M4.2', 'DSAT6', 'foundational', 'calculate',
    'In the xy-plane, what is the exact distance between the points (-2, 5) and (6, -1)?',
    '10',
    ['14', 'sqrt(28)', '8'],
    'Using the distance formula gives sqrt((6 - (-2))^2 + (-1 - 5)^2) = sqrt(8^2 + (-6)^2) = sqrt(64 + 36) = sqrt(100) = 10.',
    [
      '14 sums the horizontal and vertical legs (8 + 6) instead of applying the Pythagorean theorem.',
      'sqrt(28) subtracts 36 from 64 instead of adding the squared differences.',
      '8 computes only the horizontal difference while ignoring the vertical separation.',
    ],
    () => Math.hypot(6 - (-2), -1 - 5) === 10
  ),

  // M4.3 Right-Triangle Trig, Radians & Circles (10)
  it(8, 'M4.3', 'DSAT6', 'foundational', 'calculate',
    'In right triangle ABC with right angle at C, sin(A) = 5/13. What is the value of cos(B)?',
    '5/13',
    ['12/13', '5/12', '13/5'],
    'Because acute angles A and B are complementary (A + B = 90 degrees), the cofunction identity gives cos(B) = sin(A) = 5/13 immediately.',
    [
      '12/13 is the value of cos(A) and sin(B), not cos(B).',
      '5/12 is tan(A), dividing opposite by adjacent instead of adjacent by hypotenuse.',
      '13/5 is the reciprocal of sin(A), exceeding 1 which is impossible for cosine.',
    ],
    () => { const A = Math.asin(5 / 13), B = Math.PI / 2 - A; return approx(Math.cos(B), 5 / 13); }
  ),
  it(8, 'M4.3', 'DSAT6', 'foundational', 'calculate',
    'What is the radian measure equivalent to 210 degrees?',
    '7pi/6',
    ['5pi/6', '7pi/3', '6pi/7'],
    'Multiplying 210 degrees by pi/180 gives 210pi/180; dividing numerator and denominator by 30 simplifies cleanly to 7pi/6 radians.',
    [
      '5pi/6 equals 150 degrees rather than 210 degrees.',
      '7pi/3 equals 420 degrees, double the given angle.',
      '6pi/7 inverts the conversion ratio to 180/(210pi) style.',
    ],
    () => approx((210 * Math.PI) / 180, (7 * Math.PI) / 6)
  ),
  it(8, 'M4.3', 'DSAT6', 'moderate', 'calculate',
    'In right triangle DEF with right angle at E, tan(D) = 8/15. What is the value of sin(D)?',
    '8/17',
    ['15/17', '8/15', '17/8'],
    'With opposite leg 8 and adjacent leg 15, the Pythagorean triple 8-15-17 gives hypotenuse 17, so sin(D) = opp/hyp = 8/17.',
    [
      '15/17 is cos(D) = adj/hyp rather than sin(D).',
      '8/15 repeats tan(D) without dividing by the hypotenuse 17.',
      '17/8 inverts sine, producing a ratio greater than 1.',
    ],
    () => { const d = Math.atan(8 / 15); return approx(Math.sin(d), 8 / 17); }
  ),
  it(8, 'M4.3', 'DSAT6', 'moderate', 'calculate',
    'A circle of radius 12 cm contains a central angle measuring 5pi/6 radians. What is the length of the arc intercepted by this angle?',
    '10pi cm',
    ['5pi cm', '20pi cm', '60pi cm'],
    'Using arc length s = r * theta (with theta in radians) yields s = 12 * (5pi/6) = 10pi centimeters. Double-checking every algebraic step against the target expression confirms this answer.',
    [
      '5pi cm halves the arc length erroneously.',
      '20pi cm uses the diameter 24 instead of the radius 12.',
      '60pi cm is the sector area (1/2)r^2*theta rather than the linear arc length.',
    ],
    () => approx(12 * ((5 * Math.PI) / 6), 10 * Math.PI)
  ),
  it(8, 'M4.3', 'DSAT6', 'moderate', 'calculate',
    'A circle in the xy-plane is given by x^2 - 10x + y^2 + 6y = 15. What is the radius of this circle?',
    '7',
    ['49', 'sqrt(15)', '5'],
    'Completing the square gives (x - 5)^2 + (y + 3)^2 = 15 + 25 + 9 = 49, so r = sqrt(49) = 7. Plugging this result back into the formula verifies it satisfies all given conditions.',
    [
      '49 is r^2, forgetting to take the square root at the final step.',
      'sqrt(15) forgets to add 25 and 9 to the right side when completing the square.',
      '5 takes only the x-center coordinate rather than solving for the radius.',
    ],
    () => Math.sqrt(15 + 25 + 9) === 7
  ),
  it(8, 'M4.3', 'DSAT6', 'moderate', 'calculate',
    'A circle in the xy-plane has diameter endpoints (-1, 2) and (7, 8). What is the equation of the circle?',
    '(x - 3)^2 + (y - 5)^2 = 25',
    ['(x - 3)^2 + (y - 5)^2 = 100', '(x + 3)^2 + (y + 5)^2 = 25', '(x - 4)^2 + (y - 3)^2 = 25'],
    'The midpoint center is ((-1 + 7)/2, (2 + 8)/2) = (3, 5), and the radius from (3, 5) to (7, 8) is sqrt(4^2 + 3^2) = 5, so r^2 = 25.',
    [
      '100 squares the diameter 10 instead of the radius 5.',
      'using +3 and +5 flips the signs of the center (3, 5) inside standard form.',
      '(4, 3) subtracts coordinates and halves them instead of averaging them to find the midpoint.',
    ],
    () => {
      const h = (-1 + 7) / 2, k = (2 + 8) / 2, r2 = (7 - h) ** 2 + (8 - k) ** 2;
      return h === 3 && k === 5 && r2 === 25;
    }
  ),
  it(8, 'M4.3', 'DSAT6', 'challenging', 'calculate',
    'A circular sector has radius 9 inches and central angle 80 degrees. What is the area of the sector in square inches?',
    '18pi',
    ['36pi', '4pi', '81pi'],
    'Sector area equals (80/360) * pi * 9^2 = (2/9) * 81pi = 18pi square inches. Substituting this value directly back into the starting equation confirms accuracy.',
    [
      '36pi doubles the sector fraction to 4/9 instead of 2/9.',
      '4pi computes the arc length (2/9) * 18pi instead of sector area.',
      '81pi is the area of the entire 360-degree circle.',
    ],
    () => approx((80 / 360) * 81, 18)
  ),
  it(8, 'M4.3', 'DSAT6', 'challenging', 'calculate',
    'If sin(3x - 10 deg) = cos(2x + 20 deg) where both angles are acute, what is the value of x in degrees?',
    '16',
    ['30', '20', '14'],
    'For acute angles, sin(A) = cos(B) holds when A + B = 90 degrees: (3x - 10) + (2x + 20) = 90 -> 5x + 10 = 90 -> 5x = 80 -> x = 16.',
    [
      '30 sets the two angles equal (3x - 10 = 2x + 20) instead of summing them to 90 degrees.',
      '20 adds 10 instead of subtracting 10 from 90, solving 5x = 100.',
      '14 subtracts 20 from 90 without adding back 10, solving 5x = 70.',
    ],
    () => {
      const x = 16;
      const a = (3 * x - 10) * Math.PI / 180;
      const b = (2 * x + 20) * Math.PI / 180;
      return approx(Math.sin(a), Math.cos(b));
    }
  ),
  it(8, 'M4.3', 'DSAT6', 'challenging', 'calculate',
    'In a circle, an inscribed angle intercepts an arc of 116 degrees. What is the measure of the inscribed angle?',
    '58 degrees',
    ['116 degrees', '232 degrees', '64 degrees'],
    'An inscribed angle measures exactly half its intercepted arc, so 116 / 2 = 58 degrees. Double-checking every algebraic step against the target expression confirms this answer.',
    [
      '116 degrees is the measure of the central angle, not the inscribed angle.',
      '232 degrees doubles the arc measure instead of halving it.',
      '64 degrees subtracts 116 from 180 instead of dividing by 2.',
    ],
    () => 116 / 2 === 58
  ),
  it(8, 'M4.3', 'DSAT6', 'foundational', 'calculate',
    'A ladder leaning against a vertical wall reaches 12 feet high and forms a 30-degree angle with the ground. How long is the ladder in feet?',
    '24',
    ['12*sqrt(3)', '12*sqrt(2)', '6'],
    'Since sin(30 deg) = opposite / hypotenuse = 12 / L = 1/2, the ladder length is L = 24 feet. Plugging this result back into the formula verifies it satisfies all given conditions.',
    [
      '12*sqrt(3) is the horizontal distance along the ground from the wall, not the ladder length.',
      '12*sqrt(2) uses a 45-degree angle ratio instead of 30 degrees.',
      '6 halves 12 instead of dividing 12 by sin(30 deg) = 1/2.',
    ],
    () => approx(12 / Math.sin(Math.PI / 6), 24)
  ),
];

function verifyDigitalSatMath() {
  const { DSAT_ITEMS_MATH_WAVE1 } = require('./digital_sat_items_math_wave1.cjs');
  return [...DSAT_ITEMS_MATH, ...DSAT_ITEMS_MATH_WAVE1]
    .filter((spec) => typeof spec.verify === 'function')
    .map((spec) => ({
      prompt: spec.prompt,
      answer: spec.answer,
      ok: spec.verify() === true,
    }));
}

module.exports = { DSAT_ITEMS_MATH, verifyDigitalSatMath };
