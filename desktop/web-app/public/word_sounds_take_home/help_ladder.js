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

  // Wave 3 (2026-12-26): Extended graduated decoding & orthographic mapping ladder
  // (keeps LADDER_ACTIVITIES strictly at the 5 phonological awareness tasks for PA tests).
  var DECODING_LADDER_ACTIVITIES = Object.freeze([
    'decoding',
    'mapping',
    'missing_letter',
    'orthography',
    'word_families',
    'word_chain',
    'heart_words',
  ]);
  var DECODING_FULL_STEPS = Object.freeze(['again', 'chunk', 'cue', 'model']);
  var DECODING_SHORT_STEPS = Object.freeze(['again', 'model']);

  function supportsDecodingLadder(activityId) {
    return DECODING_LADDER_ACTIVITIES.indexOf(String(activityId || '')) >= 0;
  }

  function decodingStepsFor(plan) {
    var p = normalizePlan(plan);
    if (!p || p.mode === 'check' || !p.afterMiss || p.ladder === 'none') return [];
    return p.ladder === 'short' ? DECODING_SHORT_STEPS.slice() : DECODING_FULL_STEPS.slice();
  }

  function nextDecodingStep(plan, record) {
    var p = normalizePlan(plan);
    if (!p || p.mode === 'check' || !p.afterMiss) return null;
    var rec = record && typeof record === 'object' ? record : {};
    if (rec.correct === true || rec.done === true) return null;
    var steps = decodingStepsFor(p);
    var seen = Array.isArray(rec.stepsSeen) ? rec.stepsSeen : [];
    for (var i = 0; i < steps.length; i++) {
      if (seen.indexOf(steps[i]) < 0) return steps[i];
    }
    return null;
  }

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
    var ladderChoice = (plan.ladder === 'short' || plan.shortLadder === true) ? 'short' : (plan.ladder === 'none' ? 'none' : 'full');
    var rawFade = plan.fadeAfter != null ? Math.floor(Number(plan.fadeAfter)) : 0;
    var fadeAfter = isFinite(rawFade) && rawFade >= 1 && rawFade <= 20 ? rawFade : 0;
    if (mode === 'practice') {
      var pOut = { mode: 'practice', before: true, afterMiss: true, afterItem: true, ladder: ladderChoice === 'short' ? 'short' : 'full' };
      if (fadeAfter) pOut.fadeAfter = fadeAfter;
      return pOut;
    }
    if (mode === 'dynamic') {
      var out = { mode: 'dynamic', before: false, afterMiss: true, afterItem: true, ladder: ladderChoice === 'short' ? 'short' : 'full' };
      if (String(plan.format || '').toLowerCase() === 'sandwich') out.format = 'sandwich';
      return out;
    }
    if (mode === 'check') {
      return { mode: 'check', before: false, afterMiss: false, afterItem: false, ladder: 'none' };
    }
    if (mode === 'custom') {
      var afterMiss = !!plan.afterMiss;
      var cOut = {
        mode: 'custom',
        before: !!plan.before,
        afterMiss: afterMiss,
        afterItem: !!plan.afterItem,
        ladder: afterMiss ? (ladderChoice === 'short' ? 'short' : 'full') : 'none',
      };
      if (cOut.before && fadeAfter) cOut.fadeAfter = fadeAfter;
      return cOut;
    }
    return null;
  }

  function shouldModelBefore(plan, itemIndexInBlock) {
    var p = normalizePlan(plan);
    if (!p || !p.before) return false;
    if (!p.fadeAfter) return true;
    var idx = Math.max(0, Math.floor(Number(itemIndexInBlock) || 0));
    return idx < p.fadeAfter;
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

  var TEACH_BEATS = Object.freeze(['watch', 'say', 'turn']);

  // Curated, phonotactically legal CVC/VC/CV made-up words for all 46 core sound labels.
  // Verified against CMUdict and word_sounds_wordlist_en.js (zero real-word or spoken-homophone
  // collisions, screened for kid-safe forms). Audio can come from a pre-generated, ear-checked
  // nonword bank or fall back to the packet's recorded single-sound clips (never live TTS).
  var TRANSFER_NONWORDS = Object.freeze({
    a: Object.freeze({ word: 'zav', phonemes: Object.freeze(['z', 'a', 'v']), at: 1 }),
    e: Object.freeze({ word: 'mep', phonemes: Object.freeze(['m', 'e', 'p']), at: 1 }),
    i: Object.freeze({ word: 'mip', phonemes: Object.freeze(['m', 'i', 'p']), at: 1 }),
    o: Object.freeze({ word: 'vob', phonemes: Object.freeze(['v', 'o', 'b']), at: 1 }),
    u: Object.freeze({ word: 'mub', phonemes: Object.freeze(['m', 'u', 'b']), at: 1 }),
    ay: Object.freeze({ word: 'zape', phonemes: Object.freeze(['z', 'ay', 'p']), at: 1 }),
    ee: Object.freeze({ word: 'feep', phonemes: Object.freeze(['f', 'ee', 'p']), at: 1 }),
    ie: Object.freeze({ word: 'fime', phonemes: Object.freeze(['f', 'ie', 'm']), at: 1 }),
    oa: Object.freeze({ word: 'vobe', phonemes: Object.freeze(['v', 'oa', 'b']), at: 1 }),
    oo: Object.freeze({ word: 'zood', phonemes: Object.freeze(['z', 'oo', 'd']), at: 1 }),
    oo_short: Object.freeze({ word: 'vull', phonemes: Object.freeze(['v', 'oo_short', 'l']), at: 1 }),
    oy: Object.freeze({ word: 'zoyb', phonemes: Object.freeze(['z', 'oy', 'b']), at: 1 }),
    ow: Object.freeze({ word: 'mowp', phonemes: Object.freeze(['m', 'ow', 'p']), at: 1 }),
    aw: Object.freeze({ word: 'mawp', phonemes: Object.freeze(['m', 'aw', 'p']), at: 1 }),
    ar: Object.freeze({ word: 'zarb', phonemes: Object.freeze(['z', 'ar', 'b']), at: 1 }),
    or: Object.freeze({ word: 'vorp', phonemes: Object.freeze(['v', 'or', 'p']), at: 1 }),
    er: Object.freeze({ word: 'merb', phonemes: Object.freeze(['m', 'er', 'b']), at: 1 }),
    ir: Object.freeze({ word: 'zirb', phonemes: Object.freeze(['z', 'ir', 'b']), at: 1 }),
    ur: Object.freeze({ word: 'vurp', phonemes: Object.freeze(['v', 'ur', 'p']), at: 1 }),
    air: Object.freeze({ word: 'mairb', phonemes: Object.freeze(['m', 'air', 'b']), at: 1 }),
    ear: Object.freeze({ word: 'mearp', phonemes: Object.freeze(['m', 'ear', 'p']), at: 1 }),
    schwa: Object.freeze({ word: 'meba', phonemes: Object.freeze(['m', 'e', 'b', 'schwa']), at: 3 }),
    b: Object.freeze({ word: 'bep', phonemes: Object.freeze(['b', 'e', 'p']), at: 0 }),
    ch: Object.freeze({ word: 'chib', phonemes: Object.freeze(['ch', 'i', 'b']), at: 0 }),
    d: Object.freeze({ word: 'dep', phonemes: Object.freeze(['d', 'e', 'p']), at: 0 }),
    dh: Object.freeze({ word: 'theb', phonemes: Object.freeze(['dh', 'e', 'b']), at: 0 }),
    f: Object.freeze({ word: 'fep', phonemes: Object.freeze(['f', 'e', 'p']), at: 0 }),
    g: Object.freeze({ word: 'gep', phonemes: Object.freeze(['g', 'e', 'p']), at: 0 }),
    h: Object.freeze({ word: 'hif', phonemes: Object.freeze(['h', 'i', 'f']), at: 0 }),
    j: Object.freeze({ word: 'jep', phonemes: Object.freeze(['j', 'e', 'p']), at: 0 }),
    k: Object.freeze({ word: 'kiv', phonemes: Object.freeze(['k', 'i', 'v']), at: 0 }),
    l: Object.freeze({ word: 'lep', phonemes: Object.freeze(['l', 'e', 'p']), at: 0 }),
    m: Object.freeze({ word: 'mef', phonemes: Object.freeze(['m', 'e', 'f']), at: 0 }),
    n: Object.freeze({ word: 'niv', phonemes: Object.freeze(['n', 'i', 'v']), at: 0 }),
    ng: Object.freeze({ word: 'vung', phonemes: Object.freeze(['v', 'u', 'ng']), at: 2 }),
    p: Object.freeze({ word: 'piv', phonemes: Object.freeze(['p', 'i', 'v']), at: 0 }),
    r: Object.freeze({ word: 'ruv', phonemes: Object.freeze(['r', 'u', 'v']), at: 0 }),
    s: Object.freeze({ word: 'seb', phonemes: Object.freeze(['s', 'e', 'b']), at: 0 }),
    sh: Object.freeze({ word: 'shib', phonemes: Object.freeze(['sh', 'i', 'b']), at: 0 }),
    t: Object.freeze({ word: 'tiv', phonemes: Object.freeze(['t', 'i', 'v']), at: 0 }),
    th: Object.freeze({ word: 'thib', phonemes: Object.freeze(['th', 'i', 'b']), at: 0 }),
    v: Object.freeze({ word: 'vep', phonemes: Object.freeze(['v', 'e', 'p']), at: 0 }),
    w: Object.freeze({ word: 'wep', phonemes: Object.freeze(['w', 'e', 'p']), at: 0 }),
    y: Object.freeze({ word: 'yiv', phonemes: Object.freeze(['y', 'i', 'v']), at: 0 }),
    z: Object.freeze({ word: 'ziv', phonemes: Object.freeze(['z', 'i', 'v']), at: 0 }),
    zh: Object.freeze({ word: 'mezha', phonemes: Object.freeze(['m', 'e', 'zh', 'schwa']), at: 2 }),
  });

  function transferNonword(sound) {
    var k = String(sound == null ? '' : sound).trim().toLowerCase();
    if (!k || !Object.prototype.hasOwnProperty.call(TRANSFER_NONWORDS, k)) return null;
    var row = TRANSFER_NONWORDS[k];
    return { word: row.word, phonemes: row.phonemes.slice(), at: row.at };
  }

  function positionBucket(index, length) {
    var len = Number(length) || 0;
    var idx = Number(index);
    if (!Number.isInteger(idx) || idx < 0 || len <= 0) return 'first';
    if (idx === 0) return 'first';
    if (idx >= len - 1) return 'last';
    return 'middle';
  }

  // Error-matched support menu (Rank 5, deterministic, zero AI):
  // Matches the missed sound / error pattern to a specific articulatory or visual scaffold.
  var VOICING_PAIRS = Object.freeze({
    b: 'p', p: 'b', d: 't', t: 'd', f: 'v', v: 'f', g: 'k', k: 'g',
    s: 'z', z: 's', th: 'dh', dh: 'th', sh: 'zh', zh: 'sh', ch: 'j', j: 'ch',
  });
  var LAX_VOWELS = Object.freeze({ a: 1, e: 1, i: 1, o: 1, u: 1, oo_short: 1, schwa: 1 });
  var CONTINUOUS_SOUNDS = Object.freeze({
    ay: 1, ee: 1, ie: 1, oa: 1, oo: 1, oy: 1, ow: 1, aw: 1,
    ar: 1, or: 1, er: 1, ir: 1, ur: 1, air: 1, ear: 1,
    f: 1, l: 1, m: 1, n: 1, ng: 1, r: 1, s: 1, sh: 1, th: 1, dh: 1, v: 1, z: 1, zh: 1,
  });
  var VOWEL_SOUNDS = Object.freeze({
    a: 1, e: 1, i: 1, o: 1, u: 1, ay: 1, ee: 1, ie: 1, oa: 1, oo: 1, oo_short: 1, oy: 1, ow: 1, aw: 1,
    ar: 1, or: 1, er: 1, ir: 1, ur: 1, air: 1, ear: 1, schwa: 1,
  });

  function errorMatchedSupport(activityId, item, targetSound, pickedSound) {
    var act = String(activityId || '').trim().toLowerCase();
    var sound = String(targetSound || '').trim().toLowerCase();
    var picked = String(pickedSound || '').trim().toLowerCase();
    var ids = [];
    var cues = [];
    var highlightIndex = null;
    var allBoxes = false;
    var boxCount = 0;
    if (!sound) return { ids: ids, cues: cues, highlightIndex: null, allBoxes: false, boxCount: 0 };
    if (picked && Object.prototype.hasOwnProperty.call(VOICING_PAIRS, sound) && VOICING_PAIRS[sound] === picked) {
      ids.push('throat_buzz');
      cues.push('Put two fingers gently on your throat. Feel whether your voice buzzes or stays quiet.');
    } else if (picked && Object.prototype.hasOwnProperty.call(VOWEL_SOUNDS, sound) && Object.prototype.hasOwnProperty.call(VOWEL_SOUNDS, picked) && sound !== picked) {
      ids.push('mouth_contrast');
      cues.push('Watch how wide or round your mouth opens for this vowel sound.');
    } else if (Object.prototype.hasOwnProperty.call(LAX_VOWELS, sound)) {
      ids.push('short_vowel');
      // 2026-12-07: "don't add 'uh' at the end" is advice for stop consonants, not vowels.
      cues.push('This is a short vowel. Say it clearly.');
    } else if (Object.prototype.hasOwnProperty.call(CONTINUOUS_SOUNDS, sound)) {
      ids.push('stretch_sound');
      cues.push('Hold this sound out smoothly. Stretch it without stopping.');
    }
    var it = item && typeof item === 'object' ? item : null;
    if (it && (act === 'isolation' || act === 'segmentation')) {
      var ph = Array.isArray(it.phonemes) ? it.phonemes : (Array.isArray(it.sounds) ? it.sounds : []);
      boxCount = ph.length;
      if (act === 'isolation' && Number.isInteger(it.position) && boxCount >= 2) {
        highlightIndex = it.position;
        var posWord = it.positionName === 'last' ? 'last' : (it.positionName === 'middle' ? 'middle' : (it.position === 0 ? 'first' : ('#' + (it.position + 1))));
        ids.push('box_highlight');
        cues.push('Listen closely to the ' + posWord + ' sound spot in the word.');
      } else if (act === 'segmentation' && boxCount >= 2) {
        allBoxes = true;
        ids.push('box_highlight');
        cues.push('Tap one box for each sound in order.');
      }
    }
    return { ids: ids, cues: cues, highlightIndex: highlightIndex, allBoxes: allBoxes, boxCount: boxCount };
  }

  // Deterministic selector for Test-teach-retest (sandwich) format: pick the top 1-2 missed
  // teachable sounds (most misses first, tie-broken by earliest appearance).
  function topMissedSounds(records, limit) {
    var cap = Number(limit) > 0 ? Math.floor(Number(limit)) : 2;
    var by = Object.create(null);
    var order = [];
    (Array.isArray(records) ? records : []).forEach(function (rec, idx) {
      if (!rec || rec.correct === true) return;
      var mt = rec.missedTarget;
      var s = mt && mt.sound ? String(mt.sound).trim().toLowerCase() : '';
      if (!s) return;
      if (!by[s]) {
        by[s] = {
          sound: s,
          picked: mt.picked || null,
          at: mt.at != null ? mt.at : null,
          word: mt.word || rec.word || '',
          phonemes: Array.isArray(mt.phonemes) ? mt.phonemes.slice() : [],
          positionName: mt.positionName || '',
          itemId: mt.itemId || rec.itemId || '',
          itemIndex: idx,
          count: 0,
          firstIdx: idx,
          activity: mt.activity || rec.activity || '',
          item: rec._item || null,
        };
        order.push(s);
      }
      by[s].count++;
      if (!by[s].picked && mt.picked) by[s].picked = mt.picked;
    });
    return order.map(function (s) { return by[s]; })
      .sort(function (a, b) { return (b.count - a.count) || (a.firstIdx - b.firstIdx); })
      .slice(0, cap);
  }

  // 2026-12-07 (round 3): a miss in Blend Sounds or Break it Down is a miss at the whole-word skill. The teaching
  // then models the whole word with the clips the item already has (Blend Sounds: each sound, then the word;
  // Break it Down: the word, then each sound). Returns null when the item cannot be modelled (another activity,
  // one sound, a clip missing), and the one-sound teaching is used as before.
  //   item (blending):     { phonemes: [labels], sounds: [clips], wordAudio, choices: [{ text, audio }] }
  //   item (segmentation): { sounds: [labels], answerAudio: [word clip, ...sound clips], wordAudio }
  //   response: for Blend Sounds, the word that was picked (gives the two-word practice in "Your turn").
  function wordModelFor(activityId, item, response) {
    var act = String(activityId || '');
    var it = item && typeof item === 'object' ? item : null;
    if (!it || (act !== 'blending' && act !== 'segmentation')) return null;
    var low = function (v) { return String(v == null ? '' : v).trim().toLowerCase(); };
    var labels, clips;
    if (act === 'blending') {
      labels = Array.isArray(it.phonemes) ? it.phonemes.map(low) : [];
      clips = Array.isArray(it.sounds) ? it.sounds.slice() : [];
    } else {
      labels = (Array.isArray(it.sounds) && it.sounds.length ? it.sounds : (Array.isArray(it.phonemes) ? it.phonemes : [])).map(low);
      clips = Array.isArray(it.answerAudio) && it.answerAudio.length > 1 ? it.answerAudio.slice(1) : [];
    }
    var wordClip = it.wordAudio || (Array.isArray(it.answerAudio) ? it.answerAudio[0] : null) || null;
    if (labels.length < 2 || clips.length !== labels.length || !wordClip) return null;
    for (var i = 0; i < clips.length; i++) if (!clips[i] || typeof clips[i] !== 'string' || !labels[i]) return null;
    var out = {
      kind: act === 'blending' ? 'blend' : 'segment',
      labels: labels,
      clips: clips,
      wordClip: wordClip,
      word: String(it.word || (act === 'blending' ? it.target : '') || ''),
      pickedWord: null,
      pickedClip: null,
    };
    if (act === 'blending' && response != null && Array.isArray(it.choices)) {
      var resp = low(response), right = low(it.target || it.word);
      for (var c = 0; c < it.choices.length; c++) {
        var ch = it.choices[c];
        if (ch && low(ch.text) === resp && resp && resp !== right && ch.audio) { out.pickedWord = String(ch.text); out.pickedClip = ch.audio; break; }
      }
    }
    return out;
  }

  // Deterministic 3-beat teaching plan (Watch -> Say it with me -> Your turn) using pre-generated
  // offline audio clips only. Missing clips are skipped cleanly (never live TTS).
  function teachSequenceFor(target, teachData, opts) {
    if (!target || !target.sound || !teachData || !teachData.sounds) return null;
    var sound = String(target.sound).trim().toLowerCase();
    var entry = Object.prototype.hasOwnProperty.call(teachData.sounds, sound) ? teachData.sounds[sound] : null;
    if (!entry) return null;
    var picked = target.picked ? String(target.picked).trim().toLowerCase() : null;
    var pickedEntry = picked && Object.prototype.hasOwnProperty.call(teachData.sounds, picked) ? teachData.sounds[picked] : null;
    var confMap = {};
    if (Array.isArray(entry.confusions)) confMap[sound] = entry.confusions;
    // Rank 7: Optional affirming home-language sound bridge (when enabled by teacher in maker).
    var l1Data = teachData.l1Bridge && teachData.l1Bridge.sounds && Object.prototype.hasOwnProperty.call(teachData.l1Bridge.sounds, sound)
      ? teachData.l1Bridge.sounds[sound] : null;
    var l1Bridge = l1Data ? {
      lang: String(teachData.l1Bridge.lang || ''),
      name: String(teachData.l1Bridge.name || ''),
      partner: l1Data.partner ? String(l1Data.partner).trim().toLowerCase() : null,
      note: String(l1Data.note || ''),
    } : null;
    var l1PartnerContrast = !!(l1Bridge && l1Bridge.partner && picked === l1Bridge.partner);
    var contrast = !!(picked && pickedEntry && pickedEntry.soundClip && (shouldContrast(sound, picked, confMap) || l1PartnerContrast));
    var frame = teachData.frame || {};
    var supports = [];
    var addSup = function (id) { if (id && supports.indexOf(id) < 0) supports.push(id); };
    var watchAudio = [];
    if (frame.learnSound) watchAudio.push(frame.learnSound);
    if (contrast) {
      addSup('contrast_pair');
      if (frame.picked) watchAudio.push(frame.picked);
      if (pickedEntry.soundClip) watchAudio.push(pickedEntry.soundClip);
      if (frame.listen) watchAudio.push(frame.listen);
    }
    var errSup = errorMatchedSupport(opts && opts.activity, opts && opts.item, sound, picked);
    errSup.ids.forEach(addSup);
    if (l1Bridge) addSup('l1_bridge');
    if (entry.soundClip) watchAudio.push(entry.soundClip);
    if (entry.say) {
      addSup('mouth_tip');
      if (entry.sayClip) watchAudio.push(entry.sayClip);
    }
    if (entry.key) {
      addSup('key_word');
      if (frame.like && entry.keyClip) watchAudio.push(frame.like, entry.keyClip);
      else if (entry.keyClip) watchAudio.push(entry.keyClip);
    }
    var sayAudio = [];
    addSup('say_with_me');
    if (frame.sayWithMe) sayAudio.push(frame.sayWithMe);
    if (entry.soundClip) sayAudio.push(entry.soundClip);
    var turnAudio = [];
    addSup('your_turn');
    if (frame.yourTurn) turnAudio.push(frame.yourTurn);
    // The short reminder (second time the same sound is missed): the sound, then its key word.
    var reminderAudio = [];
    if (entry.soundClip) reminderAudio.push(entry.soundClip);
    if (entry.keyClip) { if (frame.like) reminderAudio.push(frame.like); reminderAudio.push(entry.keyClip); }
    if (entry.soundClip && entry.keyClip) reminderAudio.push(entry.soundClip);
    // Optional 2-choice teaching check distractor: prefer picked sound, else L1 partner, else first usual confusion with a clip.
    var distractor = null;
    if (pickedEntry && pickedEntry.soundClip && picked !== sound) {
      distractor = { label: picked, clip: pickedEntry.soundClip };
    } else if (l1Bridge && l1Bridge.partner && l1Bridge.partner !== sound && Object.prototype.hasOwnProperty.call(teachData.sounds, l1Bridge.partner) && teachData.sounds[l1Bridge.partner].soundClip) {
      distractor = { label: l1Bridge.partner, clip: teachData.sounds[l1Bridge.partner].soundClip };
    } else if (Array.isArray(entry.confusions)) {
      for (var ci = 0; ci < entry.confusions.length; ci++) {
        var cLbl = entry.confusions[ci];
        var cEnt = Object.prototype.hasOwnProperty.call(teachData.sounds, cLbl) ? teachData.sounds[cLbl] : null;
        if (cLbl !== sound && cEnt && cEnt.soundClip) { distractor = { label: cLbl, clip: cEnt.soundClip }; break; }
      }
    }
    var beats = [
      { id: 'watch', audio: watchAudio },
      { id: 'say', audio: sayAudio },
      { id: 'turn', audio: turnAudio },
    ];
    var operation = wordModelFor(opts && opts.activity, opts && opts.item, opts && opts.response);
    if (operation) {
      // boxAt runs beside audio: the box to light for that clip (a number), 'word' for the whole word, null for a
      // spoken line. The same clip can stand for two boxes (pop), so the boxes cannot be found from the clips.
      var model = operation.kind === 'blend'
        ? { audio: operation.clips.concat([operation.wordClip]), boxAt: operation.clips.map(function (_, bi) { return bi; }).concat(['word']) }
        : { audio: [operation.wordClip].concat(operation.clips), boxAt: ['word'].concat(operation.clips.map(function (_, bi) { return bi; })) };
      var withLead = function (lead) {
        var kept = lead.filter(Boolean);
        return { audio: kept.concat(model.audio), boxAt: kept.map(function () { return null; }).concat(model.boxAt) };
      };
      var lead = [];
      supports = [];
      if (contrast) { addSup('contrast_pair'); lead.push(frame.picked, pickedEntry.soundClip); }
      lead.push(frame.listen);
      addSup('word_model');
      addSup('say_with_me');
      addSup('your_turn');
      var w = withLead(lead), s = withLead([frame.sayWithMe]);
      // "Your turn" gives only what the question gives: the sounds (Blend Sounds) or the word (Break it Down).
      var turnLead = [frame.yourTurn].filter(Boolean);
      var turnGiven = operation.kind === 'blend' ? operation.clips.slice() : [operation.wordClip];
      beats = [
        { id: 'watch', audio: w.audio, boxAt: w.boxAt },
        { id: 'say', audio: s.audio, boxAt: s.boxAt },
        { id: 'turn', audio: turnLead.concat(turnGiven),
          boxAt: turnLead.map(function () { return null; }).concat(operation.kind === 'blend' ? operation.clips.map(function (_, bi) { return bi; }) : ['word']) },
      ];
      operation.modelAudio = model.audio.slice();
      operation.modelBoxAt = model.boxAt.slice();
      operation.givenAudio = turnGiven;
      reminderAudio = model.audio.slice();
    }
    var seqOut = {
      sound: sound,
      picked: picked || null,
      at: Number.isInteger(target.at) ? target.at : null,
      contrast: contrast,
      sayText: String(entry.say || ''),
      keyWord: String(entry.key || ''),
      soundClip: entry.soundClip || null,
      pickedClip: pickedEntry ? (pickedEntry.soundClip || null) : null,
      returnClip: frame.showMe || null,
      distractor: distractor,
      errorCues: errSup.cues,
      highlightIndex: errSup.highlightIndex,
      allBoxes: !!errSup.allBoxes,
      boxCount: errSup.boxCount,
      l1Bridge: l1Bridge,
      supports: supports,
      reminderAudio: reminderAudio,
      beats: beats,
    };
    if (operation) seqOut.operation = operation;
    return seqOut;
  }

  // How many items after teaching a sound until the first right-with-no-help answer on that sound.
  // Returns a positive integer (>= 1), or null if not yet answered right alone.
  function transferSpeed(records, taughtSound) {
    var want = String(taughtSound == null ? '' : taughtSound).trim().toLowerCase();
    if (!want || !Array.isArray(records)) return null;
    var best = null;
    for (var i = 0; i < records.length; i++) {
      var r = records[i];
      if (!r || r.part !== 'transfer') continue;
      if (String(r.taughtSound || '').trim().toLowerCase() !== want) continue;
      var noHelp = r.correct === true && (r.helpLevel === 0 || (r.helpLevel == null && r.firstTry === true));
      if (!noHelp) continue;
      var dist = Number(r.itemsAfterTeaching);
      if (!isFinite(dist) || dist < 1) dist = i + 1;
      if (best === null || dist < best) best = Math.floor(dist);
    }
    return best;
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
    DECODING_LADDER_ACTIVITIES: DECODING_LADDER_ACTIVITIES,
    DECODING_FULL_STEPS: DECODING_FULL_STEPS,
    DECODING_SHORT_STEPS: DECODING_SHORT_STEPS,
    PRESETS: PRESETS,
    TEACH_BEATS: TEACH_BEATS,
    TRANSFER_NONWORDS: TRANSFER_NONWORDS,
    supportsLadder: supportsLadder,
    supportsDecodingLadder: supportsDecodingLadder,
    decodingStepsFor: decodingStepsFor,
    nextDecodingStep: nextDecodingStep,
    normalizePlan: normalizePlan,
    shouldModelBefore: shouldModelBefore,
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
    transferNonword: transferNonword,
    positionBucket: positionBucket,
    errorMatchedSupport: errorMatchedSupport,
    topMissedSounds: topMissedSounds,
    teachSequenceFor: teachSequenceFor,
    wordModelFor: wordModelFor,
    transferSpeed: transferSpeed,
  };

  if (root) root.AlloPacketHelpLadder = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
