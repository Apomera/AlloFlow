'use strict';

// 5 ASVAB AFQT + Technical Chapters x 4 Sections = 20 Sections,
// 20 concise balanced inline KCs (0.0% tied, 0 warningCodes),
// and 5 text-accessible structured diagrams with placements.

const { unitReferences } = require('./asvab_blueprint.cjs');

const ASVAB_CHAPTER_SPECS = [
  {
    unit: 1,
    summary: 'Master AFQT Arithmetic Reasoning (AR): translate word problems into rate/distance/time, combined work-rate, mixture, ratio/proportion, percent/tax/discount, and unit-conversion equations accurately without a calculator.',
    objective: 'Translate multi-step applied military and everyday scenarios into exact arithmetic setups and mental-check reasonableness under CAT-ASVAB timing.',
    sections: [
      {
        heading: '1.1 Distance, Rate, Time & Average-Speed Word Problems',
        keyTerms: ['D = R × T Triangle', 'Relative Closing & Separating Speeds', 'Harmonic Average Speed', 'Head-Start Catch-Up Setup', 'Rate Unit Alignment'],
        content: 'Arithmetic Reasoning (AR) carries heavy weight in the Armed Forces Qualification Test (AFQT = 2×VE + AR + MK), and NO calculator is allowed on the ASVAB! Master D = R × T cleanly: when two vehicles travel TOWARD each other (or away from a point in opposite directions), ADD their speeds (R_rel = R1 + R2); when one vehicle chases another in the SAME direction, SUBTRACT speeds (R_rel = R_fast − R_slow). Never take the simple average of two speeds over the same distance: total average speed ALWAYS equals Total Distance divided by Total Time (for equal one-way legs at speeds A and B, average speed = 2AB / (A + B), strictly lower than the midpoint because more time is spent at the slower speed!). Always convert minutes into hours (e.g., 45 min = 3/4 hr) before multiplying by mph.',
        examples: [
          'Computing round-trip average speed when driving out at 40 mph and back at 60 mph: 2(40)(60) / (40 + 60) = 4,800 / 100 = 48 mph (NOT 50 mph!).',
          'Finding catch-up time when Convoy A leaves at 45 mph with a 2-hour head start (90 mi) and Convoy B pursues at 60 mph: 90 / (60 − 45) = 6 hours.',
        ],
        nonExamples: [
          'Averaging 40 mph and 60 mph as (40 + 60) / 2 = 50 mph on an equal-distance round trip (ignores spending 50% more time at 40 mph!).',
          'Multiplying 60 mph directly by 30 minutes to claim 1,800 miles instead of converting 30 min = 0.5 hr -> 30 miles.',
        ],
        misconception: 'Taking the simple mean of two speeds over equal distances—Total Distance / Total Time always pulls average speed closer to the SLOWER leg!',
        dataRows: [
          ['Opposite vs. Same Direction', 'Toward/Away = R1 + R2; Chase (Same Dir) = R_fast − R_slow', 'Adding speeds during a same-direction chase'],
          ['Equal-Distance Avg Speed', 'Avg Speed = Total D / Total T = 2AB / (A + B)', 'Taking simple midpoint (A + B) / 2'],
          ['Time Unit Conversion', 'Divide minutes by 60 to align with mph (15m=0.25h, 45m=0.75h)', 'Multiplying mph directly by raw minutes'],
        ],
        retrieval: [
          'Why is the average speed of a round trip at 30 mph out and 60 mph back equal to 40 mph instead of 45 mph?',
          'How do you compute closing time when two ships 300 nautical miles apart steam toward each other at 18 knots and 12 knots?',
        ],
        transfer: 'No calculator! Same dir -> SUBTRACT rates; Opposite -> ADD rates; Avg Speed = Total D / Total T (never midpoint)!',
        check: {
          prompt: 'A supply truck drives 120 miles at 40 mph and returns along the exact same 120-mile route at 60 mph. What is the truck average speed for the round trip?',
          choices: [
            '48 mph',
            '50 mph from averaging both leg speeds',
            '52 mph weighted toward the return leg',
            '45 mph subtracting return acceleration',
          ],
          answerIndex: 0,
          rationale: 'Outbound time = 120/40 = 3 hrs and return time = 120/60 = 2 hrs, giving 240 total miles / 5 total hours = 48 mph.',
        },
      },
      {
        heading: '1.2 Combined Work-Rate, Pipe-Fill & Concentration/Mixture Problems',
        keyTerms: ['Work Rate = 1 / T', 'Combined Formula (AB)/(A+B)', 'Drain vs. Fill Subtraction', 'Weighted Concentration Equation', 'Pure-Solute Accounting'],
        content: 'Work-rate problems model each worker or pump by the fraction of the job finished in ONE hour: if Worker A finishes in A hours (rate 1/A) and Worker B in B hours (rate 1/B), working together their rates ADD: 1/T_total = 1/A + 1/B, yielding the fast two-worker shortcut T_total = (A × B) / (A + B). If an open drain empties a tank while a supply pipe fills it, SUBTRACT the drain rate (1/T_fill − 1/T_drain). For mixture and solution problems, track the PURE active ingredient (salt, antifreeze, acid, alloy): (Qty1 × %1) + (Qty2 × %2) = Total Qty × Final %. Note that pure water has 0% solute while pure concentrate has 100% solute!',
        examples: [
          'Two mechanics overhaul a generator in 6 hours and 3 hours individually; together T = (6 × 3) / (6 + 3) = 18 / 9 = 2 hours!',
          'Mixing 4 L of 15% antifreeze (0.60 L pure) with 6 L of 40% antifreeze (2.40 L pure) gives 3.00 L / 10 L = 30% solution.',
        ],
        nonExamples: [
          'Averaging two workers\' times (e.g., claiming 6 hr and 3 hr together take 4.5 hours — combined time MUST always be faster than the fastest single worker!).',
          'Forgetting that adding plain water adds volume to the denominator while adding ZERO solute to the numerator.',
        ],
        misconception: 'Thinking combined work time sits between A and B — working together MUST finish FASTER than the quicker worker alone (T_total < min(A, B))!',
        dataRows: [
          ['Two Workers Together', 'T = (A × B) / (A + B), strictly less than min(A, B)', 'Averaging A and B instead of adding 1/A + 1/B'],
          ['Fill Pipe + Open Drain', 'Net Rate = (1 / T_fill) − (1 / T_drain)', 'Adding a drain rate to a fill rate'],
          ['Mixture Conservation', 'C1·V1 + C2·V2 = C_final·(V1 + V2)', 'Averaging percentages when volumes V1 and V2 differ'],
        ],
        retrieval: [
          'If Pump A fills a reservoir in 4 hours and Pump B fills it in 12 hours, how long do both pumps take together?',
          'How much pure alcohol is present in 8 liters of a 25% solution?',
        ],
        transfer: 'Work = add 1/A + 1/B -> fast pair shortcut (AB)/(A+B); Drain subtracts; Mixtures = track pure solute!',
        check: {
          prompt: 'Pipe A fills a fuel tank alone in 6 hours, and Pipe B fills the same tank alone in 12 hours. Working together, how many hours do both pipes take to fill the tank?',
          choices: [
            '4 hours',
            '9 hours by averaging both fill times',
            '18 hours by summing individual times',
            '6 hours governed by the faster pipe',
          ],
          answerIndex: 0,
          rationale: 'Adding hourly fill rates 1/6 + 1/12 = 3/12 = 1/4 tank per hour yields 4 hours total (or shortcut 6 × 12 / (6 + 12) = 72 / 18 = 4 hours).',
        },
      },
      {
        heading: '1.3 Ratios, Proportions, Percents, Discounts, Markups & Simple Interest',
        keyTerms: ['Part / Whole = % / 100', 'Percent Change = (New − Old) / Old', 'Sequential Discounts Multiply', 'Simple Interest I = Prt', 'Ratio Total Parts'],
        content: 'Percent and ratio problems dominate AFQT Arithmetic Reasoning. Always divide percent change by the ORIGINAL (Old) value: % Change = (New − Old) / Old × 100 (raising $80 by 25% gives $100, then cutting $100 by 25% drops to $75 — NOT back to $80!). Sequential percent discounts NEVER add linearly: a 20% discount followed by an extra 10% off leaves 0.80 × 0.90 = 0.72 of original price (a 28% net discount, NOT 30%!). For ratios like 3:5 with a known total (e.g., 64 items), sum ratio parts first (3 + 5 = 8 parts -> 64 / 8 = 8 per part -> 24 and 40). For Simple Interest, apply I = P × r × t (with time t in YEARS: 6 months = 0.5 yr!).',
        examples: [
          'Applying 20% off then 5% sales tax to a $150 jacket: $150 × 0.80 = $120; $120 × 1.05 = $126.00.',
          'Solving a 2:3:5 supply ratio totaling 200 crates: 10 total parts -> 20 crates/part -> 40, 60, and 100 crates.',
        ],
        nonExamples: [
          'Claiming successive discounts of 20% and 10% equal a flat 30% discount (actual combined discount is 1 − 0.80 × 0.90 = 28%!).',
          'Dividing percent increase by the NEW price instead of the ORIGINAL baseline price.',
        ],
        misconception: 'Assuming a 20% pay cut followed by a 20% pay raise restores the original wage — 0.80 × 1.20 = 0.96, leaving a net 4% drop!',
        dataRows: [
          ['Percent Change', '(New − Old) / Old × 100', 'Dividing by New instead of Old baseline'],
          ['Successive Discounts', 'Multiply multipliers: (1 − d1)(1 − d2)', 'Adding d1 + d2 directly as one flat discount'],
          ['Simple Interest', 'I = P × r × t (t strictly in years!)', 'Plugging months directly into t without dividing by 12'],
        ],
        retrieval: [
          'Why does a 25% markdown followed by a 20% additional discount produce a 40% total discount instead of 45%?',
          'How much simple interest does $4,000 earn at 5% annual rate over 18 months?',
        ],
        transfer: 'Percent change divides by OLD; chain discounts MULTIPLY (1−d1)(1−d2); Simple Interest I=Prt with t in YEARS!',
        check: {
          prompt: 'A $200 tool kit is discounted by 20%, and an additional 10% coupon is then applied to the reduced price. What is the final pre-tax price?',
          choices: [
            '$144',
            '$140 from a flat thirty-percent discount',
            '$150 subtracting twenty then ten dollars',
            '$162 applying only the nineteen-percent drop',
          ],
          answerIndex: 0,
          rationale: 'First discount: $200 × 0.80 = $160; second 10% discount on $160: $160 × 0.90 = $144 (an effective 28% net discount, not 30%).',
        },
      },
      {
        heading: '1.4 Unit Conversions & Applied Geometry Word Problems',
        keyTerms: ['1 yd = 3 ft = 36 in', '1 sq yd = 9 sq ft', '1 cu yd = 27 cu ft', '1 mi = 5,280 ft', 'Perimeter vs. Area Fencing/Tiling'],
        content: 'ASVAB word problems routinely test U.S. customary unit conversions inside practical fencing, painting, carpet, and concrete-pour tasks. Memorize core linear conversions: 1 ft = 12 in, 1 yd = 3 ft = 36 in, 1 mile = 5,280 ft, 1 lb = 16 oz, 1 ton = 2,000 lb, 1 gal = 4 qt = 8 pt = 16 cups = 128 fl oz. CRITICAL AREA/VOLUME TRAP: squaring or cubing a linear unit SQUARES or CUBES the conversion factor! Because 1 yd = 3 ft, 1 SQUARE yard = 3² = 9 square feet (NOT 3!), and 1 CUBIC yard = 3³ = 27 cubic feet (NOT 3 or 9!). Distinguish perimeter (fencing, molding — linear units) from area (carpet, paint, tile — square units) and volume (concrete, tank fuel — cubic units).',
        examples: [
          'Converting a 18 ft × 12 ft room (216 sq ft) into square yards of carpet: 216 / 9 = 24 square yards!',
          'Ordering cubic yards of concrete for a 9 ft × 12 ft × 0.5 ft slab (54 cu ft): 54 / 27 = 2 cubic yards.',
        ],
        nonExamples: [
          'Dividing square feet by 3 instead of 9 when converting carpet area into square yards.',
          'Confusing room perimeter (linear feet of baseboard) with floor area (square feet of tile).',
        ],
        misconception: 'Dividing cubic feet by 3 or 9 to get cubic yards — ALWAYS divide square feet by 9 (3²) and cubic feet by 27 (3³)!',
        dataRows: [
          ['Area & Volume Yards', '1 sq yd = 9 sq ft; 1 cu yd = 27 cu ft', 'Dividing sq ft or cu ft by 3 instead of 9 or 27'],
          ['Liquid Volume Ladder', '1 gal = 4 qt = 8 pt = 16 cups = 128 fl oz', 'Confusing 8 pints per gallon with 16 cups'],
          ['Fence vs. Carpet vs. Slab', 'Fence=Perimeter (ft); Carpet=Area (ft²); Slab=Volume (ft³)', 'Using perimeter formula for floor tiling jobs'],
        ],
        retrieval: [
          'How many square feet are in 1 square yard, and how many cubic feet are in 1 cubic yard?',
          'How many 1-ft × 1-ft tiles cover a 15-ft by 20-ft floor, and how many linear feet of baseboard line its perimeter?',
        ],
        transfer: '1 yd = 3 ft -> 1 yd² = 9 ft² -> 1 yd³ = 27 ft³! 1 gal = 4 qt = 8 pt = 16 c; 1 mi = 5,280 ft!',
        check: {
          prompt: 'A rectangular warehouse floor measures 18 feet by 15 feet (270 square feet). How many SQUARE YARDS of epoxy coating are needed to cover the floor?',
          choices: [
            '30 square yards',
            '90 square yards dividing by three linear feet',
            '10 square yards dividing by twenty-seven cubic feet',
            '45 square yards averaging floor dimensions',
          ],
          answerIndex: 0,
          rationale: 'Because 1 square yard equals 3 ft × 3 ft = 9 square feet, divide 270 square feet by 9 to obtain exactly 30 square yards.',
        },
      },
    ],
  },
  {
    unit: 2,
    summary: 'Master AFQT Mathematics Knowledge (MK): solve linear, system, and quadratic equations, apply exponent/radical/factorial rules, compute coordinate slopes/distances, and master geometry and probability.',
    objective: 'Execute rapid, error-free symbolic algebra, geometry, and probability calculations without a calculator.',
    sections: [
      {
        heading: '2.1 Linear Equations, Inequalities, Systems & Quadratic Factoring',
        keyTerms: ['Reverse Inequality on Negative Multiply', 'Elimination & Substitution Systems', 'FOIL & Quadratic Factoring', 'Difference of Squares a² − b²', 'Zero-Product Property'],
        content: 'Mathematics Knowledge (MK) tests direct high-school algebra without story wrappers. Follow PEMDAS strictly, isolate variables cleanly, and remember the #1 inequality trap: multiplying or dividing BOTH sides of an inequality by a NEGATIVE number REVERSES the inequality sign (e.g., −3x > 12 -> x < −4!). For systems of two linear equations, add or subtract aligned equations (elimination) for speed. For quadratics ax² + bx + c = 0, factor into (x + p)(x + q) = 0 where p + q = b and p·q = c, and spot Difference of Squares immediately: a² − b² = (a − b)(a + b). Always check whether the question asks for x itself or an expression like 2x + 5!',
        examples: [
          'Solving −4x + 7 <= 23: subtract 7 -> −4x <= 16; divide by −4 and FLIP sign -> x >= −4.',
          'Factoring x² − 5x − 14 = 0 into (x − 7)(x + 2) = 0 to find roots x = 7 and x = −2.',
        ],
        nonExamples: [
          'Dividing −3x > 15 by −3 and leaving the sign as x > −5 instead of flipping to x < −5.',
          'Expanding (x + 4)² as x² + 16 while dropping the middle 2ab term (+8x)!',
        ],
        misconception: 'Expanding (a + b)² as a² + b² — NEVER drop the middle cross term: (a + b)² = a² + 2ab + b²!',
        dataRows: [
          ['Inequality Sign Flip', 'Multiply/divide by negative -> FLIP < / > sign', 'Forgetting to reverse sign when dividing by −2'],
          ['Special Quadratics', '(a+b)²=a²+2ab+b²; a²−b²=(a−b)(a+b)', 'Writing (x+3)² = x² + 9 without +6x'],
          ['Zero-Product Roots', '(x − r)(x − s) = 0 -> roots are x = +r, +s', 'Reporting opposite signs for factored roots'],
        ],
        retrieval: [
          'What happens to the inequality sign when solving −5x − 2 < 18?',
          'Factor 4x² − 49 completely using the Difference of Squares identity.',
        ],
        transfer: 'Divide by negative -> FLIP sign; (a+b)² = a²+2ab+b²; a²−b² = (a−b)(a+b); check target expression!',
        check: {
          prompt: 'Which inequality is equivalent to −3x + 5 > 17?',
          choices: [
            'x < −4',
            'x > −4 preserving the original inequality direction',
            'x < 4 dropping the negative sign during division',
            'x > 4 reversing only the numeric sign on twelve',
          ],
          answerIndex: 0,
          rationale: 'Subtracting 5 gives −3x > 12; dividing both sides by −3 flips the inequality sign, yielding x < −4.',
        },
      },
      {
        heading: '2.2 Exponents, Radicals, Scientific Notation, Factorials & Number Properties',
        keyTerms: ['Product/Quotient/Power Exponent Rules', 'Zero & Negative Exponents (x⁰=1, x⁻ⁿ=1/xⁿ)', 'Simplifying Radicals √(a·b)', 'n! Factorial & 0! = 1', 'Prime Numbers & LCM/GCF'],
        content: 'Master all five exponent laws: (1) aᵐ · aⁿ = aᵐ⁺ⁿ, (2) aᵐ / aⁿ = aᵐ⁻ⁿ, (3) (aᵐ)ⁿ = aᵐ·ⁿ, (4) a⁰ = 1 (for any a ≠ 0), and (5) a⁻ⁿ = 1 / aⁿ (negative exponents create reciprocals, NEVER negative numbers!). Watch parenthesis signs: (−3)² = +9 whereas −3² = −9! Simplify square roots by factoring out the largest perfect square (√72 = √(36 × 2) = 6√2). In scientific notation, a × 10ⁿ requires 1 <= a < 10 (positive n shifts decimal right; negative n shifts left). Remember factorials: 5! = 5×4×3×2×1 = 120, 0! = 1, and simplify ratios like 8!/6! = 8 × 7 = 56 directly without multiplying out 40,320! Also recall 2 is the ONLY even prime number (and 1 is NOT prime!).',
        examples: [
          'Simplifying 2⁻³ = 1 / 2³ = 1/8 (positive fraction, NOT −8!).',
          'Evaluating 7! / 5! rapidly by canceling 5!: 7 × 6 = 42.',
        ],
        nonExamples: [
          'Claiming 5⁰ = 0 or 3⁻² = −9 (5⁰ = 1 and 3⁻² = 1/9!).',
          'Classifying 1 as a prime number (primes have exactly two distinct positive factors, starting at 2, 3, 5, 7, 11...).',
        ],
        misconception: 'Thinking a negative exponent makes a number negative — 4⁻² equals +1/16, NOT −16!',
        dataRows: [
          ['Zero & Negative Exponents', 'a⁰ = 1 (a≠0); a⁻ⁿ = 1 / aⁿ; (−3)²=9 vs. −3²=−9', 'Claiming 4⁰ = 0 or 2⁻³ = −6'],
          ['Factorial Shortcuts', 'n! / (n−2)! = n(n−1); 0! = 1; 4!=24, 5!=120', 'Computing full 8! before dividing by 6!'],
          ['Primes & Radicals', '2 is smallest/only even prime (1 is NOT prime); √50=5√2', 'Adding √9 + √16 as √25 (actually 3+4=7!)'],
        ],
        retrieval: [
          'Evaluate (−2)⁴, −2⁴, 5⁰, and 3⁻² cleanly without a calculator.',
          'Simplify 9! / 7! and √98 in one mental step each.',
        ],
        transfer: 'a⁰=1; a⁻ⁿ=1/aⁿ (reciprocal!); cancel factorials before multiplying; 1 is NOT prime, 2 is the only even prime!',
        check: {
          prompt: 'What is the exact value of the expression 6! / 4! + 3⁰?',
          choices: [
            '31',
            '30 treating three to the zero power as zero',
            '16 dividing six by four before multiplying',
            '33 adding three instead of one from exponent zero',
          ],
          answerIndex: 0,
          rationale: 'Cancel 4! from 6! / 4! to get 6 × 5 = 30, and since any nonzero base to the zero power equals 1 (3⁰ = 1), 30 + 1 = 31.',
        },
      },
      {
        heading: '2.3 Coordinate Geometry (Slope, Midpoint, Distance & Line Equations)',
        keyTerms: ['Slope m = (y2 − y1) / (x2 − x1)', 'Slope-Intercept y = mx + b', 'Parallel (m1 = m2) vs. Perpendicular (m2 = −1/m1)', 'Midpoint Average', 'Distance = √(Δx² + Δy²)'],
        content: 'Coordinate geometry items on MK rely on four compact formulas. Slope m = rise / run = (y2 − y1) / (x2 − x1): horizontal lines have slope 0 (y = c), vertical lines have UNDEFINED slope (x = c). In y = mx + b, m is slope and (0, b) is the y-intercept (if given Ax + By = C, solve for y first!). Parallel lines share the EXACT SAME slope (m2 = m1), whereas perpendicular lines have NEGATIVE RECIPROCAL slopes (m2 = −1 / m1, so m1 × m2 = −1). Midpoint averages coordinates: ((x1 + x2)/2, (y1 + y2)/2). Distance between two points is simply the Pythagorean theorem: d = √((x2 − x1)² + (y2 − y1)²) — watch for 3-4-5, 5-12-13, and 6-8-10 right triangles!',
        examples: [
          'Finding the slope perpendicular to y = (2/3)x − 5: flip and negate -> m_perp = −3/2.',
          'Computing distance between (1, 2) and (7, 10): Δx = 6, Δy = 8 -> √(36 + 64) = √100 = 10.',
        ],
        nonExamples: [
          'Putting x-differences on top of y-differences in the slope formula (slope is ALWAYS Δy / Δx, rise over run!).',
          'Forgetting to negate when taking a perpendicular slope (e.g., claiming +3/2 is perpendicular to +2/3).',
        ],
        misconception: 'Thinking a vertical line x = 4 has slope 0 — horizontal lines (y = c) have slope 0, whereas vertical lines (x = c) divide by zero and have UNDEFINED slope!',
        dataRows: [
          ['Slope & Line Types', 'm = (y2−y1)/(x2−x1); Horiz m=0; Vert m=undefined', 'Swapping run/rise or calling vertical slope zero'],
          ['Parallel vs. Perp', 'Parallel: m2 = m1; Perpendicular: m2 = −1 / m1', 'Flipping fraction without flipping sign for perpendicular'],
          ['Midpoint & Distance', 'Mid = avg(x), avg(y); Dist = √(Δx² + Δy²)', 'Subtracting coordinates in Midpoint formula'],
        ],
        retrieval: [
          'Find the slope, y-intercept, and perpendicular slope of the line 3x + 2y = 10.',
          'Find the midpoint and distance between (−2, 1) and (4, 9).',
        ],
        transfer: 'Slope = Δy/Δx; Parallel = same m; Perp = −1/m; Horiz = 0, Vert = undefined; Distance = Pythagorean!',
        check: {
          prompt: 'What is the slope of a line perpendicular to the graph of 2x − 5y = 15?',
          choices: [
            '−5/2',
            '2/5 matching the original line parallel slope',
            '5/2 taking only the reciprocal without negating',
            '−2/5 negating without inverting the slope ratio',
          ],
          answerIndex: 0,
          rationale: 'Rewriting 2x − 5y = 15 as y = (2/5)x − 3 gives m = 2/5; the perpendicular slope is its negative reciprocal, −5/2.',
        },
      },
      {
        heading: '2.4 Plane & Solid Geometry (Angles, Triangles, Circles, Volume) & Probability',
        keyTerms: ['Complementary (90°) vs. Supplementary (180°)', 'Polygon Angle Sum (n−2)×180°', 'Pythagorean Triples (3-4-5, 5-12-13)', 'Circle C=2πr / A=πr² & Cylinder V=πr²h', 'Probability P(E) = Favorable / Total'],
        content: 'Geometry and probability appear heavily on MK. Angles: complementary sum to 90°, supplementary sum to 180°, vertical angles are equal, triangle interior angles sum to 180°, and any n-sided polygon interior angles sum to (n − 2) × 180°. Triangles: Area = 1/2·b·h; right triangles obey a² + b² = c² (memorize 3-4-5, 5-12-13, 8-15-17, and 7-24-25 triples!). Circles: d = 2r, Circumference = 2πr = πd, Area = πr² (always halve diameter to get radius BEFORE squaring!). Solid volumes: Rectangular Prism V = l·w·h, Cylinder V = πr²h, Cone V = (1/3)πr²h, Sphere V = (4/3)πr³. Probability: P(E) = favorable / total; independent events MULTIPLY P(A and B) = P(A)·P(B); mutually exclusive events ADD P(A or B) = P(A) + P(B).',
        examples: [
          'Finding interior angle sum of a regular hexagon (n = 6): (6 − 2) × 180° = 720° (120° per interior angle!).',
          'Computing probability of rolling an even number on a die AND flipping heads on a coin: (3/6) × (1/2) = 1/4.',
        ],
        nonExamples: [
          'Plugging diameter d = 10 directly into A = πr² to get 100π instead of halving to r = 5 -> 25π!',
          'Confusing complementary (90° — "Corner") with supplementary (180° — "Straight line").',
        ],
        misconception: 'Using diameter instead of radius in circle/cylinder area formulas — doubling radius QUADRUPLES circle area, so always cut diameter in half first!',
        dataRows: [
          ['Angles & Polygons', 'Comp=90°; Supp=180°; n-gon sum=(n−2)×180°', 'Swapping 90° complementary and 180° supplementary'],
          ['Circles & Solids', 'C=2πr, A=πr²; Cyl=πr²h; Cone=(1/3)πr²h', 'Plugging diameter directly into πr² without halving'],
          ['Probability Rules', 'Independent AND -> multiply; Disjoint OR -> add', 'Adding probabilities for independent AND events'],
        ],
        retrieval: [
          'What is the interior angle sum of an octagon (8 sides), and what is the area of a circle with diameter 12?',
          'If a bag holds 4 red and 6 blue marbles, what is the probability of drawing two red marbles without replacement?',
        ],
        transfer: 'C=90° (Corner), S=180° (Straight); Halve diameter -> r BEFORE πr²; Triples 3-4-5 / 5-12-13; AND=multiply!',
        check: {
          prompt: 'A circular helicopter pad has a diameter of 20 meters. What is the exact area of the landing pad in terms of π?',
          choices: [
            '100π square meters',
            '400π square meters squaring the full diameter',
            '20π square meters using circumference instead',
            '40π square meters doubling diameter with π',
          ],
          answerIndex: 0,
          rationale: 'Halving the 20-meter diameter yields radius r = 10 meters, so Area = πr² = π(10²) = 100π square meters.',
        },
      },
    ],
  },
  {
    unit: 3,
    summary: 'Maximize AFQT Verbal Expression (VE = WK + PC — weighted DOUBLE in the AFQT composite!): master vocabulary-in-context, Greek/Latin roots & prefixes, main idea/detail synthesis, and logical inference/tone.',
    objective: 'Decode unfamiliar vocabulary via context clues and morphology while accurately distinguishing supported passage claims from extreme or outside-scope distractors.',
    sections: [
      {
        heading: '3.1 Word Knowledge: Vocabulary in Sentence Context & Nuanced Synonyms',
        keyTerms: ['AFQT Double Weight (2 × VE)', 'Contrast Clues (although/yet/however)', 'Restatement & Appositive Clues', 'Connotation & Register Precision', 'Eliminate Opposite-Polarity Choices'],
        content: 'Because Verbal Expression (VE = Word Knowledge + Paragraph Comprehension) is DOUBLED in AFQT = 2×VE + AR + MK, verbal accuracy has the single highest leverage on military enlistment scores! On context-based WK items, read the ENTIRE sentence before glancing at choices and predict your own substitute word using four signal clues: (1) Restatement/definition commas ("an austere, or severely plain, barracks"), (2) Contrast hinges ("although", "whereas", "despite", "yet" — flip the polarity!), (3) Cause-and-effect ("consequently", "because"), and (4) Example lists. Match exact part of speech and tone (positive vs. negative connotation) — watch out for familiar secondary meanings of everyday words (e.g., "harbor" = hold/cherish a grudge, "table" = postpone a proposal)!',
        examples: [
          'Using contrast cue "Although the sergeant appeared gruff, his ____ advice comforted new recruits" -> predict "benevolent" or "kindly"!',
          'Recognizing secondary meanings: "mitigate" = make less severe (not eliminate completely); "bolster" = strengthen/support.',
        ],
        nonExamples: [
          'Picking a choice simply because it sounds vaguely related to the sentence topic while violating the sentence contrast hinge.',
          'Ignoring part-of-speech mismatches or confusing look-alike words ("discrete" = separate vs. "discreet" = tactful/private).',
        ],
        misconception: 'Assuming the most obscure or longest vocabulary choice is right — ASVAB WK tests precise meaning fit, where simple accurate synonyms frequently beat fancy distractors!',
        dataRows: [
          ['Contrast Signals', 'Although / Yet / Despite / Whereas -> flip polarity', 'Choosing a synonym for the contrasted clause instead'],
          ['Secondary Meanings', 'Harbor (hold), Table (postpone), Check (restrain)', 'Locking onto only the literal noun meaning'],
          ['Look-Alike Traps', 'Discrete (separate) vs. Discreet (careful); Elicit vs. Illicit', 'Confusing homophones under timed pressure'],
        ],
        retrieval: [
          'Why does improving Word Knowledge + Paragraph Comprehension carry double leverage in the AFQT composite?',
          'Distinguish "elicit" vs. "illicit" and "imminent" vs. "eminent."',
        ],
        transfer: 'AFQT = 2×VE + AR + MK! Predict your own word from contrast/restatement clues BEFORE reading options!',
        check: {
          prompt: 'In the sentence "Despite the captain\'s terse briefing, every squad leader understood the mission," what does "terse" most nearly mean?',
          choices: [
            'Brief and concise',
            'Lengthy and overly elaborate in tone',
            'Confusing and poorly organized throughout',
            'Enthusiastic and emotionally inspiring',
          ],
          answerIndex: 0,
          rationale: '"Despite" signals contrast: even though the briefing was very short/abrupt ("terse"), every squad leader still understood the full mission.',
        },
      },
      {
        heading: '3.2 Word Knowledge: Greek/Latin Roots, Prefixes, Suffixes & Antonyms',
        keyTerms: ['Negating Prefixes (in-/im-/un-/a-/dis-)', 'Directional Prefixes (bene-/mal-/circum-/sub-)', 'Core Roots (cred/duc/fer/spect/voc/chron)', 'Magnitude Prefixes (hyper-/hypo-/omni-/poly-)', 'Suffix Part-of-Speech Cues'],
        content: 'Standalone WK items ("The word AMELIORATE most nearly means...") give zero sentence context — making Greek and Latin morphology your strongest decoder! Master high-frequency prefixes: bene- (good: benevolent), mal- (bad: malevolent), ante- (before) vs. anti- (against), circum- (around: circumspect), sub- (under), super-/hyper- (over/excessive), hypo- (under/deficient), omni- (all), and a-/an- (without: apathy, anonymous). Combine with high-yield roots: cred (believe: incredulous), chron (time: chronic), luc/lum (light: lucid), mit/mis (send: remit), dict/voc (speak: unequivocal), path (feeling/disease: empathy), tract (pull: intractable), and ver (truth: veracity). Beware false friends: "inflammable" means EASILY IGNITED (same as flammable, NOT non-flammable!), and "enervate" means WEAKEN (NOT energize!).',
        examples: [
          'Decoding "circumspect": circum- (around) + spect (look) = looking around carefully -> cautious and prudent!',
          'Decoding "intractable": in- (not) + tract (pull/manage) + -able = stubborn, hard to control or solve.',
        ],
        nonExamples: [
          'Guessing "enervate" means "energize" based on sound — enervate actually means to drain strength or weaken!',
          'Confusing "ante-" (before, as in antebellum) with "anti-" (against, as in antibiotic).',
        ],
        misconception: 'Assuming "inflammable" means fireproof or "enervate" means invigorate — inflammable means highly combustible and enervate means weaken!',
        dataRows: [
          ['Bene- vs. Mal-', 'Bene=good (beneficent); Mal=bad (malign, malady)', 'Confusing mal- with large/many'],
          ['Ante- vs. Anti-', 'Ante=before (antecedent); Anti=against (antipathy)', 'Treating antebellum as anti-war'],
          ['Classic False Friends', 'Inflammable=burns easily; Enervate=weaken; Nonplussed=puzzled', 'Assuming in-/e- prefixes mean the opposite here'],
        ],
        retrieval: [
          'Decode "veracity," "lucid," "equivocal," and "ephemeral" using root clues or definitions.',
          'What is the difference between "proscribe" (forbid) and "prescribe" (recommend/order)?',
        ],
        transfer: 'Break standalone words into Prefix + Root + Suffix; watch classic traps (enervate=weaken, inflammable=flammable)!',
        check: {
          prompt: 'Using its Latin roots (circum- + spect), what does the word "circumspect" most nearly mean?',
          choices: [
            'Cautious and watchful',
            'Reckless and impulsive during crisis',
            'Circular and geometrically symmetrical',
            'Boastful and eager for public praise',
          ],
          answerIndex: 0,
          rationale: 'Combining circum- ("around") and spect ("look") yields "looking around carefully," meaning cautious, prudent, and wary of risks.',
        },
      },
      {
        heading: '3.3 Paragraph Comprehension: Main Idea, Explicit Detail & Sequence Synthesis',
        keyTerms: ['Topic vs. Main Idea Claim', 'Scope Traps (Too Broad / Too Narrow)', 'Direct Textual Evidence', 'Process & Chronological Sequence', 'Eliminating Outside Assumptions'],
        content: 'Paragraph Comprehension (PC) presents brief 50–180 word technical, historical, or operational passages and asks what the passage ACTUALLY states. For Main Idea questions, find the single overarching claim unifying ALL sentences — reject distractors that are "too narrow" (only one detail from Sentence 2) or "too broad" (sweeping generalizations beyond the text). For Detail and Sequence items ("According to the passage..."), locate the exact matching sentence and paraphrase accurately without importing outside knowledge! Watch qualifying words tightly: if a passage says "most recruits improve after drills," a choice saying "every recruit passes automatically" is FALSE because it upgrades a moderate quantifier into an extreme absolute.',
        examples: [
          'Checking scope on a paragraph describing how radar altimeters aid low-visibility landings: main idea covers radar altimeters in low-visibility landing (not "all aviation history" or "just one antenna wire").',
          'Tracking multi-step procedural sequence words ("prior to," "subsequently," "provided that") to identify which step comes FIRST.',
        ],
        nonExamples: [
          'Selecting a factually true real-world statement that is NEVER mentioned anywhere inside the provided paragraph.',
          'Choosing an option using "always," "never," or "solely" when the passage carefully used "often" or "typically."',
        ],
        misconception: 'Relying on outside background knowledge on PC items — every correct ASVAB PC answer is 100% verifiable from the text printed in front of you!',
        dataRows: [
          ['Main Idea Scope', 'Covers the entire paragraph cleanly — neither 1 detail nor world history', 'Picking a single vivid detail as the whole main idea'],
          ['Quantifier Fidelity', 'Match text qualifiers (some/often/most) exactly', 'Upgrading "frequently" to "always" or "exclusively"'],
          ['Outside Knowledge Trap', 'Answer strictly from the passage text, never outside trivia', 'Picking a true outside fact unsupported by the passage'],
        ],
        retrieval: [
          'How do you distinguish a "too narrow" distractor from a "too broad" distractor on a Main Idea question?',
          'Why are extreme words like "only," "never," and "all" frequent red flags on Paragraph Comprehension?',
        ],
        transfer: 'PC answers live INSIDE the text! Check scope (not too narrow/broad) and match passage qualifiers strictly!',
        check: {
          prompt: 'When evaluating answer choices for a Paragraph Comprehension "main idea" question, which distractor type fails by focusing on just one isolated example from a single sentence?',
          choices: [
            'Too narrow in scope',
            'Too broad and sweeping beyond the topic',
            'Directly contradicting the author thesis',
            'Introducing unstated outside historical trivia',
          ],
          answerIndex: 0,
          rationale: 'A "too narrow" distractor accurately cites one isolated fact or example from the paragraph without capturing the overarching point uniting all sentences.',
        },
      },
      {
        heading: '3.4 Paragraph Comprehension: Logical Inference, Tone, Purpose & Evidence',
        keyTerms: ['Must-Be-True Inference', 'Author Purpose (Inform/Persuade/Warn)', 'Objective vs. Critical Tone', 'Cause vs. Correlation', 'Strengthening/Supporting Evidence'],
        content: 'An ASVAB Inference question ("It can be logically inferred from the passage that...") does NOT ask for wild speculation — it asks for a small, airtight logical step directly forced by the stated facts! If a passage states "All corrosion inspections require dry surfaces, and Hangar 3 remained flooded until Friday," the airtight inference is that Hangar 3 could not undergo corrosion inspection before Friday. For Author Purpose and Tone, examine word choice: neutral technical facts indicate an "informative/objective" tone; urgent warnings ("must immediately," "catastrophic") indicate a "cautionary/persuasive" tone; balanced pros-and-cons indicate an "analytical/measured" tone. Never confuse a mild critique with "hostile/bitter" extreme emotion.',
        examples: [
          'Inferring that a ship cannot enter drydock on Tuesday if drydock requires 18-foot tide depth and Tuesday peak tide is 15 feet.',
          'Identifying a balanced passage weighing solar panel savings against upfront maintenance as "objective and analytical" (not "dismissive" or "ecstatic").',
        ],
        nonExamples: [
          'Making a huge unsupported leap about future budgets or personal motives not grounded in any sentence of the paragraph.',
          'Labeling a calm, factual safety report as "sarcastic" or "outraged."',
        ],
        misconception: 'Thinking "inference" means guessing what might possibly happen next — valid ASVAB inferences stay 1 millimeter from the text and MUST follow logically from the facts!',
        dataRows: [
          ['Valid Inference', 'Directly necessitated by combining two stated text facts', 'Speculating about unstated future events or motives'],
          ['Tone Calibration', 'Match emotional intensity (objective / cautionary / analytical)', 'Picking extreme tones (bitter / ecstatic) for neutral text'],
          ['Purpose Signals', 'Facts=Inform; Steps=Instruct; Risks=Warn; Claim+Proof=Persuade', 'Calling an instructional manual a persuasive editorial'],
        ],
        retrieval: [
          'What separates a valid ASVAB logical inference from an unsupported speculation?',
          'How do word-choice cues separate an "objective/informative" tone from a "cautionary/persuasive" tone?',
        ],
        transfer: 'Inference = smallest airtight step forced by text; Tone = match exact emotional temperature (usually moderate)!',
        check: {
          prompt: 'A passage explains step-by-step how lithium-ion thermal runaway develops and urges technicians to store damaged cells in steel drums outdoors. What is the author primary purpose?',
          choices: [
            'Explain a hazard and warn readers',
            'Entertain readers with humorous battery anecdotes',
            'Argue that all portable electronics should be banned',
            'Celebrate the commercial profit margins of battery plants',
          ],
          answerIndex: 0,
          rationale: 'Combining technical mechanism explanation with concrete safety recommendations ("urges technicians to store...") signals an informative and cautionary purpose.',
        },
      },
    ],
  },
  {
    unit: 4,
    summary: 'Master General Science (GS — biology, chemistry, Earth/space, physics) and Electronics Information (EI — Ohm\'s Law V=IR, Watt\'s Law P=VI, series/parallel R_eq, AC/DC, capacitors, transformers, diodes & 4-band resistor color codes).',
    objective: 'Apply foundational scientific principles and exact DC/AC circuit formulas to score highly on Electronics (EL), General Technical (GT), and Skilled Technical (ST) military career composites.',
    sections: [
      {
        heading: '4.1 General Science: Human Biology, Cell Structure, Genetics & Ecology',
        keyTerms: ['Mitochondria (ATP) & Ribosomes (Protein)', 'Mitosis (2n) vs. Meiosis (n)', 'Circulatory/Respiratory/Nervous Systems', 'Autotrophs vs. Heterotrophs', 'Taxonomy Order (DKPCOFGS)'],
        content: 'General Science (GS) surveys high-school life science succinctly. Cell organelles: Nucleus holds DNA, Mitochondria generate ATP ("powerhouse"), Ribosomes synthesize proteins, Chloroplasts perform photosynthesis (plants only, converting CO2 + H2O + light -> glucose + O2), and Lysosomes digest waste. Cell division: Mitosis produces 2 genetically identical diploid (2n) body cells; Meiosis produces 4 genetically unique haploid (n) gametes (sperm/egg). Human body: Arteries carry blood AWAY from the heart (generally oxygenated EXCEPT pulmonary artery!), Veins return blood TO the heart (with one-way valves; oxygenated ONLY in pulmonary vein!), Red blood cells (hemoglobin) carry O2, White blood cells fight infection, Platelets clot blood, Alveoli exchange O2/CO2 in lungs, and Nephrons filter blood in kidneys. Ecology: Producers (autotrophs) sit at trophic base, ~10% energy transfers per trophic level; Taxonomy runs Domain -> Kingdom -> Phylum -> Class -> Order -> Family -> Genus -> Species.',
        examples: [
          'Distinguishing Arteries (Away from heart) from Veins (Toward heart), noting the pulmonary artery carries deoxygenated blood to the lungs!',
          'Recognizing homozygous dominant (AA) × homozygous recessive (aa) yields 100% heterozygous (Aa) offspring displaying the dominant phenotype.',
        ],
        nonExamples: [
          'Claiming ALL arteries carry oxygenated blood (the pulmonary artery carries deoxygenated blood from the right ventricle to the lungs!).',
          'Confusing Mitosis (growth/repair — 2 identical diploid cells) with Meiosis (gametes — 4 haploid cells).',
        ],
        misconception: 'Defining arteries as "oxygenated vessels" — arteries are defined strictly by DIRECTION (Away from the heart), not oxygen content!',
        dataRows: [
          ['Cell Organelles', 'Mitochondria=ATP; Ribosome=Protein; Chloroplast=Photosynthesis', 'Assigning protein synthesis to mitochondria instead of ribosomes'],
          ['Arteries vs. Veins', 'Arteries=Away from heart; Veins=To heart (valves)', 'Claiming pulmonary artery carries oxygenated blood'],
          ['Mitosis vs. Meiosis', 'Mitosis=2 identical 2n cells; Meiosis=4 unique n gametes', 'Swapping diploid body-cell mitosis with haploid meiosis'],
        ],
        retrieval: [
          'State the primary roles of mitochondria, ribosomes, platelets, alveoli, and nephrons.',
          'Recite the eight taxonomic ranks from broadest (Domain) to most specific (Species).',
        ],
        transfer: 'Artery=Away; Mitosis=2 identical 2n, Meiosis=4 haploid n; Mitochondria=ATP, Ribosome=Protein; DKPCOFGS!',
        check: {
          prompt: 'Which cell organelle is directly responsible for assembling amino acids into proteins during translation?',
          choices: [
            'Ribosome',
            'Mitochondrion generating cellular ATP molecules',
            'Chloroplast capturing solar photons in leaves',
            'Vacuole storing excess water and mineral salts',
          ],
          answerIndex: 0,
          rationale: 'Ribosomes read mRNA codons and link amino acids into polypeptide chains (proteins), whereas mitochondria produce ATP via cellular respiration.',
        },
      },
      {
        heading: '4.2 General Science: Chemistry, Earth/Weather & Astronomy Basics',
        keyTerms: ['Protons (Atomic #), Neutrons & Electrons', 'pH Scale (0–6 Acid / 7 Neutral / 8–14 Base)', 'Ionic vs. Covalent Bonds', 'Igneous/Sedimentary/Metamorphic Rocks', 'Troposphere, Planet Order & °C/°F'],
        content: 'Core chemistry & Earth science for GS: Atomic Number = number of PROTONS (identifies the element!); Mass Number = Protons + Neutrons; Isotopes share protons but differ in neutrons. Chemical bonds: Ionic bonds TRANSFER electrons (metal + nonmetal, e.g., NaCl); Covalent bonds SHARE electrons (nonmetal + nonmetal, e.g., H2O, CO2). The pH scale runs 0–14 (logarithmic: each 1-unit drop is 10× more acidic!): pH < 7 = Acid (H+, turns blue litmus red), pH = 7 = Neutral pure water, pH > 7 = Base/Alkaline (OH−, turns red litmus blue). Earth science: Three rock classes — Igneous (cooled magma/lava), Sedimentary (compacted layers/fossils), Metamorphic (heat & pressure transformation). Weather occurs in the lowest atmospheric layer, the TROPOSPHERE (ozone layer sits in the STRATOSPHERE!). Planet order outward from Sun: Mercury, Venus, Earth, Mars (terrestrial rocky) | Jupiter, Saturn, Uranus, Neptune (gas/ice giants). Convert Celsius to Fahrenheit via °F = (9/5)°C + 32 (water freezes 0°C/32°F, boils 100°C/212°F).',
        examples: [
          'Recognizing that a solution at pH 3 is 100× (10²) more acidic than a solution at pH 5.',
          'Identifying that an atom with 6 protons, 8 neutrons, and 6 electrons is Carbon-14 (atomic number 6, mass number 14).',
        ],
        nonExamples: [
          'Stating that weather clouds form in the stratosphere or ionosphere (almost all weather happens in the troposphere!).',
          'Thinking isotopes differ in proton count (changing protons changes the element completely — isotopes differ ONLY in NEUTRONS!).',
        ],
        misconception: 'Thinking pH 4 is only "twice as acidic" as pH 6 — pH is base-10 logarithmic, so 2 pH units equals 10² = 100 times more acidic!',
        dataRows: [
          ['Atomic Structure', 'Atomic # = Protons; Mass # = Protons + Neutrons; Isotopes = diff Neutrons', 'Changing protons to create an isotope'],
          ['pH & Bonds', 'pH <7 Acid / 7 Neutral / >7 Base (10×/unit); Ionic=Transfer, Covalent=Share', 'Saying ionic bonds share electrons or pH 9 is acidic'],
          ['Earth & Space', 'Weather=Troposphere; Ozone=Stratosphere; M-V-E-M-J-S-U-N; °F=1.8°C+32', 'Placing weather in stratosphere or swapping Venus/Mercury'],
        ],
        retrieval: [
          'Distinguish ionic versus covalent bonding and explain why a pH 2 acid is 1,000× more acidic than pH 5.',
          'Contrast igneous, sedimentary, and metamorphic rock formation and convert 20°C into Fahrenheit.',
        ],
        transfer: 'Atomic#=Protons; Isotopes=diff Neutrons; pH<7 Acid (10×/unit); Weather=Troposphere, Ozone=Stratosphere; °F=1.8°C+32!',
        check: {
          prompt: 'In which layer of Earth\'s atmosphere do nearly all clouds, storms, and day-to-day weather phenomena occur?',
          choices: [
            'Troposphere',
            'Stratosphere containing the protective ozone belt',
            'Mesosphere where incoming meteors vaporize rapidly',
            'Thermosphere hosting orbital space stations and auroras',
          ],
          answerIndex: 0,
          rationale: 'The troposphere is the lowest, densest layer of Earth\'s atmosphere extending up to ~7–12 miles, containing ~75–80% of atmospheric mass and virtually all weather.',
        },
      },
      {
        heading: '4.3 Electronics Information: Ohm\'s Law, Watt\'s Law & Series/Parallel Circuits',
        keyTerms: ['Ohm\'s Law: V = I × R', 'Watt\'s Law: P = V × I = I²R = V²/R', 'Series: R_eq = R1 + R2 (Same I)', 'Parallel: 1/R_eq = 1/R1 + 1/R2 (Same V)', 'Ammeter (Series) vs. Voltmeter (Parallel)'],
        content: 'Electronics Information (EI) is anchored by two fundamental DC circuit laws: Ohm\'s Law (V = I × R, where Voltage V is Volts, Current I is Amperes, Resistance R is Ohms Ω) and Watt\'s Law (Power P = V × I = I²R = V²/R in Watts W; 1 kilowatt-hour = 1,000 W × 1 hr). Master Series vs. Parallel rules: (1) SERIES circuits have ONE path — Current I is IDENTICAL everywhere, voltages ADD (V_total = V1 + V2), resistances ADD (R_eq = R1 + R2 + ...), and one open break stops the entire circuit; (2) PARALLEL circuits have MULTIPLE branches — Voltage V is IDENTICAL across every branch, branch currents ADD (I_total = I1 + I2), and total resistance DECREASES via 1/R_eq = 1/R1 + 1/R2 (two-resistor shortcut: R_eq = (R1 × R2) / (R1 + R2), always LESS than the smallest branch resistor!). Meter connection rule: connect an AMMETER in SERIES (breaks circuit so current flows through it) and a VOLTMETER in PARALLEL across the component (and measure resistance with an OHMMETER ONLY when power is OFF!).',
        examples: [
          'Two resistors of 6 Ω and 12 Ω in PARALLEL: R_eq = (6 × 12) / (6 + 12) = 72 / 18 = 4 Ω (< 6 Ω smallest branch!).',
          'Finding current drawn by a 1,200 W heater on a 120 V household circuit: I = P / V = 1,200 / 120 = 10 Amperes.',
        ],
        nonExamples: [
          'Connecting an ammeter in PARALLEL across a live battery (dead short circuit that blows the meter fuse instantly!).',
          'Adding parallel resistors directly (claiming two 10 Ω resistors in parallel equal 20 Ω — they actually equal 5 Ω!).',
        ],
        misconception: 'Thinking adding another parallel resistor increases total circuit resistance — adding a parallel branch adds another path for current, ALWAYS DECREASING equivalent resistance!',
        dataRows: [
          ['Ohm\'s & Watt\'s Laws', 'V = I·R | P = V·I = I²R = V²/R', 'Multiplying V by R to find current instead of V / R'],
          ['Series vs. Parallel', 'Series: Same I, R=R1+R2 | Parallel: Same V, R=(R1·R2)/(R1+R2)', 'Adding parallel resistors directly or saying series shares V'],
          ['Test Meters', 'Ammeter=Series; Voltmeter=Parallel; Ohmmeter=Power OFF!', 'Placing an ammeter in parallel or using ohmmeter on live power'],
        ],
        retrieval: [
          'Calculate total resistance and total current when a 12 Ω and a 4 Ω resistor sit in parallel across a 24 V battery.',
          'How must you connect an ammeter, a voltmeter, and an ohmmeter to test a circuit safely?',
        ],
        transfer: 'V=IR, P=VI; Series=Same I (R adds); Parallel=Same V (R drops: R1R2/(R1+R2)); Ammeter=Series, Voltmeter=Parallel!',
        check: {
          prompt: 'Two resistors rated at 10 ohms and 40 ohms are connected in PARALLEL across a 24-volt DC battery. What is the equivalent total resistance of the parallel pair?',
          choices: [
            '8 ohms',
            '50 ohms summing both branch resistances directly',
            '25 ohms averaging both individual resistor ratings',
            '30 ohms subtracting the smaller branch value',
          ],
          answerIndex: 0,
          rationale: 'Using the parallel product-over-sum formula: R_eq = (10 × 40) / (10 + 40) = 400 / 50 = 8 ohms (always less than the smallest 10-ohm branch).',
        },
      },
      {
        heading: '4.4 Electronics Information: AC/DC, Capacitors, Transformers, Diodes & Color Codes',
        keyTerms: ['AC (60 Hz U.S.) vs. DC', 'Capacitor (Farads — Electric Field) vs. Inductor (Henries — Magnetic)', 'Transformer Turns Ratio V2/V1 = N2/N1', 'Diode Rectification (AC -> DC) & Transistors', '4-Band Resistor Color Code (BBROYGBVGW)'],
        content: 'Standard U.S. utility Alternating Current (AC) reverses direction 60 times per second (60 Hz; period T = 1/f), whereas batteries deliver steady Direct Current (DC). Key passive/active components: Capacitors (measured in Farads, F) store energy in an ELECTRIC field, block steady DC, and pass AC; Inductors/coils (measured in Henries, H) store energy in a MAGNETIC field and oppose sudden current changes; Transformers operate strictly on AC (electromagnetic induction) and step voltage via V_sec / V_pri = N_sec / N_pri (an ideal step-down transformer lowers voltage while raising current so P_in = P_out!); Diodes conduct current in ONE direction only (anode to cathode) to rectify AC into DC (4 diodes = full-wave bridge rectifier); Transistors amplify weak signals or act as electronic switches. Memorize 4-band resistor color codes via **B-B-R-O-Y-G-B-V-G-W**: Black=0, Brown=1, Red=2, Orange=3, Yellow=4, Green=5, Blue=6, Violet=7, Gray=8, White=9 (Band 1 = tens, Band 2 = ones, Band 3 = ×10^n multiplier, Band 4 = Gold ±5% / Silver ±10%).',
        examples: [
          'Decoding Brown(1)-Black(0)-Orange(10³)-Gold(±5%): 10 × 1,000 = 10,000 Ω (10 kΩ ±5%)!',
          'Computing secondary voltage of an AC transformer with 120 V primary, 200 primary turns, and 50 secondary turns: 120 × (50/200) = 30 V.',
        ],
        nonExamples: [
          'Connecting a standard transformer to a steady DC battery expecting stepped-up output (transformers require CHANGING AC magnetic flux!).',
          'Starting the resistor color code at Brown = 0 instead of Black = 0 (Black=0, Brown=1, Red=2...).',
        ],
        misconception: 'Thinking a step-up transformer creates extra electrical power — ideal transformers conserve power (V1·I1 = V2·I2), so stepping UP voltage proportionally steps DOWN current!',
        dataRows: [
          ['Capacitor vs. Inductor', 'Capacitor=Farads (Electric field, blocks DC); Inductor=Henries (Magnetic)', 'Swapping Farads and Henries or saying capacitors block AC'],
          ['Transformers & Diodes', 'Transformer=AC only (V2/V1=N2/N1); Diode=1-way rectifier (AC->DC)', 'Applying a transformer to steady DC or claiming extra power'],
          ['Resistor Color Code', '0-Blk, 1-Brn, 2-Red, 3-Org, 4-Yel, 5-Grn, 6-Blu, 7-Vio, 8-Gry, 9-Wht', 'Starting Black at 1 instead of 0 (Gold=±5%, Silver=±10%)'],
        ],
        retrieval: [
          'Decode a 4-band resistor colored Red-Violet-Red-Gold.',
          'What is the function of a diode rectifier versus a transistor versus an AC step-down transformer?',
        ],
        transfer: 'Cap=Farad/Electric (blocks DC); Ind=Henry/Magnetic; Transformer=AC only (V2/V1=N2/N1); Diode=AC->DC; Color 0-9 = BBROYGBVGW!',
        check: {
          prompt: 'What nominal resistance value is indicated by a 4-band resistor with color bands Yellow, Violet, Red, and Gold?',
          choices: [
            '4,700 ohms (±5%)',
            '470 ohms (±10%) using brown multiplier ten',
            '47,000 ohms (±5%) using orange multiplier thousand',
            '5,800 ohms (±5%) starting black at one',
          ],
          answerIndex: 0,
          rationale: 'Under BBROYGBVGW (0–9), Yellow = 4, Violet = 7, Red multiplier = 10² (100), and Gold = ±5% tolerance, giving 47 × 100 = 4,700 ohms (±5%).',
        },
      },
    ],
  },
  {
    unit: 5,
    summary: 'Master Auto & Shop Information (AS — 4-stroke engines, cooling/braking/drivetrain, hand/power tools & fasteners) and Mechanical Comprehension (MC — levers, pulleys, inclined planes, gear ratios, torque & Pascal hydraulics).',
    objective: 'Diagnose automotive systems, match precision shop tools, and solve mechanical advantage, gear RPM, torque, and hydraulic force equations.',
    sections: [
      {
        heading: '5.1 Auto Information: 4-Stroke Engine, Cooling, Braking, Electrical & Drivetrain',
        keyTerms: ['4-Stroke Cycle (Intake-Compression-Power-Exhaust)', 'Alternator (AC->DC) & 12V Battery', 'Radiator, Water Pump & Thermostat', 'Hydraulic Disc/Drum Brakes & Master Cylinder', 'Differential & Catalytic Converter'],
        content: 'Auto Information (AS) tests foundational vehicle systems. Every 4-stroke internal combustion engine repeats four strokes in strict order ("Suck, Squeeze, Bang, Blow"): (1) Intake (piston down, intake valve open, air-fuel enters), (2) Compression (piston up, BOTH valves closed, compresses mixture), (3) Power/Combustion (spark plug fires — or high-pressure diesel auto-ignites! — driving piston down), and (4) Exhaust (piston up, exhaust valve open, burned gases exit). The crankshaft converts linear piston motion into rotary motion, while the camshaft (driven at HALF crankshaft speed via timing belt/chain!) opens/closes valves. Cooling system: water pump circulates coolant, thermostat regulates operating temperature, radiator rejects heat. Electrical: 12V battery powers the starter motor; once running, the ALTERNATOR generates electricity (rectified AC -> DC) to run accessories and recharge the battery. Braking: stepping on the brake pedal pushes the master cylinder, sending incompressible hydraulic brake fluid equally to wheel calipers (disc) or wheel cylinders (drum). Emissions: the catalytic converter reduces CO, HC, and NOx. Drivetrain: the differential allows outer wheels to spin faster than inner wheels during turns.',
        examples: [
          'Identifying that BOTH intake and exhaust valves remain tightly closed during the Compression and Power strokes.',
          'Recognizing that a failed alternator drains the battery while driving, whereas a weak starter prevents cranking.',
        ],
        nonExamples: [
          'Thinking diesel engines rely on electric spark plugs (diesels use high compression heat + fuel injection; glow plugs aid cold starts only!).',
          'Claiming the radiator pumps coolant (the WATER PUMP circulates coolant; the radiator dissipates heat into airflow!).',
        ],
        misconception: 'Thinking the car battery powers all electronics while driving — the battery starts the engine, and the ALTERNATOR powers electrical loads and recharges the battery once running!',
        dataRows: [
          ['4-Stroke Cycle', '1. Intake -> 2. Compression -> 3. Power -> 4. Exhaust', 'Putting Exhaust before Power or claiming valves open on Power'],
          ['Crankshaft vs. Camshaft', 'Crank=linear->rotary; Cam=opens valves (1/2 crank RPM)', 'Thinking pistons bolt directly to the camshaft'],
          ['Alternator / Thermostat / Diff', 'Alt=charges battery; Thermostat=temp flow; Diff=corner wheel speeds', 'Calling the radiator the coolant pump'],
        ],
        retrieval: [
          'Name the four strokes of an internal combustion engine in order and state valve positions during Compression.',
          'Explain the roles of the alternator, thermostat, master cylinder, catalytic converter, and differential.',
        ],
        transfer: '4-Stroke = I-C-P-E; Crank=rotary, Cam=valves (1/2 speed); Battery=starts, Alternator=runs/charges; Diesel=compression (no spark plugs)!',
        check: {
          prompt: 'During which stroke of a four-stroke gasoline engine are BOTH the intake and exhaust valves closed while the piston moves UPWARD to pressurize the air-fuel mixture?',
          choices: [
            'Compression stroke',
            'Intake stroke drawing fresh vapor downward',
            'Power stroke pushing the piston downward',
            'Exhaust stroke venting spent combustion gas',
          ],
          answerIndex: 0,
          rationale: 'During the Compression stroke, both intake and exhaust valves seal shut while the rising piston compresses the trapped air-fuel mixture just before spark ignition.',
        },
      },
      {
        heading: '5.2 Shop Information: Hand/Power Tools, Fasteners, Threads & Joinery',
        keyTerms: ['Tap (Internal) vs. Die (External Threads)', 'Rip Saw vs. Crosscut Saw', 'Torque Wrench, Micrometer & Feeler Gauge', 'Carriage vs. Lag vs. Machine Bolts', 'Brazing, Soldering & Arc Welding'],
        content: 'Shop Information tests precision tool identification and woodworking/metalworking basics. Threading tools: a TAP cuts INTERNAL threads inside a drilled hole; a DIE cuts EXTERNAL threads onto a metal rod! Precision measuring: a Micrometer measures tiny external thicknesses to 0.001 in, a Vernier/Dial Caliper measures inside/outside/depth, a Feeler Gauge checks narrow gaps (spark plugs, valve lash), and a Torque Wrench tightens bolts to exact foot-pound specs. Woodworking saws: a Crosscut Saw cuts ACROSS wood grain with fine beveled teeth; a Rip Saw cuts WITH (parallel to) the grain with chisel-like teeth; a Coping Saw cuts tight interior curves; a Hacksaw cuts metal (teeth pointing forward). Fasteners: Carriage bolts have a smooth domed head with a square neck that locks into wood; Lag screws are heavy hex-head wood screws; Machine screws thread into tapped metal/nuts; Lock washers prevent vibration loosening. Metal joining: Soldering melts low-temp filler (<840°F) without melting base metal; Brazing melts higher-temp filler (>840°F) without melting base metal; Welding FUSES/MELTS the actual base metals together!',
        examples: [
          'Selecting a Tap to thread a drilled steel bracket hole and a Die to chase damaged external threads on an axle stud.',
          'Using a Feeler Gauge to verify a 0.035-inch spark-plug gap and a Torque Wrench to tighten cylinder-head bolts evenly.',
        ],
        nonExamples: [
          'Confusing a Tap (internal hole threads) with a Die (external shaft threads).',
          'Claiming soldering melts the copper pipe walls together (only Welding melts base metals; soldering and brazing melt filler alloy only!).',
        ],
        misconception: 'Swapping Tap and Die or Rip and Crosscut saws — remember "Tap INside a hole, Die on the outsiDe" and "Rip runs Right along the grain"!',
        dataRows: [
          ['Tap vs. Die', 'Tap = cuts INTERNAL hole threads; Die = cuts EXTERNAL rod threads', 'Using a die to thread the inside of a drilled hole'],
          ['Saws & Gauges', 'Rip=with grain; Crosscut=across; Coping=curves; Feeler=tiny gaps', 'Cutting steel pipe with a wood rip saw'],
          ['Solder / Braze / Weld', 'Solder (<840°F) & Braze (>840°F) = filler only; Weld = melts base metal', 'Saying soldering fuses base copper pipes together'],
        ],
        retrieval: [
          'Contrast a tap versus a die, a rip saw versus a crosscut saw, and soldering versus arc welding.',
          'What tool measures narrow spark-plug or valve clearances, and what wrench prevents over-tightening head bolts?',
        ],
        transfer: 'Tap=Internal / Die=External; Rip=With grain / Crosscut=Across; Solder/Braze=Filler only, Weld=Melts base metal!',
        check: {
          prompt: 'Which machinist tool is specifically designed to cut INTERNAL screw threads inside a pre-drilled metal hole?',
          choices: [
            'Tap',
            'Die cutting external threads on round rods',
            'Reamer smoothing holes without adding threads',
            'Center punch marking drill-bit start dimples',
          ],
          answerIndex: 0,
          rationale: 'A tap cuts internal female threads inside a drilled hole, whereas a die cuts external male threads onto the outside of a cylindrical shaft or bolt.',
        },
      },
      {
        heading: '5.3 Mechanical Comprehension: Levers (Classes 1–3), Pulleys & Inclined Planes',
        keyTerms: ['Mechanical Advantage MA = Load / Effort', 'Levers: Class 1 (F-M), Class 2 (L-M), Class 3 (E-M)', 'Movable Pulley Supporting Strands', 'Inclined Plane MA = Length / Height', 'Work Conservation (F1·d1 = F2·d2)'],
        content: 'Mechanical Comprehension (MC) applies Work Conservation: an ideal simple machine NEVER reduces total work (Work = Force × Distance), but trades longer effort distance for smaller effort force via Mechanical Advantage (MA = Output Load / Input Effort). Master the 3 Lever Classes via the middle-component mnemonic **F-L-E (1-2-3)**: Class 1 has the **F**ulcrum in the middle (crowbar, seesaw, scissors — MA can be >1, =1, or <1); Class 2 has the **L**oad in the middle (wheelbarrow, nutcracker — ALWAYS MA > 1, force multiplier!); Class 3 has the **E**ffort in the middle (tweezers, fishing rod, human forearm — ALWAYS MA < 1, speed/distance multiplier!). Lever MA = Effort Arm / Load Arm. For Pulleys: a single FIXED pulley only changes direction (MA = 1); for a block-and-tackle system, ideal MA equals the number of rope segments directly supporting the movable load (pulling down on the final strand does NOT count!). Inclined Plane ideal MA = Ramp Length / Vertical Height (and a Wedge or Screw is simply a moving/wrapped inclined plane!).',
        examples: [
          'Calculating effort to lift a 450-lb engine with a 3-supporting-strand block-and-tackle pulley: Effort = 450 / 3 = 150 lbs (pulling 3 ft of rope to raise the engine 1 ft!).',
          'Computing lever effort when a 300-lb boulder sits 2 ft from the fulcrum and a worker pushes 6 ft from the fulcrum: MA = 6/2 = 3 -> Effort = 300 / 3 = 100 lbs.',
        ],
        nonExamples: [
          'Counting a downward-pulled redirecting rope strand as a load-supporting strand in a pulley system (single fixed pulley has MA = 1, NOT 2!).',
          'Claiming a ramp or pulley reduces total work done in Joules (ideal machines reduce FORCE while increasing DISTANCE proportionally!).',
        ],
        misconception: 'Assuming a single fixed overhead pulley cuts lifting weight in half — a single fixed pulley has MA = 1 (reverses direction only); you need a MOVABLE pulley to double force (MA = 2)!',
        dataRows: [
          ['Lever Classes (1-2-3 = F-L-E)', '1=Fulcrum mid (crowbar); 2=Load mid (wheelbarrow); 3=Effort mid (tweezers)', 'Placing a wheelbarrow in Class 1 instead of Class 2'],
          ['Pulley Ideal MA', 'Count rope strands directly supporting movable load (Fixed pulley MA=1)', 'Counting downward pull strand as an extra supporting strand'],
          ['Inclined Plane MA', 'MA = Slope Length / Vertical Height; Work F·d stays conserved', 'Claiming a ramp reduces total mechanical work done'],
        ],
        retrieval: [
          'Use F-L-E (1-2-3) to classify scissors, a wheelbarrow, and a pair of tweezers by lever class.',
          'How much force is required to push a 600-lb crate up a frictionless 12-ft ramp rising 3 ft high?',
        ],
        transfer: 'Levers 1-2-3 = F-L-E (middle!); Lever MA = d_eff / d_load; Pulley MA = load-supporting strands (Fixed=1); Ramp MA = L / H!',
        check: {
          prompt: 'Which simple machine represents a Class 2 lever, where the LOAD sits between the fulcrum and the applied effort (always multiplying force)?',
          choices: [
            'Wheelbarrow',
            'Seesaw with central pivot fulcrum',
            'Tweezers squeezed near the middle',
            'Single fixed flagpole pulley wheel',
          ],
          answerIndex: 0,
          rationale: 'In a wheelbarrow, the front wheel is the fulcrum, the cargo in the tray is the middle load, and the lifted handles supply the effort (Class 2 lever: F-L-E -> Load in middle).',
        },
      },
      {
        heading: '5.4 Mechanical Comprehension: Gear Ratios & RPM, Torque, Hydraulics & Springs',
        keyTerms: ['Gear Formula: T1 × RPM1 = T2 × RPM2', 'Meshing Gears Reverse Direction', 'Torque τ = r × F', 'Pascal\'s Hydraulic Law: F2 = F1 × (A2 / A1)', 'Hooke\'s Law F = k·x (Series vs. Parallel Springs)'],
        content: 'Meshing gears obey two ironclad rules: (1) adjacent meshing gears ALWAYS spin in OPPOSITE directions (an odd count of gears in a chain spins first and last in the SAME direction; belt-connected uncrossed pulleys spin in the SAME direction!), and (2) tooth-speed conservation: Driver Teeth × Driver RPM = Driven Teeth × Driven RPM (a SMALL gear driving a LARGE gear REDUCES speed and INCREASES torque!). Torque τ = Lever Arm r × Perpendicular Force F (doubling wrench length doubles torque!). Pascal\'s Principle governs hydraulic jacks and brakes: pressure P = F / A transmits equally everywhere in a confined incompressible fluid, so F1 / A1 = F2 / A2 -> Output Force F2 = F1 × (A2 / A1) (note: piston area A = πr², so doubling piston DIAMETER quadruples area and QUADRUPLES output force!). Springs obey Hooke\'s Law F = k·x: parallel springs share load (stiffer, stretch LESS), while series springs each feel full load (stretch MORE).',
        examples: [
          'Computing driven gear speed when a 15-tooth gear at 400 RPM meshes with a 60-tooth gear: RPM2 = (15 × 400) / 60 = 100 RPM (opposite direction, 4× torque!).',
          'Computing hydraulic output force when 40 lbs pushes a 2-in² input piston connected to a 30-in² lift piston: F2 = 40 × (30 / 2) = 600 lbs!',
        ],
        nonExamples: [
          'Thinking two meshing spur gears spin in the same clockwise direction (direct teeth meshing ALWAYS reverses rotation!).',
          'Thinking doubling a hydraulic piston\'s diameter only doubles output force (Area = πr² -> 2× diameter = 4× area = 4× force!).',
        ],
        misconception: 'Assuming a big gear spins faster than a small meshing gear — the SMALLER gear with fewer teeth ALWAYS spins FASTER (RPM is inversely proportional to tooth count)!',
        dataRows: [
          ['Meshing Gears', 'T1·RPM1 = T2·RPM2; Adjacent gears spin OPPOSITE; Small=Faster', 'Saying the larger gear spins at higher RPM'],
          ['Pascal Hydraulics', 'P = F1/A1 = F2/A2 -> F2 = F1·(A2/A1); 2× diameter = 4× force!', 'Using diameter ratio instead of squared area ratio'],
          ['Torque & Springs', 'τ = r·F; Hooke F=k·x; Parallel springs=stiffer, Series=softer', 'Claiming parallel springs stretch twice as far as one spring'],
        ],
        retrieval: [
          'A 12-tooth gear turning clockwise at 600 RPM drives a 36-tooth gear. Find the 36-tooth gear RPM and rotation direction.',
          'In a hydraulic lift with a 2-in² input piston and a 24-in² output piston, how much input force lifts a 2,400-lb car?',
        ],
        transfer: 'Gears: T1·RPM1=T2·RPM2 (meshing reverses; small=faster!); Pascal: F2=F1·(A2/A1) (2× diam=4× force!); Torque τ=r·F!',
        check: {
          prompt: 'A hydraulic press applies 60 pounds of force to a 3-square-inch input piston connected to a 15-square-inch output piston. What is the ideal output force?',
          choices: [
            '300 pounds',
            '12 pounds dividing by the area ratio',
            '75 pounds adding piston areas to force',
            '900 pounds multiplying force by fifteen directly',
          ],
          answerIndex: 0,
          rationale: 'By Pascal\'s Principle (F2 = F1 × A2 / A1), multiplying 60 lbs by the 15 / 3 = 5 area amplification factor produces 300 pounds of output force.',
        },
      },
    ],
  },
];

function buildAsvabDiagrams(chapters) {
  const specs = [
    {
      id: 'asvab-diag-ar-afqt',
      chapterIdx: 0,
      sectionIdx: 0,
      title: 'AFQT Composite & Arithmetic Reasoning Word-Problem Blueprint',
      altText: 'Text-accessible decision table linking AFQT = 2*VE + AR + MK with D=RT, combined work-rate, percent-change, and sq/cu yard conversion formulas.',
      caption: 'Translate AR word problems cleanly without a calculator using exact rate, work, percent, and unit formulas.',
      diagramType: 'matrix',
      nodes: [
        { id: 'a1', label: 'AFQT Composite: 2×VE (WK + PC) + AR + MK (Verbal counts DOUBLE; NO calculator allowed!)' },
        { id: 'a2', label: 'Motion & Work: Opposite=R1+R2 | Chase=R1−R2 | Avg Speed=2AB/(A+B) | Work Pair T=(AB)/(A+B)' },
        { id: 'a3', label: 'Percents & Interest: %Change=(New−Old)/Old | Chain Discounts=(1−d1)(1−d2) | Simple Interest I=Prt (t in yrs)' },
        { id: 'a4', label: 'Unit Conversions: 1 yd=3 ft | 1 yd²=9 ft² | 1 yd³=27 ft³ | 1 mi=5,280 ft | 1 gal=4 qt=8 pt=16 cups' },
      ],
      edges: [
        { from: 'a1', to: 'a2', label: 'Core AFQT quantitative reasoning' },
        { from: 'a3', to: 'a4', label: 'Applied military logistics math' },
      ],
    },
    {
      id: 'asvab-diag-mk-algebra-geom',
      chapterIdx: 1,
      sectionIdx: 3,
      title: 'Mathematics Knowledge Formula Grid: Algebra, Coordinates, Geometry & Probability',
      altText: 'Text-accessible summary grid covering inequality sign flips, exponent/factorial laws, slope/perpendicular rules, circles/solids, and probability.',
      caption: 'Rapid-recall symbolic algebra, coordinate geometry, and circle/volume rules for CAT-ASVAB MK.',
      diagramType: 'matrix',
      nodes: [
        { id: 'm1', label: 'Algebra & Exponents: Neg Multiply -> FLIP sign | (a+b)²=a²+2ab+b² | a⁰=1 | a⁻ⁿ=1/aⁿ | Cancel n!/k!' },
        { id: 'm2', label: 'Coordinates: m=(y2−y1)/(x2−x1) | Parallel m2=m1 | Perp m2=−1/m1 | Horiz m=0, Vert undefined' },
        { id: 'm3', label: 'Geometry: Comp=90°, Supp=180°, n-gon=(n−2)180° | 3-4-5 & 5-12-13 | Halve diameter -> r before πr²!' },
        { id: 'm4', label: 'Solids & Probability: Cyl=πr²h, Cone=(1/3)πr²h | Independent AND=multiply, Disjoint OR=add' },
      ],
      edges: [
        { from: 'm1', to: 'm2', label: 'Linear & quadratic graphing' },
        { from: 'm3', to: 'm4', label: 'Spatial measurement & chance' },
      ],
    },
    {
      id: 'asvab-diag-verbal-strategy',
      chapterIdx: 2,
      sectionIdx: 2,
      title: 'AFQT Verbal Expression (WK + PC) Decoding & Evidence Workflow',
      altText: 'Text-accessible workflow for context-clue prediction, Greek/Latin root decoding, main-idea scope checks, and airtight passage inference.',
      caption: 'Protect double-weighted VE points via context prediction, root decoding, and strict text-bound evidence.',
      diagramType: 'flowchart',
      nodes: [
        { id: 'v1', label: 'WK Context: Spot contrast hinges (although/despite/yet) & predict your own word BEFORE reading choices' },
        { id: 'v2', label: 'WK Standalone: Split Prefix + Root + Suffix (bene/mal, ante/anti, circum+spect) & dodge false friends (enervate=weaken)' },
        { id: 'v3', label: 'PC Main Idea & Detail: Reject Too-Narrow (1 sentence) & Too-Broad traps; match passage qualifiers (some vs. all)' },
        { id: 'v4', label: 'PC Inference & Tone: Stay 1 mm from text (must-be-true step); match exact moderate tone (objective/cautionary)' },
      ],
      edges: [
        { from: 'v1', to: 'v2', label: 'Word Knowledge mastery' },
        { from: 'v3', to: 'v4', label: 'Paragraph Comprehension mastery' },
      ],
    },
    {
      id: 'asvab-diag-science-circuits',
      chapterIdx: 3,
      sectionIdx: 2,
      title: 'General Science & Electronics Circuit Analysis Map (Ohm, Watt & Color Codes)',
      altText: 'Text-accessible reference pairing biology/chemistry/atmosphere basics with Ohm/Watt laws, series/parallel R_eq, AC transformers, and color codes.',
      caption: 'Solve DC/AC circuit problems and GS life/physical science questions cleanly across EL and ST line scores.',
      diagramType: 'comparison',
      nodes: [
        { id: 'e1', label: 'Biology & Chem: Mitochondria=ATP, Ribosome=Protein | Artery=Away | Atomic#=Protons | pH<7 Acid (10×/unit)' },
        { id: 'e2', label: 'Ohm & Watt: V=I·R | P=V·I=I²R=V²/R | Ammeter=Series, Voltmeter=Parallel, Ohmmeter=Power OFF!' },
        { id: 'e3', label: 'Series vs. Parallel: Series=Same I (R adds) | Parallel=Same V (R_eq=R1·R2/(R1+R2) < smallest R!)' },
        { id: 'e4', label: 'AC Components & Colors: Cap=Farad (blocks DC) | Transformer=AC only (V2/V1=N2/N1) | Diode=AC->DC | 0–9 BBROYGBVGW' },
      ],
      edges: [
        { from: 'e2', to: 'e3', label: 'DC circuit reduction' },
        { from: 'e3', to: 'e4', label: 'AC devices & resistor decoding' },
      ],
    },
    {
      id: 'asvab-diag-auto-mech',
      chapterIdx: 4,
      sectionIdx: 2,
      title: 'Auto, Shop & Mechanical Engineering Physics Reference (Levers, Gears & Pascal)',
      altText: 'Text-accessible diagram summarizing the 4-stroke cycle, tap/die tools, F-L-E lever classes, pulley strands, gear RPM, and Pascal hydraulics.',
      caption: 'Apply mechanical advantage, gear ratios, and Pascal hydraulic amplification across MM and GM line scores.',
      diagramType: 'matrix',
      nodes: [
        { id: 'k1', label: 'Auto 4-Stroke: Intake -> Compression (valves shut) -> Power -> Exhaust | Battery starts, Alternator charges' },
        { id: 'k2', label: 'Shop Tools: Tap=Internal / Die=External threads | Rip=With grain, Crosscut=Across | Weld melts base metal' },
        { id: 'k3', label: 'Simple Machines: Levers 1-2-3=F-L-E middle | Pulley MA=load-supporting strands (Fixed=1) | Ramp MA=L/H' },
        { id: 'k4', label: 'Gears, Torque & Pascal: T1·RPM1=T2·RPM2 (meshing reverses) | τ=r·F | F2=F1·(A2/A1) (2× diam=4× force!)' },
      ],
      edges: [
        { from: 'k1', to: 'k2', label: 'Automotive & shopcraft systems' },
        { from: 'k3', to: 'k4', label: 'Mechanical advantage & fluid power' },
      ],
    },
  ];

  const diagrams = [];
  const diagramPlacements = [];
  for (const sp of specs) {
    const ch = chapters[sp.chapterIdx];
    const sec = ch.sections[sp.sectionIdx];
    diagrams.push({
      id: sp.id,
      chapterId: ch.id,
      sectionId: sec.id,
      domainId: ch.domainId,
      title: sp.title,
      diagramType: sp.diagramType,
      altText: sp.altText,
      caption: sp.caption,
      textAccessibleAlternative: sp.nodes.map((n) => n.label).join(' | '),
      nodes: sp.nodes,
      edges: sp.edges,
      references: unitReferences(ch.unitNumber),
    });
    diagramPlacements.push({
      diagramId: sp.id,
      chapterId: ch.id,
      sectionId: sec.id,
      position: 'after-table',
    });
  }
  return { diagrams, diagramPlacements };
}

module.exports = { ASVAB_CHAPTER_SPECS, buildAsvabDiagrams };
