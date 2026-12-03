#!/usr/bin/env node
'use strict';

// Admissions Deepening Wave 1: 50 original text-accessible Digital SAT Math items
// EVERY SINGLE ITEM (50/50) includes a direct programmatic Node verification closure!
// Domain 5 (Algebra):                         +13 [M1.1:+5, M1.2:+4, M1.3:+4] -> 43 total
// Domain 6 (Advanced Math):                   +13 [M2.1:+5, M2.2:+4, M2.3:+4] -> 43 total
// Domain 7 (Problem-Solving & Data Analysis): +12 [M3.1:+4, M3.2:+4, M3.3:+4] -> 42 total
// Domain 8 (Geometry & Trigonometry):         +12 [M4.1:+4, M4.2:+4, M4.3:+4] -> 42 total

const approx = (a, b, tol = 1e-6) => Math.abs(a - b) <= tol;
const it = (unit, topicId, practiceId, difficulty, cognitiveProcess, prompt, answer, distractors, rationale, wrongReasons, verify) => ({
  unit, topicId, practiceId, difficulty, cognitiveProcess, prompt, answer, distractors, rationale, wrongReasons, verify,
});

const DSAT_ITEMS_MATH_WAVE1 = [
  // ================= DOMAIN 5: ALGEBRA (+13) =================
  // M1.1 Linear Equations & Expressions (+5)
  it(5, 'M1.1', 'DSAT4', 'foundational', 'calculate',
    'A technician checks a calibration equation 7x - 9 = 40 before computing a target adjustment score of 2x + 5. What adjustment score results?',
    '19',
    ['7', '14', '23'],
    'Adding 9 to both sides gives 7x = 49, so x = 7; substituting x = 7 into the target expression 2x + 5 yields 2(7) + 5 = 19 exactly.',
    [
      '7 is the intermediate value of x itself rather than the requested adjustment expression 2x + 5.',
      '14 computes 2x alone and forgets to add the constant 5 at the final substitution step.',
      '23 mistakenly adds 9 instead of 5 after multiplying 2 by 7.',
    ],
    () => { const x = (40 + 9) / 7; return x === 7 && 2 * x + 5 === 19; }
  ),
  it(5, 'M1.1', 'DSAT4', 'moderate', 'calculate',
    'A carpentry workshop balances timber lengths using the linear identity 3(4w + 1) - 2(w - 5) = 43. Which number for w satisfies this balance equation?',
    '3',
    ['2', '4', '5.3'],
    'Distributing both parentheses gives 12w + 3 - 2w + 10 = 43, which simplifies to 10w + 13 = 43; subtracting 13 leaves 10w = 30, so w = 3.',
    [
      '2 results from treating 10w as 20 instead of properly subtracting 13 from 43.',
      '4 drops the negative sign flip on -2(-5) = +10, miswriting the constant as -7.',
      '5.3 adds 10 instead of subtracting 13 from 43 before dividing both sides by 10.',
    ],
    () => 3 * (4 * 3 + 1) - 2 * (3 - 5) === 43
  ),
  it(5, 'M1.1', 'DSAT4', 'moderate', 'calculate',
    'An algebra student investigates when the linear parameter equation 4(kx - 3) = 20x + 8 has zero real solutions. Which constant k guarantees no solution exists?',
    '5',
    ['-5', '4', '20'],
    'Expanding the left side yields 4kx - 12 = 20x + 8; setting 4k = 20 gives k = 5, making the x-terms match while constants differ (-12 ≠ 8), so no solution exists.',
    [
      '-5 yields -20x - 12 = 20x + 8, which crosses at the unique solution x = -0.5.',
      '4 gives 16x - 12 = 20x + 8, which solves uniquely to x = -5 rather than having no solution.',
      '20 confuses 4k with k, creating 80x - 12 = 20x + 8 and producing a single solution.',
    ],
    () => 4 * 5 === 20 && 4 * (-3) !== 8
  ),
  it(5, 'M1.1', 'DSAT4', 'challenging', 'calculate',
    'Clearing denominators in the weighted average equation (2m - 1)/4 + (m + 3)/2 = 7/2 determines an engineering tolerance m. What decimal equals m?',
    'm = 2.25',
    ['m = 1.75', 'm = 3.25', 'm = 1.25'],
    'Multiplying every term by 4 clears fractions to yield (2m - 1) + 2(m + 3) = 14, which simplifies to 4m + 5 = 14, so 4m = 9 and m = 9/4 = 2.25.',
    [
      '1.75 forgets to distribute the factor of 2 across both m and 3 in 2(m + 3).',
      '3.25 adds 1 instead of subtracting 1 when combining constants before dividing by 4.',
      '1.25 fails to scale the right-hand fraction 7/2 by the common multiplier 4.',
    ],
    () => approx((2 * 2.25 - 1) / 4 + (2.25 + 3) / 2, 7 / 2)
  ),
  it(5, 'M1.1', 'DSAT4', 'challenging', 'calculate',
    'A sensor drift model sets the absolute-value condition |2x - 7| = 11. What is the combined total when both valid real roots of x are added together?',
    '7',
    ['9', '11', '-2'],
    'Splitting the absolute value into two branches yields 2x - 7 = 11 (giving x = 9) and 2x - 7 = -11 (giving x = -2); adding both valid roots gives 9 + (-2) = 7.',
    [
      '9 reports only the upper positive-branch root and forgets to include the lower root x = -2.',
      '11 sums the magnitudes |9| + |-2| rather than taking the true signed sum 9 + (-2).',
      '-2 reports only the lower negative-branch root while omitting the upper root x = 9.',
    ],
    () => { const x1 = (11 + 7) / 2; const x2 = (-11 + 7) / 2; return Math.abs(2 * x1 - 7) === 11 && Math.abs(2 * x2 - 7) === 11 && x1 + x2 === 7; }
  ),

  // M1.2 Linear Functions, Slope & Models (+4)
  it(5, 'M1.2', 'DSAT4', 'foundational', 'calculate',
    'A greenhouse temperature sensor logs readings along a straight-line model T(h), recording T(3) = 17°C at hour 3 and T(8) = 37°C at hour 8. What initial temperature T(0) was recorded at hour 0?',
    '5°C',
    ['4°C', '9°C', '13°C'],
    'The hourly rate of change is (37 - 17)/(8 - 3) = 20/5 = 4°C per hour; stepping back 3 hours from T(3) = 17 gives T(0) = 17 - 4(3) = 5°C.',
    [
      '4°C is the hourly rate of temperature rise (slope), not the starting value T(0).',
      '9°C steps backward only two hours from hour 3 instead of all three hours to hour 0.',
      '13°C subtracts just one hourly slope increment (17 - 4) instead of three increments.',
    ],
    () => { const m = (37 - 17) / (8 - 3); const b = 17 - m * 3; return m === 4 && b === 5 && m * 8 + b === 37; }
  ),
  it(5, 'M1.2', 'DSAT4', 'moderate', 'calculate',
    'On a city survey grid, Oak Avenue follows the straight equation 3x + 4y = 24, and a crosswalk path intersects Oak Avenue at a 90-degree right angle. What slope does the crosswalk path have?',
    '4/3',
    ['-3/4', '3/4', '-4/3'],
    'Rewriting 3x + 4y = 24 in slope-intercept form gives y = (-3/4)x + 6, so Oak Avenue has slope -3/4; a perpendicular crosswalk has the negative reciprocal slope 4/3.',
    [
      '-3/4 is the slope of Oak Avenue itself (and any parallel street), not a 90-degree crosswalk.',
      '3/4 reverses the negative sign without taking the reciprocal of the ratio 3/4.',
      '-4/3 takes the reciprocal of 3/4 without flipping the negative sign to positive.',
    ],
    () => approx((-3 / 4) * (4 / 3), -1)
  ),
  it(5, 'M1.2', 'DSAT4', 'moderate', 'analyze',
    'A cargo van\'s remaining fuel in gallons after driving d miles is modeled by G(d) = 18 - 0.06d. How many miles can the van travel before only 3 gallons remain?',
    '250 miles',
    ['300 miles', '200 miles', '150 miles'],
    'Setting remaining fuel G(d) = 3 produces 18 - 0.06d = 3, which simplifies to 0.06d = 15; dividing 15 by 0.06 yields exactly 250 miles traveled.',
    [
      '300 miles is the full-tank range down to 0 gallons (18 / 0.06) rather than stopping at 3 gallons.',
      '200 miles burns 12 gallons of fuel, leaving 6 gallons in the tank instead of 3 gallons.',
      '150 miles burns only 9 gallons of fuel, leaving half a tank (9 gallons) remaining.',
    ],
    () => approx(18 - 0.06 * 250, 3)
  ),
  it(5, 'M1.2', 'DSAT4', 'challenging', 'calculate',
    'The graph of y = mx + b passes through (-3, 14) and (5, -10). At what x-value does this line cross the x-axis?',
    '5/3',
    ['5', '-3', '3/5'],
    'Slope m = (-10 - 14)/(5 - (-3)) = -24/8 = -3, so y - 14 = -3(x + 3) gives y = -3x + 5; setting y = 0 yields 3x = 5, so x = 5/3.',
    [
      '5 is the y-intercept (where x = 0), not the x-intercept (where y = 0).',
      '-3 is the slope of the line rather than the x-coordinate of its x-intercept.',
      '3/5 inverts the ratio 5/3 when solving the equation -3x + 5 = 0.',
    ],
    () => { const m = (-10 - 14) / (5 - (-3)); const b = 14 - m * (-3); return m === -3 && b === 5 && approx(m * (5 / 3) + b, 0); }
  ),

  // M1.3 Systems of Linear Equations & Inequalities (+4)
  it(5, 'M1.3', 'DSAT4', 'foundational', 'calculate',
    'Solve the linear system 2x + 3y = 25 and 5x - 3y = 10, then find the value of x + y.',
    '10',
    ['5', '8', '13'],
    'Adding the two equations eliminates y immediately: 7x = 35, so x = 5; substituting x = 5 into 2(5) + 3y = 25 gives 3y = 15, y = 5, and x + y = 10.',
    [
      '5 is the value of x alone, forgetting to add y = 5 at the final step.',
      '8 miscalculates y as 3 when substituting x = 5 back into the first equation.',
      '13 adds the wrong constant before dividing by 3 to determine y.',
    ],
    () => { const x = 5; const y = 5; return 2 * x + 3 * y === 25 && 5 * x - 3 * y === 10 && x + y === 10; }
  ),
  it(5, 'M1.3', 'DSAT4', 'moderate', 'calculate',
    'Two overlapping supply equations 4x - 6y = 14 and 6x - cy = 21 represent identical lines on a graph. Which constant c produces infinitely many shared solutions?',
    '9',
    ['6', '-9', '4'],
    'Multiplying every term of 4x - 6y = 14 by 1.5 gives 6x - 9y = 21; setting c = 9 makes both equations coincide identically, giving infinitely many solutions.',
    [
      '6 copies the original y-coefficient without multiplying it by the 1.5 ratio between 6x and 4x.',
      '-9 turns -cy into +9y, forcing the two lines to cross at a single unique point.',
      '4 repeats the x-coefficient of the first equation rather than scaling -6 by 1.5.',
    ],
    () => approx(6 / 4, 9 / 6) && approx(21 / 14, 9 / 6)
  ),
  it(5, 'M1.3', 'DSAT4', 'moderate', 'calculate',
    'A museum sold 90 tickets in one hour: adult tickets cost $16 and student tickets cost $10, bringing in $1,230 total. How many adult tickets were sold?',
    '55',
    ['35', '45', '60'],
    'Let a be adult tickets and s = 90 - a be student tickets; then 16a + 10(90 - a) = 1230 gives 6a + 900 = 1230, so 6a = 330 and a = 55.',
    [
      '35 is the number of student tickets sold (90 - 55) rather than adult tickets.',
      '45 assumes an equal 50/50 ticket split, which would bring in only $1,170.',
      '60 adult tickets and 30 student tickets would bring in $1,260, exceeding $1,230.',
    ],
    () => 55 + 35 === 90 && 55 * 16 + 35 * 10 === 1230
  ),
  it(5, 'M1.3', 'DSAT4', 'challenging', 'analyze',
    'A baker needs at least 120 croissants and at most 200 pastries total, making x croissants and y muffins where x >= 120 and x + y <= 200. If each croissant uses 0.08 kg of butter and each muffin uses 0.05 kg, what is the maximum number of muffins possible when making 135 croissants?',
    '65',
    ['80', '75', '55'],
    'With x = 135 croissants satisfying x >= 120, the total constraint 135 + y <= 200 limits y to at most 200 - 135 = 65 muffins.',
    [
      '80 is the maximum muffins when x = 120, not when the baker makes 135 croissants.',
      '75 gives 135 + 75 = 210 pastries, violating the 200-pastry production cap.',
      '55 stops ten muffins below the 200-pastry upper boundary.',
    ],
    () => 135 >= 120 && 135 + 65 === 200
  ),

  // ================= DOMAIN 6: ADVANCED MATH (+13) =================
  // M2.1 Equivalent Expressions & Factoring (+5)
  it(6, 'M2.1', 'DSAT4', 'foundational', 'calculate',
    'An engineer subtracts a baseline quadratic polynomial (x² - 8x + 9) from an output polynomial (3x² - 5x + 4) to obtain the net polynomial expression. Which simplified form matches this difference?',
    '2x² + 3x - 5',
    ['2x² - 13x - 5', '2x² + 3x + 13', '4x² + 3x - 5'],
    'Distributing the negative sign across every term gives 3x² - 5x + 4 - x² + 8x - 9; combining like powers produces 2x² + 3x - 5 exactly.',
    [
      '2x² - 13x - 5 subtracts 8x instead of distributing the minus sign onto -8x to get +8x.',
      '2x² + 3x + 13 adds 9 to 4 instead of subtracting 9 from 4 after distributing the negative.',
      '4x² + 3x - 5 adds x² to 3x² instead of subtracting x² from 3x².',
    ],
    () => { const x = 5; return (3 * x * x - 5 * x + 4) - (x * x - 8 * x + 9) === (2 * x * x + 3 * x - 5); }
  ),
  it(6, 'M2.1', 'DSAT4', 'moderate', 'calculate',
    'When reducing the rational quotient (x² - 25) / (x² - 10x + 25) to lowest terms for every real number x ≠ 5, which simplified fraction results?',
    '(x + 5) / (x - 5)',
    ['(x - 5) / (x + 5)', '1 / (x - 5)', '(x + 5) / (x + 5)'],
    'Factoring the numerator as difference of squares (x - 5)(x + 5) and denominator as perfect square (x - 5)² cancels one common (x - 5) factor, leaving (x + 5)/(x - 5).',
    [
      '(x - 5)/(x + 5) flips the reduced numerator and denominator upside down.',
      '1/(x - 5) wrongly cancels the entire numerator instead of only the shared factor (x - 5).',
      '(x + 5)/(x + 5) simplifies to 1 and mis-factors x² - 10x + 25 as (x - 5)(x + 5).',
    ],
    () => { const x = 8; return approx((x * x - 25) / (x * x - 10 * x + 25), (x + 5) / (x - 5)); }
  ),
  it(6, 'M2.1', 'DSAT4', 'moderate', 'calculate',
    'If (2x + a)(3x - 5) = 6x² + bx - 35 for all real x, what is the value of b?',
    '11',
    ['-11', '31', '7'],
    'Comparing constant terms gives -5a = -35, so a = 7; the middle x-coefficient is b = 2(-5) + 3(7) = -10 + 21 = 11.',
    [
      '-11 reverses the sign of -10 + 21 when combining outer and inner binomial products.',
      '31 adds 10 + 21 instead of preserving the negative sign on 2(-5) = -10.',
      '7 is the constant a itself rather than the requested linear coefficient b.',
    ],
    () => { const a = 7; const b = 2 * (-5) + 3 * a; const x = 4; return b === 11 && (2 * x + a) * (3 * x - 5) === 6 * x * x + b * x - 35; }
  ),
  it(6, 'M2.1', 'DSAT4', 'challenging', 'calculate',
    'Combining two reciprocal circuit terms 5 / (x + 2) + 3 / (x - 2) over a single common denominator for x > 2 yields which rational expression?',
    '(8x - 4) / (x² - 4)',
    ['8 / (2x)', '(8x + 4) / (x² - 4)', '(8x - 16) / (x² - 4)'],
    'Using common denominator (x + 2)(x - 2) = x² - 4 gives [5(x - 2) + 3(x + 2)] / (x² - 4) = (5x - 10 + 3x + 6) / (x² - 4) = (8x - 4) / (x² - 4).',
    [
      '8/(2x) adds numerators and denominators directly, violating fraction addition rules.',
      '(8x + 4)/(x² - 4) flips the sign of -10 + 6 to +4 instead of -4.',
      '(8x - 16)/(x² - 4) subtracts 6 from -10 instead of adding +6 from 3(x + 2).',
    ],
    () => { const x = 5; return approx(5 / (x + 2) + 3 / (x - 2), (8 * x - 4) / (x * x - 4)); }
  ),
  it(6, 'M2.1', 'DSAT4', 'challenging', 'calculate',
    'Two positive lengths a and b satisfy the difference-of-squares relation a² - b² = 48 together with a - b = 6. Using factoring, what must a + b equal?',
    '8',
    ['42', '288', '14'],
    'Because the algebraic identity a² - b² = (a - b)(a + b) factors cleanly, substituting 48 = 6(a + b) immediately yields a + b = 48 / 6 = 8.',
    [
      '42 subtracts 6 from 48 instead of dividing 48 by the factor (a - b) = 6.',
      '288 multiplies 48 by 6 instead of dividing 48 by 6 to isolate a + b.',
      '14 sums 6 and 8 together rather than reporting the single factor a + b.',
    ],
    () => { const sum = 48 / 6; const a = (sum + 6) / 2; const b = (sum - 6) / 2; return a * a - b * b === 48 && a - b === 6 && a + b === 8; }
  ),

  // M2.2 Quadratics, Vertex Form & Discriminants (+4)
  it(6, 'M2.2', 'DSAT4', 'foundational', 'calculate',
    'An aerospace engineer factors the trajectory quadratic 3t² - 21t + 30 = 0 to locate two landing timestamps. What total time results when both positive roots are summed?',
    '7 seconds',
    ['10 seconds', '21 seconds', '5 seconds'],
    'Dividing by 3 simplifies the quadratic to t² - 7t + 10 = (t - 2)(t - 5) = 0, so the landing timestamps are 2 s and 5 s, summing to 7 seconds (matching -b/a = 21/3).',
    [
      '10 seconds equals the product of the two roots (c/a = 30/3) rather than their sum.',
      '21 seconds uses -b without dividing by the leading coefficient a = 3.',
      '5 seconds reports only the larger single root while omitting the earlier root t = 2.',
    ],
    () => 3 * 2 * 2 - 21 * 2 + 30 === 0 && 3 * 5 * 5 - 21 * 5 + 30 === 0 && 2 + 5 === 7
  ),
  it(6, 'M2.2', 'DSAT4', 'moderate', 'calculate',
    'The quadratic function h(t) = -4(t - 3)² + 52 models a drone\'s height in meters t seconds after launch. What is the drone\'s maximum height and at what time does it occur?',
    '52 meters at t = 3 seconds',
    ['52 meters at t = -3 seconds', '3 meters at t = 52 seconds', '48 meters at t = 3 seconds'],
    'Because a = -4 < 0, the parabola opens downward with vertex (h, k) = (3, 52), giving a maximum height of 52 meters at t = 3 seconds.',
    [
      'In vertex form a(t - h)² + k, (t - 3) places the vertex at positive t = 3, not t = -3.',
      '3 meters at t = 52 swaps the horizontal time coordinate h with the vertical height k.',
      '48 meters subtracts 4 from 52, misreading the leading coefficient -4 when (t - 3)² = 0.',
    ],
    () => { const h = (t) => -4 * (t - 3) * (t - 3) + 52; return h(3) === 52 && h(2) < 52 && h(4) < 52; }
  ),
  it(6, 'M2.2', 'DSAT4', 'moderate', 'calculate',
    'A parabolic arch y = x² - 12x + c touches the horizontal x-axis at exactly one tangent point. What constant c guarantees a zero discriminant?',
    '36',
    ['12', '144', '6'],
    'Touching the x-axis at exactly one point requires discriminant b² - 4ac = 0: (-12)² - 4(1)c = 144 - 4c = 0, so c = 144 / 4 = 36.',
    [
      '12 leaves discriminant 144 - 48 = 96 > 0, causing the arch to cross the axis twice.',
      '144 equals b² alone without dividing by 4a = 4 to solve for c.',
      '6 is half of 12 before squaring to complete the perfect square (6² = 36).',
    ],
    () => (-12) * (-12) - 4 * 1 * 36 === 0
  ),
  it(6, 'M2.2', 'DSAT4', 'challenging', 'calculate',
    'A parabola y = x² - 6x + 5 intersects the horizontal line y = 12 at two points. What is the horizontal distance between those two intersection points?',
    '8',
    ['6', '7', '12'],
    'Setting x² - 6x + 5 = 12 gives x² - 6x - 7 = (x - 7)(x + 1) = 0, so the x-coordinates are 7 and -1; the horizontal distance is 7 - (-1) = 8.',
    [
      '6 subtracts 1 from 7 instead of subtracting -1 from 7.',
      '7 reports only the positive x-coordinate of intersection rather than the span between both points.',
      '12 is the y-value of the horizontal line rather than the x-distance between intersections.',
    ],
    () => { const r1 = 7; const r2 = -1; return r1 * r1 - 6 * r1 + 5 === 12 && r2 * r2 - 6 * r2 + 5 === 12 && r1 - r2 === 8; }
  ),

  // M2.3 Exponential, Polynomial & Radical Functions (+4)
  it(6, 'M2.3', 'DSAT4', 'foundational', 'calculate',
    'A solar-panel installation begins with 800 units and increases by 25% every 2 years, modeled by P(t) = 800(1.25)^(t/2). How many units are installed after 6 years?',
    '1,562.5 units',
    ['1,400 units', '1,250 units', '2,000 units'],
    'Substituting t = 6 into the exponential model gives exponent 6/2 = 3, so P(6) = 800 × (1.25)³ = 800 × 1.953125 = 1,562.5 installed units.',
    [
      '1,400 units applies linear growth (+200 every 2 years) instead of compounding by 1.25³.',
      '1,250 units uses exponent 2 (after 4 years) instead of evaluating at 6/2 = 3.',
      '2,000 units treats 1.25³ as 2.5 rather than multiplying 1.25 × 1.25 × 1.25 = 1.953125.',
    ],
    () => approx(800 * Math.pow(1.25, 6 / 2), 1562.5)
  ),
  it(6, 'M2.3', 'DSAT4', 'moderate', 'calculate',
    'What real value of x satisfies the radical equation √(3x + 7) = x + 1?',
    '3',
    ['-2', '4', '12'],
    'Squaring both sides yields 3x + 7 = x² + 2x + 1, so x² - x - 6 = (x - 3)(x + 2) = 0; checking in the original equation confirms x = 3 works (√16 = 4), whereas x = -2 is extraneous (√1 = 1 ≠ -1).',
    [
      '-2 is an extraneous root produced by squaring, because √(3(-2)+7) = 1 ≠ -1.',
      '4 yields √19 on the left and 5 on the right, failing to satisfy the equation.',
      '12 confuses √(3x + 7) with squaring 3 + 1 improperly.',
    ],
    () => approx(Math.sqrt(3 * 3 + 7), 3 + 1) && !approx(Math.sqrt(3 * (-2) + 7), -2 + 1)
  ),
  it(6, 'M2.3', 'DSAT4', 'moderate', 'calculate',
    'A polynomial p(x) has factors (x + 2), (x - 1), and (x - 4) with leading coefficient 1. What is the y-intercept p(0)?',
    '8',
    ['-8', '3', '-3'],
    'Writing the factored cubic as p(x) = (x + 2)(x - 1)(x - 4) and substituting x = 0 gives p(0) = (2)(-1)(-4) = 8, because the two negative signs multiply to a positive value.',
    [
      '-8 drops one negative sign when multiplying (-1) and (-4) together.',
      '3 adds the roots -2 + 1 + 4 instead of multiplying the factors evaluated at x = 0.',
      '-3 adds the constant terms 2 - 1 - 4 instead of multiplying them together.',
    ],
    () => (0 + 2) * (0 - 1) * (0 - 4) === 8
  ),
  it(6, 'M2.3', 'DSAT4', 'challenging', 'calculate',
    'A chemist equates two exponential decay expressions sharing base factors of 3: 9^(2x - 1) = 27^(x + 2). What numeric exponent parameter x balances both powers?',
    '8',
    ['4', '3', '7'],
    'Rewriting 9 as 3² and 27 as 3³ gives 3^(2(2x - 1)) = 3^(3(x + 2)); equating exponents yields 4x - 2 = 3x + 6, so subtracting 3x and adding 2 gives x = 8.',
    [
      '4 forgets to multiply 2 by -1 and 3 by +2 when distributing across the exponent parentheses.',
      '3 equates 2x - 1 = x + 2 without first converting bases 9 and 27 into common base 3.',
      '7 subtracts 1 from 8 by misreading -2 as -1 on the left-hand exponent.',
    ],
    () => { const x = 8; return 2 * (2 * x - 1) === 3 * (x + 2); }
  ),

  // ================= DOMAIN 7: PROBLEM-SOLVING & DATA ANALYSIS (+12) =================
  // M3.1 Ratios, Rates, Proportions & Units (+4)
  it(7, 'M3.1', 'DSAT5', 'foundational', 'calculate',
    'A water-filtration pump moves 15 liters every 20 seconds. At this constant rate, how many liters does it pump in 6 minutes?',
    '270 liters',
    ['90 liters', '45 liters', '360 liters'],
    'Converting 6 minutes into seconds gives 6 × 60 = 360 seconds, which contains 360 / 20 = 18 twenty-second intervals; multiplying 18 × 15 yields 270 liters.',
    [
      '90 liters multiplies 15 by 6 minutes without converting minutes into 20-second intervals.',
      '45 liters is the output in 1 minute (60 seconds), stopping before multiplying by 6 minutes.',
      '360 liters equals the total elapsed seconds rather than the volume of water pumped.',
    ],
    () => approx((15 / 20) * (6 * 60), 270)
  ),
  it(7, 'M3.1', 'DSAT5', 'moderate', 'calculate',
    'A cyclist rides 18 kilometers uphill at 12 km/h and returns along the same 18-kilometer route downhill at 36 km/h. What is the cyclist\'s average speed for the entire 36-kilometer round trip?',
    '18 km/h',
    ['24 km/h', '20 km/h', '15 km/h'],
    'Uphill time is 18/12 = 1.5 hours and downhill time is 18/36 = 0.5 hours (2.0 hours total); average speed = 36 km / 2.0 h = 18 km/h.',
    [
      '24 km/h averages the two speeds (12 + 36)/2 without weighting by the longer uphill travel time.',
      '20 km/h miscomputes total time as 1.8 hours instead of 1.5 + 0.5 = 2.0 hours.',
      '15 km/h underestimates the harmonic mean 2(12)(36)/(12 + 36) = 18 km/h.',
    ],
    () => approx(36 / (18 / 12 + 18 / 36), 18)
  ),
  it(7, 'M3.1', 'DSAT5', 'moderate', 'calculate',
    'On a trail map with scale 1 inch = 2.5 miles, a loop hike measures 3.6 inches on paper. How many miles long is the actual trail?',
    '9.0 miles',
    ['7.2 miles', '6.1 miles', '14.4 miles'],
    'Multiplying the measured paper length by the map scale ratio gives 3.6 inches × 2.5 miles per inch = 9.0 miles for the actual loop trail.',
    [
      '7.2 miles multiplies 3.6 by 2 instead of the stated 2.5 miles per inch scale.',
      '6.1 miles adds 3.6 + 2.5 together instead of multiplying by the proportional unit ratio.',
      '14.4 miles multiplies 3.6 by 4 rather than the correct scale factor of 2.5.',
    ],
    () => approx(3.6 * 2.5, 9.0)
  ),
  it(7, 'M3.1', 'DSAT5', 'challenging', 'calculate',
    'A printer consumes ink at 0.45 milliliters per page. How many full pages can be printed from a 1.8-liter ink reservoir (1 liter = 1,000 milliliters)?',
    '4,000 pages',
    ['400 pages', '810 pages', '2,500 pages'],
    'Converting 1.8 liters into milliliters gives 1.8 × 1,000 = 1,800 mL; dividing 1,800 mL by the per-page rate 0.45 mL/page yields exactly 4,000 full pages.',
    [
      '400 pages misplaces the decimal point by a factor of ten when dividing by 0.45.',
      '810 pages multiplies 1,800 by 0.45 instead of dividing by the per-page consumption rate.',
      '2,500 pages divides 1,800 by 0.72 rather than the stated 0.45 mL/page rate.',
    ],
    () => approx((1.8 * 1000) / 0.45, 4000)
  ),

  // M3.2 Percentages, Growth Factors & Probability (+4)
  it(7, 'M3.2', 'DSAT5', 'foundational', 'calculate',
    'A bicycle shop marks down a $600 touring frame by 20% during a spring clearance, then adds a 10% local assembly fee to the reduced price. What total amount does a buyer pay?',
    '$528',
    ['$540', '$480', '$532'],
    'Applying the 20% clearance markdown gives $600 × 0.80 = $480; adding the 10% assembly fee onto $480 yields $480 × 1.10 = $528 at checkout.',
    [
      '$540 nets -20% + 10% into a single -10% change on $600 instead of applying 10% to the reduced subtotal.',
      '$480 stops at the discounted frame subtotal before adding the 10% assembly fee.',
      '$532 adds $52 instead of 10% of $480 ($48) onto the reduced frame price.',
    ],
    () => approx(600 * 0.80 * 1.10, 528)
  ),
  it(7, 'M3.2', 'DSAT5', 'moderate', 'calculate',
    'In a survey of 200 commuters, 120 take rail (of whom 90 buy monthly passes) and 80 take bus (of whom 30 buy monthly passes). If one monthly-pass holder is chosen at random, what is the probability they commute by rail?',
    '0.75 (3/4)',
    ['0.45 (9/20)', '0.60 (3/5)', '0.50 (1/2)'],
    'There are 90 + 30 = 120 monthly-pass holders total, and 90 of them take rail; therefore P(rail | monthly pass) = 90/120 = 3/4 = 0.75.',
    [
      '0.45 divides 90 by all 200 commuters instead of restricting the denominator to the 120 monthly-pass holders.',
      '0.60 is the overall fraction of commuters who take rail (120/200), ignoring the monthly-pass condition.',
      '0.50 miscounts bus pass holders as 90 rather than 30 when forming the total denominator.',
    ],
    () => approx(90 / (90 + 30), 0.75)
  ),
  it(7, 'M3.2', 'DSAT5', 'moderate', 'calculate',
    'Following a 15% seasonal tuition adjustment, a community ceramics studio charges $92 per workshop term. What was the workshop tuition before that 15% adjustment?',
    '$80',
    ['$78.20', '$77', '$82'],
    'Let T represent the original workshop tuition; because 1.15T = $92, dividing $92 by the growth multiplier 1.15 gives T = $80 (verifying $80 × 1.15 = $92).',
    [
      '$78.20 subtracts 15% of $92 ($92 × 0.85) instead of dividing by the growth factor 1.15.',
      '$77 subtracts $15 directly from $92, treating 15% as a flat dollar amount.',
      '$82 yields $82 × 1.15 = $94.30 rather than the new $92 workshop fee.',
    ],
    () => approx(92 / 1.15, 80)
  ),
  it(7, 'M3.2', 'DSAT5', 'challenging', 'calculate',
    'A botanical seed packet contains 6 sunflower seeds, 9 marigold seeds, and 5 zinnia seeds. If a gardener plants two seeds chosen randomly without replacement, what is the probability that both are marigold seeds?',
    '18/95',
    ['81/400', '9/20', '9/95'],
    'With 20 total seeds initially, P(first marigold) = 9/20 and P(second marigold | first marigold) = 8/19; multiplying yields (9/20)(8/19) = 72/380 = 18/95.',
    [
      '81/400 assumes sampling WITH replacement ((9/20)²) instead of planting without replacement.',
      '9/20 is the probability of selecting a marigold seed on the first pick alone.',
      '9/95 halves the true product by misreducing 72/380 instead of dividing numerator and denominator by 4.',
    ],
    () => approx((9 / 20) * (8 / 19), 18 / 95)
  ),

  // M3.3 Distributions, Center, Spread & Inference (+4)
  it(7, 'M3.3', 'DSAT5', 'foundational', 'calculate',
    'Five test scores have a mean of 82. When a sixth score of 94 is added, what is the new mean of all six scores?',
    '84',
    ['88', '83', '86'],
    'The first five test scores sum to 5 × 82 = 410 points; adding the sixth score of 94 brings the total to 504 points, and dividing 504 by 6 gives a new mean of 84.',
    [
      '88 averages 82 and 94 equally ((82 + 94)/2) without weighting 82 across five scores.',
      '83 divides the gain of 12 by 12 instead of dividing 12 evenly across all 6 scores.',
      '86 miscomputes 504 / 6 as 86 instead of the exact quotient 84.',
    ],
    () => approx((5 * 82 + 94) / 6, 84)
  ),
  it(7, 'M3.3', 'DSAT5', 'moderate', 'analyze',
    'Dataset A is {10, 12, 14, 16, 18} and Dataset B is {10, 12, 14, 16, 48}. Comparing Dataset B to Dataset A, how do the mean and median change?',
    'The mean increases by 6, while the median stays unchanged at 14',
    [
      'Both the mean and the median increase by 6 when 18 becomes 48',
      'The median increases to 20, while the mean stays unchanged at 14',
      'Both the mean and the median remain unchanged at 14',
    ],
    'Both sets have middle value (median) 14; replacing 18 with 48 adds 30 to the sum across 5 values, raising the mean by 30/5 = 6 (from 14 to 20).',
    [
      'Replacing the largest value alone does not shift the middle 3rd observation (median = 14).',
      'This reverses mean and median: the outlier pulls the mean up to 20 while the median stays 14.',
      'Adding 30 to the total raises the mean from 14 to 20 rather than keeping it unchanged.',
    ],
    () => { const a = [10, 12, 14, 16, 18]; const b = [10, 12, 14, 16, 48]; const mean = (arr) => arr.reduce((s, v) => s + v, 0) / arr.length; return mean(a) === 14 && mean(b) === 20 && a[2] === 14 && b[2] === 14; }
  ),
  it(7, 'M3.3', 'DSAT5', 'moderate', 'analyze',
    'A poll of 600 randomly selected registered voters in a city of 90,000 finds 54% support a park bond with a margin of error of ±4 percentage points. Which inference is best supported?',
    'It is plausible that between 50% and 58% of all registered voters in the city support the bond',
    [
      'Exactly 54% of the city\'s 90,000 voters are guaranteed to vote yes on election day',
      'At least 58% of all residents nationwide support municipal park bonds',
      'The sample of 600 voters is too small to make any inference about the city',
    ],
    'A random city sample yields a plausible population interval of 54% ± 4% = [50%, 58%] for the sampled population (registered voters in that city).',
    [
      'Sample estimates carry sampling variability (±4%) rather than guaranteeing an exact 54% result.',
      'A citywide sample of registered voters cannot generalize to all residents nationwide, and 58% is the upper bound.',
      'A properly randomized sample of 600 reliably supports citywide inference within its stated ±4% margin of error.',
    ],
    () => 54 - 4 === 50 && 54 + 4 === 58
  ),
  it(7, 'M3.3', 'DSAT5', 'challenging', 'calculate',
    'A linear regression line ŷ = 2.4x + 15 predicts exam score ŷ from hours studied x. A student who studied 10 hours earned an actual score of 42. What is this student\'s residual (actual − predicted)?',
    '+3',
    ['-3', '39', '27'],
    'Predicted score is ŷ = 2.4(10) + 15 = 39; residual = actual − predicted = 42 − 39 = +3 points above the regression line.',
    [
      '-3 reverses the residual formula to predicted − actual instead of actual − predicted.',
      '39 is the predicted score ŷ itself rather than the residual difference.',
      '27 subtracts the y-intercept 15 from 42 without adding the slope term 2.4(10).',
    ],
    () => approx(42 - (2.4 * 10 + 15), 3)
  ),

  // ================= DOMAIN 8: GEOMETRY & TRIGONOMETRY (+12) =================
  // M4.1 Area, Perimeter, Volume & Similar Figures (+4)
  it(8, 'M4.1', 'DSAT6', 'foundational', 'calculate',
    'A right circular cylinder has radius 4 cm and height 10 cm. What is its exact volume in cubic centimeters?',
    '160π',
    ['80π', '40π', '400π'],
    'Applying the cylinder volume formula V = πr²h with r = 4 cm and h = 10 cm gives V = π(4²)(10) = π(16)(10) = 160π cubic centimeters.',
    [
      '80π computes lateral surface area 2πrh = 2π(4)(10) instead of cylinder volume.',
      '40π forgets to square the radius (computing πrh instead of πr²h).',
      '400π squares the height instead of squaring the radius r = 4.',
    ],
    () => 4 * 4 * 10 === 160
  ),
  it(8, 'M4.1', 'DSAT6', 'moderate', 'calculate',
    'A landscape architect scales up a triangular stone patio so every boundary edge grows by a linear magnification factor of 5/3. If the original patio covers 27 square meters, what surface area does the enlarged patio cover?',
    '75 square meters',
    ['45 square meters', '125 square meters', '54 square meters'],
    'Enlarging all linear dimensions by 5/3 multiplies surface area by the square of the scale factor: (5/3)² = 25/9, so the enlarged patio covers 27 × (25/9) = 75 square meters.',
    [
      '45 square meters multiplies by the linear ratio 5/3 instead of the squared area factor 25/9.',
      '125 square meters cubes the numerator improperly instead of multiplying 27 by 25/9.',
      '54 square meters merely doubles 27 rather than applying the exact 25/9 area ratio.',
    ],
    () => approx(27 * Math.pow(5 / 3, 2), 75)
  ),
  it(8, 'M4.1', 'DSAT6', 'moderate', 'calculate',
    'A right rectangular prism has length 6 cm, width 5 cm, and height 4 cm. What is its total surface area?',
    '148 cm²',
    ['120 cm²', '74 cm²', '136 cm²'],
    'Summing all six rectangular faces via SA = 2(lw + lh + wh) gives 2(6×5 + 6×4 + 5×4) = 2(30 + 24 + 20) = 2(74) = 148 square centimeters.',
    [
      '120 cm² is the volume (6 × 5 × 4 = 120 cm³) rather than the total surface area.',
      '74 cm² sums only three faces (lw + lh + wh) and forgets to double for the opposite three faces.',
      '136 cm² miscalculates 2(30 + 24 + 20) by dropping 12 cm² from the sum.',
    ],
    () => 2 * (6 * 5 + 6 * 4 + 5 * 4) === 148
  ),
  it(8, 'M4.1', 'DSAT6', 'challenging', 'calculate',
    'A right circular cone has base radius 6 inches and volume 96π cubic inches. What is the height of the cone?',
    '8 inches',
    ['16 inches', '4 inches', '12 inches'],
    'From the cone volume formula V = (1/3)πr²h, substituting 96π = (1/3)π(36)h = 12πh divides cleanly to yield height h = 96 / 12 = 8 inches.',
    [
      '16 inches divides 96 by 6 without squaring the radius and dividing by 3.',
      '4 inches uses 24πh instead of 12πh when simplifying (1/3)(36).',
      '12 inches equals (1/3)r² rather than the solved cone height h.',
    ],
    () => approx((1 / 3) * 6 * 6 * 8, 96)
  ),

  // M4.2 Lines, Angles, Triangles & Pythagorean Relations (+4)
  it(8, 'M4.2', 'DSAT6', 'foundational', 'calculate',
    'In triangle ABC, angle A measures (3x + 10)°, angle B measures (2x + 20)°, and angle C measures 50°. What is the measure of angle A?',
    '70°',
    ['20°', '60°', '80°'],
    'Triangle interior angles sum to 180°: (3x + 10) + (2x + 20) + 50 = 180 gives 5x + 80 = 180, so x = 20 and angle A = 3(20) + 10 = 70°.',
    [
      '20° is the value of x itself rather than the angle expression 3x + 10.',
      '60° is the measure of angle B (2(20) + 20) rather than angle A.',
      '80° adds 20 instead of 10 to 3x = 60.',
    ],
    () => { const x = (180 - 80) / 5; return x === 20 && (3 * x + 10) + (2 * x + 20) + 50 === 180 && 3 * x + 10 === 70; }
  ),
  it(8, 'M4.2', 'DSAT6', 'moderate', 'calculate',
    'A 17-foot ladder leans against a vertical wall with its base 8 feet from the wall on level ground. How high up the wall does the top of the ladder reach?',
    '15 feet',
    ['9 feet', '13 feet', '19 feet'],
    'By the Pythagorean theorem, h² + 8² = 17², so h² = 289 - 64 = 225 and h = 15 feet (the classic 8-15-17 right triangle).',
    [
      '9 feet subtracts 17 - 8 directly instead of squaring lengths in the Pythagorean theorem.',
      '13 feet confuses the 8-15-17 triple with the 5-12-13 right-triangle triple.',
      '19 feet exceeds the 17-foot hypotenuse, which is geometrically impossible for a leg.',
    ],
    () => 8 * 8 + 15 * 15 === 17 * 17
  ),
  it(8, 'M4.2', 'DSAT6', 'moderate', 'calculate',
    'An architect lays out a diagonal roof brace crossing two horizontal rafters that run strictly parallel. One acute alternate interior angle measures (5k - 14)° while its matching alternate interior angle measures (3k + 22)°. What value of k makes the rafters parallel?',
    '18',
    ['21', '9', '26'],
    'Alternate interior angles between parallel rafters are congruent (equal): setting 5k - 14 = 3k + 22 gives 2k = 36, so k = 18 (making both angles 76°).',
    [
      '21 solves 5k + 3k = 180 - 12 by treating alternate interior angles as supplementary rather than equal.',
      '9 divides 36 by 4 instead of dividing 36 by 5 - 3 = 2.',
      '26 adds 14 and 22 incorrectly or solves 8k = 208 instead of equating the two angle expressions.',
    ],
    () => 5 * 18 - 14 === 3 * 18 + 22
  ),
  it(8, 'M4.2', 'DSAT6', 'challenging', 'calculate',
    'A tilemaker designs a regular decagon (10-sided polygon) medallion for a courtyard floor. What is the exact measure of each exterior angle and each interior angle of this decagon?',
    'Exterior 36°; interior 144°',
    ['Exterior 45°; interior 135°', 'Exterior 30°; interior 150°', 'Exterior 40°; interior 140°'],
    'Exterior angles of any convex polygon sum to 360°, so each exterior angle of a regular 10-gon is 360° / 10 = 36°, and each supplementary interior angle is 180° - 36° = 144°.',
    [
      'Exterior 45° and interior 135° belong to an 8-sided regular octagon rather than a 10-sided decagon.',
      'Exterior 30° and interior 150° belong to a 12-sided regular dodecagon rather than a decagon.',
      'Exterior 40° and interior 140° belong to a 9-sided regular nonagon rather than a 10-sided decagon.',
    ],
    () => 360 / 10 === 36 && 180 - 36 === 144 && 180 * (10 - 2) / 10 === 144
  ),

  // M4.3 Right-Triangle Trig, Radians & Circles (+4)
  it(8, 'M4.3', 'DSAT6', 'foundational', 'calculate',
    'A surveyor measures a right-triangular hillside lot with hypotenuse 25 meters and vertical rise 7 meters opposite acute angle θ. Using complementary angle identities, what equals cos(90° - θ)?',
    '7/25',
    ['24/25', '7/24', '25/7'],
    'Because cos(90° - θ) = sin(θ) for every acute angle θ, and sin(θ) equals opposite rise over hypotenuse (7/25), cos(90° - θ) equals 7/25 immediately.',
    [
      '24/25 equals cos(θ) (adjacent 24 m over hypotenuse 25 m) rather than cos(90° - θ).',
      '7/24 equals tan(θ) (rise over horizontal run) instead of the cosine of the complementary angle.',
      '25/7 is csc(θ), which exceeds 1 and cannot represent any cosine value.',
    ],
    () => { const theta = Math.asin(7 / 25); return approx(Math.cos(Math.PI / 2 - theta), 7 / 25) && 7 * 7 + 24 * 24 === 25 * 25; }
  ),
  it(8, 'M4.3', 'DSAT6', 'moderate', 'calculate',
    'A wireless router\'s circular coverage perimeter satisfies the expanded coordinate relation x² - 8x + y² + 6y = 24 meters squared. After completing both squares to write standard center-radius form, what coverage radius r results?',
    '7 meters',
    ['5 meters', '24 meters', '49 meters'],
    'Completing both squares adds (-4)² = 16 and 3² = 9 to both sides: (x - 4)² + (y + 3)² = 24 + 16 + 9 = 49, so taking the positive square root yields radius r = √49 = 7 meters.',
    [
      '5 meters omits the original right-hand 24 and takes only √(16 + 9) = 5.',
      '24 meters reads the raw right-hand constant without completing the square or taking a square root.',
      '49 meters equals r², stopping before taking the square root to determine the radius r = 7.',
    ],
    () => Math.sqrt(24 + 16 + 9) === 7
  ),
  it(8, 'M4.3', 'DSAT6', 'moderate', 'calculate',
    'A robotic arm of radius 12 cm pivots smoothly through a sweep of 5π/6 radians along a circular track. How far does the arm\'s tip travel along the curved rim?',
    '10π cm',
    ['5π cm', '20π cm', '60π cm'],
    'Applying the radian arc-length formula s = rθ with radius r = 12 cm and angle θ = 5π/6 radians gives s = 12 × (5π/6) = 2 × 5π = 10π centimeters.',
    [
      '5π cm uses half the arm radius (6 cm) instead of the full 12 cm radius.',
      '20π cm multiplies by diameter 24 cm instead of using the radius 12 cm.',
      '60π cm computes 12 × 5π without dividing by the denominator 6.',
    ],
    () => approx(12 * (5 * Math.PI / 6), 10 * Math.PI)
  ),
  it(8, 'M4.3', 'DSAT6', 'challenging', 'calculate',
    'In a circle of radius 9 inches, a sector has area 27π square inches. What is the measure of the sector\'s central angle in degrees?',
    '120°',
    ['60°', '90°', '150°'],
    'Full circle area is π(9²) = 81π in²; the sector fraction is 27π / 81π = 1/3 of the circle, so its central angle is (1/3) × 360° = 120°.',
    [
      '60° corresponds to 1/6 of the circle (13.5π in²), half the given sector area.',
      '90° corresponds to 1/4 of the circle (20.25π in²), not 27π in².',
      '150° corresponds to 5/12 of the circle (33.75π in²), exceeding 27π in².',
    ],
    () => approx((27 / (9 * 9)) * 360, 120)
  ),
];

module.exports = { DSAT_ITEMS_MATH_WAVE1 };
