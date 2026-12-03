'use strict';

// Admissions Deepening Wave 3 Finale: 50 original text-accessible Digital PSAT/NMSQT Math items
// EVERY SINGLE ITEM (50/50) includes an executable mathCheck() verified directly in Node!
// - Domain 5 Algebra (5.1:+7, 5.2:+7 -> +14, 44 total)
// - Domain 6 Advanced Math (6.1:+7, 6.2:+6 -> +13, 38 total)
// - Domain 7 Problem-Solving & Data Analysis (7.1:+6, 7.2:+6 -> +12, 37 total; incl. 4 NMSC Selection-Index items)
// - Domain 8 Geometry & Trigonometry (8.1:+6, 8.2:+5 -> +11, 31 total)
// Zero overlaps with Digital SAT (340), ACT (320), GRE (320), GMAT (320), AP Precalc/Calc AB/Stats/Eng Lang.

const { assertClose, selectionIndex } = require('./psat_nmsqt_blueprint.cjs');

function mk(unit, topicId, practiceId, difficulty, cognitiveProcess, prompt, answer, distractors, rationale, wrongReasons, mathCheck) {
  return { unit, topicId, practiceId, difficulty, cognitiveProcess, prompt, answer, distractors, rationale, wrongReasons, mathCheck };
}

const PSAT_ITEMS_MATH_WAVE3 = [
  // ================= DOMAIN 5: ALGEBRA (+14) =================
  // 5.1 Linear Equations, Functions & Rate Interpretation (+7)
  mk(5, '5.1', 'M1', 'foundational', 'Interpret slope and y-intercept of a linear membership plan',
    'A neighborhood makerspace charges total monthly dues modeled by D(h) = 12h + 35 dollars, where h is hours booked on the laser cutter. What does the number 35 signify in this cost model?',
    'A $35 flat monthly membership fee charged before booking any laser-cutter hours.',
    [
      'A $35 hourly usage charge multiplied by every laser-cutter hour booked.',
      'The maximum 35 laser-cutter hours allowed for any member in a single month.',
      'A $35 rebate deducted automatically once a member finishes twelve hours.',
    ],
    'In the linear equation D(h) = 12h + 35, setting h = 0 yields D(0) = 35, which represents the fixed $35 monthly base fee independent of laser-cutter hours.',
    [
      'The hourly usage rate is the slope $12 per hour, not the fixed constant $35.',
      'The constant 35 is measured in dollars of dues, not a ceiling on monthly hours.',
      'The positive sign +35 adds a flat upfront fee rather than subtracting a rebate.',
    ],
    () => assertClose(12 * 0 + 35, 35, 1e-9, 'psat-w3-5.1-1')
  ),
  mk(5, '5.1', 'M1', 'foundational', 'Solve a multi-step linear equation for a scaled quantity',
    'A robotics club balances axle torque via the linear formula 5r - 8 = 27. What numerical output does the scaled target 3r + 4 produce?',
    '25',
    ['7', '21', '29'],
    'Adding 8 to both sides of 5r - 8 = 27 yields 5r = 35, so r = 7; substituting r = 7 into 3r + 4 produces 3(7) + 4 = 21 + 4 = 25.',
    [
      '7 is the intermediate solution for r alone rather than the requested expression 3r + 4.',
      '21 computes 3r = 3(7) and stops before adding the constant +4.',
      '29 mistakenly adds 8 instead of 4 onto 21 at the final step.',
    ],
    () => { const r = (27 + 8) / 5; assertClose(3 * r + 4, 25, 1e-9, 'psat-w3-5.1-2'); }
  ),
  mk(5, '5.1', 'M1', 'moderate', 'Determine vertical intercept from two table points of a battery drain',
    'A weather balloon battery drains linearly during ascent, holding 82% charge after 3 minutes and 64% charge after 6 minutes. What charge percentage did the battery hold at launch (t = 0 minutes)?',
    '100%',
    ['94%', '88%', '96%'],
    'The constant drain rate is (64 - 82)/(6 - 3) = -18/3 = -6% per minute; stepping backward 3 minutes from t = 3 gives 82% + 3(6%) = 100% at t = 0.',
    [
      '94% steps back only two minutes (+12%) from t = 3 instead of all three minutes.',
      '88% adds just one minute of charge (+6%) instead of three full minutes.',
      '96% miscomputes the drain rate as -4.67% per minute instead of -6% per minute.',
    ],
    () => { const m = (64 - 82) / (6 - 3); assertClose(82 - m * 3, 100, 1e-9, 'psat-w3-5.1-3'); }
  ),
  mk(5, '5.1', 'M1', 'moderate', 'Find x-intercept of a linear drainage model',
    'An aquarium siphon reduces water height in centimeters according to H(m) = 45 - 1.5m after m minutes. After how many minutes does the tank reach a height of 9 centimeters?',
    '24 minutes',
    ['30 minutes', '18 minutes', '36 minutes'],
    'Setting H(m) = 9 yields 45 - 1.5m = 9, so 1.5m = 36; dividing 36 by 1.5 gives exactly m = 24 minutes to reach 9 centimeters.',
    [
      '30 minutes empties the tank completely to 0 cm (45 / 1.5) instead of stopping at 9 cm.',
      '18 minutes drains only 27 cm, leaving 18 cm of water remaining in the aquarium.',
      '36 minutes equals the height drop (45 - 9 = 36 cm) before dividing by 1.5 cm/min.',
    ],
    () => assertClose(45 - 1.5 * 24, 9, 1e-9, 'psat-w3-5.1-4')
  ),
  mk(5, '5.1', 'M1', 'moderate', 'Compute slope of a parallel footpath on a campus grid',
    'On a campus coordinate map, Birch Walk follows the line 5x - 2y = 18. A new shaded bikeway runs strictly parallel to Birch Walk through point (4, 1). What is the y-intercept of the new bikeway?',
    '-9',
    ['-18', '11', '9'],
    'Rewriting 5x - 2y = 18 gives y = 2.5x - 9, so parallel slope is m = 2.5; plugging (4, 1) into y = 2.5x + b gives 1 = 10 + b, yielding b = -9.',
    [
      '-18 uses the raw constant 18 from standard form without dividing by -2 or using point (4, 1).',
      '11 adds 10 + 1 instead of subtracting 10 from 1 when isolating b.',
      '9 reverses the sign of the y-intercept -9 when subtracting 10 from 1 in the slope-intercept equation.',
    ],
    () => { const m = 5 / 2; const b = 1 - m * 4; assertClose(b, -9, 1e-9, 'psat-w3-5.1-5'); }
  ),
  mk(5, '5.1', 'M1', 'challenging', 'Identify parameter causing zero solutions in a linear identity',
    'A student tests when the linear equation 6(px + 2) - 4x = 14x + 5 has no real solution for x. Which constant value of p makes both sides parallel with unequal constants?',
    '3',
    ['7/3', '2', '18'],
    'Simplifying the left side gives (6p - 4)x + 12 = 14x + 5; setting x-coefficients equal yields 6p - 4 = 14, so 6p = 18 and p = 3, leaving 12 = 5 (no solution).',
    [
      '7/3 sets 6p = 14 directly and forgets to include the -4x term on the left side.',
      '2 yields 8x + 12 = 14x + 5, which crosses at the unique solution x = 7/6.',
      '18 equals 6p rather than dividing by 6 to isolate p = 3.',
    ],
    () => assertClose(6 * 3 - 4, 14, 1e-9, 'psat-w3-5.1-6')
  ),
  mk(5, '5.1', 'M1', 'challenging', 'Solve a linear absolute-value equation for positive root',
    'A metal rod cut to target length L satisfies the inspection tolerance |3L - 24| = 15 millimeters. What is the difference between the longest and shortest lengths L that hit this exact boundary?',
    '10 mm',
    ['5 mm', '13 mm', '15 mm'],
    'Solving 3L - 24 = 15 gives L = 13 mm and 3L - 24 = -15 gives L = 3 mm; the span between longest and shortest boundary lengths is 13 - 3 = 10 millimeters.',
    [
      '5 mm is only half the span (distance 15/3 from the center 8 mm) rather than the full difference.',
      '13 mm reports only the upper boundary length without subtracting the lower boundary 3 mm.',
      '15 mm forgets to divide the absolute-value deviation by the coefficient 3.',
    ],
    () => { const hi = (24 + 15) / 3; const lo = (24 - 15) / 3; assertClose(hi - lo, 10, 1e-9, 'psat-w3-5.1-7'); }
  ),

  // 5.2 Linear Systems & Two-Variable Inequality Models (+7)
  mk(5, '5.2', 'M1', 'foundational', 'Solve a linear system by elimination',
    'A bakery records morning orders via the linear system 3c + 2m = 29 and 3c - m = 17, where c is coffee price and m is muffin price in dollars. What is the price of one muffin m?',
    '$4',
    ['$7', '$6', '$3'],
    'Subtracting the second equation from the first eliminates 3c immediately: 3m = 12, so m = $4 (and checking 3c - 4 = 17 gives c = $7).',
    [
      '$7 is the price of a coffee c rather than the requested muffin price m.',
      '$6 adds 2m + (-m) = m instead of subtracting -m to get 3m = 12.',
      '$3 divides 12 by 4 mistakenly instead of dividing 12 by 3.',
    ],
    () => { const m = (29 - 17) / 3; const c = (17 + m) / 3; assertClose(m, 4, 1e-9, 'psat-w3-5.2-1'); assertClose(3 * c + 2 * m, 29, 1e-9, 'psat-w3-5.2-1b'); }
  ),
  mk(5, '5.2', 'M1', 'foundational', 'Evaluate an ordered pair against a two-variable budget inequality',
    'A debate squad has $180 to buy x printed binders at $12 each and y USB drives at $15 each, satisfying 12x + 15y <= 180. If the squad buys 5 binders, what is the MAXIMUM whole number of USB drives y it can buy?',
    '8 drives',
    ['12 drives', '7 drives', '9 drives'],
    'Buying 5 binders spends 12(5) = $60, leaving $180 - $60 = $120 for USB drives; dividing $120 by $15 per drive gives exactly 8 drives.',
    [
      '12 drives spends the entire $180 budget on USB drives while ignoring the $60 spent on 5 binders.',
      '7 drives spends $165 total, leaving $15 unspent—enough for one more USB drive.',
      '9 drives totals $60 + $135 = $195, exceeding the $180 squad budget cap.',
    ],
    () => assertClose((180 - 12 * 5) / 15, 8, 1e-9, 'psat-w3-5.2-2')
  ),
  mk(5, '5.2', 'M1', 'moderate', 'Find break-even point of two competing print shops',
    'Print Shop A charges a $48 setup fee plus $0.15 per flyer, whereas Print Shop B charges no setup fee and $0.35 per flyer. For how many flyers do both print shops charge the exact same total cost?',
    '240 flyers',
    ['160 flyers', '320 flyers', '120 flyers'],
    'Setting 48 + 0.15f = 0.35f yields 0.20f = 48; dividing 48 by 0.20 gives exactly f = 240 flyers (both charging $84).',
    [
      '160 flyers divides 48 by 0.30 instead of the per-flyer price difference 0.35 - 0.15 = 0.20.',
      '320 flyers divides 48 by 0.15 alone, ignoring Shop B\'s $0.35 per-flyer rate.',
      '120 flyers halves the break-even volume; at 120 flyers Shop A costs $66 while Shop B costs $42.',
    ],
    () => assertClose(48 + 0.15 * 240, 0.35 * 240, 1e-9, 'psat-w3-5.2-3')
  ),
  mk(5, '5.2', 'M1', 'moderate', 'Determine parameter for infinitely many solutions in a 2x2 system',
    'In a coordinate-geometry lab, the linear system 5x + 8y = 24 and 15x + ky = 72 has infinitely many solutions because both equations describe the same line. What is the value of k?',
    '24',
    ['16', '3', '72'],
    'Multiplying the first equation 5x + 8y = 24 by 3 gives 15x + 24y = 72; matching coefficients immediately requires k = 3 × 8 = 24.',
    [
      '16 doubles 8 instead of tripling 8 to match the 15/5 = 3 ratio.',
      '3 is the scale multiplier between the two equations rather than the y-coefficient k.',
      '72 repeats the right-hand constant instead of multiplying 8 by 3.',
    ],
    () => { assertClose(15 / 5, 24 / 8, 1e-9, 'psat-w3-5.2-4a'); assertClose(72 / 24, 24 / 8, 1e-9, 'psat-w3-5.2-4b'); }
  ),
  mk(5, '5.2', 'M1', 'moderate', 'Model a two-item fundraising total with a system of equations',
    'A school orchestra sold 140 concert passes: balcony seats cost $8 and orchestra-floor seats cost $14, raising $1,480 total. How many orchestra-floor seats were sold?',
    '60 seats',
    ['80 seats', '70 seats', '50 seats'],
    'With b = 140 - f balcony seats, 8(140 - f) + 14f = 1480 simplifies to 1120 + 6f = 1480, so 6f = 360 and f = 60 orchestra-floor seats.',
    [
      '80 seats is the number of balcony passes sold (140 - 60) rather than orchestra-floor passes.',
      '70 seats assumes an even split, which would raise $1,540 instead of $1,480.',
      '50 seats yields 90($8) + 50($14) = $1,420, falling $60 short of the total.',
    ],
    () => { assertClose(80 + 60, 140, 1e-9, 'psat-w3-5.2-5a'); assertClose(80 * 8 + 60 * 14, 1480, 1e-9, 'psat-w3-5.2-5b'); }
  ),
  mk(5, '5.2', 'M1', 'challenging', 'Find intersection sum without extra steps',
    'If the ordered pair (x, y) solves the linear system 4x + y = 27 and x + 4y = 18, what is the exact value of x + y?',
    '9',
    ['45', '5', '11'],
    'Adding the two equations directly yields 5x + 5y = 45; dividing every term by 5 gives x + y = 9 cleanly (verified by x = 6, y = 3).',
    [
      '45 equals 5(x + y) before dividing both sides by the common coefficient 5.',
      '5 is the common coefficient factored out rather than the sum x + y.',
      '11 mis-adds 27 + 18 as 55 before dividing by 5.',
    ],
    () => { const x = 6; const y = 3; assertClose(4 * x + y, 27, 1e-9, 'psat-w3-5.2-6a'); assertClose(x + 4 * y, 18, 1e-9, 'psat-w3-5.2-6b'); assertClose(x + y, 9, 1e-9, 'psat-w3-5.2-6c'); }
  ),
  mk(5, '5.2', 'M1', 'challenging', 'Apply a system of inequalities to a volunteer staffing constraint',
    'A trail-cleanup crew assigns x youth volunteers and y adult leaders under two rules: total volunteers x + y <= 45 and safety supervision y >= x / 4. If 32 youth volunteers register, what is the range of valid adult leader counts y?',
    '8 <= y <= 13',
    ['8 <= y <= 45', '4 <= y <= 13', '13 <= y <= 32'],
    'With x = 32, supervision requires y >= 32/4 = 8 adult leaders, while the total cap requires 32 + y <= 45 -> y <= 13; combining both constraints gives 8 <= y <= 13.',
    [
      '8 <= y <= 45 forgets to subtract the 32 youth volunteers from the 45-person total cap.',
      '4 <= y <= 13 divides 32 by 8 instead of 4 for the minimum adult supervision rule.',
      '13 <= y <= 32 reverses the upper cap 13 into a lower bound, violating x + y <= 45.',
    ],
    () => { assertClose(32 / 4, 8, 1e-9, 'psat-w3-5.2-7a'); assertClose(45 - 32, 13, 1e-9, 'psat-w3-5.2-7b'); }
  ),

  // ================= DOMAIN 6: ADVANCED MATH (+13) =================
  // 6.1 Quadratics, Equivalent Polynomials & Rational Forms (+7)
  mk(6, '6.1', 'M1', 'foundational', 'Expand and combine a quadratic polynomial sum cleanly',
    'In an area-modeling exercise, a student simplifies the expression 2(x² - 3x + 5) + (x² + 8x - 4). Which equivalent quadratic polynomial results?',
    '3x² + 2x + 6',
    ['3x² + 5x + 1', '3x² + 2x + 1', '2x² + 2x + 6'],
    'Distributing 2 gives 2x² - 6x + 10 + x² + 8x - 4; combining like powers yields (2 + 1)x² + (-6 + 8)x + (10 - 4) = 3x² + 2x + 6.',
    [
      '3x² + 5x + 1 forgets to multiply -3x and +5 by 2 before adding the second polynomial.',
      '3x² + 2x + 1 adds 5 - 4 = 1 instead of 2(5) - 4 = 6 for the constant term.',
      '2x² + 2x + 6 drops the x² term from the second polynomial.',
    ],
    () => { const x = 4; assertClose(2 * (x * x - 3 * x + 5) + (x * x + 8 * x - 4), 3 * x * x + 2 * x + 6, 1e-9, 'psat-w3-6.1-1'); }
  ),
  mk(6, '6.1', 'M1', 'foundational', 'Read minimum vertex value from a downward/upward parabola',
    'A suspension cable hangs along the parabola y = 0.5(x - 6)² + 14, where x and y are measured in meters. At what horizontal position x does the cable reach its lowest point, and what is that minimum height?',
    'Minimum height 14 m at x = 6 m',
    ['Minimum height 14 m at x = -6 m', 'Minimum height 6 m at x = 14 m', 'Minimum height 14.5 m at x = 6 m'],
    'Because the leading coefficient 0.5 > 0, the parabola opens upward with vertex (h, k) = (6, 14), giving a minimum height of 14 meters at x = 6 meters.',
    [
      'In vertex form a(x - h)² + k, (x - 6)² shifts the vertex to positive x = +6, not x = -6.',
      'Height 6 m at x = 14 m swaps the horizontal position h with the vertical minimum height k.',
      '14.5 m wrongly adds the leading coefficient 0.5 to 14 even though (6 - 6)² = 0.',
    ],
    () => { const f = (x) => 0.5 * (x - 6) ** 2 + 14; assertClose(f(6), 14, 1e-9, 'psat-w3-6.1-2'); }
  ),
  mk(6, '6.1', 'M1', 'moderate', 'Find product of roots of a factored quadratic',
    'A quadratic equation 3x² - 18x + 24 = 0 represents two equilibrium points of a spring system. What is the product of the two equilibrium roots?',
    '8',
    ['24', '6', '-8'],
    'Dividing by 3 simplifies to x² - 6x + 8 = (x - 2)(x - 4) = 0, so the two roots are 2 and 4 with product 2 × 4 = 8 (matching c/a = 24/3 = 8).',
    [
      '24 takes the constant term c without dividing by the leading coefficient a = 3.',
      '6 is the sum of the two roots (2 + 4 = -b/a) rather than their product.',
      '-8 attaches an unnecessary negative sign to the positive root product c/a = 8.',
    ],
    () => { assertClose(3 * 4 - 36 + 24, 0, 1e-9, 'psat-w3-6.1-3a'); assertClose(3 * 16 - 72 + 24, 0, 1e-9, 'psat-w3-6.1-3b'); assertClose(2 * 4, 8, 1e-9, 'psat-w3-6.1-3c'); }
  ),
  mk(6, '6.1', 'M1', 'moderate', 'Use the discriminant to count real x-intercepts',
    'How many distinct real x-intercepts does the quadratic curve y = 2x² - 7x + 9 cross in the xy-plane?',
    '0 real x-intercepts',
    ['1 real x-intercept', '2 real x-intercepts', '3 real x-intercepts'],
    'Evaluating the discriminant yields Δ = b² - 4ac = (-7)² - 4(2)(9) = 49 - 72 = -23 < 0; a negative discriminant confirms the parabola stays strictly above the x-axis with 0 real x-intercepts.',
    [
      '1 real x-intercept requires the discriminant to equal 0 exactly rather than -23.',
      '2 real x-intercepts requires a positive discriminant, whereas 49 - 72 = -23 is negative.',
      'A degree-2 quadratic polynomial can never have 3 distinct x-intercepts.',
    ],
    () => { const d = (-7) * (-7) - 4 * 2 * 9; assertClose(d, -23, 1e-9, 'psat-w3-6.1-4'); }
  ),
  mk(6, '6.1', 'M1', 'moderate', 'Combine two rational fractions with a shared variable denominator',
    'For all real x > 3, which single fraction is equivalent to 4 / (x - 3) - 2 / (x + 3)?',
    '(2x + 18) / (x² - 9)',
    ['(2x - 18) / (x² - 9)', '2 / (x² - 9)', '(2x + 6) / (x² - 9)'],
    'Using common denominator (x - 3)(x + 3) = x² - 9 gives [4(x + 3) - 2(x - 3)] / (x² - 9) = (4x + 12 - 2x + 6) / (x² - 9) = (2x + 18) / (x² - 9).',
    [
      '(2x - 18)/(x² - 9) fails to distribute the negative sign onto -2(-3) = +6.',
      '2/(x² - 9) subtracts numerators 4 - 2 directly without cross-multiplying by (x + 3) and (x - 3).',
      '(2x + 6)/(x² - 9) subtracts 6 from 12 instead of adding +6 from -2(-3).',
    ],
    () => { const x = 5; assertClose(4 / (x - 3) - 2 / (x + 3), (2 * x + 18) / (x * x - 9), 1e-9, 'psat-w3-6.1-5'); }
  ),
  mk(6, '6.1', 'M1', 'challenging', 'Find the intersection x-coordinates of a line and parabola',
    'A linear ramp y = 2x + 7 intersects a parabolic arch y = x² - 2x + 4 at two points in the xy-plane. What is the sum of the y-coordinates of those two intersection points?',
    '22',
    ['4', '14', '18'],
    'Setting x² - 2x + 4 = 2x + 7 yields x² - 4x - 3 = 0, whose roots sum to x1 + x2 = 4; since both points lie on y = 2x + 7, y1 + y2 = 2(x1 + x2) + 14 = 2(4) + 14 = 22.',
    [
      '4 is the sum of the x-coordinates (x1 + x2) rather than the sum of the y-coordinates.',
      '14 adds 7 + 7 while omitting the 2(x1 + x2) = 8 contribution.',
      '18 adds 2(4) + 7 = 15 or miscomputes 2(4) + 14.',
    ],
    () => {
      const x1 = 2 + Math.sqrt(7); const x2 = 2 - Math.sqrt(7);
      const y1 = 2 * x1 + 7; const y2 = 2 * x2 + 7;
      assertClose(y1, x1 * x1 - 2 * x1 + 4, 1e-9, 'psat-w3-6.1-6a');
      assertClose(y1 + y2, 22, 1e-9, 'psat-w3-6.1-6b');
    }
  ),
  mk(6, '6.1', 'M1', 'challenging', 'Apply the Factor Theorem to determine an unknown polynomial coefficient',
    'If the binomial (x - 3) is an exact factor of the cubic polynomial g(x) = x³ - 2x² + kx - 15, what must the constant k equal?',
    '2',
    ['-2', '8', '5'],
    'By the Factor Theorem, g(3) = 0: substituting x = 3 yields 27 - 18 + 3k - 15 = 0, which simplifies to 3k - 6 = 0, so k = 2.',
    [
      '-2 reverses the sign when solving 3k - 6 = 0.',
      '8 substitutes x = -3 mistakenly or miscomputes 27 - 18 - 15 as -24.',
      '5 divides 15 by 3 while ignoring the cubic and quadratic terms 27 - 18.',
    ],
    () => assertClose(3 ** 3 - 2 * 3 ** 2 + 2 * 3 - 15, 0, 1e-9, 'psat-w3-6.1-7')
  ),

  // 6.2 Exponential Growth/Decay, Radicals & Function Shifts (+6)
  mk(6, '6.2', 'M1', 'foundational', 'Interpret base and initial value of an exponential decay model',
    'A freshly brewed cup of herbal tea cools toward room temperature according to excess-heat model E(t) = 64(0.75)^t degrees Celsius above room temperature after t five-minute intervals. By what percentage does the excess heat drop during each five-minute interval?',
    '25% decrease per interval',
    ['75% decrease per interval', '64% decrease per interval', '36% decrease per interval'],
    'An exponential decay factor of 0.75 retains 75% of the prior excess heat each interval, meaning 1 - 0.75 = 0.25 (a 25% drop) occurs every five minutes.',
    [
      '75% is the fraction of excess heat RETAINED each interval rather than the percentage lost.',
      '64 is the initial excess temperature in degrees Celsius at t = 0, not a percent decay rate.',
      '36% subtracts 64 from 100 instead of reading the decay base 0.75.',
    ],
    () => assertClose((64 - 64 * 0.75) / 64, 0.25, 1e-9, 'psat-w3-6.2-1')
  ),
  mk(6, '6.2', 'M1', 'moderate', 'Compute value under a half-life exponential model',
    'A medical tracer isotope starts at 480 milligrams and halves every 4 hours, modeled by M(h) = 480(0.5)^(h/4). How many milligrams remain after 12 hours?',
    '60 mg',
    ['120 mg', '30 mg', '160 mg'],
    'Twelve hours equals 12/4 = 3 complete half-life intervals, so evaluating the decay formula yields M(12) = 480 × (0.5)³ = 480 / 8 = 60 milligrams remaining.',
    [
      '120 mg applies only 2 half-lives (8 hours) instead of 12/4 = 3 half-lives.',
      '30 mg applies 4 half-lives (16 hours) instead of 3 half-lives.',
      '160 mg divides 480 by 3 linearly instead of dividing by 2³ = 8.',
    ],
    () => assertClose(480 * Math.pow(0.5, 12 / 4), 60, 1e-9, 'psat-w3-6.2-2')
  ),
  mk(6, '6.2', 'M1', 'moderate', 'Apply horizontal and vertical function translations accurately',
    'The graph of f(x) = x² is shifted 4 units to the RIGHT and 7 units DOWN to create a new function g(x). What is the value of g(9)?',
    '18',
    ['162', '32', '88'],
    'Shifting 4 units right replaces x with (x - 4) and shifting 7 units down subtracts 7, giving g(x) = (x - 4)² - 7; thus g(9) = (9 - 4)² - 7 = 25 - 7 = 18.',
    [
      '162 shifts left with (x + 4)² - 7 = 169 - 7 instead of right with (x - 4)².',
      '32 adds 7 instead of subtracting 7 ((9 - 4)² + 7 = 32).',
      '88 shifts vertically before squaring or computes 9² + 7 = 88.',
    ],
    () => assertClose((9 - 4) ** 2 - 7, 18, 1e-9, 'psat-w3-6.2-3')
  ),
  mk(6, '6.2', 'M1', 'moderate', 'Solve a square-root equation and screen extraneous roots',
    'A physics conservation check produces the radical equation √(4x + 5) = x. Which real value of x satisfies the equation without being extraneous?',
    'x = 5',
    ['x = -1', 'x = 3', 'x = 7'],
    'Squaring both sides gives 4x + 5 = x², so x² - 4x - 5 = (x - 5)(x + 1) = 0; checking in the original equation confirms x = 5 works (√25 = 5), while x = -1 is extraneous (√1 = 1 ≠ -1).',
    [
      'x = -1 is an extraneous root from squaring, because √(4(-1) + 5) = +1, not -1.',
      'x = 3 yields √17 on the left side instead of 3 on the right side.',
      'x = 7 yields √33 on the left side rather than 7 on the right side.',
    ],
    () => assertClose(Math.sqrt(4 * 5 + 5), 5, 1e-9, 'psat-w3-6.2-4')
  ),
  mk(6, '6.2', 'M1', 'challenging', 'Evaluate a composite function with linear and quadratic rules',
    'Given two functions p(x) = 2x - 5 and q(x) = x² + 3, what is the exact value of the composite expression q(p(4)) - p(q(2))?',
    '3',
    ['12', '-3', '15'],
    'First p(4) = 2(4) - 5 = 3, so q(p(4)) = q(3) = 3² + 3 = 12; next q(2) = 2² + 3 = 7, so p(q(2)) = p(7) = 2(7) - 5 = 9; subtracting gives 12 - 9 = 3.',
    [
      '12 reports q(p(4)) alone without subtracting p(q(2)) = 9.',
      '-3 reverses the subtraction order as p(q(2)) - q(p(4)) = 9 - 12.',
      '15 miscomputes p(q(2)) as -3 or adds instead of subtracting.',
    ],
    () => { const p = (x) => 2 * x - 5; const q = (x) => x * x + 3; assertClose(q(p(4)) - p(q(2)), 3, 1e-9, 'psat-w3-6.2-5'); }
  ),
  mk(6, '6.2', 'M1', 'challenging', 'Convert rational exponents to equivalent radical form',
    'For all positive real numbers y > 0, the expression (y^(3/4) × y^(5/4)) / √y simplifies to y^k. What rational value equals k?',
    '3/2',
    ['5/2', '1/2', '2'],
    'Adding numerator exponents gives y^(3/4 + 5/4) = y^(8/4) = y²; dividing by √y = y^(1/2) subtracts exponents: 2 - 1/2 = 3/2.',
    [
      '5/2 adds 1/2 to 2 instead of subtracting the denominator exponent 1/2.',
      '1/2 mis-adds 3/4 + 5/4 as 1 instead of 2 before subtracting 1/2.',
      '2 simplifies the numerator y² cleanly but forgets to divide by √y.',
    ],
    () => { const y = 16; assertClose((Math.pow(y, 0.75) * Math.pow(y, 1.25)) / Math.sqrt(y), Math.pow(y, 1.5), 1e-9, 'psat-w3-6.2-6'); }
  ),

  // ================= DOMAIN 7: PROBLEM-SOLVING & DATA ANALYSIS (+12) =================
  // 7.1 Ratios, Rates, Unit Conversions & Percent Modeling (+6; incl. 2 NMSC Selection-Index items)
  mk(7, '7.1', 'M2', 'foundational', 'Calculate PSAT/NMSQT NMSC Selection Index from section scores',
    'On the digital PSAT/NMSQT, the NMSC Selection Index equals (2 × RW + Math) / 10. If a junior earns 730 in Reading & Writing and 680 in Math, what is the student\'s Selection Index?',
    '214',
    ['209', '141', '219'],
    'Doubling Reading & Writing gives 2 × 730 = 1,460; adding Math (680) yields 2,140, and dividing by 10 produces a Selection Index of 214.',
    [
      '209 doubles the Math score instead of doubling the Reading & Writing score ((730 + 2×680)/10 = 209).',
      '141 adds 730 + 680 = 1,410 and divides by 10 without weighting Reading & Writing twice.',
      '219 adds 5 extra points by miscalculating 1,460 + 680 as 2,190.',
    ],
    () => assertClose(selectionIndex(730, 680), 214, 1e-9, 'psat-w3-7.1-1')
  ),
  mk(7, '7.1', 'M2', 'moderate', 'Determine required RW score for a target NMSC Selection Index',
    'A student targeting a state National Merit Semifinalist Selection Index of 221 currently projects a PSAT/NMSQT Math score of 720. Because Selection Index = (2 × RW + Math) / 10, what minimum Reading & Writing score (rounded up to the nearest 10-point increment) reaches at least 221?',
    '750',
    ['740', '730', '760'],
    'Solving (2 × RW + 720) / 10 >= 221 gives 2 × RW >= 1,490, so RW >= 745; because PSAT/NMSQT section scores move in 10-point steps, the minimum qualifying RW score is 750 (yielding SI 222).',
    [
      '740 yields Selection Index (1,480 + 720)/10 = 220, falling one index point short of 221.',
      '730 yields Selection Index 218, three index points below the 221 target.',
      '760 reaches SI 224, exceeding the minimum 10-point score needed to hit at least 221.',
    ],
    () => { assertClose(selectionIndex(740, 720), 220, 1e-9, 'psat-w3-7.1-2a'); assertClose(selectionIndex(750, 720), 222, 1e-9, 'psat-w3-7.1-2b'); }
  ),
  mk(7, '7.1', 'M2', 'foundational', 'Convert speed between feet per second and miles per hour',
    'A model electric glider cruises at 44 feet per second across an athletic field. Given that 1 mile = 5,280 feet and 1 hour = 3,600 seconds, what is the glider\'s cruising speed in miles per hour?',
    '30 mph',
    ['44 mph', '22 mph', '64 mph'],
    'Converting units gives (44 ft/s × 3,600 s/h) / 5,280 ft/mi = 158,400 / 5,280 = 30 miles per hour exactly (matching the classic benchmark 60 mph = 88 ft/s).',
    [
      '44 mph leaves the feet-per-second value unconverted instead of scaling by 3,600 / 5,280.',
      '22 mph halves 44 without applying the exact 15/22 conversion ratio.',
      '64 mph multiplies by 5,280/3,600 upside down instead of 3,600/5,280.',
    ],
    () => assertClose((44 * 3600) / 5280, 30, 1e-9, 'psat-w3-7.1-3')
  ),
  mk(7, '7.1', 'M2', 'moderate', 'Apply proportional recipe scaling across unit weights',
    'A concrete mixture calls for cement, sand, and gravel in the mass ratio 1 : 2 : 3. If a mason prepares 450 kilograms of dry mix total, how many kilograms of sand are required?',
    '150 kg',
    ['75 kg', '225 kg', '180 kg'],
    'The ratio contains 1 + 2 + 3 = 6 equal parts, so each part weighs 450 / 6 = 75 kg; sand takes 2 parts, requiring 2 × 75 = 150 kilograms.',
    [
      '75 kg is the weight of 1 part (cement) rather than 2 parts (sand).',
      '225 kg is the weight of 3 parts (gravel) rather than 2 parts (sand).',
      '180 kg divides 450 by 5 instead of 6 total ratio parts before multiplying by 2.',
    ],
    () => assertClose((2 / (1 + 2 + 3)) * 450, 150, 1e-9, 'psat-w3-7.1-4')
  ),
  mk(7, '7.1', 'M2', 'moderate', 'Compute percent increase between two seasonal ridership counts',
    'A regional bike-share program logged 640 daily rides in March and 832 daily rides in April. By what percentage did daily ridership increase from March to April?',
    '30%',
    ['23%', '19.2%', '35%'],
    'The absolute increase is 832 - 640 = 192 rides; dividing by the original March baseline 640 yields 192 / 640 = 0.30 = 30% increase.',
    [
      '23% divides 192 by the April total 832 instead of the starting March baseline 640.',
      '19.2% divides the raw gain 192 by 10 rather than dividing by the baseline 640.',
      '35% overestimates the exact quotient 192 / 640 = 30%.',
    ],
    () => assertClose((832 - 640) / 640, 0.30, 1e-9, 'psat-w3-7.1-5')
  ),
  mk(7, '7.1', 'M2', 'challenging', 'Solve a two-step percent markup and seasonal clearance problem',
    'A bookstore buys a hardcover atlas for $40 wholesale, marks the price up by 50% for retail display, and later discounts the retail price by 20% during a student sale. What is the bookstore\'s dollar profit per atlas sold during the student sale?',
    '$8 profit',
    ['$12 profit', '$48 profit', '$6 profit'],
    'Retail price is $40 × 1.50 = $60; the 20% student discount reduces the sale price to $60 × 0.80 = $48, leaving profit $48 - $40 = $8 per atlas.',
    [
      '$12 profit adds +50% - 20% = +30% onto $40 ($12) instead of applying the 20% discount to $60.',
      '$48 profit reports the final checkout price rather than subtracting the $40 wholesale cost.',
      '$6 profit undercalculates 80% of $60 as $46 instead of $48.',
    ],
    () => assertClose(40 * 1.50 * 0.80 - 40, 8, 1e-9, 'psat-w3-7.1-6')
  ),

  // 7.2 Distributions, Scatterplots, Probability & Margin of Error (+6; incl. 2 NMSC Selection-Index items)
  mk(7, '7.2', 'M2', 'foundational', 'Compare two PSAT/NMSQT score profiles via Selection Index',
    'Student A scores 740 RW / 660 Math (total 1400), while Student B scores 680 RW / 720 Math (also total 1400). By how many points does Student A\'s NMSC Selection Index exceed Student B\'s Selection Index?',
    '6 index points',
    ['0 index points', '12 index points', '3 index points'],
    'Student A\'s Selection Index is (2×740 + 660)/10 = 214, whereas Student B\'s is (2×680 + 720)/10 = 208; despite identical 1400 totals, Student A leads by 214 - 208 = 6 index points.',
    [
      '0 index points assumes equal 1400 total scores yield equal Selection Indexes, ignoring the 2:1 RW weight.',
      '12 index points doubles the true gap of 6 index points.',
      '3 index points halves the 60-point RW advantage divided by 10.',
    ],
    () => assertClose(selectionIndex(740, 660) - selectionIndex(680, 720), 6, 1e-9, 'psat-w3-7.2-1')
  ),
  mk(7, '7.2', 'M2', 'moderate', 'Analyze marginal NMSC Selection Index effect of section gains',
    'A sophomore raises Reading & Writing by +30 points and raises Math by +40 points between practice tests. By exactly how many points does the student\'s NMSC Selection Index (2 × RW + Math)/10 increase?',
    '+10 index points',
    ['+7 index points', '+11 index points', '+14 index points'],
    'Using linearity of Selection Index, ΔSI = (2 × ΔRW + ΔMath) / 10 = (2 × 30 + 40) / 10 = 100 / 10 = +10 index points.',
    [
      '+7 index points sums (30 + 40)/10 without doubling the +30 Reading & Writing gain.',
      '+11 index points doubles the +40 Math gain instead of doubling the +30 RW gain.',
      '+14 index points doubles both section gains ((60 + 80)/10) instead of doubling RW alone.',
    ],
    () => assertClose(selectionIndex(630, 640) - selectionIndex(600, 600), 10, 1e-9, 'psat-w3-7.2-2')
  ),
  mk(7, '7.2', 'M2', 'foundational', 'Compute conditional probability from a two-way school club table',
    'In a high school of 180 juniors, 100 play a varsity sport (of whom 35 also play in band) and 80 do not play a varsity sport (of whom 45 play in band). If one band member is picked at random, what is the probability they play a varsity sport?',
    '7/16 (0.4375)',
    ['7/36 (0.1944)', '7/20 (0.3500)', '9/16 (0.5625)'],
    'Total band members equal 35 + 45 = 80, and 35 of them play a varsity sport; therefore P(sport | band) = 35 / 80 = 7/16 = 0.4375.',
    [
      '7/36 divides 35 by all 180 juniors instead of restricting to the 80 band members.',
      '7/20 computes P(band | sport) = 35/100 instead of P(sport | band) = 35/80.',
      '9/16 gives the probability that a band member does NOT play a varsity sport (45/80).',
    ],
    () => assertClose(35 / (35 + 45), 7 / 16, 1e-9, 'psat-w3-7.2-3')
  ),
  mk(7, '7.2', 'M2', 'moderate', 'Interpret scatterplot line of best fit and residual sign',
    'A greenhouse scatterplot fits tomato yield ŷ = 1.8x + 6 (in kilograms) from weekly sunlight hours x. One sunlit bed receiving 15 hours produced 31 kilograms. What is the residual (actual − predicted) for this bed?',
    '-2 kg',
    ['+2 kg', '33 kg', '-4 kg'],
    'Predicted yield is ŷ = 1.8(15) + 6 = 27 + 6 = 33 kg; residual = actual − predicted = 31 − 33 = -2 kg (2 kg below the line of best fit).',
    [
      '+2 kg reverses the residual formula to predicted − actual instead of actual − predicted.',
      '33 kg is the predicted yield ŷ itself rather than the residual difference.',
      '-4 kg miscalculates 1.8 × 15 as 29 instead of 27 before adding 6.',
    ],
    () => assertClose(31 - (1.8 * 15 + 6), -2, 1e-9, 'psat-w3-7.2-4')
  ),
  mk(7, '7.2', 'M2', 'moderate', 'Compare spread (standard deviation) visually from two symmetric dot plots',
    'Class X quiz scores are {70, 75, 80, 85, 90} and Class Y quiz scores are {78, 79, 80, 81, 82}. How do the means and standard deviations of Class X and Class Y compare?',
    'Both classes have mean 80, while Class X has a larger standard deviation',
    [
      'Both classes have mean 80, while Class Y has a larger standard deviation',
      'Class X has a higher mean than Class Y, and both share the same standard deviation',
      'Both classes have identical means of 80 and identical standard deviations',
    ],
    'Both symmetric distributions center at mean 80; Class X values deviate by up to ±10 from 80 (SD = √50 ≈ 7.07), whereas Class Y stays tightly within ±2 (SD = √2 ≈ 1.41).',
    [
      'Class Y values cluster tightly around 80 (78–82), producing a much smaller spread than Class X.',
      'Symmetry around 80 guarantees identical means of 80 for both classes rather than a higher mean in Class X.',
      'Wider spacing from 70 to 90 in Class X produces five times the standard deviation of Class Y.',
    ],
    () => {
      const sd = (a) => { const m = a.reduce((s, v) => s + v, 0) / a.length; return Math.sqrt(a.reduce((s, v) => s + (v - m) ** 2, 0) / a.length); };
      assertClose(sd([70, 75, 80, 85, 90]) / sd([78, 79, 80, 81, 82]), 5, 1e-9, 'psat-w3-7.2-5');
    }
  ),
  mk(7, '7.2', 'M2', 'challenging', 'Evaluate sampling bias and margin-of-error scope in a student survey',
    'To estimate what fraction of a 1,600-student high school wants extended library hours, a reporter surveys 120 students randomly chosen from the school\'s complete enrollment roster and finds 65% in favor (margin of error ±4%). Which statement is best supported?',
    'Between 61% and 69% of all 1,600 students plausibly favor extended library hours.',
    [
      'Exactly 1,040 students at the high school are guaranteed to favor extended library hours.',
      'Between 61% and 69% of all high school students nationwide favor extended library hours.',
      'The survey is biased because only students physically inside the library were interviewed.',
    ],
    'Random sampling from the full school roster supports generalizing to that school\'s 1,600 students within the plausible interval 65% ± 4% = [61%, 69%].',
    [
      'Random sampling carries ±4% sampling variability rather than guaranteeing an exact 65% (1,040) count.',
      'A single-school roster sample cannot generalize to all high schoolers nationwide.',
      'Students were sampled randomly from the full enrollment roster, not convenience-sampled inside the library.',
    ],
    () => { assertClose(65 - 4, 61, 1e-9, 'psat-w3-7.2-6a'); assertClose(65 + 4, 69, 1e-9, 'psat-w3-7.2-6b'); }
  ),

  // ================= DOMAIN 8: GEOMETRY & TRIGONOMETRY (+11) =================
  // 8.1 Angles, Similar Triangles, Polygons & Solid Volume (+6)
  mk(8, '8.1', 'M2', 'foundational', 'Apply vertical and supplementary angle relations at an intersection',
    'Two straight walkways cross at a park plaza, forming a pair of adjacent supplementary angles measuring (5x - 15)° and (3x + 35)°. What is the measure of the smaller acute angle at the crossing?',
    '85°',
    ['95°', '20°', '75°'],
    'Adjacent angles on a straight line sum to 180°: (5x - 15) + (3x + 35) = 180 gives 8x + 20 = 180, so x = 20; the two angles are 5(20) - 15 = 85° and 3(20) + 35 = 95°, so the acute angle is 85°.',
    [
      '95° is the obtuse supplementary angle (3x + 35) rather than the smaller acute angle.',
      '20° is the value of the algebraic variable x itself rather than an angle measure.',
      '75° miscomputes 5(20) - 15 as 75 instead of 85°.',
    ],
    () => { const x = (180 - 20) / 8; assertClose(5 * x - 15, 85, 1e-9, 'psat-w3-8.1-1a'); assertClose(3 * x + 35, 95, 1e-9, 'psat-w3-8.1-1b'); }
  ),
  mk(8, '8.1', 'M2', 'foundational', 'Use similar right triangles to measure an inaccessible flagpole height',
    'At midday, a 6-foot signpost casts a 4-foot horizontal shadow while a nearby school flagpole casts a 22-foot shadow on level ground. How tall is the flagpole?',
    '33 feet',
    ['24 feet', '28 feet', '14.7 feet'],
    'Because midday sun rays create similar right triangles, height-to-shadow proportion H / 22 = 6 / 4 = 1.5 solves directly to flagpole height H = 22 × 1.5 = 33 feet.',
    [
      '24 feet adds 22 + 2 linearly (from 6 - 4 = 2) instead of multiplying by the ratio 6/4.',
      '28 feet adds 22 + 6 instead of applying proportional shadow scaling.',
      '14.7 feet inverts the ratio to 4/6 × 22 instead of 6/4 × 22.',
    ],
    () => assertClose(22 * (6 / 4), 33, 1e-9, 'psat-w3-8.1-2')
  ),
  mk(8, '8.1', 'M2', 'moderate', 'Compute volume of a square-based right pyramid',
    'A museum display case holds a glass right pyramid with a square base of side 9 cm and perpendicular height 12 cm. What is the volume of this pyramid in cubic centimeters?',
    '324 cm³',
    ['972 cm³', '108 cm³', '486 cm³'],
    'Using pyramid volume V = (1/3)Bh with square base area B = 9² = 81 cm² and height h = 12 cm gives V = (1/3)(81)(12) = 27 × 12 = 324 cm³.',
    [
      '972 cm³ omits the 1/3 factor, computing the enclosing prism volume 81 × 12.',
      '108 cm³ computes 9 × 12 without squaring the 9 cm base edge or applying the 1/3 pyramid factor.',
      '486 cm³ multiplies by 1/2 instead of the pyramid factor 1/3.',
    ],
    () => assertClose((1 / 3) * 9 * 9 * 12, 324, 1e-9, 'psat-w3-8.1-3')
  ),
  mk(8, '8.1', 'M2', 'moderate', 'Find missing side of a rectangular prism from volume and two edges',
    'A rectangular planter box holds 2,160 cubic inches of potting soil when filled to the top. If its interior length is 24 inches and width is 10 inches, what is its interior depth?',
    '9 inches',
    ['12 inches', '6 inches', '18 inches'],
    'Using rectangular prism volume V = l × w × h, dividing 2,160 cubic inches by base area 24 × 10 = 240 square inches yields interior depth h = 2,160 / 240 = 9 inches.',
    [
      '12 inches overestimates 2,160 / 240 (12 inches would hold 2,880 cubic inches).',
      '6 inches yields only 1,440 cubic inches rather than 2,160 cubic inches.',
      '18 inches doubles the true depth of 9 inches.',
    ],
    () => assertClose(2160 / (24 * 10), 9, 1e-9, 'psat-w3-8.1-4')
  ),
  mk(8, '8.1', 'M2', 'moderate', 'Determine polygon side count from exterior angle measure',
    'Each exterior angle of a regular convex courtyard tile measures 24°. How many sides does this regular polygon tile have?',
    '15 sides',
    ['12 sides', '16 sides', '18 sides'],
    'Because the exterior angles of every convex polygon sum to 360°, the number of sides is n = 360° / 24° = 15 sides.',
    [
      '12 sides has exterior angles of 360°/12 = 30°, not 24°.',
      '16 sides has exterior angles of 22.5°, not 24°.',
      '18 sides has exterior angles of 20°, not 24°.',
    ],
    () => assertClose(360 / 24, 15, 1e-9, 'psat-w3-8.1-5')
  ),
  mk(8, '8.1', 'M2', 'challenging', 'Calculate perimeter scaling from an area ratio of similar figures',
    'Two geometrically similar stained-glass pentagons have areas of 16 sq in and 100 sq in. If the perimeter of the smaller pentagon is 18 inches, what is the perimeter of the larger pentagon?',
    '45 inches',
    ['112.5 inches', '36 inches', '50 inches'],
    'Linear scale factor equals the square root of the area ratio: √(100/16) = 10/4 = 2.5; multiplying the smaller perimeter gives 18 × 2.5 = 45 inches.',
    [
      '112.5 inches multiplies perimeter directly by the area ratio 100/16 = 6.25 instead of taking its square root.',
      '36 inches doubles 18 instead of scaling by the exact factor 2.5.',
      '50 inches miscalculates 18 × 2.5 as 50 instead of 45 inches.',
    ],
    () => assertClose(18 * Math.sqrt(100 / 16), 45, 1e-9, 'psat-w3-8.1-6')
  ),

  // 8.2 Right-Triangle Trigonometry, Radians & Circle Equations (+5)
  mk(8, '8.2', 'M2', 'foundational', 'Compute tangent ratio from a 3-4-5 right triangle',
    'A wheelchair ramp rises vertically 2.4 feet across a horizontal run of 3.2 feet, forming a right triangle with hypotenuse 4.0 feet. What is the exact value of tan(θ), where θ is the acute incline angle with the ground?',
    '3/4 (0.75)',
    ['3/5 (0.60)', '4/5 (0.80)', '4/3 (1.33)'],
    'In a right triangle, tangent equals opposite vertical rise divided by adjacent horizontal run: tan(θ) = 2.4 / 3.2 = 24 / 32 = 3/4 = 0.75 exactly.',
    [
      '3/5 equals sin(θ) = 2.4 / 4.0 (opposite over hypotenuse) rather than tan(θ).',
      '4/5 equals cos(θ) = 3.2 / 4.0 (adjacent over hypotenuse) rather than tan(θ).',
      '4/3 inverts the ratio to adjacent over opposite (cotangent) instead of opposite over adjacent.',
    ],
    () => { assertClose(2.4 ** 2 + 3.2 ** 2, 4.0 ** 2, 1e-9, 'psat-w3-8.2-1a'); assertClose(2.4 / 3.2, 0.75, 1e-9, 'psat-w3-8.2-1b'); }
  ),
  mk(8, '8.2', 'M2', 'moderate', 'Convert an angle between degrees and radians',
    'A mechanical dial rotates clockwise through 210 degrees during a calibration sweep. What is 210 degrees expressed in exact radian measure?',
    '7π / 6',
    ['5π / 6', '7π / 3', '6π / 7'],
    'To convert degrees into radians, multiply by π / 180° and reduce by the greatest common factor 30: 210 × (π / 180) = 7π / 6 radians exactly.',
    [
      '5π / 6 corresponds to 150 degrees rather than 210 degrees.',
      '7π / 3 equals 420 degrees, double the 210-degree rotation.',
      '6π / 7 inverts the fraction 7/6 upside down.',
    ],
    () => assertClose((210 * Math.PI) / 180, (7 * Math.PI) / 6, 1e-9, 'psat-w3-8.2-2')
  ),
  mk(8, '8.2', 'M2', 'moderate', 'Identify center coordinates and diameter from a standard circle equation',
    'A circular irrigation zone on a farm grid follows the equation (x + 5)² + (y - 3)² = 64. What are the center coordinates and DIAMETER of this circular zone?',
    'Center (-5, 3); diameter 16',
    ['Center (5, -3); diameter 16', 'Center (-5, 3); diameter 8', 'Center (-5, 3); diameter 128'],
    'Comparing with (x - h)² + (y - k)² = r² gives center (h, k) = (-5, 3) and radius r = √64 = 8, so the full diameter is 2r = 16 units.',
    [
      'Center (5, -3) flips both signs when reading (x + 5)² and (y - 3)².',
      'Diameter 8 reports the radius r = 8 rather than doubling it to diameter 16.',
      'Diameter 128 doubles r² = 64 without taking the square root first.',
    ],
    () => assertClose(2 * Math.sqrt(64), 16, 1e-9, 'psat-w3-8.2-3')
  ),
  mk(8, '8.2', 'M2', 'challenging', 'Solve acute angle parameter using sine-cosine cofunction symmetry',
    'For acute angles satisfying sin(4a - 6°) = cos(2a + 18°), what is the exact degree value of a?',
    '13°',
    ['12°', '17°', '15°'],
    'Acute cofunctions satisfy A + B = 90°: (4a - 6) + (2a + 18) = 90 gives 6a + 12 = 90, so 6a = 78 and a = 13° (making angles 46° and 44°).',
    [
      '12° sets 4a - 6 = 2a + 18 (giving 2a = 24, a = 12°) instead of summing both angles to 90°.',
      '17° adds 12 to 90 instead of subtracting 12 from 90 (solving 6a = 102).',
      '15° drops the constant term +12 completely when dividing 90 by 6.',
    ],
    () => { const a = 13; assertClose(Math.sin(((4 * a - 6) * Math.PI) / 180), Math.cos(((2 * a + 18) * Math.PI) / 180), 1e-9, 'psat-w3-8.2-4'); }
  ),
  mk(8, '8.2', 'M2', 'challenging', 'Find the area of a circle sector from its arc length and radius',
    'A garden sprinkler sprays across a circular sector of radius 15 feet, tracing a curved outer boundary arc of length 10π feet. What is the exact area watered by this sprinkler in square feet?',
    '75π sq ft',
    ['150π sq ft', '225π sq ft', '50π sq ft'],
    'Full circumference is 2π(15) = 30π ft, so the sector covers 10π / 30π = 1/3 of the circle; its area is (1/3) × π(15²) = 225π / 3 = 75π sq ft (also (1/2)r·s = 75π).',
    [
      '150π sq ft multiplies r × s = 15 × 10π without the 1/2 factor in sector area.',
      '225π sq ft is the area of the entire 360-degree circle rather than the 1/3 sprayed sector.',
      '50π sq ft underestimates 225π / 3 as 50π instead of 75π sq ft.',
    ],
    () => assertClose(0.5 * 15 * 10, 75, 1e-9, 'psat-w3-8.2-5')
  ),
];

module.exports = { PSAT_ITEMS_MATH_WAVE3 };
