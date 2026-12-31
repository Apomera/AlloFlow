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
    if (opts && opts.loader && typeof opts.loader.buildHtml === 'function') return opts.loader;
    if (root && root.AlloWordSoundsTakeHome && typeof root.AlloWordSoundsTakeHome.buildHtml === 'function') return root.AlloWordSoundsTakeHome;
    if (typeof globalThis !== 'undefined' && globalThis.AlloWordSoundsTakeHome && typeof globalThis.AlloWordSoundsTakeHome.buildHtml === 'function') return globalThis.AlloWordSoundsTakeHome;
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

  // Exact precision next-step routing: maps every placement item skill to its exact
  // Secondary Math unit (packets-math-secondary.html#strand=...&unit=...) and 50-skill
  // Math Intervention Studio focus (packets-math-studio.html#from=placement&skill=...).
  var SKILL_ROUTING = {
    signed_integer_add: { strand: 'rational', unit: 'ms_rat_u1', unitTitle: 'Signed Integer Sums & Differences on an Open Number Line', studioSkill: 'signedOps', studioTitle: 'Signed integer operations on the number line' },
    signed_integer_sub: { strand: 'rational', unit: 'ms_rat_u1', unitTitle: 'Signed Integer Sums & Differences on an Open Number Line', studioSkill: 'signedOps', studioTitle: 'Signed integer operations on the number line' },
    fraction_decimal_equiv: { strand: 'rational', unit: 'ms_rat_u3', unitTitle: 'Fraction, Decimal & Percent Equivalence Table', studioSkill: 'equivalent', studioTitle: 'Make equivalent fractions' },
    fraction_unlike_sub: { strand: 'rational', unit: 'ms_rat_u4', unitTitle: 'Adding & Subtracting Unlike & Mixed Rational Numbers', studioSkill: 'equivalentScale', studioTitle: 'Equivalent fractions (\u00d73, \u00d74 & simplify)' },
    order_of_operations: { strand: 'rational', unit: 'ms_rat_u6', unitTitle: 'Step-by-Step Order of Operations Evaluator', studioSkill: 'splitTimes', studioTitle: 'Multiply by tens and ones (area model)' },
    benchmark_percent: { strand: 'rational', unit: 'ms_rat_u7', unitTitle: 'Benchmark Percents & Percent of a Number', studioSkill: 'tenths', studioTitle: 'Connect tenths to percent' },
    signed_rational_div: { strand: 'rational', unit: 'ms_rat_u5', unitTitle: 'Multiplying & Dividing Signed Fractions & Decimals', studioSkill: 'fractionOps', studioTitle: 'Multiply & divide fractions' },
    percent_multi_step: { strand: 'rational', unit: 'ms_rat_u8', unitTitle: 'Multi-Step Discounts, Sales Tax & Percent Change', studioSkill: 'decimalSubtract', studioTitle: 'Subtract decimals (tenths & hundredths)' },
    unit_rate: { strand: 'algebra', unit: 'ms_alg_u1', unitTitle: 'Unit Rates & Interactive Ratio Table / Double Number Line', studioSkill: 'ratioRate', studioTitle: 'Ratios & unit rates' },
    one_step_equation: { strand: 'algebra', unit: 'ms_alg_u5', unitTitle: 'Line-by-Line 1- & 2-Step Equation Solver', studioSkill: 'linearEq', studioTitle: '1-step & 2-step linear equations' },
    evaluate_expression: { strand: 'algebra', unit: 'ms_alg_u3', unitTitle: 'Evaluating Expressions & Combining Like Terms', studioSkill: 'box', studioTitle: 'Solve for a missing part' },
    distributive_combine: { strand: 'algebra', unit: 'ms_alg_u4', unitTitle: 'Distributive Property with Interactive Area-Model Box', studioSkill: 'splitTimes', studioTitle: 'Multiply by tens and ones (area model)' },
    two_step_equation: { strand: 'algebra', unit: 'ms_alg_u5', unitTitle: 'Line-by-Line 1- & 2-Step Equation Solver', studioSkill: 'linearEq', studioTitle: '1-step & 2-step linear equations' },
    proportion_scale: { strand: 'algebra', unit: 'ms_alg_u2', unitTitle: 'Proportional Graphs & Constant of Proportionality (k = y/x)', studioSkill: 'ratioRate', studioTitle: 'Ratios & unit rates' },
    variables_both_sides: { strand: 'algebra', unit: 'ms_alg_u6', unitTitle: 'Variables on Both Sides & Distributive Equations', studioSkill: 'linearEq', studioTitle: '1-step & 2-step linear equations' },
    linear_inequality: { strand: 'algebra', unit: 'ms_alg_u7', unitTitle: 'Linear Inequalities with Open/Closed Ray Plotter', studioSkill: 'signedOps', studioTitle: 'Signed integer operations on the number line' },
    coordinate_distance: { strand: 'geometry', unit: 'ms_geo_u1', unitTitle: 'Coordinate Plane Plotting & Grid Distance', studioSkill: 'line', studioTitle: 'Count on a number line' },
    triangle_area: { strand: 'geometry', unit: 'ms_geo_u5', unitTitle: 'Composite 2D Area, Perimeter & Circles', studioSkill: 'areaTwoDigit', studioTitle: '2-digit \u00d7 2-digit area-model multiplication' },
    median_data: { strand: 'geometry', unit: 'ms_geo_u8', unitTitle: 'Interactive Dot-Plot & Box-Plot (Mean, Median, IQR & Outliers)', studioSkill: 'line', studioTitle: 'Count on a number line' },
    triangle_angles: { strand: 'geometry', unit: 'ms_geo_u4', unitTitle: 'Angle Relationships (Complementary, Supplementary & Triangles)', studioSkill: 'story', studioTitle: 'Find the change' },
    surface_area_prism: { strand: 'geometry', unit: 'ms_geo_u6', unitTitle: '3D Prism & Cylinder Volume and Surface Area', studioSkill: 'areaTwoDigit', studioTitle: '2-digit \u00d7 2-digit area-model multiplication' },
    slope_two_points: { strand: 'geometry', unit: 'ms_geo_u2', unitTitle: 'Interactive Rise/Run Slope Triangle (m = \u0394y/\u0394x)', studioSkill: 'ratioRate', studioTitle: 'Ratios & unit rates' },
    linear_equation_model: { strand: 'geometry', unit: 'ms_geo_u3', unitTitle: 'Slope-Intercept (y = mx + b) Table, Graph & Equation', studioSkill: 'linearEq', studioTitle: '1-step & 2-step linear equations' },
    iqr_data_spread: { strand: 'geometry', unit: 'ms_geo_u8', unitTitle: 'Interactive Dot-Plot & Box-Plot (Mean, Median, IQR & Outliers)', studioSkill: 'line', studioTitle: 'Count on a number line' },
    exponents_sci: { strand: 'rational', unit: 'ms_rat_u9', unitTitle: 'Exponents & Scientific Notation (HS 9\u201312)', studioSkill: 'splitTimes', studioTitle: 'Multiply by tens and ones (area model)' },
    radicals_exp: { strand: 'rational', unit: 'ms_rat_u10', unitTitle: 'Radicals & Rational Exponents (HS 9\u201312)', studioSkill: 'areaTwoDigit', studioTitle: '2-digit \u00d7 2-digit area-model multiplication' },
    systems_linear: { strand: 'algebra', unit: 'ms_alg_u9', unitTitle: 'Systems of Linear Equations (HS 9\u201312)', studioSkill: 'linearEq', studioTitle: '1-step & 2-step linear equations' },
    quadratics_fn: { strand: 'algebra', unit: 'ms_alg_u10', unitTitle: 'Quadratics, Factoring & Function Notation f(x) (HS 9\u201312)', studioSkill: 'areaTwoDigit', studioTitle: '2-digit \u00d7 2-digit area-model multiplication' },
    similarity_trig: { strand: 'geometry', unit: 'ms_geo_u9', unitTitle: 'Similarity & Right-Triangle Trigonometry (HS 9\u201312)', studioSkill: 'ratioRate', studioTitle: 'Ratios & unit rates' },
    circles_vol_twoway: { strand: 'geometry', unit: 'ms_geo_u10', unitTitle: 'Circles, 3D Volume & Two-Way / Spread Data (HS 9\u201312)', studioSkill: 'areaTwoDigit', studioTitle: '2-digit \u00d7 2-digit area-model multiplication' },
  };

  var STRAND_TRACK_ROUTING = {
    rational_ops: {
      bridge: SKILL_ROUTING.signed_integer_add,
      builder: SKILL_ROUTING.fraction_unlike_sub,
      stretch: SKILL_ROUTING.percent_multi_step,
    },
    proportions_algebra: {
      bridge: SKILL_ROUTING.unit_rate,
      builder: SKILL_ROUTING.two_step_equation,
      stretch: SKILL_ROUTING.linear_inequality,
    },
    geometry_data: {
      bridge: SKILL_ROUTING.coordinate_distance,
      builder: SKILL_ROUTING.slope_two_points,
      stretch: SKILL_ROUTING.iqr_data_spread,
    },
  };

  var CAPSTONE_ROUTING = {
    rational_ops: {
      strand: 'rational',
      unit: 'ms_rat_u11',
      unitTitle: 'Exponentials, Logarithms & Growth/Decay (Alg 2 / PreCalc Capstone)',
      studioSkill: 'exponents_sci',
      studioTitle: 'Exponents, Logs & Exponential Growth',
    },
    proportions_algebra: {
      strand: 'algebra',
      unit: 'ms_alg_u11',
      unitTitle: 'Polynomials, Rational Expressions & Domain (Alg 2 / PreCalc Capstone)',
      studioSkill: 'quadratics_fn',
      studioTitle: 'Polynomials, Rationals & Domain',
    },
    geometry_data: {
      strand: 'geometry',
      unit: 'ms_geo_u11',
      unitTitle: 'Normal Distribution, Z-Scores & Conditional Probability (Statistics Capstone)',
      studioSkill: 'iqr_data_spread',
      studioTitle: 'Normal Curve, Z-Scores & Probability',
    },
  };

  function placementItemById(id) {
    var key = String(id || '').trim();
    for (var i = 0; i < PLACEMENT_ITEMS.length; i++) {
      if (PLACEMENT_ITEMS[i].id === key) return PLACEMENT_ITEMS[i];
    }
    for (var j = 0; j < HS_CEILING_ITEMS.length; j++) {
      if (HS_CEILING_ITEMS[j].id === key) return HS_CEILING_ITEMS[j];
    }
    return null;
  }

  function routeForPlacementStrand(strandId, track, missedRows) {
    var tr = TRACKS[track] ? track : 'builder';
    var missed = Array.isArray(missedRows) ? missedRows.slice() : [];
    missed.sort(function (a, b) { return (Number(a && a.zone) || 9) - (Number(b && b.zone) || 9); });
    var pickedRow = null;
    var pickedRoute = null;
    for (var i = 0; i < missed.length; i++) {
      var r = missed[i];
      var ref = (r && r.skill && Object.prototype.hasOwnProperty.call(SKILL_ROUTING, r.skill))
        ? r.skill
        : ((r && r.id && placementItemById(r.id)) ? placementItemById(r.id).skill : '');
      if (ref && Object.prototype.hasOwnProperty.call(SKILL_ROUTING, ref)) {
        pickedRow = r;
        pickedRoute = SKILL_ROUTING[ref];
        break;
      }
    }
    var defMap = STRAND_TRACK_ROUTING[strandId] || STRAND_TRACK_ROUTING.rational_ops;
    var route = pickedRoute || defMap[tr] || defMap.builder;
    return {
      secondaryStrand: route.strand,
      unitId: route.unit,
      unitTitle: route.unitTitle,
      secondaryHref: 'packets-math-secondary.html#strand=' + route.strand + '&unit=' + route.unit + '&track=' + tr,
      studioSkill: route.studioSkill,
      studioTitle: route.studioTitle,
      studioHref: 'packets-math-studio.html#from=placement&skill=' + route.studioSkill,
      basedOnItemId: pickedRow && pickedRow.id ? String(pickedRow.id) : '',
      basedOnSkill: pickedRow && pickedRow.skill ? String(pickedRow.skill) : '',
    };
  }

  // Pure deterministic placement rule shared between compiled runtime, standalone page, Results, My Progress, and tests.
  // Input: array of { id?, skill?, strand: 'rational_ops'|'proportions_algebra'|'geometry_data', zone: 1|2|3, correct: boolean }.
  function computePlacement(results) {
    var rows = Array.isArray(results) ? results : [];
    var strandIds = ['rational_ops', 'proportions_algebra', 'geometry_data'];
    var out = {
      disclaimer: 'Informal math practice-track finder only \u2014 not a standardized test or diagnostic evaluation.',
      recommendFoundationalBridge: false,
      foundationalStrands: [],
      strands: {},
      nextSteps: [],
      diagCounts: {},
      topDiagnostics: [],
      adaptive: false,
      hsTotal: 0,
      hsCorrect: 0,
      hsReady: false,
      capstoneReady: false,
      capstoneRoutes: [],
      overallTrack: 'builder',
    };

    var diagMap = Object.create(null);
    var hsTotalAll = 0;
    var hsCorrectAll = 0;
    var hasAdaptiveMarker = false;
    rows.forEach(function (r) {
      if (!r) return;
      var rid = String(r.id || '');
      if (r.mstPanel || r.adaptive || r.hsCeiling || /_(?:9|10)$/.test(rid)) hasAdaptiveMarker = true;
      if (r.hsCeiling || /_(?:9|10)$/.test(rid)) {
        hsTotalAll += 1;
        if (r.correct) hsCorrectAll += 1;
      }
      if (r.correct) return;
      var dCode = r.diag || '';
      if (!dCode && r.id && r.response != null) {
        var refIt = placementItemById(r.id);
        if (refIt && refIt.distractorDiags && refIt.distractorDiags[String(r.response).trim()]) {
          dCode = refIt.distractorDiags[String(r.response).trim()];
        }
      }
      if (dCode) diagMap[dCode] = (diagMap[dCode] || 0) + 1;
    });
    out.adaptive = hasAdaptiveMarker || (rows.length > 0 && rows.length <= 18);
    out.hsTotal = hsTotalAll;
    out.hsCorrect = hsCorrectAll;
    out.hsReady = hsTotalAll > 0 && (hsCorrectAll / hsTotalAll) >= 0.5;
    out.diagCounts = diagMap;
    out.topDiagnostics = Object.keys(diagMap)
      .map(function (code) { return { code: code, count: diagMap[code] }; })
      .sort(function (a, b) { return b.count - a.count || a.code.localeCompare(b.code); });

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
      var missed = mine.filter(function (r) { return !r.correct; });
      var stHs = mine.filter(function (r) { return r.hsCeiling || /_(?:9|10)$/.test(String(r.id || '')); });
      var stHsRight = stHs.filter(function (r) { return !!r.correct; }).length;
      var stHsPerfect = out.hsReady && stHs.length >= 2 && stHsRight === stHs.length;
      var capDef = stHsPerfect ? CAPSTONE_ROUTING[st] : null;
      var capstoneStep = capDef ? {
        secondaryStrand: capDef.strand,
        unitId: capDef.unit,
        unitTitle: capDef.unitTitle,
        secondaryHref: 'packets-math-secondary.html#strand=' + capDef.strand + '&unit=' + capDef.unit + '&track=stretch',
        studioSkill: capDef.studioSkill,
        studioTitle: capDef.studioTitle,
        studioHref: 'packets-math-studio.html#from=placement&skill=' + capDef.studioSkill,
        capstone: true,
      } : null;
      if (capstoneStep) {
        out.capstoneReady = true;
        out.capstoneRoutes.push(Object.assign({ strand: st, strandLabel: STRAND_META[st].shortLabel }, capstoneStep));
      }
      var nextStep = (capstoneStep && missed.length === 0) ? capstoneStep : routeForPlacementStrand(st, track, missed);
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
        hsTotal: stHs.length,
        hsCorrect: stHsRight,
        hsReady: stHs.length > 0 && (stHsRight / stHs.length) >= 0.5,
        capstoneReady: stHsPerfect,
        capstoneStep: capstoneStep,
        needsFoundationalBridge: needsBridge,
        track: track,
        trackLabel: TRACKS[track].label,
        trackFullLabel: TRACKS[track].fullLabel,
        packRange: TRACKS[track].packRange,
        summary: TRACKS[track].summary,
        nextStep: nextStep,
        recommendedUnit: nextStep.unitId,
        recommendedUnitTitle: nextStep.unitTitle,
        secondaryHref: nextStep.secondaryHref,
        recommendedStudioSkill: nextStep.studioSkill,
        recommendedStudioTitle: nextStep.studioTitle,
        studioHref: nextStep.studioHref,
      };
      out.nextSteps.push(Object.assign({ strand: st, strandLabel: STRAND_META[st].shortLabel, track: track }, nextStep));
    });

    var order = { bridge: 1, builder: 2, stretch: 3 };
    var ranks = strandIds.map(function (st) { return order[out.strands[st].track] || 2; });
    var minRank = Math.min.apply(null, ranks);
    var avgRank = (ranks[0] + ranks[1] + ranks[2]) / 3;
    out.overallTrack = minRank === 1 && avgRank < 1.8 ? 'bridge' : (avgRank >= 2.5 ? 'stretch' : 'builder');
    return out;
  }

  // 24 diagnostic items (8 per strand: 3 Zone 1 Bridge -> 3 Zone 2 Builder -> 2 Zone 3 Mastery).
  // Verified answers; canonical distractorDiags mapped to packets_math_instruction.js MATH_DIAG_COACHING; zero grade labels.
  var PLACEMENT_ITEMS = [
    // STRAND 1: Rational Numbers & Integer Operations (ms_rat_1 .. ms_rat_8)
    {
      id: 'ms_rat_1', strand: 'rational_ops', strandLabel: 'Section A \u00b7 Rational & Integer Operations', zone: 1,
      skill: 'signed_integer_add',
      prompt: 'The morning temperature was \u22127\u00b0C and rose by 12\u00b0C by afternoon. What is \u22127 + 12?',
      choices: ['5', '\u221219', '\u22125', '19'],
      target: '5',
      distractorDiags: { '\u221219': 'diag_sign_error', '\u22125': 'diag_sign_error', '19': 'diag_wrong_direction' },
    },
    {
      id: 'ms_rat_2', strand: 'rational_ops', strandLabel: 'Section A \u00b7 Rational & Integer Operations', zone: 1,
      skill: 'signed_integer_sub',
      prompt: 'Evaluate: 4 \u2212 (\u22126)',
      choices: ['10', '\u22122', '2', '\u221210'],
      target: '10',
      distractorDiags: { '\u22122': 'diag_sign_error', '2': 'diag_smaller_from_larger', '\u221210': 'diag_sign_error' },
    },
    {
      id: 'ms_rat_3', strand: 'rational_ops', strandLabel: 'Section A \u00b7 Rational & Integer Operations', zone: 1,
      skill: 'fraction_decimal_equiv',
      prompt: 'Which decimal is equivalent to 3/5?',
      choices: ['0.6', '0.35', '0.53', '0.06'],
      target: '0.6',
      distractorDiags: { '0.35': 'diag_whole_num_bias', '0.53': 'diag_digit_swap', '0.06': 'diag_decimal_place' },
    },
    {
      id: 'ms_rat_4', strand: 'rational_ops', strandLabel: 'Section A \u00b7 Rational & Integer Operations', zone: 2,
      skill: 'fraction_unlike_sub',
      prompt: 'Compute in simplest form: 3/4 \u2212 1/6',
      choices: ['7/12', '2/2', '1/2', '5/12'],
      target: '7/12',
      distractorDiags: { '2/2': 'diag_frac_add_den', '1/2': 'diag_frac_add_den', '5/12': 'diag_wrong_operation' },
    },
    {
      id: 'ms_rat_5', strand: 'rational_ops', strandLabel: 'Section A \u00b7 Rational & Integer Operations', zone: 2,
      skill: 'order_of_operations',
      prompt: 'Evaluate using order of operations: 24 \u00f7 6 + 3 \u00d7 2\u00b2',
      choices: ['16', '28', '40', '10'],
      target: '16',
      distractorDiags: { '28': 'diag_order_ops_ltr', '40': 'diag_order_ops_ltr', '10': 'diag_add_not_mul' },
    },
    {
      id: 'ms_rat_6', strand: 'rational_ops', strandLabel: 'Section A \u00b7 Rational & Integer Operations', zone: 2,
      skill: 'benchmark_percent',
      prompt: 'What is 15% of 80?',
      choices: ['12', '8', '15', '20'],
      target: '12',
      distractorDiags: { '8': 'diag_pct_base', '15': 'diag_whole_num_bias', '20': 'diag_pct_base' },
    },
    {
      id: 'ms_rat_7', strand: 'rational_ops', strandLabel: 'Section A \u00b7 Rational & Integer Operations', zone: 3,
      skill: 'signed_rational_div',
      prompt: 'Evaluate: (\u22123/4) \u00f7 (3/8)',
      choices: ['\u22122', '\u22129/32', '2', '\u22121/2'],
      target: '\u22122',
      distractorDiags: { '\u22129/32': 'diag_wrong_inverse', '2': 'diag_sign_error', '\u22121/2': 'diag_wrong_inverse' },
    },
    {
      id: 'ms_rat_8', strand: 'rational_ops', strandLabel: 'Section A \u00b7 Rational & Integer Operations', zone: 3,
      skill: 'percent_multi_step',
      prompt: 'A $60 jacket is discounted 20%. Then a 10% sales tax is added to the sale price. What is the final price?',
      choices: ['$52.80', '$54.00', '$42.00', '$50.40'],
      target: '$52.80',
      distractorDiags: { '$54.00': 'diag_pct_base', '$42.00': 'diag_wrong_operation', '$50.40': 'diag_pct_base' },
    },

    // STRAND 2: Proportional Reasoning, Expressions & Equations (ms_alg_1 .. ms_alg_8)
    {
      id: 'ms_alg_1', strand: 'proportions_algebra', strandLabel: 'Section B \u00b7 Proportions, Expressions & Equations', zone: 1,
      skill: 'unit_rate',
      prompt: 'A cyclist rides 36 miles in 3 hours at a steady pace. At the same rate, how far will the cyclist ride in 5 hours?',
      choices: ['60 miles', '48 miles', '72 miles', '41 miles'],
      target: '60 miles',
      distractorDiags: { '48 miles': 'diag_ratio_scale', '72 miles': 'diag_ratio_scale', '41 miles': 'diag_additive_equiv' },
    },
    {
      id: 'ms_alg_2', strand: 'proportions_algebra', strandLabel: 'Section B \u00b7 Proportions, Expressions & Equations', zone: 1,
      skill: 'one_step_equation',
      prompt: 'Solve for n: n + 14 = 31',
      choices: ['n = 17', 'n = 45', 'n = 16', 'n = 27'],
      target: 'n = 17',
      distractorDiags: { 'n = 45': 'diag_eq_inverse', 'n = 16': 'diag_regroup_borrow', 'n = 27': 'diag_regroup_borrow' },
    },
    {
      id: 'ms_alg_3', strand: 'proportions_algebra', strandLabel: 'Section B \u00b7 Proportions, Expressions & Equations', zone: 1,
      skill: 'evaluate_expression',
      prompt: 'Evaluate 3x \u2212 5 when x = 6.',
      choices: ['13', '31', '3', '23'],
      target: '13',
      distractorDiags: { '31': 'diag_whole_num_bias', '3': 'diag_add_not_mul', '23': 'diag_wrong_operation' },
    },
    {
      id: 'ms_alg_4', strand: 'proportions_algebra', strandLabel: 'Section B \u00b7 Proportions, Expressions & Equations', zone: 2,
      skill: 'distributive_combine',
      prompt: 'Which expression is equivalent to 3(2x \u2212 4) + 5x?',
      choices: ['11x \u2212 12', '11x \u2212 4', '10x \u2212 12', '6x \u2212 7'],
      target: '11x \u2212 12',
      distractorDiags: { '11x \u2212 4': 'diag_distribute_second_term', '10x \u2212 12': 'diag_like_terms', '6x \u2212 7': 'diag_like_terms' },
    },
    {
      id: 'ms_alg_5', strand: 'proportions_algebra', strandLabel: 'Section B \u00b7 Proportions, Expressions & Equations', zone: 2,
      skill: 'two_step_equation',
      prompt: 'Solve for x: 4x \u2212 7 = 21',
      choices: ['x = 7', 'x = 3.5', 'x = 14', 'x = 6'],
      target: 'x = 7',
      distractorDiags: { 'x = 3.5': 'diag_eq_inverse', 'x = 14': 'diag_forgot_divide', 'x = 6': 'diag_one_side_only' },
    },
    {
      id: 'ms_alg_6', strand: 'proportions_algebra', strandLabel: 'Section B \u00b7 Proportions, Expressions & Equations', zone: 2,
      skill: 'proportion_scale',
      prompt: 'On a trail map, 2 cm represents 15 km. How many kilometers are represented by 7 cm?',
      choices: ['52.5 km', '45 km', '20 km', '105 km'],
      target: '52.5 km',
      distractorDiags: { '45 km': 'diag_ratio_scale', '20 km': 'diag_additive_equiv', '105 km': 'diag_forgot_divide' },
    },
    {
      id: 'ms_alg_7', strand: 'proportions_algebra', strandLabel: 'Section B \u00b7 Proportions, Expressions & Equations', zone: 3,
      skill: 'variables_both_sides',
      prompt: 'Solve for x: 5x \u2212 6 = 2x + 15',
      choices: ['x = 7', 'x = 3', 'x = 9', 'x = \u22123'],
      target: 'x = 7',
      distractorDiags: { 'x = 3': 'diag_eq_inverse', 'x = 9': 'diag_wrong_inverse', 'x = \u22123': 'diag_sign_error' },
    },
    {
      id: 'ms_alg_8', strand: 'proportions_algebra', strandLabel: 'Section B \u00b7 Proportions, Expressions & Equations', zone: 3,
      skill: 'linear_inequality',
      prompt: 'Solve the inequality for x: \u22123x + 5 \u2264 17',
      choices: ['x \u2265 \u22124', 'x \u2264 \u22124', 'x \u2264 4', 'x \u2265 4'],
      target: 'x \u2265 \u22124',
      distractorDiags: { 'x \u2264 \u22124': 'diag_inequality_flip_sign', 'x \u2264 4': 'diag_sign_error', 'x \u2265 4': 'diag_sign_error' },
    },

    // STRAND 3: Linear Relationships, Geometry & Data Reasoning (ms_geo_1 .. ms_geo_8)
    {
      id: 'ms_geo_1', strand: 'geometry_data', strandLabel: 'Section C \u00b7 Linear, Geometry & Data Reasoning', zone: 1,
      skill: 'coordinate_distance',
      prompt: 'What is the distance between (2, \u22123) and (2, 5) on a coordinate plane?',
      choices: ['8 units', '2 units', '5 units', '10 units'],
      target: '8 units',
      distractorDiags: { '2 units': 'diag_sign_error', '5 units': 'diag_wrong_quantity', '10 units': 'diag_wrong_operation' },
    },
    {
      id: 'ms_geo_2', strand: 'geometry_data', strandLabel: 'Section C \u00b7 Linear, Geometry & Data Reasoning', zone: 1,
      skill: 'triangle_area',
      prompt: 'A triangle has a base of 10 cm and a height of 6 cm. What is its area?',
      choices: ['30 cm\u00b2', '60 cm\u00b2', '16 cm\u00b2', '32 cm\u00b2'],
      target: '30 cm\u00b2',
      distractorDiags: { '60 cm\u00b2': 'diag_forgot_divide', '16 cm\u00b2': 'diag_area_perimeter_swap', '32 cm\u00b2': 'diag_area_perimeter_swap' },
    },
    {
      id: 'ms_geo_3', strand: 'geometry_data', strandLabel: 'Section C \u00b7 Linear, Geometry & Data Reasoning', zone: 1,
      skill: 'median_data',
      prompt: 'What is the median of the data set: 12, 7, 15, 9, 22?',
      choices: ['12', '13', '15', '9'],
      target: '12',
      distractorDiags: { '13': 'diag_data_measure', '15': 'diag_median_unsorted', '9': 'diag_median_unsorted' },
    },
    {
      id: 'ms_geo_4', strand: 'geometry_data', strandLabel: 'Section C \u00b7 Linear, Geometry & Data Reasoning', zone: 2,
      skill: 'triangle_angles',
      prompt: 'Two interior angles of a triangle measure 48\u00b0 and 67\u00b0. What is the measure of the third angle?',
      choices: ['65\u00b0', '115\u00b0', '75\u00b0', '55\u00b0'],
      target: '65\u00b0',
      distractorDiags: { '115\u00b0': 'diag_wrong_quantity', '75\u00b0': 'diag_regroup_borrow', '55\u00b0': 'diag_regroup_borrow' },
    },
    {
      id: 'ms_geo_5', strand: 'geometry_data', strandLabel: 'Section C \u00b7 Linear, Geometry & Data Reasoning', zone: 2,
      skill: 'surface_area_prism',
      prompt: 'A rectangular box is 5 in long, 4 in wide, and 3 in tall. What is its total surface area?',
      choices: ['94 sq in', '60 sq in', '47 sq in', '74 sq in'],
      target: '94 sq in',
      distractorDiags: { '60 sq in': 'diag_area_perimeter_swap', '47 sq in': 'diag_area_partial', '74 sq in': 'diag_missed_box' },
    },
    {
      id: 'ms_geo_6', strand: 'geometry_data', strandLabel: 'Section C \u00b7 Linear, Geometry & Data Reasoning', zone: 2,
      skill: 'slope_two_points',
      prompt: 'What is the slope (rate of change) of the line passing through (1, 4) and (5, 16)?',
      choices: ['3', '4', '1/3', '12'],
      target: '3',
      distractorDiags: { '4': 'diag_wrong_quantity', '1/3': 'diag_slope_inverted_run_rise', '12': 'diag_forgot_divide' },
    },
    {
      id: 'ms_geo_7', strand: 'geometry_data', strandLabel: 'Section C \u00b7 Linear, Geometry & Data Reasoning', zone: 3,
      skill: 'linear_equation_model',
      prompt: 'A community fitness center charges a one-time $25 sign-up fee plus $15 per month. Which equation gives total cost C after m months?',
      choices: ['C = 15m + 25', 'C = 25m + 15', 'C = 40m', 'C = 15m \u2212 25'],
      target: 'C = 15m + 25',
      distractorDiags: { 'C = 25m + 15': 'diag_slope_inverted_run_rise', 'C = 40m': 'diag_like_terms', 'C = 15m \u2212 25': 'diag_sign_error' },
    },
    {
      id: 'ms_geo_8', strand: 'geometry_data', strandLabel: 'Section C \u00b7 Linear, Geometry & Data Reasoning', zone: 3,
      skill: 'iqr_data_spread',
      prompt: 'For the ordered data set 4, 6, 8, 10, 12, 16, 20, what is the interquartile range (IQR = Q3 \u2212 Q1)?',
      choices: ['10', '16', '8', '12'],
      target: '10',
      distractorDiags: { '16': 'diag_data_measure', '8': 'diag_data_measure', '12': 'diag_data_measure' },
    },
  ];

  // 6 High-School Ceiling Items (Grades 9-12: Exponents/Radicals, Systems/Quadratics, Trig/Volume)
  // Delivered dynamically in Computer-Adaptive MST mode (adaptive: true) for Stretch-routed learners.
  var HS_CEILING_ITEMS = [
    {
      id: 'ms_rat_9', strand: 'rational_ops', strandLabel: 'Section A \u00b7 Rational & HS Exponents (Adaptive Stretch)', zone: 3, hsCeiling: true,
      skill: 'exponents_sci',
      prompt: 'Evaluate: (2\u00b3 \u00d7 2\u2074) \u00f7 2\u00b2',
      choices: ['32', '10', '64', '16'],
      target: '32',
      distractorDiags: { '10': 'diag_add_not_mul', '64': 'diag_wrong_operation', '16': 'diag_order_ops_ltr' },
    },
    {
      id: 'ms_rat_10', strand: 'rational_ops', strandLabel: 'Section A \u00b7 Rational & HS Radicals (Adaptive Stretch)', zone: 3, hsCeiling: true,
      skill: 'radicals_exp',
      prompt: 'Which expression equals \u221a75 in simplest radical form?',
      choices: ['5\u221a3', '3\u221a5', '25\u221a3', '15\u221a5'],
      target: '5\u221a3',
      distractorDiags: { '3\u221a5': 'diag_digit_swap', '25\u221a3': 'diag_forgot_divide', '15\u221a5': 'diag_wrong_operation' },
    },
    {
      id: 'ms_alg_9', strand: 'proportions_algebra', strandLabel: 'Section B \u00b7 HS Systems of Equations (Adaptive Stretch)', zone: 3, hsCeiling: true,
      skill: 'systems_linear',
      prompt: 'What is the solution (x, y) to the system x + y = 10 and x \u2212 y = 4?',
      choices: ['(7, 3)', '(3, 7)', '(6, 4)', '(14, 6)'],
      target: '(7, 3)',
      distractorDiags: { '(3, 7)': 'diag_digit_swap', '(6, 4)': 'diag_wrong_operation', '(14, 6)': 'diag_forgot_divide' },
    },
    {
      id: 'ms_alg_10', strand: 'proportions_algebra', strandLabel: 'Section B \u00b7 HS Quadratics & Factoring (Adaptive Stretch)', zone: 3, hsCeiling: true,
      skill: 'quadratics_fn',
      prompt: 'Which factored form is equivalent to x\u00b2 + 5x \u2212 14?',
      choices: ['(x + 7)(x \u2212 2)', '(x \u2212 7)(x + 2)', '(x + 7)(x + 2)', '(x \u2212 14)(x + 1)'],
      target: '(x + 7)(x \u2212 2)',
      distractorDiags: { '(x \u2212 7)(x + 2)': 'diag_sign_error', '(x + 7)(x + 2)': 'diag_sign_error', '(x \u2212 14)(x + 1)': 'diag_like_terms' },
    },
    {
      id: 'ms_geo_9', strand: 'geometry_data', strandLabel: 'Section C \u00b7 HS Right-Triangle Trig (Adaptive Stretch)', zone: 3, hsCeiling: true,
      skill: 'similarity_trig',
      prompt: 'In a right triangle with opposite side 6, adjacent side 8, and hypotenuse 10, what is sin(\u03b8)?',
      choices: ['3/5', '4/5', '3/4', '5/3'],
      target: '3/5',
      distractorDiags: { '4/5': 'diag_wrong_quantity', '3/4': 'diag_wrong_operation', '5/3': 'diag_slope_inverted_run_rise' },
    },
    {
      id: 'ms_geo_10', strand: 'geometry_data', strandLabel: 'Section C \u00b7 HS 3D Cylinder Volume (Adaptive Stretch)', zone: 3, hsCeiling: true,
      skill: 'circles_vol_twoway',
      prompt: 'A cylinder has radius 3 cm and height 10 cm. Using \u03c0 \u2248 3.14, what is its volume?',
      choices: ['282.6 cm\u00b3', '94.2 cm\u00b3', '188.4 cm\u00b3', '90 cm\u00b3'],
      target: '282.6 cm\u00b3',
      distractorDiags: { '94.2 cm\u00b3': 'diag_add_not_mul', '188.4 cm\u00b3': 'diag_area_perimeter_swap', '90 cm\u00b3': 'diag_wrong_quantity' },
    },
  ];

  var ALL_PLACEMENT_ITEMS = PLACEMENT_ITEMS.concat(HS_CEILING_ITEMS);

  // Computer-Adaptive Multistage Testing (MST) blueprint: 3 routing items + 2 routed panel items per strand = 15 items total.
  var MST_CONFIG = {
    rational_ops: {
      routing: ['ms_rat_1', 'ms_rat_4', 'ms_rat_7'],
      panels: {
        bridge: ['ms_rat_2', 'ms_rat_3'],
        builder: ['ms_rat_5', 'ms_rat_6'],
        stretch: ['ms_rat_9', 'ms_rat_10'],
      },
    },
    proportions_algebra: {
      routing: ['ms_alg_1', 'ms_alg_4', 'ms_alg_7'],
      panels: {
        bridge: ['ms_alg_2', 'ms_alg_3'],
        builder: ['ms_alg_5', 'ms_alg_6'],
        stretch: ['ms_alg_9', 'ms_alg_10'],
      },
    },
    geometry_data: {
      routing: ['ms_geo_1', 'ms_geo_4', 'ms_geo_7'],
      panels: {
        bridge: ['ms_geo_2', 'ms_geo_3'],
        builder: ['ms_geo_5', 'ms_geo_6'],
        stretch: ['ms_geo_9', 'ms_geo_10'],
      },
    },
  };

  function selectAdaptivePanel(strandId, routingScores) {
    var cfg = MST_CONFIG[strandId];
    if (!cfg) return { panelKey: 'builder', itemIds: [], items: [] };
    var mine = (Array.isArray(routingScores) ? routingScores : []).filter(function (r) { return r && r.strand === strandId; });
    var rightN = mine.filter(function (r) { return !!r.correct; }).length;
    var z1Rows = mine.filter(function (r) { return Number(r.zone) === 1; });
    var z1Missed = z1Rows.length > 0 && z1Rows.some(function (r) { return !r.correct; });
    var panelKey = (rightN <= 1 || z1Missed) ? 'bridge' : (rightN >= 3 ? 'stretch' : 'builder');
    var ids = (cfg.panels[panelKey] || cfg.panels.builder).slice();
    return {
      panelKey: panelKey,
      itemIds: ids,
      items: ids.map(placementItemById).filter(Boolean),
    };
  }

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
    '.mp-visual{margin:4px 0;text-align:center}',
    '.mp-visual svg{max-width:100%;height:auto;display:block;margin:0 auto}',
    '.math-model-table-disclosure{margin-top:10px;text-align:start;border:1.5px solid var(--line);border-radius:10px;background:var(--card);padding:6px 10px;color:var(--ink)}',
    '.math-model-table-disclosure summary{cursor:pointer;font-weight:700;font-size:.9rem;min-height:44px;display:flex;align-items:center;color:var(--ink)}',
    '.math-model-table-disclosure summary:focus-visible{outline:3px solid var(--focus,var(--accent));outline-offset:2px}',
    '.math-model-table-body{padding:6px 0 4px;display:grid;gap:8px}',
    '.math-model-text-summary{margin:0;font-size:.9rem;line-height:1.45;color:var(--ink)}',
    '.math-model-data-table{width:100%;border-collapse:collapse;font-size:.88rem;background:var(--card);color:var(--ink)}',
    '.math-model-data-table caption{text-align:start;font-weight:700;padding:0 0 6px;color:var(--ink)}',
    '.math-model-data-table th,.math-model-data-table td{padding:6px 8px;border:1px solid var(--line);text-align:start}',
    '.math-model-data-table thead th{background:var(--soft);font-weight:700}',
    '.mp-speak-btn{min-height:44px;padding:6px 12px;border-radius:999px;border:1.5px solid var(--accent);background:var(--card);color:var(--ink);font:inherit;font-size:.86rem;font-weight:700;cursor:pointer}',
    '.mp-speak-btn:focus-visible,.mp-choice:focus-visible,.mp-goal-btn:focus-visible,.mp-hint-btn:focus-visible{outline:3px solid var(--focus,var(--accent));outline-offset:2px}',
    '.mp-choices{display:grid;gap:10px}',
    '.mp-choice{display:flex;align-items:flex-start;gap:10px;width:100%;min-height:48px;padding:12px 14px;border:2px solid var(--line);border-radius:12px;background:var(--card);color:var(--ink);font:inherit;text-align:start;cursor:pointer;line-height:1.4}',
    '.mp-choice[aria-pressed="true"]{border-color:var(--accent);background:var(--soft);font-weight:700}',
    '.mp-choice.is-right{border-color:#065f46;background:#ecfdf5;color:#064e3b;font-weight:700}',
    '.mp-choice.is-tried{opacity:.65;border-style:dashed}',
    '.mp-choice.is-missed{border-color:#991b1b;background:#fef2f2;color:#7f1d1d}',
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
    '@media (forced-colors:active){.mp-strand-card,.mp-bridge-callout,.mp-choice[aria-pressed="true"],.math-model-table-disclosure{forced-color-adjust:none;border:2px solid Highlight}}',
    '@media print{.mp-actions,.mp-speak-btn{display:none!important}.mp-strand-card,.mp-bridge-callout{break-inside:avoid}}',
  ].join('\n');

  // Self-contained item adapter for the 24-item fixed OR 15-item adaptive MST 3-Strand Math Placement Check.
  // NOTE: Function body is serialized by word_sounds_take_home_loader.js, so all helpers live inside!
  function renderMathPlacementItem(item, ctx) {
    var el = ctx.el;
    var activeItem = item;
    var mstPanelUsed = '';
    if (item && item.mstPanels && typeof item.mstPanels === 'object') {
      var prevRows = (ctx.sessionCache && Array.isArray(ctx.sessionCache.mathPlacementScores))
        ? ctx.sessionCache.mathPlacementScores.filter(function (r) { return r && r.strand === item.strand && r.mstRouting; })
        : [];
      var rRight = prevRows.filter(function (r) { return !!r.correct; }).length;
      var z1Fail = prevRows.some(function (r) { return Number(r.zone) === 1 && !r.correct; });
      mstPanelUsed = (rRight <= 1 || z1Fail) ? 'bridge' : (rRight >= 3 ? 'stretch' : 'builder');
      activeItem = item.mstPanels[mstPanelUsed] || item.mstPanels.builder || item;
    }
    var choices = Array.isArray(activeItem.choices) ? activeItem.choices : [];
    var expected = String(activeItem.target || '').trim();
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

    function appendMathText(parent, rawText) {
      var dRef = ctx.root && ctx.root.ownerDocument ? ctx.root.ownerDocument : document;
      var wRef = dRef && dRef.defaultView;
      if (wRef && wRef.AlloPacketMathRender && typeof wRef.AlloPacketMathRender.renderMathNodes === 'function') {
        try {
          var mNode = wRef.AlloPacketMathRender.renderMathNodes(dRef, rawText);
          if (mNode) {
            if (parent.tagName === 'BUTTON' && !parent.getAttribute('aria-label')) {
              var srSpan = mNode.querySelector && mNode.querySelector('.sr-only');
              var spokenLbl = srSpan ? String(srSpan.textContent || '').trim() : '';
              if (spokenLbl) { parent.setAttribute('aria-label', spokenLbl); srSpan.setAttribute('aria-hidden', 'true'); }
            }
            parent.appendChild(mNode);
            return;
          }
        } catch (_) {}
      }
      var s = String(rawText || '');
      var re = /(\b\d+\/\d+\b|\b[a-z0-9]+\^[0-9]+\b|\u221a[a-z0-9.]+)/gi;
      var last = 0;
      var m;
      while ((m = re.exec(s)) !== null) {
        if (m.index > last) parent.appendChild(dRef.createTextNode(s.slice(last, m.index)));
        var tok = m[0];
        if (tok.indexOf('/') > 0) {
          var parts = tok.split('/');
          var fSpan = el('span', { class: 'am-math', dir: 'ltr' });
          fSpan.appendChild(el('span', { class: 'am-frac am-math-vis am-vis', 'aria-hidden': 'true' }, [
            el('span', { class: 'am-frac-num', text: parts[0] }),
            el('span', { class: 'am-frac-den', text: parts[1] }),
          ]));
          fSpan.appendChild(el('span', { class: 'sr-only', text: parts[0] + ' over ' + parts[1] }));
          parent.appendChild(fSpan);
        } else if (tok.indexOf('^') > 0) {
          var ep = tok.split('^');
          var eSpan = el('span', { class: 'am-math', dir: 'ltr' });
          eSpan.appendChild(el('span', { class: 'am-math-vis am-vis', 'aria-hidden': 'true' }, [dRef.createTextNode(ep[0]), el('sup', { class: 'am-sup', text: ep[1] })]));
          eSpan.appendChild(el('span', { class: 'sr-only', text: ep[0] + ' to the power of ' + ep[1] }));
          parent.appendChild(eSpan);
        } else if (tok.charAt(0) === '\u221a') {
          var rad = tok.slice(1);
          var rSpan = el('span', { class: 'am-math', dir: 'ltr' });
          rSpan.appendChild(el('span', { class: 'am-sqrt am-math-vis am-vis', 'aria-hidden': 'true' }, [
            el('span', { class: 'am-sqrt-sign', text: '\u221a' }),
            el('span', { class: 'am-sqrt-rad', text: rad }),
          ]));
          rSpan.appendChild(el('span', { class: 'sr-only', text: 'square root of ' + rad }));
          parent.appendChild(rSpan);
        }
        last = re.lastIndex;
      }
      if (last < s.length) parent.appendChild(dRef.createTextNode(s.slice(last)));
    }

    function activeLangCode() {
      try {
        var dRef = ctx.root && ctx.root.ownerDocument ? ctx.root.ownerDocument : document;
        var bar = dRef && dRef.querySelector ? dRef.querySelector('[data-bilingual-bar]') : null;
        var btn = bar && bar.querySelector ? bar.querySelector('button[data-bilingual-lang][aria-pressed="true"]') : null;
        var code = btn ? String(btn.getAttribute('data-bilingual-lang') || '').split(/[-_]/)[0].toLowerCase() : '';
        return code && code !== 'en' ? code : 'en';
      } catch (_) {
        return 'en';
      }
    }

    function speakLocalOnly(textToSpeak, btnEl) {
      try {
        var lang = activeLangCode();
        var speechStr = (lang !== 'en' && activeItem.spokenByLang && activeItem.spokenByLang[lang])
          ? activeItem.spokenByLang[lang]
          : (activeItem.spokenPrompt || formatMathSpeech(textToSpeak));
        if (typeof ctx.speakText === 'function') {
          ctx.speakText(speechStr, btnEl || null);
          if (typeof ctx.support === 'function') ctx.support('readaloud');
          return true;
        }
        var winRef = ctx.root && ctx.root.ownerDocument && ctx.root.ownerDocument.defaultView;
        var synth = winRef && winRef.speechSynthesis;
        var Utt = winRef && winRef.SpeechSynthesisUtterance;
        if (!synth || !Utt || typeof synth.speak !== 'function') return false;
        var voices = typeof synth.getVoices === 'function' ? synth.getVoices() : [];
        var localVoices = (voices || []).filter(function (v) { return v && v.localService === true; });
        var langRe = lang !== 'en' ? new RegExp('^' + lang + '\\b', 'i') : null;
        var chosen = (langRe && localVoices.filter(function (v) { return langRe.test(String(v.lang || '')); })[0])
          || localVoices.filter(function (v) { return /^en\b/i.test(String(v.lang || '')); })[0]
          || localVoices[0] || null;
        if (!chosen) return false;
        if (typeof synth.cancel === 'function') synth.cancel();
        var u = new Utt(speechStr);
        u.voice = chosen;
        u.lang = chosen.lang || 'en-US';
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
          var ok = speakLocalOnly(activeItem.prompt || '', speakBtn);
          speechStatus.textContent = ok ? 'Reading aloud using an on-device voice.' : 'No on-device voice is available in this browser.';
        },
      },
    });
    wrap.appendChild(el('div', { class: 'mp-top-row' }, [
      el('span', { class: 'mp-badge', text: activeItem.strandLabel || 'Math Practice-Track Finder' }),
      speakBtn,
    ]));

    function appendStaticSvgDom(parent, svgMarkup) {
      if (!parent || !svgMarkup || typeof svgMarkup !== 'string') return;
      var dRef = ctx.root && ctx.root.ownerDocument ? ctx.root.ownerDocument : document;
      var wRef = dRef && dRef.defaultView;
      var Parser = (wRef && wRef.DOMParser) || (typeof DOMParser !== 'undefined' ? DOMParser : null);
      if (!Parser || !dRef || typeof dRef.createElementNS !== 'function') return;
      var svgNs = ['http:', '', 'www.w3.org', '2000', 'svg'].join('/');
      var ALLOW_TAGS = { svg: 1, rect: 1, line: 1, circle: 1, ellipse: 1, polygon: 1, path: 1, text: 1 };
      var ALLOW_ATTRS = {
        viewbox: 'viewBox', width: 'width', height: 'height', role: 'role',
        'aria-label': 'aria-label', 'aria-hidden': 'aria-hidden', focusable: 'focusable', d: 'd',
        x: 'x', y: 'y', x1: 'x1', y1: 'y1', x2: 'x2', y2: 'y2',
        cx: 'cx', cy: 'cy', r: 'r', rx: 'rx', ry: 'ry', points: 'points',
        fill: 'fill', stroke: 'stroke', 'stroke-width': 'stroke-width',
        'stroke-dasharray': 'stroke-dasharray', 'stroke-linecap': 'stroke-linecap',
        'font-family': 'font-family', 'font-size': 'font-size', 'font-weight': 'font-weight',
        'text-anchor': 'text-anchor', 'dominant-baseline': 'dominant-baseline',
      };
      try {
        var xmlStr = /^\s*<svg\b(?![^>]*\bxmlns=)/i.test(svgMarkup)
          ? svgMarkup.replace(/^\s*<svg\b/i, '<svg xmlns="' + svgNs + '"')
          : svgMarkup;
        var parsed = new Parser().parseFromString(xmlStr, 'image/svg+xml');
        var srcSvg = parsed && parsed.querySelector ? parsed.querySelector('svg') : null;
        if (!srcSvg || (parsed.querySelector && parsed.querySelector('parsererror'))) {
          parsed = new Parser().parseFromString(svgMarkup, 'text/html');
          srcSvg = parsed && parsed.querySelector ? parsed.querySelector('svg') : null;
        }
        if (!srcSvg) return;
        var cloneSvgNode = function (node) {
          if (!node) return null;
          if (node.nodeType === 3) return dRef.createTextNode(node.nodeValue || '');
          if (node.nodeType !== 1) return null;
          var tag = String(node.localName || node.tagName || '').toLowerCase();
          if (!ALLOW_TAGS[tag]) return null;
          var out = dRef.createElementNS(svgNs, tag);
          var attrs = node.attributes || [];
          for (var ai = 0; ai < attrs.length; ai++) {
            var aName = String(attrs[ai].name || '').toLowerCase();
            var mapped = ALLOW_ATTRS[aName];
            if (mapped) out.setAttribute(mapped, String(attrs[ai].value || ''));
          }
          if (tag === 'svg') {
            out.setAttribute('role', 'img');
            out.setAttribute('aria-label', 'Figure for question');
          }
          var kids = node.childNodes || [];
          for (var ki = 0; ki < kids.length; ki++) {
            var chNode = cloneSvgNode(kids[ki]);
            if (chNode) out.appendChild(chNode);
          }
          return out;
        };
        var cleanSvg = cloneSvgNode(srcSvg);
        if (cleanSvg) parent.appendChild(cleanSvg);
      } catch (_) {}
    }

    var promptNode = el('p', { class: 'mp-prompt' });
    appendMathText(promptNode, activeItem.prompt || 'Choose the best answer.');
    wrap.appendChild(promptNode);
    if (activeItem.visualSvg) {
      var visWrap = el('div', { class: 'mp-visual', 'data-mp-visual': '1' });
      appendStaticSvgDom(visWrap, activeItem.visualSvg);
      if (activeItem.visualTable && typeof activeItem.visualTable === 'object') {
        var vt = activeItem.visualTable;
        var disc = el('details', { class: 'math-model-table-disclosure', 'data-math-model-disclosure': String(vt.kind || 'visual') });
        disc.appendChild(el('summary', { text: 'Show visual model as text and table' }));
        var body = el('div', { class: 'math-model-table-body' });
        if (vt.summary) body.appendChild(el('p', { class: 'math-model-text-summary', text: String(vt.summary) }));
        var vRows = Array.isArray(vt.rows) ? vt.rows : [];
        if (vRows.length) {
          var vHdrs = Array.isArray(vt.headers) && vt.headers.length ? vt.headers : ['Feature', 'Value'];
          var vTbl = el('table', { class: 'math-model-data-table' });
          vTbl.appendChild(el('caption', { text: String(vt.caption || 'Visual stimulus data table') }));
          var vHead = el('thead', {});
          var vHtr = el('tr', {});
          vHdrs.forEach(function (hTxt) { vHtr.appendChild(el('th', { scope: 'col', text: String(hTxt == null ? '' : hTxt) })); });
          vHead.appendChild(vHtr);
          vTbl.appendChild(vHead);
          var vBody = el('tbody', {});
          vRows.forEach(function (rArr) {
            var vTr = el('tr', {});
            (Array.isArray(rArr) ? rArr : [rArr]).forEach(function (cellTxt, ci) {
              vTr.appendChild(el(ci === 0 ? 'th' : 'td', ci === 0 ? { scope: 'row', text: String(cellTxt == null ? '' : cellTxt) } : { text: String(cellTxt == null ? '' : cellTxt) }));
            });
            vBody.appendChild(vTr);
          });
          vTbl.appendChild(vBody);
          body.appendChild(vTbl);
        }
        disc.appendChild(body);
        visWrap.appendChild(disc);
      }
      if (visWrap.childNodes.length) wrap.appendChild(visWrap);
    }
    wrap.appendChild(speechStatus);

    var list = el('div', { class: 'mp-choices', role: 'group', 'aria-label': 'Answer choices' });
    choices.forEach(function (ch, idx) {
      var shortcutL = letters.charAt(idx) || '';
      var choiceLbl = el('span', {});
      appendMathText(choiceLbl, String(ch));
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
            var chosenDiag = (!isRight && activeItem.distractorDiags && typeof activeItem.distractorDiags === 'object')
              ? (activeItem.distractorDiags[String(ch)] || '')
              : '';
            buttons.forEach(function (b, bi) {
              b.disabled = true;
              if (bi === idx) b.setAttribute('aria-pressed', 'true');
            });
            if (item.mstRouting && typeof ctx.support === 'function') ctx.support('mst_adaptive');
            if (mstPanelUsed && typeof ctx.support === 'function') {
              ctx.support('mst_adaptive');
              ctx.support('mst_panel_' + mstPanelUsed);
              if (activeItem.hsCeiling) ctx.support('hs_ceiling_item');
            }
            if (chosenDiag && typeof ctx.support === 'function') ctx.support(chosenDiag);
            if (ctx.sessionCache) {
              if (!Array.isArray(ctx.sessionCache.mathPlacementScores)) ctx.sessionCache.mathPlacementScores = [];
              ctx.sessionCache.mathPlacementScores.push({
                id: activeItem.id,
                skill: activeItem.skill || '',
                strand: activeItem.strand || item.strand,
                zone: activeItem.zone,
                hsCeiling: !!activeItem.hsCeiling,
                mstRouting: !!item.mstRouting,
                mstPanel: mstPanelUsed || undefined,
                correct: isRight,
                response: String(ch),
                diag: chosenDiag || undefined,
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
        choiceLbl,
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
      { id: 'rational_ops', secStrand: 'rational', name: 'Strand 1 \u00b7 Rational Numbers & Integer Operations' },
      { id: 'proportions_algebra', secStrand: 'algebra', name: 'Strand 2 \u00b7 Proportional Reasoning, Expressions & Equations' },
      { id: 'geometry_data', secStrand: 'geometry', name: 'Strand 3 \u00b7 Linear Relationships, Geometry & Data Reasoning' },
    ];
    var skillRoutes = {
      signed_integer_add: ['rational', 'ms_rat_u1', 'Signed Integer Sums & Differences', 'signedOps', 'Signed integer operations'],
      signed_integer_sub: ['rational', 'ms_rat_u1', 'Signed Integer Sums & Differences', 'signedOps', 'Signed integer operations'],
      fraction_decimal_equiv: ['rational', 'ms_rat_u3', 'Fraction, Decimal & Percent Equivalence', 'equivalent', 'Make equivalent fractions'],
      fraction_unlike_sub: ['rational', 'ms_rat_u4', 'Unlike & Mixed Rational Numbers', 'equivalentScale', 'Equivalent fractions & simplify'],
      order_of_operations: ['rational', 'ms_rat_u6', 'Order of Operations Evaluator', 'splitTimes', 'Multiply by tens and ones'],
      benchmark_percent: ['rational', 'ms_rat_u7', 'Benchmark Percents', 'tenths', 'Connect tenths to percent'],
      signed_rational_div: ['rational', 'ms_rat_u5', 'Signed Fractions & Decimals', 'fractionOps', 'Multiply & divide fractions'],
      percent_multi_step: ['rational', 'ms_rat_u8', 'Multi-Step Discounts, Tax & Percent Change', 'decimalSubtract', 'Subtract decimals'],
      unit_rate: ['algebra', 'ms_alg_u1', 'Unit Rates & Ratio Tables', 'ratioRate', 'Ratios & unit rates'],
      one_step_equation: ['algebra', 'ms_alg_u5', '1- & 2-Step Equation Solver', 'linearEq', '1-step & 2-step linear equations'],
      evaluate_expression: ['algebra', 'ms_alg_u3', 'Evaluating Expressions & Like Terms', 'box', 'Solve for a missing part'],
      distributive_combine: ['algebra', 'ms_alg_u4', 'Distributive Property Area Model', 'splitTimes', 'Multiply by tens and ones'],
      two_step_equation: ['algebra', 'ms_alg_u5', '1- & 2-Step Equation Solver', 'linearEq', '1-step & 2-step linear equations'],
      proportion_scale: ['algebra', 'ms_alg_u2', 'Proportional Graphs & Constant k', 'ratioRate', 'Ratios & unit rates'],
      variables_both_sides: ['algebra', 'ms_alg_u6', 'Variables on Both Sides', 'linearEq', '1-step & 2-step linear equations'],
      linear_inequality: ['algebra', 'ms_alg_u7', 'Linear Inequalities & Ray Plotter', 'signedOps', 'Signed integer operations'],
      coordinate_distance: ['geometry', 'ms_geo_u1', 'Coordinate Plane & Grid Distance', 'line', 'Count on a number line'],
      triangle_area: ['geometry', 'ms_geo_u5', 'Composite 2D Area, Perimeter & Circles', 'areaTwoDigit', '2-digit area-model multiplication'],
      median_data: ['geometry', 'ms_geo_u8', 'Dot-Plot & Box-Plot (Median & IQR)', 'line', 'Count on a number line'],
      triangle_angles: ['geometry', 'ms_geo_u4', 'Angle Relationships & Triangles', 'story', 'Find the change'],
      surface_area_prism: ['geometry', 'ms_geo_u6', '3D Prism Volume & Surface Area', 'areaTwoDigit', '2-digit area-model multiplication'],
      slope_two_points: ['geometry', 'ms_geo_u2', 'Rise/Run Slope Triangle', 'ratioRate', 'Ratios & unit rates'],
      linear_equation_model: ['geometry', 'ms_geo_u3', 'Slope-Intercept (y = mx + b)', 'linearEq', '1-step & 2-step linear equations'],
      iqr_data_spread: ['geometry', 'ms_geo_u8', 'Dot-Plot & Box-Plot (Median & IQR)', 'line', 'Count on a number line'],
    };
    var defaultRoutes = {
      rational_ops: { bridge: 'signed_integer_add', builder: 'fraction_unlike_sub', stretch: 'percent_multi_step' },
      proportions_algebra: { bridge: 'unit_rate', builder: 'two_step_equation', stretch: 'linear_inequality' },
      geometry_data: { bridge: 'coordinate_distance', builder: 'slope_two_points', stretch: 'iqr_data_spread' },
    };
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
      var missed = mine.filter(function (r) { return !r.correct; }).sort(function (a, b) { return (Number(a.zone) || 9) - (Number(b.zone) || 9); });
      var rKey = (missed[0] && missed[0].skill && skillRoutes[missed[0].skill]) ? missed[0].skill : defaultRoutes[sp.id][tr];
      var rt = skillRoutes[rKey] || skillRoutes.signed_integer_add;
      var secPath = 'packets-math-secondary.html#strand=' + rt[0] + '&unit=' + rt[1] + '&track=' + tr;
      var stuPath = 'packets-math-studio.html#from=placement&skill=' + rt[3];
      summaryTokens.push(sp.id + ':' + tr + ':' + correct + '/' + total);
      var info = trackInfo[tr];
      plainLines.push('- ' + sp.name + ': ' + info.full + ' (' + correct + '/' + total + ', ' + pct + '%)');
      plainLines.push('  Next Secondary Unit: ' + rt[1] + ' (' + rt[2] + ') -> ' + secPath);
      plainLines.push('  Math Intervention Studio Skill: ' + rt[3] + ' (' + rt[4] + ') -> ' + stuPath);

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

      grid.appendChild(el('div', { class: 'mp-strand-card', 'data-math-strand-result': sp.id, 'data-math-strand-track': tr, 'data-math-next-unit': rt[1], 'data-math-next-studio': rt[3] }, [
        el('div', { class: 'mp-strand-head' }, [
          el('h3', { class: 'mp-strand-name', text: sp.name }),
          el('span', { class: 'mp-strand-track', text: info.label + ' Track' }),
        ]),
        bar,
        el('p', { class: 'mp-strand-meta', text: 'Items right: ' + correct + ' of ' + total + ' (' + pct + '%) \u00b7 Suggested track: ' + info.full }),
        el('p', { class: 'mp-strand-meta', text: info.tip }),
        el('p', { class: 'mp-strand-meta', 'data-math-next-route': '1', text: 'Recommended Secondary Math unit: ' + rt[2] + ' (' + secPath + ') \u00b7 Math Intervention Studio: ' + rt[4] + ' (' + stuPath + ')' }),
      ]));
    });
    wrap.appendChild(grid);

    var hsRowsAll = rows.filter(function (r) { return r && (r.hsCeiling || /_(?:9|10)$/.test(String(r.id || ''))); });
    var hsRightAll = hsRowsAll.filter(function (r) { return !!r.correct; }).length;
    if (hsRowsAll.length > 0) {
      var hsReadyNow = (hsRightAll / hsRowsAll.length) >= 0.5;
      summaryTokens.push('hs:' + (hsReadyNow ? 'ready' : 'building') + ':' + hsRightAll + '/' + hsRowsAll.length);
      plainLines.push('Adaptive High-School Ceiling (' + hsRightAll + '/' + hsRowsAll.length + '): ' + (hsReadyNow ? 'HS Ready (Algebra 1 / Geometry / Algebra 2 stretch)' : 'Continue Core Secondary Stretch before HS Algebra 2'));
      wrap.appendChild(el('div', { class: 'mp-next-box', 'data-math-hs-ready': hsReadyNow ? '1' : '0' }, [
        el('strong', { text: hsReadyNow ? 'High-School Stretch Ready (Grades 9\u201312)' : 'Approaching High-School Stretch' }),
        el('span', { text: 'Adaptive ceiling score: ' + hsRightAll + ' of ' + hsRowsAll.length + ' HS items right. Explore Secondary Units 9\u201310 (Exponents/Radicals, Systems/Quadratics, Trig/3D Volume).' }),
      ]));
      if (hsReadyNow) {
        var capUnits = [];
        [
          ['rational_ops', 'ms_rat_u11', 'Rational Capstone: Exponentials & Logarithms (ms_rat_u11)'],
          ['proportions_algebra', 'ms_alg_u11', 'Algebra 2 Capstone: Polynomials & Rational Domain (ms_alg_u11)'],
          ['geometry_data', 'ms_geo_u11', 'Statistics Capstone: Normal Distribution & Z-Scores (ms_geo_u11)'],
        ].forEach(function (spec) {
          var stRows = hsRowsAll.filter(function (r) { return r.strand === spec[0]; });
          if (stRows.length >= 2 && stRows.every(function (r) { return !!r.correct; })) {
            capUnits.push(spec[2] + ' -> packets-math-secondary.html#strand=' + (spec[0] === 'rational_ops' ? 'rational' : (spec[0] === 'proportions_algebra' ? 'algebra' : 'geometry')) + '&unit=' + spec[1] + '&track=stretch');
          }
        });
        if (capUnits.length) {
          summaryTokens.push('capstone:' + capUnits.length);
          plainLines.push('Algebra 2 / Statistics Capstone Ready: ' + capUnits.join(' | '));
          wrap.appendChild(el('div', { class: 'mp-next-box', 'data-math-capstone': '1' }, [
            el('strong', { text: 'Algebra 2 / Statistics Capstone Ready (100% on HS Ceiling)' }),
            el('span', { text: 'Direct next-step Capstone units: ' + capUnits.join(' \u00b7 ') }),
          ]));
        }
      }
    }

    if (recommendBridge) {
      plainLines.push('Foundational Bridge Note: Zone 1 was below 60% in ' + bridgeStrandNames.join(', ') + ' \u2014 start with foundational Math Checks (packets-check.html), Math Fact Practice (packets-math-practice.html), or Visual Math Lessons (packets-math-routines.html).');
      wrap.appendChild(el('div', { class: 'mp-bridge-callout', 'data-foundational-bridge': '1', role: 'status' }, [
        el('strong', { text: 'Foundational Math Bridge Recommended' }),
        el('span', { text: 'Because foundational Zone 1 items were tricky today, pair your track with quick Visual Math Lessons (packets-math-routines.html), Math Fact Practice (packets-math-practice.html), or a short foundational Math Check (packets-check.html) to lock in core number operations with zero grade labels.' }),
      ]));
    }

    var diagCueMap = {
      diag_sign_error: ['Signed-number direction', 'Model positives and negatives on a number line or two-color chips before combining signs.'],
      diag_wrong_direction: ['Number-line direction', 'Move right when adding positive values and left when subtracting or adding negatives.'],
      diag_smaller_from_larger: ['Subtracting a negative', 'Rewrite a \u2212 (\u2212b) as a + b instead of subtracting the smaller digit from the larger.'],
      diag_whole_num_bias: ['Fraction & variable place value', 'Treat fractions as division (numerator \u00f7 denominator) and 3x as 3 \u00d7 x rather than joining digits.'],
      diag_digit_swap: ['Fraction-to-decimal conversion', 'Divide the numerator by the denominator (3 \u00f7 5 = 0.6) instead of rearranging digits.'],
      diag_decimal_place: ['Decimal place value', 'Align tenths and hundredths on a place-value chart when converting fractions or percents.'],
      diag_frac_add_den: ['Common denominators', 'Build equal-size fraction pieces before adding or subtracting numerators\u2014never combine denominators.'],
      diag_order_ops_ltr: ['Order of operations', 'Evaluate exponents and multiplication/division groups before adding or subtracting left to right.'],
      diag_pct_base: ['Percent base & multi-step percents', 'Find 10% and 5% of the current base; apply tax to the discounted price, not the original price.'],
      diag_wrong_inverse: ['Inverse operations & fraction division', 'Invert the divisor when dividing fractions (multiply by reciprocal) and use opposite operations on equations.'],
      diag_eq_inverse: ['Equation inverse steps', 'Undo addition/subtraction with the opposite operation on both sides of the equals sign.'],
      diag_one_side_only: ['Keep both sides balanced', 'Apply every operation to both sides of the equation to preserve equality.'],
      diag_forgot_divide: ['Finish the final division step', 'After isolating ax or finding rise/base\u00d7height, finish dividing to find a single unit or area.'],
      diag_distribute_second_term: ['Distribute to every term', 'Multiply the outside factor by every term inside the parentheses, including signed constants.'],
      diag_like_terms: ['Combine like terms only', 'Group variable terms separately from constant terms before adding coefficients.'],
      diag_inequality_flip_sign: ['Flip inequality on negative divide', 'When multiplying or dividing both sides by a negative number, reverse the inequality symbol.'],
      diag_ratio_scale: ['Proportional scaling (unit rate)', 'Find the unit rate for 1 first, then multiply both quantities by the same scale factor.'],
      diag_additive_equiv: ['Multiplicative vs. additive reasoning', 'Scale ratios by multiplying or dividing both quantities\u2014not by adding the same constant.'],
      diag_area_perimeter_swap: ['Area vs. perimeter / surface area vs. volume', 'Match the formula to what is measured: area covers flat squares, surface area sums all faces, volume fills 3D space.'],
      diag_area_partial: ['Count all faces of 3D prisms', 'A rectangular prism has 3 matching pairs of opposite faces (6 faces total).'],
      diag_missed_box: ['Include every face pair', 'Check top/bottom, front/back, and left/right areas so no pair is left out.'],
      diag_median_unsorted: ['Order data before finding median', 'Sort numbers from least to greatest before selecting the middle value.'],
      diag_data_measure: ['Distinguish mean, median, range, and IQR', 'Median is the sorted center; IQR is Q3 \u2212 Q1 (middle 50% spread), not the full range.'],
      diag_slope_inverted_run_rise: ['Slope is rise over run (\u0394y / \u0394x)', 'Put vertical change (\u0394y) in the numerator and horizontal change (\u0394x) in the denominator, and match rate to the variable term.'],
      diag_wrong_operation: ['Match operation to context', 'Verify whether the problem combines, removes, scales, or compares quantities before computing.'],
      diag_add_not_mul: ['Multiplication & powers vs. addition', 'Remember 3x means 3 \u00d7 x and 2\u00b2 means 2 \u00d7 2, not repeated addition of mismatched terms.'],
      diag_regroup_borrow: ['Subtraction regrouping check', 'Verify borrowing across tens/hundreds by adding your answer back to the subtracted number.'],
      diag_wrong_quantity: ['Answer the target question', 'Re-read the final question (e.g., remaining angle from 180\u00b0 or full distance across zero).'],
    };
    var diagTotals = Object.create(null);
    rows.forEach(function (r) {
      if (r && !r.correct && r.diag) diagTotals[r.diag] = (diagTotals[r.diag] || 0) + 1;
    });
    var topDiags = Object.keys(diagTotals)
      .sort(function (a, b) { return diagTotals[b] - diagTotals[a] || a.localeCompare(b); })
      .slice(0, 4);
    if (topDiags.length) {
      var dRef = ctx.root && ctx.root.ownerDocument ? ctx.root.ownerDocument : document;
      var wRef = dRef && dRef.defaultView;
      var miLib = wRef && wRef.AlloPacketMathInstruction;
      var diagNodes = [el('strong', { text: 'Top Misconception Focus Cues' })];
      plainLines.push('Top Misconception Focus Cues:');
      topDiags.forEach(function (code) {
        var resolved = (miLib && typeof miLib.resolveDiagCoaching === 'function') ? miLib.resolveDiagCoaching(code) : null;
        var fbCue = diagCueMap[code];
        var label = (resolved && (resolved.title || resolved.label)) || (fbCue ? fbCue[0] : code);
        var cue = (resolved && (resolved.cue || resolved.concrete || resolved.coach)) || (fbCue ? fbCue[1] : 'Review this pattern with a visual model before timed practice.');
        var cnt = diagTotals[code];
        plainLines.push('- ' + label + ' (' + code + ', ' + cnt + 'x): ' + cue);
        diagNodes.push(el('p', { class: 'mp-strand-meta', 'data-mp-diag-code': code, text: label + ' (' + cnt + (cnt === 1 ? ' item' : ' items') + '): ' + cue }));
      });
      wrap.appendChild(el('div', { class: 'mp-next-box', 'data-math-placement-diags': '1' }, diagNodes));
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

    function activeLangCode() {
      try {
        var dRef = ctx.root && ctx.root.ownerDocument ? ctx.root.ownerDocument : document;
        var bar = dRef && dRef.querySelector ? dRef.querySelector('[data-bilingual-bar]') : null;
        var btn = bar && bar.querySelector ? bar.querySelector('button[data-bilingual-lang][aria-pressed="true"]') : null;
        var code = btn ? String(btn.getAttribute('data-bilingual-lang') || '').split(/[-_]/)[0].toLowerCase() : '';
        return code && code !== 'en' ? code : 'en';
      } catch (_) {
        return 'en';
      }
    }

    function speakLocalOnly(textToSpeak, btnEl) {
      try {
        var lang = activeLangCode();
        var speechStr = (lang !== 'en' && activeItem.spokenByLang && activeItem.spokenByLang[lang])
          ? activeItem.spokenByLang[lang]
          : (activeItem.spokenPrompt || formatMathSpeech(textToSpeak));
        if (typeof ctx.speakText === 'function') {
          ctx.speakText(speechStr, btnEl || null);
          if (typeof ctx.support === 'function') ctx.support('readaloud');
          return true;
        }
        var winRef = ctx.root && ctx.root.ownerDocument && ctx.root.ownerDocument.defaultView;
        var synth = winRef && winRef.speechSynthesis;
        var Utt = winRef && winRef.SpeechSynthesisUtterance;
        if (!synth || !Utt || typeof synth.speak !== 'function') return false;
        var voices = typeof synth.getVoices === 'function' ? synth.getVoices() : [];
        var localVoices = (voices || []).filter(function (v) { return v && v.localService === true; });
        var langRe = lang !== 'en' ? new RegExp('^' + lang + '\\b', 'i') : null;
        var chosen = (langRe && localVoices.filter(function (v) { return langRe.test(String(v.lang || '')); })[0])
          || localVoices.filter(function (v) { return /^en\b/i.test(String(v.lang || '')); })[0]
          || localVoices[0] || null;
        if (!chosen) return false;
        if (typeof synth.cancel === 'function') synth.cancel();
        var u = new Utt(speechStr);
        u.voice = chosen;
        u.lang = chosen.lang || 'en-US';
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
    var isAdaptive = opts.adaptive === true;
    var prepOneItem = function (it, extra) {
      var prefix = STRAND_META[it.strand] ? STRAND_META[it.strand].prefix : 'ms_rat_';
      var rawVisSvg = buildPlacementItemSvg(it);
      var visSvg = rawVisSvg ? rawVisSvg.replace(/\s+xmlns="[^"]*"/gi, '') : '';
      var visTable = buildPlacementVisualTable(it);
      return Object.assign({}, it, {
        choices: arrangeChoices(it),
        word: prefix + 'z' + it.zone,
        maxAttempts: 1,
        visualSvg: visSvg || undefined,
        visualTable: visTable || undefined,
      }, extra || {});
    };
    var items;
    if (isAdaptive) {
      items = [];
      ['rational_ops', 'proportions_algebra', 'geometry_data'].forEach(function (stId, sIdx) {
        var cfg = MST_CONFIG[stId];
        cfg.routing.forEach(function (rid, rIdx) {
          var baseIt = placementItemById(rid);
          if (!baseIt) return;
          items.push(prepOneItem(baseIt, {
            mstRouting: true,
            introNotice: (sIdx === 0 && rIdx === 0)
              ? 'Adaptive 3-Strand Math Practice-Track Finder (15 items, ~6\u20138 minutes, not a standardized test). Each strand routes dynamically from Bridge through High-School Stretch.'
              : undefined,
          }));
        });
        for (var slot = 0; slot < 2; slot++) {
          var bIt = placementItemById(cfg.panels.bridge[slot]);
          var mIt = placementItemById(cfg.panels.builder[slot]);
          var sIt = placementItemById(cfg.panels.stretch[slot]);
          var fallbackIt = mIt || bIt || sIt;
          items.push(Object.assign(prepOneItem(fallbackIt), {
            id: STRAND_META[stId].prefix + 'mst_p' + (slot + 1),
            mstSlot: slot + 1,
            mstPanels: {
              bridge: prepOneItem(bIt),
              builder: prepOneItem(mIt),
              stretch: prepOneItem(sIt),
            },
          }));
        }
      });
    } else {
      items = PLACEMENT_ITEMS.map(function (it, idx) {
        return prepOneItem(it, {
          introNotice: idx === 0
            ? 'Informal Math Practice-Track Finder (about 10\u201312 minutes, not a standardized test). Answer each question once to see your independent starting track across Rational & Integer Operations, Proportions & Algebra, and Linear, Geometry & Data.'
            : undefined,
        });
      });
    }
    var title = str(opts.title, 80) || (isAdaptive ? 'Adaptive 3-Strand Math Practice-Track Check (15 Items)' : '3-Strand Math Practice-Track Check');
    var lesson = {
      schema: 'alloflow-take-home-lesson/v2',
      lessonId: isAdaptive ? 'hs-math-placement-mst-v1' : 'hs-math-placement-v1',
      revision: 'm' + fnv1a(title + ':' + items.length + ':' + (isAdaptive ? 'mst' : 'fix')),
      title: title,
      mode: 'practice',
      measure: MEASURE,
      learner: str(opts.learner || opts.codeName || '', 40) || undefined,
      blocks: [
        { activity: 'math_placement_item', title: title, items: items },
        { activity: 'math_placement_summary', title: 'Per-Strand Math Track Card', items: [{ id: 'ms_pl_summary', word: MEASURE }] },
      ],
      meta: {
        kind: 'hs_math_placement',
        version: VERSION,
        measure: MEASURE,
        adaptive: isAdaptive,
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

  function normalizeHomeLangs(opts) {
    var raw = opts && (opts.homeLanguages != null ? opts.homeLanguages : opts.homeLang);
    var arr = Array.isArray(raw) ? raw : (typeof raw === 'string' && raw.trim() ? [raw] : []);
    var out = [];
    arr.forEach(function (c) {
      var code = String(c || '').trim().toLowerCase().split(/[-_]/)[0];
      if (code && code !== 'en' && out.indexOf(code) < 0 && out.length < 4) out.push(code);
    });
    return out;
  }

  function resolvePlacementGlossary(langs, opts, sb) {
    if (!langs || !langs.length) return undefined;
    if (opts && (opts.includeGlossary === false || opts.bilingualGlossary === false)) return undefined;
    if (opts && opts.bilingualGlossary && typeof opts.bilingualGlossary === 'object' && !Array.isArray(opts.bilingualGlossary)) {
      return opts.bilingualGlossary;
    }
    if (sb && typeof sb.getMathGlossary === 'function') {
      try {
        var g = sb.getMathGlossary('placement', langs);
        if (g && g.glossary && Object.keys(g.glossary).length) return g.glossary;
      } catch (_) {}
    }
    return undefined;
  }

  function localizedSpokenFallback(rawPrompt, langCode, sb) {
    var ops = sb && typeof sb.getMathSpokenOperators === 'function' ? sb.getMathSpokenOperators(langCode) : null;
    if (!ops) return '';
    return String(rawPrompt || '')
      .replace(/(\d+)\s*\/\s*(\d+)/g, '$1 ' + (ops.over || 'over') + ' $2')
      .replace(/(^|[\s(=])\u2212(\d)/g, '$1' + (ops.negative || 'negative') + ' $2')
      .replace(/\u2212/g, ' ' + (ops.minus || 'minus') + ' ')
      .replace(/\u00d7/g, ' ' + (ops.times || 'times') + ' ')
      .replace(/\u00f7/g, ' ' + (ops.divided_by || 'divided by') + ' ')
      .replace(/\u2264/g, ' ' + (ops.less_or_equal || 'is less than or equal to') + ' ')
      .replace(/\u2265/g, ' ' + (ops.greater_or_equal || 'is greater than or equal to') + ' ')
      .replace(/\u00b2/g, ' ' + (ops.squared || 'squared'))
      .replace(/\u00b3/g, ' ' + (ops.cubed || 'cubed'))
      .replace(/=/g, ' ' + (ops.equals || 'equals') + ' ')
      .replace(/\+/g, ' ' + (ops.plus || 'plus') + ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function attachSpokenPrompts(lesson, loader, opts, sb) {
    var audioStore = (opts && opts.readAloudClips) || (root && root.AlloPacketReadAloudClips && root.AlloPacketReadAloudClips.math_secondary) || null;
    var mr = (opts && opts.mathRender) || (root && root.AlloPacketMathRender) || null;
    var langs = normalizeHomeLangs(opts);
    if (!lesson || !Array.isArray(lesson.blocks) || (!mr && !(audioStore && audioStore.spoken) && !langs.length)) return lesson;
    var keyFn = loader && typeof loader.readAloudClipKey === 'function' ? loader.readAloudClipKey : null;
    var copy = JSON.parse(JSON.stringify(lesson));
    copy.blocks.forEach(function (blk) {
      (blk.items || []).forEach(function (it) {
        if (!it || !it.prompt) return;
        // Always preserve English spokenPrompt so all 66 embedded Vertex AI Kore MP3 clips match cleanly.
        if (!it.spokenPrompt) {
          if (audioStore && audioStore.spoken && keyFn) {
            var k = keyFn(it.prompt);
            if (k && audioStore.spoken[k]) it.spokenPrompt = audioStore.spoken[k];
          }
          if (!it.spokenPrompt && mr && typeof mr.toSpokenMath === 'function') {
            try { it.spokenPrompt = mr.toSpokenMath(it.prompt, 'en', sb); } catch (_) {}
          }
        }
        // Attach 14-language spoken-math fallback per selected home language for live bilingual switching.
        if (langs.length) {
          var byLang = {};
          langs.forEach(function (code) {
            var sp = '';
            if (mr && typeof mr.toSpokenMath === 'function') {
              try { sp = mr.toSpokenMath(it.prompt, code, sb); } catch (_) {}
            }
            if (!sp) sp = localizedSpokenFallback(it.prompt, code, sb);
            if (sp) byLang[code] = sp;
          });
          if (Object.keys(byLang).length) it.spokenByLang = byLang;
        }
      });
    });
    return copy;
  }

  // Pure-SVG essential stimuli for visual placement items (Check-mode zero-hint hygiene:
  // displays only the mathematical figure/scale from the prompt, never answers or hints).
  var SVG_NS = ['http:', '', 'www.w3.org', '2000', 'svg'].join('/');

  function escSvg(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function svgFrame(w, h, body, ariaLabel) {
    return '<svg xmlns="' + SVG_NS + '" viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" role="img" focusable="false" aria-label="' + escSvg(ariaLabel || 'Math diagram') + '">'
      + '<rect x="0" y="0" width="' + w + '" height="' + h + '" rx="6" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.2"/>'
      + body + '</svg>';
  }

  function buildPlacementItemSvg(item) {
    if (!item || typeof item !== 'object') return '';
    var id = String(item.id || '');
    if (id === 'ms_rat_1') {
      // Open number line -10 to 14 with -7 marked (no jump/answer shown)
      var ticks = '<line x1="20" y1="50" x2="320" y2="50" stroke="#0f172a" stroke-width="2"/>';
      for (var t = -10; t <= 14; t += 2) {
        var tx = (24 + ((t + 10) / 24) * 292).toFixed(1);
        var z = t === 0;
        ticks += '<line x1="' + tx + '" y1="' + (z ? 40 : 44) + '" x2="' + tx + '" y2="' + (z ? 60 : 56) + '" stroke="#0f172a" stroke-width="' + (z ? 2.2 : 1.2) + '"/>';
        ticks += '<text x="' + tx + '" y="74" font-family="Arial,sans-serif" font-size="10.5" text-anchor="middle" fill="#0f172a">' + (t < 0 ? '\u2212' + Math.abs(t) : String(t)) + '</text>';
      }
      var sx = (24 + ((-7 + 10) / 24) * 292).toFixed(1);
      ticks += '<circle cx="' + sx + '" cy="50" r="4.5" fill="#1d4ed8"/>';
      ticks += '<text x="' + sx + '" y="32" font-family="Arial,sans-serif" font-size="11" font-weight="700" text-anchor="middle" fill="#1d4ed8">\u22127\u00b0C</text>';
      return svgFrame(340, 88, ticks, 'Open number line from -10 to 14 with -7 degrees Celsius marked');
    }
    if (id === 'ms_alg_4') {
      // Blank distributive area box 3(2x - 4) with ? placeholders
      return svgFrame(300, 118,
        '<text x="34" y="72" font-family="Arial,sans-serif" font-size="14" font-weight="700" text-anchor="middle" fill="#0f172a">3</text>'
        + '<text x="115" y="26" font-family="Arial,sans-serif" font-size="14" font-weight="700" text-anchor="middle" fill="#0f172a">2x</text>'
        + '<text x="225" y="26" font-family="Arial,sans-serif" font-size="14" font-weight="700" text-anchor="middle" fill="#0f172a">\u22124</text>'
        + '<rect x="60" y="36" width="110" height="64" fill="#f8fafc" stroke="#1e293b" stroke-width="2"/>'
        + '<rect x="170" y="36" width="110" height="64" fill="#f8fafc" stroke="#1e293b" stroke-width="2"/>'
        + '<text x="115" y="73" font-family="Arial,sans-serif" font-size="13" text-anchor="middle" fill="#64748b">?</text>'
        + '<text x="225" y="73" font-family="Arial,sans-serif" font-size="13" text-anchor="middle" fill="#64748b">?</text>',
        'Distributive area box for 3 times 2x minus 4 with two unknown cells');
    }
    if (id === 'ms_alg_6') {
      // Scale bar stimulus: 2 cm = 15 km vs 7 cm = ? km
      return svgFrame(320, 86,
        '<text x="18" y="24" font-family="Arial,sans-serif" font-size="11.5" font-weight="700" fill="#0f172a">Map Scale: 2 cm = 15 km</text>'
        + '<rect x="18" y="34" width="76" height="16" fill="#e2e8f0" stroke="#0f172a" stroke-width="1.5"/>'
        + '<text x="56" y="46" font-family="Arial,sans-serif" font-size="10.5" text-anchor="middle" fill="#0f172a">2 cm (15 km)</text>'
        + '<rect x="18" y="56" width="266" height="16" fill="#f8fafc" stroke="#1d4ed8" stroke-width="1.6"/>'
        + '<text x="151" y="68" font-family="Arial,sans-serif" font-size="10.5" font-weight="700" text-anchor="middle" fill="#1d4ed8">7 cm (? km)</text>',
        'Map scale bar comparing 2 cm equal to 15 km with 7 cm');
    }
    if (id === 'ms_alg_8') {
      // Blank number line -6 to 6 for inequality scratch work
      var nOut = '<line x1="20" y1="42" x2="320" y2="42" stroke="#0f172a" stroke-width="2"/>';
      for (var iv = -6; iv <= 6; iv++) {
        var ix = (26 + ((iv + 6) / 12) * 288).toFixed(1);
        nOut += '<line x1="' + ix + '" y1="' + (iv === 0 ? 33 : 37) + '" x2="' + ix + '" y2="' + (iv === 0 ? 51 : 47) + '" stroke="#0f172a" stroke-width="' + (iv === 0 ? 2 : 1.2) + '"/>';
        nOut += '<text x="' + ix + '" y="65" font-family="Arial,sans-serif" font-size="10.5" text-anchor="middle" fill="#0f172a">' + (iv < 0 ? '\u2212' + Math.abs(iv) : String(iv)) + '</text>';
      }
      return svgFrame(340, 78, nOut, 'Blank number line from -6 to 6');
    }
    if (id === 'ms_geo_1') {
      // Coordinate grid showing (2, -3) and (2, 5)
      var g1 = '';
      var gx1 = function (x) { return 48 + ((x + 2) / 8) * 184; };
      var gy1 = function (y) { return 156 - ((y + 4) / 10) * 130; };
      for (var x1 = -2; x1 <= 6; x1++) {
        var px1 = gx1(x1).toFixed(1);
        g1 += '<line x1="' + px1 + '" y1="26" x2="' + px1 + '" y2="156" stroke="' + (x1 === 0 ? '#0f172a' : '#cbd5e1') + '" stroke-width="' + (x1 === 0 ? 2 : 1) + '"/>';
        if (x1 % 2 === 0) g1 += '<text x="' + px1 + '" y="170" font-family="Arial,sans-serif" font-size="10.5" text-anchor="middle" fill="#0f172a">' + (x1 < 0 ? '\u2212' + Math.abs(x1) : String(x1)) + '</text>';
      }
      for (var y1 = -4; y1 <= 6; y1 += 2) {
        var py1 = gy1(y1).toFixed(1);
        g1 += '<line x1="48" y1="' + py1 + '" x2="232" y2="' + py1 + '" stroke="' + (y1 === 0 ? '#0f172a' : '#cbd5e1') + '" stroke-width="' + (y1 === 0 ? 2 : 1) + '"/>';
        g1 += '<text x="40" y="' + (Number(py1) + 4).toFixed(1) + '" font-family="Arial,sans-serif" font-size="10.5" text-anchor="end" fill="#0f172a">' + (y1 < 0 ? '\u2212' + Math.abs(y1) : String(y1)) + '</text>';
      }
      var ax1 = gx1(2).toFixed(1), ay1 = gy1(-3).toFixed(1), by1 = gy1(5).toFixed(1);
      g1 += '<line x1="' + ax1 + '" y1="' + ay1 + '" x2="' + ax1 + '" y2="' + by1 + '" stroke="#1d4ed8" stroke-width="2" stroke-dasharray="4 3"/>';
      g1 += '<circle cx="' + ax1 + '" cy="' + ay1 + '" r="4.5" fill="#1d4ed8"/><text x="' + (Number(ax1) + 8).toFixed(1) + '" y="' + (Number(ay1) + 4).toFixed(1) + '" font-family="Arial,sans-serif" font-size="11" font-weight="700" fill="#1d4ed8">(2, \u22123)</text>';
      g1 += '<circle cx="' + ax1 + '" cy="' + by1 + '" r="4.5" fill="#1d4ed8"/><text x="' + (Number(ax1) + 8).toFixed(1) + '" y="' + (Number(by1) + 4).toFixed(1) + '" font-family="Arial,sans-serif" font-size="11" font-weight="700" fill="#1d4ed8">(2, 5)</text>';
      return svgFrame(276, 182, g1, 'Coordinate grid showing points (2, -3) and (2, 5) connected by a dashed line');
    }
    if (id === 'ms_geo_2') {
      // Triangle with base 10 cm and dashed altitude height 6 cm
      return svgFrame(260, 130,
        '<polygon points="36,104 224,104 146,24" fill="#f8fafc" stroke="#0f172a" stroke-width="2"/>'
        + '<line x1="146" y1="24" x2="146" y2="104" stroke="#1d4ed8" stroke-width="1.8" stroke-dasharray="4 3"/>'
        + '<rect x="146" y="94" width="10" height="10" fill="none" stroke="#1d4ed8" stroke-width="1.4"/>'
        + '<text x="130" y="121" font-family="Arial,sans-serif" font-size="12" font-weight="700" text-anchor="middle" fill="#0f172a">base = 10 cm</text>'
        + '<text x="154" y="68" font-family="Arial,sans-serif" font-size="12" font-weight="700" fill="#1d4ed8">h = 6 cm</text>',
        'Triangle with base 10 cm and dashed height 6 cm');
    }
    if (id === 'ms_geo_4') {
      // Triangle with interior angles 48 deg, 67 deg, and ?
      return svgFrame(260, 128,
        '<polygon points="36,104 224,104 136,24" fill="#f8fafc" stroke="#0f172a" stroke-width="2"/>'
        + '<text x="68" y="96" font-family="Arial,sans-serif" font-size="12" font-weight="700" fill="#0f172a">48\u00b0</text>'
        + '<text x="180" y="96" font-family="Arial,sans-serif" font-size="12" font-weight="700" fill="#0f172a">67\u00b0</text>'
        + '<text x="136" y="48" font-family="Arial,sans-serif" font-size="13" font-weight="700" text-anchor="middle" fill="#1d4ed8">?</text>',
        'Triangle with interior angles 48 degrees, 67 degrees, and one unknown angle');
    }
    if (id === 'ms_geo_5') {
      // Isometric rectangular prism 5 in x 4 in x 3 in
      return svgFrame(260, 134,
        '<rect x="44" y="48" width="120" height="62" fill="#f8fafc" stroke="#0f172a" stroke-width="2"/>'
        + '<polygon points="44,48 84,22 204,22 164,48" fill="#e2e8f0" stroke="#0f172a" stroke-width="2"/>'
        + '<polygon points="164,48 204,22 204,84 164,110" fill="#f1f5f9" stroke="#0f172a" stroke-width="2"/>'
        + '<text x="104" y="125" font-family="Arial,sans-serif" font-size="12" font-weight="700" text-anchor="middle" fill="#0f172a">5 in</text>'
        + '<text x="192" y="106" font-family="Arial,sans-serif" font-size="12" font-weight="700" fill="#0f172a">4 in</text>'
        + '<text x="210" y="58" font-family="Arial,sans-serif" font-size="12" font-weight="700" fill="#0f172a">3 in</text>',
        'Rectangular prism with dimensions 5 in by 4 in by 3 in');
    }
    if (id === 'ms_geo_6') {
      // Quadrant-1 grid with line through (1, 4) and (5, 16)
      var g6 = '';
      var gx6 = function (x) { return 44 + (x / 6) * 204; };
      var gy6 = function (y) { return 154 - (y / 18) * 124; };
      for (var x6 = 0; x6 <= 6; x6++) {
        var px6 = gx6(x6).toFixed(1);
        g6 += '<line x1="' + px6 + '" y1="30" x2="' + px6 + '" y2="154" stroke="' + (x6 === 0 ? '#0f172a' : '#cbd5e1') + '" stroke-width="' + (x6 === 0 ? 2 : 1) + '"/>';
        g6 += '<text x="' + px6 + '" y="169" font-family="Arial,sans-serif" font-size="10.5" text-anchor="middle" fill="#0f172a">' + x6 + '</text>';
      }
      for (var y6 = 0; y6 <= 18; y6 += 3) {
        var py6 = gy6(y6).toFixed(1);
        g6 += '<line x1="44" y1="' + py6 + '" x2="248" y2="' + py6 + '" stroke="' + (y6 === 0 ? '#0f172a' : '#cbd5e1') + '" stroke-width="' + (y6 === 0 ? 2 : 1) + '"/>';
        g6 += '<text x="36" y="' + (Number(py6) + 4).toFixed(1) + '" font-family="Arial,sans-serif" font-size="10.5" text-anchor="end" fill="#0f172a">' + y6 + '</text>';
      }
      var lx1 = gx6(1).toFixed(1), ly1 = gy6(4).toFixed(1), lx2 = gx6(5).toFixed(1), ly2 = gy6(16).toFixed(1);
      g6 += '<line x1="' + lx1 + '" y1="' + ly1 + '" x2="' + lx2 + '" y2="' + ly2 + '" stroke="#1d4ed8" stroke-width="2.2"/>';
      g6 += '<circle cx="' + lx1 + '" cy="' + ly1 + '" r="4.5" fill="#1d4ed8"/><text x="' + (Number(lx1) + 7).toFixed(1) + '" y="' + (Number(ly1) + 12).toFixed(1) + '" font-family="Arial,sans-serif" font-size="11" font-weight="700" fill="#1d4ed8">(1, 4)</text>';
      g6 += '<circle cx="' + lx2 + '" cy="' + ly2 + '" r="4.5" fill="#1d4ed8"/><text x="' + (Number(lx2) - 44).toFixed(1) + '" y="' + (Number(ly2) - 6).toFixed(1) + '" font-family="Arial,sans-serif" font-size="11" font-weight="700" fill="#1d4ed8">(5, 16)</text>';
      return svgFrame(276, 182, g6, 'Quadrant 1 coordinate grid with a line through points (1, 4) and (5, 16)');
    }
    if (id === 'ms_geo_8') {
      // Dot plot for ordered data set 4, 6, 8, 10, 12, 16, 20 (no quartiles marked)
      var vals = [4, 6, 8, 10, 12, 16, 20];
      var dOut = '<line x1="20" y1="62" x2="310" y2="62" stroke="#0f172a" stroke-width="2"/>';
      for (var dv = 4; dv <= 20; dv += 2) {
        var dx = (28 + ((dv - 4) / 16) * 274).toFixed(1);
        dOut += '<line x1="' + dx + '" y1="57" x2="' + dx + '" y2="67" stroke="#0f172a" stroke-width="1.2"/>';
        dOut += '<text x="' + dx + '" y="80" font-family="Arial,sans-serif" font-size="10.5" text-anchor="middle" fill="#0f172a">' + dv + '</text>';
      }
      vals.forEach(function (v) {
        var vx = (28 + ((v - 4) / 16) * 274).toFixed(1);
        dOut += '<circle cx="' + vx + '" cy="46" r="4.5" fill="#1d4ed8"/>';
      });
      return svgFrame(330, 92, dOut, 'Dot plot of values 4, 6, 8, 10, 12, 16, and 20');
    }
    if (id === 'ms_alg_9') {
      // Two-line linear systems intersection graph for x + y = 10 and x - y = 4 (unlabeled intersection dot at (7, 3))
      var gx9 = function (x) { return 42 + (x / 10) * 200; };
      var gy9 = function (y) { return 154 - (y / 10) * 124; };
      var g9 = '';
      for (var x9 = 0; x9 <= 10; x9 += 2) {
        var px9 = gx9(x9).toFixed(1);
        g9 += '<line x1="' + px9 + '" y1="30" x2="' + px9 + '" y2="154" stroke="' + (x9 === 0 ? '#0f172a' : '#cbd5e1') + '" stroke-width="' + (x9 === 0 ? 2 : 1) + '"/>';
        g9 += '<text x="' + px9 + '" y="170" font-family="Arial,sans-serif" font-size="10" text-anchor="middle" fill="#0f172a">' + x9 + '</text>';
      }
      for (var y9 = 0; y9 <= 10; y9 += 2) {
        var py9 = gy9(y9).toFixed(1);
        g9 += '<line x1="42" y1="' + py9 + '" x2="242" y2="' + py9 + '" stroke="' + (y9 === 0 ? '#0f172a' : '#cbd5e1') + '" stroke-width="' + (y9 === 0 ? 2 : 1) + '"/>';
        g9 += '<text x="34" y="' + (Number(py9) + 3.5).toFixed(1) + '" font-family="Arial,sans-serif" font-size="10" text-anchor="end" fill="#0f172a">' + y9 + '</text>';
      }
      // Line 1: x + y = 10 from (0,10) to (10,0)
      g9 += '<line x1="' + gx9(0).toFixed(1) + '" y1="' + gy9(10).toFixed(1) + '" x2="' + gx9(10).toFixed(1) + '" y2="' + gy9(0).toFixed(1) + '" stroke="#1d4ed8" stroke-width="2.2"/>';
      g9 += '<text x="98" y="21" font-family="Arial,sans-serif" font-size="10.5" font-weight="700" text-anchor="middle" fill="#1d4ed8">x + y = 10</text>';
      // Line 2: x - y = 4 from (4,0) to (10,6)
      g9 += '<line x1="' + gx9(4).toFixed(1) + '" y1="' + gy9(0).toFixed(1) + '" x2="' + gx9(10).toFixed(1) + '" y2="' + gy9(6).toFixed(1) + '" stroke="#0f766e" stroke-width="2.2" stroke-dasharray="5 3"/>';
      g9 += '<text x="206" y="21" font-family="Arial,sans-serif" font-size="10.5" font-weight="700" text-anchor="middle" fill="#0f766e">x \u2212 y = 4</text>';
      // Unlabeled intersection marker at (7, 3) so student reads/solves without spoiling answer
      g9 += '<circle cx="' + gx9(7).toFixed(1) + '" cy="' + gy9(3).toFixed(1) + '" r="5" fill="#ffffff" stroke="#0f172a" stroke-width="2.2"/>';
      g9 += '<text x="' + (gx9(7) + 14).toFixed(1) + '" y="' + (gy9(3) - 6).toFixed(1) + '" font-family="Arial,sans-serif" font-size="11" font-weight="700" fill="#0f172a">(?, ?)</text>';
      return svgFrame(276, 182, g9, 'Coordinate graph of lines x + y = 10 and x - y = 4 meeting at an unmarked intersection');
    }
    if (id === 'ms_alg_10') {
      // Parabola intercepts graph for y = x^2 + 5x - 14 (roots at x = -7 and x = 2, unmarked hollow dots)
      var gx10 = function (x) { return 168 + x * 14; };
      var gy10 = function (y) { return 72 - y * 3.6; };
      var g10 = '';
      // Light gridlines
      for (var x10 = -8; x10 <= 4; x10 += 2) {
        var px10 = gx10(x10).toFixed(1);
        g10 += '<line x1="' + px10 + '" y1="24" x2="' + px10 + '" y2="156" stroke="' + (x10 === 0 ? '#0f172a' : '#e2e8f0') + '" stroke-width="' + (x10 === 0 ? 2 : 1) + '"/>';
      }
      g10 += '<line x1="36" y1="72" x2="254" y2="72" stroke="#0f172a" stroke-width="2"/>';
      g10 += '<text x="258" y="75" font-family="Arial,sans-serif" font-size="10.5" font-weight="700" fill="#0f172a">x</text>';
      g10 += '<text x="174" y="22" font-family="Arial,sans-serif" font-size="10.5" font-weight="700" fill="#0f172a">y</text>';
      g10 += '<text x="140" y="16" font-family="Arial,sans-serif" font-size="10.5" font-weight="700" text-anchor="middle" fill="#1d4ed8">y = x\u00b2 + 5x \u2212 14</text>';
      // Quadratic curve sampled from x = -8 (y = 10) to x = 3 (y = 10), vertex at (-2.5, -20.25)
      var pts10 = [];
      for (var tx10 = -8; tx10 <= 3; tx10 += 0.5) {
        var ty10 = tx10 * tx10 + 5 * tx10 - 14;
        pts10.push((tx10 === -8 ? 'M' : 'L') + gx10(tx10).toFixed(1) + ' ' + gy10(ty10).toFixed(1));
      }
      g10 += '<path d="' + pts10.join(' ') + '" fill="none" stroke="#1d4ed8" stroke-width="2.2"/>';
      // Unlabeled x-intercept markers at (-7, 0) and (2, 0)
      g10 += '<circle cx="' + gx10(-7).toFixed(1) + '" cy="72" r="4.5" fill="#ffffff" stroke="#0f172a" stroke-width="2"/>';
      g10 += '<circle cx="' + gx10(2).toFixed(1) + '" cy="72" r="4.5" fill="#ffffff" stroke="#0f172a" stroke-width="2"/>';
      g10 += '<text x="' + gx10(-7).toFixed(1) + '" y="61" font-family="Arial,sans-serif" font-size="10" font-weight="700" text-anchor="middle" fill="#0f172a">r\u2081</text>';
      g10 += '<text x="' + gx10(2).toFixed(1) + '" y="61" font-family="Arial,sans-serif" font-size="10" font-weight="700" text-anchor="middle" fill="#0f172a">r\u2082</text>';
      return svgFrame(280, 174, g10, 'Coordinate graph of parabola y = x squared + 5x - 14 with two unmarked x-intercepts');
    }
    if (id === 'ms_geo_9') {
      // Right triangle 6-8-10 for sin(theta)
      return svgFrame(250, 146,
        '<polygon points="48,118 48,30 198,118" fill="#f8fafc" stroke="#0f172a" stroke-width="2"/>'
        + '<rect x="48" y="104" width="14" height="14" fill="none" stroke="#0f172a" stroke-width="1.5"/>'
        + '<text x="28" y="78" font-family="Arial,sans-serif" font-size="12" font-weight="700" text-anchor="middle" fill="#0f172a">6</text>'
        + '<text x="122" y="136" font-family="Arial,sans-serif" font-size="12" font-weight="700" text-anchor="middle" fill="#0f172a">8</text>'
        + '<text x="136" y="66" font-family="Arial,sans-serif" font-size="12" font-weight="700" fill="#1d4ed8">10</text>'
        + '<text x="164" y="112" font-family="Arial,sans-serif" font-size="12" font-weight="700" fill="#1d4ed8">\u03b8</text>',
        'Right triangle with legs 6 and 8, hypotenuse 10, and angle theta');
    }
    if (id === 'ms_geo_10') {
      // Cylinder r = 3 cm, h = 10 cm (monochrome static SVG)
      return svgFrame(230, 144,
        '<rect x="58" y="34" width="92" height="74" fill="#f8fafc" stroke="#0f172a" stroke-width="2"/>'
        + '<line x1="104" y1="34" x2="150" y2="34" stroke="#1d4ed8" stroke-width="2"/>'
        + '<circle cx="104" cy="34" r="3" fill="#0f172a"/>'
        + '<text x="127" y="24" font-family="Arial,sans-serif" font-size="11.5" font-weight="700" text-anchor="middle" fill="#1d4ed8">r = 3 cm</text>'
        + '<text x="184" y="76" font-family="Arial,sans-serif" font-size="11.5" font-weight="700" text-anchor="middle" fill="#0f172a">h = 10 cm</text>',
        'Cylinder with radius 3 cm and height 10 cm');
    }
    return '';
  }

  function buildPlacementVisualTable(item) {
    if (!item || typeof item !== 'object') return null;
    var id = String(item.id || '');
    var MAP = {
      ms_rat_1: {
        kind: 'number-line',
        caption: 'Open number line stimulus',
        summary: 'Open number line from -10 to 14 with -7 degrees Celsius marked. No jump or final answer is shown.',
        headers: ['Feature', 'Shown value'],
        rows: [['Scale range', '-10 to 14 (step 2)'], ['Marked point', '-7 degrees C'], ['Result', 'Not shown in visual stimulus']],
      },
      ms_alg_4: {
        kind: 'area-box',
        caption: 'Distributive area box stimulus',
        summary: 'Two-part distributive area box with outer factor 3 and top terms 2x and -4. Both inner partial products are marked ?.',
        headers: ['Part', 'Shown label'],
        rows: [['Outer factor', '3'], ['Top term 1', '2x'], ['Top term 2', '-4'], ['Inner cells', '? and ? (Not shown in visual stimulus)']],
      },
      ms_alg_6: {
        kind: 'scale-bar',
        caption: 'Map scale bar stimulus',
        summary: 'Two aligned map scale bars comparing 2 cm equal to 15 km against 7 cm with an unknown distance.',
        headers: ['Bar', 'Map length', 'Ground distance'],
        rows: [['Known scale bar', '2 cm', '15 km'], ['Target bar', '7 cm', '? km (Not shown in visual stimulus)']],
      },
      ms_alg_8: {
        kind: 'number-line',
        caption: 'Blank inequality number line',
        summary: 'Blank integer number line from -6 to 6 for inequality scratch reasoning.',
        headers: ['Feature', 'Shown value'],
        rows: [['Scale range', '-6 to 6 (step 1)'], ['Solution ray', 'Not shown in visual stimulus']],
      },
      ms_geo_1: {
        kind: 'coordinate-grid',
        caption: 'Coordinate grid points',
        summary: 'Coordinate grid showing two points on x = 2 connected by a dashed vertical segment.',
        headers: ['Point', 'Coordinates'],
        rows: [['Point 1', '(2, -3)'], ['Point 2', '(2, 5)'], ['Distance', 'Not shown in visual stimulus']],
      },
      ms_geo_2: {
        kind: 'triangle-area',
        caption: 'Triangle base and height stimulus',
        summary: 'Triangle with base 10 cm and a perpendicular dashed altitude labeled h = 6 cm.',
        headers: ['Dimension', 'Shown measure'],
        rows: [['Base', '10 cm'], ['Perpendicular height', '6 cm'], ['Area', 'Not shown in visual stimulus']],
      },
      ms_geo_4: {
        kind: 'triangle-angles',
        caption: 'Triangle interior angles stimulus',
        summary: 'Triangle showing two interior angles of 48 degrees and 67 degrees, and one unknown angle marked ?.',
        headers: ['Angle', 'Shown measure'],
        rows: [['Angle 1', '48 degrees'], ['Angle 2', '67 degrees'], ['Angle 3', '? (Not shown in visual stimulus)']],
      },
      ms_geo_5: {
        kind: 'rectangular-prism',
        caption: 'Rectangular prism dimensions',
        summary: 'Rectangular prism labeled with three edge dimensions: 5 in, 4 in, and 3 in.',
        headers: ['Dimension', 'Shown measure'],
        rows: [['Length', '5 in'], ['Width', '4 in'], ['Height', '3 in'], ['Volume', 'Not shown in visual stimulus']],
      },
      ms_geo_6: {
        kind: 'coordinate-grid',
        caption: 'Linear graph through two points',
        summary: 'Quadrant 1 coordinate grid with a line drawn through (1, 4) and (5, 16).',
        headers: ['Point', 'Coordinates'],
        rows: [['Point 1', '(1, 4)'], ['Point 2', '(5, 16)'], ['Slope', 'Not shown in visual stimulus']],
      },
      ms_geo_8: {
        kind: 'dot-plot',
        caption: 'Ordered dot plot values',
        summary: 'Dot plot of seven data points along a number line from 4 to 20. Quartiles are not marked.',
        headers: ['Feature', 'Shown value'],
        rows: [['Ordered data points (7)', '4, 6, 8, 10, 12, 16, 20'], ['Quartiles / IQR', 'Not shown in visual stimulus']],
      },
      ms_alg_9: {
        kind: 'systems-graph',
        caption: 'Two-line systems graph',
        summary: 'Coordinate graph of two linear equations meeting at an unmarked intersection dot labeled (?, ?).',
        headers: ['Line', 'Equation shown'],
        rows: [['Line 1 (solid)', 'x + y = 10'], ['Line 2 (dashed)', 'x - y = 4'], ['Intersection', '(?, ?) (Not shown in visual stimulus)']],
      },
      ms_alg_10: {
        kind: 'parabola-graph',
        caption: 'Parabola x-intercepts graph',
        summary: 'Coordinate graph of y = x squared + 5x - 14 with two unmarked x-intercept dots labeled r1 and r2.',
        headers: ['Feature', 'Shown label'],
        rows: [['Equation', 'y = x^2 + 5x - 14'], ['x-intercept markers', 'r1 and r2 (values not shown in visual stimulus)']],
      },
      ms_geo_9: {
        kind: 'right-triangle-trig',
        caption: 'Right triangle trig stimulus',
        summary: 'Right triangle with legs 6 and 8, hypotenuse 10, and acute angle theta marked opposite the leg of length 6.',
        headers: ['Side or angle', 'Shown label'],
        rows: [['Side opposite theta', '6'], ['Side adjacent to theta', '8'], ['Hypotenuse', '10'], ['Trig ratio', 'Not shown in visual stimulus']],
      },
      ms_geo_10: {
        kind: 'cylinder',
        caption: 'Cylinder dimensions stimulus',
        summary: 'Cylinder diagram labeled with radius r = 3 cm and height h = 10 cm.',
        headers: ['Dimension', 'Shown measure'],
        rows: [['Radius (r)', '3 cm'], ['Height (h)', '10 cm'], ['Volume', 'Not shown in visual stimulus']],
      },
    };
    return Object.prototype.hasOwnProperty.call(MAP, id) ? MAP[id] : null;
  }

  function workspaceTypeForPlacementItem(item) {
    if (!item || typeof item !== 'object') return 'box';
    var sk = String(item.skill || '');
    if (sk === 'signed_integer_add' || sk === 'signed_integer_sub' || sk === 'linear_inequality') return 'number_line';
    if (sk === 'distributive_combine') return 'area_model';
    if (sk === 'unit_rate' || sk === 'proportion_scale' || sk === 'benchmark_percent' || sk === 'percent_multi_step') return 'ratio_table';
    if (sk === 'one_step_equation' || sk === 'two_step_equation' || sk === 'variables_both_sides' || sk === 'order_of_operations' || sk === 'evaluate_expression') return 'equation_steps';
    if (sk === 'coordinate_distance' || sk === 'slope_two_points' || sk === 'linear_equation_model') return 'coordinate_grid';
    if (sk === 'median_data' || sk === 'iqr_data_spread') return 'data_plot';
    return 'box';
  }

  // Builds a buildVisualMathDocxAsync-ready model for the 1-Click Editable Word Paper Placement Check
  // + Detached Teacher Placement Scoring Guide (strict Check-mode zero-hint hygiene on student pages).
  function buildPlacementDocxModel(options) {
    var opts = options && typeof options === 'object' ? options : {};
    var adaptive = opts.adaptive === true;
    var isLargePrint = String(opts.density || '').toLowerCase() === 'large_print';
    var langs = normalizeHomeLangs(opts);
    var letters = 'ABCD';
    var secSpecs = [
      { id: 'rational_ops', heading: adaptive ? 'Section A \u00b7 Rational Numbers, Integers & HS Exponents/Radicals (MST)' : 'Section A \u00b7 Rational Numbers & Integer Operations (Items 1\u20138)', directions: 'Circle one answer for each item. Show your scratch work in the workspace.' },
      { id: 'proportions_algebra', heading: adaptive ? 'Section B \u00b7 Proportional Reasoning, Equations & HS Systems/Quadratics (MST)' : 'Section B \u00b7 Proportional Reasoning, Expressions & Equations (Items 9\u201316)', directions: 'Circle one answer for each item. Show equation or proportion steps in the workspace.' },
      { id: 'geometry_data', heading: adaptive ? 'Section C \u00b7 Linear Relationships, Geometry, Data & HS Trig/3D (MST)' : 'Section C \u00b7 Linear Relationships, Geometry & Data Reasoning (Items 17\u201324)', directions: 'Circle one answer for each item. Show geometry, slope, or data steps in the workspace.' },
    ];
    var cutoffNote = adaptive
      ? 'MST Routing Rule (5 items/strand): Stage 1 (3 routing items) -> 0\u20131 right = Bridge panel (Zone 1) | 2 right = Builder panel (Zone 2) | 3 right = Stretch panel (Grades 9\u201312 HS Ceiling). HS Ready = \u226550% on HS Ceiling items.'
      : 'Strand Cutoffs: Bridge <60% (0\u20134 of 8) or Zone 1 <60% (0\u20131 of 3) | Builder 60\u201379% (5\u20136 of 8) & Zone 1 \u226560% | Stretch \u226580% (7\u20138 of 8) & Zone 3 \u226550% (1\u20132 of 2).';
    var pool = adaptive ? ALL_PLACEMENT_ITEMS : PLACEMENT_ITEMS;
    var sections = secSpecs.map(function (sec) {
      var list = pool.filter(function (it) { return it.strand === sec.id; });
      if (adaptive && MST_CONFIG[sec.id]) {
        var cfg = MST_CONFIG[sec.id];
        var pObj = cfg.panels || {};
        var orderedIds = (cfg.routing || []).concat(pObj.bridge || [], pObj.builder || [], pObj.stretch || []);
        var byId = Object.create(null);
        list.forEach(function (x) { byId[x.id] = x; });
        var ordered = orderedIds.map(function (rid) { return byId[rid]; }).filter(Boolean);
        if (ordered.length) list = ordered;
      }
      return {
        heading: sec.heading,
        directions: sec.directions,
        columns: isLargePrint ? 1 : 2,
        items: list.map(function (it, idx) {
          var arranged = arrangeChoices(it);
          var cIdx = arranged.indexOf(it.target);
          var cLetter = cIdx >= 0 ? letters.charAt(cIdx) : 'A';
          var rt = SKILL_ROUTING[it.skill] || STRAND_TRACK_ROUTING[it.strand].builder;
          var svg = buildPlacementItemSvg(it);
          var unitNum = String(rt.unit || '').replace(/^.*_u/, 'Unit ');
          var mstTag = '';
          if (adaptive && MST_CONFIG[sec.id]) {
            var mCfg = MST_CONFIG[sec.id];
            var mPanels = mCfg.panels || {};
            if ((mCfg.routing || []).indexOf(it.id) >= 0) mstTag = ' [MST Stage 1 Routing]';
            else if ((mPanels.bridge || []).indexOf(it.id) >= 0) mstTag = ' [MST Stage 2 Bridge Panel]';
            else if ((mPanels.builder || []).indexOf(it.id) >= 0) mstTag = ' [MST Stage 2 Builder Panel]';
            else if ((mPanels.stretch || []).indexOf(it.id) >= 0) mstTag = ' [MST Stage 2 Stretch · HS 9\u201312 Ceiling]';
          }
          var teacherSteps = [
            'Item ' + (idx + 1) + mstTag + ' \u00b7 Zone ' + it.zone + (it.hsCeiling ? ' (HS 9\u201312 Ceiling)' : (it.zone === 1 ? ' (Foundational Bridge threshold)' : (it.zone === 2 ? ' (Builder)' : ' (Stretch)'))),
            'Secondary Math: ' + rt.strand + ' ' + unitNum + ' (' + rt.unitTitle + ') \u2014 packets-math-secondary.html#strand=' + rt.strand + '&unit=' + rt.unit,
            'Math Studio: ' + rt.studioTitle + ' \u2014 packets-math-studio.html#from=placement&skill=' + rt.studioSkill,
          ];
          if (idx === 0) teacherSteps.push(cutoffNote);
          var itemObj = {
            id: it.id,
            prompt: (mstTag ? (mstTag.trim() + ' ') : '') + it.prompt,
            choices: arranged,
            answer: cLetter + '. ' + it.target,
            workspaceType: workspaceTypeForPlacementItem(it),
            workspace: workspaceTypeForPlacementItem(it),
            steps: teacherSteps,
          };
          if (svg) {
            itemObj.diagramSvg = svg;
            itemObj.essentialVisual = true;
          }
          return itemObj;
        }),
      };
    });

    var model = {
      title: str(opts.title, 80) || (adaptive ? 'Adaptive 3-Strand Math Practice-Track Check (MST + HS Ceiling)' : '3-Strand Math Practice-Track Check'),
      subtitle: adaptive
        ? 'Grades 6\u201312 \u00b7 Adaptive Multi-Stage Testing (15-Item Paper/Digital Routing + HS 9\u201312 Ceiling \u00b7 Not a Standardized Test)'
        : 'Grades 6\u201312 \u00b7 Informal Practice-Track Finder (24 Items \u00b7 Not a Standardized Test)',
      mode: 'check',
      adaptive: adaptive,
      answerKeyOn: opts.answerKeyOn !== false,
      headerFields: { name: 'Code Name', date: 'Date', period: 'Class / Period' },
      directions: adaptive
        ? 'Informal adaptive practice-track finder (not a standardized test). Start with the 3 Stage-1 Routing items in each section, then follow the teacher MST panel route (Bridge, Builder, or HS Stretch).'
        : 'Informal practice-track finder only (not a standardized test). Circle one answer for each item. Show scratch work in the space provided.',
      bilingualLang: langs[0] || '',
      homeLanguages: langs,
      sections: sections,
      credits: [adaptive ? 'AlloFlow Packets Adaptive MST 3-Strand Math Placement Check + HS Ceiling (Zero AI, Offline)' : 'AlloFlow Packets 3-Strand Informal Math Placement Check (Zero AI, Offline)'],
    };
    if (adaptive) {
      model.mstRoutingKey = {
        rule: cutoffNote,
        hsCeilingSummary: '6 HS 9\u201312 Ceiling Items: ms_rat_9 (Exponents), ms_rat_10 (Radicals), ms_alg_9 (Linear Systems), ms_alg_10 (Quadratics/Factoring), ms_geo_9 (Right-Triangle Trig), ms_geo_10 (Cylinder Volume). Score \u226550% on attempted HS Ceiling items for HS Readiness.',
        panels: MST_CONFIG,
      };
    }
    if (opts.density) model.density = String(opts.density);
    return model;
  }

  // Builds a standalone Detached Teacher Placement Scoring Guide (.docx) model with per-strand cutoffs,
  // 24-item (or 30-item adaptive MST + HS Ceiling) answer key, and exact Secondary Math + Math Studio routing.
  function buildPlacementScoringGuideDocxModel(options) {
    var opts = options && typeof options === 'object' ? options : {};
    var adaptive = opts.adaptive === true;
    var letters = 'ABCD';
    var secSpecs = [
      { id: 'rational_ops', heading: 'Section A Key \u00b7 Rational Numbers & Integer Operations (Items 1\u20138)' },
      { id: 'proportions_algebra', heading: 'Section B Key \u00b7 Proportional Reasoning, Expressions & Equations (Items 9\u201316)' },
      { id: 'geometry_data', heading: 'Section C Key \u00b7 Linear Relationships, Geometry & Data Reasoning (Items 17\u201324)' },
    ];
    var sections = secSpecs.map(function (sec) {
      var list = PLACEMENT_ITEMS.filter(function (it) { return it.strand === sec.id; });
      return {
        heading: sec.heading,
        directions: 'Score each 8-item strand independently (Zone 1 = items 1\u20133, Zone 2 = items 4\u20136, Zone 3 = items 7\u20138).',
        columns: 1,
        items: list.map(function (it) {
          var arranged = arrangeChoices(it);
          var cIdx = arranged.indexOf(it.target);
          var cLetter = cIdx >= 0 ? letters.charAt(cIdx) : 'A';
          var rt = SKILL_ROUTING[it.skill] || STRAND_TRACK_ROUTING[it.strand].builder;
          return {
            id: it.id,
            prompt: '[' + it.id + ' \u00b7 Zone ' + it.zone + '] ' + it.prompt,
            expression: 'Correct Answer: ' + cLetter + '. ' + it.target,
            answer: cLetter + '. ' + it.target,
            hint: 'Secondary Math: ' + rt.unit + ' (' + rt.unitTitle + ') [packets-math-secondary.html#strand=' + rt.strand + '&unit=' + rt.unit + '] | Math Studio: ' + rt.studioTitle + ' [packets-math-studio.html#from=placement&skill=' + rt.studioSkill + ']',
            writeLines: 1,
          };
        }),
      };
    });
    if (adaptive) {
      sections.push({
        heading: 'Section D Key \u00b7 Adaptive MST Routing Key & Grades 9\u201312 HS Ceiling Summary (6 Stretch Items)',
        directions: 'MST Stage-1 Routing (3 items/strand): 0\u20131/3 right -> Bridge Panel (Zone 1) | 2/3 right -> Builder Panel (Zone 2) | 3/3 right -> Stretch Panel (HS 9\u201312 Ceiling items below). Score \u226550% on HS Ceiling items for High-School Readiness (hsReady).',
        columns: 1,
        items: HS_CEILING_ITEMS.map(function (it) {
          var arranged = arrangeChoices(it);
          var cIdx = arranged.indexOf(it.target);
          var cLetter = cIdx >= 0 ? letters.charAt(cIdx) : 'A';
          var rt = SKILL_ROUTING[it.skill] || STRAND_TRACK_ROUTING[it.strand].stretch;
          return {
            id: it.id,
            prompt: '[' + it.id + ' \u00b7 HS Ceiling] ' + it.prompt,
            expression: 'Correct Answer: ' + cLetter + '. ' + it.target,
            answer: cLetter + '. ' + it.target,
            hint: 'HS Secondary Unit: ' + rt.unit + ' (' + rt.unitTitle + ') [packets-math-secondary.html#strand=' + rt.strand + '&unit=' + rt.unit + '] | Math Studio: ' + rt.studioTitle,
            writeLines: 1,
          };
        }),
      });
    }
    var model = {
      title: str(opts.title, 80) || (adaptive ? 'Teacher Placement Scoring Guide \u2014 Adaptive MST & HS Ceiling' : 'Teacher Placement Scoring Guide \u2014 3-Strand Math Check'),
      subtitle: adaptive
        ? 'DETACH BEFORE COPYING FOR STUDENTS \u00b7 MST Routing Key, HS 9\u201312 Ceiling Summary, Answer Key & Next-Step Routing'
        : 'DETACH BEFORE COPYING FOR STUDENTS \u00b7 Per-Strand Cutoffs, Answer Key & Precision Next-Step Routing',
      mode: 'practice',
      adaptive: adaptive,
      answerKeyOn: false,
      headerFields: { name: 'Teacher / Section', date: 'Date', period: 'Cohort' },
      directions: adaptive
        ? 'Use Stage-1 Routing scores (3 items per strand) to branch into Bridge (0\u20131/3), Builder (2/3), or HS Stretch (3/3). Use the HS Ceiling Summary to verify Grades 9\u201312 readiness and assign Secondary Math Units 9\u201310.'
        : 'Score each 8-item strand independently to assign Bridge, Builder, or Stretch tracks and route missed skills directly into Secondary Math units or 50-skill Math Intervention Studio lessons.',
      bigIdea: adaptive
        ? 'MST Routing Key: Stage 1 (3 items/strand: ms_*_1, ms_*_4, ms_*_7) -> 0\u20131 right = Bridge (ms_*_2, ms_*_3) | 2 right = Builder (ms_*_5, ms_*_6) | 3 right = Stretch HS Ceiling (ms_*_9, ms_*_10). HS Readiness: \u226550% on HS Ceiling items.'
        : 'Per-Strand Placement Rules: Bridge = Total < 60% (0\u20134 of 8) OR Zone 1 < 60% (0\u20131 of 3) | Builder = Total 60%\u201379% (5\u20136 of 8) with Zone 1 \u2265 60% | Stretch = Total \u2265 80% (7\u20138 of 8) AND Zone 3 \u2265 50% (1\u20132 of 2).',
      strategyCue: 'Foundational Bridge Rule: Whenever Zone 1 accuracy falls below 60% in any strand, pair Secondary Math Bridge practice with Visual Math Lessons (packets-math-routines.html), Math Fact Practice (packets-math-practice.html), or the matched Math Intervention Studio skill (packets-math-studio.html).',
      sections: sections,
      credits: ['AlloFlow Packets Detached Teacher Placement Scoring Guide (Zero AI, Offline)'],
    };
    if (adaptive) {
      model.mstRoutingKey = {
        panels: MST_CONFIG,
        hsCeilingIds: HS_CEILING_ITEMS.map(function (x) { return x.id; }),
      };
    }
    if (opts.density) model.density = String(opts.density);
    return model;
  }

  // Scope a shared read-aloud store to ONLY the exact clips belonging to this lesson's
  // items (and normalize their mode to 'pc' so all 24 Placement prompts — stored under
  // mode 'c' in packets_read_aloud_math_secondary.js — always embed cleanly without
  // pulling in unrelated Secondary Math clips via bag-of-words overlap).
  function scopeReadAloudClips(audioStore, lesson, loader) {
    if (!audioStore || typeof audioStore !== 'object' || !audioStore.clips || typeof audioStore.clips !== 'object') {
      return audioStore;
    }
    var keyFn = loader && typeof loader.readAloudClipKey === 'function' ? loader.readAloudClipKey : null;
    if (!keyFn || !lesson || !Array.isArray(lesson.blocks)) return audioStore;
    var clipsOut = {};
    var modesOut = {};
    var spokenOut = {};
    var count = 0;
    function consider(raw) {
      if (typeof raw !== 'string' || !raw.trim()) return;
      var k = keyFn(raw);
      if (!k || Object.prototype.hasOwnProperty.call(clipsOut, k)) return;
      if (typeof audioStore.clips[k] === 'string') {
        clipsOut[k] = audioStore.clips[k];
        modesOut[k] = 'pc';
        if (audioStore.spoken && typeof audioStore.spoken[k] === 'string') {
          spokenOut[k] = audioStore.spoken[k];
        }
        count += 1;
      }
    }
    lesson.blocks.forEach(function (blk) {
      if (!blk || !Array.isArray(blk.items)) return;
      blk.items.forEach(function (it) {
        if (!it || typeof it !== 'object') return;
        consider(it.prompt);
        consider(it.hint);
        consider(it.workedExample);
        if (Array.isArray(it.choices)) it.choices.forEach(consider);
      });
    });
    if (!count) return audioStore;
    return {
      voice: audioStore.voice,
      glue: Array.isArray(audioStore.glue) ? audioStore.glue.slice() : undefined,
      clips: clipsOut,
      modes: modesOut,
      spoken: spokenOut,
    };
  }

  function buildHtml(options) {
    var opts = options && typeof options === 'object' ? options : {};
    var loader = getLoader(opts);
    if (!loader || typeof loader.buildHtml !== 'function') {
      throw new Error('AlloWordSoundsTakeHome.buildHtml is required.');
    }
    var sb = opts.stationBilingual || (root && root.AlloPacketStationBilingual) || null;
    var mr = opts.mathRender || (root && root.AlloPacketMathRender) || null;
    var audioStore = opts.readAloudClips || (root && root.AlloPacketReadAloudClips && root.AlloPacketReadAloudClips.math_secondary) || undefined;
    var langs = normalizeHomeLangs(opts);
    var glossary = resolvePlacementGlossary(langs, opts, sb);
    var normOpts = Object.assign({}, opts, { homeLanguages: langs.length ? langs : undefined });
    var lesson = attachSpokenPrompts(opts.lesson || buildLesson(normOpts), loader, normOpts, sb);
    var scopedAudio = scopeReadAloudClips(audioStore, lesson, loader);
    var mrCss = (mr && typeof mr.MATH_RENDER_CSS === 'string') ? ('\n' + mr.MATH_RENDER_CSS) : '';
    var plAdapters = {
      math_placement_item: ADAPTERS.math_placement_item,
      math_placement_summary: ADAPTERS.math_placement_summary,
    };
    if (mr && typeof mr.embedSource === 'function' && typeof plAdapters.math_placement_item.render === 'function') {
      var plEmbedLang = langs.length === 1 ? langs[0] : 'en';
      var plOps = null;
      if (plEmbedLang && plEmbedLang !== 'en' && sb && typeof sb.getMathSpokenOperators === 'function') {
        try { plOps = sb.getMathSpokenOperators(plEmbedLang); } catch (_) { plOps = null; }
      }
      var plMrCode = mr.embedSource({ varName: 'AlloPacketMathRender', ops: plOps, compact: true, lang: plEmbedLang });
      var origPlRender = plAdapters.math_placement_item.render;
      var wrappedPlRender = function (item, ctx) { return origPlRender(item, ctx); };
      var wrappedPlSrc = 'function(item,ctx){if(typeof window!=="undefined"&&!window.AlloPacketMathRender){' + plMrCode + 'window.AlloPacketMathRender=AlloPacketMathRender;}return (' + origPlRender.toString() + ')(item,ctx);}';
      wrappedPlRender.toString = function () { return wrappedPlSrc; };
      plAdapters.math_placement_item = Object.assign({}, plAdapters.math_placement_item, { render: wrappedPlRender });
    }
    var html = withSpeechManifest(loader.buildHtml(lesson, {
      extraAdapters: plAdapters,
      extraCss: EXTRA_CSS + mrCss,
      homeLanguages: langs.length ? langs : undefined,
      bilingualGlossary: glossary,
      stationBilingual: sb,
      stationMode: !!opts.stationMode,
      readAloud: opts.readAloud !== false,
      readAloudClips: scopedAudio,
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
      itemCount: lesson.blocks[0].items.length,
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
    var sb = opts.stationBilingual || (root && root.AlloPacketStationBilingual) || null;
    var mr = opts.mathRender || (root && root.AlloPacketMathRender) || null;
    var audioStore = opts.readAloudClips || (root && root.AlloPacketReadAloudClips && root.AlloPacketReadAloudClips.math_secondary) || undefined;
    var langs = normalizeHomeLangs(opts);
    var glossary = resolvePlacementGlossary(langs, opts, sb);
    var normOpts = Object.assign({}, opts, { homeLanguages: langs.length ? langs : undefined });
    var lesson = attachSpokenPrompts(opts.lesson || buildPracticeLesson(normOpts), loader, normOpts, sb);
    var scopedAudio = scopeReadAloudClips(audioStore, lesson, loader);
    var actId = (lesson.blocks && lesson.blocks[0] && lesson.blocks[0].activity) || PRACTICE_ACTIVITY_ID;
    var extraAdapters = {};
    extraAdapters[actId] = ADAPTERS[actId] || ADAPTERS.math_visual_practice;
    if (mr && typeof mr.embedSource === 'function' && extraAdapters[actId] && typeof extraAdapters[actId].render === 'function') {
      var prEmbedLang = langs.length === 1 ? langs[0] : 'en';
      var prOps = null;
      if (prEmbedLang && prEmbedLang !== 'en' && sb && typeof sb.getMathSpokenOperators === 'function') {
        try { prOps = sb.getMathSpokenOperators(prEmbedLang); } catch (_) { prOps = null; }
      }
      var prMrCode = mr.embedSource({ varName: 'AlloPacketMathRender', ops: prOps, compact: true, lang: prEmbedLang });
      var origPrRender = extraAdapters[actId].render;
      var wrappedPrRender = function (item, ctx) { return origPrRender(item, ctx); };
      var wrappedPrSrc = 'function(item,ctx){if(typeof window!=="undefined"&&!window.AlloPacketMathRender){' + prMrCode + 'window.AlloPacketMathRender=AlloPacketMathRender;}return (' + origPrRender.toString() + ')(item,ctx);}';
      wrappedPrRender.toString = function () { return wrappedPrSrc; };
      extraAdapters[actId] = Object.assign({}, extraAdapters[actId], { render: wrappedPrRender });
    }
    var mrCss = (mr && typeof mr.MATH_RENDER_CSS === 'string') ? ('\n' + mr.MATH_RENDER_CSS) : '';
    var html = withSpeechManifest(loader.buildHtml(lesson, {
      extraAdapters: extraAdapters,
      extraCss: EXTRA_CSS + mrCss,
      homeLanguages: langs.length ? langs : undefined,
      bilingualGlossary: glossary,
      stationBilingual: sb,
      stationMode: !!opts.stationMode,
      readAloud: opts.readAloud !== false,
      readAloudClips: scopedAudio,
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
    SKILL_ROUTING: SKILL_ROUTING,
    STRAND_TRACK_ROUTING: STRAND_TRACK_ROUTING,
    CAPSTONE_ROUTING: CAPSTONE_ROUTING,
    PLACEMENT_ITEMS: PLACEMENT_ITEMS,
    HS_CEILING_ITEMS: HS_CEILING_ITEMS,
    ALL_PLACEMENT_ITEMS: ALL_PLACEMENT_ITEMS,
    MST_CONFIG: MST_CONFIG,
    PRACTICE_MODULES: PRACTICE_MODULES,
    ADAPTERS: ADAPTERS,
    EXTRA_CSS: EXTRA_CSS,
    arrangeChoices: arrangeChoices,
    selectAdaptivePanel: selectAdaptivePanel,
    routeForPlacementStrand: routeForPlacementStrand,
    computePlacement: computePlacement,
    buildPlacementItemSvg: buildPlacementItemSvg,
    buildPlacementVisualTable: buildPlacementVisualTable,
    workspaceTypeForPlacementItem: workspaceTypeForPlacementItem,
    buildPlacementDocxModel: buildPlacementDocxModel,
    buildPlacementScoringGuideDocxModel: buildPlacementScoringGuideDocxModel,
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
