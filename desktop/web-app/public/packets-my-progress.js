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

  function sessionActiveSeconds(s) {
    if (!s || typeof s !== 'object') return 0;
    var active = finiteNum(s.activeS);
    if (active !== null && active > 0) return Math.round(active);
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

  function parsePlacementSummaryTokens(textVal) {
    var parsed = Object.create(null);
    String(textVal || '').split(';').forEach(function (part) {
      var m = /^\s*(word_study|grammar|comprehension)\s*:\s*(bridge|builder|advanced)\s*:\s*(\d+)\s*\/\s*(\d+)\s*$/i.exec(part);
      if (!m) return;
      var st = m[1].toLowerCase();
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
        trackLabel: TRACK_LABELS[tr] || TRACK_LABELS.builder,
      };
    });
    return parsed;
  }

  function analyzePlacement(sessions) {
    var list = Array.isArray(sessions) ? sessions : [];
    var placementSessions = list.filter(function (s) {
      if (!s || typeof s !== 'object') return false;
      if (cleanText(s.measure, 40).toLowerCase() === 'hs_reading_placement') return true;
      var items = Array.isArray(s.items) ? s.items : [];
      return items.some(function (it) {
        var act = cleanText(it && it.activity, 40).toLowerCase();
        return act === 'hs_placement_item' || act === 'hs_placement_summary';
      });
    });
    if (!placementSessions.length) return null;

    var latest = placementSessions[0];
    var latestTime = sessionSortKey(latest);
    for (var i = 1; i < placementSessions.length; i++) {
      var cand = placementSessions[i];
      var candTime = sessionSortKey(cand);
      if (candTime >= latestTime) {
        latest = cand;
        latestTime = candTime;
      }
    }

    var buckets = {
      word_study: { correct: 0, total: 0, z1Correct: 0, z1Total: 0, z3Correct: 0, z3Total: 0 },
      grammar: { correct: 0, total: 0, z1Correct: 0, z1Total: 0, z3Correct: 0, z3Total: 0 },
      comprehension: { correct: 0, total: 0, z1Correct: 0, z1Total: 0, z3Correct: 0, z3Total: 0 },
    };

    var summaryFallback = null;
    var items = Array.isArray(latest.items) ? latest.items : [];
    items.forEach(function (it) {
      if (!it || typeof it !== 'object') return;
      var act = cleanText(it.activity, 40).toLowerCase();
      if (act === 'hs_placement_summary') {
        var resp = Array.isArray(it.responses) && it.responses.length ? it.responses[it.responses.length - 1] : '';
        if (resp) summaryFallback = parsePlacementSummaryTokens(resp);
        return;
      }
      if (act !== 'hs_placement_item') return;
      var idLow = cleanText(it.itemId, 80).toLowerCase();
      var wLow = cleanText(it.word, 80).toLowerCase();
      var combo = idLow + ' ' + wLow;
      var st = 'comprehension';
      if (/(?:^|[-_ ])ws(?:[-_ ]|$)|word_study|morph/.test(combo) || /^ws/.test(wLow)) {
        st = 'word_study';
      } else if (/(?:^|[-_ ])gr(?:[-_ ]|$)|gram/.test(combo) || /^gr/.test(wLow)) {
        st = 'grammar';
      }
      var b = buckets[st];
      b.total += 1;
      if (it.correct) b.correct += 1;
      var isZ1 = /(?:^|[-_ ])z1(?:[-_ ]|$)|_z1\b|bridge/.test(combo);
      var isZ3 = /(?:^|[-_ ])z3(?:[-_ ]|$)|_z3\b|advanced/.test(combo);
      if (isZ1) {
        b.z1Total += 1;
        if (it.correct) b.z1Correct += 1;
      } else if (isZ3) {
        b.z3Total += 1;
        if (it.correct) b.z3Correct += 1;
      }
    });

    var strands = {};
    var catNudge = false;
    var ranks = [];
    var rankMap = { bridge: 1, builder: 2, advanced: 3 };
    ['word_study', 'grammar', 'comprehension'].forEach(function (st) {
      var b = buckets[st];
      if (b.total === 0 && summaryFallback && summaryFallback[st]) {
        strands[st] = summaryFallback[st];
        ranks.push(rankMap[strands[st].track] || 2);
        return;
      }
      var pct = b.total > 0 ? Math.round((100 * b.correct) / b.total) : 0;
      var z1Pct = b.z1Total > 0 ? Math.round((100 * b.z1Correct) / b.z1Total) : pct;
      var z3Pct = b.z3Total > 0 ? Math.round((100 * b.z3Correct) / b.z3Total) : pct;
      var track = 'builder';
      if (b.total > 0) {
        if (pct < 60 || z1Pct < 60) track = 'bridge';
        else if (pct >= 80 && z3Pct >= 50) track = 'advanced';
        else track = 'builder';
      }
      if (st === 'word_study' && b.z1Total > 0 && z1Pct < 60) {
        catNudge = true;
      }
      strands[st] = {
        strand: st,
        correct: b.correct,
        total: b.total,
        pct: pct,
        zone1Pct: z1Pct,
        zone1Total: b.z1Total,
        track: track,
        trackLabel: TRACK_LABELS[track],
      };
      if (b.total > 0) ranks.push(rankMap[track] || 2);
    });

    var overallTrack = 'builder';
    if (ranks.length) {
      var minRank = Math.min.apply(null, ranks);
      var sumRank = ranks.reduce(function (a, b) { return a + b; }, 0);
      var avgRank = sumRank / ranks.length;
      overallTrack = (minRank === 1 && avgRank < 1.8) ? 'bridge' : (avgRank >= 2.5 ? 'advanced' : 'builder');
    }

    return {
      sessionId: cleanText(latest.sessionId, 64),
      date: cleanText(latest.date, 20),
      dateLabel: formatDate(latest.date),
      title: cleanText(latest.title, 80) || '3-Strand Reading Placement Check',
      overallTrack: overallTrack,
      overallTrackLabel: TRACK_LABELS[overallTrack],
      catNudge: catNudge,
      catHref: 'packets-cat.html',
      strands: strands,
    };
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

  function compactSession(s) {
    if (!s || typeof s !== 'object') return null;
    var sid = cleanText(s.sessionId, 64);
    if (!sid) return null;
    var items = (Array.isArray(s.items) ? s.items : []).slice(0, MAX_COMPACT_ITEMS).map(function (it) {
      if (!it || typeof it !== 'object') return null;
      var act = cleanText(it.activity, 48);
      var supMap = parseSupportsMap(it.supports);
      var supParts = [];
      ['rule_card_used', 'rulecard', 'lookback_used', 'lookback', 'hint', 'step_down_rescue'].forEach(function (k) {
        if (supMap[k] > 0) supParts.push(k + ':' + supMap[k]);
      });
      var out = {
        itemId: cleanText(it.itemId, 64),
        activity: act,
        word: cleanText(it.word, 48),
        correct: it.correct === true,
        firstTry: it.firstTry === true,
        practice: it.practice === true,
        attempted: it.attempted !== false,
        timeMs: Math.max(0, Math.round(finiteNum(it.timeMs) || 0)),
        supports: supParts.join(';'),
      };
      if (act === 'hs_placement_summary' && Array.isArray(it.responses) && it.responses.length) {
        out.responses = [cleanText(it.responses[it.responses.length - 1], 160)];
      }
      return out;
    }).filter(Boolean);

    var compact = {
      sessionId: sid,
      learner: cleanText(s.learner, 60),
      title: cleanText(s.title, 80) || cleanText(s.packetId, 80) || 'Reading session',
      packetId: cleanText(s.packetId, 80),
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
      if (!s || typeof s !== 'object') return;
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

  function summarizeSessions(rawSessions, options) {
    var opts = options && typeof options === 'object' ? options : {};
    var input = Array.isArray(rawSessions) ? rawSessions : [];
    var byId = Object.create(null);
    var sessions = [];
    input.forEach(function (s, idx) {
      if (!s || typeof s !== 'object') return;
      var sid = cleanText(s.sessionId, 64) || ('session-' + idx);
      if (own(byId, sid)) return;
      byId[sid] = true;
      sessions.push(s);
    });

    var acc = Object.create(null);
    STRAND_ORDER.forEach(function (key) {
      var def = STRAND_DEFS[key];
      acc[key] = {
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
      };
    });

    var totalActiveSeconds = 0;
    var daysMap = Object.create(null);
    var history = [];
    var latestLearner = '';
    var latestLearnerTime = -1;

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
      var hasPlacement = cleanText(s.measure, 40).toLowerCase() === 'hs_reading_placement';
      var sAttempted = 0;
      var sFirstTry = 0;
      var sCorrect = 0;

      var items = Array.isArray(s.items) ? s.items : [];
      items.forEach(function (it) {
        if (!it || typeof it !== 'object') return;
        var st = classifyItemStrand(it, s);
        if (st === 'hs_reading_placement') {
          hasPlacement = true;
          if (!it.practice && it.attempted !== false && cleanText(it.activity, 40).toLowerCase() === 'hs_placement_item') {
            sAttempted += 1;
            if (it.correct) sCorrect += 1;
            if (it.firstTry) sFirstTry += 1;
          }
          return;
        }
        if (it.practice || it.attempted === false) return;
        sAttempted += 1;
        if (it.correct) sCorrect += 1;
        if (it.firstTry) sFirstTry += 1;
        if (!st || !own(acc, st)) return;

        sessionStrands[st] = true;
        var bucket = acc[st];
        bucket.items += 1;
        if (it.correct) bucket.correct += 1;
        if (it.firstTry) bucket.firstTry += 1;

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

      var matchedKeys = STRAND_ORDER.filter(function (k) { return !!sessionStrands[k]; });
      var strandKey = '';
      var strandLabel = 'Reading practice';
      if (hasPlacement && matchedKeys.length === 0) {
        strandKey = 'hs_reading_placement';
        strandLabel = '3-Strand Placement Check';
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
        ruleCardCount: b.ruleCardCount,
        lookbackCount: b.lookbackCount,
        hintCount: b.hintCount,
        stepDownCount: b.stepDownCount,
        scaffoldRatePct: scaffoldRatePct,
        latestMazeScore: b.latestMazeScore,
        latestMazeNet: b.latestMazeNet,
        mazeThreeErrors: b.mazeThreeErrors,
        missedItems: missedItems,
      };
      stat.recommendation = recommendNextStep(stat);
      byStrand[key] = stat;
      return stat;
    });

    var placement = analyzePlacement(sessions);
    var distinctDays = Object.keys(daysMap).length;
    var totalMinutes = totalActiveSeconds > 0 ? Math.max(1, Math.round(totalActiveSeconds / 60)) : 0;
    var weekly = computeWeeklyMinutes(sessions, opts.weeklyGoalMin || DEFAULT_WEEKLY_GOAL_MIN);

    var outSummary = {
      snapshot: {
        sessionCount: sessions.length,
        totalActiveSeconds: totalActiveSeconds,
        totalMinutes: totalMinutes,
        totalMinutesLabel: formatMinutes(totalActiveSeconds),
        distinctDays: distinctDays,
        learner: latestLearner,
        placement: placement,
        weekly: weekly,
      },
      byStrand: byStrand,
      strandList: strandList,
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
    if (snap.placement) {
      var p = snap.placement;
      lines.push(
        '- Latest Placement Check (' + p.dateLabel + '): ' + p.overallTrackLabel
          + ' (Word Study: ' + p.strands.word_study.trackLabel
          + ' | Grammar: ' + p.strands.grammar.trackLabel
          + ' | Comprehension: ' + p.strands.comprehension.trackLabel + ')'
      );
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
  function initPage(doc, win) {
    if (!doc || !win) return null;
    var dropZone = doc.getElementById('drop');
    var fileInput = doc.getElementById('files');
    var chooseBtn = doc.getElementById('choose');
    var addMoreBtn = doc.getElementById('add-more');
    var copyBtn = doc.getElementById('copy-summary');
    var printBtn = doc.getElementById('print-progress');
    var rememberBox = doc.getElementById('remember-progress');
    var eraseBtn = doc.getElementById('erase-progress');
    var weeklyGoalSelect = doc.getElementById('weekly-goal-select');
    var certNameInput = doc.getElementById('cert-name');
    var downloadCertBtn = doc.getElementById('download-certificate');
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
        if (st) st.removeItem(STORAGE_KEY);
      } catch (_) {}
    }

    function persistIfOptedIn() {
      if (!state.remember) return;
      var st = getStorage();
      if (!st) return;
      try {
        if (!state.sessions.length) {
          st.removeItem(STORAGE_KEY);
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
        eraseStorageOnly();
        var ps = $('privacy-said');
        if (ps) ps.textContent = 'This browser could not save your progress locally. Your results remain open in this tab.';
      }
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

    function renderPlacement(placement) {
      var host = $('placement-banner');
      if (!host) return;
      host.textContent = '';
      if (!placement) {
        host.hidden = true;
        return;
      }

      var head = el('div', 'placement-head');
      head.appendChild(el('strong', 'placement-title', 'Latest Placement Check Recommendation: ' + placement.overallTrackLabel));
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
        card.appendChild(el('span', 'placement-strand-score', st.total > 0 ? (st.correct + ' of ' + st.total + ' right (' + st.pct + '%)') : 'Not sampled'));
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
        return;
      }

      var summary = summarizeSessions(state.sessions, { weeklyGoalMin: state.weeklyGoalMin });
      state.lastSummary = summary;
      var sub = $('dashboard-sub');
      if (sub) {
        sub.textContent = countWord(summary.snapshot.sessionCount, 'session')
          + ' loaded · ' + summary.snapshot.totalMinutesLabel + ' active reading time';
      }
      renderSnapshot(summary.snapshot);
      renderWeeklyGoal(summary.snapshot.weekly);
      renderMilestones(summary.milestones);
      renderPlacement(summary.snapshot.placement);
      renderStrandCards(summary.strandList, summary);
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
        var msg = state.sessions.length
          ? 'Saved compact progress summaries to this browser on this device only.'
          : 'Turned on. Compact summaries will be saved in this browser once you add files.';
        if (ps) ps.textContent = msg;
        say(msg);
      } else {
        eraseStorageOnly();
        var offMsg = 'Turned off. Removed saved summaries from this device; your results stay open in this tab until you close it.';
        if (ps) ps.textContent = offMsg;
        say(offMsg);
      }
    });

    eraseBtn.addEventListener('click', function () {
      eraseStorageOnly();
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
      var msg = 'Saved progress erased from this device and cleared from this tab.';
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
          doc.body.appendChild(a);
          a.click();
          a.remove();
          win.setTimeout(function () {
            try { win.URL.revokeObjectURL(url); } catch (_) {}
          }, 15000);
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

  var api = {
    VERSION: VERSION,
    STORAGE_KEY: STORAGE_KEY,
    WEEKLY_GOAL_OPTIONS: WEEKLY_GOAL_OPTIONS.slice(),
    DEFAULT_WEEKLY_GOAL_MIN: DEFAULT_WEEKLY_GOAL_MIN,
    CERT_CSP: CERT_CSP,
    STRAND_ORDER: STRAND_ORDER.slice(),
    STRAND_DEFS: STRAND_DEFS,
    TRACK_LABELS: TRACK_LABELS,
    parseSupportsMap: parseSupportsMap,
    classifyItemStrand: classifyItemStrand,
    analyzePlacement: analyzePlacement,
    recommendNextStep: recommendNextStep,
    computeWeeklyMinutes: computeWeeklyMinutes,
    detectMilestones: detectMilestones,
    buildCertificateHtml: buildCertificateHtml,
    buildNextPracticeDraft: buildNextPracticeDraft,
    summarizeSessions: summarizeSessions,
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
