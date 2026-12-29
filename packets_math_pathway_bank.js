// AlloFlow Guided Math Pathway — K-12 Adaptive CRA Content Bank (17 Grade-Label-Free Milestones: 10 Core + 3 Bridge + 4 Secondary, 15-Item Placement, 34 Capstones).
// Plain UMD script for browser pages (window.AlloMathPathwayBank) and Node (module.exports).
// Zero AI, zero network, zero DOM markup strings, grade-label-free milestones.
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
      name: 'Make-10 & Early Number Jumps',
      strand: 'number_place_value',
      prereqs: [],
      studioHref: 'packets-math-teach.html',
      studioLabel: 'Teach Math Facts (On Screen)',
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
        { id: 'mp-s1-1', activity: 'manip_number_line', word: '4 + 6 = 10', start: 4, targetValue: 10, target: '10', min: 0, max: 20, denom: 1, step: 1, hops: [1, 2, 5, -1], prompt: 'Start at 4. Hop to make 10.', hint: 'Count up from 4 in friendly hops (try +5 first, then count how many more reach 10).', workedExample: 'From 4, hop +5 to 9, then +1 to land on 10.' },
        { id: 'mp-s1-2', activity: 'manip_base_ten', word: '16', targetValue: 16, target: '16', match: 'value', prompt: 'Build 16 with base-ten blocks.', hint: '16 is 1 ten and 6 ones.', workedExample: 'Place 1 ten rod (10) and 6 ones cubes (6): 10 + 6 = 16.' },
        { id: 'mp-s1-3', activity: 'manip_number_line', word: '7 + 6 = 13', start: 7, targetValue: 13, target: '13', min: 0, max: 20, denom: 1, step: 1, hops: [1, 3, 5, -1], prompt: 'Start at 7 and hop +6 to find 7 + 6.', hint: 'Break +6 into two friendly hops: jump to 10 first, then hop the remaining part.', workedExample: '7 + 3 = 10, and 10 + 3 = 13.' },
        { id: 'mp-s1-4', activity: 'manip_base_ten', word: '24', targetValue: 24, target: '24', match: 'value', prompt: 'Build 24 with base-ten blocks.', hint: '24 has 2 tens (20) and 4 ones.', workedExample: 'Place 2 tens rods and 4 ones cubes to show 20 + 4 = 24.' },
      ],
    },
    {
      step: 2,
      name: 'Tens, Ones & Place-Value Trading',
      strand: 'number_place_value',
      prereqs: [1],
      studioHref: 'packets-place-value-teach.html',
      studioLabel: 'Teach Place Value & Regrouping',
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
      name: 'Open Number-Line Addition & Subtraction',
      strand: 'measurement_number_line',
      prereqs: [1],
      studioHref: 'packets-number-line-teach.html',
      studioLabel: 'Teach Open Number Lines & Integers',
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
        { id: 'mp-s3-1', activity: 'manip_number_line', word: '14 + 18', start: 14, targetValue: 32, target: '32', min: 0, max: 50, denom: 1, step: 1, hops: [10, 5, 1, -1, -5, -10], prompt: 'Start at 14 and add 18 on the number line.', hint: 'Break +18 into friendly jumps: hop +10 first, then +5, then count up 3 ones.', workedExample: '14 + 10 = 24; 24 + 5 = 29; 29 + 3 = 32.' },
        { id: 'mp-s3-2', activity: 'manip_number_line', word: '42 - 17', start: 42, targetValue: 25, target: '25', min: 0, max: 50, denom: 1, step: 1, hops: [10, 5, 1, -1, -5, -10], prompt: 'Start at 42 and subtract 17 on the number line.', hint: 'Break -17 into friendly jumps: hop -10 first, then -5, then take two -1 hops.', workedExample: '42 - 10 = 32; 32 - 5 = 27; 27 - 2 = 25.' },
        { id: 'mp-s3-3', activity: 'manip_number_line', word: '23 + 25', start: 23, targetValue: 48, target: '48', min: 0, max: 50, denom: 1, step: 1, hops: [10, 5, 1, -1, -5, -10], prompt: 'Start at 23 and hop +25.', hint: 'Break +25 into tens and fives: take two +10 hops first, then finish with one +5 hop.', workedExample: '23 + 20 = 43, and 43 + 5 = 48.' },
        { id: 'mp-s3-4', activity: 'manip_number_line', word: '36 - 17', start: 36, targetValue: 19, target: '19', min: 0, max: 50, denom: 1, step: 1, hops: [10, 5, 1, -1, -5, -10], prompt: 'Start at 36 and subtract 17.', hint: 'Break -17 into friendly hops: jump -10, then -5, then take two -1 hops.', workedExample: '36 - 10 = 26; 26 - 7 = 19.' },
      ],
    },
    {
      step: 4,
      name: 'Three-Digit Place Value & Hundreds Trading',
      strand: 'number_place_value',
      prereqs: [2],
      studioHref: 'packets-place-value-teach.html',
      studioLabel: 'Teach Place Value & Regrouping',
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
      name: 'Multiplication Arrays & Equal Groups',
      strand: 'operations_fluency',
      prereqs: [2],
      studioHref: 'packets-area-model-teach.html',
      studioLabel: 'Teach Multiplication Area Models',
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
        { id: 'mp-s5-2', activity: 'manip_area_model', task: 'array', word: '4 x 6', target: '4x6=24', targetRows: 4, targetCols: 6, maxRows: 10, maxCols: 10, prompt: 'Build a 4 × 6 multiplication array.', hint: 'Set 4 equal rows and 6 columns—notice how 4 rows of 5 plus 4 more tiles builds the array.', workedExample: '4 rows of 6 gives 24 tiles total.' },
        { id: 'mp-s5-3', activity: 'manip_area_model', task: 'array', word: '6 x 4', target: '6x4=24', targetRows: 6, targetCols: 4, maxRows: 10, maxCols: 10, prompt: 'Build a 6 × 4 array to compare with 4 × 6.', hint: 'Set 6 rows and 4 columns.', workedExample: '6 rows of 4 also has 24 tiles (commutative property).' },
        { id: 'mp-s5-4', activity: 'manip_area_model', task: 'array', word: '6 x 7', target: '6x7=42', targetRows: 6, targetCols: 7, maxRows: 10, maxCols: 10, prompt: 'Build a 6 × 7 multiplication array.', hint: 'Set 6 equal rows and 7 columns—use 5 rows of 7 plus 1 more row of 7 to check the size.', workedExample: '6 rows of 7 = 42 tiles.' },
      ],
    },
    {
      step: 6,
      name: 'Partial Products & Area Models',
      strand: 'operations_fluency',
      prereqs: [5],
      studioHref: 'packets-area-model-teach.html',
      studioLabel: 'Teach Multiplication Area Models',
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
        { id: 'mp-s6-1', activity: 'manip_area_model', task: 'partial', word: '14 x 6', target: '60+24=84', factorA: 14, factorB: 6, prompt: 'Solve 14 × 6 using Tens and Ones partial products.', hint: 'Split 14 into 10 + 4, multiply each part by 6 to fill both boxes, then add both partial products.', workedExample: '10 × 6 = 60, 4 × 6 = 24, and 60 + 24 = 84.' },
        { id: 'mp-s6-2', activity: 'manip_area_model', task: 'partial', word: '23 x 4', target: '80+12=92', factorA: 23, factorB: 4, prompt: 'Solve 23 × 4 using Tens and Ones partial products.', hint: 'Split 23 into 20 + 3, multiply each part by 4 for the two boxes, then add them together.', workedExample: '20 × 4 = 80, 3 × 4 = 12, total = 92.' },
        { id: 'mp-s6-3', activity: 'manip_area_model', task: 'partial', word: '35 x 7', target: '210+35=245', factorA: 35, factorB: 7, prompt: 'Solve 35 × 7 with partial products.', hint: 'Split 35 into 30 + 5, multiply each part by 7 for the two boxes, then add both products.', workedExample: '210 + 35 = 245.' },
        { id: 'mp-s6-4', activity: 'manip_area_model', task: 'partial2x2', word: '12 x 14', target: '100+40+20+8=168', factorA: 12, factorB: 14, prompt: 'Solve 12 × 14 using the 4-box area model.', hint: 'Split 12 into 10 + 2 and 14 into 10 + 4, multiply each row × column box, then add all four boxes.', workedExample: '100 + 40 + 20 + 8 = 168.' },
      ],
    },
    {
      step: 7,
      name: 'Unit Fractions & Equivalent Fraction Bars',
      strand: 'fractions_equivalence',
      prereqs: [2],
      studioHref: 'packets-fraction-teach.html',
      studioLabel: 'Teach Fraction Comparison & Equivalence',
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
        { id: 'mp-s7-2', activity: 'manip_fraction_bars', task: 'build', match: 'equivalent', word: '1/2 equiv', target: '1/2', targetNum: 1, targetDen: 2, forbidDenom: 2, startDenom: 4, referenceBars: [{ num: 1, den: 2, label: 'Reference: 1/2' }], denominators: [2, 3, 4, 6, 8], prompt: 'Build a fraction equivalent to 1/2 without using halves.', hint: 'Pick a denominator other than halves (like fourths or sixths) and shade until the bar matches 1/2.', workedExample: '2/4 and 3/6 cover the exact same half of the whole bar as 1/2.' },
        { id: 'mp-s7-3', activity: 'manip_fraction_bars', task: 'build', match: 'equivalent', word: '2/3 equiv', target: '2/3', targetNum: 2, targetDen: 3, forbidDenom: 3, startDenom: 6, referenceBars: [{ num: 2, den: 3, label: 'Reference: 2/3' }], denominators: [2, 3, 4, 6, 8, 9, 12], prompt: 'Build a fraction equivalent to 2/3 without using thirds.', hint: 'Each 1/3 splits into two 1/6 pieces—choose sixths and shade until the bar aligns with 2/3.', workedExample: '4/6 aligns directly with 2/3.' },
        { id: 'mp-s7-4', activity: 'manip_fraction_bars', task: 'build', match: 'equivalent', word: '3/4 equiv', target: '3/4', targetNum: 3, targetDen: 4, forbidDenom: 4, startDenom: 8, referenceBars: [{ num: 3, den: 4, label: 'Reference: 3/4' }], denominators: [2, 3, 4, 6, 8, 12], prompt: 'Build a fraction equivalent to 3/4 without using fourths.', hint: 'Split each fourth into smaller equal pieces (such as eighths or twelfths) and match the shaded length of 3/4.', workedExample: 'Six 1/8 pieces cover the exact same length as three 1/4 pieces.' },
      ],
    },
    {
      step: 8,
      name: 'Comparing & Adding Fractions Visually',
      strand: 'fractions_equivalence',
      prereqs: [7],
      studioHref: 'packets-fraction-teach.html',
      studioLabel: 'Teach Fraction Comparison & Equivalence',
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
        { id: 'mp-s8-1', activity: 'manip_fraction_bars', task: 'compare', word: '2/3 ? 3/6', target: '>', targetSymbol: '>', referenceBars: [{ label: 'First bar: 2/3', num: 2, den: 3 }, { label: 'Second bar: 3/6', num: 3, den: 6 }], prompt: 'Compare 2/3 and 3/6. Choose <, =, or >.', hint: 'Compare each fraction against 1/2 (or rewrite 2/3 in sixths) to see which bar reaches farther.', workedExample: '2/3 = 4/6, and 4/6 > 3/6, so 2/3 > 3/6.' },
        { id: 'mp-s8-2', activity: 'manip_fraction_bars', task: 'compare', word: '2/4 ? 4/8', target: '=', targetSymbol: '=', referenceBars: [{ label: 'First bar: 2/4', num: 2, den: 4 }, { label: 'Second bar: 4/8', num: 4, den: 8 }], prompt: 'Compare 2/4 and 4/8. Choose <, =, or >.', hint: 'Compare each fraction to 1/2.', workedExample: 'Both 2/4 and 4/8 equal 1/2, so 2/4 = 4/8.' },
        { id: 'mp-s8-3', activity: 'manip_fraction_bars', task: 'add', match: 'equivalent', word: '1/2 + 1/4', target: '3/4', targetNum: 3, targetDen: 4, startDenom: 4, referenceBars: [{ num: 1, den: 2, label: 'Addend 1: 1/2' }, { num: 1, den: 4, label: 'Addend 2: 1/4' }], denominators: [2, 4, 6, 8, 12], prompt: 'Model the sum 1/2 + 1/4 on the fraction bar.', hint: 'Rewrite 1/2 in fourths first, then combine those fourths with 1/4 on the bar.', workedExample: '2/4 + 1/4 = 3/4.' },
        { id: 'mp-s8-4', activity: 'manip_fraction_bars', task: 'compare', word: '3/8 ? 2/4', target: '<', targetSymbol: '<', referenceBars: [{ label: 'First bar: 3/8', num: 3, den: 8 }, { label: 'Second bar: 2/4', num: 2, den: 4 }], prompt: 'Compare 3/8 and 2/4. Choose <, =, or >.', hint: 'Rewrite 2/4 in eighths and compare both shaded lengths against 1/2.', workedExample: '3/8 is 1/8 less than 4/8 (2/4), so 3/8 < 2/4.' },
      ],
    },
    {
      step: 9,
      name: 'Analog Clocks, Elapsed Time & Fraction Lines',
      strand: 'measurement_number_line',
      prereqs: [3],
      studioHref: 'packets-time-teach.html',
      studioLabel: 'Teach Clocks & Elapsed Time',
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
        { id: 'mp-s9-1', activity: 'manip_clock', task: 'read', word: 'Read 3:15', target: '3:15', startMin: 195, targetMin: 195, useAmPm: false, prompt: 'Read the analog clock and enter the time (H:MM).', hint: 'Check which hour the short hand just passed, then count by 5s from 12 to the long hand.', workedExample: 'Hour 3, minute 15 -> 3:15.' },
        { id: 'mp-s9-2', activity: 'manip_clock', task: 'set', word: 'Show 4:40', target: '4:40', startMin: 720, targetMin: 280, useAmPm: false, prompt: 'Set the clock to 4:40.', hint: 'Move forward 4 hours from 12:00, then +30 min and +10 min.', workedExample: '4:00 + 40 minutes = 4:40.' },
        { id: 'mp-s9-3', activity: 'manip_clock', task: 'elapsed', word: '2:45 -> 3:20', target: '3:20', startMin: 165, targetMin: 200, useAmPm: false, prompt: 'It is 2:45. What time will it be 35 minutes later?', hint: 'Bridge to the next friendly hour first (+15m to 3:00), then add the remaining 20 minutes.', workedExample: '2:45 + 15m = 3:00; 3:00 + 20m = 3:20.' },
        { id: 'mp-s9-4', activity: 'manip_number_line', word: '3/4', start: 0, targetValue: 0.75, target: '3/4', min: 0, max: 2, denom: 4, step: 0.25, hops: [0.25, 0.5, 1, -0.25], prompt: 'Start at 0 and place the point at 3/4.', hint: 'Each small mark is 1/4. Take three +1/4 hops.', workedExample: '0 -> 1/4 -> 2/4 -> 3/4.' },
      ],
    },
    {
      step: 10,
      name: 'Balance-Scale 1- & 2-Step Equations',
      strand: 'algebraic_thinking',
      prereqs: [5],
      studioHref: 'packets-balance-teach.html',
      studioLabel: 'Teach Balance-Scale Equations',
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
      name: 'Bridge: Signed Integers on the Number Line',
      strand: 'measurement_number_line',
      prereqs: [3],
      studioHref: 'packets-number-line-teach.html',
      studioLabel: 'Teach Open Number Lines & Integers',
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
        { id: 'mp-s11-1', activity: 'manip_number_line', word: '-4 + 7', start: -4, targetValue: 3, target: '3', min: -10, max: 10, denom: 1, step: 1, hops: [1, 2, 5, -1, -2, -5], prompt: 'Start at -4 and add +7.', hint: 'Jump right to 0 first from -4, then keep hopping right for the rest of the +7 jump.', workedExample: '-4 + 4 = 0, and 0 + 3 = 3.' },
        { id: 'mp-s11-2', activity: 'manip_number_line', word: '3 - 8', start: 3, targetValue: -5, target: '-5', min: -10, max: 10, denom: 1, step: 1, hops: [1, 2, 5, -1, -2, -5], prompt: 'Start at 3 and subtract 8.', hint: 'Jump left to 0 first from 3, then continue moving left for the rest of the -8 jump.', workedExample: '3 - 3 = 0, and 0 - 5 = -5.' },
        { id: 'mp-s11-3', activity: 'manip_number_line', word: '-2 - 4', start: -2, targetValue: -6, target: '-6', min: -10, max: 10, denom: 1, step: 1, hops: [1, 2, 5, -1, -2, -5], prompt: 'Start at -2 and subtract 4.', hint: 'Subtracting moves 4 units farther left (more negative) starting from -2.', workedExample: '-2 - 4 = -6.' },
        { id: 'mp-s11-4', activity: 'manip_number_line', word: '-7 + 9', start: -7, targetValue: 2, target: '2', min: -10, max: 10, denom: 1, step: 1, hops: [1, 2, 5, -1, -2, -5], prompt: 'Start at -7 and add +9.', hint: 'Jump right to 0 first from -7, then keep hopping right for the rest of the +9 jump.', workedExample: '-7 + 7 = 0, and 0 + 2 = 2.' },
      ],
    },
    {
      step: 12,
      name: 'Bridge: Two-Digit Area Models & Rational Comparisons',
      strand: 'operations_fluency',
      prereqs: [6, 8],
      studioHref: 'packets-area-model-teach.html',
      studioLabel: 'Teach Multiplication Area Models',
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
        { id: 'mp-s12-1', activity: 'manip_area_model', task: 'partial2x2', word: '14 x 23', target: '200+30+80+12=322', factorA: 14, factorB: 23, prompt: 'Solve 14 × 23 using the 4-box area model.', hint: 'Split 14 into 10 + 4 and 23 into 20 + 3, multiply each row × column box, then add all four.', workedExample: '200 + 30 + 80 + 12 = 322.' },
        { id: 'mp-s12-2', activity: 'manip_fraction_bars', task: 'compare', word: '5/6 ? 7/8', target: '<', targetSymbol: '<', referenceBars: [{ label: 'First bar: 5/6', num: 5, den: 6 }, { label: 'Second bar: 7/8', num: 7, den: 8 }], prompt: 'Compare 5/6 and 7/8. Choose <, =, or >.', hint: '5/6 is 1/6 away from 1 whole; 7/8 is only 1/8 away from 1 whole.', workedExample: 'Since 1/8 < 1/6, 7/8 is closer to 1, so 5/6 < 7/8.' },
        { id: 'mp-s12-3', activity: 'manip_area_model', task: 'partial2x2', word: '25 x 16', target: '200+120+50+30=400', factorA: 25, factorB: 16, prompt: 'Solve 25 × 16 using the 4-box area model.', hint: 'Split 25 into 20 + 5 and 16 into 10 + 6, multiply each box separately, then add all four.', workedExample: '200 + 120 + 50 + 30 = 400.' },
        { id: 'mp-s12-4', activity: 'manip_fraction_bars', task: 'compare', word: '5/6 ? 3/4', target: '>', targetSymbol: '>', referenceBars: [{ label: 'First bar: 5/6', num: 5, den: 6 }, { label: 'Second bar: 3/4', num: 3, den: 4 }], prompt: 'Compare 5/6 and 3/4. Choose <, =, or >.', hint: '5/6 is 1/6 below 1 whole, while 3/4 is 1/4 below 1 whole.', workedExample: '10/12 > 9/12, so 5/6 > 3/4.' },
      ],
    },
    {
      step: 13,
      name: 'Bridge: Multi-Step Equations & Inverse Operations',
      strand: 'algebraic_thinking',
      prereqs: [10, 11],
      studioHref: 'packets-balance-teach.html',
      studioLabel: 'Teach Balance-Scale Equations',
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
      name: 'Ratios, Unit Rates & Double Number Lines',
      strand: 'fractions_equivalence',
      prereqs: [6, 8],
      modelKind: 'double_number_line',
      studioHref: 'packets-ratio-teach.html',
      studioLabel: 'Teach Ratios & Double Number Lines',
      miniLessonTitle: 'Scale both quantities equally on a double number line',
      miniLessonSteps: [
        'Concrete: Group items in the base ratio (e.g. 3 cups flour for every 2 batches) and repeat equal groups.',
        'Visual: Align 0 on a double number line and scale both lines by the exact same multiplier or find the unit rate for 1.',
        'Abstract: Write equivalent ratios a/b = c/d and verify both values multiplied by the same scale factor.',
      ],
      skillBuilderPrompts: [
        'Find the equivalent ratio for 2/3 when scaled by 2 (4/6).',
        'Use the unit rate: 3 tickets cost $18 (3x = 18), find the cost of 1 ticket.',
        'Scale 3 cups flour per 2 batches to find flour for 6 batches.',
      ],
      items: [
        { id: 'mp-s14-1', activity: 'manip_fraction_bars', task: 'build', match: 'exact', word: '2:3 = ?:6', target: '4/6', targetNum: 4, targetDen: 6, forbidDenom: 3, startDenom: 6, referenceBars: [{ num: 2, den: 3, label: 'Base ratio: 2:3' }], denominators: [3, 6, 9, 12], prompt: 'Ratio 2:3 scaled to 6 parts: shade the equivalent bar in sixths.', hint: 'Scaling 3 to 6 multiplies by 2, so multiply 2 by 2 as well.', workedExample: '2/3 = 4/6 (both scaled ×2).' },
        { id: 'mp-s14-2', activity: 'manip_balance_scale', word: '3x = 18', target: 'x=6', a: 3, b: 0, c: 18, targetX: 6, prompt: 'Unit rate: 3 tickets cost $18 (3x = 18). Solve for 1 ticket (x).', hint: 'Divide both pans into 3 equal groups.', workedExample: '18 ÷ 3 = $6 per ticket (x = 6).' },
        { id: 'mp-s14-3', activity: 'manip_area_model', task: 'array', word: '3 x 4', target: '3x4=12', targetRows: 3, targetCols: 4, maxRows: 10, maxCols: 10, prompt: 'A recipe uses 3 cups per batch. Build 4 batches (3 × 4) on the area model.', hint: 'Make 3 rows and 4 columns to scale the rate ×4.', workedExample: '3 × 4 = 12 cups.' },
        { id: 'mp-s14-4', activity: 'manip_balance_scale', word: '4x = 20', target: 'x=5', a: 4, b: 0, c: 20, targetX: 5, prompt: 'Unit rate: 4 hours covers 20 miles (4x = 20). Find miles per 1 hour (x).', hint: 'Split 20 into 4 equal groups.', workedExample: '20 ÷ 4 = 5 miles per hour (x = 5).' },
      ],
    },
    {
      step: 15,
      name: 'Coordinate Plane, Graphing & Slope',
      strand: 'algebraic_thinking',
      prereqs: [11, 14],
      modelKind: 'coordinate_plane',
      studioHref: 'packets-coord-teach.html',
      studioLabel: 'Teach Coordinate Plane & Slope',
      miniLessonTitle: 'Measure rise over run and connect tables, graphs, and y = mx + b',
      miniLessonSteps: [
        'Concrete: Walk horizontally first (x-axis run), then vertically (y-axis rise) from the origin (0, 0).',
        'Visual: Draw a slope triangle between two points on the line: slope m = rise ÷ run (Δy / Δx).',
        'Abstract: Plug x into y = mx + b to find y, or solve mx + b = y for x.',
      ],
      skillBuilderPrompts: [
        'Start at y-intercept −3 and rise +6 to find the new y-coordinate.',
        'Solve 2x + 3 = 11 to find the x-coordinate where y = 11 on y = 2x + 3.',
        'Find the slope m when 3m = 12 (rise 12 over run 3).',
      ],
      items: [
        { id: 'mp-s15-1', activity: 'manip_number_line', word: '-3 + 6', start: -3, targetValue: 3, target: '3', min: -10, max: 10, denom: 1, step: 1, hops: [1, 2, 3, 5, -1, -2], prompt: 'On a graph, start at y = −3 and rise +6 units. Where do you land?', hint: 'Jump up to 0 first from the starting value, then keep rising for the rest of the +6 change.', workedExample: '−3 + 6 = 3.' },
        { id: 'mp-s15-2', activity: 'manip_balance_scale', word: '2x + 3 = 11', target: 'x=4', a: 2, b: 3, c: 11, targetX: 4, prompt: 'On the line y = 2x + 3, find x when y = 11 (solve 2x + 3 = 11).', hint: 'Subtract 3 from both sides (2x = 8), then divide by 2.', workedExample: '2x = 8 -> x = 4, giving point (4, 11).' },
        { id: 'mp-s15-3', activity: 'manip_balance_scale', word: '3x = 12', target: 'x=4', a: 3, b: 0, c: 12, targetX: 4, prompt: 'A line rises 12 units across a run of 3 (3m = 12). Solve for slope m (x).', hint: 'Slope = rise ÷ run = 12 ÷ 3.', workedExample: '3m = 12 -> m = 4.' },
        { id: 'mp-s15-4', activity: 'manip_balance_scale', word: '3x - 2 = 10', target: 'x=4', a: 3, b: -2, c: 10, targetX: 4, prompt: 'On the line y = 3x − 2, find x when y = 10 (solve 3x − 2 = 10).', hint: 'Add 2 to both sides (3x = 12), then divide by 3.', workedExample: '3x = 12 -> x = 4, giving point (4, 10).' },
      ],
    },
    {
      step: 16,
      name: 'Geometry — Area, Angles, Volume & Pythagorean',
      strand: 'measurement_number_line',
      prereqs: [6, 12],
      modelKind: 'geometry_area_volume',
      studioHref: 'packets-geom-teach.html',
      studioLabel: 'Teach Area, Volume & Geometry',
      miniLessonTitle: 'Decompose areas, solve angle equations, and scale 3D layers',
      miniLessonSteps: [
        'Concrete: Tile a rectangle (Area = l × w) and stack identical layers for prism volume (V = B × h).',
        'Visual: Sketch right triangles (a² + b² = c²) and straight/right angle pairs (90° or 180°).',
        'Abstract: Write an equation for the missing side or angle and check units (cm, cm², cm³).',
      ],
      skillBuilderPrompts: [
        'Compute the area of a 12 × 15 floor using the 4-box area model.',
        'Solve 2x + 4 = 18 for a rectangle side length with perimeter 18.',
        'Find missing angle x in a right angle where x + 3 = 9 (scaled by 10°).',
      ],
      items: [
        { id: 'mp-s16-1', activity: 'manip_area_model', task: 'partial2x2', word: '12 x 15', target: '100+50+20+10=180', factorA: 12, factorB: 15, prompt: 'Find the area of a 12 cm by 15 cm rectangle using the 4-box area model.', hint: 'Split 12 into 10 + 2 and 15 into 10 + 5, compute each box area, then add all four.', workedExample: '100 + 50 + 20 + 10 = 180 sq cm.' },
        { id: 'mp-s16-2', activity: 'manip_balance_scale', word: '2x + 4 = 18', target: 'x=7', a: 2, b: 4, c: 18, targetX: 7, prompt: 'A rectangle has perimeter 18 and width 2 (2x + 4 = 18). Solve for length x.', hint: 'Subtract 4 from both pans (2x = 14), then divide by 2.', workedExample: '2x = 14 -> length x = 7.' },
        { id: 'mp-s16-3', activity: 'manip_area_model', task: 'partial', word: '24 x 5', target: '100+20=120', factorA: 24, factorB: 5, prompt: 'A prism has base area 24 sq cm and height 5 cm. Find volume (24 × 5).', hint: 'Split 24 into 20 + 4, then multiply each by height 5.', workedExample: '20×5 + 4×5 = 100 + 20 = 120 cubic cm.' },
        { id: 'mp-s16-4', activity: 'manip_balance_scale', word: '3x + 6 = 24', target: 'x=6', a: 3, b: 6, c: 24, targetX: 6, prompt: 'A quadrilateral has three equal sides of length x and one 6 cm side for a perimeter of 24 cm (3x + 6 = 24). Solve for x.', hint: 'Subtract 6 from both sides (3x = 18), then divide both sides by 3.', workedExample: '3x + 6 = 24 -> 3x = 18 -> x = 6 cm.' },
      ],
    },
    {
      step: 17,
      name: 'Data & Statistics — Dot Plots, Mean, Median & IQR',
      strand: 'operations_fluency',
      prereqs: [8, 12],
      modelKind: 'data_dot_plot',
      studioHref: 'packets-data-teach.html',
      studioLabel: 'Teach Data, Statistics & Probability',
      miniLessonTitle: 'Find center (mean & median) and spread (range & IQR) on dot plots',
      miniLessonSteps: [
        'Concrete: Level out stacks of cubes equally across every data point to see the mean as a balance point.',
        'Visual: Order values on a number line/dot plot to find the middle (median) and quartiles (Q1, Q3).',
        'Abstract: Compute mean = sum ÷ count, range = max − min, and IQR = Q3 − Q1.',
      ],
      skillBuilderPrompts: [
        'Find the mean of 4 values whose sum is 24 (solve 4x = 24).',
        'Find the range from 14 to 39 on the number line.',
        'Find the interquartile range (IQR = Q3 − Q1) from 18 to 32.',
      ],
      items: [
        { id: 'mp-s17-1', activity: 'manip_balance_scale', word: '4x = 24', target: 'x=6', a: 4, b: 0, c: 24, targetX: 6, prompt: 'Four quiz scores add up to 24 (4x = 24). Solve for the mean score x.', hint: 'Mean is the fair share: divide 24 equally among 4 scores.', workedExample: '24 ÷ 4 = 6 (mean = 6).' },
        { id: 'mp-s17-2', activity: 'manip_number_line', word: '14 + 25', start: 14, targetValue: 39, target: '39', min: 0, max: 50, denom: 1, step: 1, hops: [10, 5, 1, -1, -5, -10], prompt: 'A dot plot starts at minimum 14 and has range 25. Hop +25 to find the maximum.', hint: 'Break +25 into friendly jumps: hop +20 from 14 first, then take one +5 hop.', workedExample: '14 + 25 = 39 (maximum value).' },
        { id: 'mp-s17-3', activity: 'manip_number_line', word: '32 - 18', start: 32, targetValue: 14, target: '14', min: 0, max: 50, denom: 1, step: 1, hops: [10, 5, 1, -1, -5, -10], prompt: 'Quartiles are Q3 = 32 and Q1 = 18. Start at 32 and subtract 18 to find the IQR.', hint: 'Break −18 into friendly jumps: hop −10 left from 32 first, then hop −8 more.', workedExample: 'IQR = Q3 − Q1 = 32 − 18 = 14.' },
        { id: 'mp-s17-4', activity: 'manip_balance_scale', word: '3x + 3 = 21', target: 'x=6', a: 3, b: 3, c: 21, targetX: 6, prompt: 'Three equal scores plus 3 bonus points total 21 (3x + 3 = 21). Find each score x.', hint: 'Subtract 3 from both sides (3x = 18), then divide by 3.', workedExample: '3x = 18 -> x = 6.' },
      ],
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
      id: 'strat-ratios',
      title: 'Ratios, Unit Rates & Double Number Lines',
      strand: 'fractions_equivalence',
      step: 14,
      concrete: 'Group both quantities in the base ratio (such as 2 parts to 3 parts) and repeat equal batches together.',
      visual: 'Align 0 on both tracks of a double number line and scale both tracks by the exact same multiplier.',
      abstract: 'Find the unit rate for 1 unit (divide total by count), then multiply to scale to any target quantity.',
      watchFor: 'Scale by multiplying or dividing both sides equally—never add the same constant to both parts of a ratio.',
    },
    {
      id: 'strat-slope',
      title: 'Coordinate Plane, Slope & Linear Rules',
      strand: 'algebraic_thinking',
      step: 15,
      concrete: 'Start at the origin (0, 0), move across along the x-axis (run) first, then move up or down along the y-axis (rise).',
      visual: 'Draw a right-angle slope triangle between two points on the line to compare vertical rise and horizontal run.',
      abstract: 'Compute slope m = rise ÷ run (Δy / Δx) and verify coordinate pairs in y = mx + b.',
      watchFor: 'Keep vertical change (rise) on top and horizontal change (run) on the bottom—do not flip run over rise.',
    },
    {
      id: 'strat-geometry',
      title: 'Geometry — Area, Perimeter & Prism Volume',
      strand: 'measurement_number_line',
      step: 16,
      concrete: 'Tile a flat rectangle to see area (length × width) and stack identical base layers for prism volume (Base × height).',
      visual: 'Label every side length and right angle on a sketch before writing an equation for a missing side or angle.',
      abstract: 'Match units to the measurement: linear units (cm) for perimeter, square units (cm²) for area, and cubic units (cm³) for volume.',
      watchFor: 'Check whether the problem asks for distance around (perimeter), flat coverage (area), or 3D space inside (volume).',
    },
    {
      id: 'strat-data-stats',
      title: 'Data & Statistics — Center (Mean, Median) & Spread (Range, IQR)',
      strand: 'operations_fluency',
      step: 17,
      concrete: 'Level out stacks of cubes equally across all data values to feel the mean as a fair-share balance point.',
      visual: 'Order values along a number line or dot plot to spot the middle (median) and split into lower and upper halves (Q1, Q3).',
      abstract: 'Compute mean = sum ÷ count, range = max − min, and interquartile range IQR = Q3 − Q1.',
      watchFor: 'Sort values from least to greatest before finding the median or quartiles, and check whether outliers pull the mean.',
    },
  ];

  // 15-item untimed staircase placement check spanning Steps 1–17
  var PLACEMENT_ITEMS = [
    { id: 'pl-1', targetStep: 2, prompt: '2 tens and 14 ones is equal to which standard number?', choices: ['214', '34', '24', '16'], answer: '34' },
    { id: 'pl-2', targetStep: 4, prompt: 'Which base-ten model shows 205?', choices: ['2 hundreds, 5 tens, 0 ones', '2 hundreds, 0 tens, 5 ones', '20 hundreds, 5 ones', '2 tens, 5 ones'], answer: '2 hundreds, 0 tens, 5 ones' },
    { id: 'pl-3', targetStep: 5, prompt: 'A rectangular array has 4 rows with 6 tiles in each row. How many tiles in all?', choices: ['10', '20', '24', '28'], answer: '24' },
    { id: 'pl-4', targetStep: 6, prompt: 'To solve 14 × 6 using partial products, which split works?', choices: ['(10 × 6) + (4 × 6)', '(10 + 4) + 6', '(1 × 6) + (4 × 6)', '(14 × 1) + (14 × 5) + 6'], answer: '(10 × 6) + (4 × 6)' },
    { id: 'pl-5', targetStep: 7, prompt: 'Which fraction covers the exact same amount of a whole bar as 2/3?', choices: ['3/4', '4/6', '2/6', '3/6'], answer: '4/6' },
    { id: 'pl-6', targetStep: 8, prompt: 'Compare 2/3 and 3/6. Which sign makes the statement true?', choices: ['2/3 < 3/6', '2/3 = 3/6', '2/3 > 3/6'], answer: '2/3 > 3/6' },
    { id: 'pl-step9', targetStep: 9, prompt: 'A clock shows 2:45. What time will it be 35 minutes later?', choices: ['3:10', '3:15', '3:20', '2:80'], answer: '3:20' },
    { id: 'pl-7', targetStep: 10, prompt: 'On a balance scale, 2x + 2 = 10. What is the value of x?', choices: ['x = 3', 'x = 4', 'x = 6', 'x = 8'], answer: 'x = 4' },
    { id: 'pl-8', targetStep: 11, prompt: 'Start at -4 on a number line and move +7 to the right. Where do you land?', choices: ['-11', '-3', '3', '11'], answer: '3' },
    { id: 'pl-step12', targetStep: 12, prompt: 'Which partial-product sum equals 14 × 23 in a 4-box area model?', choices: ['200 + 30 + 80 + 12 = 322', '200 + 30 + 40 + 12 = 282', '200 + 60 + 80 + 12 = 352', '20 + 30 + 80 + 12 = 142'], answer: '200 + 30 + 80 + 12 = 322' },
    { id: 'pl-step13', targetStep: 13, prompt: 'Solve 3x - 5 = 16. What is x?', choices: ['5', '7', '11', '21'], answer: '7' },
    { id: 'pl-9', targetStep: 14, prompt: 'A recipe uses 3 cups of flour for 2 batches. At this rate, how many cups of flour are needed for 6 batches?', choices: ['6 cups', '7 cups', '9 cups', '12 cups'], answer: '9 cups' },
    { id: 'pl-10', targetStep: 15, prompt: 'A line rises 12 units over a run of 3 units. What is its slope (rise ÷ run)?', choices: ['1/4', '3', '4', '9'], answer: '4' },
    { id: 'pl-11', targetStep: 16, prompt: 'A rectangular prism has a base area of 18 sq cm and a height of 4 cm. What is its volume?', choices: ['22 cm³', '54 cm³', '72 cm³', '84 cm³'], answer: '72 cm³' },
    { id: 'pl-12', targetStep: 17, prompt: 'A data set has quartiles Q1 = 14 and Q3 = 26. What is the interquartile range (IQR)?', choices: ['12', '20', '26', '40'], answer: '12' },
  ];

  var DENOM_NAMES = {
    2: 'halves',
    3: 'thirds',
    4: 'fourths',
    5: 'fifths',
    6: 'sixths',
    7: 'sevenths',
    8: 'eighths',
    9: 'ninths',
    10: 'tenths',
    11: 'elevenths',
    12: 'twelfths',
  };

  function denomName(d) {
    var n = Math.round(Number(d));
    return Object.prototype.hasOwnProperty.call(DENOM_NAMES, n) ? DENOM_NAMES[n] : (n + 'ths');
  }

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

  // Deterministic procedural generator: creates 4 fresh guaranteed-solvable, deduplicated items per step & poolIndex
  // Every slot 1..4 matches that step's static MILESTONES slot 1..4 activity and sub-skill 1:1.
  function generateFreshItems(step, poolIndex) {
    var s = Math.max(1, Math.min(MILESTONES.length, Math.round(Number(step) || 1)));
    var pIdx = Math.max(1, Math.round(Number(poolIndex) || 1));
    var rng = mulberry32(s * 9973 + pIdx * 7919 + 137);
    var ri = function (lo, hi) { return lo + Math.floor(rng() * (hi - lo + 1)); };
    var pick = function (arr) { return arr[Math.floor(rng() * arr.length)]; };
    var prefix = 'mp-s' + s + '-p' + pIdx + '-';
    var out = [];
    var seenWords = Object.create(null);
    var seenPrompts = Object.create(null);
    var pushUnique = function (makeFn) {
      var cand = null;
      for (var attempt = 0; attempt < 64; attempt++) {
        cand = makeFn(attempt);
        if (!cand) continue;
        var wKey = String(cand.word || '').trim().toLowerCase();
        var pKey = String(cand.prompt || '').trim().toLowerCase();
        if ((!wKey || !seenWords[wKey]) && (!pKey || !seenPrompts[pKey])) {
          if (wKey) seenWords[wKey] = true;
          if (pKey) seenPrompts[pKey] = true;
          out.push(cand);
          return cand;
        }
      }
      if (cand) {
        var wk = String(cand.word || '').trim().toLowerCase();
        var pk = String(cand.prompt || '').trim().toLowerCase();
        if (wk) seenWords[wk] = true;
        if (pk) seenPrompts[pk] = true;
        out.push(cand);
      }
      return cand;
    };

    if (s === 1) {
      pushUnique(function () {
        var a1 = ri(2, 8);
        return { id: prefix + '1', activity: 'manip_number_line', word: a1 + ' + ' + (10 - a1) + ' = 10', start: a1, targetValue: 10, target: '10', min: 0, max: 20, denom: 1, step: 1, hops: [1, 2, 5, -1], prompt: 'Start at ' + a1 + '. Hop to make 10.', hint: 'Count up from ' + a1 + ' to 10.', workedExample: a1 + ' + ' + (10 - a1) + ' = 10.' };
      });
      pushUnique(function () {
        var v1 = ri(12, 29);
        return { id: prefix + '2', activity: 'manip_base_ten', word: String(v1), targetValue: v1, target: String(v1), match: 'value', prompt: 'Build ' + v1 + ' with base-ten blocks.', hint: v1 + ' has ' + Math.floor(v1 / 10) + ' ten(s) and ' + (v1 % 10) + ' one(s).', workedExample: Math.floor(v1 / 10) + ' tens + ' + (v1 % 10) + ' ones = ' + v1 + '.' };
      });
      pushUnique(function () {
        var a2 = ri(6, 9), add2 = ri(5, 8), sum2 = a2 + add2;
        return { id: prefix + '3', activity: 'manip_number_line', word: a2 + ' + ' + add2, start: a2, targetValue: sum2, target: String(sum2), min: 0, max: 20, denom: 1, step: 1, hops: [1, 2, 5, -1], prompt: 'Start at ' + a2 + ' and hop +' + add2 + ' to find ' + a2 + ' + ' + add2 + '.', hint: 'Hop +' + (10 - a2) + ' to make 10, then +' + (sum2 - 10) + ' more.', workedExample: a2 + ' + ' + (10 - a2) + ' = 10; 10 + ' + (sum2 - 10) + ' = ' + sum2 + '.' };
      });
      pushUnique(function () {
        var v2 = ri(15, 38);
        return { id: prefix + '4', activity: 'manip_base_ten', word: String(v2), targetValue: v2, target: String(v2), match: 'value', prompt: 'Build ' + v2 + ' with base-ten blocks.', hint: 'Use ' + Math.floor(v2 / 10) + ' tens rods and ' + (v2 % 10) + ' ones cubes.', workedExample: (Math.floor(v2 / 10) * 10) + ' + ' + (v2 % 10) + ' = ' + v2 + '.' };
      });
    } else if (s === 2) {
      pushUnique(function () {
        var t1 = ri(1, 5), o1 = ri(11, 18), tot1 = t1 * 10 + o1;
        return { id: prefix + '1', activity: 'manip_base_ten', word: String(tot1), targetValue: tot1, target: String(tot1), match: 'exact', start: { hundreds: 0, tens: t1, ones: o1 }, prompt: 'Regroup ' + t1 + ' tens and ' + o1 + ' ones into standard form (' + tot1 + ').', hint: 'Press Trade 10 ones -> 1 ten.', workedExample: o1 + ' ones trades into 1 ten and ' + (o1 - 10) + ' ones, giving ' + tot1 + '.' };
      });
      pushUnique(function () {
        var v2b = ri(31, 89);
        return { id: prefix + '2', activity: 'manip_base_ten', word: String(v2b), targetValue: v2b, target: String(v2b), match: 'exact', prompt: 'Build ' + v2b + ' in standard place-value form.', hint: 'Use ' + Math.floor(v2b / 10) + ' tens and ' + (v2b % 10) + ' ones.', workedExample: Math.floor(v2b / 10) + ' tens + ' + (v2b % 10) + ' ones = ' + v2b + '.' };
      });
      pushUnique(function () {
        var stT = ri(3, 6), stO = ri(2, 5), sub = ri(6, 9), res3 = stT * 10 + stO - sub;
        return { id: prefix + '3', activity: 'manip_base_ten', word: String(res3), targetValue: res3, target: String(res3), match: 'exact', start: { hundreds: 0, tens: stT, ones: stO }, prompt: 'Start with ' + (stT * 10 + stO) + '. Subtract ' + sub + ' to leave ' + res3 + '.', hint: 'Break 1 ten into 10 ones first, then remove ' + sub + ' ones.', workedExample: (stT * 10 + stO) + ' - ' + sub + ' = ' + res3 + '.' };
      });
      pushUnique(function () {
        var t4 = ri(2, 5), o4 = ri(12, 19), tot4 = t4 * 10 + o4;
        return { id: prefix + '4', activity: 'manip_base_ten', word: String(tot4), targetValue: tot4, target: String(tot4), match: 'exact', start: { hundreds: 0, tens: t4, ones: o4 }, prompt: 'Regroup ' + t4 + ' tens and ' + o4 + ' ones into standard form (' + tot4 + ').', hint: 'Trade 10 ones -> 1 ten so fewer than 10 ones remain.', workedExample: t4 + ' tens + ' + o4 + ' ones = ' + tot4 + '.' };
      });
    } else if (s === 3) {
      for (var n3 = 0; n3 < 4; n3++) {
        (function (slotIdx) {
          var isAdd3 = slotIdx % 2 === 0;
          pushUnique(function () {
            var st3 = isAdd3 ? ri(8, 22) : ri(32, 48);
            var d3 = ri(12, 22);
            var tg3 = isAdd3 ? (st3 + d3) : (st3 - d3);
            return {
              id: prefix + (slotIdx + 1),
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
            };
          });
        })(n3);
      }
    } else if (s === 4) {
      pushUnique(function () {
        var h1 = ri(1, 5), o1b = ri(2, 9), n4a = h1 * 100 + o1b;
        return { id: prefix + '1', activity: 'manip_base_ten', word: String(n4a), targetValue: n4a, target: String(n4a), match: 'exact', prompt: 'Build ' + n4a + ' with base-ten blocks.', hint: 'Watch the 0 in the tens place: ' + h1 + ' hundreds, 0 tens, ' + o1b + ' ones.', workedExample: (h1 * 100) + ' + 0 + ' + o1b + ' = ' + n4a + '.' };
      });
      pushUnique(function () {
        var h2 = ri(1, 4), t2 = ri(11, 16), o2 = ri(2, 8), n4b = h2 * 100 + t2 * 10 + o2;
        return { id: prefix + '2', activity: 'manip_base_ten', word: String(n4b), targetValue: n4b, target: String(n4b), match: 'exact', start: { hundreds: h2, tens: t2, ones: o2 }, prompt: 'Regroup ' + h2 + ' hundred(s), ' + t2 + ' tens, and ' + o2 + ' ones into standard form (' + n4b + ').', hint: 'Press Trade 10 tens -> 1 hundred.', workedExample: t2 + ' tens trades into 1 hundred + ' + (t2 - 10) + ' tens = ' + n4b + '.' };
      });
      pushUnique(function () {
        var h3 = ri(2, 4), t3 = ri(1, 3), sub3 = ri(24, 38), start3v = h3 * 100 + t3 * 10, res4c = start3v - sub3;
        return { id: prefix + '3', activity: 'manip_base_ten', word: String(res4c), targetValue: res4c, target: String(res4c), match: 'exact', start: { hundreds: h3, tens: t3, ones: 0 }, prompt: 'Start with ' + start3v + '. Subtract ' + sub3 + ' to make ' + res4c + '.', hint: 'Break 1 hundred -> 10 tens and 1 ten -> 10 ones as needed.', workedExample: start3v + ' - ' + sub3 + ' = ' + res4c + '.' };
      });
      pushUnique(function () {
        var h4 = ri(1, 3), t4b = ri(10, 14), o4b = ri(11, 16), n4d = h4 * 100 + t4b * 10 + o4b;
        return { id: prefix + '4', activity: 'manip_base_ten', word: String(n4d), targetValue: n4d, target: String(n4d), match: 'exact', start: { hundreds: h4, tens: t4b, ones: o4b }, prompt: 'Regroup ' + h4 + ' hundred(s), ' + t4b + ' tens, and ' + o4b + ' ones into standard form (' + n4d + ').', hint: 'Trade 10 ones -> 1 ten, then trade 10 tens -> 1 hundred.', workedExample: 'Standard form is ' + n4d + '.' };
      });
    } else if (s === 5) {
      for (var k5 = 0; k5 < 4; k5++) {
        (function (slotIdx) {
          pushUnique(function () {
            var r5 = ri(2, 8), c5 = ri(3, 9);
            return { id: prefix + (slotIdx + 1), activity: 'manip_area_model', task: 'array', word: r5 + ' x ' + c5, target: r5 + 'x' + c5 + '=' + (r5 * c5), targetRows: r5, targetCols: c5, maxRows: 10, maxCols: 10, prompt: 'Build a ' + r5 + ' × ' + c5 + ' multiplication array.', hint: 'Set ' + r5 + ' equal rows with ' + c5 + ' tiles in each row.', workedExample: r5 + ' rows of ' + c5 + ' = ' + (r5 * c5) + ' tiles.' };
          });
        })(k5);
      }
    } else if (s === 6) {
      for (var k6 = 0; k6 < 3; k6++) {
        (function (slotIdx) {
          pushUnique(function () {
            var fa = ri(12, 48), fb = ri(3, 8);
            if (fa % 10 === 0) fa += 3;
            var ta = Math.floor(fa / 10) * 10, oa = fa % 10;
            return { id: prefix + (slotIdx + 1), activity: 'manip_area_model', task: 'partial', word: fa + ' x ' + fb, target: (ta * fb) + '+' + (oa * fb) + '=' + (fa * fb), factorA: fa, factorB: fb, prompt: 'Solve ' + fa + ' × ' + fb + ' using Tens and Ones partial products.', hint: 'Multiply ' + ta + ' × ' + fb + ' and ' + oa + ' × ' + fb + ', then add.', workedExample: (ta * fb) + ' + ' + (oa * fb) + ' = ' + (fa * fb) + '.' };
          });
        })(k6);
      }
      pushUnique(function () {
        var f2a = ri(12, 19), f2b = ri(12, 18);
        var aT = Math.floor(f2a / 10) * 10, aO = f2a % 10, bT = Math.floor(f2b / 10) * 10, bO = f2b % 10;
        return { id: prefix + '4', activity: 'manip_area_model', task: 'partial2x2', word: f2a + ' x ' + f2b, target: (aT * bT) + '+' + (aT * bO) + '+' + (aO * bT) + '+' + (aO * bO) + '=' + (f2a * f2b), factorA: f2a, factorB: f2b, prompt: 'Solve ' + f2a + ' × ' + f2b + ' using the 4-box area model.', hint: 'Split ' + f2a + ' = ' + aT + '+' + aO + ' and ' + f2b + ' = ' + bT + '+' + bO + '.', workedExample: (aT * bT) + ' + ' + (aT * bO) + ' + ' + (aO * bT) + ' + ' + (aO * bO) + ' = ' + (f2a * f2b) + '.' };
      });
    } else if (s === 7) {
      pushUnique(function () {
        var exactSpec = pick([[2, 3], [3, 4], [5, 6], [5, 8], [7, 8]]);
        return { id: prefix + '1', activity: 'manip_fraction_bars', task: 'build', match: 'exact', word: exactSpec[0] + '/' + exactSpec[1], target: exactSpec[0] + '/' + exactSpec[1], targetNum: exactSpec[0], targetDen: exactSpec[1], startDenom: exactSpec[1], denominators: [2, 3, 4, 6, 8, 12], prompt: 'Shade exactly ' + exactSpec[0] + '/' + exactSpec[1] + ' on the fraction bar.', hint: 'Partition into ' + exactSpec[1] + ' equal parts (' + denomName(exactSpec[1]) + ') and shade ' + exactSpec[0] + '.', workedExample: exactSpec[0] + ' parts of size 1/' + exactSpec[1] + ' make ' + exactSpec[0] + '/' + exactSpec[1] + '.' };
      });
      var equivSpecs = [[1, 2, 6], [1, 3, 6], [2, 3, 6], [1, 4, 8], [3, 4, 8], [1, 2, 8]];
      for (var e7 = 0; e7 < 3; e7++) {
        (function (eIdx) {
          pushUnique(function (attempt) {
            var sp = equivSpecs[(pIdx + eIdx + attempt) % equivSpecs.length];
            return { id: prefix + (eIdx + 2), activity: 'manip_fraction_bars', task: 'build', match: 'equivalent', word: sp[0] + '/' + sp[1] + ' equiv (' + sp[2] + ')', target: sp[0] + '/' + sp[1], targetNum: sp[0], targetDen: sp[1], forbidDenom: sp[1], startDenom: sp[2], referenceBars: [{ num: sp[0], den: sp[1], label: 'Reference: ' + sp[0] + '/' + sp[1] }], denominators: [2, 3, 4, 6, 8, 12], prompt: 'Build a fraction equivalent to ' + sp[0] + '/' + sp[1] + ' using ' + denomName(sp[2]) + ' (not ' + denomName(sp[1]) + ').', hint: 'Try ' + denomName(sp[2]) + ' (' + sp[2] + ' equal parts) and match the exact shaded length.', workedExample: (sp[0] * (sp[2] / sp[1])) + '/' + sp[2] + ' equals ' + sp[0] + '/' + sp[1] + '.' };
          });
        })(e7);
      }
    } else if (s === 8) {
      // Static Step 8 alignment: slot 1=compare, slot 2=compare, slot 3=add, slot 4=compare
      var cmpPairs = [
        [3, 4, 5, 8, '>'], [2, 6, 1, 3, '='], [2, 5, 3, 4, '<'],
        [5, 6, 2, 3, '>'], [3, 6, 4, 8, '='], [3, 8, 2, 3, '<'],
      ];
      var makeCmp8 = function (slotNum, offset) {
        return pushUnique(function (attempt) {
          var cp = cmpPairs[(pIdx + offset + attempt) % cmpPairs.length];
          return { id: prefix + slotNum, activity: 'manip_fraction_bars', task: 'compare', word: cp[0] + '/' + cp[1] + ' ? ' + cp[2] + '/' + cp[3], target: cp[4], targetSymbol: cp[4], referenceBars: [{ label: 'First bar: ' + cp[0] + '/' + cp[1], num: cp[0], den: cp[1] }, { label: 'Second bar: ' + cp[2] + '/' + cp[3], num: cp[2], den: cp[3] }], prompt: 'Compare ' + cp[0] + '/' + cp[1] + ' and ' + cp[2] + '/' + cp[3] + '. Choose <, =, or >.', hint: 'Compare each fraction against 1/2 or 1 whole.', workedExample: cp[0] + '/' + cp[1] + ' ' + cp[4] + ' ' + cp[2] + '/' + cp[3] + '.' };
        });
      };
      makeCmp8(1, 0);
      makeCmp8(2, 1);
      var addPool = [[1, 3, 1, 6, 3, 6], [1, 2, 1, 6, 4, 6], [1, 4, 3, 8, 5, 8], [1, 2, 1, 8, 5, 8]];
      pushUnique(function (attempt) {
        var ap = addPool[(pIdx + attempt) % addPool.length];
        return { id: prefix + '3', activity: 'manip_fraction_bars', task: 'add', match: 'equivalent', word: ap[0] + '/' + ap[1] + ' + ' + ap[2] + '/' + ap[3], target: ap[4] + '/' + ap[5], targetNum: ap[4], targetDen: ap[5], startDenom: ap[5], referenceBars: [{ num: ap[0], den: ap[1], label: 'Addend 1: ' + ap[0] + '/' + ap[1] }, { num: ap[2], den: ap[3], label: 'Addend 2: ' + ap[2] + '/' + ap[3] }], denominators: [2, 3, 4, 6, 8, 12], prompt: 'Model the sum ' + ap[0] + '/' + ap[1] + ' + ' + ap[2] + '/' + ap[3] + ' on the fraction bar.', hint: 'Convert both fractions into ' + denomName(ap[5]) + ' and combine the shaded parts.', workedExample: ap[0] + '/' + ap[1] + ' + ' + ap[2] + '/' + ap[3] + ' = ' + ap[4] + '/' + ap[5] + '.' };
      });
      makeCmp8(4, 2);
    } else if (s === 9) {
      pushUnique(function () {
        var rMin = ri(1, 11) * 60 + pick([5, 10, 15, 20, 25, 35, 40, 45, 50]);
        return { id: prefix + '1', activity: 'manip_clock', task: 'read', word: 'Read ' + fmtClockMin(rMin), target: fmtClockMin(rMin), startMin: rMin, targetMin: rMin, useAmPm: false, prompt: 'Read the analog clock and enter the time (H:MM).', hint: 'Check the shorter hour hand first, then count by 5s for the minute hand.', workedExample: 'The clock shows ' + fmtClockMin(rMin) + '.' };
      });
      pushUnique(function () {
        var sMin = ri(1, 11) * 60 + pick([10, 15, 20, 25, 30, 35, 45, 50]);
        return { id: prefix + '2', activity: 'manip_clock', task: 'set', word: 'Show ' + fmtClockMin(sMin), target: fmtClockMin(sMin), startMin: 720, targetMin: sMin, useAmPm: false, prompt: 'Set the clock to ' + fmtClockMin(sMin) + '.', hint: 'Move the hours first, then hop by +15m and +5m.', workedExample: 'Target time is ' + fmtClockMin(sMin) + '.' };
      });
      pushUnique(function () {
        var eStart = ri(1, 10) * 60 + pick([35, 40, 45, 50]), eDelta = pick([25, 30, 35, 40, 45]), eTarget = eStart + eDelta;
        return { id: prefix + '3', activity: 'manip_clock', task: 'elapsed', word: fmtClockMin(eStart) + ' -> ' + fmtClockMin(eTarget), target: fmtClockMin(eTarget), startMin: eStart, targetMin: eTarget, useAmPm: false, prompt: 'It is ' + fmtClockMin(eStart) + '. What time will it be ' + eDelta + ' minutes later?', hint: 'Hop to the next hour (:00) first, then add the leftover minutes.', workedExample: fmtClockMin(eStart) + ' + ' + eDelta + ' min = ' + fmtClockMin(eTarget) + '.' };
      });
      pushUnique(function () {
        var fnNum = pick([1, 3, 5, 7]);
        return { id: prefix + '4', activity: 'manip_number_line', word: fnNum + '/4', start: 0, targetValue: fnNum / 4, target: fnNum + '/4', min: 0, max: 2, denom: 4, step: 0.25, hops: [0.25, 0.5, 1, -0.25], prompt: 'Start at 0 and place the point at ' + fnNum + '/4.', hint: 'Each small interval is 1/4. Take ' + fnNum + ' hops of +1/4.', workedExample: fnNum + ' fourths lands at ' + fnNum + '/4.' };
      });
    } else if (s === 10) {
      for (var k10 = 0; k10 < 4; k10++) {
        (function (slotIdx) {
          pushUnique(function () {
            var a10 = slotIdx === 0 ? 1 : ri(2, 3);
            var b10 = slotIdx % 2 === 0 ? ri(1, 7) : -ri(1, 6);
            var maxX10 = Math.max(2, Math.floor((34 - Math.max(0, b10)) / a10));
            var x10 = ri(2, Math.min(7, maxX10));
            var c10 = a10 * x10 + b10;
            var eq10 = (a10 === 1 ? 'x' : (a10 + 'x')) + (b10 > 0 ? (' + ' + b10) : (' - ' + Math.abs(b10))) + ' = ' + c10;
            return {
              id: prefix + (slotIdx + 1),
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
            };
          });
        })(k10);
      }
    } else if (s === 11) {
      for (var k11 = 0; k11 < 4; k11++) {
        (function (slotIdx) {
          pushUnique(function () {
            var st11, dl11;
            if (slotIdx === 2) {
              st11 = -ri(1, 5);
              dl11 = -ri(2, 5);
            } else if (slotIdx === 1) {
              st11 = ri(1, 6);
              dl11 = -ri(5, 10);
            } else {
              st11 = -ri(2, 7);
              dl11 = ri(4, 10);
            }
            var tg11 = Math.max(-10, Math.min(10, st11 + dl11));
            var actualDl = tg11 - st11;
            if (actualDl === 0) {
              actualDl = st11 < 0 ? 3 : -3;
              tg11 = st11 + actualDl;
            }
            return {
              id: prefix + (slotIdx + 1),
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
            };
          });
        })(k11);
      }
    } else if (s === 12) {
      // Static Step 12 alignment: slot 1=partial2x2, slot 2=compare, slot 3=partial2x2, slot 4=compare
      var makeArea12 = function (slotNum) {
        return pushUnique(function () {
          var fa12 = ri(12, 28), fb12 = ri(12, 26);
          if (fa12 % 10 === 0) fa12 += 4;
          if (fb12 % 10 === 0) fb12 += 3;
          var aT12 = Math.floor(fa12 / 10) * 10, aO12 = fa12 % 10, bT12 = Math.floor(fb12 / 10) * 10, bO12 = fb12 % 10;
          return { id: prefix + slotNum, activity: 'manip_area_model', task: 'partial2x2', word: fa12 + ' x ' + fb12, target: (aT12 * bT12) + '+' + (aT12 * bO12) + '+' + (aO12 * bT12) + '+' + (aO12 * bO12) + '=' + (fa12 * fb12), factorA: fa12, factorB: fb12, prompt: 'Solve ' + fa12 + ' × ' + fb12 + ' using the 4-box area model.', hint: 'Multiply all 4 tens/ones boxes and sum them.', workedExample: fa12 + ' × ' + fb12 + ' = ' + (fa12 * fb12) + '.' };
        });
      };
      var rPairs = [[5, 6, 7, 8, '<'], [7, 8, 3, 4, '>'], [4, 6, 8, 12, '='], [5, 8, 2, 3, '<']];
      var makeCmp12 = function (slotNum, offset) {
        return pushUnique(function (attempt) {
          var rp = rPairs[(pIdx + offset + attempt) % rPairs.length];
          return { id: prefix + slotNum, activity: 'manip_fraction_bars', task: 'compare', word: rp[0] + '/' + rp[1] + ' ? ' + rp[2] + '/' + rp[3], target: rp[4], targetSymbol: rp[4], referenceBars: [{ label: 'First bar: ' + rp[0] + '/' + rp[1], num: rp[0], den: rp[1] }, { label: 'Second bar: ' + rp[2] + '/' + rp[3], num: rp[2], den: rp[3] }], prompt: 'Compare ' + rp[0] + '/' + rp[1] + ' and ' + rp[2] + '/' + rp[3] + '. Choose <, =, or >.', hint: 'Check distance to 1 whole or use common denominators.', workedExample: rp[0] + '/' + rp[1] + ' ' + rp[4] + ' ' + rp[2] + '/' + rp[3] + '.' };
        });
      };
      makeArea12(1);
      makeCmp12(2, 0);
      makeArea12(3);
      makeCmp12(4, 1);
    } else if (s === 13) {
      for (var k13 = 0; k13 < 4; k13++) {
        (function (slotIdx) {
          pushUnique(function () {
            var a13 = ri(3, 5);
            var b13 = slotIdx % 2 === 0 ? ri(1, 6) : -ri(1, 6);
            var maxX13 = Math.max(3, Math.floor((36 - Math.max(0, b13)) / a13));
            var x13 = ri(3, Math.min(8, maxX13));
            var c13 = a13 * x13 + b13;
            var eq13 = a13 + 'x ' + (b13 >= 0 ? '+ ' + b13 : '- ' + Math.abs(b13)) + ' = ' + c13;
            return { id: prefix + (slotIdx + 1), activity: 'manip_balance_scale', word: eq13, target: 'x=' + x13, a: a13, b: b13, c: c13, targetX: x13, prompt: 'Solve ' + eq13 + ' on the balance scale.', hint: 'Undo the constant first, then divide by ' + a13 + '.', workedExample: a13 + 'x = ' + (a13 * x13) + ' -> x = ' + x13 + '.' };
          });
        })(k13);
      }
    } else if (s === 14) {
      // Static Step 14 alignment: slot 1=ratio build (exact), slot 2=unit rate balance, slot 3=array scaling, slot 4=unit rate balance
      var ratPool = [[1, 3, 6], [2, 3, 6], [3, 4, 8], [1, 2, 8]];
      pushUnique(function (attempt) {
        var rp14 = ratPool[(pIdx + attempt) % ratPool.length];
        var scaledN14 = rp14[0] * (rp14[2] / rp14[1]);
        return { id: prefix + '1', activity: 'manip_fraction_bars', task: 'build', match: 'exact', word: rp14[0] + ':' + rp14[1] + ' = ?:' + rp14[2], target: scaledN14 + '/' + rp14[2], targetNum: scaledN14, targetDen: rp14[2], forbidDenom: rp14[1], startDenom: rp14[2], referenceBars: [{ num: rp14[0], den: rp14[1], label: 'Base ratio: ' + rp14[0] + ':' + rp14[1] }], denominators: [2, 3, 4, 6, 8, 12], prompt: 'Scale ratio ' + rp14[0] + ':' + rp14[1] + ' to ' + rp14[2] + ' parts: shade the equivalent bar in ' + denomName(rp14[2]) + '.', hint: 'Multiply both parts by ' + (rp14[2] / rp14[1]) + '.', workedExample: rp14[0] + '/' + rp14[1] + ' = ' + scaledN14 + '/' + rp14[2] + '.' };
      });
      pushUnique(function () {
        var u14a = ri(2, 5), rate14a = ri(3, Math.floor(36 / u14a)), tot14a = u14a * rate14a;
        return { id: prefix + '2', activity: 'manip_balance_scale', word: u14a + 'x = ' + tot14a, target: 'x=' + rate14a, a: u14a, b: 0, c: tot14a, targetX: rate14a, prompt: 'Unit rate: ' + u14a + ' tickets cost $' + tot14a + ' (' + u14a + 'x = ' + tot14a + '). Solve for 1 ticket (x).', hint: 'Divide both sides by ' + u14a + '.', workedExample: tot14a + ' ÷ ' + u14a + ' = ' + rate14a + '.' };
      });
      pushUnique(function () {
        var r14 = ri(2, 6), c14 = ri(3, 8);
        return { id: prefix + '3', activity: 'manip_area_model', task: 'array', word: r14 + ' x ' + c14, target: r14 + 'x' + c14 + '=' + (r14 * c14), targetRows: r14, targetCols: c14, maxRows: 10, maxCols: 10, prompt: 'A recipe uses ' + r14 + ' cups per batch. Build ' + c14 + ' batches (' + r14 + ' × ' + c14 + ') on the area model.', hint: 'Make ' + r14 + ' rows and ' + c14 + ' columns to scale the rate ×' + c14 + '.', workedExample: r14 + ' × ' + c14 + ' = ' + (r14 * c14) + ' cups.' };
      });
      pushUnique(function () {
        var u14b = ri(2, 5), rate14b = ri(3, Math.floor(36 / u14b)), tot14b = u14b * rate14b;
        return { id: prefix + '4', activity: 'manip_balance_scale', word: u14b + 'x = ' + tot14b, target: 'x=' + rate14b, a: u14b, b: 0, c: tot14b, targetX: rate14b, prompt: 'Unit rate: ' + u14b + ' hours covers ' + tot14b + ' miles (' + u14b + 'x = ' + tot14b + '). Find miles per 1 hour (x).', hint: 'Split ' + tot14b + ' into ' + u14b + ' equal groups.', workedExample: tot14b + ' ÷ ' + u14b + ' = ' + rate14b + '.' };
      });
    } else if (s === 15) {
      // Static Step 15 alignment: slot 1=NL rise, slot 2=mx+b=y, slot 3=slope k*m=dy, slot 4=mx-b=y
      pushUnique(function () {
        var st15 = -ri(2, 6), rise15 = ri(4, 10), end15 = st15 + rise15;
        return { id: prefix + '1', activity: 'manip_number_line', word: st15 + ' + ' + rise15, start: st15, targetValue: end15, target: String(end15), min: -10, max: 10, denom: 1, step: 1, hops: [1, 2, 3, 5, -1, -2], prompt: 'Start at y = ' + st15 + ' and rise +' + rise15 + '. Where do you land?', hint: 'Hop to 0 first, then finish the rise.', workedExample: st15 + ' + ' + rise15 + ' = ' + end15 + '.' };
      });
      pushUnique(function () {
        var m15a = ri(2, 4), b15a = pick([1, 2, 3, 4, 5]);
        var maxX15a = Math.max(2, Math.floor((34 - b15a) / m15a));
        var x15a = ri(2, Math.min(7, maxX15a));
        var y15a = m15a * x15a + b15a;
        var eq15a = m15a + 'x + ' + b15a + ' = ' + y15a;
        return { id: prefix + '2', activity: 'manip_balance_scale', word: eq15a, target: 'x=' + x15a, a: m15a, b: b15a, c: y15a, targetX: x15a, prompt: 'On line y = ' + m15a + 'x + ' + b15a + ', find x when y = ' + y15a + '.', hint: 'Subtract ' + b15a + ' from both sides, then divide by slope ' + m15a + '.', workedExample: m15a + 'x = ' + (m15a * x15a) + ' -> x = ' + x15a + '.' };
      });
      pushUnique(function () {
        var run15 = ri(2, 5);
        var slope15 = ri(2, Math.min(7, Math.floor(32 / run15)));
        var rise15s = run15 * slope15;
        return { id: prefix + '3', activity: 'manip_balance_scale', word: run15 + 'x = ' + rise15s, target: 'x=' + slope15, a: run15, b: 0, c: rise15s, targetX: slope15, prompt: 'A line rises ' + rise15s + ' units across a run of ' + run15 + ' (' + run15 + 'm = ' + rise15s + '). Solve for slope m (x).', hint: 'Slope = rise ÷ run = ' + rise15s + ' ÷ ' + run15 + '.', workedExample: run15 + 'm = ' + rise15s + ' -> m = ' + slope15 + '.' };
      });
      pushUnique(function () {
        var m15b = ri(2, 4), b15b = pick([-5, -4, -3, -2, -1]);
        var x15b = ri(3, 7);
        var y15b = m15b * x15b + b15b;
        var eq15b = m15b + 'x - ' + Math.abs(b15b) + ' = ' + y15b;
        return { id: prefix + '4', activity: 'manip_balance_scale', word: eq15b, target: 'x=' + x15b, a: m15b, b: b15b, c: y15b, targetX: x15b, prompt: 'On line y = ' + m15b + 'x - ' + Math.abs(b15b) + ', find x when y = ' + y15b + '.', hint: 'Add ' + Math.abs(b15b) + ' to both sides, then divide by slope ' + m15b + '.', workedExample: m15b + 'x = ' + (m15b * x15b) + ' -> x = ' + x15b + '.' };
      });
    } else if (s === 16) {
      // Static Step 16 alignment: slot 1=partial2x2 area, slot 2=2x+2w=P perimeter, slot 3=partial prism volume, slot 4=3x+pad=P perimeter
      pushUnique(function () {
        var l16 = ri(12, 24), w16 = ri(11, 18);
        if (l16 % 10 === 0) l16 += 3;
        if (w16 % 10 === 0) w16 += 4;
        var lT = Math.floor(l16 / 10) * 10, lO = l16 % 10, wT = Math.floor(w16 / 10) * 10, wO = w16 % 10;
        return { id: prefix + '1', activity: 'manip_area_model', task: 'partial2x2', word: l16 + ' x ' + w16, target: (lT * wT) + '+' + (lT * wO) + '+' + (lO * wT) + '+' + (lO * wO) + '=' + (l16 * w16), factorA: l16, factorB: w16, prompt: 'Find the area of a ' + l16 + ' by ' + w16 + ' rectangle using the 4-box area model.', hint: 'Multiply tens and ones boxes and add.', workedExample: l16 + ' × ' + w16 + ' = ' + (l16 * w16) + '.' };
      });
      pushUnique(function () {
        var w16p = ri(1, 4), pad16 = 2 * w16p, side16 = ri(4, 10), per16 = 2 * side16 + pad16;
        return { id: prefix + '2', activity: 'manip_balance_scale', word: '2x + ' + pad16 + ' = ' + per16, target: 'x=' + side16, a: 2, b: pad16, c: per16, targetX: side16, prompt: 'A rectangle has width ' + w16p + ' and perimeter ' + per16 + ' (2x + ' + pad16 + ' = ' + per16 + '). Solve for length x.', hint: 'Subtract ' + pad16 + ' from both sides, then divide by 2.', workedExample: '2x = ' + (2 * side16) + ' -> x = ' + side16 + '.' };
      });
      pushUnique(function () {
        var base16 = ri(12, 38), h16 = ri(3, 8);
        if (base16 % 10 === 0) base16 += 4;
        var bT16 = Math.floor(base16 / 10) * 10, bO16 = base16 % 10;
        return { id: prefix + '3', activity: 'manip_area_model', task: 'partial', word: base16 + ' x ' + h16, target: (bT16 * h16) + '+' + (bO16 * h16) + '=' + (base16 * h16), factorA: base16, factorB: h16, prompt: 'A prism has base area ' + base16 + ' sq cm and height ' + h16 + ' cm. Find volume (' + base16 + ' × ' + h16 + ').', hint: 'Split ' + base16 + ' into ' + bT16 + ' + ' + bO16 + ', then multiply each by height ' + h16 + '.', workedExample: (bT16 * h16) + ' + ' + (bO16 * h16) + ' = ' + (base16 * h16) + ' cubic cm.' };
      });
      pushUnique(function () {
        var side16b = ri(3, 8), pad16b = ri(3, 9), per16b = 3 * side16b + pad16b;
        return { id: prefix + '4', activity: 'manip_balance_scale', word: '3x + ' + pad16b + ' = ' + per16b, target: 'x=' + side16b, a: 3, b: pad16b, c: per16b, targetX: side16b, prompt: 'A quadrilateral has three equal sides of length x and one ' + pad16b + ' cm side for a perimeter of ' + per16b + ' cm (3x + ' + pad16b + ' = ' + per16b + '). Solve for x.', hint: 'Subtract ' + pad16b + ' from both sides, then divide by 3.', workedExample: '3x = ' + (3 * side16b) + ' -> x = ' + side16b + ' cm.' };
      });
    } else if (s === 17) {
      // Static Step 17 alignment: slot 1=mean, slot 2=range, slot 3=IQR, slot 4=bonus mean
      pushUnique(function () {
        var cnt17 = ri(3, 5), mean17 = ri(4, Math.floor(36 / cnt17)), sum17 = cnt17 * mean17;
        return { id: prefix + '1', activity: 'manip_balance_scale', word: cnt17 + 'x = ' + sum17, target: 'x=' + mean17, a: cnt17, b: 0, c: sum17, targetX: mean17, prompt: cnt17 + ' scores sum to ' + sum17 + ' (' + cnt17 + 'x = ' + sum17 + '). Solve for the mean x.', hint: 'Divide ' + sum17 + ' equally by ' + cnt17 + '.', workedExample: sum17 + ' ÷ ' + cnt17 + ' = ' + mean17 + '.' };
      });
      pushUnique(function () {
        var lo17 = ri(8, 18), rng17 = ri(12, 24), hi17 = lo17 + rng17;
        return { id: prefix + '2', activity: 'manip_number_line', word: lo17 + ' + ' + rng17, start: lo17, targetValue: hi17, target: String(hi17), min: 0, max: 50, denom: 1, step: 1, hops: [10, 5, 1, -1, -5, -10], prompt: 'Minimum is ' + lo17 + ' and range is ' + rng17 + '. Hop right to find the maximum.', hint: 'Add ' + rng17 + ' to ' + lo17 + '.', workedExample: lo17 + ' + ' + rng17 + ' = ' + hi17 + '.' };
      });
      pushUnique(function () {
        var q1 = ri(10, 20), iqr = ri(8, 18), q3 = q1 + iqr;
        return { id: prefix + '3', activity: 'manip_number_line', word: q3 + ' - ' + q1, start: q3, targetValue: iqr, target: String(iqr), min: 0, max: 50, denom: 1, step: 1, hops: [10, 5, 1, -1, -5, -10], prompt: 'Q3 = ' + q3 + ' and Q1 = ' + q1 + '. Subtract to find the IQR.', hint: 'Hop left from ' + q3 + ' by ' + q1 + '.', workedExample: q3 + ' − ' + q1 + ' = ' + iqr + '.' };
      });
      pushUnique(function () {
        var m17b = ri(5, 9), bonus17 = ri(2, 6), tot17b = 3 * m17b + bonus17;
        return { id: prefix + '4', activity: 'manip_balance_scale', word: '3x + ' + bonus17 + ' = ' + tot17b, target: 'x=' + m17b, a: 3, b: bonus17, c: tot17b, targetX: m17b, prompt: 'Three equal scores plus ' + bonus17 + ' bonus points equal ' + tot17b + '. Solve 3x + ' + bonus17 + ' = ' + tot17b + '.', hint: 'Subtract ' + bonus17 + ' first, then divide by 3.', workedExample: '3x = ' + (3 * m17b) + ' -> x = ' + m17b + '.' };
      });
    }

    return out;
  }

  // 34 IES Schema-Based Word-Problem Transfer Capstones (2 per milestone, Steps 1–17)
  var CAPSTONE_BY_STEP = {
    1: [
      { id: 'cap-s1-1', schema: 'Make-10 / Combine', prompt: 'Maya had 7 stickers and earned 6 more stickers. How many stickers does Maya have now?', choices: ['12', '13', '14', '15'], answer: '13', hint: 'Make a friendly 10 first: 7 + 3 = 10, then add the remaining 3.', explain: '7 + 3 = 10, and 10 + 3 = 13 stickers.' },
      { id: 'cap-s1-2', schema: 'Place Value / Combine', prompt: 'A box holds 10 crayons and there are 8 extra crayons on the table. How many crayons in all?', choices: ['16', '18', '20', '81'], answer: '18', hint: 'Combine 1 ten (10) with the 8 extra ones to find the total.', explain: '10 + 8 = 18 crayons.' },
    ],
    2: [
      { id: 'cap-s2-1', schema: 'Place-Value Trading', prompt: 'Sam has 2 bags of 10 marbles and 14 loose marbles. After trading 10 loose marbles for 1 full bag, how many marbles does Sam have?', choices: ['24', '34', '44', '214'], answer: '34', hint: '14 ones trades into 1 ten and 4 ones: 3 tens + 4 ones.', explain: '2 tens + 1 ten + 4 ones = 34 marbles.' },
      { id: 'cap-s2-2', schema: 'Take-Away / Regrouping', prompt: 'A basket has 35 apples. Students eat 7 apples at snack time. How many apples remain?', choices: ['26', '27', '28', '29'], answer: '28', hint: 'Split 7 into 5 + 2: hop back 5 to reach 30, then count back 2 more.', explain: '35 - 7 = 28 apples.' },
    ],
    3: [
      { id: 'cap-s3-1', schema: 'Change Increase', prompt: 'A bus starts with 18 riders and picks up 24 more riders. How many riders are on the bus now?', choices: ['32', '40', '42', '44'], answer: '42', hint: 'Split 24 into 20 + 4: jump +20 from 18 first, then count up 4 more.', explain: '18 + 20 = 38; 38 + 4 = 42 riders.' },
      { id: 'cap-s3-2', schema: 'Change Decrease', prompt: 'Noah collected 45 leaves and gave 17 leaves to his partner for art. How many leaves does Noah have left?', choices: ['26', '28', '32', '38'], answer: '28', hint: 'Break 17 into 10, 5, and 2: jump back 10 from 45, then 5, then 2 more.', explain: '45 - 17 = 28 leaves.' },
    ],
    4: [
      { id: 'cap-s4-1', schema: '3-Digit Place Value', prompt: 'A school library packed 2 crates of 100 books and 4 single books (no bundles of 10). How many books are packed?', choices: ['24', '204', '240', '2004'], answer: '204', hint: '2 hundreds + 0 tens + 4 ones uses 0 as the tens placeholder.', explain: '200 + 0 + 4 = 204 books.' },
      { id: 'cap-s4-2', schema: 'Hundreds Trading', prompt: 'An auditorium has 210 chairs. Custodians move 25 chairs to another room. How many chairs stay in the auditorium?', choices: ['175', '185', '195', '235'], answer: '185', hint: 'Break 25 into 20 + 5: subtract 20 from 210 first, then subtract 5 more.', explain: '210 - 25 = 185 chairs.' },
    ],
    5: [
      { id: 'cap-s5-1', schema: 'Equal Groups / Array', prompt: 'A garden has 4 rows of tomato plants with 6 plants in each row. How many tomato plants are in the garden?', choices: ['10', '20', '24', '28'], answer: '24', hint: 'Use a friendly 5s fact: start with 4 rows of 5, then add 1 more group of 4.', explain: '4 × 6 = 24 tomato plants.' },
      { id: 'cap-s5-2', schema: 'Equal Groups / Array', prompt: 'Six tables each seat 7 students for a science fair. How many students can sit in all?', choices: ['36', '42', '48', '49'], answer: '42', hint: 'Break 6 tables into 5 + 1: find 5 × 7 first, then add 1 more group of 7.', explain: '6 × 7 = 42 students.' },
    ],
    6: [
      { id: 'cap-s6-1', schema: 'Partial-Product Area', prompt: 'Each folder holds 14 worksheets. How many worksheets are inside 6 folders?', choices: ['64', '74', '84', '94'], answer: '84', hint: 'Split 14 into 10 + 4: (10 × 6) + (4 × 6).', explain: '60 + 24 = 84 worksheets.' },
      { id: 'cap-s6-2', schema: '2×2 Area Model', prompt: 'A tile patio is 12 tiles wide and 14 tiles long. How many tiles cover the whole patio?', choices: ['148', '160', '168', '172'], answer: '168', hint: 'Add all 4 boxes: 100 + 40 + 20 + 8.', explain: '12 × 14 = 168 tiles.' },
    ],
    7: [
      { id: 'cap-s7-1', schema: 'Fraction Equivalence', prompt: 'Elena cuts a granola bar into 6 equal pieces and wants to share the exact same amount as 2/3 of the bar. How many sixths should she share?', choices: ['2/6', '3/6', '4/6', '5/6'], answer: '4/6', hint: 'Each 1/3 splits into two 1/6 pieces—count how many sixths match two thirds.', explain: '2/3 = 4/6 of the granola bar.' },
      { id: 'cap-s7-2', schema: 'Fraction Equivalence', prompt: 'A recipe calls for 3/4 cup of oats, but you only have a 1/8-cup scoop. How many 1/8-cup scoops equal 3/4 cup?', choices: ['4 scoops', '5 scoops', '6 scoops', '7 scoops'], answer: '6 scoops', hint: 'Each 1/4 holds two 1/8 scoops—double both numerator and denominator to find how many eighths equal 3/4.', explain: '6/8 equals 3/4 cup.' },
    ],
    8: [
      { id: 'cap-s8-1', schema: 'Fraction Benchmark Comparison', prompt: 'Jay walked 2/3 of a mile and Priya walked 3/6 of a mile. Who walked farther?', choices: ['Jay (2/3 > 3/6)', 'Priya (3/6 > 2/3)', 'They walked the exact same distance'], answer: 'Jay (2/3 > 3/6)', hint: 'Compare both distances against 1/2 mile (or rewrite 2/3 in sixths) to see who walked farther.', explain: '2/3 = 4/6, which is greater than 3/6.' },
      { id: 'cap-s8-2', schema: 'Fraction Combine', prompt: 'A pitcher has 1/2 liter of juice and Leo pours in 1/4 liter more. How much juice is in the pitcher now?', choices: ['2/6 liter', '3/4 liter', '3/6 liter', '1 liter'], answer: '3/4 liter', hint: 'Rewrite 1/2 as 2/4, then add 1/4.', explain: '2/4 + 1/4 = 3/4 liter.' },
    ],
    9: [
      { id: 'cap-s9-1', schema: 'Elapsed Time Bridge', prompt: 'Soccer practice begins at 2:45 PM and lasts 35 minutes. What time does practice end?', choices: ['3:10 PM', '3:15 PM', '3:20 PM', '3:25 PM'], answer: '3:20 PM', hint: 'Hop +15 min to 3:00 PM, then +20 min more.', explain: '2:45 + 15m = 3:00; 3:00 + 20m = 3:20 PM.' },
      { id: 'cap-s9-2', schema: 'Fraction Number Line', prompt: 'A trail has markers every 1/4 mile starting from 0. After walking 3 intervals from 0, what mile marker are you at?', choices: ['1/3 mile', '1/2 mile', '3/4 mile', '4/3 miles'], answer: '3/4 mile', hint: 'Count 3 equal intervals of 1/4 starting from 0 to find the marker.', explain: '0 -> 1/4 -> 2/4 -> 3/4 mile.' },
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
      { id: 'cap-s14-1', schema: 'Double Number Line Ratio', prompt: 'A pancake mix uses 3 cups of flour for 2 batches. How many cups of flour are needed for 6 batches?', choices: ['6 cups', '7 cups', '9 cups', '12 cups'], answer: '9 cups', hint: '6 batches is 3 times 2 batches, so multiply 3 cups by 3.', explain: '3 × 3 = 9 cups of flour.' },
      { id: 'cap-s14-2', schema: 'Unit Rate', prompt: 'A hiker walks 12 miles in 3 hours at a constant speed. How far will the hiker walk in 5 hours?', choices: ['15 miles', '18 miles', '20 miles', '24 miles'], answer: '20 miles', hint: 'Unit rate = 12 ÷ 3 = 4 miles/hour, then multiply by 5 hours.', explain: '4 × 5 = 20 miles.' },
    ],
    15: [
      { id: 'cap-s15-1', schema: 'Slope & Rate of Change', prompt: 'A ramp rises 6 feet over a horizontal run of 24 feet. What is the slope (rise ÷ run) in simplest form?', choices: ['1/4', '1/3', '4', '18'], answer: '1/4', hint: 'Write rise over run as 6/24, then simplify by dividing top and bottom by 6.', explain: 'Slope = 6/24 = 1/4.' },
      { id: 'cap-s15-2', schema: 'Linear Function Evaluation', prompt: 'A bike rental charges y = 2x + 3 dollars for x hours. How many hours did a rider rent if the bill was $11?', choices: ['3 hours', '4 hours', '5 hours', '7 hours'], answer: '4 hours', hint: 'Solve 2x + 3 = 11: subtract 3 (2x = 8), then divide by 2.', explain: '2(4) + 3 = 11 -> 4 hours.' },
    ],
    16: [
      { id: 'cap-s16-1', schema: 'Prism Volume', prompt: 'A storage box has a base area of 24 sq cm and a height of 5 cm. What is its volume?', choices: ['29 cm³', '96 cm³', '120 cm³', '144 cm³'], answer: '120 cm³', hint: 'Volume = Base area × height = 24 × 5.', explain: '24 × 5 = 120 cm³.' },
      { id: 'cap-s16-2', schema: 'Pythagorean Theorem', prompt: 'A right triangle has legs measuring 3 meters and 4 meters. How long is the hypotenuse?', choices: ['5 meters', '6 meters', '7 meters', '12 meters'], answer: '5 meters', hint: 'Compute 3² + 4² = 9 + 16 = 25, then take √25.', explain: '√(9 + 16) = √25 = 5 meters.' },
    ],
    17: [
      { id: 'cap-s17-1', schema: 'Mean as Fair Share', prompt: 'Four students read 4, 6, 6, and 8 books. What is the mean number of books read?', choices: ['5', '6', '7', '24'], answer: '6', hint: 'Add all four values (24) and divide by 4.', explain: '(4 + 6 + 6 + 8) ÷ 4 = 24 ÷ 4 = 6 books.' },
      { id: 'cap-s17-2', schema: 'Interquartile Range (IQR)', prompt: 'A box plot shows Q1 = 18 and Q3 = 32. What is the interquartile range (IQR)?', choices: ['14', '16', '25', '50'], answer: '14', hint: 'IQR = Q3 − Q1 = 32 − 18.', explain: '32 − 18 = 14.' },
    ],
  };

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

  var CAPSTONE_SLOT_CACHE = null;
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

  function getCapstoneForStep(step) {
    var s = Math.max(1, Math.min(MILESTONES.length, Math.round(Number(step) || 1)));
    var raw = CAPSTONE_BY_STEP[s] || CAPSTONE_BY_STEP[1];
    var map = getCapstoneSlotMap();
    return raw.map(function (item) {
      var hit = item && item.id ? map[item.id] : null;
      return hit ? Object.assign({}, hit, { choices: hit.choices.slice() }) : Object.assign({}, item, { choices: Array.isArray(item.choices) ? item.choices.slice() : [] });
    });
  }

  function getMilestone(step) {
    var s = Math.max(1, Math.min(MILESTONES.length, Math.round(Number(step) || 1)));
    for (var i = 0; i < MILESTONES.length; i++) {
      if (MILESTONES[i].step === s) return MILESTONES[i];
    }
    return MILESTONES[0];
  }

  function getMilestonePrereqs(step) {
    var ms = getMilestone(step);
    return ms && Array.isArray(ms.prereqs) ? ms.prereqs.slice() : [];
  }

  var api = {
    STRANDS: STRANDS,
    MILESTONES: MILESTONES,
    STRATEGY_CARDS: STRATEGY_CARDS,
    PLACEMENT_ITEMS: PLACEMENT_ITEMS,
    CAPSTONE_BY_STEP: CAPSTONE_BY_STEP,
    getMilestone: getMilestone,
    getMilestonePrereqs: getMilestonePrereqs,
    getCapstoneForStep: getCapstoneForStep,
    getBalancedCapstoneForStep: getCapstoneForStep,
    balanceItemChoices: balanceItemChoices,
    balanceChoicesList: balanceChoicesList,
    generateFreshItems: generateFreshItems,
    generateFreshItemsForStep: generateFreshItems,
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.AlloMathPathwayBank = api;
})(typeof window !== 'undefined' ? window : globalThis);
