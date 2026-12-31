// Adaptive Word Reading Check (CAT) engine + offline single-file HTML builder.
// Plain UMD script for browser pages (window.AlloPacketCat) and Node (module.exports).
// 1PL (Rasch) EAP adaptive routing across 8 developmental decoding tiers using pre-loaded
// mixed-tier audio pools (zero network during student check, zero AI, zero cookies).
(function (root) {
  'use strict';

  var VERSION = 'alloflow-word-reading-cat/1';
  var MEASURE = 'word_reading_cat';
  var SCORE_UNIT = 'tier_1_to_8';
  // 2026-11-29: names the routing rules in force, so pilot results can be grouped by engine.
  var ENGINE_VERSION = 'word-reading-cat-engine/2026-11-29';
  // 2026-11-29: one quick rule for both checks (the Sound Skills Check has the same), decided here by isQuick and not
  // by the pages. Quick = answered within AUTO_MS of the END of the first playing of the word (in student mode the
  // page restarts the word's clock then, so hearing the word, longer with the slower voice, does not count against
  // the student). When no playing finished (adult-led, or the audio failed), within NO_AUDIO_MS of the word appearing.
  var AUTO_MS = 2500;
  var NO_AUDIO_MS = 2500;
  var DEFAULT_MIN_ITEMS = 12;
  var DEFAULT_MAX_ITEMS = 18;
  var DEFAULT_SE_TARGET = 0.48;
  var DEFAULT_TOP_K = 3;       // 2026-11-29: pick the next word at random among the 3 best-fitting ones
  // 2026-11-29: written next to theta and se in both results files. They are kept for research, never shown as a score.
  var THETA_NOTE = 'theta and se come from uncalibrated word difficulties: for research, not a score';
  var MAX_PER_TIER = 7;
  var STUDENT_GUESSING = 0.25;
  // 2026-11-29. The reported score no longer leans toward the starting step. The starting step still chooses the
  // first words (the routing estimate keeps the old prior), but the score a teacher sees is worked out from the
  // answers with one neutral prior: the middle of the scale, standard deviation 2.
  var ROUTE_PRIOR_VAR = 2.25;
  var REPORT_PRIOR_MEAN = 0;
  var REPORT_PRIOR_VAR = 4;
  // A student who misses the easiest words is not kept going: after FLOOR_MIN_ITEMS words, FLOOR_RUN misses in a
  // row, at least FLOOR_LOWEST of them on the lowest step, end the check (stop reason "floor_reached"). The words
  // alternate between the two lowest steps by then, so the run is not asked to sit on one step.
  var FLOOR_RUN = 5;
  var FLOOR_LOWEST = 3;
  var FLOOR_MIN_ITEMS = 6;
  // 2026-11-29, routing only (the score is worked out from the answers as before): the next word is never more than
  // one tier above the highest tier where the student has read CEILING_RIGHT words right, or the starting tier if
  // that is higher. One lucky guess (1 in 4 in student mode) no longer opens the next tier, so a reader who guesses
  // is not sent on to Tier 6-8 words. See routeCeiling.
  var CEILING_RIGHT = 2;

  var TIERS = [
    {
      tier: 1,
      id: 'cvc',
      name: 'Short vowel CVC words',
      shortName: 'Short CVC',
      b: -2.2,
      activities: ['blending', 'segmentation', 'mapping'],
      activityNames: ['Sound Blending', 'Sound Breaking', 'Word Mapping'],
      description: 'Three-sound short-vowel words with one letter per sound (for example: cat, sun, hop).',
    },
    {
      tier: 2,
      id: 'digraphs',
      name: 'Consonant digraphs and doubled endings',
      shortName: 'Digraphs',
      b: -1.5,
      activities: ['mapping', 'blending', 'isolation'],
      activityNames: ['Word Mapping', 'Sound Blending', 'First & Last Sounds'],
      description: 'Short-vowel words with consonant digraphs (sh, ch, th, wh, ck, ng) or doubled endings (ff, ll, ss).',
    },
    {
      tier: 3,
      id: 'blends',
      name: 'Consonant blends (short vowels)',
      shortName: 'Blends',
      b: -0.9,
      activities: ['blending', 'segmentation', 'mapping'],
      activityNames: ['Sound Blending', 'Sound Breaking', 'Word Mapping'],
      description: 'One-syllable short-vowel words with beginning or ending consonant blends (for example: frog, plant, lamp).',
    },
    {
      tier: 4,
      id: 'silent_e',
      name: 'Silent-e long vowels',
      shortName: 'Silent-e',
      b: -0.3,
      activities: ['mapping', 'orthography', 'missing_letter'],
      activityNames: ['Word Mapping', 'Sight & Spell', 'Missing Letter'],
      description: 'One-syllable words where a final silent e signals a long vowel sound (for example: make, home, kite).',
    },
    {
      tier: 5,
      id: 'vowel_teams_r',
      name: 'Vowel teams and r-controlled vowels',
      shortName: 'Vowel teams & r',
      b: 0.3,
      activities: ['mapping', 'orthography', 'blending'],
      activityNames: ['Word Mapping', 'Sight & Spell', 'Sound Blending'],
      description: 'One-syllable words with common vowel teams (ai, ay, ee, ea, oa, oo) or r-controlled vowels (ar, or, er, ir, ur).',
    },
    {
      tier: 6,
      id: 'complex_spellings',
      name: 'Diphthongs, soft c/g, and complex spellings',
      shortName: 'Complex patterns',
      b: 0.9,
      activities: ['orthography', 'mapping', 'missing_letter'],
      activityNames: ['Sight & Spell', 'Word Mapping', 'Missing Letter'],
      description: 'One-syllable words with diphthongs (ou, ow, oi, oy, aw, au), igh, -dge, -tch, silent letters (kn, wr), or soft c/g.',
    },
    {
      tier: 7,
      id: 'two_syllable',
      name: 'Two-syllable words and consonant-le',
      shortName: 'Two syllables',
      b: 1.5,
      activities: ['syllable_counting', 'syllable_blending', 'mapping'],
      activityNames: ['Syllable Counting', 'Syllable Blending', 'Word Mapping'],
      description: 'Two-syllable words combining closed, open, vowel-team, or consonant-le syllables (for example: sunset, rabbit, candle).',
    },
    {
      tier: 8,
      id: 'multisyllable',
      name: 'Multisyllabic words and affixes',
      shortName: '3+ syllables',
      b: 2.2,
      activities: ['syllable_counting', 'orthography', 'mapping'],
      activityNames: ['Syllable Counting', 'Sight & Spell', 'Word Mapping'],
      description: 'Longer three- and four-syllable words with common prefixes and suffixes (for example: adventure, invention, important).',
    },
  ];

  // 41-point quadrature grid for bounded 1PL Rasch EAP estimation: theta in [-3.2, +3.2]
  var GRID = (function () {
    var pts = [];
    for (var i = 0; i <= 40; i++) {
      pts.push(Number((-3.2 + i * 0.16).toFixed(4)));
    }
    return pts;
  })();

  function tierInfo(n) {
    var num = Math.max(1, Math.min(TIERS.length, Math.round(Number(n) || 1)));
    return TIERS[num - 1];
  }

  function nearestTierForTheta(theta) {
    var best = TIERS[0], bestD = Infinity;
    for (var i = 0; i < TIERS.length; i++) {
      var d = Math.abs(theta - TIERS[i].b);
      if (d < bestD) { bestD = d; best = TIERS[i]; }
    }
    return best;
  }

  function fnv1a(str) {
    var h = 2166136261;
    var s = String(str || '');
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  // 2026-11-29: a random number from the device's secure source, falling back to Math.random.
  function secureRandom() {
    try {
      var c = (typeof globalThis !== 'undefined' && globalThis.crypto) || (typeof self !== 'undefined' && self.crypto) || null;
      if (c && typeof c.getRandomValues === 'function') {
        var a = new Uint32Array(1);
        c.getRandomValues(a);
        return a[0] / 4294967296;
      }
    } catch (_) { /* no secure source */ }
    return Math.random();
  }

  // salt (2026-11-29): one per student session, so a word's right answer is not in the same place for every student
  // (students side by side see different layouts). The order stays the same within a session (warm-up, replays,
  // undo). No salt: the fixed order of before. Either way the shuffle draws on the high bits of the generator (the
  // low bits of this LCG repeat with a short period and put the right answer in some places far more often).
  function orderedChoices(item, salt) {
    var arr = Array.isArray(item && item.choices) ? item.choices.slice() : [item && item.word ? item.word : ''];
    if (arr.length < 2) return arr;
    var seed = fnv1a((salt != null && salt !== '' ? String(salt) + ':' : '') + (item.id || '') + ':' + (item.word || ''));
    for (var i = arr.length - 1; i > 0; i--) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      var j = (seed >>> 16) % (i + 1);
      var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }

  function probCorrect(theta, b, c) {
    var guess = typeof c === 'number' && c > 0 && c < 0.5 ? c : 0;
    var base = 1 / (1 + Math.exp(-(theta - b)));
    return guess + (1 - guess) * base;
  }

  function fisherInfo(theta, b, c) {
    var guess = typeof c === 'number' && c > 0 && c < 0.5 ? c : 0;
    var p = probCorrect(theta, b, guess);
    var q = 1 - p;
    var num = (p - guess) * (p - guess);
    var den = (1 - guess) * (1 - guess);
    return (num / den) * (q / Math.max(1e-9, p));
  }

  // 1PL / 1PL-G (fixed guessing c=0.25 in 4-choice student mode, c=0 in adult mode) EAP update over 41 quadrature points.
  function estimateEap(history, priorMean, guessing, priorVar) {
    var mu = typeof priorMean === 'number' && isFinite(priorMean) ? priorMean : 0;
    var c = typeof guessing === 'number' && guessing > 0 && guessing < 0.5 ? guessing : 0;
    var sigma2 = typeof priorVar === 'number' && priorVar > 0 ? priorVar : 2.25; // default 1.5^2
    var logW = [];
    var maxLog = -Infinity;
    for (var g = 0; g < GRID.length; g++) {
      var th = GRID[g];
      var lp = -((th - mu) * (th - mu)) / (2 * sigma2);
      for (var k = 0; k < history.length; k++) {
        var h = history[k];
        var p = probCorrect(th, Number(h.b || 0), c);
        lp += h.correct ? Math.log(Math.max(1e-9, p)) : Math.log(Math.max(1e-9, 1 - p));
      }
      logW.push(lp);
      if (lp > maxLog) maxLog = lp;
    }
    var sumW = 0, w = [];
    for (var i = 0; i < GRID.length; i++) {
      var wi = Math.exp(logW[i] - maxLog);
      w.push(wi);
      sumW += wi;
    }
    var mean = 0;
    for (var j = 0; j < GRID.length; j++) mean += (w[j] / sumW) * GRID[j];
    var v = 0;
    for (var m = 0; m < GRID.length; m++) {
      var d = GRID[m] - mean;
      v += (w[m] / sumW) * d * d;
    }
    return { theta: Number(mean.toFixed(3)), se: Number(Math.sqrt(Math.max(0.0001, v)).toFixed(3)) };
  }

  // The highest tier the next word may come from: one above the highest tier with CEILING_RIGHT words read right,
  // never below the starting tier (so the first words come from where the teacher started the check).
  function routeCeiling(history, startTier) {
    var right = {};
    var hi = 0;
    for (var i = 0; i < (history || []).length; i++) {
      var h = history[i];
      if (!h || !h.correct) continue;
      right[h.tier] = (right[h.tier] || 0) + 1;
      if (right[h.tier] >= CEILING_RIGHT && h.tier > hi) hi = h.tier;
    }
    return Math.max(Number(startTier) || 1, hi + 1);
  }

  // 2026-11-29, reporting only (routing, theta and se are not changed): the reported tier is never above the highest
  // tier where the student read at least one word right (Tier 1 if none), so a student is never reported at a tier
  // where every word was missed. The likely range stays one standard error either side of the estimate, widened if
  // needed so it always holds the reported tier.
  function reportCap(history) {
    var hi = 0;
    for (var i = 0; i < (history || []).length; i++) {
      var h = history[i];
      if (h && h.correct && h.tier > hi) hi = h.tier;
    }
    return hi || 1;
  }
  function reportedTiers(e, history) {
    var tier = Math.min(nearestTierForTheta(e.theta).tier, reportCap(history));
    return {
      tier: tier,
      low: Math.min(tier, nearestTierForTheta(e.theta - e.se).tier),
      high: Math.max(tier, nearestTierForTheta(e.theta + e.se).tier),
    };
  }

  function createCatEngine(opts) {
    var o = opts || {};
    var pool = o.pool && Array.isArray(o.pool.items) ? o.pool : { poolId: 'custom', label: 'Pool 1', items: [] };
    var items = pool.items.slice();
    var mode = o.mode === 'adult' ? 'adult' : 'student';
    var guessing = typeof o.guessing === 'number' ? o.guessing : (mode === 'student' ? STUDENT_GUESSING : 0);
    var startTier = Math.max(1, Math.min(TIERS.length, Math.round(Number(o.startTier) || 3)));
    var minItems = Math.max(6, Math.min(24, Math.round(Number(o.minItems) || DEFAULT_MIN_ITEMS)));
    var maxItems = Math.max(minItems, Math.min(30, Math.round(Number(o.maxItems) || DEFAULT_MAX_ITEMS)));
    var seTarget = Math.max(0.2, Math.min(0.8, Number(o.seTarget) || DEFAULT_SE_TARGET));
    var priorMean = tierInfo(startTier).b;
    // 2026-11-29: rng (tests pass their own), the session's answer-order salt, and topK: the next word is picked at
    // random from the topK best-fitting words, so the same few words are not shown to every student. topK 1 = old rule.
    var rng = typeof o.rng === 'function' ? o.rng : secureRandom;
    var choiceSalt = o.choiceSalt != null ? String(o.choiceSalt) : String(Math.floor(rng() * 4294967296));
    var topK = Math.max(1, Math.min(10, Math.round(Number(o.topK) || DEFAULT_TOP_K)));

    var usedIds = Object.create(null);
    var tierCounts = Object.create(null);
    var history = [];
    var done = false;
    var stopReason = '';
    // est is the reported score (neutral prior). route chooses the next word (prior at the starting step).
    var est = { theta: priorMean, se: 1.5 };
    var route = { theta: priorMean, se: 1.5 };
    var curItem = null;
    var lowestTier = TIERS.length;
    for (var lt = 0; lt < items.length; lt++) if (items[lt] && items[lt].tier < lowestTier) lowestTier = items[lt].tier;
    function estimates() {
      if (!history.length) { est = { theta: priorMean, se: 1.5 }; route = { theta: priorMean, se: 1.5 }; return; }
      est = estimateEap(history, REPORT_PRIOR_MEAN, guessing, REPORT_PRIOR_VAR);
      route = estimateEap(history, priorMean, guessing, ROUTE_PRIOR_VAR);
    }
    function atFloor() {
      if (history.length < FLOOR_MIN_ITEMS) return false;
      var onLowest = 0;
      for (var f = history.length - FLOOR_RUN; f < history.length; f++) {
        if (f < 0 || history[f].correct) return false;
        if (history[f].tier === lowestTier) onLowest++;
      }
      return onLowest >= FLOOR_LOWEST;
    }

    // Reserve one high-familiarity Tier 1 word for the optional unscored Student sound-check warm-up
    var warmup = null;
    if (mode === 'student' && o.includeWarmup !== false) {
      for (var wi = 0; wi < items.length; wi++) {
        if (items[wi] && items[wi].tier === 1) {
          warmup = items[wi];
          usedIds[warmup.id] = true;
          break;
        }
      }
    }

    function pickNext() {
      if (done || history.length >= maxItems) {
        done = true;
        if (!stopReason) stopReason = history.length >= maxItems ? 'max_items' : 'pool_exhausted';
        return null;
      }
      var targetTheta = route.theta;
      var best = null;
      // Pass 0: the rules. Pass 1: a tier may go over MAX_PER_TIER. Pass 2 (only if nothing is left at or below the
      // ceiling): any unused word, so the check never ends early because of the ceiling.
      var ceiling = routeCeiling(history, startTier);
      for (var pass = 0; pass < 3 && !best; pass++) {
        var allowOverCap = pass >= 1;
        var cands = [];
        for (var i = 0; i < items.length; i++) {
          var it = items[i];
          if (!it || usedIds[it.id]) continue;
          if (!allowOverCap && (tierCounts[it.tier] || 0) >= MAX_PER_TIER) continue;
          if (pass < 2 && it.tier > ceiling) continue;
          if (history.length === 0 && it.tier !== startTier && !allowOverCap) continue;
          var info = fisherInfo(targetTheta, Number(it.b || 0), guessing);
          var score = info * Math.pow(0.88, tierCounts[it.tier] || 0);
          cands.push({ it: it, score: score, n: i });
        }
        if (cands.length) {
          cands.sort(function (a, b) { return (b.score - a.score) || (a.n - b.n); });
          var k = Math.min(topK, cands.length);
          best = cands[Math.min(k - 1, Math.floor(rng() * k))].it;
        }
      }
      if (!best) {
        done = true;
        stopReason = 'pool_exhausted';
        return null;
      }
      return best;
    }

    curItem = pickNext();

    function warmupItem() {
      if (!warmup) return null;
      return {
        item: warmup,
        choices: orderedChoices(warmup, choiceSalt),
        tier: warmup.tier,
        tierInfo: tierInfo(warmup.tier),
      };
    }

    function currentItem() {
      if (done || !curItem) return null;
      return {
        item: curItem,
        choices: orderedChoices(curItem, choiceSalt),
        tier: curItem.tier,
        tierInfo: tierInfo(curItem.tier),
        itemNumber: history.length + 1,
        maxItems: maxItems,
        theta: est.theta,
        se: est.se,
      };
    }

    function summary() {
      var byTier = Object.create(null);
      history.forEach(function (h) {
        if (!byTier[h.tier]) byTier[h.tier] = { tier: h.tier, info: tierInfo(h.tier), given: 0, right: 0, automatic: 0, missed: 0, missedWords: [] };
        var b = byTier[h.tier];
        b.given++;
        if (h.correct) {
          b.right++;
          if (h.automatic) b.automatic++;
        } else {
          b.missed++;
          b.missedWords.push(h.word);
        }
      });
      // The reported tier and its likely range (one standard error either side, as steps): see reportedTiers.
      var rep = reportedTiers(est, history);
      var estTierInfo = tierInfo(rep.tier);
      var lowTier = rep.low;
      var highTier = rep.high;
      var tiersChecked = Object.keys(byTier).map(Number).sort(function (a, b) { return a - b; }).map(function (t) {
        var b = byTier[t];
        if (b.given < 3) {
          b.status = 'too_few';
          return b;
        }
        var acc = b.given ? (b.right / b.given) : 0;
        var autoRate = b.right ? (b.automatic / b.right) : 0;
        b.status = acc >= 0.67 ? (autoRate >= 0.5 ? 'solid' : 'accurate_slow') : 'teach_next';
        return b;
      });
      var solidTiers = tiersChecked.filter(function (x) { return x.status === 'solid' || x.status === 'accurate_slow'; });
      var teachTiersAtOrAbove = tiersChecked.filter(function (x) { return x.tier >= estTierInfo.tier && x.status === 'teach_next'; });
      var slowTiersAtOrAbove = tiersChecked.filter(function (x) { return x.tier >= estTierInfo.tier && x.status === 'accurate_slow'; });
      var totalRight = history.filter(function (h) { return h.correct; }).length;
      var totalAuto = history.filter(function (h) { return h.automatic; }).length;
      var unifiedTeachNext = teachTiersAtOrAbove[0] || slowTiersAtOrAbove[0] || null;
      if (!unifiedTeachNext && history.length > 0 && totalRight < history.length) {
        // The first tier at or above the reported one that was not read word for word: a tier with a missed word, or
        // one not shown. Never a tier the student read every word of (since the reporting cap the reported tier is
        // often one of those). None left (every word from the reported tier to Tier 8 read right): no next step.
        for (var nt = estTierInfo.tier; nt <= TIERS.length && !unifiedTeachNext; nt++) {
          var eb = byTier[nt];
          if (eb && eb.missed > 0) unifiedTeachNext = eb;
          else if (!eb) unifiedTeachNext = { tier: nt, info: tierInfo(nt), given: 0, right: 0, automatic: 0, missed: 0, status: 'teach_next', missedWords: [] };
        }
      }
      var missedWords = history.filter(function (h) { return !h.correct; }).map(function (h) { return h.word; });

      return {
        poolId: pool.poolId || 'pool-01',
        poolLabel: pool.label || pool.poolId || 'Pool 1',
        form: pool.poolId || 'pool-01',
        mode: mode,
        guessing: guessing,
        startTier: startTier,
        done: done,
        stopReason: stopReason,
        engineVersion: ENGINE_VERSION,
        theta: est.theta,
        se: est.se,
        estimatedTier: estTierInfo.tier,
        estimatedTierInfo: estTierInfo,
        tierLow: lowTier,
        tierHigh: highTier,
        floorReached: stopReason === 'floor_reached',
        itemsGiven: history.length,
        totalRight: totalRight,
        totalAutomatic: totalAuto,
        tiersChecked: tiersChecked,
        solidFloor: solidTiers.length ? solidTiers[solidTiers.length - 1] : null,
        teachNext: unifiedTeachNext,
        missedWords: missedWords,
        history: history.slice(),
      };
    }

    function record(entry) {
      if (done || !curItem) return summary();
      var e = entry || {};
      var ok = !!e.correct;
      var ms = Math.max(0, Number(e.ms) || 0);
      var msAfter = (e.msAfterAudio == null || !isFinite(Number(e.msAfterAudio))) ? null : Math.max(0, Math.round(Number(e.msAfterAudio)));
      var auto = ok && (e.automatic !== undefined ? !!e.automatic : isQuick(ms, msAfter));
      var resp = e.response != null ? String(e.response) : (ok ? curItem.word : 'missed');
      usedIds[curItem.id] = true;
      tierCounts[curItem.tier] = (tierCounts[curItem.tier] || 0) + 1;
      history.push({
        n: history.length + 1,
        itemId: curItem.id,
        word: curItem.word,
        tier: curItem.tier,
        b: Number(curItem.b || 0),
        response: resp,
        correct: ok,
        automatic: auto,
        slow: ok && !auto,
        ms: ms,
        choicePositions: Array.isArray(e.choicePositions) ? e.choicePositions.slice() : null,
        correctSlot: Number(e.correctSlot) || 0,
        // 2026-11-29 pilot logging: replays of this word, slower audio on, time from the end of its first playing
        // (0 while it still played, null if none ended), and when it was shown.
        replays: Math.max(0, Math.round(Number(e.replays) || 0)),
        slowAudio: !!e.slowAudio,
        msAfterAudio: msAfter,
        shownAt: Number(e.shownAt) > 0 ? Number(e.shownAt) : null,
      });
      estimates();
      if (history.length >= maxItems) {
        done = true;
        stopReason = 'max_items';
        curItem = null;
      } else if (atFloor()) {
        done = true;
        stopReason = 'floor_reached';
        curItem = null;
      } else if (history.length >= minItems && est.se <= seTarget) {
        done = true;
        stopReason = 'precision_reached';
        curItem = null;
      } else {
        curItem = pickNext();
      }
      return summary();
    }

    function restoreHistory(savedHistory) {
      var list = Array.isArray(savedHistory) ? savedHistory : [];
      var byId = Object.create(null);
      var byWord = Object.create(null);
      items.forEach(function (it) {
        if (!it) return;
        if (it.id) byId[it.id] = it;
        if (it.word && !byWord[it.word]) byWord[it.word] = it;
      });
      usedIds = Object.create(null);
      if (warmup && warmup.id) usedIds[warmup.id] = true;
      tierCounts = {};
      history = [];
      done = false;
      stopReason = '';
      list.forEach(function (raw) {
        if (!raw || typeof raw !== 'object') return;
        var matched = (raw.itemId && byId[raw.itemId])
          || (raw.word && byWord[raw.word])
          || null;
        var itemId = matched ? matched.id : String(raw.itemId || ('restored-' + (history.length + 1)));
        var word = matched ? matched.word : String(raw.word || '');
        var tier = matched ? matched.tier : Math.max(1, Math.min(8, Math.round(Number(raw.tier) || startTier)));
        var bVal = matched ? Number(matched.b || 0) : Number(raw.b || 0);
        var ok = !!raw.correct;
        var ms = Math.max(0, Number(raw.ms) || 0);
        var msAfter = (raw.msAfterAudio == null || !isFinite(Number(raw.msAfterAudio))) ? null : Math.max(0, Math.round(Number(raw.msAfterAudio)));
        var auto = ok && (raw.automatic !== undefined ? !!raw.automatic : isQuick(ms, msAfter));
        var resp = raw.response != null ? String(raw.response) : (ok ? word : 'missed');
        usedIds[itemId] = true;
        tierCounts[tier] = (tierCounts[tier] || 0) + 1;
        history.push({
          n: history.length + 1,
          itemId: itemId,
          word: word,
          tier: tier,
          b: bVal,
          response: resp,
          correct: ok,
          automatic: auto,
          slow: ok && !auto,
          ms: ms,
          choicePositions: Array.isArray(raw.choicePositions) ? raw.choicePositions.slice() : null,
          correctSlot: Number(raw.correctSlot) || 0,
          replays: Math.max(0, Math.round(Number(raw.replays) || 0)),
          slowAudio: !!raw.slowAudio,
          msAfterAudio: msAfter,
          shownAt: Number(raw.shownAt) > 0 ? Number(raw.shownAt) : null,
        });
      });
      estimates();
      if (history.length >= maxItems) {
        done = true;
        stopReason = 'max_items';
        curItem = null;
      } else if (atFloor()) {
        done = true;
        stopReason = 'floor_reached';
        curItem = null;
      } else if (history.length >= minItems && est.se <= seTarget) {
        done = true;
        stopReason = 'precision_reached';
        curItem = null;
      } else {
        curItem = pickNext();
      }
      return summary();
    }

    function undo() {
      if (!history.length) return summary();
      var prev = history.pop();
      delete usedIds[prev.itemId];
      tierCounts[prev.tier] = Math.max(0, (tierCounts[prev.tier] || 1) - 1);
      done = false;
      stopReason = '';
      estimates();
      curItem = items.filter(function (it) { return it.id === prev.itemId; })[0] || pickNext();
      return summary();
    }

    function finishEarly() {
      done = true;
      stopReason = 'stopped_early';
      curItem = null;
      return summary();
    }

    return {
      warmupItem: warmupItem,
      currentItem: currentItem,
      record: record,
      restoreHistory: restoreHistory,
      undo: undo,
      finishEarly: finishEarly,
      summary: summary,
    };
  }

  // The one quick rule: within AUTO_MS of the end of the first playing; with no finished playing, within NO_AUDIO_MS
  // of the word appearing.
  function isQuick(ms, msAfterAudio) {
    if (msAfterAudio != null && isFinite(Number(msAfterAudio))) return Number(msAfterAudio) <= AUTO_MS;
    return Math.max(0, Number(ms) || 0) <= NO_AUDIO_MS;
  }

  // "About Step 4: Silent-e long vowels (likely Step 3 to 5)". The one line every screen uses to name the decoding step:
  // the estimate with its likely range (one standard error either side), never a bare step or MTSS tier label.
  function tierLine(sum) {
    var info = sum.estimatedTierInfo || tierInfo(sum.estimatedTier);
    var range = sum.tierLow < sum.tierHigh ? ' (likely Step ' + sum.tierLow + ' to ' + sum.tierHigh + ')' : '';
    return 'About Step ' + sum.estimatedTier + ': ' + info.name + range;
  }
  function tierNote(sum) {
    if (sum.floorReached) return 'The check stopped early because the easiest words were missed. Start with Step 1, or try the Sound Skills Check first.';
    return 'This is an informal check. The decoding step is an estimate, so use the likely range and what you see in class.';
  }

  function csvCell(v) {
    var s = String(v == null ? '' : v);
    if (/^(?:[\t\r\n\v\f\u00A0\uFEFF ]*[=+\-@|]|[\t\r\n])/.test(s)) s = "'" + s;
    return '"' + s.replace(/"/g, '""') + '"';
  }

  function localIsoWithOffset(d) {
    var pad = function (n) { return (n < 10 ? '0' : '') + n; };
    var off = -d.getTimezoneOffset();
    var sign = off >= 0 ? '+' : '-';
    var abs = Math.abs(off);
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate())
      + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds())
      + sign + pad(Math.floor(abs / 60)) + ':' + pad(abs % 60);
  }

  function buildResultsFiles(sum, opts) {
    var o = opts || {};
    var student = String(o.codeName || 'Student').trim().slice(0, 60) || 'Student';
    var now = o.now instanceof Date ? o.now : new Date();
    // 2026-11-29: use the real start time when the page passes it, not the end time minus a rounded duration.
    var realStart = Number(o.startedAtMs) > 0 && Number(o.startedAtMs) <= now.getTime() ? Number(o.startedAtMs) : 0;
    var durMs = realStart ? Math.max(1000, now.getTime() - realStart) : Math.max(1000, Number(o.durationMs) || sum.history.reduce(function (a, h) { return a + (h.ms || 1500); }, 0));
    var start = realStart ? new Date(realStart) : new Date(now.getTime() - durMs);
    var isoNow = now.toISOString();
    var isoStart = start.toISOString();
    var locNow = localIsoWithOffset(now);
    var locStart = localIsoWithOffset(start);
    var durS = Math.max(1, Math.round(durMs / 1000));
    var sid = 'cat-' + Math.abs(now.getTime()).toString(36) + '-' + fnv1a(student + ':' + sum.poolId + ':' + sum.itemsGiven).toString(36).slice(0, 5);
    var poolId = String(sum.poolId || 'pool-01');
    var packetId = 'word-reading-cat';
    var title = 'Adaptive Word Reading Check (' + (sum.poolLabel || poolId) + ')';

    var items = sum.history.map(function (h, i) {
      var ti = tierInfo(h.tier);
      return {
        n: i + 1,
        itemId: h.itemId,
        activity: 'word_reading_cat',
        activityTitle: 'Word Reading CAT (T' + h.tier + ' ' + ti.shortName + ')',
        word: h.word,
        target: h.word,
        responses: [h.response],
        attempts: 1,
        firstTry: !!h.correct,
        correct: !!h.correct,
        done: true,
        ms: h.ms || 0,
        supports: { tier: h.tier, b: h.b, automatic: h.automatic ? 1 : 0, slow: h.slow ? 1 : 0, correctSlot: h.correctSlot || 0, replays: h.replays || 0, slowAudio: h.slowAudio ? 1 : 0 },
        choicePositions: h.choicePositions || null,
        replays: h.replays || 0,
        slowAudio: !!h.slowAudio,
        msAfterAudio: h.msAfterAudio == null ? null : h.msAfterAudio,
        shownAt: h.shownAt ? new Date(h.shownAt).toISOString() : null,
        practice: null,
        flag: h.slow ? 'slow' : '',
      };
    });

    var jsonObj = {
      kind: 'alloflow-take-home-result',
      schemaVersion: 3,
      player: VERSION,
      engineVersion: sum.engineVersion || ENGINE_VERSION,
      sessionId: sid,
      packet: {
        id: packetId,
        version: 'v1',
        engine: 'alloflow-packet/1',
        form: poolId,
        mode: 'check',
      },
      lessonId: packetId,
      revision: 'v1',
      lessonTitle: title,
      activityTitles: { word_reading_cat: 'Adaptive Word Reading Check' },
      learner: student,
      learnerName: student,
      startedAt: isoStart,
      finishedAt: isoNow,
      startedLocal: locStart,
      finishedLocal: locNow,
      durationMs: durMs,
      timesAreFromTheLearnerDevice: true,
      score: {
        measure: MEASURE,
        score: sum.estimatedTier,
        scoreUnit: SCORE_UNIT,
        unit: SCORE_UNIT,
        value: sum.estimatedTier,
        itemsCorrect: sum.totalRight,
        itemsAttempted: sum.itemsGiven,
        correct: sum.totalRight,
        attempted: sum.itemsGiven,
        automatic: sum.totalAutomatic,
        theta: sum.theta,
        se: sum.se,
        thetaNote: THETA_NOTE,
        estimatedTier: sum.estimatedTier,
        tierLow: sum.tierLow || sum.estimatedTier,
        tierHigh: sum.tierHigh || sum.estimatedTier,
        stopReason: sum.stopReason || '',
        teachNextTier: sum.teachNext ? sum.teachNext.tier : null,
        elapsedS: durS,
        completion: sum.stopReason === 'stopped_early' ? 'ended_early' : 'complete',
        deliveryMode: sum.mode || 'student',
        startTier: sum.startTier || 3,
        poolId: poolId,
        appVersion: VERSION,
        engineVersion: sum.engineVersion || ENGINE_VERSION,
        replays: Number(o.replays) || 0,
        slowAudioUsed: !!o.slowAudioUsed,
        audioFailures: Number(o.audioFailures) || 0,
        warmupResult: String(o.warmupResult || 'none'),
        homeLanguageOn: !!o.homeLanguageOn,
      },
      items: items,
    };

    var catFnvHex = function (src) { return ('0000000' + fnv1a(src).toString(16)).slice(-8); };
    var catWCell = function (v) {
      var s = v == null ? '' : String(v);
      if (typeof v === 'string' && /^(?:[\t\r\n\v\f\u00A0\uFEFF ]*[=+\-@|]|[\t\r\n])/.test(s)) s = "'" + s;
      return '"' + s.replace(/"/g, '""') + '"';
    };
    var catPrefix = [packetId, 'v1', poolId, sid].join('|').slice(0, 600);
    var catJsonLines = items.map(function (it, idx) {
      var supStr = it.supports && typeof it.supports === 'object' ? Object.keys(it.supports).map(function (k) { return k + ':' + String(it.supports[k]); }).join(';') : '';
      return [
        'alloflow-packet-result/1', sid, packetId, 'v1', poolId, 'check', student, locStart, locNow, durS,
        Number(it.n) || idx + 1, String(it.itemId || ''), 'word_reading_cat', 'Adaptive Word Reading Check', 1, String(it.word || ''), String(it.target || ''),
        (Array.isArray(it.responses) ? it.responses : []).join(' | '), it.correct ? 1 : 0, it.firstTry ? 1 : 0, Number(it.attempts) || 0,
        Math.max(0, Math.round(Number(it.ms) || 0)), supStr, String(it.flag || ''), '', '',
      ].map(catWCell).join(',');
    });
    jsonObj.integrity = {
      method: 'fnv1a',
      value: catFnvHex(catPrefix + '\n' + catJsonLines.join('\n')),
      note: 'detects accidental edits, not deliberate ones',
    };

    var header = ['format', 'session_id', 'packet_id', 'packet_version', 'form', 'mode', 'learner', 'started_local', 'finished_local', 'duration_s',
      'item_n', 'item_id', 'activity', 'activity_title', 'scored', 'word', 'target', 'responses', 'correct', 'first_try', 'tries', 'time_ms', 'supports', 'flag',
      'digits_correct', 'digits_possible'];
    var rows = [header.map(csvCell).join(',')];
    var dataRows = [];
    items.forEach(function (it) {
      var sup = 'tier=' + it.supports.tier + ';b=' + it.supports.b + (it.supports.automatic ? ';automatic=1' : (it.supports.slow ? ';slow=1' : '')) + (it.supports.correctSlot ? ';slot=' + it.supports.correctSlot : '') +
        (it.replays ? ';replays=' + it.replays : '') + (it.slowAudio ? ';slow_audio=1' : '') + (it.msAfterAudio != null ? ';ms_after_audio=' + it.msAfterAudio : '');
      var line = [
        'alloflow-packet-result/1', sid, packetId, 'v1', poolId, 'check', student, locStart, locNow, durS,
        it.n, it.itemId, 'word_reading_cat', it.activityTitle, '1', it.word, it.target, it.responses.join(' | '),
        it.correct ? '1' : '0', it.firstTry ? '1' : '0', '1', it.ms, sup, it.flag, '', '',
      ].map(csvCell).join(',');
      rows.push(line);
      dataRows.push(line);
    });
    // The two closing lines Add up results reads (packets_results_reader.js): name=value cells after the session id.
    // 2026-11-29: before this the score went out as one JSON cell in a row the reader skips, so a CSV read "No score".
    var sc = jsonObj.score;
    var kv = function (k, v) { return k + '=' + (v == null ? '' : v); };
    rows.push(['#summary', sid, kv('title', title)].map(csvCell).join(','));
    rows.push(['#score', sid, kv('measure', sc.measure), kv('score', sc.score), kv('score_unit', sc.scoreUnit),
      kv('items_correct', sc.itemsCorrect), kv('items_attempted', sc.itemsAttempted), kv('elapsed_s', sc.elapsedS),
      kv('completion', sc.completion), kv('estimated_tier', sc.estimatedTier), kv('tier_low', sc.tierLow), kv('tier_high', sc.tierHigh),
      kv('teach_next_tier', sc.teachNextTier), kv('theta', sc.theta), kv('se', sc.se), kv('theta_note', sc.thetaNote), kv('automatic', sc.automatic),
      kv('delivery_mode', sc.deliveryMode), kv('start_tier', sc.startTier), kv('pool_id', sc.poolId), kv('stop_reason', sc.stopReason),
      kv('replays', sc.replays), kv('slow_audio_used', sc.slowAudioUsed ? 1 : 0), kv('audio_failures', sc.audioFailures),
      kv('warmup_result', sc.warmupResult), kv('home_language_on', sc.homeLanguageOn ? 1 : 0), kv('engine_version', sc.engineVersion)].map(csvCell).join(','));
    rows.push(['#integrity', 'fnv1a', catFnvHex(catPrefix + '\n' + dataRows.join('\n'))].map(csvCell).join(','));

    var safeSlug = (function(_v,_fb){var _s=String(_v||"").trim();if(!_s)return _fb;var _o="";try{_o=_s.normalize("NFKC").replace(/[^\p{L}\p{M}\p{N}_-]+/gu,"-").replace(/^-+|-+$/g,"").slice(0,48);}catch(_){_o=_s.replace(/[^a-zA-Z0-9_-]+/g,"-").replace(/^-+|-+$/g,"").slice(0,48);}if(_o&&!/^[_-]+$/.test(_o))return _o;var _h=2166136261;for(var _i=0;_i<_s.length;_i++){_h^=_s.charCodeAt(_i);_h=((_h*16777619)>>>0);}return (_fb||"id")+"-"+_h.toString(36);})(student,'student');
    var dateSlug = locNow.slice(0, 10);
    return {
      csvName: 'Word-Reading-CAT-' + poolId + '__' + safeSlug + '__' + dateSlug + '.csv',
      csvText: '\uFEFF' + rows.join('\r\n') + '\r\n',
      jsonName: 'Word-Reading-CAT-' + poolId + '__' + safeSlug + '__' + dateSlug + '.json',
      jsonText: JSON.stringify(jsonObj, null, 2),
      json: jsonObj,
    };
  }

  function escHtml(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function safeJsonEmbed(obj) {
    return JSON.stringify(obj).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
  }

  function sha256OfText(text) {
    var enc = typeof TextEncoder === 'function' ? new TextEncoder().encode(String(text || '')) : (function (s) {
      var u = unescape(encodeURIComponent(String(s || '')));
      var arr = new Uint8Array(u.length);
      for (var i = 0; i < u.length; i++) arr[i] = u.charCodeAt(i);
      return arr;
    })(text);
    var K = [
      0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,
      0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
      0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,
      0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
      0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,
      0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
      0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,
      0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2,
    ];
    var H = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
    var bitLen = enc.length * 8;
    var padLen = ((enc.length + 9 + 63) >> 6) << 6;
    var buf = new Uint8Array(padLen);
    buf.set(enc);
    buf[enc.length] = 0x80;
    var dv = new DataView(buf.buffer);
    dv.setUint32(padLen - 8, Math.floor(bitLen / 4294967296), false);
    dv.setUint32(padLen - 4, bitLen >>> 0, false);
    var W = new Int32Array(64);
    for (var o = 0; o < padLen; o += 64) {
      for (var i = 0; i < 16; i++) W[i] = dv.getInt32(o + i * 4, false);
      for (var j = 16; j < 64; j++) {
        var s0 = ((W[j - 15] >>> 7) | (W[j - 15] << 25)) ^ ((W[j - 15] >>> 18) | (W[j - 15] << 14)) ^ (W[j - 15] >>> 3);
        var s1 = ((W[j - 2] >>> 17) | (W[j - 2] << 15)) ^ ((W[j - 2] >>> 19) | (W[j - 2] << 13)) ^ (W[j - 2] >>> 10);
        W[j] = (W[j - 16] + s0 + W[j - 7] + s1) | 0;
      }
      var a = H[0], b = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
      for (var r = 0; r < 64; r++) {
        var S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
        var ch = (e & f) ^ ((~e) & g);
        var t1 = (h + S1 + ch + K[r] + W[r]) | 0;
        var S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
        var maj = (a & b) ^ (a & c) ^ (b & c);
        var t2 = (S0 + maj) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0;
        d = c; c = b; b = a; a = (t1 + t2) | 0;
      }
      H[0] = (H[0] + a) | 0; H[1] = (H[1] + b) | 0; H[2] = (H[2] + c) | 0; H[3] = (H[3] + d) | 0;
      H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0;
    }
    var raw = new Uint8Array(32), hex = '';
    for (var k = 0; k < 8; k++) {
      var v = H[k] >>> 0;
      hex += ('00000000' + v.toString(16)).slice(-8);
      raw[k * 4] = (v >>> 24) & 255;
      raw[k * 4 + 1] = (v >>> 16) & 255;
      raw[k * 4 + 2] = (v >>> 8) & 255;
      raw[k * 4 + 3] = v & 255;
    }
    var b64 = '';
    if (typeof Buffer !== 'undefined') b64 = Buffer.from(raw).toString('base64');
    else {
      var bin = '';
      for (var m = 0; m < raw.length; m++) bin += String.fromCharCode(raw[m]);
      b64 = btoa(bin);
    }
    return { hex: hex, base64: b64 };
  }

  // Said on screen when a recording does not play, so a student is never left with four words and no prompt.
  var NO_SOUND_TEXT = 'The word did not play. Press Hear word again, or ask your teacher.';

  // 2026-11-30: the check's printed instruction lines, recorded ahead of time with the voice of the check directions
  // (packets_check_directions.js, dev-tools/build_packets_check_directions.cjs reads them from here). In student mode
  // the main line plays when the check starts, before the first word; "Hear directions again" plays the lines on screen;
  // the retry line plays in the warm-up before the word again; the note plays when a word did not play.
  var INSTRUCTION_LINES = Object.freeze({
    main: 'Listen and choose the matching word',
    warm: 'Make sure you can hear the word, then pick the matching spelling.',
    retry: 'Listen again and tap the word you hear.',
    nosound: NO_SOUND_TEXT,
  });
  var HEAR_INSTRUCTIONS = 'Hear directions again';
  // The recordings of the lines, from bank ({ clips: { line: data URI } }): a line gets one only with exactly its words.
  // Null without a recording of the main line. -> { main, warm, retry, nosound } (data URIs).
  function instructionClips(bank) {
    if (!bank || typeof bank !== 'object' || !bank.clips || typeof bank.clips !== 'object') return null;
    var out = {};
    Object.keys(INSTRUCTION_LINES).forEach(function (k) {
      var line = INSTRUCTION_LINES[k];
      var uri = Object.prototype.hasOwnProperty.call(bank.clips, line) ? String(bank.clips[line] || '') : '';
      if (/^data:audio\/(?:mpeg|wav);base64,[A-Za-z0-9+/]+=*$/.test(uri)) out[k] = uri;
    });
    return out.main ? out : null;
  }
  // Plays instruction lines on the check's one audio element (getAudio(): iPhone and iPad Safari keep one element
  // unlocked from the Start press), at normal speed. play(keys, then): the lines in order, then then() (also when a
  // line does not play, so a word is never held back); stop() cancels, and then() is not called. The word's own
  // playing (playClip) stops the lines, so its replays and its quick timing are as before. Copied into the student
  // file with toString(): it uses only its arguments.
  function createInstructionPlayer(say, getAudio) {
    var lines = say && typeof say === 'object' ? say : {};
    var gen = 0;
    var current = null;
    var wd = 0;
    function clearWd() { if (wd) { clearTimeout(wd); wd = 0; } }
    function has(key) { return typeof lines[key] === 'string' && lines[key].indexOf('data:audio/') === 0; }
    function stop() {
      gen++;
      clearWd();
      if (current) { current.onended = current.onerror = current.onloadedmetadata = null; try { current.pause(); } catch (_) {} current = null; }
    }
    function play(keys, then) {
      stop();
      var mine = gen;
      var list = (keys || []).filter(has);
      var at = 0;
      var next = function () {
        if (mine !== gen) return;
        clearWd();
        if (current) { current.onended = current.onerror = current.onloadedmetadata = null; }
        if (at >= list.length) { current = null; if (typeof then === 'function') then(); return; }
        var uri = lines[list[at++]];
        try {
          var a = getAudio();
          current = a;
          var armWd = function () {
            clearWd();
            var dur = (a && isFinite(a.duration) && a.duration > 0) ? a.duration : 0;
            var ms = dur ? Math.max(5000, Math.min(25000, Math.ceil(dur * 1000) + 2000)) : 12000;
            wd = setTimeout(function () {
              wd = 0;
              if (mine !== gen) return;
              try { a.onended = a.onerror = a.onloadedmetadata = null; a.pause(); } catch (_) {}
              next();
            }, ms);
          };
          a.onended = function () { if (mine === gen) next(); };
          a.onerror = function () { if (mine === gen) next(); };
          a.onloadedmetadata = function () { if (mine === gen) armWd(); };
          a.src = uri;
          try { a.defaultPlaybackRate = 1; a.playbackRate = 1; } catch (_) {}
          armWd();
          var p = a.play();
          if (p && typeof p.catch === 'function') p.catch(function (e) { if (mine === gen && !(e && e.name === 'AbortError')) next(); });
        } catch (_) { next(); }
      };
      next();
      return list.length;
    }
    return { play: play, stop: stop, has: has };
  }

  // 2026-11-29: the student file runs THIS engine and THIS results writer, copied in with toString(), so there is
  // one engine and the tests of it are tests of the file. Each function listed may use only its arguments, the
  // other functions listed and the constants declared here. Whole-line comments and blank lines are left out.
  function engineEmbedSource() {
    var consts = {
      VERSION: VERSION, MEASURE: MEASURE, SCORE_UNIT: SCORE_UNIT, ENGINE_VERSION: ENGINE_VERSION, AUTO_MS: AUTO_MS,
      NO_AUDIO_MS: NO_AUDIO_MS, DEFAULT_TOP_K: DEFAULT_TOP_K, THETA_NOTE: THETA_NOTE, DEFAULT_MIN_ITEMS: DEFAULT_MIN_ITEMS,
      DEFAULT_MAX_ITEMS: DEFAULT_MAX_ITEMS, DEFAULT_SE_TARGET: DEFAULT_SE_TARGET, MAX_PER_TIER: MAX_PER_TIER,
      STUDENT_GUESSING: STUDENT_GUESSING, ROUTE_PRIOR_VAR: ROUTE_PRIOR_VAR, REPORT_PRIOR_MEAN: REPORT_PRIOR_MEAN,
      REPORT_PRIOR_VAR: REPORT_PRIOR_VAR, FLOOR_RUN: FLOOR_RUN, FLOOR_LOWEST: FLOOR_LOWEST, FLOOR_MIN_ITEMS: FLOOR_MIN_ITEMS,
      CEILING_RIGHT: CEILING_RIGHT, TIERS: TIERS, GRID: GRID,
    };
    var decl = Object.keys(consts).map(function (k) { return 'var ' + k + '=' + JSON.stringify(consts[k]) + ';'; }).join('');
    var fns = [tierInfo, nearestTierForTheta, fnv1a, secureRandom, orderedChoices, probCorrect, fisherInfo, estimateEap, routeCeiling, reportCap, reportedTiers, createCatEngine,
      isQuick, tierLine, tierNote, csvCell, localIsoWithOffset, buildResultsFiles];
    var body = fns.map(function (f) {
      return String(f).split(/\r?\n/).filter(function (line) { return !/^\s*(?:\/\/.*)?$/.test(line); }).join('\n');
    }).join('\n');
    return 'function(){"use strict";' + decl + '\n' + body
      + '\nreturn{createCatEngine:createCatEngine,buildResultsFiles:buildResultsFiles,tierInfo:tierInfo,tierLine:tierLine,tierNote:tierNote};}';
  }

  var HOME_LANGUAGES = Object.freeze([
    { code: 'es', name: 'Spanish', nativeName: 'Español', dir: 'ltr' },
    { code: 'pt', name: 'Portuguese', nativeName: 'Português', dir: 'ltr' },
    { code: 'fr', name: 'French', nativeName: 'Français', dir: 'ltr' },
    { code: 'ar', name: 'Arabic', nativeName: 'العربية', dir: 'rtl' },
    { code: 'vi', name: 'Vietnamese', nativeName: 'Tiếng Việt', dir: 'ltr' },
    { code: 'zh', name: 'Chinese', nativeName: '中文', dir: 'ltr' },
    { code: 'so', name: 'Somali', nativeName: 'Soomaali', dir: 'ltr' },
    { code: 'ht', name: 'Haitian Creole', nativeName: 'Kreyòl Ayisyen', dir: 'ltr' },
    { code: 'sw', name: 'Swahili', nativeName: 'Kiswahili', dir: 'ltr' },
    { code: 'fa', name: 'Farsi / Dari', nativeName: 'فارسی / دری', dir: 'rtl' },
    { code: 'ln', name: 'Lingala', nativeName: 'Lingála', dir: 'ltr' },
    { code: 'rw', name: 'Kinyarwanda', nativeName: 'Ikinyarwanda', dir: 'ltr' },
    { code: 'rn', name: 'Kirundi', nativeName: 'Ikirundi', dir: 'ltr' },
    { code: 'ps', name: 'Pashto', nativeName: 'پښتو', dir: 'rtl' },
    { code: 'uk', name: 'Ukrainian', nativeName: 'Українська', dir: 'ltr' },
    { code: 'ru', name: 'Russian', nativeName: 'Русский', dir: 'ltr' },
    { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', dir: 'ltr' },
    { code: 'bn', name: 'Bengali', nativeName: 'বাংলা', dir: 'ltr' },
    { code: 'ur', name: 'Urdu', nativeName: 'اردو', dir: 'rtl' },
    { code: 'ne', name: 'Nepali', nativeName: 'नेपाली', dir: 'ltr' },
    { code: 'ko', name: 'Korean', nativeName: '한국어', dir: 'ltr' },
    { code: 'tl', name: 'Tagalog / Filipino', nativeName: 'Tagalog', dir: 'ltr' },
  ]);

  var CAT_BI_PACKS = {
    es: { code: 'es', nativeName: 'Español', dir: 'ltr', setupNote: 'Prepárate. Elige tu nombre clave y presiona Comenzar. Las palabras a leer se mantienen en inglés.', warmNote: 'Prueba de sonido (práctica — sin puntaje): escucha la palabra y elige cómo se escribe.', runNote: 'Escucha la palabra en inglés y elige la escritura correcta. Usa "Más lento (0.75×)" si necesitas.', retryNote: 'Escucha otra vez y toca la palabra que oyes.', doneNote: '¡Terminaste! Guarda los resultados o muestra el código QR sellado al docente.', engOnly: 'Solo inglés', showQr: 'Mostrar código QR sellado', slower: 'Más lento (0.75×)', noSound: 'La palabra no se escuchó. Presiona el botón para oírla otra vez o avisa a tu docente.' },
    pt: { code: 'pt', nativeName: 'Português', dir: 'ltr', setupNote: 'Prepare-se. Escolha seu codinome e toque em Começar. As palavras de leitura permanecem em inglês.', warmNote: 'Teste de som (prática — sem nota): ouça a palavra e escolha a grafia correta.', runNote: 'Ouça a palavra em inglês e escolha a grafia certa. Use "Mais devagar (0.75×)" se precisar.', retryNote: 'Ouça novamente e toque na palavra que você ouve.', doneNote: 'Concluído! Salve os resultados ou mostre o código QR selado ao professor.', engOnly: 'Somente inglês', showQr: 'Mostrar QR selado', slower: 'Mais devagar (0.75×)', noSound: 'A palavra não tocou. Toque no botão para ouvir de novo ou avise seu professor.' },
    fr: { code: 'fr', nativeName: 'Français', dir: 'ltr', setupNote: 'Prépare-toi. Choisis ton nom de code et appuie sur Commencer. Les mots à lire restent en anglais.', warmNote: 'Essai de son (pratique — non noté) : écoute le mot et choisis la bonne orthographe.', runNote: 'Écoute le mot en anglais et choisis la bonne orthographe. Utilise "Plus lent (0.75×)" au besoin.', retryNote: 'Écoute encore et touche le mot que tu entends.', doneNote: 'Terminé ! Enregistre tes résultats ou montre le code QR scellé à l’enseignant.', engOnly: 'Anglais seulement', showQr: 'Afficher le QR scellé', slower: 'Plus lent (0.75×)', noSound: 'Le mot n’a pas été lu. Appuie sur le bouton pour le réécouter ou préviens ton enseignant.' },
    ar: { code: 'ar', nativeName: 'العربية', dir: 'rtl', setupNote: 'استعد. اختر اسمك الرمزي ثم اضغط ابدأ. تبقى كلمات القراءة باللغة الإنجليزية.', warmNote: 'تجربة الصوت (تدريب بدون درجة): استمع إلى الكلمة واختر الكتابة المطابقة.', runNote: 'استمع إلى الكلمة الإنجليزية واختر الكتابة الصحيحة. يمكنك استخدام "أبطأ (0.75×)" عند الحاجة.', retryNote: 'استمع مرة أخرى واضغط على الكلمة التي تسمعها.', doneNote: 'انتهيت! احفظ النتائج أو اعرض رمز QR المشفّر للمعلم.', engOnly: 'الإنجليزية فقط', showQr: 'عرض رمز QR للمعلم', slower: 'أبطأ (0.75×)', noSound: 'لم يُسمع صوت الكلمة. اضغط الزر لتسمعها مرة أخرى أو أخبر معلمك.' },
    vi: { code: 'vi', nativeName: 'Tiếng Việt', dir: 'ltr', setupNote: 'Chuẩn bị. Chọn tên mã rồi nhấn Bắt đầu. Các từ luyện đọc giữ nguyên bằng tiếng Anh.', warmNote: 'Thử âm thanh (luyện tập — không chấm điểm): nghe từ và chọn cách viết đúng.', runNote: 'Nghe từ tiếng Anh và chọn cách viết đúng. Dùng "Chậm hơn (0.75×)" nếu cần.', retryNote: 'Nghe lại và chạm vào từ bạn nghe thấy.', doneNote: 'Hoàn thành! Lưu kết quả hoặc đưa mã QR niêm phong cho giáo viên.', engOnly: 'Chỉ tiếng Anh', showQr: 'Hiện mã QR niêm phong', slower: 'Chậm hơn (0.75×)', noSound: 'Từ chưa phát ra tiếng. Nhấn nút để nghe lại hoặc báo cho giáo viên.' },
    zh: { code: 'zh', nativeName: '中文', dir: 'ltr', setupNote: '准备开始。选择代号后点击开始。朗读和听选的单词保持为英文。', warmNote: '声音测试（练习 — 不计分）：听录音并选择对应的英文单词。', runNote: '听英文单词并选择正确的拼写。需要时可点“慢速 (0.75×)”。', retryNote: '再听一次，点选你听到的单词。', doneNote: '已完成！保存结果文件，或向老师展示加密二维码。', engOnly: '仅显示英文', showQr: '展示加密二维码', slower: '慢速 (0.75×)', noSound: '单词没有播放出声音。请点按钮再听一次，或告诉老师。' },
    so: { code: 'so', nativeName: 'Soomaali', dir: 'ltr', setupNote: 'Diyaar garow. Dooro magacaaga sirta ah kaddibna taabo Bilow. Erayada akhrisku waxay ku sii jirayaan Ingiriisi.', warmNote: 'Tijaabada codka (tababar — dhibic la’aan): dhagayso erayga oo dooro sida loo qoro.', runNote: 'Dhagayso erayga Ingiriisiga oo dooro higgaadda saxda ah. Isticmaal "Ka gaabis ah (0.75×)" haddii loo baahdo.', retryNote: 'Mar kale dhagayso oo taabo erayga aad maqasho.', doneNote: 'Waad dhammaysay! Kaydi natiijooyinka ama tus macallinka koodhka QR ee xiran.', engOnly: 'Ingiriisi keliya', showQr: 'Tus koodhka QR ee xiran', slower: 'Ka gaabis ah (0.75×)', noSound: 'Eraygu ma dhawaaqin. Taabo badhanka si aad mar kale u maqasho ama u sheeg macallinkaaga.' },
    ht: { code: 'ht', nativeName: 'Kreyòl Ayisyen', dir: 'ltr', setupNote: 'Prepare ou. Chwazi non kòd ou epi peze Kòmanse. Mo pou li yo rete an Anglè.', warmNote: 'Tès son (pratik — san nòt): koute mo a epi chwazi jan li ekri a.', runNote: 'Koute mo an Anglè a epi chwazi bon òtograf la. Sèvi ak "Pi dousman (0.75×)" si ou bezwen.', retryNote: 'Koute ankò epi touche mo ou tande a.', doneNote: 'Ou fini! Anrejistre rezilta yo oswa montre pwofesè a kòd QR sele a.', engOnly: 'Anglè sèlman', showQr: 'Montre QR sele a', slower: 'Pi dousman (0.75×)', noSound: 'Mo a pa jwe. Peze bouton an pou tande li ankò oswa avèti pwofesè ou.' },
    sw: { code: 'sw', nativeName: 'Kiswahili', dir: 'ltr', setupNote: 'Jiandae. Chagua jina lako la msimbo kisha bonyeza Anza. Maneno ya kusoma yanabaki kwa Kiingereza.', warmNote: 'Jaribio la sauti (mazoezi — bila alama): sikiliza neno kisha chagua tahajia inayolingana.', runNote: 'Sikiliza neno la Kiingereza kisha chagua tahajia sahihi. Tumia "Polepole zaidi (0.75×)" ukihitaji.', retryNote: 'Sikiliza tena kisha uguse neno unalosikia.', doneNote: 'Umemaliza! Hifadhi matokeo au mwonyeshe mwalimu msimbo wa QR uliofungwa.', engOnly: 'Kiingereza pekee', showQr: 'Onyesha QR iliyofungwa', slower: 'Polepole zaidi (0.75×)', noSound: 'Neno halikusikika. Bonyeza kitufe ili ulisikie tena au mwambie mwalimu wako.' },
    fa: { code: 'fa', nativeName: 'فارسی / دری', dir: 'rtl', setupNote: 'آماده شوید. نام رمز خود را انتخاب کنید و شروع را بزنید. واژه‌های خواندن به زبان انگلیسی می‌مانند.', warmNote: 'آزمایش صدا (تمرین — بدون نمره): به واژه گوش دهید و املای درست را انتخاب کنید.', runNote: 'به واژه انگلیسی گوش دهید و املای درست را انتخاب کنید. در صورت نیاز از «آهسته‌تر (0.75×)» استفاده کنید.', retryNote: 'دوباره گوش دهید و روی واژه‌ای که می‌شنوید بزنید.', doneNote: 'تمام شد! نتایج را ذخیره کنید یا کد QR مهروموم را به معلم نشان دهید.', engOnly: 'فقط انگلیسی', showQr: 'نمایش کد QR مهروموم', slower: 'آهسته‌تر (0.75×)', noSound: 'صدای واژه پخش نشد. دکمه را بزنید تا دوباره بشنوید یا به معلم اطلاع دهید.' },
    ln: { code: 'ln', nativeName: 'Ling\u00e1la', dir: 'ltr', setupNote: 'Mibongisa. P\u0254n\u00e1 nkombo na yo ya kode mpe fin\u00e1 Band\u00e1. Maloba ya kot\u00e1nga etikali na Lingelesi.', warmNote: 'Komeka lokito (komesana kaka, kozanga mit\u00e1ngo): yok\u00e1 liloba mpe p\u0254n\u00e1 ndenge bakomaka yango.', runNote: 'Yok\u00e1 liloba ya Lingelesi mpe p\u0254n\u00e1 ndenge ya mal\u00e1mu ya kokoma yango. Salel\u00e1 "Mal\u025bmb\u025b koleka (0.75\u00d7)" soki osengeli.', retryNote: 'Yok\u00e1 lisusu mpe simb\u00e1 liloba oyo ozali koyoka.', doneNote: 'Osilisi! Bomb\u00e1 mbano na yo to lakis\u00e1 molakisi kode QR oyo ekangami.', engOnly: 'Lingelesi kaka', showQr: 'Lakis\u00e1 kode QR oyo ekangami', slower: 'Mal\u025bmb\u025b koleka (0.75\u00d7)', noSound: 'Liloba eyokanaki te. Fin\u00e1 but\u0254 mpo na koyoka yango lisusu to yebis\u00e1 molakisi na yo.' },
    rw: { code: 'rw', nativeName: 'Ikinyarwanda', dir: 'ltr', setupNote: 'Itegure. Hitamo izina ryawe ry\'ibanga, maze ukande kuri Tangira. Amagambo yo gusoma aguma mu Cyongereza.', warmNote: 'Kumva amajwi (imyitozo \u2014 nta manota): umva ijambo, maze uhitemo uko ryandikwa.', runNote: 'Umva ijambo ry\'Icyongereza, maze uhitemo uko ryandikwa neza. Koresha "Buhoro kurushaho (0.75\u00d7)" niba ubikeneye.', retryNote: 'Ongera wumve, maze ukande ku ijambo wumva.', doneNote: 'Warangije! Bika uko wakoze cyangwa ereka mwarimu kode ya QR ifunze.', engOnly: 'Icyongereza gusa', showQr: 'Erekana kode ya QR ifunze', slower: 'Buhoro kurushaho (0.75\u00d7)', noSound: 'Ijambo ntiryumvikanye. Kanda kuri buto kugira ngo wongere uryumve, cyangwa ubwire mwarimu wawe.' },
    rn: { code: 'rn', nativeName: 'Ikirundi', dir: 'ltr', setupNote: 'Itegure. Hitamwo izina ryawe ry\'ibanga, maze ufyonde kuri Tangura. Amajambo yo gusoma aguma mu Congereza.', warmNote: 'Kwumviriza amajwi (imyimenyerezo \u2014 ata manota): umviriza ijambo, maze uhitemo ingene ryandikwa.', runNote: 'Umviriza ijambo ry\'Icongereza, maze uhitemo ingene ryandikwa neza. Koresha "Buhoro gusumba (0.75\u00d7)" nimba uvyikeneye.', retryNote: 'Subira wumviririze, maze ufyonde ku jambo wumva.', doneNote: 'Warangije! Bika uko wakoze canke ereka umwigisha kode ya QR ifunze.', engOnly: 'Icongereza gusa', showQr: 'Erekana kode ya QR ifunze', slower: 'Buhoro gusumba (0.75\u00d7)', noSound: 'Ijambo ntiryumvikanye. Fyonda ku kabuto kugira ngo wongere uryumve, canke ubwire umwigisha wawe.' },
    ps: { code: 'ps', nativeName: '\u067e\u069a\u062a\u0648', dir: 'rtl', setupNote: '\u0686\u0645\u062a\u0648 \u0634\u0626. \u062e\u067e\u0644 \u067e\u067c \u0646\u0648\u0645 \u063a\u0648\u0631\u0647 \u06a9\u0693\u0626 \u0627\u0648 \u062f \u00ab\u067e\u06cc\u0644\u00bb \u062a\u06bc\u06cd \u0648\u0648\u0647\u0626. \u062f \u0644\u0648\u0633\u062a\u0644\u0648 \u06a9\u0644\u0645\u06d0 \u067e\u0647 \u0627\u0646\u06ab\u0644\u06cc\u0633\u064a \u0698\u0628\u0647 \u067e\u0627\u062a\u06d0 \u06a9\u06d0\u0696\u064a.', warmNote: '\u062f \u063a\u0696 \u06a9\u062a\u0646\u0647 (\u062a\u0645\u0631\u06cc\u0646 \u2014 \u0646\u0645\u0631\u0647 \u0646\u0647 \u0644\u0631\u064a): \u06a9\u0644\u0645\u0647 \u0648\u0627\u0648\u0631\u0626 \u0627\u0648 \u062f \u0647\u063a\u06d0 \u062f \u0644\u06cc\u06a9\u0644\u0648 \u0633\u0645\u0647 \u0628\u06bc\u0647 \u063a\u0648\u0631\u0647 \u06a9\u0693\u0626.', runNote: '\u0627\u0646\u06ab\u0644\u06cc\u0633\u064a \u06a9\u0644\u0645\u0647 \u0648\u0627\u0648\u0631\u0626 \u0627\u0648 \u062f \u0647\u063a\u06d0 \u062f \u0644\u06cc\u06a9\u0644\u0648 \u0633\u0645\u0647 \u0628\u06bc\u0647 \u063a\u0648\u0631\u0647 \u06a9\u0693\u0626. \u06a9\u0647 \u0627\u0693\u062a\u06cc\u0627 \u0648\u064a\u060c \u00ab\u0644\u0627 \u0648\u0631\u0648 (0.75\u00d7)\u00bb \u0648\u06a9\u0627\u0631\u0648\u0626.', retryNote: '\u0628\u06cc\u0627 \u0648\u0627\u0648\u0631\u0626 \u0627\u0648 \u067e\u0647 \u0647\u063a\u06d0 \u06a9\u0644\u0645\u06d0 \u06ab\u0648\u062a\u0647 \u06a9\u06d0\u0696\u062f\u0626 \u0686\u06d0 \u0627\u0648\u0631\u0626 \u06cc\u06d0.', doneNote: '\u067e\u0627\u06cc \u062a\u0647 \u0648\u0631\u0633\u06d0\u062f! \u062e\u067e\u0644\u06d0 \u067e\u0627\u06cc\u0644\u06d0 \u062e\u0648\u0646\u062f\u064a \u06a9\u0693\u0626 \u06cc\u0627 \u062a\u0693\u0644\u06cc QR \u06a9\u0648\u0689 \u069a\u0648\u0648\u0646\u06a9\u064a \u062a\u0647 \u0648\u069a\u0627\u06cc\u0627\u0633\u062a.', engOnly: '\u06cc\u0648\u0627\u0632\u06d0 \u0627\u0646\u06ab\u0644\u06cc\u0633\u064a', showQr: '\u062a\u0693\u0644\u06cc QR \u06a9\u0648\u0689 \u0648\u069a\u0627\u06cc\u0627\u0633\u062a', slower: '\u0644\u0627 \u0648\u0631\u0648 (0.75\u00d7)', noSound: '\u062f \u06a9\u0644\u0645\u06d0 \u063a\u0696 \u0648\u0627\u0646\u0647 \u0648\u0631\u06d0\u062f\u0644 \u0634\u0648. \u062a\u06bc\u06cd \u0648\u0648\u0647\u0626 \u0686\u06d0 \u0628\u06cc\u0627 \u06cc\u06d0 \u0648\u0627\u0648\u0631\u0626\u060c \u06cc\u0627 \u062e\u067e\u0644 \u069a\u0648\u0648\u0646\u06a9\u064a \u062a\u0647 \u0648\u0648\u0627\u06cc\u0627\u0633\u062a.' },
    uk: { code: 'uk', nativeName: 'Українська', dir: 'ltr', setupNote: 'Приготуйтеся. Оберіть своє кодове ім’я та натисніть Почати. Слова для читання залишаються англійською.', warmNote: 'Перевірка звуку (тренування — без оцінки): послухайте слово та виберіть правильне написання.', runNote: 'Послухайте англійське слово та оберіть правильний варіант написання. За потреби натисніть «Повільніше (0.75×)».', retryNote: 'Послухайте ще раз і натисніть слово, яке чуєте.', doneNote: 'Готово! Збережіть результати або покажіть запечатаний QR-код учителю.', engOnly: 'Лише англійською', showQr: 'Показати QR-код', slower: 'Повільніше (0.75×)', noSound: 'Слово не пролунало. Натисніть кнопку ще раз або повідомте вчителя.' },
    ru: { code: 'ru', nativeName: 'Русский', dir: 'ltr', setupNote: 'Приготовьтесь. Выберите своё кодовое имя и нажмите «Начать». Слова для чтения остаются на английском.', warmNote: 'Проверка звука (тренировка — без оценки): прослушайте слово и выберите правильное написание.', runNote: 'Прослушайте английское слово и выберите правильное написание. При необходимости используйте «Медленнее (0.75×)».', retryNote: 'Прослушайте ещё раз и нажмите на услышанное слово.', doneNote: 'Готово! Сохраните результаты или покажите учителю защищённый QR-код.', engOnly: 'Только английский', showQr: 'Показать QR-код', slower: 'Медленнее (0.75×)', noSound: 'Слово не прозвучало. Нажмите кнопку ещё раз или сообщите учителю.' },
    hi: { code: 'hi', nativeName: 'हिन्दी', dir: 'ltr', setupNote: 'तैयार हो जाएँ। अपना कोड नाम चुनें और शुरू करें दबाएँ। पढ़ने के शब्द अंग्रेज़ी में ही रहते हैं।', warmNote: 'आवाज़ जाँच (अभ्यास — बिना अंक): शब्द सुनें और सही वर्तनी चुनें।', runNote: 'अंग्रेज़ी शब्द सुनें और सही लिखावट चुनें। ज़रूरत होने पर "धीमा (0.75×)" उपयोग करें।', retryNote: 'फिर से सुनें और जो शब्द सुनें उस पर टैप करें।', doneNote: 'पूरा हुआ! परिणाम सहेजें या शिक्षक को सील किया गया QR कोड दिखाएँ।', engOnly: 'केवल अंग्रेज़ी', showQr: 'QR कोड दिखाएँ', slower: 'धीमा (0.75×)', noSound: 'शब्द सुनाई नहीं दिया। फिर से सुनने के लिए बटन दबाएँ या शिक्षक को बताएँ।' },
    bn: { code: 'bn', nativeName: 'বাংলা', dir: 'ltr', setupNote: 'প্রস্তুত হোন। আপনার কোড নাম বেছে নিন এবং শুরু করুন চাপুন। পড়ার শব্দগুলো ইংরেজিতেই থাকে।', warmNote: 'শব্দ পরীক্ষা (অনুশীলন — কোনো নম্বর নয়): শব্দটি শুনুন এবং সঠিক বানান বেছে নিন।', runNote: 'ইংরেজি শব্দটি শুনুন এবং সঠিক বানান বেছে নিন। প্রয়োজনে "ধীরে (0.75×)" ব্যবহার করুন।', retryNote: 'আবার শুনুন এবং যে শব্দটি শুনছেন সেটিতে ট্যাপ করুন।', doneNote: 'সম্পন্ন! ফলাফল সংরক্ষণ করুন বা শিক্ষককে সিল করা QR কোড দেখান।', engOnly: 'শুধু ইংরেজি', showQr: 'QR কোড দেখান', slower: 'ধীরে (0.75×)', noSound: 'শব্দটি শোনা যায়নি। আবার শুনতে বোতাম চাপুন বা শিক্ষককে জানান।' },
    ur: { code: 'ur', nativeName: 'اردو', dir: 'rtl', setupNote: 'تیار ہو جائیں۔ اپنا کوڈ نام منتخب کریں اور شروع کریں دبائیں۔ پڑھنے کے الفاظ انگریزی میں ہی رہتے ہیں۔', warmNote: 'آواز کا امتحان (مشق — بغیر نمبر): لفظ سنیں اور درست ہجے منتخب کریں۔', runNote: 'انگریزی لفظ سنیں اور درست ہجے چنیں۔ ضرورت ہو تو "آہستہ (0.75×)" استعمال کریں۔', retryNote: 'دوبارہ سنیں اور جو لفظ سنائی دے اس پر ٹیپ کریں۔', doneNote: 'مکمل! نتائج محفوظ کریں یا استاد کو محفوظ QR کوڈ دکھائیں۔', engOnly: 'صرف انگریزی', showQr: 'QR کوڈ دکھائیں', slower: 'آہستہ (0.75×)', noSound: 'لفظ سنائی نہیں دیا۔ دوبارہ سننے کے لیے بٹن دبائیں یا استاد کو بتائیں۔' },
    ne: { code: 'ne', nativeName: 'नेपाली', dir: 'ltr', setupNote: 'तयार हुनुहोस्। आफ्नो कोड नाम छान्नुहोस् र सुरु गर्नुहोस् थिच्नुहोस्। पढ्ने शब्दहरू अङ्ग्रेजीमै रहन्छन्।', warmNote: 'आवाज परीक्षण (अभ्यास — अङ्क हुँदैन): शब्द सुन्नुहोस् र सही हिज्जे छान्नुहोस्।', runNote: 'अङ्ग्रेजी शब्द सुन्नुहोस् र सही लेखाइ छान्नुहोस्। आवश्यक परे "ढिलो (0.75×)" प्रयोग गर्नुहोस्।', retryNote: 'फेरि सुन्नुहोस् र सुनेको शब्दमा ट्याप गर्नुहोस्।', doneNote: 'सकियो! नतिजा सुरक्षित गर्नुहोस् वा शिक्षकलाई सिल गरिएको QR कोड देखाउनुहोस्।', engOnly: 'अङ्ग्रेजी मात्र', showQr: 'QR कोड देखाउनुहोस्', slower: 'ढिलो (0.75×)', noSound: 'शब्द सुनिएन। फेरि सुन्न बटन थिच्नुहोस् वा शिक्षकलाई भन्नुहोस्।' },
    ko: { code: 'ko', nativeName: '한국어', dir: 'ltr', setupNote: '준비하세요. 코드 이름을 고르고 시작을 누르세요. 읽기 단어는 영어로 유지됩니다.', warmNote: '소리 확인(연습 — 점수 없음): 단어를 듣고 알맞은 철자를 고르세요.', runNote: '영어 단어를 듣고 알맞은 철자를 고르세요. 필요하면 "천천히 (0.75×)"를 누르세요.', retryNote: '다시 듣고 들린 단어를 누르세요.', doneNote: '완료했습니다! 결과를 저장하거나 선생님께 봉인된 QR 코드를 보여 주세요.', engOnly: '영어만 보기', showQr: 'QR 코드 보기', slower: '천천히 (0.75×)', noSound: '단어 소리가 나오지 않았습니다. 버튼을 다시 누르거나 선생님께 알려 주세요.' },
    tl: { code: 'tl', nativeName: 'Tagalog', dir: 'ltr', setupNote: 'Maghanda. Piliin ang iyong code name at pindutin ang Magsimula. Nananatiling nasa Ingles ang mga salitang babasahin.', warmNote: 'Subok ng tunog (pagsasanay — walang marka): pakinggan ang salita at piliin ang tamang baybay.', runNote: 'Pakinggan ang salitang Ingles at piliin ang tamang baybay. Gamitin ang "Mas mabagal (0.75×)" kung kailangan.', retryNote: 'Pakinggan muli at pindutin ang salitang narinig mo.', doneNote: 'Tapos na! I-save ang resulta o ipakita sa guro ang selyadong QR code.', engOnly: 'Ingles lamang', showQr: 'Ipakita ang QR code', slower: 'Mas mabagal (0.75×)', noSound: 'Hindi tumunog ang salita. Pindutin muli ang button o sabihin sa iyong guro.' },
  };

  function bilingualPack(lang) {
    var code = String(lang || '').trim().toLowerCase().replace(/_/g, '-').split('-')[0].slice(0, 5);
    return Object.prototype.hasOwnProperty.call(CAT_BI_PACKS, code) ? CAT_BI_PACKS[code] : null;
  }

  function resolveLoader(opts) {
    if (opts && opts.loader && typeof opts.loader._tools === 'function') return opts.loader;
    if (root && root.AlloWordSoundsTakeHome && typeof root.AlloWordSoundsTakeHome._tools === 'function') return root.AlloWordSoundsTakeHome;
    if (typeof globalThis !== 'undefined' && globalThis.AlloWordSoundsTakeHome && typeof globalThis.AlloWordSoundsTakeHome._tools === 'function') return globalThis.AlloWordSoundsTakeHome;
    if (typeof require === 'function') {
      try {
        require('./word_sounds_take_home_loader.js');
        var g = (typeof globalThis !== 'undefined' && globalThis.AlloWordSoundsTakeHome) || (root && root.AlloWordSoundsTakeHome) || null;
        if (g && typeof g._tools === 'function') return g;
      } catch (_) {}
    }
    return null;
  }

  function extractToolsLabels(loader) {
    var out = {};
    var src = loader && loader.DEFAULT_LABELS;
    if (src && typeof src === 'object') {
      Object.keys(src).forEach(function (k) {
        if (k.indexOf('tools_') === 0) out[k] = src[k];
      });
    }
    return out;
  }

  // Build a self-contained single-file offline HTML Adaptive Word Reading Check (CAT).
  // Strict connect-src 'none', pinned SHA-256 CSP, embedded recorded clips (MP3, about 570 KB), zero AI, zero network.
  function buildOfflineHtml(opts) {
    var o = opts || {};
    var loader = resolveLoader(o);
    var pool = o.pool && Array.isArray(o.pool.items) && o.pool.items.length ? o.pool : null;
    if (!pool) throw new Error('A loaded CAT audio pool is required to build an offline file.');
    var poolId = String(pool.poolId || 'pool-01').replace(/[^a-z0-9_-]/gi, '') || 'pool-01';
    var poolLabel = String(pool.label || poolId);
    var startTier = Math.max(1, Math.min(TIERS.length, Math.round(Number(o.startTier) || 3)));
    var maxItems = Math.max(12, Math.min(24, Math.round(Number(o.maxItems) || DEFAULT_MAX_ITEMS)));
    var mode = o.mode === 'adult' ? 'adult' : 'student';
    var title = String(o.title || ('Adaptive Word Reading Check — uncalibrated (' + poolLabel + ')')).trim().slice(0, 120);
    var studentCode = String(o.studentCode || '').replace(/[\r\n\t]+/g, ' ').trim();
    try { studentCode = studentCode.replace(/[^\p{L}\p{M}\p{N} ._-]+/gu, ''); } catch (_) { studentCode = studentCode.replace(/[^A-Za-z0-9 ._-]+/g, ''); }
    studentCode = studentCode.replace(/\s+/g, ' ').trim().slice(0, 40);
    var biPack = bilingualPack(o.homeLang || (Array.isArray(o.homeLanguages) && o.homeLanguages[0]) || '');
    var qrCrypto = o.qrCrypto || root.AlloPacketQrCrypto || null;
    var qrPubKey = '';
    var qrFp = '';
    if (o.qrPublicKey && qrCrypto && typeof qrCrypto.parsePublicKey === 'function' && typeof qrCrypto.studentEmbedSource === 'function') {
      var parsedPk = qrCrypto.parsePublicKey(String(o.qrPublicKey));
      if (parsedPk && parsedPk.fingerprint) {
        qrPubKey = String(o.qrPublicKey).trim();
        qrFp = parsedPk.fingerprint;
      }
    }
    var stationOn = o.stationMode === true;
    var slowAudio = o.slowAudio === true;

    var metaItems = pool.items.map(function (it) {
      return { id: it.id, word: it.word, tier: it.tier, b: it.b };
    });
    var lessonObj = {
      schema: 'alloflow-take-home-lesson/v2',
      player: VERSION,
      lessonId: 'word-reading-cat',
      revision: 'v1',
      title: title,
      language: 'en',
      mode: 'probe',
      form: poolId,
      blocks: [{ activity: 'word_reading_cat', items: metaItems }],
      activityTitles: { word_reading_cat: 'Adaptive Word Reading Check' },
      cat: { poolId: poolId, poolLabel: poolLabel, startTier: startTier, mode: mode, maxItems: maxItems, slowAudio: slowAudio, homeLang: biPack ? biPack.code : '' },
    };
    if (biPack) lessonObj.homeLanguages = [biPack.code];
    if (qrPubKey) lessonObj.qr = { k: qrPubKey, fp: qrFp };
    if (stationOn) lessonObj.stationMode = true;
    var cfg = {
      version: VERSION,
      measure: MEASURE,
      scoreUnit: SCORE_UNIT,
      autoMs: AUTO_MS,
      poolId: poolId,
      poolLabel: poolLabel,
      startTier: startTier,
      minItems: DEFAULT_MIN_ITEMS,
      maxItems: maxItems,
      seTarget: DEFAULT_SE_TARGET,
      maxPerTier: MAX_PER_TIER,
      guessing: mode === 'student' ? STUDENT_GUESSING : 0,
      mode: mode,
      slowAudio: slowAudio,
      title: title,
      studentCode: studentCode,
      bi: biPack,
      say: mode === 'student' ? instructionClips(o.instructions) : null,
      hearIns: HEAR_INSTRUCTIONS,
      qrPublicKey: qrPubKey,
      qrFp: qrFp,
      stationMode: stationOn,
      tiers: TIERS,
      items: pool.items.map(function (it) {
        return { id: it.id, word: it.word, tier: it.tier, b: it.b, choices: it.choices, audio: it.audio || '' };
      }),
    };
    var toolsLabels = extractToolsLabels(loader);
    var toolsSrc = loader && typeof loader._tools === 'function' ? String(loader._tools) : '';
    var fontCss = loader && loader.FONT_CSS ? loader.FONT_CSS : '';
    var toolsCss = loader && loader.TOOLS_CSS ? loader.TOOLS_CSS : '';
    var fontCredit = loader && loader.FONT_CREDIT ? loader.FONT_CREDIT : '';
    var openAddr = loader && typeof loader.openAddress === 'function' ? loader.openAddress() : 'apomera.github.io/AlloFlow/packets-open.html';

    var bridge = root && root.AlloPacketStationBilingual;
    if (biPack && !bridge && typeof module !== 'undefined' && module.exports && typeof require === 'function') {
      bridge = require('./packets_station_bilingual.js');
    }
    var controls = biPack && bridge && bridge.CONTROL_CSS ? bridge.bilingualBundle([biPack.code]) : null;
    var scriptBody = [
      '(function(){',
      '"use strict";',
      'var lesson=' + safeJsonEmbed(lessonObj) + ';',
      'var labels=' + safeJsonEmbed(toolsLabels) + ';',
      'var CFG=' + safeJsonEmbed(cfg) + ';',
      controls ? 'var syncLabels=(' + String(bridge.takeHomeBilingual) + ')({doc:document,el:mk,controlsOnly:true,data:' + safeJsonEmbed(controls) + '});' : 'var syncLabels=null;',
      '/*afqr-start*/var qrLib=' + (qrPubKey ? qrCrypto.studentEmbedSource() : 'null') + ';/*afqr-end*/',
      'var win=window;',
      "var storageKey = 'alloflow-take-home:' + lesson.lessonId + ':' + lesson.revision + ':' + CFG.poolId;",
      "function validParentOrigin(raw){if(typeof raw!=='string'||!raw)return '';try{var u=new URL(raw),h=(u.hostname||'').toLowerCase(),p=(u.protocol||'').toLowerCase(),s='ht'+'tp';if(p===s+'s:'&&u.origin&&u.origin!=='null')return u.origin;if(p===s+':'&&(h==='localhost'||h==='127.0.0.1'))return u.origin;}catch(_){}return '';}",
      "function sendParent(message){var el=document.getElementById('packet-store-snapshot');if(!el||win.parent===win)return false;try{var snap=safeJsonParse(el.textContent||'null')||{};var targetOrigin = validParentOrigin(snap.parentOrigin) || '*';win.parent.postMessage(message, targetOrigin);return true;}catch(_){}return false;}",
      "function safeJsonParse(raw){return JSON.parse(raw,function(k,v){return(k==='__proto__'||k==='constructor'||k==='prototype')?undefined:v;});}",
      "function readStore(){var s=document.getElementById('packet-store-snapshot');if(s){try{var sn=safeJsonParse(s.textContent||'null');var raw=sn&&typeof sn==='object'?(sn.items&&typeof sn.items[storageKey]==='string'?sn.items[storageKey]:(typeof sn.value==='string'?sn.value:'')):'';if(raw)return safeJsonParse(raw);}catch(_){}}try{var r=localStorage.getItem(storageKey);return r?safeJsonParse(r):null;}catch(_){return null;}}",
      "function writeStore(v){var raw=JSON.stringify(v);if(document.getElementById('packet-store-snapshot')&&win.parent!==win){sendParent({kind:'alloflow-packet-store',key:storageKey,value:raw});return;}try{localStorage.setItem(storageKey,raw);}catch(_){}}",
      "function clearStore(){if(document.getElementById('packet-store-snapshot')&&win.parent!==win){sendParent({kind:'alloflow-packet-store',key:storageKey,value:null});return;}try{localStorage.removeItem(storageKey);}catch(_){}}",
      'var CAT=(' + engineEmbedSource() + ')();',
      'var ADJ=["Alpine","Arctic","Bold","Brave","Bright","Calm","Clever","Cool","Cosmic","Daring","Eager","Epic","Fair","Fast","Fierce","Gentle","Grand","Happy","Heroic","Hyper","Jolly","Kind","Lively","Lucky","Magic","Mighty","Neon","Noble","Proud","Quick","Rapid","Royal","Silent","Smart","Solar","Sonic","Steady","Super","Swift","Tough","Turbo","Unique","Vivid","Wild","Wise","Zealous"];',
      'var ANI=["Badger","Bear","Beaver","Bison","Cat","Cobra","Cougar","Crane","Crow","Deer","Dingo","Dolphin","Dragon","Eagle","Elk","Falcon","Ferret","Fox","Gecko","Goat","Hawk","Heron","Horse","Husky","Ibex","Jaguar","Koala","Lemur","Leopard","Lion","Lizard","Lynx","Moose","Otter","Owl","Panda","Panther","Parrot","Penguin","Puma","Rabbit","Raven","Ray","Rhino","Seal","Shark","Sloth","Snake","Spider","Swan","Tiger","Turtle","Viper","Wolf"];',
      'var $=function(id){return document.getElementById(id);};',
      'function mk(tag,attrs,kids){var n=document.createElement(tag);if(attrs)Object.keys(attrs).forEach(function(k){var v=attrs[k];if(k==="text")n.textContent=v==null?"":String(v);else if(k==="hidden")n.hidden=!!v;else if(k==="on"&&v)Object.keys(v).forEach(function(ev){n.addEventListener(ev,v[ev]);});else if(v!=null&&v!==false)n.setAttribute(k,v===true?"":String(v));});if(kids)kids.forEach(function(c){if(c!=null&&c!==false)n.appendChild(typeof c==="string"?document.createTextNode(c):c);});return n;}',
      'var app=$("app"),pageEl=document.querySelector("main")||app,cAdj=mk("select",{id:"c-adj"}),cAni=mk("select",{id:"c-ani"}),biOn=!!CFG.bi,biEverOn=!!CFG.bi,hasQr=!!CFG.qrPublicKey,savedStore=readStore()||{},lastQrCode="",stationDeck=[],stationIdx=0,lastDeckSid="",addedToDeck=false;',
      'function sayLive(msg){var lv=$("live");if(lv)lv.textContent=msg==null?"":String(msg);}',
      'app.textContent="";',
      'var skipB=mk("button",{type:"button","class":"skip-btn",text:"Skip to check",on:{click:function(){if(pageEl&&typeof pageEl.focus==="function")pageEl.focus();}}});if(document.body)document.body.insertBefore(skipB,document.body.firstChild);',
      'var biBar=CFG.bi?mk("div",{"class":"bi-bar"},[mk("button",{id:"b-bi",type:"button","aria-pressed":"true",lang:CFG.bi.code,dir:CFG.bi.dir,text:CFG.bi.nativeName})]):null;',
      'if(biBar)app.appendChild(biBar);',
      'var sBi=CFG.bi?mk("p",{id:"s-bi","class":"bi-note",dir:CFG.bi.dir,lang:CFG.bi.code,text:CFG.bi.setupNote}):null;',
      'var rBi=CFG.bi?mk("p",{id:"r-bi","class":"bi-note",dir:CFG.bi.dir,lang:CFG.bi.code,text:CFG.bi.runNote}):null;',
      'var dBi=CFG.bi?mk("p",{id:"d-bi","class":"bi-note",dir:CFG.bi.dir,lang:CFG.bi.code,text:CFG.bi.doneNote}):null;',
      'var whoFixed=CFG.studentCode?mk("p",{id:"c-fixed","class":"hint",text:"Student code name: "+CFG.studentCode}):null;',
      'var nameGrid=mk("div",{"class":"grid",hidden:!!CFG.studentCode},[mk("div",{},[mk("label",{"for":"c-adj",text:"Student code name (first word)"}),cAdj]),mk("div",{},[mk("label",{"for":"c-ani",text:"Student code name (second word)"}),cAni])]);',
      'var resumeBox=mk("div",{id:"s-resume","class":"resume-box",hidden:true},[mk("p",{id:"s-resume-msg","class":"hint"}),mk("div",{"class":"row"},[mk("button",{id:"b-resume",type:"button","class":"primary",text:"Continue where I left off"}),mk("button",{id:"b-reset-run",type:"button",text:"Start over"})])]);',
      'var stSetupFold=mk("details",{id:"s-station-fold","class":"qr-fallback",hidden:true},[mk("summary",{id:"s-station-sum",text:"Teacher: Review station QR deck (0)"}),mk("div",{id:"s-station-body"})]);',
      'var sSetup=mk("section",{id:"s-setup","class":"card"},[mk("h2",{text:"Get ready"}),sBi,resumeBox,whoFixed,nameGrid,mk("p",{"class":"hint",text:CFG.poolLabel+" · Up to "+CFG.maxItems+" words · "+(CFG.mode==="adult"?"Adult-led reading mode":"Student listen-and-pick mode (1 audio check + scored words)")}),mk("p",{id:"s-note","class":"hint",role:"alert",hidden:true}),mk("div",{"class":"row"},[mk("button",{id:"b-start",type:"button","class":"primary",text:"Start check"})]),stSetupFold]);',
      'var sRun=mk("section",{id:"s-run","class":"card",hidden:true},[mk("h2",{id:"r-head",tabindex:"-1"}),mk("p",{id:"r-meta","class":"hint"}),rBi,mk("div",{"class":"prompt-box"},[mk("p",{id:"r-prompt","class":"prompt"}),mk("p",{id:"r-note","class":"hint",role:"status",hidden:true}),mk("p",{id:"r-sound","class":"hint warn",role:"status",hidden:true}),mk("div",{"class":"row"},[mk("button",{id:"b-play",type:"button",text:"Hear word again (R)"}),CFG.say?mk("button",{id:"b-hear-ins",type:"button",text:CFG.hearIns}):null,mk("button",{id:"b-slow-audio",type:"button","aria-pressed":CFG.slowAudio?"true":"false",title:"Toggle 0.75\u00d7 slower audio (L)",text:"0.75\u00d7 Slower"}),mk("button",{id:"b-timer-toggle",type:"button","aria-pressed":"false",hidden:CFG.mode==="student",text:"Start timer (T)"}),mk("button",{id:"b-timer-reset",type:"button",hidden:CFG.mode==="student",text:"Restart timer"}),mk("span",{id:"r-timer","class":"hint",text:"0.0 s",hidden:CFG.mode==="student"})])]),mk("div",{id:"r-adult","class":"row",hidden:true},[mk("button",{id:"b-quick",type:"button","class":"primary",text:"Quick (< 2.5 s) [1]"}),mk("button",{id:"b-slow",type:"button",text:"Slow (2.5+ s) [2]"}),mk("button",{id:"b-miss",type:"button",text:"Missed [3]"})]),mk("div",{id:"r-choices","class":"choices",role:"group","aria-label":"Word choices",hidden:true}),mk("div",{"class":"row"},[mk("button",{id:"b-undo",type:"button",text:"Undo last word (Z)",hidden:true}),mk("button",{id:"b-skip-warm",type:"button",text:"Skip audio check",hidden:true}),mk("button",{id:"b-stop",type:"button",text:"Stop check now"})])]);',
      'var qrFallback=mk("details",{id:"d-qr-fallback","class":"qr-fallback"},[mk("summary",{text:"If the scan does not work"}),mk("p",{"class":"hint",text:"Press Copy sealed code and paste it on Collect by sealed QR, or save your results file."}),mk("div",{"class":"qr-row"},[mk("button",{id:"b-qr-copy",type:"button",text:"Copy sealed code"})]),mk("pre",{id:"d-qr-code","class":"qr-code",tabindex:"0"}),mk("p",{id:"d-qr-copy-status","class":"hint",role:"status"})]);',
      'var qrWrap=mk("div",{id:"d-qr-wrap","class":"qr-box",hidden:true},[mk("p",{id:"d-qr-head","class":"hint",text:"Show this QR code to your teacher"}),mk("div",{id:"d-qr-img"}),mk("p",{id:"d-qr-note","class":"hint"}),qrFallback]);',
      'var stDoneFold=mk("details",{id:"d-station-fold","class":"qr-fallback",hidden:true},[mk("summary",{id:"d-station-sum",text:"Teacher: Review station QR deck (0)"}),mk("div",{id:"d-station-body"})]);',
      'var tDetails=mk("details",CFG.mode==="student"?{id:"d-teacher-wrap",hidden:true}:{id:"d-teacher-wrap",open:"open"},[mk("summary",{text:"Teacher summary"}),mk("p",{id:"d-lead"}),mk("p",{id:"d-note","class":"hint"}),mk("div",{id:"d-tiers"}),mk("p",{id:"d-next"})]);',
      'var sDone=mk("section",{id:"s-done","class":"card",hidden:true},[mk("h2",{id:"d-title",tabindex:"-1",text:CFG.mode==="student"?"All done!":"Check summary"}),dBi,mk("p",{id:"d-student-msg","class":"hint",hidden:CFG.mode!=="student",text:hasQr?"Great work! Show your teacher the QR code below. Press Save my results if it does not scan.":"Great work! Press Save my results."}),qrWrap,mk("div",{"class":"row"},[mk("button",{id:"b-json",type:"button","class":hasQr?"":"primary",text:"Save my results"}),mk("button",{id:"b-csv",type:"button",text:"Save as spreadsheet (CSV)"}),mk("button",{id:"b-print",type:"button",text:"Print summary"}),mk("button",{id:"b-again",type:"button","class":(CFG.stationMode&&hasQr)?"primary":"",text:(CFG.stationMode&&hasQr)?"Next student":"Check another student"})]),stDoneFold,tDetails,mk("p",{id:"d-said","class":"hint",role:"status"})]);',
      'app.appendChild(sSetup);app.appendChild(sRun);app.appendChild(sDone);',
      'var state=null,inWarmup=false,warmupObj=null,timerId=0,tRun=false,tAcc=0,tFrom=0,tUsed=false,startedAt=0,itemAt=0,lastFiles=null,activeAudio=null,slowAudio=CFG.slowAudio===true,slowAudioUsed=false,replays=0,audioFailures=0,warmupResult="none",playGen=0,failGen=-1,endHook=null,itRep=0,itSlow=false,shownAt=0,firstEnd=0,audOn=false,audioRate=slowAudio?0.75:1,ltTools=null,syncingSpeed=false,audWd=0;',
      toolsSrc ? ('try{ltTools=(' + toolsSrc + ')({doc:document,win:win,L:labels,el:mk,page:pageEl,app:app,prefs:savedStore.tools||(CFG.slowAudio?{speed:1}:null),speed:true,choices:false,directions:false,sounds:false,onSpeed:function(r){audioRate=Number(r)||1;slowAudio=audioRate<0.99;if(slowAudio){slowAudioUsed=true;itSlow=true;}var sb=$("b-slow-audio");if(sb)sb.setAttribute("aria-pressed",slowAudio?"true":"false");applyRate(activeAudio);},onSrQuiet:function(q){if(q){stopAudio();drawT();}},store:function(){if(!ltTools)return;var fn=typeof ltTools.prefs==="function"?ltTools.prefs:(typeof ltTools.save==="function"?ltTools.save:null);if(!fn)return;savedStore.tools=fn.call(ltTools);writeStore(savedStore);}});}catch(_){}') : '',
      'function isSrQuiet(){try{if(ltTools&&typeof ltTools.srQuiet==="function"&&ltTools.srQuiet())return true;var de=document.documentElement;if(de&&(de.getAttribute("data-sr-quiet")==="1"||de.getAttribute("data-udl-sr-quiet")==="1"))return true;}catch(_){}return false;}',
      'function saveRun(){if(!state||$("s-run").hidden||inWarmup)return;var s=state.summary();var who=CFG.studentCode||[cAdj.value,cAni.value].filter(Boolean).join(" ")||"";savedStore.run={poolId:CFG.poolId,who:who,startedAt:startedAt,replays:replays,audioFailures:audioFailures,slowAudioUsed:slowAudioUsed,warmupResult:warmupResult,history:s.history.map(function(h){return{itemId:h.itemId,correct:h.correct,automatic:h.automatic,response:h.response,ms:h.ms,choicePositions:h.choicePositions,correctSlot:h.correctSlot,replays:h.replays,slowAudio:h.slowAudio,msAfterAudio:h.msAfterAudio,shownAt:h.shownAt};})};writeStore(savedStore);}',
      'function clearRun(){if(savedStore&&savedStore.run){delete savedStore.run;if(savedStore.tools)writeStore(savedStore);else clearStore();}}',
      'function syncResume(){var r=savedStore&&savedStore.run;var has=!!(r&&Array.isArray(r.history)&&r.history.length&&(!r.poolId||r.poolId===CFG.poolId)&&(!CFG.studentCode||!r.who||r.who===CFG.studentCode));resumeBox.hidden=!has;if(has)$("s-resume-msg").textContent="Saved progress for "+(r.who||"Student")+" ("+r.history.length+" words).";}',
      'function maskLbl(name,n){var parts=String(name||"").trim().split(/\\s+/).filter(Boolean).slice(0,2);return parts.length?parts.map(function(w){return w.length<=1?w+"*":w.charAt(0)+"***";}).join(" "):("Student "+n);}',
      'function copyQrText(code,statusEl){if(!code)return;var ok=function(){if(statusEl)statusEl.textContent="Copied sealed code.";};var fb=function(){try{var ta=document.createElement("textarea");ta.value=String(code);ta.setAttribute("readonly","");ta.style.cssText="position:fixed;top:0;inset-inline-start:0;width:1px;height:1px;opacity:0;clip-path:inset(50%)";document.body.appendChild(ta);ta.focus();ta.select();var c=document.execCommand&&document.execCommand("copy");document.body.removeChild(ta);if(c){ok();return;}}catch(_){}if(statusEl)statusEl.textContent="Select and copy the code above.";};try{var p=win.navigator.clipboard.writeText(code);if(p&&p.then)p.then(ok,fb);else fb();}catch(_){fb();}}',
      'function drawStationDeck(focusRole){var showIt=!!(CFG.stationMode&&hasQr&&stationDeck.length);stSetupFold.hidden=!showIt;stDoneFold.hidden=!showIt;if(!showIt){if(focusRole==="clear"){var fb=!$("s-done").hidden?$("b-again"):$("b-start");fNoScroll(fb);}return;}if(stationIdx>=stationDeck.length)stationIdx=stationDeck.length-1;if(stationIdx<0)stationIdx=0;var cur=stationDeck[stationIdx];var txt="Teacher: Review station QR deck ("+stationDeck.length+")";$("s-station-sum").textContent=txt;$("d-station-sum").textContent=txt;var activeHost=!$("s-done").hidden?$("d-station-body"):$("s-station-body");var toFocus=null;[$("s-station-body"),$("d-station-body")].forEach(function(host){host.textContent="";var stStatus=mk("p",{"class":"hint",role:"status"});var imgBox=mk("div",{"class":"qr-box"});if(qrLib&&cur.code)imgBox.appendChild(qrLib.qrImgEl(document,cur.code,"Station QR code "+(stationIdx+1)));var prevB=mk("button",{type:"button",text:"Previous",on:{click:function(){stationIdx=(stationIdx-1+stationDeck.length)%stationDeck.length;drawStationDeck("prev");}}});var nextB=mk("button",{type:"button",text:"Next",on:{click:function(){stationIdx=(stationIdx+1)%stationDeck.length;drawStationDeck("next");}}});var cpB=mk("button",{type:"button",text:"Copy code",on:{click:function(){copyQrText(cur.code,stStatus);}}});var clrB=mk("button",{type:"button",text:"Clear deck",on:{click:function(){stationDeck=[];stationIdx=0;drawStationDeck("clear");}}});host.appendChild(mk("p",{"class":"hint",text:"Student "+(stationIdx+1)+" of "+stationDeck.length+": "+cur.label+" ("+cur.time+")"}));host.appendChild(imgBox);host.appendChild(mk("div",{"class":"row"},[prevB,nextB,cpB,clrB]));host.appendChild(stStatus);if(host===activeHost){if(focusRole==="prev")toFocus=prevB;else if(focusRole==="next")toFocus=nextB;}});if(toFocus)fNoScroll(toFocus);}',
      'function retryNote(){var rn=$("r-note");rn.hidden=false;rn.textContent="";rn.appendChild(document.createTextNode("Listen again and tap the word you hear."));if(biOn&&CFG.bi&&CFG.bi.retryNote){rn.appendChild(document.createTextNode(" ("));rn.appendChild(mk("bdi",{lang:CFG.bi.code,dir:CFG.bi.dir,text:CFG.bi.retryNote}));rn.appendChild(document.createTextNode(")"));}}',
      'function syncBi(){if(!CFG.bi)return;if(syncLabels)syncLabels(biOn);if(sBi)sBi.hidden=!biOn;if(rBi){rBi.hidden=!biOn;rBi.textContent=inWarmup?CFG.bi.warmNote:CFG.bi.runNote;}if(dBi)dBi.hidden=!biOn;var bt=$("b-bi");if(bt){bt.setAttribute("aria-pressed",biOn?"true":"false");bt.setAttribute("lang",CFG.bi.code);bt.setAttribute("dir",CFG.bi.dir);bt.textContent="";bt.appendChild(mk("bdi",{lang:CFG.bi.code,dir:CFG.bi.dir,text:CFG.bi.nativeName}));if(biOn){bt.appendChild(document.createTextNode(" ("));bt.appendChild(mk("bdi",{lang:CFG.bi.code,dir:CFG.bi.dir,text:CFG.bi.engOnly}));bt.appendChild(document.createTextNode(")"));}}}',
      'if($("b-bi"))$("b-bi").onclick=function(){biOn=!biOn;if(biOn)biEverOn=true;syncBi();if(!$("r-sound").hidden)soundNote(true);if(!$("r-note").hidden&&$("r-note").textContent.indexOf("Listen again")===0)retryNote();sayLive(biOn?(CFG.bi.nativeName+" directions on"):"English directions only");};',
      'function fill(sel,arr,ph){sel.textContent="";var o0=document.createElement("option");o0.value="";o0.textContent=ph;sel.appendChild(o0);arr.forEach(function(w){var o=document.createElement("option");o.value=w;o.textContent=w;sel.appendChild(o);});}',
      'fill(cAdj,ADJ,"Pick first word");fill(cAni,ANI,"Pick second word");',
      'var STOPNOTE="Ending early keeps only the answers so far. An adult presses Stop again to end.",stopArmed=false,stopAt=0,stopTm=0,stopLabel="";',
      'function disarmStop(){stopArmed=false;if(stopTm){clearTimeout(stopTm);stopTm=0;}var b=$("b-stop");if(b&&stopLabel)b.textContent=stopLabel;var n=$("r-note");if(n&&n.textContent===STOPNOTE){n.hidden=true;n.textContent="";}}',
      'function armStop(){stopArmed=true;stopAt=Date.now();$("b-stop").textContent="Adult: press again to end";var n=$("r-note");n.hidden=false;n.textContent=STOPNOTE;if(stopTm)clearTimeout(stopTm);stopTm=setTimeout(disarmStop,6000);}',
      'var saved=true,leaveArmed=false,againLabel="";',
      'function disarmLeave(){leaveArmed=false;var b=$("b-again");if(b&&againLabel)b.textContent=againLabel;}',
      'function markSaved(){saved=true;disarmLeave();}',
      'win.addEventListener("beforeunload",function(ev){if(!(CFG.stationMode&&stationDeck.length>0)&&(!state||(lastFiles&&saved)))return;ev.preventDefault();ev.returnValue="";return "";});',
      'win.addEventListener("pagehide",function(){stopT();stopAudio();});',
      'function fNoScroll(n){if(!n||typeof n.focus!=="function")return;try{n.focus({preventScroll:true});}catch(_){try{n.focus();}catch(_){}}}',
      'function stopAudio(keepHook){playGen++;audOn=false;if(audWd){clearTimeout(audWd);audWd=0;}if(!keepHook)endHook=null;if(INS)INS.stop();if(activeAudio){try{activeAudio.onended=null;activeAudio.onerror=null;activeAudio.onloadedmetadata=null;activeAudio.pause();}catch(_){}}}',
      'function applyRate(a){if(!a)return;var r=slowAudio?(audioRate<0.99?audioRate:0.75):(audioRate>1.01?audioRate:1);try{if("preservesPitch" in a)a.preservesPitch=true;else if("mozPreservesPitch" in a)a.mozPreservesPitch=true;else if("webkitPreservesPitch" in a)a.webkitPreservesPitch=true;}catch(_){}try{a.defaultPlaybackRate=r;a.playbackRate=r;}catch(_){}}',
      'var NO_SOUND=' + JSON.stringify(NO_SOUND_TEXT) + ';',
      'var INS=CFG.say?(' + String(createInstructionPlayer).split(/\r?\n/).filter(function (l) { return !/^\s*(?:\/\/.*)?$/.test(l); }).join('\n') + ')(CFG.say,function(){if(!activeAudio)activeAudio=new Audio();return activeAudio;}):null,introDue=false;',
      'function playWord(uri){if(introDue&&INS){introDue=false;INS.play(["main"],function(){playClip(uri);});return;}playClip(uri);}',
      'function soundNote(on){var n=$("r-sound");if(!n)return;n.hidden=!on;n.textContent="";if(!on)return;n.appendChild(document.createTextNode(NO_SOUND));if(biOn&&CFG.bi&&CFG.bi.noSound){n.appendChild(document.createTextNode(" ("));n.appendChild(mk("bdi",{lang:CFG.bi.code,dir:CFG.bi.dir,text:CFG.bi.noSound}));n.appendChild(document.createTextNode(")"));}}',
      'function clipFailed(g,err){if(g!==playGen||failGen===g)return;if(err&&err.name==="AbortError")return;failGen=g;audioFailures++;soundNote(true);if(INS&&CFG.mode==="student")INS.play(["nosound"]);}',
      'function curMs(){return tRun?(tAcc+Math.max(0,Date.now()-tFrom)):tAcc;}',
      'function drawT(){var isA=CFG.mode==="adult"&&!inWarmup;$("r-timer").hidden=!isA;$("b-timer-toggle").hidden=!isA;$("b-timer-reset").hidden=!isA;if(!isA)return;var s=curMs()/1000,st=tRun?(s>=2.5?"slow":"running"):(audOn?"listening":(tAcc>0?(s>=2.5?"slow":"paused"):"ready"));$("r-timer").setAttribute("data-timer-state",st);$("r-timer").textContent=tRun?(s.toFixed(1)+" s"+(s>=2.5?" (2.5+ s)":"")):(audOn?"0.0 s \\u00b7 Listening\\u2026":(tAcc>0?(s.toFixed(1)+" s"+(s>=2.5?" (2.5+ s)":"")+" \\u00b7 Paused"):"0.0 s \\u00b7 Ready"));$("b-timer-toggle").setAttribute("aria-pressed",tRun?"true":"false");$("b-timer-toggle").textContent=tRun?"Stop timer (T)":(tAcc>0?"Resume timer (T)":"Start timer (T)");}',
      'function playClip(uri){stopAudio(true);audOn=false;if(CFG.mode==="adult"){if(timerId){clearInterval(timerId);timerId=0;}tRun=false;tAcc=0;tFrom=0;tUsed=false;}var g=++playGen;soundNote(false);if(!uri){clipFailed(g);drawT();return;}try{if(!activeAudio)activeAudio=new Audio();var clrWd=function(){if(audWd){clearTimeout(audWd);audWd=0;}};var finishClip=function(){if(g!==playGen)return;clrWd();audOn=false;if(CFG.mode==="adult"){if(!firstEnd){firstEnd=Date.now();itemAt=firstEnd;}beginT(true);return;}if(!endHook)return;var h=endHook;endHook=null;h();};var armWd=function(){clrWd();var r=slowAudio?(audioRate<0.99?audioRate:0.75):(audioRate>1.01?audioRate:1);var dur=(activeAudio&&isFinite(activeAudio.duration)&&activeAudio.duration>0)?activeAudio.duration:0;var ms=dur?Math.max(4500,Math.min(20000,Math.ceil((dur/Math.max(0.5,r))*1000)+1800)):10000;audWd=setTimeout(function(){audWd=0;if(g!==playGen)return;try{activeAudio.onended=null;activeAudio.onerror=null;activeAudio.onloadedmetadata=null;activeAudio.pause();}catch(_){}finishClip();},ms);};activeAudio.onerror=function(){if(g===playGen){clrWd();audOn=false;drawT();}clipFailed(g);};activeAudio.onloadedmetadata=function(){if(g!==playGen)return;armWd();};activeAudio.onended=finishClip;activeAudio.src=uri;applyRate(activeAudio);if(slowAudio)itSlow=true;audOn=true;drawT();armWd();var p=activeAudio.play();if(p&&p.catch)p.catch(function(e){if(g===playGen&&!(e&&e.name==="AbortError")){clrWd();audOn=false;drawT();}clipFailed(g,e);});}catch(_){if(audWd){clearTimeout(audWd);audWd=0;}audOn=false;drawT();clipFailed(g);}}',
      'function itLog(e){e.replays=itRep;e.slowAudio=itSlow;e.msAfterAudio=firstEnd?Math.max(0,Date.now()-firstEnd):(audOn?0:null);e.shownAt=shownAt;return e;}',
      'function stopT(){if(timerId){clearInterval(timerId);timerId=0;}if(tRun){tAcc+=Math.max(0,Date.now()-tFrom);tRun=false;tFrom=0;}drawT();}',
      'function recMs(){return tUsed?curMs():Math.max(0,Date.now()-itemAt);}',
      'function beginT(rst){if(CFG.mode!=="adult"||inWarmup)return;if(timerId){clearInterval(timerId);timerId=0;}if(rst)tAcc=0;tFrom=Date.now();tRun=true;tUsed=true;if(rst||!itemAt)itemAt=tFrom;drawT();timerId=setInterval(drawT,100);}',
      'function startT(){if(timerId){clearInterval(timerId);timerId=0;}tRun=false;tAcc=0;tFrom=0;tUsed=false;itemAt=Date.now();shownAt=itemAt;firstEnd=0;itRep=0;itSlow=slowAudio;drawT();}',
      'function show(id){["s-setup","s-run","s-done"].forEach(function(k){$(k).hidden=k!==id;});}',
      "function dl(name,txt,type){if(document.getElementById('packet-store-snapshot')&&sendParent({kind:'alloflow-packet-save',name:name,text:txt,type:type}))return;var b=new Blob([txt],{type:type}),u=URL.createObjectURL(b),a=document.createElement('a'),ok=false;a.href=u;a.download=name;try{document.body.appendChild(a);a.click();ok=true;}finally{if(a.parentNode)a.parentNode.removeChild(a);setTimeout(function(){try{URL.revokeObjectURL(u);}catch(_){}},ok?5000:0);}}",
      'function noQrMsg(){var m=$("d-student-msg");if(m)m.textContent="Great work! Press Save my results.";}function renderQr(){if(!CFG.qrPublicKey)return;if(!qrLib||!lastFiles||!lastFiles.json){noQrMsg();return;}try{var sealed=qrLib.sealResult(lastFiles.json,CFG.qrPublicKey);lastQrCode=sealed.code;var host=$("d-qr-img");host.textContent="";host.appendChild(qrLib.qrImgEl(document,sealed.code,"Sealed results QR code for teacher"));$("d-qr-code").textContent=sealed.code;$("d-qr-copy-status").textContent="";$("d-qr-note").textContent="Your results are locked inside this code. "+(String(CFG.qrPublicKey).indexOf("AFPK2.")===0?"Your teacher opens it with their QR password.":"Your teacher opens it with their teacher key.")+" Nothing is sent over the internet. (Key "+CFG.qrFp+")";qrWrap.hidden=false;if(CFG.stationMode&&lastFiles.json.sessionId!==lastDeckSid){if(stationDeck.length<15){lastDeckSid=lastFiles.json.sessionId;stationDeck.push({label:maskLbl(lastFiles.json.learner,stationDeck.length+1),time:String(lastFiles.json.finishedLocal||"").slice(11,16),code:sealed.code,fp:CFG.qrFp});stationIdx=stationDeck.length-1;addedToDeck=true;}else{addedToDeck=false;$("d-said").textContent="Station QR deck is full (15 students). Scan or save this student\u2019s results before moving on, or clear the deck after scanning.";}drawStationDeck();}}catch(_){lastQrCode="";addedToDeck=false;$("d-qr-note").textContent="Could not create a QR code on this browser — press Save my results instead.";qrWrap.hidden=false;noQrMsg();}}',
      'function render(){syncBi();disarmStop();stopAudio();if(inWarmup&&warmupObj){$("r-head").textContent="Audio check (practice — not scored)";$("r-meta").textContent="Make sure you can hear the word, then pick the matching spelling.";$("r-prompt").textContent="Listen and choose the matching word";$("r-note").hidden=true;$("r-adult").hidden=true;$("r-choices").hidden=false;$("b-skip-warm").hidden=false;$("r-choices").textContent="";warmupObj.choices.forEach(function(opt,idx){var b=document.createElement("button");b.type="button";b.textContent=opt;b.setAttribute("data-key",String(idx+1));b.onclick=function(){if(opt===warmupObj.item.word){inWarmup=false;warmupResult="passed";$("b-skip-warm").hidden=true;$("r-note").hidden=true;startedAt=Date.now();render();fNoScroll($("r-head"));}else{retryNote();if(isSrQuiet())return;if(INS&&INS.has("retry"))INS.play(["retry"],function(){playClip(warmupObj.item.audio);});else playClip(warmupObj.item.audio);}};$("r-choices").appendChild(b);});if(!isSrQuiet())playWord(warmupObj.item.audio);return;}',
      '$("b-skip-warm").hidden=true;$("r-note").hidden=true;var c=state&&state.currentItem();if(!c){finish();return;}$("r-head").textContent="Word "+c.itemNumber+" of up to "+c.maxItems;$("r-meta").textContent=CFG.mode==="adult"?"Ask the student to read this word aloud.":"Listen to the word and pick the matching spelling.";sayLive("Word "+c.itemNumber+" of up to "+c.maxItems);',
      '$("b-undo").hidden=!(CFG.mode==="adult"&&c.itemNumber>1);startT();endHook=CFG.mode==="student"?function(){itemAt=Date.now();firstEnd=itemAt;}:null;if(CFG.mode==="adult"){$("r-prompt").textContent=c.item.word;$("r-adult").hidden=false;$("r-choices").hidden=true;}else{$("r-prompt").textContent="Listen and choose the matching word";$("r-adult").hidden=true;$("r-choices").hidden=false;$("r-choices").textContent="";var cSlot=c.choices.indexOf(c.item.word)+1;c.choices.forEach(function(opt,idx){var b=document.createElement("button");b.type="button";b.textContent=opt;b.setAttribute("data-key",String(idx+1));b.onclick=function(){var ms=Date.now()-itemAt;state.record(itLog({correct:opt===c.item.word,response:opt,ms:ms,choicePositions:c.choices,correctSlot:cSlot}));saveRun();render();fNoScroll($("r-head"));};$("r-choices").appendChild(b);});if(!isSrQuiet())playWord(c.item.audio);}}',
      'function finish(){stopT();stopAudio();clearRun();var s=state.summary(),who=CFG.studentCode||[cAdj.value,cAni.value].filter(Boolean).join(" ")||"Student";lastFiles=CAT.buildResultsFiles(s,{codeName:who,durationMs:Math.max(1000,Date.now()-startedAt),startedAtMs:startedAt,replays:replays,slowAudioUsed:slowAudioUsed,audioFailures:audioFailures,warmupResult:warmupResult,homeLanguageOn:!!(CFG.bi&&(biOn||biEverOn))});saved=false;addedToDeck=false;disarmLeave();qrWrap.hidden=true;show("s-done");syncBi();$("d-lead").textContent=who+" · "+s.totalRight+" of "+s.itemsGiven+" right · "+CAT.tierLine(s)+".";$("d-note").textContent=CAT.tierNote(s);var box=$("d-tiers");box.textContent="";s.tiersChecked.forEach(function(r){var d=document.createElement("div");d.className="lvl";var st=r.status==="solid"?"Solid and quick":r.status==="accurate_slow"?"Accurate, building speed":r.status==="too_few"?"Too few items (< 3)":"Teach next";var s1=document.createElement("strong");s1.textContent="Step "+r.tier+": "+r.info.name;var s2=document.createElement("span");s2.className="badge";s2.textContent=st;var s3=document.createElement("span");s3.className="hint";s3.textContent=r.right+"/"+r.given+" right · "+r.automatic+" quick";d.append(s1,s2,s3);box.appendChild(d);});$("d-next").textContent=s.itemsGiven===0?"No items were completed.":(s.teachNext?("Suggested next step: Step "+s.teachNext.info.tier+" — "+s.teachNext.info.name+". Recommended Word Sounds activities: "+s.teachNext.info.activityNames.join(", ")+"."):"All checked decoding steps were solid and quick.");if(CFG.qrPublicKey)renderQr();fNoScroll($("d-title"));}',
      '$("b-start").onclick=function(){var who=CFG.studentCode||((cAdj.value&&cAni.value)?(cAdj.value+" "+cAni.value):"");if(!who){$("s-note").hidden=false;$("s-note").textContent="Pick both words of the student code name before starting.";fNoScroll(cAdj.value?cAni:cAdj);return;}$("s-note").hidden=true;clearRun();replays=0;audioFailures=0;slowAudioUsed=slowAudio;biEverOn=biOn;warmupResult="none";state=CAT.createCatEngine({pool:{poolId:CFG.poolId,label:CFG.poolLabel,items:CFG.items},startTier:CFG.startTier,mode:CFG.mode,minItems:CFG.minItems,maxItems:CFG.maxItems,seTarget:CFG.seTarget});warmupObj=state.warmupItem();inWarmup=!!(CFG.mode==="student"&&warmupObj);startedAt=Date.now();introDue=!!(INS&&CFG.mode==="student");show("s-run");render();fNoScroll($("r-head"));};',
      '$("b-resume").onclick=function(){var r=savedStore&&savedStore.run;if(!r||!Array.isArray(r.history)||!r.history.length||(r.poolId&&r.poolId!==CFG.poolId))return;if(!CFG.studentCode&&r.who){var p=r.who.split(" ");if(p[0])cAdj.value=p[0];if(p[1])cAni.value=p[1];}replays=Number(r.replays)||0;audioFailures=Number(r.audioFailures)||0;slowAudioUsed=!!r.slowAudioUsed;warmupResult=String(r.warmupResult||"none");startedAt=Number(r.startedAt)||Date.now();state=CAT.createCatEngine({pool:{poolId:CFG.poolId,label:CFG.poolLabel,items:CFG.items},startTier:CFG.startTier,mode:CFG.mode,minItems:CFG.minItems,maxItems:CFG.maxItems,seTarget:CFG.seTarget,includeWarmup:false});inWarmup=false;warmupObj=null;introDue=false;if(typeof state.restoreHistory==="function")state.restoreHistory(r.history);else r.history.forEach(function(e){state.record(e);});show("s-run");render();fNoScroll($("r-head"));};',
      '$("b-reset-run").onclick=function(){clearRun();syncResume();};',
      '$("b-skip-warm").onclick=function(){inWarmup=false;warmupResult="skipped";startedAt=Date.now();render();fNoScroll($("r-head"));};',
      '$("b-play").onclick=function(){replays++;if(inWarmup&&warmupObj){playClip(warmupObj.item.audio);return;}var c=state&&state.currentItem();if(c){itRep++;playClip(c.item.audio);}};',
      'if($("b-hear-ins"))$("b-hear-ins").onclick=function(){var keys=inWarmup?["warm","main"]:["main"],n=$("r-note");if(n&&!n.hidden&&n.textContent.indexOf("Listen again")===0)keys.push("retry");if(!$("r-sound").hidden)keys.push("nosound");var c=!inWarmup&&endHook&&state&&state.currentItem(),uri=c?c.item.audio:"";introDue=false;stopAudio(true);INS.play(keys,function(){if(uri)playClip(uri);});};',
      '$("b-slow-audio").onclick=function(){var barBtn=document.querySelector("[data-bar-audio-speed]");if(barBtn&&!syncingSpeed){syncingSpeed=true;barBtn.click();syncingSpeed=false;return;}slowAudio=!slowAudio;audioRate=slowAudio?0.75:1;if(slowAudio){slowAudioUsed=true;itSlow=true;}$("b-slow-audio").setAttribute("aria-pressed",slowAudio?"true":"false");applyRate(activeAudio);};',
      '$("b-timer-toggle").onclick=function(){if(!state||CFG.mode!=="adult"||inWarmup)return;if(tRun){stopT();return;}if(audOn){stopAudio();audOn=false;}beginT(false);};',
      '$("b-timer-reset").onclick=function(){if(!state||CFG.mode!=="adult"||inWarmup)return;if(audOn){stopAudio();audOn=false;}beginT(true);};',
      '$("b-quick").onclick=function(){state.record(itLog({correct:true,automatic:true,ms:recMs()}));saveRun();render();};',
      '$("b-slow").onclick=function(){state.record(itLog({correct:true,automatic:false,ms:recMs()}));saveRun();render();};',
      '$("b-miss").onclick=function(){state.record(itLog({correct:false,automatic:false,ms:recMs()}));saveRun();render();};',
      '$("b-undo").onclick=function(){if(!state||CFG.mode!=="adult")return;state.undo();saveRun();render();$("r-note").hidden=false;$("r-note").textContent="Undid last word — re-score this word.";};',
      'stopLabel=$("b-stop").textContent;',
      '$("b-stop").onclick=function(){if(CFG.mode==="student"){if(!stopArmed){armStop();return;}if(Date.now()-stopAt<700)return;}disarmStop();inWarmup=false;state.finishEarly();finish();};',
      '$("b-qr-copy").onclick=function(){copyQrText(lastQrCode,$("d-qr-copy-status"));};',
      '$("b-csv").onclick=function(){if(!lastFiles)return;dl(lastFiles.csvName,lastFiles.csvText,"text/csv;charset=utf-8");markSaved();$("d-said").textContent="Saved "+lastFiles.csvName+".";};',
      '$("b-json").onclick=function(){if(!lastFiles)return;dl(lastFiles.jsonName,lastFiles.jsonText,"application/json");markSaved();$("d-said").textContent="Saved "+lastFiles.jsonName+".";};',
      '$("b-print").onclick=function(){if(typeof win.print==="function")win.print();};',
      'againLabel=$("b-again").textContent;',
      '$("b-again").onclick=function(){var inDeck=!!(CFG.stationMode&&hasQr&&lastQrCode&&addedToDeck);if(!inDeck&&lastFiles&&!saved&&!leaveArmed){leaveArmed=true;$("b-again").textContent="Next student anyway";var w=CFG.studentCode||[cAdj.value,cAni.value].filter(Boolean).join(" ")||"This student";$("d-said").textContent=w+"\u2019s results are not saved on this device yet. Save them first, or press Next student anyway if the QR code was already scanned.";return;}disarmLeave();saved=true;addedToDeck=false;stopT();stopAudio();state=null;inWarmup=false;warmupObj=null;lastFiles=null;lastQrCode="";qrWrap.hidden=true;if(CFG.stationMode){savedStore={};clearStore();if(ltTools&&typeof ltTools.reset==="function"){try{ltTools.reset();}catch(_){}}biOn=!!CFG.bi;biEverOn=biOn;slowAudio=CFG.slowAudio===true;audioRate=slowAudio?0.75:1;slowAudioUsed=false;if($("b-slow-audio"))$("b-slow-audio").setAttribute("aria-pressed",slowAudio?"true":"false");}else{clearRun();}if(!CFG.studentCode){cAdj.value="";cAni.value="";}show("s-setup");syncResume();drawStationDeck();syncBi();fNoScroll(CFG.studentCode?$("b-start"):cAdj);};',
      'document.addEventListener("keydown",function(ev){if(!state||$("s-run").hidden||ev.repeat||ev.isComposing||ev.keyCode===229||ev.altKey||ev.ctrlKey||ev.metaKey)return;var ltp=$("lt-panel");if(ltp&&!ltp.hidden)return;if(ev.target&&ev.target.closest&&ev.target.closest("#lt-panel,[role=\\"dialog\\"]"))return;var tg=ev.target&&ev.target.tagName;if(tg==="INPUT"||tg==="TEXTAREA"||tg==="SELECT"||(ev.target&&ev.target.isContentEditable))return;if(ev.key==="r"||ev.key==="R"){ev.preventDefault();$("b-play").click();return;}if(ev.key==="l"||ev.key==="L"){var sb=$("b-slow-audio");if(sb&&!sb.hidden&&!sb.disabled){ev.preventDefault();sb.click();return;}}if(CFG.mode==="adult"){var k=ev.key;if(k==="t"||k==="T"){ev.preventDefault();$("b-timer-toggle").click();return;}if(k==="1"||k==="q"||k==="Q"){ev.preventDefault();$("b-quick").click();return;}if(k==="2"||k==="s"||k==="S"){ev.preventDefault();$("b-slow").click();return;}if(k==="3"||k==="m"||k==="M"){ev.preventDefault();$("b-miss").click();return;}if((k==="z"||k==="Z"||k==="Backspace")&&!$("b-undo").hidden){ev.preventDefault();$("b-undo").click();return;}}if(CFG.mode==="student"&&/^[1-4]$/.test(ev.key)){var b=document.querySelector("#r-choices button[data-key=\'"+ev.key+"\']");if(b){ev.preventDefault();b.click();}}});',
      'syncResume();syncBi();',
      '})();',
    ].filter(Boolean).join('\n');

    // The script sits inside one script element: nothing in it may end that element early.
    if (/<\/script|<!--/i.test(scriptBody)) throw new Error('The check file script would end its own script element.');
    var hash = sha256OfText(scriptBody);
    var csp = "default-src 'none'; script-src 'sha256-" + hash.base64 + "'; style-src 'unsafe-inline'; img-src data:; media-src data: blob:; font-src data:; object-src 'none'; connect-src 'none'; form-action 'none'; base-uri 'none'";
    var stem = 'Word-Reading-CAT-' + poolId;
    var manifestObj = {
      kind: 'alloflow-packet-manifest',
      version: 1,
      engine: 'alloflow-packet/1',
      generator: VERSION,
      title: title,
      packet: { id: 'word-reading-cat', version: 'v1', form: poolId, mode: 'check' },
      what: 'A short adaptive word reading check in one file. It runs in a browser with no internet connection.',
      stores: [{
        where: 'localStorage',
        key: 'alloflow-take-home:word-reading-cat:v1:' + poolId,
        holds: 'the student code name, the place reached, each answer, timing, and the reading tool settings',
        until: 'Check another student or clearing browser storage',
      }],
      saves: [
        { file: stem + '.csv', format: 'alloflow-packet-result/1' },
        { file: stem + '.json', format: 'alloflow-take-home-result schemaVersion 3' },
      ],
      network: 'none',
      never: ['internet connection', 'microphone', 'camera', 'cookies', 'AI'],
      integrity: 'This check saves standard alloflow-packet-result/1 CSV and schemaVersion 3 JSON files on this device.',
      csp: csp,
      scriptSha256: hash.hex,
      licence: 'AGPL-3.0',
      licenceUrl: 'gnu.org/licenses/agpl-3.0.html',
      source: 'github.com/Apomera/AlloFlow',
      attributions: [],
    };
    if (fontCredit) manifestObj.fonts = fontCredit;
    if (biPack) manifestObj.homeLanguages = [biPack.code];
    if (qrPubKey) manifestObj.qr = { keyFingerprint: qrFp, algorithm: 'X25519+HKDF-SHA256+ChaCha20-Poly1305', network: 'none' };
    if (stationOn) manifestObj.stationMode = true;
    if (studentCode) manifestObj.learner = studentCode;
    var includeAttribution = o.includeAttribution !== false;
    if (!includeAttribution) manifestObj.attributionHidden = true;

    var codeSlug = studentCode ? ('__' + (function(_v,_fb){var _s=String(_v||"").trim();if(!_s)return _fb;var _o="";try{_o=_s.normalize("NFKC").replace(/[^\p{L}\p{M}\p{N}_-]+/gu,"-").replace(/^-+|-+$/g,"").slice(0,48);}catch(_){_o=_s.replace(/[^a-zA-Z0-9_-]+/g,"-").replace(/^-+|-+$/g,"").slice(0,48);}if(_o&&!/^[_-]+$/.test(_o))return _o;var _h=2166136261;for(var _i=0;_i<_s.length;_i++){_h^=_s.charCodeAt(_i);_h=((_h*16777619)>>>0);}return (_fb||"id")+"-"+_h.toString(36);})(studentCode,'student')) : '';
    var filename = 'Word-Reading-CAT-' + poolId + '-' + mode + codeSlug + '.html';
    var html = [
      '<!doctype html>',
      '<html lang="en">',
      '<head>',
      '<meta charset="utf-8">',
      '<meta name="viewport" content="width=device-width, initial-scale=1">',
      '<meta http-equiv="Content-Security-Policy" content="' + csp + '">',
      '<meta name="referrer" content="no-referrer">',
      '<meta name="generator" content="' + escHtml(VERSION) + '">',
      '<title>' + escHtml(title) + ' — AlloFlow Packets</title>',
      '<style>',
      fontCss,
      ':root{color-scheme:light dark;--bg:#fafaf9;--card:#ffffff;--surface:var(--card);--ink:#1c1917;--muted:#57534e;--line:#d6d3d1;--accent:#0f766e;--accent-ink:#ffffff;--focus:#b54700;--soft:#f3f4f6;--hover:#00000012;--ok:#1d6b3a;--ok-bg:#e3f4e9;--warn:#8a4b00;--warn-bg:#fff1dc;--radius:10px;}',
      '@media(prefers-color-scheme:dark){:root{--bg:#0f172a;--card:#1e293b;--ink:#f8fafc;--muted:#cbd5e1;--line:#334155;--accent:#14b8a6;--accent-ink:#042f2e;--focus:#ffb070;--soft:#283449;--hover:#ffffff1c;}}',
      '*{box-sizing:border-box;}body{margin:0;font:16px/1.55 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:var(--bg);color:var(--ink);}',
      'main{max-width:44rem;margin:0 auto;padding:1.25rem;}h1{margin:0 0 0.35rem;font-size:1.6rem;}h2{margin:0 0 0.75rem;font-size:1.25rem;}',
      '.card{background:var(--card);border:1px solid var(--line);border-radius:var(--radius);padding:1.25rem;margin-top:1rem;}',
      '.hint.warn{color:var(--ink);font-weight:700;border-inline-start:4px solid var(--accent);padding-inline-start:0.6rem;}',
      '.hint,.muted{color:var(--muted);font-size:0.92rem;}.sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0;}',
      '.skip-btn{position:absolute;width:1px;height:1px;min-height:0;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0;}.skip-btn:focus,.skip-btn:focus-visible{position:static;display:inline-block;width:auto;height:auto;min-height:44px;margin:0.5rem 0 0 1.25rem;padding:0.5rem 0.9rem;overflow:visible;clip-path:none;white-space:normal;background:var(--accent);color:var(--accent-ink);border:2px solid var(--accent);}',
      '.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(13rem,1fr));gap:0.85rem;margin:0.85rem 0;}',
      'label{display:block;font-weight:700;margin-bottom:0.25rem;}select,button{font:inherit;min-height:48px;border-radius:8px;}',
      'select{width:100%;padding:0.5rem 0.65rem;border:1px solid var(--line);background:var(--card);color:var(--ink);}',
      'button{padding:0.75rem 1.1rem;border:1px solid var(--line);background:var(--card);color:var(--ink);font-weight:700;cursor:pointer;}',
      'button.primary,button[aria-pressed="true"]{background:var(--accent);border-color:var(--accent);color:var(--accent-ink);}',
      'button:focus-visible,select:focus-visible,input:focus-visible,summary:focus-visible,a:focus-visible,[tabindex]:focus-visible{outline:3px solid var(--focus,var(--accent));outline-offset:2px;}',
      '.scan-focus{outline:4px solid var(--focus,var(--accent))!important;outline-offset:3px!important;position:relative;z-index:2;}',
      '[data-lt-motion="1"] *{transition:none!important;animation:none!important;}',
      '@media(prefers-reduced-motion:reduce){*,*::before,*::after{transition:none!important;animation:none!important;scroll-behavior:auto!important;}}',
      '@media(forced-colors:active){button,select,input,.card,.prompt-box,.badge,.resume-box,.qr-box,.lvl,.qr-code{border:1px solid CanvasText;}button.primary,button[aria-pressed="true"]{background:Highlight;color:HighlightText;border-color:Highlight;forced-color-adjust:none;}button:focus-visible,select:focus-visible,input:focus-visible,summary:focus-visible,a:focus-visible,[tabindex]:focus-visible,.scan-focus{outline:3px solid Highlight!important;}}',
      '.lt-slow{min-height:44px;min-width:44px;padding:6px 10px;font-size:0.92rem;font-weight:700;border-radius:999px;white-space:nowrap;}',
      '.bi-bar{display:flex;justify-content:flex-end;margin:0.5rem 0;}#b-bi{min-height:44px;max-width:100%;white-space:normal;overflow-wrap:anywhere;font-size:max(1rem,1em);line-height:1.5}.bi-note{margin:0 0 0.75rem;padding:0.65rem 0.85rem;border-inline-start:4px solid var(--accent);background:var(--bg);border-radius:8px;font-size:max(1.125rem,1em);line-height:1.6;overflow-wrap:anywhere;}.bi-note[dir="rtl"]{text-align:right;}',
      '.resume-box{margin:0 0 0.85rem;padding:0.85rem;border:1px solid var(--accent);border-radius:8px;background:var(--soft);}',
      '.qr-box{margin:1rem 0;padding:1rem;border:1px solid var(--line);border-radius:var(--radius);text-align:center;}.qr-box img{width:min(480px,86vw);max-width:100%;height:auto;background:#fff;padding:24px;border-radius:8px;image-rendering:pixelated;}#d-qr-head{font-size:1.15em;font-weight:700;}',
      '.qr-fallback{margin-top:0.85rem;text-align:start;}.qr-fallback summary{cursor:pointer;font-weight:700;padding:0.35rem 0;}.qr-code{margin:0.5rem 0;padding:0.6rem;border:1px solid var(--line);border-radius:8px;background:var(--bg);font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:0.8rem;word-break:break-all;max-height:78px;overflow:auto;user-select:all;}',
      '@media print{:root,body{color-scheme:light;--bg:#ffffff;--card:#ffffff;--surface:#ffffff;--ink:#000000;--muted:#000000;--line:#000000;--accent:#000000;--accent-ink:#ffffff;--soft:#ffffff;background:#ffffff!important;color:#000000!important;}.skip-btn,.row,#d-said,.bi-bar,.lt-bar,.lt-panel,.lt-lens,.lt-ruler,.qr-fallback{display:none!important;}.card{border:0;padding:0;background:#ffffff!important;color:#000000!important;}}',
      '.prompt-box{padding:1.1rem;border:2px solid var(--line);border-radius:var(--radius);margin:0.85rem 0;}',
      '.prompt{font-size:1.45rem;font-weight:700;margin:0 0 0.45rem;}',
      '.row,.qr-row{display:flex;flex-wrap:wrap;gap:0.65rem;align-items:center;margin-top:0.85rem;}.row button,.qr-row button{flex:1 1 8.5rem;}',
      '#r-timer{display:inline-flex;align-items:center;padding:0.25rem 0.65rem;border-radius:999px;border:1px solid var(--line);background:var(--card);font-variant-numeric:tabular-nums;font-weight:700;}#r-timer[data-timer-state="listening"]{background:var(--soft);border-color:var(--accent);color:var(--ink);}#r-timer[data-timer-state="running"]{border-color:var(--accent);color:var(--ink);}#r-timer[data-timer-state="slow"]{background:var(--warn-bg);border-color:var(--warn);color:var(--warn);}',
      '.choices{display:grid;grid-template-columns:repeat(auto-fit,minmax(10rem,1fr));gap:0.75rem;margin-top:0.85rem;}',
      '.choices button{font-size:1.25rem;min-height:56px;}',
      '.lvl{display:flex;flex-wrap:wrap;justify-content:space-between;gap:0.4rem 0.85rem;padding:0.65rem 0.85rem;border:1px solid var(--line);border-radius:8px;margin-bottom:0.5rem;}',
      '.badge{padding:0.15rem 0.6rem;border-radius:999px;border:1px solid var(--line);font-size:0.85rem;font-weight:700;}',
      '.af-credit{max-width:44rem;margin:1rem auto 1.25rem;padding:0.75rem 1.25rem 0;border-top:1px solid var(--line);text-align:center;font-size:0.82rem;color:var(--muted);}',
      '[hidden]{display:none!important;}',
      toolsCss,
      controls ? bridge.CONTROL_CSS : '',
      '</style>',
      '</head>',
      '<body>',
      '<main id="main" tabindex="-1">',
      '<h1>' + escHtml(title) + '</h1>',
      '<p class="hint">Runs without AI. No account. Works offline and saves a results file for Add up results.</p>',
      '<div id="app">',
      '<p data-no-script>This check did not open here. Save it to your device and open it in Chrome, Safari, Edge or Firefox. It works with no internet connection.</p>',
      '<p data-no-script data-open-here>Phone or tablet? Open this file at ' + escHtml(openAddr) + '</p>',
      '</div>',
      '<p id="live" class="sr" aria-live="polite"></p>',
      includeAttribution ? '<p class="af-credit" data-af-credit>Made free with AlloFlow &middot; make your own at alloflow.dev</p>' : '',
      '</main>',
      '<script type="application/json" id="packet-manifest">' + safeJsonEmbed(manifestObj) + '</script>',
      '<script>' + scriptBody + '</script>',
      '</body>',
      '</html>',
    ].filter(Boolean).join('\n');

    return { filename: filename, html: html, bytes: html.length };
  }

  var api = Object.freeze({
    VERSION: VERSION,
    MEASURE: MEASURE,
    SCORE_UNIT: SCORE_UNIT,
    AUTO_MS: AUTO_MS,
    NO_AUDIO_MS: NO_AUDIO_MS,
    ENGINE_VERSION: ENGINE_VERSION,
    DEFAULT_TOP_K: DEFAULT_TOP_K,
    THETA_NOTE: THETA_NOTE,
    isQuick: isQuick,
    STUDENT_GUESSING: STUDENT_GUESSING,
    TIERS: TIERS,
    HOME_LANGUAGES: HOME_LANGUAGES,
    bilingualPack: bilingualPack,
    tierInfo: tierInfo,
    orderedChoices: orderedChoices,
    tierLine: tierLine,
    tierNote: tierNote,
    engineEmbedSource: engineEmbedSource,
    NO_SOUND_TEXT: NO_SOUND_TEXT,
    INSTRUCTION_LINES: INSTRUCTION_LINES,
    HEAR_INSTRUCTIONS: HEAR_INSTRUCTIONS,
    instructionClips: instructionClips,
    createInstructionPlayer: createInstructionPlayer,
    nearestTierForTheta: nearestTierForTheta,
    probCorrect: probCorrect,
    fisherInfo: fisherInfo,
    estimateEap: estimateEap,
    CEILING_RIGHT: CEILING_RIGHT,
    routeCeiling: routeCeiling,
    reportCap: reportCap,
    reportedTiers: reportedTiers,
    createCatEngine: createCatEngine,
    buildResultsFiles: buildResultsFiles,
    buildOfflineHtml: buildOfflineHtml,
  });

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.AlloPacketCat = api;
})(typeof window !== 'undefined' ? window : globalThis);
