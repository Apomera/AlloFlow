// AlloFlow Guided Math Pathway — Deterministic Adaptive CRA Engine.
// Plain UMD script for browser pages (window.AlloMathPathway) and Node (module.exports).
// Zero AI, zero accounts, zero network calls, zero DOM markup strings, deterministic logic.
// Implements:
//   - Adaptive untimed placement across 17 grade-label-free math milestones (10 Core + 3 Bridge + 4 Secondary)
//   - 3-step progressive CRA scaffold fading:
//       Standard (labelMode='after') -> Guided Clue (labelMode='always') -> 30-second Visual Worked Model
//   - Anti-frustration stop-loop: flags needs_teacher with direct Math Teach Studio link after 2 cycles
//   - Standard alloflow-take-home-result (schemaVersion 3) JSON + 24-column CSV + portable JSON Backpack
(function (root) {
  'use strict';

  var SCHEMA_VERSION = 1;
  var BACKPACK_KIND = 'alloflow-math-pathway-backpack';
  var STORAGE_KEY = 'alloflow-packets-math-pathway/1';
  var MAX_MICRO_LESSON_CYCLES = 2;
  var CHECK_OBSERVATIONS = ['independent', 'with_support', 'revisit', 'not_checked'];
  var RETENTION_DAYS = [7, 14, 30];
  var SPIRAL_REVIEW_INTERVALS = [1, 4, 14];
  var DISCLAIMER = 'Informal math practice. Use these results to guide teaching. They do not establish a grade or diagnosis.';

  var returns = root && root.AlloPathwayReturns;
  if (!returns && typeof require === 'function') { try { returns = require('./packets_pathway_returns.js'); } catch (_) {} }
  if (!returns) {
    returns = {
      build: function (profile, win, opts, render) {
        var p = profile || {};
        var attempts = p.attemptHistory || [];
        return render({ through: p.returnSequence || 0, activeMs: Math.max(0, Number(p.activeSeconds) || 0) * 1000, finished: '', first: attempts[0], history: attempts, oral: [] });
      },
      hold: function () { return false; },
      markReturned: function () { return false; },
      restore: function (profile) {
        (profile.attemptHistory || []).forEach(function (row) { if (row && row.seq == null) row.seq = ++profile.returnSequence; });
        return false;
      },
    };
  }

  function getBank() {
    if (root && root.AlloMathPathwayBank) return root.AlloMathPathwayBank;
    if (typeof require === 'function') {
      try { return require('./packets_math_pathway_bank.js'); } catch (_) {}
    }
    return null;
  }

  function cleanCode(value, fallback) {
    var s = String(value == null ? '' : value).replace(/[^\w .-]+/g, ' ').replace(/\s+/g, ' ').trim();
    return s ? s.slice(0, 40) : (fallback || 'MathExplorer1');
  }

  function clampStep(step, bank) {
    var max = (bank && Array.isArray(bank.MILESTONES)) ? bank.MILESTONES.length : 17;
    return Math.max(1, Math.min(max, Math.round(Number(step) || 1)));
  }

  function isPlainObject(v) {
    return Boolean(v && typeof v === 'object' && !Array.isArray(v));
  }

  function clampNonNegInt(v, max) {
    var n = Number(v);
    if (!Number.isFinite(n) || n <= 0) return 0;
    var r = Math.round(n);
    return max != null ? Math.min(max, r) : r;
  }

  function isoNow(now) {
    var d = now instanceof Date ? now : (Number.isFinite(now) ? new Date(now) : new Date());
    var pad = function (v) { return v < 10 ? '0' + v : String(v); };
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate())
      + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
  }

  function todayKey(now) {
    return isoNow(now).slice(0, 10);
  }

  function clampRecheckDays(val) {
    var n = Math.round(Number(val));
    return (Number.isFinite(n) && n >= 1) ? Math.min(7, n) : 1;
  }

  function practiceDayOffset(ts, days) {
    var d = clampRecheckDays(days);
    var next = new Date(ts);
    next.setDate(next.getDate() + d);
    next.setHours(0, 0, 0, 0);
    return next.getTime();
  }

  function nextPracticeDay(ts) {
    return practiceDayOffset(ts, 1);
  }

  var OBSERVATION_LABELS = {
    independent: 'Independent',
    with_support: 'With a prompt',
    revisit: 'Needs another model',
    not_checked: 'Exit problem not tried',
  };

  var ACTIVITY_TITLES = {
    manip_base_ten: 'Base-Ten Blocks',
    manip_fraction_bars: 'Fraction Bars',
    manip_number_line: 'Interactive Number Line',
    manip_balance_scale: 'Balance-Scale Equations',
    manip_clock: 'Interactive Clock & Elapsed Time',
    manip_area_model: 'Area Model & Multiplication Arrays',
  };

  function humanActivityTitle(activity) {
    var act = String(activity || '').trim();
    if (Object.prototype.hasOwnProperty.call(ACTIVITY_TITLES, act)) return ACTIVITY_TITLES[act];
    var manips = (root && root.AlloPacketManipulatives) || null;
    if (manips && manips.ADAPTERS && manips.ADAPTERS[act] && manips.ADAPTERS[act].title) {
      return String(manips.ADAPTERS[act].title);
    }
    if (!act) return 'Interactive Math Practice';
    return act.replace(/^manip_/, '').replace(/_/g, ' ').replace(/\b[a-z]/g, function (c) { return c.toUpperCase(); });
  }

  var MISCONCEPTION_CATALOG = {
    unregrouped_place_value: {
      code: 'unregrouped_place_value',
      label: 'Unregrouped place value',
      guidedClue: 'Bundle 10 ones into 1 ten (or 10 tens into 1 hundred) so every column has fewer than 10 blocks.',
      teacherNote: 'Learner left 10 or more blocks in a column without trading 10-for-1 into standard place-value form.',
    },
    zero_placeholder_omission: {
      code: 'zero_placeholder_omission',
      label: 'Zero placeholder omission',
      guidedClue: 'Check for an empty column with 0 blocks—the 0 holds that place open so digits keep their true value.',
      teacherNote: 'Learner omitted or shifted across a zero placeholder (for example, 24 or 240 for 204). Reinforce expanded form.',
    },
    regrouping_off_by_ten: {
      code: 'regrouping_off_by_ten',
      label: 'Regrouping off by ten',
      guidedClue: 'After trading or breaking 1 ten (or 1 hundred), recount the adjacent column to verify the traded rod.',
      teacherNote: 'Response is off by 10 or 100, pointing to a missed carry or borrow adjustment in the neighboring column.',
    },
    direction_sign_reversal: {
      code: 'direction_sign_reversal',
      label: 'Direction or sign reversal',
      guidedClue: 'Check the sign of the change: adding moves right (+) and subtracting moves left (−) on the number line.',
      teacherNote: 'Learner jumped in the opposite direction. Reinforce directional meaning of + (right) and − (left).',
    },
    off_by_one_tick: {
      code: 'off_by_one_tick',
      label: 'Off-by-one interval count',
      guidedClue: 'Count each jump arc between marks starting after your launch point—do not count the starting dot as jump 1.',
      teacherNote: 'Learner landed one interval short or past the target. Model counting jump intervals rather than the starting mark.',
    },
    zero_crossing_slip: {
      code: 'zero_crossing_slip',
      label: 'Zero-crossing slip',
      guidedClue: 'Split the jump at 0: hop to 0 first, then hop the remaining distance across 0.',
      teacherNote: 'Learner lost track of distance or sign when crossing 0. Practice decomposing signed jumps through 0.',
    },
    tens_as_ones_partial: {
      code: 'tens_as_ones_partial',
      label: 'Tens digit treated as ones',
      guidedClue: 'The tens digit represents tens, not ones—keep the place-value zero when multiplying partial products.',
      teacherNote: 'Learner dropped a place-value zero in a partial-product box. Highlight expanded tens values before multiplying.',
    },
    added_instead_of_multiplied: {
      code: 'added_instead_of_multiplied',
      label: 'Added instead of multiplied',
      guidedClue: 'Each rectangle shows equal rows times columns—multiply the side lengths instead of adding them.',
      teacherNote: 'Learner added dimensions instead of multiplying. Reconnect area models to equal groups and arrays.',
    },
    row_col_swap: {
      code: 'row_col_swap',
      label: 'Rows and columns swapped',
      guidedClue: 'Check which number names the rows (going down) and which names the columns (going across).',
      teacherNote: 'Learner reversed rows and columns. Acknowledge the commutative total, then clarify row-by-column orientation.',
    },
    denominator_size_misconception: {
      code: 'denominator_size_misconception',
      label: 'Denominator size misconception',
      guidedClue: 'A larger denominator cuts the whole bar into more, smaller pieces—compare total shaded length, not just the bottom number.',
      teacherNote: 'Whole-number bias on denominators (treating a larger denominator as a larger piece). Compare equal-length fraction bars.',
    },
    straight_across_denom_add: {
      code: 'straight_across_denom_add',
      label: 'Added denominators straight across',
      guidedClue: 'Keep the piece size consistent—rewrite both fractions with a shared denominator instead of adding the bottom numbers.',
      teacherNote: 'Learner added numerators and denominators straight across (e.g., 1/2 + 1/4 = 2/6). Model common bar partitions first.',
    },
    unscaled_forbidden_denom: {
      code: 'unscaled_forbidden_denom',
      label: 'Unscaled base denominator',
      guidedClue: 'Pick a new denominator bar and multiply both numerator and denominator by the same factor to build an equivalent fraction.',
      teacherNote: 'Learner shaded the unscaled base denominator instead of partitioning into a scaled equivalent bar.',
    },
    hour_hand_lookahead: {
      code: 'hour_hand_lookahead',
      label: 'Hour hand lookahead',
      guidedClue: 'When the minute hand is past :30, the short hour hand nears the next number—read the hour it has already passed.',
      teacherNote: 'Learner read the upcoming hour numeral because the hour hand sits near it after :30. Trace the hour space.',
    },
    base100_minute_rollover: {
      code: 'base100_minute_rollover',
      label: 'Base-100 minute rollover',
      guidedClue: 'An hour has 60 minutes, not 100—hop to the next :00 hour first, then add the leftover minutes.',
      teacherNote: 'Learner regrouped elapsed minutes using base-100 instead of base-60. Model bridging across the :00 hour boundary.',
    },
    hand_swap: {
      code: 'hand_swap',
      label: 'Hour and minute hands swapped',
      guidedClue: 'The short hand shows the hour and the long hand counts minutes by 5s—check which hand points where.',
      teacherNote: 'Learner confused the hour and minute hands. Contrast hand lengths and trace the short hour hand first.',
    },
    inverse_op_sign_error: {
      code: 'inverse_op_sign_error',
      label: 'Inverse operation sign error',
      guidedClue: 'Use the opposite operation to undo the constant on both pans (subtract to undo +, add to undo −).',
      teacherNote: 'Learner applied the same operation sign instead of the inverse operation when isolating the variable term.',
    },
    forgot_final_division: {
      code: 'forgot_final_division',
      label: 'Forgot final division step',
      guidedClue: 'You found the value of all x-boxes together—divide both pans equally by the coefficient of x to find one x.',
      teacherNote: 'Learner isolated ax correctly but stopped before dividing both sides by the coefficient a.',
    },
    digit_place_swap: {
      code: 'digit_place_swap',
      label: 'Tens and ones digits swapped',
      guidedClue: 'Read the tens digit first (left column) and the ones digit second (right column)—34 is 3 tens and 4 ones, not 4 tens and 3 ones.',
      teacherNote: 'Learner transposed the tens and ones digits (e.g., built 43 for 34). Contrast place-value columns with expanded form.',
    },
    additive_ratio_scaling: {
      code: 'additive_ratio_scaling',
      label: 'Additive ratio or fraction scaling',
      guidedClue: 'Scale both numbers by multiplying or dividing by the same factor—adding the same amount to top and bottom changes the value.',
      teacherNote: 'Learner added the same constant to numerator and denominator (or both ratio terms) instead of multiplying both by a common scale factor.',
    },
    clock_numeral_as_minute: {
      code: 'clock_numeral_as_minute',
      label: 'Clock numeral read as minutes',
      guidedClue: 'Each big number on the clock face counts 5 minutes (1 = :05, 2 = :10, 3 = :15)—skip-count by 5s around the dial.',
      teacherNote: 'Learner read the clock numeral directly as minutes (e.g., 3:03 instead of 3:15). Practice counting by 5s around the dial.',
    },
    clock_ampm_reversal: {
      code: 'clock_ampm_reversal',
      label: 'AM and PM period reversal',
      guidedClue: 'Check whether the clock crossed 12:00—crossing 12:00 noon switches AM to PM, and crossing 12:00 midnight switches PM to AM.',
      teacherNote: 'Learner matched the hand positions accurately but chose the opposite AM/PM period across a 12:00 boundary.',
    },
    unit_rate_operation_reversal: {
      code: 'unit_rate_operation_reversal',
      label: 'Multiplied instead of dividing for unit rate',
      guidedClue: 'To find the rate for 1 unit, share the total equally by dividing by the number of groups—do not multiply the total by the count.',
      teacherNote: 'Learner multiplied total by group count (or subtracted) instead of dividing to find the unit rate for 1.',
    },
    slope_run_over_rise: {
      code: 'slope_run_over_rise',
      label: 'Inverted slope (run over rise) or subtracted',
      guidedClue: 'Slope measures vertical rise divided by horizontal run (rise ÷ run)—keep rise on top and divide rather than flipping or subtracting.',
      teacherNote: 'Learner inverted slope as run ÷ rise or subtracted rise − run instead of computing rise ÷ run.',
    },
    perimeter_single_side_error: {
      code: 'perimeter_single_side_error',
      label: 'Subtracted only one side in perimeter equation',
      guidedClue: 'A rectangle has two opposite sides of each width—subtract both widths (2w) from the perimeter before dividing by 2.',
      teacherNote: 'Learner subtracted only a single width instead of 2w when solving a rectangle perimeter equation 2x + 2w = P.',
    },
  };

  function makeMisconception(code) {
    var entry = Object.prototype.hasOwnProperty.call(MISCONCEPTION_CATALOG, code) ? MISCONCEPTION_CATALOG[code] : null;
    if (!entry) return null;
    return {
      code: entry.code,
      label: entry.label,
      guidedClue: entry.guidedClue,
      teacherNote: entry.teacherNote,
    };
  }

  function parseMathNum(raw) {
    var s = String(raw == null ? '' : raw).replace(/[\u2212\u2013\u2014]/g, '-').trim();
    if (!s) return NaN;
    var mixed = /^(-?)(\d+)\s+(\d+)\s*\/\s*(\d+)$/.exec(s);
    if (mixed && Number(mixed[4]) !== 0) {
      var mag = Number(mixed[2]) + (Number(mixed[3]) / Number(mixed[4]));
      return mixed[1] === '-' ? -mag : mag;
    }
    var frac = /^(-?\d+)\s*\/\s*(\d+)$/.exec(s);
    if (frac && Number(frac[2]) !== 0) return Number(frac[1]) / Number(frac[2]);
    var num = Number(s);
    return Number.isFinite(num) ? num : NaN;
  }

  function diagnoseMathResponse(item, responseText, supports) {
    if (!item || typeof item !== 'object') return null;
    var act = String(item.activity || '').trim();
    var raw = String(responseText == null ? '' : responseText).trim();
    var supList = Array.isArray(supports) ? supports : [];
    var hasSup = function (tag) { return supList.indexOf(tag) >= 0; };

    if (act === 'manip_base_ten') {
      var targetVal = Number(item.targetValue != null ? item.targetValue : item.target);
      var targetH = Number.isFinite(targetVal) ? Math.floor(targetVal / 100) : 0;
      var targetT = Number.isFinite(targetVal) ? Math.floor((targetVal % 100) / 10) : 0;
      var targetO = Number.isFinite(targetVal) ? (targetVal % 10) : 0;
      var val = NaN, h = NaN, t = NaN, o = NaN, hasHTO = false;
      var mFull = /^\s*(-?\d+)\s*\(\s*(\d+)\s*H\s+(\d+)\s*T\s+(\d+)\s*O\s*\)/i.exec(raw);
      if (mFull) {
        val = Number(mFull[1]); h = Number(mFull[2]); t = Number(mFull[3]); o = Number(mFull[4]); hasHTO = true;
      } else {
        var mHto = /(\d+)\s*H\s+(\d+)\s*T\s+(\d+)\s*O/i.exec(raw);
        if (mHto) {
          h = Number(mHto[1]); t = Number(mHto[2]); o = Number(mHto[3]); val = h * 100 + t * 10 + o; hasHTO = true;
        } else {
          var mNum = /(-?\d+)/.exec(raw);
          if (mNum) val = Number(mNum[1]);
        }
      }
      var startObj = item.start && typeof item.start === 'object' ? item.start : null;
      var concatUnregrouped = false;
      if (startObj && Number.isFinite(val)) {
        var sH = Number(startObj.hundreds) || 0, sT = Number(startObj.tens) || 0, sO = Number(startObj.ones) || 0;
        if (sO >= 10 && String(val) === (sH > 0 ? String(sH) : '') + String(sT) + String(sO)) concatUnregrouped = true;
        if (sT >= 10 && String(val) === (sH > 0 ? String(sH) : '') + String(sT) + String(sO)) concatUnregrouped = true;
      }
      if (hasSup('diag_regroup_trade') || (hasHTO && (o >= 10 || t >= 10)) || concatUnregrouped) {
        return makeMisconception('unregrouped_place_value');
      }
      if (hasSup('diag_zero_placeholder')
          || (targetH > 0 && targetT === 0 && ((hasHTO && h === 0 && t === targetH && o === targetO) || (hasHTO && h === targetH && t === targetO && o === 0) || (Number.isFinite(val) && (val === targetH * 10 + targetO || val === targetH * 100 + targetO * 10))))
          || (targetH > 0 && targetO === 0 && targetT > 0 && Number.isFinite(val) && val === targetH * 10 + targetT)) {
        return makeMisconception('zero_placeholder_omission');
      }
      if (hasSup('diag_digit_swap')
          || (targetVal < 100 && targetH === 0 && targetT !== targetO && ((hasHTO && h === 0 && t === targetO && o === targetT) || (!hasHTO && Number.isFinite(val) && val === targetO * 10 + targetT)))) {
        return makeMisconception('digit_place_swap');
      }
      if (Number.isFinite(val) && Number.isFinite(targetVal) && val !== targetVal && (Math.abs(val - targetVal) === 10 || Math.abs(val - targetVal) === 100)) {
        return makeMisconception('regrouping_off_by_ten');
      }
      return null;
    }

    if (act === 'manip_number_line') {
      var numVal = parseMathNum(raw);
      var startVal = Number(item.start);
      var targetNl = item.targetValue != null ? Number(item.targetValue) : parseMathNum(item.target);
      var stepSize = Number(item.step) || (Number(item.denom) > 1 ? 1 / Number(item.denom) : 1);
      if (Number.isFinite(numVal) && Number.isFinite(targetNl) && Math.abs(numVal - targetNl) < 0.005) return null;
      var crossesZero = Number.isFinite(startVal) && Number.isFinite(targetNl) && (startVal * targetNl < 0);
      var flippedTargetSign = crossesZero && Number.isFinite(numVal) && Math.abs(numVal + targetNl) < 0.015;
      var exactOppJump = Number.isFinite(startVal) && Number.isFinite(targetNl) && Number.isFinite(numVal)
        && Math.abs(targetNl - startVal) > 0.005
        && Math.abs((numVal - startVal) + (targetNl - startVal)) < 0.015;
      var movedOpposite = Number.isFinite(startVal) && Number.isFinite(targetNl) && Number.isFinite(numVal)
        && ((numVal - startVal) * (targetNl - startVal) < 0);
      if (hasSup('diag_wrong_direction') || exactOppJump || (movedOpposite && !flippedTargetSign)) {
        return makeMisconception('direction_sign_reversal');
      }
      var stayedAtStart = Number.isFinite(startVal) && Number.isFinite(numVal) && Number.isFinite(targetNl)
        && Math.abs(numVal - startVal) < 0.005 && Math.abs(targetNl - startVal) > 0.005;
      if (stayedAtStart && (crossesZero || Number(item.min) < 0)) {
        return makeMisconception(crossesZero ? 'zero_crossing_slip' : 'direction_sign_reversal');
      }
      if (crossesZero && Number.isFinite(numVal) && (
        flippedTargetSign
        || Math.abs(numVal) < 0.005
        || (numVal !== 0 && ((numVal > 0 && startVal > 0) || (numVal < 0 && startVal < 0)) && ((numVal - startVal) * (targetNl - startVal) > 0))
      )) {
        return makeMisconception('zero_crossing_slip');
      }
      if (hasSup('diag_tick_count') || (Number.isFinite(numVal) && Number.isFinite(targetNl) && Math.abs(Math.abs(numVal - targetNl) - stepSize) < 0.015)) {
        return makeMisconception('off_by_one_tick');
      }
      return null;
    }

    if (act === 'manip_area_model') {
      var task = String(item.task || 'array');
      if (task === 'partial2x2') {
        var fA2 = Number(item.factorA) || 0, fB2 = Number(item.factorB) || 0;
        var aT2 = Math.floor(fA2 / 10) * 10, aO2 = fA2 % 10;
        var bT2 = Math.floor(fB2 / 10) * 10, bO2 = fB2 % 10;
        var m2 = /^\s*(-?\d+)\s*\+\s*(-?\d+)\s*\+\s*(-?\d+)\s*\+\s*(-?\d+)\s*=\s*(-?\d+)\s*$/.exec(raw);
        var v0 = m2 ? Number(m2[1]) : NaN, v1 = m2 ? Number(m2[2]) : NaN, v2 = m2 ? Number(m2[3]) : NaN, v3 = m2 ? Number(m2[4]) : NaN, v4 = m2 ? Number(m2[5]) : parseMathNum(raw);
        if (hasSup('diag_tens_zero')
            || (m2 && (v0 === (aT2 / 10) * (bT2 / 10) || v0 === (aT2 / 10) * bT2 || v0 === aT2 * (bT2 / 10) || v1 === (aT2 / 10) * bO2 || v2 === aO2 * (bT2 / 10)))) {
          return makeMisconception('tens_as_ones_partial');
        }
        if (hasSup('diag_add_not_mul')
            || (m2 && (v0 === aT2 + bT2 || v1 === aT2 + bO2 || v2 === aO2 + bT2 || v3 === aO2 + bO2))
            || (Number.isFinite(v4) && fA2 > 0 && fB2 > 0 && v4 === fA2 + fB2)) {
          return makeMisconception('added_instead_of_multiplied');
        }
        if (m2 && v1 === aO2 * bT2 && v2 === aT2 * bO2 && v1 !== v2) {
          return makeMisconception('row_col_swap');
        }
        return null;
      }
      if (task === 'partial') {
        var fA1 = Number(item.factorA) || 0, fB1 = Number(item.factorB) || 0;
        var aT1 = Math.floor(fA1 / 10) * 10, aO1 = fA1 % 10;
        var m1 = /^\s*(-?\d+)\s*\+\s*(-?\d+)\s*=\s*(-?\d+)\s*$/.exec(raw);
        var gT = m1 ? Number(m1[1]) : NaN, gO = m1 ? Number(m1[2]) : NaN, gS = m1 ? Number(m1[3]) : parseMathNum(raw);
        if (hasSup('diag_tens_zero')
            || (Number.isFinite(gT) && aT1 >= 10 && gT === (aT1 / 10) * fB1)
            || (!m1 && Number.isFinite(gS) && aT1 >= 10 && gS === (aT1 / 10) * fB1 + aO1 * fB1)) {
          return makeMisconception('tens_as_ones_partial');
        }
        if (hasSup('diag_add_not_mul')
            || (Number.isFinite(gT) && gT === aT1 + fB1)
            || (Number.isFinite(gO) && gO === aO1 + fB1)
            || (Number.isFinite(gS) && fA1 > 0 && fB1 > 0 && gS === fA1 + fB1)) {
          return makeMisconception('added_instead_of_multiplied');
        }
        return null;
      }
      // Array mode
      var tR = Number(item.targetRows || item.factorA), tC = Number(item.targetCols || item.factorB);
      var mArr = /^\s*(\d+)\s*[x\u00d7]\s*(\d+)(?:\s*=\s*(\d+))?\s*$/i.exec(raw);
      var arrR = mArr ? Number(mArr[1]) : NaN;
      var arrC = mArr ? Number(mArr[2]) : NaN;
      var arrP = mArr ? (mArr[3] != null ? Number(mArr[3]) : arrR * arrC) : parseMathNum(raw);
      if (hasSup('diag_tens_zero')) return makeMisconception('tens_as_ones_partial');
      if (hasSup('diag_add_not_mul')
          || (Number.isFinite(tR) && Number.isFinite(tC) && Number.isFinite(arrP) && arrP === tR + tC && arrP !== tR * tC)) {
        return makeMisconception('added_instead_of_multiplied');
      }
      if (Number.isFinite(arrR) && Number.isFinite(arrC) && Number.isFinite(tR) && Number.isFinite(tC) && tR !== tC && arrR === tC && arrC === tR) {
        return makeMisconception('row_col_swap');
      }
      return null;
    }

    if (act === 'manip_fraction_bars') {
      var fTask = String(item.task || 'build');
      var refs = Array.isArray(item.referenceBars) ? item.referenceBars : [];
      var mFrac = /^\s*(\d+)\s*\/\s*(\d+)\s*$/.exec(raw);
      var fNum = mFrac ? Number(mFrac[1]) : NaN;
      var fDen = mFrac ? Number(mFrac[2]) : NaN;
      if (item.forbidDenom && mFrac && fDen === Number(item.forbidDenom)) {
        return makeMisconception('unscaled_forbidden_denom');
      }
      if (hasSup('diag_added_denoms')
          || (fTask === 'add' && mFrac && refs.length >= 2 && fDen === (Number(refs[0].den) + Number(refs[1].den)) && fNum === (Number(refs[0].num) + Number(refs[1].num)))) {
        return makeMisconception('straight_across_denom_add');
      }
      var baseRefNum = (refs.length === 1 && Number(refs[0].den) > 0 && Number(refs[0].num) > 0) ? Number(refs[0].num) : Number(item.targetNum);
      var baseRefDen = (refs.length === 1 && Number(refs[0].den) > 0 && Number(refs[0].num) > 0) ? Number(refs[0].den) : Number(item.targetDen);
      var isAdditiveScaling = mFrac && fNum > 0 && fDen > 0 && (
        (baseRefDen > 0 && fDen !== baseRefDen && (fNum - baseRefNum) === (fDen - baseRefDen) && (fNum * baseRefDen !== baseRefNum * fDen))
        || (Number(item.targetDen) > 0 && fDen !== Number(item.targetDen) && (fNum - Number(item.targetNum)) === (fDen - Number(item.targetDen)) && (fNum * Number(item.targetDen) !== Number(item.targetNum) * fDen))
      );
      if (hasSup('diag_additive_equiv') || isAdditiveScaling) {
        return makeMisconception('additive_ratio_scaling');
      }
      if (hasSup('diag_whole_num_bias')) {
        return makeMisconception('denominator_size_misconception');
      }
      if (fTask === 'compare' && refs.length >= 2) {
        var r0 = refs[0], r1 = refs[1];
        var v0 = Number(r0.den) > 0 ? Number(r0.num) / Number(r0.den) : 0;
        var v1 = Number(r1.den) > 0 ? Number(r1.num) / Number(r1.den) : 0;
        if ((raw === '>' && v0 <= v1 && Number(r0.den) > Number(r1.den)) || (raw === '<' && v0 >= v1 && Number(r1.den) > Number(r0.den))) {
          return makeMisconception('denominator_size_misconception');
        }
      }
      if (mFrac && Number(item.targetNum) > 0 && Number(item.targetDen) > 0 && fNum === Number(item.targetNum) && fDen !== Number(item.targetDen) && (fNum * Number(item.targetDen) !== Number(item.targetNum) * fDen)) {
        return makeMisconception('denominator_size_misconception');
      }
      return null;
    }

    if (act === 'manip_clock') {
      var targetMin = Number(item.targetMin);
      var startMin = Number(item.startMin);
      var tH = Number.isFinite(targetMin) ? Math.floor((((targetMin % 720) + 720) % 720) / 60) : NaN;
      var tM = Number.isFinite(targetMin) ? (((targetMin % 60) + 60) % 60) : NaN;
      var mClk = /^\s*(\d{1,2})\s*:\s*(\d{1,2})/.exec(raw);
      var cH = mClk ? (Number(mClk[1]) % 12) : NaN;
      var cM = mClk ? Number(mClk[2]) : NaN;
      if (mClk && cM >= 60) {
        return makeMisconception('base100_minute_rollover');
      }
      if (mClk && item.task === 'elapsed' && Number.isFinite(startMin) && Number.isFinite(targetMin) && Math.floor(targetMin / 60) !== Math.floor(startMin / 60)) {
        var cTot = cH * 60 + cM;
        var tTot = tH * 60 + tM;
        var dFwd = ((cTot - tTot) % 720 + 720) % 720;
        var dBack = ((tTot - cTot) % 720 + 720) % 720;
        if (dFwd === 40 || dBack === 40) {
          return makeMisconception('base100_minute_rollover');
        }
      }
      if (hasSup('diag_clock_ampm')) {
        return makeMisconception('clock_ampm_reversal');
      }
      if (item.useAmPm && mClk && Number.isFinite(targetMin) && cH === tH && cM === tM) {
        var ampmM = /\b(AM|PM)\b/i.exec(raw);
        var wantAp = (((targetMin % 1440) + 1440) % 1440) >= 720 ? 'PM' : 'AM';
        if (ampmM && ampmM[1].toUpperCase() !== wantAp) {
          return makeMisconception('clock_ampm_reversal');
        }
      }
      if (hasSup('diag_clock_numeral_min')
          || (mClk && cM < 60 && Number.isFinite(tM) && cM !== tM
            && ((tM > 0 && tM <= 12 && cM === (tM * 5) % 60) || (cM > 0 && cM <= 12 && tM === (cM * 5) % 60)))) {
        return makeMisconception('clock_numeral_as_minute');
      }
      if (hasSup('diag_clock_drift') || (mClk && Number.isFinite(tH) && cM === tM && cH === ((tH + 1) % 12) && tM >= 30)) {
        return makeMisconception('hour_hand_lookahead');
      }
      if (hasSup('diag_clock_hand_swap')
          || (mClk && cM < 60 && Number.isFinite(tH) && tM % 5 === 0 && cM % 5 === 0 && ((tM / 5) % 12) === cH && tH === ((cM / 5) % 12) && cH !== tH)) {
        return makeMisconception('hand_swap');
      }
      return null;
    }

    if (act === 'manip_balance_scale') {
      var cleanedBal = raw.replace(/^\s*[a-z]\s*=\s*/i, '');
      var guessed = parseMathNum(cleanedBal);
      var aBal = Number(item.a) || 1;
      var bBal = Number(item.b) || 0;
      var cBal = Number(item.c) || 0;
      var targetX = Number.isFinite(Number(item.targetX)) ? Number(item.targetX) : (cBal - bBal) / aBal;
      if (Number.isFinite(guessed) && Math.abs(guessed - targetX) < 0.005) return null;
      var idStepM = /^mp-s(\d+)-/.exec(String(item.id || ''));
      var balStep = idStepM ? Number(idStepM[1]) : 0;
      var balPromptLc = String(item.prompt || '').toLowerCase();
      var isSlopeBal = (balStep === 15 && bBal === 0) || /\bslope\b|\brise\b.*\brun\b/.test(balPromptLc);
      var isUnitRateBal = (balStep === 14 && bBal === 0) || /\bunit rate\b|\bper\s+1\b|\bfor\s+1\b|\bfind\s+1\b/.test(balPromptLc);
      var isPerimeterBal = (balStep === 16 && aBal === 2 && bBal > 0) || /\bperimeter\b/.test(balPromptLc);
      if (hasSup('diag_forgot_divide')) {
        return makeMisconception('forgot_final_division');
      }
      if (hasSup('diag_inverse_sign')) {
        return makeMisconception('inverse_op_sign_error');
      }
      if (hasSup('diag_slope_inverted_run_rise')
          || (isSlopeBal && Number.isFinite(guessed) && ((cBal !== 0 && Math.abs(guessed - (aBal / cBal)) < 0.015) || Math.abs(guessed - (cBal - aBal)) < 0.015))) {
        return makeMisconception('slope_run_over_rise');
      }
      if (isUnitRateBal && Number.isFinite(guessed) && (Math.abs(guessed - (cBal * aBal)) < 0.015 || Math.abs(guessed - (cBal - aBal)) < 0.015)) {
        return makeMisconception('unit_rate_operation_reversal');
      }
      if (isPerimeterBal && aBal === 2 && bBal > 0 && bBal % 2 === 0 && Number.isFinite(guessed)
          && (Math.abs(guessed - ((cBal - (bBal / 2)) / aBal)) < 0.015 || Math.abs(guessed - (cBal - (bBal / 2))) < 0.015)) {
        return makeMisconception('perimeter_single_side_error');
      }
      if (aBal > 1 && Number.isFinite(guessed) && Math.abs(guessed - (cBal - bBal)) < 0.015) {
        return makeMisconception('forgot_final_division');
      }
      if (bBal !== 0 && Number.isFinite(guessed) && (Math.abs(guessed - ((cBal + bBal) / aBal)) < 0.015 || (aBal > 1 && Math.abs(guessed - (cBal + bBal)) < 0.015))) {
        return makeMisconception('inverse_op_sign_error');
      }
      return null;
    }

    return null;
  }

  function retentionKeyFor(step, strand) {
    return 'step' + step + ':' + (strand || 'number_place_value');
  }

  function cleanText(val, maxLen) {
    return String(val == null ? '' : val).replace(/\s+/g, ' ').trim().slice(0, maxLen || 160);
  }

  function createProfile(options) {
    var opts = options || {};
    var bank = getBank();
    var milestones = {};
    var strands = {};
    var allMs = (bank && Array.isArray(bank.MILESTONES)) ? bank.MILESTONES : [];
    var startStep = clampStep(opts.startStep || 1, bank);
    allMs.forEach(function (m) {
      milestones[m.step] = {
        step: m.step,
        completedIds: [],
        independentIds: [],
        attempted: 0,
        firstTryRight: 0,
        guidedRight: 0,
        lessonRight: 0,
        unlocked: m.step <= startStep || (Array.isArray(m.prereqs) && m.prereqs.length === 0),
        mastered: false,
        badgeEarnedAt: null,
        reviewIntervalDays: 0,
        nextReviewAt: null,
        spiralMisses: 0,
        silentDecay: false,
      };
    });
    if (bank && Array.isArray(bank.STRANDS)) {
      bank.STRANDS.forEach(function (st) {
        strands[st.id] = { id: st.id, attempted: 0, mastered: 0, guided: 0, microLesson: 0 };
      });
    }
    return {
      kind: BACKPACK_KIND,
      schemaVersion: SCHEMA_VERSION,
      domain: 'math',
      learnerCode: cleanCode(opts.learnerCode, 'MathExplorer1'),
      currentStep: startStep,
      homeLanguage: typeof opts.homeLanguage === 'string' && opts.homeLanguage ? opts.homeLanguage.slice(0, 12) : 'en',
      untimedMode: Boolean(opts.untimedMode),
      naturalVoice: Boolean(opts.naturalVoice),
      calmPace: Boolean(opts.calmPace),
      autoRead: Boolean(opts.autoRead),
      weeklyGoalMin: Math.max(15, Math.min(120, Number(opts.weeklyGoalMin) || 45)),
      activeSeconds: 0,
      activeMinutes: 0,
      weeklyLog: {},
      milestones: milestones,
      strands: strands,
      skillCycles: {},
      skillRetention: {},
      needsTeacherQueue: [],
      teacherChecks: [],
      completedItemIds: [],
      attemptHistory: [],
      returnSequence: 0,
      resultWindow: newWindow(0, 0),
      fluencySprints: [],
      capstones: {},
      placement: null,
      updatedAt: isoNow(),
    };
  }

  function localBalanceChoicesList(items, salt) {
    var bank = getBank();
    if (bank && typeof bank.balanceChoicesList === 'function') {
      return bank.balanceChoicesList(items, salt);
    }
    var list = Array.isArray(items) ? items : [];
    var counts = [0, 0, 0, 0];
    var tag = String(salt || 'bal');
    var hashStr = function (txt) {
      var h = 2166136261;
      var s = String(txt || '');
      for (var i = 0; i < s.length; i++) {
        h ^= s.charCodeAt(i);
        h = Math.imul(h, 16777619);
      }
      return h >>> 0;
    };
    return list.map(function (item, idx) {
      if (!item || !Array.isArray(item.choices) || item.choices.length < 2) {
        return item ? Object.assign({}, item) : item;
      }
      var orig = item.choices.slice();
      var ans = String(item.answer == null ? '' : item.answer);
      var ansIdx = orig.indexOf(ans);
      if (ansIdx < 0) return Object.assign({}, item, { choices: orig });
      var n = orig.length;
      while (counts.length < n) counts.push(0);
      var minC = Infinity;
      for (var c = 0; c < n; c++) if (counts[c] < minC) minC = counts[c];
      var cands = [];
      for (var c2 = 0; c2 < n; c2++) if (counts[c2] === minC) cands.push(c2);
      var slot = cands[hashStr(tag + ':' + String(item.id || idx) + ':' + idx) % cands.length];
      counts[slot] += 1;
      var dist = orig.filter(function (_, i) { return i !== ansIdx; });
      var rot = hashStr(tag + ':' + String(item.id || idx) + ':r') % Math.max(1, dist.length);
      var rotDist = dist.slice(rot).concat(dist.slice(0, rot));
      var next = [];
      var dp = 0;
      for (var p = 0; p < n; p++) next.push(p === slot ? ans : rotDist[dp++]);
      return Object.assign({}, item, { choices: next });
    });
  }

  function startPlacement(options) {
    var bank = getBank();
    var rawItems = (bank && Array.isArray(bank.PLACEMENT_ITEMS)) ? bank.PLACEMENT_ITEMS : [];
    var items = localBalanceChoicesList(rawItems, 'math-placement');
    var opts = (options && typeof options === 'object') ? options : {};
    var rawBand = String(opts.band || '').trim().toLowerCase();
    var band = (rawBand === 'k2' || rawBand === 'g35' || rawBand === 'g612') ? rawBand : '';
    var idxForStep = function (target, fallback) {
      for (var ii = 0; ii < items.length; ii++) {
        if (items[ii] && items[ii].targetStep === target) return ii;
      }
      return Math.min(fallback, Math.max(0, items.length - 1));
    };
    var startIdx = 0;
    if (band === 'g35') startIdx = idxForStep(6, 3);
    else if (band === 'g612') startIdx = idxForStep(11, 8);
    return {
      items: items,
      idx: startIdx,
      startIdx: startIdx,
      band: band || 'k2',
      probedDown: false,
      answers: [],
      consecutiveMisses: 0,
      earlyStopped: false,
      forgivenSlips: 0,
      reviewSteps: [],
      done: items.length === 0,
      recommendedStep: 1,
      reason: '',
    };
  }

  function computePlacementRecommendation(answers, bank) {
    var rawList = Array.isArray(answers) ? answers : [];
    var maxStep = (bank && Array.isArray(bank.MILESTONES)) ? bank.MILESTONES.length : 17;
    if (!rawList.length) return { step: 1, forgivenSlips: 0, reviewSteps: [], reason: 'Starting at Step 1 to build a calm foundation.' };
    var list = rawList.slice().sort(function (a, b) {
      return (Number(a && a.targetStep) || 0) - (Number(b && b.targetStep) || 0);
    });

    // Forgive at most ONE isolated careless slip when confirmed by 2 consecutive correct higher-step answers
    // (or a single isolated miss followed by 2+ higher-step correct answers overall), tagging it for spiral review.
    var forgiven = Object.create(null);
    var forgivenCount = 0;
    var reviewSteps = [];
    for (var i = 0; i < list.length; i++) {
      if (forgivenCount >= 1) break;
      if (!list[i].correct && (i === 0 || list[i - 1].correct)) {
        var twoNextRight = (i + 2 < list.length && list[i + 1].correct && list[i + 2].correct);
        var higherRight = 0;
        var higherMiss = 0;
        for (var h = i + 1; h < list.length; h++) {
          if (list[h].correct) higherRight += 1;
          else higherMiss += 1;
        }
        var isolatedEarlySlip = (higherRight >= 2 && higherMiss === 0 && (i + 1 < list.length && list[i + 1].correct));
        if (forgivenCount < 1 && (twoNextRight || isolatedEarlySlip)) {
          forgiven[i] = true;
          forgivenCount += 1;
          var rStep = clampStep(Number(list[i].targetStep) || 1, bank);
          if (reviewSteps.indexOf(rStep) < 0) reviewSteps.push(rStep);
        }
      }
    }

    var firstMissIdx = -1;
    var totalRight = 0;
    var highestRightStep = 0;
    for (var j = 0; j < list.length; j++) {
      if (list[j].correct) {
        totalRight += 1;
        if (list[j].targetStep > highestRightStep) highestRightStep = list[j].targetStep;
      } else if (!forgiven[j] && firstMissIdx < 0) {
        firstMissIdx = j;
      }
    }

    if (totalRight === 0) {
      return {
        step: 1,
        forgivenSlips: 0,
        reviewSteps: [],
        reason: 'Stopped early after two foundational misses — starting calmly at Step 1 (Make-10 & Early Number Jumps).',
      };
    }

    if (firstMissIdx < 0) {
      var topRec = Math.min(maxStep, highestRightStep + 1);
      return {
        step: topRec,
        forgivenSlips: forgivenCount,
        reviewSteps: reviewSteps,
        reason: forgivenCount > 0
          ? ('Strong accuracy across higher steps (one early slip forgiven and queued for spiral review) — starting at Step ' + topRec + '.')
          : ('Strong accuracy across all placement items — starting at Step ' + topRec + '.'),
      };
    }

    var prevRightStep = 0;
    for (var k = 0; k < firstMissIdx; k++) {
      if (list[k].correct && list[k].targetStep > prevRightStep) prevRightStep = list[k].targetStep;
    }
    var missTarget = Math.max(1, Math.min(maxStep, Number(list[firstMissIdx].targetStep) || 1));
    var consecutiveCeiling = (firstMissIdx + 1 < list.length && !list[firstMissIdx + 1].correct);
    var recStep;
    if (prevRightStep === 0) {
      recStep = missTarget;
    } else if (consecutiveCeiling && (missTarget - prevRightStep > 1)) {
      recStep = Math.min(maxStep, prevRightStep + 1);
    } else {
      recStep = missTarget;
    }
    return {
      step: clampStep(recStep, bank),
      forgivenSlips: forgivenCount,
      reviewSteps: reviewSteps,
      reason: 'Found your ideal instructional zone at Step ' + clampStep(recStep, bank)
        + (forgivenCount > 0 ? ' (early slip forgiven and queued for spiral review).' : '.'),
    };
  }

  function recordPlacementAnswer(pState, chosen) {
    if (!pState || pState.done) return pState;
    var item = pState.items[pState.idx];
    if (!item) { pState.done = true; return pState; }
    var curIdx = pState.idx;
    var correct = String(chosen || '').trim() === String(item.answer || '').trim();
    pState.answers.push({ id: item.id, targetStep: item.targetStep, chosen: String(chosen || ''), correct: correct });

    // Band-aware downward probe: if a learner opening in 'g35' or 'g612' misses
    // the opening band item, probe down cleanly to index 0 to catch earlier gaps.
    var openingBandMiss = !correct
      && Number(pState.startIdx) > 0
      && !pState.probedDown
      && pState.answers.length === 1
      && curIdx === Number(pState.startIdx);
    if (openingBandMiss) {
      pState.probedDown = true;
      pState.idx = 0;
      pState.consecutiveMisses = 0;
      return pState;
    }

    pState.consecutiveMisses = correct ? 0 : ((Number(pState.consecutiveMisses) || 0) + 1);
    var nextIdx = curIdx + 1;
    // After probing down, skip over the already-missed opening band item while
    // counting its miss toward consecutive-miss ceiling detection.
    if (pState.probedDown && Number(pState.startIdx) > 0 && nextIdx === Number(pState.startIdx)) {
      pState.consecutiveMisses = (Number(pState.consecutiveMisses) || 0) + 1;
      nextIdx += 1;
    }
    pState.idx = nextIdx;
    var hitCeiling = pState.consecutiveMisses >= 2;
    if (hitCeiling || pState.idx >= pState.items.length) {
      pState.done = true;
      pState.earlyStopped = Boolean(hitCeiling && pState.idx < pState.items.length);
      var rec = computePlacementRecommendation(pState.answers, getBank());
      pState.recommendedStep = rec.step;
      pState.forgivenSlips = rec.forgivenSlips;
      pState.reviewSteps = rec.reviewSteps || [];
      pState.reason = rec.reason;
    }
    return pState;
  }

  function applyPlacement(profile, recommendedStep, summary) {
    var bank = getBank();
    var step = clampStep(recommendedStep, bank);
    var reviewSteps = (summary && Array.isArray(summary.reviewSteps))
      ? summary.reviewSteps.map(function (s) { return clampStep(s, bank); }).filter(function (s) { return s < step; })
      : [];
    profile.currentStep = step;
    profile.placement = {
      at: isoNow(),
      recommendedStep: step,
      correctCount: summary && Number.isFinite(summary.correctCount) ? summary.correctCount : 0,
      totalCount: summary && Number.isFinite(summary.totalCount) ? summary.totalCount : 0,
      reviewSteps: reviewSteps,
    };
    Object.keys(profile.milestones).forEach(function (k) {
      var n = Number(k);
      if (n <= step) profile.milestones[k].unlocked = true;
    });
    syncDagUnlocks(profile);
    if (reviewSteps.length) {
      if (!profile.skillRetention || typeof profile.skillRetention !== 'object') profile.skillRetention = {};
      var nowMs = Date.now();
      reviewSteps.forEach(function (rs) {
        var rms = bank ? bank.getMilestone(rs) : { step: rs, strand: 'number_place_value', items: [] };
        var rKey = retentionKeyFor(rs, rms && rms.strand);
        if (!profile.skillRetention[rKey]) {
          profile.skillRetention[rKey] = {
            key: rKey,
            itemId: (rms && rms.items && rms.items[0] && rms.items[0].id) || '',
            step: rs,
            strand: (rms && rms.strand) || '',
            stage: 0,
            needsRepair: true,
            nextReviewAt: nextPracticeDay(nowMs),
          };
        }
      });
    }
    profile.updatedAt = isoNow();
    return profile;
  }

  function createBranchState(item, step) {
    var idStep = item && /^mp-s(\d+)-/.exec(String(item.id || ''));
    return {
      itemId: item ? item.id : '',
      // A number line's item.step describes the tick interval.
      step: Number(step) || Number(idStep && idStep[1]) || Number(item && item.step) || 0,
      phase: 'standard', // 'standard' (after) -> 'guided' (always) -> 'micro_lesson'
      labelMode: 'after',
      misses: 0,
      cycleCount: 0,
      firstResponse: '',
      missedResponses: [],
      practiceRepeat: false,
      resolved: false,
      pivotSuggested: false,
    };
  }

  function itemStepOf(profile, item) {
    var idStep = item && /^mp-s(\d+)-/.exec(String(item.id || ''));
    if (idStep && Number(idStep[1]) >= 1) return Number(idStep[1]);
    return (profile && profile.currentStep) || 1;
  }

  function isPracticeRepeat(profile, item, now) {
    if (!profile || !item || !item.id) return false;
    var step = itemStepOf(profile, item);
    var day = todayKey(now);
    var hist = Array.isArray(profile.attemptHistory) ? profile.attemptHistory : [];
    for (var i = 0; i < hist.length; i++) {
      var h = hist[i];
      if (!h || h.step !== step || h.itemId !== item.id) continue;
      if (String(h.at || '').slice(0, 10) !== day) continue;
      // Only flag same-day repeats after a miss, Guided clue, or Worked-Model help.
      if (!isIndependent(h)) return true;
    }
    return false;
  }

  function hasUnpassedTeacherCheckForStep(profile, step) {
    var checks = (profile && Array.isArray(profile.teacherChecks)) ? profile.teacherChecks : [];
    if (!checks.length) return false;
    var latestByKey = Object.create(null);
    for (var i = 0; i < checks.length; i++) {
      var c = checks[i];
      if (!c || c.step !== step || c.adHoc) continue;
      var k = String(c.key || c.skill || c.id || ('step' + step));
      var prev = latestByKey[k];
      var curTs = Number.isFinite(c.taughtAt) ? c.taughtAt : i;
      var prevTs = prev ? (Number.isFinite(prev.taughtAt) ? prev.taughtAt : prev._idx) : -Infinity;
      if (!prev || curTs >= prevTs) {
        latestByKey[k] = { check: c, _idx: i, taughtAt: curTs };
      }
    }
    var keys = Object.keys(latestByKey);
    for (var j = 0; j < keys.length; j++) {
      var latest = latestByKey[keys[j]].check;
      if (latest.followUp !== 'independent') return true;
    }
    return false;
  }

  function completeTeacherCheck(profile, rec, ts, cleanPass) {
    if (!profile || !rec || !Number.isFinite(rec.teacherCheckAt) || ts < rec.nextReviewAt) return null;
    var checks = Array.isArray(profile.teacherChecks) ? profile.teacherChecks : [];
    var matched = null;
    for (var i = checks.length - 1; i >= 0; i--) {
      var c = checks[i];
      if (c && c.key === rec.key
          && (c.taughtAt === rec.teacherCheckAt || c.recheckAt === rec.teacherCheckAt)
          && (c.followUp === 'pending' || c.followUp === 'needs_practice')) {
        matched = c;
        break;
      }
    }
    if (matched) {
      matched.followUp = cleanPass ? 'independent' : 'needs_practice';
      matched.checkedAt = ts;
    }
    if (cleanPass) {
      delete rec.teacherCheckAt;
      delete rec.failedRechecks;
    } else {
      var nextAt = nextPracticeDay(ts);
      rec.teacherCheckAt = nextAt;
      rec.nextReviewAt = nextAt;
      rec.needsRepair = true;
      rec.failedRechecks = (Number(rec.failedRechecks) || 0) + 1;
      if (matched) {
        matched.recheckAt = nextAt;
        matched.dueAt = nextAt;
        matched.failedRechecks = rec.failedRechecks;
      }
      if (rec.failedRechecks >= 2) {
        var hasActiveAlert = Array.isArray(profile.needsTeacherQueue) && profile.needsTeacherQueue.some(function (a) {
          return a && !a.resolved && a.step === rec.step;
        });
        if (!hasActiveAlert) {
          var bnk = getBank();
          var msDef = bnk ? bnk.getMilestone(rec.step) : { step: rec.step, name: 'Step ' + rec.step, strand: rec.strand || 'number_place_value', items: [] };
          var itemObj = null;
          if (msDef && Array.isArray(msDef.items)) {
            itemObj = msDef.items.find(function (it) { return it && it.id === rec.itemId; }) || msDef.items[0] || null;
          }
          addTeacherAlert(profile, msDef, itemObj, { now: ts });
        }
      }
    }
    return matched;
  }

  function scheduleRetention(profile, step, item, cleanPass, now, opts) {
    if (!profile) return null;
    if (!profile.skillRetention || typeof profile.skillRetention !== 'object') profile.skillRetention = {};
    var bank = getBank();
    var s = clampStep(step || profile.currentStep, bank);
    var ms = bank ? bank.getMilestone(s) : { step: s, strand: 'number_place_value' };
    var key = retentionKeyFor(s, ms.strand);
    var ts = now instanceof Date ? now.getTime() : (typeof now === 'number' ? now : Date.now());
    if (!Number.isFinite(ts)) return null;
    var cur = profile.skillRetention[key];
    // Today's extra practice cannot finish or postpone tomorrow's scheduled recheck.
    if (cur && (cur.needsRepair || Number.isFinite(cur.teacherCheckAt)) && Number(cur.nextReviewAt) > ts) return cur;
    var hadTeacherCheck = Boolean(cur && Number.isFinite(cur.teacherCheckAt) && ts >= Number(cur.nextReviewAt || 0));
    completeTeacherCheck(profile, cur, ts, cleanPass);
    if (cleanPass) {
      var fromSpiral = Boolean(opts && opts.fromSpiral);
      if (cur && Number(cur.nextReviewAt) > ts && !fromSpiral) return cur;
      var stage = cur && !cur.needsRepair ? Math.min(RETENTION_DAYS.length - 1, Number(cur.stage || 0) + 1) : 0;
      var days = RETENTION_DAYS[stage] || 7;
      var nextAt = ts + days * 86400000;
      if (cur && Number(cur.nextReviewAt) > nextAt) nextAt = Number(cur.nextReviewAt);
      profile.skillRetention[key] = {
        key: key,
        itemId: item ? item.id : '',
        step: s,
        strand: ms.strand,
        stage: stage,
        nextReviewAt: nextAt,
        lastReviewedAt: ts,
      };
    } else {
      var nextEntry = {
        key: key,
        itemId: item ? item.id : (cur && cur.itemId) || '',
        step: s,
        strand: ms.strand,
        stage: 0,
        needsRepair: true,
        nextReviewAt: nextPracticeDay(ts),
        lastReviewedAt: ts,
      };
      if (hadTeacherCheck && cur && Number.isFinite(cur.teacherCheckAt)) {
        nextEntry.teacherCheckAt = cur.teacherCheckAt;
        nextEntry.failedRechecks = Number(cur.failedRechecks) || 1;
      }
      profile.skillRetention[key] = nextEntry;
    }
    return profile.skillRetention[key] || null;
  }

  function getDueReviews(profile, now) {
    if (!profile || !profile.skillRetention || typeof profile.skillRetention !== 'object') return [];
    var ts = now instanceof Date ? now.getTime() : (typeof now === 'number' ? now : Date.now());
    if (!Number.isFinite(ts)) return [];
    var out = [];
    Object.keys(profile.skillRetention).forEach(function (k) {
      var rec = profile.skillRetention[k];
      if (rec && Number(rec.nextReviewAt) > 0 && Number(rec.nextReviewAt) <= ts) {
        out.push(rec);
      }
    });
    out.sort(function (a, b) {
      return Number(Number.isFinite(b.teacherCheckAt)) - Number(Number.isFinite(a.teacherCheckAt))
        || Number(!!b.needsRepair) - Number(!!a.needsRepair)
        || Number(a.nextReviewAt) - Number(b.nextReviewAt);
    });
    return out;
  }

  function milestoneSlotForId(step, id) {
    var raw = String(id || '').trim();
    if (!raw) return '';
    var m = new RegExp('^mp-s' + step + '-(?:p\\d+-)?(\\d+)$').exec(raw);
    return m ? ('slot:' + m[1]) : ('id:' + raw);
  }

  function hasMilestoneSlotCoverage(step, ms, independentIds, capstones) {
    if (!ms || !Array.isArray(ms.items) || !ms.items.length) return false;
    var ids = Array.isArray(independentIds) ? independentIds : [];
    if (ids.length < ms.items.length) return false;
    if (capstones && capstones[step] && capstones[step].passed === true) return true;
    var covered = Object.create(null);
    ids.forEach(function (id) {
      var slot = milestoneSlotForId(step, id);
      if (slot) covered[slot] = true;
    });
    for (var i = 0; i < ms.items.length; i++) {
      var reqSlot = milestoneSlotForId(step, ms.items[i] && ms.items[i].id);
      if (reqSlot && !covered[reqSlot]) return false;
    }
    return true;
  }

  function pickFreshForStep(bank, profile, step, excludeId, now, preferUncoveredSlots, excludeFn) {
    var gen = bank && (bank.generateFreshItemsForStep || bank.generateFreshItems);
    if (typeof gen !== 'function') return null;
    var msState = (profile && profile.milestones && profile.milestones[step]) || { completedIds: [], independentIds: [] };
    var doneSet = Object.create(null);
    (msState.completedIds || []).forEach(function (id) { doneSet[id] = true; });
    var coveredSlots = null;
    if (preferUncoveredSlots) {
      coveredSlots = Object.create(null);
      (msState.independentIds || []).forEach(function (id) {
        var sl = milestoneSlotForId(step, id);
        if (sl) coveredSlots[sl] = true;
      });
    }
    var fallback = null;
    for (var poolIdx = 1; poolIdx <= 24; poolIdx++) {
      var generated = gen(step, poolIdx) || [];
      for (var gi = 0; gi < generated.length; gi++) {
        var cand = generated[gi];
        if (!cand || cand.id === excludeId || (typeof excludeFn === 'function' && excludeFn(cand))) continue;
        if (!doneSet[cand.id] && !isPracticeRepeat(profile, cand, now)) {
          if (!coveredSlots) return cand;
          var candSlot = milestoneSlotForId(step, cand.id);
          if (candSlot && !coveredSlots[candSlot]) return cand;
          if (!fallback) fallback = cand;
        }
      }
    }
    return fallback;
  }

  function getUnlockedSteps(profile) {
    var bank = getBank();
    var allMs = (bank && Array.isArray(bank.MILESTONES)) ? bank.MILESTONES : [];
    if (!allMs.length) return [1];
    var p = profile || {};
    var msMap = p.milestones || {};
    var cur = clampStep(p.currentStep || 1, bank);
    var placedStep = (p.placement && Number(p.placement.recommendedStep)) || 0;
    var baseline = Math.max(1, placedStep || cur);
    var unlocked = [];
    allMs.forEach(function (m) {
      var s = m.step;
      var st = msMap[s];
      var prereqs = Array.isArray(m.prereqs) ? m.prereqs : (s > 1 ? [s - 1] : []);
      var prereqsMet = prereqs.every(function (reqStep) {
        var rState = msMap[reqStep];
        return Boolean((rState && rState.mastered) || (placedStep > 1 && reqStep < baseline));
      });
      if (s === 1 || s <= cur || (st && st.unlocked) || prereqsMet) {
        unlocked.push(s);
      }
    });
    return unlocked.sort(function (a, b) { return a - b; });
  }

  function syncDagUnlocks(profile) {
    if (!profile || !profile.milestones) return [];
    var unlocked = getUnlockedSteps(profile);
    unlocked.forEach(function (s) {
      if (profile.milestones[s]) profile.milestones[s].unlocked = true;
    });
    return unlocked;
  }

  function getDueSpiralMilestones(profile, now) {
    if (!profile || !profile.milestones) return [];
    var ts = now instanceof Date ? now.getTime() : (typeof now === 'number' ? now : Date.now());
    if (!Number.isFinite(ts)) return [];
    var due = [];
    Object.keys(profile.milestones).forEach(function (k) {
      var st = profile.milestones[k];
      if (!st || !st.mastered) return;
      var nextAt = Number(st.nextReviewAt);
      if (Number.isFinite(nextAt) && nextAt > 0 && nextAt <= ts) {
        due.push(st);
      }
    });
    due.sort(function (a, b) {
      return (Number(a.nextReviewAt) || 0) - (Number(b.nextReviewAt) || 0) || (a.step - b.step);
    });
    return due;
  }

  function scheduleMilestoneSpiral(msState, cleanPass, now) {
    if (!msState) return msState;
    var ts = now instanceof Date ? now.getTime() : (typeof now === 'number' ? now : Date.now());
    if (!Number.isFinite(ts)) ts = Date.now();
    var curDays = Number(msState.reviewIntervalDays) || 0;
    if (cleanPass) {
      var nextDays = SPIRAL_REVIEW_INTERVALS[0];
      if (curDays >= SPIRAL_REVIEW_INTERVALS[1]) nextDays = SPIRAL_REVIEW_INTERVALS[2];
      else if (curDays >= SPIRAL_REVIEW_INTERVALS[0]) nextDays = SPIRAL_REVIEW_INTERVALS[1];
      msState.reviewIntervalDays = nextDays;
      msState.nextReviewAt = ts + nextDays * 86400000;
      msState.spiralMisses = 0;
      msState.silentDecay = false;
      msState.lastSpiralReviewAt = ts;
    } else {
      msState.spiralMisses = (Number(msState.spiralMisses) || 0) + 1;
      msState.reviewIntervalDays = SPIRAL_REVIEW_INTERVALS[0];
      msState.nextReviewAt = ts + SPIRAL_REVIEW_INTERVALS[0] * 86400000;
      if (msState.spiralMisses >= 2) {
        msState.silentDecay = true;
      }
    }
    return msState;
  }

  function isRoutineReviewAllowed(profile) {
    if (!profile || !Array.isArray(profile.attemptHistory) || !profile.attemptHistory.length) return true;
    var outcomes = problemOutcomes(profile.attemptHistory, 0);
    var currentSinceReview = 0;
    for (var i = outcomes.length - 1; i >= 0; i--) {
      var p = outcomes[i];
      if (!p || p.activity === 'math_pathway_story') continue;
      if (p.isSpacedReview || p.isSpiralReview) {
        return currentSinceReview >= 2;
      }
      currentSinceReview += 1;
    }
    return true;
  }

  function pickNextItem(profile, opts) {
    var bank = getBank();
    if (!bank) return null;
    var options = opts || {};
    var now = options.now;

    var excludeId = String(options.excludeItemId || '').trim();
    var excludeWord = String(options.excludeWord || '').trim().toLowerCase();
    var hist = (profile && Array.isArray(profile.attemptHistory)) ? profile.attemptHistory : [];
    var lastAttemptId = '';
    for (var hi = hist.length - 1; hi >= 0; hi--) {
      if (hist[hi] && hist[hi].itemId && hist[hi].activity !== 'math_pathway_story') {
        lastAttemptId = String(hist[hi].itemId);
        break;
      }
    }
    var isExplicitlyExcluded = function (it) {
      if (!it) return true;
      if (excludeId && it.id === excludeId) return true;
      if (excludeWord && String(it.word || '').trim().toLowerCase() === excludeWord) return true;
      return false;
    };
    var isExcluded = function (it) {
      return isExplicitlyExcluded(it) || (Boolean(lastAttemptId) && it.id === lastAttemptId);
    };

    var buildRetentionPick = function (dueRec) {
      if (!dueRec) return null;
      var hasAlert = (profile.needsTeacherQueue || []).some(function (a) { return !a.resolved && a.step === dueRec.step; });
      if (hasAlert) return null;
      var dueMs = bank.getMilestone(dueRec.step);
      var freshDue = pickFreshForStep(bank, profile, dueRec.step, dueRec.itemId, now, false, isExcluded)
        || pickFreshForStep(bank, profile, dueRec.step, dueRec.itemId, now, false, isExplicitlyExcluded);
      var altDue = freshDue
        || (dueMs.items || []).find(function (it) { return it.id !== dueRec.itemId && !isPracticeRepeat(profile, it, now) && !isExcluded(it); })
        || (dueMs.items || []).find(function (it) { return it.id !== dueRec.itemId && !isExplicitlyExcluded(it); })
        || (dueMs.items || []).find(function (it) { return !isExplicitlyExcluded(it); })
        || (dueMs.items || [])[0];
      if (!altDue) return null;
      var tagged = Object.assign({}, altDue, { _isSpacedReview: true, _reviewKey: dueRec.key });
      return {
        step: dueRec.step,
        milestone: dueMs,
        item: tagged,
        indexInStep: 0,
        totalInStep: dueMs.items.length,
        isSpacedReview: true,
        reviewKey: dueRec.key,
      };
    };

    // 1. Due spaced retention / teacher check-in recheck
    if (!options.skipReviews && profile) {
      var due = getDueReviews(profile, now);
      // 1a. Explicit reviewKey is always served immediately
      if (options.reviewKey) {
        for (var dk = 0; dk < due.length; dk++) {
          if (due[dk].key !== options.reviewKey) continue;
          var keyPick = buildRetentionPick(due[dk]);
          if (keyPick) return keyPick;
        }
        return null;
      }
      // 1b. Urgent teacherCheckAt rechecks are always served immediately
      for (var du = 0; du < due.length; du++) {
        if (!Number.isFinite(due[du].teacherCheckAt)) continue;
        var urgentPick = buildRetentionPick(due[du]);
        if (urgentPick) return urgentPick;
      }
      // 1c. Routine retention & Leitner spiral reviews throttled to at most 1 per 2 current-step problems
      if (isRoutineReviewAllowed(profile)) {
        for (var dr = 0; dr < due.length; dr++) {
          if (Number.isFinite(due[dr].teacherCheckAt)) continue;
          var routinePick = buildRetentionPick(due[dr]);
          if (routinePick) return routinePick;
        }
        // Leitner spaced spiral review for mastered milestones (1d -> 4d -> 14d)
        var dueSpiral = getDueSpiralMilestones(profile, now);
        for (var ds = 0; ds < dueSpiral.length; ds++) {
          var spiralSt = dueSpiral[ds];
          var hasSpiralAlert = (profile.needsTeacherQueue || []).some(function (a) { return !a.resolved && a.step === spiralSt.step; });
          if (hasSpiralAlert) continue;
          var spiralMs = bank.getMilestone(spiralSt.step);
          var freshSpiral = pickFreshForStep(bank, profile, spiralSt.step, '', now, false, isExcluded)
            || pickFreshForStep(bank, profile, spiralSt.step, '', now, false, isExplicitlyExcluded)
            || (spiralMs && (spiralMs.items || []).find(function (it) { return !isExcluded(it); }))
            || (spiralMs && (spiralMs.items || []).find(function (it) { return !isExplicitlyExcluded(it); }))
            || (spiralMs && spiralMs.items && spiralMs.items[0]);
          if (freshSpiral) {
            var taggedSpiral = Object.assign({}, freshSpiral, {
              _isSpacedReview: true,
              _isSpiralReview: true,
              _spiralStep: spiralSt.step,
            });
            return {
              step: spiralSt.step,
              milestone: spiralMs,
              item: taggedSpiral,
              indexInStep: 0,
              totalInStep: spiralMs.items.length,
              isSpacedReview: true,
              isSpiralReview: true,
            };
          }
        }
      }
    }

    var step = clampStep(options.step || (profile && profile.currentStep) || 1, bank);
    var ms = bank.getMilestone(step);
    var poolItems = (Array.isArray(options.extraItems) && options.extraItems.length) ? options.extraItems : ms.items;
    var msState = (profile && profile.milestones && profile.milestones[step]) || { completedIds: [] };
    var doneSet = Object.create(null);
    (msState.completedIds || []).forEach(function (id) { doneSet[id] = true; });
    for (var i = 0; i < poolItems.length; i++) {
      if (!doneSet[poolItems[i].id] && !isExcluded(poolItems[i])) {
        return { step: step, milestone: ms, item: poolItems[i], indexInStep: i, totalInStep: poolItems.length };
      }
    }
    for (var i2 = 0; i2 < poolItems.length; i2++) {
      if (!doneSet[poolItems[i2].id] && !isExplicitlyExcluded(poolItems[i2])) {
        return { step: step, milestone: ms, item: poolItems[i2], indexInStep: i2, totalInStep: poolItems.length };
      }
    }
    // Prioritize another independent try after support, skipping same-day assisted repeats.
    var ids = msState.independentIds || [];
    for (var j = 0; j < poolItems.length; j++) {
      if (ids.indexOf(poolItems[j].id) < 0 && !isPracticeRepeat(profile, poolItems[j], now) && !isExcluded(poolItems[j])) {
        return { step: step, milestone: ms, item: poolItems[j], indexInStep: j, totalInStep: poolItems.length };
      }
    }
    for (var j2 = 0; j2 < poolItems.length; j2++) {
      if (ids.indexOf(poolItems[j2].id) < 0 && !isPracticeRepeat(profile, poolItems[j2], now) && !isExplicitlyExcluded(poolItems[j2])) {
        return { step: step, milestone: ms, item: poolItems[j2], indexInStep: j2, totalInStep: poolItems.length };
      }
    }
    // If un-mastered slots were solved with Guided/Worked-Model help today, pull a fresh parallel problem
    // targeting an uncovered sub-skill slot so the learner earns genuine independent mastery credit.
    if (!hasMilestoneSlotCoverage(step, ms, ids, profile && profile.capstones)) {
      var freshMastery = pickFreshForStep(bank, profile, step, excludeId, now, true, isExcluded)
        || pickFreshForStep(bank, profile, step, excludeId, now, true, isExplicitlyExcluded);
      if (freshMastery) {
        return {
          step: step,
          milestone: ms,
          item: freshMastery,
          indexInStep: 0,
          totalInStep: poolItems.length,
          freshForMastery: true,
        };
      }
    }
    // All items in active pool completed -> rotate cleanly while avoiding immediate repeats
    var startIdx = (msState.attempted || 0) % poolItems.length;
    for (var r1 = 0; r1 < poolItems.length; r1++) {
      var idx1 = (startIdx + r1) % poolItems.length;
      if (!isExcluded(poolItems[idx1])) {
        return { step: step, milestone: ms, item: poolItems[idx1], indexInStep: idx1, totalInStep: poolItems.length };
      }
    }
    for (var r2 = 0; r2 < poolItems.length; r2++) {
      var idx2 = (startIdx + r2) % poolItems.length;
      if (!isExplicitlyExcluded(poolItems[idx2])) {
        return { step: step, milestone: ms, item: poolItems[idx2], indexInStep: idx2, totalInStep: poolItems.length };
      }
    }
    return { step: step, milestone: ms, item: poolItems[startIdx], indexInStep: startIdx, totalInStep: poolItems.length };
  }

  function problemOutcomes(rows, after) {
    var problems = [];
    var byBranch = Object.create(null);
    rows.forEach(function (row) {
      if (!row || row.seq <= after) return;
      var first = Number(row.firstSeq) || 0;
      var previous = first && byBranch[first];
      var supports = previous ? previous.supports.slice() : [];
      (Array.isArray(row.supports) ? row.supports : []).forEach(function (tag) {
        if (supports.indexOf(tag) < 0) supports.push(tag);
      });
      var problem = Object.assign({}, row, {
        supports: supports,
        earlierReturn: first > 0 && first <= after,
        practice: Boolean(row.practice || (previous && previous.practice)),
        teachKind: row.teachKind === 'needs_teacher' || (previous && previous.teachKind === 'needs_teacher') ? 'needs_teacher' : '',
        attempts: Number(row.attemptNo) || (previous ? previous.attempts + 1 : 1),
      });
      if (previous) {
        problem.firstResponse = previous.firstResponse || previous.response;
        if (previous.phase === 'micro_lesson') problem.phase = 'micro_lesson';
        if (!problem.misconceptionCode && previous.misconceptionCode) {
          problem.misconceptionCode = previous.misconceptionCode;
          problem.misconceptionLabel = previous.misconceptionLabel || '';
          problem.misconceptionNote = previous.misconceptionNote || '';
        }
        problems[previous.position] = problem;
        problem.position = previous.position;
      } else {
        problem.position = problems.push(problem) - 1;
      }
      if (first) byBranch[first] = problem;
    });
    return problems;
  }

  function summarizeDiagnostics(profile) {
    var rawHist = (profile && Array.isArray(profile.attemptHistory)) ? profile.attemptHistory : [];
    var hist = problemOutcomes(rawHist, 0);
    var total = hist.length;
    var firstTry = 0, guidedWins = 0, lessonWins = 0;
    var tags = Object.create(null);
    hist.forEach(function (h) {
      if (isIndependent(h)) firstTry += 1;
      else if (h.correct && h.phase !== 'micro_lesson') guidedWins += 1;
      else if (h.correct && h.phase === 'micro_lesson') lessonWins += 1;
      (Array.isArray(h.supports) ? h.supports : []).forEach(function (tag) {
        if (tag && tag !== '__proto__' && tag !== 'constructor' && tag !== 'prototype') {
          tags[tag] = (tags[tag] || 0) + 1;
        }
      });
    });
    var miscCounts = Object.create(null);
    rawHist.forEach(function (row) {
      var code = row && typeof row.misconceptionCode === 'string' ? row.misconceptionCode.trim() : '';
      if (code && code !== '__proto__' && code !== 'constructor' && code !== 'prototype') {
        miscCounts[code] = (miscCounts[code] || 0) + 1;
      }
    });
    var misconceptionCounts = {};
    var misconceptionSummary = Object.keys(miscCounts).map(function (code) {
      var count = miscCounts[code];
      misconceptionCounts[code] = count;
      var meta = Object.prototype.hasOwnProperty.call(MISCONCEPTION_CATALOG, code) ? MISCONCEPTION_CATALOG[code] : null;
      return {
        code: code,
        label: meta ? meta.label : code.replace(/_/g, ' '),
        count: count,
        teacherNote: meta ? meta.teacherNote : '',
      };
    }).sort(function (a, b) {
      return b.count - a.count || a.code.localeCompare(b.code);
    });
    var sprints = (profile && Array.isArray(profile.fluencySprints)) ? profile.fluencySprints : [];
    var caps = (profile && profile.capstones && typeof profile.capstones === 'object') ? profile.capstones : {};
    var capsPassed = Object.keys(caps).filter(function (k) { return caps[k] && caps[k].passed; }).length;
    return {
      totalAttempts: rawHist.length,
      totalProblems: total,
      firstTryPct: total ? Math.round((firstTry / total) * 100) : 0,
      guidedWins: guidedWins,
      lessonWins: lessonWins,
      supportTagCounts: tags,
      misconceptionCounts: misconceptionCounts,
      misconceptionSummary: misconceptionSummary,
      latestSprint: sprints.length ? sprints[sprints.length - 1] : null,
      capstonesPassed: capsPassed,
    };
  }

  function recordCapstoneAttempt(profile, step, results, now) {
    if (!profile) return null;
    if (!isPlainObject(profile.capstones)) profile.capstones = {};
    var s = clampStep(step || profile.currentStep, getBank());
    var rows = Array.isArray(results) ? results : [];
    var expected = getBank().getCapstoneForStep(s);
    if (!expected.length || rows.length !== expected.length || !expected.every(function (item, idx) {
      return rows[idx] && rows[idx].id === item.id && typeof rows[idx].correct === 'boolean';
    })) return null;
    var correct = rows.filter(function (r) { return r && r.correct; }).length;
    var total = rows.length;
    var passed = total > 0 && correct === total && !rows.some(function (r) { return r.usedHint; });
    var stamp = isoNow(now);
    rows.forEach(function (r) {
      if (!r || !r.id || typeof r.correct !== 'boolean') return;
      profile.attemptHistory.push({
        seq: ++profile.returnSequence, at: stamp, step: s, itemId: r.id,
        activeSecondsAt: profile.activeSeconds,
        activity: 'math_pathway_story', strand: getBank().getMilestone(s).strand,
        prompt: String(r.prompt || 'Story problem').slice(0, 120), correct: r.correct,
        phase: r.usedHint ? 'guided' : 'standard', supports: r.usedHint ? ['hint'] : [],
        attemptNo: r.firstResponse ? 2 : 1, firstResponse: String(r.firstResponse || '').slice(0, 80),
        response: String(r.response || '').slice(0, 80),
      });
    });
    var entry = {
      step: s,
      at: stamp,
      correct: correct,
      total: total,
      passed: passed,
    };
    var prev = profile.capstones[s];
    profile.capstones[s] = (prev && prev.passed && !passed)
      ? Object.assign({}, prev, { lastAttemptAt: entry.at, lastCorrect: correct, lastTotal: total })
      : entry;
    var msCap = getBank() ? getBank().getMilestone(s) : null;
    var msCapState = profile.milestones && profile.milestones[s];
    var hasCapAlert = Array.isArray(profile.needsTeacherQueue) && profile.needsTeacherQueue.some(function (a) {
      return a && !a.resolved && a.step === s;
    });
    var hasUnpassedCapCheck = hasUnpassedTeacherCheckForStep(profile, s);
    if (passed && !hasCapAlert && !hasUnpassedCapCheck && msCap && msCapState && hasMilestoneSlotCoverage(s, msCap, msCapState.independentIds, profile.capstones)) {
      if (!msCapState.mastered) {
        msCapState.mastered = true;
        msCapState.badgeEarnedAt = stamp;
        scheduleMilestoneSpiral(msCapState, true, now);
      }
      syncDagUnlocks(profile);
      var maxCapStep = getBank() ? getBank().MILESTONES.length : 17;
      if (s < maxCapStep) {
        var nextCapStep = s + 1;
        if (profile.milestones[nextCapStep]) profile.milestones[nextCapStep].unlocked = true;
        if (profile.currentStep === s) profile.currentStep = nextCapStep;
      }
    }
    profile.updatedAt = stamp;
    return entry;
  }

  function addTeacherAlert(profile, ms, item, evidence) {
    if (!profile || !ms) return null;
    if (!Array.isArray(profile.needsTeacherQueue)) profile.needsTeacherQueue = [];
    var ev = evidence || {};
    var missedList = Array.isArray(ev.missedResponses)
      ? ev.missedResponses.map(function (r) { return cleanText(r, 80); }).filter(Boolean).slice(-6)
      : [];
    var cycles = Number((profile.skillCycles && profile.skillCycles['s' + ms.step]) || MAX_MICRO_LESSON_CYCLES);
    var existing = null;
    for (var i = 0; i < profile.needsTeacherQueue.length; i++) {
      var a = profile.needsTeacherQueue[i];
      if (a && a.step === ms.step && !a.resolved && (!a.itemId || a.itemId === (item && item.id))) {
        existing = a;
        break;
      }
    }
    if (existing) {
      if (ev.lastResponse) existing.lastResponse = cleanText(ev.lastResponse, 80);
      if (!existing.firstResponse && ev.firstResponse) existing.firstResponse = cleanText(ev.firstResponse, 80);
      if (missedList.length) {
        var merged = Array.isArray(existing.missedResponses) ? existing.missedResponses.slice() : [];
        missedList.forEach(function (r) { if (merged.indexOf(r) < 0 && merged.length < 6) merged.push(r); });
        existing.missedResponses = merged;
      }
      if (ev.misconception && ev.misconception.code) {
        existing.misconceptionCode = cleanText(ev.misconception.code, 64);
        existing.misconceptionLabel = cleanText(ev.misconception.label, 120);
        existing.misconceptionNote = cleanText(ev.misconception.teacherNote, 200);
      }
      existing.microLessonCycles = Math.max(Number(existing.microLessonCycles) || MAX_MICRO_LESSON_CYCLES, cycles);
      existing.flaggedAt = isoNow(ev.now);
      return existing;
    }
    var alert = {
      id: 'di-math-s' + ms.step + '-' + Date.now() + (profile.needsTeacherQueue.length ? ('-' + profile.needsTeacherQueue.length) : ''),
      step: ms.step,
      milestoneName: ms.name,
      skillName: ms.name,
      strand: ms.strand,
      itemId: item ? item.id : '',
      prompt: item ? cleanText(item.prompt, 160) : '',
      word: item ? cleanText(item.word, 80) : '',
      expectedResponse: item ? cleanText(item.target || item.word, 80) : '',
      firstResponse: cleanText(ev.firstResponse, 80),
      lastResponse: cleanText(ev.lastResponse, 80),
      missedResponses: missedList,
      misconceptionCode: ev.misconception ? cleanText(ev.misconception.code, 64) : '',
      misconceptionLabel: ev.misconception ? cleanText(ev.misconception.label, 120) : '',
      misconceptionNote: ev.misconception ? cleanText(ev.misconception.teacherNote, 200) : '',
      microLessonCycles: cycles,
      studioHref: ms.studioHref || 'packets-math-studio.html',
      studioLabel: ms.studioLabel || 'Math Intervention Studio',
      flaggedAt: isoNow(ev.now),
      resolved: false,
    };
    profile.needsTeacherQueue.push(alert);
    return alert;
  }

  function resolveTeacherAlert(profile, alertIdOrStep) {
    if (!profile || alertIdOrStep == null) return false;
    var raw = String(alertIdOrStep).trim();
    if (!raw) return false;
    var stepMatch = /^(?:s|step[_:\s-]*)(\d{1,2})(?:[:_-]|$)/i.exec(raw);
    var matchStep = stepMatch ? Number(stepMatch[1]) : (/^\d{1,2}$/.test(raw) ? Number(raw) : 0);
    var resolvedAny = false;
    if (Array.isArray(profile.needsTeacherQueue)) {
      profile.needsTeacherQueue.forEach(function (a) {
        if (!a || a.resolved) return;
        if (a.id === raw || (matchStep && a.step === matchStep)) {
          a.resolved = true;
          if (profile.skillCycles && typeof profile.skillCycles === 'object') {
            profile.skillCycles['s' + a.step] = 0;
          }
          resolvedAny = true;
        }
      });
    }
    if (matchStep && profile.skillCycles && typeof profile.skillCycles === 'object') {
      profile.skillCycles['s' + matchStep] = 0;
    }
    if (resolvedAny) profile.updatedAt = isoNow();
    return resolvedAny;
  }

  function recordTeacherCheck(profile, alertId, options) {
    var opts = options || {};
    if (!profile || CHECK_OBSERVATIONS.indexOf(opts.observation) < 0) return null;
    var queue = Array.isArray(profile.needsTeacherQueue) ? profile.needsTeacherQueue : [];
    var alert = null;
    for (var i = 0; i < queue.length; i++) {
      if (queue[i] && queue[i].id === alertId && !queue[i].resolved) {
        alert = queue[i];
        break;
      }
    }
    if (!alert) return null;
    var ts = opts.now instanceof Date ? opts.now.getTime() : (typeof opts.now === 'number' ? opts.now : Date.now());
    if (!Number.isFinite(ts)) return null;
    var key = retentionKeyFor(alert.step, alert.strand);
    var recheckDays = clampRecheckDays(opts.recheckDays);
    var dueAt = practiceDayOffset(ts, recheckDays);
    var note = cleanText(opts.note, 160);
    var check = {
      key: key,
      alertId: alert.id,
      adHoc: false,
      step: alert.step,
      milestoneName: cleanText(alert.milestoneName || ('Step ' + alert.step), 120),
      skillName: cleanText(alert.skillName || alert.milestoneName || ('Step ' + alert.step), 120),
      strand: alert.strand || '',
      itemId: alert.itemId || '',
      observation: opts.observation,
      note: note,
      recheckDays: recheckDays,
      taughtAt: ts,
      dueAt: dueAt,
      followUp: 'pending',
    };
    if (!Array.isArray(profile.teacherChecks)) profile.teacherChecks = [];
    profile.teacherChecks.push(check);
    profile.teacherChecks = profile.teacherChecks.slice(-50);
    if (!profile.skillRetention || typeof profile.skillRetention !== 'object') profile.skillRetention = {};
    profile.skillRetention[key] = {
      key: key,
      itemId: alert.itemId || '',
      step: alert.step,
      strand: alert.strand || '',
      stage: 0,
      needsRepair: true,
      teacherCheckAt: ts,
      nextReviewAt: check.dueAt,
    };
    resolveTeacherAlert(profile, alert.id);
    if (profile.skillCycles && typeof profile.skillCycles === 'object') {
      profile.skillCycles['s' + alert.step] = 0;
    }
    profile.updatedAt = isoNow(new Date(ts));
    return check;
  }

  function recordAdHocTeacherCheck(profile, options) {
    var opts = options || {};
    if (!profile || CHECK_OBSERVATIONS.indexOf(opts.observation) < 0) return null;
    var bank = getBank();
    var s = clampStep(opts.step || profile.currentStep || 1, bank);
    var ms = bank ? bank.getMilestone(s) : { step: s, name: 'Step ' + s, strand: 'number_place_value', items: [] };
    var strand = cleanText(opts.strand || (ms && ms.strand) || 'number_place_value', 48);
    var skillName = cleanText(opts.skillName || (ms && ms.name) || ('Step ' + s), 120);
    var note = cleanText(opts.note, 160);
    var recheckDays = clampRecheckDays(opts.recheckDays);
    var ts = opts.now instanceof Date ? opts.now.getTime() : (typeof opts.now === 'number' ? opts.now : Date.now());
    if (!Number.isFinite(ts)) return null;
    var key = retentionKeyFor(s, strand);
    var dueAt = practiceDayOffset(ts, recheckDays);
    var itemId = cleanText(opts.itemId || (ms && ms.items && ms.items[0] && ms.items[0].id) || '', 120);
    var check = {
      key: key,
      alertId: 'adhoc-math-s' + s + '-' + ts,
      adHoc: true,
      step: s,
      milestoneName: cleanText((ms && ms.name) || ('Step ' + s), 120),
      skillName: skillName,
      strand: strand,
      itemId: itemId,
      observation: opts.observation,
      note: note,
      recheckDays: recheckDays,
      taughtAt: ts,
      dueAt: dueAt,
      followUp: 'pending',
    };
    if (!Array.isArray(profile.teacherChecks)) profile.teacherChecks = [];
    profile.teacherChecks.push(check);
    profile.teacherChecks = profile.teacherChecks.slice(-50);
    if (!profile.skillRetention || typeof profile.skillRetention !== 'object') profile.skillRetention = {};
    profile.skillRetention[key] = {
      key: key,
      itemId: itemId,
      step: s,
      strand: strand,
      stage: 0,
      needsRepair: true,
      teacherCheckAt: ts,
      nextReviewAt: check.dueAt,
    };
    resolveTeacherAlert(profile, s);
    if (profile.skillCycles && typeof profile.skillCycles === 'object') {
      profile.skillCycles['s' + s] = 0;
    }
    profile.updatedAt = isoNow(new Date(ts));
    return check;
  }

  function buildRtiLogRows(profile) {
    if (!profile || !Array.isArray(profile.teacherChecks)) return [];
    var learnerCode = cleanCode(profile.learnerCode, 'MathExplorer1');
    return profile.teacherChecks.filter(function (c) {
      return c && Number.isFinite(c.taughtAt);
    }).map(function (c, idx) {
      var obs = String(c.observation || '');
      return {
        _idx: idx,
        date: todayKey(c.taughtAt),
        learnerCode: learnerCode,
        domain: 'math',
        step: Number(c.step) || 1,
        strand: cleanText(c.strand, 48),
        skillName: cleanText(c.skillName || c.milestoneName || ('Step ' + (c.step || 1)), 120),
        observation: obs,
        observationLabel: OBSERVATION_LABELS[obs] || obs,
        note: cleanText(c.note, 160),
        adHoc: Boolean(c.adHoc),
        recheckDays: clampRecheckDays(c.recheckDays),
        nextRecheckDate: Number.isFinite(c.dueAt) ? todayKey(c.dueAt) : '',
        followUp: String(c.followUp || 'pending'),
        followUpDate: Number.isFinite(c.checkedAt) ? todayKey(c.checkedAt) : '',
        taughtAt: c.taughtAt,
        dueAt: c.dueAt,
      };
    }).sort(function (a, b) {
      return (b.taughtAt - a.taughtAt) || (b._idx - a._idx);
    }).map(function (row) {
      delete row._idx;
      return row;
    });
  }

  function isIndependent(h) {
    return !!h.correct && !h.practice && h.phase === 'standard' && !(h.attempts > 1 || h.attemptNo > 1) && !(Array.isArray(h.supports) ? h.supports : []).some(function (tag) {
      return tag === 'hint' || tag === 'workedExample';
    });
  }

  function evaluateAttempt(profile, branchState, item, isCorrect, meta) {
    if (branchState.resolved) return { correct: true, nextPhase: 'done', stepCompleted: false };
    var bank = getBank();
    var now = meta && meta.now;
    var step = clampStep(branchState.step || profile.currentStep, bank);
    var ms = bank ? bank.getMilestone(step) : { step: step, name: 'Step ' + step, strand: 'number_place_value', items: [] };
    var msState = profile.milestones[step] || (profile.milestones[step] = {
      step: step, completedIds: [], independentIds: [], attempted: 0, firstTryRight: 0, guidedRight: 0, lessonRight: 0, unlocked: true, mastered: false, badgeEarnedAt: null,
    });
    var stState = profile.strands[ms.strand] || (profile.strands[ms.strand] = {
      id: ms.strand, attempted: 0, mastered: 0, guided: 0, microLesson: 0,
    });

    var prevPhase = branchState.phase;
    var responseText = meta && meta.response != null ? String(meta.response) : '';
    var supportsUsed = meta && Array.isArray(meta.supports) ? meta.supports.slice() : [];
    var evalTs = now instanceof Date ? now.getTime() : (typeof now === 'number' ? now : Date.now());
    var retKeyEval = (item && item._reviewKey && profile.skillRetention && profile.skillRetention[item._reviewKey])
      ? item._reviewKey
      : retentionKeyFor(step, ms.strand);
    var existingRetEval = profile.skillRetention && profile.skillRetention[retKeyEval];
    if (!branchState.wasPendingTeacherRecheck && existingRetEval && Number.isFinite(existingRetEval.teacherCheckAt)
        && Number.isFinite(evalTs) && evalTs >= Number(existingRetEval.nextReviewAt || 0)) {
      branchState.wasPendingTeacherRecheck = true;
    }
    var wasPendingTeacherRecheck = Boolean(branchState.wasPendingTeacherRecheck);
    if (!branchState.firstSeq) {
      branchState.firstSeq = profile.returnSequence + 1;
      branchState.practiceRepeat = isPracticeRepeat(profile, item, now);
    }
    var isPractice = Boolean(branchState.practiceRepeat);

    var misconception = isCorrect ? null : diagnoseMathResponse(item, responseText, supportsUsed);
    var attemptRow = {
      seq: ++profile.returnSequence,
      activeSecondsAt: profile.activeSeconds,
      firstSeq: branchState.firstSeq,
      attemptNo: (Number(branchState.misses) || 0) + 1,
      at: isoNow(now),
      step: step,
      strand: ms.strand,
      activity: item ? item.activity : 'math_pathway',
      itemId: item ? item.id : '',
      prompt: item ? String(item.prompt || '').slice(0, 120) : '',
      phase: prevPhase,
      labelMode: branchState.labelMode,
      practice: isPractice,
      isSpacedReview: Boolean(item && item._isSpacedReview),
      isSpiralReview: Boolean(item && item._isSpiralReview),
      correct: Boolean(isCorrect),
      response: responseText.slice(0, 80),
      supports: supportsUsed,
      misconceptionCode: misconception ? misconception.code : '',
      misconceptionLabel: misconception ? misconception.label : '',
      misconceptionNote: misconception ? misconception.teacherNote : '',
      teachKind: '',
    };
    profile.attemptHistory.push(attemptRow);

    var outcome = {
      correct: Boolean(isCorrect),
      nextPhase: prevPhase,
      labelMode: branchState.labelMode,
      practice: isPractice,
      isPracticeRepeat: isPractice,
      stepCompleted: false,
      stepAdvancedTo: null,
      teacherAlerted: false,
      pivotStep: null,
      misconception: misconception,
    };

    if (isCorrect) {
      var independent = !isPractice && isIndependent(attemptRow) && !branchState.misses;
      if (!msState.independentIds) msState.independentIds = [];
      if (!isPractice) {
        msState.attempted += 1;
        stState.attempted += 1;
        if (independent) {
          msState.firstTryRight += 1;
          stState.mastered += 1;
          if (item && item.id && msState.independentIds.indexOf(item.id) < 0) msState.independentIds.push(item.id);
          profile.skillCycles['s' + step] = 0;
        } else if (prevPhase === 'guided' || prevPhase === 'standard') {
          msState.guidedRight += 1;
          stState.guided += 1;
        } else {
          msState.lessonRight += 1;
          stState.microLesson += 1;
        }
      }
      if (item && item.id) {
        if (msState.completedIds.indexOf(item.id) < 0) msState.completedIds.push(item.id);
        if (profile.completedItemIds.indexOf(item.id) < 0) profile.completedItemIds.push(item.id);
      }
      branchState.resolved = true;
      outcome.nextPhase = 'done';

      // Clear unresolved alert for this step/item on genuine independent mastery
      if (independent && Array.isArray(profile.needsTeacherQueue)) {
        profile.needsTeacherQueue.forEach(function (a) {
          if (a.step === step && (!a.itemId || a.itemId === (item && item.id))) a.resolved = true;
        });
      }

      var fromSpiral = Boolean(item && item._isSpiralReview);
      var fromSpaced = Boolean(item && item._isSpacedReview);
      var updatedRet = null;
      if (!isPractice) {
        updatedRet = scheduleRetention(profile, step, item, independent, now, { fromSpiral: fromSpiral });
      }
      if (!isPractice && !independent && wasPendingTeacherRecheck && updatedRet && Number(updatedRet.failedRechecks) >= 2) {
        attemptRow.teachKind = 'needs_teacher';
        addTeacherAlert(profile, ms, item, {
          firstResponse: branchState.firstResponse,
          lastResponse: cleanText(responseText, 80),
          missedResponses: branchState.missedResponses,
          misconception: branchState.lastMisconception || null,
          now: now,
        });
        outcome.teacherAlerted = true;
      }
      var nowTs = now instanceof Date ? now.getTime() : (typeof now === 'number' ? now : Date.now());
      if (msState.mastered && (fromSpiral || fromSpaced || (Number(msState.nextReviewAt) > 0 && nowTs >= Number(msState.nextReviewAt)))) {
        scheduleMilestoneSpiral(msState, independent, now);
      }

      // Check step completion (blocked while an unresolved teacher alert or an unpassed
      // non-ad-hoc teacher check remains on this step, and requires sub-skill slot
      // coverage across the step's items or a passed step capstone).
      var hasStepAlert = Array.isArray(profile.needsTeacherQueue) && profile.needsTeacherQueue.some(function (a) {
        return a && !a.resolved && a.step === step;
      });
      var hasUnpassedCheck = hasUnpassedTeacherCheckForStep(profile, step);
      if (!hasStepAlert && !hasUnpassedCheck && hasMilestoneSlotCoverage(step, ms, msState.independentIds, profile.capstones)) {
        if (!msState.mastered) {
          msState.mastered = true;
          msState.badgeEarnedAt = isoNow(now);
          scheduleMilestoneSpiral(msState, true, now);
          outcome.stepCompleted = true;
        }
        syncDagUnlocks(profile);
        var maxStep = bank ? bank.MILESTONES.length : 17;
        if (step < maxStep) {
          var nextStep = step + 1;
          if (profile.milestones[nextStep]) profile.milestones[nextStep].unlocked = true;
          if (profile.currentStep === step) {
            profile.currentStep = nextStep;
            outcome.stepAdvancedTo = nextStep;
          }
        }
      }
    } else {
      branchState.misses += 1;
      if (misconception) branchState.lastMisconception = misconception;
      var nowMissTs = now instanceof Date ? now.getTime() : (typeof now === 'number' ? now : Date.now());
      if (msState.mastered && ((item && (item._isSpiralReview || item._isSpacedReview)) || (Number(msState.nextReviewAt) > 0 && nowMissTs >= Number(msState.nextReviewAt)))) {
        scheduleMilestoneSpiral(msState, false, now);
        if (msState.silentDecay) outcome.silentDecay = true;
      }
      var cleanResp = cleanText(responseText, 80);
      if (cleanResp) {
        if (!branchState.firstResponse) branchState.firstResponse = cleanResp;
        if (!Array.isArray(branchState.missedResponses)) branchState.missedResponses = [];
        if (branchState.missedResponses.indexOf(cleanResp) < 0 && branchState.missedResponses.length < 6) {
          branchState.missedResponses.push(cleanResp);
        }
      }
      if (prevPhase === 'standard') {
        branchState.phase = 'guided';
        branchState.labelMode = 'always';
        outcome.nextPhase = 'guided';
        outcome.labelMode = 'always';
      } else if (prevPhase === 'guided') {
        branchState.phase = 'micro_lesson';
        branchState.labelMode = 'always';
        branchState.cycleCount += 1;
        var key = 's' + step;
        var nextCycles = (profile.skillCycles[key] || 0) + 1;
        if (wasPendingTeacherRecheck) {
          nextCycles = Math.max(MAX_MICRO_LESSON_CYCLES, nextCycles);
        }
        profile.skillCycles[key] = nextCycles;
        outcome.nextPhase = 'micro_lesson';
        outcome.labelMode = 'always';
        scheduleRetention(profile, step, item, false, now);
        if (profile.skillCycles[key] >= MAX_MICRO_LESSON_CYCLES) {
          attemptRow.teachKind = 'needs_teacher';
          addTeacherAlert(profile, ms, item, {
            firstResponse: branchState.firstResponse,
            lastResponse: cleanResp,
            missedResponses: branchState.missedResponses,
            misconception: misconception || branchState.lastMisconception || null,
            now: now,
          });
          branchState.pivotSuggested = true;
          outcome.teacherAlerted = true;
          outcome.pivotStep = Math.max(1, step - 1);
        }
      } else {
        branchState.phase = 'guided';
        branchState.labelMode = 'always';
        outcome.nextPhase = 'guided';
        outcome.labelMode = 'always';
      }
    }

    profile.updatedAt = isoNow(now);
    return outcome;
  }

  function parseLocalDateKeyMs(dayStr) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dayStr || '').trim());
    if (!m) return NaN;
    var y = Number(m[1]), mo = Number(m[2]), da = Number(m[3]);
    var dt = new Date(y, mo - 1, da, 0, 0, 0, 0);
    if (dt.getFullYear() !== y || dt.getMonth() !== mo - 1 || dt.getDate() !== da) return NaN;
    return dt.getTime();
  }

  function pruneWeeklyLog(log, now) {
    if (!log || typeof log !== 'object') return;
    var ref = now instanceof Date ? new Date(now.getTime()) : (Number.isFinite(now) ? new Date(now) : new Date());
    ref.setHours(0, 0, 0, 0);
    var cutoff = new Date(ref.getTime());
    cutoff.setDate(cutoff.getDate() - 35);
    var cutoffMs = cutoff.getTime();
    Object.keys(log).forEach(function (k) {
      var ms = parseLocalDateKeyMs(k);
      if (!Number.isFinite(ms) || ms < cutoffMs) {
        delete log[k];
      }
    });
  }

  function recordActiveSeconds(profile, secs, now) {
    if (!profile || !(secs > 0)) return;
    var add = Math.round(Number(secs) || 0);
    if (!(add > 0)) return;
    profile.activeSeconds = (Number(profile.activeSeconds) || 0) + add;
    profile.activeMinutes = Math.floor(profile.activeSeconds / 60);
    var day = todayKey(now);
    if (!profile.weeklyLog || typeof profile.weeklyLog !== 'object') profile.weeklyLog = {};
    profile.weeklyLog[day] = (Number(profile.weeklyLog[day]) || 0) + add;
    pruneWeeklyLog(profile.weeklyLog, now);
  }

  function getWeeklyActiveMinutes(profile, now) {
    if (!profile) return 0;
    var log = profile.weeklyLog || {};
    var ref = now instanceof Date ? new Date(now.getTime()) : (Number.isFinite(now) ? new Date(now) : new Date());
    ref.setHours(0, 0, 0, 0);
    var validDays = Object.create(null);
    for (var i = 0; i < 7; i++) {
      var d = new Date(ref.getTime());
      d.setDate(d.getDate() - i);
      validDays[todayKey(d)] = true;
    }
    var totalSec = 0;
    Object.keys(log).forEach(function (k) {
      if (validDays[k]) {
        var val = Number(log[k]);
        if (Number.isFinite(val) && val > 0) totalSec += val;
      }
    });
    return Math.round(totalSec / 60);
  }

  function newWindow(after, activeBase) {
    var id = root && root.crypto && typeof root.crypto.randomUUID === 'function'
      ? root.crypto.randomUUID() : Date.now().toString(36) + '-' + Math.random().toString(36).slice(2);
    return { id: 'math-' + id, after: after, activeBase: activeBase };
  }

  function buildTakeHomeResult(profile, options) {
    var windowInfo = profile.resultWindow;
    if (windowInfo.closed && profile.returnSequence > windowInfo.through) {
      windowInfo = profile.resultWindow = newWindow(windowInfo.through, windowInfo.seconds);
    }
    return returns.build(profile, windowInfo, options, function (batch) {
      return renderReturn(profile, windowInfo, batch, options);
    });
  }

  function renderReturn(profile, windowInfo, batch, options) {
    var bank = getBank();
    var ms = bank ? bank.getMilestone(profile.currentStep) : { step: profile.currentStep, name: 'Step ' + profile.currentStep, strand: 'number_place_value' };
    var history = problemOutcomes(batch.history, windowInfo.after);
    var finished = batch.finished || isoNow();
    var activeMs = batch.activeMs;
    var alerts = (profile.needsTeacherQueue || []).filter(function (a) { return !a.resolved; });
    var lite = options && options.mode === 'lite';
    // An answer already turned in as a miss can still be corrected, and a same-day
    // repeat after guided/worked-model help is practice, not a second scored problem.
    var scored = history.filter(function (p) { return !p.earlierReturn && !p.practice; });
    var total = scored.length;
    var right = scored.filter(function (h) { return h.correct; }).length;
    var firstTry = scored.filter(isIndependent).length;
    return {
      kind: 'alloflow-take-home-result',
      schemaVersion: 3,
      domain: 'math',
      lessonId: 'guided-math-pathway',
      sessionId: windowInfo.id,
      returnSequence: batch.through,
      packet: { id: 'guided-math-pathway-step-' + profile.currentStep, version: 'v1', mode: 'practice',
        engine: 'alloflow-packet/1', pathwayStep: profile.currentStep, domain: 'math' },
      startedLocal: batch.first && batch.first.at || finished, finishedLocal: finished,
      durationMs: activeMs, activeMs: activeMs,
      lessonTitle: 'Guided Math Pathway (Step ' + profile.currentStep + ': ' + ms.name + ')',
      activity: 'guided_math_pathway',
      mode: 'practice',
      learner: profile.learnerCode,
      learnerCode: profile.learnerCode,
      currentStep: profile.currentStep,
      milestoneName: ms.name,
      homeLanguage: (profile && typeof profile.homeLanguage === 'string' && profile.homeLanguage) ? profile.homeLanguage.slice(0, 12) : 'en',
      untimedMode: Boolean(profile && profile.untimedMode),
      weeklyMinutes: getWeeklyActiveMinutes(profile),
      weeklyGoalMin: Math.max(15, Math.min(120, Number(profile && profile.weeklyGoalMin) || 45)),
      finishedAt: finished,
      disclaimer: DISCLAIMER,
      summary: {
        total: total,
        correct: right,
        firstTryCorrect: firstTry,
        accuracyPct: total ? Math.round((right / total) * 100) : 0,
        firstTryPct: total ? Math.round((firstTry / total) * 100) : 0,
        activeMinutes: Math.round(activeMs / 60000),
        needsTeacherCount: alerts.length,
        latestSprintAutomaticPct: (Array.isArray(profile.fluencySprints) && profile.fluencySprints.length)
          ? profile.fluencySprints[profile.fluencySprints.length - 1].automaticPct
          : null,
      },
      fluencySprints: Array.isArray(profile.fluencySprints) ? profile.fluencySprints.slice(lite ? -1 : -10) : [],
      capstones: profile.capstones || {},
      teacherChecks: Array.isArray(profile.teacherChecks)
        ? profile.teacherChecks.slice(lite ? -5 : -20).map(function (c) { return Object.assign({}, c); })
        : [],
      needsTeacherAlerts: lite ? alerts.filter(function (a) {
        return history.some(function (h) { return a.itemId ? a.itemId === h.itemId : a.step === h.step; });
      }) : alerts,
      strands: profile.strands,
      items: (function () {
        var mapped = history.map(function (h, idx) {
          var help = h.phase === 'micro_lesson' || h.supports.indexOf('workedExample') >= 0 ? 2
            : (h.phase === 'guided' || h.supports.indexOf('hint') >= 0 || h.attempts > 1) ? 1 : 0;
          var supports = {};
          (h.supports || []).forEach(function (key) {
            if (/^[a-z][a-z0-9_]*$/i.test(key) && !(key in Object.prototype)) supports[key] = 1;
          });
          if (h.practice) supports.practice_repeat = 1;
          var isPrac = Boolean(h.earlierReturn || h.practice);
          var hasAlertFlag = h.teachKind === 'needs_teacher' || alerts.some(function (a) {
            return !h.correct && a.step === h.step && (!a.itemId || a.itemId === h.itemId);
          });
          var tk = hasAlertFlag ? 'needs_teacher' : '';
          var missedCode = h.correct ? '' : ('step_' + h.step + ':' + (h.strand || 'math'));
          var mCode = typeof h.misconceptionCode === 'string' ? h.misconceptionCode.trim() : '';
          var mMeta = (mCode && Object.prototype.hasOwnProperty.call(MISCONCEPTION_CATALOG, mCode)) ? MISCONCEPTION_CATALOG[mCode] : null;
          var mLabel = (typeof h.misconceptionLabel === 'string' && h.misconceptionLabel.trim()) ? h.misconceptionLabel.trim() : (mMeta ? mMeta.label : '');
          var mNote = (typeof h.misconceptionNote === 'string' && h.misconceptionNote.trim()) ? h.misconceptionNote.trim() : (mMeta ? mMeta.teacherNote : '');
          return {
            index: idx + 1,
            id: h.itemId || ('item-' + (idx + 1)),
            itemId: h.itemId || ('item-' + (idx + 1)), done: true,
            target: 'step_' + h.step + ':' + h.strand,
            attempts: h.attempts,
            practice: isPrac, scored: !isPrac,
            helpMode: ['standard', 'guided', 'micro_lesson'][help], helpLevel: help,
            stepsSeen: ['standard', 'guided', 'micro_lesson'].slice(0, help + 1),
            word: h.prompt || ('Step ' + h.step),
            activity: h.activity || 'guided_math_pathway',
            strand: h.strand || '',
            step: h.step,
            correct: !!h.correct,
            firstTry: !isPrac && isIndependent(h),
            responses: [h.firstResponse, h.response].filter(Boolean),
            response: h.response || '',
            supports: supports,
            misconceptionCode: mCode,
            misconceptionLabel: mLabel,
            misconceptionNote: mNote,
            missedSound: missedCode,
            missed_sound: missedCode,
            teachKind: tk,
            teach_kind: tk,
            taughtFrom: h.strand || '',
            taught_from: h.strand || '',
            at: h.at || '',
          };
        });
        if (mapped.length === 0 && profile && profile.placement) {
          mapped.push({
            itemId: 'placement_summary',
            activity: 'pathway_placement',
            word: 'Step ' + profile.currentStep,
            target: 'Step ' + profile.currentStep,
            correct: true,
            scored: false,
            practice: false,
            firstTry: true,
            done: true,
            attempts: 1,
            supports: { recommended_step: profile.placement.recommendedStep || profile.currentStep },
          });
        }
        return mapped;
      })(),
    };
  }

  function buildCsvExport(profile, result) {
    var loader = root && root.AlloWordSoundsTakeHome;
    if (!loader && typeof require === 'function') {
      require('./word_sounds_take_home_loader.js');
      loader = root && root.AlloWordSoundsTakeHome;
    }
    if (!loader || !loader.resultsCsv) throw new Error('CSV tools are unavailable. Save JSON instead.');
    var table = loader.resultsCsv(result || buildTakeHomeResult(profile));
    return table.text({ method: 'sha256', value: loader.sha256(table.basis).hex });
  }

  function detectBackpackMismatch(raw) {
    var parsed = null;
    if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
      parsed = raw;
    } else if (typeof raw === 'string') {
      var trimmed = raw.trim();
      if (!trimmed || trimmed.charAt(0) !== '{') return null;
      try {
        parsed = JSON.parse(trimmed, function (k, v) {
          return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v;
        });
      } catch (_) {
        return null;
      }
    }
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
    if (parsed.kind === 'alloflow-reading-pathway-backpack' || parsed.kind === 'alloflow-pathway-backpack') {
      return 'reading';
    }
    return null;
  }

  function compactForCloudSync(profile, maxHistory) {
    if (!profile || typeof profile !== 'object') return null;
    var copy = JSON.parse(JSON.stringify(profile));
    var cap = maxHistory == null ? 120 : clampNonNegInt(maxHistory, 10000);
    if (Array.isArray(copy.attemptHistory) && copy.attemptHistory.length > cap) {
      var win = isPlainObject(copy.resultWindow) ? copy.resultWindow : null;
      var cutoff = (win && Number.isSafeInteger(win.after) && win.after > 0) ? win.after : 0;
      if (win && win.closed && Number.isSafeInteger(win.through) && win.through > cutoff) {
        cutoff = win.through;
      }
      var alreadyReturned = [];
      var unreturned = [];
      for (var i = 0; i < copy.attemptHistory.length; i += 1) {
        var row = copy.attemptHistory[i];
        if (row && Number.isSafeInteger(row.seq) && row.seq <= cutoff) {
          alreadyReturned.push(row);
        } else {
          unreturned.push(row);
        }
      }
      if (alreadyReturned.length > cap) {
        copy.attemptHistory = alreadyReturned.slice(-cap).concat(unreturned);
      }
    }
    return copy;
  }

  function exportBackpack(profile, compact) {
    if (!profile || typeof profile !== 'object') return '';
    var shouldCompact = compact === true || (isPlainObject(compact) && compact.compactHistory === true);
    var copy = shouldCompact ? compactForCloudSync(profile, 120) : JSON.parse(JSON.stringify(profile));
    copy.kind = BACKPACK_KIND;
    copy.schemaVersion = SCHEMA_VERSION;
    copy.updatedAt = isoNow();
    if (compact && typeof compact === 'object' && compact.asObject) return copy;
    return JSON.stringify(copy, null, compact ? 0 : 2);
  }

  function importBackpack(rawText) {
    try {
      var parsed = JSON.parse(String(rawText || ''), function (k, v) {
        return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v;
      });
      if (!isPlainObject(parsed)) return null;
      if (parsed.kind === 'alloflow-reading-pathway-backpack' || parsed.kind === 'alloflow-pathway-backpack') return null;
      if (parsed.kind !== BACKPACK_KIND) return null;
      var base = createProfile({
        learnerCode: parsed.learnerCode,
        startStep: parsed.currentStep || 1,
        homeLanguage: parsed.homeLanguage,
        untimedMode: parsed.untimedMode,
        naturalVoice: parsed.naturalVoice,
        calmPace: parsed.calmPace,
        autoRead: parsed.autoRead,
        weeklyGoalMin: parsed.weeklyGoalMin,
      });
      var cleanIdList = function (values) {
        if (!Array.isArray(values)) return [];
        var seenIds = Object.create(null);
        var out = [];
        for (var i = 0; i < values.length; i += 1) {
          var id = values[i];
          if (typeof id === 'string' && id.length > 0 && id.length <= 120 && !seenIds[id]) {
            seenIds[id] = true;
            out.push(id);
          }
        }
        return out.slice(-400);
      };
      if (isPlainObject(parsed.milestones)) {
        Object.keys(base.milestones).forEach(function (k) {
          var src = parsed.milestones[k];
          if (isPlainObject(src)) {
            var ms = base.milestones[k];
            ms.completedIds = cleanIdList(src.completedIds);
            ms.independentIds = cleanIdList(src.independentIds);
            ms.attempted = clampNonNegInt(src.attempted);
            ms.firstTryRight = clampNonNegInt(src.firstTryRight);
            ms.guidedRight = clampNonNegInt(src.guidedRight);
            ms.lessonRight = clampNonNegInt(src.lessonRight);
            if (src.microLessonRight != null) ms.microLessonRight = clampNonNegInt(src.microLessonRight);
            if (src.wrong != null) ms.wrong = clampNonNegInt(src.wrong);
            if (src.independentCount != null) ms.independentCount = clampNonNegInt(src.independentCount);
            ms.unlocked = Boolean(src.unlocked || ms.unlocked);
            ms.mastered = Boolean(src.mastered);
            ms.badgeEarnedAt = typeof src.badgeEarnedAt === 'string' ? src.badgeEarnedAt.slice(0, 40) : null;
            ms.reviewIntervalDays = clampNonNegInt(src.reviewIntervalDays, 365);
            ms.nextReviewAt = (src.nextReviewAt != null && src.nextReviewAt !== '' && typeof src.nextReviewAt !== 'boolean' && Number.isFinite(Number(src.nextReviewAt)))
              ? Number(src.nextReviewAt)
              : null;
            if (src.lastSpiralReviewAt != null && src.lastSpiralReviewAt !== '' && typeof src.lastSpiralReviewAt !== 'boolean' && Number.isFinite(Number(src.lastSpiralReviewAt))) {
              ms.lastSpiralReviewAt = Number(src.lastSpiralReviewAt);
            }
            ms.spiralMisses = clampNonNegInt(src.spiralMisses, 100);
            ms.silentDecay = Boolean(src.silentDecay);
          }
        });
      }
      if (isPlainObject(parsed.strands)) {
        Object.keys(base.strands).forEach(function (k) {
          var stSrc = parsed.strands[k];
          if (isPlainObject(stSrc)) {
            base.strands[k] = {
              id: k,
              attempted: clampNonNegInt(stSrc.attempted),
              mastered: clampNonNegInt(stSrc.mastered),
              guided: clampNonNegInt(stSrc.guided),
              microLesson: clampNonNegInt(stSrc.microLesson),
            };
          }
        });
      }
      if (isPlainObject(parsed.skillCycles)) {
        Object.keys(base.milestones).forEach(function (s) {
          var key = 's' + s;
          if (Object.prototype.hasOwnProperty.call(parsed.skillCycles, key)) {
            var count = Number(parsed.skillCycles[key]);
            if (Number.isFinite(count) && count >= 0) base.skillCycles[key] = clampNonNegInt(count, 50);
          }
        });
      }
      if (isPlainObject(parsed.skillRetention)) {
        Object.keys(parsed.skillRetention).slice(0, 60).forEach(function (rk) {
          if (!/^step\d{1,2}:[a-z0-9_]+$/i.test(rk)) return;
          var rec = parsed.skillRetention[rk];
          if (!isPlainObject(rec) || !base.milestones[rec.step] || !Number.isFinite(Number(rec.nextReviewAt))) return;
          var cleanRec = {
            key: rk,
            itemId: typeof rec.itemId === 'string' ? rec.itemId.slice(0, 120) : '',
            step: Number(rec.step),
            strand: typeof rec.strand === 'string' ? rec.strand.slice(0, 48) : '',
            stage: Math.max(0, Math.min(RETENTION_DAYS.length - 1, Math.round(Number(rec.stage) || 0))),
            nextReviewAt: Number(rec.nextReviewAt),
            lastReviewedAt: Number.isFinite(Number(rec.lastReviewedAt)) ? Number(rec.lastReviewedAt) : 0,
          };
          if (rec.needsRepair) cleanRec.needsRepair = true;
          if (rec.teacherCheckAt != null && rec.teacherCheckAt !== '' && typeof rec.teacherCheckAt !== 'boolean'
              && Number.isFinite(Number(rec.teacherCheckAt)) && Number(rec.teacherCheckAt) > 0) {
            cleanRec.teacherCheckAt = Number(rec.teacherCheckAt);
          }
          if (Number.isSafeInteger(Number(rec.failedRechecks)) && Number(rec.failedRechecks) > 0) {
            cleanRec.failedRechecks = Math.min(20, Number(rec.failedRechecks));
          }
          base.skillRetention[rk] = cleanRec;
        });
      }
      if (Array.isArray(parsed.needsTeacherQueue)) {
        var bnk = getBank();
        base.needsTeacherQueue = parsed.needsTeacherQueue.filter(function (a) {
          return isPlainObject(a) && base.milestones[a.step];
        }).slice(-40).map(function (a) {
          var msDef = bnk ? bnk.getMilestone(a.step) : null;
          return {
            id: typeof a.id === 'string' && a.id ? a.id.slice(0, 120) : ('di-math-s' + a.step),
            step: Number(a.step),
            milestoneName: (msDef && msDef.name) || cleanText(a.milestoneName, 120) || ('Step ' + a.step),
            skillName: (msDef && msDef.name) || cleanText(a.skillName || a.milestoneName, 120) || ('Step ' + a.step),
            strand: (msDef && msDef.strand) || cleanText(a.strand, 48),
            itemId: typeof a.itemId === 'string' ? a.itemId.slice(0, 120) : '',
            prompt: cleanText(a.prompt, 160),
            word: cleanText(a.word, 80),
            expectedResponse: cleanText(a.expectedResponse, 80),
            firstResponse: cleanText(a.firstResponse, 80),
            lastResponse: cleanText(a.lastResponse, 80),
            missedResponses: Array.isArray(a.missedResponses)
              ? a.missedResponses.slice(0, 6).map(function (r) { return cleanText(r, 80); }).filter(Boolean)
              : [],
            misconceptionCode: cleanText(a.misconceptionCode, 64),
            misconceptionLabel: cleanText(a.misconceptionLabel, 120),
            misconceptionNote: cleanText(a.misconceptionNote, 200),
            microLessonCycles: Math.max(1, Math.round(Number(a.microLessonCycles) || MAX_MICRO_LESSON_CYCLES)),
            studioHref: (msDef && msDef.studioHref) || 'packets-math-studio.html',
            studioLabel: (msDef && msDef.studioLabel) || 'Math Intervention Studio',
            flaggedAt: cleanText(a.flaggedAt, 40),
            resolved: Boolean(a.resolved),
          };
        });
      }
      if (Array.isArray(parsed.teacherChecks)) {
        parsed.teacherChecks.slice(-50).forEach(function (entry) {
          if (!isPlainObject(entry) || !base.milestones[entry.step]
              || CHECK_OBSERVATIONS.indexOf(entry.observation) < 0
              || typeof entry.key !== 'string' || entry.key.indexOf('step' + entry.step + ':') !== 0
              || !Number.isFinite(entry.taughtAt) || !Number.isFinite(entry.dueAt) || entry.dueAt <= entry.taughtAt
              || ['independent', 'needs_practice', 'pending'].indexOf(entry.followUp) < 0) return;
          base.teacherChecks.push({
            key: entry.key,
            alertId: typeof entry.alertId === 'string' ? entry.alertId.slice(0, 120) : '',
            adHoc: Boolean(entry.adHoc),
            step: Number(entry.step),
            milestoneName: cleanText(entry.milestoneName || entry.skillName, 120),
            skillName: cleanText(entry.skillName || entry.milestoneName, 120),
            strand: cleanText(entry.strand, 48),
            itemId: typeof entry.itemId === 'string' ? entry.itemId.slice(0, 120) : '',
            observation: entry.observation,
            note: cleanText(entry.note, 160),
            recheckDays: clampRecheckDays(entry.recheckDays),
            taughtAt: entry.taughtAt,
            dueAt: entry.dueAt,
            recheckAt: (entry.recheckAt != null && entry.recheckAt !== '' && typeof entry.recheckAt !== 'boolean' && Number.isFinite(Number(entry.recheckAt)) && Number(entry.recheckAt) > 0) ? Number(entry.recheckAt) : undefined,
            failedRechecks: (Number.isSafeInteger(Number(entry.failedRechecks)) && Number(entry.failedRechecks) > 0) ? Math.min(20, Number(entry.failedRechecks)) : undefined,
            checkedAt: Number.isFinite(entry.checkedAt) ? entry.checkedAt : undefined,
            followUp: entry.followUp,
          });
        });
      }
      if (Array.isArray(parsed.completedItemIds)) base.completedItemIds = parsed.completedItemIds.filter(function (id) {
        return typeof id === 'string' && id.length > 0 && id.length <= 180;
      });
      if (Array.isArray(parsed.attemptHistory)) {
        base.attemptHistory = parsed.attemptHistory.filter(function (r) {
          return isPlainObject(r) && typeof r.correct === 'boolean' && Number.isInteger(r.step) && base.milestones[r.step];
        }).map(function (r) {
          var cleanRow = {
            step: r.step,
            correct: r.correct,
          };
          if (Number.isSafeInteger(r.seq) && r.seq >= 1) cleanRow.seq = r.seq;
          if (Number.isSafeInteger(r.firstSeq) && r.firstSeq >= 1) cleanRow.firstSeq = r.firstSeq;
          if (r.activeSecondsAt != null && Number.isFinite(Number(r.activeSecondsAt)) && Number(r.activeSecondsAt) >= 0) {
            cleanRow.activeSecondsAt = Math.round(Number(r.activeSecondsAt));
          }
          if (r.attemptNo != null) cleanRow.attemptNo = Math.max(1, clampNonNegInt(r.attemptNo, 20));
          if (typeof r.at === 'string') cleanRow.at = r.at.slice(0, 40);
          if (typeof r.strand === 'string') cleanRow.strand = r.strand.slice(0, 48);
          if (typeof r.activity === 'string') cleanRow.activity = r.activity.slice(0, 48);
          if (typeof r.itemId === 'string') cleanRow.itemId = r.itemId.slice(0, 180);
          if (typeof r.prompt === 'string') cleanRow.prompt = r.prompt.slice(0, 160);
          if (typeof r.phase === 'string') cleanRow.phase = r.phase.slice(0, 32);
          if (typeof r.labelMode === 'string') cleanRow.labelMode = r.labelMode.slice(0, 24);
          if (typeof r.practice === 'boolean') cleanRow.practice = r.practice;
          if (typeof r.isSpacedReview === 'boolean') cleanRow.isSpacedReview = r.isSpacedReview;
          if (typeof r.isSpiralReview === 'boolean') cleanRow.isSpiralReview = r.isSpiralReview;
          if (typeof r.firstResponse === 'string') cleanRow.firstResponse = r.firstResponse.slice(0, 80);
          if (typeof r.response === 'string') cleanRow.response = r.response.slice(0, 80);
          if (Array.isArray(r.supports)) {
            cleanRow.supports = r.supports.slice(0, 10).map(function (s) { return cleanText(s, 40); }).filter(Boolean);
          }
          if (typeof r.misconceptionCode === 'string') cleanRow.misconceptionCode = cleanText(r.misconceptionCode, 64);
          if (typeof r.misconceptionLabel === 'string') cleanRow.misconceptionLabel = cleanText(r.misconceptionLabel, 120);
          if (typeof r.misconceptionNote === 'string') cleanRow.misconceptionNote = cleanText(r.misconceptionNote, 200);
          if (typeof r.teachKind === 'string') cleanRow.teachKind = r.teachKind.slice(0, 40);
          return cleanRow;
        });
      }
      if (!returns.restore(base, parsed, /^math-[a-zA-Z0-9-]{6,50}$/)) {
        base.attemptHistory.forEach(function (row) {
          var m = base.milestones[row.step];
          if (m && isIndependent(row) && row.itemId && m.independentIds.indexOf(row.itemId) < 0) m.independentIds.push(row.itemId);
        });
      }
      if (Array.isArray(parsed.fluencySprints)) base.fluencySprints = parsed.fluencySprints.slice(-20);
      if (isPlainObject(parsed.capstones)) {
        Object.keys(parsed.capstones).forEach(function (sk) {
          var stNum = Number(sk);
          var cap = parsed.capstones[sk];
          if (!Number.isInteger(stNum) || !base.milestones[stNum] || !isPlainObject(cap)) return;
          var cleanCap = {
            step: stNum,
            at: typeof cap.at === 'string' ? cap.at.slice(0, 40) : '',
            correct: clampNonNegInt(cap.correct, 50),
            total: clampNonNegInt(cap.total, 50),
            passed: Boolean(cap.passed),
          };
          if (typeof cap.lastAttemptAt === 'string' && cap.lastAttemptAt) cleanCap.lastAttemptAt = cap.lastAttemptAt.slice(0, 40);
          if (cap.lastCorrect != null) cleanCap.lastCorrect = clampNonNegInt(cap.lastCorrect, 50);
          if (cap.lastTotal != null) cleanCap.lastTotal = clampNonNegInt(cap.lastTotal, 50);
          base.capstones[stNum] = cleanCap;
        });
      }
      if (isPlainObject(parsed.weeklyLog)) {
        Object.keys(parsed.weeklyLog).slice(-60).forEach(function (wk) {
          if (typeof wk !== 'string' || !wk || wk.length > 24) return;
          var val = Number(parsed.weeklyLog[wk]);
          if (Number.isFinite(val) && val >= 0) base.weeklyLog[wk] = Math.round(val);
        });
      }
      if (Number.isFinite(Number(parsed.activeSeconds))) {
        base.activeSeconds = Math.max(0, Math.round(Number(parsed.activeSeconds)));
        base.activeMinutes = Math.floor(base.activeSeconds / 60);
      }
      if (isPlainObject(parsed.placement)) base.placement = parsed.placement;
      if (typeof parsed.updatedAt === 'string' && parsed.updatedAt.trim() && parsed.updatedAt.length <= 40) {
        base.updatedAt = parsed.updatedAt.trim();
      }
      return base;
    } catch (_) {
      return null;
    }
  }

  function buildAutomaticityWarmup(step) {
    var s = clampStep(step || 1, getBank());
    var decks = {
      early: [
        { id: 'w-e1', prompt: '6 + 4 = ?', choices: ['9', '10', '11', '12'], answer: '10', hint: 'Make a 10: 6 and 4 make 10.' },
        { id: 'w-e2', prompt: '7 + 7 = ?', choices: ['12', '13', '14', '15'], answer: '14', hint: 'Doubles fact: 7 + 7 = 14.' },
        { id: 'w-e3', prompt: '15 − 5 = ?', choices: ['9', '10', '11', '12'], answer: '10', hint: 'Take away the 5 ones from 15.' },
        { id: 'w-e4', prompt: '8 + 5 = ?', choices: ['12', '13', '14', '15'], answer: '13', hint: '8 + 2 makes 10, plus 3 more is 13.' },
        { id: 'w-e5', prompt: '12 − 4 = ?', choices: ['7', '8', '9', '10'], answer: '8', hint: 'Think addition: 8 + 4 = 12.' },
        { id: 'w-e6', prompt: '9 + 6 = ?', choices: ['14', '15', '16', '17'], answer: '15', hint: 'Take 1 from 6 to make 10 + 5 = 15.' },
        { id: 'w-e7', prompt: '14 − 6 = ?', choices: ['7', '8', '9', '10'], answer: '8', hint: '14 − 4 = 10, then 2 more down to 8.' },
        { id: 'w-e8', prompt: '20 + 30 = ?', choices: ['40', '50', '60', '23'], answer: '50', hint: '2 tens + 3 tens = 5 tens (50).' },
        { id: 'w-e9', prompt: '18 − 9 = ?', choices: ['8', '9', '10', '7'], answer: '9', hint: 'Half of 18 is 9 (doubles: 9 + 9 = 18).' },
        { id: 'w-e10', prompt: '7 + 8 = ?', choices: ['14', '15', '16', '13'], answer: '15', hint: 'Near double: 7 + 7 = 14, plus 1 = 15.' },
      ],
      mul: [
        { id: 'w-m1', prompt: '4 × 6 = ?', choices: ['20', '24', '28', '18'], answer: '24', hint: 'Double 6 is 12; double again is 24.' },
        { id: 'w-m2', prompt: '7 × 5 = ?', choices: ['30', '35', '40', '25'], answer: '35', hint: 'Count by 5s seven times: 35.' },
        { id: 'w-m3', prompt: '6 × 6 = ?', choices: ['30', '36', '42', '32'], answer: '36', hint: 'Square fact: 6 rows of 6 = 36.' },
        { id: 'w-m4', prompt: '8 × 4 = ?', choices: ['28', '32', '36', '24'], answer: '32', hint: 'Double 8 is 16; double again is 32.' },
        { id: 'w-m5', prompt: '9 × 3 = ?', choices: ['24', '27', '30', '21'], answer: '27', hint: '10 × 3 = 30, minus 3 = 27.' },
        { id: 'w-m6', prompt: '56 ÷ 7 = ?', choices: ['6', '7', '8', '9'], answer: '8', hint: 'Think multiplication: 7 × 8 = 56.' },
        { id: 'w-m7', prompt: '7 × 6 = ?', choices: ['36', '42', '48', '49'], answer: '42', hint: '5 × 6 = 30 plus 2 × 6 = 12 gives 42.' },
        { id: 'w-m8', prompt: '45 ÷ 9 = ?', choices: ['4', '5', '6', '7'], answer: '5', hint: '5 × 9 = 45.' },
        { id: 'w-m9', prompt: '8 × 7 = ?', choices: ['54', '56', '64', '48'], answer: '56', hint: '5, 6, 7, 8 -> 56 = 7 × 8.' },
        { id: 'w-m10', prompt: '9 × 6 = ?', choices: ['48', '54', '63', '56'], answer: '54', hint: '10 × 6 = 60, minus 6 = 54.' },
      ],
      frac: [
        { id: 'w-f1', prompt: 'Which fraction equals 1/2?', choices: ['2/3', '3/6', '2/6', '3/8'], answer: '3/6', hint: 'Half of 6 equal parts is 3 parts.' },
        { id: 'w-f2', prompt: 'Which is greater: 3/4 or 1/2?', choices: ['3/4', '1/2', 'Equal', 'Cannot tell'], answer: '3/4', hint: '1/2 = 2/4, and 3/4 > 2/4.' },
        { id: 'w-f3', prompt: 'Which fraction equals 2/3?', choices: ['3/6', '4/6', '4/8', '2/6'], answer: '4/6', hint: 'Multiply top and bottom by 2: 4/6.' },
        { id: 'w-f4', prompt: '1/4 + 1/4 = ?', choices: ['2/8', '1/2', '1/8', '3/4'], answer: '1/2', hint: '2 fourths is the same shaded length as 1/2.' },
        { id: 'w-f5', prompt: 'Which equals 1 whole?', choices: ['3/4', '4/4', '4/8', '5/6'], answer: '4/4', hint: 'All 4 of 4 equal parts make 1 whole.' },
        { id: 'w-f6', prompt: 'Which is greater: 1/3 or 1/6?', choices: ['1/3', '1/6', 'Equal', 'Cannot tell'], answer: '1/3', hint: 'Fewer cuts mean bigger pieces: 1/3 > 1/6.' },
        { id: 'w-f7', prompt: '3/8 + 1/8 = ?', choices: ['4/16', '1/2', '3/4', '5/8'], answer: '1/2', hint: '4/8 equals 1/2.' },
        { id: 'w-f8', prompt: 'Which fraction equals 3/4?', choices: ['6/8', '5/8', '4/6', '6/12'], answer: '6/8', hint: 'Double numerator and denominator: 6/8.' },
        { id: 'w-f9', prompt: 'Which is less than 1/2?', choices: ['2/3', '3/8', '5/8', '3/4'], answer: '3/8', hint: 'Half of 8 is 4/8, so 3/8 is less than 1/2.' },
        { id: 'w-f10', prompt: '1 − 1/3 = ?', choices: ['1/3', '2/3', '1/2', '3/4'], answer: '2/3', hint: '3/3 − 1/3 = 2/3.' },
      ],
      upper: [
        { id: 'w-u1', prompt: 'Solve: x + 5 = 12', choices: ['x = 6', 'x = 7', 'x = 8', 'x = 17'], answer: 'x = 7', hint: 'Subtract 5 from both sides: 12 − 5 = 7.' },
        { id: 'w-u2', prompt: 'Solve: 3x = 18', choices: ['x = 5', 'x = 6', 'x = 9', 'x = 15'], answer: 'x = 6', hint: 'Divide both sides by 3: 18 ÷ 3 = 6.' },
        { id: 'w-u3', prompt: '−4 + 6 = ?', choices: ['−10', '−2', '2', '10'], answer: '2', hint: 'Start at −4 and hop 6 right: 4 to 0, then 2 more.' },
        { id: 'w-u4', prompt: '30 minutes after 2:45 is…', choices: ['3:05', '3:15', '3:25', '2:75'], answer: '3:15', hint: '15 min to 3:00, plus 15 more min = 3:15.' },
        { id: 'w-u5', prompt: 'Solve: 2x + 1 = 9', choices: ['x = 3', 'x = 4', 'x = 5', 'x = 8'], answer: 'x = 4', hint: 'Subtract 1 (2x = 8), then divide by 2 (x = 4).' },
        { id: 'w-u6', prompt: '−3 + (−5) = ?', choices: ['−8', '−2', '2', '8'], answer: '−8', hint: 'Move 5 more units left from −3 to −8.' },
        { id: 'w-u7', prompt: '20 × 15 = ?', choices: ['250', '300', '320', '200'], answer: '300', hint: '2 × 15 = 30, times 10 = 300.' },
        { id: 'w-u8', prompt: 'Solve: x − 4 = 9', choices: ['x = 5', 'x = 11', 'x = 13', 'x = 14'], answer: 'x = 13', hint: 'Add 4 to both sides: 9 + 4 = 13.' },
        { id: 'w-u9', prompt: 'Which is greater: −2 or −6?', choices: ['−2', '−6', 'Equal', '0'], answer: '−2', hint: '−2 is farther right on the number line.' },
        { id: 'w-u10', prompt: 'Solve: 4x = 28', choices: ['x = 6', 'x = 7', 'x = 8', 'x = 24'], answer: 'x = 7', hint: 'Divide both sides by 4: 28 ÷ 4 = 7.' },
      ],
      secondary: [
        { id: 'w-s1', prompt: '4 notebooks cost $20. What is the unit rate for 1 notebook?', choices: ['$4', '$5', '$6', '$16'], answer: '$5', hint: 'Divide total cost by count: $20 ÷ 4 = $5.' },
        { id: 'w-s2', prompt: 'Ratio 2:3 scaled by 4 equals which ratio?', choices: ['6:7', '8:12', '8:3', '2:12'], answer: '8:12', hint: 'Multiply both parts by 4: 2 × 4 = 8 and 3 × 4 = 12.' },
        { id: 'w-s3', prompt: 'A line rises 8 units over a run of 2 units. What is the slope?', choices: ['1/4', '4', '6', '10'], answer: '4', hint: 'Slope = rise ÷ run = 8 ÷ 2 = 4.' },
        { id: 'w-s4', prompt: 'For y = 3x + 2, what is y when x = 4?', choices: ['9', '12', '14', '18'], answer: '14', hint: 'Substitute 4 for x: 3(4) + 2 = 12 + 2 = 14.' },
        { id: 'w-s5', prompt: 'A ramp rises 3 ft over a run of 12 ft. What is the slope?', choices: ['1/4', '1/3', '4', '9'], answer: '1/4', hint: 'Rise ÷ run = 3/12 = 1/4.' },
        { id: 'w-s6', prompt: 'What is the area of a 12 cm by 5 cm rectangle?', choices: ['17 cm²', '34 cm²', '60 cm²', '65 cm²'], answer: '60 cm²', hint: 'Area = length × width = 12 × 5 = 60 cm².' },
        { id: 'w-s7', prompt: 'A prism has base area 15 cm² and height 4 cm. What is its volume?', choices: ['19 cm³', '38 cm³', '60 cm³', '75 cm³'], answer: '60 cm³', hint: 'Volume = Base area × height = 15 × 4 = 60 cm³.' },
        { id: 'w-s8', prompt: 'A rectangle has length 9 cm and width 4 cm. What is its perimeter?', choices: ['13 cm', '22 cm', '26 cm', '36 cm'], answer: '26 cm', hint: 'Perimeter = 2(9) + 2(4) = 18 + 8 = 26 cm.' },
        { id: 'w-s9', prompt: 'What is the mean of 4, 6, 8, and 10?', choices: ['6', '7', '8', '28'], answer: '7', hint: 'Sum is 28; divide equally across 4 values: 28 ÷ 4 = 7.' },
        { id: 'w-s10', prompt: 'A dot plot has Q1 = 12 and Q3 = 25. What is the IQR?', choices: ['13', '18.5', '25', '37'], answer: '13', hint: 'IQR = Q3 − Q1 = 25 − 12 = 13.' },
      ],
    };
    var deckKey = s <= 4 ? 'early' : (s <= 6 ? 'mul' : (s <= 8 ? 'frac' : (s <= 13 ? 'upper' : 'secondary')));
    var chosen = decks[deckKey];
    return {
      step: s,
      title: s <= 4 ? 'Make-10 & Fact Automaticity Sprint'
        : (s <= 6 ? 'Multiplication & Division Fluency Sprint'
          : (s <= 8 ? 'Fraction Benchmarks Fluency Sprint'
            : (s <= 13 ? 'Mental Algebra, Time & Integer Sprint' : 'Ratios, Slope, Geometry & Data Fluency Sprint'))),
      automaticThresholdMs: 3500,
      cards: localBalanceChoicesList(chosen, 'math-warmup-' + deckKey),
    };
  }

  function recordWarmupSprint(profile, results, step) {
    if (!profile) return null;
    if (!Array.isArray(profile.fluencySprints)) profile.fluencySprints = [];
    var rows = Array.isArray(results) ? results : [];
    var total = rows.length;
    var automatic = 0, buildingSpeed = 0, needsReview = 0;
    var totalMs = 0;
    rows.forEach(function (r) {
      var ms = Math.max(0, Number(r.ms) || 0);
      totalMs += ms;
      if (r.correct) {
        if (ms <= 3500) automatic += 1;
        else buildingSpeed += 1;
      } else {
        needsReview += 1;
      }
    });
    var summary = {
      at: isoNow(),
      step: clampStep(step || profile.currentStep, getBank()),
      total: total,
      automatic: automatic,
      buildingSpeed: buildingSpeed,
      needsReview: needsReview,
      accuracyPct: total ? Math.round(((automatic + buildingSpeed) / total) * 100) : 0,
      automaticPct: total ? Math.round((automatic / total) * 100) : 0,
      avgMs: total ? Math.round(totalMs / total) : 0,
    };
    profile.fluencySprints.push(summary);
    if (profile.fluencySprints.length > 20) profile.fluencySprints = profile.fluencySprints.slice(-20);
    profile.updatedAt = isoNow();
    return summary;
  }

  var FAMILY_MATH_TRANSLATIONS = {
    en: {
      dir: 'ltr',
      headline: 'Family Math Progress Note — ',
      stepFmt: function (step, name, mins, goal) { return 'Current milestone: Step ' + step + ' (' + name + ') · Weekly active math practice: ' + mins + ' of ' + goal + ' minutes.'; },
      tipsHeading: '5-Minute At-Home Ideas (No Special Materials Needed)',
      disclaimer: DISCLAIMER,
      bands: {
        early: [
          'Group everyday objects (coins, beans, blocks) into bundles of 10 and leftover ones, and ask your child to name the total.',
          'Play a 2-minute "Make 10" game ("If I say 7, how many more to make 10?") during breakfast or a walk.',
        ],
        mul: [
          'Spot arrays around the home (egg cartons, muffin tins, window panes) and name the matching multiplication equation.',
          'Break bigger multiplication into friendly tens and ones (for example, 24 × 3 = 20 × 3 + 4 × 3) before adding.',
        ],
        frac: [
          'When cooking or cutting snacks, compare halves, thirds, and fourths and talk about why fewer cuts make bigger pieces.',
          'Sketch two equal-length bars to compare fractions visually before choosing <, =, or >.',
        ],
        upper: [
          'Read an analog clock together and ask how many minutes until the next hour or 25 minutes later.',
          'Play quick balance riddles ("I thought of a number, added 5, and got 12 — how can we undo it?") and talk through each step.',
        ],
        secondary: [
          'Compare unit prices at the store (cost per ounce or per item) or scale a recipe together, and discuss why multiplying both amounts keeps the ratio equivalent.',
          'Estimate the area or volume of a room or storage box, or read a weather or sports chart together and talk about the mean, median, and spread (range).',
        ],
      },
    },
    es: {
      dir: 'ltr',
      headline: 'Nota Familiar de Matemáticas — ',
      stepFmt: function (step, name, mins, goal) { return 'Paso actual: Paso ' + step + ' (' + name + ') · Práctica semanal activa: ' + mins + ' de ' + goal + ' minutos.'; },
      tipsHeading: 'Ideas de 5 minutos en casa (sin materiales especiales)',
      disclaimer: 'Guía informal de práctica matemática — no es una prueba estandarizada ni calificación escolar.',
      bands: {
        early: [
          'Cuenten monedas o frijoles en grupos de 10 y unidades sueltas; pida a su estudiante decir el número total.',
          'Pregunte "¿Cuánto falta para llegar a 10?" con números pequeños durante el desayuno o en camino a la escuela.',
        ],
        mul: [
          'Busquen arreglos en casa (cartones de huevos, baldosas, ventanas) y digan la multiplicación que forman.',
          'Separen un número grande en decenas y unidades (por ejemplo, 24 × 3 = 20 × 3 + 4 × 3) antes de sumar.',
        ],
        frac: [
          'Al cocinar o cortar fruta, comparen mitades, cuartos y tercios preguntando cuál parte es más grande y por qué.',
          'Dibujen dos barras del mismo tamaño para comparar fracciones antes de escribir <, = o >.',
        ],
        upper: [
          'Practiquen leyendo un reloj de manecillas y calculando cuántos minutos faltan para la siguiente hora en punto.',
          'Resuelvan acertijos cortos de equilibrio ("Pensé en un número, le sumé 5 y dio 12 — ¿cuál es?") explicando cada paso.',
        ],
        secondary: [
          'Comparen precios unitarios en la tienda (costo por onza o por artículo) o ajusten una receta juntos, comentando por qué multiplicar ambas cantidades mantiene la misma razón.',
          'Estimen el área o el volumen de una habitación o caja, o revisen juntos una gráfica del clima o deportes para comentar la media, la mediana y el rango.',
        ],
      },
    },
    fr: {
      dir: 'ltr',
      headline: 'Note Familiale de Progrès en Mathématiques — ',
      stepFmt: function (step, name, mins, goal) { return 'Étape actuelle : Étape ' + step + ' (' + name + ') · Pratique active hebdomadaire : ' + mins + ' sur ' + goal + ' minutes.'; },
      tipsHeading: 'Idées de 5 minutes à la maison (sans matériel spécial)',
      disclaimer: 'Pratique informelle de mathématiques — ceci ne constitue ni une note scolaire ni un diagnostic.',
      bands: {
        early: [
          'Regroupez de petits objets (pièces, haricots, cubes) en paquets de 10 et unités restantes, puis demandez le total.',
          'Jouez 2 minutes à « Faire 10 » (« Si je dis 7, combien manque-t-il pour arriver à 10 ? ») pendant un trajet.',
        ],
        mul: [
          'Repérez des grilles à la maison (boîtes d’œufs, carreaux, fenêtres) et nommez la multiplication correspondante.',
          'Décomposez une grande multiplication en dizaines et unités (par ex. 24 × 3 = 20 × 3 + 4 × 3) avant d’additionner.',
        ],
        frac: [
          'En cuisinant ou en coupant un fruit, comparez les moitiés, tiers et quarts et expliquez pourquoi moins de coupes donnent de plus grandes parts.',
          'Dessinez deux barres de même longueur pour comparer visuellement deux fractions avant de choisir <, = ou >.',
        ],
        upper: [
          'Lisez ensemble une horloge à aiguilles et calculez combien de minutes il reste avant l’heure suivante.',
          'Posez de courtes énigmes d’équilibre (« J’ai pensé à un nombre, j’ai ajouté 5 et j’ai obtenu 12 — comment inverser ? »).',
        ],
        secondary: [
          'Comparez les prix unitaires au magasin (coût par article ou par unité) ou adaptez une recette ensemble en vérifiant pourquoi multiplier les deux quantités garde le même rapport.',
          'Estimez l’aire ou le volume d’une pièce ou d’une boîte, ou lisez ensemble un graphique météo ou sportif pour discuter de la moyenne, de la médiane et de l’étendue.',
        ],
      },
    },
    pt: {
      dir: 'ltr',
      headline: 'Nota Familiar de Progresso em Matemática — ',
      stepFmt: function (step, name, mins, goal) { return 'Etapa atual: Etapa ' + step + ' (' + name + ') · Prática semanal ativa: ' + mins + ' de ' + goal + ' minutos.'; },
      tipsHeading: 'Ideias de 5 minutos em casa (sem materiais especiais)',
      disclaimer: 'Prática informal de matemática — não substitui nota escolar nem avaliação diagnóstica.',
      bands: {
        early: [
          'Agrupe objetos do dia a dia (moedas, feijões, blocos) em grupos de 10 e unidades soltas e peça para dizer o total.',
          'Brinque 2 minutos de "Completar 10" ("Se eu disser 7, quanto falta para chegar a 10?") no café da manhã ou na caminhada.',
        ],
        mul: [
          'Encontre fileiras em casa (caixas de ovos, azulejos, janelas) e diga a multiplicação correspondente.',
          'Separe multiplicações maiores em dezenas e unidades (por exemplo, 24 × 3 = 20 × 3 + 4 × 3) antes de somar.',
        ],
        frac: [
          'Ao cozinhar ou cortar frutas, compare metades, terços e quartos e converse sobre por que menos cortes fazem pedaços maiores.',
          'Desenhe duas barras do mesmo tamanho para comparar frações visualmente antes de escolher <, = ou >.',
        ],
        upper: [
          'Leiam juntos um relógio de ponteiros e calculem quantos minutos faltam para a próxima hora cheia.',
          'Façam charadas de equilíbrio ("Pensei em um número, somei 5 e deu 12 — como desfazer?") explicando cada passo.',
        ],
        secondary: [
          'Comparem preços unitários no mercado (custo por unidade ou por peso) ou ajustem uma receita juntos, observando por que multiplicar ambas as quantidades mantém a mesma razão.',
          'Estimem a área ou o volume de um cômodo ou caixa, ou analisem juntos um gráfico de clima ou esportes conversando sobre média, mediana e amplitude.',
        ],
      },
    },
    vi: {
      dir: 'ltr',
      headline: 'Ghi Chú Gia Đình Về Tiến Bộ Toán Học — ',
      stepFmt: function (step, name, mins, goal) { return 'Bước hiện tại: Bước ' + step + ' (' + name + ') · Thời gian luyện toán tuần này: ' + mins + ' / ' + goal + ' phút.'; },
      tipsHeading: 'Gợi ý 5 phút tại nhà (không cần đồ dùng đặc biệt)',
      disclaimer: 'Tài liệu luyện toán không chính thức — không dùng để xếp loại hay chẩn đoán.',
      bands: {
        early: [
          'Gom đồ vật hằng ngày (đồng xu, hạt đậu, khối gỗ) thành từng nhóm 10 và phần lẻ rồi hỏi con tổng số là bao nhiêu.',
          'Chơi trò "Gộp thành 10" trong 2 phút ("Nếu bố/mẹ nói 7, cần thêm mấy để đủ 10?") khi ăn sáng hoặc đi bộ.',
        ],
        mul: [
          'Tìm các hàng và cột quanh nhà (vỉ trứng, ô gạch, ô cửa sổ) và gọi tên phép nhân tương ứng.',
          'Tách phép nhân lớn thành hàng chục và hàng đơn vị (ví dụ: 24 × 3 = 20 × 3 + 4 × 3) trước khi cộng lại.',
        ],
        frac: [
          'Khi nấu ăn hoặc cắt trái cây, so sánh 1/2, 1/3 và 1/4 để thấy chia càng ít phần thì mỗi phần càng lớn.',
          'Vẽ hai thanh bằng nhau để so sánh phân số trực quan trước khi chọn dấu <, = hay >.',
        ],
        upper: [
          'Cùng đọc đồng hồ kim và tính xem còn bao nhiêu phút nữa đến giờ tròn kế tiếp.',
          'Chơi câu đố cân bằng ("Nghĩ một số, cộng thêm 5 được 12 — làm ngược lại thế nào?") và giải thích từng bước.',
        ],
        secondary: [
          'So sánh đơn giá khi đi chợ (giá mỗi món hoặc mỗi đơn vị) hay nhân đôi công thức nấu ăn cùng nhau, rồi thảo luận vì sao tỉ lệ vẫn giữ nguyên.',
          'Ước lượng diện tích hay thể tích một căn phòng hoặc chiếc hộp, hoặc cùng xem biểu đồ thời tiết, thể thao để bàn về số trung bình, trung vị và độ phân tán.',
        ],
      },
    },
    zh: {
      dir: 'ltr',
      headline: '家庭数学进展便条 — ',
      stepFmt: function (step, name, mins, goal) { return '当前阶段：第 ' + step + ' 步（' + name + '）· 本周有效数学练习：' + mins + ' / ' + goal + ' 分钟。'; },
      tipsHeading: '家中 5 分钟亲子数学点子（无需特殊材料）',
      disclaimer: '非正式数学练习参考——不作为成绩评定或诊断依据。',
      bands: {
        early: [
          '把日常物品（硬币、豆子、积木）按每 10 个一组分开并数出余下的个位，让孩子说出总数。',
          '在早餐或散步时玩 2 分钟“凑 10”游戏（“我说 7，再加几能凑成 10？”）。',
        ],
        mul: [
          '在家里寻找整齐排列的物品（鸡蛋盒、地砖、窗格），一起说出对应的乘法算式。',
          '把较大乘法拆成整十和个位（例如 24 × 3 = 20 × 3 + 4 × 3）再把结果相加。',
        ],
        frac: [
          '做饭或切水果时，比较二分之一、三分之一和四分之一，讨论为什么切得越少每份越大。',
          '先画两条同样长的条形图来直观比较分数大小，再选择 <、= 或 >。',
        ],
        upper: [
          '一起认读指针时钟，算一算距离下一个整点还有几分钟，或 25 分钟后是几点。',
          '玩天平小谜题（“我想了一个数，加 5 等于 12——怎样一步步倒推出来？”）并口头说清步骤。',
        ],
        secondary: [
          '购物时一起比较单价（每件或每单位价格），或一起按比例增减食谱用量，讨论同乘后比例为何保持不变。',
          '估一估房间或收纳箱的面积与体积，或一起看天气、体育数据图表，聊聊平均数、中位数和极差。',
        ],
      },
    },
    ar: {
      dir: 'rtl',
      headline: 'ملاحظة عائلية حول تقدم الرياضيات — ',
      stepFmt: function (step, name, mins, goal) { return 'الخطوة الحالية: الخطوة ' + step + ' (' + name + ') · وقت التدريب النشط هذا الأسبوع: ' + mins + ' من ' + goal + ' دقيقة.'; },
      tipsHeading: 'أفكار لمدة 5 دقائق في المنزل (بدون أدوات خاصة)',
      disclaimer: 'تدريب رياضيات غير رسمي لتوجيه التعليم — ليس درجة دراسية ولا تشخيصًا.',
      bands: {
        early: [
          'جمّع أشياء يومية (عملات أو حبوب أو مكعبات) في مجموعات من 10 وآحاد متبقية، واطلب من طفلك تسمية المجموع.',
          'العبوا لعبة "إكمال العشرة" لمدة دقيقتين ("إذا قلت 7، كم نحتاج لنصل إلى 10؟") أثناء الإفطار أو المشي.',
        ],
        mul: [
          'ابحثوا عن صفوف متساوية في المنزل (طبق البيض أو البلاط أو النوافذ) واذكروا جملة الضرب المناسبة.',
          'قسّموا الضرب الكبير إلى عشرات وآحاد (مثلًا: 24 × 3 = 20 × 3 + 4 × 3) قبل الجمع.',
        ],
        frac: [
          'أثناء الطبخ أو تقطيع الفاكهة، قارنوا بين النصف والثلث والربع وتحدثوا عن سبب كبر القطع عندما يقل عدد الأجزاء.',
          'ارسموا شريطين متساويين في الطول لمقارنة الكسور بصريًا قبل اختيار < أو = أو >.',
        ],
        upper: [
          'اقرأوا ساعة العقارب معًا واسألوا كم دقيقة تتبقى حتى الساعة الكاملة التالية.',
          'حلّوا ألغاز التوازن السريعة ("فكرت في عدد وأضفت له 5 فأصبح 12 — كيف نعكس العملية؟") مع شرح كل خطوة.',
        ],
        secondary: [
          'قارنوا سعر الوحدة في المتجر (التكلفة لكل قطعة أو وحدة) أو ضاعفوا مقادير وصفة معًا، وناقشوا كيف تتغير الكميتان بالنسبة نفسها.',
          'قدّروا مساحة غرفة أو حجم صندوق، أو اقرأوا معًا رسمًا بيانيًا للطقس أو الرياضة وتحدثوا عن المتوسط والوسيط والمدى.',
        ],
      },
    },
    so: {
      dir: 'ltr',
      headline: 'Qoraalka Horumarka Xisaabta ee Qoyska — ',
      stepFmt: function (step, name, mins, goal) { return 'Tallaabada hadda: Tallaabada ' + step + ' (' + name + ') · Tababarka firfircoon ee toddobaadka: ' + mins + ' oo ka mid ah ' + goal + ' daqiiqo.'; },
      tipsHeading: 'Fikrado 5-daqiiqo ah oo guriga ah (qalab gaar ah looma baahna)',
      disclaimer: 'Tababar xisaab oo aan rasmi ahayn — ma aha buundo ama baaritaan caafimaad.',
      bands: {
        early: [
          'Waxyaabaha guriga (shilin, digir, ama xabbad) u kooxee 10-10 iyo hal-hal soo hara, kadibna weydii wadarta.',
          'Ciyaara ciyaar 2-daqiiqo ah oo "Ka dhig 10" ah ("Haddii aan iraahdo 7, immisa ayaa ka dhiman 10?").',
        ],
        mul: [
          'Guriga ka raadi safaf siman (kartoonka ukunta, daaqadaha, dhoobada) oo sheeg isku-dhufashada u dhiganta.',
          'U kala jejebi isku-dhufashada weyn tobnaad iyo hallaad (tusaale: 24 × 3 = 20 × 3 + 4 × 3) ka hor isku-darka.',
        ],
        frac: [
          'Marka aad wax karinayso ama miro jarayso, is barbardhig nus, saddex-meelood, iyo afar-meelood.',
          'Sawir laba bar oo isku dherer ah si aad u barbardhigto jajabyada ka hor inta aanad dooran <, =, ama >.',
        ],
        upper: [
          'Wada akhriya saacadda gacmaha leh oo xisaabiya daqiiqadaha ka haray saacadda xigta.',
          'Xalliya halxiraale dheellitiran ("Waxaan ku fikiray tiro, waxaan ku daray 5 waxayna noqotay 12 — sidee loo helaa?").',
        ],
        secondary: [
          'Is barbardhiga qiimaha hal xabbo dukaanka ama laba-laaba qiyaasta cunto karinta idinkoo ka wada hadlaya sida saamigu isugu mid u ahaado.',
          'Qiyaasa bedka qol ama mugga sanduuq, ama wada eega jaantus cimilo ama ciyaaro idinkoo ka hadlaya celceliska, dhexda iyo kala fogaanshaha.',
        ],
      },
    },
    ht: {
      dir: 'ltr',
      headline: 'Nòt Fanmi sou Pwogrè Matematik — ',
      stepFmt: function (step, name, mins, goal) { return 'Etap aktyèl: Etap ' + step + ' (' + name + ') · Pratik aktif pou semèn nan: ' + mins + ' sou ' + goal + ' minit.'; },
      tipsHeading: 'Ide 5 minit lakay (pa bezwen materyèl espesyal)',
      disclaimer: 'Pratik matematik enfòmèl pou gide ansèyman — se pa yon nòt lekòl ni yon dyagnostik.',
      bands: {
        early: [
          'Gwoupe ti bagay lakay (pyès monnen, pwa, blòk) pa pake 10 ak inite ki rete, epi mande pitit ou total la.',
          'Jwe yon ti jwèt 2 minit "Fè 10" ("Si mwen di 7, konbyen ki manke pou fè 10?") pandan dejene oswa mache.',
        ],
        mul: [
          'Chèche ranje egal lakay (bwat ze, mozayik, fenèt) epi di miltiplikasyon ki mache avèk yo.',
          'Separe gwo miltiplikasyon an dizèn ak inite (pa egzanp, 24 × 3 = 20 × 3 + 4 × 3) anvan ou adisyone.',
        ],
        frac: [
          'Lè w ap kwit manje oswa koupe fwi, konpare mwatye, tyè ak ka epi pale poukisa mwens koupe bay pi gwo moso.',
          'Desine de ba menm longè pou konpare fraksyon ak je ou anvan ou chwazi <, = oswa >.',
        ],
        upper: [
          'Li yon revèy ak zegwi ansanm epi kalkile konbyen minit ki rete anvan pwochen èdtan an.',
          'Jwe ti devinèt balans ("Mwen panse ak yon nimewo, mwen ajoute 5 epi li bay 12 — ki jan pou nou defè sa?").',
        ],
        secondary: [
          'Konpare pri pou chak inite nan mache a oswa double yon resèt ansanm, epi pale sou fason toulede kantite yo grandi nan menm pwopòsyon an.',
          'Estime sifas yon chanm oswa volim yon bwat, oswa li yon grafik meteyo oswa espò ansanm pou diskite mwayèn, medyan ak ekartman.',
        ],
      },
    },
    sw: {
      dir: 'ltr',
      headline: 'Taarifa ya Familia ya Maendeleo ya Hisabati — ',
      stepFmt: function (step, name, mins, goal) { return 'Hatua ya sasa: Hatua ' + step + ' (' + name + ') · Mazoezi hai ya wiki: dakika ' + mins + ' kati ya ' + goal + '.'; },
      tipsHeading: 'Mawazo ya Dakika 5 Nyumbani (Bila Vifaa Maalum)',
      disclaimer: 'Mazoezi yasiyo rasmi ya hisabati — hayaanzishi alama rasmi wala uchunguzi wa kitabibu.',
      bands: {
        early: [
          'Panga vitu vya kila siku (sarafu, maharagwe, vipande) katika mafungu ya 10 na vimoja vilivyobaki, kisha muulize mtoto jumla.',
          'Cheza mchezo wa dakika 2 wa "Fanya 10" ("Nikisema 7, bado ngapi kufikia 10?") wakati wa kiamsha kinywa au matembezi.',
        ],
        mul: [
          'Tafuta safu sawa nyumbani (trei za mayai, vigae, madirisha) na taja mlinganyo wa kuzidisha unaolingana.',
          'Gawanya kuzidisha kukubwa katika makumi na mamoja (mfano, 24 × 3 = 20 × 3 + 4 × 3) kabla ya kujumlisha.',
        ],
        frac: [
          'Unapopika au kukata matunda, linganisha nusu, theluthi na robo na jadili kwa nini vipande vichache huwa vikubwa zaidi.',
          'Chora paa mbili zenye urefu sawa ili kulinganisha sehemu kwa macho kabla ya kuchagua <, = au >.',
        ],
        upper: [
          'Someni saa ya mishale pamoja na uulize ni dakika ngapi zimebaki kufikia saa ijayo.',
          'Chezeni mafumbo mafupi ya usawa ("Nilifikiria namba, nikaongeza 5 ikawa 12 — tunaipataje?") mkieleza kila hatua.',
        ],
        secondary: [
          'Linganisheni bei ya kitu kimoja dukani au zidisha kipimo cha mapishi pamoja, mkijadili jinsi uwiano unavyobaki sawa.',
          'Kadirieni eneo la chumba au ujazo wa kisanduku, au someni chati ya hali ya hewa au michezo pamoja mkizungumzia wastani, thamani ya kati na upeo.',
        ],
      },
    },
    fa: {
      dir: 'rtl',
      headline: 'یادداشت خانوادگی پیشرفت ریاضی — ',
      stepFmt: function (step, name, mins, goal) { return 'مرحله فعلی: گام ' + step + ' (' + name + ') · تمرین فعال هفتگی: ' + mins + ' از ' + goal + ' دقیقه.'; },
      tipsHeading: 'ایده‌های ۵ دقیقه‌ای در خانه (بدون نیاز به وسایل خاص)',
      disclaimer: 'تمرین غیررسمی ریاضی برای هدایت آموزش — نمره رسمی یا تشخیص بالینی محسوب نمی‌شود.',
      bands: {
        early: [
          'وسایل روزمره (سکه، لوبیا یا مکعب) را در دسته‌های ۱۰تایی و یکی‌های باقی‌مانده بچینید و از فرزندتان جمع کل را بپرسید.',
          'بازی ۲ دقیقه‌ای «ساختن ۱۰» انجام دهید («اگر بگویم ۷، چند تا کم دارد تا ۱۰ شود؟») هنگام صبحانه یا پیاده‌روی.',
        ],
        mul: [
          'ردیف‌های منظم خانه (شانه تخم‌مرغ، کاشی، پنجره) را پیدا کنید و عبارت ضرب متناظر را بگویید.',
          'ضرب‌های بزرگ‌تر را به دهگان و یکان بشکنید (مثلاً ۲۴ × ۳ = ۲۰ × ۳ + ۴ × ۳) و سپس جمع کنید.',
        ],
        frac: [
          'هنگام آشپزی یا برش میوه، نیم، یک‌سوم و یک‌چهارم را مقایسه کنید و درباره دلیل بزرگ‌تر بودن تکه‌های کمتر گفتگو کنید.',
          'دو نوار هم‌اندازه بکشید تا پیش از انتخاب <، = یا > کسرها را به‌صورت دیداری مقایسه کنید.',
        ],
        upper: [
          'با هم ساعت عقربه‌ای بخوانید و بپرسید چند دقیقه تا ساعت کامل بعدی باقی مانده است.',
          'معماهای کوتاه تعادل حل کنید («عددی در ذهن گرفتم، ۵ تا اضافه کردم شد ۱۲ — چطور برعکسش کنیم؟») و هر گام را توضیح دهید.',
        ],
        secondary: [
          'قیمت واحد کالاها را در فروشگاه مقایسه کنید یا مقدار یک دستور پخت را با هم دو برابر کنید و درباره ثابت ماندن نسبت گفتگو کنید.',
          'مساحت یک اتاق یا حجم یک جعبه را تخمین بزنید، یا با هم نمودار هواشناسی یا ورزشی بخوانید و درباره میانگین، میانه و دامنه تغییرات صحبت کنید.',
        ],
      },
    },
  };

  function getBilingualHelper() {
    if (root && root.AlloPacketStationBilingual) return root.AlloPacketStationBilingual;
    if (typeof require === 'function') {
      try { return require('./packets_station_bilingual.js'); } catch (_) { return null; }
    }
    return null;
  }

  function buildFamilyMathNote(profile, lang) {
    var bank = getBank();
    var req = String(lang || (profile && profile.homeLanguage) || 'en').trim().toLowerCase().replace(/_/g, '-').slice(0, 12);
    var baseReq = req.indexOf('-') > 0 ? req.split('-')[0] : req;
    var hasNative = Object.prototype.hasOwnProperty.call(FAMILY_MATH_TRANSLATIONS, baseReq);
    var bilingual = getBilingualHelper();
    var pack = (!hasNative && baseReq && baseReq !== 'en' && bilingual && typeof bilingual.getLanguagePack === 'function')
      ? bilingual.getLanguagePack(baseReq)
      : null;
    var activeLang = hasNative ? baseReq : (pack ? baseReq : 'en');
    var tr = hasNative ? FAMILY_MATH_TRANSLATIONS[baseReq] : FAMILY_MATH_TRANSLATIONS.en;
    var step = clampStep((profile && profile.currentStep) || 1, bank);
    var ms = bank ? bank.getMilestone(step) : { step: step, name: 'Step ' + step, strand: 'number_place_value' };
    var mins = getWeeklyActiveMinutes(profile);
    var goal = (profile && profile.weeklyGoalMin) || 45;
    var bandKey = step <= 4 ? 'early' : (step <= 6 ? 'mul' : (step <= 8 ? 'frac' : (step <= 13 ? 'upper' : 'secondary')));
    var learner = (profile && profile.learnerCode) || 'MathExplorer1';
    var dir = hasNative ? (tr.dir || 'ltr') : (pack && pack.dir === 'rtl' ? 'rtl' : 'ltr');
    var headline = hasNative
      ? (tr.headline + learner)
      : ((pack && pack.strings && pack.strings.family_note_heading ? (pack.strings.family_note_heading + ' — ') : tr.headline) + learner);
    var tips = tr.bands[bandKey].slice();
    if (!hasNative && pack && pack.strings && pack.strings.family_note) {
      tips.unshift(pack.strings.family_note);
    }
    var topicMap = {
      number_place_value: 'place_value',
      operations_fluency: 'area_model',
      fractions_equivalence: 'fractions',
      measurement_number_line: step === 9 ? 'time' : 'number_line',
      algebraic_thinking: 'algebra',
    };
    var keyTerms = [];
    if (activeLang !== 'en' && bilingual && typeof bilingual.getMathGlossary === 'function') {
      try {
        var gloss = bilingual.getMathGlossary(topicMap[ms.strand] || 'place_value', activeLang);
        if (gloss && Array.isArray(gloss.terms)) {
          keyTerms = gloss.terms.slice(0, 6).map(function (t) {
            return { term: t.term, translation: t.translation, cognate: Boolean(t.cognate) };
          });
        }
      } catch (_) {}
    }
    return {
      lang: activeLang,
      dir: dir,
      headline: headline,
      issuedDate: todayKey(),
      stepLine: tr.stepFmt(ms.step, ms.name, mins, goal),
      tipsHeading: (!hasNative && pack && pack.strings && pack.strings.glossary_heading) ? pack.strings.glossary_heading : tr.tipsHeading,
      tips: tips,
      keyTerms: keyTerms,
      disclaimer: tr.disclaimer,
    };
  }

  function resolveExplicitPathwayStep(sources, bank) {
    var src = sources && typeof sources === 'object' ? sources : {};
    var maxStep = (bank && Array.isArray(bank.MILESTONES)) ? bank.MILESTONES.length : 17;
    var checkInt = function (v) {
      if (v == null || v === '' || typeof v === 'boolean') return 0;
      var n = Number(v);
      return (Number.isInteger(n) && n >= 1 && n <= maxStep) ? n : 0;
    };
    var direct = checkInt(src.pathwayStep);
    if (direct) return direct;
    var pid = String(src.packetId || '');
    var mPid = /guided-math-pathway-step-(\d{1,2})\b/i.exec(pid) || /guided-math-step-(\d{1,2})\b/i.exec(pid);
    if (mPid) {
      var nPid = checkInt(mPid[1]);
      if (nPid) return nPid;
    }
    var title = String(src.title || '');
    var mTitle = /Guided Math Pathway \(Step (\d{1,2})\b/i.exec(title) || /Guided Math Step (\d{1,2})\b/i.exec(title);
    if (mTitle) {
      var nTitle = checkInt(mTitle[1]);
      if (nTitle) return nTitle;
    }
    return 0;
  }

  function resolveDedicatedStudioStep(pidRaw, titleRaw, acc) {
    var pid = String(pidRaw || '').toLowerCase();
    var title = String(titleRaw || '').toLowerCase();
    var hay = pid + ' ' + title;
    if (/\bratio-teach\b|^ratio-teach-/.test(pid) || /\bratio teach studio\b/.test(title)) {
      return { step: 14, label: 'Ratio Teach Studio (' + acc + '% accuracy)' };
    }
    if (/\bcoord-teach\b|^coord-teach-/.test(pid) || /\bcoord(?:inate)?(?: plane)?(?: & slope)? teach studio\b/.test(title)) {
      return { step: 15, label: 'Coordinate Plane & Slope Teach Studio (' + acc + '% accuracy)' };
    }
    if (/\bgeom-teach\b|^geom-teach-/.test(pid) || /\bgeom(?:etry)? teach studio\b/.test(title)) {
      return { step: 16, label: 'Geometry Teach Studio (' + acc + '% accuracy)' };
    }
    if (/\bdata-teach\b|^data-teach-/.test(pid) || /\bdata(?:,?\s*statistics)?(?:\s*&\s*probability)?\s*(?:teach\s*)?studio\b/.test(title)) {
      return { step: 17, label: 'Data & Statistics Teach Studio (' + acc + '% accuracy)' };
    }
    if (/^placeval-teach-/.test(pid)) {
      return { step: acc >= 80 ? 4 : 2, label: 'Place Value Teach Studio (' + acc + '% accuracy)' };
    }
    if (/^areamodel-teach-/.test(pid)) {
      return { step: acc >= 80 ? 6 : 5, label: 'Area Model Teach Studio (' + acc + '% accuracy)' };
    }
    if (/^fraction-teach-/.test(pid)) {
      return { step: acc >= 80 ? 8 : 7, label: 'Fraction Teach Studio (' + acc + '% accuracy)' };
    }
    if (/^numline-teach-/.test(pid)) {
      return { step: acc >= 80 ? 11 : 3, label: 'Number Line Teach Studio (' + acc + '% accuracy)' };
    }
    if (/^time-teach-/.test(pid)) {
      return { step: 9, label: 'Time Teach Studio (' + acc + '% accuracy)' };
    }
    if (/^balance-teach-/.test(pid)) {
      return { step: acc >= 80 ? 13 : 10, label: 'Balance Teach Studio (' + acc + '% accuracy)' };
    }
    if (/^wordprob-teach-/.test(pid)) {
      return { step: acc >= 80 ? 8 : (acc >= 55 ? 6 : 3), label: 'Word Problem Teach Studio (' + acc + '% accuracy)' };
    }
    if (/^math-teach-studio-/.test(pid)) {
      return { step: acc >= 80 ? 5 : 1, label: 'Math Teach Studio (' + acc + '% accuracy)' };
    }
    if (/\bratio-teach\b/.test(hay)) return { step: 14, label: 'Ratio Teach Studio (' + acc + '% accuracy)' };
    if (/\bcoord-teach\b/.test(hay)) return { step: 15, label: 'Coordinate Plane & Slope Teach Studio (' + acc + '% accuracy)' };
    if (/\bgeom-teach\b/.test(hay)) return { step: 16, label: 'Geometry Teach Studio (' + acc + '% accuracy)' };
    if (/\bdata-teach\b/.test(hay)) return { step: 17, label: 'Data & Statistics Teach Studio (' + acc + '% accuracy)' };
    return null;
  }

  function mapExternalMathCsvSession(session) {
    if (!session || !Array.isArray(session.items)) return null;
    var scored = session.items.filter(function (it) { return it && it.attempted && !it.practice; });
    if (!scored.length) return null;
    var correct = scored.filter(function (it) { return it.correct === true; }).length;
    var acc = Math.round((correct / scored.length) * 100);
    var pid = String(session.packetId || '').toLowerCase();
    var title = String(session.title || '').toLowerCase();
    var firstAct = String((scored[0] && scored[0].activity) || '').toLowerCase();
    var acts = scored.map(function (it) { return String(it.activity || '').toLowerCase(); });

    var bank = getBank();
    var maxMsStep = (bank && Array.isArray(bank.MILESTONES)) ? bank.MILESTONES.length : 17;

    var explicitCsvStep = resolveExplicitPathwayStep({
      pathwayStep: session.pathwayStep || (session.packet && session.packet.pathwayStep),
      packetId: session.packetId,
      title: session.title,
    }, bank);
    if (explicitCsvStep) {
      return { step: explicitCsvStep, correct: correct, total: scored.length, label: 'Guided Math Step ' + explicitCsvStep + ' (' + acc + '% accuracy)', isExplicitPathway: true };
    }

    var studioHit = resolveDedicatedStudioStep(session.packetId, session.title, acc);
    if (studioHit) {
      return { step: studioHit.step, correct: correct, total: scored.length, label: studioHit.label };
    }

    if (acts.indexOf('math_placement_item') >= 0 || acts.indexOf('math_placement_summary') >= 0 || pid.indexOf('math-placement') >= 0) {
      var pStep = acc >= 90 ? maxMsStep : (acc >= 85 ? Math.min(maxMsStep, 15) : (acc >= 80 ? Math.min(maxMsStep, 14) : (acc >= 70 ? 11 : (acc >= 50 ? 8 : 6))));
      return { step: pStep, correct: correct, total: scored.length, label: '6–12 Math Placement Check (' + acc + '% accuracy)' };
    }
    if (/^math_sec_/.test(firstAct) || pid.indexOf('math-secondary') >= 0 || acts.some(function (a) { return /^math_sec_/.test(a); })) {
      var sStep = acc >= 90 ? maxMsStep : (acc >= 80 ? Math.min(maxMsStep, 15) : (acc >= 70 ? Math.min(maxMsStep, 14) : (acc >= 50 ? 12 : 10)));
      return { step: sStep, correct: correct, total: scored.length, label: 'Grades 6–12 Math Studio (' + acc + '% accuracy)' };
    }
    if (firstAct === 'math_visual_routine' || acts.indexOf('math_visual_routine') >= 0) {
      var rStep = 3;
      if (/fraction|equiv|benchmark|unit-frac/.test(pid + ' ' + title)) rStep = acc >= 80 ? 8 : 7;
      else if (/area|array|mult|product|factor|div/.test(pid + ' ' + title)) rStep = acc >= 80 ? 6 : 5;
      else if (/clock|time|elapsed/.test(pid + ' ' + title)) rStep = 9;
      else if (/balance|equat|algebra|variable|ratio|slope|linear/.test(pid + ' ' + title)) rStep = acc >= 80 ? 13 : 10;
      else if (/place|ten|regroup|base|hundred|decimal/.test(pid + ' ' + title)) rStep = acc >= 80 ? 4 : 2;
      else if (/integer|negative|line|jump/.test(pid + ' ' + title)) rStep = acc >= 80 ? 11 : 3;
      else rStep = acc >= 80 ? 5 : 3;
      return { step: rStep, correct: correct, total: scored.length, label: 'Math Visual Routine (' + acc + '% accuracy)' };
    }
    var csvActStep = {
      manip_base_ten: acc >= 80 ? 4 : 2,
      manip_number_line: acc >= 80 ? 11 : 3,
      manip_area_model: acc >= 80 ? 6 : 5,
      manip_fraction_bars: acc >= 80 ? 8 : 7,
      manip_clock: 9,
      manip_balance_scale: acc >= 80 ? 13 : 10,
      math_ccc: acc >= 80 ? 5 : 1,
      math_rehearsal: acc >= 80 ? 5 : 1,
      math_computation: acc >= 80 ? 6 : 3,
      missing_number: 10,
      compiled_math: acc >= 80 ? 6 : 3,
      math_studio_check: acc >= 80 ? 6 : 3,
      math_studio_worksheet: acc >= 80 ? 6 : 3,
    };
    if (Object.prototype.hasOwnProperty.call(csvActStep, firstAct)) {
      return { step: csvActStep[firstAct], correct: correct, total: scored.length, label: firstAct.replace(/_/g, ' ') + ' (' + acc + '% accuracy)' };
    }
    if (/^math-studio-/.test(pid)) {
      return { step: acc >= 80 ? 6 : 3, correct: correct, total: scored.length, label: 'Math Intervention Studio (' + acc + '% accuracy)' };
    }
    return null;
  }

  function importExternalMathResults(rawTextOrProfile, maybeRaw) {
    var input = (arguments.length >= 2 && maybeRaw !== undefined) ? maybeRaw : rawTextOrProfile;
    if (detectBackpackMismatch(input) === 'reading') {
      return {
        ok: false,
        domainMismatch: 'reading',
        error: 'That is a Guided Reading Pathway backpack. Open Guided Reading Pathway (packets-pathway.html) to resume it.',
      };
    }
    var txt = (input && typeof input === 'object' && !Array.isArray(input))
      ? JSON.stringify(input)
      : String(input || '').trim();
    if (!txt) return null;
    // 1. Native Guided Math Pathway Backpack
    var bp = importBackpack(txt);
    if (bp) {
      return {
        source: 'backpack',
        profile: bp,
        completedItemIds: Array.isArray(bp.completedItemIds) ? bp.completedItemIds.slice() : [],
        activeMs: Math.max(0, Math.round((Number(bp.activeSeconds) || 0) * 1000)),
        summary: 'Loaded Math Backpack for ' + bp.learnerCode + ' (Step ' + bp.currentStep + ').',
      };
    }
    // 2. JSON take-home result (Manipulatives, Math Placement, Math Facts, or Guided Math Pathway)
    if (txt.charAt(0) === '{') {
      var parsed = null;
      try {
        parsed = JSON.parse(txt, function (k, v) {
          return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v;
        });
      } catch (_) { parsed = null; }
      if (parsed && parsed.kind === 'alloflow-take-home-submission') parsed = parsed.takeHomeResult;
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
      var learner = cleanCode(parsed.learner || parsed.learnerCode || 'MathExplorer1');
      var act = String(parsed.activity || '').toLowerCase();
      var allItems = Array.isArray(parsed.items) ? parsed.items : [];
      var items = allItems.filter(function (it) {
        return it && !it.practice && it.scored !== false && it.attempted !== false && it.done !== false && typeof it.correct === 'boolean';
      });
      var total = items.length;
      var correct = items.filter(function (it) { return it && it.correct === true; }).length;
      if (!total) return null;
      var completedItemIds = [];
      items.forEach(function (it) {
        if (it && it.correct === true) {
          var cid = String(it.itemId || it.id || '').trim();
          if (cid && completedItemIds.indexOf(cid) < 0) completedItemIds.push(cid);
        }
      });
      var activeMs = 0;
      if (parsed.activeMs != null && Number.isFinite(Number(parsed.activeMs)) && Number(parsed.activeMs) >= 0) {
        activeMs = Math.round(Number(parsed.activeMs));
      } else {
        var summedMs = allItems.reduce(function (n, it) {
          var v = it && (it.ms != null ? it.ms : it.timeMs);
          return n + Math.max(0, Math.round(Number(v) || 0));
        }, 0);
        activeMs = summedMs > 0 ? summedMs : Math.max(0, Math.round(Number(parsed.durationMs) || 0));
      }
      var acc = Math.round((correct / total) * 100);
      var recStep = 1;
      var reason = '';
      var bankExt = getBank();
      var maxExtStep = (bankExt && Array.isArray(bankExt.MILESTONES)) ? bankExt.MILESTONES.length : 17;
      var explicitStep = resolveExplicitPathwayStep({
        pathwayStep: (parsed.packet && parsed.packet.pathwayStep) != null ? parsed.packet.pathwayStep : parsed.pathwayStep,
        packetId: (parsed.packet && parsed.packet.id) || parsed.lessonId || '',
        title: parsed.lessonTitle || parsed.title || '',
      }, bankExt);
      var studioMatch = resolveDedicatedStudioStep((parsed.packet && parsed.packet.id) || parsed.lessonId || '', parsed.lessonTitle || parsed.title || '', acc);
      if (explicitStep) {
        recStep = explicitStep;
        reason = 'Opened Step ' + recStep + ' from offline Guided Math results (' + acc + '% accuracy).';
      } else if (act === 'guided_math_pathway' || (parsed.domain === 'math' && Number(parsed.currentStep))) {
        recStep = clampStep(Number(parsed.currentStep || (parsed.packet && parsed.packet.pathwayStep) || items[0].step), bankExt);
        reason = 'Opened Step ' + recStep + ' from math results. To restore full progress, load a backpack.';
      } else if (studioMatch) {
        recStep = clampStep(studioMatch.step, bankExt);
        reason = 'Auto-placed from ' + studioMatch.label + ' -> Step ' + recStep + '.';
      } else if (act === 'math_placement_item' || act === 'math_placement_summary' || String(parsed.measure || '').toLowerCase() === 'hs_math_placement' || items.some(function (it) { return it && (it.activity === 'math_placement_item' || it.activity === 'math_placement_summary'); })) {
        recStep = acc >= 90 ? maxExtStep : (acc >= 85 ? Math.min(maxExtStep, 15) : (acc >= 80 ? Math.min(maxExtStep, 14) : (acc >= 70 ? 11 : (acc >= 50 ? 8 : 6))));
        reason = 'Auto-placed from 6–12 Math Placement Check (' + acc + '% accuracy) -> Step ' + recStep + '.';
      } else if (/^math_sec_/.test(act) || items.some(function (it) { return it && /^math_sec_/.test(String(it.activity || '').toLowerCase()); })) {
        recStep = acc >= 90 ? maxExtStep : (acc >= 80 ? Math.min(maxExtStep, 15) : (acc >= 70 ? Math.min(maxExtStep, 14) : (acc >= 50 ? 12 : 10)));
        reason = 'Auto-placed from Grades 6–12 Math Studio (' + acc + '% accuracy) -> Step ' + recStep + '.';
      } else {
        var firstAct = act || (items[0] && String(items[0].activity || '').toLowerCase()) || '';
        var mapStep = {
          manip_base_ten: acc >= 80 ? 4 : 2,
          manip_number_line: acc >= 80 ? 11 : 3,
          manip_area_model: acc >= 80 ? 6 : 5,
          manip_fraction_bars: acc >= 80 ? 8 : 7,
          manip_clock: 9,
          manip_balance_scale: acc >= 80 ? 13 : 10,
          math_ccc: acc >= 80 ? 5 : 1,
          math_rehearsal: acc >= 80 ? 5 : 1,
          math_computation: acc >= 80 ? 6 : 3,
          missing_number: 10,
        };
        if (!Object.prototype.hasOwnProperty.call(mapStep, firstAct)) return null;
        recStep = mapStep[firstAct];
        reason = 'Auto-placed from ' + firstAct.replace(/_/g, ' ') + ' results (' + acc + '% accuracy) -> Step ' + recStep + '.';
      }
      var prof = createProfile({ learnerCode: learner, startStep: recStep });
      applyPlacement(prof, recStep, { correctCount: correct, totalCount: total });
      return { source: 'result', profile: prof, completedItemIds: completedItemIds, activeMs: activeMs, summary: reason };
    }
    // 3. Standard result CSV and older 15-column downloads. A group file
    // belongs in Add up results, not a single learner's practice session.
    var reader = root && (root.AlloPacketResults || root.AlloPacketResultsReader);
    if (!reader && typeof require === 'function') reader = require('./packets_results_reader.js');
    if (reader && reader.readCsv && !/^learner,domain,step,/i.test(txt)) {
      var data = reader.readCsv(txt);
      if (!data.ok || !data.sessions || data.sessions.length !== 1) return null;
      var session = data.sessions[0];
      var csvCompletedIds = [];
      (Array.isArray(session.items) ? session.items : []).forEach(function (it) {
        if (it && it.attempted && !it.practice && it.correct === true) {
          var cid = String(it.itemId || it.id || '').trim();
          if (cid && csvCompletedIds.indexOf(cid) < 0) csvCompletedIds.push(cid);
        }
      });
      var csvActiveMs = 0;
      if (session.activeMs != null && Number.isFinite(Number(session.activeMs)) && Number(session.activeMs) >= 0) {
        csvActiveMs = Math.round(Number(session.activeMs));
      } else if (session.activeS != null && Number.isFinite(Number(session.activeS)) && Number(session.activeS) >= 0) {
        csvActiveMs = Math.round(Number(session.activeS) * 1000);
      } else {
        var csvItemMs = (Array.isArray(session.items) ? session.items : []).reduce(function (n, it) {
          var v = it && (it.timeMs != null ? it.timeMs : it.ms);
          return n + Math.max(0, Math.round(Number(v) || 0));
        }, 0);
        csvActiveMs = csvItemMs > 0 ? csvItemMs : Math.max(0, Math.round((Number(session.durationS) || 0) * 1000));
      }
      var explicitCsv = resolveExplicitPathwayStep({
        pathwayStep: session.pathwayStep || (session.packet && session.packet.pathwayStep),
        packetId: session.packetId,
        title: session.title,
      }, getBank());
      if (explicitCsv) {
        if (!session.items.some(function (it) { return it.attempted && !it.practice; })) return null;
        return {
          source: 'csv',
          profile: createProfile({ learnerCode: session.learner, startStep: explicitCsv }),
          completedItemIds: csvCompletedIds,
          activeMs: csvActiveMs,
          summary: 'Opened Step ' + explicitCsv + ' from math results. To restore full progress, load a backpack.',
        };
      }
      var mapped = mapExternalMathCsvSession(session);
      if (!mapped) return null;
      var mappedStep = clampStep(mapped.step, getBank());
      var mappedProf = createProfile({ learnerCode: session.learner, startStep: mappedStep });
      applyPlacement(mappedProf, mappedStep, { correctCount: mapped.correct, totalCount: mapped.total });
      return {
        source: 'csv',
        profile: mappedProf,
        completedItemIds: csvCompletedIds,
        activeMs: csvActiveMs,
        summary: 'Auto-placed from ' + mapped.label + ' CSV -> Step ' + mappedStep + '.',
      };
    }
    var lines = txt.split(/\r?\n/).filter(Boolean);
    if (lines.length >= 2 && /^learner,domain,step,/i.test(lines[0])) {
      var firstCols = lines[1].split(',');
      var dom = String(firstCols[1] || '').replace(/^"|"$/g, '').trim().toLowerCase();
      if (dom === 'math') {
        var who = cleanCode(String(firstCols[0] || '').replace(/^["']|["']$/g, ''));
        var maxStep = 1;
        for (var r = 1; r < lines.length; r += 1) {
          var cols = lines[r].split(',');
          if (cleanCode(String(cols[0] || '').replace(/^["']|["']$/g, '')) !== who ||
              String(cols[1] || '').replace(/^"|"$/g, '').trim().toLowerCase() !== 'math') return null;
          var sNum = Number(String(cols[2] || '').replace(/^"|"$/g, ''));
          if (isFinite(sNum) && sNum > maxStep) maxStep = sNum;
        }
        var cStep = clampStep(maxStep, getBank());
        var csvProf = createProfile({ learnerCode: who, startStep: cStep });
        return { source: 'csv', profile: csvProf, completedItemIds: [], activeMs: 0, summary: 'Loaded Guided Math Pathway CSV for ' + who + ' (Step ' + cStep + ').' };
      }
    }
    return null;
  }

  function buildOfflineStepBundle(profile, step, options) {
    var bank = getBank();
    if (!bank) return null;
    var opts = options || {};
    var s = clampStep(step || (profile && profile.currentStep) || 1, bank);
    var ms = bank.getMilestone(s);
    if (!ms) return null;
    var rawItems = (Array.isArray(opts.items) && opts.items.length)
      ? opts.items
      : ((Array.isArray(opts.extraItems) && opts.extraItems.length) ? opts.extraItems : (ms.items || []));
    var order = [];
    var grouped = Object.create(null);
    rawItems.forEach(function (it) {
      if (!it || typeof it !== 'object') return;
      var act = String(it.activity || 'manip_fraction_bars').trim();
      if (!grouped[act]) {
        grouped[act] = [];
        order.push(act);
      }
      grouped[act].push(JSON.parse(JSON.stringify(it)));
    });

    var spiralBlock = null;
    if (profile && opts.includeSpiralWarmup !== false) {
      var revStep = 0;
      var revExcludeId = '';
      var dueRet = getDueReviews(profile, opts.now);
      for (var dr = 0; dr < dueRet.length; dr++) {
        var rRec = dueRet[dr];
        if (!rRec || rRec.step === s) continue;
        var blockedRet = (profile.needsTeacherQueue || []).some(function (a) { return a && !a.resolved && a.step === rRec.step; });
        if (blockedRet) continue;
        revStep = rRec.step;
        revExcludeId = rRec.itemId || '';
        break;
      }
      if (!revStep) {
        var dueSp = getDueSpiralMilestones(profile, opts.now);
        for (var ds = 0; ds < dueSp.length; ds++) {
          var spSt = dueSp[ds];
          if (!spSt || spSt.step === s) continue;
          var blockedSp = (profile.needsTeacherQueue || []).some(function (a) { return a && !a.resolved && a.step === spSt.step; });
          if (blockedSp) continue;
          revStep = spSt.step;
          break;
        }
      }
      if (revStep) {
        var revMs = bank.getMilestone(revStep);
        var revItem = pickFreshForStep(bank, profile, revStep, revExcludeId, opts.now)
          || (revMs && (revMs.items || []).find(function (it) { return it && it.id !== revExcludeId; }))
          || (revMs && revMs.items && revMs.items[0]);
        if (revItem) {
          var revAct = String(revItem.activity || 'manip_number_line').trim();
          var revTitle = humanActivityTitle(revAct);
          spiralBlock = {
            id: 'b0',
            activity: revAct,
            title: 'Warm-Up Review (Step ' + revStep + '): ' + revTitle,
            isSpiralWarmup: true,
            reviewStep: revStep,
            step: revStep,
            items: [Object.assign({}, JSON.parse(JSON.stringify(revItem)), {
              _isSpacedReview: true,
              _isSpiralReview: true,
            })],
          };
        }
      }
    }

    var blocks = [];
    if (spiralBlock) blocks.push(spiralBlock);
    order.forEach(function (act) {
      blocks.push({
        id: 'b' + (blocks.length + 1),
        activity: act,
        title: humanActivityTitle(act),
        isSpiralWarmup: false,
        step: s,
        items: grouped[act],
      });
    });
    if (spiralBlock) {
      blocks.forEach(function (blk, idx) { blk.id = 'b' + (idx + 1); });
    }

    var activityTitles = {};
    blocks.forEach(function (blk) {
      activityTitles[blk.activity] = humanActivityTitle(blk.activity);
    });

    var capstones = (typeof bank.getCapstoneForStep === 'function' ? bank.getCapstoneForStep(s) : []).map(function (c) {
      return JSON.parse(JSON.stringify(c));
    });

    var labelMode = opts.labelMode === 'always' || opts.labelMode === 'never' ? opts.labelMode : 'after';

    return {
      step: ms.step,
      milestoneName: ms.name,
      strand: ms.strand,
      title: 'Guided Math Step ' + ms.step + ': ' + ms.name,
      learnerCode: cleanCode(profile && profile.learnerCode, 'MathExplorer1'),
      homeLanguage: (profile && typeof profile.homeLanguage === 'string' && profile.homeLanguage) ? profile.homeLanguage : 'en',
      labelMode: labelMode,
      miniLessonTitle: ms.miniLessonTitle || '',
      miniLessonSteps: Array.isArray(ms.miniLessonSteps) ? ms.miniLessonSteps.slice() : [],
      skillBuilderPrompts: Array.isArray(ms.skillBuilderPrompts) ? ms.skillBuilderPrompts.slice() : [],
      studioHref: ms.studioHref || 'packets-math-studio.html',
      studioLabel: ms.studioLabel || 'Math Intervention Studio',
      primaryActivity: blocks.length ? blocks[0].activity : 'manip_fraction_bars',
      activityTitles: activityTitles,
      hasSpiralWarmup: Boolean(spiralBlock),
      spiralWarmupStep: spiralBlock ? spiralBlock.reviewStep : null,
      blocks: blocks,
      capstones: capstones,
    };
  }

  var STRATEGY_BY_STEP = {
    1: 'strat-number-line',
    2: 'strat-place-value',
    3: 'strat-number-line',
    4: 'strat-place-value',
    5: 'strat-area-model',
    6: 'strat-area-model',
    7: 'strat-fractions',
    8: 'strat-fractions',
    9: 'strat-clock',
    10: 'strat-balance',
    11: 'strat-number-line',
    12: 'strat-area-model',
    13: 'strat-balance',
    14: 'strat-ratios',
    15: 'strat-slope',
    16: 'strat-geometry',
    17: 'strat-data-stats',
  };

  function sanitizeSkillBuilderText(raw) {
    return cleanText(raw, 400)
      .replace(/\bbenchmarks\b/gi, function (m) { return m.charAt(0) === 'B' ? 'Reference Points' : 'reference points'; })
      .replace(/\bbenchmark\b/gi, function (m) { return m.charAt(0) === 'B' ? 'Reference Point' : 'reference point'; })
      .replace(/\btick mark\b/gi, 'mark')
      .replace(/\btick interval\b/gi, 'interval');
  }

  function formatItemAnswer(item) {
    if (!item || typeof item !== 'object') return '';
    if (item.activity === 'manip_fraction_bars' && item.forbidDenom && Number(item.targetNum) > 0 && Number(item.targetDen) > 0) {
      var sd = Number(item.startDenom) || 0;
      var td = Number(item.targetDen);
      var tn = Number(item.targetNum);
      if (sd > 0 && sd !== Number(item.forbidDenom) && sd % td === 0) {
        return (tn * (sd / td)) + '/' + sd + ' (equivalent to ' + tn + '/' + td + ')';
      }
    }
    return cleanText(item.target || item.word, 80);
  }

  function findStrategyCardForStep(bank, step, strand) {
    var cards = (bank && Array.isArray(bank.STRATEGY_CARDS)) ? bank.STRATEGY_CARDS : [];
    var wantedId = STRATEGY_BY_STEP[step] || '';
    var i;
    if (wantedId) {
      for (i = 0; i < cards.length; i++) {
        if (cards[i] && cards[i].id === wantedId) return cards[i];
      }
    }
    for (i = 0; i < cards.length; i++) {
      if (cards[i] && cards[i].step === step) return cards[i];
    }
    for (i = 0; i < cards.length; i++) {
      if (cards[i] && cards[i].strand === strand) return cards[i];
    }
    return cards[0] || null;
  }

  function findStrandLabel(bank, strandId) {
    var strands = (bank && Array.isArray(bank.STRANDS)) ? bank.STRANDS : [];
    for (var i = 0; i < strands.length; i++) {
      if (strands[i] && strands[i].id === strandId) return strands[i].label || strandId;
    }
    return strandId || 'Math';
  }

  function buildSkillBuilderSheet(stepOrAlert, options) {
    var bank = getBank();
    if (!bank || !Array.isArray(bank.MILESTONES) || !bank.MILESTONES.length) return null;
    var opts = (options && typeof options === 'object') ? options : {};
    var task = (stepOrAlert && typeof stepOrAlert === 'object' && !Array.isArray(stepOrAlert)) ? stepOrAlert : {};
    var rawStep = (typeof stepOrAlert === 'number' || typeof stepOrAlert === 'string')
      ? Number(stepOrAlert)
      : Number(task.step || opts.step || task.currentStep || 1);
    var step = clampStep(rawStep, bank);
    var ms = bank.getMilestone(step);
    if (!ms) return null;

    var tier = step <= 10 ? 'Core CRA' : (step <= 13 ? 'Bridge' : 'Secondary');
    var strategyCard = findStrategyCardForStep(bank, step, ms.strand);
    var msItems = Array.isArray(ms.items) ? ms.items.slice() : [];

    var wantedItemId = cleanText(opts.itemId || task.itemId, 120);
    var modelIdx = 0;
    if (wantedItemId) {
      for (var mi = 0; mi < msItems.length; mi++) {
        if (msItems[mi] && msItems[mi].id === wantedItemId) {
          modelIdx = mi;
          break;
        }
      }
    }
    var modelItem = msItems[modelIdx] || msItems[0] || null;

    var miscCode = cleanText(
      (opts.misconception && opts.misconception.code) || opts.misconceptionCode || task.misconceptionCode || '',
      64
    );
    var miscLabel = cleanText(
      (opts.misconception && opts.misconception.label) || opts.misconceptionLabel || task.misconceptionLabel || '',
      120
    );
    var miscNote = cleanText(
      (opts.misconception && opts.misconception.teacherNote) || opts.misconceptionNote || task.misconceptionNote || '',
      240
    );
    var firstResp = cleanText(opts.firstResponse || task.firstResponse || task.lastResponse || task.response || '', 80);
    var expectedResp = cleanText(
      opts.expectedResponse || task.expectedResponse || (modelItem ? formatItemAnswer(modelItem) : ''),
      80
    );
    var catalogMeta = (miscCode && Object.prototype.hasOwnProperty.call(MISCONCEPTION_CATALOG, miscCode))
      ? MISCONCEPTION_CATALOG[miscCode]
      : null;
    if (!catalogMeta && firstResp && modelItem) {
      var inferred = diagnoseMathResponse(modelItem, firstResp, []);
      if (inferred && inferred.code) {
        catalogMeta = MISCONCEPTION_CATALOG[inferred.code] || inferred;
        if (!miscCode) miscCode = inferred.code;
      }
    }
    var resolvedLabel = miscLabel || (catalogMeta ? catalogMeta.label : '');
    var resolvedNote = miscNote || (catalogMeta ? catalogMeta.teacherNote : '');
    var resolvedClue = catalogMeta ? catalogMeta.guidedClue : '';

    var hasDiagnosticContext = Boolean(resolvedLabel || resolvedNote || firstResp || task.itemId || task.id);
    var observedContrast = '';
    var observedDiagnostic = null;
    if (hasDiagnosticContext) {
      var contrastParts = [];
      if (resolvedLabel) contrastParts.push('Pattern noted: ' + sanitizeSkillBuilderText(resolvedLabel) + '.');
      if (firstResp && expectedResp) {
        contrastParts.push('Learner entered "' + firstResp + '" instead of "' + expectedResp + '".');
      } else if (firstResp) {
        contrastParts.push('Learner entered "' + firstResp + '".');
      }
      if (resolvedNote) contrastParts.push(sanitizeSkillBuilderText(resolvedNote));
      if (resolvedClue) contrastParts.push('Coaching focus: ' + sanitizeSkillBuilderText(resolvedClue));
      if (!contrastParts.length) {
        contrastParts.push('Compare the learner\'s visual model side by side with the target representation before moving to symbols.');
      }
      observedContrast = contrastParts.join(' ');
      observedDiagnostic = {
        code: miscCode,
        label: sanitizeSkillBuilderText(resolvedLabel),
        firstResponse: firstResp,
        expectedResponse: expectedResp,
        guidedClue: sanitizeSkillBuilderText(resolvedClue),
        teacherNote: sanitizeSkillBuilderText(resolvedNote),
      };
    }

    var warmUpParts = [];
    if (strategyCard) {
      warmUpParts.push('1-Minute Concrete/Visual Warm-Up (' + sanitizeSkillBuilderText(strategyCard.title) + '):');
      warmUpParts.push(sanitizeSkillBuilderText(strategyCard.concrete));
      warmUpParts.push(sanitizeSkillBuilderText(strategyCard.visual));
      if (strategyCard.watchFor) warmUpParts.push('Watch for: ' + sanitizeSkillBuilderText(strategyCard.watchFor));
    } else {
      warmUpParts.push('1-Minute Concrete/Visual Warm-Up (' + ms.name + '):');
      if (Array.isArray(ms.miniLessonSteps) && ms.miniLessonSteps[0]) warmUpParts.push(sanitizeSkillBuilderText(ms.miniLessonSteps[0]));
      if (Array.isArray(ms.miniLessonSteps) && ms.miniLessonSteps[1]) warmUpParts.push(sanitizeSkillBuilderText(ms.miniLessonSteps[1]));
    }
    var warmUpHook = warmUpParts.join(' ');

    var craSteps = (Array.isArray(ms.miniLessonSteps) && ms.miniLessonSteps.length)
      ? ms.miniLessonSteps.map(function (st) { return sanitizeSkillBuilderText(st); })
      : [
          'Concrete: ' + (strategyCard ? sanitizeSkillBuilderText(strategyCard.concrete) : ('Build a hands-on model for ' + ms.name + '.')),
          'Visual: ' + (strategyCard ? sanitizeSkillBuilderText(strategyCard.visual) : ('Sketch and label the visual model for ' + ms.name + '.')),
          'Abstract: ' + (strategyCard ? sanitizeSkillBuilderText(strategyCard.abstract) : ('Connect the visual model to standard math notation.')),
        ];
    var modelAnswer = modelItem ? formatItemAnswer(modelItem) : '';
    var modelWorked = (modelItem && modelItem.workedExample)
      ? sanitizeSkillBuilderText(modelItem.workedExample)
      : ('Walk step by step from the visual model to ' + (modelAnswer || 'the solution') + '.');
    var iDoModel = {
      title: sanitizeSkillBuilderText(ms.miniLessonTitle || ('Model ' + ms.name)),
      activity: modelItem ? (modelItem.activity || '') : '',
      activityTitle: modelItem ? humanActivityTitle(modelItem.activity) : '',
      problem: modelItem ? sanitizeSkillBuilderText(modelItem.prompt) : ('Model a representative ' + ms.name + ' problem.'),
      answer: modelAnswer,
      steps: craSteps,
      workedExample: modelWorked,
      teacherScript: 'Think aloud: "' + sanitizeSkillBuilderText(ms.miniLessonTitle || ms.name) + '." ' + modelWorked,
    };

    var weDoCandidates = msItems.filter(function (it, idx) { return it && idx !== modelIdx; });
    if (weDoCandidates.length < 3 && typeof bank.generateFreshItems === 'function') {
      var extraWeDo = bank.generateFreshItems(step, 2) || [];
      for (var ew = 0; ew < extraWeDo.length && weDoCandidates.length < 3; ew++) {
        if (extraWeDo[ew]) weDoCandidates.push(extraWeDo[ew]);
      }
    }
    var weDoPrompts = weDoCandidates.slice(0, 3).map(function (it, idx) {
      var cueBase = it.hint ? sanitizeSkillBuilderText(it.hint) : 'Ask the learner to build the model first, then explain each step.';
      var cueTail = (idx === 0 && resolvedClue)
        ? (' Check directly for the observed pattern: ' + sanitizeSkillBuilderText(resolvedClue))
        : (strategyCard && strategyCard.watchFor ? (' Watch for: ' + sanitizeSkillBuilderText(strategyCard.watchFor)) : '');
      return {
        index: idx + 1,
        itemId: it.id || ('wedo-s' + step + '-' + (idx + 1)),
        activity: it.activity || '',
        activityTitle: humanActivityTitle(it.activity),
        prompt: sanitizeSkillBuilderText(it.prompt),
        coachingCue: cueBase + cueTail,
        answer: formatItemAnswer(it),
        workedExample: sanitizeSkillBuilderText(it.workedExample || ''),
      };
    });

    var usedWords = Object.create(null);
    msItems.forEach(function (it) {
      if (it && it.word) usedWords[String(it.word).toLowerCase()] = true;
    });
    var freshPool = typeof bank.generateFreshItems === 'function' ? (bank.generateFreshItems(step, 1) || []) : [];
    var youDoStepItem = null;
    for (var fi = 0; fi < freshPool.length; fi++) {
      var cand = freshPool[fi];
      if (!cand) continue;
      if (modelItem && cand.activity === modelItem.activity && !usedWords[String(cand.word || '').toLowerCase()]) {
        youDoStepItem = cand;
        break;
      }
    }
    if (!youDoStepItem) {
      for (var fi2 = 0; fi2 < freshPool.length; fi2++) {
        if (freshPool[fi2] && !usedWords[String(freshPool[fi2].word || '').toLowerCase()]) {
          youDoStepItem = freshPool[fi2];
          break;
        }
      }
    }
    if (!youDoStepItem) youDoStepItem = freshPool[0] || msItems[msItems.length - 1] || modelItem;

    var capList = typeof bank.getCapstoneForStep === 'function' ? (bank.getCapstoneForStep(step) || []) : [];
    var capIdx = (Number.isInteger(opts.capstoneIndex) && opts.capstoneIndex >= 0 && opts.capstoneIndex < capList.length)
      ? opts.capstoneIndex
      : 0;
    var capItem = capList[capIdx] || capList[0] || null;

    var youDoProblems = [];
    if (youDoStepItem) {
      youDoProblems.push({
        index: 1,
        type: 'step_item',
        itemId: youDoStepItem.id || ('youdo-s' + step + '-1'),
        activity: youDoStepItem.activity || '',
        activityTitle: humanActivityTitle(youDoStepItem.activity),
        prompt: sanitizeSkillBuilderText(youDoStepItem.prompt),
        hint: sanitizeSkillBuilderText(youDoStepItem.hint || ''),
        answer: formatItemAnswer(youDoStepItem),
        workedExample: sanitizeSkillBuilderText(youDoStepItem.workedExample || ''),
      });
    }
    if (capItem) {
      youDoProblems.push({
        index: youDoProblems.length + 1,
        type: 'capstone_transfer',
        itemId: capItem.id || ('youdo-s' + step + '-2'),
        schema: sanitizeSkillBuilderText(capItem.schema || 'Word-Problem Transfer'),
        prompt: sanitizeSkillBuilderText(capItem.prompt),
        choices: Array.isArray(capItem.choices) ? capItem.choices.slice() : [],
        hint: sanitizeSkillBuilderText(capItem.hint || ''),
        answer: cleanText(capItem.answer, 80),
        workedExample: sanitizeSkillBuilderText(capItem.explain || ''),
      });
    }

    var weDoAnswers = weDoPrompts.map(function (wp) {
      return {
        index: wp.index,
        type: 'we_do',
        label: 'We Do #' + wp.index + (wp.activityTitle ? (' (' + wp.activityTitle + ')') : ' (Guided Practice)'),
        itemId: wp.itemId,
        answer: wp.answer,
        explanation: wp.workedExample || wp.coachingCue || wp.answer,
      };
    });

    var youDoAnswers = youDoProblems.map(function (prob) {
      return {
        index: prob.index,
        type: prob.type,
        label: prob.type === 'capstone_transfer'
          ? ('You Do #' + prob.index + ' (Word-Problem Transfer)')
          : ('You Do #' + prob.index + ' (Skill Check)'),
        itemId: prob.itemId,
        answer: prob.answer,
        explanation: prob.workedExample || prob.hint || prob.answer,
      };
    });

    var answerKey = weDoAnswers.concat(youDoAnswers);

    var sayAloudCue = sanitizeSkillBuilderText(
      'Say: "Today we will spend five minutes practicing ' + ms.name + ' — watch how I '
      + (ms.miniLessonTitle ? ms.miniLessonTitle.toLowerCase() : ('model ' + ms.name.toLowerCase()))
      + ', then we will do three together before you try two on your own."'
    );
    var stuckTrigger = firstResp
      ? ('hesitates or enters "' + firstResp + '"')
      : (resolvedLabel ? ('hesitates or shows ' + sanitizeSkillBuilderText(resolvedLabel).toLowerCase()) : 'hesitates or guesses quickly');
    var stuckReply = resolvedClue
      ? (sanitizeSkillBuilderText(resolvedClue) + ' Let us show it on the visual model together.')
      : (strategyCard && strategyCard.watchFor
        ? (sanitizeSkillBuilderText(strategyCard.watchFor) + ' Let us walk through the visual step together.')
        : 'Let us build the concrete model first, then check each step together.');
    var ifStuckCue = sanitizeSkillBuilderText('If student ' + stuckTrigger + ', say: "' + stuckReply + '"');
    var exitRule = '2 of 2 unprompted on You Do = check Independent; otherwise check Revisit Tomorrow';

    return {
      step: ms.step,
      tier: tier,
      title: '5-Minute CRA Skill Builder: Step ' + ms.step + ' — ' + ms.name,
      milestoneName: ms.name,
      strand: ms.strand,
      strandLabel: findStrandLabel(bank, ms.strand),
      studioHref: cleanText(task.studioHref, 160) || ms.studioHref || 'packets-math-studio.html',
      studioLabel: cleanText(task.studioLabel, 120) || ms.studioLabel || 'Math Intervention Studio',
      learnerCode: cleanText(opts.learnerCode || task.learnerCode || '', 40),
      warmUpHook: warmUpHook,
      sayAloudCue: sayAloudCue,
      ifStuckCue: ifStuckCue,
      exitRule: exitRule,
      observedContrast: observedContrast,
      observedDiagnostic: observedDiagnostic,
      iDoModel: iDoModel,
      weDoPrompts: weDoPrompts,
      youDoProblems: youDoProblems,
      weDoAnswers: weDoAnswers,
      youDoAnswers: youDoAnswers,
      answerKey: answerKey,
      disclaimer: DISCLAIMER,
    };
  }

  function buildMilestoneCertificate(profile, step) {
    var bank = getBank();
    var ms = bank ? bank.getMilestone(step || profile.currentStep) : { step: 1, name: 'Step 1', strand: 'number_place_value' };
    return {
      headline: 'Math Milestone Certificate',
      learnerCode: profile.learnerCode,
      statement: 'Completed Step ' + ms.step + ' (' + ms.name + ') on the AlloFlow Guided Math Pathway.',
      issuedDate: todayKey(),
      disclaimer: DISCLAIMER,
    };
  }

  var api = {
    SCHEMA_VERSION: SCHEMA_VERSION,
    BACKPACK_KIND: BACKPACK_KIND,
    STORAGE_KEY: STORAGE_KEY,
    MAX_MICRO_LESSON_CYCLES: MAX_MICRO_LESSON_CYCLES,
    CHECK_OBSERVATIONS: CHECK_OBSERVATIONS,
    RETENTION_DAYS: RETENTION_DAYS,
    SPIRAL_REVIEW_INTERVALS: SPIRAL_REVIEW_INTERVALS,
    FAMILY_MATH_LANGUAGES: Object.keys(FAMILY_MATH_TRANSLATIONS),
    DISCLAIMER: DISCLAIMER,
    createProfile: createProfile,
    getUnlockedSteps: getUnlockedSteps,
    getDueSpiralMilestones: getDueSpiralMilestones,
    startPlacement: startPlacement,
    recordPlacementAnswer: recordPlacementAnswer,
    applyPlacement: applyPlacement,
    createBranchState: createBranchState,
    pickNextItem: pickNextItem,
    diagnoseMathResponse: diagnoseMathResponse,
    evaluateAttempt: evaluateAttempt,
    isPracticeRepeat: isPracticeRepeat,
    scheduleRetention: scheduleRetention,
    getDueReviews: getDueReviews,
    recordTeacherCheck: recordTeacherCheck,
    recordAdHocTeacherCheck: recordAdHocTeacherCheck,
    completeTeacherCheck: completeTeacherCheck,
    resolveTeacherAlert: resolveTeacherAlert,
    buildRtiLogRows: buildRtiLogRows,
    recordActiveSeconds: recordActiveSeconds,
    getWeeklyActiveMinutes: getWeeklyActiveMinutes,
    buildTakeHomeResult: buildTakeHomeResult,
    holdReturn: returns.hold,
    markReturned: returns.markReturned,
    buildCsvExport: buildCsvExport,
    detectBackpackMismatch: detectBackpackMismatch,
    compactForCloudSync: compactForCloudSync,
    exportBackpack: exportBackpack,
    importBackpack: importBackpack,
    importExternalMathResults: importExternalMathResults,
    buildSkillBuilderSheet: buildSkillBuilderSheet,
    buildAutomaticityWarmup: buildAutomaticityWarmup,
    recordWarmupSprint: recordWarmupSprint,
    buildFamilyMathNote: buildFamilyMathNote,
    summarizeDiagnostics: summarizeDiagnostics,
    recordCapstoneAttempt: recordCapstoneAttempt,
    buildOfflineStepBundle: buildOfflineStepBundle,
    buildMilestoneCertificate: buildMilestoneCertificate,
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.AlloMathPathway = api;
})(typeof window !== 'undefined' ? window : globalThis);
