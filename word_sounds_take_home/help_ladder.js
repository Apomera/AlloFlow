// Fixed, rule-based help ladder for AlloFlow Packets sound skills activities
// (blending, segmentation, isolation, counting, manipulation).
// Pure functions only: no DOM, no timers, no randomness, no network, no AI.
//
// Exports: module.exports (Node / bundler) and window.AlloPacketHelpLadder (browser).
(function (root) {
  'use strict';

  // Single table of timings and playback settings (one edit, one test).
  var TIMINGS = Object.freeze({
    slowRate: 0.7,
    slowFallbackGapMs: 250,
    blendNormalGapMs: 600,
    blendCloserGapMs: 250,
    modelBoxGapMs: 380,
    modelWordGapMs: 300,
  });

  var FULL_STEPS = Object.freeze(['again', 'slower', 'cue', 'model']);
  var SHORT_STEPS = Object.freeze(['again', 'model']);

  var STEP_LEVELS = Object.freeze({
    none: 0,
    again: 1,
    slower: 2,
    cue: 3,
    model: 4,
    not_yet: 5,
  });

  var STEP_STUDENT_LABELS = Object.freeze({
    again: 'Listen again',
    slower: 'Slower',
    cue: 'Here is the first sound',
    model: 'Watch and listen',
  });

  var LEVEL_TEACHER_LABELS = Object.freeze({
    0: 'Right with no help',
    1: 'Needed listen again',
    2: 'Needed slower',
    3: 'Needed the first cue',
    4: 'Needed show me',
    5: 'Not yet',
  });

  var LADDER_ACTIVITIES = Object.freeze([
    'blending',
    'segmentation',
    'isolation',
    'counting',
    'manipulation',
  ]);

  var PRESETS = Object.freeze({
    practice: Object.freeze({ mode: 'practice', before: true, afterMiss: true, afterItem: true, ladder: 'full' }),
    dynamic: Object.freeze({ mode: 'dynamic', before: false, afterMiss: true, afterItem: true, ladder: 'full' }),
    check: Object.freeze({ mode: 'check', before: false, afterMiss: false, afterItem: false, ladder: 'none' }),
  });

  function supportsLadder(activityId) {
    return LADDER_ACTIVITIES.indexOf(String(activityId || '')) >= 0;
  }

  function normalizePlan(plan) {
    if (!plan || typeof plan !== 'object') return null;
    var mode = String(plan.mode || '').toLowerCase();
    var ladderChoice = plan.ladder === 'short' ? 'short' : (plan.ladder === 'none' ? 'none' : 'full');
    if (mode === 'practice') {
      return { mode: 'practice', before: true, afterMiss: true, afterItem: true, ladder: ladderChoice === 'short' ? 'short' : 'full' };
    }
    if (mode === 'dynamic') {
      return { mode: 'dynamic', before: false, afterMiss: true, afterItem: true, ladder: ladderChoice === 'short' ? 'short' : 'full' };
    }
    if (mode === 'check') {
      return { mode: 'check', before: false, afterMiss: false, afterItem: false, ladder: 'none' };
    }
    if (mode === 'custom') {
      var afterMiss = !!plan.afterMiss;
      return {
        mode: 'custom',
        before: !!plan.before,
        afterMiss: afterMiss,
        afterItem: !!plan.afterItem,
        ladder: afterMiss ? (ladderChoice === 'short' ? 'short' : 'full') : 'none',
      };
    }
    return null;
  }

  function stepsFor(plan) {
    var p = normalizePlan(plan);
    if (!p || p.mode === 'check' || !p.afterMiss || p.ladder === 'none') return [];
    return p.ladder === 'short' ? SHORT_STEPS.slice() : FULL_STEPS.slice();
  }

  function nextStep(plan, record) {
    var p = normalizePlan(plan);
    if (!p || p.mode === 'check' || !p.afterMiss) return null;
    var rec = record && typeof record === 'object' ? record : {};
    if (rec.correct === true || rec.done === true) return null;
    var steps = stepsFor(p);
    var seen = Array.isArray(rec.stepsSeen) ? rec.stepsSeen : [];
    for (var i = 0; i < steps.length; i++) {
      if (seen.indexOf(steps[i]) < 0) return steps[i];
    }
    return null;
  }

  function stepLevel(stepId) {
    return Object.prototype.hasOwnProperty.call(STEP_LEVELS, stepId) ? STEP_LEVELS[stepId] : 0;
  }

  function computeHelpLevel(plan, record) {
    var rec = record && typeof record === 'object' ? record : null;
    if (!rec) return null;
    var seen = Array.isArray(rec.stepsSeen) ? rec.stepsSeen : [];
    if (rec.correct === true) {
      if (!seen.length) return 0;
      var last = seen[seen.length - 1];
      return Object.prototype.hasOwnProperty.call(STEP_LEVELS, last) ? STEP_LEVELS[last] : 0;
    }
    return STEP_LEVELS.not_yet;
  }

  function initialRecordMeta(plan, item) {
    var p = normalizePlan(plan);
    if (!p) return null;
    return {
      helpMode: p.mode,
      helpLevel: null,
      stepsSeen: [],
      modeledFirst: !!p.before,
      soundSource: item && item.soundSource === 'teacher' ? 'teacher' : (item && item.soundSource === 'dictionary' ? 'dictionary' : undefined),
    };
  }

  // Deterministic closest-wrong-choice selector for First cue (leaves 2 choices: right + closest wrong).
  // Never random: breaks ties by original index.
  function closestWrongIndex(choices, target, soundCloseness) {
    if (!Array.isArray(choices) || choices.length < 2) return -1;
    var targetStr = String(target == null ? '' : target).toLowerCase();
    var closenessFn = typeof soundCloseness === 'function' ? soundCloseness : null;
    var fallbackCloseness = function (a, b) {
      var s1 = String(a || '').toLowerCase();
      var s2 = String(b || '').toLowerCase();
      if (!s1 || !s2) return 0;
      var score = 0;
      if (s1[0] === s2[0]) score += 3;
      if (s1[s1.length - 1] === s2[s2.length - 1]) score += 2;
      var lenDiff = Math.abs(s1.length - s2.length);
      score += Math.max(0, 3 - lenDiff);
      for (var i = 0; i < Math.min(s1.length, s2.length); i++) {
        if (s1[i] === s2[i]) score += 1;
      }
      return score;
    };
    var bestIdx = -1;
    var bestScore = -Infinity;
    for (var i = 0; i < choices.length; i++) {
      var c = choices[i];
      var val = String((c && typeof c === 'object' ? (c.label != null ? c.label : c.text) : c) || '').toLowerCase();
      if (val === targetStr) continue;
      var sc = closenessFn ? Number(closenessFn(val, targetStr)) : fallbackCloseness(val, targetStr);
      if (!isFinite(sc)) sc = fallbackCloseness(val, targetStr);
      if (sc > bestScore) {
        bestScore = sc;
        bestIdx = i;
      }
    }
    return bestIdx;
  }

  // Teaching after an error (the last step, "Watch and listen"): which one sound to teach.
  // Returns { sound, picked, at } or null when no single sound can be named (Sound Counting,
  // or a response that does not show which sound went wrong). Pure: reads only its arguments.
  //   isolation:    the target sound; picked = the sound chosen.
  //   segmentation: the first box whose sound is wrong; picked = the sound put there.
  //   blending, manipulation: the first sound where the chosen word differs from the right one.
  //     Needs choice.phonemes on each choice (set when the packet is made); without it, null.
  function teachTarget(activityId, item, response) {
    var act = String(activityId || '');
    var it = item && typeof item === 'object' ? item : {};
    var norm = function (v) { return String(v == null ? '' : v).trim().toLowerCase(); };
    var resp = norm(response);
    if (act === 'isolation') {
      var t = norm(it.target);
      if (!t) return null;
      return { sound: t, picked: resp && resp !== t ? resp : null, at: Number.isInteger(it.position) ? it.position : null };
    }
    if (act === 'segmentation') {
      var want = (Array.isArray(it.sounds) ? it.sounds : []).map(norm);
      var got = resp ? resp.split(/\s+/) : [];
      for (var i = 0; i < want.length; i++) {
        if (got[i] !== want[i]) return { sound: want[i], picked: got[i] || null, at: i };
      }
      return null;
    }
    if (act === 'blending' || act === 'manipulation') {
      var right = (act === 'manipulation' ? it.targetPhonemes : it.phonemes);
      right = (Array.isArray(right) ? right : []).map(norm);
      var choices = Array.isArray(it.choices) ? it.choices : [];
      var chosen = null;
      for (var c = 0; c < choices.length; c++) {
        if (choices[c] && norm(choices[c].text) === resp) { chosen = choices[c]; break; }
      }
      if (!chosen || !Array.isArray(chosen.phonemes) || !right.length) return null;
      var other = chosen.phonemes.map(norm);
      var n = Math.max(right.length, other.length);
      for (var k = 0; k < n; k++) {
        if (right[k] !== other[k]) {
          // A sound left out or added at the end: teach the sound the right word has, if any.
          if (right[k] == null) return null;
          return { sound: right[k], picked: other[k] || null, at: k };
        }
      }
      return null;
    }
    return null;
  }

  // Say "You picked /v/. Listen: /f/ ... /v/." only when the picked sound is one of the target's
  // usual confusions (confusions: label -> [labels], from packets_sound_teach_lines_en.js).
  function shouldContrast(target, picked, confusions) {
    if (!target || !picked || target === picked || !confusions) return false;
    var list = Object.prototype.hasOwnProperty.call(confusions, target) ? confusions[target] : null;
    return Array.isArray(list) && list.indexOf(picked) >= 0;
  }

  // The report's "Sounds to work on" list. records: saved item records; each taught item has
  // rec.teach = { sound, picked }. A sound is listed when it was taught on 2 or more items.
  // Returns [{ sound, times, picked: [{ sound, times }] }], most-taught first, then by label.
  function soundsToWorkOn(records, minTimes) {
    var min = Number(minTimes) > 0 ? Number(minTimes) : 2;
    var by = Object.create(null);
    (Array.isArray(records) ? records : []).forEach(function (rec) {
      var t = rec && rec.teach;
      if (!t || !t.sound) return;
      var row = by[t.sound] || (by[t.sound] = { sound: t.sound, times: 0, pickedBy: Object.create(null) });
      row.times++;
      if (t.picked) row.pickedBy[t.picked] = (row.pickedBy[t.picked] || 0) + 1;
    });
    return Object.keys(by).map(function (k) {
      var row = by[k];
      var picked = Object.keys(row.pickedBy).map(function (p) { return { sound: p, times: row.pickedBy[p] }; })
        .sort(function (a, b) { return (b.times - a.times) || (a.sound < b.sound ? -1 : 1); });
      return { sound: row.sound, times: row.times, picked: picked };
    }).filter(function (r) { return r.times >= min; })
      .sort(function (a, b) { return (b.times - a.times) || (a.sound < b.sound ? -1 : 1); });
  }

  function helpLevelLabel(level) {
    return Object.prototype.hasOwnProperty.call(LEVEL_TEACHER_LABELS, level) ? LEVEL_TEACHER_LABELS[level] : '';
  }

  var api = {
    TIMINGS: TIMINGS,
    FULL_STEPS: FULL_STEPS,
    SHORT_STEPS: SHORT_STEPS,
    STEP_LEVELS: STEP_LEVELS,
    STEP_STUDENT_LABELS: STEP_STUDENT_LABELS,
    LEVEL_TEACHER_LABELS: LEVEL_TEACHER_LABELS,
    LADDER_ACTIVITIES: LADDER_ACTIVITIES,
    PRESETS: PRESETS,
    supportsLadder: supportsLadder,
    normalizePlan: normalizePlan,
    stepsFor: stepsFor,
    nextStep: nextStep,
    stepLevel: stepLevel,
    computeHelpLevel: computeHelpLevel,
    initialRecordMeta: initialRecordMeta,
    closestWrongIndex: closestWrongIndex,
    helpLevelLabel: helpLevelLabel,
    teachTarget: teachTarget,
    shouldContrast: shouldContrast,
    soundsToWorkOn: soundsToWorkOn,
  };

  if (root) root.AlloPacketHelpLadder = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
