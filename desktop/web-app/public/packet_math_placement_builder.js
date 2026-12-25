// Grades 6-12 3-Strand Informal Math Placement Check & Secondary Math Practice Builder
// Zero AI, zero network, zero accounts. Plain UMD script for browser (window.AlloPacketMathPlacement)
// and Node (module.exports).
// Compiles an offline ~10-12 minute single-file HTML math practice-track finder (24 items across 3 strands:
//   - Strand 1: Rational Numbers & Integer Operations (ms_rat_1..8, Zones 1-3)
//   - Strand 2: Proportional Reasoning, Expressions & Equations (ms_alg_1..8, Zones 1-3)
//   - Strand 3: Linear Relationships, Geometry & Data Reasoning (ms_geo_1..8, Zones 1-3)
// Ends with strand-level diagnostic score bars, independent Bridge / Builder / Stretch track
// recommendations, and an automatic respectful bridge to foundational math checks & routines
// whenever any strand Zone 1 < 60%. Zero elementary grade labels inside student screens.
(function (root) {
  'use strict';

  var VERSION = 1;
  var ACTIVITY_IDS = ['math_placement_item', 'math_placement_summary'];
  var PRACTICE_ACTIVITY_ID = 'math_visual_practice';
  var MEASURE = 'hs_math_placement';

  function getLoader(opts) {
    if (opts && opts.loader) return opts.loader;
    if (root && root.AlloWordSoundsTakeHome) return root.AlloWordSoundsTakeHome;
    if (typeof globalThis !== 'undefined' && globalThis.AlloWordSoundsTakeHome) return globalThis.AlloWordSoundsTakeHome;
    if (typeof require === 'function') {
      try {
        var mod = require('./word_sounds_take_home_loader.js');
        if (mod && typeof mod.buildHtml === 'function') return mod;
        if (root && root.AlloWordSoundsTakeHome) return root.AlloWordSoundsTakeHome;
        if (typeof globalThis !== 'undefined' && globalThis.AlloWordSoundsTakeHome) return globalThis.AlloWordSoundsTakeHome;
      } catch (_) {}
    }
    return null;
  }

  function str(v, max) {
    var s = v == null ? '' : String(v);
    var out = '';
    for (var i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i);
      out += (c < 32 || c === 127) ? ' ' : s.charAt(i);
    }
    return out.replace(/\s+/g, ' ').trim().slice(0, max || 280);
  }

  function slug(text, max) {
    var raw = str(text, 80).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    return (raw || 'math-placement-check').slice(0, max || 44).replace(/-+$/, '') || 'math-placement-check';
  }

  function fnv1a(text) {
    var h = 2166136261 >>> 0;
    var s = String(text || '');
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return ('0000000' + h.toString(16)).slice(-8);
  }

  var STRAND_META = {
    rational_ops: {
      id: 'rational_ops',
      prefix: 'ms_rat_',
      shortLabel: 'Rational & Integers',
      label: 'Strand 1 \u00b7 Rational Numbers & Integer Operations',
      packHref: 'packets-packs.html#path=path_68_math',
      foundationalHref: 'packets-math-routines.html',
    },
    proportions_algebra: {
      id: 'proportions_algebra',
      prefix: 'ms_alg_',
      shortLabel: 'Proportions & Algebra',
      label: 'Strand 2 \u00b7 Proportional Reasoning, Expressions & Equations',
      packHref: 'packets-packs.html#path=path_68_math',
      foundationalHref: 'packets-balance-teach.html',
    },
    geometry_data: {
      id: 'geometry_data',
      prefix: 'ms_geo_',
      shortLabel: 'Linear, Geometry & Data',
      label: 'Strand 3 \u00b7 Linear Relationships, Geometry & Data Reasoning',
      packHref: 'packets-packs.html#path=path_912_math',
      foundationalHref: 'packets-stem-lab.html',
    },
  };

  var TRACKS = {
    bridge: {
      id: 'bridge',
      label: 'Bridge',
      fullLabel: 'Foundational Bridge Track',
      packRange: 'Math Track 1 (Foundational Bridge)',
      summary: 'Rebuild core number sense, integer operations, visual fraction models, and one-step equation steps.',
    },
    builder: {
      id: 'builder',
      label: 'Builder',
      fullLabel: 'Core Builder Track',
      packRange: 'Math Track 2 (Core Builder)',
      summary: 'Build fluency with rational operations, percents, unit rates, two-step equations, slope, and area/volume.',
    },
    stretch: {
      id: 'stretch',
      label: 'Stretch',
      fullLabel: 'Stretch & Mastery Track',
      packRange: 'Math Track 3 (Stretch & Mastery)',
      summary: 'Extend to multi-step rational applications, variables on both sides, linear inequalities, linear modeling, and data spread.',
    },
  };

  // Pure deterministic placement rule shared between compiled runtime, standalone page, Results, My Progress, and tests.
  // Input: array of { strand: 'rational_ops'|'proportions_algebra'|'geometry_data', zone: 1|2|3, correct: boolean }.
  function computePlacement(results) {
    var rows = Array.isArray(results) ? results : [];
    var strandIds = ['rational_ops', 'proportions_algebra', 'geometry_data'];
    var out = {
      disclaimer: 'Informal math practice-track finder only \u2014 not a standardized test or diagnostic evaluation.',
      recommendFoundationalBridge: false,
      foundationalStrands: [],
      strands: {},
      overallTrack: 'builder',
    };

    strandIds.forEach(function (st) {
      var mine = rows.filter(function (r) { return r && r.strand === st; });
      var total = mine.length;
      var correct = mine.filter(function (r) { return !!r.correct; }).length;
      var pct = total ? Math.round((100 * correct) / total) : 0;
      var z1 = mine.filter(function (r) { return Number(r.zone) === 1; });
      var z1Correct = z1.filter(function (r) { return !!r.correct; }).length;
      var z1Pct = z1.length ? Math.round((100 * z1Correct) / z1.length) : pct;
      var z3 = mine.filter(function (r) { return Number(r.zone) === 3; });
      var z3Correct = z3.filter(function (r) { return !!r.correct; }).length;
      var z3Pct = z3.length ? Math.round((100 * z3Correct) / z3.length) : pct;

      var track = 'builder';
      if (pct < 60 || z1Pct < 60) {
        track = 'bridge';
      } else if (pct >= 80 && z3Pct >= 50) {
        track = 'stretch';
      }
      var needsBridge = z1.length > 0 && z1Pct < 60;
      if (needsBridge) {
        out.recommendFoundationalBridge = true;
        out.foundationalStrands.push(st);
      }
      out.strands[st] = {
        strand: st,
        label: STRAND_META[st].label,
        shortLabel: STRAND_META[st].shortLabel,
        correct: correct,
        total: total,
        pct: pct,
        zone1Pct: z1Pct,
        zone1Total: z1.length,
        zone3Pct: z3Pct,
        needsFoundationalBridge: needsBridge,
        track: track,
        trackLabel: TRACKS[track].label,
        trackFullLabel: TRACKS[track].fullLabel,
        packRange: TRACKS[track].packRange,
        summary: TRACKS[track].summary,
      };
    });

    var order = { bridge: 1, builder: 2, stretch: 3 };
    var ranks = strandIds.map(function (st) { return order[out.strands[st].track] || 2; });
    var minRank = Math.min.apply(null, ranks);
    var avgRank = (ranks[0] + ranks[1] + ranks[2]) / 3;
    out.overallTrack = minRank === 1 && avgRank < 1.8 ? 'bridge' : (avgRank >= 2.5 ? 'stretch' : 'builder');
    return out;
  }

  // 24 diagnostic items (8 per strand: 3 Zone 1 Bridge -> 3 Zone 2 Builder -> 2 Zone 3 Mastery).
  // Verified answers; clear, student-respectful wording; zero grade labels.
  var PLACEMENT_ITEMS = [
    // STRAND 1: Rational Numbers & Integer Operations (ms_rat_1 .. ms_rat_8)
    {
      id: 'ms_rat_1', strand: 'rational_ops', strandLabel: 'Section A \u00b7 Rational & Integer Operations', zone: 1,
      skill: 'signed_integer_add',
      prompt: 'The morning temperature was \u22127\u00b0C and rose by 12\u00b0C by afternoon. What is \u22127 + 12?',
      choices: ['5', '\u221219', '\u22125', '19'],
      target: '5',
    },
    {
      id: 'ms_rat_2', strand: 'rational_ops', strandLabel: 'Section A \u00b7 Rational & Integer Operations', zone: 1,
      skill: 'signed_integer_sub',
      prompt: 'Evaluate: 4 \u2212 (\u22126)',
      choices: ['10', '\u22122', '2', '\u221210'],
      target: '10',
    },
    {
      id: 'ms_rat_3', strand: 'rational_ops', strandLabel: 'Section A \u00b7 Rational & Integer Operations', zone: 1,
      skill: 'fraction_decimal_equiv',
      prompt: 'Which decimal is equivalent to 3/5?',
      choices: ['0.6', '0.35', '0.53', '0.06'],
      target: '0.6',
    },
    {
      id: 'ms_rat_4', strand: 'rational_ops', strandLabel: 'Section A \u00b7 Rational & Integer Operations', zone: 2,
      skill: 'fraction_unlike_sub',
      prompt: 'Compute in simplest form: 3/4 \u2212 1/6',
      choices: ['7/12', '2/2', '1/2', '5/12'],
      target: '7/12',
    },
    {
      id: 'ms_rat_5', strand: 'rational_ops', strandLabel: 'Section A \u00b7 Rational & Integer Operations', zone: 2,
      skill: 'order_of_operations',
      prompt: 'Evaluate using order of operations: 24 \u00f7 6 + 3 \u00d7 2\u00b2',
      choices: ['16', '28', '40', '10'],
      target: '16',
    },
    {
      id: 'ms_rat_6', strand: 'rational_ops', strandLabel: 'Section A \u00b7 Rational & Integer Operations', zone: 2,
      skill: 'benchmark_percent',
      prompt: 'What is 15% of 80?',
      choices: ['12', '8', '15', '20'],
      target: '12',
    },
    {
      id: 'ms_rat_7', strand: 'rational_ops', strandLabel: 'Section A \u00b7 Rational & Integer Operations', zone: 3,
      skill: 'signed_rational_div',
      prompt: 'Evaluate: (\u22123/4) \u00f7 (3/8)',
      choices: ['\u22122', '\u22129/32', '2', '\u22121/2'],
      target: '\u22122',
    },
    {
      id: 'ms_rat_8', strand: 'rational_ops', strandLabel: 'Section A \u00b7 Rational & Integer Operations', zone: 3,
      skill: 'percent_multi_step',
      prompt: 'A $60 jacket is discounted 20%. Then a 10% sales tax is added to the sale price. What is the final price?',
      choices: ['$52.80', '$54.00', '$42.00', '$50.40'],
      target: '$52.80',
    },

    // STRAND 2: Proportional Reasoning, Expressions & Equations (ms_alg_1 .. ms_alg_8)
    {
      id: 'ms_alg_1', strand: 'proportions_algebra', strandLabel: 'Section B \u00b7 Proportions, Expressions & Equations', zone: 1,
      skill: 'unit_rate',
      prompt: 'A cyclist rides 36 miles in 3 hours at a steady pace. At the same rate, how far will the cyclist ride in 5 hours?',
      choices: ['60 miles', '48 miles', '72 miles', '41 miles'],
      target: '60 miles',
    },
    {
      id: 'ms_alg_2', strand: 'proportions_algebra', strandLabel: 'Section B \u00b7 Proportions, Expressions & Equations', zone: 1,
      skill: 'one_step_equation',
      prompt: 'Solve for n: n + 14 = 31',
      choices: ['n = 17', 'n = 45', 'n = 16', 'n = 27'],
      target: 'n = 17',
    },
    {
      id: 'ms_alg_3', strand: 'proportions_algebra', strandLabel: 'Section B \u00b7 Proportions, Expressions & Equations', zone: 1,
      skill: 'evaluate_expression',
      prompt: 'Evaluate 3x \u2212 5 when x = 6.',
      choices: ['13', '31', '3', '23'],
      target: '13',
    },
    {
      id: 'ms_alg_4', strand: 'proportions_algebra', strandLabel: 'Section B \u00b7 Proportions, Expressions & Equations', zone: 2,
      skill: 'distributive_combine',
      prompt: 'Which expression is equivalent to 3(2x \u2212 4) + 5x?',
      choices: ['11x \u2212 12', '11x \u2212 4', '10x \u2212 12', '6x \u2212 7'],
      target: '11x \u2212 12',
    },
    {
      id: 'ms_alg_5', strand: 'proportions_algebra', strandLabel: 'Section B \u00b7 Proportions, Expressions & Equations', zone: 2,
      skill: 'two_step_equation',
      prompt: 'Solve for x: 4x \u2212 7 = 21',
      choices: ['x = 7', 'x = 3.5', 'x = 14', 'x = 6'],
      target: 'x = 7',
    },
    {
      id: 'ms_alg_6', strand: 'proportions_algebra', strandLabel: 'Section B \u00b7 Proportions, Expressions & Equations', zone: 2,
      skill: 'proportion_scale',
      prompt: 'On a trail map, 2 cm represents 15 km. How many kilometers are represented by 7 cm?',
      choices: ['52.5 km', '45 km', '20 km', '105 km'],
      target: '52.5 km',
    },
    {
      id: 'ms_alg_7', strand: 'proportions_algebra', strandLabel: 'Section B \u00b7 Proportions, Expressions & Equations', zone: 3,
      skill: 'variables_both_sides',
      prompt: 'Solve for x: 5x \u2212 6 = 2x + 15',
      choices: ['x = 7', 'x = 3', 'x = 9', 'x = \u22123'],
      target: 'x = 7',
    },
    {
      id: 'ms_alg_8', strand: 'proportions_algebra', strandLabel: 'Section B \u00b7 Proportions, Expressions & Equations', zone: 3,
      skill: 'linear_inequality',
      prompt: 'Solve the inequality for x: \u22123x + 5 \u2264 17',
      choices: ['x \u2265 \u22124', 'x \u2264 \u22124', 'x \u2264 4', 'x \u2265 4'],
      target: 'x \u2265 \u22124',
    },

    // STRAND 3: Linear Relationships, Geometry & Data Reasoning (ms_geo_1 .. ms_geo_8)
    {
      id: 'ms_geo_1', strand: 'geometry_data', strandLabel: 'Section C \u00b7 Linear, Geometry & Data Reasoning', zone: 1,
      skill: 'coordinate_distance',
      prompt: 'What is the distance between (2, \u22123) and (2, 5) on a coordinate plane?',
      choices: ['8 units', '2 units', '5 units', '10 units'],
      target: '8 units',
    },
    {
      id: 'ms_geo_2', strand: 'geometry_data', strandLabel: 'Section C \u00b7 Linear, Geometry & Data Reasoning', zone: 1,
      skill: 'triangle_area',
      prompt: 'A triangle has a base of 10 cm and a height of 6 cm. What is its area?',
      choices: ['30 cm\u00b2', '60 cm\u00b2', '16 cm\u00b2', '32 cm\u00b2'],
      target: '30 cm\u00b2',
    },
    {
      id: 'ms_geo_3', strand: 'geometry_data', strandLabel: 'Section C \u00b7 Linear, Geometry & Data Reasoning', zone: 1,
      skill: 'median_data',
      prompt: 'What is the median of the data set: 12, 7, 15, 9, 22?',
      choices: ['12', '13', '15', '9'],
      target: '12',
    },
    {
      id: 'ms_geo_4', strand: 'geometry_data', strandLabel: 'Section C \u00b7 Linear, Geometry & Data Reasoning', zone: 2,
      skill: 'triangle_angles',
      prompt: 'Two interior angles of a triangle measure 48\u00b0 and 67\u00b0. What is the measure of the third angle?',
      choices: ['65\u00b0', '115\u00b0', '75\u00b0', '55\u00b0'],
      target: '65\u00b0',
    },
    {
      id: 'ms_geo_5', strand: 'geometry_data', strandLabel: 'Section C \u00b7 Linear, Geometry & Data Reasoning', zone: 2,
      skill: 'surface_area_prism',
      prompt: 'A rectangular box is 5 in long, 4 in wide, and 3 in tall. What is its total surface area?',
      choices: ['94 sq in', '60 sq in', '47 sq in', '74 sq in'],
      target: '94 sq in',
    },
    {
      id: 'ms_geo_6', strand: 'geometry_data', strandLabel: 'Section C \u00b7 Linear, Geometry & Data Reasoning', zone: 2,
      skill: 'slope_two_points',
      prompt: 'What is the slope (rate of change) of the line passing through (1, 4) and (5, 16)?',
      choices: ['3', '4', '1/3', '12'],
      target: '3',
    },
    {
      id: 'ms_geo_7', strand: 'geometry_data', strandLabel: 'Section C \u00b7 Linear, Geometry & Data Reasoning', zone: 3,
      skill: 'linear_equation_model',
      prompt: 'A community fitness center charges a one-time $25 sign-up fee plus $15 per month. Which equation gives total cost C after m months?',
      choices: ['C = 15m + 25', 'C = 25m + 15', 'C = 40m', 'C = 15m \u2212 25'],
      target: 'C = 15m + 25',
    },
    {
      id: 'ms_geo_8', strand: 'geometry_data', strandLabel: 'Section C \u00b7 Linear, Geometry & Data Reasoning', zone: 3,
      skill: 'iqr_data_spread',
      prompt: 'For the ordered data set 4, 6, 8, 10, 12, 16, 20, what is the interquartile range (IQR = Q3 \u2212 Q1)?',
      choices: ['10', '16', '8', '12'],
      target: '10',
    },
  ];

  // Deterministic choice permutation per item so the correct answer is distributed cleanly across A/B/C/D.
  function arrangeChoices(item) {
    var list = Array.isArray(item.choices) ? item.choices.slice() : [];
    if (list.length < 2) return list;
    var seed = parseInt(fnv1a(String(item.id || '') + ':' + String(item.target || '')), 16) >>> 0;
    var out = list.slice();
    for (var i = out.length - 1; i > 0; i--) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      var j = seed % (i + 1);
      var tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }
    return out;
  }

  // ---------------------------------------------------------------------------
  // Non-Manipulative Secondary & Upper-Elementary Math Practice Modules
  // Used by Starter Packs (packets_starter_packs.js) and Unit Playlists (packet_playlist_builder.js).
  // Emits activity: 'math_visual_practice' with ms_rat_*, ms_alg_*, ms_geo_*, or elem_* IDs
  // so packets_results_reader.js and packets-my-progress.js track every strand automatically.
  // ---------------------------------------------------------------------------
  var PRACTICE_MODULES = {
    ms_integers_order_ops: {
      id: 'ms_integers_order_ops',
      strand: 'rational_ops',
      title: 'Signed Integers & Order of Operations',
      subtitle: 'Step-by-step practice with signed addition, subtraction, multiplication, and grouping symbols.',
      workedExample: 'Subtracting a negative adds its opposite: 5 \u2212 (\u22123) = 5 + 3 = 8. For order of operations, evaluate parentheses and exponents before multiplying or dividing left to right, then add or subtract.',
      items: [
        { id: 'ms_rat_p1', word: 'ms_rat_int_add', prompt: 'Evaluate: \u22129 + 14', choices: ['5', '\u22125', '\u221223', '23'], target: '5', hint: 'Start at \u22129 on a number line and move 14 units right. Moving 9 reaches 0, and 5 more reaches 5.' },
        { id: 'ms_rat_p2', word: 'ms_rat_int_sub', prompt: 'Evaluate: \u22126 \u2212 (\u221210)', choices: ['4', '\u221216', '\u22124', '16'], target: '4', hint: 'Subtracting \u221210 is the same as adding +10: \u22126 + 10 = 4.' },
        { id: 'ms_rat_p3', word: 'ms_rat_int_mul', prompt: 'Evaluate: (\u22124) \u00d7 (\u22127)', choices: ['28', '\u221228', '\u221211', '11'], target: '28', hint: 'The product of two negative numbers is positive: 4 \u00d7 7 = 28.' },
        { id: 'ms_rat_p4', word: 'ms_rat_int_div', prompt: 'Evaluate: \u221248 \u00f7 6', choices: ['\u22128', '8', '\u22126', '\u221242'], target: '\u22128', hint: 'A negative divided by a positive gives a negative quotient: 48 \u00f7 6 = 8, so the answer is \u22128.' },
        { id: 'ms_rat_p5', word: 'ms_rat_ooo_1', prompt: 'Evaluate: 3 + 5 \u00d7 (8 \u2212 2)', choices: ['33', '48', '41', '26'], target: '33', hint: 'Parentheses first: 8 \u2212 2 = 6. Multiply next: 5 \u00d7 6 = 30. Then add: 3 + 30 = 33.' },
        { id: 'ms_rat_p6', word: 'ms_rat_ooo_2', prompt: 'Evaluate: 36 \u00f7 4 + 2\u00b3', choices: ['17', '15', '11', '27'], target: '17', hint: 'Exponent 2\u00b3 = 8 and division 36 \u00f7 4 = 9. Add last: 9 + 8 = 17.' },
        { id: 'ms_rat_p7', word: 'ms_rat_ooo_3', prompt: 'Evaluate: \u22122 \u00d7 (3 \u2212 9) + 4', choices: ['16', '\u22128', '8', '\u221216'], target: '16', hint: 'Inside parentheses: 3 \u2212 9 = \u22126. Multiply: (\u22122) \u00d7 (\u22126) = 12. Add 4 to get 16.' },
        { id: 'ms_rat_p8', word: 'ms_rat_temp', prompt: 'A freezer starts at 6\u00b0C and drops 15\u00b0C. What is the new temperature?', choices: ['\u22129\u00b0C', '9\u00b0C', '\u221221\u00b0C', '21\u00b0C'], target: '\u22129\u00b0C', hint: 'Dropping 6\u00b0C reaches 0\u00b0C, and dropping 9 more degrees reaches \u22129\u00b0C.' },
      ],
    },
    ms_rational_percents: {
      id: 'ms_rational_percents',
      strand: 'rational_ops',
      title: 'Rational Operations & Benchmark Percents',
      subtitle: 'Fluency with unlike fractions, signed decimals, and percent discounts and markups.',
      workedExample: 'Find a common denominator before adding or subtracting fractions (e.g., 2/3 + 1/4 = 8/12 + 3/12 = 11/12). To find 15% of a number, find 10% and add half of that (5%).',
      items: [
        { id: 'ms_rat_r1', word: 'ms_rat_frac_add', prompt: 'Compute in simplest form: 2/3 + 1/4', choices: ['11/12', '3/7', '5/12', '7/12'], target: '11/12', hint: 'Use common denominator 12: 2/3 = 8/12 and 1/4 = 3/12, so 8/12 + 3/12 = 11/12.' },
        { id: 'ms_rat_r2', word: 'ms_rat_frac_mul', prompt: 'Compute in simplest form: 3/5 \u00d7 10/9', choices: ['2/3', '30/45', '13/14', '1/3'], target: '2/3', hint: 'Multiply numerators and denominators (30/45), then divide top and bottom by 15 to get 2/3.' },
        { id: 'ms_rat_r3', word: 'ms_rat_dec_sub', prompt: 'Compute: 7.4 \u2212 2.85', choices: ['4.55', '5.45', '4.65', '5.55'], target: '4.55', hint: 'Write 7.4 as 7.40 and align decimal points: 7.40 \u2212 2.85 = 4.55.' },
        { id: 'ms_rat_r4', word: 'ms_rat_frac_div', prompt: 'Compute: 3/4 \u00f7 1/8', choices: ['6', '3/32', '2', '8'], target: '6', hint: 'Multiply by the reciprocal: (3/4) \u00d7 (8/1) = 24/4 = 6.' },
        { id: 'ms_rat_r5', word: 'ms_rat_pct_25', prompt: 'What is 25% of 140?', choices: ['35', '28', '70', '45'], target: '35', hint: '25% is 1/4. Divide 140 by 4: 140 \u00f7 2 = 70, and 70 \u00f7 2 = 35.' },
        { id: 'ms_rat_r6', word: 'ms_rat_pct_disc', prompt: 'A $45 backpack is 20% off. What is the sale price before tax?', choices: ['$36', '$25', '$38', '$9'], target: '$36', hint: '10% of $45 is $4.50, so 20% is $9. Subtract: $45 \u2212 $9 = $36.' },
        { id: 'ms_rat_r7', word: 'ms_rat_equiv_pct', prompt: 'Which percentage is equivalent to 7/20?', choices: ['35%', '7%', '20%', '70%'], target: '35%', hint: 'Scale denominator 20 to 100 by multiplying top and bottom by 5: 35/100 = 35%.' },
        { id: 'ms_rat_r8', word: 'ms_rat_signed_dec', prompt: 'Evaluate: \u22123.5 + 1.25', choices: ['\u22122.25', '\u22124.75', '2.25', '\u22122.75'], target: '\u22122.25', hint: 'Find the difference 3.50 \u2212 1.25 = 2.25 and keep the sign of the larger magnitude (\u22122.25).' },
      ],
    },
    ms_ratios_proportions: {
      id: 'ms_ratios_proportions',
      strand: 'proportions_algebra',
      title: 'Ratios, Unit Rates & Proportions',
      subtitle: 'Solve unit-rate comparisons, ratio tables, scale drawings, and proportional equations.',
      workedExample: 'Find the unit rate first by dividing (cost per 1 item or miles per 1 hour), then multiply by the target quantity.',
      items: [
        { id: 'ms_alg_p1', word: 'ms_alg_unit_cost', prompt: 'Six notebooks cost $15. What is the unit price per notebook?', choices: ['$2.50', '$3.00', '$2.25', '$9.00'], target: '$2.50', hint: 'Divide total cost by count: $15 \u00f7 6 = $2.50 per notebook.' },
        { id: 'ms_alg_p2', word: 'ms_alg_ratio_mix', prompt: 'Green paint mixes 3 parts yellow to 2 parts blue. If you use 12 cups of yellow, how many cups of blue do you need?', choices: ['8 cups', '6 cups', '18 cups', '11 cups'], target: '8 cups', hint: '3 \u00d7 4 = 12, so scale blue by the same factor: 2 \u00d7 4 = 8 cups.' },
        { id: 'ms_alg_p3', word: 'ms_alg_prop_solve', prompt: 'Solve the proportion: 5/8 = x/24', choices: ['15', '12', '21', '18'], target: '15', hint: '8 \u00d7 3 = 24, so multiply the numerator by 3: 5 \u00d7 3 = 15.' },
        { id: 'ms_alg_p4', word: 'ms_alg_better_buy', prompt: 'Store A sells 4 granola bars for $5.00. Store B sells 5 bars for $6.00. Which is the lower price per bar?', choices: ['Store B ($1.20/bar)', 'Store A ($1.25/bar)', 'Both cost $1.25/bar', 'Store A ($0.80/bar)'], target: 'Store B ($1.20/bar)', hint: 'Store A: $5 \u00f7 4 = $1.25 per bar. Store B: $6 \u00f7 5 = $1.20 per bar.' },
        { id: 'ms_alg_p5', word: 'ms_alg_scale_map', prompt: 'A blueprint scale is 1 in = 8 ft. How long is a room that measures 3.5 inches on the drawing?', choices: ['28 ft', '24 ft', '11.5 ft', '32 ft'], target: '28 ft', hint: 'Multiply 3.5 \u00d7 8: (3 \u00d7 8) + (0.5 \u00d7 8) = 24 + 4 = 28 ft.' },
        { id: 'ms_alg_p6', word: 'ms_alg_rate_time', prompt: 'A printer outputs 45 pages in 3 minutes. At this rate, how many minutes will 120 pages take?', choices: ['8 minutes', '6 minutes', '9 minutes', '15 minutes'], target: '8 minutes', hint: 'Unit rate is 45 \u00f7 3 = 15 pages/min. Then 120 \u00f7 15 = 8 minutes.' },
        { id: 'ms_alg_p7', word: 'ms_alg_const_prop', prompt: 'In the proportional relationship y = 4.5x, what is y when x = 6?', choices: ['27', '24', '10.5', '28.5'], target: '27', hint: 'Multiply 4.5 \u00d7 6 = (4 \u00d7 6) + (0.5 \u00d7 6) = 24 + 3 = 27.' },
        { id: 'ms_alg_p8', word: 'ms_alg_pct_prop', prompt: '18 out of 24 students completed the lab early. What percent completed it early?', choices: ['75%', '60%', '72%', '80%'], target: '75%', hint: 'Simplify 18/24 by dividing by 6 to get 3/4, which is 75%.' },
      ],
    },
    ms_linear_equations: {
      id: 'ms_linear_equations',
      strand: 'proportions_algebra',
      title: 'Linear Equations & Variables on Both Sides',
      subtitle: 'Apply distributive property, inverse operations, and inequality sign rules to isolate variables.',
      workedExample: 'Keep both sides balanced: distribute first, collect variable terms on one side, undo addition/subtraction, then undo multiplication/division. Reverse the inequality sign when dividing by a negative.',
      items: [
        { id: 'ms_alg_e1', word: 'ms_alg_two_step_1', prompt: 'Solve for x: 3x + 8 = 29', choices: ['x = 7', 'x = 12', 'x = 9', 'x = 6'], target: 'x = 7', hint: 'Subtract 8 from both sides (3x = 21), then divide by 3 (x = 7).' },
        { id: 'ms_alg_e2', word: 'ms_alg_rev_eq', prompt: 'Solve for t: 19 = 2t \u2212 5', choices: ['t = 12', 't = 7', 't = 14', 't = 24'], target: 't = 12', hint: 'Add 5 to both sides: 24 = 2t, then divide by 2: t = 12.' },
        { id: 'ms_alg_e3', word: 'ms_alg_dist_eq', prompt: 'Solve for x: 2(x + 6) = 22', choices: ['x = 5', 'x = 8', 'x = 16', 'x = 4'], target: 'x = 5', hint: 'Divide both sides by 2 (x + 6 = 11), or distribute (2x + 12 = 22); either way x = 5.' },
        { id: 'ms_alg_e4', word: 'ms_alg_div_eq', prompt: 'Solve for y: y/4 + 3 = 9', choices: ['y = 24', 'y = 1.5', 'y = 36', 'y = 12'], target: 'y = 24', hint: 'Subtract 3 from both sides (y/4 = 6), then multiply both sides by 4 (y = 24).' },
        { id: 'ms_alg_e5', word: 'ms_alg_both_1', prompt: 'Solve for x: 6x \u2212 4 = 2x + 12', choices: ['x = 4', 'x = 2', 'x = 8', 'x = 3'], target: 'x = 4', hint: 'Subtract 2x from both sides (4x \u2212 4 = 12), add 4 (4x = 16), divide by 4 (x = 4).' },
        { id: 'ms_alg_e6', word: 'ms_alg_both_2', prompt: 'Solve for n: 4n + 5 = n \u2212 7', choices: ['n = \u22124', 'n = 4', 'n = \u22122', 'n = 12'], target: 'n = \u22124', hint: 'Subtract n (3n + 5 = \u22127), subtract 5 (3n = \u221212), divide by 3 (n = \u22124).' },
        { id: 'ms_alg_e7', word: 'ms_alg_ineq_1', prompt: 'Solve for x: 2x \u2212 3 > 11', choices: ['x > 7', 'x < 7', 'x > 4', 'x \u2265 7'], target: 'x > 7', hint: 'Add 3 to both sides (2x > 14), then divide by positive 2 (x > 7).' },
        { id: 'ms_alg_e8', word: 'ms_alg_ineq_neg', prompt: 'Solve for x: \u22124x \u2264 20', choices: ['x \u2265 \u22125', 'x \u2264 \u22125', 'x \u2265 5', 'x \u2264 5'], target: 'x \u2265 \u22125', hint: 'Dividing both sides by negative 4 flips the inequality sign from \u2264 to \u2265: x \u2265 \u22125.' },
      ],
    },
    ms_geometry_slope_data: {
      id: 'ms_geometry_slope_data',
      strand: 'geometry_data',
      title: 'Linear Slope, Geometry & Data Reasoning',
      subtitle: 'Connect slope, intercepts, angle relationships, volume/surface area, and statistical center and spread.',
      workedExample: 'Slope m = (y\u2082 \u2212 y\u2081) / (x\u2082 \u2212 x\u2081). Supplementary angles add to 180\u00b0. Volume of a rectangular prism is l \u00d7 w \u00d7 h.',
      items: [
        { id: 'ms_geo_p1', word: 'ms_geo_slope_pos', prompt: 'Find the slope of the line through (2, 3) and (6, 11).', choices: ['2', '4', '1/2', '8'], target: '2', hint: 'Rise = 11 \u2212 3 = 8; Run = 6 \u2212 2 = 4; Slope = 8/4 = 2.' },
        { id: 'ms_geo_p2', word: 'ms_geo_slope_neg', prompt: 'Find the slope of the line through (0, 9) and (3, 3).', choices: ['\u22122', '2', '\u22126', '\u22121/2'], target: '\u22122', hint: 'Rise = 3 \u2212 9 = \u22126; Run = 3 \u2212 0 = 3; Slope = \u22126/3 = \u22122.' },
        { id: 'ms_geo_p3', word: 'ms_geo_y_int', prompt: 'In the linear equation y = \u22123x + 12, what is the y-intercept?', choices: ['(0, 12)', '(0, \u22123)', '(12, 0)', '(4, 0)'], target: '(0, 12)', hint: 'In y = mx + b, b is the y-intercept value when x = 0, so (0, 12).' },
        { id: 'ms_geo_p4', word: 'ms_geo_supp_ang', prompt: 'Two angles form a straight line (supplementary). One angle measures 112\u00b0. What is the other angle?', choices: ['68\u00b0', '78\u00b0', '22\u00b0', '112\u00b0'], target: '68\u00b0', hint: 'Supplementary angles sum to 180\u00b0: 180\u00b0 \u2212 112\u00b0 = 68\u00b0.' },
        { id: 'ms_geo_p5', word: 'ms_geo_prism_vol', prompt: 'A storage crate is 6 ft long, 4 ft wide, and 2.5 ft tall. What is its volume?', choices: ['60 ft\u00b3', '24 ft\u00b3', '48 ft\u00b3', '12.5 ft\u00b3'], target: '60 ft\u00b3', hint: 'Multiply l \u00d7 w \u00d7 h: 6 \u00d7 4 = 24, and 24 \u00d7 2.5 = 60 ft\u00b3.' },
        { id: 'ms_geo_p6', word: 'ms_geo_pyth_leg', prompt: 'A right triangle has legs of length 6 cm and 8 cm. What is the length of the hypotenuse?', choices: ['10 cm', '14 cm', '12 cm', '48 cm'], target: '10 cm', hint: 'Use a\u00b2 + b\u00b2 = c\u00b2: 6\u00b2 + 8\u00b2 = 36 + 64 = 100, and \u221a100 = 10 cm.' },
        { id: 'ms_geo_p7', word: 'ms_geo_mean', prompt: 'Find the mean of the five quiz scores: 78, 84, 80, 92, 86.', choices: ['84', '82', '85', '86'], target: '84', hint: 'Sum = 78 + 84 + 80 + 92 + 86 = 420. Divide by 5: 420 \u00f7 5 = 84.' },
        { id: 'ms_geo_p8', word: 'ms_geo_prob', prompt: 'A bag holds 3 red, 5 blue, and 2 green tokens. What is the probability of drawing a blue token at random?', choices: ['1/2 (50%)', '1/3 (33%)', '2/5 (40%)', '3/10 (30%)'], target: '1/2 (50%)', hint: 'There are 3 + 5 + 2 = 10 tokens total. 5 out of 10 simplifies to 1/2 (50%).' },
      ],
    },
    elem_multidigit_fractions_g35: {
      id: 'elem_multidigit_fractions_g35',
      strand: 'rational_ops',
      title: 'Multi-Digit Operations & Fraction Fluency Practice',
      subtitle: 'Focused practice on multi-digit regrouping, partial products, division with remainders, and equivalent fractions.',
      workedExample: 'Break multi-digit multiplication into tens and ones: 24 \u00d7 6 = (20 \u00d7 6) + (4 \u00d7 6) = 120 + 24 = 144.',
      items: [
        { id: 'el_md_1', word: 'el_add_regroup', prompt: 'Compute: 387 + 246', choices: ['633', '523', '623', '533'], target: '633', hint: 'Add hundreds (500), tens (120), and ones (13): 500 + 120 + 13 = 633.' },
        { id: 'el_md_2', word: 'el_sub_zero', prompt: 'Compute: 504 \u2212 168', choices: ['336', '446', '346', '436'], target: '336', hint: 'Count up from 168: +32 reaches 200, +300 reaches 500, +4 reaches 504 -> 32 + 300 + 4 = 336.' },
        { id: 'el_md_3', word: 'el_mul_2x1', prompt: 'Compute: 37 \u00d7 6', choices: ['222', '182', '212', '242'], target: '222', hint: 'Break apart 37: (30 \u00d7 6) + (7 \u00d7 6) = 180 + 42 = 222.' },
        { id: 'el_md_4', word: 'el_mul_2x2', prompt: 'Compute: 24 \u00d7 15', choices: ['360', '260', '340', '290'], target: '360', hint: '(24 \u00d7 10) + (24 \u00d7 5) = 240 + 120 = 360.' },
        { id: 'el_md_5', word: 'el_div_rem', prompt: '29 markers are packed into boxes of 4. How many full boxes and leftover markers?', choices: ['7 boxes, remainder 1', '6 boxes, remainder 5', '7 boxes, remainder 2', '8 boxes, remainder 3'], target: '7 boxes, remainder 1', hint: '7 \u00d7 4 = 28, and 29 \u2212 28 = 1 leftover marker.' },
        { id: 'el_md_6', word: 'el_frac_equiv', prompt: 'Which fraction is equivalent to 2/3?', choices: ['8/12', '4/9', '6/8', '5/6'], target: '8/12', hint: 'Multiply numerator and denominator by 4: (2 \u00d7 4) / (3 \u00d7 4) = 8/12.' },
        { id: 'el_md_7', word: 'el_frac_add', prompt: 'Compute: 3/8 + 4/8', choices: ['7/8', '7/16', '1/8', '6/8'], target: '7/8', hint: 'With matching denominators, add the numerators and keep denominator 8: 7/8.' },
        { id: 'el_md_8', word: 'el_dec_place', prompt: 'Which decimal is larger: 0.45 or 0.5?', choices: ['0.5', '0.45', 'They are equal', 'Cannot compare'], target: '0.5', hint: 'Write 0.5 as 0.50: 50 hundredths is greater than 45 hundredths.' },
      ],
    },
    elem_visual_routines_g35: {
      id: 'elem_visual_routines_g35',
      strand: 'rational_ops',
      title: 'Visual Math Routines Check-In (Division, Fractions & Word Problems)',
      subtitle: 'Applied visual math routines covering equal groups, remainders, fraction comparison, and two-step word problems.',
      workedExample: 'Draw or imagine equal groups, bar models, or fraction strips before choosing an operation. Check whether a remainder means round up (need another container) or keep only full groups.',
      items: [
        { id: 'el_vr_1', word: 'el_vr_fit', prompt: 'A tray holds up to 6 cups. What is the smallest number of trays needed for all 23 cups?', choices: ['4 trays', '3 trays', '5 trays', '17 trays'], target: '4 trays', hint: '3 trays hold 18 cups, leaving 5 cups that still need a 4th tray.' },
        { id: 'el_vr_2', word: 'el_vr_full', prompt: 'A kit needs 6 markers. How many complete kits can you pack from 20 markers?', choices: ['3 complete kits', '4 complete kits', '2 complete kits', '14 complete kits'], target: '3 complete kits', hint: '3 \u00d7 6 = 18 markers used; 2 left over is not enough for a 4th complete kit.' },
        { id: 'el_vr_3', word: 'el_vr_frac_cmp', prompt: 'Which fraction is greater: 3/4 or 5/8?', choices: ['3/4', '5/8', 'They are equal', '1/2'], target: '3/4', hint: 'Convert 3/4 to eighths: 3/4 = 6/8, which is greater than 5/8.' },
        { id: 'el_vr_4', word: 'el_vr_unlike', prompt: 'A recipe uses 1/2 cup of water and 1/4 cup of milk. How much liquid is used in all?', choices: ['3/4 cup', '2/6 cup', '1/3 cup', '2/4 cup'], target: '3/4 cup', hint: '1/2 = 2/4, so 2/4 + 1/4 = 3/4 cup.' },
        { id: 'el_vr_5', word: 'el_vr_dec_pct', prompt: 'A download bar shows 0.65 complete. What percentage is complete?', choices: ['65%', '6.5%', '35%', '650%'], target: '65%', hint: '0.65 is 65 hundredths, which equals 65%.' },
        { id: 'el_vr_6', word: 'el_vr_combine', prompt: 'A teacher shares 16 red tiles and 12 blue tiles equally among 4 groups. How many tiles does each group get?', choices: ['7 tiles', '4 tiles', '28 tiles', '8 tiles'], target: '7 tiles', hint: 'First combine: 16 + 12 = 28 tiles. Then divide equally: 28 \u00f7 4 = 7 tiles.' },
        { id: 'el_vr_7', word: 'el_vr_groups_take', prompt: 'A bakery has 4 trays with 8 muffins per tray and sells 9 muffins. How many muffins remain?', choices: ['23 muffins', '32 muffins', '41 muffins', '21 muffins'], target: '23 muffins', hint: 'Multiply first: 4 \u00d7 8 = 32 muffins. Then subtract sold muffins: 32 \u2212 9 = 23.' },
        { id: 'el_vr_8', word: 'el_vr_missing_start', prompt: 'After getting 5 new books and lending out 3, a shelf holds 16 books. How many books were on the shelf at the start?', choices: ['14 books', '18 books', '24 books', '8 books'], target: '14 books', hint: 'Work backward from 16: undo lending 3 (+3 -> 19), then undo getting 5 (\u22125 -> 14).' },
      ],
    },
  };

  // ---------------------------------------------------------------------------
  // Embedded CSS & Self-Contained Runtime Adapters
  // ---------------------------------------------------------------------------
  var EXTRA_CSS = [
    '.mp-wrap{display:grid;gap:14px}',
    '.mp-note{margin:0;padding:10px 12px;border-radius:10px;border:1.5px solid var(--line);background:var(--soft);font-size:.9rem;line-height:1.45}',
    '.mp-top-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between}',
    '.mp-badge{display:inline-flex;align-items:center;padding:4px 10px;border-radius:999px;border:1.5px solid var(--accent);background:var(--soft);color:var(--ink);font-size:.82rem;font-weight:800}',
    '.mp-stepper{display:flex;flex-wrap:wrap;gap:6px;align-items:center}',
    '.mp-step{display:inline-flex;align-items:center;padding:3px 10px;border-radius:999px;border:1.5px solid var(--line);background:var(--card);color:var(--muted);font-size:.78rem;font-weight:700}',
    '.mp-step.is-active{border-color:var(--accent);background:var(--accent);color:var(--accent-ink);font-weight:800}',
    '.mp-prompt{margin:0;font-size:1.12rem;font-weight:700;line-height:1.5}',
    '.mp-speak-btn{min-height:44px;padding:6px 12px;border-radius:999px;border:1.5px solid var(--accent);background:var(--card);color:var(--ink);font:inherit;font-size:.86rem;font-weight:700;cursor:pointer}',
    '.mp-speak-btn:focus-visible,.mp-choice:focus-visible,.mp-goal-btn:focus-visible,.mp-hint-btn:focus-visible{outline:3px solid var(--focus,var(--accent));outline-offset:2px}',
    '.mp-choices{display:grid;gap:10px}',
    '.mp-choice{display:flex;align-items:flex-start;gap:10px;width:100%;min-height:48px;padding:12px 14px;border:2px solid var(--line);border-radius:12px;background:var(--card);color:var(--ink);font:inherit;text-align:start;cursor:pointer;line-height:1.4}',
    '.mp-choice[aria-pressed="true"]{border-color:var(--accent);background:var(--soft);font-weight:700}',
    '.mp-choice.is-right{border-color:#065f46;background:#ecfdf5;font-weight:700}',
    '.mp-choice.is-tried{opacity:.65;border-style:dashed}',
    '.mp-choice.is-missed{border-color:#991b1b;background:#fef2f2}',
    '.mp-key{flex:none;width:28px;height:28px;border-radius:999px;background:var(--soft);border:1.5px solid var(--accent);display:inline-flex;align-items:center;justify-content:center;font-weight:800;font-size:.86rem}',
    '.mp-hint-box{padding:10px 12px;border-radius:10px;border:1.5px solid var(--accent);background:var(--soft);font-size:.92rem;line-height:1.45}',
    '.mp-hint-btn{min-height:44px;padding:6px 12px;border-radius:10px;border:1.5px solid var(--line);background:var(--card);color:var(--ink);font:inherit;font-size:.88rem;font-weight:700;cursor:pointer;justify-self:start}',
    '.mp-card-grid{display:grid;gap:12px}',
    '.mp-strand-card{padding:14px;border-radius:14px;border:2px solid var(--accent);background:var(--card);display:grid;gap:4px}',
    '.mp-strand-head{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:8px}',
    '.mp-strand-name{margin:0;font-size:1.05rem;font-weight:800}',
    '.mp-strand-track{display:inline-flex;padding:3px 10px;border-radius:999px;background:var(--accent);color:var(--accent-ink);font-size:.86rem;font-weight:800}',
    '.mp-strand-meta{margin:0;font-size:.9rem;color:var(--muted)}',
    '.mp-bar{height:10px;border-radius:999px;background:var(--soft);border:1px solid var(--line);overflow:hidden;margin:4px 0}',
    '.mp-fill{height:100%;background:var(--accent);border-radius:999px}',
    '.mp-bridge-callout{padding:12px 14px;border-radius:12px;border:2px solid #b45309;background:#fffbeb;color:#451a03;display:grid;gap:4px}',
    '.mp-next-box{padding:12px 14px;border-radius:12px;border:1.5px solid var(--accent);background:var(--soft);display:grid;gap:4px;font-size:.92rem;line-height:1.45}',
    '.mp-goal-box{padding:12px 14px;border-radius:12px;border:1.5px solid var(--line);background:var(--card);display:grid;gap:8px}',
    '.mp-goal-row{display:flex;flex-wrap:wrap;gap:8px}',
    '.mp-goal-btn{min-height:44px;padding:6px 12px;border-radius:999px;border:1.5px solid var(--accent);background:var(--card);color:var(--ink);font:inherit;font-size:.86rem;font-weight:700;cursor:pointer}',
    '.mp-goal-btn[aria-pressed="true"]{background:var(--accent);color:var(--accent-ink)}',
    '.mp-copy-status{margin:0;font-size:.86rem;color:var(--muted)}',
    '.mp-actions{display:flex;flex-wrap:wrap;gap:8px;align-items:center}',
    '.mp-actions button{min-height:46px}',
    '@media (forced-colors:active){.mp-strand-card,.mp-bridge-callout,.mp-choice[aria-pressed="true"]{forced-color-adjust:none;border:2px solid Highlight}}',
    '@media print{.mp-actions,.mp-speak-btn{display:none!important}.mp-strand-card,.mp-bridge-callout{break-inside:avoid}}',
  ].join('\n');

  // Self-contained item adapter for the 24-item 3-Strand Math Placement Check.
  // NOTE: Function body is serialized by word_sounds_take_home_loader.js, so all helpers live inside!
  function renderMathPlacementItem(item, ctx) {
    var el = ctx.el;
    var choices = Array.isArray(item.choices) ? item.choices : [];
    var expected = String(item.target || '').trim();
    var letters = 'ABCDEFGH';
    var buttons = [];
    var locked = false;

    function formatMathSpeech(raw) {
      return String(raw || '')
        .replace(/(\d+)\s*\/\s*(\d+)/g, '$1 over $2')
        .replace(/\u2212(\d)/g, 'negative $1')
        .replace(/(^|[\s(=])\u2212/g, '$1negative ')
        .replace(/(^|[\s(=])-(\d)/g, '$1negative $2')
        .replace(/\u2212/g, ' minus ')
        .replace(/\u00d7/g, ' times ')
        .replace(/\u00f7/g, ' divided by ')
        .replace(/\u2264/g, ' is less than or equal to ')
        .replace(/\u2265/g, ' is greater than or equal to ')
        .replace(/\u00b2/g, ' squared')
        .replace(/\u00b3/g, ' cubed')
        .replace(/\u00b0C/g, ' degrees Celsius')
        .replace(/\u00b0/g, ' degrees')
        .replace(/=/g, ' equals ')
        .replace(/\+/g, ' plus ')
        .replace(/\s+/g, ' ')
        .trim();
    }

    function speakLocalOnly(textToSpeak) {
      try {
        var winRef = ctx.root && ctx.root.ownerDocument && ctx.root.ownerDocument.defaultView;
        var synth = winRef && winRef.speechSynthesis;
        var Utt = winRef && winRef.SpeechSynthesisUtterance;
        if (!synth || !Utt || typeof synth.speak !== 'function') return false;
        var voices = typeof synth.getVoices === 'function' ? synth.getVoices() : [];
        var localVoices = (voices || []).filter(function (v) { return v && v.localService === true; });
        var enLocal = localVoices.filter(function (v) { return /^en\b/i.test(String(v.lang || '')); })[0] || localVoices[0] || null;
        if (!enLocal) return false;
        if (typeof synth.cancel === 'function') synth.cancel();
        var u = new Utt(formatMathSpeech(textToSpeak));
        u.voice = enLocal;
        u.lang = enLocal.lang || 'en-US';
        u.rate = 0.94;
        synth.speak(u);
        if (typeof ctx.support === 'function') ctx.support('readaloud');
        return true;
      } catch (_) {
        return false;
      }
    }

    function cancelLocalSpeech() {
      try {
        var winRef = ctx.root && ctx.root.ownerDocument && ctx.root.ownerDocument.defaultView;
        if (winRef && winRef.speechSynthesis && typeof winRef.speechSynthesis.cancel === 'function') {
          winRef.speechSynthesis.cancel();
        }
      } catch (_) {}
    }

    var wrap = el('div', { class: 'mp-wrap', 'data-math-placement-item': item.strand || '' });
    if (item.introNotice) {
      wrap.appendChild(el('p', { class: 'mp-note', text: item.introNotice }));
    }

    var stepSpecs = [
      { id: 'rational_ops', label: '1. Rational & Integers' },
      { id: 'proportions_algebra', label: '2. Proportions & Algebra' },
      { id: 'geometry_data', label: '3. Linear, Geometry & Data' },
    ];
    wrap.appendChild(el('div', { class: 'mp-stepper', 'data-mp-stepper': '1', role: 'group', 'aria-label': '3-strand math check progress' },
      stepSpecs.map(function (st) {
        var isCur = st.id === item.strand;
        var props = { class: 'mp-step' + (isCur ? ' is-active' : ''), text: st.label };
        if (isCur) props['aria-current'] = 'step';
        return el('span', props);
      })
    ));

    var speechStatus = el('span', { class: 'mp-copy-status', role: 'status', 'aria-live': 'polite', text: '' });
    var speakBtn = el('button', {
      type: 'button',
      class: 'mp-speak-btn',
      'data-mp-speak': '1',
      'aria-keyshortcuts': 'R',
      text: 'Read question aloud (R)',
      on: {
        click: function () {
          var ok = speakLocalOnly(item.prompt || '');
          speechStatus.textContent = ok ? 'Reading aloud using an on-device voice.' : 'No on-device voice is available in this browser.';
        },
      },
    });
    wrap.appendChild(el('div', { class: 'mp-top-row' }, [
      el('span', { class: 'mp-badge', text: item.strandLabel || 'Math Practice-Track Finder' }),
      speakBtn,
    ]));

    wrap.appendChild(el('p', { class: 'mp-prompt', text: item.prompt || 'Choose the best answer.' }));
    wrap.appendChild(speechStatus);

    var list = el('div', { class: 'mp-choices', role: 'group', 'aria-label': 'Answer choices' });
    choices.forEach(function (ch, idx) {
      var shortcutL = letters.charAt(idx) || '';
      var btn = el('button', {
        type: 'button',
        class: 'mp-choice',
        'data-mp-choice': String(idx),
        'aria-keyshortcuts': shortcutL ? (shortcutL + ' ' + (idx + 1)) : String(idx + 1),
        title: shortcutL ? ('Shortcut: ' + shortcutL + ' or ' + (idx + 1)) : ('Shortcut: ' + (idx + 1)),
        on: {
          click: function () {
            if (locked || ctx.isDone()) return;
            locked = true;
            cancelLocalSpeech();
            var isRight = String(ch).trim().toLowerCase() === expected.toLowerCase();
            buttons.forEach(function (b, bi) {
              b.disabled = true;
              if (bi === idx) b.setAttribute('aria-pressed', 'true');
            });
            if (ctx.sessionCache) {
              if (!Array.isArray(ctx.sessionCache.mathPlacementScores)) ctx.sessionCache.mathPlacementScores = [];
              ctx.sessionCache.mathPlacementScores.push({
                id: item.id,
                strand: item.strand,
                zone: item.zone,
                correct: isRight,
              });
            }
            ctx.answer(String(ch), isRight, {
              neutral: true,
              correctText: 'Answer recorded. Press Next to continue.',
              missedText: 'Answer recorded. Press Next to continue.',
            });
          },
        },
      }, [
        el('span', { class: 'mp-key', 'aria-hidden': 'true', text: letters.charAt(idx) || String(idx + 1) }),
        el('span', { text: String(ch) }),
      ]);
      buttons.push(btn);
      list.appendChild(btn);
    });
    wrap.appendChild(list);
    ctx.root.appendChild(wrap);

    var doc = wrap.ownerDocument || (typeof document !== 'undefined' ? document : null);
    var winRef = doc && doc.defaultView;
    function onPlacementKey(e) {
      if (locked || e.metaKey || e.altKey || e.ctrlKey || e.repeat) return;
      var tag = e.target && e.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      var k = String(e.key || '');
      var lower = k.toLowerCase();
      if (lower === 'r') {
        e.preventDefault();
        speakBtn.click();
        return;
      }
      var pick = -1;
      if (lower.length === 1 && letters.toLowerCase().indexOf(lower) >= 0) pick = letters.toLowerCase().indexOf(lower);
      else if (/^[1-9]$/.test(k)) pick = Number(k) - 1;
      if (pick >= 0 && pick < buttons.length && !buttons[pick].disabled) {
        e.preventDefault();
        buttons[pick].focus();
        buttons[pick].click();
        return;
      }
      if (k === 'ArrowDown' || k === 'ArrowRight' || k === 'ArrowUp' || k === 'ArrowLeft' || k === 'Home' || k === 'End') {
        var idx = doc ? buttons.indexOf(doc.activeElement) : -1;
        if (idx < 0) return;
        var next = k === 'Home' ? 0 : (k === 'End' ? buttons.length - 1 : ((idx + (k === 'ArrowDown' || k === 'ArrowRight' ? 1 : -1) + buttons.length) % buttons.length));
        if (buttons[next] && !buttons[next].disabled) {
          e.preventDefault();
          buttons[next].focus();
        }
      }
    }
    if (doc && typeof doc.addEventListener === 'function') doc.addEventListener('keydown', onPlacementKey);
    if (winRef && typeof winRef.addEventListener === 'function') winRef.addEventListener('pagehide', cancelLocalSpeech);
    function cleanupKey() {
      cancelLocalSpeech();
      if (doc && typeof doc.removeEventListener === 'function') doc.removeEventListener('keydown', onPlacementKey);
      if (winRef && typeof winRef.removeEventListener === 'function') winRef.removeEventListener('pagehide', cancelLocalSpeech);
    }

    return {
      stop: function (lock) { cleanupKey(); if (lock !== false) { locked = true; buttons.forEach(function (b) { b.disabled = true; }); } },
      reveal: function () { cleanupKey(); locked = true; buttons.forEach(function (b) { b.disabled = true; }); },
    };
  }

  // Self-contained summary adapter for the 3-Strand Math Placement Check.
  function renderMathPlacementSummary(item, ctx) {
    var el = ctx.el;
    var rows = (ctx.sessionCache && Array.isArray(ctx.sessionCache.mathPlacementScores)) ? ctx.sessionCache.mathPlacementScores : [];
    var trackInfo = {
      bridge: { label: 'Bridge', full: 'Foundational Bridge Track', tip: 'Rebuild core integer signs, fraction equivalence, and one-step equation moves with worked examples.' },
      builder: { label: 'Builder', full: 'Core Builder Track', tip: 'Practice rational operations, percents, unit rates, two-step equations, slope, and geometry applications.' },
      stretch: { label: 'Stretch', full: 'Stretch & Mastery Track', tip: 'Move into multi-step rational applications, variables on both sides, linear inequalities, and data spread.' },
    };
    var strandSpecs = [
      { id: 'rational_ops', name: 'Strand 1 \u00b7 Rational Numbers & Integer Operations' },
      { id: 'proportions_algebra', name: 'Strand 2 \u00b7 Proportional Reasoning, Expressions & Equations' },
      { id: 'geometry_data', name: 'Strand 3 \u00b7 Linear Relationships, Geometry & Data Reasoning' },
    ];
    var recommendBridge = false;
    var bridgeStrandNames = [];
    var summaryTokens = [];

    var wrap = el('div', { class: 'mp-wrap', 'data-math-placement-summary': '' });
    wrap.appendChild(el('p', { class: 'mp-prompt', text: 'Your Per-Strand Math Practice Profile' }));
    wrap.appendChild(el('p', {
      class: 'mp-note',
      text: 'Informal math practice-track finder only \u2014 not a standardized test. Each strand places independently so you can start right where practice helps most.',
    }));

    var grid = el('div', { class: 'mp-card-grid' });
    var plainLines = ['3-Strand Math Practice-Track Summary (Informal, Not Standardized)'];
    strandSpecs.forEach(function (sp) {
      var mine = rows.filter(function (r) { return r && r.strand === sp.id; });
      var total = mine.length || 8;
      var correct = mine.filter(function (r) { return !!r.correct; }).length;
      var pct = Math.round((100 * correct) / total);
      var z1 = mine.filter(function (r) { return Number(r.zone) === 1; });
      var z1Pct = z1.length ? Math.round((100 * z1.filter(function (r) { return !!r.correct; }).length) / z1.length) : pct;
      var z3 = mine.filter(function (r) { return Number(r.zone) === 3; });
      var z3Pct = z3.length ? Math.round((100 * z3.filter(function (r) { return !!r.correct; }).length) / z3.length) : pct;
      var tr = (pct < 60 || z1Pct < 60) ? 'bridge' : ((pct >= 80 && z3Pct >= 50) ? 'stretch' : 'builder');
      if (z1.length > 0 && z1Pct < 60) {
        recommendBridge = true;
        bridgeStrandNames.push(sp.name);
      }
      summaryTokens.push(sp.id + ':' + tr + ':' + correct + '/' + total);
      var info = trackInfo[tr];
      plainLines.push('- ' + sp.name + ': ' + info.full + ' (' + correct + '/' + total + ', ' + pct + '%)');

      var fill = el('div', { class: 'mp-fill' });
      fill.style.width = Math.max(0, Math.min(100, pct)) + '%';
      var bar = el('div', {
        class: 'mp-bar',
        role: 'progressbar',
        'aria-valuemin': '0',
        'aria-valuemax': '100',
        'aria-valuenow': String(pct),
        'aria-label': sp.name + ' score ' + pct + ' percent',
      }, [fill]);

      grid.appendChild(el('div', { class: 'mp-strand-card', 'data-math-strand-result': sp.id, 'data-math-strand-track': tr }, [
        el('div', { class: 'mp-strand-head' }, [
          el('h3', { class: 'mp-strand-name', text: sp.name }),
          el('span', { class: 'mp-strand-track', text: info.label + ' Track' }),
        ]),
        bar,
        el('p', { class: 'mp-strand-meta', text: 'Items right: ' + correct + ' of ' + total + ' (' + pct + '%) \u00b7 Suggested track: ' + info.full }),
        el('p', { class: 'mp-strand-meta', text: info.tip }),
      ]));
    });
    wrap.appendChild(grid);

    if (recommendBridge) {
      plainLines.push('Foundational Bridge Note: Zone 1 was below 60% in ' + bridgeStrandNames.join(', ') + ' \u2014 start with foundational Math Checks (packets-check.html), Math Fact Practice (packets-math-practice.html), or Visual Math Lessons (packets-math-routines.html).');
      wrap.appendChild(el('div', { class: 'mp-bridge-callout', 'data-foundational-bridge': '1', role: 'status' }, [
        el('strong', { text: 'Foundational Math Bridge Recommended' }),
        el('span', { text: 'Because foundational Zone 1 items were tricky today, pair your track with quick Visual Math Lessons (packets-math-routines.html), Math Fact Practice (packets-math-practice.html), or a short foundational Math Check (packets-check.html) to lock in core number operations with zero grade labels.' }),
      ]));
    }

    var chosenGoal = '';
    var goalOptions = [
      'Master signed integers, fractions, and percents',
      'Solve multi-step equations and proportions accurately',
      'Connect slope, geometry formulas, and data spread',
    ];
    var goalNote = el('p', { class: 'mp-strand-meta', 'data-math-goal-chosen': '1', text: 'Optional: pick one focus goal above to include on your printed or copied Track Card.' });
    var goalBtns = [];
    var goalRow = el('div', { class: 'mp-goal-row', role: 'group', 'aria-label': 'Pick a monthly math focus goal' },
      goalOptions.map(function (gText, gi) {
        var gb = el('button', {
          type: 'button',
          class: 'mp-goal-btn',
          'data-math-goal-opt': String(gi),
          'aria-pressed': 'false',
          text: gText,
          on: {
            click: function () {
              chosenGoal = chosenGoal === gText ? '' : gText;
              goalBtns.forEach(function (bEl, bi) {
                bEl.setAttribute('aria-pressed', goalOptions[bi] === chosenGoal ? 'true' : 'false');
              });
              goalNote.textContent = chosenGoal
                ? ('Selected monthly focus goal: ' + chosenGoal)
                : 'Optional: pick one focus goal above to include on your printed or copied Track Card.';
            },
          },
        });
        goalBtns.push(gb);
        return gb;
      })
    );
    wrap.appendChild(el('div', { class: 'mp-goal-box', 'data-math-goal-picker': '1' }, [
      el('strong', { text: 'My Monthly Math Focus (Optional)' }),
      goalRow,
      goalNote,
    ]));

    wrap.appendChild(el('div', { class: 'mp-next-box', 'data-math-next-steps': '1' }, [
      el('strong', { text: 'How to start your weekly math practice' }),
      el('span', { text: '1. Click Finish below, then download your results CSV or JSON file.  2. Drop your file on My Progress (packets-my-progress.html) to view your Reading & Math growth dashboard and 1-page Math Study Plan.  3. Download matching practice sets or unit playlists in the Starter Pack Library (packets-packs.html).' }),
    ]));

    var copyStatus = el('p', { class: 'mp-copy-status', role: 'status', 'aria-live': 'polite', text: '' });
    var copyBtn = el('button', {
      type: 'button',
      'data-math-placement-copy': '1',
      text: 'Copy Track Summary',
      on: {
        click: function () {
          var copyText = plainLines.concat(chosenGoal ? ['Personal Monthly Focus Goal: ' + chosenGoal] : []).join('\n');
          var winRef = ctx.root && ctx.root.ownerDocument && ctx.root.ownerDocument.defaultView;
          var done = function () { copyStatus.textContent = 'Copied 3-strand math track summary.'; };
          try {
            if (winRef && winRef.navigator) {
              winRef.navigator.clipboard.writeText(copyText).then(done, function () { copyStatus.textContent = copyText; });
            } else {
              copyStatus.textContent = copyText;
            }
          } catch (_) {
            copyStatus.textContent = copyText;
          }
        },
      },
    });

    var locked = false;
    var doneBtn = el('button', {
      type: 'button',
      class: 'primary',
      'data-mp-finish': '',
      text: 'Finish & unlock Save my work',
      on: {
        click: function () {
          if (locked || ctx.isDone()) return;
          locked = true;
          doneBtn.disabled = true;
          ctx.practice(summaryTokens.join(';'), 'Per-strand math placement summary saved. Download your results CSV on the next screen.', { advance: true });
        },
      },
    });
    var printBtn = el('button', {
      type: 'button',
      text: 'Print my track card',
      on: {
        click: function () {
          try {
            if (ctx.root.ownerDocument && ctx.root.ownerDocument.defaultView && typeof ctx.root.ownerDocument.defaultView.print === 'function') {
              ctx.root.ownerDocument.defaultView.print();
            }
          } catch (_) {}
        },
      },
    });
    wrap.appendChild(el('div', { class: 'mp-actions' }, [doneBtn, copyBtn, printBtn]));
    wrap.appendChild(copyStatus);
    ctx.root.appendChild(wrap);

    return {
      stop: function (lock) { if (lock !== false) { locked = true; doneBtn.disabled = true; } },
      reveal: function () { locked = true; doneBtn.disabled = true; },
    };
  }

  // Self-contained practice item adapter for secondary & upper-elementary non-manipulative Math Starter Packs & Playlists.
  function renderMathPracticeItem(item, ctx) {
    var el = ctx.el;
    var choices = Array.isArray(item.choices) ? item.choices : [];
    var expected = String(item.target || '').trim();
    var letters = 'ABCDEFGH';
    var buttons = [];
    var tried = Object.create(null);
    var locked = false;
    var hintShown = false;

    function formatMathSpeech(raw) {
      return String(raw || '')
        .replace(/(\d+)\s*\/\s*(\d+)/g, '$1 over $2')
        .replace(/\u2212(\d)/g, 'negative $1')
        .replace(/\u2212/g, ' minus ')
        .replace(/\u00d7/g, ' times ')
        .replace(/\u00f7/g, ' divided by ')
        .replace(/\u2264/g, ' is less than or equal to ')
        .replace(/\u2265/g, ' is greater than or equal to ')
        .replace(/\u00b2/g, ' squared')
        .replace(/\u00b3/g, ' cubed')
        .replace(/=/g, ' equals ')
        .replace(/\+/g, ' plus ')
        .replace(/\s+/g, ' ')
        .trim();
    }

    function speakLocalOnly(textToSpeak) {
      try {
        var winRef = ctx.root && ctx.root.ownerDocument && ctx.root.ownerDocument.defaultView;
        var synth = winRef && winRef.speechSynthesis;
        var Utt = winRef && winRef.SpeechSynthesisUtterance;
        if (!synth || !Utt || typeof synth.speak !== 'function') return false;
        var voices = typeof synth.getVoices === 'function' ? synth.getVoices() : [];
        var localVoices = (voices || []).filter(function (v) { return v && v.localService === true; });
        var enLocal = localVoices.filter(function (v) { return /^en\b/i.test(String(v.lang || '')); })[0] || localVoices[0] || null;
        if (!enLocal) return false;
        if (typeof synth.cancel === 'function') synth.cancel();
        var u = new Utt(formatMathSpeech(textToSpeak));
        u.voice = enLocal;
        u.lang = enLocal.lang || 'en-US';
        u.rate = 0.94;
        synth.speak(u);
        if (typeof ctx.support === 'function') ctx.support('readaloud');
        return true;
      } catch (_) {
        return false;
      }
    }

    var wrap = el('div', { class: 'mp-wrap', 'data-math-practice-item': item.id || '' });
    if (item.workedExample) {
      wrap.appendChild(el('p', { class: 'mp-note', text: 'Strategy note: ' + item.workedExample }));
    }

    var speechStatus = el('span', { class: 'mp-copy-status', role: 'status', 'aria-live': 'polite', text: '' });
    var speakBtn = el('button', {
      type: 'button',
      class: 'mp-speak-btn',
      'data-mp-speak': '1',
      text: 'Read aloud',
      on: {
        click: function () {
          var ok = speakLocalOnly(item.prompt || '');
          speechStatus.textContent = ok ? 'Reading aloud using an on-device voice.' : 'No on-device voice is available in this browser.';
        },
      },
    });
    wrap.appendChild(el('div', { class: 'mp-top-row' }, [
      el('span', { class: 'mp-badge', text: item.moduleTitle || 'Math Strategy Practice' }),
      speakBtn,
    ]));
    wrap.appendChild(el('p', { class: 'mp-prompt', text: item.prompt || 'Solve the problem.' }));
    wrap.appendChild(speechStatus);

    var hintBox = null;
    if (item.hint) {
      hintBox = el('p', { class: 'mp-hint-box', text: 'Step hint: ' + item.hint });
      hintBox.hidden = true;
      var hintBtn = el('button', {
        type: 'button',
        class: 'mp-hint-btn',
        'data-mp-hint': '1',
        text: 'Show step hint',
        on: {
          click: function () {
            hintBox.hidden = !hintBox.hidden;
            hintBtn.textContent = hintBox.hidden ? 'Show step hint' : 'Hide step hint';
            if (!hintBox.hidden && !hintShown) {
              hintShown = true;
              if (typeof ctx.support === 'function') ctx.support('math_hint');
            }
          },
        },
      });
      wrap.appendChild(hintBtn);
      wrap.appendChild(hintBox);
    }

    var list = el('div', { class: 'mp-choices', role: 'group', 'aria-label': 'Answer choices' });
    choices.forEach(function (ch, idx) {
      var btn = el('button', {
        type: 'button',
        class: 'mp-choice',
        'data-mp-choice': String(idx),
        on: {
          click: function () {
            if (locked || ctx.isDone() || tried[idx]) return;
            var isRight = String(ch).trim().toLowerCase() === expected.toLowerCase();
            var outcome = ctx.answer(String(ch), isRight, {
              correctText: 'Correct. Nice work.',
              retryText: item.hint ? ('Not quite. Hint: ' + item.hint) : 'Not quite. Check each step and try again.',
              missedText: 'The correct answer is ' + expected + '.',
            });
            if (outcome === 'correct' || outcome === 'recorded') {
              locked = true;
              buttons.forEach(function (b, bi) {
                b.disabled = true;
                if (bi === idx) { b.className = 'mp-choice is-right'; b.setAttribute('aria-pressed', 'true'); }
              });
            } else if (outcome === 'retry') {
              tried[idx] = true;
              btn.className = 'mp-choice is-tried';
              btn.setAttribute('aria-disabled', 'true');
              if (hintBox) hintBox.hidden = false;
            } else if (outcome === 'missed') {
              locked = true;
              if (hintBox) hintBox.hidden = false;
              buttons.forEach(function (b, bi) {
                b.disabled = true;
                if (String(choices[bi] || '').trim().toLowerCase() === expected.toLowerCase()) b.className = 'mp-choice is-right';
                else if (bi === idx) b.className = 'mp-choice is-missed';
              });
            }
          },
        },
      }, [
        el('span', { class: 'mp-key', 'aria-hidden': 'true', text: letters.charAt(idx) || String(idx + 1) }),
        el('span', { text: String(ch) }),
      ]);
      buttons.push(btn);
      list.appendChild(btn);
    });
    wrap.appendChild(list);
    ctx.root.appendChild(wrap);

    var lockUi = function () {
      locked = true;
      buttons.forEach(function (b) { b.disabled = true; });
    };
    return {
      stop: function (lock) { if (lock !== false) lockUi(); },
      reveal: function () {
        lockUi();
        buttons.forEach(function (b, bi) {
          if (String(choices[bi] || '').trim().toLowerCase() === expected.toLowerCase()) b.className = 'mp-choice is-right';
        });
      },
    };
  }

  var ADAPTERS = {
    math_placement_item: {
      title: 'Math Practice-Track Check',
      labels: { math_placement_item_title: 'Math Practice-Track Finder' },
      render: renderMathPlacementItem,
    },
    math_placement_summary: {
      title: 'Per-Strand Math Track Card',
      labels: { math_placement_summary_title: 'Your Math Practice Track Card' },
      render: renderMathPlacementSummary,
    },
    math_visual_practice: {
      title: 'Math Strategy Practice',
      labels: { math_visual_practice_title: 'Math Strategy Practice' },
      render: renderMathPracticeItem,
    },
    math_visual_routine: {
      title: 'Visual Math Lesson Routine',
      labels: { math_visual_routine_title: 'Visual Math Lesson Routine' },
      render: renderMathPracticeItem,
    },
  };

  function buildLesson(options) {
    var opts = options && typeof options === 'object' ? options : {};
    var items = PLACEMENT_ITEMS.map(function (it, idx) {
      var prefix = STRAND_META[it.strand] ? STRAND_META[it.strand].prefix : 'ms_rat_';
      return Object.assign({}, it, {
        choices: arrangeChoices(it),
        word: prefix + 'z' + it.zone,
        maxAttempts: 1,
        introNotice: idx === 0
          ? 'Informal Math Practice-Track Finder (about 10\u201312 minutes, not a standardized test). Answer each question once to see your independent starting track across Rational & Integer Operations, Proportions & Algebra, and Linear, Geometry & Data.'
          : undefined,
      });
    });
    var title = str(opts.title, 80) || '3-Strand Math Practice-Track Check';
    var lesson = {
      schema: 'alloflow-take-home-lesson/v2',
      lessonId: 'hs-math-placement-v1',
      revision: 'm' + fnv1a(title + ':' + items.length),
      title: title,
      mode: 'practice',
      measure: MEASURE,
      learner: str(opts.learner || opts.codeName || '', 40) || undefined,
      blocks: [
        { activity: 'math_placement_item', title: '3-Strand Math Practice-Track Check', items: items },
        { activity: 'math_placement_summary', title: 'Per-Strand Math Track Card', items: [{ id: 'ms_pl_summary', word: MEASURE }] },
      ],
      meta: {
        kind: 'hs_math_placement',
        version: VERSION,
        measure: MEASURE,
      },
    };
    if (!lesson.learner) delete lesson.learner;
    return lesson;
  }

  function withSpeechManifest(html) {
    if (typeof html !== 'string' || html.indexOf('speechSynthesis') < 0) return html;
    var tag = '<script type="application/json" id="packet-manifest">';
    var start = html.indexOf(tag);
    if (start < 0) return html;
    var bodyStart = start + tag.length;
    var end = html.indexOf('</script>', bodyStart);
    if (end < 0) return html;
    try {
      var obj = JSON.parse(html.slice(bodyStart, end), function (k, v) {
        return k === '__proto__' || k === 'constructor' || k === 'prototype' ? undefined : v;
      });
      if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return html;
      if (!obj.speech) {
        obj.speech = {
          engine: 'speechSynthesis',
          localOnly: true,
          when: 'only when the learner presses Read aloud',
        };
      }
      var json = JSON.stringify(obj)
        .replace(/</g, '\\u003c')
        .replace(/>/g, '\\u003e')
        .replace(/&/g, '\\u0026')
        .replace(/\u2028/g, '\\u2028')
        .replace(/\u2029/g, '\\u2029');
      return html.slice(0, bodyStart) + json + html.slice(end);
    } catch (_) {
      return html;
    }
  }

  function buildHtml(options) {
    var opts = options && typeof options === 'object' ? options : {};
    var loader = getLoader(opts);
    if (!loader || typeof loader.buildHtml !== 'function') {
      throw new Error('AlloWordSoundsTakeHome.buildHtml is required.');
    }
    var lesson = opts.lesson || buildLesson(opts);
    var sb = opts.stationBilingual || (root && root.AlloPacketStationBilingual) || null;
    var html = withSpeechManifest(loader.buildHtml(lesson, {
      extraAdapters: {
        math_placement_item: ADAPTERS.math_placement_item,
        math_placement_summary: ADAPTERS.math_placement_summary,
      },
      extraCss: EXTRA_CSS,
      homeLanguages: opts.homeLanguages,
      stationBilingual: sb,
      stationMode: !!opts.stationMode,
      qrPublicKey: opts.qrPublicKey || '',
      qrCrypto: opts.qrCrypto || (root && root.AlloPacketQrCrypto) || undefined,
      builderMeta: Object.assign({}, lesson.meta),
      credits: ['AlloFlow Packets 3-Strand Informal Math Placement Check (Zero AI, Offline)'],
    }));
    var name = slug(lesson.title, 44) + (lesson.learner ? '__' + slug(lesson.learner, 24) : '') + '.html';
    return {
      html: html,
      lesson: lesson,
      name: name,
      fileName: name,
      itemCount: PLACEMENT_ITEMS.length + 1,
    };
  }

  function practiceModuleById(id) {
    var key = String(id || '').trim();
    return Object.prototype.hasOwnProperty.call(PRACTICE_MODULES, key) ? PRACTICE_MODULES[key] : null;
  }

  function buildPracticeLesson(options) {
    var opts = options && typeof options === 'object' ? options : {};
    var mod = practiceModuleById(opts.moduleId || 'ms_integers_order_ops') || PRACTICE_MODULES.ms_integers_order_ops;
    var maxN = opts.maxItems > 0 ? Math.min(mod.items.length, Math.floor(Number(opts.maxItems))) : mod.items.length;
    var items = mod.items.slice(0, maxN).map(function (it, idx) {
      return Object.assign({}, it, {
        choices: arrangeChoices(it),
        moduleTitle: str(opts.title || mod.title, 80),
        workedExample: idx === 0 ? mod.workedExample : undefined,
      });
    });
    var title = str(opts.title || mod.title, 80);
    var actId = opts.activity === 'math_visual_routine' ? 'math_visual_routine' : PRACTICE_ACTIVITY_ID;
    var lesson = {
      schema: 'alloflow-take-home-lesson/v2',
      lessonId: 'math-practice-' + slug(mod.id, 30),
      revision: 'mp' + fnv1a(title + ':' + items.length + ':' + actId),
      title: title,
      mode: 'practice',
      form: 'secondary-math-practice',
      learner: str(opts.learner || opts.codeName || '', 40) || undefined,
      blocks: [
        { activity: actId, title: title, items: items },
      ],
      meta: {
        kind: 'secondary_math_practice',
        moduleId: mod.id,
        strand: mod.strand,
        version: VERSION,
      },
    };
    if (!lesson.learner) delete lesson.learner;
    return lesson;
  }

  function buildPracticeHtml(options) {
    var opts = options && typeof options === 'object' ? options : {};
    var loader = getLoader(opts);
    if (!loader || typeof loader.buildHtml !== 'function') {
      throw new Error('AlloWordSoundsTakeHome.buildHtml is required.');
    }
    var lesson = opts.lesson || buildPracticeLesson(opts);
    var sb = opts.stationBilingual || (root && root.AlloPacketStationBilingual) || null;
    var actId = (lesson.blocks && lesson.blocks[0] && lesson.blocks[0].activity) || PRACTICE_ACTIVITY_ID;
    var extraAdapters = {};
    extraAdapters[actId] = ADAPTERS[actId] || ADAPTERS.math_visual_practice;
    var html = withSpeechManifest(loader.buildHtml(lesson, {
      extraAdapters: extraAdapters,
      extraCss: EXTRA_CSS,
      homeLanguages: opts.homeLanguages,
      bilingualGlossary: opts.bilingualGlossary,
      stationBilingual: sb,
      stationMode: !!opts.stationMode,
      qrPublicKey: opts.qrPublicKey || '',
      qrCrypto: opts.qrCrypto || (root && root.AlloPacketQrCrypto) || undefined,
      builderMeta: Object.assign({}, lesson.meta),
      credits: ['AlloFlow Packets Offline Math Strategy Practice (Zero AI, Offline)'],
    }));
    var name = slug(lesson.title, 44) + (lesson.learner ? '__' + slug(lesson.learner, 24) : '') + '.html';
    return {
      html: html,
      lesson: lesson,
      name: name,
      fileName: name,
      itemCount: lesson.blocks[0].items.length,
    };
  }

  var api = {
    version: VERSION,
    ACTIVITY_IDS: ACTIVITY_IDS,
    PRACTICE_ACTIVITY_ID: PRACTICE_ACTIVITY_ID,
    MEASURE: MEASURE,
    STRAND_META: STRAND_META,
    TRACKS: TRACKS,
    PLACEMENT_ITEMS: PLACEMENT_ITEMS,
    PRACTICE_MODULES: PRACTICE_MODULES,
    ADAPTERS: ADAPTERS,
    EXTRA_CSS: EXTRA_CSS,
    arrangeChoices: arrangeChoices,
    computePlacement: computePlacement,
    practiceModuleById: practiceModuleById,
    buildLesson: buildLesson,
    buildHtml: buildHtml,
    buildPracticeLesson: buildPracticeLesson,
    buildPracticeHtml: buildPracticeHtml,
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root && (typeof root === 'object' || typeof root === 'function')) root.AlloPacketMathPlacement = api;
})((typeof window === 'object' && window !== null) ? window
  : ((typeof globalThis === 'object' && globalThis !== null) ? globalThis
    : ((typeof self === 'object' && self !== null) ? self : null)));
