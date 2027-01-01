// AlloFlow Guided Math Pathway — K-12 Adaptive CRA & HS Math RTI Content Bank
// (10 Core CRA Steps + 10 Secondary / HS Math RTI & SAT Readiness Steps 11–20 with 33 Seeded Infinite-Practice Generators).
// Plain UMD script for browser pages (window.AlloMathPathwayBank) and Node (module.exports).
// Zero AI, zero network, zero DOM markup strings, deterministic seeded generators.
// Every item matches the exact canonical schema of AlloPacketManipulatives.ADAPTERS:
//   - manip_base_ten:      { targetValue, match: 'value'|'exact', start?, word, target }
//   - manip_number_line:   { start, targetValue, target, min, max, denom?, step, hops, word }
//   - manip_area_model:    { task: 'array'|'partial'|'partial2x2', targetRows?, targetCols?, factorA?, factorB?, word, target }
//   - manip_fraction_bars: { task: 'build'|'compare'|'add', match?, targetNum?, targetDen?, targetSymbol?, referenceBars?, forbidDenom?, startDenom?, denominators?, word, target }
//   - manip_clock:         { task: 'read'|'set'|'elapsed', startMin, targetMin, useAmPm, word, target }
//   - manip_balance_scale: { a, b, c, targetX, word, target }
(function (root) {
  'use strict';

  var STRANDS = [
    { id: 'number_place_value', label: 'Number Sense & Place Value', shortLabel: 'Place Value' },
    { id: 'operations_fluency', label: 'Operations & Area Models', shortLabel: 'Operations' },
    { id: 'fractions_equivalence', label: 'Fractions & Equivalence', shortLabel: 'Fractions' },
    { id: 'measurement_number_line', label: 'Time, Number Lines & Integers', shortLabel: 'Number Lines & Time' },
    { id: 'algebraic_thinking', label: 'Equations & Algebraic Thinking', shortLabel: 'Equations' },
  ];

  var MILESTONES = [
    {
      step: 1,
      prereqs: [],
      name: 'Make-10 & Early Number Jumps',
      strand: 'number_place_value',
      studioHref: 'packets-math-teach.html#family=add-make-10',
      studioLabel: 'Make 10',
      miniLessonTitle: 'Jump to a friendly 10 first',
      miniLessonSteps: [
        'Concrete: Put your starting number on the number line or mat.',
        'Visual: Hop to 10 first, then hop the rest of the amount.',
        'Abstract: Break the second number into parts that make 10 cleanly.',
      ],
      skillBuilderPrompts: [
        'Start at 6 and hop +4 to make 10, then hop +3 more. Where do you land?',
        'Build 14 using 1 ten rod and 4 ones cubes.',
        'Start at 8 and hop +5 using a friendly 10 jump.',
      ],
      items: [
        { id: 'mp-s1-1', activity: 'manip_number_line', word: '4 + 6 = 10', start: 4, targetValue: 10, target: '10', min: 0, max: 20, denom: 1, step: 1, hops: [1, 2, 5, -1], prompt: 'Start at 4. Hop to make 10.', hint: 'Find 10 on the line. Count the spaces from your point to 10. Which hop will move you closer?', workedExample: 'From 4, hop +5 to 9, then +1 to land on 10.' },
        { id: 'mp-s1-2', activity: 'manip_base_ten', word: '16', targetValue: 16, target: '16', match: 'value', prompt: 'Build 16 with base-ten blocks.', hint: '16 is 1 ten and 6 ones.', workedExample: 'Place 1 ten rod (10) and 6 ones cubes (6): 10 + 6 = 16.' },
        { id: 'mp-s1-3', activity: 'manip_number_line', word: '7 + 6 = 13', start: 7, targetValue: 13, target: '13', min: 0, max: 20, denom: 1, step: 1, hops: [1, 3, 5, -1], prompt: 'Start at 7 and hop +6 to find 7 + 6.', hint: 'Hop +3 to reach 10, then +3 more to reach 13.', workedExample: '7 + 3 = 10, and 10 + 3 = 13.' },
        { id: 'mp-s1-4', activity: 'manip_base_ten', word: '24', targetValue: 24, target: '24', match: 'value', prompt: 'Build 24 with base-ten blocks.', hint: '24 has 2 tens (20) and 4 ones.', workedExample: 'Place 2 tens rods and 4 ones cubes to show 20 + 4 = 24.' },
      ],
    },
    {
      step: 2,
      prereqs: [1],
      name: 'Tens, Ones & Place-Value Trading',
      strand: 'number_place_value',
      studioHref: 'packets-place-value-teach.html#preset=add_2d_regroup',
      studioLabel: 'Trade ones for tens',
      miniLessonTitle: 'Trade 10 ones for 1 ten',
      miniLessonSteps: [
        'Concrete: Count the ones column. Whenever you have 10 or more ones, bundle 10 together.',
        'Visual: Press Trade 10 ones -> 1 ten so every column holds fewer than 10 blocks.',
        'Abstract: Read the standard digits from tens to ones (e.g., 3 tens + 4 ones = 34).',
      ],
      skillBuilderPrompts: [
        'Regroup 2 tens and 14 ones into standard place-value form.',
        'Show 42 using 4 tens and 2 ones, then break 1 ten to subtract 7.',
        'Build 56 with standard tens and ones.',
      ],
      items: [
        { id: 'mp-s2-1', activity: 'manip_base_ten', word: '34', targetValue: 34, target: '34', match: 'exact', start: { hundreds: 0, tens: 2, ones: 14 }, prompt: 'Regroup 2 tens and 14 ones into standard form (34).', hint: 'Press Trade 10 ones -> 1 ten so ones has fewer than 10 blocks.', workedExample: 'Trading 10 of the 14 ones makes 1 more ten: 3 tens and 4 ones = 34.' },
        { id: 'mp-s2-2', activity: 'manip_base_ten', word: '53', targetValue: 53, target: '53', match: 'exact', prompt: 'Build 53 in standard place-value form.', hint: '53 uses 5 tens rods and 3 ones cubes.', workedExample: 'Place 5 tens (50) and 3 ones (3): 50 + 3 = 53.' },
        { id: 'mp-s2-3', activity: 'manip_base_ten', word: '28', targetValue: 28, target: '28', match: 'exact', start: { hundreds: 0, tens: 3, ones: 5 }, prompt: 'Start with 35. Subtract 7 to leave 28.', hint: 'Break 1 ten into 10 ones first so you have 15 ones, then remove 7 ones.', workedExample: '35 = 2 tens + 15 ones. Take away 7 ones to leave 2 tens and 8 ones (28).' },
        { id: 'mp-s2-4', activity: 'manip_base_ten', word: '61', targetValue: 61, target: '61', match: 'exact', start: { hundreds: 0, tens: 4, ones: 21 }, prompt: 'Regroup 4 tens and 21 ones into standard form (61).', hint: 'Trade 10 ones -> 1 ten twice until fewer than 10 ones remain.', workedExample: '21 ones trades into 2 tens and 1 one, giving 6 tens and 1 one = 61.' },
      ],
    },
    {
      step: 3,
      prereqs: [1],
      name: 'Open Number-Line Addition & Subtraction',
      strand: 'measurement_number_line',
      studioHref: 'packets-number-line-teach.html#preset=friendly_ten_g13',
      studioLabel: 'Jump to a friendly ten',
      miniLessonTitle: 'Hop by tens, then by ones',
      miniLessonSteps: [
        'Concrete: Mark where the problem starts on the number line.',
        'Visual: Take big +10 (or -10) hops first, then smaller +5/+1 hops.',
        'Abstract: Add all your hops together to verify the landing spot.',
      ],
      skillBuilderPrompts: [
        'Start at 18 and add 24 using +10 and +1 hops.',
        'Start at 45 and subtract 17 using -10, -5, and -1 hops.',
        'Find the distance from 12 to 30 on an open number line.',
      ],
      items: [
        { id: 'mp-s3-1', activity: 'manip_number_line', word: '14 + 18', start: 14, targetValue: 32, target: '32', min: 0, max: 50, denom: 1, step: 1, hops: [10, 5, 1, -1, -5, -10], prompt: 'Start at 14 and add 18 on the number line.', hint: 'Hop +10 to 24, then +5 to 29, then +1 three times to 32.', workedExample: '14 + 10 = 24; 24 + 5 = 29; 29 + 3 = 32.' },
        { id: 'mp-s3-2', activity: 'manip_number_line', word: '42 - 17', start: 42, targetValue: 25, target: '25', min: 0, max: 50, denom: 1, step: 1, hops: [10, 5, 1, -1, -5, -10], prompt: 'Start at 42 and subtract 17 on the number line.', hint: 'Hop -10 to 32, -5 to 27, then -1 twice to 25.', workedExample: '42 - 10 = 32; 32 - 5 = 27; 27 - 2 = 25.' },
        { id: 'mp-s3-3', activity: 'manip_number_line', word: '23 + 25', start: 23, targetValue: 48, target: '48', min: 0, max: 50, denom: 1, step: 1, hops: [10, 5, 1, -1, -5, -10], prompt: 'Start at 23 and hop +25.', hint: 'Take two +10 hops (to 43) and one +5 hop (to 48).', workedExample: '23 + 20 = 43, and 43 + 5 = 48.' },
        { id: 'mp-s3-4', activity: 'manip_number_line', word: '36 - 17', start: 36, targetValue: 19, target: '19', min: 0, max: 50, denom: 1, step: 1, hops: [10, 5, 1, -1, -5, -10], prompt: 'Start at 36 and subtract 17.', hint: 'Hop -10 to 26, -5 to 21, then -1 twice to 19.', workedExample: '36 - 10 = 26; 26 - 7 = 19.' },
      ],
    },
    {
      step: 4,
      prereqs: [2],
      name: 'Three-Digit Place Value & Hundreds Trading',
      strand: 'number_place_value',
      studioHref: 'packets-place-value-teach.html#preset=three_digit_mix',
      studioLabel: 'Regroup hundreds, tens and ones',
      miniLessonTitle: 'Trade 10 tens for 1 hundred',
      miniLessonSteps: [
        'Concrete: Check ones first, then tens — whenever tens reaches 10, bundle 10 tens into 1 hundred flat.',
        'Visual: Watch the zero placeholder when a column has 0 blocks (like 205 = 2H 0T 5O).',
        'Abstract: Write expanded form: 200 + 0 + 5 = 205.',
      ],
      skillBuilderPrompts: [
        'Build 204 (watch the 0 in the tens place).',
        'Regroup 1 hundred, 13 tens, and 5 ones into standard form.',
        'Start with 210 and subtract 25 by breaking 1 hundred into 10 tens.',
      ],
      items: [
        { id: 'mp-s4-1', activity: 'manip_base_ten', word: '204', targetValue: 204, target: '204', match: 'exact', prompt: 'Build 204 with base-ten blocks.', hint: 'Notice the 0 in the tens place: use 2 hundreds, 0 tens, and 4 ones.', workedExample: '2 hundreds (200) + 0 tens + 4 ones (4) = 204.' },
        { id: 'mp-s4-2', activity: 'manip_base_ten', word: '235', targetValue: 235, target: '235', match: 'exact', start: { hundreds: 1, tens: 13, ones: 5 }, prompt: 'Regroup 1 hundred, 13 tens, and 5 ones into standard form (235).', hint: 'Press Trade 10 tens -> 1 hundred.', workedExample: '13 tens trades into 1 hundred + 3 tens, leaving 2 hundreds, 3 tens, 5 ones = 235.' },
        { id: 'mp-s4-3', activity: 'manip_base_ten', word: '185', targetValue: 185, target: '185', match: 'exact', start: { hundreds: 2, tens: 1, ones: 0 }, prompt: 'Start with 210. Subtract 25 to make 185.', hint: 'Break 1 hundred -> 10 tens and 1 ten -> 10 ones before removing 2 tens and 5 ones.', workedExample: '210 - 20 = 190, and 190 - 5 = 185 (1H 8T 5O).' },
        { id: 'mp-s4-4', activity: 'manip_base_ten', word: '312', targetValue: 312, target: '312', match: 'exact', start: { hundreds: 2, tens: 10, ones: 12 }, prompt: 'Regroup 2 hundreds, 10 tens, and 12 ones into standard form (312).', hint: 'Trade 10 ones -> 1 ten, then trade 10 tens -> 1 hundred.', workedExample: '12 ones -> 1 ten + 2 ones; 11 tens -> 1 hundred + 1 ten; total = 3H 1T 2O (312).' },
      ],
    },
    {
      step: 5,
      prereqs: [2],
      name: 'Multiplication Arrays & Equal Groups',
      strand: 'operations_fluency',
      studioHref: 'packets-area-model-teach.html#preset=single_by_2d',
      studioLabel: 'Build a multiplication array',
      miniLessonTitle: 'Rows times columns makes a rectangle',
      miniLessonSteps: [
        'Concrete: Set the number of equal rows first, then the number of tiles in each row.',
        'Visual: Look for friendly 5-blocks inside the array to skip-count quickly.',
        'Abstract: Connect rows x columns = total area (e.g., 4 x 6 = 24).',
      ],
      skillBuilderPrompts: [
        'Build a 3 x 5 array and skip-count by 5s to check the total.',
        'Build a 4 x 6 array using 4 rows of 5 plus 4 rows of 1.',
        'Build a 6 x 7 array and explain how 5 x 7 + 1 x 7 helps.',
      ],
      items: [
        { id: 'mp-s5-1', activity: 'manip_area_model', task: 'array', word: '3 x 5', target: '3x5=15', targetRows: 3, targetCols: 5, maxRows: 10, maxCols: 10, prompt: 'Build a 3 × 5 multiplication array.', hint: 'Make 3 rows with 5 tiles in each row.', workedExample: '3 rows of 5 = 5 + 5 + 5 = 15 tiles.' },
        { id: 'mp-s5-2', activity: 'manip_area_model', task: 'array', word: '4 x 6', target: '4x6=24', targetRows: 4, targetCols: 6, maxRows: 10, maxCols: 10, prompt: 'Build a 4 × 6 multiplication array.', hint: 'Set 4 rows and 6 columns (4 × 5 = 20 plus 4 more = 24).', workedExample: '4 rows of 6 gives 24 tiles total.' },
        { id: 'mp-s5-3', activity: 'manip_area_model', task: 'array', word: '6 x 4', target: '6x4=24', targetRows: 6, targetCols: 4, maxRows: 10, maxCols: 10, prompt: 'Build a 6 × 4 array to compare with 4 × 6.', hint: 'Set 6 rows and 4 columns.', workedExample: '6 rows of 4 also has 24 tiles (commutative property).' },
        { id: 'mp-s5-4', activity: 'manip_area_model', task: 'array', word: '6 x 7', target: '6x7=42', targetRows: 6, targetCols: 7, maxRows: 10, maxCols: 10, prompt: 'Build a 6 × 7 multiplication array.', hint: 'Set 6 rows and 7 columns (5 × 7 = 35, plus 1 more row of 7 = 42).', workedExample: '6 rows of 7 = 42 tiles.' },
      ],
    },
    {
      step: 6,
      prereqs: [5],
      name: 'Partial Products & Area Models',
      strand: 'operations_fluency',
      studioHref: 'packets-area-model-teach.html#preset=two_by_2d',
      studioLabel: 'Break apart two-digit factors',
      miniLessonTitle: 'Split by place value, multiply each box, then add',
      miniLessonSteps: [
        'Concrete: Break a two-digit number into Tens + Ones (like 24 = 20 + 4).',
        'Visual: Find the area of each box separately (Tens box, then Ones box).',
        'Abstract: Add the partial products together for the final product.',
      ],
      skillBuilderPrompts: [
        'Solve 14 × 6 by splitting 14 into 10 + 4.',
        'Solve 23 × 4 using (20 × 4) + (3 × 4).',
        'Solve 12 × 14 with a 4-box 2×2 area model.',
      ],
      items: [
        { id: 'mp-s6-1', activity: 'manip_area_model', task: 'partial', word: '14 x 6', target: '60+24=84', factorA: 14, factorB: 6, prompt: 'Solve 14 × 6 using Tens and Ones partial products.', hint: 'Multiply 10 × 6 = 60 and 4 × 6 = 24, then add 60 + 24.', workedExample: '10 × 6 = 60, 4 × 6 = 24, and 60 + 24 = 84.' },
        { id: 'mp-s6-2', activity: 'manip_area_model', task: 'partial', word: '23 x 4', target: '80+12=92', factorA: 23, factorB: 4, prompt: 'Solve 23 × 4 using Tens and Ones partial products.', hint: 'Split 23 into 20 + 3: 20 × 4 = 80 and 3 × 4 = 12.', workedExample: '20 × 4 = 80, 3 × 4 = 12, total = 92.' },
        { id: 'mp-s6-3', activity: 'manip_area_model', task: 'partial', word: '35 x 7', target: '210+35=245', factorA: 35, factorB: 7, prompt: 'Solve 35 × 7 with partial products.', hint: 'Compute 30 × 7 = 210 and 5 × 7 = 35, then add.', workedExample: '210 + 35 = 245.' },
        { id: 'mp-s6-4', activity: 'manip_area_model', task: 'partial2x2', word: '12 x 14', target: '100+40+20+8=168', factorA: 12, factorB: 14, prompt: 'Solve 12 × 14 using the 4-box area model.', hint: 'Compute 10×10=100, 10×4=40, 2×10=20, 2×4=8, then add all four boxes.', workedExample: '100 + 40 + 20 + 8 = 168.' },
      ],
    },
    {
      step: 7,
      prereqs: [2],
      name: 'Unit Fractions & Equivalent Fraction Bars',
      strand: 'fractions_equivalence',
      studioHref: 'packets-fraction-teach.html#preset=equiv_half_g35',
      studioLabel: 'Make equivalent fractions',
      miniLessonTitle: 'Same total length means equivalent fractions',
      miniLessonSteps: [
        'Concrete: Compare how much of the whole bar is shaded, not just how many pieces.',
        'Visual: Pick a new denominator bar and shade until the shaded length aligns with the target fraction.',
        'Abstract: Multiplying numerator and denominator by the same number splits each piece equally (1/2 = 2/4 = 3/6).',
      ],
      skillBuilderPrompts: [
        'Shade a bar equivalent to 1/2 using fourths or sixths (not halves).',
        'Shade 3/4 cleanly on a fourths bar.',
        'Find an equivalent fraction to 2/3 using sixths or ninths.',
      ],
      items: [
        { id: 'mp-s7-1', activity: 'manip_fraction_bars', task: 'build', match: 'exact', word: '3/4', target: '3/4', targetNum: 3, targetDen: 4, startDenom: 4, denominators: [2, 3, 4, 6, 8], prompt: 'Shade exactly 3/4 on the fraction bar.', hint: 'Choose 4 equal parts (fourths) and shade 3 of them.', workedExample: 'Three 1/4 pieces together make 3/4.' },
        { id: 'mp-s7-2', activity: 'manip_fraction_bars', task: 'build', match: 'equivalent', word: '1/2 equiv', target: '1/2', targetNum: 1, targetDen: 2, forbidDenom: 2, startDenom: 4, referenceBars: [{ num: 1, den: 2, label: 'Reference: 1/2' }], denominators: [2, 3, 4, 6, 8], prompt: 'Build a fraction equivalent to 1/2 without using halves.', hint: 'Try fourths (2/4) or sixths (3/6) so the shaded length matches 1/2.', workedExample: '2/4 and 3/6 cover the exact same half of the whole bar as 1/2.' },
        { id: 'mp-s7-3', activity: 'manip_fraction_bars', task: 'build', match: 'equivalent', word: '2/3 equiv', target: '2/3', targetNum: 2, targetDen: 3, forbidDenom: 3, startDenom: 6, referenceBars: [{ num: 2, den: 3, label: 'Reference: 2/3' }], denominators: [2, 3, 4, 6, 8, 9, 12], prompt: 'Build a fraction equivalent to 2/3 without using thirds.', hint: 'Each 1/3 splits into two 1/6 pieces, so 2/3 = 4/6.', workedExample: '4/6 aligns directly with 2/3.' },
        { id: 'mp-s7-4', activity: 'manip_fraction_bars', task: 'build', match: 'equivalent', word: '3/4 equiv', target: '3/4', targetNum: 3, targetDen: 4, forbidDenom: 4, startDenom: 8, referenceBars: [{ num: 3, den: 4, label: 'Reference: 3/4' }], denominators: [2, 3, 4, 6, 8, 12], prompt: 'Build a fraction equivalent to 3/4 without using fourths.', hint: 'Double both numbers: 3/4 = 6/8 (or 9/12).', workedExample: 'Six 1/8 pieces cover the exact same length as three 1/4 pieces.' },
      ],
    },
    {
      step: 8,
      prereqs: [7],
      name: 'Comparing & Adding Fractions Visually',
      strand: 'fractions_equivalence',
      studioHref: 'packets-fraction-teach.html#preset=unlike_den_g46',
      studioLabel: 'Compare fractions with unlike denominators',
      miniLessonTitle: 'Use 1/2 benchmarks or common-sized pieces',
      miniLessonSteps: [
        'Concrete: Compare both fractions against 1/2 or against 1 whole before choosing <, =, or >.',
        'Visual: Shade or line up bars of the same whole length to verify which reaches farther right.',
        'Abstract: To add fractions with different denominators, rewrite both with the same piece size first.',
      ],
      skillBuilderPrompts: [
        'Compare 2/3 and 3/6 using the 1/2 benchmark.',
        'Compare 3/4 and 5/8 visually.',
        'Model 1/2 + 1/4 on one fraction bar.',
      ],
      items: [
        { id: 'mp-s8-1', activity: 'manip_fraction_bars', task: 'compare', word: '2/3 ? 3/6', target: '>', targetSymbol: '>', referenceBars: [{ label: 'First bar: 2/3', num: 2, den: 3 }, { label: 'Second bar: 3/6', num: 3, den: 6 }], prompt: 'Compare 2/3 and 3/6. Choose <, =, or >.', hint: '3/6 equals 1/2, while 2/3 is more than 1/2.', workedExample: '2/3 = 4/6, and 4/6 > 3/6, so 2/3 > 3/6.' },
        { id: 'mp-s8-2', activity: 'manip_fraction_bars', task: 'compare', word: '2/4 ? 4/8', target: '=', targetSymbol: '=', referenceBars: [{ label: 'First bar: 2/4', num: 2, den: 4 }, { label: 'Second bar: 4/8', num: 4, den: 8 }], prompt: 'Compare 2/4 and 4/8. Choose <, =, or >.', hint: 'Compare each fraction to 1/2.', workedExample: 'Both 2/4 and 4/8 equal 1/2, so 2/4 = 4/8.' },
        { id: 'mp-s8-3', activity: 'manip_fraction_bars', task: 'add', match: 'equivalent', word: '1/2 + 1/4', target: '3/4', targetNum: 3, targetDen: 4, startDenom: 4, referenceBars: [{ num: 1, den: 2, label: 'Addend 1: 1/2' }, { num: 1, den: 4, label: 'Addend 2: 1/4' }], denominators: [2, 4, 6, 8, 12], prompt: 'Model the sum 1/2 + 1/4 on the fraction bar.', hint: '1/2 is 2/4. Add 1/4 more to shade 3/4.', workedExample: '2/4 + 1/4 = 3/4.' },
        { id: 'mp-s8-4', activity: 'manip_fraction_bars', task: 'compare', word: '3/8 ? 2/4', target: '<', targetSymbol: '<', referenceBars: [{ label: 'First bar: 3/8', num: 3, den: 8 }, { label: 'Second bar: 2/4', num: 2, den: 4 }], prompt: 'Compare 3/8 and 2/4. Choose <, =, or >.', hint: '2/4 = 4/8. Compare 3/8 to 4/8.', workedExample: '3/8 is 1/8 less than 4/8 (2/4), so 3/8 < 2/4.' },
      ],
    },
    {
      step: 9,
      prereqs: [3],
      name: 'Analog Clocks, Elapsed Time & Fraction Lines',
      strand: 'measurement_number_line',
      studioHref: 'packets-time-teach.html#preset=elapsed_diff_g35',
      studioLabel: 'Find elapsed time',
      miniLessonTitle: 'Jump to the next hour, then count remaining minutes',
      miniLessonSteps: [
        'Concrete: Notice the short hand shows the hour and the long hand counts by 5-minute marks.',
        'Visual: For elapsed time, hop to the next friendly hour (:00) first, then add leftover minutes.',
        'Abstract: On fraction number lines, count equal intervals between 0 and 1 to find the denominator.',
      ],
      skillBuilderPrompts: [
        'Read the analog clock showing 3:15 and set 4:40.',
        'Start at 2:45 and jump forward 35 minutes.',
        'Locate 3/4 on a 0-to-2 fraction number line.',
      ],
      items: [
        { id: 'mp-s9-1', activity: 'manip_clock', task: 'read', word: 'Read 3:15', target: '3:15', startMin: 195, targetMin: 195, useAmPm: false, prompt: 'Read the analog clock and enter the time (H:MM).', hint: 'The short hand is just past 3, and the long hand points to 3 (15 minutes).', workedExample: 'Hour 3, minute 15 -> 3:15.' },
        { id: 'mp-s9-2', activity: 'manip_clock', task: 'set', word: 'Show 4:40', target: '4:40', startMin: 720, targetMin: 280, useAmPm: false, prompt: 'Set the clock to 4:40.', hint: 'Move forward 4 hours from 12:00, then +30 min and +10 min.', workedExample: '4:00 + 40 minutes = 4:40.' },
        { id: 'mp-s9-3', activity: 'manip_clock', task: 'elapsed', word: '2:45 -> 3:20', target: '3:20', startMin: 165, targetMin: 200, useAmPm: false, prompt: 'It is 2:45. What time will it be 35 minutes later?', hint: 'Hop +15m to 3:00, then +20m more to 3:20.', workedExample: '2:45 + 15m = 3:00; 3:00 + 20m = 3:20.' },
        { id: 'mp-s9-4', activity: 'manip_number_line', word: '3/4', start: 0, targetValue: 0.75, target: '3/4', min: 0, max: 2, denom: 4, step: 0.25, hops: [0.25, 0.5, 1, -0.25], prompt: 'Start at 0 and place the point at 3/4.', hint: 'Each small mark is 1/4. Take three +1/4 hops.', workedExample: '0 -> 1/4 -> 2/4 -> 3/4.' },
      ],
    },
    {
      step: 10,
      prereqs: [5],
      name: 'Balance-Scale 1- & 2-Step Equations',
      strand: 'algebraic_thinking',
      studioHref: 'packets-balance-teach.html#preset=one_step_add_sub',
      studioLabel: 'Balance an equation',
      miniLessonTitle: 'Keep both pans equal while isolating x',
      miniLessonSteps: [
        'Concrete: Remove (or add) the same number of unit blocks from BOTH pans first.',
        'Visual: When multiple x-boxes remain, split both pans into equal groups.',
        'Abstract: Substitute your x value back into the original equation to verify both sides match.',
      ],
      skillBuilderPrompts: [
        'Solve x + 4 = 9 by subtracting 4 from both pans.',
        'Solve 2x + 2 = 10 in two balanced steps.',
        'Solve 3x - 3 = 12 by adding 3 to both sides, then dividing by 3.',
      ],
      items: [
        { id: 'mp-s10-1', activity: 'manip_balance_scale', word: 'x + 4 = 9', target: 'x=5', a: 1, b: 4, c: 9, targetX: 5, prompt: 'Solve x + 4 = 9 on the balance scale.', hint: 'Subtract 4 from both sides so x stands alone.', workedExample: 'x + 4 - 4 = 9 - 4 -> x = 5.' },
        { id: 'mp-s10-2', activity: 'manip_balance_scale', word: '2x + 2 = 10', target: 'x=4', a: 2, b: 2, c: 10, targetX: 4, prompt: 'Solve 2x + 2 = 10 on the balance scale.', hint: 'Subtract 2 from both sides to get 2x = 8, then divide both sides by 2.', workedExample: '2x + 2 = 10 -> 2x = 8 -> x = 4.' },
        { id: 'mp-s10-3', activity: 'manip_balance_scale', word: '3x + 1 = 13', target: 'x=4', a: 3, b: 1, c: 13, targetX: 4, prompt: 'Solve 3x + 1 = 13 on the balance scale.', hint: 'Subtract 1 from both pans (3x = 12), then divide into 3 equal groups.', workedExample: '3x = 12 -> x = 4.' },
        { id: 'mp-s10-4', activity: 'manip_balance_scale', word: '2x - 3 = 7', target: 'x=5', a: 2, b: -3, c: 7, targetX: 5, prompt: 'Solve 2x - 3 = 7 on the balance scale.', hint: 'Add 3 to both sides first (2x = 10), then divide by 2.', workedExample: '2x - 3 + 3 = 7 + 3 -> 2x = 10 -> x = 5.' },
      ],
    },
    {
      step: 11,
      prereqs: [3],
      name: 'HS RTI 1: Signed Integers & Rational Fractions',
      strand: 'measurement_number_line',
      hsDomainId: 'hs_signed_rationals',
      standards: ['CCSS.7.NS.A.1', 'CCSS.7.NS.A.2'],
      prerequisites: [],
      studioHref: 'packets-number-line-teach.html#preset=integers_zero_g67',
      studioLabel: 'Add and subtract across zero',
      miniLessonTitle: 'Cross zero carefully when adding or subtracting signed numbers',
      miniLessonSteps: [
        'Concrete: Locate the starting integer on the left or right of 0.',
        'Visual: Hop to 0 first to see how much distance crosses zero, then take the remaining hop.',
        'Abstract: Adding moves right; subtracting moves left (e.g., -4 + 7 = +3).',
      ],
      skillBuilderPrompts: [
        'Start at -4 and add +7 across zero.',
        'Start at 3 and subtract 8 to land at -5.',
        'Start at -2 and subtract 4.',
      ],
      items: [
        { id: 'mp-s11-1', activity: 'manip_number_line', word: '-4 + 7', start: -4, targetValue: 3, target: '3', min: -10, max: 10, denom: 1, step: 1, hops: [1, 2, 5, -1, -2, -5], prompt: 'Start at -4 and add +7.', hint: 'Hop +4 to reach 0, then +3 more to land on 3.', workedExample: '-4 + 4 = 0, and 0 + 3 = 3.' },
        { id: 'mp-s11-2', activity: 'manip_number_line', word: '3 - 8', start: 3, targetValue: -5, target: '-5', min: -10, max: 10, denom: 1, step: 1, hops: [1, 2, 5, -1, -2, -5], prompt: 'Start at 3 and subtract 8.', hint: 'Hop -3 to reach 0, then -5 more to land on -5.', workedExample: '3 - 3 = 0, and 0 - 5 = -5.' },
        { id: 'mp-s11-3', activity: 'manip_number_line', word: '-2 - 4', start: -2, targetValue: -6, target: '-6', min: -10, max: 10, denom: 1, step: 1, hops: [1, 2, 5, -1, -2, -5], prompt: 'Start at -2 and subtract 4.', hint: 'Subtracting moves left from -2 to -6.', workedExample: '-2 - 4 = -6.' },
        { id: 'mp-s11-4', activity: 'manip_number_line', word: '-7 + 9', start: -7, targetValue: 2, target: '2', min: -10, max: 10, denom: 1, step: 1, hops: [1, 2, 5, -1, -2, -5], prompt: 'Start at -7 and add +9.', hint: 'Hop +7 to reach 0, then +2 more to land on 2.', workedExample: '-7 + 7 = 0, and 0 + 2 = 2.' },
      ],
    },
    {
      step: 12,
      prereqs: [6, 8],
      name: 'HS RTI 2: Expressions, Order of Operations & Distributive Property',
      strand: 'operations_fluency',
      hsDomainId: 'hs_expressions_distributive',
      standards: ['CCSS.7.EE.A.1'],
      prerequisites: ['hs_signed_rationals'],
      studioHref: 'packets-area-model-teach.html#preset=two_by_2d',
      studioLabel: 'Model the distributive property',
      miniLessonTitle: 'Decompose both factors and check magnitude with benchmarks',
      miniLessonSteps: [
        'Concrete: Split both factors into tens and ones (e.g., 16 × 23 = (10+6) × (20+3)).',
        'Visual: Fill all 4 partial-product boxes and sum row-by-row.',
        'Abstract: Estimate first (15 × 20 = 300) so your exact sum makes sense.',
      ],
      skillBuilderPrompts: [
        'Solve 14 × 23 with the 4-box area model.',
        'Compare 5/6 and 7/8 by checking distance to 1 whole.',
        'Solve 25 × 16 with partial products.',
      ],
      items: [
        { id: 'mp-s12-1', activity: 'manip_area_model', task: 'partial2x2', word: '14 x 23', target: '200+30+80+12=322', factorA: 14, factorB: 23, prompt: 'Solve 14 × 23 using the 4-box area model.', hint: 'Compute 10×20=200, 10×3=30, 4×20=80, 4×3=12, then add.', workedExample: '200 + 30 + 80 + 12 = 322.' },
        { id: 'mp-s12-2', activity: 'manip_fraction_bars', task: 'compare', word: '5/6 ? 7/8', target: '<', targetSymbol: '<', referenceBars: [{ label: 'First bar: 5/6', num: 5, den: 6 }, { label: 'Second bar: 7/8', num: 7, den: 8 }], prompt: 'Compare 5/6 and 7/8. Choose <, =, or >.', hint: '5/6 is 1/6 away from 1 whole; 7/8 is only 1/8 away from 1 whole.', workedExample: 'Since 1/8 < 1/6, 7/8 is closer to 1, so 5/6 < 7/8.' },
        { id: 'mp-s12-3', activity: 'manip_area_model', task: 'partial2x2', word: '25 x 16', target: '200+120+50+30=400', factorA: 25, factorB: 16, prompt: 'Solve 25 × 16 using the 4-box area model.', hint: '20×10=200, 20×6=120, 5×10=50, 5×6=30.', workedExample: '200 + 120 + 50 + 30 = 400.' },
        { id: 'mp-s12-4', activity: 'manip_fraction_bars', task: 'compare', word: '5/6 ? 3/4', target: '>', targetSymbol: '>', referenceBars: [{ label: 'First bar: 5/6', num: 5, den: 6 }, { label: 'Second bar: 3/4', num: 3, den: 4 }], prompt: 'Compare 5/6 and 3/4. Choose <, =, or >.', hint: '5/6 is 1/6 below 1 whole, while 3/4 is 1/4 below 1 whole.', workedExample: '10/12 > 9/12, so 5/6 > 3/4.' },
      ],
    },
    {
      step: 13,
      prereqs: [10, 11],
      name: 'HS RTI 3: Multi-Step Linear Equations',
      strand: 'algebraic_thinking',
      hsDomainId: 'hs_linear_equations',
      standards: ['CCSS.8.EE.C.7', 'CCSS.HSA.REI.B.3'],
      prerequisites: ['hs_expressions_distributive', 'hs_signed_rationals'],
      studioHref: 'packets-balance-teach.html#preset=two_step_algebra',
      studioLabel: 'Solve a two-step equation',
      miniLessonTitle: 'Undo addition/subtraction first, then undo multiplication',
      miniLessonSteps: [
        'Concrete: Eliminate the constant term on the variable side using the inverse operation on both pans.',
        'Visual: Divide both pans into equal groups matching the coefficient of x.',
        'Abstract: Plug your answer back into ax + b = c to prove equality.',
      ],
      skillBuilderPrompts: [
        'Solve 4x + 3 = 19 step by step.',
        'Solve 3x - 5 = 16 step by step.',
        'Solve 5x + 2 = 27 step by step.',
      ],
      items: [
        { id: 'mp-s13-1', activity: 'manip_balance_scale', word: '4x + 3 = 19', target: 'x=4', a: 4, b: 3, c: 19, targetX: 4, prompt: 'Solve 4x + 3 = 19 on the balance scale.', hint: 'Subtract 3 from both sides (4x = 16), then divide by 4.', workedExample: '4x = 16 -> x = 4.' },
        { id: 'mp-s13-2', activity: 'manip_balance_scale', word: '3x - 5 = 16', target: 'x=7', a: 3, b: -5, c: 16, targetX: 7, prompt: 'Solve 3x - 5 = 16 on the balance scale.', hint: 'Add 5 to both sides (3x = 21), then divide by 3.', workedExample: '3x = 21 -> x = 7.' },
        { id: 'mp-s13-3', activity: 'manip_balance_scale', word: '5x + 2 = 27', target: 'x=5', a: 5, b: 2, c: 27, targetX: 5, prompt: 'Solve 5x + 2 = 27 on the balance scale.', hint: 'Subtract 2 from both sides (5x = 25), then divide by 5.', workedExample: '5x = 25 -> x = 5.' },
        { id: 'mp-s13-4', activity: 'manip_balance_scale', word: '4x - 4 = 20', target: 'x=6', a: 4, b: -4, c: 20, targetX: 6, prompt: 'Solve 4x - 4 = 20 on the balance scale.', hint: 'Add 4 to both sides (4x = 24), then divide by 4.', workedExample: '4x = 24 -> x = 6.' },
      ],
    },
    {
      step: 14,
      prereqs: [6, 8],
      name: 'HS RTI 4: Slope, Intercepts & Linear Graphing',
      strand: 'algebraic_thinking',
      hsDomainId: 'hs_slope_linear_graphing',
      standards: ['CCSS.8.F.B.4', 'CCSS.HSF.IF.C.7'],
      prerequisites: ['hs_linear_equations', 'hs_signed_rationals'],
      studioHref: 'packets-coord-teach.html#preset=slope_two_points_g78',
      studioLabel: 'Find slope from two points',
      packetHref: 'packets-math-secondary.html#strand=geometry&unit=ms_geo_u2&mode=practice',
      packetLabel: 'Make slope practice',
      miniLessonTitle: 'Rise over run (Δy / Δx) and y = mx + b',
      miniLessonSteps: [
        'Concrete: Label both points (x1, y1) and (x2, y2) before subtracting.',
        'Visual: Put vertical change (y2 − y1) on top and horizontal change (x2 − x1) on the bottom.',
        'Abstract: Plug one point and slope m into y = mx + b to solve for the y-intercept b.',
      ],
      skillBuilderPrompts: [
        'Find the slope through (−2, 3) and (4, 15).',
        'A line with slope −3 passes through (2, 5). Find the y-intercept b.',
        'Rewrite 3x + 2y = 12 in slope-intercept form y = mx + b.',
      ],
      items: [],
    },
    {
      step: 15,
      prereqs: [11, 14],
      name: 'HS RTI 5: Systems of Linear Equations',
      strand: 'algebraic_thinking',
      hsDomainId: 'hs_systems_equations',
      standards: ['CCSS.HSA.REI.C.6'],
      prerequisites: ['hs_linear_equations', 'hs_slope_linear_graphing'],
      studioHref: 'packets-coord-teach.html#preset=linear_systems_g89',
      studioLabel: 'Graph the intersection of two lines',
      packetHref: 'packets-math-secondary.html#strand=algebra&unit=ms_alg_u9&mode=practice',
      packetLabel: 'Make linear systems practice',
      miniLessonTitle: 'Eliminate one variable, solve, then back-substitute for (x, y)',
      miniLessonSteps: [
        'Concrete: Check whether one equation is already solved for y (substitution) or has matching/opposite coefficients (elimination).',
        'Visual: Eliminate one variable to solve a single-variable equation first.',
        'Abstract: Substitute back to get the second coordinate and write the intersection as (x, y).',
      ],
      skillBuilderPrompts: [
        'Solve by substitution: y = 2x + 1 and 3x + y = 16.',
        'Solve by elimination: 2x + y = 11 and 3x − y = 9.',
        'Find where y = 3x − 2 and y = x + 6 intersect.',
      ],
      items: [],
    },
    {
      step: 16,
      prereqs: [6, 12],
      name: 'HS RTI 6: Exponents, Radicals & Scientific Notation',
      strand: 'operations_fluency',
      hsDomainId: 'hs_exponents_radicals_scinot',
      standards: ['CCSS.8.EE.A.1', 'CCSS.HSN.RN.A.2'],
      prerequisites: ['hs_signed_rationals', 'hs_expressions_distributive'],
      studioHref: 'packets-math-secondary.html#strand=rational&unit=ms_rat_u9&mode=practice',
      studioLabel: 'Exponents and scientific notation',
      packetHref: 'packets-math-secondary.html#strand=rational&unit=ms_rat_u10&mode=practice',
      packetLabel: 'Make radicals and rational exponents practice',
      miniLessonTitle: 'Add exponents on products, multiply on powers, pull out perfect squares',
      miniLessonSteps: [
        'Concrete: Same base multiplied → add exponents (x^a · x^b = x^(a+b)); power of a power → multiply ((x^a)^b = x^(ab)).',
        'Visual: For radicals, split the radicand into the largest perfect square factor × leftover (√72 = √36 · √2 = 6√2).',
        'Abstract: In scientific notation, keep the mantissa between 1 and 10 (1 ≤ c < 10) and adjust the power of 10.',
      ],
      skillBuilderPrompts: [
        'Simplify x^4 · x^5 and (x^3)^4.',
        'Simplify √72 into a√b form.',
        'Compute (4 × 10^3)(3 × 10^5) in scientific notation.',
      ],
      items: [],
    },
    {
      step: 17,
      prereqs: [8, 12],
      name: 'HS RTI 7: Quadratics, Factoring & Vertex/Roots',
      strand: 'algebraic_thinking',
      hsDomainId: 'hs_quadratics_factoring',
      standards: ['CCSS.HSA.REI.B.4'],
      prerequisites: ['hs_expressions_distributive', 'hs_linear_equations'],
      studioHref: 'packets-math-secondary.html#strand=algebra&unit=ms_alg_u10&mode=practice',
      studioLabel: 'Quadratics and factoring',
      packetHref: 'packets-math-secondary.html#strand=algebra&unit=ms_alg_u10&mode=check&form=B',
      packetLabel: 'Make a quadratics check (Form B)',
      miniLessonTitle: 'Factor to zero-product form and flip signs for roots; vertex at x = −b / (2a)',
      miniLessonSteps: [
        'Concrete: For x² + bx + c = 0, find two numbers that multiply to c and add to b.',
        'Visual: Set each factor equal to 0: (x − r1)(x − r2) = 0 gives roots x = r1 and x = r2.',
        'Abstract: For vertex form y = (x − h)² + k, the vertex is (h, k); in standard form, h = −b / (2a).',
      ],
      skillBuilderPrompts: [
        'Solve x² − 2x − 15 = 0 by factoring.',
        'Find the vertex of y = x² − 6x + 5.',
        'Solve (x − 3)² = 16 for both roots.',
      ],
      items: [],
    },
    {
      step: 18,
      name: 'HS RTI 8: Geometry, Pythagorean Theorem & Right-Triangle Trig',
      strand: 'measurement_number_line',
      hsDomainId: 'hs_geometry_pythag_trig',
      standards: ['CCSS.8.G.B.7', 'CCSS.HSG.SRT.C.8'],
      prerequisites: ['hs_exponents_radicals_scinot', 'hs_linear_equations'],
      studioHref: 'packets-geom-teach.html#preset=geom_pythagorean_g89',
      studioLabel: 'Use the Pythagorean theorem',
      packetHref: 'packets-math-secondary.html#strand=geometry&unit=ms_geo_u9&mode=practice',
      packetLabel: 'Make right-triangle trigonometry practice',
      miniLessonTitle: 'Use a² + b² = c² for right triangles and SOH-CAH-TOA for trig ratios',
      miniLessonSteps: [
        'Concrete: Identify the hypotenuse c (always opposite the 90° right angle) first.',
        'Visual: To find c, add squares and take the square root; to find a missing leg, subtract c² − a² and take the square root.',
        'Abstract: SOH-CAH-TOA — sin = Opp/Hyp, cos = Adj/Hyp, tan = Opp/Adj (reduce to lowest terms).',
      ],
      skillBuilderPrompts: [
        'Find the hypotenuse of a right triangle with legs 6 and 8.',
        'A right triangle has hypotenuse 13 and one leg 5. Find the other leg.',
        'In a 3-4-5 right triangle, write sin(θ), cos(θ), and tan(θ) as fractions.',
      ],
      items: [],
    },
    {
      step: 19,
      name: 'HS RTI 9: Data, Statistics & Probability',
      strand: 'measurement_number_line',
      hsDomainId: 'hs_stats_probability',
      standards: ['CCSS.HSS.ID.A.2', 'CCSS.HSS.ID.B.6', 'CCSS.HSS.CP.A.2', 'CCSS.HSS.CP.A.4'],
      prerequisites: ['hs_slope_linear_graphing', 'hs_signed_rationals'],
      studioHref: 'packets-data-teach.html#preset=dot-center',
      studioLabel: 'Find the mean and median on a dot plot',
      packetHref: 'packets-math-secondary.html#strand=geometry&unit=ms_geo_u8&mode=practice',
      packetLabel: 'Make mean, median and spread practice',
      miniLessonTitle: 'Compare center/spread, condition on the given row, and multiply independent probabilities',
      miniLessonSteps: [
        'Concrete: Sort datasets to locate median, Q1, Q3 (IQR = Q3 − Q1), and notice how outliers pull the mean by Δ/n.',
        'Visual: In a two-way frequency table, circle ONLY the "given" row or column to form the denominator of P(A | B).',
        'Abstract: Residual = Actual y − Predicted ŷ; for independent events, multiply P(A and B) = P(A) × P(B).',
      ],
      skillBuilderPrompts: [
        'Find the IQR of a 7-value dataset with an extreme outlier and explain why median resists the outlier.',
        'Compute P(Honor Roll | Sports) from a two-way frequency table without using the grand total.',
        'Find the residual for observed point (4, 23) given regression line ŷ = 2.5x + 10.',
      ],
      items: [],
    },
    {
      step: 20,
      name: 'HS RTI 10: SAT / PSAT Math Passport & Problem-Solving Readiness',
      strand: 'algebraic_thinking',
      hsDomainId: 'hs_sat_psat_readiness',
      standards: ['SAT-MATH.HOA', 'SAT-MATH.PSDA', 'SAT-MATH.PAM', 'SAT-MATH.GEOM'],
      prerequisites: ['hs_stats_probability', 'hs_geometry_pythag_trig', 'hs_quadratics_factoring', 'hs_systems_equations'],
      studioHref: 'packets-ratio-teach.html#preset=percent_of_qty_g67',
      studioLabel: 'Find a percent of a quantity',
      packetHref: 'packets-math-secondary.html#strand=rational&unit=ms_rat_u8&mode=practice',
      packetLabel: 'Make percent change practice',
      miniLessonTitle: 'Match parallel ratios, compound percent multipliers, evaluate inner functions first, and apply cofunction geometry',
      miniLessonSteps: [
        'Concrete: For a no-solution linear system, match the x- and y-coefficient ratio (k/a = d/b) while intercepts stay unequal.',
        'Visual: For sequential percent changes, multiply factors in order — Original × (1 + r1) × (1 − r2) — instead of adding percents.',
        'Abstract: Evaluate composite functions g(f(t)) from the inside out, and use sin(A) = cos(B) → A + B = 90° on right-triangle grid-ins.',
      ],
      skillBuilderPrompts: [
        'Find k so 3x + 2y = 7 and kx + 6y = 25 have no solution.',
        'A $200 item rises 20% then drops 20%. Find the exact final price.',
        'Given sin((2x + 10)°) = cos((3x + 5)°) for acute angles, solve for x.',
      ],
      items: [],
    },
  ];

  // Visual Math Strategy Anchor Wall (Math counterpart to Science-of-Reading Sound Wall)
  var STRATEGY_CARDS = [
    {
      id: 'strat-place-value',
      title: 'Place Value & 10-for-1 Trading',
      strand: 'number_place_value',
      step: 2,
      concrete: 'Bundle 10 ones cubes into 1 ten rod, or 10 tens rods into 1 hundred flat.',
      visual: 'Every place-value column holds 0 to 9 blocks in standard form; watch 0 placeholders (204 = 2H 0T 4O).',
      abstract: 'Write expanded form to verify: 200 + 30 + 5 = 235.',
      watchFor: 'When subtracting with too few ones, break 1 ten into 10 ones first before taking away.',
    },
    {
      id: 'strat-number-line',
      title: 'Open Number-Line Friendly Jumps',
      strand: 'measurement_number_line',
      step: 3,
      concrete: 'Start at the anchor point and jump to the next friendly 10 or 0 first.',
      visual: 'Count interval hops (the arcs between marks), not the starting tick mark.',
      abstract: 'Adding moves right (+); subtracting moves left (-), including across 0 for negative integers.',
      watchFor: 'Check your total jump distance by adding all hop labels together.',
    },
    {
      id: 'strat-area-model',
      title: 'Arrays & Partial-Product Area Boxes',
      strand: 'operations_fluency',
      step: 6,
      concrete: 'Build equal rows and columns, or split two-digit factors into Tens + Ones.',
      visual: 'Multiply each rectangle box separately (e.g., 20×4 and 3×4, or all 4 boxes in a 2×2 grid).',
      abstract: 'Add every box area together and check against a quick rounded estimate.',
      watchFor: 'Watch place-value zeros: 20 × 30 = 600 (not 60).',
    },
    {
      id: 'strat-fractions',
      title: 'Fraction Bars, Benchmarks & Equivalence',
      strand: 'fractions_equivalence',
      step: 7,
      concrete: 'Both fractions must share the exact same whole bar length before comparing.',
      visual: 'Fewer cuts make larger pieces (1/3 > 1/6). Compare against 1/2 and 1 whole benchmarks.',
      abstract: 'Equivalent fractions shade the exact same length: multiply top and bottom by the same whole number.',
      watchFor: 'Avoid adding denominators directly (1/2 + 1/4 is 2/4 + 1/4 = 3/4, not 2/6).',
    },
    {
      id: 'strat-clock',
      title: 'Analog Clocks & Elapsed Time Hops',
      strand: 'measurement_number_line',
      step: 9,
      concrete: 'Read the short hour hand first (which hour it has already passed), then count minutes by 5s and 1s.',
      visual: 'For elapsed time, hop to the next :00 hour benchmark first, then add remaining minutes.',
      abstract: '60 minutes make 1 full hour: 2:45 + 15 min = 3:00, plus 20 min = 3:20.',
      watchFor: 'When the minute hand is near :50 or :55, the hour hand looks close to the next number—check which hour it passed.',
    },
    {
      id: 'strat-balance',
      title: 'Balance-Scale Equations & Inverse Operations',
      strand: 'algebraic_thinking',
      step: 10,
      concrete: 'Treat the equals sign (=) as a level balance beam: do the exact same move to BOTH pans.',
      visual: 'Remove or add constant unit blocks first, then split multiple x-boxes into equal groups.',
      abstract: 'Substitute your value of x back into the starting equation to prove both sides match.',
      watchFor: 'Never change only one pan—keep the beam level at every single step.',
    },
    {
      id: 'strat-hs-distributive',
      title: 'HS Algebra: Sign Distribution & Multi-Step Equations',
      strand: 'algebraic_thinking',
      step: 12,
      concrete: 'Draw arrows from the factor outside parentheses to EVERY term inside, carrying its negative sign.',
      visual: 'Combine like terms on each side first, then move variables to one side and constants to the other using inverse signs.',
      abstract: '−3(2x − 4) = −6x + 12 (negative × negative = positive). Always plug x back into the original equation.',
      watchFor: 'Forgetting to distribute a negative sign to the second term, or failing to flip signs across "=".',
    },
    {
      id: 'strat-hs-linear-systems',
      title: 'HS Algebra: Slope, Intercepts & Systems',
      strand: 'algebraic_thinking',
      step: 14,
      concrete: 'Slope m = rise / run = (y2 − y1) / (x2 − x1); vertical change always goes in the numerator.',
      visual: 'A system solution (x, y) is the single point where both lines cross on the coordinate plane.',
      abstract: 'Solve for x first by substitution or elimination, then back-substitute to find y and check both equations.',
      watchFor: 'Swapping rise/run (Δx/Δy) or writing (y, x) instead of (x, y).',
    },
    {
      id: 'strat-hs-quadratics-geom',
      title: 'HS Algebra & Geometry: Quadratics, Pythagorean & Trig',
      strand: 'measurement_number_line',
      step: 17,
      concrete: 'In quadratics, (x − r1)(x − r2) = 0 yields roots x = r1 and x = r2 (flip the signs inside the factors).',
      visual: 'In right triangles, label Hypotenuse (across from 90°), Opposite (across from θ), and Adjacent before calculating.',
      abstract: 'a² + b² = c²; SOH-CAH-TOA: sin = Opp/Hyp, cos = Adj/Hyp, tan = Opp/Adj.',
      watchFor: 'Stopping at a² + b² without taking √, or forgetting the ± negative root in (x − h)² = k².',
    },
    {
      id: 'strat-hs-stats-prob',
      title: 'HS Statistics & Probability: IQR, Two-Way Tables & Residuals',
      strand: 'measurement_number_line',
      step: 19,
      concrete: 'Sort data into lower and upper halves to find Q1, Q3, and IQR = Q3 − Q1; outliers pull the mean by Δ/n.',
      visual: 'For P(A | B) in a two-way table, restrict the denominator strictly to the GIVEN group B.',
      abstract: 'Residual = Actual y − Predicted ŷ; independent compound events multiply: P(A and B) = P(A) × P(B).',
      watchFor: 'Dividing by the grand total on conditional probability or reversing Predicted − Actual for residuals.',
    },
    {
      id: 'strat-hs-sat-readiness',
      title: 'SAT / PSAT Math Readiness: Parameters, Percents & Functions',
      strand: 'algebraic_thinking',
      step: 20,
      concrete: 'No-solution systems have matching x- and y-coefficient scale factors (k/a = d/b) with mismatched constants.',
      visual: 'Sequential percent markup/discount multiplies factors: Original × (1 + r1) × (1 − r2).',
      abstract: 'Evaluate g(f(t)) from the inside out; in right triangles, sin(A) = cos(B) implies A + B = 90°.',
      watchFor: 'Adding successive percents linearly or using 180° instead of 90° for complementary trig angles.',
    },
  ];

  // 12-item untimed staircase placement check spanning Steps 1–20 (K–12 & SAT Readiness)
  var PLACEMENT_ITEMS = [
    { id: 'pl-1', targetStep: 2, prompt: '2 tens and 14 ones is equal to which standard number?', choices: ['214', '34', '24', '16'], answer: '34' },
    { id: 'pl-2', targetStep: 4, prompt: 'Which base-ten model shows 205?', choices: ['2 hundreds, 5 tens, 0 ones', '2 hundreds, 0 tens, 5 ones', '20 hundreds, 5 ones', '2 tens, 5 ones'], answer: '2 hundreds, 0 tens, 5 ones' },
    { id: 'pl-3', targetStep: 5, prompt: 'A rectangular array has 4 rows with 6 tiles in each row. How many tiles in all?', choices: ['10', '20', '24', '28'], answer: '24' },
    { id: 'pl-4', targetStep: 6, prompt: 'To solve 14 × 6 using partial products, which split works?', choices: ['(10 × 6) + (4 × 6)', '(10 + 4) + 6', '(1 × 6) + (4 × 6)', '(14 × 1) + (14 × 5) + 6'], answer: '(10 × 6) + (4 × 6)' },
    { id: 'pl-5', targetStep: 7, prompt: 'Which fraction covers the exact same amount of a whole bar as 2/3?', choices: ['3/4', '4/6', '2/6', '3/6'], answer: '4/6' },
    { id: 'pl-6', targetStep: 8, prompt: 'Compare 2/3 and 3/6. Which sign makes the statement true?', choices: ['2/3 < 3/6', '2/3 = 3/6', '2/3 > 3/6'], answer: '2/3 > 3/6' },
    { id: 'pl-7', targetStep: 10, prompt: 'On a balance scale, 2x + 2 = 10. What is the value of x?', choices: ['x = 3', 'x = 4', 'x = 6', 'x = 8'], answer: 'x = 4' },
    { id: 'pl-8', targetStep: 11, prompt: 'Start at -4 on a number line and move +7 to the right. Where do you land?', choices: ['-11', '-3', '3', '11'], answer: '3' },
    { id: 'pl-9', targetStep: 14, prompt: 'What is the slope of the line passing through (1, 3) and (4, 15)?', choices: ['1/4', '3', '4', '12'], answer: '4' },
    { id: 'pl-10', targetStep: 17, prompt: 'What are the solutions (roots) of x² − 5x + 6 = 0?', choices: ['-2, -3', '2, 3', '-1, 6', '1, 6'], answer: '2, 3' },
    { id: 'pl-11', targetStep: 19, prompt: 'A regression line predicts ŷ = 24 for an observation whose actual value is y = 29. What is the residual (Actual − Predicted)?', choices: ['-5', '5', '24', '53'], answer: '5' },
    { id: 'pl-12', targetStep: 20, prompt: 'A $100 jacket is marked up 20% and then discounted 20%. What is the final price?', choices: ['$96', '$100', '$104', '$80'], answer: '$96' },
  ];

  function mulberry32(seed) {
    var a = (Number(seed) >>> 0) || 1;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function fmtClockMin(totalMin) {
    var m = ((totalMin % 720) + 720) % 720;
    var h = Math.floor(m / 60) || 12;
    var mn = m % 60;
    return h + ':' + (mn < 10 ? '0' + mn : String(mn));
  }

  // Deterministic procedural generator: creates 4 fresh guaranteed-solvable items per step & poolIndex
  function generateFreshItems(step, poolIndex) {
    var s = Math.max(1, Math.min(MILESTONES.length, Math.round(Number(step) || 1)));
    var pIdx = Math.max(1, Math.round(Number(poolIndex) || 1));
    var rng = mulberry32(s * 9973 + pIdx * 7919 + 137);
    var ri = function (lo, hi) { return lo + Math.floor(rng() * (hi - lo + 1)); };
    var pick = function (arr) { return arr[Math.floor(rng() * arr.length)]; };
    var prefix = 'mp-s' + s + '-p' + pIdx + '-';
    var out = [];

    if (s === 1) {
      var a1 = ri(2, 8);
      out.push({ id: prefix + '1', activity: 'manip_number_line', word: a1 + ' + ' + (10 - a1) + ' = 10', start: a1, targetValue: 10, target: '10', min: 0, max: 20, denom: 1, step: 1, hops: [1, 2, 5, -1], prompt: 'Start at ' + a1 + '. Hop to make 10.', hint: 'Count up from ' + a1 + ' to 10.', workedExample: a1 + ' + ' + (10 - a1) + ' = 10.' });
      var v1 = ri(12, 29);
      out.push({ id: prefix + '2', activity: 'manip_base_ten', word: String(v1), targetValue: v1, target: String(v1), match: 'value', prompt: 'Build ' + v1 + ' with base-ten blocks.', hint: v1 + ' has ' + Math.floor(v1 / 10) + ' ten(s) and ' + (v1 % 10) + ' one(s).', workedExample: Math.floor(v1 / 10) + ' tens + ' + (v1 % 10) + ' ones = ' + v1 + '.' });
      var a2 = ri(6, 9), add2 = ri(5, 8), sum2 = a2 + add2;
      out.push({ id: prefix + '3', activity: 'manip_number_line', word: a2 + ' + ' + add2, start: a2, targetValue: sum2, target: String(sum2), min: 0, max: 20, denom: 1, step: 1, hops: [1, 2, 5, -1], prompt: 'Start at ' + a2 + ' and hop +' + add2 + ' to find ' + a2 + ' + ' + add2 + '.', hint: 'Hop +' + (10 - a2) + ' to make 10, then +' + (sum2 - 10) + ' more.', workedExample: a2 + ' + ' + (10 - a2) + ' = 10; 10 + ' + (sum2 - 10) + ' = ' + sum2 + '.' });
      var v2 = ri(15, 38);
      out.push({ id: prefix + '4', activity: 'manip_base_ten', word: String(v2), targetValue: v2, target: String(v2), match: 'value', prompt: 'Build ' + v2 + ' with base-ten blocks.', hint: 'Use ' + Math.floor(v2 / 10) + ' tens rods and ' + (v2 % 10) + ' ones cubes.', workedExample: (Math.floor(v2 / 10) * 10) + ' + ' + (v2 % 10) + ' = ' + v2 + '.' });
    } else if (s === 2) {
      var t1 = ri(1, 5), o1 = ri(11, 18), tot1 = t1 * 10 + o1;
      out.push({ id: prefix + '1', activity: 'manip_base_ten', word: String(tot1), targetValue: tot1, target: String(tot1), match: 'exact', start: { hundreds: 0, tens: t1, ones: o1 }, prompt: 'Regroup ' + t1 + ' tens and ' + o1 + ' ones into standard form (' + tot1 + ').', hint: 'Press Trade 10 ones -> 1 ten.', workedExample: o1 + ' ones trades into 1 ten and ' + (o1 - 10) + ' ones, giving ' + tot1 + '.' });
      var v2b = ri(31, 89);
      out.push({ id: prefix + '2', activity: 'manip_base_ten', word: String(v2b), targetValue: v2b, target: String(v2b), match: 'exact', prompt: 'Build ' + v2b + ' in standard place-value form.', hint: 'Use ' + Math.floor(v2b / 10) + ' tens and ' + (v2b % 10) + ' ones.', workedExample: Math.floor(v2b / 10) + ' tens + ' + (v2b % 10) + ' ones = ' + v2b + '.' });
      var stT = ri(3, 6), stO = ri(2, 5), sub = ri(6, 9), res3 = stT * 10 + stO - sub;
      out.push({ id: prefix + '3', activity: 'manip_base_ten', word: String(res3), targetValue: res3, target: String(res3), match: 'exact', start: { hundreds: 0, tens: stT, ones: stO }, prompt: 'Start with ' + (stT * 10 + stO) + '. Subtract ' + sub + ' to leave ' + res3 + '.', hint: 'Break 1 ten into 10 ones first, then remove ' + sub + ' ones.', workedExample: (stT * 10 + stO) + ' - ' + sub + ' = ' + res3 + '.' });
      var t4 = ri(2, 5), o4 = ri(12, 19), tot4 = t4 * 10 + o4;
      out.push({ id: prefix + '4', activity: 'manip_base_ten', word: String(tot4), targetValue: tot4, target: String(tot4), match: 'exact', start: { hundreds: 0, tens: t4, ones: o4 }, prompt: 'Regroup ' + t4 + ' tens and ' + o4 + ' ones into standard form (' + tot4 + ').', hint: 'Trade 10 ones -> 1 ten so fewer than 10 ones remain.', workedExample: t4 + ' tens + ' + o4 + ' ones = ' + tot4 + '.' });
    } else if (s === 3) {
      for (var n3 = 0; n3 < 4; n3++) {
        var isAdd3 = n3 % 2 === 0;
        var st3 = isAdd3 ? ri(8, 22) : ri(32, 48);
        var d3 = ri(12, 22);
        var tg3 = isAdd3 ? (st3 + d3) : (st3 - d3);
        out.push({
          id: prefix + (n3 + 1),
          activity: 'manip_number_line',
          word: st3 + (isAdd3 ? ' + ' : ' - ') + d3,
          start: st3,
          targetValue: tg3,
          target: String(tg3),
          min: 0,
          max: 50,
          denom: 1,
          step: 1,
          hops: [10, 5, 1, -1, -5, -10],
          prompt: 'Start at ' + st3 + (isAdd3 ? ' and add ' : ' and subtract ') + d3 + ' on the number line.',
          hint: 'Take ' + (isAdd3 ? '+10' : '-10') + ' hops first, then finish with 5s and 1s.',
          workedExample: st3 + (isAdd3 ? ' + ' : ' - ') + d3 + ' = ' + tg3 + '.',
        });
      }
    } else if (s === 4) {
      var h1 = ri(1, 5), o1b = ri(2, 9), n4a = h1 * 100 + o1b;
      out.push({ id: prefix + '1', activity: 'manip_base_ten', word: String(n4a), targetValue: n4a, target: String(n4a), match: 'exact', prompt: 'Build ' + n4a + ' with base-ten blocks.', hint: 'Watch the 0 in the tens place: ' + h1 + ' hundreds, 0 tens, ' + o1b + ' ones.', workedExample: (h1 * 100) + ' + 0 + ' + o1b + ' = ' + n4a + '.' });
      var h2 = ri(1, 4), t2 = ri(11, 16), o2 = ri(2, 8), n4b = h2 * 100 + t2 * 10 + o2;
      out.push({ id: prefix + '2', activity: 'manip_base_ten', word: String(n4b), targetValue: n4b, target: String(n4b), match: 'exact', start: { hundreds: h2, tens: t2, ones: o2 }, prompt: 'Regroup ' + h2 + ' hundred(s), ' + t2 + ' tens, and ' + o2 + ' ones into standard form (' + n4b + ').', hint: 'Press Trade 10 tens -> 1 hundred.', workedExample: t2 + ' tens trades into 1 hundred + ' + (t2 - 10) + ' tens = ' + n4b + '.' });
      var h3 = ri(2, 4), t3 = ri(1, 3), sub3 = ri(24, 38), start3v = h3 * 100 + t3 * 10, res4c = start3v - sub3;
      out.push({ id: prefix + '3', activity: 'manip_base_ten', word: String(res4c), targetValue: res4c, target: String(res4c), match: 'exact', start: { hundreds: h3, tens: t3, ones: 0 }, prompt: 'Start with ' + start3v + '. Subtract ' + sub3 + ' to make ' + res4c + '.', hint: 'Break 1 hundred -> 10 tens and 1 ten -> 10 ones as needed.', workedExample: start3v + ' - ' + sub3 + ' = ' + res4c + '.' });
      var h4 = ri(1, 3), t4b = ri(10, 14), o4b = ri(11, 16), n4d = h4 * 100 + t4b * 10 + o4b;
      out.push({ id: prefix + '4', activity: 'manip_base_ten', word: String(n4d), targetValue: n4d, target: String(n4d), match: 'exact', start: { hundreds: h4, tens: t4b, ones: o4b }, prompt: 'Regroup ' + h4 + ' hundred(s), ' + t4b + ' tens, and ' + o4b + ' ones into standard form (' + n4d + ').', hint: 'Trade 10 ones -> 1 ten, then trade 10 tens -> 1 hundred.', workedExample: 'Standard form is ' + n4d + '.' });
    } else if (s === 5) {
      for (var k5 = 0; k5 < 4; k5++) {
        var r5 = ri(2, 8), c5 = ri(3, 9);
        out.push({ id: prefix + (k5 + 1), activity: 'manip_area_model', task: 'array', word: r5 + ' x ' + c5, target: r5 + 'x' + c5 + '=' + (r5 * c5), targetRows: r5, targetCols: c5, maxRows: 10, maxCols: 10, prompt: 'Build a ' + r5 + ' × ' + c5 + ' multiplication array.', hint: 'Set ' + r5 + ' equal rows with ' + c5 + ' tiles in each row.', workedExample: r5 + ' rows of ' + c5 + ' = ' + (r5 * c5) + ' tiles.' });
      }
    } else if (s === 6) {
      for (var k6 = 0; k6 < 3; k6++) {
        var fa = ri(12, 48), fb = ri(3, 8);
        if (fa % 10 === 0) fa += 3;
        var ta = Math.floor(fa / 10) * 10, oa = fa % 10;
        out.push({ id: prefix + (k6 + 1), activity: 'manip_area_model', task: 'partial', word: fa + ' x ' + fb, target: (ta * fb) + '+' + (oa * fb) + '=' + (fa * fb), factorA: fa, factorB: fb, prompt: 'Solve ' + fa + ' × ' + fb + ' using Tens and Ones partial products.', hint: 'Multiply ' + ta + ' × ' + fb + ' and ' + oa + ' × ' + fb + ', then add.', workedExample: (ta * fb) + ' + ' + (oa * fb) + ' = ' + (fa * fb) + '.' });
      }
      var f2a = ri(12, 19), f2b = ri(12, 18);
      var aT = Math.floor(f2a / 10) * 10, aO = f2a % 10, bT = Math.floor(f2b / 10) * 10, bO = f2b % 10;
      out.push({ id: prefix + '4', activity: 'manip_area_model', task: 'partial2x2', word: f2a + ' x ' + f2b, target: (aT * bT) + '+' + (aT * bO) + '+' + (aO * bT) + '+' + (aO * bO) + '=' + (f2a * f2b), factorA: f2a, factorB: f2b, prompt: 'Solve ' + f2a + ' × ' + f2b + ' using the 4-box area model.', hint: 'Split ' + f2a + ' = ' + aT + '+' + aO + ' and ' + f2b + ' = ' + bT + '+' + bO + '.', workedExample: (aT * bT) + ' + ' + (aT * bO) + ' + ' + (aO * bT) + ' + ' + (aO * bO) + ' = ' + (f2a * f2b) + '.' });
    } else if (s === 7) {
      var exactSpec = pick([[2, 3], [3, 4], [5, 6], [5, 8], [7, 8]]);
      out.push({ id: prefix + '1', activity: 'manip_fraction_bars', task: 'build', match: 'exact', word: exactSpec[0] + '/' + exactSpec[1], target: exactSpec[0] + '/' + exactSpec[1], targetNum: exactSpec[0], targetDen: exactSpec[1], startDenom: exactSpec[1], denominators: [2, 3, 4, 6, 8, 12], prompt: 'Shade exactly ' + exactSpec[0] + '/' + exactSpec[1] + ' on the fraction bar.', hint: 'Partition into ' + exactSpec[1] + ' equal parts and shade ' + exactSpec[0] + '.', workedExample: exactSpec[0] + ' parts of size 1/' + exactSpec[1] + ' make ' + exactSpec[0] + '/' + exactSpec[1] + '.' });
      var equivSpecs = [[1, 2, 6], [1, 3, 6], [2, 3, 6], [1, 4, 8], [3, 4, 8], [1, 2, 8]];
      for (var e7 = 0; e7 < 3; e7++) {
        var sp = equivSpecs[(pIdx + e7) % equivSpecs.length];
        out.push({ id: prefix + (e7 + 2), activity: 'manip_fraction_bars', task: 'build', match: 'equivalent', word: sp[0] + '/' + sp[1] + ' equiv', target: sp[0] + '/' + sp[1], targetNum: sp[0], targetDen: sp[1], forbidDenom: sp[1], startDenom: sp[2], referenceBars: [{ num: sp[0], den: sp[1], label: 'Reference: ' + sp[0] + '/' + sp[1] }], denominators: [2, 3, 4, 6, 8, 12], prompt: 'Build a fraction equivalent to ' + sp[0] + '/' + sp[1] + ' without using ' + sp[1] + 'ths.', hint: 'Try ' + sp[2] + ' equal parts and match the exact shaded length.', workedExample: (sp[0] * (sp[2] / sp[1])) + '/' + sp[2] + ' equals ' + sp[0] + '/' + sp[1] + '.' });
      }
    } else if (s === 8) {
      var cmpPairs = [
        [3, 4, 5, 8, '>'], [2, 6, 1, 3, '='], [2, 5, 3, 4, '<'],
        [5, 6, 2, 3, '>'], [3, 6, 4, 8, '='], [3, 8, 2, 3, '<'],
      ];
      for (var c8 = 0; c8 < 3; c8++) {
        var cp = cmpPairs[(pIdx + c8) % cmpPairs.length];
        out.push({ id: prefix + (c8 + 1), activity: 'manip_fraction_bars', task: 'compare', word: cp[0] + '/' + cp[1] + ' ? ' + cp[2] + '/' + cp[3], target: cp[4], targetSymbol: cp[4], referenceBars: [{ label: 'First bar: ' + cp[0] + '/' + cp[1], num: cp[0], den: cp[1] }, { label: 'Second bar: ' + cp[2] + '/' + cp[3], num: cp[2], den: cp[3] }], prompt: 'Compare ' + cp[0] + '/' + cp[1] + ' and ' + cp[2] + '/' + cp[3] + '. Choose <, =, or >.', hint: 'Compare each fraction against 1/2 or 1 whole.', workedExample: cp[0] + '/' + cp[1] + ' ' + cp[4] + ' ' + cp[2] + '/' + cp[3] + '.' });
      }
      var addPool = [[1, 3, 1, 6, 3, 6], [1, 2, 1, 6, 4, 6], [1, 4, 3, 8, 5, 8], [1, 2, 1, 8, 5, 8]];
      var ap = addPool[pIdx % addPool.length];
      out.push({ id: prefix + '4', activity: 'manip_fraction_bars', task: 'add', match: 'equivalent', word: ap[0] + '/' + ap[1] + ' + ' + ap[2] + '/' + ap[3], target: ap[4] + '/' + ap[5], targetNum: ap[4], targetDen: ap[5], startDenom: ap[5], referenceBars: [{ num: ap[0], den: ap[1], label: 'Addend 1: ' + ap[0] + '/' + ap[1] }, { num: ap[2], den: ap[3], label: 'Addend 2: ' + ap[2] + '/' + ap[3] }], denominators: [2, 3, 4, 6, 8, 12], prompt: 'Model the sum ' + ap[0] + '/' + ap[1] + ' + ' + ap[2] + '/' + ap[3] + ' on the fraction bar.', hint: 'Convert both fractions into ' + ap[5] + 'ths and combine the shaded parts.', workedExample: ap[0] + '/' + ap[1] + ' + ' + ap[2] + '/' + ap[3] + ' = ' + ap[4] + '/' + ap[5] + '.' });
    } else if (s === 9) {
      var rMin = ri(1, 11) * 60 + pick([5, 10, 15, 20, 25, 35, 40, 45, 50]);
      out.push({ id: prefix + '1', activity: 'manip_clock', task: 'read', word: 'Read ' + fmtClockMin(rMin), target: fmtClockMin(rMin), startMin: rMin, targetMin: rMin, useAmPm: false, prompt: 'Read the analog clock and enter the time (H:MM).', hint: 'Check the shorter hour hand first, then count by 5s for the minute hand.', workedExample: 'The clock shows ' + fmtClockMin(rMin) + '.' });
      var sMin = ri(1, 11) * 60 + pick([10, 15, 20, 25, 30, 35, 45, 50]);
      out.push({ id: prefix + '2', activity: 'manip_clock', task: 'set', word: 'Show ' + fmtClockMin(sMin), target: fmtClockMin(sMin), startMin: 720, targetMin: sMin, useAmPm: false, prompt: 'Set the clock to ' + fmtClockMin(sMin) + '.', hint: 'Move the hours first, then hop by +15m and +5m.', workedExample: 'Target time is ' + fmtClockMin(sMin) + '.' });
      var eStart = ri(1, 10) * 60 + pick([35, 40, 45, 50]), eDelta = pick([25, 30, 35, 40, 45]), eTarget = eStart + eDelta;
      out.push({ id: prefix + '3', activity: 'manip_clock', task: 'elapsed', word: fmtClockMin(eStart) + ' -> ' + fmtClockMin(eTarget), target: fmtClockMin(eTarget), startMin: eStart, targetMin: eTarget, useAmPm: false, prompt: 'It is ' + fmtClockMin(eStart) + '. What time will it be ' + eDelta + ' minutes later?', hint: 'Hop to the next hour (:00) first, then add the leftover minutes.', workedExample: fmtClockMin(eStart) + ' + ' + eDelta + ' min = ' + fmtClockMin(eTarget) + '.' });
      var fnNum = pick([1, 3, 5, 7]);
      out.push({ id: prefix + '4', activity: 'manip_number_line', word: fnNum + '/4', start: 0, targetValue: fnNum / 4, target: fnNum + '/4', min: 0, max: 2, denom: 4, step: 0.25, hops: [0.25, 0.5, 1, -0.25], prompt: 'Start at 0 and place the point at ' + fnNum + '/4.', hint: 'Each small tick interval is 1/4. Take ' + fnNum + ' hops of +1/4.', workedExample: fnNum + ' fourths lands at ' + fnNum + '/4.' });
    } else if (s === 10 || s === 13) {
      for (var k10 = 0; k10 < 4; k10++) {
        var a10 = s === 10 ? (k10 === 0 ? 1 : ri(2, 3)) : ri(3, 5);
        var x10 = ri(2, 7);
        var b10 = k10 % 2 === 0 ? ri(1, 7) : -ri(1, 6);
        var c10 = a10 * x10 + b10;
        if (c10 > 34 || c10 < -18) { x10 = 4; b10 = 2; c10 = a10 * x10 + b10; }
        var eq10 = (a10 === 1 ? 'x' : (a10 + 'x')) + (b10 > 0 ? (' + ' + b10) : (' - ' + Math.abs(b10))) + ' = ' + c10;
        out.push({
          id: prefix + (k10 + 1),
          activity: 'manip_balance_scale',
          word: eq10,
          target: 'x=' + x10,
          a: a10,
          b: b10,
          c: c10,
          targetX: x10,
          prompt: 'Solve ' + eq10 + ' on the balance scale.',
          hint: (b10 > 0 ? ('Subtract ' + b10) : ('Add ' + Math.abs(b10))) + ' on both sides' + (a10 > 1 ? (', then divide both sides by ' + a10 + '.') : '.'),
          workedExample: eq10 + ' -> ' + (a10 === 1 ? 'x' : (a10 + 'x')) + ' = ' + (c10 - b10) + (a10 > 1 ? (' -> x = ' + x10) : '') + '.',
        });
      }
    } else if (s === 11) {
      for (var k11 = 0; k11 < 4; k11++) {
        var isPos = k11 % 2 === 0;
        var st11 = isPos ? -ri(2, 7) : ri(1, 6);
        var dl11 = isPos ? ri(4, 10) : -ri(5, 10);
        var tg11 = Math.max(-10, Math.min(10, st11 + dl11));
        var actualDl = tg11 - st11;
        out.push({
          id: prefix + (k11 + 1),
          activity: 'manip_number_line',
          word: st11 + (actualDl >= 0 ? (' + ' + actualDl) : (' - ' + Math.abs(actualDl))),
          start: st11,
          targetValue: tg11,
          target: String(tg11),
          min: -10,
          max: 10,
          denom: 1,
          step: 1,
          hops: [1, 2, 5, -1, -2, -5],
          prompt: 'Start at ' + st11 + (actualDl >= 0 ? (' and add +' + actualDl + '.') : (' and subtract ' + Math.abs(actualDl) + '.')),
          hint: 'Hop to 0 first to split the jump cleanly, then continue.',
          workedExample: st11 + (actualDl >= 0 ? (' + ' + actualDl) : (' - ' + Math.abs(actualDl))) + ' = ' + tg11 + '.',
        });
      }
    } else if (s === 12) {
      for (var k12 = 0; k12 < 2; k12++) {
        var fa12 = ri(12, 28), fb12 = ri(12, 26);
        if (fa12 % 10 === 0) fa12 += 4;
        if (fb12 % 10 === 0) fb12 += 3;
        var aT12 = Math.floor(fa12 / 10) * 10, aO12 = fa12 % 10, bT12 = Math.floor(fb12 / 10) * 10, bO12 = fb12 % 10;
        out.push({ id: prefix + (k12 + 1), activity: 'manip_area_model', task: 'partial2x2', word: fa12 + ' x ' + fb12, target: (aT12 * bT12) + '+' + (aT12 * bO12) + '+' + (aO12 * bT12) + '+' + (aO12 * bO12) + '=' + (fa12 * fb12), factorA: fa12, factorB: fb12, prompt: 'Solve ' + fa12 + ' × ' + fb12 + ' using the 4-box area model.', hint: 'Multiply all 4 tens/ones boxes and sum them.', workedExample: fa12 + ' × ' + fb12 + ' = ' + (fa12 * fb12) + '.' });
      }
      var rPairs = [[5, 6, 7, 8, '<'], [7, 8, 3, 4, '>'], [4, 6, 8, 12, '='], [5, 8, 2, 3, '<']];
      for (var r12 = 0; r12 < 2; r12++) {
        var rp = rPairs[(pIdx + r12) % rPairs.length];
        out.push({ id: prefix + (r12 + 3), activity: 'manip_fraction_bars', task: 'compare', word: rp[0] + '/' + rp[1] + ' ? ' + rp[2] + '/' + rp[3], target: rp[4], targetSymbol: rp[4], referenceBars: [{ label: 'First bar: ' + rp[0] + '/' + rp[1], num: rp[0], den: rp[1] }, { label: 'Second bar: ' + rp[2] + '/' + rp[3], num: rp[2], den: rp[3] }], prompt: 'Compare ' + rp[0] + '/' + rp[1] + ' and ' + rp[2] + '/' + rp[3] + '. Choose <, =, or >.', hint: 'Check distance to 1 whole or use common denominators.', workedExample: rp[0] + '/' + rp[1] + ' ' + rp[4] + ' ' + rp[2] + '/' + rp[3] + '.' });
      }
    } else if (s >= 14 && s <= MILESTONES.length) {
      return generateHsRtiSet(s, s * 1009 + pIdx * 317, 4);
    }

    return out;
  }

  // =========================================================================
  // Secondary / High School Math RTI Track (Steps 11–20, Grades 6–12 & SAT)
  // 10 Core Domains + 33 Seeded Deterministic Infinite-Practice Generators +
  // Interactive SVG Plotter Specs + 3-Stage Progressive Worked Hints +
  // Misconception-Specific Diagnostics + Acyclic Prerequisite Skill-Tree DAG
  // =========================================================================

  var HS_RTI_DOMAINS = [
    {
      domainId: 'hs_signed_rationals',
      step: 11,
      shortLabel: 'Signed Integers & Fractions',
      label: 'Signed Integers & Rational Fractions',
      strand: 'measurement_number_line',
      standards: ['CCSS.7.NS.A.1', 'CCSS.7.NS.A.2'],
      prerequisites: [],
      subtypes: ['signed_int_add_sub', 'signed_int_mul_div', 'rational_fraction_add_sub', 'rational_fraction_mul_div'],
    },
    {
      domainId: 'hs_expressions_distributive',
      step: 12,
      shortLabel: 'Expressions & Distributive',
      label: 'Order of Operations, Expressions & Distributive Property',
      strand: 'operations_fluency',
      standards: ['CCSS.7.EE.A.1'],
      prerequisites: ['hs_signed_rationals'],
      subtypes: ['pemdas_signed', 'distributive_negative', 'combine_like_terms'],
    },
    {
      domainId: 'hs_linear_equations',
      step: 13,
      shortLabel: 'Multi-Step Linear Equations',
      label: 'Multi-Step Linear Equations',
      strand: 'algebraic_thinking',
      standards: ['CCSS.8.EE.C.7', 'CCSS.HSA.REI.B.3'],
      prerequisites: ['hs_expressions_distributive', 'hs_signed_rationals'],
      subtypes: ['two_step_signed', 'distributive_equation', 'variables_both_sides'],
    },
    {
      domainId: 'hs_slope_linear_graphing',
      step: 14,
      shortLabel: 'Slope & Linear Graphing',
      label: 'Slope, Intercepts & Linear Graphing',
      strand: 'algebraic_thinking',
      standards: ['CCSS.8.F.B.4', 'CCSS.HSF.IF.C.7'],
      prerequisites: ['hs_linear_equations', 'hs_signed_rationals'],
      subtypes: ['slope_two_points', 'y_intercept_from_point_slope', 'standard_to_slope_intercept'],
    },
    {
      domainId: 'hs_systems_equations',
      step: 15,
      shortLabel: 'Systems of Equations',
      label: 'Systems of Linear Equations',
      strand: 'algebraic_thinking',
      standards: ['CCSS.HSA.REI.C.6'],
      prerequisites: ['hs_linear_equations', 'hs_slope_linear_graphing'],
      subtypes: ['system_substitution', 'system_elimination', 'system_equal_values'],
    },
    {
      domainId: 'hs_exponents_radicals_scinot',
      step: 16,
      shortLabel: 'Exponents, Radicals & Sci-Not',
      label: 'Exponents, Radicals & Scientific Notation',
      strand: 'operations_fluency',
      standards: ['CCSS.8.EE.A.1', 'CCSS.HSN.RN.A.2'],
      prerequisites: ['hs_signed_rationals', 'hs_expressions_distributive'],
      subtypes: ['exponent_laws', 'radical_simplify', 'scientific_notation'],
    },
    {
      domainId: 'hs_quadratics_factoring',
      step: 17,
      shortLabel: 'Quadratics, Factoring & Roots',
      label: 'Quadratics, Factoring & Vertex/Roots',
      strand: 'algebraic_thinking',
      standards: ['CCSS.HSA.REI.B.4'],
      prerequisites: ['hs_expressions_distributive', 'hs_linear_equations'],
      subtypes: ['quadratic_solve_by_factoring', 'quadratic_vertex', 'quadratic_square_root_method'],
    },
    {
      domainId: 'hs_geometry_pythag_trig',
      step: 18,
      shortLabel: 'Pythagorean & Right-Triangle Trig',
      label: 'Geometry, Pythagorean Theorem & Right-Triangle Trig',
      strand: 'measurement_number_line',
      standards: ['CCSS.8.G.B.7', 'CCSS.HSG.SRT.C.8'],
      prerequisites: ['hs_exponents_radicals_scinot', 'hs_linear_equations'],
      subtypes: ['pythagorean_hypotenuse', 'pythagorean_missing_leg', 'right_triangle_trig_ratio'],
    },
    {
      domainId: 'hs_stats_probability',
      step: 19,
      shortLabel: 'Statistics & Probability',
      label: 'Data, Statistics & Probability',
      strand: 'measurement_number_line',
      standards: ['CCSS.HSS.ID.A.2', 'CCSS.HSS.ID.B.6', 'CCSS.HSS.CP.A.2', 'CCSS.HSS.CP.A.4'],
      prerequisites: ['hs_slope_linear_graphing', 'hs_signed_rationals'],
      subtypes: ['stats_center_spread_outlier', 'two_way_conditional_prob', 'linear_regression_residual', 'compound_independent_prob'],
    },
    {
      domainId: 'hs_sat_psat_readiness',
      step: 20,
      shortLabel: 'SAT / PSAT Math Readiness',
      label: 'SAT / PSAT Math Passport & Problem-Solving Readiness',
      strand: 'algebraic_thinking',
      standards: ['SAT-MATH.HOA', 'SAT-MATH.PSDA', 'SAT-MATH.PAM', 'SAT-MATH.GEOM'],
      prerequisites: ['hs_stats_probability', 'hs_geometry_pythag_trig', 'hs_quadratics_factoring', 'hs_systems_equations'],
      subtypes: ['sat_heart_algebra_param', 'sat_data_percent_rate', 'sat_passport_advanced_func', 'sat_geom_trig_gridin'],
    },
  ];

  var HS_SKILL_TREE = (function () {
    var map = Object.create(null);
    HS_RTI_DOMAINS.forEach(function (d) {
      map[d.domainId] = {
        domainId: d.domainId,
        step: d.step,
        shortLabel: d.shortLabel,
        label: d.label,
        strand: d.strand,
        standards: d.standards.slice(),
        prerequisites: d.prerequisites.slice(),
        unlocks: [],
      };
    });
    HS_RTI_DOMAINS.forEach(function (d) {
      d.prerequisites.forEach(function (preId) {
        if (map[preId] && map[preId].unlocks.indexOf(d.domainId) < 0) {
          map[preId].unlocks.push(d.domainId);
        }
      });
    });
    return map;
  })();

  function getHsRtiDomain(domainIdOrStep) {
    if (typeof domainIdOrStep === 'number' || /^\d+$/.test(String(domainIdOrStep || '').trim())) {
      var st = Math.round(Number(domainIdOrStep));
      for (var i = 0; i < HS_RTI_DOMAINS.length; i++) {
        if (HS_RTI_DOMAINS[i].step === st) return HS_RTI_DOMAINS[i];
      }
      return HS_RTI_DOMAINS[0];
    }
    var key = String(domainIdOrStep || '').trim();
    for (var j = 0; j < HS_RTI_DOMAINS.length; j++) {
      if (HS_RTI_DOMAINS[j].domainId === key) return HS_RTI_DOMAINS[j];
    }
    return HS_RTI_DOMAINS[0];
  }

  function gcd(a, b) {
    var x = Math.abs(Math.round(Number(a) || 0));
    var y = Math.abs(Math.round(Number(b) || 0));
    while (y) { var t = x % y; x = y; y = t; }
    return x || 1;
  }

  function reduceFrac(num, den) {
    var n = Math.round(Number(num) || 0);
    var d = Math.round(Number(den) || 1);
    if (d === 0) d = 1;
    if (d < 0) { n = -n; d = -d; }
    if (n === 0) return { num: 0, den: 1, str: '0' };
    var g = gcd(n, d);
    n = n / g;
    d = d / g;
    return { num: n, den: d, str: d === 1 ? String(n) : (n + '/' + d) };
  }

  function fmtSignedTerm(val, isFirst) {
    if (val === 0) return isFirst ? '0' : '';
    if (isFirst) return String(val);
    return val > 0 ? (' + ' + val) : (' - ' + Math.abs(val));
  }

  function fmtLinearExpr(a, b) {
    var parts = [];
    if (a !== 0) {
      if (a === 1) parts.push('x');
      else if (a === -1) parts.push('-x');
      else parts.push(a + 'x');
    }
    if (b !== 0) {
      if (!parts.length) parts.push(String(b));
      else parts.push(b > 0 ? ('+ ' + b) : ('- ' + Math.abs(b)));
    }
    return parts.length ? parts.join(' ') : '0';
  }

  function cleanMathStr(raw) {
    return String(raw == null ? '' : raw)
      .replace(/[\u2212\u2013\u2014]/g, '-')
      .replace(/×/g, '*')
      .replace(/÷/g, '/')
      .trim();
  }

  function parseFractionOrNumber(raw) {
    var s = cleanMathStr(raw)
      .replace(/^[a-zA-Z]\s*=\s*/, '')
      .replace(/^(?:sin|cos|tan)\s*\([^)]*\)\s*=\s*/i, '')
      .replace(/\s+/g, '');
    if (!s) return { ok: false };
    var fm = /^([+-]?\d+)\/([+-]?\d+)$/.exec(s);
    if (fm) {
      var rn = Number(fm[1]), rd = Number(fm[2]);
      if (!rd) return { ok: false };
      var red = reduceFrac(rn, rd);
      return { ok: true, isFrac: true, rawNum: rn, rawDen: rd, num: red.num, den: red.den, val: rn / rd, str: red.str };
    }
    if (/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(s)) {
      var v = Number(s);
      if (!Number.isFinite(v)) return { ok: false };
      return { ok: true, isFrac: false, val: v, str: String(v) };
    }
    return { ok: false };
  }

  function parseLinearExpr(raw) {
    var s = cleanMathStr(raw).replace(/^y\s*=\s*/i, '').replace(/\*/g, '').replace(/\s+/g, '');
    if (!s || !/^[0-9xX+\-]+$/.test(s)) return { ok: false };
    var normalized = s.replace(/X/g, 'x');
    var tokens = normalized.match(/[+-]?[^+-]+/g);
    if (!tokens || !tokens.length) return { ok: false };
    var a = 0, b = 0;
    for (var i = 0; i < tokens.length; i++) {
      var tok = tokens[i];
      if (tok.indexOf('x') >= 0) {
        if (!/^[+-]?\d*x$/.test(tok)) return { ok: false };
        var cStr = tok.slice(0, -1);
        if (cStr === '' || cStr === '+') a += 1;
        else if (cStr === '-') a -= 1;
        else a += Number(cStr);
      } else {
        if (!/^[+-]?\d+$/.test(tok)) return { ok: false };
        b += Number(tok);
      }
    }
    return { ok: true, a: a, b: b, str: fmtLinearExpr(a, b) };
  }

  function parseOrderedPair(raw) {
    var s = cleanMathStr(raw);
    var xy = /x\s*=\s*([+-]?\d+(?:\.\d+)?)\s*[,;\s]+\s*y\s*=\s*([+-]?\d+(?:\.\d+)?)/i.exec(s);
    if (xy) return { ok: true, x: Number(xy[1]), y: Number(xy[2]) };
    var pair = /^\(?\s*([+-]?\d+(?:\.\d+)?)\s*,\s*([+-]?\d+(?:\.\d+)?)\s*\)?$/.exec(s);
    if (pair) return { ok: true, x: Number(pair[1]), y: Number(pair[2]) };
    return { ok: false };
  }

  function parseRootPair(raw) {
    var s = cleanMathStr(raw).replace(/[{}()]/g, '').replace(/\bx\s*=\s*/gi, '').replace(/\bor\b|\band\b/gi, ',');
    var parts = s.split(/[,;]+/).map(function (p) { return p.trim(); }).filter(Boolean);
    if (!parts.length || parts.length > 2) return { ok: false };
    var nums = [];
    for (var i = 0; i < parts.length; i++) {
      if (!/^[+-]?\d+(?:\.\d+)?$/.test(parts[i])) return { ok: false };
      nums.push(Number(parts[i]));
    }
    nums.sort(function (u, v) { return u - v; });
    return { ok: true, roots: nums };
  }

  function parseRadical(raw) {
    var s = cleanMathStr(raw).replace(/\s+/g, '');
    if (!s) return { ok: false };
    var m = /^([+-]?\d*)\*?(?:√|sqrt)\(?(\d+)\)?$/i.exec(s);
    if (m) {
      var coeff = (m[1] === '' || m[1] === '+') ? 1 : (m[1] === '-' ? -1 : Number(m[1]));
      var rad = Number(m[2]);
      if (!Number.isFinite(coeff) || !Number.isFinite(rad) || rad < 0) return { ok: false };
      return { ok: true, coeff: coeff, rad: rad, val: coeff * Math.sqrt(rad) };
    }
    if (/^[+-]?\d+$/.test(s)) {
      var n = Number(s);
      return { ok: true, coeff: n, rad: 1, val: n };
    }
    return { ok: false };
  }

  function parseSciNot(raw) {
    var s = cleanMathStr(raw).replace(/\s+/g, '');
    var m1 = /^([+-]?\d+(?:\.\d+)?)(?:\*|x)10\^([+-]?\d+)$/i.exec(s);
    if (m1) return { ok: true, mantissa: Number(m1[1]), exp: Number(m1[2]) };
    var m2 = /^([+-]?\d+(?:\.\d+)?)e([+-]?\d+)$/i.exec(s);
    if (m2) return { ok: true, mantissa: Number(m2[1]), exp: Number(m2[2]) };
    return { ok: false };
  }

  function buildUniqueChoices(correctStr, distractorSpecs, rng, fallbackFn) {
    var seen = Object.create(null);
    seen[String(correctStr)] = true;
    var items = [{ value: String(correctStr), correct: true, spec: null }];
    (distractorSpecs || []).forEach(function (d) {
      if (!d || d.value == null) return;
      var val = String(d.value);
      if (!val || seen[val]) return;
      seen[val] = true;
      items.push({ value: val, correct: false, spec: d });
    });
    var guard = 0;
    while (items.length < 4 && guard < 20) {
      guard += 1;
      var fb = typeof fallbackFn === 'function' ? String(fallbackFn(guard)) : String(guard + 7);
      if (fb && !seen[fb]) {
        seen[fb] = true;
        items.push({ value: fb, correct: false, spec: null });
      }
    }
    items = items.slice(0, 4);
    for (var i = items.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var tmp = items[i]; items[i] = items[j]; items[j] = tmp;
    }
    return items.map(function (it) { return it.value; });
  }

  function findLineGridPoints(a, b, c, bound) {
    var lim = Number(bound) > 0 ? Number(bound) : 8;
    var pts = [];
    var x, y;
    for (x = -lim; x <= lim; x += 1) {
      if (b !== 0) {
        var yExact = (c - a * x) / b;
        if (Math.abs(yExact - Math.round(yExact)) < 1e-9 && yExact >= -lim && yExact <= lim) {
          pts.push([x, Math.round(yExact)]);
        }
      }
    }
    if (pts.length >= 2) return [pts[0], pts[pts.length - 1]];
    // Fallback to half-unit grid points if fewer than 2 integer points exist in bounds
    var halfPts = [];
    for (x = -lim; x <= lim; x += 0.5) {
      if (b !== 0) {
        var yh = (c - a * x) / b;
        var yhRound = Math.round(yh * 2) / 2;
        if (Math.abs(yh - yhRound) < 1e-9 && yhRound >= -lim && yhRound <= lim) {
          halfPts.push([x, yhRound]);
        }
      }
    }
    if (halfPts.length >= 2) return [halfPts[0], halfPts[halfPts.length - 1]];
    if (b === 0 && a !== 0) {
      var xv = Math.max(-lim, Math.min(lim, Math.round((c / a) * 2) / 2));
      return [[xv, -4], [xv, 4]];
    }
    return [[0, 0], [1, 1]];
  }

  function makeInequalityPlotSpec(boundary, seedNum, exprLhs, exprRhs, coeffSign) {
    var ops = [
      { sym: '<', inclusive: false, dir: 'left', flip: '>' },
      { sym: '≤', inclusive: true, dir: 'left', flip: '≥' },
      { sym: '>', inclusive: false, dir: 'right', flip: '<' },
      { sym: '≥', inclusive: true, dir: 'right', flip: '≤' },
    ];
    var chosen = ops[Math.abs(Math.round(Number(seedNum) || 0)) % ops.length];
    var shownSym = coeffSign < 0 ? chosen.flip : chosen.sym;
    var ineqExpr = exprLhs + ' ' + shownSym + ' ' + exprRhs;
    var solLabel = 'x ' + chosen.sym + ' ' + boundary;
    return {
      kind: 'number_line_inequality',
      min: -10,
      max: 10,
      step: 0.5,
      boundary: boundary,
      inclusive: chosen.inclusive,
      direction: chosen.dir,
      inequalityExpr: ineqExpr,
      solutionLabel: solLabel,
      flippedByNegative: coeffSign < 0,
      plotPrompt: 'Interactive Number Line: graph the solution set for ' + ineqExpr + ' (set boundary circle open/closed + shade direction).',
    };
  }

  var STAGE1_STRATEGY_BY_SUBTYPE = {
    signed_int_add_sub: 'Rewrite subtracting a negative as adding its positive opposite, then combine signs carefully on a number line.',
    signed_int_mul_div: 'Multiply the absolute values first, then apply the sign rule: same signs give a positive product, different signs give a negative product.',
    rational_fraction_add_sub: 'Never add denominators directly. Find the Least Common Denominator (LCD) first, convert both fractions, then combine numerators.',
    rational_fraction_mul_div: 'Dividing by a fraction equals multiplying by its reciprocal (Keep-Change-Flip); track the negative sign before simplifying.',
    distributive_negative: 'Multiply the outside factor—including its negative sign—by EVERY term inside the parentheses.',
    combine_like_terms: 'Distribute both sets of parentheses first (watching any minus sign in front of parentheses), then combine x-terms and constants separately.',
    pemdas_signed: 'Follow order of operations: simplify inside parentheses first, then multiply before adding or subtracting.',
    two_step_signed: 'Isolate the variable term first by applying the inverse operation of the constant to both sides, then divide by the coefficient.',
    distributive_equation: 'Distribute the outside factor to both terms inside parentheses (or divide both sides by it first), then isolate the variable.',
    variables_both_sides: 'Collect all variable terms on one side and all constant terms on the other using inverse operations on both sides.',
    slope_two_points: 'Slope is rise over run: m = (y₂ − y₁) / (x₂ − x₁). Put the vertical y-change in the numerator and horizontal x-change in the denominator.',
    y_intercept_from_point_slope: 'Substitute the given slope m and ordered pair (x, y) into slope-intercept form y = mx + b, then isolate b.',
    standard_to_slope_intercept: 'Solve the linear equation for y to rewrite it in slope-intercept form y = mx + b, then read the coefficient of x.',
    system_substitution: 'Substitute the expression for y from the first equation directly into the second equation to get a single-variable equation in x.',
    system_elimination: 'Look for opposite y-coefficients and add the two equations vertically to eliminate y, then solve for x and back-substitute.',
    system_equal_values: 'Since both expressions equal y, set them equal to each other, solve for x, and substitute back to find the intersection (x, y).',
    exponent_laws: 'Match the exponent law to the structure: multiply same bases → add exponents; power of a power → multiply exponents; divide same bases → subtract exponents.',
    radical_simplify: 'Factor the radicand into the largest perfect square (4, 9, 16, 25, 36…) times a leftover factor, then take the square root of the perfect square.',
    scientific_notation: 'Multiply the front numbers and add the powers of 10, then adjust the decimal so the front mantissa lies between 1 and 10.',
    quadratic_solve_by_factoring: 'Find two numbers that multiply to the constant term c and add to the middle coefficient b, then apply the Zero Product Property.',
    quadratic_vertex: 'Find the axis of symmetry h = −b / (2a), then substitute x = h back into the quadratic equation to compute k.',
    quadratic_square_root_method: 'Take the square root of both sides—keeping BOTH the positive and negative (±) branches—then isolate x in each branch.',
    pythagorean_hypotenuse: 'Apply the Pythagorean Theorem a² + b² = c²: square both legs, sum the squares, and take the square root for the hypotenuse.',
    pythagorean_missing_leg: 'Because the hypotenuse c is given, rearrange a² + b² = c² to b² = c² − a², subtract the squares, and take the square root.',
    right_triangle_trig_ratio: 'Use SOH-CAH-TOA (sin = Opp/Hyp, cos = Adj/Hyp, tan = Opp/Adj) with the labeled right-triangle sides, then reduce to lowest terms.',
    stats_center_spread_outlier: 'Identify whether the question asks for a mean shift (Δ / n) or the Interquartile Range (IQR = Q3 − Q1 from the lower and upper halves).',
    two_way_conditional_prob: 'For conditional probability P(A | B), restrict your denominator strictly to the GIVEN group B rather than the grand total.',
    linear_regression_residual: 'Residual equals Actual y minus Predicted ŷ. Substitute x into the regression equation first to find ŷ, then subtract y − ŷ.',
    compound_independent_prob: 'Because the two events are independent, multiply their individual probabilities: P(A and B) = P(A) × P(B), then simplify.',
    sat_heart_algebra_param: 'A linear system has no solution when the lines are parallel: match the x- and y-coefficient ratio (k / a = d / b) with different constants.',
    sat_data_percent_rate: 'Apply sequential percent changes by multiplying factors in order: Final = Original × (1 + r₁) × (1 − r₂). Never add percents linearly.',
    sat_passport_advanced_func: 'Work from the inside out for composite functions g(f(t)), or expand using Outer + Inner terms carefully when matching polynomial coefficients.',
    sat_geom_trig_gridin: 'Use right-triangle relationships: find missing legs with a² + b² = c² before computing Area = ½bh, or apply sin(A) = cos(B) → A + B = 90°.',
  };

  function stripHintPrefix(text) {
    return String(text || '').replace(/^Step\s*\d+\s*\([^)]*\)\s*:\s*/i, '').trim();
  }

  function sanitizeStage1Text(text, answerStr) {
    var clean = stripHintPrefix(text);
    var ans = String(answerStr == null ? '' : answerStr).trim();
    if (!ans) return clean;
    if (clean.indexOf(ans) >= 0) {
      var escaped = ans.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      clean = clean.replace(new RegExp('(?:=|is|gives|→|->)\\s*' + escaped + '(?=\\b|\\.|,|\\s|$)', 'gi'), 'yields the target value');
      if (clean.indexOf(ans) >= 0) {
        clean = 'Identify the structure of the problem, write the governing rule or formula, and set up the first inverse or substitution step.';
      }
    }
    return clean;
  }

  function buildNearFinalCheck(problem, rawStep3) {
    var clean = stripHintPrefix(rawStep3);
    var ans = String(problem && problem.answer != null ? problem.answer : '').trim();
    if (ans && clean.indexOf(ans) >= 0) {
      var escaped = ans.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      var masked = clean.replace(new RegExp('(?:=|is|to|on|giving|get|→|->)\\s*' + escaped + '(?=\\.|,|\\s|$)', 'gi'), '→ verify your final simplified value');
      if (masked !== clean && masked.indexOf(ans) < 0) return masked;
      return 'Complete the final arithmetic simplification, double-check signs/units/reduced form, and substitute back into the original prompt to verify.';
    }
    return clean || 'Complete the final simplification and verify your answer against the original prompt.';
  }

  function buildProgressiveHintStages(problem) {
    if (!problem || typeof problem !== 'object') return [];
    var hints = Array.isArray(problem.hints) ? problem.hints : [];
    var subtype = String(problem.subtype || '');
    var rawStage1 = STAGE1_STRATEGY_BY_SUBTYPE[subtype] || hints[0] || 'Identify the governing math rule and set up your starting equation or formula.';
    var stage1Text = sanitizeStage1Text(rawStage1, problem.answer);
    var stage2Text = stripHintPrefix(hints[1] || hints[0] || 'Apply the main algebraic transformation step by step.');
    var stage3Text = buildNearFinalCheck(problem, hints[2] || hints[hints.length - 1] || '');
    return [
      { stage: 1, title: 'Step 1: Strategy & Setup', text: stage1Text, supportTag: 'hint_1' },
      { stage: 2, title: 'Step 2: Guided Transformation', text: stage2Text, supportTag: 'hint_2' },
      { stage: 3, title: 'Step 3: Near-Final Check', text: stage3Text, supportTag: 'hint_3' },
    ];
  }

  function generateHsRtiProblem(domainIdOrStep, seed, opts) {
    var dom = getHsRtiDomain(domainIdOrStep);
    var sNum = Math.abs(Math.round(Number(seed) || 1)) || 1;
    var rng = mulberry32(dom.step * 104729 + sNum * 7919 + 41);
    var ri = function (lo, hi) { return lo + Math.floor(rng() * (hi - lo + 1)); };
    var pick = function (arr) { return arr[Math.floor(rng() * arr.length)]; };
    var forcedSubtype = opts && opts.subtype ? String(opts.subtype) : '';
    var subtype = dom.subtypes.indexOf(forcedSubtype) >= 0
      ? forcedSubtype
      : dom.subtypes[sNum % dom.subtypes.length];

    var base = {
      id: 'hs-' + dom.domainId + '-s' + dom.step + '-seed' + sNum,
      activity: 'hs_rti_problem',
      step: dom.step,
      domainId: dom.domainId,
      domainLabel: dom.label,
      strand: dom.strand,
      standard: dom.standards[0],
      standards: dom.standards.slice(),
      prerequisites: dom.prerequisites.slice(),
      seed: sNum,
      subtype: subtype,
      inputKind: 'number',
      prompt: '',
      expression: '',
      word: '',
      answer: '',
      target: '',
      choices: [],
      hints: [],
      hint: '',
      workedExampleSteps: [],
      workedExample: '',
      misconceptionRules: [],
    };

    // -----------------------------------------------------------------------
    // DOMAIN 1 (Step 11): Signed Integers & Rational Fractions (7.NS.A.1, 7.NS.A.2)
    // -----------------------------------------------------------------------
    if (dom.domainId === 'hs_signed_rationals') {
      if (subtype === 'signed_int_add_sub') {
        base.standard = 'CCSS.7.NS.A.1';
        var a1 = -ri(3, 12);
        var b1 = ri(4, 15);
        if (a1 + b1 === 0) b1 += 2;
        var ans1 = a1 + b1; // a1 - (-b1)
        var doubleNegErr = a1 - b1;
        var signDropErr = -ans1;
        var addedMagErr = Math.abs(a1) + b1;
        base.expression = a1 + ' - (-' + b1 + ')';
        base.word = base.expression;
        base.prompt = 'Evaluate: ' + base.expression;
        base.answer = String(ans1);
        base.target = base.answer;
        base.hints = [
          'Step 1 (Strategy): Subtracting a negative number is the same as adding its opposite.',
          'Step 2 (Setup): Rewrite ' + a1 + ' - (-' + b1 + ') as ' + a1 + ' + ' + b1 + '.',
          'Step 3 (Finish): Start at ' + a1 + ' and move ' + b1 + ' units right past 0 to land on ' + ans1 + '.',
        ];
        base.workedExampleSteps = [
          'Start with ' + base.expression + '.',
          'Change subtracting a negative into adding a positive: ' + a1 + ' + ' + b1 + '.',
          'Since signs differ, subtract magnitudes (' + Math.max(Math.abs(a1), b1) + ' - ' + Math.min(Math.abs(a1), b1) + ') and keep the sign of the larger magnitude: ' + ans1 + '.',
        ];
        base.misconceptionRules = [
          { value: String(doubleNegErr), code: 'misconception_double_negative', label: 'Treated subtracting a negative as subtracting a positive', coaching: 'Subtracting a negative (−(−b)) moves RIGHT on the number line, not left. Rewrite −(−' + b1 + ') as +' + b1 + '.', prerequisiteDomainId: null },
          { value: String(signDropErr), code: 'misconception_sign_dropped', label: 'Correct distance but inverted sign', coaching: 'Check which number has the larger absolute value: |' + a1 + '| vs |' + b1 + '| determines the sign of the answer.', prerequisiteDomainId: null },
          { value: String(addedMagErr), code: 'misconception_added_magnitudes', label: 'Added absolute values when signs differed', coaching: 'Because ' + a1 + ' is negative and +' + b1 + ' is positive, they work in opposite directions—find their difference.', prerequisiteDomainId: null },
        ];
        base.choices = buildUniqueChoices(base.answer, base.misconceptionRules, rng, function (g) { return String(ans1 + g * 2); });
      } else if (subtype === 'signed_int_mul_div') {
        base.standard = 'CCSS.7.NS.A.2';
        var f1 = -ri(3, 9);
        var f2 = -ri(2, 8);
        var prod = f1 * f2;
        base.expression = '(' + f1 + ') × (' + f2 + ')';
        base.word = base.expression;
        base.prompt = 'Evaluate: ' + base.expression;
        base.answer = String(prod);
        base.target = base.answer;
        base.hints = [
          'Step 1 (Strategy): Multiply the absolute values first, then apply the sign rule for multiplication.',
          'Step 2 (Setup): |' + f1 + '| × |' + f2 + '| = ' + prod + '. Both factors are negative.',
          'Step 3 (Finish): A negative times a negative is positive, so the product is +' + prod + '.',
        ];
        base.workedExampleSteps = [
          'Multiply absolute values: ' + Math.abs(f1) + ' × ' + Math.abs(f2) + ' = ' + prod + '.',
          'Same signs (negative × negative) produce a positive result: ' + prod + '.',
        ];
        base.misconceptionRules = [
          { value: String(-prod), code: 'misconception_neg_times_neg', label: 'Negative × negative treated as negative', coaching: 'Multiplying two negative numbers reverses direction twice, giving a POSITIVE result (+' + prod + ').', prerequisiteDomainId: null },
          { value: String(f1 + f2), code: 'misconception_added_instead_of_multiplied', label: 'Added integers instead of multiplying', coaching: 'The symbol × means multiplication, not addition. Multiply ' + Math.abs(f1) + ' × ' + Math.abs(f2) + '.', prerequisiteDomainId: null },
          { value: String(prod + Math.abs(f1)), code: 'misconception_fact_slip', label: 'Multiplication fact slip', coaching: 'Double-check ' + Math.abs(f1) + ' × ' + Math.abs(f2) + ' using partial products or skip counting.', prerequisiteDomainId: null },
        ];
        base.choices = buildUniqueChoices(base.answer, base.misconceptionRules, rng, function (g) { return String(prod + g * 3); });
      } else if (subtype === 'rational_fraction_add_sub') {
        base.standard = 'CCSS.7.NS.A.1';
        base.inputKind = 'fraction';
        var pairs = [[2, 3], [3, 4], [2, 5], [3, 5], [4, 6], [3, 8], [4, 5], [2, 6]];
        var dp = pick(pairs);
        var d1 = dp[0], d2 = dp[1];
        var n1 = ri(1, d1 - 1);
        var n2 = ri(1, d2 - 1);
        var sign1 = pick([-1, 1]);
        var sn1 = sign1 * n1;
        var lcd = (d1 * d2) / gcd(d1, d2);
        var sumNum = sn1 * (lcd / d1) + n2 * (lcd / d2);
        if (sumNum === 0) { n2 = (n2 % (d2 - 1)) + 1; sumNum = sn1 * (lcd / d1) + n2 * (lcd / d2); }
        var ansFrac = reduceFrac(sumNum, lcd);
        var addedDenRaw = (sn1 + n2) + '/' + (d1 + d2);
        var addedDenRed = reduceFrac(sn1 + n2, d1 + d2);
        var oppSign = reduceFrac(-ansFrac.num, ansFrac.den);
        var wrongSub = reduceFrac(sn1 * (lcd / d1) - n2 * (lcd / d2), lcd);
        base.expression = sn1 + '/' + d1 + ' + ' + n2 + '/' + d2;
        base.word = base.expression;
        base.prompt = 'Compute and simplify: ' + base.expression;
        base.answer = ansFrac.str;
        base.target = ansFrac.str;
        base.hints = [
          'Step 1 (Strategy): Never add denominators directly. Find the Least Common Denominator (LCD) of ' + d1 + ' and ' + d2 + '.',
          'Step 2 (Setup): The LCD is ' + lcd + '. Rewrite as ' + (sn1 * (lcd / d1)) + '/' + lcd + ' + ' + (n2 * (lcd / d2)) + '/' + lcd + '.',
          'Step 3 (Finish): Add the numerators (' + (sn1 * (lcd / d1)) + ' + ' + (n2 * (lcd / d2)) + ' = ' + sumNum + ') over ' + lcd + ', then simplify to ' + ansFrac.str + '.',
        ];
        base.workedExampleSteps = [
          'Find LCD(' + d1 + ', ' + d2 + ') = ' + lcd + '.',
          'Convert both fractions: ' + sn1 + '/' + d1 + ' = ' + (sn1 * (lcd / d1)) + '/' + lcd + ', and ' + n2 + '/' + d2 + ' = ' + (n2 * (lcd / d2)) + '/' + lcd + '.',
          'Combine numerators over ' + lcd + ': ' + sumNum + '/' + lcd + (ansFrac.str !== (sumNum + '/' + lcd) ? (' = ' + ansFrac.str) : '') + '.',
        ];
        base.misconceptionRules = [
          { value: addedDenRaw, altValue: addedDenRed.str, code: 'misconception_added_denominators', label: 'Added denominators instead of finding LCD', coaching: 'You added the denominators (' + d1 + ' + ' + d2 + ' = ' + (d1 + d2) + '). Fractions must have a common denominator (LCD = ' + lcd + ') before adding numerators!', prerequisiteDomainId: null },
          { value: oppSign.str, code: 'misconception_sign_dropped', label: 'Dropped or flipped the negative sign', coaching: 'Track the sign on ' + sn1 + '/' + d1 + ' when combining numerators.', prerequisiteDomainId: null },
          { value: wrongSub.str, code: 'misconception_wrong_operation', label: 'Subtracted numerators instead of adding', coaching: 'Combine ' + (sn1 * (lcd / d1)) + ' + ' + (n2 * (lcd / d2)) + ' carefully over the common denominator ' + lcd + '.', prerequisiteDomainId: null },
        ];
        base.choices = buildUniqueChoices(base.answer, base.misconceptionRules, rng, function (g) { return reduceFrac(sumNum + g, lcd).str; });
      } else {
        base.standard = 'CCSS.7.NS.A.2';
        base.inputKind = 'fraction';
        var aN = -ri(1, 5), aD = pick([2, 3, 4, 5, 6]);
        var bN = ri(1, 4), bD = pick([3, 4, 5, 6]);
        var ansDiv = reduceFrac(aN * bD, aD * bN);
        var noRecip = reduceFrac(aN * bN, aD * bD);
        var posSign = reduceFrac(Math.abs(ansDiv.num), ansDiv.den);
        var invAns = reduceFrac(ansDiv.den * (ansDiv.num < 0 ? -1 : 1), Math.abs(ansDiv.num));
        base.expression = '(' + aN + '/' + aD + ') ÷ (' + bN + '/' + bD + ')';
        base.word = base.expression;
        base.prompt = 'Divide and simplify: ' + base.expression;
        base.answer = ansDiv.str;
        base.target = ansDiv.str;
        base.hints = [
          'Step 1 (Strategy): Dividing by a fraction is the same as multiplying by its reciprocal (Keep-Change-Flip).',
          'Step 2 (Setup): Rewrite as (' + aN + '/' + aD + ') × (' + bD + '/' + bN + ').',
          'Step 3 (Finish): Multiply numerators (' + (aN * bD) + ') and denominators (' + (aD * bN) + '), then simplify to ' + ansDiv.str + '.',
        ];
        base.workedExampleSteps = [
          'Multiply by the reciprocal of ' + bN + '/' + bD + ', which is ' + bD + '/' + bN + '.',
          '(' + aN + ' × ' + bD + ') / (' + aD + ' × ' + bN + ') = ' + (aN * bD) + '/' + (aD * bN) + '.',
          'Simplify to lowest terms: ' + ansDiv.str + '.',
        ];
        base.misconceptionRules = [
          { value: noRecip.str, code: 'misconception_forgot_reciprocal', label: 'Multiplied straight across without taking reciprocal', coaching: 'To divide by ' + bN + '/' + bD + ', flip the second fraction to ' + bD + '/' + bN + ' before multiplying!', prerequisiteDomainId: null },
          { value: posSign.str, code: 'misconception_sign_dropped', label: 'Dropped negative sign on quotient', coaching: 'A negative divided by a positive is NEGATIVE.', prerequisiteDomainId: null },
          { value: invAns.str, code: 'misconception_inverted_first_fraction', label: 'Flipped the first fraction instead of the divisor', coaching: 'Keep the first fraction (' + aN + '/' + aD + ') unchanged and only flip the second fraction.', prerequisiteDomainId: null },
        ];
        base.choices = buildUniqueChoices(base.answer, base.misconceptionRules, rng, function (g) { return reduceFrac(ansDiv.num - g, ansDiv.den).str; });
      }
    }

    // -----------------------------------------------------------------------
    // DOMAIN 2 (Step 12): Order of Operations, Expressions & Distributive Property (7.EE.A.1)
    // -----------------------------------------------------------------------
    else if (dom.domainId === 'hs_expressions_distributive') {
      base.standard = 'CCSS.7.EE.A.1';
      if (subtype === 'distributive_negative') {
        base.inputKind = 'expression';
        var k = -ri(2, 6);
        var coef = ri(2, 5);
        var cst = -ri(2, 7); // -k_abs(coef*x - cst_abs)
        var finalA = k * coef;
        var finalB = k * cst; // positive!
        var signDistErrB = -finalB; // forgot neg * neg = pos
        var forgotSecondB = cst; // forgot to multiply second term at all
        var combinedUnlike = finalA + finalB;
        base.expression = k + '(' + coef + 'x - ' + Math.abs(cst) + ')';
        base.word = base.expression;
        base.prompt = 'Distribute and simplify: ' + base.expression;
        base.answer = fmtLinearExpr(finalA, finalB);
        base.target = base.answer;
        base.hints = [
          'Step 1 (Strategy): Multiply the factor ' + k + ' (including its negative sign!) by EVERY term inside the parentheses.',
          'Step 2 (Setup): Compute (' + k + ')(' + coef + 'x) and (' + k + ')(' + cst + ').',
          'Step 3 (Finish): (' + k + ')(' + coef + 'x) = ' + finalA + 'x, and (' + k + ')(' + cst + ') = +' + finalB + ', giving ' + base.answer + '.',
        ];
        base.workedExampleSteps = [
          'Distribute ' + k + ' to ' + coef + 'x: ' + k + ' × ' + coef + 'x = ' + finalA + 'x.',
          'Distribute ' + k + ' to ' + cst + ': (' + k + ') × (' + cst + ') = +' + finalB + ' (negative × negative = positive).',
          'Combine into simplified form: ' + base.answer + '.',
        ];
        base.misconceptionRules = [
          { value: fmtLinearExpr(finalA, signDistErrB), code: 'misconception_sign_distribution', label: 'Sign-distribution error on second term', coaching: 'Watch the negative sign! Multiplying ' + k + ' by ' + cst + ' gives POSITIVE ' + finalB + ', not ' + signDistErrB + '.', prerequisiteDomainId: 'hs_signed_rationals' },
          { value: fmtLinearExpr(finalA, forgotSecondB), code: 'misconception_forgot_second_term', label: 'Forgot to distribute factor to constant term', coaching: 'You multiplied ' + k + ' by ' + coef + 'x, but also multiply ' + k + ' by ' + cst + ' inside the parentheses!', prerequisiteDomainId: 'hs_signed_rationals' },
          { value: String(combinedUnlike) + 'x', code: 'misconception_combined_unlike_terms', label: 'Combined x-term with constant term', coaching: 'Terms with x (' + finalA + 'x) and plain constants (' + finalB + ') are unlike terms and cannot be combined.', prerequisiteDomainId: null },
        ];
        base.choices = buildUniqueChoices(base.answer, base.misconceptionRules, rng, function (g) { return fmtLinearExpr(finalA + g, finalB); });
      } else if (subtype === 'combine_like_terms') {
        base.inputKind = 'expression';
        var a2 = ri(2, 5), b2 = ri(1, 5);
        var c2 = ri(2, 4), d2 = ri(2, 6);
        if (a2 === c2) a2 += 2;
        // a2(x + b2) - c2(x - d2)
        var resA = a2 - c2;
        var resB = a2 * b2 + c2 * d2;
        var signDistErr = fmtLinearExpr(resA, a2 * b2 - c2 * d2);
        var addedXErr = fmtLinearExpr(a2 + c2, resB);
        var noDistErr = fmtLinearExpr(resA, b2 + d2);
        base.expression = a2 + '(x + ' + b2 + ') - ' + c2 + '(x - ' + d2 + ')';
        base.word = base.expression;
        base.prompt = 'Expand and combine like terms: ' + base.expression;
        base.answer = fmtLinearExpr(resA, resB);
        base.target = base.answer;
        base.hints = [
          'Step 1 (Strategy): Distribute BOTH sets of parentheses first, paying close attention to the minus sign before ' + c2 + '.',
          'Step 2 (Setup): ' + a2 + 'x + ' + (a2 * b2) + ' - ' + c2 + 'x + ' + (c2 * d2) + ' (since −' + c2 + ' × −' + d2 + ' = +' + (c2 * d2) + ').',
          'Step 3 (Finish): Combine x-terms (' + a2 + 'x − ' + c2 + 'x = ' + resA + 'x) and constants (' + (a2 * b2) + ' + ' + (c2 * d2) + ' = ' + resB + ').',
        ];
        base.workedExampleSteps = [
          'First group: ' + a2 + '(x + ' + b2 + ') = ' + a2 + 'x + ' + (a2 * b2) + '.',
          'Second group: −' + c2 + '(x − ' + d2 + ') = −' + c2 + 'x + ' + (c2 * d2) + '.',
          'Combine like terms: (' + a2 + ' − ' + c2 + ')x + (' + (a2 * b2) + ' + ' + (c2 * d2) + ') = ' + base.answer + '.',
        ];
        base.misconceptionRules = [
          { value: signDistErr, code: 'misconception_sign_distribution', label: 'Sign-distribution error on −c(−d)', coaching: 'Distributing −' + c2 + ' to −' + d2 + ' gives +' + (c2 * d2) + ', not −' + (c2 * d2) + '!', prerequisiteDomainId: 'hs_signed_rationals' },
          { value: addedXErr, code: 'misconception_sign_dropped', label: 'Added x-coefficients instead of subtracting', coaching: 'The second group has −' + c2 + 'x, so subtract: ' + a2 + 'x − ' + c2 + 'x = ' + resA + 'x.', prerequisiteDomainId: 'hs_signed_rationals' },
          { value: noDistErr, code: 'misconception_forgot_second_term', label: 'Forgot to multiply constants when distributing', coaching: 'Multiply the outside numbers by the constants too: ' + a2 + '×' + b2 + ' and −' + c2 + '×(−' + d2 + ').', prerequisiteDomainId: null },
        ];
        base.choices = buildUniqueChoices(base.answer, base.misconceptionRules, rng, function (g) { return fmtLinearExpr(resA, resB + g * 2); });
      } else {
        // pemdas_signed: p - q(r - s)
        var p = ri(4, 14), q = ri(2, 5), r = ri(1, 5), sVal = ri(6, 11);
        var inner = r - sVal; // negative
        var ansP = p - q * inner;
        var leftToRight = (p - q) * inner;
        var signFlip = p + q * inner;
        base.expression = p + ' - ' + q + '(' + r + ' - ' + sVal + ')';
        base.word = base.expression;
        base.prompt = 'Evaluate using order of operations: ' + base.expression;
        base.answer = String(ansP);
        base.target = base.answer;
        base.hints = [
          'Step 1 (Strategy): Parentheses first, then multiplication, then addition/subtraction (do NOT subtract ' + p + ' − ' + q + ' first).',
          'Step 2 (Setup): Inside parentheses: ' + r + ' − ' + sVal + ' = ' + inner + '. Now compute ' + p + ' − ' + q + '(' + inner + ').',
          'Step 3 (Finish): −' + q + ' × (' + inner + ') = +' + (-q * inner) + ', so ' + p + ' + ' + (-q * inner) + ' = ' + ansP + '.',
        ];
        base.workedExampleSteps = [
          'Evaluate parentheses: ' + r + ' − ' + sVal + ' = ' + inner + '.',
          'Multiply before subtracting: −' + q + '(' + inner + ') = +' + (-q * inner) + '.',
          'Add: ' + p + ' + ' + (-q * inner) + ' = ' + ansP + '.',
        ];
        base.misconceptionRules = [
          { value: String(leftToRight), code: 'misconception_left_to_right_pemdas', label: 'Subtracted before multiplying (violated PEMDAS)', coaching: 'Multiplication binds tighter than subtraction: compute −' + q + '(' + inner + ') BEFORE combining with ' + p + '!', prerequisiteDomainId: 'hs_signed_rationals' },
          { value: String(signFlip), code: 'misconception_sign_distribution', label: 'Sign error multiplying −' + q + ' by ' + inner, coaching: 'Subtracting a negative product (−' + q + ' × ' + inner + ') adds +' + (-q * inner) + ' to ' + p + '.', prerequisiteDomainId: 'hs_signed_rationals' },
          { value: String(p - q * Math.abs(inner)), code: 'misconception_dropped_inner_negative', label: 'Dropped negative sign inside parentheses', coaching: 'Notice ' + r + ' − ' + sVal + ' is NEGATIVE (' + inner + '), not +' + Math.abs(inner) + '.', prerequisiteDomainId: 'hs_signed_rationals' },
        ];
        base.choices = buildUniqueChoices(base.answer, base.misconceptionRules, rng, function (g) { return String(ansP + g * 3); });
      }
    }

    // -----------------------------------------------------------------------
    // DOMAIN 3 (Step 13): Multi-Step Linear Equations (8.EE.C.7, HSA.REI.B.3)
    // -----------------------------------------------------------------------
    else if (dom.domainId === 'hs_linear_equations') {
      if (subtype === 'two_step_signed') {
        base.standard = 'CCSS.8.EE.C.7';
        var a3 = pick([-5, -4, -3, -2, 3, 4, 5]);
        var x3 = pick([-6, -5, -4, -3, -2, 2, 3, 4, 5, 6]);
        var b3 = pick([-9, -7, -5, -4, 4, 5, 7, 9]);
        var c3 = a3 * x3 + b3;
        var forgotInvert = reduceFrac(c3 + b3, a3);
        var signDrop = -x3;
        base.expression = a3 + 'x' + fmtSignedTerm(b3, false) + ' = ' + c3;
        base.word = base.expression;
        base.prompt = 'Solve for x: ' + base.expression;
        base.answer = String(x3);
        base.target = 'x=' + x3;
        base.hints = [
          'Step 1 (Strategy): Isolate the x-term by doing the INVERSE operation of ' + (b3 > 0 ? ('+' + b3) : b3) + ' on both sides.',
          'Step 2 (Setup): ' + (b3 > 0 ? ('Subtract ' + b3) : ('Add ' + Math.abs(b3))) + ' on both sides to get ' + a3 + 'x = ' + (c3 - b3) + '.',
          'Step 3 (Finish): Divide both sides by ' + a3 + ': x = ' + (c3 - b3) + ' ÷ (' + a3 + ') = ' + x3 + '.',
        ];
        base.workedExampleSteps = [
          'Start with ' + base.expression + '.',
          (b3 > 0 ? ('Subtract ' + b3) : ('Add ' + Math.abs(b3))) + ' on both sides: ' + a3 + 'x = ' + (c3 - b3) + '.',
          'Divide by ' + a3 + ': x = ' + x3 + '.',
        ];
        base.misconceptionRules = [
          { value: forgotInvert.str, code: 'misconception_forgot_invert_sign', label: 'Forgot to invert sign when moving constant across "="', coaching: 'When moving ' + (b3 > 0 ? ('+' + b3) : b3) + ' across "=", apply the opposite sign (' + (b3 > 0 ? ('−' + b3) : ('+' + Math.abs(b3))) + ') to both sides!', prerequisiteDomainId: 'hs_signed_rationals' },
          { value: String(signDrop), code: 'misconception_sign_dropped', label: 'Sign error when dividing by coefficient', coaching: 'Check the signs when dividing ' + (c3 - b3) + ' by ' + a3 + ': same signs = positive, opposite signs = negative.', prerequisiteDomainId: 'hs_signed_rationals' },
          { value: String(c3 - b3), code: 'misconception_forgot_divide', label: 'Stopped before dividing by coefficient', coaching: 'You found ' + a3 + 'x = ' + (c3 - b3) + '. One last step: divide both sides by ' + a3 + '.', prerequisiteDomainId: null },
        ];
        base.choices = buildUniqueChoices(base.answer, base.misconceptionRules, rng, function (g) { return String(x3 + g); });
        base.plotSpec = makeInequalityPlotSpec(x3, sNum, a3 + 'x' + fmtSignedTerm(b3, false), String(c3), a3);
      } else if (subtype === 'distributive_equation') {
        base.standard = 'CCSS.HSA.REI.B.3';
        var k3 = pick([-4, -3, -2, 2, 3, 4]);
        var x3b = pick([-5, -4, -3, -2, 2, 3, 4, 5]);
        var b3b = pick([-5, -4, -3, -2, 2, 3, 4, 5]);
        var rhs = k3 * (x3b + b3b);
        var distErrX = reduceFrac(rhs - b3b, k3); // forgot to multiply b3b by k3
        var signDistErrX = reduceFrac(rhs + k3 * b3b, k3); // flipped sign of k3*b3b
        base.expression = k3 + '(x' + fmtSignedTerm(b3b, false) + ') = ' + rhs;
        base.word = base.expression;
        base.prompt = 'Solve for x: ' + base.expression;
        base.answer = String(x3b);
        base.target = 'x=' + x3b;
        base.hints = [
          'Step 1 (Strategy): Either distribute ' + k3 + ' to BOTH terms inside parentheses, or divide both sides by ' + k3 + ' first.',
          'Step 2 (Setup): Distributing gives ' + k3 + 'x' + fmtSignedTerm(k3 * b3b, false) + ' = ' + rhs + '.',
          'Step 3 (Finish): Isolate ' + k3 + 'x = ' + (k3 * x3b) + ', then divide by ' + k3 + ' to get x = ' + x3b + '.',
        ];
        base.workedExampleSteps = [
          'Distribute ' + k3 + ': ' + k3 + 'x' + fmtSignedTerm(k3 * b3b, false) + ' = ' + rhs + '.',
          'Move the constant using its inverse sign: ' + k3 + 'x = ' + (rhs - k3 * b3b) + '.',
          'Divide by ' + k3 + ': x = ' + x3b + '.',
        ];
        base.misconceptionRules = [
          { value: distErrX.str, code: 'misconception_sign_distribution', label: 'Did not distribute coefficient to constant inside parentheses', coaching: 'Remember to multiply ' + k3 + ' by BOTH x and ' + b3b + ' (giving ' + (k3 * b3b) + ')!', prerequisiteDomainId: 'hs_expressions_distributive' },
          { value: signDistErrX.str, code: 'misconception_forgot_invert_sign', label: 'Forgot to invert sign when moving constant across "="', coaching: 'Check the sign when moving ' + (k3 * b3b) + ' across the equals sign!', prerequisiteDomainId: 'hs_expressions_distributive' },
          { value: String(-x3b), code: 'misconception_sign_dropped', label: 'Sign error on final solution', coaching: 'Substitute x = ' + x3b + ' back into ' + base.expression + ' to verify both sides match.', prerequisiteDomainId: 'hs_signed_rationals' },
        ];
        base.choices = buildUniqueChoices(base.answer, base.misconceptionRules, rng, function (g) { return String(x3b + g * 2); });
        base.plotSpec = makeInequalityPlotSpec(x3b, sNum + 1, k3 + '(x' + fmtSignedTerm(b3b, false) + ')', String(rhs), k3);
      } else {
        // variables_both_sides: a*x + b = c*x + d
        base.standard = 'CCSS.HSA.REI.B.3';
        var cA = ri(4, 8);
        var cC = ri(1, cA - 2);
        var x3c = pick([-5, -4, -3, -2, 2, 3, 4, 5, 6]);
        var b3c = pick([-8, -6, -4, -3, 3, 4, 6, 8]);
        var d3c = (cA - cC) * x3c + b3c;
        var addedVarErr = reduceFrac(d3c - b3c, cA + cC);
        var forgotInvertConst = reduceFrac(d3c + b3c, cA - cC);
        base.expression = cA + 'x' + fmtSignedTerm(b3c, false) + ' = ' + (cC === 1 ? 'x' : (cC + 'x')) + fmtSignedTerm(d3c, false);
        base.word = base.expression;
        base.prompt = 'Solve for x: ' + base.expression;
        base.answer = String(x3c);
        base.target = 'x=' + x3c;
        base.hints = [
          'Step 1 (Strategy): Collect all x-terms on one side and constants on the other by applying inverse operations.',
          'Step 2 (Setup): Subtract ' + cC + 'x from both sides to get ' + (cA - cC) + 'x' + fmtSignedTerm(b3c, false) + ' = ' + d3c + '.',
          'Step 3 (Finish): ' + (b3c > 0 ? ('Subtract ' + b3c) : ('Add ' + Math.abs(b3c))) + ' on both sides (' + (cA - cC) + 'x = ' + (d3c - b3c) + '), then divide by ' + (cA - cC) + '.',
        ];
        base.workedExampleSteps = [
          'Subtract ' + cC + 'x from both sides: ' + (cA - cC) + 'x' + fmtSignedTerm(b3c, false) + ' = ' + d3c + '.',
          (b3c > 0 ? ('Subtract ' + b3c) : ('Add ' + Math.abs(b3c))) + ' on both sides: ' + (cA - cC) + 'x = ' + (d3c - b3c) + '.',
          'Divide by ' + (cA - cC) + ': x = ' + x3c + '.',
        ];
        base.misconceptionRules = [
          { value: addedVarErr.str, code: 'misconception_forgot_invert_sign', label: 'Added variable term across "=" instead of subtracting', coaching: 'To move +' + cC + 'x across "=", SUBTRACT ' + cC + 'x from both sides (' + cA + 'x − ' + cC + 'x = ' + (cA - cC) + 'x)!', prerequisiteDomainId: 'hs_expressions_distributive' },
          { value: forgotInvertConst.str, code: 'misconception_forgot_invert_sign', label: 'Forgot to invert sign of constant across "="', coaching: 'Invert the sign of ' + b3c + ' when moving it to the right side of the equation.', prerequisiteDomainId: 'hs_signed_rationals' },
          { value: String(-x3c), code: 'misconception_sign_dropped', label: 'Opposite sign on solution', coaching: 'Check your subtraction order: ' + d3c + ' − (' + b3c + ') = ' + (d3c - b3c) + '.', prerequisiteDomainId: 'hs_signed_rationals' },
        ];
        base.choices = buildUniqueChoices(base.answer, base.misconceptionRules, rng, function (g) { return String(x3c + g); });
        base.plotSpec = makeInequalityPlotSpec(x3c, sNum + 2, cA + 'x' + fmtSignedTerm(b3c, false), (cC === 1 ? 'x' : (cC + 'x')) + fmtSignedTerm(d3c, false), cA - cC);
      }
    }

    // -----------------------------------------------------------------------
    // DOMAIN 4 (Step 14): Slope, Intercepts & Linear Graphing (8.F.B.4, HSF.IF.C.7)
    // -----------------------------------------------------------------------
    else if (dom.domainId === 'hs_slope_linear_graphing') {
      if (subtype === 'slope_two_points') {
        base.standard = 'CCSS.8.F.B.4';
        base.inputKind = 'fraction';
        var x1 = ri(-5, 3);
        var dx = pick([2, 3, 4, 5, 6]);
        var dy = pick([-9, -8, -6, -5, -4, -3, 3, 4, 5, 6, 8, 9]);
        if (Math.abs(dy) === dx) dy += 1;
        var y1 = ri(-5, 6);
        var x2 = x1 + dx, y2 = y1 + dy;
        var slopeF = reduceFrac(dy, dx);
        var swappedF = reduceFrac(dx, dy);
        var negSlopeF = reduceFrac(-dy, dx);
        var addedCoordsF = reduceFrac(y2 + y1, (x2 + x1) || 1);
        base.expression = 'Slope through (' + x1 + ', ' + y1 + ') and (' + x2 + ', ' + y2 + ')';
        base.word = '(' + x1 + ',' + y1 + ') to (' + x2 + ',' + y2 + ')';
        base.prompt = 'Find the slope m of the line passing through (' + x1 + ', ' + y1 + ') and (' + x2 + ', ' + y2 + ').';
        base.answer = slopeF.str;
        base.target = slopeF.str;
        base.hints = [
          'Step 1 (Strategy): Slope is rise over run: m = (y2 − y1) / (x2 − x1). Put the y-difference on TOP.',
          'Step 2 (Setup): m = (' + y2 + ' − ' + (y1 < 0 ? ('(' + y1 + ')') : y1) + ') / (' + x2 + ' − ' + (x1 < 0 ? ('(' + x1 + ')') : x1) + ') = ' + dy + '/' + dx + '.',
          'Step 3 (Finish): Simplify ' + dy + '/' + dx + ' to lowest terms: ' + slopeF.str + '.',
        ];
        base.workedExampleSteps = [
          'Compute rise (Δy) = ' + y2 + ' − (' + y1 + ') = ' + dy + '.',
          'Compute run (Δx) = ' + x2 + ' − (' + x1 + ') = ' + dx + '.',
          'Divide rise by run and simplify: ' + dy + '/' + dx + ' = ' + slopeF.str + '.',
        ];
        base.misconceptionRules = [
          { value: swappedF.str, code: 'misconception_swapped_rise_run', label: 'Swapped rise and run (computed Δx / Δy)', coaching: 'Careful! You put run over rise (' + dx + '/' + dy + '). Slope is always RISE (Δy) on top over RUN (Δx) on bottom!', prerequisiteDomainId: 'hs_signed_rationals' },
          { value: negSlopeF.str, code: 'misconception_inconsistent_point_order', label: 'Subtracted points in inconsistent order (sign flipped)', coaching: 'Subtract in the SAME direction for top and bottom: (y2 − y1) over (x2 − x1).', prerequisiteDomainId: 'hs_signed_rationals' },
          { value: addedCoordsF.str, code: 'misconception_added_coordinates', label: 'Added coordinates instead of subtracting', coaching: 'Slope measures CHANGE between points, so subtract y2 − y1 and x2 − x1.', prerequisiteDomainId: 'hs_signed_rationals' },
        ];
        base.choices = buildUniqueChoices(base.answer, base.misconceptionRules, rng, function (g) { return reduceFrac(dy + g, dx).str; });
        var lineA4a = slopeF.num, lineB4a = -slopeF.den, lineC4a = slopeF.num * x1 - slopeF.den * y1;
        var gridPts4a = (x1 >= -8 && x1 <= 8 && y1 >= -8 && y1 <= 8 && x2 >= -8 && x2 <= 8 && y2 >= -8 && y2 <= 8)
          ? [[x1, y1], [x2, y2]]
          : findLineGridPoints(lineA4a, lineB4a, lineC4a, 8);
        base.plotSpec = {
          kind: 'coordinate_line',
          min: -8,
          max: 8,
          step: 0.5,
          a: lineA4a,
          b: lineB4a,
          c: lineC4a,
          slopeNum: slopeF.num,
          slopeDen: slopeF.den,
          targetPoints: gridPts4a,
          equationLabel: 'Line through (' + x1 + ', ' + y1 + ') and (' + x2 + ', ' + y2 + ')',
          plotPrompt: 'Interactive Coordinate Plane: plot 2 points on the line through (' + x1 + ', ' + y1 + ') with slope m = ' + slopeF.str + ' to graph the line.',
        };
      } else if (subtype === 'y_intercept_from_point_slope') {
        base.standard = 'CCSS.8.F.B.4';
        var m4 = pick([-3, -2, 2, 3]);
        var px = pick([-3, -2, 2, 3]);
        var b4 = pick([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]);
        var py = m4 * px + b4;
        var forgotInvB = py + m4 * px;
        var swappedXYB = px - m4 * py;
        base.expression = 'm = ' + m4 + ', point (' + px + ', ' + py + ') -> b';
        base.word = 'm=' + m4 + ' through (' + px + ',' + py + ')';
        base.prompt = 'A line has slope m = ' + m4 + ' and passes through (' + px + ', ' + py + '). Find its y-intercept b.';
        base.answer = String(b4);
        base.target = 'b=' + b4;
        base.hints = [
          'Step 1 (Strategy): Substitute m, x, and y into slope-intercept form y = mx + b.',
          'Step 2 (Setup): ' + py + ' = (' + m4 + ')(' + px + ') + b → ' + py + ' = ' + (m4 * px) + ' + b.',
          'Step 3 (Finish): Isolate b by subtracting ' + (m4 * px) + ' from ' + py + ': b = ' + b4 + '.',
        ];
        base.workedExampleSteps = [
          'Plug m = ' + m4 + ', x = ' + px + ', y = ' + py + ' into y = mx + b.',
          py + ' = ' + (m4 * px) + ' + b.',
          'Subtract ' + (m4 * px) + ' from both sides: b = ' + b4 + '.',
        ];
        base.misconceptionRules = [
          { value: String(forgotInvB), code: 'misconception_forgot_invert_sign', label: 'Added mx instead of subtracting mx to isolate b', coaching: 'To move ' + (m4 * px) + ' across "=", subtract it from ' + py + ': b = ' + py + ' − (' + (m4 * px) + ') = ' + b4 + '.', prerequisiteDomainId: 'hs_linear_equations' },
          { value: String(swappedXYB), code: 'misconception_swapped_x_y', label: 'Swapped x and y when plugging into y = mx + b', coaching: 'In (' + px + ', ' + py + '), the FIRST number is x = ' + px + ' and the SECOND number is y = ' + py + '.', prerequisiteDomainId: 'hs_linear_equations' },
          { value: String(-b4), code: 'misconception_sign_dropped', label: 'Sign error on y-intercept', coaching: 'Check the sign: ' + py + ' − (' + (m4 * px) + ') = ' + b4 + '.', prerequisiteDomainId: 'hs_signed_rationals' },
        ];
        base.choices = buildUniqueChoices(base.answer, base.misconceptionRules, rng, function (g) { return String(b4 + g * 2); });
        base.plotSpec = {
          kind: 'coordinate_line',
          min: -8,
          max: 8,
          step: 0.5,
          a: m4,
          b: -1,
          c: -b4,
          slopeNum: m4,
          slopeDen: 1,
          intercept: b4,
          targetPoints: [[0, b4], [1, m4 + b4]],
          equationLabel: 'y = ' + fmtLinearExpr(m4, b4),
          plotPrompt: 'Interactive Coordinate Plane: plot the y-intercept and a second point on y = ' + m4 + 'x + b passing through (' + px + ', ' + py + ').',
        };
      } else {
        // standard_to_slope_intercept: Ax + By = C -> find slope m
        base.standard = 'CCSS.HSF.IF.C.7';
        base.inputKind = 'fraction';
        var A4 = pick([2, 3, 4, 5, 6]);
        var B4 = pick([-5, -4, -3, -2, 2, 3, 4, 5]);
        if (Math.abs(B4) === A4) B4 = B4 > 0 ? B4 + 1 : B4 - 1;
        var C4 = Math.abs(B4) * ri(2, 5);
        var ansM = reduceFrac(-A4, B4);
        var forgotSignM = reduceFrac(A4, B4);
        var swappedM = reduceFrac(-B4, A4);
        base.expression = A4 + 'x' + fmtSignedTerm(B4, false) + 'y = ' + C4;
        base.word = base.expression;
        base.prompt = 'Find the slope m of the line given by ' + base.expression + '.';
        base.answer = ansM.str;
        base.target = ansM.str;
        base.hints = [
          'Step 1 (Strategy): Solve the equation for y to put it in y = mx + b form.',
          'Step 2 (Setup): Subtract ' + A4 + 'x from both sides: ' + B4 + 'y = -' + A4 + 'x + ' + C4 + '.',
          'Step 3 (Finish): Divide every term by ' + B4 + '. The coefficient of x is m = ' + (-A4) + '/' + B4 + ' = ' + ansM.str + '.',
        ];
        base.workedExampleSteps = [
          'Move ' + A4 + 'x to the right side: ' + B4 + 'y = -' + A4 + 'x + ' + C4 + '.',
          'Divide by ' + B4 + ': y = (' + ansM.str + ')x + ' + reduceFrac(C4, B4).str + '.',
          'Read the slope m = ' + ansM.str + '.',
        ];
        base.misconceptionRules = [
          { value: forgotSignM.str, code: 'misconception_forgot_invert_sign', label: 'Forgot to flip sign of Ax when moving across "="', coaching: 'Moving +' + A4 + 'x to the right side makes it −' + A4 + 'x before dividing by ' + B4 + '!', prerequisiteDomainId: 'hs_linear_equations' },
          { value: swappedM.str, code: 'misconception_swapped_rise_run', label: 'Divided B by A instead of −A by B', coaching: 'Divide by the coefficient of y (' + B4 + '), so m = −A/B = ' + ansM.str + '.', prerequisiteDomainId: 'hs_linear_equations' },
          { value: String(-A4), code: 'misconception_forgot_divide', label: 'Forgot to divide by coefficient of y', coaching: 'After getting ' + B4 + 'y = −' + A4 + 'x + ' + C4 + ', remember to divide by ' + B4 + '.', prerequisiteDomainId: 'hs_linear_equations' },
        ];
        base.choices = buildUniqueChoices(base.answer, base.misconceptionRules, rng, function (g) { return reduceFrac(-A4 + g, B4).str; });
        base.plotSpec = {
          kind: 'coordinate_line',
          min: -8,
          max: 8,
          step: 0.5,
          a: A4,
          b: B4,
          c: C4,
          slopeNum: ansM.num,
          slopeDen: ansM.den,
          targetPoints: findLineGridPoints(A4, B4, C4, 8),
          equationLabel: base.expression,
          plotPrompt: 'Interactive Coordinate Plane: plot 2 points that satisfy ' + base.expression + ' to graph the line.',
        };
      }
    }

    // -----------------------------------------------------------------------
    // DOMAIN 5 (Step 15): Systems of Linear Equations (HSA.REI.C.6)
    // -----------------------------------------------------------------------
    else if (dom.domainId === 'hs_systems_equations') {
      base.standard = 'CCSS.HSA.REI.C.6';
      base.inputKind = 'ordered_pair';
      var sx = pick([-4, -3, -2, 1, 2, 3, 4, 5]);
      var sy = pick([-4, -3, -2, 2, 3, 4, 5]);
      if (sx === sy) sy += 2;
      base.answer = '(' + sx + ', ' + sy + ')';
      base.target = base.answer;
      var swappedPair = '(' + sy + ', ' + sx + ')';

      if (subtype === 'system_substitution') {
        var m5 = pick([2, 3, -2]);
        var b5 = sy - m5 * sx;
        var a5 = ri(2, 4);
        var rhs5 = a5 * sx + sy;
        var eq1 = 'y = ' + fmtLinearExpr(m5, b5);
        var eq2 = a5 + 'x + y = ' + rhs5;
        base.expression = eq1 + ' ; ' + eq2;
        base.word = eq1 + ' | ' + eq2;
        base.prompt = 'Solve the system of equations as an ordered pair (x, y):  ' + eq1 + '  and  ' + eq2;
        base.hints = [
          'Step 1 (Strategy): Substitute (' + fmtLinearExpr(m5, b5) + ') in place of y in the second equation.',
          'Step 2 (Setup): ' + a5 + 'x + (' + fmtLinearExpr(m5, b5) + ') = ' + rhs5 + ' → ' + (a5 + m5) + 'x' + fmtSignedTerm(b5, false) + ' = ' + rhs5 + '.',
          'Step 3 (Finish): Solve to get x = ' + sx + ', then plug into ' + eq1 + ' to get y = ' + sy + ' → ' + base.answer + '.',
        ];
        base.workedExampleSteps = [
          'Substitute ' + eq1 + ' into ' + eq2 + ': ' + (a5 + m5) + 'x' + fmtSignedTerm(b5, false) + ' = ' + rhs5 + '.',
          'Solve for x: x = ' + sx + '.',
          'Back-substitute x = ' + sx + ' into ' + eq1 + ': y = ' + sy + '. Solution: ' + base.answer + '.',
        ];
        base.misconceptionRules = [
          { value: swappedPair, code: 'misconception_swapped_x_y', label: 'Reversed coordinates (y, x) instead of (x, y)', coaching: 'Ordered pairs are always written (x, y) alphabetically: x = ' + sx + ' comes first, y = ' + sy + ' comes second.', prerequisiteDomainId: 'hs_slope_linear_graphing' },
          { value: '(' + sx + ', ' + (-sy) + ')', code: 'misconception_sign_dropped', label: 'Sign error when back-substituting for y', coaching: 'Plug x = ' + sx + ' back into ' + eq1 + ' carefully: ' + m5 + '(' + sx + ')' + fmtSignedTerm(b5, false) + ' = ' + sy + '.', prerequisiteDomainId: 'hs_linear_equations' },
          { value: '(' + (-sx) + ', ' + sy + ')', code: 'misconception_forgot_invert_sign', label: 'Sign error while solving for x', coaching: 'Check the inverse step when solving ' + (a5 + m5) + 'x' + fmtSignedTerm(b5, false) + ' = ' + rhs5 + '.', prerequisiteDomainId: 'hs_linear_equations' },
        ];
        base.choices = buildUniqueChoices(base.answer, base.misconceptionRules, rng, function (g) { return '(' + (sx + g) + ', ' + (sy - 1) + ')'; });
        base.plotSpec = {
          kind: 'coordinate_point',
          min: -8,
          max: 8,
          step: 0.5,
          targetPoints: [[sx, sy]],
          referenceLines: [
            { a: m5, b: -1, c: -b5, label: eq1 },
            { a: a5, b: 1, c: rhs5, label: eq2 },
          ],
          plotPrompt: 'Interactive Coordinate Plane: plot the exact intersection point (x, y) where ' + eq1 + ' and ' + eq2 + ' cross.',
        };
      } else if (subtype === 'system_elimination') {
        var eA = ri(2, 4), eD = ri(1, 3), eB = ri(1, 3);
        var eC1 = eA * sx + eB * sy;
        var eC2 = eD * sx - eB * sy;
        var eqA = eA + 'x + ' + (eB === 1 ? 'y' : (eB + 'y')) + ' = ' + eC1;
        var eqB = (eD === 1 ? 'x' : (eD + 'x')) + ' - ' + (eB === 1 ? 'y' : (eB + 'y')) + ' = ' + eC2;
        base.expression = eqA + ' ; ' + eqB;
        base.word = eqA + ' | ' + eqB;
        base.prompt = 'Solve the system by elimination as an ordered pair (x, y):  ' + eqA + '  and  ' + eqB;
        base.hints = [
          'Step 1 (Strategy): Notice +' + (eB === 1 ? 'y' : (eB + 'y')) + ' and −' + (eB === 1 ? 'y' : (eB + 'y')) + ' are opposites—ADD the two equations vertically to eliminate y.',
          'Step 2 (Setup): Adding gives ' + (eA + eD) + 'x = ' + (eC1 + eC2) + ', so x = ' + sx + '.',
          'Step 3 (Finish): Plug x = ' + sx + ' into ' + eqA + ' to find y = ' + sy + ' → ' + base.answer + '.',
        ];
        base.workedExampleSteps = [
          'Add both equations to eliminate y: (' + eA + '+' + eD + ')x = ' + eC1 + ' + ' + eC2 + ' → ' + (eA + eD) + 'x = ' + (eC1 + eC2) + '.',
          'Divide by ' + (eA + eD) + ': x = ' + sx + '.',
          'Substitute x = ' + sx + ' into ' + eqA + ': y = ' + sy + '. Solution: ' + base.answer + '.',
        ];
        base.misconceptionRules = [
          { value: swappedPair, code: 'misconception_swapped_x_y', label: 'Swapped x and y in ordered pair', coaching: 'Always list x first, then y: ' + base.answer + '.', prerequisiteDomainId: 'hs_slope_linear_graphing' },
          { value: '(' + sx + ', ' + (-sy) + ')', code: 'misconception_sign_dropped', label: 'Sign error solving for y after elimination', coaching: 'Double-check the sign of y when plugging x = ' + sx + ' into the first equation.', prerequisiteDomainId: 'hs_linear_equations' },
          { value: '(' + (sx + 1) + ', ' + (sy - 1) + ')', code: 'misconception_added_instead_of_subtracted', label: 'Combined equations inaccurately', coaching: 'Add corresponding terms on both sides: ' + eC1 + ' + ' + eC2 + ' = ' + (eC1 + eC2) + '.', prerequisiteDomainId: 'hs_linear_equations' },
        ];
        base.choices = buildUniqueChoices(base.answer, base.misconceptionRules, rng, function (g) { return '(' + (sx - g) + ', ' + (sy + g) + ')'; });
        base.plotSpec = {
          kind: 'coordinate_point',
          min: -8,
          max: 8,
          step: 0.5,
          targetPoints: [[sx, sy]],
          referenceLines: [
            { a: eA, b: eB, c: eC1, label: eqA },
            { a: eD, b: -eB, c: eC2, label: eqB },
          ],
          plotPrompt: 'Interactive Coordinate Plane: plot the exact intersection point (x, y) of ' + eqA + ' and ' + eqB + '.',
        };
      } else {
        // system_equal_values: y = m1*x + b1 and y = m2*x + b2
        var m1 = ri(2, 5);
        var m2 = m1 - pick([2, 3]);
        if (m2 === 0) m2 = -1;
        var b1s = sy - m1 * sx;
        var b2s = sy - m2 * sx;
        var eqL1 = 'y = ' + fmtLinearExpr(m1, b1s);
        var eqL2 = 'y = ' + fmtLinearExpr(m2, b2s);
        base.expression = eqL1 + ' ; ' + eqL2;
        base.word = eqL1 + ' | ' + eqL2;
        base.prompt = 'Find the intersection point (x, y) of the two lines:  ' + eqL1 + '  and  ' + eqL2;
        base.hints = [
          'Step 1 (Strategy): Since both expressions equal y, set them equal to each other.',
          'Step 2 (Setup): ' + fmtLinearExpr(m1, b1s) + ' = ' + fmtLinearExpr(m2, b2s) + ' → ' + (m1 - m2) + 'x = ' + (b2s - b1s) + '.',
          'Step 3 (Finish): x = ' + sx + ', and y = ' + m1 + '(' + sx + ')' + fmtSignedTerm(b1s, false) + ' = ' + sy + ' → ' + base.answer + '.',
        ];
        base.workedExampleSteps = [
          'Set equal: ' + fmtLinearExpr(m1, b1s) + ' = ' + fmtLinearExpr(m2, b2s) + '.',
          'Solve for x: (' + m1 + ' − ' + m2 + ')x = ' + b2s + ' − (' + b1s + ') → x = ' + sx + '.',
          'Substitute into ' + eqL1 + ': y = ' + sy + ' → ' + base.answer + '.',
        ];
        base.misconceptionRules = [
          { value: swappedPair, code: 'misconception_swapped_x_y', label: 'Wrote intersection as (y, x) instead of (x, y)', coaching: 'Write the x-coordinate first and y-coordinate second: ' + base.answer + '.', prerequisiteDomainId: 'hs_slope_linear_graphing' },
          { value: '(' + (-sx) + ', ' + sy + ')', code: 'misconception_forgot_invert_sign', label: 'Sign error moving x-term or constant across "="', coaching: 'Subtract ' + m2 + 'x and subtract ' + b1s + ' from both sides carefully.', prerequisiteDomainId: 'hs_linear_equations' },
          { value: '(' + sx + ', ' + (sy + 2) + ')', code: 'misconception_back_sub_error', label: 'Back-substitution arithmetic slip', coaching: 'Check that ' + base.answer + ' satisfies BOTH ' + eqL1 + ' and ' + eqL2 + '.', prerequisiteDomainId: 'hs_linear_equations' },
        ];
        base.choices = buildUniqueChoices(base.answer, base.misconceptionRules, rng, function (g) { return '(' + (sx + g) + ', ' + sy + ')'; });
        base.plotSpec = {
          kind: 'coordinate_point',
          min: -8,
          max: 8,
          step: 0.5,
          targetPoints: [[sx, sy]],
          referenceLines: [
            { a: m1, b: -1, c: -b1s, label: eqL1 },
            { a: m2, b: -1, c: -b2s, label: eqL2 },
          ],
          plotPrompt: 'Interactive Coordinate Plane: plot the intersection point (x, y) of ' + eqL1 + ' and ' + eqL2 + '.',
        };
      }
    }

    // -----------------------------------------------------------------------
    // DOMAIN 6 (Step 16): Exponents, Radicals & Scientific Notation (8.EE.A.1, HSN.RN.A.2)
    // -----------------------------------------------------------------------
    else if (dom.domainId === 'hs_exponents_radicals_scinot') {
      if (subtype === 'exponent_laws') {
        base.standard = 'CCSS.8.EE.A.1';
        var mode6 = sNum % 3;
        var e1 = ri(3, 7), e2 = ri(2, 5);
        if (mode6 === 0) {
          var ansE = e1 + e2;
          base.expression = 'x^' + e1 + ' · x^' + e2 + ' = x^?';
          base.word = 'x^' + e1 + ' * x^' + e2;
          base.prompt = 'Simplify x^' + e1 + ' · x^' + e2 + ' = x^k. What is the exponent k?';
          base.answer = String(ansE);
          base.target = base.answer;
          base.hints = [
            'Step 1 (Strategy): When multiplying powers with the SAME base, ADD the exponents.',
            'Step 2 (Setup): x^' + e1 + ' · x^' + e2 + ' = x^(' + e1 + ' + ' + e2 + ').',
            'Step 3 (Finish): ' + e1 + ' + ' + e2 + ' = ' + ansE + ', so k = ' + ansE + '.',
          ];
          base.workedExampleSteps = [
            'Product rule: x^a · x^b = x^(a + b).',
            e1 + ' + ' + e2 + ' = ' + ansE + ', giving x^' + ansE + ' (k = ' + ansE + ').',
          ];
          base.misconceptionRules = [
            { value: String(e1 * e2), code: 'misconception_multiplied_exponents_on_product', label: 'Multiplied exponents instead of adding on product', coaching: 'Multiply exponents ONLY for a power of a power (x^a)^b. For x^' + e1 + ' · x^' + e2 + ', ADD them: ' + e1 + ' + ' + e2 + ' = ' + ansE + '!', prerequisiteDomainId: 'hs_expressions_distributive' },
            { value: String(Math.abs(e1 - e2)), code: 'misconception_subtracted_exponents', label: 'Subtracted exponents instead of adding', coaching: 'Subtract exponents when dividing; ADD exponents when multiplying same bases.', prerequisiteDomainId: 'hs_signed_rationals' },
          ];
          base.choices = buildUniqueChoices(base.answer, base.misconceptionRules, rng, function (g) { return String(ansE + g + 1); });
          if (ansE <= 10) base.plotSpec = makeInequalityPlotSpec(ansE, sNum, 'k', String(e1) + ' + ' + String(e2), 1);
        } else if (mode6 === 1) {
          var ansP = e1 * e2;
          base.expression = '(x^' + e1 + ')^' + e2 + ' = x^?';
          base.word = '(x^' + e1 + ')^' + e2;
          base.prompt = 'Simplify (x^' + e1 + ')^' + e2 + ' = x^k. What is the exponent k?';
          base.answer = String(ansP);
          base.target = base.answer;
          base.hints = [
            'Step 1 (Strategy): For a power raised to a power, MULTIPLY the exponents.',
            'Step 2 (Setup): (x^' + e1 + ')^' + e2 + ' = x^(' + e1 + ' × ' + e2 + ').',
            'Step 3 (Finish): ' + e1 + ' × ' + e2 + ' = ' + ansP + ', so k = ' + ansP + '.',
          ];
          base.workedExampleSteps = [
            'Power-of-a-power rule: (x^a)^b = x^(a · b).',
            e1 + ' × ' + e2 + ' = ' + ansP + ', giving x^' + ansP + ' (k = ' + ansP + ').',
          ];
          base.misconceptionRules = [
            { value: String(e1 + e2), code: 'misconception_added_exponents_on_power', label: 'Added exponents instead of multiplying on power-of-a-power', coaching: '(x^' + e1 + ')^' + e2 + ' means ' + e2 + ' copies of x^' + e1 + ', so MULTIPLY exponents: ' + e1 + ' × ' + e2 + ' = ' + ansP + '!', prerequisiteDomainId: 'hs_expressions_distributive' },
            { value: String(Math.abs(e1 - e2)), code: 'misconception_subtracted_exponents', label: 'Subtracted exponents', coaching: 'Multiply ' + e1 + ' × ' + e2 + ' = ' + ansP + '.', prerequisiteDomainId: 'hs_signed_rationals' },
          ];
          base.choices = buildUniqueChoices(base.answer, base.misconceptionRules, rng, function (g) { return String(ansP + g * 2); });
        } else {
          var topE = e1 + e2 + 1;
          var ansQ = topE - e2;
          base.expression = 'x^' + topE + ' / x^' + e2 + ' = x^?';
          base.word = 'x^' + topE + ' / x^' + e2;
          base.prompt = 'Simplify x^' + topE + ' / x^' + e2 + ' = x^k. What is the exponent k?';
          base.answer = String(ansQ);
          base.target = base.answer;
          base.hints = [
            'Step 1 (Strategy): When dividing powers with the same base, SUBTRACT the denominator exponent from the numerator exponent.',
            'Step 2 (Setup): x^' + topE + ' / x^' + e2 + ' = x^(' + topE + ' − ' + e2 + ').',
            'Step 3 (Finish): ' + topE + ' − ' + e2 + ' = ' + ansQ + ', so k = ' + ansQ + '.',
          ];
          base.workedExampleSteps = [
            'Quotient rule: x^a / x^b = x^(a − b).',
            topE + ' − ' + e2 + ' = ' + ansQ + ', so k = ' + ansQ + '.',
          ];
          base.misconceptionRules = [
            { value: String(topE + e2), code: 'misconception_added_exponents_on_quotient', label: 'Added exponents when dividing', coaching: 'Subtract exponents when dividing same bases: ' + topE + ' − ' + e2 + ' = ' + ansQ + '.', prerequisiteDomainId: 'hs_signed_rationals' },
            { value: String(Math.round(topE / e2)), code: 'misconception_divided_exponents', label: 'Divided exponents instead of subtracting', coaching: 'Do not divide the exponents—subtract them: ' + topE + ' − ' + e2 + ' = ' + ansQ + '!', prerequisiteDomainId: 'hs_signed_rationals' },
          ];
          base.choices = buildUniqueChoices(base.answer, base.misconceptionRules, rng, function (g) { return String(ansQ + g + 1); });
          if (ansQ <= 10) base.plotSpec = makeInequalityPlotSpec(ansQ, sNum + 1, 'k', String(topE) + ' - ' + String(e2), 1);
        }
      } else if (subtype === 'radical_simplify') {
        base.standard = 'CCSS.HSN.RN.A.2';
        base.inputKind = 'radical';
        var radSpecs = [
          [2, 2], [3, 2], [4, 2], [5, 2], [6, 2],
          [2, 3], [3, 3], [4, 3], [5, 3],
          [2, 5], [3, 5], [4, 5], [2, 6], [3, 6], [2, 7],
        ];
        var spec = radSpecs[(sNum + ri(0, radSpecs.length - 1)) % radSpecs.length];
        var outK = spec[0], inM = spec[1];
        var radicand = outK * outK * inM;
        base.expression = '√' + radicand;
        base.word = 'sqrt(' + radicand + ')';
        base.prompt = 'Simplify the radical completely (e.g., 3√2): ' + base.expression;
        base.answer = outK + '√' + inM;
        base.target = base.answer;
        base.hints = [
          'Step 1 (Strategy): Find the largest perfect square (4, 9, 16, 25, 36…) that divides ' + radicand + '.',
          'Step 2 (Setup): Split √' + radicand + ' = √(' + (outK * outK) + ' × ' + inM + ') = √' + (outK * outK) + ' · √' + inM + '.',
          'Step 3 (Finish): Since √' + (outK * outK) + ' = ' + outK + ', the simplified form is ' + base.answer + '.',
        ];
        base.workedExampleSteps = [
          'Factor out the largest perfect square: ' + radicand + ' = ' + (outK * outK) + ' × ' + inM + '.',
          'Take the square root of ' + (outK * outK) + ' → ' + outK + '.',
          'Write simplified radical: ' + base.answer + '.',
        ];
        base.misconceptionRules = [
          { value: (outK * outK) + '√' + inM, code: 'misconception_forgot_root_of_factor', label: 'Pulled perfect square outside without taking its square root', coaching: 'Take the square root of ' + (outK * outK) + ' when pulling it outside: √' + (outK * outK) + ' = ' + outK + ', giving ' + base.answer + '!', prerequisiteDomainId: 'hs_expressions_distributive' },
          { value: String(Math.round(radicand / 2)), code: 'misconception_halved_radicand', label: 'Divided radicand by 2 instead of taking square root', coaching: 'Square root does NOT mean dividing by 2. Factor out perfect squares like ' + (outK * outK) + '.', prerequisiteDomainId: 'hs_signed_rationals' },
          { value: inM + '√' + outK, code: 'misconception_swapped_radical_parts', label: 'Swapped outside coefficient and inside radicand', coaching: 'The square root of the perfect square (' + outK + ') goes OUTSIDE; the leftover factor (' + inM + ') stays INSIDE.', prerequisiteDomainId: null },
        ];
        base.choices = buildUniqueChoices(base.answer, base.misconceptionRules, rng, function (g) { return (outK + g) + '√' + inM; });
        var radFloor = Math.floor(outK * Math.sqrt(inM));
        base.plotSpec = {
          kind: 'number_line_inequality',
          min: -10,
          max: 10,
          step: 0.5,
          boundary: radFloor,
          inclusive: false,
          direction: 'right',
          inequalityExpr: 'x > ' + radFloor + ' (lower integer bound of √' + radicand + ')',
          solutionLabel: 'x > ' + radFloor,
          flippedByNegative: false,
          plotPrompt: 'Interactive Number Line: graph the strict lower integer bound inequality x > floor(√' + radicand + ') with an open circle and right ray.',
        };
      } else {
        // scientific_notation: (a * 10^m)(b * 10^n) with a*b >= 10 requiring renormalization!
        base.standard = 'CCSS.8.EE.A.1';
        base.inputKind = 'scinot';
        var pairsSci = [[3, 4], [4, 5], [3, 6], [4, 6], [5, 6], [6, 7], [4, 7], [5, 8], [3, 8], [6, 8]];
        var scP = pick(pairsSci);
        var aS = scP[0], bS = scP[1];
        var mS = ri(2, 6), nS = ri(2, 5);
        var rawMant = aS * bS; // 12..48
        var normMant = Number((rawMant / 10).toFixed(1));
        var normExp = mS + nS + 1;
        base.expression = '(' + aS + ' × 10^' + mS + ')(' + bS + ' × 10^' + nS + ')';
        base.word = base.expression;
        base.prompt = 'Multiply and write in proper scientific notation (e.g., 1.2 × 10^8): ' + base.expression;
        base.answer = normMant + ' × 10^' + normExp;
        base.target = base.answer;
        base.hints = [
          'Step 1 (Strategy): Multiply the front numbers and ADD the powers of 10, then adjust so the front number is between 1 and 10.',
          'Step 2 (Setup): (' + aS + ' × ' + bS + ') × 10^(' + mS + ' + ' + nS + ') = ' + rawMant + ' × 10^' + (mS + nS) + '.',
          'Step 3 (Finish): Rewrite ' + rawMant + ' as ' + normMant + ' × 10^1, increasing the exponent by 1 to get ' + base.answer + '.',
        ];
        base.workedExampleSteps = [
          'Multiply coefficients: ' + aS + ' × ' + bS + ' = ' + rawMant + '.',
          'Add exponents of 10: ' + mS + ' + ' + nS + ' = ' + (mS + nS) + ' → ' + rawMant + ' × 10^' + (mS + nS) + '.',
          'Normalize mantissa (' + rawMant + ' = ' + normMant + ' × 10^1): ' + base.answer + '.',
        ];
        base.misconceptionRules = [
          { value: rawMant + ' × 10^' + (mS + nS), code: 'misconception_unnormalized_scinot', label: 'Left mantissa ≥ 10 instead of normalizing scientific notation', coaching: 'In proper scientific notation, the front number must be between 1 and 10. Convert ' + rawMant + ' × 10^' + (mS + nS) + ' into ' + base.answer + '!', prerequisiteDomainId: null },
          { value: normMant + ' × 10^' + (mS * nS + 1), code: 'misconception_multiplied_exponents_on_product', label: 'Multiplied exponents of 10 instead of adding', coaching: 'Add exponents when multiplying powers of 10: 10^' + mS + ' × 10^' + nS + ' = 10^' + (mS + nS) + ' (then +1 after normalizing).', prerequisiteDomainId: 'hs_signed_rationals' },
          { value: normMant + ' × 10^' + (mS + nS - 1), code: 'misconception_wrong_shift_direction', label: 'Decreased exponent instead of increasing when dividing mantissa by 10', coaching: 'Moving the decimal left (' + rawMant + ' → ' + normMant + ') INCREASES the power of 10 by 1.', prerequisiteDomainId: 'hs_signed_rationals' },
        ];
        base.choices = buildUniqueChoices(base.answer, base.misconceptionRules, rng, function (g) { return normMant + ' × 10^' + (normExp + g + 1); });
      }
    }

    // -----------------------------------------------------------------------
    // DOMAIN 7 (Step 17): Quadratics, Factoring & Vertex/Roots (HSA.REI.B.4)
    // -----------------------------------------------------------------------
    else if (dom.domainId === 'hs_quadratics_factoring') {
      base.standard = 'CCSS.HSA.REI.B.4';
      if (subtype === 'quadratic_solve_by_factoring') {
        base.inputKind = 'roots';
        var r1 = pick([-7, -6, -5, -4, -3, -2, -1]);
        var r2 = pick([2, 3, 4, 5, 6, 7]);
        if (Math.abs(r1) === Math.abs(r2)) r2 += 1;
        // (x - r1)(x - r2) = x^2 - (r1 + r2)x + r1*r2 = 0
        var bQ = -(r1 + r2);
        var cQ = r1 * r2;
        var sortedRoots = [r1, r2].sort(function (u, v) { return u - v; });
        var flippedRoots = [-r2, -r1].sort(function (u, v) { return u - v; });
        var bTerm = bQ === 0 ? '' : (bQ === 1 ? ' + x' : (bQ === -1 ? ' - x' : (bQ > 0 ? (' + ' + bQ + 'x') : (' - ' + Math.abs(bQ) + 'x'))));
        var cTerm = cQ > 0 ? (' + ' + cQ) : (' - ' + Math.abs(cQ));
        base.expression = 'x²' + bTerm + cTerm + ' = 0';
        base.word = base.expression;
        base.prompt = 'Solve by factoring (list both roots, e.g., -3, 5): ' + base.expression;
        base.answer = sortedRoots[0] + ', ' + sortedRoots[1];
        base.target = base.answer;
        var f1Str = r1 < 0 ? ('(x + ' + Math.abs(r1) + ')') : ('(x - ' + r1 + ')');
        var f2Str = r2 < 0 ? ('(x + ' + Math.abs(r2) + ')') : ('(x - ' + r2 + ')');
        base.hints = [
          'Step 1 (Strategy): Find two numbers that multiply to ' + cQ + ' and add to ' + bQ + '.',
          'Step 2 (Setup): Factor into ' + f1Str + f2Str + ' = 0.',
          'Step 3 (Finish): Set each factor equal to 0 and flip signs to find the roots: x = ' + sortedRoots[0] + ' and x = ' + sortedRoots[1] + '.',
        ];
        base.workedExampleSteps = [
          'Numbers multiplying to ' + cQ + ' and adding to ' + bQ + ' are ' + (-r1) + ' and ' + (-r2) + '.',
          'Factored form: ' + f1Str + f2Str + ' = 0.',
          'Zero Product Property: x = ' + sortedRoots[0] + ', ' + sortedRoots[1] + '.',
        ];
        base.misconceptionRules = [
          { value: flippedRoots[0] + ', ' + flippedRoots[1], code: 'misconception_forgot_zero_product_flip', label: 'Used factor constants without flipping signs for roots', coaching: 'Don\'t stop at the factored constants! Solve ' + f1Str + ' = 0 and ' + f2Str + ' = 0—the roots have the OPPOSITE signs (' + base.answer + ')!', prerequisiteDomainId: 'hs_linear_equations' },
          { value: String(sortedRoots[1]), code: 'misconception_missing_negative_root', label: 'Listed only one root', coaching: 'A quadratic equation with two distinct factors has TWO roots: ' + base.answer + '.', prerequisiteDomainId: 'hs_expressions_distributive' },
          { value: bQ + ', ' + cQ, code: 'misconception_read_coefficients_as_roots', label: 'Used b and c directly as roots', coaching: 'Factor the quadratic first—b (' + bQ + ') and c (' + cQ + ') are coefficients, not the solutions.', prerequisiteDomainId: 'hs_expressions_distributive' },
        ];
        base.choices = buildUniqueChoices(base.answer, base.misconceptionRules, rng, function (g) { return (sortedRoots[0] - g) + ', ' + (sortedRoots[1] + g); });
        var qVx = (sortedRoots[0] + sortedRoots[1]) / 2;
        var qVy = qVx * qVx + bQ * qVx + cQ;
        base.plotSpec = {
          kind: 'quadratic_roots',
          min: -8,
          max: 8,
          step: 0.5,
          targetPoints: [[sortedRoots[0], 0], [sortedRoots[1], 0]],
          vertex: [qVx, qVy],
          parabola: { a: 1, b: bQ, c: cQ },
          equationLabel: 'y = x²' + bTerm + cTerm,
          plotPrompt: 'Interactive Coordinate Plane: plot both x-intercepts (roots) of ' + base.expression + ' along the x-axis.',
        };
      } else if (subtype === 'quadratic_vertex') {
        base.inputKind = 'ordered_pair';
        var hV = pick([-5, -4, -3, -2, 2, 3, 4, 5]);
        var kV = pick([-7, -5, -4, -3, -2, 2, 3, 4, 6]);
        // y = (x - h)^2 + k = x^2 - 2hx + (h^2 + k)
        var bV = -2 * hV;
        var cV = hV * hV + kV;
        base.expression = 'y = x²' + (bV > 0 ? (' + ' + bV + 'x') : (' - ' + Math.abs(bV) + 'x')) + fmtSignedTerm(cV, false);
        base.word = base.expression;
        base.prompt = 'Find the vertex (h, k) of the parabola: ' + base.expression;
        base.answer = '(' + hV + ', ' + kV + ')';
        base.target = base.answer;
        var signFlipH = '(' + (-hV) + ', ' + (hV * hV + bV * (-hV) + cV) + ')';
        var forgotDiv2a = '(' + (-bV) + ', ' + kV + ')';
        base.hints = [
          'Step 1 (Strategy): Find the axis of symmetry h = −b / (2a), then plug h back in for k.',
          'Step 2 (Setup): Here a = 1 and b = ' + bV + ', so h = −(' + bV + ') / 2 = ' + hV + '.',
          'Step 3 (Finish): Plug x = ' + hV + ' into the equation: k = (' + hV + ')² ' + (bV > 0 ? ('+ ' + bV) : ('- ' + Math.abs(bV))) + '(' + hV + ')' + fmtSignedTerm(cV, false) + ' = ' + kV + ' → ' + base.answer + '.',
        ];
        base.workedExampleSteps = [
          'Compute h = −b / (2a) = −(' + bV + ') / (2·1) = ' + hV + '.',
          'Substitute x = ' + hV + ' to get k = ' + (hV * hV) + (bV * hV >= 0 ? (' + ' + (bV * hV)) : (' - ' + Math.abs(bV * hV))) + fmtSignedTerm(cV, false) + ' = ' + kV + '.',
          'Vertex: ' + base.answer + '.',
        ];
        base.misconceptionRules = [
          { value: '(' + (-hV) + ', ' + kV + ')', altValue: signFlipH, code: 'misconception_vertex_h_sign_flip', label: 'Dropped negative sign in h = −b / (2a)', coaching: 'Remember the negative sign in h = −b/(2a): −(' + bV + ')/2 = ' + hV + '!', prerequisiteDomainId: 'hs_signed_rationals' },
          { value: forgotDiv2a, code: 'misconception_forgot_divide_by_2a', label: 'Forgot to divide −b by 2a', coaching: 'Divide −b by 2a (not just −b): h = ' + (-bV) + ' / 2 = ' + hV + '.', prerequisiteDomainId: 'hs_expressions_distributive' },
          { value: '(' + hV + ', ' + cV + ')', code: 'misconception_used_y_intercept_as_k', label: 'Used y-intercept c instead of plugging h into the equation', coaching: 'The constant c (' + cV + ') is the y-intercept, not the vertex height k. Plug x = ' + hV + ' into the equation to find k = ' + kV + '.', prerequisiteDomainId: 'hs_expressions_distributive' },
        ];
        base.choices = buildUniqueChoices(base.answer, base.misconceptionRules, rng, function (g) { return '(' + (hV + g) + ', ' + (kV - g) + ')'; });
        base.plotSpec = {
          kind: 'quadratic_vertex',
          min: -8,
          max: 8,
          step: 0.5,
          targetPoints: [[hV, kV]],
          vertex: [hV, kV],
          parabola: { a: 1, b: bV, c: cV },
          equationLabel: base.expression,
          plotPrompt: 'Interactive Coordinate Plane: plot the vertex (h, k) of ' + base.expression + '.',
        };
      } else {
        // quadratic_square_root_method: (x - h)^2 = k^2
        base.inputKind = 'roots';
        var hS = pick([-3, -2, -1, 1, 2, 3]);
        var kS = pick([2, 3, 4, 5]);
        if (Math.abs(hS) === kS) kS = kS === 5 ? 4 : kS + 1;
        var rLo = hS - kS, rHi = hS + kS;
        var innerStr = hS > 0 ? ('(x - ' + hS + ')') : ('(x + ' + Math.abs(hS) + ')');
        base.expression = innerStr + '² = ' + (kS * kS);
        base.word = base.expression;
        base.prompt = 'Solve for both roots (e.g., -1, 7): ' + base.expression;
        base.answer = rLo + ', ' + rHi;
        base.target = base.answer;
        base.hints = [
          'Step 1 (Strategy): Take the square root of both sides—don\'t forget BOTH the positive and negative roots (±)!',
          'Step 2 (Setup): ' + innerStr.slice(1, -1) + ' = ±' + kS + '.',
          'Step 3 (Finish): Solve ' + innerStr.slice(1, -1) + ' = ' + kS + ' (x = ' + rHi + ') AND ' + innerStr.slice(1, -1) + ' = -' + kS + ' (x = ' + rLo + ').',
        ];
        base.workedExampleSteps = [
          'Take ±√ of both sides: ' + innerStr.slice(1, -1) + ' = ±' + kS + '.',
          'Add ' + hS + ' to both branches: x = ' + hS + ' + ' + kS + ' = ' + rHi + ' and x = ' + hS + ' − ' + kS + ' = ' + rLo + '.',
          'Roots: ' + base.answer + '.',
        ];
        base.misconceptionRules = [
          { value: String(rHi), code: 'misconception_missing_negative_root', label: 'Forgot the negative ± square root branch', coaching: 'Taking √' + (kS * kS) + ' gives BOTH +' + kS + ' and −' + kS + ', producing two roots: ' + base.answer + '!', prerequisiteDomainId: 'hs_linear_equations' },
          { value: (-rHi) + ', ' + (-rLo), code: 'misconception_forgot_invert_sign', label: 'Forgot to invert sign when isolating x', coaching: 'Isolate x from ' + innerStr.slice(1, -1) + ' = ±' + kS + ' by ' + (hS > 0 ? ('adding ' + hS) : ('subtracting ' + Math.abs(hS))) + ' on both sides.', prerequisiteDomainId: 'hs_linear_equations' },
          { value: (hS - kS * kS) + ', ' + (hS + kS * kS), code: 'misconception_forgot_square_root', label: 'Forgot to take square root of ' + (kS * kS), coaching: 'Take √' + (kS * kS) + ' = ' + kS + ' before isolating x.', prerequisiteDomainId: 'hs_exponents_radicals_scinot' },
        ];
        base.choices = buildUniqueChoices(base.answer, base.misconceptionRules, rng, function (g) { return (rLo - g) + ', ' + (rHi + g); });
        base.plotSpec = {
          kind: 'quadratic_roots',
          min: -8,
          max: 8,
          step: 0.5,
          targetPoints: [[rLo, 0], [rHi, 0]],
          vertex: [hS, -(kS * kS)],
          parabola: { a: 1, b: -2 * hS, c: hS * hS - kS * kS },
          equationLabel: 'y = ' + innerStr + '² - ' + (kS * kS),
          plotPrompt: 'Interactive Coordinate Plane: plot both x-intercepts (roots) of ' + base.expression + ' along the x-axis.',
        };
      }
    }

    // -----------------------------------------------------------------------
    // DOMAIN 8 (Step 18): Geometry, Pythagorean Theorem & Right-Triangle Trig (8.G.B.7, HSG.SRT.C.8)
    // -----------------------------------------------------------------------
    else if (dom.domainId === 'hs_geometry_pythag_trig') {
      var triples = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [6, 8, 10], [9, 12, 15], [10, 24, 26], [12, 16, 20]];
      var tr = triples[(sNum + ri(0, triples.length - 1)) % triples.length];
      var legA = tr[0], legB = tr[1], hypC = tr[2];

      if (subtype === 'pythagorean_hypotenuse') {
        base.standard = 'CCSS.8.G.B.7';
        base.expression = 'a = ' + legA + ', b = ' + legB + ' -> c = ?';
        base.word = 'Pythagorean legs ' + legA + ', ' + legB;
        base.prompt = 'A right triangle has legs a = ' + legA + ' and b = ' + legB + '. Find the length of the hypotenuse c.';
        base.answer = String(hypC);
        base.target = base.answer;
        base.hints = [
          'Step 1 (Strategy): Use the Pythagorean Theorem a² + b² = c².',
          'Step 2 (Setup): c² = ' + legA + '² + ' + legB + '² = ' + (legA * legA) + ' + ' + (legB * legB) + ' = ' + (hypC * hypC) + '.',
          'Step 3 (Finish): Take the square root: c = √' + (hypC * hypC) + ' = ' + hypC + '.',
        ];
        base.workedExampleSteps = [
          'Square both legs: ' + legA + '² = ' + (legA * legA) + ', ' + legB + '² = ' + (legB * legB) + '.',
          'Add: ' + (legA * legA) + ' + ' + (legB * legB) + ' = ' + (hypC * hypC) + '.',
          'Take the square root: c = √' + (hypC * hypC) + ' = ' + hypC + '.',
        ];
        base.misconceptionRules = [
          { value: String(legA + legB), code: 'misconception_added_legs_directly', label: 'Added legs directly instead of using a² + b² = c²', coaching: 'You cannot just add ' + legA + ' + ' + legB + '! Square both legs, add them (' + (hypC * hypC) + '), then take the square root.', prerequisiteDomainId: 'hs_exponents_radicals_scinot' },
          { value: String(hypC * hypC), code: 'misconception_forgot_square_root', label: 'Stopped at c² without taking the square root', coaching: 'You found c² = ' + (hypC * hypC) + '. Take one final square root: √' + (hypC * hypC) + ' = ' + hypC + '!', prerequisiteDomainId: 'hs_exponents_radicals_scinot' },
          { value: String(Math.abs(legB - legA)), code: 'misconception_subtracted_directly', label: 'Subtracted legs instead of applying Pythagorean Theorem', coaching: 'The hypotenuse is the LONGEST side: c = √(' + legA + '² + ' + legB + '²) = ' + hypC + '.', prerequisiteDomainId: 'hs_linear_equations' },
        ];
        base.choices = buildUniqueChoices(base.answer, base.misconceptionRules, rng, function (g) { return String(hypC + g * 2); });
      } else if (subtype === 'pythagorean_missing_leg') {
        base.standard = 'CCSS.8.G.B.7';
        base.expression = 'a = ' + legA + ', c = ' + hypC + ' -> b = ?';
        base.word = 'Pythagorean leg ' + legA + ', hyp ' + hypC;
        base.prompt = 'A right triangle has hypotenuse c = ' + hypC + ' and one leg a = ' + legA + '. Find the missing leg b.';
        base.answer = String(legB);
        base.target = base.answer;
        base.hints = [
          'Step 1 (Strategy): Since the hypotenuse c is given, SUBTRACT: b² = c² − a².',
          'Step 2 (Setup): b² = ' + hypC + '² − ' + legA + '² = ' + (hypC * hypC) + ' − ' + (legA * legA) + ' = ' + (legB * legB) + '.',
          'Step 3 (Finish): Take the square root: b = √' + (legB * legB) + ' = ' + legB + '.',
        ];
        base.workedExampleSteps = [
          'Rearrange a² + b² = c² to b² = c² − a².',
          'Compute ' + (hypC * hypC) + ' − ' + (legA * legA) + ' = ' + (legB * legB) + '.',
          'Take square root: b = √' + (legB * legB) + ' = ' + legB + '.',
        ];
        base.misconceptionRules = [
          { value: String(hypC - legA), code: 'misconception_subtracted_directly', label: 'Subtracted c − a without squaring', coaching: 'Square the sides first (c² − a² = ' + (legB * legB) + '), then take the square root!', prerequisiteDomainId: 'hs_exponents_radicals_scinot' },
          { value: String(legB * legB), code: 'misconception_forgot_square_root', label: 'Forgot final square root for missing leg', coaching: 'b² = ' + (legB * legB) + ', so b = √' + (legB * legB) + ' = ' + legB + '.', prerequisiteDomainId: 'hs_exponents_radicals_scinot' },
          { value: String(hypC + legA), code: 'misconception_added_instead_of_subtracted_pythag', label: 'Added instead of subtracting when finding a leg', coaching: 'A leg must be SHORTER than the hypotenuse (' + hypC + '). Use b² = c² − a².', prerequisiteDomainId: 'hs_linear_equations' },
        ];
        base.choices = buildUniqueChoices(base.answer, base.misconceptionRules, rng, function (g) { return String(legB + g * 2); });
      } else {
        // right_triangle_trig_ratio: sin, cos, or tan of angle theta
        base.standard = 'CCSS.HSG.SRT.C.8';
        base.inputKind = 'fraction';
        var fnIdx = sNum % 3;
        var fnName = ['sin', 'cos', 'tan'][fnIdx];
        var ansTrig, invTrig, swapTrig;
        if (fnName === 'sin') {
          ansTrig = reduceFrac(legA, hypC);
          invTrig = reduceFrac(hypC, legA);
          swapTrig = reduceFrac(legB, hypC);
        } else if (fnName === 'cos') {
          ansTrig = reduceFrac(legB, hypC);
          invTrig = reduceFrac(hypC, legB);
          swapTrig = reduceFrac(legA, hypC);
        } else {
          ansTrig = reduceFrac(legA, legB);
          invTrig = reduceFrac(legB, legA);
          swapTrig = reduceFrac(legA, hypC);
        }
        var formulaCue = fnName === 'sin' ? 'Opposite / Hypotenuse (SOH)' : (fnName === 'cos' ? 'Adjacent / Hypotenuse (CAH)' : 'Opposite / Adjacent (TOA)');
        base.expression = fnName + '(θ): opp=' + legA + ', adj=' + legB + ', hyp=' + hypC;
        base.word = fnName + '(theta) ' + legA + '-' + legB + '-' + hypC;
        base.prompt = 'In a right triangle for acute angle θ, Opposite = ' + legA + ', Adjacent = ' + legB + ', and Hypotenuse = ' + hypC + '. Write ' + fnName + '(θ) as a simplified fraction.';
        base.answer = ansTrig.str;
        base.target = ansTrig.str;
        base.hints = [
          'Step 1 (Strategy): Use SOH-CAH-TOA → ' + fnName + '(θ) = ' + formulaCue + '.',
          'Step 2 (Setup): Plug in the labeled sides: ' + (fnName === 'sin' ? (legA + '/' + hypC) : (fnName === 'cos' ? (legB + '/' + hypC) : (legA + '/' + legB))) + '.',
          'Step 3 (Finish): Reduce to lowest terms: ' + ansTrig.str + '.',
        ];
        base.workedExampleSteps = [
          'Recall ' + fnName + '(θ) = ' + formulaCue + '.',
          'Substitute sides and simplify to lowest terms: ' + ansTrig.str + '.',
        ];
        base.misconceptionRules = [
          { value: invTrig.str, code: 'misconception_trig_ratio_inverted', label: 'Inverted the trig ratio (numerator/denominator flipped)', coaching: 'Check SOH-CAH-TOA order: ' + fnName + '(θ) = ' + formulaCue + ' = ' + ansTrig.str + '!', prerequisiteDomainId: 'hs_signed_rationals' },
          { value: swapTrig.str, code: 'misconception_sin_cos_swapped', label: 'Used wrong pair of sides (confused sin/cos/tan)', coaching: 'Use ' + formulaCue + ' for ' + fnName + '(θ), giving ' + ansTrig.str + '.', prerequisiteDomainId: null },
          { value: reduceFrac(legB, legA).str === ansTrig.str ? reduceFrac(legA, hypC).str : reduceFrac(legB, legA).str, code: 'misconception_wrong_sides', label: 'Selected wrong triangle sides', coaching: 'Double-check Opposite (' + legA + '), Adjacent (' + legB + '), and Hypotenuse (' + hypC + ').', prerequisiteDomainId: null },
        ];
        base.choices = buildUniqueChoices(base.answer, base.misconceptionRules, rng, function (g) { return reduceFrac(legA + g, hypC).str; });
      }
    }

    // -----------------------------------------------------------------------
    // DOMAIN 9 (Step 19): Data, Statistics & Probability (HSS-ID / HSS-CP)
    // -----------------------------------------------------------------------
    else if (dom.domainId === 'hs_stats_probability') {
      if (subtype === 'stats_center_spread_outlier') {
        base.standard = 'CCSS.HSS.ID.A.2';
        base.inputKind = 'number';
        if (sNum % 2 === 0) {
          // Outlier shift effect on mean vs median
          var centerM = ri(14, 34);
          var spreadD = pick([2, 3, 4]);
          var shiftK = ri(3, 9);
          var deltaOut = 5 * shiftK;
          var vals = [centerM - 2 * spreadD, centerM - spreadD, centerM, centerM + spreadD, centerM + 2 * spreadD];
          var newMax = vals[4] + deltaOut;
          base.expression = 'Data: [' + vals.join(', ') + '] ; max +' + deltaOut + ' -> Δmean';
          base.word = 'Outlier mean shift +' + deltaOut + ' on n=5';
          base.prompt = 'Consider the 5-value dataset [' + vals.join(', ') + ']. If the largest value increases by ' + deltaOut + ' (to an outlier of ' + newMax + '), by how much does the MEAN increase?';
          base.answer = String(shiftK);
          base.target = base.answer;
          base.hints = [
            'Step 1 (Strategy): Increasing one value in an n-item dataset increases the mean by (change ÷ n), while the median stays unchanged.',
            'Step 2 (Setup): Here n = 5 and the total sum increases by +' + deltaOut + '. Divide +' + deltaOut + ' by 5.',
            'Step 3 (Finish): ' + deltaOut + ' ÷ 5 = ' + shiftK + ', so the mean increases by ' + shiftK + '.',
          ];
          base.workedExampleSteps = [
            'Original sum increases by +' + deltaOut + ' across n = 5 data values.',
            'Change in mean = Δsum / n = ' + deltaOut + ' / 5 = ' + shiftK + ' (median stays ' + centerM + ').',
          ];
          base.misconceptionRules = [
            { value: String(deltaOut), code: 'misconception_forgot_divide_by_n', label: 'Did not divide outlier change by sample size n = 5', coaching: 'The outlier adds ' + deltaOut + ' to the SUM, which is shared across all 5 values: ' + deltaOut + ' ÷ 5 = ' + shiftK + '.', prerequisiteDomainId: 'hs_signed_rationals' },
            { value: '0', code: 'misconception_confused_mean_median_resistance', label: 'Confused mean with outlier-resistant median', coaching: 'The MEDIAN stays unchanged at ' + centerM + ', but the MEAN is pulled up by ' + deltaOut + ' ÷ 5 = ' + shiftK + '!', prerequisiteDomainId: 'hs_signed_rationals' },
            { value: String(centerM + shiftK), code: 'misconception_reported_new_mean_not_change', label: 'Reported the new mean instead of the increase in mean', coaching: 'The new mean is ' + (centerM + shiftK) + ', which is an increase of +' + shiftK + ' above the original mean (' + centerM + ').', prerequisiteDomainId: null },
          ];
          base.choices = buildUniqueChoices(base.answer, base.misconceptionRules, rng, function (g) { return String(shiftK + g + 1); });
        } else {
          // Interquartile Range (IQR = Q3 - Q1) with outlier present
          var q1 = ri(10, 28);
          var halfIqr = ri(3, 11);
          var iqr = halfIqr * 2;
          var medV = q1 + halfIqr;
          var q3 = q1 + iqr;
          var v1 = q1 - ri(2, 6);
          var v3 = q1 + ri(1, Math.max(1, halfIqr - 1));
          var v5 = medV + ri(1, Math.max(1, halfIqr - 1));
          var v7 = q3 + ri(12, 34);
          var ordered = [v1, q1, v3, medV, v5, q3, v7];
          base.expression = 'IQR of [' + ordered.join(', ') + ']';
          base.word = 'IQR [' + ordered.join(',') + ']';
          base.prompt = 'Find the Interquartile Range (IQR = Q3 − Q1) for the ordered dataset: ' + ordered.join(', ');
          base.answer = String(iqr);
          base.target = base.answer;
          base.hints = [
            'Step 1 (Strategy): Locate the median first, then find Q1 (median of the lower half) and Q3 (median of the upper half).',
            'Step 2 (Setup): Lower half [' + v1 + ', ' + q1 + ', ' + v3 + '] has Q1 = ' + q1 + '; upper half [' + v5 + ', ' + q3 + ', ' + v7 + '] has Q3 = ' + q3 + '.',
            'Step 3 (Finish): Subtract IQR = Q3 − Q1 = ' + q3 + ' − ' + q1 + ' = ' + iqr + '.',
          ];
          base.workedExampleSteps = [
            'Median is the 4th value (' + medV + ').',
            'Lower half median Q1 = ' + q1 + '; upper half median Q3 = ' + q3 + '.',
            'IQR = Q3 − Q1 = ' + q3 + ' − ' + q1 + ' = ' + iqr + ' (unaffected by outlier ' + v7 + ').',
          ];
          base.misconceptionRules = [
            { value: String(v7 - v1), code: 'misconception_used_full_range_instead_of_iqr', label: 'Computed full range (max − min) instead of IQR (Q3 − Q1)', coaching: 'Full range (' + v7 + ' − ' + v1 + ' = ' + (v7 - v1) + ') includes the outlier. IQR uses the middle 50%: Q3 − Q1 = ' + q3 + ' − ' + q1 + ' = ' + iqr + '!', prerequisiteDomainId: 'hs_signed_rationals' },
            { value: String(medV), code: 'misconception_reported_median_for_iqr', label: 'Reported the median instead of the IQR spread', coaching: 'Median (' + medV + ') measures center. IQR = Q3 − Q1 = ' + iqr + ' measures spread.', prerequisiteDomainId: null },
            { value: String(q3 + q1), code: 'misconception_added_quartiles', label: 'Added Q3 + Q1 instead of subtracting', coaching: 'Range measures distance, so subtract Q3 − Q1 = ' + q3 + ' − ' + q1 + ' = ' + iqr + '.', prerequisiteDomainId: 'hs_signed_rationals' },
          ];
          base.choices = buildUniqueChoices(base.answer, base.misconceptionRules, rng, function (g) { return String(iqr + g * 2); });
        }
      } else if (subtype === 'two_way_conditional_prob') {
        base.standard = 'CCSS.HSS.CP.A.4';
        base.inputKind = 'fraction';
        var aT = ri(6, 22);
        var bT = ri(5, 18);
        if (aT === bT) aT += 2;
        var cT = ri(5, 20);
        var dT = ri(6, 19);
        if (bT === cT) cT += 2;
        var r1Tot = aT + bT;
        var c1Tot = aT + cT;
        var grandN = aT + bT + cT + dT;
        var condF = reduceFrac(aT, r1Tot);
        var jointF = reduceFrac(aT, grandN);
        var invCondF = reduceFrac(aT, c1Tot);
        var compF = reduceFrac(bT, r1Tot);
        base.expression = 'Sports: [Honor=' + aT + ', Other=' + bT + ']; Arts: [Honor=' + cT + ', Other=' + dT + '] -> P(Honor | Sports)';
        base.word = 'Two-way P(Honor|Sports) ' + aT + '/' + r1Tot;
        base.prompt = 'In a two-way survey of ' + grandN + ' students, Sports has ' + aT + ' Honor Roll and ' + bT + ' Other students; Arts has ' + cT + ' Honor Roll and ' + dT + ' Other students. Given a student is in Sports, find P(Honor Roll | Sports) as a simplified fraction.';
        base.answer = condF.str;
        base.target = condF.str;
        base.hints = [
          'Step 1 (Strategy): For conditional probability P(A | B), restrict your denominator ONLY to the GIVEN group B (Sports), not the grand total.',
          'Step 2 (Setup): Total students in Sports = ' + aT + ' + ' + bT + ' = ' + r1Tot + '. Of those, ' + aT + ' are on Honor Roll.',
          'Step 3 (Finish): Write ' + aT + '/' + r1Tot + ' and simplify to lowest terms: ' + condF.str + '.',
        ];
        base.workedExampleSteps = [
          'Find the given condition row total (Sports): ' + aT + ' + ' + bT + ' = ' + r1Tot + '.',
          'Form conditional ratio: P(Honor Roll | Sports) = ' + aT + '/' + r1Tot + (condF.str !== (aT + '/' + r1Tot) ? (' = ' + condF.str) : '') + '.',
        ];
        base.misconceptionRules = [
          { value: jointF.str, code: 'misconception_joint_instead_of_conditional', label: 'Divided by grand total instead of given-group row total', coaching: 'You computed joint probability P(Honor and Sports) = ' + aT + '/' + grandN + '. "Given Sports" restricts the denominator to Sports total (' + r1Tot + ')!', prerequisiteDomainId: 'hs_signed_rationals' },
          { value: invCondF.str, code: 'misconception_inverted_condition', label: 'Reversed condition — computed P(Sports | Honor) instead of P(Honor | Sports)', coaching: 'Divide by the total of the GIVEN group after the bar "|": Sports total = ' + r1Tot + ', not Honor Roll total (' + c1Tot + ').', prerequisiteDomainId: 'hs_signed_rationals' },
          { value: compF.str, code: 'misconception_used_complement_numerator', label: 'Used complement count in numerator', coaching: 'The target event is Honor Roll (' + aT + '), not Other (' + bT + ').', prerequisiteDomainId: null },
        ];
        base.choices = buildUniqueChoices(base.answer, base.misconceptionRules, rng, function (g) { return reduceFrac(aT + g, r1Tot + 1).str; });
      } else if (subtype === 'linear_regression_residual') {
        base.standard = 'CCSS.HSS.ID.B.6';
        base.inputKind = 'number';
        var slopeR = pick([1.5, 2, 2.5, 3, 4, -2, -3]);
        var xObs = pick([2, 4, 6, 8, 10]);
        var intR = ri(10, 36);
        var resid = pick([-7, -6, -5, -4, -3, 3, 4, 5, 6, 7]);
        var yHat = slopeR * xObs + intR;
        if (yHat === resid || (2 * yHat + resid) === resid) resid = resid > 0 ? -(resid + 1) : (Math.abs(resid) + 1);
        var yObs = yHat + resid;
        base.expression = 'ŷ = ' + slopeR + 'x + ' + intR + ' ; observed (' + xObs + ', ' + yObs + ') -> residual';
        base.word = 'Residual at (' + xObs + ',' + yObs + ')';
        base.prompt = 'A linear regression line of best fit is ŷ = ' + slopeR + 'x + ' + intR + '. For an observed point (' + xObs + ', ' + yObs + '), compute the residual (Actual − Predicted).';
        base.answer = String(resid);
        base.target = base.answer;
        base.hints = [
          'Step 1 (Strategy): Residual = Actual y − Predicted ŷ. Substitute x into the line of best fit first.',
          'Step 2 (Setup): Predicted ŷ = (' + slopeR + ')(' + xObs + ') + ' + intR + ' = ' + yHat + '.',
          'Step 3 (Finish): Subtract Actual − Predicted: ' + yObs + ' − ' + yHat + ' = ' + resid + '.',
        ];
        base.workedExampleSteps = [
          'Substitute x = ' + xObs + ' into ŷ = ' + slopeR + 'x + ' + intR + ' to get ŷ = ' + yHat + '.',
          'Compute Residual = y − ŷ = ' + yObs + ' − ' + yHat + ' = ' + resid + '.',
        ];
        base.misconceptionRules = [
          { value: String(-resid), code: 'misconception_reversed_residual_order', label: 'Computed Predicted − Actual instead of Actual − Predicted', coaching: 'Residual is always Actual y minus Predicted ŷ (' + yObs + ' − ' + yHat + ' = ' + resid + '), not ŷ − y!', prerequisiteDomainId: 'hs_signed_rationals' },
          { value: String(yHat), code: 'misconception_reported_predicted_not_residual', label: 'Stopped at predicted value ŷ without subtracting from actual y', coaching: 'You found ŷ = ' + yHat + '. One more step: Residual = ' + yObs + ' − ' + yHat + ' = ' + resid + '.', prerequisiteDomainId: 'hs_slope_linear_graphing' },
          { value: String(yObs + yHat), code: 'misconception_added_actual_and_predicted', label: 'Added actual and predicted values instead of subtracting', coaching: 'Find the vertical error difference: Actual (' + yObs + ') − Predicted (' + yHat + ') = ' + resid + '.', prerequisiteDomainId: 'hs_signed_rationals' },
        ];
        base.choices = buildUniqueChoices(base.answer, base.misconceptionRules, rng, function (g) { return String(resid + g * 2); });
      } else {
        // compound_independent_prob: P(A and B) = P(A) * P(B)
        base.standard = 'CCSS.HSS.CP.A.2';
        base.inputKind = 'fraction';
        var pSpecs = [[1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5], [1, 6], [5, 6], [3, 8], [5, 8]];
        var qSpecs = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [4, 5]];
        var ps19 = pSpecs[(sNum + ri(0, pSpecs.length - 1)) % pSpecs.length];
        var qs19 = qSpecs[(sNum * 3 + ri(0, qSpecs.length - 1)) % qSpecs.length];
        var pN = ps19[0], pD = ps19[1], qN = qs19[0], qD = qs19[1];
        var ansComp = reduceFrac(pN * qN, pD * qD);
        var addDenComp = reduceFrac(pN + qN, pD + qD);
        var sumProbComp = reduceFrac(pN * qD + qN * pD, pD * qD);
        var divProbComp = reduceFrac(pN * qD, pD * qN);
        base.expression = 'P(A) = ' + pN + '/' + pD + ', P(B) = ' + qN + '/' + qD + ' (independent) -> P(A and B)';
        base.word = 'Independent ' + pN + '/' + pD + ' * ' + qN + '/' + qD;
        base.prompt = 'Events A and B are independent with P(A) = ' + pN + '/' + pD + ' and P(B) = ' + qN + '/' + qD + '. Find P(A and B) as a simplified fraction.';
        base.answer = ansComp.str;
        base.target = ansComp.str;
        base.hints = [
          'Step 1 (Strategy): For independent events, use the Multiplication Rule: P(A and B) = P(A) × P(B).',
          'Step 2 (Setup): Multiply numerators (' + pN + ' × ' + qN + ' = ' + (pN * qN) + ') and denominators (' + pD + ' × ' + qD + ' = ' + (pD * qD) + ').',
          'Step 3 (Finish): Reduce ' + (pN * qN) + '/' + (pD * qD) + ' to lowest terms: ' + ansComp.str + '.',
        ];
        base.workedExampleSteps = [
          'Multiply independent probabilities: (' + pN + '/' + pD + ') × (' + qN + '/' + qD + ') = ' + (pN * qN) + '/' + (pD * qD) + '.',
          'Simplify to lowest terms: ' + ansComp.str + '.',
        ];
        base.misconceptionRules = [
          { value: addDenComp.str, code: 'misconception_added_denominators', label: 'Added numerators and denominators instead of multiplying', coaching: 'For independent compound events, MULTIPLY P(A) × P(B) = (' + pN + '×' + qN + ')/(' + pD + '×' + qD + ') = ' + ansComp.str + '!', prerequisiteDomainId: 'hs_signed_rationals' },
          { value: sumProbComp.str, code: 'misconception_added_independent_probs', label: 'Added P(A) + P(B) instead of multiplying', coaching: 'Adding is for mutually exclusive OR events. Independent AND events multiply: P(A) × P(B) = ' + ansComp.str + '.', prerequisiteDomainId: 'hs_signed_rationals' },
          { value: divProbComp.str, code: 'misconception_divided_instead_of_multiplied', label: 'Divided probabilities instead of multiplying', coaching: 'Multiply straight across: (' + pN + ' × ' + qN + ') / (' + pD + ' × ' + qD + ') = ' + ansComp.str + '.', prerequisiteDomainId: 'hs_signed_rationals' },
        ];
        base.choices = buildUniqueChoices(base.answer, base.misconceptionRules, rng, function (g) { return reduceFrac(pN * qN + g, pD * qD).str; });
      }
    }

    // -----------------------------------------------------------------------
    // DOMAIN 10 (Step 20): SAT / PSAT Math Passport & Problem-Solving Readiness (SAT-MATH)
    // -----------------------------------------------------------------------
    else if (dom.domainId === 'hs_sat_psat_readiness') {
      if (subtype === 'sat_heart_algebra_param') {
        base.standard = 'SAT-MATH.HOA';
        base.inputKind = 'number';
        var sa = ri(2, 6);
        var sb = pick([2, 3, 4, 5]);
        if (sa === sb) sa = sa < 6 ? sa + 1 : sa - 1;
        var sScale = pick([2, 3, 4]);
        var sd = sb * sScale;
        var kTarget = sa * sScale;
        var sc1 = ri(5, 15);
        var sc2 = sc1 * sScale + pick([-5, -3, 3, 5]);
        var addErr = sa + (sd - sb);
        base.expression = sa + 'x + ' + sb + 'y = ' + sc1 + ' ; kx + ' + sd + 'y = ' + sc2 + ' (no solution) -> k';
        base.word = 'SAT no-solution param k=' + kTarget;
        base.prompt = 'SAT Heart of Algebra: In the system ' + sa + 'x + ' + sb + 'y = ' + sc1 + ' and kx + ' + sd + 'y = ' + sc2 + ', for what value of constant k does the system have NO solution?';
        base.answer = String(kTarget);
        base.target = 'k=' + kTarget;
        base.hints = [
          'Step 1 (Strategy): A linear system has no solution when the lines are parallel: the x- and y-coefficients share the same ratio k / a = d / b while constants do not.',
          'Step 2 (Setup): The y-coefficient scales by ' + sd + ' ÷ ' + sb + ' = ' + sScale + ', so k / ' + sa + ' = ' + sScale + '.',
          'Step 3 (Finish): Multiply ' + sa + ' × ' + sScale + ' = ' + kTarget + ' (and note ' + sc2 + ' ≠ ' + (sc1 * sScale) + ', confirming parallel lines).',
        ];
        base.workedExampleSteps = [
          'Parallel lines require matching coefficient ratios: k / ' + sa + ' = ' + sd + ' / ' + sb + ' = ' + sScale + '.',
          'Solve for k: k = ' + sa + ' × ' + sScale + ' = ' + kTarget + '.',
          'Verify constants differ (' + sc2 + ' ≠ ' + sc1 + ' × ' + sScale + '), so the system has no solution.',
        ];
        base.misconceptionRules = [
          { value: String(addErr), code: 'misconception_additive_scaling_system', label: 'Added difference instead of multiplying by scale factor', coaching: 'Parallel slopes require MULTIPLICATIVE scaling (×' + sScale + '), not adding +' + (sd - sb) + ': k = ' + sa + ' × ' + sScale + ' = ' + kTarget + '!', prerequisiteDomainId: 'hs_systems_equations' },
          { value: String(-kTarget), code: 'misconception_sign_dropped', label: 'Inverted sign of parameter k', coaching: 'Both equations have +y on the left, so k keeps the same sign as ' + sa + ': k = +' + kTarget + '.', prerequisiteDomainId: 'hs_systems_equations' },
          { value: String(sa), code: 'misconception_equated_x_coeff_ignoring_y', label: 'Matched x-coefficients without scaling for y-coefficients', coaching: 'Because ' + sd + 'y is ' + sScale + ' times ' + sb + 'y, kx must also be ' + sScale + ' times ' + sa + 'x.', prerequisiteDomainId: 'hs_systems_equations' },
        ];
        base.choices = buildUniqueChoices(base.answer, base.misconceptionRules, rng, function (g) { return String(kTarget + g * 2); });
      } else if (subtype === 'sat_data_percent_rate') {
        base.standard = 'SAT-MATH.PSDA';
        base.inputKind = 'number';
        var basePrice = pick([100, 200, 300, 400, 500]);
        var incPct = pick([10, 20, 30, 40, 50]);
        var decPct = pick([10, 20, 30, 40]);
        var afterInc = (basePrice * (100 + incPct)) / 100;
        var finalPrice = (afterInc * (100 - decPct)) / 100;
        var netLinear = (basePrice * (100 + incPct - decPct)) / 100;
        base.expression = '$' + basePrice + ' ↑' + incPct + '% then ↓' + decPct + '%';
        base.word = 'SAT percent $' + basePrice + ' +' + incPct + '% -' + decPct + '%';
        base.prompt = 'SAT Data & Rates: An item priced at $' + basePrice + ' is marked up by ' + incPct + '%, and the new price is then discounted by ' + decPct + '%. What is the final price in dollars?';
        base.answer = String(finalPrice);
        base.target = base.answer;
        base.hints = [
          'Step 1 (Strategy): Apply successive percent changes by multiplying factors: Original × (1 + r₁) × (1 − r₂). Do not add/subtract percents directly.',
          'Step 2 (Setup): After the +' + incPct + '% markup, the intermediate price is $' + basePrice + ' × ' + (1 + incPct / 100).toFixed(2) + ' = $' + afterInc + '.',
          'Step 3 (Finish): Apply the ' + decPct + '% discount to $' + afterInc + ': $' + afterInc + ' × ' + (1 - decPct / 100).toFixed(2) + ' = $' + finalPrice + '.',
        ];
        base.workedExampleSteps = [
          'Markup step: $' + basePrice + ' × ' + (1 + incPct / 100) + ' = $' + afterInc + '.',
          'Discount step on new base: $' + afterInc + ' × ' + (1 - decPct / 100) + ' = $' + finalPrice + '.',
        ];
        base.misconceptionRules = [
          { value: String(netLinear), code: 'misconception_added_sequential_percents', label: 'Combined sequential percents linearly instead of multiplying', coaching: 'Classic SAT trap! The ' + decPct + '% discount applies to $' + afterInc + ' (not $' + basePrice + '), so the final price is $' + finalPrice + ', not $' + netLinear + '!', prerequisiteDomainId: 'hs_stats_probability' },
          { value: String(afterInc), code: 'misconception_stopped_after_first_percent', label: 'Stopped after applying only the first percent change', coaching: 'You found the marked-up price ($' + afterInc + '). Now discount that by ' + decPct + '% to get $' + finalPrice + '.', prerequisiteDomainId: 'hs_stats_probability' },
          { value: String(basePrice + incPct - decPct), code: 'misconception_treated_percent_as_dollars', label: 'Treated percentage points as flat dollars', coaching: 'Convert percents to multipliers: ×' + (1 + incPct / 100) + ' and ×' + (1 - decPct / 100) + '.', prerequisiteDomainId: 'hs_stats_probability' },
        ];
        base.choices = buildUniqueChoices(base.answer, base.misconceptionRules, rng, function (g) { return String(finalPrice + g * 4); });
      } else if (subtype === 'sat_passport_advanced_func') {
        base.standard = 'SAT-MATH.PAM';
        base.inputKind = 'number';
        if (sNum % 2 === 0) {
          // Composite function g(f(t))
          var fa20 = ri(2, 4);
          var fb20 = pick([-5, -3, -2, 2, 3, 5]);
          var gd20 = ri(2, 9);
          var tIn = pick([-2, -1, 1, 2, 3]);
          var innerU = fa20 * tIn + fb20;
          if (Math.abs(innerU) <= 1 || innerU === tIn) {
            fb20 = fb20 > 0 ? fb20 + 3 : fb20 - 3;
            innerU = fa20 * tIn + fb20;
          }
          var ansCompFn = innerU * innerU - gd20;
          var revCompFn = fa20 * (tIn * tIn - gd20) + fb20;
          var prodFn = innerU * (tIn * tIn - gd20);
          var guardFn = 0;
          while ((ansCompFn === revCompFn || ansCompFn === prodFn) && guardFn < 6) {
            guardFn += 1;
            gd20 += 2;
            ansCompFn = innerU * innerU - gd20;
            revCompFn = fa20 * (tIn * tIn - gd20) + fb20;
            prodFn = innerU * (tIn * tIn - gd20);
          }
          base.expression = 'f(x) = ' + fmtLinearExpr(fa20, fb20) + ', g(x) = x² - ' + gd20 + ' -> g(f(' + tIn + '))';
          base.word = 'SAT g(f(' + tIn + '))';
          base.prompt = 'SAT Passport to Advanced Math: Given f(x) = ' + fmtLinearExpr(fa20, fb20) + ' and g(x) = x² − ' + gd20 + ', find the value of g(f(' + tIn + ')).';
          base.answer = String(ansCompFn);
          base.target = base.answer;
          base.hints = [
            'Step 1 (Strategy): Evaluate composite functions from the INSIDE OUT — find the inner value f(' + tIn + ') first, then plug that result into g(x).',
            'Step 2 (Setup): f(' + tIn + ') = ' + fa20 + '(' + tIn + ')' + fmtSignedTerm(fb20, false) + ' = ' + innerU + '.',
            'Step 3 (Finish): Plug ' + innerU + ' into g(x): (' + innerU + ')² − ' + gd20 + ' = ' + (innerU * innerU) + ' − ' + gd20 + ' = ' + ansCompFn + '.',
          ];
          base.workedExampleSteps = [
            'Evaluate inner function: f(' + tIn + ') = ' + innerU + '.',
            'Substitute into outer function: g(' + innerU + ') = (' + innerU + ')² − ' + gd20 + ' = ' + ansCompFn + '.',
          ];
          base.misconceptionRules = [
            { value: String(revCompFn), code: 'misconception_reversed_composition_order', label: 'Evaluated f(g(t)) instead of g(f(t))', coaching: 'Always evaluate the INNER function f(' + tIn + ') = ' + innerU + ' first, then plug into g(x)!', prerequisiteDomainId: 'hs_quadratics_factoring' },
            { value: String(prodFn), code: 'misconception_multiplied_functions_instead_of_composing', label: 'Multiplied f(t) × g(t) instead of composing g(f(t))', coaching: 'g(f(' + tIn + ')) means plugging f(' + tIn + ') INTO g, not multiplying f(' + tIn + ') by g(' + tIn + ').', prerequisiteDomainId: 'hs_quadratics_factoring' },
            { value: String(innerU * innerU + gd20), code: 'misconception_sign_dropped', label: 'Added constant instead of subtracting in g(x)', coaching: 'Notice g(x) = x² − ' + gd20 + ', so subtract ' + gd20 + ' from ' + (innerU * innerU) + '.', prerequisiteDomainId: 'hs_signed_rationals' },
          ];
          base.choices = buildUniqueChoices(base.answer, base.misconceptionRules, rng, function (g) { return String(ansCompFn + g * 3); });
        } else {
          // Equivalent-form identity: (a*x + p)(x + q) = a*x^2 + k*x + p*q -> find k
          var leadA = ri(2, 4);
          var pF = pick([-6, -5, -4, -3, -2, 2, 3, 4, 5]);
          var qF = pick([-5, -4, -3, -2, 2, 3, 4, 5]);
          var kMid = leadA * qF + pF;
          var pTerm = pF > 0 ? (' + ' + pF) : (' - ' + Math.abs(pF));
          var qTerm = qF > 0 ? (' + ' + qF) : (' - ' + Math.abs(qF));
          var pqC = pF * qF;
          base.expression = '(' + leadA + 'x' + pTerm + ')(x' + qTerm + ') = ' + leadA + 'x² + kx' + fmtSignedTerm(pqC, false) + ' -> k';
          base.word = 'SAT equiv form k=' + kMid;
          base.prompt = 'SAT Passport to Advanced Math: If (' + leadA + 'x' + pTerm + ')(x' + qTerm + ') = ' + leadA + 'x² + kx' + fmtSignedTerm(pqC, false) + ' for all x, what is the value of k?';
          base.answer = String(kMid);
          base.target = 'k=' + kMid;
          base.hints = [
            'Step 1 (Strategy): The middle x-coefficient k comes from summing the Outer and Inner products when expanding the binomials.',
            'Step 2 (Setup): Outer = (' + leadA + 'x)(' + qF + ') = ' + (leadA * qF) + 'x; Inner = (' + pF + ')(x) = ' + pF + 'x.',
            'Step 3 (Finish): Combine Outer + Inner: ' + (leadA * qF) + ' + (' + pF + ') = ' + kMid + '.',
          ];
          base.workedExampleSteps = [
            'Compute Outer + Inner x-terms: (' + leadA + '·' + qF + ')x + (' + pF + ')x = (' + (leadA * qF) + ' + ' + pF + ')x.',
            'Match coefficient of x: k = ' + kMid + '.',
          ];
          base.misconceptionRules = [
            { value: String(pF + qF), code: 'misconception_forgot_leading_coeff_in_foil', label: 'Added p + q without multiplying q by leading coefficient a', coaching: 'Include the leading coefficient ' + leadA + ' in the Outer product: ' + leadA + '(' + qF + ') + ' + pF + ' = ' + kMid + '!', prerequisiteDomainId: 'hs_quadratics_factoring' },
            { value: String(pqC), code: 'misconception_used_constant_term_for_middle_coeff', label: 'Multiplied p × q instead of finding Outer + Inner', coaching: 'p × q gives the constant term (' + pqC + '), not the middle x-coefficient k.', prerequisiteDomainId: 'hs_quadratics_factoring' },
            { value: String(leadA * pF + qF), code: 'misconception_paired_wrong_binomial_terms', label: 'Multiplied lead coefficient by inner term instead of outer term', coaching: 'Outer pairs ' + leadA + 'x with ' + qF + '; Inner pairs ' + pF + ' with x.', prerequisiteDomainId: 'hs_expressions_distributive' },
          ];
          base.choices = buildUniqueChoices(base.answer, base.misconceptionRules, rng, function (g) { return String(kMid + g * 2); });
        }
      } else {
        // sat_geom_trig_gridin: Right-Triangle Area via Pythagorean OR Cofunction sin(A) = cos(B)
        base.standard = 'SAT-MATH.GEOM';
        base.inputKind = 'number';
        if (sNum % 2 === 0) {
          var satTriples = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [6, 8, 10], [9, 12, 15], [10, 24, 26]];
          var st20 = satTriples[(sNum + ri(0, satTriples.length - 1)) % satTriples.length];
          var lA = st20[0], lB = st20[1], hC = st20[2];
          var triArea = (lA * lB) / 2;
          base.expression = 'Right Δ: leg = ' + lA + ', hyp = ' + hC + ' -> Area';
          base.word = 'SAT right triangle area ' + lA + '-' + hC;
          base.prompt = 'SAT Geometry Grid-In: A right triangle has one leg of length ' + lA + ' and hypotenuse ' + hC + '. What is the AREA of the triangle?';
          base.answer = String(triArea);
          base.target = base.answer;
          base.hints = [
            'Step 1 (Strategy): Find the missing perpendicular leg first using a² + b² = c², then compute Area = ½ × base × height.',
            'Step 2 (Setup): Missing leg b = √(' + hC + '² − ' + lA + '²) = √(' + (hC * hC) + ' − ' + (lA * lA) + ') = ' + lB + '.',
            'Step 3 (Finish): Area = ½ × ' + lA + ' × ' + lB + ' = ' + triArea + '.',
          ];
          base.workedExampleSteps = [
            'Find missing leg: b = √(' + (hC * hC) + ' − ' + (lA * lA) + ') = √' + (lB * lB) + ' = ' + lB + '.',
            'Compute triangle area using the two perpendicular legs: ½(' + lA + ')(' + lB + ') = ' + triArea + '.',
          ];
          base.misconceptionRules = [
            { value: String(lA * lB), code: 'misconception_forgot_half_triangle_area', label: 'Forgot to multiply by 1/2 for triangle area', coaching: 'You computed base × height (' + (lA * lB) + ') for a rectangle. Divide by 2 for a triangle: ' + triArea + '!', prerequisiteDomainId: 'hs_geometry_pythag_trig' },
            { value: String(Math.round(0.5 * lA * hC)), code: 'misconception_used_hypotenuse_as_height', label: 'Used hypotenuse instead of perpendicular leg for triangle area', coaching: 'Use the two perpendicular legs (' + lA + ' and ' + lB + '), not the hypotenuse (' + hC + ')!', prerequisiteDomainId: 'hs_geometry_pythag_trig' },
            { value: String(lB), code: 'misconception_stopped_at_missing_leg', label: 'Stopped after finding the missing leg instead of computing area', coaching: 'Good job finding leg b = ' + lB + '! Now finish: Area = ½ × ' + lA + ' × ' + lB + ' = ' + triArea + '.', prerequisiteDomainId: 'hs_geometry_pythag_trig' },
          ];
          base.choices = buildUniqueChoices(base.answer, base.misconceptionRules, rng, function (g) { return String(triArea + g * 3); });
        } else {
          // Cofunction identity: sin((a*x + b)°) = cos((c*x + d)°) -> (a+c)x + (b+d) = 90
          var coX = ri(5, 16);
          var coA = ri(2, 4);
          var coC = ri(1, 3);
          var coB = pick([-6, -4, -2, 4, 6, 8, 10]);
          var ang1 = coA * coX + coB;
          if (ang1 < 15 || ang1 > 75) { coX = 10; coA = 3; coC = 2; coB = 5; ang1 = 35; }
          var coD = 90 - (coA + coC) * coX - coB;
          var e1Str = coA + 'x' + fmtSignedTerm(coB, false);
          var e2Str = (coC === 1 ? 'x' : (coC + 'x')) + fmtSignedTerm(coD, false);
          var used180 = Math.round((180 - coB - coD) / (coA + coC));
          var setEq = coA !== coC ? Math.round((coD - coB) / (coA - coC)) : coX + 5;
          base.expression = 'sin((' + e1Str + ')°) = cos((' + e2Str + ')°) -> x';
          base.word = 'SAT cofunction sin=cos x=' + coX;
          base.prompt = 'SAT Trig Grid-In: For acute angles in a right triangle, sin((' + e1Str + ')°) = cos((' + e2Str + ')°). Solve for x.';
          base.answer = String(coX);
          base.target = 'x=' + coX;
          base.hints = [
            'Step 1 (Strategy): By the complementary angle cofunction identity, sin(A) = cos(B) for acute angles means A + B = 90°.',
            'Step 2 (Setup): Set (' + e1Str + ') + (' + e2Str + ') = 90 → ' + (coA + coC) + 'x' + fmtSignedTerm(coB + coD, false) + ' = 90.',
            'Step 3 (Finish): Isolate x: ' + (coA + coC) + 'x = ' + (90 - coB - coD) + ' → x = ' + coX + '.',
          ];
          base.workedExampleSteps = [
            'Apply cofunction rule A + B = 90°: (' + e1Str + ') + (' + e2Str + ') = 90.',
            'Combine like terms: ' + (coA + coC) + 'x' + fmtSignedTerm(coB + coD, false) + ' = 90 → ' + (coA + coC) + 'x = ' + (90 - coB - coD) + '.',
            'Divide by ' + (coA + coC) + ': x = ' + coX + '.',
          ];
          base.misconceptionRules = [
            { value: String(used180), code: 'misconception_used_180_instead_of_90', label: 'Set complementary trig angles equal to 180° instead of 90°', coaching: 'Acute angles in a right triangle are COMPLEMENTARY (sum to 90°), not supplementary (180°)!', prerequisiteDomainId: 'hs_geometry_pythag_trig' },
            { value: String(setEq), code: 'misconception_set_angles_equal_for_cofunction', label: 'Set the two angles equal instead of summing to 90°', coaching: 'sin(A) = cos(B) means A + B = 90°, not A = B.', prerequisiteDomainId: 'hs_geometry_pythag_trig' },
            { value: String(ang1), code: 'misconception_reported_angle_not_x', label: 'Reported the angle measure instead of solving for x', coaching: 'The first angle is ' + ang1 + '°, and the variable value is x = ' + coX + '.', prerequisiteDomainId: 'hs_linear_equations' },
          ];
          base.choices = buildUniqueChoices(base.answer, base.misconceptionRules, rng, function (g) { return String(coX + g * 2); });
        }
      }
    }

    base.progressiveHints = buildProgressiveHintStages(base);
    base.hint = base.hints[0] || '';
    base.workedExample = base.workedExampleSteps.join(' ');
    return base;
  }

  function generateHsRtiSet(domainIdOrStep, seedStart, count, opts) {
    var n = Math.max(1, Math.min(20, Math.round(Number(count) || 4)));
    var baseSeed = Math.abs(Math.round(Number(seedStart) || 1)) || 1;
    var list = [];
    for (var i = 0; i < n; i++) {
      list.push(generateHsRtiProblem(domainIdOrStep, baseSeed + i, opts));
    }
    return list;
  }

  function valuesMatchByKind(inputKind, expectedStr, rawStudent) {
    var expClean = cleanMathStr(expectedStr);
    var stuClean = cleanMathStr(rawStudent);
    if (!stuClean) return false;
    if (expClean.replace(/\s+/g, '').toLowerCase() === stuClean.replace(/\s+/g, '').toLowerCase()) return true;

    if (inputKind === 'number' || inputKind === 'fraction') {
      var pe = parseFractionOrNumber(expClean);
      var ps = parseFractionOrNumber(stuClean);
      if (pe.ok && ps.ok && Math.abs(pe.val - ps.val) < 1e-9) return true;
      return false;
    }
    if (inputKind === 'expression') {
      var le = parseLinearExpr(expClean);
      var ls = parseLinearExpr(stuClean);
      return !!(le.ok && ls.ok && le.a === ls.a && le.b === ls.b);
    }
    if (inputKind === 'ordered_pair') {
      var oe = parseOrderedPair(expClean);
      var os = parseOrderedPair(stuClean);
      return !!(oe.ok && os.ok && Math.abs(oe.x - os.x) < 1e-9 && Math.abs(oe.y - os.y) < 1e-9);
    }
    if (inputKind === 'roots') {
      var re = parseRootPair(expClean);
      var rs = parseRootPair(stuClean);
      return !!(re.ok && rs.ok && re.roots.length === rs.roots.length &&
        re.roots.every(function (v, idx) { return Math.abs(v - rs.roots[idx]) < 1e-9; }));
    }
    if (inputKind === 'radical') {
      var rde = parseRadical(expClean);
      var rds = parseRadical(stuClean);
      return !!(rde.ok && rds.ok && rde.coeff === rds.coeff && rde.rad === rds.rad);
    }
    if (inputKind === 'scinot') {
      var se = parseSciNot(expClean);
      var ss = parseSciNot(stuClean);
      return !!(se.ok && ss.ok && Math.abs(se.mantissa - ss.mantissa) < 1e-6 && se.exp === ss.exp);
    }
    return false;
  }

  function checkHsRtiAnswer(problem, rawResponse) {
    if (!problem) return { correct: false, normalized: '' };
    var stu = String(rawResponse == null ? '' : rawResponse).trim();
    var ok = valuesMatchByKind(problem.inputKind || 'number', problem.answer, stu);
    return { correct: ok, normalized: stu };
  }

  function diagnoseHsRtiResponse(problem, rawResponse) {
    var checked = checkHsRtiAnswer(problem, rawResponse);
    if (checked.correct) return { correct: true, misconception: null };
    var stu = checked.normalized;
    var rules = Array.isArray(problem && problem.misconceptionRules) ? problem.misconceptionRules : [];
    for (var i = 0; i < rules.length; i++) {
      var r = rules[i];
      if (!r) continue;
      if (valuesMatchByKind(problem.inputKind || 'number', r.value, stu) ||
          (r.altValue && valuesMatchByKind(problem.inputKind || 'number', r.altValue, stu)) ||
          cleanMathStr(r.value).replace(/\s+/g, '') === cleanMathStr(stu).replace(/\s+/g, '')) {
        return {
          correct: false,
          misconception: {
            code: r.code,
            label: r.label,
            coaching: r.coaching,
            prerequisiteDomainId: r.prerequisiteDomainId || null,
          },
        };
      }
    }
    // Generic fallback checks (e.g., exact unnormalized scinot, swapped ordered pair, single root)
    if (problem && problem.inputKind === 'scinot') {
      var ps = parseSciNot(stu);
      var pe = parseSciNot(problem.answer);
      if (ps.ok && pe.ok && Math.abs(ps.mantissa * Math.pow(10, ps.exp) - pe.mantissa * Math.pow(10, pe.exp)) < 1e-6 && (ps.mantissa >= 10 || ps.mantissa < 1)) {
        return {
          correct: false,
          misconception: {
            code: 'misconception_unnormalized_scinot',
            label: 'Equivalent value, but mantissa is not between 1 and 10',
            coaching: 'Your value matches, but scientific notation requires 1 ≤ mantissa < 10. Adjust the decimal and exponent to ' + problem.answer + '.',
            prerequisiteDomainId: null,
          },
        };
      }
    }
    return { correct: false, misconception: null };
  }

  // Hydrate initial 4 seeded items for Steps 14–18 in MILESTONES
  for (var msIdx = 13; msIdx < MILESTONES.length; msIdx++) {
    if (MILESTONES[msIdx] && (!MILESTONES[msIdx].items || !MILESTONES[msIdx].items.length)) {
      MILESTONES[msIdx].items = generateHsRtiSet(MILESTONES[msIdx].step, MILESTONES[msIdx].step * 101, 4);
    }
  }

  // 26 IES Schema-Based Word-Problem Transfer Capstones (2 per milestone, Steps 1–13)
  var CAPSTONE_BY_STEP = {
    1: [
      { id: 'cap-s1-1', schema: 'Make-10 / Combine', prompt: 'Maya had 7 stickers and earned 6 more stickers. How many stickers does Maya have now?', choices: ['12', '13', '14', '15'], answer: '13', hint: 'Make a friendly 10 first: 7 + 3 = 10, then add the remaining 3.', explain: '7 + 3 = 10, and 10 + 3 = 13 stickers.' },
      { id: 'cap-s1-2', schema: 'Place Value / Combine', prompt: 'A box holds 10 crayons and there are 8 extra crayons on the table. How many crayons in all?', choices: ['16', '18', '20', '81'], answer: '18', hint: '1 ten and 8 ones make 18.', explain: '10 + 8 = 18 crayons.' },
    ],
    2: [
      { id: 'cap-s2-1', schema: 'Place-Value Trading', prompt: 'Sam has 2 bags of 10 marbles and 14 loose marbles. After trading 10 loose marbles for 1 full bag, how many marbles does Sam have?', choices: ['24', '34', '44', '214'], answer: '34', hint: '14 ones trades into 1 ten and 4 ones: 3 tens + 4 ones.', explain: '2 tens + 1 ten + 4 ones = 34 marbles.' },
      { id: 'cap-s2-2', schema: 'Take-Away / Regrouping', prompt: 'A basket has 35 apples. Students eat 7 apples at snack time. How many apples remain?', choices: ['26', '27', '28', '29'], answer: '28', hint: '35 - 5 = 30, then subtract 2 more to get 28.', explain: '35 - 7 = 28 apples.' },
    ],
    3: [
      { id: 'cap-s3-1', schema: 'Change Increase', prompt: 'A bus starts with 18 riders and picks up 24 more riders. How many riders are on the bus now?', choices: ['32', '40', '42', '44'], answer: '42', hint: 'Start at 18, hop +20 to 38, then hop +4 to 42.', explain: '18 + 20 = 38; 38 + 4 = 42 riders.' },
      { id: 'cap-s3-2', schema: 'Change Decrease', prompt: 'Noah collected 45 leaves and gave 17 leaves to his partner for art. How many leaves does Noah have left?', choices: ['26', '28', '32', '38'], answer: '28', hint: '45 - 10 = 35, then 35 - 5 = 30, then 30 - 2 = 28.', explain: '45 - 17 = 28 leaves.' },
    ],
    4: [
      { id: 'cap-s4-1', schema: '3-Digit Place Value', prompt: 'A school library packed 2 crates of 100 books and 4 single books (no bundles of 10). How many books are packed?', choices: ['24', '204', '240', '2004'], answer: '204', hint: '2 hundreds + 0 tens + 4 ones uses 0 as the tens placeholder.', explain: '200 + 0 + 4 = 204 books.' },
      { id: 'cap-s4-2', schema: 'Hundreds Trading', prompt: 'An auditorium has 210 chairs. Custodians move 25 chairs to another room. How many chairs stay in the auditorium?', choices: ['175', '185', '195', '235'], answer: '185', hint: '210 - 20 = 190, then 190 - 5 = 185.', explain: '210 - 25 = 185 chairs.' },
    ],
    5: [
      { id: 'cap-s5-1', schema: 'Equal Groups / Array', prompt: 'A garden has 4 rows of tomato plants with 6 plants in each row. How many tomato plants are in the garden?', choices: ['10', '20', '24', '28'], answer: '24', hint: '4 rows of 5 is 20, plus 4 more is 24.', explain: '4 × 6 = 24 tomato plants.' },
      { id: 'cap-s5-2', schema: 'Equal Groups / Array', prompt: 'Six tables each seat 7 students for a science fair. How many students can sit in all?', choices: ['36', '42', '48', '49'], answer: '42', hint: '5 × 7 = 35, plus 1 more group of 7 = 42.', explain: '6 × 7 = 42 students.' },
    ],
    6: [
      { id: 'cap-s6-1', schema: 'Partial-Product Area', prompt: 'Each folder holds 14 worksheets. How many worksheets are inside 6 folders?', choices: ['64', '74', '84', '94'], answer: '84', hint: 'Split 14 into 10 + 4: (10 × 6) + (4 × 6).', explain: '60 + 24 = 84 worksheets.' },
      { id: 'cap-s6-2', schema: '2×2 Area Model', prompt: 'A tile patio is 12 tiles wide and 14 tiles long. How many tiles cover the whole patio?', choices: ['148', '160', '168', '172'], answer: '168', hint: 'Add all 4 boxes: 100 + 40 + 20 + 8.', explain: '12 × 14 = 168 tiles.' },
    ],
    7: [
      { id: 'cap-s7-1', schema: 'Fraction Equivalence', prompt: 'Elena cuts a granola bar into 6 equal pieces and wants to share the exact same amount as 2/3 of the bar. How many sixths should she share?', choices: ['2/6', '3/6', '4/6', '5/6'], answer: '4/6', hint: 'Each 1/3 splits into two 1/6 pieces, so 2/3 = 4/6.', explain: '2/3 = 4/6 of the granola bar.' },
      { id: 'cap-s7-2', schema: 'Fraction Equivalence', prompt: 'A recipe calls for 3/4 cup of oats, but you only have a 1/8-cup scoop. How many 1/8-cup scoops equal 3/4 cup?', choices: ['4 scoops', '5 scoops', '6 scoops', '7 scoops'], answer: '6 scoops', hint: 'Double numerator and denominator: 3/4 = 6/8.', explain: '6/8 equals 3/4 cup.' },
    ],
    8: [
      { id: 'cap-s8-1', schema: 'Fraction Benchmark Comparison', prompt: 'Jay walked 2/3 of a mile and Priya walked 3/6 of a mile. Who walked farther?', choices: ['Jay (2/3 > 3/6)', 'Priya (3/6 > 2/3)', 'They walked the exact same distance'], answer: 'Jay (2/3 > 3/6)', hint: '3/6 equals 1/2, while 2/3 is greater than 1/2.', explain: '2/3 = 4/6, which is greater than 3/6.' },
      { id: 'cap-s8-2', schema: 'Fraction Combine', prompt: 'A pitcher has 1/2 liter of juice and Leo pours in 1/4 liter more. How much juice is in the pitcher now?', choices: ['2/6 liter', '3/4 liter', '3/6 liter', '1 liter'], answer: '3/4 liter', hint: 'Rewrite 1/2 as 2/4, then add 1/4.', explain: '2/4 + 1/4 = 3/4 liter.' },
    ],
    9: [
      { id: 'cap-s9-1', schema: 'Elapsed Time Bridge', prompt: 'Soccer practice begins at 2:45 PM and lasts 35 minutes. What time does practice end?', choices: ['3:10 PM', '3:15 PM', '3:20 PM', '3:25 PM'], answer: '3:20 PM', hint: 'Hop +15 min to 3:00 PM, then +20 min more.', explain: '2:45 + 15m = 3:00; 3:00 + 20m = 3:20 PM.' },
      { id: 'cap-s9-2', schema: 'Fraction Number Line', prompt: 'A trail has markers every 1/4 mile starting from 0. After walking 3 intervals from 0, what mile marker are you at?', choices: ['1/3 mile', '1/2 mile', '3/4 mile', '4/3 miles'], answer: '3/4 mile', hint: 'Three hops of 1/4 land on 3/4.', explain: '0 -> 1/4 -> 2/4 -> 3/4 mile.' },
    ],
    10: [
      { id: 'cap-s10-1', schema: 'Balanced 2-Step Equation', prompt: 'Two identical mystery boxes plus 2 extra 1-lb weights balance 10 lb on a scale (2x + 2 = 10). How much does 1 box weigh?', choices: ['3 lb', '4 lb', '5 lb', '6 lb'], answer: '4 lb', hint: 'Remove 2 lb from both pans (2x = 8), then divide by 2.', explain: '2x = 8 -> x = 4 lb.' },
      { id: 'cap-s10-2', schema: 'Balanced Inverse Step', prompt: 'Three packs of markers plus 1 extra marker equal 13 markers (3x + 1 = 13). How many markers are in each pack?', choices: ['3', '4', '5', '6'], answer: '4', hint: 'Subtract 1 from both sides (3x = 12), then divide by 3.', explain: '3x = 12 -> x = 4 markers per pack.' },
    ],
    11: [
      { id: 'cap-s11-1', schema: 'Signed Change Across Zero', prompt: 'At dawn the temperature was -4°C. By noon it warmed up by +7°C. What is the noon temperature?', choices: ['-11°C', '-3°C', '3°C', '11°C'], answer: '3°C', hint: 'Warm up +4° to reach 0°C, then +3° more.', explain: '-4 + 7 = 3°C.' },
      { id: 'cap-s11-2', schema: 'Signed Change Decrease', prompt: 'A diver is 3 meters above sea level and dives down 8 meters. What is the diver\'s new elevation?', choices: ['-11 m', '-5 m', '5 m', '11 m'], answer: '-5 m', hint: 'Drop 3 m to reach 0 m (sea level), then drop 5 m more.', explain: '3 - 8 = -5 meters.' },
    ],
    12: [
      { id: 'cap-s12-1', schema: '2×2 Area Modeling', prompt: 'A school auditorium has 14 rows with 23 seats in each row. How many total seats are there?', choices: ['292', '312', '322', '342'], answer: '322', hint: 'Split (10 + 4) × (20 + 3) = 200 + 30 + 80 + 12.', explain: '200 + 30 + 80 + 12 = 322 seats.' },
      { id: 'cap-s12-2', schema: 'Distance-to-1 Rational Benchmark', prompt: 'Team A completed 5/6 of its mural and Team B completed 7/8 of an equal-size mural. Which team is closer to finishing?', choices: ['Team A (5/6 > 7/8)', 'Team B (7/8 > 5/6)', 'Both finished the same fraction'], answer: 'Team B (7/8 > 5/6)', hint: '1/8 remaining is smaller than 1/6 remaining.', explain: '7/8 is only 1/8 from 1 whole, so 7/8 > 5/6.' },
    ],
    13: [
      { id: 'cap-s13-1', schema: 'Multi-Step Equation Modeling', prompt: 'Four movie tickets plus a $3 snack fee cost $19 total (4x + 3 = 19). What is the cost of one ticket?', choices: ['$3', '$4', '$5', '$6'], answer: '$4', hint: 'Subtract $3 from $19 ($16), then divide by 4 tickets.', explain: '4x = 16 -> x = $4 per ticket.' },
      { id: 'cap-s13-2', schema: 'Multi-Step Equation with Discount', prompt: 'Three art kits minus a $5 coupon cost $16 total (3x - 5 = 16). What is the regular price of one art kit?', choices: ['$5', '$6', '$7', '$8'], answer: '$7', hint: 'Add $5 back to both sides (3x = 21), then divide by 3.', explain: '3x = 21 -> x = $7 per art kit.' },
    ],
    14: [
      { id: 'cap-s14-1', schema: 'Rate of Change / Slope', prompt: 'A bike rental costs $10 at hour 1 and $22 at hour 4. What is the hourly rate of change (slope)?', choices: ['$3/hr', '$4/hr', '$6/hr', '$12/hr'], answer: '$4/hr', hint: 'Compute rise/run = (22 − 10) / (4 − 1).', explain: '12 / 3 = $4 per hour.' },
      { id: 'cap-s14-2', schema: 'Linear y-Intercept', prompt: 'A candle burns at −2 cm/hr. After 3 hours it is 14 cm tall. How tall was the candle at 0 hours (y-intercept)?', choices: ['8 cm', '17 cm', '20 cm', '22 cm'], answer: '20 cm', hint: 'Plug into 14 = −2(3) + b and solve for b.', explain: '14 = −6 + b → b = 20 cm.' },
    ],
    15: [
      { id: 'cap-s15-1', schema: 'Systems Intersection', prompt: 'Plan A costs y = 2x + 10 and Plan B costs y = 4x + 2. At how many months x do both plans cost the exact same amount?', choices: ['2 months', '4 months', '6 months', '8 months'], answer: '4 months', hint: 'Set 2x + 10 = 4x + 2 and solve for x.', explain: '8 = 2x → x = 4 months (both cost $18).' },
      { id: 'cap-s15-2', schema: 'Systems Elimination', prompt: 'Two tacos and one drink cost $9 (2x + y = 9). Three tacos minus the price of one drink equal $6 (3x − y = 6). What does one taco cost?', choices: ['$2', '$3', '$4', '$5'], answer: '$3', hint: 'Add the two equations: 5x = 15.', explain: '5x = 15 → x = $3 per taco.' },
    ],
    16: [
      { id: 'cap-s16-1', schema: 'Scientific Notation Product', prompt: 'A data center stores 4 × 10^4 files on each of 3 × 10^2 drives. How many files in all (in scientific notation)?', choices: ['1.2 × 10^6', '1.2 × 10^7', '7 × 10^6', '12 × 10^8'], answer: '1.2 × 10^7', hint: '(4 × 3) × 10^(4+2) = 12 × 10^6 = 1.2 × 10^7.', explain: '12 × 10^6 normalizes to 1.2 × 10^7 files.' },
      { id: 'cap-s16-2', schema: 'Radical Simplification', prompt: 'A square garden has area 72 square feet. What is its exact side length in simplified radical form?', choices: ['6√2 ft', '8√2 ft', '36 ft', '12√2 ft'], answer: '6√2 ft', hint: 'Split √72 = √36 · √2.', explain: '√72 = 6√2 feet.' },
    ],
    17: [
      { id: 'cap-s17-1', schema: 'Quadratic Roots', prompt: 'A projectile height is modeled by h = −(x − 1)(x − 7). At which two times x is the height equal to 0?', choices: ['x = -1, -7', 'x = 1, 7', 'x = 1, -7', 'x = 4, 8'], answer: 'x = 1, 7', hint: 'Set each factor equal to 0: x − 1 = 0 and x − 7 = 0.', explain: 'Flipping signs from the factors gives x = 1 and x = 7.' },
      { id: 'cap-s17-2', schema: 'Quadratic Vertex', prompt: 'The cost curve y = x² − 6x + 14 reaches its minimum at its vertex. What is the x-coordinate of the minimum?', choices: ['x = -6', 'x = -3', 'x = 3', 'x = 6'], answer: 'x = 3', hint: 'Use h = −b / (2a) = −(−6) / 2.', explain: 'h = 6 / 2 = 3.' },
    ],
    18: [
      { id: 'cap-s18-1', schema: 'Pythagorean Ladder', prompt: 'A 13-foot ladder leans against a wall with its base 5 feet from the wall. How high up the wall does the ladder reach?', choices: ['8 ft', '10 ft', '12 ft', '14 ft'], answer: '12 ft', hint: 'Use b² = 13² − 5² = 169 − 25 = 144.', explain: '√144 = 12 feet.' },
      { id: 'cap-s18-2', schema: 'Right-Triangle Trig Ratio', prompt: 'A ramp rises 3 ft vertically over a 5 ft sloped length (hypotenuse = 5 ft). What is sin(θ) for the ramp angle θ?', choices: ['3/4', '3/5', '4/5', '5/3'], answer: '3/5', hint: 'SOH: sin(θ) = Opposite / Hypotenuse.', explain: 'sin(θ) = 3/5.' },
    ],
    19: [
      { id: 'cap-s19-1', schema: 'Two-Way Conditional Probability', prompt: 'Of 30 robotics club students, 18 are on Honor Roll and 12 are not. Across the whole school of 120 students, 50 are on Honor Roll. What is P(Honor Roll | Robotics)?', choices: ['3/20', '9/25', '3/5', '2/5'], answer: '3/5', hint: 'Restrict the denominator to the 30 robotics club students: 18/30.', explain: '18/30 simplifies to 3/5.' },
      { id: 'cap-s19-2', schema: 'Regression Residual', prompt: 'A model predicts ŷ = 2x + 15 points after x practice hours. A student who practiced 6 hours actually scored 31 points. What is the residual?', choices: ['-4', '4', '27', '58'], answer: '4', hint: 'Compute ŷ = 2(6) + 15 = 27, then Actual − Predicted.', explain: 'Residual = 31 − 27 = 4.' },
    ],
    20: [
      { id: 'cap-s20-1', schema: 'SAT Sequential Percent', prompt: 'A tablet priced at $200 is marked up 20% and later discounted 20%. What is the final sale price?', choices: ['$192', '$196', '$200', '$204'], answer: '$192', hint: 'Multiply in sequence: $200 × 1.20 = $240, then $240 × 0.80.', explain: '$240 × 0.80 = $192.' },
      { id: 'cap-s20-2', schema: 'SAT No-Solution System', prompt: 'For what value of k does the system 2x + 3y = 11 and kx + 9y = 25 have NO solution?', choices: ['2', '4', '6', '8'], answer: '6', hint: 'Match the y-coefficient scale factor (9 ÷ 3 = 3): k = 2 × 3.', explain: 'k = 6 produces parallel lines with different intercepts.' },
    ],
  };

  function getCapstoneForStep(step) {
    var s = Math.max(1, Math.min(MILESTONES.length, Math.round(Number(step) || 1)));
    return (CAPSTONE_BY_STEP[s] || CAPSTONE_BY_STEP[1]).slice();
  }

  function getMilestone(step) {
    var s = Math.max(1, Math.min(MILESTONES.length, Math.round(Number(step) || 1)));
    for (var i = 0; i < MILESTONES.length; i++) {
      if (MILESTONES[i].step === s) return MILESTONES[i];
    }
    return MILESTONES[0];
  }

  function denomName(d) {
    var n = Math.round(Number(d));
    return Object.prototype.hasOwnProperty.call(DENOM_NAMES, n) ? DENOM_NAMES[n] : (n + 'ths');
  }

  function fnv1a32(text) {
    var h = 2166136261;
    var s = String(text || '');
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function balanceItemChoices(item, targetSlot, salt) {
    if (!item || !Array.isArray(item.choices) || item.choices.length < 2) {
      return item ? Object.assign({}, item) : item;
    }
    var orig = item.choices.slice();
    var ans = String(item.answer == null ? '' : item.answer);
    var ansIdx = orig.indexOf(ans);
    if (ansIdx < 0) return Object.assign({}, item, { choices: orig });
    var n = orig.length;
    var desired = ((Math.floor(Number(targetSlot)) % n) + n) % n;
    var distractors = [];
    for (var i = 0; i < n; i++) {
      if (i !== ansIdx) distractors.push(orig[i]);
    }
    var rng = mulberry32(fnv1a32(String(salt || 'bal') + ':' + String(item.id || item.prompt || '') + ':d') || 1);
    for (var j = distractors.length - 1; j > 0; j--) {
      var k = Math.floor(rng() * (j + 1));
      var tmp = distractors[j];
      distractors[j] = distractors[k];
      distractors[k] = tmp;
    }
    var next = [];
    var dPtr = 0;
    for (var p = 0; p < n; p++) {
      next.push(p === desired ? ans : distractors[dPtr++]);
    }
    return Object.assign({}, item, { choices: next });
  }

  function balanceChoicesList(items, salt) {
    var list = Array.isArray(items) ? items : [];
    var counts = [0, 0, 0, 0];
    var tag = String(salt || 'bal');
    return list.map(function (item, idx) {
      if (!item || !Array.isArray(item.choices) || item.choices.length < 2) {
        return item ? Object.assign({}, item) : item;
      }
      var n = item.choices.length;
      while (counts.length < n) counts.push(0);
      var minC = Infinity;
      for (var c = 0; c < n; c++) {
        if (counts[c] < minC) minC = counts[c];
      }
      var cands = [];
      for (var c2 = 0; c2 < n; c2++) {
        if (counts[c2] === minC) cands.push(c2);
      }
      var h = fnv1a32(tag + ':' + String(item.id || idx) + ':' + idx);
      var slot = cands[h % cands.length];
      counts[slot] += 1;
      return balanceItemChoices(item, slot, tag);
    });
  }

  function getCapstoneSlotMap() {
    if (CAPSTONE_SLOT_CACHE) return CAPSTONE_SLOT_CACHE;
    var flat = [];
    for (var s = 1; s <= MILESTONES.length; s++) {
      var arr = CAPSTONE_BY_STEP[s] || [];
      for (var i = 0; i < arr.length; i++) flat.push(arr[i]);
    }
    var balanced = balanceChoicesList(flat, 'math-capstones');
    var map = Object.create(null);
    for (var j = 0; j < balanced.length; j++) {
      if (balanced[j] && balanced[j].id) map[balanced[j].id] = balanced[j];
    }
    CAPSTONE_SLOT_CACHE = map;
    return map;
  }

  function getMilestonePrereqs(step) {
    var ms = getMilestone(step);
    return ms && Array.isArray(ms.prereqs) ? ms.prereqs.slice() : [];
  }

  var api = {
    generateFreshItemsForStep: generateFreshItems,
    balanceChoicesList: balanceChoicesList,
    balanceItemChoices: balanceItemChoices,
    getBalancedCapstoneForStep: getCapstoneForStep,
    getMilestonePrereqs: getMilestonePrereqs,
    STRANDS: STRANDS,
    MILESTONES: MILESTONES,
    STRATEGY_CARDS: STRATEGY_CARDS,
    PLACEMENT_ITEMS: PLACEMENT_ITEMS,
    CAPSTONE_BY_STEP: CAPSTONE_BY_STEP,
    HS_RTI_DOMAINS: HS_RTI_DOMAINS,
    HS_SKILL_TREE: HS_SKILL_TREE,
    getMilestone: getMilestone,
    getCapstoneForStep: getCapstoneForStep,
    generateFreshItems: generateFreshItems,
    getHsRtiDomain: getHsRtiDomain,
    generateHsRtiProblem: generateHsRtiProblem,
    generateHsRtiSet: generateHsRtiSet,
    checkHsRtiAnswer: checkHsRtiAnswer,
    diagnoseHsRtiResponse: diagnoseHsRtiResponse,
    buildProgressiveHintStages: buildProgressiveHintStages,
    findLineGridPoints: findLineGridPoints,
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.AlloMathPathwayBank = api;
})(typeof window !== 'undefined' ? window : globalThis);
