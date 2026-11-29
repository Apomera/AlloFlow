// Adaptive Word Reading Check (CAT) engine + offline single-file HTML builder.
// Plain UMD script for browser pages (window.AlloPacketCat) and Node (module.exports).
// 1PL (Rasch) EAP adaptive routing across 8 developmental decoding tiers using pre-loaded
// mixed-tier audio pools (zero network during student check, zero AI, zero cookies).
(function (root) {
  'use strict';

  var VERSION = 'alloflow-word-reading-cat/1';
  var MEASURE = 'word_reading_cat';
  var SCORE_UNIT = 'tier_1_to_8';
  var AUTO_MS = 2500;
  var DEFAULT_MIN_ITEMS = 12;
  var DEFAULT_MAX_ITEMS = 18;
  var DEFAULT_SE_TARGET = 0.48;
  var MAX_PER_TIER = 7;
  var STUDENT_GUESSING = 0.25;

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
      activities: ['mapping', 'orthography', 'substitution'],
      activityNames: ['Word Mapping', 'Sight & Spell', 'Sound Swap'],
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
      activities: ['orthography', 'mapping', 'substitution'],
      activityNames: ['Sight & Spell', 'Word Mapping', 'Sound Swap'],
      description: 'One-syllable words with diphthongs (ou, ow, oi, oy, aw, au), igh, -dge, -tch, silent letters (kn, wr), or soft c/g.',
    },
    {
      tier: 7,
      id: 'two_syllable',
      name: 'Two-syllable words and consonant-le',
      shortName: 'Two syllables',
      b: 1.5,
      activities: ['syllables', 'mapping', 'orthography'],
      activityNames: ['Syllable Split', 'Word Mapping', 'Sight & Spell'],
      description: 'Two-syllable words combining closed, open, vowel-team, or consonant-le syllables (for example: sunset, rabbit, candle).',
    },
    {
      tier: 8,
      id: 'multisyllable',
      name: 'Multisyllabic words and affixes',
      shortName: '3+ syllables',
      b: 2.2,
      activities: ['syllables', 'orthography', 'mapping'],
      activityNames: ['Syllable Split', 'Sight & Spell', 'Word Mapping'],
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

  function orderedChoices(item) {
    var arr = Array.isArray(item && item.choices) ? item.choices.slice() : [item && item.word ? item.word : ''];
    if (arr.length < 2) return arr;
    var seed = fnv1a((item.id || '') + ':' + (item.word || ''));
    for (var i = arr.length - 1; i > 0; i--) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      var j = seed % (i + 1);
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
  function estimateEap(history, priorMean, guessing) {
    var mu = typeof priorMean === 'number' && isFinite(priorMean) ? priorMean : 0;
    var c = typeof guessing === 'number' && guessing > 0 && guessing < 0.5 ? guessing : 0;
    var sigma2 = 2.25; // 1.5^2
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

    var usedIds = Object.create(null);
    var tierCounts = Object.create(null);
    var history = [];
    var done = false;
    var stopReason = '';
    var est = { theta: priorMean, se: 1.5 };
    var curItem = null;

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
      var targetTheta = est.theta;
      var best = null, bestScore = -Infinity;
      for (var pass = 0; pass < 2 && !best; pass++) {
        var allowOverCap = pass === 1;
        for (var i = 0; i < items.length; i++) {
          var it = items[i];
          if (!it || usedIds[it.id]) continue;
          if (!allowOverCap && (tierCounts[it.tier] || 0) >= MAX_PER_TIER) continue;
          if (history.length === 0 && it.tier !== startTier && !allowOverCap) continue;
          var info = fisherInfo(targetTheta, Number(it.b || 0), guessing);
          var score = info * Math.pow(0.88, tierCounts[it.tier] || 0);
          if (score > bestScore) {
            bestScore = score;
            best = it;
          }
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
        choices: orderedChoices(warmup),
        tier: warmup.tier,
        tierInfo: tierInfo(warmup.tier),
      };
    }

    function currentItem() {
      if (done || !curItem) return null;
      return {
        item: curItem,
        choices: orderedChoices(curItem),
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
      var estTierInfo = nearestTierForTheta(est.theta);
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
        var eb = byTier[estTierInfo.tier];
        unifiedTeachNext = eb || { tier: estTierInfo.tier, info: estTierInfo, given: 0, right: 0, automatic: 0, missed: 0, status: 'teach_next', missedWords: [] };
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
        theta: est.theta,
        se: est.se,
        estimatedTier: estTierInfo.tier,
        estimatedTierInfo: estTierInfo,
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
      var auto = ok && (e.automatic !== undefined ? !!e.automatic : ms <= AUTO_MS);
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
      });
      est = estimateEap(history, priorMean, guessing);
      if (history.length >= maxItems) {
        done = true;
        stopReason = 'max_items';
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
      est = history.length ? estimateEap(history, priorMean, guessing) : { theta: priorMean, se: 1.5 };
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
      undo: undo,
      finishEarly: finishEarly,
      summary: summary,
    };
  }

  function csvCell(v) {
    var s = String(v == null ? '' : v);
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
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
    var durMs = Math.max(1000, Number(o.durationMs) || sum.history.reduce(function (a, h) { return a + (h.ms || 1500); }, 0));
    var start = new Date(now.getTime() - durMs);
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
        supports: { tier: h.tier, b: h.b, automatic: h.automatic ? 1 : 0, slow: h.slow ? 1 : 0, correctSlot: h.correctSlot || 0 },
        choicePositions: h.choicePositions || null,
        practice: null,
        flag: h.slow ? 'slow' : '',
      };
    });

    var jsonObj = {
      kind: 'alloflow-take-home-result',
      schemaVersion: 3,
      player: VERSION,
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
        estimatedTier: sum.estimatedTier,
        teachNextTier: sum.teachNext ? sum.teachNext.tier : null,
        elapsedS: durS,
        completion: sum.stopReason === 'stopped_early' ? 'ended_early' : 'complete',
        deliveryMode: sum.mode || 'student',
        startTier: sum.startTier || 3,
        poolId: poolId,
        appVersion: VERSION,
        replays: Number(o.replays) || 0,
        slowAudioUsed: !!o.slowAudioUsed,
        audioFailures: Number(o.audioFailures) || 0,
        warmupResult: String(o.warmupResult || 'none'),
        homeLanguageOn: !!o.homeLanguageOn,
      },
      items: items,
    };

    var header = ['format', 'session_id', 'packet_id', 'packet_version', 'form', 'mode', 'learner', 'started_local', 'finished_local', 'duration_s',
      'item_n', 'item_id', 'activity', 'activity_title', 'scored', 'word', 'target', 'responses', 'correct', 'first_try', 'tries', 'time_ms', 'supports', 'flag',
      'digits_correct', 'digits_possible'];
    var rows = [header.map(csvCell).join(',')];
    items.forEach(function (it) {
      var sup = 'tier=' + it.supports.tier + ';b=' + it.supports.b + (it.supports.automatic ? ';automatic=1' : (it.supports.slow ? ';slow=1' : '')) + (it.supports.correctSlot ? ';slot=' + it.supports.correctSlot : '');
      rows.push([
        'alloflow-packet-result/1', sid, packetId, 'v1', poolId, 'check', student, locStart, locNow, durS,
        it.n, it.itemId, 'word_reading_cat', it.activityTitle, '1', it.word, it.target, it.responses.join(' | '),
        it.correct ? '1' : '0', it.firstTry ? '1' : '0', '1', it.ms, sup, it.flag, '', '',
      ].map(csvCell).join(','));
    });
    rows.push(['summary', 'title', title].map(csvCell).join(','));
    rows.push(['summary', 'score', JSON.stringify(jsonObj.score)].map(csvCell).join(','));

    var safeSlug = (student || 'student').replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'student';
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

  var HOME_LANGUAGES = Object.freeze([
    { code: 'es', name: 'Spanish', nativeName: 'Español', dir: 'ltr' },
    { code: 'pt', name: 'Portuguese', nativeName: 'Português', dir: 'ltr' },
    { code: 'fr', name: 'French', nativeName: 'Français', dir: 'ltr' },
    { code: 'ar', name: 'Arabic', nativeName: 'العربية', dir: 'rtl' },
    { code: 'vi', name: 'Vietnamese', nativeName: 'Tiếng Việt', dir: 'ltr' },
    { code: 'zh', name: 'Chinese', nativeName: '中文', dir: 'ltr' },
  ]);

  var CAT_BI_PACKS = {
    es: { code: 'es', nativeName: 'Español', dir: 'ltr', setupNote: 'Prepárate. Elige tu nombre clave y presiona Comenzar. Las palabras a leer se mantienen en inglés.', warmNote: 'Prueba de sonido (práctica — sin puntaje): escucha la palabra y elige cómo se escribe.', runNote: 'Escucha la palabra en inglés y elige la escritura correcta. Usa "Más lento (0.75×)" si necesitas.', retryNote: 'Escucha otra vez y toca la palabra que oyes.', doneNote: '¡Terminaste! Guarda los resultados o muestra el código QR sellado al docente.', engOnly: 'Solo inglés', showQr: 'Mostrar código QR sellado', slower: 'Más lento (0.75×)' },
    pt: { code: 'pt', nativeName: 'Português', dir: 'ltr', setupNote: 'Prepare-se. Escolha seu codinome e toque em Começar. As palavras de leitura permanecem em inglês.', warmNote: 'Teste de som (prática — sem nota): ouça a palavra e escolha a grafia correta.', runNote: 'Ouça a palavra em inglês e escolha a grafia certa. Use "Mais devagar (0.75×)" se precisar.', retryNote: 'Ouça novamente e toque na palavra que você ouve.', doneNote: 'Concluído! Salve os resultados ou mostre o código QR selado ao professor.', engOnly: 'Somente inglês', showQr: 'Mostrar QR selado', slower: 'Mais devagar (0.75×)' },
    fr: { code: 'fr', nativeName: 'Français', dir: 'ltr', setupNote: 'Prépare-toi. Choisis ton nom de code et appuie sur Commencer. Les mots à lire restent en anglais.', warmNote: 'Essai de son (pratique — non noté) : écoute le mot et choisis la bonne orthographe.', runNote: 'Écoute le mot en anglais et choisis la bonne orthographe. Utilise "Plus lent (0.75×)" au besoin.', retryNote: 'Écoute encore et touche le mot que tu entends.', doneNote: 'Terminé ! Enregistre tes résultats ou montre le code QR scellé à l’enseignant.', engOnly: 'Anglais seulement', showQr: 'Afficher le QR scellé', slower: 'Plus lent (0.75×)' },
    ar: { code: 'ar', nativeName: 'العربية', dir: 'rtl', setupNote: 'استعد. اختر اسمك الرمزي ثم اضغط ابدأ. تبقى كلمات القراءة باللغة الإنجليزية.', warmNote: 'تجربة الصوت (تدريب بدون درجة): استمع إلى الكلمة واختر الكتابة المطابقة.', runNote: 'استمع إلى الكلمة الإنجليزية واختر الكتابة الصحيحة. يمكنك استخدام "أبطأ (0.75×)" عند الحاجة.', retryNote: 'استمع مرة أخرى واضغط على الكلمة التي تسمعها.', doneNote: 'انتهيت! احفظ النتائج أو اعرض رمز QR المشفّر للمعلم.', engOnly: 'الإنجليزية فقط', showQr: 'عرض رمز QR للمعلم', slower: 'أبطأ (0.75×)' },
    vi: { code: 'vi', nativeName: 'Tiếng Việt', dir: 'ltr', setupNote: 'Chuẩn bị. Chọn tên mã rồi nhấn Bắt đầu. Các từ luyện đọc giữ nguyên bằng tiếng Anh.', warmNote: 'Thử âm thanh (luyện tập — không chấm điểm): nghe từ và chọn cách viết đúng.', runNote: 'Nghe từ tiếng Anh và chọn cách viết đúng. Dùng "Chậm hơn (0.75×)" nếu cần.', retryNote: 'Nghe lại và chạm vào từ bạn nghe thấy.', doneNote: 'Hoàn thành! Lưu kết quả hoặc đưa mã QR niêm phong cho giáo viên.', engOnly: 'Chỉ tiếng Anh', showQr: 'Hiện mã QR niêm phong', slower: 'Chậm hơn (0.75×)' },
    zh: { code: 'zh', nativeName: '中文', dir: 'ltr', setupNote: '准备开始。选择代号后点击开始。朗读和听选的单词保持为英文。', warmNote: '声音测试（练习 — 不计分）：听录音并选择对应的英文单词。', runNote: '听英文单词并选择正确的拼写。需要时可点“慢速 (0.75×)”。', retryNote: '再听一次，点选你听到的单词。', doneNote: '已完成！保存结果文件，或向老师展示加密二维码。', engOnly: '仅显示英文', showQr: '展示加密二维码', slower: '慢速 (0.75×)' },
  };

  function bilingualPack(lang) {
    var code = String(lang || '').trim().toLowerCase().slice(0, 5);
    return Object.prototype.hasOwnProperty.call(CAT_BI_PACKS, code) ? CAT_BI_PACKS[code] : null;
  }

  // Build a self-contained single-file offline HTML Adaptive Word Reading Check (CAT).
  // Strict connect-src 'none', pinned SHA-256 CSP, embedded recorded clips (~900 KB), zero AI, zero network.
  function buildOfflineHtml(opts) {
    var o = opts || {};
    var pool = o.pool && Array.isArray(o.pool.items) && o.pool.items.length ? o.pool : null;
    if (!pool) throw new Error('A loaded CAT audio pool is required to build an offline file.');
    var poolId = String(pool.poolId || 'pool-01').replace(/[^a-z0-9_-]/gi, '') || 'pool-01';
    var poolLabel = String(pool.label || poolId);
    var startTier = Math.max(1, Math.min(TIERS.length, Math.round(Number(o.startTier) || 3)));
    var maxItems = Math.max(12, Math.min(24, Math.round(Number(o.maxItems) || DEFAULT_MAX_ITEMS)));
    var mode = o.mode === 'adult' ? 'adult' : 'student';
    var title = String(o.title || ('Adaptive Word Reading Check — uncalibrated (' + poolLabel + ')')).trim().slice(0, 120);
    var studentCode = String(o.studentCode || '').replace(/[\r\n\t]+/g, ' ').trim().slice(0, 40);
    var biPack = bilingualPack(o.homeLang);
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
      cat: { poolId: poolId, poolLabel: poolLabel, startTier: startTier, mode: mode, maxItems: maxItems, homeLang: biPack ? biPack.code : '' },
    };
    if (qrPubKey) lessonObj.qr = { k: qrPubKey, fp: qrFp };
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
      title: title,
      studentCode: studentCode,
      bi: biPack,
      qrPublicKey: qrPubKey,
      qrFp: qrFp,
      tiers: TIERS,
      items: pool.items.map(function (it) {
        return { id: it.id, word: it.word, tier: it.tier, b: it.b, choices: it.choices, audio: it.audio || '' };
      }),
    };

    var scriptBody = [
      '(function(){',
      '"use strict";',
      'var lesson=' + safeJsonEmbed(lessonObj) + ';',
      'var labels={};',
      'var CFG=' + safeJsonEmbed(cfg) + ';',
      qrPubKey ? ('var qrLib=' + qrCrypto.studentEmbedSource() + ';') : 'var qrLib=null;',
      'var win=window;',
      'var ADJ=["Alpine","Amber","Bright","Calm","Cedar","Clear","Cobalt","Coral","Crisp","Dawn","Fern","Flint","Forest","Gentle","Golden","Harbor","Hazel","Indigo","Ivory","Jade","Lively","Maple","Meadow","Misty","Mossy","Nimbus","Noble","Ochre","Olive","Pebble","Pine","Prairie","Quartz","Quiet","River","Russet","Saffron","Silver","Solar","Spruce","Steady","Summit","Sunny","Swift","Timber","Willow"];',
      'var ANI=["Badger","Beaver","Bison","Bobcat","Caribou","Condor","Cougar","Crane","Cricket","Dolphin","Eagle","Egret","Elk","Falcon","Finch","Fox","Gazelle","Gecko","Giraffe","Hawk","Heron","Ibis","Iguana","Jaguar","Jay","Kestrel","Koala","Lemur","Leopard","Lizard","Loon","Lynx","Marmot","Marten","Moose","Newt","Ocelot","Osprey","Otter","Owl","Panda","Panther","Pelican","Penguin","Puffin","Puma","Quail","Rabbit","Raccoon","Raven","Robin","Salmon","Seal","Wolf"];',
      'var GRID=[];for(var gi=0;gi<=40;gi++)GRID.push(Number((-3.2+gi*0.16).toFixed(4)));',
      'var $=function(id){return document.getElementById(id);};',
      'function mk(tag,attrs,kids){var n=document.createElement(tag);if(attrs)Object.keys(attrs).forEach(function(k){if(k==="text")n.textContent=attrs[k];else if(k==="hidden")n.hidden=!!attrs[k];else n.setAttribute(k,attrs[k]);});if(kids)kids.forEach(function(c){if(c)n.appendChild(typeof c==="string"?document.createTextNode(c):c);});return n;}',
      'function tInfo(n){var i=Math.max(1,Math.min(CFG.tiers.length,Math.round(Number(n)||1)));return CFG.tiers[i-1];}',
      'function nearTier(th){var b=CFG.tiers[0],bd=1e9;for(var i=0;i<CFG.tiers.length;i++){var d=Math.abs(th-CFG.tiers[i].b);if(d<bd){bd=d;b=CFG.tiers[i];}}return b;}',
      'function fnv(s){var h=2166136261;s=String(s||"");for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}',
      'function shuf(it){var a=(it.choices||[it.word]).slice(),sd=fnv(it.id+":"+it.word);for(var i=a.length-1;i>0;i--){sd=(Math.imul(sd,1664525)+1013904223)>>>0;var j=sd%(i+1),t=a[i];a[i]=a[j];a[j]=t;}return a;}',
      'function pCorr(th,b,c){return c+(1-c)*(1/(1+Math.exp(-(th-b))));}',
      'function fInfo(th,b,c){var p=pCorr(th,b,c);return (((p-c)*(p-c))/((1-c)*(1-c)))*((1-p)/Math.max(1e-9,p));}',
      'function eap(hist,mu,c){var lw=[],mx=-1e9;for(var g=0;g<GRID.length;g++){var th=GRID[g],lp=-((th-mu)*(th-mu))/4.5;for(var k=0;k<hist.length;k++){var p=pCorr(th,hist[k].b,c);lp+=hist[k].correct?Math.log(Math.max(1e-9,p)):Math.log(Math.max(1e-9,1-p));}lw.push(lp);if(lp>mx)mx=lp;}var sw=0,w=[];for(var i=0;i<GRID.length;i++){var wi=Math.exp(lw[i]-mx);w.push(wi);sw+=wi;}var mn=0;for(var j=0;j<GRID.length;j++)mn+=(w[j]/sw)*GRID[j];var vv=0;for(var m=0;m<GRID.length;m++){var d=GRID[m]-mn;vv+=(w[m]/sw)*d*d;}return{theta:Number(mn.toFixed(3)),se:Number(Math.sqrt(Math.max(0.0001,vv)).toFixed(3))};}',
      'function locIso(d){var p=function(n){return(n<10?"0":"")+n;},o=-d.getTimezoneOffset(),sg=o>=0?"+":"-",a=Math.abs(o);return d.getFullYear()+"-"+p(d.getMonth()+1)+"-"+p(d.getDate())+"T"+p(d.getHours())+":"+p(d.getMinutes())+":"+p(d.getSeconds())+sg+p(Math.floor(a/60))+":"+p(a%60);}',
      'var app=$("app"),cAdj=mk("select",{id:"c-adj"}),cAni=mk("select",{id:"c-ani"}),biOn=!!CFG.bi;',
      'var biBar=CFG.bi?mk("div",{"class":"bi-bar"},[mk("button",{id:"b-bi",type:"button","aria-pressed":"true",text:CFG.bi.nativeName})]):null;',
      'if(biBar)app.appendChild(biBar);',
      'var sBi=CFG.bi?mk("p",{id:"s-bi","class":"bi-note",dir:CFG.bi.dir,text:CFG.bi.setupNote}):null;',
      'var rBi=CFG.bi?mk("p",{id:"r-bi","class":"bi-note",dir:CFG.bi.dir,text:CFG.bi.runNote}):null;',
      'var dBi=CFG.bi?mk("p",{id:"d-bi","class":"bi-note",dir:CFG.bi.dir,text:CFG.bi.doneNote}):null;',
      'var whoFixed=CFG.studentCode?mk("p",{id:"c-fixed","class":"hint",text:"Student code name: "+CFG.studentCode}):null;',
      'var nameGrid=mk("div",{"class":"grid",hidden:!!CFG.studentCode},[mk("div",{},[mk("label",{"for":"c-adj",text:"Student code name (first word)"}),cAdj]),mk("div",{},[mk("label",{"for":"c-ani",text:"Student code name (second word)"}),cAni])]);',
      'var sSetup=mk("section",{id:"s-setup","class":"card"},[mk("h2",{text:"Get ready"}),sBi,whoFixed,nameGrid,mk("p",{"class":"hint",text:CFG.poolLabel+" · Up to "+CFG.maxItems+" words · "+(CFG.mode==="adult"?"Adult-led reading mode":"Student listen-and-pick mode (1 audio check + scored words)")}),mk("p",{id:"s-note","class":"hint",role:"alert",hidden:true}),mk("div",{"class":"row"},[mk("button",{id:"b-start",type:"button","class":"primary",text:"Start check"})])]);',
      'var sRun=mk("section",{id:"s-run","class":"card",hidden:true},[mk("h2",{id:"r-head",tabindex:"-1"}),mk("p",{id:"r-meta","class":"hint"}),rBi,mk("div",{"class":"prompt-box"},[mk("p",{id:"r-prompt","class":"prompt"}),mk("p",{id:"r-note","class":"hint",role:"status",hidden:true}),mk("div",{"class":"row"},[mk("button",{id:"b-play",type:"button",text:"Hear word again (R)"}),mk("button",{id:"b-slow-audio",type:"button","aria-pressed":"false",text:"0.75\u00d7 Slower"}),mk("span",{id:"r-timer","class":"hint",text:"0.0 s",hidden:CFG.mode==="student"})])]),mk("div",{id:"r-adult","class":"row",hidden:true},[mk("button",{id:"b-quick",type:"button","class":"primary",text:"Quick (< 2.5 s) [1]"}),mk("button",{id:"b-slow",type:"button",text:"Slow (2.5+ s) [2]"}),mk("button",{id:"b-miss",type:"button",text:"Missed [3]"})]),mk("div",{id:"r-choices","class":"choices",role:"group","aria-label":"Word choices",hidden:true}),mk("div",{"class":"row"},[mk("button",{id:"b-undo",type:"button",text:"Undo last word (Z)",hidden:true}),mk("button",{id:"b-skip-warm",type:"button",text:"Skip audio check",hidden:true}),mk("button",{id:"b-stop",type:"button",text:"Stop check now"})])]);',
      'var qrWrap=mk("div",{id:"d-qr-wrap","class":"qr-box",hidden:true},[mk("p",{id:"d-qr-head","class":"hint",text:"Sealed QR for teacher (key "+CFG.qrFp+")"}),mk("div",{id:"d-qr-img"}),mk("p",{id:"d-qr-note","class":"hint"})]);',
      'var bQr=CFG.qrPublicKey?mk("button",{id:"b-qr",type:"button","class":"primary",text:"Show sealed QR for teacher"}):null;',
      'var tDetails=mk("details",{id:"d-teacher-wrap",open:CFG.mode!=="student"},[mk("summary",{text:"Teacher summary"}),mk("p",{id:"d-lead"}),mk("div",{id:"d-tiers"}),mk("p",{id:"d-next"})]);',
      'var sDone=mk("section",{id:"s-done","class":"card",hidden:true},[mk("h2",{id:"d-title",tabindex:"-1",text:CFG.mode==="student"?"All done!":"Check summary"}),dBi,mk("p",{id:"d-student-msg","class":"hint",hidden:CFG.mode!=="student",text:"Great work! Save your results file or show the QR code to your teacher."}),qrWrap,mk("div",{"class":"row"},[bQr,mk("button",{id:"b-csv",type:"button","class":bQr?"":"primary",text:"Save results CSV"}),mk("button",{id:"b-json",type:"button",text:"Save results JSON"}),mk("button",{id:"b-print",type:"button",text:"Print summary"}),mk("button",{id:"b-again",type:"button",text:"Check another student"})]),tDetails,mk("p",{id:"d-said","class":"hint",role:"status"})]);',
      'app.appendChild(sSetup);app.appendChild(sRun);app.appendChild(sDone);',
      'function syncBi(){if(!CFG.bi)return;if(sBi)sBi.hidden=!biOn;if(rBi){rBi.hidden=!biOn;rBi.textContent=inWarmup?CFG.bi.warmNote:CFG.bi.runNote;}if(dBi)dBi.hidden=!biOn;var bt=$("b-bi");if(bt){bt.setAttribute("aria-pressed",biOn?"true":"false");bt.textContent=biOn?(CFG.bi.nativeName+" ("+CFG.bi.engOnly+")"):CFG.bi.nativeName;}}',
      'if($("b-bi"))$("b-bi").onclick=function(){biOn=!biOn;syncBi();};',
      'function fill(sel,arr,ph){sel.textContent="";var o0=document.createElement("option");o0.value="";o0.textContent=ph;sel.appendChild(o0);arr.forEach(function(w){var o=document.createElement("option");o.value=w;o.textContent=w;sel.appendChild(o);});}',
      'fill(cAdj,ADJ,"Pick first word");fill(cAni,ANI,"Pick second word");',
      'var state=null,inWarmup=false,warmupObj=null,timerId=0,startedAt=0,itemAt=0,lastFiles=null,activeAudio=null,slowAudio=false,slowAudioUsed=false,replays=0,audioFailures=0,warmupResult="none";',
      'function fNoScroll(n){if(!n||typeof n.focus!=="function")return;try{n.focus({preventScroll:true});}catch(_){try{n.focus();}catch(_){}}}',
      'function stopAudio(){if(activeAudio){try{activeAudio.pause();}catch(_){}}}',
      'function applyRate(a){if(!a)return;var r=slowAudio?0.75:1;try{if("preservesPitch" in a)a.preservesPitch=true;else if("mozPreservesPitch" in a)a.mozPreservesPitch=true;else if("webkitPreservesPitch" in a)a.webkitPreservesPitch=true;}catch(_){}try{a.defaultPlaybackRate=r;a.playbackRate=r;}catch(_){}}',
      'function playClip(uri){stopAudio();if(!uri){audioFailures++;return;}try{if(!activeAudio)activeAudio=new Audio();activeAudio.src=uri;applyRate(activeAudio);var p=activeAudio.play();if(p&&p.catch)p.catch(function(){audioFailures++;});}catch(_){audioFailures++;}}',
      'function stopT(){if(timerId){clearInterval(timerId);timerId=0;}}',
      'function startT(){stopT();itemAt=Date.now();if(CFG.mode==="student"){$("r-timer").hidden=true;return;}$("r-timer").hidden=false;$("r-timer").textContent="0.0 s";timerId=setInterval(function(){var s=(Date.now()-itemAt)/1000;$("r-timer").textContent=s.toFixed(1)+" s"+(s>=2.5?" (2.5+ s)":"");},100);}',
      'function show(id){["s-setup","s-run","s-done"].forEach(function(k){$(k).hidden=k!==id;});}',
      'function mkEng(){var used={},tc={},hist=[],done=false,sr="",mu=tInfo(CFG.startTier).b,g=CFG.guessing||0,est={theta:mu,se:1.5},ci=null,wu=null;',
      'if(CFG.mode==="student"){for(var wi=0;wi<CFG.items.length;wi++){if(CFG.items[wi].tier===1){wu=CFG.items[wi];used[wu.id]=true;break;}}}',
      'function pick(){if(done||hist.length>=CFG.maxItems){done=true;if(!sr)sr="max_items";return null;}var best=null,bs=-1e9;for(var p=0;p<2&&!best;p++){for(var i=0;i<CFG.items.length;i++){var it=CFG.items[i];if(used[it.id])continue;if(!p&&(tc[it.tier]||0)>=CFG.maxPerTier)continue;if(!p&&hist.length===0&&it.tier!==CFG.startTier)continue;var sc=fInfo(est.theta,it.b,g)*Math.pow(0.88,tc[it.tier]||0);if(sc>bs){bs=sc;best=it;}}}if(!best){done=true;sr="pool_exhausted";}return best;}',
      'ci=pick();',
      'function sum(){var by={};hist.forEach(function(h){if(!by[h.tier])by[h.tier]={tier:h.tier,info:tInfo(h.tier),given:0,right:0,automatic:0,missed:0};var b=by[h.tier];b.given++;if(h.correct){b.right++;if(h.automatic)b.automatic++;}else b.missed++;});var et=nearTier(est.theta);var ts=Object.keys(by).map(Number).sort(function(a,b){return a-b;}).map(function(t){var b=by[t];if(b.given<3){b.status="too_few";return b;}var acc=b.right/b.given;b.status=acc>=0.67?((b.automatic/Math.max(1,b.right))>=0.5?"solid":"accurate_slow"):"teach_next";return b;});var tr=hist.filter(function(h){return h.correct;}).length;var tn=ts.filter(function(x){return x.tier>=et.tier&&x.status==="teach_next";})[0]||ts.filter(function(x){return x.tier>=et.tier&&x.status==="accurate_slow";})[0]||null;if(!tn&&hist.length>0&&tr<hist.length)tn=by[et.tier]||{tier:et.tier,info:et,given:0,right:0,automatic:0,missed:0,status:"teach_next"};return{poolId:CFG.poolId,poolLabel:CFG.poolLabel,theta:est.theta,se:est.se,estimatedTier:et.tier,estimatedTierInfo:et,itemsGiven:hist.length,totalRight:tr,totalAutomatic:hist.filter(function(h){return h.automatic;}).length,tiersChecked:ts,teachNext:tn,stopReason:sr,history:hist.slice()};}',
      'function rec(e){if(done||!ci)return sum();var ok=!!e.correct,ms=Math.max(0,Number(e.ms)||0),au=ok&&(e.automatic!==undefined?!!e.automatic:ms<=CFG.autoMs);used[ci.id]=true;tc[ci.tier]=(tc[ci.tier]||0)+1;hist.push({n:hist.length+1,itemId:ci.id,word:ci.word,tier:ci.tier,b:ci.b,response:String(e.response!=null?e.response:(ok?ci.word:"missed")),correct:ok,automatic:au,slow:ok&&!au,ms:ms,choicePositions:Array.isArray(e.choicePositions)?e.choicePositions.slice():null,correctSlot:Number(e.correctSlot)||0});est=eap(hist,mu,g);if(hist.length>=CFG.maxItems){done=true;sr="max_items";ci=null;}else if(hist.length>=CFG.minItems&&est.se<=CFG.seTarget){done=true;sr="precision_reached";ci=null;}else ci=pick();return sum();}',
      'function undo(){if(!hist.length)return sum();var pr=hist.pop();delete used[pr.itemId];tc[pr.tier]=Math.max(0,(tc[pr.tier]||1)-1);done=false;sr="";est=hist.length?eap(hist,mu,g):{theta:mu,se:1.5};ci=CFG.items.filter(function(it){return it.id===pr.itemId;})[0]||pick();return sum();}',
      'return{wu:function(){return wu?{item:wu,choices:shuf(wu)}:null;},cur:function(){return done||!ci?null:{item:ci,choices:shuf(ci),n:hist.length+1,max:CFG.maxItems};},rec:rec,undo:undo,sum:sum,stop:function(){done=true;sr="stopped_early";ci=null;return sum();}};}',
      'function cell(v){var s=String(v==null?"":v);if(/^[=+\\-@\\t\\r]/.test(s))s="\'"+s;return \'"\'+s.replace(/"/g,\'""\')+\'"\';}',
      'function buildFiles(s,who){var now=new Date(),dur=Math.max(1,Math.round((Date.now()-startedAt)/1000)),st=new Date(now.getTime()-dur*1000),iso=now.toISOString(),isoS=st.toISOString(),loc=locIso(now),locS=locIso(st),sid="cat-"+Math.abs(now.getTime()).toString(36),pid="word-reading-cat",ttl="Adaptive Word Reading Check ("+CFG.poolLabel+")";',
      'var items=s.history.map(function(h,i){return{n:i+1,itemId:h.itemId,activity:"word_reading_cat",activityTitle:"Word Reading CAT (T"+h.tier+" "+tInfo(h.tier).shortName+")",word:h.word,target:h.word,responses:[h.response],attempts:1,firstTry:!!h.correct,correct:!!h.correct,done:true,ms:h.ms||0,supports:{tier:h.tier,b:h.b,automatic:h.automatic?1:0,slow:h.slow?1:0,correctSlot:h.correctSlot||0},choicePositions:h.choicePositions||null,practice:null,flag:h.slow?"slow":""};});',
      'var j={kind:"alloflow-take-home-result",schemaVersion:3,player:CFG.version,sessionId:sid,packet:{id:pid,version:"v1",engine:"alloflow-packet/1",form:CFG.poolId,mode:"check"},lessonId:pid,revision:"v1",lessonTitle:ttl,activityTitles:{word_reading_cat:"Adaptive Word Reading Check"},learner:who,learnerName:who,startedAt:isoS,finishedAt:iso,startedLocal:locS,finishedLocal:loc,durationMs:dur*1000,timesAreFromTheLearnerDevice:true,score:{measure:CFG.measure,score:s.estimatedTier,scoreUnit:CFG.scoreUnit,unit:CFG.scoreUnit,value:s.estimatedTier,itemsCorrect:s.totalRight,itemsAttempted:s.itemsGiven,correct:s.totalRight,attempted:s.itemsGiven,automatic:s.totalAutomatic,theta:s.theta,se:s.se,estimatedTier:s.estimatedTier,teachNextTier:s.teachNext?s.teachNext.tier:null,elapsedS:dur,completion:s.stopReason==="stopped_early"?"ended_early":"complete",deliveryMode:CFG.mode,startTier:CFG.startTier,poolId:CFG.poolId,appVersion:CFG.version,replays:replays,slowAudioUsed:slowAudioUsed,audioFailures:audioFailures,warmupResult:warmupResult,homeLanguageOn:!!(CFG.bi&&biOn)},items:items};',
      'var hdr=["format","session_id","packet_id","packet_version","form","mode","learner","started_local","finished_local","duration_s","item_n","item_id","activity","activity_title","scored","word","target","responses","correct","first_try","tries","time_ms","supports","flag","digits_correct","digits_possible"];',
      'var rows=[hdr.map(cell).join(",")];items.forEach(function(it){var sup="tier="+it.supports.tier+";b="+it.supports.b+(it.supports.automatic?";automatic=1":(it.supports.slow?";slow=1":""))+(it.supports.correctSlot?";slot="+it.supports.correctSlot:"");rows.push(["alloflow-packet-result/1",sid,pid,"v1",CFG.poolId,"check",who,locS,loc,dur,it.n,it.itemId,"word_reading_cat",it.activityTitle,"1",it.word,it.target,it.responses.join(" | "),it.correct?"1":"0",it.firstTry?"1":"0","1",it.ms,sup,it.flag,"",""].map(cell).join(","));});',
      'rows.push(["summary","title",ttl].map(cell).join(","));rows.push(["summary","score",JSON.stringify(j.score)].map(cell).join(","));',
      'var slug=(who||"student").replace(/[^a-z0-9]+/gi,"-").replace(/^-|-$/g,"")||"student",d=loc.slice(0,10);',
      'return{csvName:"Word-Reading-CAT-"+CFG.poolId+"__"+slug+"__"+d+".csv",csvText:"\\uFEFF"+rows.join("\\r\\n")+"\\r\\n",jsonName:"Word-Reading-CAT-"+CFG.poolId+"__"+slug+"__"+d+".json",jsonText:JSON.stringify(j,null,2),jsonObj:j};}',
      'function dl(name,txt,type){var snap=document.getElementById(\'packet-store-snapshot\');if(snap&&win.parent!==win){try{var message={kind:"alloflow-packet-save",name:name,text:txt,type:type};win.parent.postMessage(message,\'*\');return;}catch(_){}}var b=new Blob([txt],{type:type}),u=URL.createObjectURL(b),a=document.createElement("a");a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){try{URL.revokeObjectURL(u);}catch(_){}},5000);}',
      'function renderQr(){if(!CFG.qrPublicKey||!qrLib||!lastFiles||!lastFiles.jsonObj)return;try{var sealed=qrLib.sealResult(lastFiles.jsonObj,CFG.qrPublicKey);var host=$("d-qr-img");host.textContent="";host.appendChild(qrLib.qrImgEl(document,sealed.code,"Sealed results QR code for teacher"));$("d-qr-note").textContent="Teacher scans this code on Collect by sealed QR (key "+CFG.qrFp+").";qrWrap.hidden=false;}catch(_){$("d-qr-note").textContent="Could not create a QR code on this browser — save the CSV or JSON file instead.";qrWrap.hidden=false;}}',
      'function render(){syncBi();if(inWarmup&&warmupObj){$("r-head").textContent="Audio check (practice — not scored)";$("r-meta").textContent="Make sure you can hear the word, then pick the matching spelling.";$("r-prompt").textContent="Listen and choose the matching word";$("r-note").hidden=true;$("r-adult").hidden=true;$("r-choices").hidden=false;$("b-skip-warm").hidden=false;$("r-choices").textContent="";warmupObj.choices.forEach(function(opt,idx){var b=document.createElement("button");b.type="button";b.textContent=opt;b.setAttribute("data-key",String(idx+1));b.onclick=function(){if(opt===warmupObj.item.word){inWarmup=false;warmupResult="passed";$("b-skip-warm").hidden=true;$("r-note").hidden=true;startedAt=Date.now();render();}else{$("r-note").hidden=false;$("r-note").textContent=biOn&&CFG.bi?("Listen again and tap the word you hear. ("+CFG.bi.retryNote+")"):"Listen again and tap the word you hear.";playClip(warmupObj.item.audio);}};$("r-choices").appendChild(b);});playClip(warmupObj.item.audio);return;}',
      '$("b-skip-warm").hidden=true;$("r-note").hidden=true;var c=state&&state.cur();if(!c){finish();return;}$("r-head").textContent="Word "+c.n+" of up to "+c.max;$("r-meta").textContent=CFG.mode==="adult"?"Ask the student to read this word aloud.":"Listen to the word and pick the matching spelling.";',
      '$("b-undo").hidden=!(CFG.mode==="adult"&&c.n>1);if(CFG.mode==="adult"){$("r-prompt").textContent=c.item.word;$("r-adult").hidden=false;$("r-choices").hidden=true;}else{$("r-prompt").textContent="Listen and choose the matching word";$("r-adult").hidden=true;$("r-choices").hidden=false;$("r-choices").textContent="";var cSlot=c.choices.indexOf(c.item.word)+1;c.choices.forEach(function(opt,idx){var b=document.createElement("button");b.type="button";b.textContent=opt;b.setAttribute("data-key",String(idx+1));b.onclick=function(){var ms=Date.now()-itemAt;state.rec({correct:opt===c.item.word,automatic:opt===c.item.word&&ms<=CFG.autoMs,response:opt,ms:ms,choicePositions:c.choices,correctSlot:cSlot});render();};$("r-choices").appendChild(b);});playClip(c.item.audio);}startT();}',
      'function finish(){stopT();stopAudio();var s=state.sum(),who=CFG.studentCode||[cAdj.value,cAni.value].filter(Boolean).join(" ")||"Student";lastFiles=buildFiles(s,who);qrWrap.hidden=true;show("s-done");syncBi();$("d-lead").textContent=who+" · "+s.totalRight+" of "+s.itemsGiven+" right · Estimated reading step: Tier "+s.estimatedTier+" ("+s.estimatedTierInfo.name+").";var box=$("d-tiers");box.textContent="";s.tiersChecked.forEach(function(r){var d=document.createElement("div");d.className="lvl";var st=r.status==="solid"?"Solid and quick":r.status==="accurate_slow"?"Accurate, building speed":r.status==="too_few"?"Too few items (< 3)":"Teach next";var s1=document.createElement("strong");s1.textContent="Tier "+r.tier+": "+r.info.name;var s2=document.createElement("span");s2.className="badge";s2.textContent=st;var s3=document.createElement("span");s3.className="hint";s3.textContent=r.right+"/"+r.given+" right · "+r.automatic+" quick";d.append(s1,s2,s3);box.appendChild(d);});$("d-next").textContent=s.teachNext?("Suggested next step: Tier "+s.teachNext.info.tier+" — "+s.teachNext.info.name+". Recommended Word Sounds activities: "+s.teachNext.info.activityNames.join(", ")+"."):"All checked reading tiers were solid and quick.";if(CFG.qrPublicKey)renderQr();fNoScroll($("d-title"));}',
      '$("b-start").onclick=function(){var who=CFG.studentCode||((cAdj.value&&cAni.value)?(cAdj.value+" "+cAni.value):"");if(!who){$("s-note").hidden=false;$("s-note").textContent="Pick both words of the student code name before starting.";fNoScroll(cAdj.value?cAni:cAdj);return;}$("s-note").hidden=true;replays=0;audioFailures=0;slowAudioUsed=slowAudio;warmupResult="none";state=mkEng();warmupObj=state.wu();inWarmup=!!(CFG.mode==="student"&&warmupObj);startedAt=Date.now();show("s-run");render();fNoScroll($("r-head"));};',
      '$("b-skip-warm").onclick=function(){inWarmup=false;warmupResult="skipped";startedAt=Date.now();render();};',
      '$("b-play").onclick=function(){replays++;if(inWarmup&&warmupObj){playClip(warmupObj.item.audio);return;}var c=state&&state.cur();if(c)playClip(c.item.audio);};',
      '$("b-slow-audio").onclick=function(){slowAudio=!slowAudio;if(slowAudio)slowAudioUsed=true;$("b-slow-audio").setAttribute("aria-pressed",slowAudio?"true":"false");applyRate(activeAudio);};',
      '$("b-quick").onclick=function(){state.rec({correct:true,automatic:true,ms:Date.now()-itemAt});render();};',
      '$("b-slow").onclick=function(){state.rec({correct:true,automatic:false,ms:Date.now()-itemAt});render();};',
      '$("b-miss").onclick=function(){state.rec({correct:false,automatic:false,ms:Date.now()-itemAt});render();};',
      '$("b-undo").onclick=function(){if(!state||CFG.mode!=="adult")return;state.undo();render();$("r-note").hidden=false;$("r-note").textContent="Undid last word — re-score this word.";};',
      '$("b-stop").onclick=function(){inWarmup=false;state.stop();finish();};',
      'if($("b-qr"))$("b-qr").onclick=function(){renderQr();};',
      '$("b-csv").onclick=function(){if(!lastFiles)return;dl(lastFiles.csvName,lastFiles.csvText,"text/csv;charset=utf-8");$("d-said").textContent="Saved "+lastFiles.csvName+".";};',
      '$("b-json").onclick=function(){if(!lastFiles)return;dl(lastFiles.jsonName,lastFiles.jsonText,"application/json;charset=utf-8");$("d-said").textContent="Saved "+lastFiles.jsonName+".";};',
      '$("b-print").onclick=function(){if(typeof win.print==="function")win.print();};',
      '$("b-again").onclick=function(){stopT();stopAudio();state=null;inWarmup=false;warmupObj=null;lastFiles=null;qrWrap.hidden=true;show("s-setup");syncBi();};',
      'document.addEventListener("keydown",function(ev){if(!state||$("s-run").hidden||ev.altKey||ev.ctrlKey||ev.metaKey)return;var tg=ev.target&&ev.target.tagName;if(tg==="INPUT"||tg==="TEXTAREA"||tg==="SELECT")return;if(ev.key==="r"||ev.key==="R"){ev.preventDefault();$("b-play").click();return;}if(CFG.mode==="adult"){var k=ev.key;if(k==="1"||k==="q"||k==="Q"){ev.preventDefault();$("b-quick").click();return;}if(k==="2"||k==="s"||k==="S"){ev.preventDefault();$("b-slow").click();return;}if(k==="3"||k==="m"||k==="M"){ev.preventDefault();$("b-miss").click();return;}if((k==="z"||k==="Z"||k==="Backspace")&&!$("b-undo").hidden){ev.preventDefault();$("b-undo").click();return;}}if(CFG.mode==="student"&&/^[1-4]$/.test(ev.key)){var b=document.querySelector("#r-choices button[data-key=\'"+ev.key+"\']");if(b){ev.preventDefault();b.click();}}});',
      'syncBi();',
      '})();',
    ].join('\n');

    var hash = sha256OfText(scriptBody);
    var manifestObj = {
      kind: 'alloflow-packet-manifest',
      version: 1,
      generator: VERSION,
      title: title,
      packet: { id: 'word-reading-cat', version: 'v1', form: poolId, mode: 'check' },
      scriptSha256: hash.hex,
      network: { mode: 'none' },
      stores: [],
      saves: { kind: 'files', formats: ['csv', 'json'] },
    };
    if (qrPubKey) manifestObj.qr = { keyFingerprint: qrFp, algorithm: 'X25519+HKDF-SHA256+ChaCha20-Poly1305', network: 'none' };

    var codeSlug = studentCode ? ('__' + studentCode.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '')) : '';
    var filename = 'Word-Reading-CAT-' + poolId + '-' + mode + codeSlug + '.html';
    var html = [
      '<!doctype html>',
      '<html lang="en">',
      '<head>',
      '<meta charset="utf-8">',
      '<meta name="viewport" content="width=device-width, initial-scale=1">',
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'sha256-' + hash.base64 + '\'; style-src \'unsafe-inline\'; img-src data:; media-src data: blob:; connect-src \'none\'; form-action \'none\'; base-uri \'none\'">',
      '<meta name="referrer" content="no-referrer">',
      '<meta name="generator" content="' + escHtml(VERSION) + '">',
      '<title>' + escHtml(title) + ' — AlloFlow Packets</title>',
      '<style>',
      ':root{color-scheme:light dark;--bg:#fafaf9;--surface:#ffffff;--ink:#1c1917;--muted:#57534e;--line:#d6d3d1;--accent:#0f766e;--accent-ink:#ffffff;--radius:10px;}',
      '@media(prefers-color-scheme:dark){:root{--bg:#0f172a;--surface:#1e293b;--ink:#f8fafc;--muted:#cbd5e1;--line:#334155;--accent:#14b8a6;--accent-ink:#042f2e;}}',
      '*{box-sizing:border-box;}body{margin:0;font:16px/1.55 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:var(--bg);color:var(--ink);}',
      'main{max-width:44rem;margin:0 auto;padding:1.25rem;}h1{margin:0 0 0.35rem;font-size:1.6rem;}h2{margin:0 0 0.75rem;font-size:1.25rem;}',
      '.card{background:var(--surface);border:1px solid var(--line);border-radius:var(--radius);padding:1.25rem;margin-top:1rem;}',
      '.hint{color:var(--muted);font-size:0.92rem;}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(13rem,1fr));gap:0.85rem;margin:0.85rem 0;}',
      'label{display:block;font-weight:700;margin-bottom:0.25rem;}select,button{font:inherit;min-height:48px;border-radius:8px;}',
      'select{width:100%;padding:0.5rem 0.65rem;border:1px solid var(--line);background:var(--surface);color:var(--ink);}',
      'button{padding:0.75rem 1.1rem;border:1px solid var(--line);background:var(--surface);color:var(--ink);font-weight:700;cursor:pointer;}',
      'button.primary,button[aria-pressed="true"]{background:var(--accent);border-color:var(--accent);color:var(--accent-ink);}',
      'button:focus-visible,select:focus-visible{outline:3px solid var(--accent);outline-offset:2px;}',
      '.bi-bar{display:flex;justify-content:flex-end;margin:0.5rem 0;}.bi-note{margin:0 0 0.75rem;padding:0.65rem 0.85rem;border-inline-start:4px solid var(--accent);background:var(--bg);border-radius:8px;font-size:0.95rem;}.bi-note[dir="rtl"]{text-align:right;}',
      '.qr-box{margin:1rem 0;padding:1rem;border:1px solid var(--line);border-radius:var(--radius);text-align:center;}.qr-box img{max-width:100%;height:auto;background:#fff;padding:8px;border-radius:8px;}',
      '@media print{.row,#d-said,.bi-bar{display:none!important;}.card{border:0;padding:0;}}',
      '.prompt-box{padding:1.1rem;border:2px solid var(--line);border-radius:var(--radius);margin:0.85rem 0;}',
      '.prompt{font-size:1.45rem;font-weight:700;margin:0 0 0.45rem;}',
      '.row{display:flex;flex-wrap:wrap;gap:0.65rem;align-items:center;margin-top:0.85rem;}.row button{flex:1 1 8.5rem;}',
      '.choices{display:grid;grid-template-columns:repeat(auto-fit,minmax(10rem,1fr));gap:0.75rem;margin-top:0.85rem;}',
      '.choices button{font-size:1.25rem;min-height:56px;}',
      '.lvl{display:flex;flex-wrap:wrap;justify-content:space-between;gap:0.4rem 0.85rem;padding:0.65rem 0.85rem;border:1px solid var(--line);border-radius:8px;margin-bottom:0.5rem;}',
      '.badge{padding:0.15rem 0.6rem;border-radius:999px;border:1px solid var(--line);font-size:0.85rem;font-weight:700;}',
      '[hidden]{display:none!important;}',
      '</style>',
      '</head>',
      '<body>',
      '<main id="app">',
      '<h1>' + escHtml(title) + '</h1>',
      '<p class="hint">Runs without AI. No account. Works offline and saves a results file for Add up results.</p>',
      '</main>',
      '<script type="application/json" id="packet-manifest">' + safeJsonEmbed(manifestObj) + '</script>',
      '<script>' + scriptBody + '</script>',
      '</body>',
      '</html>',
    ].join('\n');

    return { filename: filename, html: html, bytes: html.length };
  }

  var api = Object.freeze({
    VERSION: VERSION,
    MEASURE: MEASURE,
    SCORE_UNIT: SCORE_UNIT,
    AUTO_MS: AUTO_MS,
    STUDENT_GUESSING: STUDENT_GUESSING,
    TIERS: TIERS,
    HOME_LANGUAGES: HOME_LANGUAGES,
    bilingualPack: bilingualPack,
    tierInfo: tierInfo,
    nearestTierForTheta: nearestTierForTheta,
    probCorrect: probCorrect,
    fisherInfo: fisherInfo,
    estimateEap: estimateEap,
    createCatEngine: createCatEngine,
    buildResultsFiles: buildResultsFiles,
    buildOfflineHtml: buildOfflineHtml,
  });

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.AlloPacketCat = api;
})(typeof window !== 'undefined' ? window : globalThis);
