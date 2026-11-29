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
  };

  if (root) root.AlloPacketHelpLadder = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
