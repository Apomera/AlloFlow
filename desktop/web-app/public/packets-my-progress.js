// Student-facing offline "My Reading Progress" tracker (packets-my-progress.html).
// Zero AI, zero network, zero accounts. Plain UMD script for browser (window.AlloPacketMyProgress)
// and Node/Vitest (module.exports).
// Uses window.AlloPacketResults.read(text, { name }) to read dropped CSV or JSON results files
// and renders progress cards, snapshot totals, Placement Check guidance, and session history
// via pure DOM node creation and textContent only.
(function (root) {
  'use strict';

  var VERSION = 1;
  var STORAGE_KEY = 'alloflow-packets-my-progress/1';
  var SNAPSHOT_SCHEMA = 'alloflow-packets-progress-snapshot/1';
  var VAULT_KEY = 'alloflow-packets-my-progress-vault/1';
  var VAULT_SCHEMA = 'alloflow-packets-my-progress-vault/1';
  var VAULT_ITERATIONS = 210000;
  var VAULT_IDLE_MS = 15 * 60 * 1000;
  var MAX_FILES = 100;
  var MAX_STORED_SESSIONS = 250;
  var MAX_COMPACT_ITEMS = 250;
  var DAY_MS = 86400000;
  var WEEKLY_GOAL_OPTIONS = [15, 30, 45, 60, 90, 120];
  var DEFAULT_WEEKLY_GOAL_MIN = 45;
  var CERT_CSP = "default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; form-action 'none'; base-uri 'none'";
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  var STRAND_ORDER = [
    'word_study_morphology',
    'grammar_syntax',
    'comprehension_strategy',
    'maze_fluency',
  ];

  var STRAND_DEFS = {
    word_study_morphology: {
      strand: 'word_study_morphology',
      label: 'Word Study & Morphology',
      shortLabel: 'Word Study',
      makerHref: 'packets-morphology.html',
      makerLabel: 'Build Morphology practice',
      scaffoldLabel: 'rule cards & hints',
      reteachDetail: 'Revisit tricky words with Rule Cards and Hear word turned on, or take the 4-minute Word Reading Check to spot earlier decoding patterns.',
    },
    grammar_syntax: {
      strand: 'grammar_syntax',
      label: 'Grammar & Academic Syntax',
      shortLabel: 'Grammar & Syntax',
      makerHref: 'packets-grammar.html',
      makerLabel: 'Build Grammar practice',
      scaffoldLabel: 'rule cards & hints',
      reteachDetail: 'Practice the same sentence structure slowly with Grammar Rule Cards and Hear sentence turned on, or check decoding patterns if reading sentences feels slow.',
    },
    comprehension_strategy: {
      strand: 'comprehension_strategy',
      label: 'Guided Comprehension',
      shortLabel: 'Comprehension',
      makerHref: 'packets-comprehension.html',
      makerLabel: 'Build Comprehension practice',
      scaffoldLabel: 'look-back hints',
      reteachDetail: 'Slow down with Look Back paragraph spotlights and Read passage aloud turned on, or check decoding patterns so passages feel smoother.',
    },
    maze_fluency: {
      strand: 'maze_fluency',
      label: 'Maze Reading Fluency',
      shortLabel: 'Maze Fluency',
      makerHref: 'packets-maze.html',
      makerLabel: 'Build Maze Reading practice',
      scaffoldLabel: 'hints',
      reteachDetail: 'Try an untimed Maze Reading practice passage with Read aloud, or take the 4-minute Word Reading Check to check word decoding patterns.',
    },
  };

  var TRACK_LABELS = {
    bridge: 'Foundational Bridge',
    builder: 'Intermediate Builder',
    advanced: 'Advanced Reader',
  };

  var MATH_STRAND_ORDER = [
    'math_facts_fluency',
    'math_visual_intervention',
    'math_rational_ops',
    'math_proportions_algebra',
    'math_geometry_data',
  ];

  var MATH_STRAND_DEFS = {
    math_facts_fluency: {
      strand: 'math_facts_fluency',
      label: 'Math Facts & Computation Fluency',
      shortLabel: 'Facts & Fluency',
      makerHref: 'packets-math-practice.html',
      makerLabel: 'Build Math Fact Practice',
      scaffoldLabel: 'strategy hints',
      reteachDetail: 'Slow down with Cover-Copy-Compare fact families or Visual Math Lessons so key facts feel automatic before timed checks.',
    },
    math_visual_intervention: {
      strand: 'math_visual_intervention',
      label: 'Visual Math & Manipulatives',
      shortLabel: 'Visual Math',
      makerHref: 'packets-math-routines.html',
      makerLabel: 'Open Visual Math Lessons',
      scaffoldLabel: 'worked models & hints',
      reteachDetail: 'Revisit area models, fraction bars, number lines, or visual math routines with worked examples turned on.',
    },
    math_rational_ops: {
      strand: 'math_rational_ops',
      label: 'Rational Numbers & Integers',
      shortLabel: 'Rational & Integers',
      makerHref: 'packets-math-secondary.html#strand=rational',
      makerLabel: 'Open Rational & Integer Practice',
      scaffoldLabel: 'worked models & hints',
      reteachDetail: 'Practice signed integers, order of operations, fraction-decimal links, and benchmark percents with step-by-step models.',
    },
    math_proportions_algebra: {
      strand: 'math_proportions_algebra',
      label: 'Proportions, Expressions & Equations',
      shortLabel: 'Algebra & Ratios',
      makerHref: 'packets-math-secondary.html#strand=algebra',
      makerLabel: 'Open Algebra & Ratios Practice',
      scaffoldLabel: 'worked models & hints',
      reteachDetail: 'Review unit rates, distributive property, and inverse-operation steps on a visual balance scale before multi-step equations.',
    },
    math_geometry_data: {
      strand: 'math_geometry_data',
      label: 'Linear Relationships, Geometry & Data',
      shortLabel: 'Slope, Geometry & Data',
      makerHref: 'packets-math-secondary.html#strand=geometry',
      makerLabel: 'Open Slope, Geometry & Data Practice',
      scaffoldLabel: 'worked models & hints',
      reteachDetail: 'Walk through rise-over-run slope tables, area/volume formulas, angle sums, and median/IQR examples with hints on.',
    },
  };

  var MATH_DIAG_FRIENDLY = {
    diag_order_ops_ltr: {
      label: 'Order of Operations (Grouping & Multiply Before Add/Subtract)',
      strand: 'math_rational_ops',
      cue: 'Evaluate inside parentheses and exponents first, then multiply or divide left to right before adding or subtracting.',
    },
    diag_one_side_only: {
      label: 'Balance Both Sides of an Equation',
      strand: 'math_proportions_algebra',
      cue: 'Apply every inverse operation to BOTH sides of the equals sign so the equation stays balanced.',
    },
    diag_wrong_inverse: {
      label: 'Choosing the Opposite Inverse Operation',
      strand: 'math_proportions_algebra',
      cue: 'Undo subtraction with addition, undo addition with subtraction, and undo multiplication with division.',
    },
    diag_distribute_second_term: {
      label: 'Distributing to Both Terms Inside Parentheses',
      strand: 'math_proportions_algebra',
      cue: 'Multiply the outside factor by BOTH terms inside parentheses using an area-model box.',
    },
    diag_inequality_flip_sign: {
      label: 'Flipping the Inequality Sign with Negatives',
      strand: 'math_proportions_algebra',
      cue: 'Whenever you multiply or divide both sides of an inequality by a negative number, reverse the inequality symbol.',
    },
    diag_slope_inverted_run_rise: {
      label: 'Slope Is Rise Over Run (Change in y Over Change in x)',
      strand: 'math_geometry_data',
      cue: 'Always divide vertical rise (y2 - y1) by horizontal run (x2 - x1), never run over rise.',
    },
    diag_area_perimeter_swap: {
      label: 'Area (Inside Squares) vs. Perimeter (Distance Around)',
      strand: 'math_geometry_data',
      cue: 'Perimeter adds all outer sides; area multiplies base and height (or uses half base times height for a triangle).',
    },
    diag_median_unsorted: {
      label: 'Sorting Data Before Finding the Median',
      strand: 'math_geometry_data',
      cue: 'Always order numbers from least to greatest before picking the middle value.',
    },
  };

  var MATH_TRACK_LABELS = {
    bridge: 'Foundational Bridge',
    builder: 'Core Builder',
    stretch: 'Ready to Stretch',
  };

  function own(obj, key) {
    return !!obj && Object.prototype.hasOwnProperty.call(obj, key);
  }

  function safeJsonParse(raw) {
    return JSON.parse(raw, function (k, v) {
      return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v;
    });
  }

  function cleanText(value, max) {
    var s = value == null ? '' : String(value);
    var out = '';
    for (var i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i);
      out += (c < 32 || c === 127) ? ' ' : s.charAt(i);
    }
    return out.replace(/\s+/g, ' ').trim().slice(0, max || 120);
  }

  function finiteNum(value) {
    if (value === null || value === undefined || value === '') return null;
    var n = Number(value);
    return isFinite(n) ? n : null;
  }

  function clampPct(value) {
    var n = finiteNum(value);
    if (n === null) return 0;
    return Math.max(0, Math.min(100, Math.round(n)));
  }

  function formatDate(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || ''));
    if (!m || !MONTHS[Number(m[2]) - 1]) return 'No date';
    return MONTHS[Number(m[2]) - 1] + ' ' + Number(m[3]) + ', ' + m[1];
  }

  function formatMinutes(seconds) {
    var s = finiteNum(seconds);
    if (s === null || s <= 0) return '0 min';
    if (s < 60) return '< 1 min';
    var mins = Math.round(s / 60);
    return mins + ' min';
  }

  function countWord(n, one, many) {
    return n + ' ' + (n === 1 ? one : (many || one + 's'));
  }

  function escHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function normalizeGoalMinutes(goalMin) {
    var n = finiteNum(goalMin);
    if (n === null || n <= 0) return DEFAULT_WEEKLY_GOAL_MIN;
    return Math.max(5, Math.min(600, Math.round(n)));
  }

  function normalizePresetGoal(goalMin) {
    var n = normalizeGoalMinutes(goalMin);
    return WEEKLY_GOAL_OPTIONS.indexOf(n) >= 0 ? n : DEFAULT_WEEKLY_GOAL_MIN;
  }

  function sessionDayUtcMs(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String((s && s.date) || ''));
    if (m) return Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    var st = finiteNum(s && s.start);
    if (st !== null && st > 0) {
      var dt = new Date(st);
      if (!isNaN(dt.getTime())) {
        return Date.UTC(dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate());
      }
    }
    return null;
  }

  function isoFromUtcMs(ms) {
    var dt = new Date(ms);
    if (isNaN(dt.getTime())) return '';
    return dt.toISOString().slice(0, 10);
  }

  // Parse CSV support string ("rule_card_used:1;hint:2") or object ({ rule_card_used: 1 }).
  function parseSupportsMap(raw) {
    var map = Object.create(null);
    if (!raw) return map;
    if (typeof raw === 'object' && !Array.isArray(raw)) {
      Object.keys(raw).forEach(function (k) {
        var key = cleanText(k, 40).toLowerCase();
        var n = finiteNum(raw[k]);
        if (key && !(key in {}) && n !== null && n > 0) map[key] = Math.round(n);
      });
      return map;
    }
    String(raw).split(';').forEach(function (part) {
      var idx = part.indexOf(':');
      if (idx <= 0) return;
      var key = cleanText(part.slice(0, idx), 40).toLowerCase();
      var n = finiteNum(part.slice(idx + 1));
      if (key && !(key in {}) && n !== null && n > 0) map[key] = Math.round(n);
    });
    return map;
  }

  function classifyItemStrand(item, session) {
    var act = cleanText(item && item.activity, 48).toLowerCase();
    if (/^morph_/.test(act)) return 'word_study_morphology';
    if (/^gram_/.test(act)) return 'grammar_syntax';
    if (act === 'comp_passage_item' || act === 'comp_evidence_click' || act === 'comp_reflect' || act === 'comp_model' || act === 'comp_organizer') {
      return 'comprehension_strategy';
    }
    if (act === 'maze_reading') return 'maze_fluency';
    if (act === 'hs_placement_item' || act === 'hs_placement_summary') return 'hs_reading_placement';
    var measure = cleanText(session && session.measure, 48).toLowerCase();
    if (measure === 'morphology_items') return 'word_study_morphology';
    if (measure === 'grammar_items') return 'grammar_syntax';
    if (measure === 'comprehension_items') return 'comprehension_strategy';
    if (measure === 'maze_correct_3m') return 'maze_fluency';
    if (measure === 'hs_reading_placement') return 'hs_reading_placement';
    return '';
  }

  function classifyMathStrand(item, session) {
    var act = cleanText(item && item.activity, 48).toLowerCase();
    var idLow = cleanText(item && item.itemId, 80).toLowerCase();
    var wLow = cleanText(item && item.word, 80).toLowerCase();
    var combo = idLow + ' ' + wLow;
    var measure = cleanText(session && session.measure, 48).toLowerCase();

    if (act === 'math_sec_rational') return 'math_rational_ops';
    if (act === 'math_sec_algebra') return 'math_proportions_algebra';
    if (act === 'math_sec_geometry') return 'math_geometry_data';
    if (act === 'math_placement_summary') return 'hs_math_placement';
    if (act === 'math_placement_item' || measure === 'hs_math_placement' || measure === 'math_secondary_items') {
      if (/(?:^|[-_ ])ms_rat_|(?:^|[-_ ])rat_|rational/.test(combo)) return 'math_rational_ops';
      if (/(?:^|[-_ ])ms_alg_|(?:^|[-_ ])alg_|algebra|prop|eq_/.test(combo)) return 'math_proportions_algebra';
      if (/(?:^|[-_ ])ms_geo_|(?:^|[-_ ])geo_|slope|geometry|data/.test(combo)) return 'math_geometry_data';
      return 'math_rational_ops';
    }
    if (act === 'math_visual_practice' || act === 'math_visual_routine') {
      if (/(?:^|[-_ ])ms_rat_|(?:^|[-_ ])rat_|int_|pct_/.test(combo)) return 'math_rational_ops';
      if (/(?:^|[-_ ])ms_alg_|(?:^|[-_ ])alg_|ratio_|eq_/.test(combo)) return 'math_proportions_algebra';
      if (/(?:^|[-_ ])ms_geo_|(?:^|[-_ ])geo_|slope_|data_/.test(combo)) return 'math_geometry_data';
      return 'math_visual_intervention';
    }
    if (act === 'math_ccc' || act === 'math_rehearsal' || act === 'math_computation' || act === 'missing_number' || act === 'quantity_discrimination') {
      return 'math_facts_fluency';
    }
    if (act === 'manip_balance_scale') return 'math_proportions_algebra';
    if (act === 'stem_geometry_grid' || act === 'stem_data_explorer') return 'math_geometry_data';
    if (/^manip_/.test(act) || act === 'math_studio_worksheet' || act === 'guided_math_pathway') return 'math_visual_intervention';
    if (measure === 'math_dcpm' || measure === 'math_items' || measure === 'missing_number' || measure === 'quantity_discrimination') {
      return 'math_facts_fluency';
    }
    return '';
  }

  function parseMathPlacementSummaryTokens(textVal) {
    var parsed = Object.create(null);
    String(textVal || '').split(';').forEach(function (part) {
      var m = /^\s*(rational_ops|rational|proportions_algebra|algebra|geometry_data)\s*:\s*(bridge|builder|stretch)\s*:\s*(\d+)\s*\/\s*(\d+)\s*$/i.exec(part);
      if (!m) return;
      var rawSt = m[1].toLowerCase();
      var st = rawSt === 'rational_ops' ? 'rational' : (rawSt === 'proportions_algebra' ? 'algebra' : rawSt);
      var tr = m[2].toLowerCase();
      var c = Number(m[3]);
      var t = Number(m[4]);
      parsed[st] = {
        strand: st,
        correct: c,
        total: t,
        pct: t > 0 ? Math.round((c / t) * 100) : 0,
        zone1Pct: t > 0 ? Math.round((c / t) * 100) : 0,
        zone1Total: 0,
        track: tr,
        trackLabel: MATH_TRACK_LABELS[tr] || MATH_TRACK_LABELS.builder,
      };
    });
    return parsed;
  }

  function analyzeMathPlacement(sessions) {
    var list = Array.isArray(sessions) ? sessions : [];
    var matched = list.filter(function (s) {
      if (!s || typeof s !== 'object') return false;
      if (cleanText(s.measure, 40).toLowerCase() === 'hs_math_placement') return true;
      var items = Array.isArray(s.items) ? s.items : [];
      return items.some(function (it) {
        var act = cleanText(it && it.activity, 40).toLowerCase();
        return act === 'math_placement_item' || act === 'math_placement_summary';
      });
    });
    if (!matched.length) return null;

    var latest = matched[0];
    var latestTime = sessionSortKey(latest);
    for (var i = 1; i < matched.length; i++) {
      var cand = matched[i];
      var candTime = sessionSortKey(cand);
      if (candTime >= latestTime) {
        latest = cand;
        latestTime = candTime;
      }
    }

    var buckets = {
      rational: { correct: 0, total: 0, z1Correct: 0, z1Total: 0, z3Correct: 0, z3Total: 0 },
      algebra: { correct: 0, total: 0, z1Correct: 0, z1Total: 0, z3Correct: 0, z3Total: 0 },
      geometry_data: { correct: 0, total: 0, z1Correct: 0, z1Total: 0, z3Correct: 0, z3Total: 0 },
    };

    var summaryFallback = null;
    var items = Array.isArray(latest.items) ? latest.items : [];
    items.forEach(function (it) {
      if (!it || typeof it !== 'object') return;
      var act = cleanText(it.activity, 40).toLowerCase();
      if (act === 'math_placement_summary') {
        var resp = Array.isArray(it.responses) && it.responses.length ? it.responses[it.responses.length - 1] : '';
        if (resp) summaryFallback = parseMathPlacementSummaryTokens(resp);
        return;
      }
      if (act !== 'math_placement_item') return;
      var idLow = cleanText(it.itemId, 80).toLowerCase();
      var wLow = cleanText(it.word, 80).toLowerCase();
      var combo = idLow + ' ' + wLow;
      var st = 'rational';
      if (/(?:^|[-_ ])ms_alg_|alg_/.test(combo)) st = 'algebra';
      else if (/(?:^|[-_ ])ms_geo_|geo_/.test(combo)) st = 'geometry_data';
      var b = buckets[st];
      b.total += 1;
      if (it.correct) b.correct += 1;
      var numM = /(?:ms_(?:rat|alg|geo)_|_)([1-8])$/.exec(idLow);
      var itemNum = numM ? Number(numM[1]) : 0;
      var isZ1 = /(?:^|[-_ ])z1(?:[-_ ]|$)|_z1\b|bridge/.test(combo) || (itemNum >= 1 && itemNum <= 3);
      var isZ3 = /(?:^|[-_ ])z3(?:[-_ ]|$)|_z3\b|stretch/.test(combo) || (itemNum >= 7 && itemNum <= 8);
      if (isZ1) {
        b.z1Total += 1;
        if (it.correct) b.z1Correct += 1;
      } else if (isZ3) {
        b.z3Total += 1;
        if (it.correct) b.z3Correct += 1;
      }
    });

    var strands = {};
    var foundationalBridge = false;
    var ranks = [];
    var rankMap = { bridge: 1, builder: 2, stretch: 3 };
    ['rational', 'algebra', 'geometry_data'].forEach(function (st) {
      var b = buckets[st];
      if (b.total === 0 && summaryFallback && summaryFallback[st]) {
        strands[st] = summaryFallback[st];
        if (strands[st].track === 'bridge' && strands[st].pct < 60) foundationalBridge = true;
        ranks.push(rankMap[strands[st].track] || 2);
        return;
      }
      var pct = b.total > 0 ? Math.round((100 * b.correct) / b.total) : 0;
      var z1Pct = b.z1Total > 0 ? Math.round((100 * b.z1Correct) / b.z1Total) : pct;
      var z3Pct = b.z3Total > 0 ? Math.round((100 * b.z3Correct) / b.z3Total) : pct;
      var track = 'builder';
      if (b.total > 0) {
        if (pct < 60 || z1Pct < 60) track = 'bridge';
        else if (pct >= 80 && z3Pct >= 50) track = 'stretch';
        else track = 'builder';
      }
      if (b.z1Total > 0 && z1Pct < 60) foundationalBridge = true;
      strands[st] = {
        strand: st,
        correct: b.correct,
        total: b.total,
        pct: pct,
        zone1Pct: z1Pct,
        zone1Total: b.z1Total,
        track: track,
        trackLabel: MATH_TRACK_LABELS[track],
      };
      if (b.total > 0) ranks.push(rankMap[track] || 2);
    });

    var overallTrack = 'builder';
    if (ranks.length) {
      var minRank = Math.min.apply(null, ranks);
      var sumRank = ranks.reduce(function (a, b) { return a + b; }, 0);
      var avgRank = sumRank / ranks.length;
      overallTrack = (minRank === 1 && avgRank < 1.8) ? 'bridge' : (avgRank >= 2.5 ? 'stretch' : 'builder');
    }

    return {
      sessionId: cleanText(latest.sessionId, 64),
      date: cleanText(latest.date, 20),
      dateLabel: formatDate(latest.date),
      title: cleanText(latest.title, 80) || '3-Strand Math Practice-Track Check',
      overallTrack: overallTrack,
      overallTrackLabel: MATH_TRACK_LABELS[overallTrack],
      foundationalBridge: foundationalBridge,
      bridgeRoutinesHref: 'packets-math-routines.html',
      bridgeCheckHref: 'packets-check.html',
      strands: strands,
    };
  }

  function recommendMathNextStep(strandStats) {
    var st = strandStats && typeof strandStats === 'object' ? strandStats : {};
    var key = own(MATH_STRAND_DEFS, st.strand) ? st.strand : 'math_rational_ops';
    var def = MATH_STRAND_DEFS[key];
    var items = finiteNum(st.items) || 0;
    var sessions = finiteNum(st.sessions) || 0;
    var firstTry = finiteNum(st.firstTry);
    var firstTryPct = finiteNum(st.firstTryPct);
    if (firstTryPct === null && items > 0 && firstTry !== null) {
      firstTryPct = Math.round((firstTry / items) * 100);
    }
    if (firstTryPct === null) firstTryPct = finiteNum(st.accuracyPct);

    if ((items <= 0 && sessions <= 0) || firstTryPct === null) {
      return {
        tier: 'none',
        badge: 'Not started yet',
        headline: 'Start a short practice set in this math strand',
        detail: 'Try the 3-Strand Math Practice-Track Check or a visual practice packet, then drop your saved CSV file here.',
        links: [
          { label: def.makerLabel, href: def.makerHref },
          { label: '3-Strand Math Check', href: 'packets-math-placement.html' },
        ],
      };
    }

    var pct = clampPct(firstTryPct);
    var scaffoldItems = finiteNum(st.scaffoldItems) || 0;
    var scaffoldRatePct = finiteNum(st.scaffoldRatePct);
    if (scaffoldRatePct === null) {
      scaffoldRatePct = items > 0 ? Math.round((scaffoldItems / items) * 100) : 0;
    }
    scaffoldRatePct = clampPct(scaffoldRatePct);
    var frequentHints = scaffoldRatePct >= 25;

    if (pct < 65) {
      return {
        tier: 'reteach',
        badge: 'Slow down & reinforce',
        headline: 'Revisit visual models & worked steps first',
        detail: def.reteachDetail,
        links: [
          { label: def.makerLabel, href: def.makerHref },
          { label: 'Visual Math Lessons', href: 'packets-math-routines.html' },
        ],
      };
    }

    if (pct >= 85 && !frequentHints) {
      return {
        tier: 'advance',
        badge: 'Ready to stretch',
        headline: 'Ready for multi-step practice or the next math unit',
        detail: 'Strong first-try accuracy with light hint use. Step up to the next math pathway bundle or Unit Playlist when ready.',
        links: [
          { label: 'Math Pathways', href: 'packets-packs.html#path=path_68_math' },
          { label: 'Math Unit Playlists', href: 'packets-playlist.html' },
        ],
      };
    }

    return {
      tier: 'parallel',
      badge: 'Build one parallel set',
      headline: 'Practice one more set in this strand to lock in accuracy',
      detail: frequentHints && pct >= 85
        ? 'Accuracy is strong, and you used step hints often (' + scaffoldRatePct + '% of items). One parallel set will build smooth independence.'
        : 'You are building solid control here. One more offline set in this strand will lock in the steps before stepping up.',
      links: [
        { label: def.makerLabel, href: def.makerHref },
      ],
    };
  }

  function sessionActiveSeconds(s) {
    if (!s || typeof s !== 'object') return 0;
    var active = finiteNum(s.activeS);
    if (active !== null && active >= 0) return Math.round(active);
    if (s.mode === 'probe' && s.score && finiteNum(s.score.elapsedS) > 0) {
      return Math.round(Number(s.score.elapsedS));
    }
    var dur = finiteNum(s.durationS);
    if (dur !== null && dur > 0) return Math.round(dur);
    var sumMs = 0;
    (Array.isArray(s.items) ? s.items : []).forEach(function (it) {
      var ms = finiteNum(it && it.timeMs);
      if (ms !== null && ms > 0) sumMs += ms;
    });
    return sumMs > 0 ? Math.round(sumMs / 1000) : 0;
  }

  function sessionSortKey(s) {
    var st = finiteNum(s && s.start);
    if (st !== null && st > 0) return st;
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String((s && s.date) || ''));
    if (m) return Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    return 0;
  }

  function analyzePlacement(sessions) {
    var reader = root && root.AlloPacketResults;
    if (!reader && typeof require === 'function') reader = require('./packets_results_reader.js');
    var placement = reader && reader.secondaryPlacement && reader.secondaryPlacement(sessions);
    if (!placement) return null;
    placement.dateLabel = formatDate(placement.date);
    placement.overallTrackLabel = TRACK_LABELS[placement.overallTrack];
    placement.catHref = 'packets-cat.html';
    Object.keys(placement.strands).forEach(function (key) {
      var st = placement.strands[key];
      st.trackLabel = TRACK_LABELS[st.track];
    });
    return placement;
  }

  // Pure next-step recommendation engine for any strand.
  function recommendNextStep(strandStats) {
    var st = strandStats && typeof strandStats === 'object' ? strandStats : {};
    var key = own(STRAND_DEFS, st.strand) ? st.strand : 'word_study_morphology';
    var def = STRAND_DEFS[key];
    var items = finiteNum(st.items) || 0;
    var sessions = finiteNum(st.sessions) || 0;
    var firstTry = finiteNum(st.firstTry);
    var firstTryPct = finiteNum(st.firstTryPct);
    if (firstTryPct === null && items > 0 && firstTry !== null) {
      firstTryPct = Math.round((firstTry / items) * 100);
    }
    if (firstTryPct === null) firstTryPct = finiteNum(st.accuracyPct);

    if ((items <= 0 && sessions <= 0) || firstTryPct === null) {
      return {
        tier: 'none',
        badge: 'Not started yet',
        headline: 'Start a short practice set in this strand',
        detail: 'Complete one offline practice set or weekly playlist and drop the saved CSV or JSON file here.',
        links: [
          { label: def.makerLabel, href: def.makerHref },
        ],
      };
    }

    var pct = clampPct(firstTryPct);
    var scaffoldItems = finiteNum(st.scaffoldItems) || 0;
    var scaffoldRatePct = finiteNum(st.scaffoldRatePct);
    if (scaffoldRatePct === null) {
      scaffoldRatePct = items > 0 ? Math.round((scaffoldItems / items) * 100) : 0;
    }
    scaffoldRatePct = clampPct(scaffoldRatePct);
    var frequentHints = scaffoldRatePct >= 25;

    if (pct < 65) {
      return {
        tier: 'reteach',
        badge: 'Slow down & reinforce',
        headline: 'Slow down with Rule Cards & Read Aloud, or check decoding patterns',
        detail: def.reteachDetail,
        links: [
          { label: def.makerLabel, href: def.makerHref },
          { label: 'Word Reading Check', href: 'packets-cat.html' },
        ],
      };
    }

    if (pct >= 85 && !frequentHints) {
      return {
        tier: 'advance',
        badge: 'Ready to advance',
        headline: 'Ready for your next week or next track',
        detail: 'Strong first-try accuracy with light hint use. Download the next weekly bundle or step up a track when you feel ready.',
        links: [
          { label: 'High School Reading Pathway', href: 'packets-packs.html#path=path_912_reading' },
          { label: 'Middle Reading Pathway', href: 'packets-packs.html#path=path_68_reading' },
        ],
      };
    }

    var parallelDetail = frequentHints && pct >= 85
      ? 'Accuracy is high, and you leaned on hints often (' + scaffoldRatePct + '% of items). One parallel set will help you do this smoothly on your own.'
      : (st.mazeThreeErrors
        ? 'You hit 3 misses in a row on your latest Maze check. Build one parallel Maze practice set at a steady pace before moving on.'
        : 'You are building solid control here. One parallel practice set in this strand will lock it in before stepping up.');

    return {
      tier: 'parallel',
      badge: 'Build one parallel set',
      headline: 'Build one parallel practice set in this strand',
      detail: parallelDetail,
      links: [
        { label: def.makerLabel, href: def.makerHref },
      ],
    };
  }

  function mathSession(s) {
    if (!s) return false;
    if (s.trailSubject === 'math' || /^(?:story-trail-math|guided-math-pathway|math-studio)(?:-|$)/i.test(s.packetId)) return true;
    var list = Array.isArray(s.items) ? s.items : [];
    return list.length > 0 && list.every(function (it) {
      return it && /^(?:math_|manip_|guided_math_)/i.test(it.activity);
    });
  }

  function compactSession(s, opts) {
    if (!s || typeof s !== 'object') return null;
    if (mathSession(s) && !(opts && opts.allowMath)) return null;
    var sid = cleanText(s.sessionId, 64);
    if (!sid) return null;
    var items = (Array.isArray(s.items) ? s.items : []).slice(0, MAX_COMPACT_ITEMS).map(function (it) {
      if (!it || typeof it !== 'object') return null;
      var act = cleanText(it.activity, 48);
      var supMap = parseSupportsMap(it.supports);
      var supParts = [];
      ['rule_card_used', 'rulecard', 'lookback_used', 'lookback', 'hint', 'math_hint', 'worked_example', 'step_hint', 'step_down_rescue', 'guided_rescue_pass', 'rescue_transfer_pass', 'active_highlight', 'vocab_glossary', 'vocab_preview', 'signal_words', 'comp_strategy', 'evidence_filter', 'organizer_tip', 'syllable_strategy', 'affix_key', 'punct_test', 'connector_guide', 'revision_check', 'click_to_cite', 'mentor_example', 'cognate_bridge', 'grammar_ref', 'clause_helper', 'readaloud', 'focus_paragraph', 'model_viewed'].forEach(function (k) {
        if (supMap[k] > 0) supParts.push(k + ':' + supMap[k]);
      });
      ['firmup', 'model', 'buildsupport', 'audio', 'clue_requested', 'listen_requested'].forEach(function (key) {
        if (supMap[key] > 0) supParts.push(key + ':' + supMap[key]);
      });
      var out = {
        itemId: cleanText(it.itemId, 64),
        activity: act,
        word: cleanText(it.word, 48),
        target: cleanText(it.target || it.sound || it.missedSound, 80),
        correct: it.correct === true,
        firstTry: it.correct === true && it.firstTry === true,
        practice: it.practice === true || it.scored === false,
        attempted: it.attempted !== false,
        tries: Math.min(99, Math.max(0, Math.round(finiteNum(it.tries) || 0))),
        timeMs: Math.max(0, Math.round(finiteNum(it.timeMs) || 0)),
        supports: supParts.join(';'),
      };
      if (act === 'pathway_step' || act === 'pathway_needs_teacher') {
        out.helpLevel = Math.min(2, Math.max(0, Number(it.helpLevel || it.help_level) || 0));
      }
      if ((act === 'hs_placement_summary' || act === 'math_placement_summary' || act === 'comp_reflect') && Array.isArray(it.responses) && it.responses.length) {
        out.responses = [cleanText(it.responses[it.responses.length - 1], 260)];
      }
      return out;
    }).filter(Boolean);

    var compact = {
      sessionId: sid,
      learner: cleanText(s.learner, 60),
      title: cleanText(s.title, 80) || cleanText(s.packetId, 80) || 'Reading session',
      packetId: cleanText(s.packetId, 80),
      trailStep: Number.isInteger(s.trailStep) && s.trailStep >= 1 && s.trailStep <= 16 ? s.trailStep : 0,
      pathwayStep: Number.isInteger(s.pathwayStep) && s.pathwayStep >= 1 && s.pathwayStep <= 16 ? s.pathwayStep : 0,
      trailSubject: s.trailSubject === 'phonics' || s.trailSubject === 'vocab' ? s.trailSubject : '',
      mode: s.mode === 'probe' ? 'probe' : 'practice',
      measure: cleanText(s.measure, 48),
      date: cleanText(s.date, 20),
      start: Math.max(0, Math.round(finiteNum(s.start) || 0)),
      durationS: finiteNum(s.durationS) !== null ? Math.max(0, Math.round(Number(s.durationS))) : null,
      activeS: finiteNum(s.activeS) !== null ? Math.max(0, Math.round(Number(s.activeS))) : null,
      sourceFile: cleanText(s.sourceFile, 120),
      summary: s.summary && typeof s.summary === 'object' ? {
        done: Math.max(0, Math.round(finiteNum(s.summary.done) || 0)),
        given: Math.max(0, Math.round(finiteNum(s.summary.given) || 0)),
        attempted: Math.max(0, Math.round(finiteNum(s.summary.attempted) || 0)),
        correct: Math.max(0, Math.round(finiteNum(s.summary.correct) || 0)),
        firstTry: Math.max(0, Math.round(finiteNum(s.summary.firstTry) || 0)),
        accuracyPct: finiteNum(s.summary.accuracyPct) !== null ? clampPct(s.summary.accuracyPct) : null,
        firstTryPct: finiteNum(s.summary.firstTryPct) !== null ? clampPct(s.summary.firstTryPct) : null,
      } : null,
      score: s.score && typeof s.score === 'object' ? {
        measure: cleanText(s.score.measure, 48),
        score: finiteNum(s.score.score),
        unit: cleanText(s.score.unit, 40),
        itemsCorrect: Math.max(0, Math.round(finiteNum(s.score.itemsCorrect) || 0)),
        itemsAttempted: Math.max(0, Math.round(finiteNum(s.score.itemsAttempted) || 0)),
        elapsedS: finiteNum(s.score.elapsedS) !== null ? Math.max(0, Math.round(Number(s.score.elapsedS))) : null,
      } : null,
      mazeNet: s.mazeNet && typeof s.mazeNet === 'object' ? {
        correct: Math.max(0, Math.round(finiteNum(s.mazeNet.correct) || 0)),
        incorrect: Math.max(0, Math.round(finiteNum(s.mazeNet.incorrect) || 0)),
        net: Math.max(0, Math.round(finiteNum(s.mazeNet.net) || 0)),
      } : null,
      mazeCeiling: !!s.mazeCeiling,
      items: items,
    };
    return compact;
  }

  function computeWeeklyMinutes(rawSessions, goalMin) {
    var input = Array.isArray(rawSessions) ? rawSessions : [];
    var goal = normalizeGoalMinutes(goalMin);
    var byId = Object.create(null);
    var sessions = [];
    input.forEach(function (s, idx) {
      if (!s || typeof s !== 'object' || mathSession(s)) return;
      var sid = cleanText(s.sessionId, 64) || ('session-' + idx);
      if (own(byId, sid)) return;
      byId[sid] = true;
      sessions.push(s);
    });

    var totalSeconds = 0;
    var maxDayMs = null;
    var records = sessions.map(function (s) {
      var sec = sessionActiveSeconds(s);
      totalSeconds += sec;
      var dayMs = sessionDayUtcMs(s);
      if (dayMs !== null && (maxDayMs === null || dayMs > maxDayMs)) {
        maxDayMs = dayMs;
      }
      return { sec: sec, dayMs: dayMs };
    });

    var weeklySeconds = 0;
    var weeklySessionCount = 0;
    var windowStartDate = '';
    var windowEndDate = '';
    var windowLabel = 'Latest 7-day window';

    if (maxDayMs !== null) {
      var windowStartMs = maxDayMs - (6 * DAY_MS);
      windowStartDate = isoFromUtcMs(windowStartMs);
      windowEndDate = isoFromUtcMs(maxDayMs);
      windowLabel = formatDate(windowStartDate) + ' \u2013 ' + formatDate(windowEndDate);
      records.forEach(function (rec) {
        if (rec.dayMs !== null && rec.dayMs >= windowStartMs && rec.dayMs <= maxDayMs) {
          weeklySeconds += rec.sec;
          weeklySessionCount += 1;
        }
      });
    } else if (records.length) {
      weeklySeconds = totalSeconds;
      weeklySessionCount = records.length;
      windowLabel = 'Logged sessions';
    }

    var weeklyMinutes = weeklySeconds > 0 ? Math.max(1, Math.round(weeklySeconds / 60)) : 0;
    var totalMinutes = totalSeconds > 0 ? Math.max(1, Math.round(totalSeconds / 60)) : 0;
    var rawPct = goal > 0 ? Math.round((weeklyMinutes / goal) * 100) : 0;
    var pct = Math.max(0, Math.min(100, rawPct));
    var met = goal > 0 && weeklyMinutes >= goal;
    var remainingMinutes = Math.max(0, goal - weeklyMinutes);
    var ariaLabel = weeklyMinutes + ' of ' + goal + ' weekly reading minutes completed'
      + (met ? ' (weekly goal met)' : '');

    return {
      goalMin: goal,
      weeklySeconds: weeklySeconds,
      weeklyMinutes: weeklyMinutes,
      weeklyMinutesLabel: formatMinutes(weeklySeconds),
      weeklySessionCount: weeklySessionCount,
      totalSeconds: totalSeconds,
      totalMinutes: totalMinutes,
      totalMinutesLabel: formatMinutes(totalSeconds),
      pct: pct,
      rawPct: rawPct,
      met: met,
      remainingMinutes: remainingMinutes,
      windowStartDate: windowStartDate,
      windowEndDate: windowEndDate,
      windowLabel: windowLabel,
      ariaLabel: ariaLabel,
    };
  }

  function detectMilestones(summary, weeklyOverride) {
    var sum = summary && typeof summary === 'object' ? summary : null;
    var byStrand = (sum && sum.byStrand) || {};
    var snap = (sum && sum.snapshot) || {};
    var weekly = weeklyOverride || snap.weekly || null;
    var earned = [];

    var strandMilestones = [
      ['word_study_morphology', 'word_study_milestone', 'Word Study Milestone'],
      ['grammar_syntax', 'grammar_milestone', 'Grammar Milestone'],
      ['comprehension_strategy', 'comprehension_milestone', 'Comprehension Milestone'],
      ['maze_fluency', 'maze_milestone', 'Maze Fluency Milestone'],
    ];

    strandMilestones.forEach(function (entry) {
      var st = byStrand[entry[0]];
      if (!st || !(st.sessions >= 1)) return;
      var strongMastery = st.firstTryPct !== null && st.firstTryPct >= 85;
      var sixWeeks = st.sessions >= 6;
      if (!strongMastery && !sixWeeks) return;
      var detail = strongMastery
        ? (st.firstTryPct + '% first-try accuracy across ' + countWord(st.sessions, 'session'))
        : (countWord(st.sessions, 'completed session') + ' in ' + st.shortLabel);
      earned.push({
        id: entry[1],
        label: entry[2],
        strand: entry[0],
        detail: detail,
      });
    });

    if (weekly && weekly.met) {
      earned.push({
        id: 'weekly_goal_met',
        label: 'Weekly Goal Met',
        strand: 'weekly_goal',
        detail: weekly.weeklyMinutes + ' of ' + weekly.goalMin + ' weekly reading minutes completed',
      });
    }

    if ((snap.sessionCount || 0) >= 6) {
      earned.push({
        id: 'track_six_weeks',
        label: '6-Week Practice Track',
        strand: 'track',
        detail: countWord(snap.sessionCount, 'completed reading session') + ' logged',
      });
    }

    if (!earned.length && (snap.sessionCount || 0) >= 1) {
      earned.push({
        id: 'reading_routine_started',
        label: 'Reading Routine Started',
        strand: 'routine',
        detail: countWord(snap.sessionCount, 'reading session') + ' logged',
      });
    }

    return earned;
  }

  function buildCertificateHtml(summary, options) {
    var sum = summary && typeof summary === 'object' ? summary : summarizeSessions([]);
    var opts = options && typeof options === 'object' ? options : {};
    var snap = sum.snapshot || {};
    var weekly = opts.weekly || snap.weekly || computeWeeklyMinutes([], opts.weeklyGoalMin || DEFAULT_WEEKLY_GOAL_MIN);
    var milestones = Array.isArray(opts.milestones) ? opts.milestones : detectMilestones(sum, weekly);
    var studentName = cleanText(opts.studentName || opts.learner || snap.learner, 60) || 'Self-Paced Reader';
    var latestHistoryDate = (Array.isArray(sum.history) && sum.history[0] && sum.history[0].date) || '';
    var dateLabel = cleanText(opts.dateLabel, 40)
      || (opts.date ? formatDate(opts.date) : '')
      || (latestHistoryDate ? formatDate(latestHistoryDate) : formatDate(new Date().toISOString().slice(0, 10)));
    var trackLine = cleanText(opts.trackLabel, 80)
      || (snap.placement && snap.placement.overallTrackLabel ? ('Reading Track: ' + snap.placement.overallTrackLabel) : 'Self-Paced Reading Practice');

    var milestoneHtml = milestones.length
      ? ('<ul class="cert-milestones">' + milestones.map(function (m) {
        return '<li class="cert-badge"><strong>' + escHtml(m.label) + '</strong><span>' + escHtml(m.detail) + '</span></li>';
      }).join('') + '</ul>')
      : '<p class="cert-empty">Add completed reading results files to record earned strand milestones.</p>';

    var activeStrands = (Array.isArray(sum.strandList) ? sum.strandList : []).filter(function (st) {
      return st && st.items > 0;
    });
    var strandsHtml = activeStrands.length
      ? ('<table class="cert-table" aria-label="Reading strand summary">'
        + '<thead><tr><th scope="col">Reading Strand</th><th scope="col">Sessions</th><th scope="col">First-Try Accuracy</th></tr></thead>'
        + '<tbody>'
        + activeStrands.map(function (st) {
          return '<tr><td>' + escHtml(st.label) + '</td><td>' + escHtml(String(st.sessions)) + '</td><td>' + escHtml(st.firstTryPct + '% (' + st.firstTry + '/' + st.items + ')') + '</td></tr>';
        }).join('')
        + '</tbody></table>')
      : '';

    var css = [
      '@page { size: landscape; margin: 0.5in; }',
      '* { box-sizing: border-box; }',
      'body { margin: 0; padding: 1.5rem; background: #f4f6f9; color: #162033; font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; line-height: 1.45; }',
      '.cert-frame { max-width: 58rem; margin: 0 auto; padding: 2rem 2.25rem; background: #ffffff; border: 4px double #1d3557; border-radius: 10px; }',
      '.cert-kicker { margin: 0; font-size: 0.8rem; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: #3d5a80; }',
      '.cert-title { margin: 0.35rem 0 0; font-family: Georgia, "Times New Roman", serif; font-size: 2rem; line-height: 1.2; color: #162033; }',
      '.cert-track { margin: 0.3rem 0 0; font-size: 0.98rem; color: #475569; }',
      '.cert-recipient { margin: 1.25rem 0 1rem; padding: 0.9rem 1.15rem; background: #f8fafc; border-left: 4px solid #1d3557; }',
      '.cert-presented { display: block; font-size: 0.82rem; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; color: #475569; }',
      '.cert-name { display: block; margin-top: 0.2rem; font-family: Georgia, "Times New Roman", serif; font-size: 1.75rem; font-weight: 700; color: #162033; }',
      '.cert-stats { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 0.75rem; margin: 1rem 0; }',
      '.cert-stat { padding: 0.7rem 0.85rem; background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 6px; }',
      '.cert-stat-label { display: block; font-size: 0.75rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; color: #475569; }',
      '.cert-stat-val { display: block; margin-top: 0.15rem; font-size: 1.2rem; font-weight: 700; color: #162033; font-variant-numeric: tabular-nums; }',
      '.cert-section-title { margin: 1.15rem 0 0.5rem; font-size: 0.95rem; font-weight: 700; letter-spacing: 0.04em; text-transform: uppercase; color: #1d3557; }',
      '.cert-milestones { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr)); gap: 0.55rem; }',
      '.cert-badge { padding: 0.55rem 0.75rem; border: 1.5px solid #1d3557; border-radius: 6px; background: #f8fafc; }',
      '.cert-badge strong { display: block; font-size: 0.92rem; color: #162033; }',
      '.cert-badge span { display: block; margin-top: 0.1rem; font-size: 0.82rem; color: #475569; }',
      '.cert-empty { margin: 0; color: #475569; font-size: 0.9rem; }',
      '.cert-table { width: 100%; border-collapse: collapse; margin-top: 0.5rem; font-size: 0.88rem; }',
      '.cert-table th, .cert-table td { padding: 0.45rem 0.65rem; border: 1px solid #cbd5e1; text-align: left; }',
      '.cert-table th { background: #f1f5f9; color: #162033; }',
      '.cert-meta-row { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 1rem; margin-top: 1.35rem; padding-top: 0.9rem; border-top: 1px solid #cbd5e1; font-size: 0.9rem; color: #334155; }',
      '.cert-footer { margin-top: 1rem; padding-top: 0.75rem; border-top: 1px dashed #cbd5e1; font-size: 0.8rem; color: #475569; }',
      '@media (max-width: 40rem) { .cert-stats { grid-template-columns: repeat(2, minmax(0, 1fr)); } }',
      '@media print { body { padding: 0; background: #ffffff; } .cert-frame { border-color: #162033; print-color-adjust: exact; -webkit-print-color-adjust: exact; } }',
      '@media (forced-colors: active) { .cert-frame, .cert-stat, .cert-badge, .cert-table th, .cert-table td { border-color: CanvasText; } }',
    ].join('\n');

    return [
      '<!doctype html>',
      '<html lang="en">',
      '<head>',
      '<meta charset="utf-8">',
      '<meta name="viewport" content="width=device-width, initial-scale=1">',
      '<meta http-equiv="Content-Security-Policy" content="' + CERT_CSP + '">',
      '<meta name="referrer" content="no-referrer">',
      '<title>Reading Progress Certificate \u2014 ' + escHtml(studentName) + '</title>',
      '<style>',
      css,
      '</style>',
      '</head>',
      '<body>',
      '<main class="cert-frame">',
      '<p class="cert-kicker">Informal Self-Paced Reading Practice Summary</p>',
      '<h1 class="cert-title">Reading Progress Certificate</h1>',
      '<p class="cert-track">' + escHtml(trackLine) + '</p>',
      '<div class="cert-recipient">',
      '<span class="cert-presented">Prepared for</span>',
      '<span class="cert-name">' + escHtml(studentName) + '</span>',
      '</div>',
      '<section class="cert-stats" aria-label="Reading summary totals">',
      '<div class="cert-stat"><span class="cert-stat-label">Sessions Completed</span><span class="cert-stat-val">' + escHtml(String(snap.sessionCount || 0)) + '</span></div>',
      '<div class="cert-stat"><span class="cert-stat-label">Active Reading Time</span><span class="cert-stat-val">' + escHtml(snap.totalMinutesLabel || '0 min') + '</span></div>',
      '<div class="cert-stat"><span class="cert-stat-label">Practice Days</span><span class="cert-stat-val">' + escHtml(String(snap.distinctDays || 0)) + '</span></div>',
      '<div class="cert-stat"><span class="cert-stat-label">Weekly Goal</span><span class="cert-stat-val">' + escHtml(weekly.weeklyMinutes + ' / ' + weekly.goalMin + ' min') + '</span></div>',
      '</section>',
      '<h2 class="cert-section-title">Completed Skill Milestones</h2>',
      milestoneHtml,
      strandsHtml ? ('<h2 class="cert-section-title">Reading Strand Summary</h2>' + strandsHtml) : '',
      '<div class="cert-meta-row">',
      '<span>Date: <strong>' + escHtml(dateLabel) + '</strong></span>',
      '<span>Student / Mentor Initials: ________________________</span>',
      '</div>',
      '<footer class="cert-footer">',
      'Informal Self-Paced Reading Practice Summary \u2014 for personal reading reflection only; not a standardized test, school grade, or official credential. Generated offline in your browser with nothing uploaded.',
      '</footer>',
      '</main>',
      '</body>',
      '</html>',
    ].join('\n');
  }

  function buildNextPracticeDraft(strandKey, summary) {
    var rawKey = cleanText(strandKey, 48).toLowerCase();
    var map = {
      word_study_morphology: {
        strand: 'word_study_morphology',
        kind: 'morphology',
        placeKey: 'word_study',
        targetHref: 'packets-morphology.html',
        baseTitle: 'Word Study & Morphology',
      },
      morphology: {
        strand: 'word_study_morphology',
        kind: 'morphology',
        placeKey: 'word_study',
        targetHref: 'packets-morphology.html',
        baseTitle: 'Word Study & Morphology',
      },
      word_study: {
        strand: 'word_study_morphology',
        kind: 'morphology',
        placeKey: 'word_study',
        targetHref: 'packets-morphology.html',
        baseTitle: 'Word Study & Morphology',
      },
      grammar_syntax: {
        strand: 'grammar_syntax',
        kind: 'grammar',
        placeKey: 'grammar',
        targetHref: 'packets-grammar.html',
        baseTitle: 'Grammar & Academic Syntax',
      },
      grammar: {
        strand: 'grammar_syntax',
        kind: 'grammar',
        placeKey: 'grammar',
        targetHref: 'packets-grammar.html',
        baseTitle: 'Grammar & Academic Syntax',
      },
      comprehension_strategy: {
        strand: 'comprehension_strategy',
        kind: 'comprehension',
        placeKey: 'comprehension',
        targetHref: 'packets-comprehension.html',
        baseTitle: 'Guided Comprehension',
      },
      comprehension: {
        strand: 'comprehension_strategy',
        kind: 'comprehension',
        placeKey: 'comprehension',
        targetHref: 'packets-comprehension.html',
        baseTitle: 'Guided Comprehension',
      },
    };
    if (!own(map, rawKey)) return null;
    var cfg = map[rawKey];
    var sum = summary && typeof summary === 'object' ? summary : null;
    var st = (sum && sum.byStrand && sum.byStrand[cfg.strand])
      || (sum && sum.strand === cfg.strand ? sum : null);
    var placement = sum && sum.snapshot && sum.snapshot.placement ? sum.snapshot.placement : null;
    var placeTrack = placement && placement.strands && placement.strands[cfg.placeKey]
      ? placement.strands[cfg.placeKey].track
      : '';

    var tier = (st && st.recommendation && st.recommendation.tier) || 'parallel';
    var band = (tier === 'reteach' || tier === 'parallel' || tier === 'advance') ? tier : 'parallel';

    var zone = 'builder';
    if (cfg.kind === 'comprehension') {
      if (band === 'reteach') zone = 'hilo';
      else if (band === 'advance') zone = 'hs';
      else if (placeTrack === 'bridge') zone = 'hilo';
      else if (placeTrack === 'advanced') zone = 'hs';
      else zone = 'ms';
    } else {
      if (band === 'reteach') zone = 'bridge';
      else if (band === 'advance') zone = 'advanced';
      else if (placeTrack === 'bridge' || placeTrack === 'builder' || placeTrack === 'advanced') zone = placeTrack;
      else zone = 'builder';
    }

    var missed = (st && Array.isArray(st.missedItems) ? st.missedItems : [])
      .map(function (w) { return cleanText(w, 60); })
      .filter(Boolean)
      .slice(0, 12);

    var bandSuffix = band === 'reteach' ? 'Review Practice' : (band === 'advance' ? 'Next-Step Practice' : 'Parallel Practice');
    var title = cleanText(cfg.baseTitle + ' ' + bandSuffix, 80);

    var fallbackHref = cfg.targetHref + '#zone=' + encodeURIComponent(zone);
    if (cfg.kind === 'morphology') {
      if (missed.length) fallbackHref += '&words=' + encodeURIComponent(missed.join('\n'));
      fallbackHref += '&title=' + encodeURIComponent(title);
    } else if (cfg.kind === 'grammar') {
      fallbackHref += '&title=' + encodeURIComponent(title);
    }

    var out = {
      kind: cfg.kind,
      strand: cfg.strand,
      title: title,
      recommendationBand: band,
      zone: zone,
      missedItems: missed.slice(),
      targetHref: cfg.targetHref,
      fallbackHref: fallbackHref,
    };
    if (cfg.kind === 'morphology') {
      out.words = missed.slice();
    }
    return out;
  }

  // The weekly playlist title survives older result formats. A drill, a
  // repeated save, or a file's date alone gives no evidence of a new week.
  function weeklyPlaylist(session) {
    var id = cleanText(session.packetId, 80);
    var match = /^oer_(hs|ms)_t([123])_w(1[0-2]|[1-9])$/i.exec(id);
    if (match) return { band: match[1].toLowerCase(), track: ['', 'bridge', 'builder', 'advanced'][+match[2]], week: +match[3] };
    var sources = [session.title, id, session.sourceFile];
    for (var i = 0; i < sources.length; i++) {
      var label = cleanText(sources[i], 120).replace(/[_-]+/g, ' ');
      var named = /\b(bridge|builder|advanced)\s+week\s*0?(1[0-2]|[1-9])\b/i.exec(label);
      if (named) return { band: '', track: named[1].toLowerCase(), week: +named[2] };
      var general = /\bweek\s*0?(1[0-2]|[1-9])\b\s+(?:reading\s+)?unit playlist\b/i.exec(label);
      if (general) return { band: '', track: '', week: +general[1] };
    }
    return null;
  }

  function weeklyPlan(strand, band) {
    var weeks = Object.create(null);
    (strand && strand.weeklyEvidence || []).forEach(function (entry) {
      if (band && entry.band && entry.band !== band) return;
      if (!weeks[entry.week] || weeks[entry.week].time <= entry.time) weeks[entry.week] = entry;
    });
    var next = 1;
    while (next <= 12 && weeks[next]) next++;
    return { weeks: weeks, recorded: Object.keys(weeks).length, next: next <= 12 ? next : null };
  }

  function trackForStrand(key, summary) {
    var draft = buildNextPracticeDraft(key, summary);
    var zone = draft && draft.zone;
    if (zone === 'hilo' || zone === 'bridge') return 'bridge';
    if (zone === 'hs' || zone === 'advanced') return 'advanced';
    return 'builder';
  }

  function summarizeSessions(rawSessions, options) {
    var opts = options && typeof options === 'object' ? options : {};
    var input = Array.isArray(rawSessions) ? rawSessions : [];
    var byId = Object.create(null);
    var sessions = [];
    var readingSessionCount = 0;
    input.forEach(function (s, idx) {
      if (!s || typeof s !== 'object') return;
      var sid = cleanText(s.sessionId, 64) || ('session-' + idx);
      if (own(byId, sid)) return;
      byId[sid] = true;
      sessions.push(s);
      if (!mathSession(s)) readingSessionCount += 1;
    });

    var acc = Object.create(null);
    STRAND_ORDER.forEach(function (key) {
      var def = STRAND_DEFS[key];
      acc[key] = {
        strand: key,
        weeklyEvidence: [],
        label: def.label,
        shortLabel: def.shortLabel,
        makerHref: def.makerHref,
        makerLabel: def.makerLabel,
        scaffoldLabel: def.scaffoldLabel,
        sessions: 0,
        items: 0,
        correct: 0,
        firstTry: 0,
        scaffoldItems: 0,
        ruleCardCount: 0,
        lookbackCount: 0,
        hintCount: 0,
        stepDownCount: 0,
        latestMazeScore: null,
        latestMazeNet: null,
        mazeThreeErrors: false,
        _latestMazeTime: -1,
        _missMap: Object.create(null),
        _missList: [],
        _trendPoints: [],
      };
    });

    var mathAcc = Object.create(null);
    MATH_STRAND_ORDER.forEach(function (key) {
      var def = MATH_STRAND_DEFS[key];
      mathAcc[key] = {
        strand: key,
        label: def.label,
        shortLabel: def.shortLabel,
        makerHref: def.makerHref,
        makerLabel: def.makerLabel,
        scaffoldLabel: def.scaffoldLabel,
        sessions: 0,
        items: 0,
        correct: 0,
        firstTry: 0,
        scaffoldItems: 0,
        hintCount: 0,
        _missMap: Object.create(null),
        _missList: [],
        _trendPoints: [],
      };
    });
    var mathSessionCount = 0;

    var TOOL_LABELS = {
      readaloud: 'Read aloud',
      wordreplays: 'Word audio replays',
      vocab_glossary: 'Word-parts glossary',
      active_highlight: 'Active reading highlights',
      click_to_cite: 'Click-to-cite quotes',
      grammar_ref: 'Syntax quick-reference',
      rule_card_used: 'Rule cards',
      rulecard: 'Rule cards',
      lookback_used: 'Look-back hints',
      lookback: 'Look-back hints',
      step_down_rescue: 'Step-down rescue cards',
      guided_rescue_pass: 'Guided mastery checks',
      rescue_transfer_pass: 'Mastery transfer checks',
      signal_words: 'Signal-word spotlight',
      vocab_preview: 'Pre-reading vocab warm-up',
      comp_strategy: 'Reading strategy tips',
      evidence_filter: 'Evidence filter check',
      organizer_tip: 'Graphic organizer tip',
      syllable_strategy: 'Syllable division strategy',
      affix_key: 'Affix quick key',
      punct_test: 'Punctuation & boundary test',
      connector_guide: 'Connector meaning map',
      revision_check: '3-point revision check',
      clause_helper: 'Clause diagnostic helper',
      mentor_example: 'Mentor response comparisons',
      cognate_bridge: 'Cognate bridges',
      model_viewed: 'Pre-lesson worked models',
    };
    var toolCounts = Object.create(null);
    var writtenPortfolio = [];
    var wordHistoryMap = Object.create(null);
    var mathSkillHistoryMap = Object.create(null);
    var NON_SCORED_ACTS = { morph_model: 1, comp_model: 1, gram_model: 1, comp_reflect: 1, hs_placement_summary: 1, math_placement_summary: 1 };

    var totalActiveSeconds = 0;
    var daysMap = Object.create(null);
    var history = [];
    var trails = [];
    var resultsReader = root && root.AlloPacketResults;
    if (!resultsReader && typeof require === 'function') resultsReader = require('./packets_results_reader.js');
    var latestLearner = '';
    var latestLearnerTime = -1;
    var pathwayStats = {
      sessions: 0,
      items: 0,
      firstTry: 0,
      correct: 0,
      highestStep: 0,
      latestStep: 0,
      guidedCorrect: 0,
      lessonCorrect: 0,
      clueRequests: 0,
      listenRequests: 0,
      needsTeacherAlerts: [],
      _alertKeys: Object.create(null),
      latestDate: '',
      latestTime: -1,
    };
    var mathPathwayStats = {
      sessions: 0,
      items: 0,
      firstTry: 0,
      correct: 0,
      highestStep: 0,
      latestDate: '',
      latestTime: -1,
    };

    sessions.forEach(function (s) {
      var activeSec = sessionActiveSeconds(s);
      totalActiveSeconds += activeSec;
      var dStr = cleanText(s.date, 20);
      if (/^\d{4}-\d{2}-\d{2}$/.test(dStr)) daysMap[dStr] = true;
      var sLearner = cleanText(s.learner, 60);
      var sTime = sessionSortKey(s);
      if (sLearner && sTime >= latestLearnerTime) {
        latestLearner = sLearner;
        latestLearnerTime = sTime;
      }

      var sessionStrands = Object.create(null);
      var story = resultsReader && resultsReader.storyTrailReport && resultsReader.storyTrailReport(s);
      var week = story ? null : weeklyPlaylist(s);
      if (story) {
        story.dateLabel = formatDate(s.date);
        story.sortKey = sTime;
        trails.push(story);
      }
      var sessionStrandStats = Object.create(null);
      var sessionMathStrands = Object.create(null);
      var sessionMathStrandStats = Object.create(null);
      var hasPlacement = cleanText(s.measure, 40).toLowerCase() === 'hs_reading_placement';
      var hasMathPlacement = cleanText(s.measure, 40).toLowerCase() === 'hs_math_placement';
      var hasPathway = false;
      var lastItemStep = 0;
      var hasMathPathway = cleanText(s.packetId, 48).toLowerCase() === 'guided-math-pathway'
        || cleanText(s.measure, 40).toLowerCase() === 'guided_math_pathway';
      var sAttempted = 0;
      var sFirstTry = 0;
      var sCorrect = 0;

      var items = Array.isArray(s.items) ? s.items : [];
      items.forEach(function (it) {
        if (!it || typeof it !== 'object') return;
        var actLow = cleanText(it.activity, 40).toLowerCase();
        if ((actLow === 'pathway_step' || actLow === 'pathway_needs_teacher') && !it.practice && it.scored !== false && it.attempted !== false) {
          hasPathway = true;
          pathwayStats.items += 1;
          sAttempted += 1;
          var level = Number(it.helpLevel || it.help_level) || 0;
          var used = parseSupportsMap(it.supports);
          if (used.clue_requested) pathwayStats.clueRequests += 1;
          if (used.listen_requested) pathwayStats.listenRequests += 1;
          if (it.correct) {
            pathwayStats.correct += 1;
            sCorrect += 1;
            if (level >= 2) pathwayStats.lessonCorrect += 1;
            else if (level === 1 || used.clue_requested) pathwayStats.guidedCorrect += 1;
            else if (it.firstTry && !(Number(it.tries || it.attempts) > 1)) {
              pathwayStats.firstTry += 1;
              sFirstTry += 1;
            }
          }
          var rawTag = cleanText(it.target || it.itemId || it.sound || it.missedSound || it.missed_sound, 80);
          var stepM = /step[_\s-]?(\d+)/i.exec(rawTag);
          var stNum = stepM && Number(stepM[1]) <= 16 ? Number(stepM[1]) : 0;
          if (stNum) lastItemStep = stNum;
          if (stNum > pathwayStats.highestStep) pathwayStats.highestStep = stNum;
          if (actLow === 'pathway_needs_teacher' || cleanText(it.teachKind || it.teach_kind, 30).toLowerCase() === 'needs_teacher') {
            var aKey = 'step' + (stNum || 1) + ':' + rawTag;
            if (!own(pathwayStats._alertKeys, aKey)) {
              pathwayStats._alertKeys[aKey] = true;
              pathwayStats.needsTeacherAlerts.push({
                step: stNum || 1,
                word: cleanText(it.word, 40),
                skill: rawTag.replace(/^step[_\s-]?\d+[:_]?/i, '').replace(/_/g, ' ') || 'pattern',
              });
            }
          }
          return;
        }
        var rawSup = parseSupportsMap(it.supports);
        Object.keys(rawSup).forEach(function (sk) {
          var nice = own(TOOL_LABELS, sk) ? TOOL_LABELS[sk] : '';
          if (nice) toolCounts[nice] = (toolCounts[nice] || 0) + rawSup[sk];
        });
        if (actLow === 'comp_reflect') {
          var rArr = Array.isArray(it.responses) ? it.responses : [];
          var wTxt = cleanText((rArr.length ? rArr[rArr.length - 1] : '') || it.answer || '', 260);
          if (wTxt && !/^(recorded|traced|read|skipped)$/i.test(wTxt)) {
            writtenPortfolio.push({
              date: dStr,
              dateLabel: formatDate(dStr),
              sortKey: sTime,
              title: cleanText(s.title, 80) || 'Guided Comprehension',
              text: wTxt,
            });
          }
          sessionStrands.comprehension_strategy = true;
          return;
        }
        var st = classifyItemStrand(it, s);
        var mSt = st ? '' : classifyMathStrand(it, s);
        if (st === 'hs_reading_placement') {
          hasPlacement = true;
          if (!it.practice && it.attempted !== false && actLow === 'hs_placement_item') {
            sAttempted += 1;
            if (it.correct) sCorrect += 1;
            if (it.firstTry) sFirstTry += 1;
          }
          return;
        }
        if (mSt === 'hs_math_placement') {
          hasMathPlacement = true;
          return;
        }
        if (it.practice || it.scored === false || it.attempted === false || own(NON_SCORED_ACTS, actLow)) return;
        sAttempted += 1;
        if (it.correct) sCorrect += 1;
        if (it.firstTry) sFirstTry += 1;
        if (mSt && own(mathAcc, mSt)) {
          if (actLow === 'math_placement_item') hasMathPlacement = true;
          if (actLow === 'guided_math_pathway') hasMathPathway = true;
          if (hasMathPathway) {
            mathPathwayStats.items += 1;
            if (it.correct) mathPathwayStats.correct += 1;
            if (it.firstTry && it.correct) mathPathwayStats.firstTry += 1;
          }
          sessionMathStrands[mSt] = true;
          if (!sessionMathStrandStats[mSt]) sessionMathStrandStats[mSt] = { items: 0, firstTry: 0 };
          sessionMathStrandStats[mSt].items += 1;
          if (it.firstTry) sessionMathStrandStats[mSt].firstTry += 1;
          var mBucket = mathAcc[mSt];
          mBucket.items += 1;
          if (it.correct) mBucket.correct += 1;
          if (it.firstTry) mBucket.firstTry += 1;
          if (!it.firstTry || !it.correct) {
            var mMiss = cleanText(it.word || it.target || it.itemId, 60);
            var mKey = mMiss.toLowerCase();
            if (mMiss && mKey && !(mKey in {})) {
              if (!own(mBucket._missMap, mKey)) {
                var mEntry = { key: mKey, label: mMiss, count: 1, order: mBucket._missList.length };
                mBucket._missMap[mKey] = mEntry;
                mBucket._missList.push(mEntry);
              } else {
                mBucket._missMap[mKey].count += 1;
              }
            }
          }
          var mSup = parseSupportsMap(it.supports);
          var hasMathHint = (mSup.hint || 0) > 0 || (mSup.math_hint || 0) > 0 || (mSup.worked_example || 0) > 0 || (mSup.step_hint || 0) > 0 || (mSup.step_down_rescue || 0) > 0;
          if (hasMathHint) {
            mBucket.hintCount += 1;
            mBucket.scaffoldItems += 1;
          }
          var rescueRecovered = (mSup.rescue_transfer_pass || 0) > 0;
          Object.keys(mSup).forEach(function (dk) {
            if (own(MATH_DIAG_FRIENDLY, dk)) {
              if (!own(mathSkillHistoryMap, dk)) {
                mathSkillHistoryMap[dk] = {
                  key: dk,
                  label: MATH_DIAG_FRIENDLY[dk].label,
                  strand: MATH_DIAG_FRIENDLY[dk].strand,
                  cue: MATH_DIAG_FRIENDLY[dk].cue,
                  misses: 0,
                  lastMissTime: -1,
                  lastMasteryTime: -1,
                };
              }
              mathSkillHistoryMap[dk].misses += mSup[dk];
              if (sTime >= mathSkillHistoryMap[dk].lastMissTime) mathSkillHistoryMap[dk].lastMissTime = sTime;
              if (rescueRecovered && sTime >= mathSkillHistoryMap[dk].lastMasteryTime) {
                mathSkillHistoryMap[dk].lastMasteryTime = sTime + 1;
              }
            }
          });
          var msSkillId = cleanText(it.word || it.itemId, 60);
          var msSkillKey = msSkillId.toLowerCase();
          if (msSkillId && msSkillKey && !(msSkillKey in {})) {
            if (!it.firstTry || !it.correct) {
              if (!own(mathSkillHistoryMap, msSkillKey)) {
                var niceSkill = msSkillId.replace(/^ms_(?:rat|alg|geo)_u\d+_/i, '').replace(/[_-]+/g, ' ').trim();
                mathSkillHistoryMap[msSkillKey] = {
                  key: msSkillKey,
                  label: niceSkill ? (MATH_STRAND_DEFS[mSt].shortLabel + ': ' + niceSkill) : (MATH_STRAND_DEFS[mSt].shortLabel + ' practice item'),
                  strand: mSt,
                  cue: MATH_STRAND_DEFS[mSt].reteachDetail,
                  misses: 0,
                  lastMissTime: -1,
                  lastMasteryTime: -1,
                };
              }
              mathSkillHistoryMap[msSkillKey].misses += 1;
              if (sTime >= mathSkillHistoryMap[msSkillKey].lastMissTime) mathSkillHistoryMap[msSkillKey].lastMissTime = sTime;
              if (rescueRecovered && sTime >= mathSkillHistoryMap[msSkillKey].lastMasteryTime) {
                mathSkillHistoryMap[msSkillKey].lastMasteryTime = sTime + 1;
              }
            } else if (own(mathSkillHistoryMap, msSkillKey)) {
              if (sTime >= mathSkillHistoryMap[msSkillKey].lastMasteryTime) {
                mathSkillHistoryMap[msSkillKey].lastMasteryTime = sTime;
              }
            }
          }
          return;
        }
        if (!st || !own(acc, st)) return;

        sessionStrands[st] = true;
        if (!sessionStrandStats[st]) sessionStrandStats[st] = { items: 0, firstTry: 0 };
        sessionStrandStats[st].items += 1;
        if (it.firstTry) sessionStrandStats[st].firstTry += 1;
        var bucket = acc[st];
        bucket.items += 1;
        if (it.correct) bucket.correct += 1;
        if (it.firstTry) bucket.firstTry += 1;

        if (st === 'word_study_morphology') {
          var wWord = cleanText(it.word, 40);
          var wKey = wWord.toLowerCase();
          if (wWord && /^[a-z][a-z'-]{2,31}$/i.test(wWord) && !(wKey in {})) {
            if (!own(wordHistoryMap, wKey)) {
              wordHistoryMap[wKey] = { word: wWord, misses: 0, lastMissTime: -1, lastFirstTryTime: -1 };
            }
            if (!it.firstTry || !it.correct) {
              wordHistoryMap[wKey].misses += 1;
              if (sTime >= wordHistoryMap[wKey].lastMissTime) wordHistoryMap[wKey].lastMissTime = sTime;
            } else if (sTime >= wordHistoryMap[wKey].lastFirstTryTime) {
              wordHistoryMap[wKey].lastFirstTryTime = sTime;
            }
          }
        }
        if (!it.firstTry || !it.correct) {
          var missLabel = cleanText(it.word || it.target || it.itemId, 60);
          var missKey = missLabel.toLowerCase();
          if (missLabel && missKey && !(missKey in {})) {
            if (!own(bucket._missMap, missKey)) {
              var entry = { key: missKey, label: missLabel, count: 1, order: bucket._missList.length };
              bucket._missMap[missKey] = entry;
              bucket._missList.push(entry);
            } else {
              bucket._missMap[missKey].count += 1;
            }
          }
        }

        var sup = parseSupportsMap(it.supports);
        var hasRule = (sup.rule_card_used || 0) > 0 || (sup.rulecard || 0) > 0;
        var hasLookback = (sup.lookback_used || 0) > 0 || (sup.lookback || 0) > 0;
        var hasHint = (sup.hint || 0) > 0;
        var hasStepDown = (sup.step_down_rescue || 0) > 0;
        if (hasRule) bucket.ruleCardCount += 1;
        if (hasLookback) bucket.lookbackCount += 1;
        if (hasHint) bucket.hintCount += 1;
        if (hasStepDown) bucket.stepDownCount += 1;
        if (hasRule || hasLookback || hasHint || hasStepDown) bucket.scaffoldItems += 1;
      });

      Object.keys(sessionStrands).forEach(function (k) {
        acc[k].sessions += 1;
        if (sessionStrandStats[k] && sessionStrandStats[k].items > 0) {
          if (week) acc[k].weeklyEvidence.push({ band: week.band, track: week.track, week: week.week, time: sTime });
          acc[k]._trendPoints.push({
            date: dStr,
            dateLabel: formatDate(dStr),
            sortKey: sTime,
            pct: Math.round((sessionStrandStats[k].firstTry / sessionStrandStats[k].items) * 100),
            title: cleanText(s.title, 60) || acc[k].shortLabel,
          });
        }
      });

      var matchedMathKeys = MATH_STRAND_ORDER.filter(function (k) { return !!sessionMathStrands[k]; });
      if (matchedMathKeys.length || hasMathPlacement) mathSessionCount += 1;
      matchedMathKeys.forEach(function (k) {
        mathAcc[k].sessions += 1;
        if (sessionMathStrandStats[k] && sessionMathStrandStats[k].items > 0) {
          mathAcc[k]._trendPoints.push({
            date: dStr,
            dateLabel: formatDate(dStr),
            sortKey: sTime,
            pct: Math.round((sessionMathStrandStats[k].firstTry / sessionMathStrandStats[k].items) * 100),
            title: cleanText(s.title, 60) || mathAcc[k].shortLabel,
          });
        }
      });

      // Capture Maze 3-minute check score metadata when present.
      if (sessionStrands.maze_fluency || cleanText(s.measure, 40).toLowerCase() === 'maze_correct_3m') {
        var mTime = sessionSortKey(s);
        var mBucket = acc.maze_fluency;
        if (!sessionStrands.maze_fluency) {
          mBucket.sessions += 1;
          sessionStrands.maze_fluency = true;
        }
        if (mTime >= mBucket._latestMazeTime) {
          mBucket._latestMazeTime = mTime;
          if (s.score && finiteNum(s.score.score) !== null) {
            mBucket.latestMazeScore = Math.round(Number(s.score.score));
          }
          if (s.mazeNet && finiteNum(s.mazeNet.net) !== null) {
            mBucket.latestMazeNet = Math.round(Number(s.mazeNet.net));
          }
          mBucket.mazeThreeErrors = !!s.mazeCeiling;
        }
      }

      if (hasPathway) {
        pathwayStats.sessions += 1;
        // A targeted round can span several levels without moving the map.
        // The return's own step is authoritative, including after a student
        // moves back for review. Older files may only have an item tag.
        var mapMatch = /step[-_\s]+(\d+)\b/i.exec(cleanText(s.packetId, 100) + ' ' + cleanText(s.title, 100));
        var mapStep = Number(s.pathwayStep || (mapMatch && mapMatch[1]));
        if (!Number.isInteger(mapStep) || mapStep < 1 || mapStep > 16) mapStep = lastItemStep;
        if (sTime >= pathwayStats.latestTime) {
          pathwayStats.latestTime = sTime;
          pathwayStats.latestDate = dStr;
          pathwayStats.latestStep = mapStep;
        }
      }
      if (hasMathPathway) {
        mathPathwayStats.sessions += 1;
        if (sTime >= mathPathwayStats.latestTime) {
          mathPathwayStats.latestTime = sTime;
          mathPathwayStats.latestDate = dStr;
        }
        var mathStepM = /step\s+(\d+)/i.exec(cleanText(s.title, 100));
        var mStep = mathStepM ? Math.max(1, Math.min(13, Number(mathStepM[1]) || 1)) : 0;
        if (mStep > mathPathwayStats.highestStep) mathPathwayStats.highestStep = mStep;
      }

      var matchedKeys = STRAND_ORDER.filter(function (k) { return !!sessionStrands[k]; });
      var strandKey = '';
      var strandLabel = 'Reading practice';
      if (story) {
        strandKey = 'story_trail';
        strandLabel = story.subject === 'vocab' ? 'Story Trail · Vocabulary' : 'Story Trail · Phonics';
        sAttempted = story.attempted;
        sFirstTry = story.firstTry;
        sCorrect = story.correct;
      } else if (hasPathway && matchedKeys.length === 0 && matchedMathKeys.length === 0) {
        strandKey = 'guided_pathway';
        strandLabel = 'Guided Reading Pathway';
      } else if (hasMathPlacement && matchedKeys.length === 0) {
        strandKey = 'hs_math_placement';
        strandLabel = '3-Strand Math Placement Check';
      } else if (hasPlacement && matchedKeys.length === 0) {
        strandKey = 'hs_reading_placement';
        strandLabel = '3-Strand Placement Check';
      } else if (matchedKeys.length === 0 && matchedMathKeys.length === 1) {
        strandKey = matchedMathKeys[0];
        strandLabel = MATH_STRAND_DEFS[matchedMathKeys[0]].label;
      } else if (matchedKeys.length === 0 && matchedMathKeys.length > 1) {
        strandKey = 'math_multi';
        strandLabel = 'Math (' + matchedMathKeys.map(function (k) { return MATH_STRAND_DEFS[k].shortLabel; }).join(' + ') + ')';
      } else if (matchedKeys.length === 1) {
        strandKey = matchedKeys[0];
        strandLabel = STRAND_DEFS[matchedKeys[0]].label;
      } else if (matchedKeys.length > 1) {
        strandKey = 'playlist_multi';
        strandLabel = 'Multi-strand (' + matchedKeys.map(function (k) { return STRAND_DEFS[k].shortLabel; }).join(' + ') + ')';
      }

      var sumObj = s.summary && typeof s.summary === 'object' ? s.summary : null;
      var rowFirstTryPct = sAttempted > 0
        ? Math.round((sFirstTry / sAttempted) * 100)
        : (sumObj && finiteNum(sumObj.firstTryPct) !== null ? clampPct(sumObj.firstTryPct) : null);
      var rowAccPct = sAttempted > 0
        ? Math.round((sCorrect / sAttempted) * 100)
        : (sumObj && finiteNum(sumObj.accuracyPct) !== null ? clampPct(sumObj.accuracyPct) : null);

      history.push({
        sessionId: cleanText(s.sessionId, 64),
        date: dStr,
        dateLabel: formatDate(dStr),
        sortKey: sessionSortKey(s),
        title: cleanText(s.title, 80) || cleanText(s.packetId, 80) || 'Reading packet',
        strandKey: strandKey,
        strandLabel: strandLabel,
        mode: s.mode === 'probe' ? 'check' : 'practice',
        firstTryPct: rowFirstTryPct,
        accuracyPct: rowAccPct,
        itemsAttempted: sAttempted || (sumObj && finiteNum(sumObj.attempted)) || 0,
        activeSeconds: activeSec,
        minutesLabel: formatMinutes(activeSec),
        sourceFile: cleanText(s.sourceFile, 120),
      });
    });

    history.sort(function (a, b) {
      if (b.sortKey !== a.sortKey) return b.sortKey - a.sortKey;
      return String(a.title).localeCompare(String(b.title));
    });

    var byStrand = {};
    var strandList = STRAND_ORDER.map(function (key) {
      var b = acc[key];
      var firstTryPct = b.items > 0 ? Math.round((b.firstTry / b.items) * 100) : null;
      var accuracyPct = b.items > 0 ? Math.round((b.correct / b.items) * 100) : null;
      var scaffoldRatePct = b.items > 0 ? Math.round((b.scaffoldItems / b.items) * 100) : 0;
      var missedItems = b._missList.slice().sort(function (a, c) {
        if (c.count !== a.count) return c.count - a.count;
        return a.order - c.order;
      }).map(function (entry) { return entry.label; }).slice(0, 12);
      var trend = b._trendPoints.slice().sort(function (a, c) {
        return a.sortKey - c.sortKey;
      }).slice(-10);
      var trendDelta = trend.length >= 2 ? (trend[trend.length - 1].pct - trend[0].pct) : null;
      var stat = {
        strand: b.strand,
        label: b.label,
        shortLabel: b.shortLabel,
        makerHref: b.makerHref,
        makerLabel: b.makerLabel,
        scaffoldLabel: b.scaffoldLabel,
        sessions: b.sessions,
        weeklyEvidence: b.weeklyEvidence,
        items: b.items,
        correct: b.correct,
        firstTry: b.firstTry,
        firstTryPct: firstTryPct,
        accuracyPct: accuracyPct,
        scaffoldItems: b.scaffoldItems,
        ruleCardCount: b.ruleCardCount,
        lookbackCount: b.lookbackCount,
        hintCount: b.hintCount,
        stepDownCount: b.stepDownCount,
        scaffoldRatePct: scaffoldRatePct,
        latestMazeScore: b.latestMazeScore,
        latestMazeNet: b.latestMazeNet,
        mazeThreeErrors: b.mazeThreeErrors,
        missedItems: missedItems,
        trend: trend,
        trendDelta: trendDelta,
      };
      stat.recommendation = recommendNextStep(stat);
      byStrand[key] = stat;
      return stat;
    });

    var byMathStrand = {};
    var mathStrandList = MATH_STRAND_ORDER.map(function (key) {
      var b = mathAcc[key];
      var firstTryPct = b.items > 0 ? Math.round((b.firstTry / b.items) * 100) : null;
      var accuracyPct = b.items > 0 ? Math.round((b.correct / b.items) * 100) : null;
      var scaffoldRatePct = b.items > 0 ? Math.round((b.scaffoldItems / b.items) * 100) : 0;
      var missedItems = b._missList.slice().sort(function (a, c) {
        if (c.count !== a.count) return c.count - a.count;
        return a.order - c.order;
      }).map(function (entry) { return entry.label; }).slice(0, 12);
      var trend = b._trendPoints.slice().sort(function (a, c) {
        return a.sortKey - c.sortKey;
      }).slice(-10);
      var trendDelta = trend.length >= 2 ? (trend[trend.length - 1].pct - trend[0].pct) : null;
      var stat = {
        strand: b.strand,
        label: b.label,
        shortLabel: b.shortLabel,
        makerHref: b.makerHref,
        makerLabel: b.makerLabel,
        scaffoldLabel: b.scaffoldLabel,
        sessions: b.sessions,
        items: b.items,
        correct: b.correct,
        firstTry: b.firstTry,
        firstTryPct: firstTryPct,
        accuracyPct: accuracyPct,
        scaffoldItems: b.scaffoldItems,
        hintCount: b.hintCount,
        scaffoldRatePct: scaffoldRatePct,
        missedItems: missedItems,
        trend: trend,
        trendDelta: trendDelta,
      };
      stat.recommendation = recommendMathNextStep(stat);
      byMathStrand[key] = stat;
      return stat;
    });

    var placement = analyzePlacement(sessions);
    var mathPlacement = analyzeMathPlacement(sessions);
    var hasMathData = mathSessionCount > 0 || !!mathPlacement || mathPathwayStats.sessions > 0;
    var distinctDays = Object.keys(daysMap).length;
    var totalMinutes = totalActiveSeconds > 0 ? Math.max(1, Math.round(totalActiveSeconds / 60)) : 0;
    var weekly = computeWeeklyMinutes(sessions, opts.weeklyGoalMin || DEFAULT_WEEKLY_GOAL_MIN);

    writtenPortfolio.sort(function (a, b) { return b.sortKey - a.sortKey; });
    var helpfulTools = Object.keys(toolCounts).map(function (lbl) {
      return { label: lbl, count: toolCounts[lbl] };
    }).sort(function (a, b) { return b.count - a.count; });
    var wordsToOwn = Object.keys(wordHistoryMap).map(function (wk) {
      var rec = wordHistoryMap[wk];
      return {
        word: rec.word,
        misses: rec.misses,
        masteredLater: rec.misses > 0 && rec.lastFirstTryTime > rec.lastMissTime,
      };
    }).filter(function (w) { return w.misses > 0; }).sort(function (a, b) {
      if (a.masteredLater !== b.masteredLater) return a.masteredLater ? 1 : -1;
      if (b.misses !== a.misses) return b.misses - a.misses;
      return a.word.localeCompare(b.word);
    }).slice(0, 12);

    var mathSkillsToOwn = Object.keys(mathSkillHistoryMap).map(function (mk) {
      var rec = mathSkillHistoryMap[mk];
      return {
        key: rec.key,
        label: rec.label,
        strand: rec.strand,
        cue: rec.cue,
        misses: rec.misses,
        masteredLater: rec.misses > 0 && rec.lastMasteryTime > rec.lastMissTime,
      };
    }).filter(function (m) { return m.misses > 0; }).sort(function (a, b) {
      if (a.masteredLater !== b.masteredLater) return a.masteredLater ? 1 : -1;
      var aDiag = a.key.indexOf('diag_') === 0 ? 0 : 1;
      var bDiag = b.key.indexOf('diag_') === 0 ? 0 : 1;
      if (aDiag !== bDiag) return aDiag - bDiag;
      if (b.misses !== a.misses) return b.misses - a.misses;
      return a.label.localeCompare(b.label);
    }).slice(0, 12);

    var guidedPathway = pathwayStats.sessions > 0 ? {
      sessions: pathwayStats.sessions,
      items: pathwayStats.items,
      firstTry: pathwayStats.firstTry,
      correct: pathwayStats.correct,
      firstTryPct: pathwayStats.items ? Math.round((pathwayStats.firstTry / pathwayStats.items) * 100) : 0,
      highestStep: pathwayStats.highestStep,
      latestStep: pathwayStats.latestStep,
      guidedCorrect: pathwayStats.guidedCorrect,
      lessonCorrect: pathwayStats.lessonCorrect,
      clueRequests: pathwayStats.clueRequests,
      listenRequests: pathwayStats.listenRequests,
      dateLabel: formatDate(pathwayStats.latestDate),
      needsTeacherAlerts: pathwayStats.needsTeacherAlerts.slice(0, 8),
    } : null;

    var guidedMathPathway = mathPathwayStats.sessions > 0 ? {
      sessions: mathPathwayStats.sessions,
      items: mathPathwayStats.items,
      firstTry: mathPathwayStats.firstTry,
      correct: mathPathwayStats.correct,
      firstTryPct: mathPathwayStats.items ? Math.round((mathPathwayStats.firstTry / mathPathwayStats.items) * 100) : null,
      highestStep: Math.max(1, Math.min(13, mathPathwayStats.highestStep || 1)),
      dateLabel: formatDate(mathPathwayStats.latestDate),
    } : null;

    var outSummary = {
      snapshot: {
        sessionCount: readingSessionCount,
        mathSessionCount: mathSessionCount,
        totalActiveSeconds: totalActiveSeconds,
        totalMinutes: totalMinutes,
        totalMinutesLabel: formatMinutes(totalActiveSeconds),
        distinctDays: distinctDays,
        learner: latestLearner,
        placement: placement,
        mathPlacement: mathPlacement,
        guidedPathway: guidedPathway,
        guidedMathPathway: guidedMathPathway,
        weekly: weekly,
      },
      guidedPathway: guidedPathway,
      guidedMathPathway: guidedMathPathway,
      hasMathData: hasMathData,
      mathPlacement: mathPlacement,
      storyTrails: trails.sort(function (a, b) { return b.sortKey - a.sortKey; }),
      byStrand: byStrand,
      strandList: strandList,
      byMathStrand: byMathStrand,
      mathStrandList: mathStrandList,
      writtenPortfolio: writtenPortfolio.slice(0, 6),
      helpfulTools: helpfulTools.slice(0, 8),
      wordsToOwn: wordsToOwn,
      mathSkillsToOwn: mathSkillsToOwn,
      history: history,
    };
    outSummary.milestones = detectMilestones(outSummary, weekly);
    outSummary.snapshot.milestones = outSummary.milestones;
    return outSummary;
  }

  function buildPlainTextSummary(summary) {
    var sum = summary || summarizeSessions([]);
    var snap = sum.snapshot;
    var lines = [
      'My Reading Progress Summary',
      'For self-paced reading practice — not a standardized test or school grade.',
      '',
      'Snapshot:',
      '- Sessions completed: ' + snap.sessionCount,
      '- Total active reading time: ' + snap.totalMinutesLabel,
      '- Distinct practice days: ' + snap.distinctDays,
    ];
    var pathway = sum.guidedPathway;
    if (pathway) {
      lines.push('- Guided Reading' + (pathway.latestStep ? ' · resume Step ' + pathway.latestStep : '') +
        ' · ' + pathway.firstTry + ' of ' + pathway.items + ' right on the first try' +
        ' · ' + pathway.guidedCorrect + ' right with a clue · ' + pathway.lessonCorrect + ' right after a mini-lesson.');
    }
    if (sum.storyTrails && sum.storyTrails.length) {
      var story = sum.storyTrails[0];
      lines.push('- Latest Story Trail · ' + story.dateLabel + ' · ' + story.firstTry + ' of ' + story.attempted
        + ' right on the first try · ' + story.independent + ' without a clue or model · ' + story.reviewed + ' extra practice.');
      if (story.next) lines.push('- ' + (story.target ? 'Try “' + story.target + '”. ' : '') + story.next);
    }
    if (snap.placement) {
      var p = snap.placement;
      lines.push('- Latest Placement Check (' + p.dateLabel + ') · ' + p.overallTrackLabel);
      [['word_study', 'Word Study'], ['grammar', 'Grammar'], ['comprehension', 'Comprehension']].forEach(function (spec) {
        var st = p.strands[spec[0]];
        if (st) lines.push('- ' + spec[1] + ' · ' + st.trackLabel + ' · ' + st.correct + ' of ' + st.total + ' right · ' + formatDate(st.date));
      });
      if (p.catNudge) {
        lines.push('- Decoding note: Try the 4-minute Word Reading Check (packets-cat.html) to check foundational word patterns.');
      }
    }
    lines.push('', 'Progress by Strand:');
    sum.strandList.forEach(function (st) {
      if (st.items > 0) {
        lines.push(
          '- ' + st.label + ': ' + st.firstTryPct + '% first-try (' + st.firstTry + '/' + st.items
            + ' items across ' + countWord(st.sessions, 'session') + '; '
            + st.scaffoldLabel + ': ' + st.scaffoldRatePct + '%) -> Next step: ' + st.recommendation.headline
        );
      } else {
        lines.push('- ' + st.label + ': No sessions yet.');
      }
    });
    if (sum.hasMathData || snap.mathPlacement) {
      if (sum.guidedMathPathway) {
        var gmp = sum.guidedMathPathway;
        lines.push(
          '',
          'Guided Math Pathway (' + gmp.dateLabel + '): Step ' + gmp.highestStep + ' of 13'
            + (gmp.items > 0 ? (' — ' + gmp.items + ' practice items (' + gmp.firstTryPct + '% first-try CRA)') : '')
        );
      }
      if (snap.mathPlacement) {
        var mp = snap.mathPlacement;
        lines.push(
          '',
          'Latest Math Placement Check (' + mp.dateLabel + '): ' + mp.overallTrackLabel
            + ' (Rational & Integers: ' + mp.strands.rational.trackLabel
            + ' | Algebra & Ratios: ' + mp.strands.algebra.trackLabel
            + ' | Slope, Geometry & Data: ' + mp.strands.geometry_data.trackLabel + ')'
        );
      }
      lines.push('', 'Progress by Math Strand:');
      (sum.mathStrandList || []).forEach(function (st) {
        if (st.items > 0) {
          lines.push(
            '- ' + st.label + ': ' + st.firstTryPct + '% first-try (' + st.firstTry + '/' + st.items
              + ' items across ' + countWord(st.sessions, 'session') + '; '
              + st.scaffoldLabel + ': ' + st.scaffoldRatePct + '%) -> Next step: ' + st.recommendation.headline
          );
        } else {
          lines.push('- ' + st.label + ': No sessions yet.');
        }
      });
    }
    if (sum.history.length) {
      lines.push('', 'Session History:');
      sum.history.slice(0, 20).forEach(function (h) {
        var pctText = h.firstTryPct !== null ? (h.firstTryPct + '% first-try') : 'Completed';
        lines.push('- ' + h.dateLabel + ' | ' + h.title + ' | ' + h.strandLabel + ' | ' + pctText + ' | ' + h.minutesLabel);
      });
    }
    return lines.join('\n');
  }

  // ---------------------------------------------------------------------------
  // Browser UI wiring (pure DOM only)
  // ---------------------------------------------------------------------------
  function buildProgressSnapshot(sessions, weeklyGoalMin) {
    var list = (Array.isArray(sessions) ? sessions : []).slice(0, MAX_STORED_SESSIONS).map(compactSession).filter(Boolean);
    return {
      schema: SNAPSHOT_SCHEMA,
      version: VERSION,
      exportedAt: new Date().toISOString(),
      weeklyGoalMin: normalizePresetGoal(weeklyGoalMin),
      sessions: list,
    };
  }

  function parseMathPathwayFile(rawText, fileName) {
    if (!rawText || typeof rawText !== 'string') return null;
    var parsed = null;
    try { parsed = safeJsonParse(rawText); } catch (_) { return null; }
    if (!parsed || typeof parsed !== 'object') return null;
    var isBp = parsed.kind === 'alloflow-math-pathway-backpack';
    var isRes = parsed.kind === 'alloflow-take-home-result' && (parsed.activity === 'guided_math_pathway' || parsed.domain === 'math');
    if (!isBp && !isRes) return null;
    var rawItems = isBp
      ? (Array.isArray(parsed.attemptHistory) ? parsed.attemptHistory : [])
      : (Array.isArray(parsed.items) ? parsed.items : []);
    var items = rawItems.slice(-MAX_COMPACT_ITEMS).map(function (it, idx) {
      var act = cleanText(it && it.activity, 48) || 'guided_math_pathway';
      var supList = Array.isArray(it && it.supports) ? it.supports.join(';') : cleanText(it && it.supports, 120);
      return {
        itemId: cleanText((it && (it.itemId || it.id)) || ('mpw-' + (idx + 1)), 64),
        activity: act,
        word: cleanText((it && (it.word || it.prompt)) || ('Step ' + (it && it.step || parsed.currentStep || 1)), 48),
        correct: !!(it && it.correct),
        firstTry: isBp ? !!(it && it.correct && it.phase === 'standard') : !!(it && it.firstTry),
        practice: false,
        attempted: true,
        timeMs: 0,
        supports: supList,
      };
    });
    var learner = cleanText(parsed.learner || parsed.learnerCode || 'MathExplorer', 60);
    var finishedAt = cleanText(parsed.finishedAt || parsed.updatedAt || new Date().toISOString(), 40);
    var stepNum = Math.max(1, Math.min(13, Math.round(Number(parsed.currentStep) || 1)));
    var activeSec = isBp
      ? Math.max(0, Math.round(Number(parsed.activeSeconds) || 0))
      : Math.max(0, Math.round((Number(parsed.summary && parsed.summary.activeMinutes) || Number(parsed.weeklyMinutes) || 0) * 60));
    var sid = 'mpw-' + learner.toLowerCase().replace(/[^a-z0-9]+/g, '') + '-s' + stepNum + '-' + finishedAt.slice(0, 16).replace(/[^0-9]/g, '');
    return compactSession({
      sessionId: sid.slice(0, 64),
      learner: learner,
      title: cleanText(parsed.lessonTitle || ('Guided Math Pathway · Step ' + stepNum), 80),
      packetId: 'guided-math-pathway',
      finishedAt: finishedAt,
      durationSec: activeSec,
      items: items,
      sourceFile: cleanText(fileName || '', 80),
    }, { allowMath: true });
  }

  function parseKioskStationBundle(rawText, fileName) {
    if (!rawText || typeof rawText !== 'string') return null;
    var parsed = null;
    try { parsed = safeJsonParse(rawText); } catch (_) { return null; }
    if (!parsed || typeof parsed !== 'object' || parsed.kind !== 'alloflow-kiosk-station-bundle' || !Array.isArray(parsed.sessions)) return null;
    var out = [];
    var isMathBundle = parsed.domain === 'math';
    parsed.sessions.forEach(function (sess, sIdx) {
      if (!sess || typeof sess !== 'object') return;
      if (isMathBundle || sess.domain === 'math' || sess.activity === 'guided_math_pathway') {
        var mp = parseMathPathwayFile(JSON.stringify(sess), fileName);
        if (mp) out.push(mp);
        return;
      }
      var rawItems = Array.isArray(sess.items) ? sess.items : [];
      var learner = cleanText(sess.learner || sess.learnerName || sess.learnerCode || ('Reader' + (sIdx + 1)), 60);
      var finishedAt = cleanText(sess.finishedAt || sess.finishedLocal || parsed.exportedAt || new Date().toISOString(), 40);
      var stepMatch = /step[-_ ](\d+)/i.exec(String(sess.lessonId || sess.lessonTitle || ''));
      var stepNum = Math.max(1, Math.min(13, Math.round(Number(sess.currentStep) || (sess.score && Number(sess.score.value)) || (stepMatch ? Number(stepMatch[1]) : 1) || 1)));
      var activeSec = Math.max(0, Math.round(Number(sess.activeMs || sess.durationMs || 0) / 1000))
        || Math.max(0, Math.round((Number(sess.weeklyMinutes) || 0) * 60));
      var items = rawItems.slice(-MAX_COMPACT_ITEMS).map(function (it, idx) {
        return {
          itemId: cleanText((it && (it.itemId || it.id)) || ('pw-' + (idx + 1)), 64),
          activity: cleanText((it && it.activity) || 'pathway_step', 48),
          word: cleanText((it && it.word) || ('Step ' + stepNum), 48),
          correct: !!(it && it.correct),
          firstTry: (it && it.firstTry != null) ? !!it.firstTry : !!(it && it.correct && Number(it.attempts || 1) <= 1),
          practice: false,
          attempted: true,
          timeMs: 0,
          supports: cleanText(it && it.supports, 120),
        };
      });
      var sid = 'pw-' + learner.toLowerCase().replace(/[^a-z0-9]+/g, '') + '-s' + stepNum + '-' + finishedAt.slice(0, 16).replace(/[^0-9]/g, '') + '-' + sIdx;
      var comp = compactSession({
        sessionId: sid.slice(0, 64),
        learner: learner,
        title: cleanText(sess.lessonTitle || ('Guided Reading Pathway — Step ' + stepNum), 80),
        packetId: cleanText(sess.lessonId || ('guided-reading-pathway-step-' + stepNum), 64),
        finishedAt: finishedAt,
        durationSec: activeSec,
        items: items,
        sourceFile: cleanText(fileName || '', 80),
      });
      if (comp) out.push(comp);
    });
    return out.length ? out : null;
  }

  function parseProgressSnapshot(rawText) {
    if (!rawText || typeof rawText !== 'string') return null;
    var parsed = null;
    try { parsed = safeJsonParse(rawText); } catch (_) { return null; }
    if (!parsed || typeof parsed !== 'object' || parsed.schema !== SNAPSHOT_SCHEMA || !Array.isArray(parsed.sessions)) return null;
    return {
      weeklyGoalMin: normalizePresetGoal(parsed.weeklyGoalMin),
      sessions: parsed.sessions.slice(0, MAX_STORED_SESSIONS).map(compactSession).filter(Boolean),
    };
  }

  function bytesToB64(bytes) {
    var bin = '';
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return (typeof btoa === 'function') ? btoa(bin) : Buffer.from(bytes).toString('base64');
  }

  function b64ToBytes(b64) {
    var bin = (typeof atob === 'function') ? atob(String(b64 || '')) : Buffer.from(String(b64 || ''), 'base64').toString('binary');
    var out = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  function deriveVaultKey(cryptoObj, passphrase, saltBytes, iterations) {
    var enc = new TextEncoder();
    return cryptoObj.subtle.importKey('raw', enc.encode(String(passphrase || '')), { name: 'PBKDF2' }, false, ['deriveKey'])
      .then(function (baseKey) {
        return cryptoObj.subtle.deriveKey(
          { name: 'PBKDF2', salt: saltBytes, iterations: iterations || VAULT_ITERATIONS, hash: 'SHA-256' },
          baseKey,
          { name: 'AES-GCM', length: 256 },
          false,
          ['encrypt', 'decrypt']
        );
      });
  }

  function encryptVaultPayload(cryptoObj, keyObj, payloadObj, saltBytes, iterations) {
    var iv = new Uint8Array(12);
    cryptoObj.getRandomValues(iv);
    var enc = new TextEncoder();
    return cryptoObj.subtle.encrypt({ name: 'AES-GCM', iv: iv }, keyObj, enc.encode(JSON.stringify(payloadObj)))
      .then(function (cipherBuf) {
        return {
          schema: VAULT_SCHEMA,
          version: VERSION,
          iterations: iterations || VAULT_ITERATIONS,
          salt: bytesToB64(saltBytes),
          iv: bytesToB64(iv),
          data: bytesToB64(new Uint8Array(cipherBuf)),
          savedAt: new Date().toISOString(),
        };
      });
  }

  function decryptVaultPayload(cryptoObj, keyObj, envelope) {
    var iv = b64ToBytes(envelope.iv);
    var data = b64ToBytes(envelope.data);
    var dec = new TextDecoder();
    return cryptoObj.subtle.decrypt({ name: 'AES-GCM', iv: iv }, keyObj, data)
      .then(function (plainBuf) {
        return safeJsonParse(dec.decode(new Uint8Array(plainBuf)));
      });
  }

  function initPage(doc, win) {
    if (!doc || !win) return null;
    var dropZone = doc.getElementById('drop');
    var fileInput = doc.getElementById('files');
    var chooseBtn = doc.getElementById('choose');
    var addMoreBtn = doc.getElementById('add-more');
    var exportSnapshotBtn = doc.getElementById('export-snapshot');
    var copyBtn = doc.getElementById('copy-summary');
    var printBtn = doc.getElementById('print-progress');
    var rememberBox = doc.getElementById('remember-progress');
    var eraseBtn = doc.getElementById('erase-progress');
    var vaultStatusEl = doc.getElementById('vault-status');
    var vaultPassInput = doc.getElementById('vault-pass');
    var vaultActionBtn = doc.getElementById('vault-action');
    var vaultRekeyBtn = doc.getElementById('vault-rekey');
    var vaultLockBtn = doc.getElementById('vault-lock');
    var vaultEraseBtn = doc.getElementById('vault-erase');
    var vaultState = { key: null, salt: null, iterations: VAULT_ITERATIONS, confirmErase: false, idleTimer: null, lastActiveMs: 0 };
    function clearVaultIdleTimer() {
      if (vaultState.idleTimer && win && typeof win.clearTimeout === 'function') {
        win.clearTimeout(vaultState.idleTimer);
      }
      vaultState.idleTimer = null;
    }
    function lockVaultInMemory(msg) {
      clearVaultIdleTimer();
      vaultState.key = null;
      vaultState.salt = null;
      vaultState.confirmErase = false;
      vaultState.lastActiveMs = 0;
      syncVaultUi(msg);
    }
    function checkVaultIdleExpired() {
      if (!vaultState.key || !vaultState.lastActiveMs) return false;
      if (Date.now() - vaultState.lastActiveMs >= VAULT_IDLE_MS) {
        lockVaultInMemory('Vault auto-locked after 15 minutes of inactivity.');
        if (vaultPassInput && !vaultPassInput.hidden && typeof vaultPassInput.focus === 'function') vaultPassInput.focus();
        say('Encrypted vault auto-locked after inactivity.');
        return true;
      }
      return false;
    }
    function touchVaultIdleTimer() {
      clearVaultIdleTimer();
      if (!vaultState.key || !win || typeof win.setTimeout !== 'function') return;
      vaultState.lastActiveMs = Date.now();
      vaultState.idleTimer = win.setTimeout(checkVaultIdleExpired, VAULT_IDLE_MS);
    }
    var weeklyGoalSelect = doc.getElementById('weekly-goal-select');
    var certNameInput = doc.getElementById('cert-name');
    var downloadCertBtn = doc.getElementById('download-certificate');
    var toggleMathBtn = doc.getElementById('toggle-math-view');
    var downloadMathPlanBtn = doc.getElementById('download-math-plan');
    var inlineMathPlanBtn = doc.getElementById('btn-math-study-plan');
    var mathPackZipBtn = doc.getElementById('btn-math-pack-zip');
    var mathFlashcardsBtn = doc.getElementById('btn-math-flashcards');
    var mathExpandedByUser = false;
    if (!dropZone || !fileInput || !rememberBox || !eraseBtn) return null;
    if (dropZone.getAttribute('data-my-progress-bound') === '1') {
      return api._controller || null;
    }
    dropZone.setAttribute('data-my-progress-bound', '1');

    var reader = win.AlloPacketResults || (typeof root !== 'undefined' && root.AlloPacketResults) || null;
    var svgBrand = doc.querySelector('.brand svg');
    var SVG_NS = (svgBrand && svgBrand.namespaceURI) || ['http:', '', 'www.w3.org', '2000', 'svg'].join('/');
    var state = {
      sessions: [],
      byId: Object.create(null),
      remember: false,
      busy: false,
      weeklyGoalMin: DEFAULT_WEEKLY_GOAL_MIN,
      lastSummary: null,
    };

    var $ = function (id) { return doc.getElementById(id); };
    var el = function (tag, className, textVal) {
      var node = doc.createElement(tag);
      if (className) node.className = className;
      if (textVal != null) node.textContent = textVal;
      return node;
    };
    var svgEl = function (tag, attrs, textVal) {
      var node = doc.createElementNS(SVG_NS, tag);
      if (attrs) {
        Object.keys(attrs).forEach(function (k) {
          node.setAttribute(k, String(attrs[k]));
        });
      }
      if (textVal != null) node.textContent = textVal;
      return node;
    };
    var say = function (msg) {
      var live = $('said');
      if (live) live.textContent = msg;
    };

    function getStorage() {
      try { return win.localStorage; } catch (_) { return null; }
    }

    function eraseStorageOnly() {
      try {
        var st = getStorage();
        if (!st) return false;
        st.removeItem(STORAGE_KEY);
        return true;
      } catch (_) { return false; }
    }

    function getVaultEnvelope() {
      var st = getStorage();
      if (!st) return null;
      var raw = null;
      try { raw = st.getItem(VAULT_KEY); } catch (_) { return null; }
      if (!raw) return null;
      var env = null;
      try { env = safeJsonParse(raw); } catch (_) { return null; }
      return (env && env.schema === VAULT_SCHEMA && env.salt && env.iv && env.data) ? env : null;
    }

    function syncVaultUi(msg) {
      var hasVault = !!getVaultEnvelope();
      var unlocked = !!vaultState.key;
      if (vaultActionBtn) {
        vaultActionBtn.textContent = unlocked ? 'Update encrypted vault' : (hasVault ? 'Unlock saved progress' : 'Save encrypted vault');
      }
      if (vaultPassInput) {
        vaultPassInput.hidden = false;
        vaultPassInput.setAttribute('autocomplete', (hasVault && !unlocked) ? 'current-password' : 'new-password');
        vaultPassInput.placeholder = unlocked ? 'New passphrase (8+ characters)' : ((hasVault && !unlocked) ? 'Enter your passphrase to unlock' : 'Passphrase (8+ characters)');
      }
      if (vaultRekeyBtn) vaultRekeyBtn.hidden = !unlocked;
      if (vaultLockBtn) vaultLockBtn.hidden = !unlocked;
      if (vaultEraseBtn) {
        vaultEraseBtn.hidden = !hasVault;
        if (!vaultState.confirmErase) vaultEraseBtn.textContent = 'Erase vault';
      }
      if (vaultStatusEl) {
        vaultStatusEl.textContent = msg || (unlocked
          ? 'Unlocked — changes save encrypted on this device.'
          : (hasVault ? 'Encrypted vault saved and locked on this device.' : 'No encrypted vault saved on this device.'));
      }
    }

    function saveEncryptedVaultNow() {
      var cryptoObj = (win && win.crypto && win.crypto.subtle) ? win.crypto : null;
      var st = getStorage();
      if (!cryptoObj || !st || !vaultState.key || !vaultState.salt) return Promise.resolve(false);
      var payload = buildProgressSnapshot(state.sessions, state.weeklyGoalMin);
      return encryptVaultPayload(cryptoObj, vaultState.key, payload, vaultState.salt, vaultState.iterations)
        .then(function (env) {
          st.setItem(VAULT_KEY, JSON.stringify(env));
          syncVaultUi('Saved ' + countWord(state.sessions.length, 'session') + ' in your encrypted vault.');
          return true;
        }).catch(function () {
          syncVaultUi('Could not save encrypted vault in this browser.');
          return false;
        });
    }

    function persistIfOptedIn() {
      if (vaultState.key) saveEncryptedVaultNow();
      if (!state.remember) return;
      var st = getStorage();
      try {
        if (!st) throw new Error('Storage unavailable');
        if (!state.sessions.length) {
          return;
        }
        var payload = {
          version: VERSION,
          savedAt: new Date().toISOString(),
          weeklyGoalMin: normalizePresetGoal(state.weeklyGoalMin),
          sessions: state.sessions.slice(0, MAX_STORED_SESSIONS).map(compactSession).filter(Boolean),
        };
        st.setItem(STORAGE_KEY, JSON.stringify(payload));
      } catch (_) {
        state.remember = false;
        rememberBox.checked = false;
        var ps = $('privacy-said');
        if (ps) ps.textContent = 'This browser could not save the update. Your results remain open in this tab. Earlier saved progress may still be on this device.';
      }
    }

    function readerCodes(sessions) {
      return Array.from(new Set(sessions.map(function (s) { return cleanText(s && s.learner, 60); }).filter(Boolean)));
    }

    function restoreIfSaved() {
      var st = getStorage();
      if (!st) return false;
      var raw = null;
      try { raw = st.getItem(STORAGE_KEY); } catch (_) { raw = null; }
      if (!raw) return false;
      var parsed = null;
      try { parsed = safeJsonParse(raw); } catch (_) { parsed = null; }
      if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.sessions) || !parsed.sessions.length) {
        eraseStorageOnly();
        return false;
      }
      state.sessions = [];
      state.byId = Object.create(null);
      // Older versions could store multiple learners under one key. Let the
      // teacher inspect one reader at a time without rewriting that snapshot.
      var codes = readerCodes(parsed.sessions);
      if (codes.length > 1) {
        var box = $('previous-readers');
        if (box) {
          box.hidden = false;
          box.textContent = '';
          var label = el('label', '', 'This browser has results for several readers. Choose one to view.');
          var select = el('select');
          select.appendChild(el('option', '', 'Choose a reader'));
          codes.forEach(function (code) { select.appendChild(el('option', '', code)); });
          label.appendChild(select);
          box.appendChild(label);
          box.appendChild(el('p', 'hint', 'This view is temporary. The original saved group stays on this device until you erase it.'));
          select.addEventListener('change', function () {
            var code = codes[select.selectedIndex - 1];
            if (!code) return;
            var selected = parsed.sessions.filter(function (s) { return cleanText(s && s.learner, 60) === code; });
            if (readerCodes(state.sessions.concat(selected)).length > 1) {
              select.selectedIndex = 0;
              say('Open a new tab to view a different reader.');
              return;
            }
            selected.slice(0, MAX_STORED_SESSIONS).forEach(function (s) {
              var c = compactSession(s);
              if (!c || own(state.byId, c.sessionId)) return;
              state.byId[c.sessionId] = true;
              state.sessions.push(c);
            });
            select.disabled = true;
            render();
          });
        }
        rememberBox.disabled = true;
        return false;
      }
      parsed.sessions.slice(0, MAX_STORED_SESSIONS).forEach(function (s) {
        var c = compactSession(s);
        if (!c || own(state.byId, c.sessionId)) return;
        state.byId[c.sessionId] = true;
        state.sessions.push(c);
      });
      if (!state.sessions.length) {
        eraseStorageOnly();
        return false;
      }
      state.weeklyGoalMin = normalizePresetGoal(parsed.weeklyGoalMin);
      if (weeklyGoalSelect) weeklyGoalSelect.value = String(state.weeklyGoalMin);
      state.remember = true;
      rememberBox.checked = true;
      return true;
    }

    function readFileText(file) {
      var maxBytes = (reader && reader.MAX_BYTES) || (2 * 1024 * 1024);
      if (file && finiteNum(file.size) > maxBytes) {
        return Promise.reject(new Error('too_big'));
      }
      if (file && typeof file.text === 'function') {
        try {
          return Promise.resolve(file.text());
        } catch (_) {}
      }
      return new Promise(function (resolve, reject) {
        try {
          var fr = new win.FileReader();
          fr.onload = function () { resolve(String(fr.result == null ? '' : fr.result)); };
          fr.onerror = function () { reject(new Error('unreadable')); };
          fr.readAsText(file);
        } catch (_) {
          reject(new Error('unreadable'));
        }
      });
    }

    function showNotice(lines) {
      var host = $('import-notice');
      if (!host) return;
      host.textContent = '';
      if (!lines || !lines.length) {
        host.hidden = true;
        return;
      }
      lines.forEach(function (line) {
        host.appendChild(el('p', '', line));
      });
      host.hidden = false;
    }

    function renderSnapshot(snap) {
      var host = $('snapshot-bar');
      if (!host) return;
      host.textContent = '';

      var addStat = function (label, value, noteText, linkObj, isTrack) {
        var box = el('div', 'snapshot-stat');
        box.appendChild(el('span', 'snapshot-label', label));
        box.appendChild(el('strong', isTrack ? 'snapshot-value snapshot-value-track' : 'snapshot-value', String(value)));
        if (noteText || linkObj) {
          var note = el('span', 'snapshot-note', noteText || '');
          if (linkObj) {
            if (noteText) note.appendChild(doc.createTextNode(' '));
            var a = el('a', '', linkObj.label);
            a.setAttribute('href', linkObj.href);
            note.appendChild(a);
          }
          box.appendChild(note);
        }
        host.appendChild(box);
      };

      addStat('Sessions completed', snap.sessionCount, countWord(snap.sessionCount, 'saved results file'));
      addStat('Active reading time', snap.totalMinutesLabel, snap.totalMinutes + ' min logged');
      addStat('Practice days', snap.distinctDays, snap.distinctDays ? countWord(snap.distinctDays, 'distinct day') : 'Add dated files');

      if (snap.placement) {
        var p = snap.placement;
        addStat(
          'Placement Check track',
          p.overallTrackLabel,
          p.catNudge ? 'Word Study Zone 1 was under 60%:' : ('Latest on ' + p.dateLabel),
          p.catNudge ? { label: 'Try Word Reading Check', href: 'packets-cat.html' } : null,
          true
        );
      } else {
        addStat(
          'Placement Check track',
          'Not taken yet',
          'Start with the 3-strand finder:',
          { label: 'Reading Pathways', href: 'packets-packs.html#path=path_912_reading' },
          true
        );
      }
    }

    function renderStoryProgress(trails, learner) {
      var host = $('story-progress');
      if (!host) return;
      host.textContent = '';
      host.hidden = !trails.length;
      if (!trails.length) return;
      var latest = trails[0];
      var heading = el('h3', 'placement-title', 'Latest Story Trail · ' + (latest.subject === 'vocab' ? 'Vocabulary' : 'Phonics'));
      heading.id = 'story-progress-title';
      host.appendChild(heading);
      host.appendChild(el('p', '', latest.dateLabel + ' · ' + (latest.attempted
        ? latest.firstTry + ' of ' + latest.attempted + ' right on the first try. ' + latest.independent + ' of those without a clue or model.'
        : 'Extra practice only.')));
      var facts = [];
      if (latest.withHelp) facts.push('Clue or model used on ' + latest.withHelp);
      if (latest.audio) facts.push('Listened on ' + latest.audio);
      if (latest.reviewed) facts.push('Extra practice · ' + latest.reviewRight + ' of ' + latest.reviewed + ' right, counted separately');
      if (facts.length) host.appendChild(el('p', 'hint', facts.join(' · ')));
      if (latest.next) {
        var prompt = el('p', '');
        if (latest.target) prompt.appendChild(el('strong', '', 'Try “' + latest.target + '”. '));
        prompt.appendChild(doc.createTextNode(latest.next));
        host.appendChild(prompt);
      }
      var link = el('a', 'btn btn-small no-print', latest.step ? 'Practice Step ' + latest.step + ' in Guided Reading' : 'Open Story Trail');
      link.href = latest.step ? 'packets-pathway.html#step=' + latest.step + '&zen=1' + (learner ? '&student=' + encodeURIComponent(learner) : '')
        : 'packets-story-trail.html#subject=' + latest.subject + (learner ? '&learner=' + encodeURIComponent(learner) : '');
      host.appendChild(link);
    }

    function renderPlacement(placement) {
      var host = $('placement-banner');
      if (!host) return;
      host.textContent = '';
      if (!placement) {
        host.hidden = true;
        return;
      }

      var head = el('div', 'placement-head');
      head.appendChild(el('strong', 'placement-title', 'Latest check for each reading skill'));
      head.appendChild(el('span', 'placement-date', placement.dateLabel));
      host.appendChild(head);

      var tracksRow = el('div', 'placement-tracks');
      [
        ['word_study', 'Word Study & Morphology'],
        ['grammar', 'Grammar & Academic Syntax'],
        ['comprehension', 'Guided Comprehension'],
      ].forEach(function (pair) {
        var st = placement.strands[pair[0]];
        if (!st) return;
        var card = el('div', 'placement-strand');
        card.setAttribute('data-placement-strand', pair[0]);
        card.appendChild(el('span', 'placement-strand-name', pair[1]));
        card.appendChild(el('strong', 'placement-strand-track', st.trackLabel));
        card.appendChild(el('span', 'placement-strand-score', st.correct + ' of ' + st.total + ' right (' + st.pct + '%)'));
        card.appendChild(el('span', 'hint', (st.supported === null ? 'Summary only' : st.supported ? 'Tools used on ' + st.supported : 'No tools recorded') +
          (st.date ? ' · ' + formatDate(st.date) : '')));
        tracksRow.appendChild(card);
      });
      host.appendChild(tracksRow);

      if (placement.catNudge) {
        var nudge = el('div', 'cat-nudge');
        nudge.setAttribute('data-cat-nudge', '1');
        var copy = el('div', 'cat-nudge-copy');
        copy.appendChild(el('strong', '', 'Suggested 4-minute decoding check'));
        copy.appendChild(el('span', '', 'Word Study Zone 1 was below 60% on your latest Placement Check. Try the adaptive Word Reading Check to see which phonics patterns will help most.'));
        var link = el('a', 'btn btn-small', 'Open Word Reading Check');
        link.setAttribute('href', 'packets-cat.html');
        nudge.appendChild(copy);
        nudge.appendChild(link);
        host.appendChild(nudge);
      }

      host.hidden = false;
    }

    function renderMathPlacement(mathPlacement) {
      var host = $('math-placement-banner');
      if (!host) return;
      host.textContent = '';
      if (!mathPlacement) {
        host.hidden = true;
        return;
      }

      var head = el('div', 'placement-head');
      head.appendChild(el('strong', 'placement-title', 'Latest Math Practice-Track Recommendation: ' + mathPlacement.overallTrackLabel));
      head.appendChild(el('span', 'placement-date', mathPlacement.dateLabel));
      host.appendChild(head);

      var tracksRow = el('div', 'placement-tracks');
      [
        ['rational', 'Rational Numbers & Integers'],
        ['algebra', 'Proportions, Expressions & Equations'],
        ['geometry_data', 'Linear, Geometry & Data'],
      ].forEach(function (pair) {
        var st = mathPlacement.strands[pair[0]];
        if (!st) return;
        var card = el('div', 'placement-strand');
        card.setAttribute('data-math-placement-strand', pair[0]);
        card.appendChild(el('span', 'placement-strand-name', pair[1]));
        card.appendChild(el('strong', 'placement-strand-track', st.trackLabel));
        card.appendChild(el('span', 'placement-strand-score', st.total > 0 ? (st.correct + ' of ' + st.total + ' right (' + st.pct + '%)') : 'Not sampled'));
        tracksRow.appendChild(card);
      });
      host.appendChild(tracksRow);

      if (mathPlacement.foundationalBridge) {
        var nudge = el('div', 'cat-nudge');
        nudge.setAttribute('data-math-bridge-nudge', '1');
        var copy = el('div', 'cat-nudge-copy');
        copy.appendChild(el('strong', '', 'Suggested foundational visual math bridge'));
        copy.appendChild(el('span', '', 'At least one strand had foundational Zone 1 items below 60%. Warm up with Visual Math Lessons or a short computation check before moving into multi-step sets.'));
        var routinesLink = el('a', 'btn btn-small', 'Visual Math Lessons');
        routinesLink.setAttribute('href', mathPlacement.bridgeRoutinesHref || 'packets-math-routines.html');
        var checkLink = el('a', 'btn btn-small', 'Math Check');
        checkLink.setAttribute('href', mathPlacement.bridgeCheckHref || 'packets-check.html');
        nudge.appendChild(copy);
        nudge.appendChild(routinesLink);
        nudge.appendChild(checkLink);
        host.appendChild(nudge);
      }

      host.hidden = false;
    }

    function renderMathLaunchpad(summary, visible) {
      var sec = $('math-launchpad-section');
      var grid = $('math-launchpad-grid');
      if (!sec || !grid) return;
      grid.textContent = '';
      if (!visible || !summary || !Array.isArray(summary.mathStrandList)) {
        sec.hidden = true;
        return;
      }
      sec.hidden = false;
      var priority = summary.mathStrandList.slice().sort(function (a, b) {
        var rank = function (st) {
          if (st.recommendation && st.recommendation.tier === 'reteach') return 0;
          if (st.firstTryPct !== null && st.firstTryPct < 85) return 1;
          if (st.sessions === 0) return 2;
          return 3;
        };
        var dr = rank(a) - rank(b);
        if (dr !== 0) return dr;
        return (a.firstTryPct || 0) - (b.firstTryPct || 0);
      }).slice(0, 3);

      priority.forEach(function (st) {
        var tile = el('article', 'launchpad-tile');
        tile.setAttribute('data-math-launchpad-tile', st.strand);

        var top = el('div', 'launchpad-tile-top');
        top.appendChild(el('span', 'launchpad-week', st.sessions > 0 ? countWord(st.sessions, 'session') : 'Ready to start'));
        top.appendChild(el('span', 'tier-badge tier-' + st.recommendation.tier, st.recommendation.badge));
        tile.appendChild(top);

        tile.appendChild(el('h4', '', st.label));
        tile.appendChild(el(
          'p',
          'launchpad-tile-sub',
          st.firstTryPct !== null
            ? (st.firstTryPct + '% first-try (' + st.firstTry + '/' + st.items + ' items)')
            : 'Start an offline math set or take the 3-Strand Math Check'
        ));

        var acts = el('div', 'launchpad-tile-actions');
        var goLink = el('a', 'btn btn-small btn-primary', st.makerLabel);
        goLink.setAttribute('href', st.makerHref);
        acts.appendChild(goLink);
        var chkLink = el('a', 'btn btn-small', 'Math Check');
        chkLink.setAttribute('href', 'packets-math-placement.html');
        acts.appendChild(chkLink);
        tile.appendChild(acts);
        grid.appendChild(tile);
      });
    }

    function renderMathStrandCards(mathStrandList, visible) {
      var sec = $('math-strand-section');
      var grid = $('math-strand-grid');
      if (!sec || !grid) return;
      grid.textContent = '';
      if (!visible || !Array.isArray(mathStrandList)) {
        sec.hidden = true;
        return;
      }
      sec.hidden = false;

      mathStrandList.forEach(function (st) {
        var rec = st.recommendation;
        var card = el('article', 'strand-card math-strand-card');
        card.setAttribute('data-math-strand-card', st.strand);
        card.setAttribute('data-tier', rec.tier);

        var head = el('div', 'strand-card-head');
        head.appendChild(el('h4', '', st.label));
        head.appendChild(el('span', 'tier-badge tier-' + rec.tier, rec.badge));
        card.appendChild(head);

        var pctVal = st.firstTryPct !== null ? st.firstTryPct : 0;
        var meterBlock = el('div', 'meter-block');
        var meterRow = el('div', 'meter-row');
        meterRow.appendChild(el('span', 'meter-pct', st.firstTryPct !== null ? (pctVal + '%') : 'No data'));
        meterRow.appendChild(el(
          'span',
          'meter-caption',
          st.items > 0
            ? ('First-try accuracy (' + st.firstTry + '/' + st.items + ' items)')
            : 'Drop a math results file to track this strand'
        ));
        meterBlock.appendChild(meterRow);

        var track = el('div', 'meter-track');
        track.setAttribute('role', 'progressbar');
        track.setAttribute('aria-valuemin', '0');
        track.setAttribute('aria-valuemax', '100');
        track.setAttribute('aria-valuenow', String(pctVal));
        track.setAttribute('aria-label', st.label + ' first-try accuracy: ' + (st.firstTryPct !== null ? (pctVal + ' percent') : 'not started'));

        var fill = el('div', 'meter-fill' + (rec.tier === 'reteach' ? ' meter-fill-reteach' : (rec.tier === 'none' ? ' meter-fill-none' : '')));
        fill.style.width = (st.firstTryPct !== null ? pctVal : 0) + '%';
        track.appendChild(fill);
        meterBlock.appendChild(track);
        card.appendChild(meterBlock);

        if (Array.isArray(st.trend) && st.trend.length >= 2) {
          var pts = st.trend;
          var W = 220;
          var H = 46;
          var padX = 10;
          var padY = 7;
          var plotW = W - (padX * 2);
          var plotH = H - (padY * 2);
          var coords = pts.map(function (pt, idx) {
            var x = padX + (pts.length === 1 ? plotW / 2 : (idx / (pts.length - 1)) * plotW);
            var y = padY + plotH - ((Math.max(0, Math.min(100, pt.pct)) / 100) * plotH);
            return { x: x, y: y, pct: pt.pct };
          });
          var deltaTxt = st.trendDelta > 0
            ? ('+' + st.trendDelta + ' pts across ' + pts.length + ' sessions')
            : (st.trendDelta < 0 ? (st.trendDelta + ' pts across ' + pts.length + ' sessions') : ('Steady across ' + pts.length + ' sessions'));
          var sparkWrap = el('div', 'spark-wrap');
          sparkWrap.setAttribute('data-math-sparkline', st.strand);
          var spSvg = svgEl('svg', {
            'class': 'spark-svg',
            viewBox: '0 0 ' + W + ' ' + H,
            width: String(W),
            height: String(H),
            role: 'img',
            'aria-label': st.label + ' accuracy trend: ' + pts[0].pct + '% to ' + pts[pts.length - 1].pct + '% (' + deltaTxt + ')',
          });
          spSvg.appendChild(svgEl('line', { 'class': 'spark-axis', x1: String(padX), y1: String(H - padY), x2: String(W - padX), y2: String(H - padY) }));
          spSvg.appendChild(svgEl('polyline', {
            'class': 'spark-line',
            fill: 'none',
            points: coords.map(function (c) { return c.x.toFixed(1) + ',' + c.y.toFixed(1); }).join(' '),
          }));
          coords.forEach(function (c) {
            spSvg.appendChild(svgEl('circle', { 'class': 'spark-dot', cx: c.x.toFixed(1), cy: c.y.toFixed(1), r: '3.5' }));
          });
          sparkWrap.appendChild(spSvg);
          sparkWrap.appendChild(el('span', 'spark-caption', pts[0].pct + '% \u2192 ' + pts[pts.length - 1].pct + '% (' + deltaTxt + ')'));
          card.appendChild(sparkWrap);
        }

        var metrics = el('div', 'strand-metrics');
        var addMetric = function (label, val) {
          var span = el('span', '');
          span.appendChild(doc.createTextNode(label + ': '));
          span.appendChild(el('strong', '', val));
          metrics.appendChild(span);
        };
        addMetric('Sessions', String(st.sessions));
        addMetric('Hints (' + st.scaffoldLabel + ')', st.items > 0 ? (st.scaffoldRatePct + '% of items') : '0%');
        card.appendChild(metrics);

        var nextBox = el('div', 'next-step' + (rec.tier === 'reteach' ? ' next-step-reteach' : ''));
        nextBox.appendChild(el('span', 'next-step-label', 'What to do next'));
        nextBox.appendChild(el('p', 'next-step-title', rec.headline));
        nextBox.appendChild(el('p', 'next-step-detail', rec.detail));
        if (rec.links && rec.links.length) {
          var linkRow = el('div', 'next-step-links no-print');
          rec.links.forEach(function (item) {
            var a = el('a', 'btn btn-small', item.label);
            a.setAttribute('href', item.href);
            linkRow.appendChild(a);
          });
          nextBox.appendChild(linkRow);
        }
        card.appendChild(nextBox);
        grid.appendChild(card);
      });
    }

    function renderGuidedPathway(gp, learnerName) {
      var host = $('pathway-k5-banner');
      if (!host) return;
      host.textContent = '';
      if (!gp) {
        host.hidden = true;
        return;
      }
      var head = el('div', 'placement-head');
      var step = gp.latestStep || gp.highestStep;
      var start = 'packets-pathway.html#' + (step ? 'step=' + step + '&' : '') + 'zen=1'
        + (learnerName ? '&student=' + encodeURIComponent(learnerName) : '');
      head.appendChild(el('strong', 'placement-title', 'Guided Reading Pathway' + (step ? ' · Step ' + step + ' of 16' : '')));
      if (gp.dateLabel) head.appendChild(el('span', 'placement-date', gp.dateLabel));
      host.appendChild(head);

      host.appendChild(el(
        'p',
        'hint',
        countWord(gp.sessions, 'session') + ' · ' + gp.firstTry + ' of ' + gp.items + ' right on the first try (' + gp.firstTryPct + '%).'
          + (gp.guidedCorrect ? ' ' + gp.guidedCorrect + ' right with a clue.' : '')
          + (gp.lessonCorrect ? ' ' + gp.lessonCorrect + ' right after a mini-lesson.' : '')
          + (gp.listenRequests ? ' Story audio requested for ' + gp.listenRequests + ' questions.' : '')
          + (gp.needsTeacherAlerts.length ? (' ' + countWord(gp.needsTeacherAlerts.length, 'skill') + ' flagged for a quick 5-minute teacher check-in.') : '')
      ));

      var row = el('div', 'cat-nudge');
      var copy = el('div', 'cat-nudge-copy');
      copy.appendChild(el('strong', '', 'Pick up where you left off'));
      copy.appendChild(el('span', '', step && gp.highestStep > step
        ? 'You tried some questions up to Step ' + gp.highestStep + '. Your latest map is on Step ' + step + '.'
        : 'Practice a skill or read a short book. You can listen and follow each word.'));
      row.appendChild(copy);

      var contLink = el('a', 'btn btn-primary btn-small', step ? 'Continue Step ' + step : 'Continue Guided Reading');
      contLink.setAttribute('data-pathway-continue', '1');
      contLink.setAttribute('href', start);
      row.appendChild(contLink);
      if (step) {
        var bookLink = el('a', 'btn btn-small', 'Read the Step ' + step + ' mini-book');
        bookLink.setAttribute('href', start + '&book=1');
        row.appendChild(bookLink);
      }

      var storyLink = el('a', 'btn btn-small', 'Wordwright\'s Cottage Stories');
      storyLink.setAttribute('href', 'packets-story-trail.html' + (step ? '#pathway=reading&step=' + step
        + '&subject=' + (step > 10 ? 'vocab' : 'phonics') + (learnerName ? '&learner=' + encodeURIComponent(learnerName) : '') : ''));
      row.appendChild(storyLink);

      host.appendChild(row);
      host.hidden = false;
    }

    function renderGuidedMathPathway(gmp, learnerName) {
      var host = $('math-pathway-banner');
      if (!host) return;
      host.textContent = '';
      if (!gmp) {
        host.hidden = true;
        return;
      }
      var head = el('div', 'placement-head');
      head.appendChild(el('strong', 'placement-title', 'Guided Math Pathway: Step ' + gmp.highestStep + ' of 13'));
      if (gmp.dateLabel) head.appendChild(el('span', 'placement-date', gmp.dateLabel));
      host.appendChild(head);

      host.appendChild(el(
        'p',
        'hint',
        countWord(gmp.sessions, 'session')
          + (gmp.items > 0 ? (' · ' + gmp.items + ' visual math items (' + gmp.firstTryPct + '% first-try CRA).') : ' · Ready to continue visual CRA practice.')
      ));

      var row = el('div', 'cat-nudge');
      var copy = el('div', 'cat-nudge-copy');
      copy.appendChild(el('strong', '', 'Continue your visual math trail'));
      copy.appendChild(el('span', '', 'Resume calm CRA manipulatives at Step ' + gmp.highestStep + ' or explore standalone visual math tools.'));
      row.appendChild(copy);

      var contLink = el('a', 'btn btn-primary btn-small', 'Continue Guided Math Pathway at Step ' + gmp.highestStep);
      contLink.setAttribute('data-math-pathway-continue', '1');
      contLink.setAttribute('href', 'packets-math-pathway.html#step=' + gmp.highestStep + (learnerName ? ('&student=' + encodeURIComponent(learnerName)) : ''));
      row.appendChild(contLink);

      var manipLink = el('a', 'btn btn-small', 'Visual Math Manipulatives');
      manipLink.setAttribute('href', 'packets-manipulatives.html');
      row.appendChild(manipLink);

      host.appendChild(row);
      host.hidden = false;
    }

    function renderWeeklyGoal(weekly) {
      var ringHost = $('weekly-goal-ring-host');
      var metaHost = $('weekly-goal-meta');
      if (!ringHost || !metaHost || !weekly) return;
      ringHost.textContent = '';
      metaHost.textContent = '';

      if (weeklyGoalSelect) {
        weeklyGoalSelect.value = String(normalizePresetGoal(weekly.goalMin));
      }

      var radius = 48;
      var circ = 2 * Math.PI * radius;
      var dashOffset = circ * (1 - (weekly.pct / 100));

      var svg = svgEl('svg', {
        'class': 'goal-ring-svg',
        viewBox: '0 0 120 120',
        width: '120',
        height: '120',
        role: 'img',
        'aria-label': weekly.ariaLabel,
        'data-goal-ring': '1',
        'data-weekly-minutes': String(weekly.weeklyMinutes),
        'data-goal-minutes': String(weekly.goalMin),
        'data-goal-pct': String(weekly.pct),
        'data-goal-met': weekly.met ? '1' : '0',
      });
      svg.appendChild(svgEl('circle', {
        'class': 'goal-ring-track',
        cx: '60',
        cy: '60',
        r: String(radius),
        fill: 'none',
        'stroke-width': '10',
      }));
      svg.appendChild(svgEl('circle', {
        'class': 'goal-ring-progress',
        cx: '60',
        cy: '60',
        r: String(radius),
        fill: 'none',
        'stroke-width': '10',
        'stroke-linecap': 'round',
        'stroke-dasharray': circ.toFixed(2),
        'stroke-dashoffset': dashOffset.toFixed(2),
        transform: 'rotate(-90 60 60)',
      }));
      svg.appendChild(svgEl('text', {
        'class': 'goal-ring-value',
        x: '60',
        y: '56',
        'text-anchor': 'middle',
      }, weekly.weeklyMinutes + ' min'));
      svg.appendChild(svgEl('text', {
        'class': 'goal-ring-sub',
        x: '60',
        y: '74',
        'text-anchor': 'middle',
      }, 'of ' + weekly.goalMin + ' min'));
      ringHost.appendChild(svg);

      var headline = weekly.met
        ? ('Weekly reading goal met (' + weekly.weeklyMinutes + ' of ' + weekly.goalMin + ' min)')
        : (weekly.weeklyMinutes + ' of ' + weekly.goalMin + ' weekly reading minutes completed');
      metaHost.appendChild(el('p', 'goal-status-headline', headline));
      metaHost.appendChild(el(
        'p',
        'goal-status-line',
        weekly.met
          ? ('7-day window (' + weekly.windowLabel + '): ' + countWord(weekly.weeklySessionCount, 'session') + '.')
          : (countWord(weekly.remainingMinutes, 'minute') + ' left in this 7-day window (' + weekly.windowLabel + ').')
      ));
      metaHost.appendChild(el(
        'p',
        'goal-status-line',
        'Total logged across all loaded files: ' + weekly.totalMinutes + ' min.'
      ));
    }

    function renderMilestones(milestones) {
      var listHost = $('milestones-list');
      if (!listHost) return;
      listHost.textContent = '';
      var items = Array.isArray(milestones) ? milestones : [];
      if (!items.length) {
        listHost.appendChild(el('p', 'milestone-empty', 'Complete a reading session or reach 85% first-try accuracy in a strand to record a milestone.'));
        return;
      }
      items.forEach(function (m) {
        var badge = el('span', 'milestone-badge' + (m.id === 'weekly_goal_met' ? ' milestone-badge-goal' : ''));
        badge.setAttribute('role', 'listitem');
        badge.setAttribute('data-milestone', m.id);
        badge.setAttribute('title', m.detail || m.label);
        var icon = svgEl('svg', {
          'class': 'milestone-badge-icon',
          viewBox: '0 0 16 16',
          fill: 'none',
          stroke: 'currentColor',
          'stroke-width': '2',
          'stroke-linecap': 'round',
          'stroke-linejoin': 'round',
          'aria-hidden': 'true',
          focusable: 'false',
        });
        icon.appendChild(svgEl('path', { d: 'M3.5 8.5 6.5 11.5 12.5 4.5' }));
        badge.appendChild(icon);
        badge.appendChild(el('span', '', m.label));
        listHost.appendChild(badge);
      });
    }

    function launchNextPractice(strandKey, summary) {
      var spec = buildNextPracticeDraft(strandKey, summary);
      if (!spec) return Promise.resolve(false);
      var draftPayload = {
        kind: spec.kind,
        title: spec.title,
        recommendationBand: spec.recommendationBand,
        zone: spec.zone,
        missedItems: spec.missedItems.slice(),
      };
      if (spec.kind === 'morphology') {
        draftPayload.words = (spec.words || spec.missedItems).slice();
      }
      var navigateFallback = function () {
        try {
          if (win && win.location) win.location.href = spec.fallbackHref;
        } catch (_) {}
        return false;
      };
      var handoff = win.AlloPacketHandoff || (typeof root !== 'undefined' && root.AlloPacketHandoff) || null;
      if (handoff && typeof handoff.redirectDraft === 'function') {
        try {
          return Promise.resolve(handoff.redirectDraft(draftPayload, spec.targetHref)).then(
            function () { return true; },
            function () { return navigateFallback(); }
          );
        } catch (_) {
          return Promise.resolve(navigateFallback());
        }
      }
      return Promise.resolve(navigateFallback());
    }

    function renderStrandCards(strandList, summary) {
      var grid = $('strand-grid');
      if (!grid) return;
      grid.textContent = '';

      strandList.forEach(function (st) {
        var rec = st.recommendation;
        var card = el('article', 'strand-card');
        card.setAttribute('data-strand-card', st.strand);
        card.setAttribute('data-tier', rec.tier);

        var head = el('div', 'strand-card-head');
        head.appendChild(el('h4', '', st.label));
        head.appendChild(el('span', 'tier-badge tier-' + rec.tier, rec.badge));
        card.appendChild(head);

        var pctVal = st.firstTryPct !== null ? st.firstTryPct : 0;
        var meterBlock = el('div', 'meter-block');
        var meterRow = el('div', 'meter-row');
        meterRow.appendChild(el('span', 'meter-pct', st.firstTryPct !== null ? (pctVal + '%') : 'No data'));
        meterRow.appendChild(el(
          'span',
          'meter-caption',
          st.items > 0
            ? ('First-try accuracy (' + st.firstTry + '/' + st.items + ' items)')
            : 'Drop a results file to track this strand'
        ));
        meterBlock.appendChild(meterRow);

        var track = el('div', 'meter-track');
        track.setAttribute('role', 'progressbar');
        track.setAttribute('aria-valuemin', '0');
        track.setAttribute('aria-valuemax', '100');
        track.setAttribute('aria-valuenow', String(pctVal));
        track.setAttribute('aria-label', st.label + ' first-try accuracy: ' + (st.firstTryPct !== null ? (pctVal + ' percent') : 'not started'));

        var fill = el('div', 'meter-fill' + (rec.tier === 'reteach' ? ' meter-fill-reteach' : (rec.tier === 'none' ? ' meter-fill-none' : '')));
        fill.style.width = (st.firstTryPct !== null ? pctVal : 0) + '%';
        track.appendChild(fill);
        meterBlock.appendChild(track);
        card.appendChild(meterBlock);

        if (Array.isArray(st.trend) && st.trend.length >= 2) {
          var pts = st.trend;
          var W = 220;
          var H = 46;
          var padX = 10;
          var padY = 7;
          var plotW = W - (padX * 2);
          var plotH = H - (padY * 2);
          var coords = pts.map(function (pt, idx) {
            var x = padX + (pts.length === 1 ? plotW / 2 : (idx / (pts.length - 1)) * plotW);
            var y = padY + plotH - ((Math.max(0, Math.min(100, pt.pct)) / 100) * plotH);
            return { x: x, y: y, pct: pt.pct };
          });
          var deltaTxt = st.trendDelta > 0
            ? ('+' + st.trendDelta + ' pts across ' + pts.length + ' sessions')
            : (st.trendDelta < 0 ? (st.trendDelta + ' pts across ' + pts.length + ' sessions') : ('Steady across ' + pts.length + ' sessions'));
          var sparkWrap = el('div', 'spark-wrap');
          sparkWrap.setAttribute('data-strand-sparkline', st.strand);
          var spSvg = svgEl('svg', {
            'class': 'spark-svg',
            viewBox: '0 0 ' + W + ' ' + H,
            width: String(W),
            height: String(H),
            role: 'img',
            'aria-label': st.label + ' accuracy trend: ' + pts[0].pct + '% to ' + pts[pts.length - 1].pct + '% (' + deltaTxt + ')',
          });
          spSvg.appendChild(svgEl('line', { 'class': 'spark-axis', x1: String(padX), y1: String(H - padY), x2: String(W - padX), y2: String(H - padY) }));
          spSvg.appendChild(svgEl('polyline', {
            'class': 'spark-line',
            fill: 'none',
            points: coords.map(function (c) { return c.x.toFixed(1) + ',' + c.y.toFixed(1); }).join(' '),
          }));
          coords.forEach(function (c) {
            spSvg.appendChild(svgEl('circle', { 'class': 'spark-dot', cx: c.x.toFixed(1), cy: c.y.toFixed(1), r: '3.5' }));
          });
          sparkWrap.appendChild(spSvg);
          sparkWrap.appendChild(el('span', 'spark-caption', pts[0].pct + '% \u2192 ' + pts[pts.length - 1].pct + '% (' + deltaTxt + ')'));
          card.appendChild(sparkWrap);
        }

        var metrics = el('div', 'strand-metrics');
        var addMetric = function (label, val) {
          var span = el('span', '');
          span.appendChild(doc.createTextNode(label + ': '));
          span.appendChild(el('strong', '', val));
          metrics.appendChild(span);
        };
        addMetric('Sessions', String(st.sessions));
        addMetric('Hints (' + st.scaffoldLabel + ')', st.items > 0 ? (st.scaffoldRatePct + '% of items') : '0%');
        if (st.strand === 'maze_fluency' && st.latestMazeScore !== null) {
          addMetric('Latest 3-min Maze score', st.latestMazeScore + ' right' + (st.latestMazeNet !== null ? (' (net ' + st.latestMazeNet + ')') : ''));
        }
        card.appendChild(metrics);

        var nextBox = el('div', 'next-step' + (rec.tier === 'reteach' ? ' next-step-reteach' : ''));
        nextBox.appendChild(el('span', 'next-step-label', 'What to do next'));
        nextBox.appendChild(el('p', 'next-step-title', rec.headline));
        nextBox.appendChild(el('p', 'next-step-detail', rec.detail));

        var draftSpec = buildNextPracticeDraft(st.strand, summary);
        if (draftSpec && st.missedItems && st.missedItems.length) {
          nextBox.appendChild(el(
            'p',
            'next-step-focus',
            'Practice focus from recent sessions: ' + st.missedItems.slice(0, 6).join(', ')
          ));
        }

        if (draftSpec || (rec.links && rec.links.length)) {
          var linkRow = el('div', 'next-step-links no-print');
          if (draftSpec) {
            var nextBtn = el('button', 'btn btn-small next-practice-btn', 'Build My Recommended Practice');
            nextBtn.type = 'button';
            nextBtn.setAttribute('data-next-practice', st.strand);
            nextBtn.setAttribute('aria-label', 'Build My Recommended Practice for ' + st.label);
            nextBtn.addEventListener('click', function () {
              launchNextPractice(st.strand, summary);
            });
            linkRow.appendChild(nextBtn);
          }
          (rec.links || []).forEach(function (item) {
            var a = el('a', 'btn btn-small', item.label);
            a.setAttribute('href', item.href);
            linkRow.appendChild(a);
          });
          nextBox.appendChild(linkRow);
        }
        card.appendChild(nextBox);
        grid.appendChild(card);
      });
    }

    function removeSessionById(sessionId) {
      var before = state.sessions.length;
      state.sessions = state.sessions.filter(function (s) { return s.sessionId !== sessionId; });
      delete state.byId[sessionId];
      if (state.sessions.length !== before) {
        persistIfOptedIn();
        render();
        say('Removed session from your progress view.');
      }
    }

    var activeBand = 'hs';
    var pickedBand = false;

    function pathwayHref(autoPlacement) {
      var base = activeBand === 'ms' ? 'packets-packs.html#path=path_68_reading' : 'packets-packs.html#path=path_912_reading';
      return autoPlacement ? (base + '&auto=placement') : base;
    }

    function syncBandButtons() {
      Array.prototype.forEach.call(doc.querySelectorAll('[data-band-pick]'), function (btn) {
        btn.setAttribute('aria-pressed', btn.getAttribute('data-band-pick') === activeBand ? 'true' : 'false');
      });
      var startLink = $('btn-start-placement');
      if (startLink) startLink.setAttribute('href', pathwayHref(true));
    }

    function renderLaunchpad(summary) {
      var grid = $('launchpad-grid');
      if (!grid || !summary || !summary.byStrand) return;
      grid.textContent = '';
      var coreStrands = ['word_study_morphology', 'grammar_syntax', 'comprehension_strategy'];
      var bundleHref = pathwayHref(false);
      coreStrands.forEach(function (stKey) {
        var st = summary.byStrand[stKey];
        if (!st) return;
        var plan = weeklyPlan(st, activeBand);
        var nextWeek = plan.next;
        var track = trackForStrand(stKey, summary);
        var trackLabel = track.charAt(0).toUpperCase() + track.slice(1);
        var semLabel = nextWeek <= 6 ? 'Semester 1' : 'Semester 2';
        var tile = el('article', 'launchpad-tile');
        tile.setAttribute('data-launchpad-tile', stKey);

        var top = el('div', 'launchpad-tile-top');
        top.appendChild(el('span', 'launchpad-week', nextWeek ? trackLabel + ' · Week ' + nextWeek + ' · ' + semLabel : 'Results for all 12 weeks'));
        top.appendChild(el('span', 'tier-badge tier-' + st.recommendation.tier, st.recommendation.badge));
        tile.appendChild(top);

        tile.appendChild(el('h4', '', st.label));
        var subLine = st.firstTryPct !== null
          ? (st.firstTryPct + '% first-try across ' + countWord(st.sessions, 'session'))
          : 'Ready for your first 10-minute session';
        tile.appendChild(el('p', 'launchpad-tile-sub', subLine));

        var acts = el('div', 'launchpad-tile-actions');
        var goBtn = el('button', 'btn btn-small btn-primary', 'Start Practice');
        goBtn.type = 'button';
        goBtn.setAttribute('data-launchpad-go', stKey);
        goBtn.setAttribute('aria-label', 'Start recommended ' + st.label + ' practice');
        goBtn.addEventListener('click', function () {
          launchNextPractice(stKey, summary);
        });
        acts.appendChild(goBtn);

        var wkLink = el('a', 'btn btn-small', nextWeek ? 'Week ' + nextWeek + ' Bundle' : 'Review weekly bundles');
        wkLink.setAttribute('href', bundleHref + (nextWeek ? '&auto=week&week=' + nextWeek + '&track=' + track : ''));
        acts.appendChild(wkLink);

        tile.appendChild(acts);
        grid.appendChild(tile);
      });

      // The same twelve weeks are available in each of the three tracks.
      var sec = $('launchpad-section');
      if (sec) {
        var oldMap = $('level-map-box');
        if (oldMap && oldMap.parentNode) oldMap.parentNode.removeChild(oldMap);
        var mapBox = el('div', 'level-map-box');
        mapBox.id = 'level-map-box';
        mapBox.setAttribute('data-level-map', '1');
        mapBox.appendChild(el('p', 'level-map-title', '12-week reading map'));
        if (coreStrands.some(function (key) {
          return summary.byStrand[key].weeklyEvidence.some(function (entry) { return !entry.band; });
        })) {
          mapBox.appendChild(el('p', 'hint', 'Older files without a school level appear on both maps.'));
        }
        mapBox.appendChild(el('p', 'hint', 'A check means you have results for that week and skill. The arrow marks the first week without results. Extra practice still counts in your scores.'));
        coreStrands.forEach(function (stKey) {
          var st = summary.byStrand[stKey];
          if (!st) return;
          var weekly = weeklyPlan(st, activeBand);
          var suggestedTrack = trackForStrand(stKey, summary);
          var row = el('div', 'level-map-row');
          row.setAttribute('data-level-map-strand', stKey);
          row.appendChild(el('span', 'level-map-name', st.shortLabel));
          var nodes = el('div', 'level-map-nodes');
          nodes.setAttribute('role', 'group');
          nodes.setAttribute('aria-label', st.label + ' · results for ' + weekly.recorded + ' of 12 weeks');
          for (var wk = 1; wk <= 12; wk++) {
            var recorded = weekly.weeks[wk];
            var stateCls = recorded ? 'is-done' : (wk === weekly.next ? 'is-now' : 'is-todo');
            var sym = recorded ? '\u2713' : (wk === weekly.next ? '\u2192' : '');
            var track = recorded && recorded.track || suggestedTrack;
            var zoneName = track.charAt(0).toUpperCase() + track.slice(1);
            var statusWord = recorded ? 'Results recorded' : (wk === weekly.next ? 'Up next' : 'No results yet');
            var node = el('a', 'level-map-node ' + stateCls, (sym ? (sym + ' ') : '') + 'W' + wk);
            if (wk === weekly.next) node.setAttribute('aria-current', 'step');
            node.setAttribute('data-level-week', String(wk));
            node.setAttribute('href', bundleHref + '&auto=week&week=' + wk + '&track=' + track);
            node.setAttribute('aria-label', st.shortLabel + ' Week ' + wk + ' (' + zoneName + ', ' + statusWord + ') \u2014 open Week ' + wk + ' pathway');
            node.setAttribute('title', st.shortLabel + ' Week ' + wk + ' (' + zoneName + '): ' + statusWord + ' \u2014 click to open');
            nodes.appendChild(node);
          }
          row.appendChild(nodes);
          mapBox.appendChild(row);
        });
        sec.appendChild(mapBox);

        // Today's 15-Minute Focus Plan (picks single highest-leverage strand calmly; zero grade numbers)
        var oldFocus = $('today-focus-box');
        if (oldFocus && oldFocus.parentNode) oldFocus.parentNode.removeChild(oldFocus);
        var pickKey = coreStrands[0];
        var pickReason = '';
        var reteachKey = coreStrands.filter(function (k) {
          var s = summary.byStrand[k];
          return s && s.recommendation && s.recommendation.tier === 'reteach';
        })[0];
        var lowKey = coreStrands.filter(function (k) {
          var s = summary.byStrand[k];
          return s && s.firstTryPct !== null && s.firstTryPct < 85;
        }).sort(function (a, b) {
          return (summary.byStrand[a].firstTryPct || 0) - (summary.byStrand[b].firstTryPct || 0);
        })[0];
        var unstartedKey = coreStrands.filter(function (k) {
          var s = summary.byStrand[k];
          return s && !(s.sessions > 0);
        })[0];
        if (reteachKey) {
          pickKey = reteachKey;
          pickReason = 'gives you the clearest next win right now (' + summary.byStrand[pickKey].firstTryPct + '% first-try)';
        } else if (lowKey) {
          pickKey = lowKey;
          pickReason = 'is close to steady control (' + summary.byStrand[pickKey].firstTryPct + '% first-try)';
        } else if (unstartedKey) {
          pickKey = unstartedKey;
          pickReason = 'is ready for your first 10-minute check-in to balance all three strands';
        } else {
          pickKey = coreStrands.slice().sort(function (a, b) {
            return (summary.byStrand[a].sessions || 0) - (summary.byStrand[b].sessions || 0);
          })[0];
          pickReason = 'is ready for a new challenge';
        }
        var pickSt = summary.byStrand[pickKey];
        if (pickSt) {
          var pickWeek = Math.min(12, Math.max(1, (pickSt.sessions || 0) + 1));
          var unmasteredWords = (Array.isArray(summary.wordsToOwn) ? summary.wordsToOwn : []).filter(function (w) { return !w.masteredLater; });
          var extraStep = unmasteredWords.length
            ? ('Then spend 5 minutes reviewing ' + countWord(unmasteredWords.length, 'word') + ' in My Words to Own.')
            : 'Then spend 5 minutes reading one short passage aloud at a steady pace.';
          var focusBox = el('div', 'today-focus-box');
          focusBox.id = 'today-focus-box';
          focusBox.setAttribute('data-today-focus', '1');
          var focusText = el('div', 'today-focus-copy');
          focusText.appendChild(el('span', 'today-focus-kicker', 'Today\u2019s 15-Minute Focus Plan'));
          focusText.appendChild(el('p', 'today-focus-desc', pickSt.label + ' ' + pickReason + '. Spend 10 minutes on Week ' + pickWeek + '. ' + extraStep));
          var growthWins = collectGrowthWins(summary);
          if (growthWins.length) {
            var winsBox = el('div', 'growth-wins-strip');
            winsBox.setAttribute('data-growth-wins', '1');
            winsBox.appendChild(el('strong', 'growth-wins-label', 'Recent Reading Wins: '));
            winsBox.appendChild(doc.createTextNode(growthWins.join(' \u00b7 ')));
            focusText.appendChild(winsBox);
          }
          focusBox.appendChild(focusText);
          var focusActions = el('div', 'launchpad-tile-actions');
          var focusGo = el('button', 'btn btn-primary btn-small', 'Start Today\u2019s #1 Focus');
          focusGo.type = 'button';
          focusGo.setAttribute('data-today-focus-go', pickKey);
          focusGo.addEventListener('click', function () {
            launchNextPractice(pickKey, summary);
          });
          focusActions.appendChild(focusGo);

          var planBtn = el('button', 'btn btn-small', 'Download 1-Page Study Plan (.html)');
          planBtn.type = 'button';
          planBtn.setAttribute('data-download-study-plan', '1');
          planBtn.addEventListener('click', function () {
            downloadStudyPlan(summary, pickSt.label + ' (Week ' + pickWeek + '): ' + pickReason + '. ' + extraStep);
          });
          focusActions.appendChild(planBtn);

          var packZipBtn = el('button', 'btn btn-small', 'Download My Next 3-Strand Pack (.zip)');
          packZipBtn.type = 'button';
          packZipBtn.setAttribute('data-download-personal-zip', '1');
          packZipBtn.addEventListener('click', function () {
            downloadPersonalizedPackZip(summary, pickSt.label + ' (Week ' + pickWeek + '): ' + pickReason + '. ' + extraStep, packZipBtn);
          });
          focusActions.appendChild(packZipBtn);
          focusBox.appendChild(focusActions);
          sec.appendChild(focusBox);
        }
      }
    }

    function renderPortfolio(summary) {
      var sec = $('portfolio-section');
      var toolsHost = $('portfolio-tools');
      var wordsHost = $('portfolio-words');
      var writingHost = $('portfolio-writing');
      if (!sec || !toolsHost || !writingHost) return;
      toolsHost.textContent = '';
      writingHost.textContent = '';
      if (wordsHost) {
        wordsHost.textContent = '';
        wordsHost.hidden = true;
      }
      var tools = (summary && Array.isArray(summary.helpfulTools)) ? summary.helpfulTools : [];
      var words = (summary && Array.isArray(summary.wordsToOwn)) ? summary.wordsToOwn : [];
      var writings = (summary && Array.isArray(summary.writtenPortfolio)) ? summary.writtenPortfolio : [];
      if (!tools.length && !words.length && !writings.length) {
        sec.hidden = true;
        return;
      }
      sec.hidden = false;
      if (tools.length) {
        toolsHost.appendChild(el('span', 'portfolio-tools-label', 'Reading tools used: '));
        tools.forEach(function (t) {
          toolsHost.appendChild(el('span', 'portfolio-chip', t.label + ' (' + t.count + ')'));
        });
      }
      if (wordsHost && words.length) {
        wordsHost.hidden = false;
        var masteredCnt = words.filter(function (w) { return w.masteredLater; }).length;
        var wHead = el('div', 'portfolio-words-head');
        wHead.appendChild(el('strong', '', 'My Words to Own (' + words.length + (masteredCnt ? (' \u00b7 ' + masteredCnt + ' mastered later') : '') + ')'));
        var practiceWords = words.filter(function (w) { return !w.masteredLater; }).map(function (w) { return w.word; });
        if (!practiceWords.length) practiceWords = words.map(function (w) { return w.word; });
        var wActs = el('div', 'launchpad-tile-actions');
        var wBtn = el('button', 'btn btn-small', 'Practice My Toughest Words');
        wBtn.type = 'button';
        wBtn.setAttribute('data-practice-my-words', '1');
        wBtn.addEventListener('click', function () {
          var handoff = win.AlloPacketHandoff || (typeof root !== 'undefined' && root.AlloPacketHandoff) || null;
          var targetWords = practiceWords.slice(0, 12);
          var fallbackHref = 'packets-morphology.html#words=' + encodeURIComponent(targetWords.join(','));
          if (handoff && typeof handoff.redirectDraft === 'function') {
            Promise.resolve(handoff.redirectDraft({
              kind: 'morphology',
              title: 'My Words to Own Practice',
              zone: 'bridge',
              words: targetWords,
            }, 'packets-morphology.html')).catch(function () {
              try { if (win && win.location) win.location.href = fallbackHref; } catch (_) {}
            });
          } else {
            try { if (win && win.location) win.location.href = fallbackHref; } catch (_) {}
          }
        });
        wActs.appendChild(wBtn);

        var copyWBtn = el('button', 'btn btn-small', 'Copy Word List');
        copyWBtn.type = 'button';
        copyWBtn.setAttribute('data-copy-my-words', '1');
        copyWBtn.addEventListener('click', function () {
          var listTxt = 'My Words to Own:\n' + words.map(function (w) {
            return '- ' + w.word + (w.masteredLater ? ' (mastered later)' : (' (review \u00b7 ' + w.misses + 'x)'));
          }).join('\n');
          var done = function () {
            copyWBtn.textContent = 'Copied list';
            say('Copied My Words to Own list.');
            win.setTimeout(function () { copyWBtn.textContent = 'Copy Word List'; }, 2000);
          };
          try {
            if (win.navigator && win.navigator.clipboard && typeof win.navigator.clipboard.writeText === 'function') {
              win.navigator.clipboard.writeText(listTxt).then(done, function () { say(listTxt); });
            } else {
              say(listTxt);
            }
          } catch (_) {
            say(listTxt);
          }
        });
        wActs.appendChild(copyWBtn);

        var cardsBtn = el('button', 'btn btn-small', 'Print Flashcards (.html)');
        cardsBtn.type = 'button';
        cardsBtn.setAttribute('data-print-my-words-cards', '1');
        cardsBtn.addEventListener('click', function () {
          downloadMyWordsFlashcards(summary);
        });
        wActs.appendChild(cardsBtn);
        wHead.appendChild(wActs);
        wordsHost.appendChild(wHead);
        var wList = el('div', 'portfolio-words-list');
        words.forEach(function (w) {
          var chip = el('span', 'word-own-chip' + (w.masteredLater ? ' is-mastered' : ''), w.word + (w.masteredLater ? ' (mastered later)' : (' (' + w.misses + 'x)')));
          chip.setAttribute('data-word-own', w.word);
          wList.appendChild(chip);
        });
        wordsHost.appendChild(wList);
      }
      if (writings.length) {
        writings.forEach(function (w) {
          var card = el('article', 'portfolio-entry');
          card.setAttribute('data-portfolio-entry', '1');
          var head = el('div', 'portfolio-entry-head');
          head.appendChild(el('strong', '', w.title));
          head.appendChild(el('span', 'portfolio-entry-date', w.dateLabel));
          card.appendChild(head);
          card.appendChild(el('p', 'portfolio-entry-text', '"' + w.text + '"'));
          writingHost.appendChild(card);
        });
      }
    }

    function renderHistory(history) {
      var host = $('history-host');
      if (!host) return;
      host.textContent = '';

      var table = el('table', 'data data-cards');
      var thead = el('thead');
      var headRow = el('tr');
      ['Date', 'Packet', 'Strand', 'First-try %', 'Minutes', 'Action'].forEach(function (label, idx) {
        var th = el('th', idx === 5 ? 'no-print' : '', label);
        th.setAttribute('scope', 'col');
        headRow.appendChild(th);
      });
      thead.appendChild(headRow);
      table.appendChild(thead);

      var tbody = el('tbody');
      history.forEach(function (row) {
        var tr = el('tr');
        tr.setAttribute('data-session-row', row.sessionId);

        var tdDate = el('td', '', row.dateLabel);
        tdDate.setAttribute('data-label', 'Date');

        var thTitle = el('th', '', row.title);
        thTitle.setAttribute('scope', 'row');

        var tdStrand = el('td', '', row.strandLabel);
        tdStrand.setAttribute('data-label', 'Strand');

        var tdPct = el('td', 'num', row.firstTryPct !== null ? (row.firstTryPct + '%') : 'Completed');
        tdPct.setAttribute('data-label', 'First-try %');

        var tdMin = el('td', 'num', row.minutesLabel);
        tdMin.setAttribute('data-label', 'Minutes');

        var tdAct = el('td', 'no-print');
        var rmBtn = el('button', 'btn btn-small row-remove', 'Remove');
        rmBtn.type = 'button';
        rmBtn.setAttribute('aria-label', 'Remove ' + row.title + ' from ' + row.dateLabel);
        rmBtn.addEventListener('click', function () {
          removeSessionById(row.sessionId);
        });
        tdAct.appendChild(rmBtn);

        tr.appendChild(tdDate);
        tr.appendChild(thTitle);
        tr.appendChild(tdStrand);
        tr.appendChild(tdPct);
        tr.appendChild(tdMin);
        tr.appendChild(tdAct);
        tbody.appendChild(tr);
      });
      table.appendChild(tbody);
      host.appendChild(table);
    }

    function render() {
      var hasData = state.sessions.length > 0;
      var dashboard = $('dashboard');
      var emptyGuide = $('empty-guide');
      if (dashboard) dashboard.hidden = !hasData;
      if (emptyGuide) emptyGuide.hidden = hasData;

      var copyBox = $('copy-box');
      if (copyBox) {
        copyBox.hidden = true;
        copyBox.textContent = '';
      }
      var copySaid = $('copy-said');
      if (copySaid) copySaid.textContent = '';

      if (!hasData) {
        state.lastSummary = null;
        pickedBand = false;
        activeBand = 'hs';
        syncBandButtons();
        return;
      }

      var summary = summarizeSessions(state.sessions, { weeklyGoalMin: state.weeklyGoalMin });
      state.lastSummary = summary;
      if (!pickedBand) {
        var bands = Object.create(null);
        summary.strandList.forEach(function (st) {
          st.weeklyEvidence.forEach(function (entry) { if (entry.band) bands[entry.band] = true; });
        });
        activeBand = bands.ms && !bands.hs ? 'ms' : 'hs';
      }
      syncBandButtons();
      var sub = $('dashboard-sub');
      if (sub) {
        sub.textContent = countWord(summary.snapshot.sessionCount, 'session')
          + ' loaded · ' + summary.snapshot.totalMinutesLabel + (summary.hasMathData ? ' active reading & math time' : ' active reading time');
      }
      renderSnapshot(summary.snapshot);
      renderStoryProgress(summary.storyTrails, summary.snapshot.learner);
      renderLaunchpad(summary);
      renderWeeklyGoal(summary.snapshot.weekly);
      renderMilestones(summary.milestones);
      renderPlacement(summary.snapshot.placement);
      renderMathPlacement(summary.snapshot.mathPlacement);
      renderGuidedPathway(summary.guidedPathway, summary.snapshot.learner);
      renderGuidedMathPathway(summary.guidedMathPathway, summary.snapshot.learner);
      renderStrandCards(summary.strandList, summary);
      var showMath = !!summary.hasMathData || mathExpandedByUser;
      renderMathLaunchpad(summary, showMath);
      renderMathStrandCards(summary.mathStrandList, showMath);
      renderMathSkillsToOwn(summary, showMath);
      if (toggleMathBtn) {
        toggleMathBtn.setAttribute('aria-expanded', showMath ? 'true' : 'false');
        toggleMathBtn.textContent = showMath ? 'Hide Math Strands' : 'Show Math Strands';
      }
      if (downloadMathPlanBtn) {
        downloadMathPlanBtn.hidden = !showMath;
      }
      renderPortfolio(summary);
      renderHistory(summary.history);
    }

    async function handleFiles(fileList) {
      var files = Array.prototype.slice.call(fileList || []).slice(0, MAX_FILES);
      if (!files.length || state.busy) return { added: 0, skipped: 0 };
      if (!reader || typeof reader.read !== 'function') {
        showNotice(['Results reader did not load. Reload this page and try again.']);
        return { added: 0, skipped: files.length };
      }

      state.busy = true;
      var added = 0;
      var duplicates = 0;
      var problems = [];
      try {
        for (var i = 0; i < files.length; i++) {
          var file = files[i];
          var fileName = cleanText(file && file.name, 120) || ('file-' + (i + 1));
          var rawText = '';
          try {
            rawText = await readFileText(file);
          } catch (err) {
            problems.push(fileName + ': ' + (err && err.message === 'too_big' ? 'This file is larger than 2 MB.' : 'Could not read this file.'));
            continue;
          }
          var snap = parseProgressSnapshot(rawText);
          if (snap) {
            if (!state.sessions.length && snap.weeklyGoalMin) {
              state.weeklyGoalMin = normalizePresetGoal(snap.weeklyGoalMin);
              if (weeklyGoalSelect) weeklyGoalSelect.value = String(state.weeklyGoalMin);
            }
            snap.sessions.forEach(function (sess) {
              var compactS = compactSession(sess);
              if (!compactS) return;
              if (own(state.byId, compactS.sessionId)) { duplicates += 1; return; }
              if (state.sessions.length >= MAX_STORED_SESSIONS) {
                problems.push(fileName + ': Reached the limit of ' + MAX_STORED_SESSIONS + ' sessions on this page.');
                return;
              }
              state.byId[compactS.sessionId] = true;
              state.sessions.push(compactS);
              added += 1;
            });
            continue;
          }
          var kioskBundle = parseKioskStationBundle(rawText, fileName);
          if (kioskBundle) {
            if (readerCodes(state.sessions.concat(kioskBundle)).length > 1) {
              problems.push('My Progress shows one reader at a time. Open group results in Add up results, or use a file for this reader.');
              continue;
            }
            kioskBundle.forEach(function (kbSess) {
              if (own(state.byId, kbSess.sessionId)) { duplicates += 1; return; }
              if (state.sessions.length >= MAX_STORED_SESSIONS) {
                problems.push(fileName + ': Reached the limit of ' + MAX_STORED_SESSIONS + ' sessions on this page.');
                return;
              }
              state.byId[kbSess.sessionId] = true;
              state.sessions.push(kbSess);
              added += 1;
            });
            continue;
          }
          var mpwSess = parseMathPathwayFile(rawText, fileName);
          if (mpwSess) {
            if (own(state.byId, mpwSess.sessionId)) { duplicates += 1; continue; }
            if (state.sessions.length >= MAX_STORED_SESSIONS) {
              problems.push(fileName + ': Reached the limit of ' + MAX_STORED_SESSIONS + ' sessions on this page.');
              continue;
            }
            state.byId[mpwSess.sessionId] = true;
            state.sessions.push(mpwSess);
            added += 1;
            continue;
          }
          var res = await reader.read(rawText, { name: fileName, lastModified: file && file.lastModified });
          if (!res || !res.ok) {
            problems.push(fileName + ': ' + ((res && res.why) || 'Not a reading results file.'));
            continue;
          }
          var incoming = [];
          if (Array.isArray(res.sessions) && res.sessions.length) {
            incoming = res.sessions;
          } else if (res.bundle && Array.isArray(res.bundle.sessions) && res.bundle.sessions.length) {
            incoming = res.bundle.sessions;
          }
          if (readerCodes(state.sessions.concat(incoming)).length > 1) {
            problems.push('My Progress shows one reader at a time. Open group results in Add up results, or use a file for this reader.');
            continue;
          }
          if (incoming.some(mathSession)) {
            problems.push('Math is separate from reading time. Open math results in Add up results.');
            incoming = incoming.filter(function (s) { return !mathSession(s); });
          }
          incoming.forEach(function (sess) {
            var compact = compactSession(sess);
            if (!compact) return;
            if (own(state.byId, compact.sessionId)) {
              duplicates += 1;
              return;
            }
            if (state.sessions.length >= MAX_STORED_SESSIONS) {
              problems.push(fileName + ': Reached the limit of ' + MAX_STORED_SESSIONS + ' sessions on this page.');
              return;
            }
            state.byId[compact.sessionId] = true;
            state.sessions.push(compact);
            added += 1;
          });
        }
      } finally {
        state.busy = false;
      }

      if (added > 0) {
        persistIfOptedIn();
      }

      var notes = [];
      if (duplicates > 0) {
        notes.push(countWord(duplicates, 'already-loaded session') + ' skipped so nothing is double-counted.');
      }
      problems.slice(0, 6).forEach(function (p) { notes.push(p); });
      showNotice(notes);

      render();

      var statusMsg = added > 0
        ? ('Added ' + countWord(added, 'session') + '. Showing ' + countWord(state.sessions.length, 'session') + ' in your reading dashboard.')
        : (notes.length ? notes[0] : 'No new sessions were added.');
      say(statusMsg);
      return { added: added, duplicates: duplicates, skipped: problems.length };
    }

    function openPicker() {
      fileInput.value = '';
      fileInput.click();
    }

    if (chooseBtn) chooseBtn.addEventListener('click', openPicker);
    if (addMoreBtn) addMoreBtn.addEventListener('click', openPicker);
    if (exportSnapshotBtn) {
      exportSnapshotBtn.addEventListener('click', function () {
        if (!state.sessions.length) { say('Add at least one results file before downloading a snapshot.'); return; }
        var snap = buildProgressSnapshot(state.sessions, state.weeklyGoalMin);
        var fileName = 'AlloFlow-reading-progress-snapshot-' + isoFromUtcMs(Date.now()) + '.json';
        try {
          var blob = new win.Blob([JSON.stringify(snap, null, 2)], { type: 'application/json;charset=utf-8' });
          var url = win.URL.createObjectURL(blob);
          var a = doc.createElement('a');
          a.setAttribute('href', url);
          a.setAttribute('download', fileName);
          a.hidden = true;
          var okD = false;
          try {
            doc.body.appendChild(a);
            a.click();
            okD = true;
          } finally {
            if (a.parentNode) a.parentNode.removeChild(a);
            win.setTimeout(function () { try { win.URL.revokeObjectURL(url); } catch (_) {} }, okD ? 1500 : 0);
          }
          say('Downloaded progress snapshot (' + countWord(snap.sessions.length, 'session') + '). Drop it back here next week with new files.');
        } catch (_) {
          say('Snapshot download is unavailable in this browser.');
        }
      });
    }
    if (vaultActionBtn) {
      vaultActionBtn.addEventListener('click', function () {
        var cryptoObj = (win && win.crypto && win.crypto.subtle) ? win.crypto : null;
        if (!cryptoObj) { syncVaultUi('Encrypted vault requires Web Crypto in this browser.'); return; }
        var existing = getVaultEnvelope();
        if (vaultState.key) {
          saveEncryptedVaultNow();
          return;
        }
        var pass = vaultPassInput ? String(vaultPassInput.value || '') : '';
        if (existing) {
          if (!pass) { syncVaultUi('Enter your passphrase to unlock your saved progress.'); return; }
          var saltExisting = b64ToBytes(existing.salt);
          var iters = Number(existing.iterations) || VAULT_ITERATIONS;
          syncVaultUi('Unlocking encrypted vault...');
          vaultActionBtn.disabled = true;
          deriveVaultKey(cryptoObj, pass, saltExisting, iters).then(function (keyObj) {
            return decryptVaultPayload(cryptoObj, keyObj, existing).then(function (decoded) {
              if (!decoded || !Array.isArray(decoded.sessions)) throw new Error('bad_payload');
              vaultState.key = keyObj;
              vaultState.salt = saltExisting;
              vaultState.iterations = iters;
              vaultState.confirmErase = false;
              if (vaultPassInput) vaultPassInput.value = '';
              if (decoded.weeklyGoalMin) {
                state.weeklyGoalMin = normalizePresetGoal(decoded.weeklyGoalMin);
                if (weeklyGoalSelect) weeklyGoalSelect.value = String(state.weeklyGoalMin);
              }
              var restored = 0;
              decoded.sessions.slice(0, MAX_STORED_SESSIONS).forEach(function (sess) {
                var c = compactSession(sess);
                if (!c || own(state.byId, c.sessionId) || state.sessions.length >= MAX_STORED_SESSIONS) return;
                state.byId[c.sessionId] = true;
                state.sessions.push(c);
                restored += 1;
              });
              render();
              vaultActionBtn.disabled = false;
              touchVaultIdleTimer();
              syncVaultUi('Unlocked — loaded ' + countWord(restored, 'saved session') + '.');
              if (vaultLockBtn && !vaultLockBtn.hidden && typeof vaultLockBtn.focus === 'function') vaultLockBtn.focus();
              say('Encrypted vault unlocked (' + countWord(state.sessions.length, 'session') + ' shown).');
            });
          }).catch(function () {
            vaultActionBtn.disabled = false;
            syncVaultUi('Wrong passphrase or unreadable vault. Nothing was changed.');
          });
          return;
        }
        if (pass.length < 8) { syncVaultUi('Choose a passphrase of at least 8 characters.'); return; }
        if (!state.sessions.length) { syncVaultUi('Add at least one results file before creating an encrypted vault.'); return; }
        var newSalt = new Uint8Array(16);
        cryptoObj.getRandomValues(newSalt);
        syncVaultUi('Encrypting and saving...');
        vaultActionBtn.disabled = true;
        deriveVaultKey(cryptoObj, pass, newSalt, VAULT_ITERATIONS).then(function (keyObj) {
          vaultState.key = keyObj;
          vaultState.salt = newSalt;
          vaultState.iterations = VAULT_ITERATIONS;
          vaultState.confirmErase = false;
          if (vaultPassInput) vaultPassInput.value = '';
          touchVaultIdleTimer();
          return saveEncryptedVaultNow();
        }).catch(function () {
          syncVaultUi('Could not create encrypted vault in this browser.');
        }).then(function () {
          vaultActionBtn.disabled = false;
        });
      });
    }
    if (vaultPassInput && vaultActionBtn) {
      vaultPassInput.addEventListener('keydown', function (ev) {
        if (ev.key !== 'Enter') return;
        if (vaultState.key && vaultRekeyBtn && !vaultRekeyBtn.hidden && !vaultRekeyBtn.disabled && String(vaultPassInput.value || '').length) {
          ev.preventDefault();
          vaultRekeyBtn.click();
          return;
        }
        if (!vaultActionBtn.disabled) {
          ev.preventDefault();
          vaultActionBtn.click();
        }
      });
    }
    if (vaultRekeyBtn) {
      vaultRekeyBtn.addEventListener('click', function () {
        var cryptoObj = (win && win.crypto && win.crypto.subtle) ? win.crypto : null;
        if (!cryptoObj || !vaultState.key) return;
        var nextPass = vaultPassInput ? String(vaultPassInput.value || '') : '';
        if (nextPass.length < 8) {
          syncVaultUi('Enter a new passphrase of at least 8 characters.');
          if (vaultPassInput && typeof vaultPassInput.focus === 'function') vaultPassInput.focus();
          return;
        }
        var nextSalt = new Uint8Array(16);
        cryptoObj.getRandomValues(nextSalt);
        vaultRekeyBtn.disabled = true;
        syncVaultUi('Re-encrypting vault with new passphrase...');
        deriveVaultKey(cryptoObj, nextPass, nextSalt, VAULT_ITERATIONS).then(function (nextKey) {
          vaultState.key = nextKey;
          vaultState.salt = nextSalt;
          vaultState.iterations = VAULT_ITERATIONS;
          vaultState.confirmErase = false;
          if (vaultPassInput) vaultPassInput.value = '';
          touchVaultIdleTimer();
          return saveEncryptedVaultNow().then(function (ok) {
            if (ok) {
              syncVaultUi('Passphrase updated and vault re-encrypted.');
              if (vaultLockBtn && !vaultLockBtn.hidden && typeof vaultLockBtn.focus === 'function') vaultLockBtn.focus();
              say('Encrypted vault passphrase updated.');
            }
          });
        }).catch(function () {
          syncVaultUi('Could not change passphrase in this browser.');
        }).then(function () {
          vaultRekeyBtn.disabled = false;
        });
      });
    }
    if (vaultLockBtn) {
      vaultLockBtn.addEventListener('click', function () {
        lockVaultInMemory('Vault locked. Passphrase cleared from memory.');
        if (vaultPassInput && !vaultPassInput.hidden && typeof vaultPassInput.focus === 'function') vaultPassInput.focus();
        say('Encrypted vault locked.');
      });
    }
    if (doc && typeof doc.addEventListener === 'function') {
      ['pointerdown', 'keydown'].forEach(function (evName) {
        doc.addEventListener(evName, function () { if (vaultState.key && !checkVaultIdleExpired()) touchVaultIdleTimer(); }, true);
      });
      doc.addEventListener('visibilitychange', function () {
        if (vaultState.key && doc.visibilityState === 'visible') {
          if (!checkVaultIdleExpired()) touchVaultIdleTimer();
        }
      });
    }
    if (win && typeof win.addEventListener === 'function') {
      win.addEventListener('focus', function () {
        if (vaultState.key && !checkVaultIdleExpired()) touchVaultIdleTimer();
      });
    }
    if (vaultEraseBtn) {
      vaultEraseBtn.addEventListener('click', function () {
        if (!vaultState.confirmErase) {
          vaultState.confirmErase = true;
          vaultEraseBtn.textContent = 'Click again to erase vault';
          syncVaultUi('Click again to permanently delete the encrypted vault on this device (or press Escape to cancel).');
          return;
        }
        try { var st = getStorage(); if (st) st.removeItem(VAULT_KEY); } catch (_) {}
        vaultState.key = null;
        vaultState.salt = null;
        vaultState.confirmErase = false;
        syncVaultUi('Encrypted vault erased from this device.');
        if (vaultPassInput && !vaultPassInput.hidden && typeof vaultPassInput.focus === 'function') vaultPassInput.focus();
        say('Encrypted vault erased.');
      });
      vaultEraseBtn.addEventListener('keydown', function (ev) {
        if (ev.key === 'Escape' && vaultState.confirmErase) {
          ev.preventDefault();
          vaultState.confirmErase = false;
          syncVaultUi('Erase canceled.');
        }
      });
      vaultEraseBtn.addEventListener('blur', function () {
        if (vaultState.confirmErase) {
          vaultState.confirmErase = false;
          syncVaultUi();
        }
      });
    }
    syncVaultUi();

    fileInput.addEventListener('change', function () {
      if (fileInput.files && fileInput.files.length) {
        handleFiles(fileInput.files);
      }
    });

    // Drag and drop on the page
    var dragDepth = 0;
    var hasFiles = function (ev) {
      var dt = ev && ev.dataTransfer;
      if (!dt) return false;
      if (dt.types && typeof dt.types.indexOf === 'function') return dt.types.indexOf('Files') >= 0;
      if (dt.types && typeof dt.types.contains === 'function') return dt.types.contains('Files');
      return !!(dt.files && dt.files.length);
    };
    var setOver = function (on) {
      dropZone.classList.toggle('is-over', on);
      var overlay = $('drop-over');
      if (overlay) overlay.hidden = !(on && state.sessions.length > 0);
    };
    doc.addEventListener('dragenter', function (ev) {
      if (!hasFiles(ev)) return;
      ev.preventDefault();
      dragDepth += 1;
      setOver(true);
    });
    doc.addEventListener('dragover', function (ev) {
      if (!hasFiles(ev)) return;
      ev.preventDefault();
      if (ev.dataTransfer) ev.dataTransfer.dropEffect = 'copy';
    });
    doc.addEventListener('dragleave', function (ev) {
      if (!hasFiles(ev)) return;
      dragDepth = Math.max(0, dragDepth - 1);
      if (!dragDepth) setOver(false);
    });
    doc.addEventListener('drop', function (ev) {
      if (!hasFiles(ev)) return;
      ev.preventDefault();
      dragDepth = 0;
      setOver(false);
      if (ev.dataTransfer && ev.dataTransfer.files && ev.dataTransfer.files.length) {
        handleFiles(ev.dataTransfer.files);
      }
    });

    // Opt-in local privacy controls
    rememberBox.addEventListener('change', function () {
      state.remember = !!rememberBox.checked;
      var ps = $('privacy-said');
      if (state.remember) {
        persistIfOptedIn();
        if (!state.remember) { if (ps) say(ps.textContent); return; }
        var msg = state.sessions.length
          ? 'Saved compact progress summaries to this browser on this device only.'
          : 'Turned on. Compact summaries will be saved in this browser once you add files.';
        if (ps) ps.textContent = msg;
        say(msg);
      } else {
        var offMsg = eraseStorageOnly() ? 'Turned off. Saved summaries were removed. Your results remain open in this tab.'
          : 'Saving is off. This browser could not confirm removal of earlier summaries.';
        if (ps) ps.textContent = offMsg;
        say(offMsg);
      }
    });

    eraseBtn.addEventListener('click', function () {
      var removed = eraseStorageOnly();
      if ($('previous-readers')) {
        $('previous-readers').hidden = true;
        $('previous-readers').textContent = '';
      }
      if (removed) rememberBox.disabled = false;
      vaultState.key = null;
      vaultState.salt = null;
      vaultState.confirmErase = false;
      if (vaultPassInput) vaultPassInput.value = '';
      syncVaultUi();
      state.remember = false;
      rememberBox.checked = false;
      state.weeklyGoalMin = DEFAULT_WEEKLY_GOAL_MIN;
      if (weeklyGoalSelect) weeklyGoalSelect.value = String(DEFAULT_WEEKLY_GOAL_MIN);
      if (certNameInput) certNameInput.value = '';
      var certSaid = $('certificate-said');
      if (certSaid) certSaid.textContent = '';
      state.sessions = [];
      state.byId = Object.create(null);
      state.lastSummary = null;
      showNotice([]);
      render();
      var msg = removed ? 'Saved progress erased from this device and cleared from this tab.'
        : 'Cleared this tab. The browser could not confirm removal of saved progress from this device.';
      var ps = $('privacy-said');
      if (ps) ps.textContent = msg;
      say(msg);
    });

    if (weeklyGoalSelect) {
      weeklyGoalSelect.addEventListener('change', function () {
        state.weeklyGoalMin = normalizePresetGoal(weeklyGoalSelect.value);
        persistIfOptedIn();
        render();
        say('Weekly reading goal updated to ' + state.weeklyGoalMin + ' minutes per week.');
      });
    }

    function downloadStudyPlan(summary, focusLine) {
      if (!summary || !summary.snapshot) return '';
      var typedName = certNameInput ? cleanText(certNameInput.value, 60) : '';
      var htmlOut = buildStudyPlanHtml(summary, {
        band: activeBand,
        studentName: typedName || summary.snapshot.learner || 'Self-Paced Reader',
        focusLine: focusLine || '',
      });
      var dateStamp = (summary.history && summary.history[0] && summary.history[0].date) || new Date().toISOString().slice(0, 10);
      var fileName = 'my-reading-study-plan-' + dateStamp.replace(/[^0-9-]/g, '') + '.html';
      try {
        if (typeof win.Blob === 'function' && win.URL && typeof win.URL.createObjectURL === 'function') {
          var blob = new win.Blob([htmlOut], { type: 'text/html;charset=utf-8' });
          var url = win.URL.createObjectURL(blob);
          var a = doc.createElement('a');
          a.setAttribute('href', url);
          a.setAttribute('download', fileName);
          a.hidden = true;
          var okD = false;
          try {
            doc.body.appendChild(a);
            a.click();
            okD = true;
          } finally {
            if (a.parentNode) a.parentNode.removeChild(a);
            win.setTimeout(function () { try { win.URL.revokeObjectURL(url); } catch (_) {} }, okD ? 1500 : 0);
          }
          if (okD) say('Downloaded 1-page offline reading study plan.');
        }
      } catch (_) {}
      return htmlOut;
    }

    function downloadMyWordsFlashcards(summary) {
      if (!summary || !Array.isArray(summary.wordsToOwn) || !summary.wordsToOwn.length) return '';
      var typedName = certNameInput ? cleanText(certNameInput.value, 60) : '';
      var htmlOut = buildMyWordsFlashcardsHtml(summary, {
        studentName: typedName || (summary.snapshot && summary.snapshot.learner) || 'Self-Paced Reader',
      });
      var dateStamp = (summary.history && summary.history[0] && summary.history[0].date) || new Date().toISOString().slice(0, 10);
      var fileName = 'my-words-to-own-flashcards-' + dateStamp.replace(/[^0-9-]/g, '') + '.html';
      try {
        if (typeof win.Blob === 'function' && win.URL && typeof win.URL.createObjectURL === 'function') {
          var blob = new win.Blob([htmlOut], { type: 'text/html;charset=utf-8' });
          var url = win.URL.createObjectURL(blob);
          var a = doc.createElement('a');
          a.setAttribute('href', url);
          a.setAttribute('download', fileName);
          a.hidden = true;
          var okD = false;
          try {
            doc.body.appendChild(a);
            a.click();
            okD = true;
          } finally {
            if (a.parentNode) a.parentNode.removeChild(a);
            win.setTimeout(function () { try { win.URL.revokeObjectURL(url); } catch (_) {} }, okD ? 1500 : 0);
          }
          if (okD) say('Downloaded printable My Words to Own flashcards.');
        }
      } catch (_) {}
      return htmlOut;
    }

    var loadedScriptCache = Object.create(null);
    function loadPackScriptOnce(src) {
      if (loadedScriptCache[src]) return loadedScriptCache[src];
      loadedScriptCache[src] = new Promise(function (resolve, reject) {
        var existing = doc.querySelector('script[src="' + src + '"]');
        if (existing) { resolve(); return; }
        var sc = doc.createElement('script');
        sc.src = src;
        sc.async = false;
        sc.onload = function () { resolve(); };
        sc.onerror = function () { reject(new Error('Could not load ' + src)); };
        doc.head.appendChild(sc);
      });
      return loadedScriptCache[src];
    }

    function downloadPersonalizedPackZip(summary, focusLine, triggerBtn) {
      if (!summary || !summary.snapshot) return Promise.resolve('');
      if (triggerBtn) triggerBtn.disabled = true;
      say('Building your personalized 3-strand offline practice pack...');
      var scripts = [
        'packets_zip.js',
        'word_sounds_take_home_loader.js',
        'packets_morphology_bank.js',
        'packet_morphology_builder.js',
        'packets_grammar_bank.js',
        'packet_grammar_builder.js',
        'packet_maze_builder.js',
        'packets_comp_passages.js',
        'packet_comprehension_builder.js',
      ];
      return scripts.reduce(function (p, s) {
        return p.then(function () { return loadPackScriptOnce(s); });
      }, Promise.resolve()).then(function () {
        var zipMod = win.AlloPacketZip;
        var thLoader = win.AlloWordSoundsTakeHome;
        var mBank = win.AlloMorphologyBank;
        var mBuilder = win.AlloPacketMorphology;
        var gBank = win.AlloGrammarBank;
        var gBuilder = win.AlloPacketGrammar;
        var cBank = win.AlloCompPassages;
        var cBuilder = win.AlloPacketComprehension;
        if (!zipMod || !thLoader || !mBank || !mBuilder || !gBank || !gBuilder || !cBank || !cBuilder) {
          throw new Error('Practice builders are not available on this page.');
        }
        var plan = selectAdaptivePackTargets(summary, {
          pathwayTrack: state.pathwayTrack,
          morphBank: mBank,
          gramBank: gBank,
          compBank: cBank,
        });
        var gramZone = '';
        if (plan.gramUnitId && Array.isArray(gBank.UNITS)) {
          for (var gi = 0; gi < gBank.UNITS.length; gi++) {
            if (gBank.UNITS[gi] && gBank.UNITS[gi].id === plan.gramUnitId) {
              gramZone = String(gBank.UNITS[gi].zone || '').toLowerCase();
              break;
            }
          }
        }
        var recordings = {
          bridge: 'packets_gram_audio_shards/bridge.js',
          builder: 'packets_gram_audio_shards/builder.js',
          advanced: 'packets_gram_audio_shards/advanced.js',
        };
        var gramAudioScript = own(recordings, gramZone) ? recordings[gramZone] : 'packets_gram_model_audio.js';
        return Promise.all([
          loadPackScriptOnce(gramAudioScript).catch(function () {}),
          loadPackScriptOnce('packets_morph_context_audio.js').catch(function () {}),
        ]).then(function () {
          return {
            zipMod: zipMod,
            thLoader: thLoader,
            mBank: mBank,
            mBuilder: mBuilder,
            gBank: gBank,
            gBuilder: gBuilder,
            cBank: cBank,
            cBuilder: cBuilder,
            plan: plan,
          };
        });
      }).then(function (ctx) {
        var zipMod = ctx.zipMod;
        var thLoader = ctx.thLoader;
        var mBank = ctx.mBank;
        var mBuilder = ctx.mBuilder;
        var gBank = ctx.gBank;
        var gBuilder = ctx.gBuilder;
        var cBank = ctx.cBank;
        var cBuilder = ctx.cBuilder;
        var plan = ctx.plan;
        var typedName = certNameInput ? cleanText(certNameInput.value, 60) : '';
        var studentLabel = typedName || (summary.snapshot && summary.snapshot.learner) || 'Self-Paced Reader';
        var zip = zipMod.create();
        zip.add('00_My_1-Page_Study_Plan.html', buildStudyPlanHtml(summary, { studentName: studentLabel, focusLine: focusLine || '', band: activeBand }));

        var mBuilt = mBuilder.buildHtml({
          bank: mBank,
          loader: thLoader,
          setId: plan.morphSetId,
          mode: 'practice',
          learner: studentLabel,
        });
        zip.add('01_word-study-practice.html', mBuilt.html);

        var gBuilt = gBuilder.buildHtml({
          bank: gBank,
          loader: thLoader,
          unitId: plan.gramUnitId,
          mode: 'practice',
          learner: studentLabel,
        });
        zip.add('02_grammar-syntax-practice.html', gBuilt.html);

        var cBuilt = cBuilder.buildHtml({
          bank: cBank,
          morphBank: mBank,
          loader: thLoader,
          passageId: plan.compPassageId,
          mode: 'practice',
          includeReflect: true,
          learner: studentLabel,
        });
        zip.add('03_guided-comprehension-practice.html', cBuilt.html);

        if (Array.isArray(summary.wordsToOwn) && summary.wordsToOwn.length) {
          zip.add('04_My_Words_Flashcards.html', buildMyWordsFlashcardsHtml(summary, { studentName: studentLabel }));
        }

        var parts = zip.finish();
        var dateStamp = (summary.history && summary.history[0] && summary.history[0].date) || new Date().toISOString().slice(0, 10);
        var fileName = 'my-personalized-3-strand-pack-' + dateStamp.replace(/[^0-9-]/g, '') + '.zip';
        if (typeof win.Blob === 'function' && win.URL && typeof win.URL.createObjectURL === 'function') {
          var blob = new win.Blob(parts, { type: 'application/zip' });
          var url = win.URL.createObjectURL(blob);
          var a = doc.createElement('a');
          a.setAttribute('href', url);
          a.setAttribute('download', fileName);
          a.hidden = true;
          var okD = false;
          try {
            doc.body.appendChild(a);
            a.click();
            okD = true;
          } finally {
            if (a.parentNode) a.parentNode.removeChild(a);
            win.setTimeout(function () { try { win.URL.revokeObjectURL(url); } catch (_) {} }, okD ? 1500 : 0);
          }
        }
        say('Downloaded your personalized 3-strand offline practice pack.');
        return fileName;
      }).catch(function (err) {
        say('Could not build personalized pack right now: ' + cleanText(err && err.message, 120));
        return '';
      }).then(function (out) {
        if (triggerBtn) triggerBtn.disabled = false;
        return out;
      });
    }

    function downloadCertificate() {
      if (!state.sessions.length) return '';
      var summary = state.lastSummary || summarizeSessions(state.sessions, { weeklyGoalMin: state.weeklyGoalMin });
      var typedName = certNameInput ? cleanText(certNameInput.value, 60) : '';
      var certHtml = buildCertificateHtml(summary, {
        studentName: typedName || summary.snapshot.learner || 'Self-Paced Reader',
        weeklyGoalMin: state.weeklyGoalMin,
        weekly: summary.snapshot.weekly,
      });
      var dateStamp = (summary.history[0] && summary.history[0].date) || new Date().toISOString().slice(0, 10);
      var fileName = 'reading-progress-certificate-' + dateStamp.replace(/[^0-9-]/g, '') + '.html';
      try {
        if (typeof win.Blob === 'function' && win.URL && typeof win.URL.createObjectURL === 'function') {
          var blob = new win.Blob([certHtml], { type: 'text/html;charset=utf-8' });
          var url = win.URL.createObjectURL(blob);
          var a = doc.createElement('a');
          a.href = url;
          a.download = fileName;
          a.hidden = true;
          var okD = false;
          try {
            doc.body.appendChild(a);
            a.click();
            okD = true;
          } finally {
            if (a.parentNode) a.parentNode.removeChild(a);
            win.setTimeout(function () {
              try { win.URL.revokeObjectURL(url); } catch (_) {}
            }, okD ? 15000 : 0);
          }
        }
      } catch (_) {}
      var certMsg = 'Prepared printable certificate file (' + fileName + '). Open it anytime offline to print or save as PDF.';
      var certSaid = $('certificate-said');
      if (certSaid) certSaid.textContent = certMsg;
      say(certMsg);
      return certHtml;
    }

    if (downloadCertBtn) {
      downloadCertBtn.addEventListener('click', downloadCertificate);
    }

    function downloadMathStudyPlan() {
      if (!state.sessions.length) return '';
      var summary = state.lastSummary || summarizeSessions(state.sessions, { weeklyGoalMin: state.weeklyGoalMin });
      var typedName = certNameInput ? cleanText(certNameInput.value, 60) : '';
      var htmlOut = buildMathStudyPlanHtml(summary, {
        studentName: typedName || (summary.snapshot && summary.snapshot.learner) || 'Self-Paced Student',
      });
      var dateStamp = (summary.history && summary.history[0] && summary.history[0].date) || new Date().toISOString().slice(0, 10);
      var fileName = 'my-math-study-plan-' + dateStamp.replace(/[^0-9-]/g, '') + '.html';
      try {
        if (typeof win.Blob === 'function' && win.URL && typeof win.URL.createObjectURL === 'function') {
          var blob = new win.Blob([htmlOut], { type: 'text/html;charset=utf-8' });
          var url = win.URL.createObjectURL(blob);
          var a = doc.createElement('a');
          a.setAttribute('href', url);
          a.setAttribute('download', fileName);
          a.hidden = true;
          var okD = false;
          try {
            doc.body.appendChild(a);
            a.click();
            okD = true;
          } finally {
            if (a.parentNode) a.parentNode.removeChild(a);
            win.setTimeout(function () { try { win.URL.revokeObjectURL(url); } catch (_) {} }, okD ? 1500 : 0);
          }
          if (okD) say('Downloaded 1-page offline Math Study Plan.');
        }
      } catch (_) {}
      return htmlOut;
    }

    function renderMathSkillsToOwn(summary, visible) {
      var sec = $('math-skills-section');
      var list = $('math-skills-list');
      if (!sec || !list) return;
      list.textContent = '';
      var skills = summary && Array.isArray(summary.mathSkillsToOwn) ? summary.mathSkillsToOwn : [];
      if (!visible || !skills.length) {
        sec.hidden = true;
        return;
      }
      sec.hidden = false;
      skills.forEach(function (sk) {
        var pill = el('span', 'math-skill-pill' + (sk.masteredLater ? ' is-mastered' : ''));
        pill.setAttribute('data-math-skill-own', sk.key);
        pill.appendChild(el('strong', '', sk.label));
        pill.appendChild(doc.createTextNode(sk.masteredLater ? ' \u00b7 Mastered later' : (' \u00b7 Review (' + sk.misses + 'x)')));
        list.appendChild(pill);
      });
    }

    function downloadPersonalizedMathPackZip(summary, triggerBtn) {
      if (!summary || !summary.snapshot) return Promise.resolve('');
      if (triggerBtn) triggerBtn.disabled = true;
      say('Building your personalized 3-strand offline math pack...');
      var scripts = [
        'packets_zip.js',
        'word_sounds_take_home_loader.js',
        'packets_math_render.js',
        'packets_read_aloud_math_secondary.js',
        'packet_math_secondary_builder.js',
      ];
      return scripts.reduce(function (p, s) {
        return p.then(function () { return loadPackScriptOnce(s).catch(function () {}); });
      }, Promise.resolve()).then(function () {
        var zipMod = win.AlloPacketZip;
        var thLoader = win.AlloWordSoundsTakeHome;
        var secBuilder = win.AlloPacketMathSecondary;
        var mr = win.AlloPacketMathRender || null;
        var clips = (win.AlloPacketReadAloudClips && win.AlloPacketReadAloudClips.math_secondary) || undefined;
        if (!zipMod || !thLoader || !secBuilder || typeof secBuilder.buildHtml !== 'function') {
          throw new Error('Secondary math builders are not available on this page.');
        }
        var plan = selectAdaptiveMathPackTargets(summary);
        var typedName = certNameInput ? cleanText(certNameInput.value, 60) : '';
        var studentLabel = typedName || (summary.snapshot && summary.snapshot.learner) || 'Self-Paced Student';
        var zip = zipMod.create();
        zip.add('00_My_Math_Study_Plan.html', buildMathStudyPlanHtml(summary, { studentName: studentLabel }));

        var rBuilt = secBuilder.buildHtml({ unitId: plan.rationalUnitId, loader: thLoader, mathRender: mr, readAloudClips: clips, learner: studentLabel });
        zip.add('01_rational-integers.html', rBuilt.html);

        var aBuilt = secBuilder.buildHtml({ unitId: plan.algebraUnitId, loader: thLoader, mathRender: mr, readAloudClips: clips, learner: studentLabel });
        zip.add('02_proportions-algebra.html', aBuilt.html);

        var gBuilt = secBuilder.buildHtml({ unitId: plan.geometryUnitId, loader: thLoader, mathRender: mr, readAloudClips: clips, learner: studentLabel });
        zip.add('03_linear-geometry-data.html', gBuilt.html);

        var fcHtml = buildMyMathFlashcardsHtml(summary, { studentName: studentLabel });
        if (fcHtml) zip.add('04_My_Math_Skill_Flashcards.html', fcHtml);

        var parts = zip.finish();
        var fname = 'my-next-3-strand-math-pack.zip';
        if (typeof win.Blob === 'function' && win.URL && typeof win.URL.createObjectURL === 'function') {
          var blob = new win.Blob(parts, { type: 'application/zip' });
          var url = win.URL.createObjectURL(blob);
          var a = doc.createElement('a');
          a.setAttribute('href', url);
          a.setAttribute('download', fname);
          a.hidden = true;
          try {
            doc.body.appendChild(a);
            a.click();
          } finally {
            if (a.parentNode) a.parentNode.removeChild(a);
            win.setTimeout(function () { try { win.URL.revokeObjectURL(url); } catch (_) {} }, 1500);
          }
        }
        say('Downloaded ' + fname + ' with 3 personalized strand packets and your Math Study Plan.');
        return fname;
      }).catch(function (err) {
        say((err && err.message) || 'Could not build your 3-strand math pack right now.');
        return '';
      }).then(function (out) {
        if (triggerBtn) triggerBtn.disabled = false;
        return out;
      });
    }

    function downloadMathFlashcards() {
      if (!state.sessions.length) return '';
      var summary = state.lastSummary || summarizeSessions(state.sessions, { weeklyGoalMin: state.weeklyGoalMin });
      var typedName = certNameInput ? cleanText(certNameInput.value, 60) : '';
      var htmlOut = buildMyMathFlashcardsHtml(summary, {
        studentName: typedName || (summary.snapshot && summary.snapshot.learner) || 'Self-Paced Student',
      });
      if (!htmlOut) return '';
      var fname = 'my-math-skill-flashcards.html';
      try {
        if (typeof win.Blob === 'function' && win.URL && typeof win.URL.createObjectURL === 'function') {
          var blob = new win.Blob([htmlOut], { type: 'text/html;charset=utf-8' });
          var url = win.URL.createObjectURL(blob);
          var a = doc.createElement('a');
          a.setAttribute('href', url);
          a.setAttribute('download', fname);
          a.hidden = true;
          try {
            doc.body.appendChild(a);
            a.click();
          } finally {
            if (a.parentNode) a.parentNode.removeChild(a);
            win.setTimeout(function () { try { win.URL.revokeObjectURL(url); } catch (_) {} }, 1500);
          }
          say('Downloaded printable Math Skill Flashcards.');
        }
      } catch (_) {}
      return htmlOut;
    }

    if (downloadMathPlanBtn) {
      downloadMathPlanBtn.addEventListener('click', downloadMathStudyPlan);
    }
    if (inlineMathPlanBtn) {
      inlineMathPlanBtn.addEventListener('click', downloadMathStudyPlan);
    }
    if (mathPackZipBtn) {
      mathPackZipBtn.addEventListener('click', function () {
        if (!state.sessions.length) return;
        var summary = state.lastSummary || summarizeSessions(state.sessions, { weeklyGoalMin: state.weeklyGoalMin });
        downloadPersonalizedMathPackZip(summary, mathPackZipBtn);
      });
    }
    if (mathFlashcardsBtn) {
      mathFlashcardsBtn.addEventListener('click', downloadMathFlashcards);
    }
    if (toggleMathBtn) {
      toggleMathBtn.addEventListener('click', function () {
        mathExpandedByUser = !mathExpandedByUser;
        render();
        say(mathExpandedByUser ? 'Showing Math Strands and Math Study Plan tools.' : 'Math Strands hidden.');
      });
    }

    // Copy plain-text summary (with read-only textarea fallback)
    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        if (!state.sessions.length) return;
        var textOut = buildPlainTextSummary(summarizeSessions(state.sessions));
        var copySaid = $('copy-said');
        var copyBox = $('copy-box');
        var showFallback = function () {
          if (!copyBox) return;
          copyBox.textContent = '';
          var area = el('textarea', 'copy-summary-box');
          area.readOnly = true;
          area.rows = Math.min(14, Math.max(5, textOut.split('\n').length));
          area.setAttribute('aria-label', 'Plain-text reading progress summary to copy');
          area.value = textOut;
          copyBox.appendChild(area);
          copyBox.hidden = false;
          var msg = 'Select and copy your plain-text summary below to share with a teacher or parent.';
          if (copySaid) copySaid.textContent = msg;
          say(msg);
          if (area.focus) area.focus();
          if (area.select) area.select();
        };
        if (win.navigator && win.navigator.clipboard && typeof win.navigator.clipboard.writeText === 'function') {
          try {
            win.navigator.clipboard.writeText(textOut).then(
              function () {
                var msg = 'Copied your plain-text reading summary to the clipboard.';
                if (copySaid) copySaid.textContent = msg;
                say(msg);
              },
              showFallback
            );
            return;
          } catch (_) {}
        }
        showFallback();
      });
    }

    if (printBtn) {
      printBtn.addEventListener('click', function () {
        try {
          if (typeof win.print === 'function') win.print();
        } catch (_) {}
      });
    }

    Array.prototype.forEach.call(doc.querySelectorAll('[data-band-pick]'), function (btn) {
      btn.addEventListener('click', function () {
        var nextBand = btn.getAttribute('data-band-pick') === 'ms' ? 'ms' : 'hs';
        pickedBand = true;
        if (activeBand === nextBand) return;
        activeBand = nextBand;
        syncBandButtons();
        if (state.lastSummary) renderLaunchpad(state.lastSummary);
        say(activeBand === 'ms' ? 'Switched pathway bundles to Middle School Track.' : 'Switched pathway bundles to High School Track.');
      });
    });

    restoreIfSaved();
    render();

    return {
      handleFiles: handleFiles,
      render: render,
      getSessions: function () { return state.sessions.slice(); },
      isRemembering: function () { return !!state.remember; },
      getWeeklyGoalMin: function () { return state.weeklyGoalMin; },
      getLastSummary: function () { return state.lastSummary; },
      downloadCertificate: downloadCertificate,
    };
  }

  function selectAdaptivePackTargets(summary, opts) {
    var sum = summary && typeof summary === 'object' ? summary : {};
    var o = opts && typeof opts === 'object' ? opts : {};
    var bySt = sum.byStrand || {};
    var isMiddle = o.pathwayTrack === 'path_68_reading';

    var pickTier = function (st) {
      if (!st || st.items === 0) return 'builder';
      var kind = st.recommendation && st.recommendation.kind;
      if (kind === 'reteach' || (st.firstTryPct !== null && st.firstTryPct < 65)) return 'bridge';
      if (kind === 'advance' || (st.firstTryPct !== null && st.firstTryPct >= 85)) return 'advanced';
      return 'builder';
    };

    var wsTier = pickTier(bySt.word_study_morphology);
    var grTier = pickTier(bySt.grammar_syntax);
    var cpTier = pickTier(bySt.comprehension_strategy);
    var wsSess = (bySt.word_study_morphology && bySt.word_study_morphology.sessions) || 0;
    var grSess = (bySt.grammar_syntax && bySt.grammar_syntax.sessions) || 0;
    var cpSess = (bySt.comprehension_strategy && bySt.comprehension_strategy.sessions) || 0;

    var morphSets = (o.morphBank && Array.isArray(o.morphBank.WORD_SETS)) ? o.morphBank.WORD_SETS : [];
    var morphPool = morphSets.filter(function (s) { return String(s.zone || '').toLowerCase() === wsTier; });
    if (!morphPool.length) morphPool = morphSets;
    var morphSet = morphPool.length ? morphPool[wsSess % morphPool.length] : null;

    var gramUnits = (o.gramBank && Array.isArray(o.gramBank.UNITS)) ? o.gramBank.UNITS : [];
    var gramPool = gramUnits.filter(function (u) { return String(u.zone || '').toLowerCase() === grTier; });
    if (!gramPool.length) gramPool = gramUnits;
    var gramUnit = gramPool.length ? gramPool[grSess % gramPool.length] : null;

    var passages = (o.compBank && Array.isArray(o.compBank.PASSAGES)) ? o.compBank.PASSAGES : [];
    var targetCompZone = cpTier === 'bridge' ? 'hilo' : (isMiddle ? 'ms' : (cpTier === 'advanced' ? 'hs' : 'ms'));
    var compPool = passages.filter(function (p) { return p.zone === targetCompZone; });
    if (!compPool.length) compPool = passages;
    var compPassage = compPool.length ? compPool[cpSess % compPool.length] : null;

    return {
      morphTier: wsTier,
      gramTier: grTier,
      compTier: cpTier,
      morphSetId: (morphSet && morphSet.id) || (wsTier === 'bridge' ? 'morph_z1_vccv' : (wsTier === 'advanced' ? 'morph_z3_greek_roots' : 'morph_z2_prefixes')),
      gramUnitId: (gramUnit && gramUnit.id) || 'gram_z1_complete',
      compPassageId: (compPassage && compPassage.id) || 'comp_hs_urban_canopy',
    };
  }

  function selectAdaptiveMathPackTargets(summary) {
    var sum = summary && typeof summary === 'object' ? summary : {};
    var byM = sum.byMathStrand || {};
    var mp = (sum.snapshot && sum.snapshot.mathPlacement) || sum.mathPlacement || null;

    var pickTier = function (st, placeTrack) {
      if (st && st.items > 0) {
        if ((st.recommendation && st.recommendation.tier === 'reteach') || (st.firstTryPct !== null && st.firstTryPct < 65)) return 'bridge';
        if ((st.recommendation && st.recommendation.tier === 'advance') || (st.firstTryPct !== null && st.firstTryPct >= 85)) return 'stretch';
        return 'builder';
      }
      if (placeTrack === 'bridge' || placeTrack === 'builder' || placeTrack === 'stretch') return placeTrack;
      return 'builder';
    };

    var ratTier = pickTier(byM.math_rational_ops, mp && mp.strands && mp.strands.rational && mp.strands.rational.track);
    var algTier = pickTier(byM.math_proportions_algebra, mp && mp.strands && mp.strands.algebra && mp.strands.algebra.track);
    var geoTier = pickTier(byM.math_geometry_data, mp && mp.strands && mp.strands.geometry_data && mp.strands.geometry_data.track);

    var POOLS = {
      rational: { bridge: ['ms_rat_u1', 'ms_rat_u2', 'ms_rat_u3'], builder: ['ms_rat_u4', 'ms_rat_u5', 'ms_rat_u6'], stretch: ['ms_rat_u7', 'ms_rat_u8'] },
      algebra: { bridge: ['ms_alg_u1', 'ms_alg_u2', 'ms_alg_u3'], builder: ['ms_alg_u4', 'ms_alg_u5', 'ms_alg_u6'], stretch: ['ms_alg_u7', 'ms_alg_u8'] },
      geometry: { bridge: ['ms_geo_u1', 'ms_geo_u4', 'ms_geo_u5'], builder: ['ms_geo_u2', 'ms_geo_u3', 'ms_geo_u6'], stretch: ['ms_geo_u7', 'ms_geo_u8'] },
    };

    var ratSess = (byM.math_rational_ops && byM.math_rational_ops.sessions) || 0;
    var algSess = (byM.math_proportions_algebra && byM.math_proportions_algebra.sessions) || 0;
    var geoSess = (byM.math_geometry_data && byM.math_geometry_data.sessions) || 0;

    return {
      rationalTier: ratTier,
      algebraTier: algTier,
      geometryTier: geoTier,
      rationalUnitId: POOLS.rational[ratTier][ratSess % POOLS.rational[ratTier].length],
      algebraUnitId: POOLS.algebra[algTier][algSess % POOLS.algebra[algTier].length],
      geometryUnitId: POOLS.geometry[geoTier][geoSess % POOLS.geometry[geoTier].length],
    };
  }

  function buildMyMathFlashcardsHtml(summary, opts) {
    var sum = summary && typeof summary === 'object' ? summary : summarizeSessions([]);
    var o = opts && typeof opts === 'object' ? opts : {};
    var who = cleanText(o.studentName || (sum.snapshot && sum.snapshot.learner) || 'Self-Paced Student', 60);
    var skills = Array.isArray(sum.mathSkillsToOwn) && sum.mathSkillsToOwn.length
      ? sum.mathSkillsToOwn.slice(0, 12)
      : [
        { label: MATH_DIAG_FRIENDLY.diag_order_ops_ltr.label, cue: MATH_DIAG_FRIENDLY.diag_order_ops_ltr.cue, masteredLater: false, misses: 1 },
        { label: MATH_DIAG_FRIENDLY.diag_one_side_only.label, cue: MATH_DIAG_FRIENDLY.diag_one_side_only.cue, masteredLater: false, misses: 1 },
        { label: MATH_DIAG_FRIENDLY.diag_distribute_second_term.label, cue: MATH_DIAG_FRIENDLY.diag_distribute_second_term.cue, masteredLater: false, misses: 1 },
        { label: MATH_DIAG_FRIENDLY.diag_slope_inverted_run_rise.label, cue: MATH_DIAG_FRIENDLY.diag_slope_inverted_run_rise.cue, masteredLater: false, misses: 1 },
      ];
    var esc = function (v) {
      return String(v == null ? '' : v)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    };
    var cardsHtml = skills.map(function (sk) {
      var badge = sk.masteredLater ? 'Mastered later' : 'Practice focus';
      return '<article class="card">'
        + '<div class="head"><h2 class="skill">' + esc(sk.label) + '</h2><span class="tag' + (sk.masteredLater ? ' done' : '') + '">' + esc(badge) + '</span></div>'
        + '<p class="cue"><strong>Strategy Cue:</strong> ' + esc(sk.cue || 'Write each step clearly and check your work by substituting back.') + '</p>'
        + '<p class="prompt"><strong>My worked example &amp; check:</strong></p>'
        + '<div class="line"></div><div class="line"></div>'
        + '</article>';
    }).join('');
    return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
      + '<meta http-equiv="Content-Security-Policy" content="' + CERT_CSP + '">'
      + '<title>My Math Skills to Own &mdash; Printable Study Flashcards (' + esc(who) + ')</title>'
      + '<style>body{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#111827;background:#fff;margin:0;padding:22px;line-height:1.4}'
      + '.wrap{max-width:820px;margin:0 auto}h1{margin:0 0 4px;font-size:20px}.sub{margin:0 0 14px;color:#4b5563;font-size:13px}'
      + '.grid{display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(320px,1fr))}'
      + '.card{border:2px dashed #64748b;border-radius:10px;padding:12px 14px;break-inside:avoid}'
      + '.head{display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin-bottom:8px}'
      + '.skill{margin:0;font-size:16px;font-weight:800}.cue{margin:0 0 8px;font-size:12.5px;color:#1e293b}'
      + '.tag{display:inline-block;padding:2px 8px;border-radius:999px;font-size:11px;font-weight:700;background:#eff6ff;color:#1e3a8a;border:1px solid #93c5fd}'
      + '.tag.done{background:#ecfdf5;color:#065f46;border-color:#6ee7b7}'
      + '.prompt{margin:6px 0 4px;font-size:12px;color:#334155}'
      + '.line{height:22px;border-bottom:1px solid #94a3b8;margin-bottom:4px}'
      + '.foot{margin-top:16px;font-size:11px;color:#4b5563}'
      + '@media print{body{padding:0}.grid{grid-template-columns:1fr 1fr}}</style></head><body><div class="wrap">'
      + '<h1>My Math Skills to Own &mdash; Printable Study Flashcards</h1>'
      + '<p class="sub">' + esc(who) + ' &middot; Cut along the dashed lines and fold each card to review key math steps offline.</p>'
      + '<div class="grid">' + cardsHtml + '</div>'
      + '<p class="foot">Informal self-paced math study sheet generated locally in your browser (zero accounts, no AI, no uploads).</p>'
      + '</div></body></html>';
  }

  function collectGrowthWins(summary) {
    var sum = summary && typeof summary === 'object' ? summary : null;
    if (!sum) return [];
    var wins = [];
    (Array.isArray(sum.strandList) ? sum.strandList : []).forEach(function (st) {
      var pts = Array.isArray(st && st.trend) ? st.trend : [];
      if (pts.length >= 2 && typeof st.trendDelta === 'number' && st.trendDelta > 0) {
        wins.push(st.label + ' climbed +' + st.trendDelta + ' pts (' + pts[0].pct + '% \u2192 ' + pts[pts.length - 1].pct + '% across ' + pts.length + ' sessions).');
      }
    });
    var masteredWords = (Array.isArray(sum.wordsToOwn) ? sum.wordsToOwn : []).filter(function (w) { return !!w.masteredLater; });
    if (masteredWords.length) {
      wins.push('Mastered ' + countWord(masteredWords.length, 'tricky word') + ' from My Words to Own on later practice.');
    }
    var cerList = Array.isArray(sum.writtenPortfolio) ? sum.writtenPortfolio : [];
    if (cerList.length) {
      wins.push('Drafted ' + countWord(cerList.length, 'text-cited CER response') + ' in your portfolio.');
    }
    return wins.slice(0, 3);
  }

  function buildStudyPlanHtml(summary, opts) {
    var sum = summary && typeof summary === 'object' ? summary : null;
    if (!sum || !sum.snapshot) return '';
    var o = opts && typeof opts === 'object' ? opts : {};
    var who = cleanText(o.studentName || sum.snapshot.learner || 'Self-Paced Reader', 60);
    var esc = function (v) {
      return String(v == null ? '' : v)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    };
    var snap = sum.snapshot;
    var strandRows = (Array.isArray(sum.strandList) ? sum.strandList : []).map(function (st) {
      var pct = st.firstTryPct !== null ? Math.max(0, Math.min(100, st.firstTryPct)) : 0;
      var acc = st.firstTryPct !== null ? (st.firstTryPct + '% (' + st.firstTry + '/' + st.items + ')') : 'Not started yet';
      var wk = weeklyPlan(st, o.band).next;
      return '<div class="card">'
        + '<div class="row"><strong>' + esc(st.label) + '</strong><span>' + esc(acc) + '</span></div>'
        + '<div class="bar"><div class="fill" style="width:' + pct + '%"></div></div>'
        + '<p class="meta">' + (wk ? 'Next weekly bundle &middot; Week ' + wk : 'Results for all 12 weeks') + ' &middot; ' + esc(st.recommendation ? st.recommendation.badge : '') + '</p>'
        + '</div>';
    }).join('');
    var words = Array.isArray(sum.wordsToOwn) ? sum.wordsToOwn.slice(0, 12) : [];
    var wordsHtml = words.length
      ? ('<section class="sec"><h2>My Words to Own (Practice Checklist)</h2><p>'
        + words.map(function (w) { return '<span class="pill">' + (w.masteredLater ? '[Done] ' : '[ ] ') + esc(w.word) + '</span>'; }).join(' ')
        + '</p></section>')
      : '';
    var tools = Array.isArray(sum.helpfulTools) ? sum.helpfulTools.slice(0, 8) : [];
    var toolsHtml = tools.length
      ? ('<section class="sec"><h2>Reading Tools I Used</h2><p>'
        + tools.map(function (t) { return '<span class="pill">' + esc(t.label + ' (' + t.count + ')') + '</span>'; }).join(' ')
        + '</p></section>')
      : '';
    var writings = Array.isArray(sum.writtenPortfolio) ? sum.writtenPortfolio.slice(-2) : [];
    var cerHtml = writings.length
      ? ('<section class="sec"><h2>Recent Written Synthesis Samples</h2>'
        + writings.map(function (w) { return '<blockquote><strong>' + esc(w.title) + ':</strong> &ldquo;' + esc(w.text) + '&rdquo;</blockquote>'; }).join('')
        + '</section>')
      : '';
    var focusHtml = o.focusLine
      ? ('<section class="sec focus"><h2>My 15-Minute Focus Plan</h2><p>' + esc(o.focusLine) + '</p></section>')
      : '';
    var winsList = collectGrowthWins(sum);
    var winsHtml = winsList.length
      ? ('<section class="sec wins"><h2>My Recent Reading Wins</h2><ul>'
        + winsList.map(function (w) { return '<li>' + esc(w) + '</li>'; }).join('')
        + '</ul></section>')
      : '';
    return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
      + '<meta http-equiv="Content-Security-Policy" content="' + CERT_CSP + '">'
      + '<title>My 1-Page Reading Study Plan — ' + esc(who) + '</title>'
      + '<style>body{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#111827;background:#fff;margin:0;padding:24px;line-height:1.45}'
      + '.wrap{max-width:760px;margin:0 auto}h1{margin:0 0 4px;font-size:22px}.sub{margin:0 0 14px;color:#4b5563;font-size:14px}'
      + '.grid{display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(220px,1fr))}.card{border:1.5px solid #cbd5e1;border-radius:10px;padding:12px}'
      + '.row{display:flex;justify-content:space-between;gap:8px;font-size:14px}.bar{height:10px;background:#e5e7eb;border-radius:999px;margin:8px 0;overflow:hidden}'
      + '.fill{height:100%;background:#1d4ed8}.meta{margin:4px 0 0;font-size:13px;color:#374151}.sec{margin-top:16px;padding-top:12px;border-top:1px solid #e5e7eb}'
      + '.focus{background:#eff6ff;border:1.5px solid #93c5fd;border-radius:10px;padding:12px 14px;border-top:1.5px solid #93c5fd}'
      + '.wins{background:#ecfdf5;border:1.5px solid #6ee7b7;border-radius:10px;padding:12px 14px;border-top:1.5px solid #6ee7b7}.wins ul{margin:4px 0 0;padding-left:18px;font-size:13px}'
      + 'h2{margin:0 0 6px;font-size:15px}.pill{display:inline-block;margin:2px 4px 2px 0;padding:2px 8px;border:1px solid #94a3b8;border-radius:999px;font-size:12px;font-weight:600}'
      + 'blockquote{margin:6px 0;padding:8px 12px;border-left:4px solid #1d4ed8;background:#f8fafc;font-size:13px}'
      + '.foot{margin-top:18px;padding-top:10px;border-top:1px solid #cbd5e1;font-size:12px;color:#4b5563}'
      + '@media print{body{padding:0}.card,.sec,blockquote{break-inside:avoid}}</style></head><body><div class="wrap">'
      + '<h1>My Reading Study Plan &mdash; ' + esc(who) + '</h1>'
      + '<p class="sub">' + esc(countWord(snap.sessionCount, 'session')) + ' &middot; ' + esc(snap.totalMinutesLabel) + ' active reading time &middot; ' + esc(countWord(snap.distinctDays, 'practice day')) + '</p>'
      + '<div class="grid">' + strandRows + '</div>'
      + winsHtml + focusHtml + wordsHtml + toolsHtml + cerHtml
      + '<p class="foot">Informal self-paced practice summary generated locally in your browser (zero accounts, no AI, no uploads).</p>'
      + '</div></body></html>';
  }

  function buildMyWordsFlashcardsHtml(summary, opts) {
    var sum = summary && typeof summary === 'object' ? summary : null;
    var words = sum && Array.isArray(sum.wordsToOwn) ? sum.wordsToOwn.slice(0, 16) : [];
    if (!words.length) return '';
    var o = opts && typeof opts === 'object' ? opts : {};
    var who = cleanText(o.studentName || (sum.snapshot && sum.snapshot.learner) || 'Self-Paced Reader', 60);
    var esc = function (v) {
      return String(v == null ? '' : v)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    };
    var cardsHtml = words.map(function (w) {
      var badge = w.masteredLater ? 'Mastered later' : ('Review focus (' + (w.misses || 1) + 'x)');
      return '<article class="card">'
        + '<div class="head"><h2 class="word">' + esc(w.word) + '</h2><span class="tag' + (w.masteredLater ? ' done' : '') + '">' + esc(badge) + '</span></div>'
        + '<p class="prompt"><strong>Peel the word parts:</strong> [ Prefix: _________ ] + [ Root/Base: _____________ ] + [ Suffix: _________ ]</p>'
        + '<p class="prompt"><strong>My meaning cue or sentence:</strong></p>'
        + '<div class="line"></div><div class="line"></div>'
        + '</article>';
    }).join('');
    return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
      + '<meta http-equiv="Content-Security-Policy" content="' + CERT_CSP + '">'
      + '<title>My Words to Own — Printable Study Flashcards (' + esc(who) + ')</title>'
      + '<style>body{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#111827;background:#fff;margin:0;padding:22px;line-height:1.4}'
      + '.wrap{max-width:820px;margin:0 auto}h1{margin:0 0 4px;font-size:20px}.sub{margin:0 0 14px;color:#4b5563;font-size:13px}'
      + '.grid{display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(320px,1fr))}'
      + '.card{border:2px dashed #64748b;border-radius:10px;padding:12px 14px;break-inside:avoid}'
      + '.head{display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin-bottom:8px}'
      + '.word{margin:0;font-size:20px;font-weight:800;letter-spacing:.01em}'
      + '.tag{display:inline-block;padding:2px 8px;border-radius:999px;font-size:11px;font-weight:700;background:#eff6ff;color:#1e3a8a;border:1px solid #93c5fd}'
      + '.tag.done{background:#ecfdf5;color:#065f46;border-color:#6ee7b7}'
      + '.prompt{margin:6px 0 4px;font-size:12px;color:#334155}'
      + '.line{height:22px;border-bottom:1px solid #94a3b8;margin-bottom:4px}'
      + '.foot{margin-top:16px;font-size:11px;color:#4b5563}'
      + '@media print{body{padding:0}.grid{grid-template-columns:1fr 1fr}}</style></head><body><div class="wrap">'
      + '<h1>My Words to Own &mdash; Printable Study Flashcards</h1>'
      + '<p class="sub">' + esc(who) + ' &middot; Cut along the dashed lines and practice peeling each word into prefix + root + suffix.</p>'
      + '<div class="grid">' + cardsHtml + '</div>'
      + '<p class="foot">Offline study sheet generated locally in your browser (zero accounts, no AI, no uploads).</p>'
      + '</div></body></html>';
  }

  function buildMathStudyPlanHtml(summary, opts) {
    var sum = summary && typeof summary === 'object' ? summary : summarizeSessions([]);
    var o = opts && typeof opts === 'object' ? opts : {};
    var snap = sum.snapshot || {};
    var who = cleanText(o.studentName || snap.learner || 'Self-Paced Student', 60);
    var esc = function (v) {
      return String(v == null ? '' : v)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    };
    var mp = snap.mathPlacement || sum.mathPlacement || null;
    var placeHtml = mp
      ? ('<section class="sec focus"><h2>3-Strand Math Practice-Track Check (' + esc(mp.dateLabel) + ')</h2>'
        + '<p><strong>Overall Track:</strong> ' + esc(mp.overallTrackLabel)
        + ' &middot; Rational &amp; Integers: ' + esc(mp.strands.rational.trackLabel) + ' (' + mp.strands.rational.pct + '%)'
        + ' &middot; Algebra &amp; Ratios: ' + esc(mp.strands.algebra.trackLabel) + ' (' + mp.strands.algebra.pct + '%)'
        + ' &middot; Linear, Geometry &amp; Data: ' + esc(mp.strands.geometry_data.trackLabel) + ' (' + mp.strands.geometry_data.pct + '%)</p>'
        + (mp.foundationalBridge ? '<p>Foundational bridge note: warm up with Visual Math Lessons before multi-step sets.</p>' : '')
        + '</section>')
      : '';
    var mathList = Array.isArray(sum.mathStrandList) ? sum.mathStrandList : [];
    var cardsHtml = mathList.map(function (st) {
      var pct = st.firstTryPct !== null ? Math.max(0, Math.min(100, st.firstTryPct)) : 0;
      var acc = st.firstTryPct !== null ? (st.firstTryPct + '% (' + st.firstTry + '/' + st.items + ')') : 'Not started yet';
      var deltaStr = (typeof st.trendDelta === 'number')
        ? (' &middot; Trend: ' + (st.trendDelta > 0 ? ('+' + st.trendDelta) : String(st.trendDelta)) + ' pts')
        : '';
      return '<div class="card">'
        + '<div class="row"><strong>' + esc(st.label) + '</strong><span>' + esc(acc) + '</span></div>'
        + '<div class="bar"><div class="fill" style="width:' + pct + '%"></div></div>'
        + '<p class="meta">' + esc(st.recommendation ? st.recommendation.badge : '') + ' &middot; ' + esc(countWord(st.sessions, 'session')) + deltaStr + '</p>'
        + '<p class="meta">Next step: ' + esc(st.recommendation ? st.recommendation.headline : '') + '</p>'
        + '</div>';
    }).join('');
    var focusTarget = mathList.slice().sort(function (a, b) {
      var ra = (a.recommendation && a.recommendation.tier === 'reteach') ? 0 : (a.firstTryPct !== null && a.firstTryPct < 85 ? 1 : 2);
      var rb = (b.recommendation && b.recommendation.tier === 'reteach') ? 0 : (b.firstTryPct !== null && b.firstTryPct < 85 ? 1 : 2);
      return ra !== rb ? (ra - rb) : ((a.firstTryPct || 0) - (b.firstTryPct || 0));
    })[0];
    var focusHtml = focusTarget
      ? ('<section class="sec wins"><h2>Next 15-Minute Math Focus Plan</h2>'
        + '<p><strong>Focus Strand:</strong> ' + esc(focusTarget.label) + ' &mdash; ' + esc(focusTarget.recommendation.detail) + '</p>'
        + '<p>Checklist: [ ] Review 1 worked example &nbsp; [ ] Complete 1 offline practice set &nbsp; [ ] Save CSV results and drop back into My Progress.</p>'
        + '</section>')
      : '';
    return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
      + '<meta http-equiv="Content-Security-Policy" content="' + CERT_CSP + '">'
      + '<title>My 1-Page Math Study Plan \u2014 ' + esc(who) + '</title>'
      + '<style>body{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#111827;background:#fff;margin:0;padding:24px;line-height:1.45}'
      + '.wrap{max-width:780px;margin:0 auto}h1{margin:0 0 4px;font-size:22px}.sub{margin:0 0 14px;color:#4b5563;font-size:14px}'
      + '.grid{display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(220px,1fr))}.card{border:1.5px solid #cbd5e1;border-radius:10px;padding:12px}'
      + '.row{display:flex;justify-content:space-between;gap:8px;font-size:14px}.bar{height:10px;background:#e5e7eb;border-radius:999px;margin:8px 0;overflow:hidden}'
      + '.fill{height:100%;background:#124e45}.meta{margin:4px 0 0;font-size:13px;color:#374151}.sec{margin-top:16px;padding-top:12px;border-top:1px solid #e5e7eb}'
      + '.focus{background:#eff6ff;border:1.5px solid #93c5fd;border-radius:10px;padding:12px 14px;border-top:1.5px solid #93c5fd}'
      + '.wins{background:#ecfdf5;border:1.5px solid #6ee7b7;border-radius:10px;padding:12px 14px;border-top:1.5px solid #6ee7b7}'
      + 'h2{margin:0 0 6px;font-size:15px}.foot{margin-top:18px;padding-top:10px;border-top:1px solid #cbd5e1;font-size:12px;color:#4b5563}'
      + '@media print{body{padding:0}.card,.sec{break-inside:avoid}}</style></head><body><div class="wrap">'
      + '<h1>My Math Study Plan &mdash; ' + esc(who) + '</h1>'
      + '<p class="sub">' + esc(countWord(snap.mathSessionCount || 0, 'math session')) + ' &middot; ' + esc(countWord(snap.sessionCount || 0, 'total session')) + ' &middot; ' + esc(snap.totalMinutesLabel || '0 min') + ' active study time</p>'
      + placeHtml
      + '<div class="grid">' + cardsHtml + '</div>'
      + focusHtml
      + '<p class="foot">Informal self-paced math practice summary generated locally in your browser (not a standardized test or school grade; zero accounts, no AI, no uploads).</p>'
      + '</div></body></html>';
  }

  var api = {
    VERSION: VERSION,
    STORAGE_KEY: STORAGE_KEY,
    WEEKLY_GOAL_OPTIONS: WEEKLY_GOAL_OPTIONS.slice(),
    DEFAULT_WEEKLY_GOAL_MIN: DEFAULT_WEEKLY_GOAL_MIN,
    CERT_CSP: CERT_CSP,
    STRAND_ORDER: STRAND_ORDER.slice(),
    STRAND_DEFS: STRAND_DEFS,
    TRACK_LABELS: TRACK_LABELS,
    MATH_STRAND_ORDER: MATH_STRAND_ORDER.slice(),
    MATH_STRAND_DEFS: MATH_STRAND_DEFS,
    MATH_TRACK_LABELS: MATH_TRACK_LABELS,
    MATH_DIAG_FRIENDLY: MATH_DIAG_FRIENDLY,
    parseSupportsMap: parseSupportsMap,
    classifyItemStrand: classifyItemStrand,
    classifyMathStrand: classifyMathStrand,
    analyzePlacement: analyzePlacement,
    analyzeMathPlacement: analyzeMathPlacement,
    recommendNextStep: recommendNextStep,
    recommendMathNextStep: recommendMathNextStep,
    computeWeeklyMinutes: computeWeeklyMinutes,
    detectMilestones: detectMilestones,
    buildCertificateHtml: buildCertificateHtml,
    selectAdaptivePackTargets: selectAdaptivePackTargets,
    selectAdaptiveMathPackTargets: selectAdaptiveMathPackTargets,
    collectGrowthWins: collectGrowthWins,
    buildStudyPlanHtml: buildStudyPlanHtml,
    buildMathStudyPlanHtml: buildMathStudyPlanHtml,
    buildMyWordsFlashcardsHtml: buildMyWordsFlashcardsHtml,
    buildMyMathFlashcardsHtml: buildMyMathFlashcardsHtml,
    buildNextPracticeDraft: buildNextPracticeDraft,
    buildProgressSnapshot: buildProgressSnapshot,
    parseProgressSnapshot: parseProgressSnapshot,
    parseMathPathwayFile: parseMathPathwayFile,
    parseKioskStationBundle: parseKioskStationBundle,
    SNAPSHOT_SCHEMA: SNAPSHOT_SCHEMA,
    VAULT_KEY: VAULT_KEY,
    summarizeSessions: summarizeSessions,
    weeklyPlan: weeklyPlan,
    compactSession: compactSession,
    buildPlainTextSummary: buildPlainTextSummary,
    formatMinutes: formatMinutes,
    initPage: initPage,
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root && (typeof root === 'object' || typeof root === 'function')) root.AlloPacketMyProgress = api;

  if (typeof document !== 'undefined' && typeof window !== 'undefined') {
    var booted = false;
    var boot = function () {
      if (booted) return;
      booted = true;
      var ctrl = initPage(document, window);
      if (ctrl) api._controller = ctrl;
    };
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', boot, { once: true });
    } else {
      boot();
    }
  }
})((typeof window === 'object' && window !== null) ? window
  : ((typeof globalThis === 'object' && globalThis !== null) ? globalThis
    : ((typeof self === 'object' && self !== null) ? self : null)));
