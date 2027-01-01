// Consolidated Classroom, School, and District Progress Monitoring Console.
// Pure DOM (zero markup strings, zero inline handlers, zero AI).
// Operates in two modes:
//   1. Live District Hub mode (connects strictly to the district's self-hosted server or Google Apps Script URL)
//   2. 100% Local Offline mode (sample school demo or dropped student CSV/JSON files, zero network calls)
(function (root) {
  'use strict';

  function $(id) { return document.getElementById(id); }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = String(text);
    return node;
  }

  function clear(node) {
    while (node && node.firstChild) node.removeChild(node.firstChild);
  }

  function downloadBlob(filename, content, mime) {
    var url = '';
    var a = null;
    try {
      var blob = new Blob(Array.isArray(content) ? content : [content], { type: mime });
      url = URL.createObjectURL(blob);
      a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      try { a.click(); } finally { a.remove(); }
      var rev = url;
      url = '';
      setTimeout(function () { try { URL.revokeObjectURL(rev); } catch (_) {} }, 2500);
      return true;
    } catch (_) {
      if (a && a.parentNode) { try { a.parentNode.removeChild(a); } catch (__) {} }
      if (url) { try { URL.revokeObjectURL(url); } catch (__) {} }
      return false;
    }
  }

  function csvCell(v) {
    var s = String(v == null ? '' : v);
    if (/^[\s\uFEFF]*(?:[=+@|\t\r]|-(?!\d+(?:\.\d+)?$))/.test(s)) s = "'" + s;
    return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }

  function localDateIso() {
    var d = new Date();
    var p = function (n) { return String(n).padStart(2, '0'); };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  }

  var MAILBOX_DOMAIN_RE = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/;
  var APPS_SCRIPT_HUB_RE = /^https:\/\/script\.google\.com\/(?:a\/macros\/([A-Za-z0-9.-]+)\/|macros\/)s\/[A-Za-z0-9_-]+\/exec$/;

  function getAllowedMailboxDomain() {
    if (typeof document === 'undefined' || typeof document.querySelector !== 'function') return '';
    var meta = document.querySelector('meta[name="alloflow-mailbox-domain"]');
    var val = meta ? String(meta.getAttribute('content') || '').trim().toLowerCase() : '';
    return MAILBOX_DOMAIN_RE.test(val) ? val : '';
  }

  function validateHubDomainLock(mode, url, overrideDomain) {
    var rawLock = overrideDomain != null ? String(overrideDomain).trim().toLowerCase() : getAllowedMailboxDomain();
    var lock = MAILBOX_DOMAIN_RE.test(rawLock) ? rawLock : '';
    if (!lock) return { ok: true, domain: '' };
    var rawUrl = String(url || '').trim();
    var isAppsScriptHost = false;
    if (rawUrl) {
      try {
        isAppsScriptHost = new URL(rawUrl).hostname.toLowerCase() === 'script.google.com';
      } catch (_) {}
    }
    if (mode !== 'apps_script' && !isAppsScriptHost) return { ok: true, domain: '' };
    var m = APPS_SCRIPT_HUB_RE.exec(rawUrl);
    if (!m) {
      return { ok: false, error: 'This site only allows Google Apps Script Hub addresses under ' + lock + ' (https://script.google.com/a/macros/' + lock + '/s/.../exec).' };
    }
    if (String(m[1] || '').toLowerCase() !== lock) {
      return { ok: false, error: 'This site only allows Google Apps Script Hub addresses under ' + lock + ' (personal /macros/s/ URLs are blocked).' };
    }
    try {
      if (new URL(rawUrl).href !== rawUrl) {
        return { ok: false, error: 'Use a clean https://script.google.com/a/macros/' + lock + '/s/.../exec address without query parameters or fragments.' };
      }
    } catch (_) {
      return { ok: false, error: 'Use a valid https://script.google.com/a/macros/' + lock + '/s/.../exec address.' };
    }
    return { ok: true, domain: lock };
  }

  var HS_RTI_DOMAIN_STEPS = {
    hs_signed_rationals: 11,
    hs_expressions_distributive: 12,
    hs_linear_equations: 13,
    hs_slope_linear_graphing: 14,
    hs_systems_equations: 15,
    hs_exponents_radicals_scinot: 16,
    hs_quadratics_factoring: 17,
    hs_geometry_pythag_trig: 18,
    hs_stats_probability: 19,
    hs_sat_psat_readiness: 20,
  };

  var MATH_DI_STUDIOS = {
    'packets-math-teach.html': 'Teach Math Facts Studio',
    'packets-place-value-teach.html': 'Teach Place Value Studio',
    'packets-number-line-teach.html': 'Teach Number Line & Integers Studio',
    'packets-area-model-teach.html': 'Teach Area Models Studio',
    'packets-fraction-teach.html': 'Teach Fraction Comparison Studio',
    'packets-time-teach.html': 'Teach Clocks & Elapsed Time Studio',
    'packets-balance-teach.html': 'Teach Balance-Scale Equations Studio',
    'packets-word-problem-teach.html': 'Teach Word-Problem Schemas Studio',
  };

  var MATH_STEP_STUDIO = {
    1: 'packets-math-teach.html',
    2: 'packets-place-value-teach.html',
    3: 'packets-number-line-teach.html',
    4: 'packets-place-value-teach.html',
    5: 'packets-area-model-teach.html',
    6: 'packets-area-model-teach.html',
    7: 'packets-fraction-teach.html',
    8: 'packets-fraction-teach.html',
    9: 'packets-time-teach.html',
    10: 'packets-balance-teach.html',
    11: 'packets-number-line-teach.html',
    12: 'packets-area-model-teach.html',
    13: 'packets-balance-teach.html',
    14: 'packets-coord-teach.html#preset=slope_two_points_g78',
    15: 'packets-coord-teach.html#preset=linear_systems_g89',
    16: 'packets-math-secondary.html#strand=rational&unit=ms_rat_u9&mode=practice',
    17: 'packets-math-secondary.html#strand=algebra&unit=ms_alg_u10&mode=practice',
    18: 'packets-geom-teach.html#preset=geom_pythagorean_g89',
    19: 'packets-data-teach.html#preset=dot-center',
    20: 'packets-ratio-teach.html#preset=percent_of_qty_g67',
  };

  function safeParseJsonObj(raw) {
    try {
      var parsed = JSON.parse(String(raw || ''), function (k, v) {
        return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v;
      });
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : null;
    } catch (_) {
      return null;
    }
  }

  function clampStepForDomain(val, domain) {
    var maxStep = domain === 'math' ? 20 : 16;
    var n = Math.round(Number(val) || 0);
    if (!Number.isFinite(n) || n < 1) return 1;
    return Math.max(1, Math.min(maxStep, n));
  }

  function detectSessionDomain(s) {
    if (!s || typeof s !== 'object') return 'reading';
    if (String(s.domain || '').toLowerCase() === 'math') return 'math';
    if (s.packet && String(s.packet.domain || '').toLowerCase() === 'math') return 'math';
    if (String(s.kind || '').toLowerCase() === 'alloflow-math-pathway-backpack') return 'math';
    var act = String(s.activity || '').toLowerCase();
    if (/^(?:math_|hs_math_)/.test(act) || /^(?:math_|hs_math_)/.test(String(s.measure || ''))) return 'math';
    if (act === 'guided_math_pathway' || act === 'hs_rti_problem' || act === 'math_pathway' || act === 'math_pathway_story') return 'math';
    var metaText = [s.lessonId, s.packetId, s.packet && s.packet.id, s.title, s.lessonTitle].filter(Boolean).join(' ');
    if (/guided[-_\s]?math[-_\s]?pathway|hs[-_\s]?math[-_\s]?rti/i.test(metaText)) return 'math';
    if (Array.isArray(s.items) && s.items.some(function (it) {
      if (!it || typeof it !== 'object') return false;
      var ia = String(it.activity || '').toLowerCase();
      return ia === 'guided_math_pathway' || ia === 'hs_rti_problem' || ia === 'math_pathway' || ia === 'math_pathway_story' || /^(?:manip_|math_|hs_math_)/.test(ia);
    })) return 'math';
    return 'reading';
  }

  function resolveMathDiStudio(step, skillCode, skillName, preferredHref) {
    var level = Number(step);
    if (Number.isInteger(level) && level >= 14 && level <= 20) {
      return { href: MATH_STEP_STUDIO[level], label: [
        'Find slope from two points',
        'Graph the intersection of two lines',
        'Exponents and scientific notation',
        'Quadratics and factoring',
        'Use the Pythagorean theorem',
        'Find the mean and median on a dot plot',
        'Find a percent of a quantity'
      ][level - 14] };
    }
    var pref = String(preferredHref || '').split('#')[0];
    if (pref && Object.prototype.hasOwnProperty.call(MATH_DI_STUDIOS, pref)) {
      return { href: pref, label: MATH_DI_STUDIOS[pref] };
    }
    var cue = (String(skillCode || '') + ' ' + String(skillName || '')).toLowerCase();
    var href = '';
    if (/word[_ -]?problem|story|schema|capstone|sat|psat|probab|stat|geom|pythag|trig/.test(cue)) href = 'packets-word-problem-teach.html';
    else if (/place[_ -]?value|regroup|base[_ -]?ten|hundreds/.test(cue)) href = 'packets-place-value-teach.html';
    else if (/area[_ -]?model|array|partial|distribut|multiplic/.test(cue)) href = 'packets-area-model-teach.html';
    else if (/fraction|equiv|denom|numer/.test(cue)) href = 'packets-fraction-teach.html';
    else if (/balance|equation|linear|slope|system|quadrat|factor|algebra/.test(cue)) href = 'packets-balance-teach.html';
    else if (/number[_ -]?line|integer|signed|rational/.test(cue)) href = 'packets-number-line-teach.html';
    else if (/clock|elapsed/.test(cue)) href = 'packets-time-teach.html';
    else if (/make[_ -]?10|fact|exponent|radical|scinot/.test(cue)) href = 'packets-math-teach.html';
    else href = MATH_STEP_STUDIO[clampStepForDomain(step, 'math')] || 'packets-math-teach.html';
    return { href: href, label: MATH_DI_STUDIOS[href] || 'Launch 5-min Math DI Studio' };
  }

  function normalizeMathBackpackSession(raw, fallbackId) {
    if (!raw || typeof raw !== 'object') return null;
    if (raw._normalizedBackpack) return raw;
    if (String(raw.kind || '').toLowerCase() !== 'alloflow-math-pathway-backpack') return null;
    var learner = String(raw.learnerCode || raw.learner || '').trim();
    if (!learner) return null;
    var hsDomain = raw.hsRti && raw.hsRti.activeDomainId ? String(raw.hsRti.activeDomainId) : '';
    var step = clampStepForDomain(raw.currentStep || (hsDomain && HS_RTI_DOMAIN_STEPS[hsDomain]) || 1, 'math');
    var activeSec = Number(raw.activeSeconds);
    if (!Number.isFinite(activeSec) || activeSec <= 0) activeSec = (Number(raw.activeMinutes) || 0) * 60;
    var activeMs = Math.max(0, Math.round(activeSec * 1000));
    var alerts = Array.isArray(raw.needsTeacherAlerts) ? raw.needsTeacherAlerts.slice() : [];
    if (Array.isArray(raw.needsTeacherQueue)) {
      raw.needsTeacherQueue.forEach(function (a) {
        if (!a || a.resolved) return;
        alerts.push({
          step: clampStepForDomain(a.step || step, 'math'),
          skillCode: String(a.strand || a.domainId || a.skillCode || ('step_' + (a.step || step))),
          skillName: String(a.milestoneName || a.skillName || a.strand || ('Math Step ' + (a.step || step))),
          studioHref: a.studioHref || '',
          word: String(a.word || a.expression || ''),
        });
      });
    }
    if (raw.hsRti && Array.isArray(raw.hsRti.interventionQueue)) {
      raw.hsRti.interventionQueue.forEach(function (q) {
        if (!q || q.resolved) return;
        var qStep = clampStepForDomain(q.step || (q.domainId && HS_RTI_DOMAIN_STEPS[q.domainId]) || step, 'math');
        alerts.push({
          step: qStep,
          skillCode: String(q.misconceptionCode || q.domainId || ('step_' + qStep)),
          skillName: String(q.misconceptionLabel || q.domainLabel || q.domainId || ('HS Math Step ' + qStep)),
          studioHref: '',
          word: String(q.recommendedAction || ''),
        });
      });
    }
    var items = (Array.isArray(raw.attemptHistory) ? raw.attemptHistory : []).map(function (h) {
      var hStep = clampStepForDomain((h && h.step) || step, 'math');
      var tries = Math.max(1, Number((h && (h.attemptNo || h.attempts)) || 1));
      return {
        activity: (h && h.activity) || 'guided_math_pathway',
        step: hStep,
        target: (h && h.target) || ('step_' + hStep + ':' + ((h && (h.domainId || h.strand)) || 'math')),
        word: (h && (h.expression || h.prompt)) || '',
        correct: Boolean(h && h.correct),
        firstTry: Boolean(h && h.correct && (!h.phase || h.phase === 'standard') && tries <= 1),
        tries: tries,
        domainId: (h && h.domainId) || '',
      };
    });
    return {
      _normalizedBackpack: true,
      sessionId: String(fallbackId || ('math-bp-' + learner + '-' + String(raw.updatedAt || 'local'))).slice(0, 64),
      kind: 'alloflow-math-pathway-backpack',
      domain: 'math',
      activity: 'guided_math_pathway',
      learner: learner,
      currentStep: step,
      weeklyGoalMin: Math.max(15, Math.min(120, Number(raw.weeklyGoalMin) || 45)),
      activeMs: activeMs,
      weeklyLog: raw.weeklyLog,
      title: 'Guided Math Pathway (Step ' + step + ')',
      needsTeacherAlerts: alerts,
      items: items,
    };
  }

  function normalizeReadingBackpackSession(raw, fallbackId) {
    if (!raw || typeof raw !== 'object') return null;
    if (raw._normalizedBackpack) return raw;
    if (String(raw.kind || '').toLowerCase() !== 'alloflow-reading-pathway-backpack') return null;
    var learner = String(raw.learnerCode || raw.learner || '').trim();
    if (!learner) return null;
    var step = clampStepForDomain(raw.currentStep || 1, 'reading');
    var activeSec = Number(raw.activeSeconds);
    if (!Number.isFinite(activeSec) || activeSec <= 0) activeSec = (Number(raw.activeMinutes) || 0) * 60;
    var activeMs = Math.max(0, Math.round(activeSec * 1000));
    var alerts = Array.isArray(raw.needsTeacherAlerts) ? raw.needsTeacherAlerts.slice() : [];
    if (Array.isArray(raw.needsTeacherQueue)) {
      raw.needsTeacherQueue.forEach(function (a) {
        if (!a || a.resolved) return;
        var aStep = clampStepForDomain(a.step || step, 'reading');
        alerts.push({
          step: aStep,
          skillCode: String(a.skillCode || a.pattern || a.strand || ('step_' + aStep)),
          skillName: String(a.skillName || a.milestoneName || a.pattern || ('Reading Step ' + aStep)),
          word: String(a.word || ''),
        });
      });
    }
    var items = (Array.isArray(raw.attemptHistory) ? raw.attemptHistory : []).map(function (h) {
      var hStep = clampStepForDomain((h && h.step) || step, 'reading');
      var tries = Math.max(1, Number((h && (h.attemptNo || h.attempts)) || 1));
      return {
        activity: (h && h.activity) || 'pathway_step',
        step: hStep,
        target: (h && h.target) || ('step_' + hStep + ':' + ((h && (h.skillCode || h.strand)) || 'reading')),
        word: (h && (h.word || h.prompt)) || '',
        correct: Boolean(h && h.correct),
        firstTry: Boolean(h && h.correct && (!h.phase || h.phase === 'standard') && tries <= 1),
        tries: tries,
      };
    });
    return {
      _normalizedBackpack: true,
      sessionId: String(fallbackId || ('read-bp-' + learner + '-' + String(raw.updatedAt || 'local'))).slice(0, 64),
      kind: 'alloflow-reading-pathway-backpack',
      domain: 'reading',
      activity: 'pathway_step',
      learner: learner,
      currentStep: step,
      weeklyGoalMin: Math.max(15, Math.min(120, Number(raw.weeklyGoalMin) || 45)),
      activeMs: activeMs,
      weeklyLog: raw.weeklyLog,
      title: 'Guided Reading Pathway (Step ' + step + ')',
      needsTeacherAlerts: alerts,
      items: items,
    };
  }

  function normalizeStoryTrailSaveSession(raw, fallbackId) {
    if (!raw || typeof raw !== 'object') return null;
    if (raw._normalizedBackpack) return raw;
    if (String(raw.kind || '').toLowerCase() !== 'alloflow-story-trail-cottage-save') return null;
    var cottage = raw.cottage && typeof raw.cottage === 'object' ? raw.cottage : null;
    if (!cottage) return null;
    var learner = String(raw.learnerCode || raw.learner || cottage.learnerCode || cottage.learner || '').trim();
    if (!learner) {
      var comp = String(cottage.companion || '').replace(/[^a-z0-9_-]+/gi, '').slice(0, 20);
      learner = comp ? ('StoryTrail-' + comp) : 'StoryTrailExplorer';
    }
    var entries = Array.isArray(cottage.progressEntries) ? cottage.progressEntries : [];
    var allMathEntries = entries.length > 0 && entries.every(function (e) {
      return e && (String(e.subject || e.domain || '').toLowerCase() === 'math' || /^math_/i.test(String(e.activity || '')));
    });
    var domain = allMathEntries ? 'math' : 'reading';
    var stepGuess = Number(cottage.currentStep || 0);
    if (!stepGuess && typeof cottage.lastRoute === 'string') {
      var rm = /(\d+)/.exec(cottage.lastRoute);
      if (rm) stepGuess = Number(rm[1]);
    }
    if (!stepGuess && Array.isArray(cottage.completedRoutes) && cottage.completedRoutes.length) {
      stepGuess = cottage.completedRoutes.length;
    }
    var step = clampStepForDomain(stepGuess || Number(cottage.day) || 1, domain);
    var items = entries.map(function (e) {
      var eStep = clampStepForDomain((e && e.step) || step, domain);
      return {
        activity: (e && e.activity) || (domain === 'math' ? 'math_pathway_story' : 'story_trail'),
        step: eStep,
        target: (e && e.target) || ('step_' + eStep + ':' + ((e && (e.subject || e.skill)) || 'story_trail')),
        word: (e && (e.word || e.title)) || '',
        correct: e && e.correct !== false,
        firstTry: e ? (e.firstTry !== false && e.correct !== false) : true,
        tries: Number((e && e.tries) || 1),
      };
    });
    var activeMs = 0; // Story progress is not an elapsed-time measurement.
    return {
      _normalizedBackpack: true,
      sessionId: String(fallbackId || ('cottage-' + learner + '-' + String(raw.exportedAt || cottage.day || 'local'))).slice(0, 64),
      kind: 'alloflow-story-trail-cottage-save',
      domain: domain,
      activity: domain === 'math' ? 'math_pathway_story' : 'story_trail',
      learner: learner,
      currentStep: step,
      weeklyGoalMin: 45,
      activeMs: activeMs,
      title: "Wordwright's Cottage (Story Trail)",
      needsTeacherAlerts: [],
      items: items,
    };
  }

  function normalizeDroppedBackpack(rawObj, fallbackId) {
    if (!rawObj || typeof rawObj !== 'object') return null;
    if (rawObj._normalizedBackpack) return rawObj;
    var kind = String(rawObj.kind || '').toLowerCase();
    var isKnownBackpack = kind === 'alloflow-math-pathway-backpack'
      || kind === 'alloflow-reading-pathway-backpack'
      || kind === 'alloflow-story-trail-cottage-save';
    if (!isKnownBackpack) return null;
    var sharedHelper = (root && root.AlloStudioHelpers && typeof root.AlloStudioHelpers.normalizeBackpack === 'function')
      ? root.AlloStudioHelpers
      : ((root && root.AlloPacketStudioHelpers && typeof root.AlloPacketStudioHelpers.normalizeBackpack === 'function')
        ? root.AlloPacketStudioHelpers : null);
    if (sharedHelper) {
      try {
        var norm = sharedHelper.normalizeBackpack(rawObj);
        if (norm && typeof norm === 'object') {
          var dom = norm.domain === 'math' ? 'math' : 'reading';
          var fallbackSess = kind === 'alloflow-math-pathway-backpack'
            ? normalizeMathBackpackSession(rawObj, fallbackId)
            : (kind === 'alloflow-reading-pathway-backpack'
              ? normalizeReadingBackpackSession(rawObj, fallbackId)
              : normalizeStoryTrailSaveSession(rawObj, fallbackId));
          if (fallbackSess) {
            if (norm.learner) fallbackSess.learner = String(norm.learner).trim() || fallbackSess.learner;
            if (Number(norm.step) >= 1) fallbackSess.currentStep = clampStepForDomain(norm.step, dom);
            fallbackSess.domain = dom;
            return fallbackSess;
          }
          if (Array.isArray(norm.sessions) && norm.sessions.length) {
            return Object.assign({}, norm.sessions[0], {
              _normalizedBackpack: true,
              sessionId: String(norm.sessions[0].sessionId || fallbackId || ('bp-' + dom + '-' + String(norm.learner || 'learner'))).slice(0, 64),
              domain: dom,
              learner: String(norm.learner || norm.sessions[0].learner || 'Learner').trim(),
              currentStep: clampStepForDomain(norm.step || norm.sessions[0].currentStep || 1, dom),
            });
          }
        }
      } catch (_) {}
    }
    if (kind === 'alloflow-math-pathway-backpack') return normalizeMathBackpackSession(rawObj, fallbackId);
    if (kind === 'alloflow-reading-pathway-backpack') return normalizeReadingBackpackSession(rawObj, fallbackId);
    if (kind === 'alloflow-story-trail-cottage-save') return normalizeStoryTrailSaveSession(rawObj, fallbackId);
    return null;
  }

  function weekDaysForGroup(domain, step) {
    var s = Math.max(1, Math.round(Number(step) || 1));
    if (domain === 'math') {
      if (s === 1) return ['math', 'number_line', 'math', 'word_problem', 'math_check'];
      if (s === 2 || s === 4) return ['place_value', 'number_line', 'place_value', 'word_problem', 'math_check'];
      if (s === 3 || s === 11) return ['number_line', 'place_value', 'number_line', 'word_problem', 'math_check'];
      if (s === 5 || s === 6 || s === 12) return ['area_model', 'word_problem', 'area_model', 'math', 'math_check'];
      if (s === 7 || s === 8) return ['fractions', 'number_line', 'fractions', 'word_problem', 'math_check'];
      if (s === 9) return ['time', 'number_line', 'time', 'word_problem', 'math_check'];
      if (s === 10 || s === 13) return ['balance', 'number_line', 'balance', 'word_problem', 'math_check'];
      if (s >= 14 && s <= 20) return ['math_model:' + s, 'math_pathway:' + s, 'math_practice:' + s, 'math_pathway:' + s, 'math_check:' + s];
      return ['word_problem', 'balance', 'word_problem', 'number_line', 'math_check'];
    }
    if (s <= 2) return ['phonics', 'chain', 'phonics', 'fluency', 'block:literacy_k3_20'];
    if (s <= 6) return ['chain', 'spelling', 'chain', 'fluency', 'block:literacy_k3_20'];
    if (s <= 8) return ['spelling', 'chain', 'spelling', 'fluency', 'block:rapid_firmup_10'];
    return ['morphology', 'vocab', 'morphology', 'fluency', 'block:morphology_upper_20'];
  }

  function buildWeekPlannerHrefForGroup(g) {
    var dom = g && g.domain === 'math' ? 'math' : 'reading';
    var step = clampStepForDomain((g && g.step) || 1, dom);
    var skillName = String((g && (g.skillName || g.skillCode)) || ('Step ' + step)).trim();
    var cleanPipe = function (v, max) {
      return String(v == null ? '' : v).replace(/\|/g, '-').replace(/[\r\n]+/g, ' ').trim().slice(0, max || 80);
    };
    var learnerArr = Array.isArray(g && g.students)
      ? g.students.map(function (x) { return String((x && (x.code || x.displayAlias)) || '').trim(); }).filter(Boolean).slice(0, 6)
      : [];
    var wordsArr = (dom !== 'math' && Array.isArray(g && g.words)) ? g.words.slice(0, 8) : [];
    var title = (dom === 'math' ? 'Math ' : 'Reading ') + 'Step ' + step + ' — ' + skillName;
    var rowLabel = cleanPipe((dom === 'math' ? 'Math' : 'Reading') + ' · Step ' + step + ' (' + skillName + ')', 80);
    var row = [rowLabel, '9:00–9:15', cleanPipe(learnerArr.join(', '), 160), cleanPipe(wordsArr.join(', '), 160)]
      .concat(weekDaysForGroup(dom, step))
      .join(' | ');
    return 'packets-week-planner.html#title=' + encodeURIComponent(title)
      + '&rows=' + encodeURIComponent(row)
      + (learnerArr.length ? '&learners=' + encodeURIComponent(learnerArr.join(',')) : '')
      + '&domain=' + encodeURIComponent(dom)
      + '&step=' + encodeURIComponent(String(step));
  }

  var CAREGIVER_LANG_ORDER = ['en', 'es', 'pt', 'fr', 'ar', 'vi', 'zh', 'so', 'ht', 'sw', 'fa', 'ln', 'rw', 'rn', 'ps', 'uk', 'ru', 'hi', 'bn', 'ur', 'ne', 'ko', 'tl'];
  var CAREGIVER_RTL_LANGS = { ar: true, fa: true, ps: true, ur: true };
  var CAREGIVER_LANG_META = {
    en: { label: 'Notes: English', native: 'English', dir: 'ltr', readHead: 'Reading Progress Note', mathHead: 'Math Progress Note', subRead: 'Informal classroom reading update (not a standardized test).', subMath: 'Informal classroom math update (not a standardized test).', stepRead: 'Current Reading Step:', stepMath: 'Current Math Step:', stepWord: 'Step', minLbl: 'Weekly Active Practice:', minOf: 'of', minEnd: 'minutes', ideas: '5-Minute At-Home Ideas', prog: 'Progress Note:', docTitle: 'Class Caregiver Progress Notes', dateLbl: 'Date:', readTip1: 'Read a short page or passage aloud together and celebrate steady effort.', readTip2: 'Ask one open question about what happened or what word part helped most.', mathTip1: 'Talk through one quick mental math or everyday number question together.', mathTip2: 'Ask your learner to explain how they checked their answer step by step.' },
    es: { label: 'Notas: Español (Spanish)', native: 'Español', dir: 'ltr', readHead: 'Nota de Progreso de Lectura', mathHead: 'Nota de Progreso de Matemáticas', subRead: 'Actualización informal de lectura en clase (no es una prueba estandarizada).', subMath: 'Actualización informal de matemáticas en clase (no es una prueba estandarizada).', stepRead: 'Paso Actual de Lectura:', stepMath: 'Paso Actual de Matemáticas:', stepWord: 'Paso', minLbl: 'Práctica Activa Semanal:', minOf: 'de', minEnd: 'minutos', ideas: 'Ideas de 5 Minutos en Casa', prog: 'Nota de Progreso:', docTitle: 'Notas de Progreso de Lectura para Familias', dateLbl: 'Fecha:' },
    pt: { label: 'Notas: Português (Portuguese)', native: 'Português', dir: 'ltr', readHead: 'Nota de Progresso de Leitura', mathHead: 'Nota de Progresso de Matemática', subRead: 'Atualização informal de leitura em sala de aula (não é uma prova padronizada).', subMath: 'Atualização informal de matemática em sala de aula (não é uma prova padronizada).', stepRead: 'Etapa Atual de Leitura:', stepMath: 'Etapa Atual de Matemática:', stepWord: 'Etapa', minLbl: 'Prática Ativa Semanal:', minOf: 'de', minEnd: 'minutos', ideas: 'Ideias de 5 Minutos em Casa', prog: 'Nota de Progresso:', docTitle: 'Notas de Progresso para Famílias', dateLbl: 'Data:', readTip1: 'Leiam juntos uma página curta e elogiem o esforço constante.', readTip2: 'Faça uma pergunta aberta sobre a história ou sobre uma palavra nova.', mathTip1: 'Façam juntos um cálculo rápido do dia a dia (compras, tempo ou medidas).', mathTip2: 'Peça que explique em voz alta como conferiu a resposta passo a passo.' },
    fr: { label: 'Notes : Français (French)', native: 'Français', dir: 'ltr', readHead: 'Note de Progrès en Lecture', mathHead: 'Note de Progrès en Mathématiques', subRead: 'Suivi informel de lecture en classe (ce n’est pas un test standardisé).', subMath: 'Suivi informel de mathématiques en classe (ce n’est pas un test standardisé).', stepRead: 'Étape Actuelle de Lecture :', stepMath: 'Étape Actuelle de Mathématiques :', stepWord: 'Étape', minLbl: 'Pratique Active Hebdomadaire :', minOf: 'sur', minEnd: 'minutes', ideas: 'Idées de 5 Minutes à la Maison', prog: 'Note de Progrès :', docTitle: 'Notes de Progrès pour les Familles', dateLbl: 'Date :', readTip1: 'Lisez ensemble une courte page à voix haute et félicitez les efforts réguliers.', readTip2: 'Posez une question ouverte sur le sens du texte ou sur un mot nouveau.', mathTip1: 'Faites un petit défi de calcul quotidien ensemble (heures, achats ou mesures).', mathTip2: 'Demandez à l’élève d’expliquer comment il a vérifié sa réponse étape par étape.' },
    ar: { label: 'ملاحظات: العربية (Arabic)', native: 'العربية', dir: 'rtl', readHead: 'مذكرة تقدم القراءة', mathHead: 'مذكرة تقدم الرياضيات', subRead: 'تحديث غير رسمي للقراءة داخل الصف (ليس اختبارًا معياريًا).', subMath: 'تحديث غير رسمي للرياضيات داخل الصف (ليس اختبارًا معياريًا).', stepRead: 'خطوة القراءة الحالية:', stepMath: 'خطوة الرياضيات الحالية:', stepWord: 'الخطوة', minLbl: 'التدريب النشط الأسبوعي:', minOf: 'من', minEnd: 'دقيقة', ideas: 'أفكار لمدة 5 دقائق في المنزل', prog: 'ملاحظة التقدم:', docTitle: 'مذكرات تقدم الطالب للعائلة', dateLbl: 'التاريخ:', readTip1: 'اقرأوا معًا فقرة قصيرة بصوت هادئ وشجعوا المحاولة المستمرة.', readTip2: 'اسألوا سؤالًا مفتوحًا واحدًا حول الفكرة الرئيسية أو كلمة جديدة في النص.', mathTip1: 'تدرّبوا معًا على مسألة حسابية يومية سريعة (الوقت أو التسوق أو القياس).', mathTip2: 'اطلبوا من الطالب شرح كيفية التحقق من الإجابة خطوة بخطوة.' },
    vi: { label: 'Ghi chú: Tiếng Việt (Vietnamese)', native: 'Tiếng Việt', dir: 'ltr', readHead: 'Bản Ghi Tiến Bộ Đọc', mathHead: 'Bản Ghi Tiến Bộ Toán', subRead: 'Cập nhật không chính thức về luyện đọc trên lớp (không phải bài kiểm tra chuẩn hóa).', subMath: 'Cập nhật không chính thức về luyện toán trên lớp (không phải bài kiểm tra chuẩn hóa).', stepRead: 'Bước Đọc Hiện Tại:', stepMath: 'Bước Toán Hiện Tại:', stepWord: 'Bước', minLbl: 'Thời Gian Luyện Tập Hàng Tuần:', minOf: 'trên', minEnd: 'phút', ideas: 'Gợi Ý 5 Phút Tại Nhà', prog: 'Ghi Chú Tiến Bộ:', docTitle: 'Bản Ghi Tiến Bộ Gửi Gia Đình', dateLbl: 'Ngày:', readTip1: 'Cùng đọc to một đoạn ngắn và khen ngợi sự kiên trì của em.', readTip2: 'Đặt một câu hỏi mở về nội dung vừa đọc hoặc cách tách một từ dài.', mathTip1: 'Cùng nhau giải nhanh một phép tính quen thuộc trong sinh hoạt hằng ngày.', mathTip2: 'Mời em giải thích từng bước cách kiểm tra lại đáp án của mình.' },
    zh: { label: '说明：中文 (Chinese)', native: '中文', dir: 'ltr', readHead: '阅读进度说明', mathHead: '数学进度说明', subRead: '课堂非正式阅读练习记录（非标准化考试）。', subMath: '课堂非正式数学练习记录（非标准化考试）。', stepRead: '当前阅读步骤：', stepMath: '当前数学步骤：', stepWord: '步骤', minLbl: '每周主动练习时间：', minOf: '/', minEnd: '分钟', ideas: '每天 5 分钟家庭小建议', prog: '进度说明：', docTitle: '家庭学习进度说明', dateLbl: '日期：', readTip1: '一起朗读一小段文字，肯定孩子的专注和坚持。', readTip2: '读完后提一个开放式问题，请孩子说说最关键的线索或新词。', mathTip1: '结合日常生活一起做一道简短的口算或数感小练习。', mathTip2: '请孩子一步步讲出自己是如何验算并确认答案的。' },
    so: { label: 'Qoraallo: Soomaali (Somali)', native: 'Soomaali', dir: 'ltr', readHead: 'Ogeysiiska Horumarka Akhriska', mathHead: 'Ogeysiiska Horumarka Xisaabta', subRead: 'Warbixin aan rasmi ahayn oo akhriska fasalka ah (ma aha imtixaan heer qaran ah).', subMath: 'Warbixin aan rasmi ahayn oo xisaabta fasalka ah (ma aha imtixaan heer qaran ah).', stepRead: 'Tallaabada Akhriska ee Hadda:', stepMath: 'Tallaabada Xisaabta ee Hadda:', stepWord: 'Tallaabada', minLbl: 'Tababarka Firfircoon ee Toddobaadka:', minOf: 'ka mid ah', minEnd: 'daqiiqo', ideas: 'Fikrado 5 Daqiiqo ah oo Guriga', prog: 'Ogeysiiska Horumarka:', docTitle: 'Ogeysiisyada Horumarka Qoyska', dateLbl: 'Taariikhda:', readTip1: 'Wada akhriya bog gaaban oo ku dhiirrigeli dadaalka joogtada ah.', readTip2: 'Weydii hal su’aal oo furan oo ku saabsan waxa aad wada akhrideen.', mathTip1: 'Ku tababarta hal xisaab oo fudud oo nolol maalmeedka ah.', mathTip2: 'Ka codso ardayga inuu tallaabo tallaabo u sharraxo sida uu jawaabta u hubiyay.' },
    ht: { label: 'Nòt: Kreyòl Ayisyen (Haitian Creole)', native: 'Kreyòl Ayisyen', dir: 'ltr', readHead: 'Nòt Pwogrè Lekti', mathHead: 'Nòt Pwogrè Matematik', subRead: 'Mizajou enfòmèl sou lekti nan klas la (se pa yon egzamen ofisyèl).', subMath: 'Mizajou enfòmèl sou matematik nan klas la (se pa yon egzamen ofisyèl).', stepRead: 'Etap Lekti Kounye a:', stepMath: 'Etap Matematik Kounye a:', stepWord: 'Etap', minLbl: 'Pratik Aktif Chak Semèn:', minOf: 'sou', minEnd: 'minit', ideas: 'Ide 5 Minit Lakay', prog: 'Nòt Pwogrè:', docTitle: 'Nòt Pwogrè pou Fanmi yo', dateLbl: 'Dat:', readTip1: 'Li yon ti paj ansanm a vwa wo epi ankouraje efò regilye pitit ou.', readTip2: 'Poze yon kesyon ouvè sou sa nou sot li a oswa sou yon mo long.', mathTip1: 'Fè yon ti kalkil rapid ansanm nan aktivite chak jou yo.', mathTip2: 'Mande elèv la eksplike etap pa etap kijan li verifye repons li.' },
    sw: { label: 'Maelezo: Kiswahili (Swahili)', native: 'Kiswahili', dir: 'ltr', readHead: 'Taarifa ya Maendeleo ya Kusoma', mathHead: 'Taarifa ya Maendeleo ya Hisabati', subRead: 'Taarifa isiyo rasmi ya kusoma darasani (si mtihani wa kitaifa).', subMath: 'Taarifa isiyo rasmi ya hisabati darasani (si mtihani wa kitaifa).', stepRead: 'Hatua ya Sasa ya Kusoma:', stepMath: 'Hatua ya Sasa ya Hisabati:', stepWord: 'Hatua', minLbl: 'Mazoezi Hai ya Wiki:', minOf: 'kati ya', minEnd: 'dakika', ideas: 'Mawazo ya Dakika 5 Nyumbani', prog: 'Taarifa ya Maendeleo:', docTitle: 'Taarifa za Maendeleo kwa Familia', dateLbl: 'Tarehe:', readTip1: 'Someni ukurasa mfupi pamoja kwa sauti na mpongeze juhudi za kila siku.', readTip2: 'Uliza swali moja wazi kuhusu hadithi au neno jipya mlilokutana nalo.', mathTip1: 'Fanyeni pamoja hesabu fupi ya kila siku (muda, ununuzi, au vipimo).', mathTip2: 'Mwombe mwanafunzi aeleze hatua kwa hatua jinsi alivyothibitisha jibu lake.' },
    fa: { label: 'یادداشت: فارسی / دری (Dari / Farsi)', native: 'فارسی / دری', dir: 'rtl', readHead: 'یادداشت پیشرفت خواندن', mathHead: 'یادداشت پیشرفت ریاضی', subRead: 'گزارش غیررسمی تمرین خواندن در صنف/کلاس (آزمون استاندارد نیست).', subMath: 'گزارش غیررسمی تمرین ریاضی در صنف/کلاس (آزمون استاندارد نیست).', stepRead: 'مرحله فعلی خواندن:', stepMath: 'مرحله فعلی ریاضی:', stepWord: 'مرحله', minLbl: 'تمرین فعال هفتگی:', minOf: 'از', minEnd: 'دقیقه', ideas: 'ایده‌های ۵ دقیقه‌ای در خانه', prog: 'یادداشت پیشرفت:', docTitle: 'یادداشت‌های پیشرفت برای خانواده‌ها', dateLbl: 'تاریخ:', readTip1: 'یک بند کوتاه را با هم بلند بخوانید و تلاش پیوسته دانش‌آموز را تحسین کنید.', readTip2: 'یک پرسش باز درباره متن یا بخش‌های یک واژه تازه بپرسید.', mathTip1: 'یک تمرین کوتاه حساب روزمره را با هم مرور کنید (زمان، خرید یا اندازه‌گیری).', mathTip2: 'از دانش‌آموز بخواهید گام‌به‌گام توضیح دهد چگونه پاسخ خود را بررسی کرده است.' },
    ln: { label: 'Maloba: Lingála (Lingala)', native: 'Lingála', dir: 'ltr', readHead: 'Mokanda ya Bokoli na Botángi', mathHead: 'Mokanda ya Bokoli na Mitángo', subRead: 'Sango ya mosala ya botángi na kelasi (ezali ekzame ya Leta te).', subMath: 'Sango ya mosala ya mitángo na kelasi (ezali ekzame ya Leta te).', stepRead: 'Etambe ya Botángi ya Lelo:', stepMath: 'Etambe ya Mitángo ya Lelo:', stepWord: 'Etambe', minLbl: 'Momesano ya Pɔsɔ:', minOf: 'na', minEnd: 'miniti', ideas: 'Makanisi ya Miniti 5 na Ndako', prog: 'Mokanda ya Bokoli:', docTitle: 'Mikanda ya Bokoli mpo na Mabota', dateLbl: 'Mokolo:', readTip1: 'Bótánga lokasa moko ya mokuse elongo mpe bókumisa milende ya mwana.', readTip2: 'Bótuna motuna moko ya polele mpo na likambo oyo bótángi.', mathTip1: 'Bósala mitángo moko ya mokuse elongo na makambo ya mokolo na mokolo.', mathTip2: 'Sɛngá mwana alimbola ndenge atalaki eyano na ye litambe na litambe.' },
    rw: { label: 'Inyandiko: Ikinyarwanda (Kinyarwanda)', native: 'Ikinyarwanda', dir: 'ltr', readHead: 'Incamake y’Iterambere mu Gusoma', mathHead: 'Incamake y’Iterambere mu Mibare', subRead: 'Amakuru y’imyitozo yo gusoma mu ishuri (si ikizamini cya leta).', subMath: 'Amakuru y’imyitozo y’imibare mu ishuri (si ikizamini cya leta).', stepRead: 'Intambwe yo Gusoma ubu:', stepMath: 'Intambwe y’Imibare ubu:', stepWord: 'Intambwe', minLbl: 'Imyitozo y’Icyumweru:', minOf: 'kuri', minEnd: 'iminota', ideas: 'Ibitekerezo by’Iminota 5 mu Rugo', prog: 'Incamake y’Iterambere:', docTitle: 'Incamake z’Iterambere ku Miryango', dateLbl: 'Itariki:', readTip1: 'Musomere hamwe agace gato mu ijwi riranguruye kandi mushimire umuhate.', readTip2: 'Baza ikibazo kimwe gifunguye ku byo musomye cyangwa ijambo rishya.', mathTip1: 'Mukorere hamwe imibare mito y’ubuzima bwa buri munsi.', mathTip2: 'Saba umunyeshuri gusobanura intambwe ku yindi uko yagenzuye igisubizo.' },
    rn: { label: 'Inyandiko: Ikirundi (Kirundi)', native: 'Ikirundi', dir: 'ltr', readHead: 'Incamake y’Iterambere mu Gusoma', mathHead: 'Incamake y’Iterambere mu Biharuro', subRead: 'Amakuru y’imyimenyerezo yo gusoma mw’ishure (si ikibazo c’igihugu).', subMath: 'Amakuru y’imyimenyerezo y’ibiharuro mw’ishure (si ikibazo c’igihugu).', stepRead: 'Intambwe yo Gusoma ubu:', stepMath: 'Intambwe y’Ibiharuro ubu:', stepWord: 'Intambwe', minLbl: 'Imyimenyerezo y’Iyinga:', minOf: 'kuri', minEnd: 'iminota', ideas: 'Ivyiyumviro vy’Iminota 5 Muhira', prog: 'Incamake y’Iterambere:', docTitle: 'Incamake z’Iterambere ku Miryango', dateLbl: 'Itariki:', readTip1: 'Musomere hamwe agace gato mw’ijwi rirenga kandi mushimire umwete.', readTip2: 'Baza ikibazo kimwe kigutse ku vyo musomye canke ijambo rishasha.', mathTip1: 'Mukorere hamwe igiharuro gito c’ubuzima bwa misi yose.', mathTip2: 'Saba umunyeshure gusigura intambwe ku yindi ingene yasuzumye inyishu.' },
    ps: { label: 'یادښت: پښتو (Pashto)', native: 'پښتو', dir: 'rtl', readHead: 'د لوستلو د پرمختګ یادښت', mathHead: 'د ریاضي د پرمختګ یادښت', subRead: 'په ټولګي کې د لوستلو غیر رسمي تازه معلومات (معیاري ازموینه نه ده).', subMath: 'په ټولګي کې د ریاضي غیر رسمي تازه معلومات (معیاري ازموینه نه ده).', stepRead: 'د لوستلو اوسنی پړاو:', stepMath: 'د ریاضي اوسنی پړاو:', stepWord: 'پړاو', minLbl: 'د اونۍ فعال تمرین:', minOf: 'له', minEnd: 'دقیقې', ideas: 'په کور کې د ۵ دقیقو نظرونه', prog: 'د پرمختګ یادښت:', docTitle: 'د کورنیو لپاره د پرمختګ یادښتونه', dateLbl: 'نېټه:', readTip1: 'یوه لنډه برخه په ګډه په لوړ غږ ولولئ او دوامداره هڅه وستایئ.', readTip2: 'د لوستل شوي متن یا نوې کلمې په اړه یوه خلاصه پوښتنه وکړئ.', mathTip1: 'د ورځني ژوند یوه لنډه حسابي پوښتنه په ګډه تمرین کړئ.', mathTip2: 'له زده‌کوونکي وغواړئ چې ګام په ګام ووایي څنګه یې خپل ځواب وڅېړه.' },
    uk: { label: 'Нотатки: Українська (Ukrainian)', native: 'Українська', dir: 'ltr', readHead: 'Нотатка про прогрес у читанні', mathHead: 'Нотатка про прогрес у математиці', subRead: 'Неформальне оновлення щодо практики читання в класі (не стандартизований тест).', subMath: 'Неформальне оновлення щодо практики математики в класі (не стандартизований тест).', stepRead: 'Поточний крок читання:', stepMath: 'Поточний крок математики:', stepWord: 'Крок', minLbl: 'Тижнева активна практика:', minOf: 'із', minEnd: 'хвилин', ideas: 'Ідеї на 5 хвилин удома', prog: 'Нотатка про прогрес:', docTitle: 'Нотатки про прогрес для родин', dateLbl: 'Дата:', readTip1: 'Прочитайте разом короткий уривок уголос і підтримайте наполегливість дитини.', readTip2: 'Поставте одне відкрите запитання про зміст прочитаного або будову нового слова.', mathTip1: 'Разом розв’яжіть одну коротку щоденну задачу на лічбу чи вимірювання.', mathTip2: 'Попросіть дитину крок за кроком пояснити, як вона перевірила свою відповідь.' },
    ru: { label: 'Заметки: Русский (Russian)', native: 'Русский', dir: 'ltr', readHead: 'Заметка о прогрессе в чтении', mathHead: 'Заметка о прогрессе в математике', subRead: 'Неформальная информация о практике чтения в классе (не стандартизированный тест).', subMath: 'Неформальная информация о практике математики в классе (не стандартизированный тест).', stepRead: 'Текущий шаг чтения:', stepMath: 'Текущий шаг математики:', stepWord: 'Шаг', minLbl: 'Еженедельная активная практика:', minOf: 'из', minEnd: 'минут', ideas: 'Идеи на 5 минут дома', prog: 'Заметка о прогрессе:', docTitle: 'Заметки о прогрессе для семей', dateLbl: 'Дата:', readTip1: 'Прочитайте вместе короткий абзац вслух и похвалите за старание.', readTip2: 'Задайте один открытый вопрос о смысле текста или частях нового слова.', mathTip1: 'Решите вместе одну короткую бытовую задачу (время, покупки или измерения).', mathTip2: 'Попросите объяснить шаг за шагом, как был проверен ответ.' },
    hi: { label: 'नोट्स: हिन्दी (Hindi)', native: 'हिन्दी', dir: 'ltr', readHead: 'पठन प्रगति नोट', mathHead: 'गणित प्रगति नोट', subRead: 'कक्षा में अभ्यास का अनौपचारिक विवरण (मानकीकृत परीक्षा नहीं)।', subMath: 'कक्षा में गणित अभ्यास का अनौपचारिक विवरण (मानकीकृत परीक्षा नहीं)।', stepRead: 'वर्तमान पठन चरण:', stepMath: 'वर्तमान गणित चरण:', stepWord: 'चरण', minLbl: 'साप्ताहिक सक्रिय अभ्यास:', minOf: 'में से', minEnd: 'मिनट', ideas: 'घर पर 5 मिनट के सुझाव', prog: 'प्रगति नोट:', docTitle: 'परिवारों के लिए प्रगति नोट्स', dateLbl: 'दिनांक:', readTip1: 'साथ मिलकर एक छोटा अनुच्छेद ज़ोर से पढ़ें और नियमित प्रयास की सराहना करें।', readTip2: 'पढ़ी हुई बात या किसी नए शब्द के हिस्से पर एक खुला प्रश्न पूछें।', mathTip1: 'रोज़मर्रा की किसी छोटी संख्या या समय की पहेली का साथ में अभ्यास करें।', mathTip2: 'बच्चे से पूछें कि उन्होंने अपना उत्तर चरण-दर-चरण कैसे जाँचा।' },
    bn: { label: 'নোট: বাংলা (Bengali)', native: 'বাংলা', dir: 'ltr', readHead: 'পড়ার অগ্রগতি নোট', mathHead: 'গণিতের অগ্রগতি নোট', subRead: 'শ্রেণিকক্ষের অনানুষ্ঠানিক অনুশীলনের তথ্য (মানসম্মত পরীক্ষা নয়)।', subMath: 'শ্রেণিকক্ষের অনানুষ্ঠানিক গণিত অনুশীলনের তথ্য (মানসম্মত পরীক্ষা নয়)।', stepRead: 'বর্তমান পড়ার ধাপ:', stepMath: 'বর্তমান গণিতের ধাপ:', stepWord: 'ধাপ', minLbl: 'সাপ্তাহিক সক্রিয় অনুশীলন:', minOf: 'এর মধ্যে', minEnd: 'মিনিট', ideas: 'বাড়িতে ৫ মিনিটের ধারণা', prog: 'অগ্রগতি নোট:', docTitle: 'পরিবারের জন্য অগ্রগতি নোট', dateLbl: 'তারিখ:', readTip1: 'একসাথে ছোট একটি অনুচ্ছেদ জোরে পড়ুন এবং নিয়মিত চেষ্টার প্রশংসা করুন।', readTip2: 'গল্পের মূল কথা বা নতুন কোনো শব্দের অংশ নিয়ে একটি খোলা প্রশ্ন করুন।', mathTip1: 'দৈনন্দিন কাজের মাঝে ছোট একটি হিসাব একসাথে অনুশীলন করুন।', mathTip2: 'শিক্ষার্থীকে ধাপে ধাপে ব্যাখ্যা করতে বলুন কীভাবে উত্তরটি যাচাই করেছে।' },
    ur: { label: 'نوٹس: اردو (Urdu)', native: 'اردو', dir: 'rtl', readHead: 'پڑھنے کی پیش رفت کا نوٹ', mathHead: 'ریاضی کی پیش رفت کا نوٹ', subRead: 'کلاس میں مشق کی غیر رسمی اطلاع (یہ کوئی معیاری امتحان نہیں ہے)۔', subMath: 'کلاس میں ریاضی کی مشق کی غیر رسمی اطلاع (یہ کوئی معیاری امتحان نہیں ہے)۔', stepRead: 'موجودہ پڑھنے کا مرحلہ:', stepMath: 'موجودہ ریاضی کا مرحلہ:', stepWord: 'مرحلہ', minLbl: 'ہفتہ وار فعال مشق:', minOf: 'از', minEnd: 'منٹ', ideas: 'گھر پر 5 منٹ کی سرگرمیاں', prog: 'پیش رفت کا نوٹ:', docTitle: 'خاندان کے لیے پیش رفت کے نوٹس', dateLbl: 'تاریخ:', readTip1: 'ساتھ مل کر ایک مختصر پیراگراف بلند آواز سے پڑھیں اور مستقل کوشش کی حوصلہ افزائی کریں۔', readTip2: 'پڑھی ہوئی عبارت یا کسی نئے لفظ کے حصوں کے بارے میں ایک کھلا سوال پوچھیں۔', mathTip1: 'روزمرہ زندگی کا ایک مختصر حسابی سوال ساتھ مل کر حل کریں۔', mathTip2: 'طالب علم سے پوچھیں کہ اس نے مرحلہ وار اپنا جواب کیسے جانچا۔' },
    ne: { label: 'नोटहरू: नेपाली (Nepali)', native: 'नेपाली', dir: 'ltr', readHead: 'पठन प्रगति नोट', mathHead: 'गणित प्रगति नोट', subRead: 'कक्षाको अनौपचारिक अभ्यास विवरण (मानकीकृत परीक्षा होइन)।', subMath: 'कक्षाको अनौपचारिक गणित अभ्यास विवरण (मानकीकृत परीक्षा होइन)।', stepRead: 'हालको पठन चरण:', stepMath: 'हालको गणित चरण:', stepWord: 'चरण', minLbl: 'साप्ताहिक सक्रिय अभ्यास:', minOf: 'मध्ये', minEnd: 'मिनेट', ideas: 'घरमा ५ मिनेटका उपायहरू', prog: 'प्रगति नोट:', docTitle: 'परिवारका लागि प्रगति नोटहरू', dateLbl: 'मिति:', readTip1: 'सँगै सानो अनुच्छेद ठूलो स्वरमा पढ्नुहोस् र निरन्तर प्रयासको प्रशंसा गर्नुहोस्।', readTip2: 'पढेको कुरा वा नयाँ शब्दको भागबारे एउटा खुला प्रश्न सोध्नुहोस्।', mathTip1: 'दैनिक जीवनको सानो हिसाब सँगै अभ्यास गर्नुहोस्।', mathTip2: 'विद्यार्थीलाई आफ्नो उत्तर कसरी जाँचियो भनेर चरणबद्ध बताउन लगाउनुहोस्।' },
    ko: { label: '안내: 한국어 (Korean)', native: '한국어', dir: 'ltr', readHead: '읽기 진도 안내', mathHead: '수학 진도 안내', subRead: '수업 중 비공식 연습 현황 안내(표준화 시험이 아닙니다).', subMath: '수업 중 비공식 수학 연습 현황 안내(표준화 시험이 아닙니다).', stepRead: '현재 읽기 단계:', stepMath: '현재 수학 단계:', stepWord: '단계', minLbl: '주간 적극 연습 시간:', minOf: '/', minEnd: '분', ideas: '가정에서 5분 실천 아이디어', prog: '진도 메모:', docTitle: '가정용 학습 진도 안내', dateLbl: '날짜:', readTip1: '짧은 문단을 함께 소리 내어 읽고 꾸준한 노력을 칭찬해 주세요.', readTip2: '읽은 내용의 핵심 단서나 새 단어의 구성에 대해 열린 질문을 해 보세요.', mathTip1: '일상 속 간단한 수 세기나 시간·길이 문제를 함께 풀어 보세요.', mathTip2: '답을 어떻게 단계별로 검산했는지 학생이 직접 설명해 보게 해 주세요.' },
    tl: { label: 'Tala: Tagalog (Tagalog)', native: 'Tagalog', dir: 'ltr', readHead: 'Tala ng Pag-unlad sa Pagbasa', mathHead: 'Tala ng Pag-unlad sa Matematika', subRead: 'Impormal na ulat ng pagsasanay sa klase (hindi ito opisyal na pagsusulit).', subMath: 'Impormal na ulat ng pagsasanay sa matematika sa klase (hindi ito opisyal na pagsusulit).', stepRead: 'Kasalukuyang Hakbang sa Pagbasa:', stepMath: 'Kasalukuyang Hakbang sa Matematika:', stepWord: 'Hakbang', minLbl: 'Lingguhang Aktibong Pagsasanay:', minOf: 'sa', minEnd: 'minuto', ideas: '5-Minutong Ideya sa Bahay', prog: 'Tala ng Pag-unlad:', docTitle: 'Mga Tala ng Pag-unlad para sa Pamilya', dateLbl: 'Petsa:', readTip1: 'Magbasa nang malakas ng isang maikling talata nang sabay at purihin ang sipag.', readTip2: 'Magtanong ng isang bukas na tanong tungkol sa binasa o sa bagong salita.', mathTip1: 'Magsanay nang magkasama sa isang mabilis na tanong sa bilang sa araw-araw.', mathTip2: 'Hilingin sa mag-aaral na ipaliwanag nang hakbang-hakbang kung paano niya sinuri ang sagot.' },
  };

  function getCaregiverLanguages() {
    var bi = root && root.AlloPacketStationBilingual;
    var codes = ['en'];
    var sourceList = (bi && Array.isArray(bi.ALL_LANGUAGES) && bi.ALL_LANGUAGES.length)
      ? bi.ALL_LANGUAGES
      : CAREGIVER_LANG_ORDER.slice(1);
    sourceList.forEach(function (c) {
      var norm = String(c || '').trim().toLowerCase();
      if (norm && codes.indexOf(norm) < 0 && Object.prototype.hasOwnProperty.call(CAREGIVER_LANG_META, norm)) {
        codes.push(norm);
      }
    });
    CAREGIVER_LANG_ORDER.forEach(function (c) {
      if (codes.indexOf(c) < 0) codes.push(c);
    });
    return codes;
  }

  function normalizeCaregiverLang(raw) {
    var code = String(raw || '').trim().toLowerCase();
    if (/[-_]/.test(code)) code = code.split(/[-_]/)[0];
    return Object.prototype.hasOwnProperty.call(CAREGIVER_LANG_META, code) ? code : 'en';
  }

  var DI_STUDIOS_BY_STEP = {
    1: { href: 'packets-make.html#teach=1', label: 'Sound Skills DI Script' },
    2: { href: 'packets-make.html#teach=1', label: 'Sound Blending DI Script' },
    3: { href: 'packets-chain-teach.html', label: 'Word Chaining DI Script' },
    4: { href: 'packets-chain-teach.html', label: 'Digraph Chaining DI Script' },
    5: { href: 'packets-chain-teach.html', label: 'Blend Chaining DI Script' },
    6: { href: 'packets-chain-teach.html', label: 'Silent-e Contrast DI Script' },
    7: { href: 'packets-spelling-teach.html', label: 'Vowel Team Spelling DI Script' },
    8: { href: 'packets-spelling-teach.html', label: 'Complex Patterns DI Script' },
    9: { href: 'packets-morphology-teach.html', label: 'Syllable Split DI Script' },
    10: { href: 'packets-morphology-teach.html', label: 'Morphology Peel DI Script' },
    11: { href: 'packets-morphology-teach.html', label: 'PowerUp Bridge DI Script' },
    12: { href: 'packets-grammar-teach.html', label: 'Academic Syntax DI Script' },
    13: { href: 'packets-morphology-teach.html', label: 'Greek Morpheme DI Script' },
    14: { href: 'packets-comprehension-teach.html', label: 'Comprehension Craft DI Script' },
    15: { href: 'packets-grammar-teach.html', label: 'Argument & Syntax DI Script' },
    16: { href: 'packets-comprehension-teach.html', label: 'Cross-Text Synthesis DI Script' },
  };
  var STEP_MILESTONE_LABELS = {
    1: 'Letter Sounds & Listening',
    2: 'Sound Blending & Short Vowels',
    3: 'CVC Word Chaining',
    4: 'Consonant Digraphs',
    5: 'Consonant Blends',
    6: 'Silent-e Long Vowels',
    7: 'Vowel Teams & Spelling',
    8: 'R-Controlled & Complex Patterns',
    9: 'Multisyllabic Syllable Splitting',
    10: 'Prefixes, Suffixes & Roots',
    11: 'PowerUp Morphology Bridge',
    12: 'Academic Syntax & Clauses',
    13: 'Greek & Latin Morphemes',
    14: 'Comprehension Craft',
    15: 'Argument & Evidence Syntax',
    16: 'Cross-Text Synthesis',
  };
  var CERT_I18N = {
    en: {
      dir: 'ltr',
      docTitle: 'Reading Milestone Achievement Certificates',
      eyebrow: 'READING MILESTONE CERTIFICATE',
      presentedTo: 'Awarded to',
      coreBadge: 'Core Reading Pathway · Steps 1–10',
      powerUpBadge: 'PowerUp Reading Pathway · Steps 11–16',
      stepLine: function (step, skill) { return 'Reached Step ' + step + ' — ' + skill; },
      gainedLine: function (n) { return n === 1 ? 'Celebrates +1 reading milestone step gained!' : ('Celebrates +' + n + ' reading milestone steps gained!'); },
      steadyLine: 'Celebrates steady effort and active reading growth!',
      dateLbl: 'Date',
      sigLbl: 'Educator Signature',
      footer: 'Informal classroom reading milestone award · Pseudonymous learner code · Offline printable card.',
    },
    es: {
      dir: 'ltr',
      docTitle: 'Certificados de Logro en Lectura',
      eyebrow: 'CERTIFICADO DE LOGRO EN LECTURA',
      presentedTo: 'Otorgado a',
      coreBadge: 'Ruta Base de Lectura · Pasos 1–10',
      powerUpBadge: 'Ruta PowerUp de Lectura · Pasos 11–16',
      stepLine: function (step, skill) { return 'Alcanzó el Paso ' + step + ' — ' + skill; },
      gainedLine: function (n) { return n === 1 ? '¡Celebra +1 paso de lectura alcanzado!' : ('¡Celebra +' + n + ' pasos de lectura alcanzados!'); },
      steadyLine: '¡Celebra el esfuerzo constante y el progreso en lectura!',
      dateLbl: 'Fecha',
      sigLbl: 'Firma del docente',
      footer: 'Reconocimiento informal de lectura en clase · Código seudónimo · Tarjeta imprimible sin conexión.',
    },
    fr: {
      dir: 'ltr',
      docTitle: 'Certificats de réussite en lecture',
      eyebrow: 'CERTIFICAT DE RÉUSSITE EN LECTURE',
      presentedTo: 'Décerné à',
      coreBadge: 'Parcours fondamental · Étapes 1–10',
      powerUpBadge: 'Parcours PowerUp · Étapes 11–16',
      stepLine: function (step, skill) { return 'A atteint l\'étape ' + step + ' — ' + skill; },
      gainedLine: function (n) { return n === 1 ? 'Célèbre +1 étape de lecture franchie !' : ('Célèbre +' + n + ' étapes de lecture franchies !'); },
      steadyLine: 'Célèbre un effort régulier et des progrès constants en lecture !',
      dateLbl: 'Date',
      sigLbl: 'Signature de l\'enseignant(e)',
      footer: 'Félicitations informelles de lecture en classe · Code pseudonyme · Carte imprimable hors ligne.',
    },
    zh: {
      dir: 'ltr',
      docTitle: '阅读里程碑成就证书',
      eyebrow: '阅读里程碑成就证书',
      presentedTo: '特此表彰',
      coreBadge: '基础阅读路径 · 第 1–10 阶',
      powerUpBadge: 'PowerUp 进阶阅读 · 第 11–16 阶',
      stepLine: function (step, skill) { return '达到第 ' + step + ' 阶 — ' + skill; },
      gainedLine: function (n) { return '祝贺阅读能力提升 +' + n + ' 阶！'; },
      steadyLine: '祝贺持续努力与稳步阅读成长！',
      dateLbl: '日期',
      sigLbl: '教师签名',
      footer: '课堂非正式阅读进步表彰 · 化名学习编号 · 离线可打印奖状。',
    },
    ar: {
      dir: 'rtl',
      docTitle: 'شهادات إنجاز مراحل القراءة',
      eyebrow: 'شهادة إنجاز في القراءة',
      presentedTo: 'تُمنح إلى',
      coreBadge: 'المسار الأساسي للقراءة · الخطوات 1–10',
      powerUpBadge: 'مسار PowerUp المتقدم · الخطوات 11–16',
      stepLine: function (step, skill) { return 'بلغ الخطوة ' + step + ' — ' + skill; },
      gainedLine: function (n) { return 'احتفاءً بتقدّم +' + n + ' خطوة في مسار القراءة!'; },
      steadyLine: 'احتفاءً بالجهد المستمر والتقدّم النشط في القراءة!',
      dateLbl: 'التاريخ',
      sigLbl: 'توقيع المعلم',
      footer: 'شهادة تشجيعية غير رسمية للقراءة الصفية · رمز طالب مستعار · بطاقة قابلة للطباعة دون اتصال.',
    },
    vi: {
      dir: 'ltr',
      docTitle: 'Giấy khen cột mốc đọc hiểu',
      eyebrow: 'GIẤY KHEN CỘT MỐC ĐỌC',
      presentedTo: 'Trao tặng cho',
      coreBadge: 'Lộ trình đọc nền tảng · Bước 1–10',
      powerUpBadge: 'Lộ trình đọc PowerUp · Bước 11–16',
      stepLine: function (step, skill) { return 'Đã đạt Bước ' + step + ' — ' + skill; },
      gainedLine: function (n) { return 'Chúc mừng đã tiến thêm +' + n + ' bước đọc!'; },
      steadyLine: 'Chúc mừng sự nỗ lực bền bỉ và tiến bộ đọc hiểu!',
      dateLbl: 'Ngày',
      sigLbl: 'Chữ ký giáo viên',
      footer: 'Ghi nhận khích lệ đọc trên lớp · Mã học sinh ẩn danh · Thẻ in ngoại tuyến.',
    },
    pt: {
      dir: 'ltr',
      docTitle: 'Certificados de Conquista em Leitura',
      eyebrow: 'CERTIFICADO DE CONQUISTA EM LEITURA',
      presentedTo: 'Concedido a',
      coreBadge: 'Trilha Base de Leitura · Etapas 1–10',
      powerUpBadge: 'Trilha PowerUp de Leitura · Etapas 11–16',
      stepLine: function (step, skill) { return 'Alcançou a Etapa ' + step + ' — ' + skill; },
      gainedLine: function (n) { return n === 1 ? 'Comemora +1 etapa de leitura conquistada!' : ('Comemora +' + n + ' etapas de leitura conquistadas!'); },
      steadyLine: 'Comemora o esforço constante e o progresso na leitura!',
      dateLbl: 'Data',
      sigLbl: 'Assinatura do(a) professor(a)',
      footer: 'Reconhecimento informal de leitura em sala · Código pseudônimo · Cartão imprimível offline.',
    },
  };

  function normalizeCertLang(raw) {
    var code = String(raw || 'en').trim().toLowerCase();
    return Object.prototype.hasOwnProperty.call(CERT_I18N, code) ? code : 'en';
  }

  function buildMilestoneCertificatesDocument(studentsList, opts) {
    var lang = normalizeCertLang(opts && opts.lang);
    var i18n = CERT_I18N[lang];
    var dateStr = String((opts && opts.date) || new Date().toISOString().slice(0, 10));
    var className = cleanSingleLine((opts && opts.className) || '', 96);
    function escH(v) {
      return String(v == null ? '' : v)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }
    var list = Array.isArray(studentsList) ? studentsList.filter(Boolean) : [];
    var cards = list.map(function (st) {
      var curStep = Math.max(1, Math.min(16, Math.round(Number(st.currentStep || st.step) || 1)));
      var isPowerUp = curStep >= 11;
      var gained = Math.max(0, Math.round(Number(st.stepsGained) || 0));
      var skill = STEP_MILESTONE_LABELS[curStep] || ('Step ' + curStep);
      var badgeText = isPowerUp ? i18n.powerUpBadge : i18n.coreBadge;
      var badgeCls = isPowerUp ? 'cert-badge is-powerup' : 'cert-badge is-core';
      var celebLine = gained > 0 ? i18n.gainedLine(gained) : i18n.steadyLine;
      var learnerName = cleanSingleLine(st.displayAlias || st.code || 'Reader', 64);
      var classLine = className ? ('<div class="cert-class">' + escH(className) + '</div>') : '';
      return [
        '<article class="cert-card" data-cert-student="' + escH(st.code || learnerName) + '">',
        '<div class="cert-frame">',
        '<div class="cert-inner">',
        '<div class="cert-eyebrow">' + escH(i18n.eyebrow) + '</div>',
        '<div class="' + badgeCls + '">' + escH(badgeText) + '</div>',
        '<p class="cert-label">' + escH(i18n.presentedTo) + '</p>',
        '<h1 class="cert-name">' + escH(learnerName) + '</h1>',
        classLine,
        '<p class="cert-step">' + escH(i18n.stepLine(curStep, skill)) + '</p>',
        '<p class="cert-celeb">' + escH(celebLine) + '</p>',
        '<div class="cert-sigs">',
        '<div class="cert-sig"><div class="cert-sig-val">' + escH(dateStr) + '</div><div class="cert-sig-line">' + escH(i18n.dateLbl) + '</div></div>',
        '<div class="cert-sig"><div class="cert-sig-val">&nbsp;</div><div class="cert-sig-line">' + escH(i18n.sigLbl) + '</div></div>',
        '</div>',
        '<footer class="cert-foot">' + escH(i18n.footer) + '</footer>',
        '</div></div></article>',
      ].join('\n');
    }).join('\n');

    return [
      '<!doctype html><html lang="' + lang + '" dir="' + i18n.dir + '"><head><meta charset="utf-8"><meta name="referrer" content="no-referrer">',
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'">',
      '<title>' + escH(i18n.docTitle) + '</title>',
      '<style>',
      '@page{size:landscape;margin:10mm}',
      '*{box-sizing:border-box}',
      'body{margin:0;padding:1rem;font-family:Georgia,"Times New Roman",serif;background:#f8fafc;color:#0f172a}',
      '.cert-card{max-width:960px;margin:0 auto 1.5rem;background:#ffffff;page-break-after:always;break-after:page}',
      '.cert-card:last-child{page-break-after:auto;break-after:auto;margin-bottom:0}',
      '.cert-frame{border:6px solid #1e3a8a;border-radius:14px;padding:10px;background:#fffdf7}',
      '.cert-inner{border:2.5px dashed #d97706;border-radius:8px;padding:2rem 2.5rem;text-align:center}',
      '.cert-eyebrow{font-family:system-ui,-apple-system,sans-serif;font-size:.85rem;font-weight:700;letter-spacing:.14em;color:#b45309;margin-bottom:.75rem}',
      '.cert-badge{display:inline-block;font-family:system-ui,-apple-system,sans-serif;font-size:.9rem;font-weight:700;padding:.35rem 1rem;border-radius:999px;margin-bottom:1.1rem}',
      '.cert-badge.is-core{background:#e0e7ff;color:#1e3a8a;border:1px solid #818cf8}',
      '.cert-badge.is-powerup{background:#d1fae5;color:#065f46;border:1px solid #34d399}',
      '.cert-label{font-size:1.05rem;color:#475569;margin:.25rem 0}',
      '.cert-name{font-size:2.45rem;margin:.35rem 0 .4rem;color:#0f172a;letter-spacing:.02em}',
      '.cert-class{font-family:system-ui,-apple-system,sans-serif;font-size:.95rem;color:#475569;margin-bottom:.75rem}',
      '.cert-step{font-family:system-ui,-apple-system,sans-serif;font-size:1.25rem;font-weight:700;color:#1e3a8a;margin:.75rem 0 .35rem}',
      '.cert-celeb{font-size:1.1rem;color:#0f766e;margin:.25rem 0 1.75rem}',
      '.cert-sigs{display:flex;justify-content:space-around;gap:2.5rem;margin:1.75rem auto 1.25rem;max-width:680px}',
      '.cert-sig{flex:1;min-width:180px}',
      '.cert-sig-val{font-family:system-ui,-apple-system,sans-serif;font-size:1rem;min-height:1.4rem;color:#0f172a}',
      '.cert-sig-line{border-top:1.5px solid #475569;padding-top:.35rem;font-family:system-ui,-apple-system,sans-serif;font-size:.85rem;color:#475569}',
      '.cert-foot{font-family:system-ui,-apple-system,sans-serif;font-size:.78rem;color:#64748b;margin-top:1rem}',
      '@media print{body{padding:0;background:#ffffff}.cert-card{max-width:none;margin:0}}',
      '</style></head><body>',
      cards,
      '</body></html>',
    ].join('\n');
  }

  function buildStudentIepBriefHtml(st, opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var student = st && typeof st === 'object' ? st : {};
    function escH(v) {
      return String(v == null ? '' : v)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }
    var dateStr = String(o.date || new Date().toISOString().slice(0, 10));
    var code = cleanSingleLine(student.displayAlias || student.code || 'Reader', 64);
    var className = cleanSingleLine(o.className || student.classId || '', 96);
    var curStep = Math.max(1, Math.min(16, Math.round(Number(student.currentStep) || 1)));
    var initStep = Math.max(1, Math.min(16, Math.round(Number(student.initialStep) || curStep)));
    var gained = student.stepsGained != null ? Math.max(0, Math.round(Number(student.stepsGained) || 0)) : Math.max(0, curStep - initStep);
    var bandLabel = curStep >= 11 ? 'PowerUp Reading Pathway (Steps 11–16)' : 'Core Reading Pathway (Steps 1–10)';
    var stepLabel = 'Step ' + curStep + ' — ' + (STEP_MILESTONE_LABELS[curStep] || ('Step ' + curStep));
    var weeklyMin = Math.max(0, Math.round(Number(student.weeklyMinutes) || 0));
    var goalMin = Math.max(15, Math.min(120, Math.round(Number(student.weeklyGoalMin) || 45)));
    var usagePct = goalMin > 0 ? Math.min(100, Math.round((weeklyMin / goalMin) * 100)) : 0;
    var usageLbl = student.usageStatus === 'met' ? 'Goal met' : (student.usageStatus === 'on_track' ? 'On track' : 'Needs minutes');
    var firstTryText = student.firstTryPct != null ? (String(Math.round(Number(student.firstTryPct))) + '%') : 'Not yet logged';
    var oralText = student.latestWcpm != null
      ? (Math.round(Number(student.latestWcpm)) + ' WCPM' + (student.latestOralAccuracy != null ? (' (' + Math.round(Number(student.latestOralAccuracy)) + '% accuracy)') : ''))
      : 'Not yet logged';
    var paceW = Math.max(1, Math.min(8, Math.round(Number(o.paceWeeks) || 3)));
    var stepStats = o.stepStats || null;
    var trendSummary = (stepStats && stepStats.ready)
      ? (stepStats.label + ' (' + (stepStats.slopePerWeek >= 0 ? '+' : '') + stepStats.slopePerWeek + ' steps/wk vs target 1 step / ' + paceW + ' wk)')
      : ('Building 6-week baseline (' + ((stepStats && stepStats.count) || 0) + ' dated point(s); target 1 step / ' + paceW + ' wk)');
    var wcpmStats = o.wcpmStats || null;
    var wcpmTrendSummary = (wcpmStats && wcpmStats.ready)
      ? (' · 6-wk trend: ' + (wcpmStats.slopePerWeek >= 0 ? '+' : '') + wcpmStats.slopePerWeek + ' WCPM/wk')
      : '';

    var alerts = Array.isArray(student.needsTeacherAlerts) ? student.needsTeacherAlerts : [];
    var groupsById = Object.create(null);
    (Array.isArray(o.skillGroups) ? o.skillGroups : []).forEach(function (g) {
      if (g && g.id) groupsById[g.id] = g;
    });
    var alertsHtml = '';
    if (!alerts.length) {
      alertsHtml = '<p class="muted">No active 5-minute Direct Instruction check-in flags right now.</p>';
    } else {
      alertsHtml = '<ul>' + alerts.map(function (al) {
        var grp = (al && al.id && groupsById[al.id]) ? groupsById[al.id] : null;
        var l1 = cleanSingleLine((al && (al.l1Note || al.l1TransferNote)) || (grp && Array.isArray(grp.l1Notes) && grp.l1Notes[0]) || '', 200);
        var words = (al && al.word) ? [al.word] : ((grp && Array.isArray(grp.words)) ? grp.words : []);
        var wStr = words.length ? (' · Focus words: ' + escH(words.slice(0, 8).join(', '))) : '';
        var l1Str = l1 ? ('<br><small>L1 phonological transfer note: ' + escH(l1) + ' (try 3-min contrastive listening before intensifying tier).</small>') : '';
        return '<li><strong>Step ' + escH(al.step || curStep) + ' — ' + escH(al.skillName || al.skillCode || 'Skill check-in') + '</strong>' + wStr + l1Str + '</li>';
      }).join('\n') + '</ul>';
    }

    var minArr = Array.isArray(o.sixWeekMinutes) && o.sixWeekMinutes.length === 6 ? o.sixWeekMinutes : [null, null, null, null, null, weeklyMin];
    var stepArr = Array.isArray(o.sixWeekSteps) && o.sixWeekSteps.length === 6 ? o.sixWeekSteps : [null, null, null, null, initStep, curStep];
    var wcpmArr = Array.isArray(o.sixWeekWcpm) && o.sixWeekWcpm.length === 6 ? o.sixWeekWcpm : [null, null, null, null, null, student.latestWcpm != null ? student.latestWcpm : null];
    var wkLabels = ['W-5', 'W-4', 'W-3', 'W-2', 'W-1', 'This Week'];
    var trendRowsHtml = wkLabels.map(function (lbl, idx) {
      var mVal = minArr[idx] != null ? (String(minArr[idx]) + ' min') : '—';
      var sVal = stepArr[idx] != null ? ('Step ' + String(stepArr[idx])) : '—';
      var wVal = wcpmArr[idx] != null ? (String(wcpmArr[idx]) + ' WCPM') : '—';
      return '<tr><td>' + escH(lbl) + '</td><td>' + escH(mVal) + '</td><td>' + escH(sVal) + '</td><td>' + escH(wVal) + '</td></tr>';
    }).join('\n');

    var svgPts = [];
    for (var si = 0; si < stepArr.length; si += 1) {
      if (stepArr[si] != null && isFinite(Number(stepArr[si]))) {
        svgPts.push({ xIdx: si, label: wkLabels[si], step: Math.max(1, Math.min(16, Math.round(Number(stepArr[si])))) });
      }
    }
    if (svgPts.length < 2) {
      svgPts = [
        { xIdx: 0, label: 'Baseline', step: initStep },
        { xIdx: 5, label: 'Current', step: curStep },
      ];
    }
    var minSt = Math.max(1, Math.min.apply(null, svgPts.map(function (p) { return p.step; })) - 1);
    var maxSt = Math.min(16, Math.max.apply(null, svgPts.map(function (p) { return p.step; })) + 1);
    if (maxSt <= minSt) maxSt = Math.min(16, minSt + 2);
    var sw = 540;
    var sh = 132;
    var pL = 42;
    var pR = 24;
    var pT = 18;
    var pB = 26;
    var sx = function (idx) { return pL + (idx / 5) * (sw - pL - pR); };
    var sy = function (val) { return pT + (1 - ((val - minSt) / Math.max(1, maxSt - minSt))) * (sh - pT - pB); };
    var polyCoords = svgPts.map(function (p) { return sx(p.xIdx).toFixed(1) + ',' + sy(p.step).toFixed(1); }).join(' ');
    var xAxisLabels = svgPts.length === 2 && svgPts[0].label === 'Baseline'
      ? [
          '<text x="' + sx(0).toFixed(1) + '" y="' + (sh - 7) + '" text-anchor="middle" font-size="10" fill="#475569">Baseline</text>',
          '<text x="' + sx(5).toFixed(1) + '" y="' + (sh - 7) + '" text-anchor="middle" font-size="10" fill="#475569">Current</text>',
        ].join('')
      : wkLabels.map(function (lbl, idx) {
          return '<text x="' + sx(idx).toFixed(1) + '" y="' + (sh - 7) + '" text-anchor="middle" font-size="10" fill="#475569">' + escH(lbl) + '</text>';
        }).join('');
    var powerUpGuide = (minSt <= 10 && maxSt >= 11)
      ? '<line x1="' + pL + '" y1="' + sy(10.5).toFixed(1) + '" x2="' + (sw - pR) + '" y2="' + sy(10.5).toFixed(1) + '" stroke="#059669" stroke-width="1" stroke-dasharray="4 3" /><text x="' + (sw - pR) + '" y="' + (sy(10.5) - 3).toFixed(1) + '" text-anchor="end" font-size="9" fill="#065f46">PowerUp (S11+)</text>'
      : '';
    var circlesMarkup = svgPts.map(function (p) {
      var cx = sx(p.xIdx).toFixed(1);
      var cy = sy(p.step).toFixed(1);
      var fill = p.step >= 11 ? '#059669' : '#1e3a8a';
      return '<circle cx="' + cx + '" cy="' + cy + '" r="4.5" fill="' + fill + '" />'
        + '<text x="' + cx + '" y="' + (Number(cy) - 8).toFixed(1) + '" text-anchor="middle" font-size="10" font-weight="700" fill="#0f172a">S' + escH(p.step) + '</text>';
    }).join('');
    var svgAria = 'Six-week reading step growth sparkline for ' + code + ': Step ' + initStep + ' to Step ' + curStep;
    var sparklineSvgHtml = [
      '<svg class="iep-growth-svg" viewBox="0 0 ' + sw + ' ' + sh + '" role="img" aria-label="' + escH(svgAria) + '" xmlns="http://www.w3.org/2000/svg">',
      '<title>' + escH(svgAria) + '</title>',
      '<rect x="0" y="0" width="' + sw + '" height="' + sh + '" rx="6" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1" />',
      '<line x1="' + pL + '" y1="' + (sh - pB) + '" x2="' + (sw - pR) + '" y2="' + (sh - pB) + '" stroke="#94a3b8" stroke-width="1" />',
      '<line x1="' + pL + '" y1="' + pT + '" x2="' + pL + '" y2="' + (sh - pB) + '" stroke="#94a3b8" stroke-width="1" />',
      '<text x="' + (pL - 6) + '" y="' + (pT + 4) + '" text-anchor="end" font-size="10" fill="#475569">S' + escH(maxSt) + '</text>',
      '<text x="' + (pL - 6) + '" y="' + (sh - pB + 3) + '" text-anchor="end" font-size="10" fill="#475569">S' + escH(minSt) + '</text>',
      powerUpGuide,
      '<polyline fill="none" stroke="' + (curStep >= 11 ? '#059669' : '#1e3a8a') + '" stroke-width="2.5" stroke-linejoin="round" points="' + polyCoords + '" />',
      circlesMarkup,
      xAxisLabels,
      '</svg>',
    ].join('');

    var accommParts = [];
    if (student.untimedMode) accommParts.push('Untimed fluency enabled');
    if (student.homeLanguage && student.homeLanguage !== 'en') accommParts.push('Home-language L1 support (' + String(student.homeLanguage).toUpperCase() + ')');
    var recordedAccomm = Array.isArray(student.accommodationsUsed) ? student.accommodationsUsed : [];
    recordedAccomm.forEach(function (a) {
      var cleanA = cleanSingleLine(a, 64);
      if (cleanA && accommParts.indexOf(cleanA) < 0) accommParts.push(cleanA);
    });
    var accommRowHtml = accommParts.length
      ? ('<tr><th>IEP / Language Accommodations</th><td>' + escH(accommParts.join(' · ')) + '</td></tr>')
      : '';
    var settToolsDesc = accommParts.length
      ? accommParts.join(', ')
      : 'Standard AlloFlow instructional supports (read-aloud, pacing, visual cues)';
    var settSectionHtml = '';
    if (root && root.AlloPacketsAtReport && typeof root.AlloPacketsAtReport.analyzeLearnerSessions === 'function' && typeof root.AlloPacketsAtReport.buildSettSnippetHtml === 'function') {
      try {
        var synthSettSessions = Array.isArray(student.typingSessions) && student.typingSessions.length
          ? student.typingSessions.map(function (ts) {
              return {
                learner: code,
                date: ts.date || dateStr,
                wpm: ts.wpm,
                accuracyPct: ts.accuracyPct,
                accommodationsUsed: (Array.isArray(ts.accommodationsUsed) && ts.accommodationsUsed.length) ? ts.accommodationsUsed : accommParts,
              };
            })
          : [{ learner: code, date: dateStr, accommodationsUsed: accommParts }];
        var settAnalysis = root.AlloPacketsAtReport.analyzeLearnerSessions(code, synthSettSessions, {
          studentNeeds: 'Criterion-referenced progress monitoring profile for ' + code,
          environment: className || 'Classroom / independent practice station',
          taskDemand: 'Reading, writing, STEM inquiry, and accessible keyboarding',
        });
        settSectionHtml = '<h2>5. SETT Assistive Technology &amp; Accommodations Profile</h2>\n' + root.AlloPacketsAtReport.buildSettSnippetHtml(settAnalysis);
      } catch (_) { settSectionHtml = ''; }
    }
    if (!settSectionHtml) {
      settSectionHtml = [
        '<h2>5. SETT Assistive Technology &amp; Accommodations Profile</h2>',
        '<table class="kv"><tbody>',
        '<tr><th>S — Student</th><td>' + escH('Learner ' + code + ' (' + stepLabel + ')') + '</td></tr>',
        '<tr><th>E — Environment</th><td>' + escH(className || 'Classroom / independent practice station') + '</td></tr>',
        '<tr><th>T — Task</th><td>Reading, writing, STEM inquiry, and accessible keyboarding</td></tr>',
        '<tr><th>T — Tools Evaluated</th><td>' + escH(settToolsDesc) + '</td></tr>',
        '</tbody></table>',
        '<p class="muted"><strong>PLAAFP Consideration:</strong> Review recorded supports alongside classroom observation and paired unsupported/supported trials during IEP / 504 team meetings.</p>',
      ].join('\n');
    }

    return [
      '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="referrer" content="no-referrer">',
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'; img-src \'none\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'">',
      '<title>IEP / MTSS Reading Progress Brief — ' + escH(code) + '</title>',
      '<style>',
      '@page{size:letter;margin:12mm}',
      '*{box-sizing:border-box}',
      'body{margin:0;padding:12mm;font-family:system-ui,-apple-system,Segoe UI,Arial,sans-serif;font-size:13px;line-height:1.42;color:#0f172a;background:#fff}',
      'h1{margin:0 0 4px;font-size:1.35rem;color:#0f172a}',
      'h2{margin:12px 0 6px;font-size:1.02rem;color:#1e3a8a;border-bottom:1.5px solid #cbd5e1;padding-bottom:3px}',
      '.meta{margin:0 0 10px;color:#475569;font-size:.9rem}',
      'table{width:100%;border-collapse:collapse;margin:6px 0 10px}',
      'th,td{border:1px solid #94a3b8;padding:6px 8px;text-align:left;vertical-align:top}',
      'th{background:#f1f5f9;font-weight:700}',
      '.kv th{width:30%}',
      'ul{margin:4px 0 8px;padding-left:20px}',
      '.muted{color:#475569}',
      '.disc{margin-top:12px;padding:8px 10px;border:1px solid #cbd5e1;border-radius:6px;background:#f8fafc;font-size:.86rem;color:#334155}',
      '.iep-growth-svg{display:block;width:100%;max-width:540px;height:auto;margin:6px 0 10px}',
      '.sigs{margin-top:12px;font-size:.88rem;color:#334155}',
      '@media print{body{padding:0}}',
      '</style></head><body>',
      '<main>',
      '<h1>Individual IEP / MTSS Reading Progress Brief</h1>',
      '<p class="meta">Learner Code: <strong>' + escH(code) + '</strong>' + (className ? (' · Class: ' + escH(className)) : '') + ' · Generated: ' + escH(dateStr) + ' · ' + escH(bandLabel) + '</p>',
      '<h2>1. Current Instructional Profile</h2>',
      '<table class="kv"><tbody>',
      '<tr><th>Current Reading Step</th><td><strong>' + escH(stepLabel) + '</strong></td></tr>',
      '<tr><th>Milestone Steps Gained</th><td>+' + escH(gained) + ' step' + (gained === 1 ? '' : 's') + ' (Step ' + escH(initStep) + ' → Step ' + escH(curStep) + ')</td></tr>',
      '<tr><th>6-Week Growth Velocity</th><td>' + escH(trendSummary) + '</td></tr>',
      '<tr><th>Weekly Active Reading Time</th><td>' + escH(weeklyMin) + ' / ' + escH(goalMin) + ' min (' + escH(usagePct) + '% — ' + escH(usageLbl) + ')</td></tr>',
      '<tr><th>First-Try Accuracy</th><td>' + escH(firstTryText) + '</td></tr>',
      '<tr><th>Oral Reading Fluency (WCPM)</th><td>' + escH(oralText + wcpmTrendSummary) + '</td></tr>',
      accommRowHtml,
      '</tbody></table>',
      '<h2>2. Active 5-Minute Direct Instruction Focus &amp; L1 Transfer Notes</h2>',
      alertsHtml,
      '<h2>3. Six-Week Growth Sparkline &amp; Progress Monitoring Log</h2>',
      sparklineSvgHtml,
      '<table><thead><tr><th>Window</th><th>Active Minutes</th><th>Highest Step</th><th>Oral WCPM</th></tr></thead><tbody>',
      trendRowsHtml,
      '</tbody></table>',
      settSectionHtml,
      '<p class="disc"><strong>Measurement Note:</strong> Criterion-referenced classroom progress monitoring for IEP progress updates and MTSS data-team planning — not a standardized norm, course grade, or formal diagnosis. Contains pseudonymous learner code only; zero third-party network connections.</p>',
      '<p class="sigs">Educator / Specialist: ___________________________ &nbsp;&nbsp; MTSS / IEP Review Date: ______________</p>',
      '</main></body></html>',
    ].join('\n');
  }

  function formatPrincipalHuddleSummary(pkt, paceWeeks) {
    var p = pkt && typeof pkt === 'object' ? pkt : {};
    var sc = p.supportCounts || { on_pace: 0, boost_minutes: 0, targeted_5min_di: 0, specialist_checkin: 0 };
    var oral = p.oralFluencySummary || { loggedCount: 0, avgWcpm: null };
    var dateStr = String(p.generatedAt || new Date().toISOString()).slice(0, 10);
    var paceW = Math.max(1, Math.min(8, Math.round(Number(paceWeeks) || 3)));
    var lines = [
      'MTSS Principal Huddle Summary — ' + cleanSingleLine(p.schoolName || 'Building Summary', 96) + ' (' + dateStr + ')',
      '- Monitored: ' + (p.studentCount || 0) + ' learners (' + (p.coreCount || 0) + ' Core Steps 1-10 · ' + (p.readingStudioCount != null ? p.readingStudioCount : (p.powerUpCount || 0)) + ' PowerUp Steps 11-16)',
      '- Weekly Goal Met: ' + (p.usageMetPct || 0) + '% · Pace Target: 1 step / ' + paceW + ' week' + (paceW === 1 ? '' : 's'),
      '- Support Grouping: On Pace ' + (sc.on_pace || 0) + ' · Boost Minutes ' + (sc.boost_minutes || 0) + ' · 5-Min DI ' + (sc.targeted_5min_di || 0) + ' · Specialist ' + (sc.specialist_checkin || 0),
      '- Oral Fluency (WCPM): ' + (oral.loggedCount || 0) + ' logged' + (oral.avgWcpm != null ? (' · Avg ' + oral.avgWcpm + ' WCPM') : ''),
    ];
    if (Array.isArray(p.crossClassDiGroups) && p.crossClassDiGroups.length) {
      lines.push('- Top 5-Min DI Priority Groups:');
      p.crossClassDiGroups.slice(0, 5).forEach(function (g) {
        var count = g.studentCount || (Array.isArray(g.students) ? g.students.length : 0);
        lines.push('  * Step ' + g.step + ' (' + cleanSingleLine(g.skillName || g.skillCode || '', 60) + '): ' + count + ' learner(s)');
      });
    }
    if (p.l1EquityNote) lines.push('- Multilingual Equity Note: ' + cleanSingleLine(p.l1EquityNote, 200));
    lines.push('- Note: Criterion-referenced instructional monitoring — not a standardized norm or formal diagnosis.');
    return lines.join('\n');
  }

  function buildMtssExecutiveBriefHtml(pkt, stepDistribution, paceWeeks) {
    var p = pkt && typeof pkt === 'object' ? pkt : {};
    var dist = stepDistribution && typeof stepDistribution === 'object' ? stepDistribution : {};
    var sc = p.supportCounts || { on_pace: 0, boost_minutes: 0, targeted_5min_di: 0, specialist_checkin: 0 };
    var oral = p.oralFluencySummary || { loggedCount: 0, avgWcpm: null };
    var dateStr = String(p.generatedAt || new Date().toISOString()).slice(0, 10);
    var paceW = Math.max(1, Math.min(8, Math.round(Number(paceWeeks) || 3)));
    function escH(v) {
      return String(v == null ? '' : v)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }

    var schoolName = cleanSingleLine(p.schoolName || 'Building Summary', 96);
    var maxVal = 1;
    for (var sIdx = 1; sIdx <= 16; sIdx += 1) {
      maxVal = Math.max(maxVal, Number(dist[sIdx] || 0));
    }
    var barParts = [];
    for (var s = 1; s <= 16; s += 1) {
      var val = Math.max(0, Math.round(Number(dist[s] || 0)));
      var h = val > 0 ? Math.max(10, Math.round((val / maxVal) * 86)) : 4;
      var x = 20 + (s - 1) * 46;
      var y = 118 - h;
      var fill = val > 0 ? (s <= 10 ? '#3730a3' : '#059669') : '#e2e8f0';
      barParts.push(
        '<rect x="' + x + '" y="' + y + '" width="32" height="' + h + '" rx="4" fill="' + fill + '" />'
        + '<text x="' + (x + 16) + '" y="' + (y - 5) + '" text-anchor="middle" font-size="10" font-weight="700" fill="#0f172a">' + escH(val) + '</text>'
        + '<text x="' + (x + 16) + '" y="136" text-anchor="middle" font-size="10" font-weight="600" fill="' + (s <= 10 ? '#3730a3' : '#065f46') + '">S' + escH(s) + '</text>'
      );
    }
    var divX = 20 + 10 * 46 - 7;
    var svgAria = 'Building reading step distribution across Core Steps 1 to 10 and PowerUp Steps 11 to 16 for ' + schoolName;
    var stepSvgHtml = [
      '<svg class="mtss-step-svg" viewBox="0 0 776 154" role="img" aria-label="' + escH(svgAria) + '" xmlns="http://www.w3.org/2000/svg">',
      '<title>' + escH(svgAria) + '</title>',
      '<rect x="0" y="0" width="776" height="154" rx="8" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1" />',
      '<line x1="14" y1="118" x2="762" y2="118" stroke="#94a3b8" stroke-width="1.5" />',
      '<line x1="' + divX + '" y1="16" x2="' + divX + '" y2="142" stroke="#059669" stroke-width="1.2" stroke-dasharray="4 3" />',
      '<text x="20" y="16" font-size="10" font-weight="700" fill="#3730a3">Core Pathway (Steps 1–10)</text>',
      '<text x="' + (divX + 8) + '" y="16" font-size="10" font-weight="700" fill="#065f46">PowerUp Pathway (Steps 11–16)</text>',
      barParts.join(''),
      '</svg>',
    ].join('');

    var groups = Array.isArray(p.crossClassDiGroups) ? p.crossClassDiGroups : [];
    var groupsHtml = groups.length
      ? ('<ul>' + groups.map(function (g) {
          var who = (g.students || []).map(function (x) { return escH(x.displayAlias || x.code); }).join(', ');
          var cnt = g.studentCount || (g.students ? g.students.length : 0);
          var l1 = (Array.isArray(g.l1Notes) && g.l1Notes.length) ? ('<br><small>L1 transfer note: ' + escH(g.l1Notes[0]) + '</small>') : '';
          return '<li><strong>Step ' + escH(g.step) + ' — ' + escH(g.skillName || g.skillCode || '') + '</strong> (' + escH(cnt) + ' learner' + (cnt === 1 ? '' : 's') + '): ' + who + l1 + '</li>';
        }).join('\n') + '</ul>')
      : '<p class="muted">No active cross-classroom 5-minute Direct Instruction clusters flagged right now.</p>';

    return [
      '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="referrer" content="no-referrer">',
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'; img-src \'none\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'">',
      '<title>MTSS Literacy Executive Brief — ' + escH(schoolName) + '</title>',
      '<style>',
      '@page{size:letter;margin:11mm}',
      '*{box-sizing:border-box}',
      'body{margin:0;padding:11mm;font-family:system-ui,-apple-system,Segoe UI,Arial,sans-serif;font-size:12.5px;line-height:1.42;color:#0f172a;background:#fff}',
      'h1{margin:0 0 3px;font-size:1.35rem;color:#0f172a}',
      'h2{margin:11px 0 5px;font-size:1.02rem;color:#1e3a8a;border-bottom:1.5px solid #cbd5e1;padding-bottom:3px}',
      '.meta{margin:0 0 9px;color:#475569;font-size:.88rem}',
      '.kpis{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:6px 0 10px}',
      '.kpi{border:1px solid #cbd5e1;border-radius:8px;padding:7px 10px;background:#f8fafc}',
      '.kpi-lbl{font-size:.78rem;font-weight:700;text-transform:uppercase;color:#475569}',
      '.kpi-val{font-size:.98rem;font-weight:700;color:#0f172a;margin-top:2px}',
      '.mtss-step-svg{display:block;width:100%;max-width:740px;height:auto;margin:6px 0 10px}',
      '.equity{border:1.5px solid #0f766e;border-radius:8px;padding:8px 10px;background:#f0fdfa;margin:8px 0}',
      'ul{margin:4px 0 8px;padding-left:20px}',
      '.muted{color:#475569}',
      '.disc{margin-top:10px;padding:7px 10px;border:1px solid #cbd5e1;border-radius:6px;background:#f8fafc;font-size:.84rem;color:#334155}',
      '@media print{body{padding:0}}',
      '</style></head><body>',
      '<main>',
      '<h1>Building MTSS Literacy Executive Brief — ' + escH(schoolName) + '</h1>',
      '<p class="meta">Generated ' + escH(dateStr) + ' · Local Seasonal Pace Target: 1 step every ' + escH(paceW) + ' week' + (paceW === 1 ? '' : 's') + ' · Pseudonymous learner codes only</p>',
      '<div class="kpis">',
      '<div class="kpi"><div class="kpi-lbl">Total Monitored</div><div class="kpi-val">' + escH(p.studentCount || 0) + ' learners (' + escH(p.coreCount || 0) + ' Core · ' + escH(p.readingStudioCount != null ? p.readingStudioCount : (p.powerUpCount || 0)) + ' Steps 11–16)</div></div>',
      '<div class="kpi"><div class="kpi-lbl">Weekly Goal Met</div><div class="kpi-val">' + escH(p.usageMetPct || 0) + '% of building</div></div>',
      '<div class="kpi"><div class="kpi-lbl">Support Grouping</div><div class="kpi-val">On Pace: ' + escH(sc.on_pace || 0) + ' · Boost Minutes: ' + escH(sc.boost_minutes || 0) + ' · 5-Min DI: ' + escH(sc.targeted_5min_di || 0) + ' · Specialist: ' + escH(sc.specialist_checkin || 0) + '</div></div>',
      '<div class="kpi"><div class="kpi-lbl">Oral Fluency (WCPM)</div><div class="kpi-val">' + escH(oral.loggedCount || 0) + ' logged' + (oral.avgWcpm != null ? (' · Avg ' + escH(oral.avgWcpm) + ' WCPM') : '') + '</div></div>',
      '</div>',
      '<h2>1. Building Milestone Distribution (Core Steps 1–10 &amp; PowerUp Steps 11–16)</h2>',
      stepSvgHtml,
      '<h2>2. Cross-Classroom 5-Minute DI Priority Groups</h2>',
      groupsHtml,
      '<div class="equity"><strong>Multilingual Equity Check:</strong> ' + escH(p.l1EquityNote || 'Review multilingual learners\' home-language transfer notes before changing intervention tier.') + '</div>',
      '<p class="disc">' + escH(p.disclaimer || 'Criterion-referenced MTSS data-team brief — informal instructional monitoring, not a standardized norm or formal diagnosis.') + '</p>',
      '</main></body></html>',
    ].join('\n');
  }

  var CLASS_MAILBOX_URL_RE = /^https:\/\/script\.google\.com\/(?:a\/macros\/([A-Za-z0-9.-]+)\/|macros\/)s\/[A-Za-z0-9_-]+\/exec$/;
  var MAILBOX_LITE_HONEST_MSG = 'Mailbox Lite (6-hr cache, E2EE) stays end-to-end encrypted to the packets-class.html tab where the session was opened. Save or download results from packets-class.html, then drop those JSON/CSV files into Section 2 below to inspect them completely offline.';

  function safeJsonParse(raw) {
    try {
      return JSON.parse(String(raw || ''), function (k, v) {
        return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v;
      });
    } catch (_) {
      return null;
    }
  }


  function validateClassMailboxUrl(rawUrl) {
    var u = String(rawUrl || '').trim();
    if (!u || u.length > 1024 || !CLASS_MAILBOX_URL_RE.test(u)) {
      return { ok: false, error: 'Enter a Full Class Mailbox Web App URL ending in /exec (https://script.google.com/macros/s/.../exec).' };
    }
    try {
      if (new URL(u).href !== u) {
        return { ok: false, error: 'Use a clean https://script.google.com/.../exec address.' };
      }
    } catch (_) {
      return { ok: false, error: 'Enter a valid https://script.google.com/.../exec address.' };
    }
    return { ok: true, url: u };
  }

  function diLinkForStep(step, words) {
    var s = Math.max(1, Math.min(16, Number(step) || 1));
    var info = DI_STUDIOS_BY_STEP[s] || DI_STUDIOS_BY_STEP[3];
    var uniq = [];
    (words || []).forEach(function (w) {
      var clean = cleanSingleLine(w, 40);
      if (clean && uniq.indexOf(clean) < 0 && uniq.length < 10) uniq.push(clean);
    });
    if (s > 2 && uniq.length) {
      return { href: info.href + '#words=' + encodeURIComponent(uniq.join(',')), label: info.label };
    }
    return { href: info.href, label: info.label };
  }

  function decorateSessionMeta(sessObj, extra) {
    if (!sessObj || typeof sessObj !== 'object' || Array.isArray(sessObj)) return null;
    var out = Object.assign({}, sessObj);
    if (!out.learner) {
      out.learner = cleanSingleLine(out.learnerName || (extra && extra.studentName) || (out.meta && out.meta.learner) || '', 64) || 'Reader';
    }
    if (!out.classCode && !out.classId && !out.className && extra) {
      var clsHint = cleanSingleLine(extra.classCode || extra.className || extra.classId || '', 64);
      if (clsHint) out.classCode = clsHint;
    }
    return out;
  }

  async function extractSessionsFromText(rawText, fileName, reader, meta) {
    var txt = String(rawText || '');
    if (txt.charCodeAt(0) === 0xFEFF) txt = txt.slice(1);
    var trimmed = txt.trim();
    if (!trimmed) return [];

    if (trimmed.charAt(0) === '{' || trimmed.charAt(0) === '[') {
      var parsed = safeJsonParse(trimmed);
      if (Array.isArray(parsed)) {
        return parsed.map(function (entry) { return decorateSessionMeta(entry, meta); }).filter(function (s) {
          return s && (Array.isArray(s.items) || s.kind === 'alloflow-take-home-result' || s.score);
        });
      }
      if (parsed && typeof parsed === 'object') {
        if (Array.isArray(parsed.sessions) && parsed.sessions.length) {
          return parsed.sessions.map(function (entry) { return decorateSessionMeta(entry, parsed); }).filter(Boolean);
        }
        if (parsed.takeHomeResult && typeof parsed.takeHomeResult === 'object') {
          var wrapped = decorateSessionMeta(parsed.takeHomeResult, {
            studentName: parsed.studentName || parsed.learner,
            classCode: parsed.classCode || parsed.className || (meta && meta.classCode) || '',
          });
          return wrapped ? [wrapped] : [];
        }
        if (parsed.kind === 'alloflow-take-home-result' || Array.isArray(parsed.items)) {
          var direct = decorateSessionMeta(parsed, meta);
          return direct ? [direct] : [];
        }
        if (typeof parsed.csv === 'string' || typeof parsed.text === 'string') {
          var innerTxt = typeof parsed.csv === 'string' ? parsed.csv : parsed.text;
          return extractSessionsFromText(innerTxt, fileName || parsed.name || 'submission.csv', reader, meta);
        }
      }
    }

    if (reader && typeof reader.read === 'function') {
      try {
        var r = await reader.read(txt, { name: fileName || 'submission' });
        if (r && r.ok) {
          if (Array.isArray(r.sessions) && r.sessions.length) {
            return r.sessions.map(function (s) { return decorateSessionMeta(s, meta); }).filter(Boolean);
          }
          if (r.bundle && Array.isArray(r.bundle.sessions) && r.bundle.sessions.length) {
            return r.bundle.sessions.map(function (s) { return decorateSessionMeta(s, meta); }).filter(Boolean);
          }
        }
      } catch (_) {}
    }
    return [];
  }


  function buildSampleSchoolDataset() {
    var classes = [
      { id: 'cls_rm104', school_id: 'sch_east', name: 'Room 104 — Foundational Readers', teacher_id: 't_morales', grade_band: 'Early Elementary' },
      { id: 'cls_rm208', school_id: 'sch_east', name: 'Room 208 — Word Builders', teacher_id: 't_chen', grade_band: 'Upper Elementary' },
      { id: 'cls_ms_int', school_id: 'sch_harbor', name: 'Harbor Reading Lab (Section B)', teacher_id: 't_hassan', grade_band: 'Secondary Bridge' },
    ];
    var classDashboards = {
      cls_rm104: {
        scope: 'class',
        classInfo: classes[0],
        studentCount: 5,
        usageSummary: { met: 3, onTrack: 1, needsMinutes: 1, metPct: 60 },
        skillGroups: [
          {
            id: 'step4:digraph_sh_ch', domain: 'reading', step: 4, skillCode: 'digraph_sh_ch', skillName: 'sh vs ch digraphs',
            students: [{ code: 'RiverFox4', displayAlias: 'RiverFox4' }, { code: 'CedarOwl2', displayAlias: 'CedarOwl2' }],
            words: ['ship', 'chop', 'fish', 'chin'],
            diStudioHref: 'packets-chain-teach.html#words=ship%2Cchop%2Cfish%2Cchin',
            diStudioLabel: 'Digraph Chaining DI Script',
            skillBuilderHref: 'packets-pathway.html#step=4&builder=1',
            weekPlannerHref: buildWeekPlannerHrefForGroup({
              domain: 'reading', step: 4, skillCode: 'digraph_sh_ch', skillName: 'sh vs ch digraphs',
              students: [{ code: 'RiverFox4' }, { code: 'CedarOwl2' }], words: ['ship', 'chop', 'fish', 'chin'],
            }),
          },
        ],
        students: [
          { code: 'RiverFox4', displayAlias: 'RiverFox4', classId: 'cls_rm104', initialStep: 4, currentStep: 4, stepsGained: 0, weeklyMinutes: 48, weeklySeries: [30, 36, 42, 48], weeklyGoalMin: 45, usagePct: 100, usageStatus: 'met', firstTryPct: 74, needsTeacherAlerts: [{ id: 'step4:digraph_sh_ch', step: 4, skillName: 'sh vs ch digraphs' }] },
          { code: 'CedarOwl2', displayAlias: 'CedarOwl2', classId: 'cls_rm104', initialStep: 4, currentStep: 4, stepsGained: 0, weeklyMinutes: 31, weeklyGoalMin: 45, usagePct: 69, usageStatus: 'on_track', firstTryPct: 68, needsTeacherAlerts: [{ id: 'step4:digraph_sh_ch', step: 4, skillName: 'sh vs ch digraphs' }] },
          { code: 'MapleFinch3', displayAlias: 'MapleFinch3', classId: 'cls_rm104', initialStep: 4, currentStep: 5, stepsGained: 1, weeklyMinutes: 52, weeklyGoalMin: 45, usagePct: 100, usageStatus: 'met', firstTryPct: 88, needsTeacherAlerts: [] },
          { code: 'BirchJay7', displayAlias: 'BirchJay7', classId: 'cls_rm104', initialStep: 3, currentStep: 3, stepsGained: 0, weeklyMinutes: 14, weeklyGoalMin: 45, usagePct: 31, usageStatus: 'needs_minutes', firstTryPct: 81, needsTeacherAlerts: [] },
          { code: 'LoonSong2', displayAlias: 'LoonSong2', classId: 'cls_rm104', initialStep: 5, currentStep: 6, stepsGained: 1, weeklyMinutes: 46, weeklyGoalMin: 45, usagePct: 100, usageStatus: 'met', firstTryPct: 92, needsTeacherAlerts: [] },
        ],
      },
      cls_rm208: {
        scope: 'class',
        classInfo: classes[1],
        studentCount: 4,
        usageSummary: { met: 2, onTrack: 2, needsMinutes: 0, metPct: 50 },
        skillGroups: [
          {
            id: 'step9:syllable_cle', domain: 'reading', step: 9, skillCode: 'syllable_cle', skillName: 'Consonant-le syllable split',
            students: [{ code: 'PineHawk5', displayAlias: 'PineHawk5' }, { code: 'BrookWren8', displayAlias: 'BrookWren8' }],
            words: ['candle', 'turtle', 'maple'],
            diStudioHref: 'packets-morphology-teach.html#words=candle%2Cturtle%2Cmaple',
            diStudioLabel: 'Syllable Split DI Script',
            skillBuilderHref: 'packets-pathway.html#step=9&builder=1',
            weekPlannerHref: buildWeekPlannerHrefForGroup({
              domain: 'reading', step: 9, skillCode: 'syllable_cle', skillName: 'Consonant-le syllable split',
              students: [{ code: 'PineHawk5' }, { code: 'BrookWren8' }], words: ['candle', 'turtle', 'maple'],
            }),
          },
        ],
        students: [
          { code: 'PineHawk5', displayAlias: 'PineHawk5', classId: 'cls_rm208', currentStep: 9, weeklyMinutes: 45, weeklyGoalMin: 45, usagePct: 100, usageStatus: 'met', firstTryPct: 72, needsTeacherAlerts: [{ id: 'step9:syllable_cle', step: 9, skillName: 'Consonant-le syllable split' }] },
          { code: 'BrookWren8', displayAlias: 'BrookWren8', classId: 'cls_rm208', currentStep: 9, weeklyMinutes: 35, weeklyGoalMin: 45, usagePct: 78, usageStatus: 'on_track', firstTryPct: 76, needsTeacherAlerts: [{ id: 'step9:syllable_cle', step: 9, skillName: 'Consonant-le syllable split' }] },
          { code: 'SpruceSeal6', displayAlias: 'SpruceSeal6', classId: 'cls_rm208', currentStep: 10, weeklyMinutes: 50, weeklyGoalMin: 45, usagePct: 100, usageStatus: 'met', firstTryPct: 91, needsTeacherAlerts: [] },
          { code: 'AcornDeer1', displayAlias: 'AcornDeer1', classId: 'cls_rm208', currentStep: 7, weeklyMinutes: 28, weeklyGoalMin: 45, usagePct: 62, usageStatus: 'on_track', firstTryPct: 84, needsTeacherAlerts: [] },
        ],
      },
      cls_ms_int: {
        scope: 'class',
        classInfo: classes[2],
        studentCount: 3,
        usageSummary: { met: 2, onTrack: 1, needsMinutes: 0, metPct: 67 },
        skillGroups: [],
        students: [
          { code: 'HarborStar9', displayAlias: 'HarborStar9', classId: 'cls_ms_int', currentStep: 10, secondaryTrack: 'bridge', weeklyMinutes: 49, weeklyGoalMin: 45, usagePct: 100, usageStatus: 'met', firstTryPct: 85, needsTeacherAlerts: [] },
          { code: 'CoveGull3', displayAlias: 'CoveGull3', classId: 'cls_ms_int', currentStep: 10, secondaryTrack: 'builder', weeklyMinutes: 55, weeklyGoalMin: 45, usagePct: 100, usageStatus: 'met', firstTryPct: 89, needsTeacherAlerts: [] },
          { code: 'TideCrab4', displayAlias: 'TideCrab4', classId: 'cls_ms_int', currentStep: 8, weeklyMinutes: 30, weeklyGoalMin: 45, usagePct: 67, usageStatus: 'on_track', firstTryPct: 79, needsTeacherAlerts: [] },
        ],
      },
    };
    var schoolBoard = {
      scope: 'school',
      school: { id: 'sch_east', name: 'Eastside Elementary (Demo)' },
      classCount: 2,
      studentCount: 9,
      usageMetPct: 56,
      activeAlerts: 4,
      stepDistribution: { 1: 0, 2: 0, 3: 1, 4: 2, 5: 1, 6: 1, 7: 1, 8: 0, 9: 2, 10: 1 },
      classes: [
        { id: 'cls_rm104', name: classes[0].name, gradeBand: classes[0].grade_band, studentCount: 5, usageMetPct: 60, activeAlerts: 2 },
        { id: 'cls_rm208', name: classes[1].name, gradeBand: classes[1].grade_band, studentCount: 4, usageMetPct: 50, activeAlerts: 2 },
      ],
    };
    var districtBoard = {
      scope: 'district',
      schoolCount: 2,
      studentCount: 12,
      usageMetPct: 58,
      activeAlerts: 4,
      schools: [
        { id: 'sch_east', name: 'Eastside Elementary (Demo)', classCount: 2, studentCount: 9, usageMetPct: 56, activeAlerts: 4 },
        { id: 'sch_harbor', name: 'Harbor Middle & High (Demo)', classCount: 1, studentCount: 3, usageMetPct: 67, activeAlerts: 0 },
      ],
    };
    return { source: 'demo', classes: classes, classDashboards: classDashboards, schoolBoard: schoolBoard, districtBoard: districtBoard };
  }

  // Keep the same seven-day window as My Progress. A saved pathway log
  // contains cumulative seconds for each day, so take the latest total
  // for a day rather than summing repeated copies of the same log.
  function addPracticeTime(st, session, today) {
    function add(day, ms, cumulative) {
      var iso = String(day || '').slice(0, 10);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(iso) || !Number.isFinite(ms) || ms < 0) return;
      var stamp = Date.parse(iso + 'T00:00:00Z');
      if (!Number.isFinite(stamp) || new Date(stamp).toISOString().slice(0, 10) !== iso) return;
      var age = (today - stamp) / 86400000;
      if (age < 0 || age >= 28) return;
      var idx = 3 - Math.floor(age / 7);
      var duration = Math.min(86400000, ms);
      if (cumulative) {
        var old = st.dailyLog[iso] || 0;
        st.dailyLog[iso] = Math.max(old, duration);
        duration = st.dailyLog[iso] - old;
      }
      st.weeks[idx] = (st.weeks[idx] || 0) + duration;
    }
    if (session._normalizedBackpack) {
      var log = session.weeklyLog;
      if (log && typeof log === 'object') {
        Object.keys(log).forEach(function (day) { add(day, Number(log[day]) * 1000, true); });
      }
      return;
    }
    var ms = session.activeS != null ? Number(session.activeS) * 1000
      : session.activeMs != null ? Number(session.activeMs)
      : session.durationS != null ? Number(session.durationS) * 1000 : Number(session.durationMs);
    var date = session.date || session.finishedLocal || session.startedLocal;
    if (date && !(session.dateFromFile && !session.finishedLocal && !session.startedLocal)) add(date, ms, false);
  }

  function buildLocalDomainBucket(sessions, domain, classId, className, gradeBand) {
    var today = Date.parse(localDateIso() + 'T00:00:00Z');
    var maxStep = domain === 'math' ? 20 : 16;
    var byStudent = Object.create(null);
    var skillMap = Object.create(null);
    var stepDist = {};
    for (var sd = 1; sd <= maxStep; sd += 1) stepDist[sd] = 0;

    function recordAlert(st, code, stepN, rawSkillCode, rawSkillName, word, preferredStudio, rawL1Note) {
      var clampedStep = clampStepForDomain(stepN, domain);
      var skillCode = String(rawSkillCode || 'pattern').replace(/^step[_\s-]?\d+[:_]?/i, '') || 'pattern';
      var skillName = String(rawSkillName || skillCode.replace(/_/g, ' '));
      var l1Note = cleanSingleLine(rawL1Note || '', 200);
      var key = (domain === 'math' ? 'math:' : '') + 'step' + clampedStep + ':' + skillCode;
      var al = {
        id: key, domain: domain, step: clampedStep, skillCode: skillCode, skillName: skillName,
        word: String(word || ''), preferredStudio: String(preferredStudio || ''),
        l1Note: l1Note,
      };
      st.alertMap[key] = al;
      if (!skillMap[key]) {
        skillMap[key] = {
          id: key, domain: domain, step: clampedStep, skillCode: skillCode, skillName: skillName,
          preferredStudio: al.preferredStudio, students: [], words: [], l1Notes: [],
        };
      }
      if (!skillMap[key].students.some(function (x) { return x.code === code; })) {
        skillMap[key].students.push({ code: code, displayAlias: code });
      }
      if (al.word && skillMap[key].words.indexOf(al.word) < 0) skillMap[key].words.push(al.word);
      if (l1Note && skillMap[key].l1Notes.indexOf(l1Note) < 0) skillMap[key].l1Notes.push(l1Note);
    }

    function recordVerifiedOralObservation(st, it, fallbackTs) {
      if (!it || typeof it !== 'object') return;
      var validInt = function (v, min, max) { return Number.isInteger(v) && v >= min && v <= max; };
      var stamp = Date.parse(it.recordedAt || '');
      if (!Number.isFinite(stamp)) stamp = fallbackTs;
      var words = it.words_read;
      var errors = it.oral_errors;
      var use = String(it.oral_use || '');
      var timed = use === 'first' || use === 'reread';
      var rate = use === 'reread' ? it.practice_wcpm : it.wcpm;
      var counted = validInt(words, 1, 2000) && validInt(it.passage_words, words, 2000) && validInt(errors, 0, words)
        && validInt(it.self_corrections, 0, words - errors)
        && it.accuracy_pct === Math.round(100 * (words - errors) / words);
      var confirmed = it.oral_rule === 'oral-reading/2' && it.oral_confirmed === true && Number.isFinite(stamp) && counted;
      var title = cleanSingleLine(it.word || '', 100);
      if (confirmed && timed && it.untimed === false && !(it.supports && it.supports.untimed)
          && (it.oral_timing === 'watch' || it.oral_timing === 'timer') && validInt(it.oral_seconds, 1, 60)
          && validInt(rate, 0, 600) && rate === Math.round(60 * (words - errors) / it.oral_seconds)) {
        if (!st.oralObservations) st.oralObservations = Object.create(null);
        var prev = st.oralObservations[use];
        if (!prev || stamp >= prev.stamp) {
          st.oralObservations[use] = { stamp: stamp, title: title, rate: rate, accuracy: it.accuracy_pct, seconds: it.oral_seconds };
          if (use === 'first') {
            st.latestWcpm = rate;
            st.latestOralAccuracy = it.accuracy_pct;
          }
        }
      } else if (confirmed && (use === 'untimed' || use === 'supported') && it.untimed === true) {
        if (!st.oralObservations) st.oralObservations = Object.create(null);
        var prevU = st.oralObservations[use];
        if (!prevU || stamp >= prevU.stamp) {
          st.oralObservations[use] = { stamp: stamp, title: title, accuracy: it.accuracy_pct };
          if (use === 'untimed') st.latestUntimedAccuracy = it.accuracy_pct;
        }
      }
    }

    (sessions || []).forEach(function (rawS) {
      var s = normalizeDroppedBackpack(rawS) || rawS;
      if (!s || typeof s !== 'object') return;
      var code = String(s.learner || s.learnerCode || (domain === 'math' ? 'MathLearner' : 'Reader')).trim() || (domain === 'math' ? 'MathLearner' : 'Reader');
      if (!byStudent[code]) {
        byStudent[code] = {
          code: code, displayAlias: code, classId: classId, domain: domain, maxStep: maxStep,
          currentStep: 1, weeks: [null, null, null, null], dailyLog: Object.create(null), weeklyGoalMin: Number(s.weeklyGoalMin) || 45,
          itemsTotal: 0, itemsFirstTry: 0, alertMap: Object.create(null),
          latestWcpm: null, latestOralAccuracy: null, latestUntimedAccuracy: null, oralObservations: null,
        };
      }
      var st = byStudent[code];
      if (Number(s.weeklyGoalMin) >= 15) st.weeklyGoalMin = Math.max(15, Math.min(120, Number(s.weeklyGoalMin)));
      addPracticeTime(st, s, today);

      var explicitStep = Number(s.currentStep || s.pathwayStep || (s.packet && s.packet.pathwayStep) || 0);
      if (explicitStep >= 1) st.currentStep = Math.max(st.currentStep, clampStepForDomain(explicitStep, domain));
      var titleAndId = [s.title, s.lessonTitle, s.packetId, s.packet && s.packet.id].filter(Boolean).join(' ');
      var titleM = /step[_\s-]?(\d+)/i.exec(titleAndId);
      if (titleM) st.currentStep = Math.max(st.currentStep, clampStepForDomain(titleM[1], domain));
      if (domain === 'math' && s.hsRti && s.hsRti.activeDomainId && HS_RTI_DOMAIN_STEPS[s.hsRti.activeDomainId]) {
        st.currentStep = Math.max(st.currentStep, HS_RTI_DOMAIN_STEPS[s.hsRti.activeDomainId]);
      }

      var sessionTs = Date.parse(s.finishedAt || s.finishedLocal || s.startedLocal || '') || 0;
      (s.items || []).forEach(function (it) {
        if (!it || typeof it !== 'object') return;
        var act = String(it.activity || '').toLowerCase();
        var rawTag = String(it.target || it.itemId || it.missedSound || it.missed_sound || it.sound || '');
        var sm = /step[_\s-]?(\d+)/i.exec(rawTag) || (domain === 'math' ? /^mp-s(\d+)-/i.exec(String(it.itemId || '')) : null);
        var itemStep = Number(it.step || 0) || (sm ? Number(sm[1]) : 0) || (domain === 'math' && it.domainId && HS_RTI_DOMAIN_STEPS[it.domainId] ? HS_RTI_DOMAIN_STEPS[it.domainId] : 0);
        if (itemStep >= 1) st.currentStep = Math.max(st.currentStep, clampStepForDomain(itemStep, domain));
        if (act === 'pathway_oral_wcpm') {
          recordVerifiedOralObservation(st, it, sessionTs);
          return;
        }
        if (act === 'pathway_cer_write') return;
        st.itemsTotal += 1;
        if (it.correct && (it.firstTry || Number(it.tries || it.attempts || 1) <= 1)) st.itemsFirstTry += 1;
        var tk = String(it.teachKind || it.teach_kind || '').toLowerCase();
        if (act === 'pathway_needs_teacher' || tk === 'needs_teacher' || it.needsTeacher === true) {
          var stepN = itemStep >= 1 ? clampStepForDomain(itemStep, domain) : st.currentStep;
          var skillCode = rawTag.replace(/^step[_\s-]?\d+[:_]?/i, '') || String(it.domainId || it.strand || 'pattern');
          var itemL1 = it.l1_transfer || it.l1Transfer || it.l1Note || it.l1TransferNote || '';
          recordAlert(st, code, stepN, skillCode, skillCode.replace(/_/g, ' '), String(it.word || ''), it.studioHref || '', itemL1);
        }
      });

      var topAlerts = Array.isArray(s.needsTeacherAlerts) ? s.needsTeacherAlerts
        : (Array.isArray(s.needsTeacherQueue) ? s.needsTeacherQueue : []);
      topAlerts.forEach(function (al) {
        if (!al || al.resolved) return;
        var aStep = clampStepForDomain(al.step || (al.domainId && HS_RTI_DOMAIN_STEPS[al.domainId]) || st.currentStep, domain);
        st.currentStep = Math.max(st.currentStep, aStep);
        recordAlert(
          st, code, aStep,
          al.skillCode || al.strand || al.domainId || ('step_' + aStep),
          al.skillName || al.milestoneName || al.domainLabel || '',
          al.word || al.expression || '',
          al.studioHref || '',
          al.l1Note || al.l1TransferNote || al.l1_transfer || ''
        );
      });
    });

    var students = Object.keys(byStudent).sort().map(function (k) {
      var r = byStudent[k];
      var weeks = r.weeks.map(function (ms) { return ms == null ? null : Math.floor(ms / 60000); });
      var mins = weeks[3] || 0;
      var goal = r.weeklyGoalMin || 45;
      var pct = Math.min(100, Math.round((mins / goal) * 100));
      stepDist[r.currentStep] = (stepDist[r.currentStep] || 0) + 1;
      return {
        code: r.code, displayAlias: r.displayAlias, classId: classId, domain: domain, maxStep: maxStep,
        currentStep: r.currentStep, weeklyMinutes: mins, weeklyGoalMin: goal, weeklySeries: weeks,
        usagePct: pct, usageStatus: pct >= 100 ? 'met' : (pct >= 50 ? 'on_track' : 'needs_minutes'),
        firstTryPct: r.itemsTotal ? Math.round((r.itemsFirstTry / r.itemsTotal) * 100) : null,
        latestWcpm: r.latestWcpm, latestOralAccuracy: r.latestOralAccuracy,
        latestUntimedAccuracy: r.latestUntimedAccuracy, oralObservations: r.oralObservations,
        needsTeacherAlerts: Object.keys(r.alertMap).map(function (ak) { return r.alertMap[ak]; }),
      };
    });

    var skillGroups = Object.keys(skillMap).map(function (k) {
      var g = skillMap[k];
      if (domain === 'math') {
        var mathStudio = resolveMathDiStudio(g.step, g.skillCode, g.skillName, g.preferredStudio);
        return {
          id: g.id, domain: 'math', step: g.step, skillCode: g.skillCode, skillName: g.skillName,
          students: g.students, words: g.words,
          diStudioHref: mathStudio.href,
          diStudioLabel: g.step >= 14 ? mathStudio.label + ' · Step ' + g.step : 'Launch 5-min Math DI (' + mathStudio.label + ' · Step ' + g.step + ')',
          skillBuilderHref: 'packets-math-pathway.html#step=' + g.step + '&builder=1',
          oralCheckHref: 'packets-check.html',
          weekPlannerHref: buildWeekPlannerHrefForGroup(g),
        };
      }
      var di = diLinkForStep(g.step, g.words);
      return {
        id: g.id, domain: 'reading', step: g.step, skillCode: g.skillCode, skillName: g.skillName,
        students: g.students, words: g.words, l1Notes: (g.l1Notes || []).slice(),
        diStudioHref: di.href, diStudioLabel: 'Launch 5-min Live DI Script (' + di.label + ' · Step ' + g.step + ')',
        skillBuilderHref: 'packets-pathway.html#step=' + g.step + '&builder=1',
        oralCheckHref: 'packets-literacy-cbm.html',
        weekPlannerHref: buildWeekPlannerHrefForGroup(g),
      };
    }).sort(function (a, b) { return b.students.length - a.students.length || a.step - b.step; });

    var met = students.filter(function (s) { return s.usageStatus === 'met'; }).length;
    var onTrack = students.filter(function (s) { return s.usageStatus === 'on_track'; }).length;
    var needMin = students.filter(function (s) { return s.usageStatus === 'needs_minutes'; }).length;
    var alerts = students.reduce(function (acc, s) { return acc + s.needsTeacherAlerts.length; }, 0);
    var cls = { id: classId, school_id: 'local_school', name: className, grade_band: gradeBand, domain: domain, maxStep: maxStep };
    var metPct = students.length ? Math.round((met / students.length) * 100) : 0;

    return {
      domain: domain,
      maxStep: maxStep,
      cls: cls,
      dashboard: {
        scope: 'class', domain: domain, maxStep: maxStep, classInfo: cls, studentCount: students.length,
        usageSummary: { met: met, onTrack: onTrack, needsMinutes: needMin, metPct: metPct },
        skillGroups: skillGroups, students: students,
      },
      classSummary: { id: classId, name: className, gradeBand: gradeBand, domain: domain, studentCount: students.length, usageMetPct: metPct, activeAlerts: alerts },
      stepDistribution: stepDist,
      met: met,
      alerts: alerts,
      students: students,
      skillGroups: skillGroups,
    };
  }

  function typingResultTime(session) {
    var stamp = Date.parse(session.finishedLocal || session.startedLocal || session.date || '');
    return Number.isFinite(stamp) ? stamp : Number(session.start) || 0;
  }

  function isTypingResult(session) {
    return session.domain === 'typing' || session.activity === 'typing_practice';
  }

  function isStemResult(session) {
    return session.domain === 'stem' || /^stem_/.test(session.activity || '');
  }

  function buildLocalBoardFromSessions(sessions) {
    var readingSessions = [];
    var mathSessions = [];
    var extraByCode = Object.create(null);
    function ensureExtra(code) {
      if (!extraByCode[code]) {
        extraByCode[code] = {
          code: code,
          stemLabs: [],
          stemSeen: Object.create(null),
          typingSessions: [],
          accommodationsUsed: [],
          accommSeen: Object.create(null),
          slowestKeyMap: Object.create(null),
        };
      }
      return extraByCode[code];
    }
    (sessions || []).forEach(function (rawS) {
      if (!rawS || typeof rawS !== 'object') return;
      var s = normalizeDroppedBackpack(rawS) || rawS;
      var learnerCode = String(s.learner || s.learnerCode || '').trim();
      if (isStemResult(s)) {
        if (learnerCode) {
          var exStem = ensureExtra(learnerCode);
          var sm = (s.stemMetrics && typeof s.stemMetrics === 'object') ? s.stemMetrics : {};
          var tid = cleanSingleLine(sm.toolId || String(s.activity || '').replace(/^stem_/, '') || 'stem', 32);
          var tTitle = cleanSingleLine(sm.toolTitle || s.title || tid || 'STEM Lab', 64);
          var cerObj = (sm.cer && typeof sm.cer === 'object') ? sm.cer : ((s.cer && typeof s.cer === 'object') ? s.cer : null);
          var dedupeK = tid.toLowerCase() + '|' + cleanSingleLine((cerObj && cerObj.claim) || sm.summary || '', 80);
          if (!exStem.stemSeen[dedupeK]) {
            exStem.stemSeen[dedupeK] = true;
            exStem.stemLabs.push({
              toolId: tid,
              toolTitle: tTitle,
              milestonesDone: Number(sm.milestonesDone) || 0,
              milestonesTotal: Number(sm.milestonesTotal) || 0,
              summary: cleanSingleLine(sm.summary || '', 120),
              cer: cerObj,
            });
          }
        }
        return;
      }
      if (isTypingResult(s)) {
        if (learnerCode) {
          var exTp = ensureExtra(learnerCode);
          if (!exTp.latestDrill || typingResultTime(s) >= typingResultTime(exTp.latestDrill)) exTp.latestDrill = s;
          var tm = (s.typingMetrics && typeof s.typingMetrics === 'object') ? s.typingMetrics : {};
          var accList = Array.isArray(tm.accommodationsUsed) ? tm.accommodationsUsed : (Array.isArray(s.accommodationsUsed) ? s.accommodationsUsed : []);
          accList.forEach(function (a) {
            var ca = cleanSingleLine(a, 64);
            if (ca && !exTp.accommSeen[ca.toLowerCase()]) {
              exTp.accommSeen[ca.toLowerCase()] = true;
              exTp.accommodationsUsed.push(ca);
            }
          });
          var skList = Array.isArray(tm.slowestKeys) ? tm.slowestKeys : (Array.isArray(s.slowestKeys) ? s.slowestKeys : []);
          skList.forEach(function (sk) {
            var k = (sk && typeof sk === 'object') ? String(sk.key || '') : String(sk || '');
            k = k.trim().toLowerCase().slice(0, 4);
            if (!k) return;
            var ms = (sk && typeof sk === 'object') ? (Number(sk.medianMs || sk.ewmaMs) || 300) : 300;
            if (!exTp.slowestKeyMap[k] || ms > exTp.slowestKeyMap[k]) exTp.slowestKeyMap[k] = ms;
          });
          exTp.typingSessions.push({
            date: s.finishedLocal || s.startedLocal || '',
            wpm: Number(tm.wpm) || 0,
            accuracyPct: Number(tm.accuracyPct) || 0,
            tierLabel: cleanSingleLine(tm.tierLabel || '', 48),
            accommodationsUsed: accList.slice(),
            slowestKeys: skList.slice(),
          });
        }
        return;
      }
      if (detectSessionDomain(s) === 'math') mathSessions.push(s);
      else readingSessions.push(s);
    });

    var hasMath = mathSessions.length > 0;
    var hasExtraOnly = Object.keys(extraByCode).length > 0;
    var typingOnly = sessions.length > 0 && sessions.every(isTypingResult);
    var hasReading = readingSessions.length > 0 || !hasMath || hasExtraOnly;
    var readingBucket = hasReading
      ? buildLocalDomainBucket(
        readingSessions,
        'reading',
        'local_drop',
        typingOnly ? 'My class · Typing' : 'My class · Reading',
        hasMath ? 'Reading (Steps 1–16)' : 'Local'
      )
      : null;
    var mathBucket = hasMath
      ? buildLocalDomainBucket(
        mathSessions,
        'math',
        'local_drop_math',
        'My class · Math',
        'Math (Steps 1–20)'
      )
      : null;

    if (readingBucket && hasExtraOnly) {
      var byCode = Object.create(null);
      readingBucket.students.forEach(function (st) { byCode[st.code] = st; });
      var typingGroupStudents = [];
      var typingKeyScores = Object.create(null);
      Object.keys(extraByCode).sort().forEach(function (code) {
        var ex = extraByCode[code];
        var st = byCode[code];
        if (!st) {
          st = {
            code: code, displayAlias: code, classId: 'local_drop',
            domain: ex.latestDrill && !ex.stemLabs.length ? 'typing' : 'reading', maxStep: 16,
            currentStep: 1, weeklyMinutes: 0, weeklyGoalMin: 45, weeklySeries: [null, null, null, 0],
            usagePct: 0, usageStatus: ex.latestDrill && !ex.stemLabs.length ? 'practice' : 'needs_minutes',
            firstTryPct: null, latestWcpm: null, latestOralAccuracy: null,
            latestUntimedAccuracy: null, oralObservations: [],
            needsTeacherAlerts: [],
          };
          readingBucket.students.push(st);
          byCode[code] = st;
        }
        st.stemLabs = ex.stemLabs.slice();
        st.typingSessions = ex.typingSessions.slice();
        if (ex.latestDrill) {
          var latestMetrics = ex.latestDrill.typingMetrics || {};
          st.typingSummary = {
            sessionsCount: ex.typingSessions.length,
            latestFinished: ex.latestDrill.date || ex.latestDrill.finishedLocal || '',
            latestWpm: latestMetrics.wpm,
            latestComparable: latestMetrics.metricComparable !== false,
            latestAccuracyPct: latestMetrics.accuracyPct
          };
        }
        st.accommodationsUsed = ex.accommodationsUsed.slice();
        var sKeys = Object.keys(ex.slowestKeyMap).sort(function (a, b) { return ex.slowestKeyMap[b] - ex.slowestKeyMap[a]; });
        st.slowestKeys = sKeys.map(function (k) { return { key: k, medianMs: ex.slowestKeyMap[k] }; });
        if (sKeys.length) {
          typingGroupStudents.push({ code: st.code, displayAlias: st.displayAlias || st.code });
          sKeys.slice(0, 4).forEach(function (k) {
            typingKeyScores[k] = (typingKeyScores[k] || 0) + ex.slowestKeyMap[k];
          });
        }
      });
      if (typingGroupStudents.length) {
        var topFocusKeys = Object.keys(typingKeyScores).sort(function (a, b) { return typingKeyScores[b] - typingKeyScores[a]; }).slice(0, 4);
        var upperKeys = topFocusKeys.map(function (k) { return k.toUpperCase(); });
        readingBucket.skillGroups.push({
          id: 'typing_focus_keys',
          domain: 'typing',
          step: 1,
          skillCode: 'typing_slowest_keys',
          skillName: 'Focused Typing Fluency (Slowest Keys)',
          students: typingGroupStudents,
          words: upperKeys,
          diStudioLabel: 'Assign Focused Typing Practice',
          diStudioHref: 'packets-typing.html#focusKeys=' + encodeURIComponent(topFocusKeys.join(',')),
          skillBuilderHref: 'packets-typing.html',
          oralCheckHref: 'packets-typing.html',
        });
      }
      readingBucket.dashboard.studentCount = readingBucket.students.length;
      readingBucket.classSummary.studentCount = readingBucket.students.length;
    }

    var emptyReadingDist = {};
    for (var rd = 1; rd <= 16; rd += 1) emptyReadingDist[rd] = 0;

    var classes = [];
    var classDashboards = {};
    var schoolClasses = [];
    var totalStudents = 0;
    var totalMet = 0;
    var totalAlerts = 0;

    if (readingBucket) {
      classes.push(readingBucket.cls);
      classDashboards[readingBucket.cls.id] = readingBucket.dashboard;
      schoolClasses.push(readingBucket.classSummary);
      totalStudents += readingBucket.students.length;
      totalMet += readingBucket.met;
      totalAlerts += readingBucket.alerts;
    }
    if (mathBucket) {
      classes.push(mathBucket.cls);
      classDashboards[mathBucket.cls.id] = mathBucket.dashboard;
      schoolClasses.push(mathBucket.classSummary);
      totalStudents += mathBucket.students.length;
      totalMet += mathBucket.met;
      totalAlerts += mathBucket.alerts;
    }

    var overallMetPct = totalStudents ? Math.round((totalMet / totalStudents) * 100) : 0;

    return {
      source: 'local',
      localSessions: sessions,
      domains: {
        reading: readingBucket ? { maxStep: 16, students: readingBucket.students, skillGroups: readingBucket.skillGroups, stepDistribution: readingBucket.stepDistribution } : null,
        math: mathBucket ? { maxStep: 20, students: mathBucket.students, skillGroups: mathBucket.skillGroups, stepDistribution: mathBucket.stepDistribution } : null,
      },
      classes: classes,
      classDashboards: classDashboards,
      schoolBoard: {
        scope: 'school', school: { id: 'local_school', name: 'Local Dropped Files' },
        classCount: classes.length, studentCount: totalStudents,
        usageMetPct: overallMetPct, activeAlerts: totalAlerts,
        hasReading: readingSessions.length > 0,
        hasMath: hasMath,
        stepDistribution: readingBucket ? readingBucket.stepDistribution : emptyReadingDist,
        mathStepDistribution: mathBucket ? mathBucket.stepDistribution : null,
        classes: schoolClasses,
      },
      districtBoard: {
        scope: 'district', schoolCount: 1, studentCount: totalStudents,
        usageMetPct: overallMetPct, activeAlerts: totalAlerts,
        schools: [{ id: 'local_school', name: 'Local Dropped Files', classCount: classes.length, studentCount: totalStudents, usageMetPct: overallMetPct, activeAlerts: totalAlerts }],
      },
    };
  }

  function parseCsvLineSimple(line) {
    var cells = [];
    var cur = '';
    var inQ = false;
    for (var i = 0; i < line.length; i += 1) {
      var ch = line.charAt(i);
      if (inQ) {
        if (ch === '"' && line.charAt(i + 1) === '"') { cur += '"'; i += 1; }
        else if (ch === '"') inQ = false;
        else cur += ch;
      } else if (ch === '"') {
        inQ = true;
      } else if (ch === ',') {
        cells.push(cur.trim());
        cur = '';
      } else {
        cur += ch;
      }
    }
    cells.push(cur.trim());
    return cells;
  }

  function cleanSingleLine(value, maxLen) {
    return String(value == null ? '' : value)
      .replace(/[\r\n\t]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, maxLen || 140);
  }

  var DAY1_CODE_HEADERS = {
    code: true, student_code: true, learner_code: true, codename: true, code_name: true,
    alias: true, display_alias: true, pseudonym: true, student_id: true, learner_id: true,
    learner: true, student: true,
  };
  var DAY1_PII_HEADERS = {
    first_name: true, firstname: true, first: true, last_name: true, lastname: true, last: true,
    given_name: true, givenname: true, family_name: true, familyname: true, full_name: true,
    fullname: true, legal_name: true, student_name: true, name: true, email: true, 'e-mail': true,
    dob: true, date_of_birth: true, birth_date: true, birthdate: true, ssn: true, phone: true,
    address: true, parent_email: true, guardian_name: true, guardian_email: true,
  };
  var RESULT_CSV_HEADERS = {
    format: true, packet_id: true, duration_s: true, first_try: true, activity: true,
  };

  function normalizeCsvHeaderKey(raw) {
    return String(raw || '').replace(/^\uFEFF/, '').trim().toLowerCase().replace(/[\s-]+/g, '_');
  }

  function sanitizeDay1Code(raw) {
    var s = String(raw == null ? '' : raw).replace(/^\uFEFF/, '').trim().replace(/^["']+|["']+$/g, '').trim();
    if (!s || s.indexOf('@') >= 0) return '';
    try { s = s.normalize('NFC'); } catch (_) {}
    s = s.replace(/\s+/g, ' ').trim();
    if (!s || s.length > 40) return '';
    var safeOk = false;
    try {
      safeOk = /^[\p{L}\p{M}\p{N} ._-]+$/u.test(s) && /[\p{L}\p{N}]/u.test(s);
    } catch (_) {
      safeOk = /^[A-Za-z0-9 ._-]+$/.test(s) && /[A-Za-z0-9]/.test(s);
    }
    return safeOk ? s : '';
  }

  function normalizeDay1Step(val, maxStep) {
    if (val === 'place' || val === '' || val == null) return 'place';
    var n = Number(val);
    if (Number.isInteger(n) && n >= 1 && n <= maxStep) return n;
    return 'place';
  }

  function parsePacketsClassRosterJson(rawText) {
    var txt = String(rawText || '').replace(/^\uFEFF/, '').trim();
    if (!txt || txt.charAt(0) !== '{') return null;
    var parsed = safeParseJsonObj(txt);
    if (!parsed || typeof parsed !== 'object' || parsed.kind !== 'alloflow-packets-class' || !Array.isArray(parsed.students) || !parsed.students.length) {
      return null;
    }
    var parsedClassName = cleanSingleLine(parsed.name || parsed.className || parsed.title || '', 80);
    var defs = (parsed.defaults && typeof parsed.defaults === 'object') ? parsed.defaults : {};
    var defRead = defs.readingStep !== undefined ? normalizeDay1Step(defs.readingStep, 16) : null;
    var defMath = defs.mathStep !== undefined ? normalizeDay1Step(defs.mathStep, 20) : null;
    var defLang = cleanSingleLine(defs.homeLanguage || defs.language || '', 16).toLowerCase();
    var defUntimed = Boolean(defs.untimedMode || defs.untimed);
    var seen = Object.create(null);
    var entries = [];
    var hasRead = defRead !== null;
    var hasMath = defMath !== null;
    parsed.students.slice(0, 60).forEach(function (stu) {
      if (!stu || typeof stu !== 'object') return;
      var code = sanitizeDay1Code(stu.code);
      if (!code) return;
      var key = code.toLowerCase();
      if (seen[key]) return;
      seen[key] = true;
      var prof = (stu.profile && typeof stu.profile === 'object') ? stu.profile : {};
      var rawR = stu.readingStep !== undefined ? stu.readingStep : (prof.readingStep !== undefined ? prof.readingStep : defRead);
      var rawM = stu.mathStep !== undefined ? stu.mathStep : (prof.mathStep !== undefined ? prof.mathStep : defMath);
      if (rawR !== null && rawR !== undefined) hasRead = true;
      if (rawM !== null && rawM !== undefined) hasMath = true;
      var stLang = cleanSingleLine(stu.homeLanguage || prof.homeLanguage || stu.language || prof.language || defLang || '', 16).toLowerCase();
      var stUntimed = Boolean(stu.untimedMode || stu.untimed || prof.untimedMode || prof.untimed || defUntimed);
      var entry = {
        code: code,
        readingStep: normalizeDay1Step(rawR, 16),
        mathStep: normalizeDay1Step(rawM, 20),
      };
      if (stLang && stLang !== 'en') entry.homeLanguage = stLang;
      if (stUntimed) entry.untimedMode = true;
      entries.push(entry);
    });
    if (!entries.length) return null;
    var inferredDomain = (hasRead && hasMath) ? 'combined' : (hasMath ? 'math' : (hasRead ? 'reading' : ''));
    return {
      ok: true,
      sourceFormat: 'packets_class_json',
      className: parsedClassName,
      entries: entries,
      skippedPiiCols: [],
      skippedInvalidCount: 0,
      inferredDomain: inferredDomain,
    };
  }

  function parseDay1RosterText(rawText, fileName) {
    var txt = String(rawText || '').replace(/^\uFEFF/, '').trim();
    if (!txt) {
      return { ok: false, error: 'Enter at least one student code name (for example: OWL-14, FOX-07, BEAR-22).' };
    }
    if (txt.charAt(0) === '{') {
      var clsParsed = parsePacketsClassRosterJson(txt);
      if (clsParsed) return clsParsed;
      return null;
    }
    var lines = txt.split(/\r?\n/).map(function (l) { return l.trim(); }).filter(Boolean);
    if (!lines.length) {
      return { ok: false, error: 'Enter at least one student code name (for example: OWL-14, FOX-07, BEAR-22).' };
    }
    var firstCells = parseCsvLineSimple(lines[0]);
    var firstKeys = firstCells.map(normalizeCsvHeaderKey);
    var looksLikeResultCsv = firstKeys.some(function (k) { return Object.prototype.hasOwnProperty.call(RESULT_CSV_HEADERS, k); });
    if (looksLikeResultCsv) return null;

    var codeColIdx = -1;
    var piiCols = [];
    for (var hi = 0; hi < firstKeys.length; hi += 1) {
      var hk = firstKeys[hi];
      if (Object.prototype.hasOwnProperty.call(DAY1_CODE_HEADERS, hk) && codeColIdx < 0) codeColIdx = hi;
      else if (Object.prototype.hasOwnProperty.call(DAY1_PII_HEADERS, hk)) piiCols.push(firstCells[hi] || hk);
    }

    if (codeColIdx < 0 && piiCols.length > 0) {
      return {
        ok: false,
        piiRejected: true,
        error: 'This CSV appears to contain legal names or contact details (' + piiCols.slice(0, 3).join(', ') + ') without a student code column. Please use pseudonymous code names only (for example: OWL-14, FOX-07) — never upload legal student names.',
      };
    }

    var rawTokens = [];
    if (codeColIdx >= 0) {
      for (var r = 1; r < lines.length; r += 1) {
        var rowCells = parseCsvLineSimple(lines[r]);
        if (rowCells[codeColIdx] != null) rawTokens.push(rowCells[codeColIdx]);
      }
    } else {
      lines.forEach(function (ln) {
        if (ln.indexOf(',') >= 0 || ln.indexOf(';') >= 0) {
          ln.split(/[,;]+/).forEach(function (tok) { rawTokens.push(tok); });
        } else {
          rawTokens.push(ln);
        }
      });
    }

    var seen = Object.create(null);
    var entries = [];
    var skippedInvalidCount = 0;
    for (var ti = 0; ti < rawTokens.length; ti += 1) {
      var rawTok = String(rawTokens[ti] || '').trim();
      if (!rawTok) continue;
      var clean = sanitizeDay1Code(rawTok);
      if (!clean) {
        skippedInvalidCount += 1;
        continue;
      }
      var lKey = clean.toLowerCase();
      if (seen[lKey]) continue;
      seen[lKey] = true;
      entries.push({ code: clean, readingStep: 'place', mathStep: 'place' });
      if (entries.length >= 60) break;
    }

    if (!entries.length) {
      return {
        ok: false,
        error: 'No valid student code names found. Use short code names with letters, numbers, dashes, or underscores (code names only — never emails or legal names).',
      };
    }
    return {
      ok: true,
      sourceFormat: fileName && /\.csv$/i.test(fileName) ? 'roster_csv' : 'code_list',
      entries: entries,
      skippedPiiCols: piiCols,
      skippedInvalidCount: skippedInvalidCount,
      inferredDomain: '',
    };
  }

  var initialized = false;
  function init() {
    if (initialized) return;
    initialized = true;
    var syncMod = root.AlloDistrictSync;
    var syncClient = syncMod ? syncMod.createSyncClient() : null;
    var reader = root.AlloPacketResults || root.AlloPacketResultsReader;
    var sourceRevision = 0;
    var hubSummary = $('dc-source-summary');
    var hubPrompt = hubSummary && hubSummary.textContent;
    // Keep the code-to-tag key out of both the data objects and their exports.
    var localCohorts = new WeakMap(), mountCohortEditor = null;

    var DC_CVD_KEY = 'alloflow_dc_cvd_v1';
    var state = {
      dataset: null,
      activeTab: 'class',
      activeExecTab: 'triage',
      activeClassId: '',
      liveMode: false,
      rosterQuery: '',
      rosterFilter: 'all',
      rosterSort: 'code',
      cvdPalette: false,
    };

    function ensureSrStatus() {
      var node = $('dc-sr-status');
      if (!node && typeof document !== 'undefined' && document.body) {
        node = document.createElement('div');
        node.id = 'dc-sr-status';
        node.className = 'sr-only';
        node.setAttribute('role', 'status');
        node.setAttribute('aria-live', 'polite');
        node.setAttribute('aria-atomic', 'true');
        document.body.appendChild(node);
      }
      return node;
    }

    function announce(msg) {
      var text = msg == null ? '' : String(msg);
      var sr = ensureSrStatus();
      if (sr) sr.textContent = text;
    }

    function prefersReducedMotion() {
      try {
        return !!(typeof window !== 'undefined' && typeof window.matchMedia === 'function'
          && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
      } catch (_) {
        return false;
      }
    }

    function scrollIntoViewRespectingMotion(node, opts) {
      if (!node || typeof node.scrollIntoView !== 'function') return;
      var behavior = prefersReducedMotion() ? 'auto' : ((opts && opts.behavior) || 'smooth');
      var block = (opts && opts.block) || 'nearest';
      try {
        node.scrollIntoView({ behavior: behavior, block: block });
      } catch (_) {
        try { node.scrollIntoView(); } catch (__) {}
      }
    }

    function isEditableTarget(target) {
      if (!target) return false;
      var tag = target.tagName;
      return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || !!target.isContentEditable;
    }

    function readDcCvdPref() {
      try {
        var ls = root && root.localStorage;
        return !!(ls && typeof ls.getItem === 'function' && ls.getItem(DC_CVD_KEY) === '1');
      } catch (_) {
        return false;
      }
    }

    function writeDcCvdPref(on) {
      try {
        var ls = root && root.localStorage;
        if (!ls) return;
        if (on && typeof ls.setItem === 'function') ls.setItem(DC_CVD_KEY, '1');
        else if (!on && typeof ls.removeItem === 'function') ls.removeItem(DC_CVD_KEY);
      } catch (_) {}
    }

    function applyCvdPalette(on) {
      state.cvdPalette = !!on;
      if (typeof document !== 'undefined' && document.documentElement) {
        if (state.cvdPalette) document.documentElement.setAttribute('data-cvd-palette', 'okabe-ito');
        else document.documentElement.removeAttribute('data-cvd-palette');
      }
      var btn = $('dc-cvd-toggle');
      if (btn) {
        btn.setAttribute('aria-pressed', state.cvdPalette ? 'true' : 'false');
        btn.textContent = state.cvdPalette ? 'Colorblind palette: On' : 'Colorblind palette';
      }
      if (state.dataset) {
        renderSchoolPanel(state.dataset.schoolBoard);
      }
    }

    function toggleCvdPalette() {
      applyCvdPalette(!state.cvdPalette);
      writeDcCvdPref(state.cvdPalette);
      announce(state.cvdPalette ? 'Okabe-Ito colorblind palette turned on.' : 'Okabe-Ito colorblind palette turned off.');
    }

    function mountCvdPaletteToggle() {
      if ($('dc-cvd-toggle') || typeof document === 'undefined') return $('dc-cvd-toggle');
      var host = document.querySelector('.dc-quick-bar') || document.querySelector('.dc-filter-row') || $('dc-exec-tabs');
      if (!host) return null;
      var btn = el('button', 'dc-btn', state.cvdPalette ? 'Colorblind palette: On' : 'Colorblind palette');
      btn.type = 'button';
      btn.id = 'dc-cvd-toggle';
      btn.setAttribute('data-cvd-toggle', '1');
      btn.setAttribute('aria-pressed', state.cvdPalette ? 'true' : 'false');
      btn.addEventListener('click', toggleCvdPalette);
      host.appendChild(btn);
      applyCvdPalette(state.cvdPalette);
      return btn;
    }

    // Printed cards and individual evidence belong to the view that opened them.
    var printRevision = 0;
    function clearPrintPreview() {
      printRevision++;
      var sheet = $('dc-badges-sheet');
      if (sheet) {
        sheet.hidden = true;
        sheet.removeAttribute('data-mtss-packet');
        clear(sheet);
      }
      return printRevision;
    }

    var views = ['class', 'school', 'district', 'growth'];
    var execViews = ['triage', 'milestones', 'rollup'];
    var legacyToExec = { class: 'triage', school: 'milestones', district: 'rollup', growth: 'rollup' };
    var execToLegacy = { triage: 'class', milestones: 'school', rollup: 'district' };

    function syncExecTabVisuals(execName) {
      state.activeExecTab = execName;
      if (state.dataset) renderKpis();
      execViews.forEach(function (ev) {
        var eBtn = $('dc-exec-tab-' + ev);
        var ePanel = $('dc-exec-panel-' + ev);
        if (eBtn) {
          eBtn.setAttribute('aria-selected', ev === execName ? 'true' : 'false');
          eBtn.tabIndex = ev === execName ? 0 : -1;
        }
        if (ePanel) ePanel.classList.toggle('dc-tab-hidden', ev !== execName);
      });
    }

    function setTab(tabName) {
      if (tabName !== state.activeTab) clearPrintPreview();
      state.activeTab = tabName;
      views.forEach(function (t) {
        var btn = $('dc-tab-' + t);
        var panel = $('dc-panel-' + t);
        if (btn) {
          btn.setAttribute('aria-selected', t === tabName ? 'true' : 'false');
          btn.tabIndex = t === tabName ? 0 : -1;
        }
        if (panel) panel.hidden = t !== tabName;
      });
      syncExecTabVisuals(legacyToExec[tabName] || 'triage');
      var pulseBar = $('dc-pulse-bar');
      if (pulseBar && state.dataset) {
        pulseBar.hidden = tabName !== 'class';
      }
      var activeBtn = $('dc-tab-' + tabName);
      if (activeBtn) announce('Switched view to ' + activeBtn.textContent + '.');
    }

    function setExecTab(execName, opts) {
      var target = execViews.indexOf(execName) >= 0 ? execName : 'triage';
      if (target !== state.activeExecTab) clearPrintPreview();
      syncExecTabVisuals(target);
      var legacyPrimary = execToLegacy[target] || 'class';
      state.activeTab = legacyPrimary;
      views.forEach(function (t) {
        var btn = $('dc-tab-' + t);
        var panel = $('dc-panel-' + t);
        if (btn) {
          btn.setAttribute('aria-selected', t === legacyPrimary ? 'true' : 'false');
          btn.tabIndex = t === legacyPrimary ? 0 : -1;
        }
        if (panel) {
          if (target === 'rollup') panel.hidden = !(t === 'district' || t === 'growth');
          else panel.hidden = t !== legacyPrimary;
        }
      });
      var pulseBar = $('dc-pulse-bar');
      if (pulseBar && state.dataset) {
        pulseBar.hidden = target !== 'triage';
      }
      if (opts && opts.focusTab && $('dc-exec-tab-' + target)) {
        $('dc-exec-tab-' + target).focus();
      } else if (opts && opts.focusId && $(opts.focusId)) {
        var fEl = $(opts.focusId);
        if (typeof fEl.focus === 'function') {
          try { fEl.focus(); } catch (_) {}
        }
      }
      if (!opts || !opts.silent) {
        var execBtn = $('dc-exec-tab-' + target);
        if (execBtn) announce('Switched section to ' + execBtn.textContent + '.');
      }
      return target;
    }

    function applyExecHash(rawHash) {
      var hash = String(rawHash != null ? rawHash : (typeof window !== 'undefined' && window.location ? window.location.hash : '') || '').trim().toLowerCase();
      if (!hash || hash === '#') return null;
      var token = hash.replace(/^#/, '').split('&')[0].replace(/^(?:tab|view|section)=/, '');
      if (token === 'triage' || token === 'class' || token === 'di') {
        return setExecTab('triage');
      }
      if (token === 'milestones' || token === 'school' || token === 'reading' || token === 'math') {
        return setExecTab('milestones');
      }
      if (token === 'rollup' || token === 'district' || token === 'oneroster') {
        return setExecTab('rollup');
      }
      if (token === 'pilot' || token === 'growth' || token === 'essa') {
        return setExecTab('rollup', { focusId: 'dc-panel-growth' });
      }
      return null;
    }

    function setInlineActionStatus(btnOrId, msg) {
      var btn = typeof btnOrId === 'string' ? $(btnOrId) : btnOrId;
      var id = typeof btnOrId === 'string' ? btnOrId : (btn && btn.id ? btn.id : '');
      var slot = id ? document.querySelector('[data-inline-status-for="' + id + '"]') : null;
      if (!slot && btn && btn.nextElementSibling && btn.nextElementSibling.classList && btn.nextElementSibling.classList.contains('inline-action-status')) {
        slot = btn.nextElementSibling;
      }
      if (!slot && btn && btn.parentNode) {
        slot = el('span', 'inline-action-status', '');
        slot.setAttribute('role', 'status');
        slot.setAttribute('aria-live', 'polite');
        if (id) slot.setAttribute('data-inline-status-for', id);
        btn.parentNode.insertBefore(slot, btn.nextSibling);
      }
      if (slot) slot.textContent = String(msg || '');
      return slot;
    }

    function svgEl(tag, attrs, text) {
      var ns = 'http://www.w3.org/2000/svg';
      var node = document.createElementNS(ns, tag);
      if (attrs) {
        Object.keys(attrs).forEach(function (k) { node.setAttribute(k, String(attrs[k])); });
      }
      if (text != null) node.textContent = String(text);
      return node;
    }

    function renderStepBarChart(host, dist, opts) {
      if (!host || typeof document.createElementNS !== 'function') return;
      clear(host);
      var maxSteps = (opts && opts.maxSteps) || 16;
      var cvdOn = !!state.cvdPalette;
      var coreColor = cvdOn ? '#0072B2' : ((opts && opts.coreColor) || '#3730a3');
      var upperColor = cvdOn ? (maxSteps > 16 ? '#CC79A7' : '#009E73') : ((opts && opts.upperColor) || '#059669');
      var upperLabelColor = cvdOn ? '#0f172a' : ((opts && opts.upperLabelColor) || '#065f46');
      var ariaLabel = (opts && opts.ariaLabel) || ('Students across Steps 1 to ' + maxSteps);
      var colStep = maxSteps > 16 ? 40 : 48;
      var barW = maxSteps > 16 ? 28 : 34;
      var vbW = 36 + maxSteps * colStep;
      var maxVal = 1;
      for (var i = 1; i <= maxSteps; i += 1) {
        maxVal = Math.max(maxVal, Number((dist && dist[i]) || 0));
      }
      var stepSummaryParts = [];
      for (var sumS = 1; sumS <= maxSteps; sumS += 1) {
        var sumVal = Number((dist && dist[sumS]) || 0);
        if (sumVal > 0) stepSummaryParts.push('Step ' + sumS + ': ' + sumVal);
      }
      var stepDesc = ariaLabel + (stepSummaryParts.length ? ('. ' + stepSummaryParts.join(', ') + '.') : '. No learners recorded yet.');
      var svg = svgEl('svg', { viewBox: '0 0 ' + vbW + ' 154', class: 'dc-svg-chart', role: 'img', 'aria-label': stepDesc, 'data-cvd-palette': cvdOn ? 'okabe-ito' : 'default' });
      svg.appendChild(svgEl('title', {}, ariaLabel));
      svg.appendChild(svgEl('desc', {}, stepDesc));
      svg.appendChild(svgEl('line', { x1: 14, y1: 118, x2: vbW - 14, y2: 118, stroke: '#cbd5e1', 'stroke-width': 2 }));
      for (var s = 1; s <= maxSteps; s += 1) {
        var val = Number((dist && dist[s]) || 0);
        var h = val > 0 ? Math.max(12, Math.round((val / maxVal) * 86)) : 5;
        var x = 18 + (s - 1) * colStep;
        var y = 118 - h;
        var barFill = val > 0 ? (s <= 10 ? coreColor : upperColor) : '#e2e8f0';
        var barAttrs = { x: x, y: y, width: barW, height: h, rx: 5, fill: barFill, 'data-cvd-cue': s <= 10 ? 'core' : 'upper' };
        if (val > 0 && s > 10) {
          barAttrs.stroke = '#0f172a';
          barAttrs['stroke-width'] = '1.5';
          barAttrs['stroke-dasharray'] = '4 2';
        }
        svg.appendChild(svgEl('rect', barAttrs));
        svg.appendChild(svgEl('text', { x: x + (barW / 2), y: y - 5, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 'bold', fill: '#0f172a' }, String(val)));
        svg.appendChild(svgEl('text', { x: x + (barW / 2), y: 138, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': '600', fill: s <= 10 ? '#475569' : upperLabelColor }, 'S' + s));
      }
      host.appendChild(svg);
    }

    function buildQrSvg(text) {
      var qrApi = root && root.AlloPacketQrCrypto;
      if (!qrApi || typeof qrApi.qrMatrix !== 'function' || typeof document.createElementNS !== 'function') return null;
      try {
        var m = qrApi.qrMatrix(String(text || ''));
        if (!m || !m.size || !m.modules) return null;
        var pad = 4;
        var full = m.size + pad * 2;
        var svg = svgEl('svg', { viewBox: '0 0 ' + full + ' ' + full, class: 'dc-qr-svg', role: 'img', 'aria-label': 'Scannable student launch QR code' });
        svg.appendChild(svgEl('title', {}, 'Scannable student launch QR code'));
        svg.appendChild(svgEl('rect', { x: 0, y: 0, width: full, height: full, fill: '#ffffff' }));
        var dParts = [];
        for (var r = 0; r < m.size; r += 1) {
          for (var c = 0; c < m.size; c += 1) {
            if (m.modules[r * m.size + c]) {
              dParts.push('M' + (c + pad) + ' ' + (r + pad) + 'h1v1h-1z');
            }
          }
        }
        svg.appendChild(svgEl('path', { d: dParts.join(''), fill: '#0f172a' }));
        return svg;
      } catch (_) {
        return null;
      }
    }

    function buildSparklineSvg(series, goalMin) {
      var vals = series.slice(-6).map(function (v) { return v == null || !Number.isFinite(Number(v)) ? null : Math.max(0, Number(v)); });
      var maxV = Math.max.apply(Math, [Number(goalMin) || 45, 10].concat(vals));
      var cvdOn = !!state.cvdPalette;
      var sparkSummary = 'Weekly practice minutes in order, oldest to newest. ' + vals.map(function (v) { return v == null ? 'No record' : v + ' minutes'; }).join(', ');
      var svg = svgEl('svg', { viewBox: '0 0 260 95', class: 'dc-svg-chart', role: 'img', 'aria-label': sparkSummary });
      svg.appendChild(svgEl('title', {}, 'Weekly active minutes sparkline'));
      svg.appendChild(svgEl('desc', {}, sparkSummary));
      var goalY = 72 - Math.round(((Number(goalMin) || 45) / maxV) * 56);
      svg.appendChild(svgEl('line', { x1: 12, y1: goalY, x2: 248, y2: goalY, stroke: cvdOn ? '#D55E00' : '#b45309', 'stroke-dasharray': '4 3', 'stroke-width': 1.5 }));
      var labels = ['5w ago', '4w ago', '3w ago', '2w ago', 'Last wk', 'This wk'].slice(-vals.length);
      vals.forEach(function (v, idx) {
        var h = Math.round((v / maxV) * 56);
        var x = (idx + 0.5) * (260 / vals.length) - 16;
        var y = 72 - h;
        var metGoal = v >= (Number(goalMin) || 45);
        var fill = cvdOn ? (metGoal ? '#009E73' : '#0072B2') : (metGoal ? '#15803d' : '#0f766e');
        var attrs = { x: x, y: y, width: 32, height: Math.max(3, h), rx: 4, fill: fill, 'data-cvd-cue': metGoal ? 'met' : 'below-goal' };
        if (!metGoal) {
          attrs.stroke = '#0f172a';
          attrs['stroke-width'] = '1.2';
          attrs['stroke-dasharray'] = '3 2';
        }
        if (v > 0) svg.appendChild(svgEl('rect', attrs));
        svg.appendChild(svgEl('text', { x: x + 16, y: y - 4, 'text-anchor': 'middle', 'font-size': 10, fill: '#0f172a' }, v == null ? '—' : v + 'm'));
        svg.appendChild(svgEl('text', { x: x + 16, y: 88, 'text-anchor': 'middle', 'font-size': 10, fill: '#475569' }, labels[idx]));
      });
      return svg;
    }

    function describeOverrideAction(ov) {
      if (!ov || !ov.action) return 'Teacher override';
      var pl = (ov.payload && typeof ov.payload === 'object') ? ov.payload : {};
      if (ov.action === 'set_step') return 'Set Pathway Step → Step ' + (pl.step || '?');
      if (ov.action === 'set_weekly_goal') return 'Set Weekly Goal → ' + (pl.weeklyGoalMin || '?') + ' min';
      if (ov.action === 'mark_retaught') return 'Retaught & cleared: ' + (pl.alertId || 'skill flag');
      if (ov.action === 'set_accommodations') {
        var bits = [pl.untimedMode ? 'Untimed Mode' : 'Standard Timing'];
        if (pl.homeLanguage) bits.push('L1: ' + String(pl.homeLanguage).toUpperCase());
        return 'IEP Accommodations (' + bits.join(', ') + ')';
      }
      return String(ov.action);
    }

    function renderOverrideStatusList(box, overridesList) {
      if (!box) return;
      clear(box);
      box.appendChild(el('strong', '', 'Teacher Overrides & Chromebook Sync Status'));
      var items = Array.isArray(overridesList) ? overridesList.slice(0, 10) : [];
      if (!items.length) {
        box.appendChild(el('p', 'hint', 'No teacher overrides queued for this learner yet.'));
        return;
      }
      var ul = el('ul', 'dc-override-status-list');
      items.forEach(function (ov) {
        var li = el('li');
        li.appendChild(document.createTextNode(describeOverrideAction(ov) + ' '));
        var isApplied = Boolean((ov && ov.appliedAt) || (ov && ov.status === 'applied'));
        var dateTag = (ov && ov.appliedAt) ? (' · ' + String(ov.appliedAt).slice(0, 10)) : '';
        var pill = el('span', isApplied ? 'dc-badge dc-badge-met' : 'dc-badge dc-badge-need', isApplied ? ('Applied on Chromebook' + dateTag) : 'Waiting for Chromebook sync');
        pill.setAttribute('data-override-status', isApplied ? 'applied' : 'pending');
        li.appendChild(pill);
        ul.appendChild(li);
      });
      box.appendChild(ul);
    }

    async function applyTeacherOverrideAction(studentCode, overrideObj) {
      var optimisticRec = {
        action: overrideObj && overrideObj.action ? String(overrideObj.action) : '',
        payload: overrideObj || {},
        createdAt: new Date().toISOString(),
        appliedAt: '',
        status: 'pending',
      };
      if (state.dataset && state.dataset.classDashboards && state.dataset.classDashboards[state.activeClassId]) {
        (state.dataset.classDashboards[state.activeClassId].students || []).forEach(function (st) {
          if (st.code !== studentCode) return;
          if (!Array.isArray(st.recentOverrides)) st.recentOverrides = [];
          st.recentOverrides.unshift(optimisticRec);
          st.recentOverrides = st.recentOverrides.slice(0, 10);
        });
      }
      var liveOvBox = $('dc-drawer-overrides');
      if (liveOvBox && $('dc-student-drawer') && $('dc-student-drawer').getAttribute('data-drawer-student') === studentCode) {
        var curCls = state.dataset && state.dataset.classDashboards ? state.dataset.classDashboards[state.activeClassId] : null;
        var curSt = curCls && (curCls.students || []).find(function (x) { return x.code === studentCode; });
        if (curSt) renderOverrideStatusList(liveOvBox, curSt.recentOverrides);
      }

      if (state.liveMode && syncClient && syncClient.isConfigured()) {
        await syncClient.applyOverride(studentCode, overrideObj);
        await connectLiveHub();
        return;
      }
      // Local / demo mode immediate update so educators can test full workflow offline
      if (!state.dataset) return;
      var cls = state.dataset.classDashboards[state.activeClassId];
      if (!cls) return;
      (cls.students || []).forEach(function (st) {
        if (st.code !== studentCode) return;
        if (overrideObj.action === 'set_step') {
          var prevStep = st.currentStep;
          var nextStep = clampStepForDomain(overrideObj.step || st.currentStep, st.domain || cls.domain || 'reading');
          st.currentStep = nextStep;
          var distMap = (st.domain === 'math' || cls.domain === 'math')
            ? (state.dataset.schoolBoard && state.dataset.schoolBoard.mathStepDistribution)
            : (state.dataset.schoolBoard && state.dataset.schoolBoard.stepDistribution);
          if (distMap && prevStep !== nextStep) {
            distMap[prevStep] = Math.max(0, Number(distMap[prevStep] || 0) - 1);
            distMap[nextStep] = Number(distMap[nextStep] || 0) + 1;
          }
        }
        if (overrideObj.action === 'set_weekly_goal') {
          st.weeklyGoalMin = Math.max(15, Math.min(120, Math.round(Number(overrideObj.weeklyGoalMin) || st.weeklyGoalMin || 45)));
          st.usagePct = Math.min(100, Math.round((st.weeklyMinutes / st.weeklyGoalMin) * 100));
          st.usageStatus = st.usagePct >= 100 ? 'met' : (st.usagePct >= 50 ? 'on_track' : 'needs_minutes');
        }
        if (overrideObj.action === 'mark_retaught') {
          st.needsTeacherAlerts = (st.needsTeacherAlerts || []).filter(function (a) { return a.id !== overrideObj.alertId; });
        }
        if (overrideObj.action === 'set_accommodations') {
          st.untimedMode = Boolean(overrideObj.untimedMode);
          if (overrideObj.homeLanguage) st.homeLanguage = String(overrideObj.homeLanguage).trim().toLowerCase();
        }
      });
      if (overrideObj.action === 'mark_retaught') {
        cls.skillGroups = (cls.skillGroups || []).filter(function (g) { return g.id !== overrideObj.alertId; });
      }
      renderDataset(state.dataset);
    }

    function closeStudentDrawer() {
      var drawer = $('dc-student-drawer');
      if (!drawer || drawer.hidden) return false;
      var code = drawer.getAttribute('data-drawer-student');
      drawer.hidden = true;
      document.querySelectorAll('#dc-student-tbody tr.is-active-row').forEach(function (row) {
        row.classList.remove('is-active-row');
      });
      var trigger = Array.from(document.querySelectorAll('[data-inspect-student]')).find(function (button) {
        return button.getAttribute('data-inspect-student') === code;
      });
      (trigger || $('dc-roster-search')).focus();
      announce('Closed student details.');
      return true;
    }

    async function openStudentDrawer(st) {
      var host = $('dc-student-drawer');
      if (!host || !st) return;
      clear(host);
      host.hidden = false;
      host.setAttribute('data-drawer-student', st.code);
      host.setAttribute('data-class', state.activeClassId);
      var heading = el('h2', '', 'Progress for ' + (st.displayAlias || st.code));
      heading.tabIndex = -1;
      host.appendChild(heading);
      var closeBtn = el('button', 'dc-btn', 'Back to class');
      closeBtn.type = 'button';
      closeBtn.id = 'dc-close-student';
      closeBtn.addEventListener('click', closeStudentDrawer);
      host.appendChild(closeBtn);
      if (typeof heading.focus === 'function') {
        try { heading.focus({ preventScroll: true }); } catch (_) {}
      }

      var detail = null;
      var openedDataset = state.dataset;
      if (state.liveMode && syncClient && syncClient.isConfigured()) {
        try {
          var resp = await syncClient.getStudentDetail(st.code);
          if (resp && resp.detail) detail = resp.detail;
        } catch (_) {}
      }
      if (host.hidden || heading.parentNode !== host || openedDataset !== state.dataset) return;
      if (st.domain === 'typing') {
        var summary = (detail && detail.student && detail.student.typingSummary) || st.typingSummary || {};
        var total = Number(summary.sessionsCount) || 0;
        var latest = summary.latestFinished ? [String(summary.latestFinished).slice(0, 10)] : [];
        if (Number.isFinite(summary.latestAccuracyPct)) latest.push(summary.latestAccuracyPct + '% accuracy');
        if (summary.latestComparable === false) latest.push('Practice only');
        else if (Number.isFinite(summary.latestWpm)) latest.push(summary.latestWpm + ' WPM');
        host.appendChild(el('h3', '', 'Typing practice'));
        host.appendChild(el('p', '', total + (total === 1 ? ' drill' : ' drills') + ' completed'));
        if (latest.length) host.appendChild(el('p', '', 'Latest drill · ' + latest.join(' · ')));
        var practice = el('a', 'dc-btn dc-btn-primary', 'Open typing practice');
        practice.href = buildStudentLaunchUrl(st);
        host.appendChild(practice);
        announce('Opened typing details for ' + (st.displayAlias || st.code) + '.');
        scrollIntoViewRespectingMotion(host, { block: 'nearest' });
        return;
      }
      if (root.AlloPlaafp && openedDataset) {
        var group = openedDataset.classDashboards[state.activeClassId];
        root.AlloPlaafp.mount(host, {
          reader: reader, sample: openedDataset.source === 'demo', headingLevel: 3,
          district: openedDataset.source === 'local' ? null : st, detail: detail,
          ordinal: group && group.students ? group.students.indexOf(st) + 1 : 1,
          sessions: (openedDataset.localSessions || []).filter(function (s) {
            var codeMatch = String(s.learner || s.learnerCode || 'Reader').trim() === st.code;
            if (!codeMatch) return false;
            if (!st.domain) return true;
            return detectSessionDomain(s) === st.domain;
          })
        });
      }

      if (mountCohortEditor && openedDataset.source === 'local') mountCohortEditor(host, st.code);
      var drill = detail && detail.latestTyping;
      if (drill && Number.isInteger(drill.accuracyPct) && Number.isInteger(drill.durationSec)) {
        host.appendChild(el('p', 'hint', 'Latest typing drill · ' + drill.durationSec + ' seconds · ' +
          drill.accuracyPct + '% accuracy' + (Number.isInteger(drill.wpm) ? ' · ' + drill.wpm + ' WPM' : '') +
          '. This drill is separate from reading goals.'));
      }

      function getPaceWeeks() {
        var inp = $('dc-pace-weeks');
        var v = inp ? Math.round(Number(inp.value) || 3) : 3;
        return Math.max(1, Math.min(8, v));
      }

      function computeTrendSlope(points) {
        var dated = [];
        for (var i = 0; i < points.length; i += 1) {
          if (points[i] != null && Number.isFinite(Number(points[i]))) {
            dated.push({ x: i, y: Number(points[i]) });
          }
        }
        if (dated.length < 3) return { ready: false, count: dated.length, slopePerWeek: null, label: 'Need 3+ dated points before showing slope.' };
        var n = dated.length;
        var sumX = 0, sumY = 0, sumXY = 0, sumXX = 0;
        for (var j = 0; j < n; j += 1) {
          sumX += dated[j].x;
          sumY += dated[j].y;
          sumXY += dated[j].x * dated[j].y;
          sumXX += dated[j].x * dated[j].x;
        }
        var denom = (n * sumXX) - (sumX * sumX);
        var slope = denom ? ((n * sumXY) - (sumX * sumY)) / denom : 0;
        var label = slope > 0.2 ? 'Accelerating' : (slope >= -0.05 ? 'Steady progress' : 'Flat / review support');
        return { ready: true, count: n, slopePerWeek: Number(slope.toFixed(2)), label: label, first: dated[0], last: dated[n - 1] };
      }

      function buildTrendSvg(points, opts) {
        var ns = 'http://www.w3.org/2000/svg';
        var w = 320, h = 110, padL = 28, padR = 12, padT = 12, padB = 22;
        var wkNames = ['W-5', 'W-4', 'W-3', 'W-2', 'W-1', 'Now'];
        var ptSummary = points.map(function (v, idx) {
          return (v != null && Number.isFinite(Number(v))) ? ((wkNames[idx] || ('W' + idx)) + ': ' + Number(v)) : null;
        }).filter(Boolean);
        var trendAlt = opts.title + (ptSummary.length ? ('. Data points: ' + ptSummary.join(', ') + '.') : '. No dated points yet.');
        var svg = document.createElementNS(ns, 'svg');
        svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
        svg.setAttribute('class', 'dc-trend-svg');
        svg.setAttribute('role', 'img');
        svg.setAttribute('aria-label', trendAlt);
        var titleEl = document.createElementNS(ns, 'title');
        titleEl.textContent = opts.title;
        svg.appendChild(titleEl);
        var descEl = document.createElementNS(ns, 'desc');
        descEl.textContent = trendAlt;
        svg.appendChild(descEl);

        var vals = [];
        points.forEach(function (v) { if (v != null && Number.isFinite(Number(v))) vals.push(Number(v)); });
        var targetLine = null;
        if (opts.targetSlopePerWeek && vals.length) {
          var firstIdx = points.findIndex(function (v) { return v != null && Number.isFinite(Number(v)); });
          var startY = Number(points[firstIdx]);
          var endY = startY + (opts.targetSlopePerWeek * (points.length - 1 - firstIdx));
          targetLine = { x1: firstIdx, y1: startY, x2: points.length - 1, y2: endY };
          vals.push(endY);
        }
        var minV = vals.length ? Math.floor(Math.min.apply(null, vals)) : 0;
        var maxV = vals.length ? Math.ceil(Math.max.apply(null, vals)) : 10;
        if (maxV <= minV) maxV = minV + 2;

        function px(idx) {
          return padL + (idx / Math.max(1, points.length - 1)) * (w - padL - padR);
        }
        function py(val) {
          return padT + (1 - ((val - minV) / (maxV - minV))) * (h - padT - padB);
        }
        function make(tag, attrs) {
          var n = document.createElementNS(ns, tag);
          Object.keys(attrs).forEach(function (k) { n.setAttribute(k, String(attrs[k])); });
          svg.appendChild(n);
          return n;
        }
        make('line', { x1: padL, y1: h - padB, x2: w - padR, y2: h - padB, stroke: '#cbd5e1', 'stroke-width': 1 });
        make('line', { x1: padL, y1: padT, x2: padL, y2: h - padB, stroke: '#cbd5e1', 'stroke-width': 1 });
        var lblMin = make('text', { x: 4, y: h - padB + 4, fill: '#475569', 'font-size': 9 }); lblMin.textContent = String(minV);
        var lblMax = make('text', { x: 4, y: padT + 4, fill: '#475569', 'font-size': 9 }); lblMax.textContent = String(maxV);
        ['W-5', 'W-4', 'W-3', 'W-2', 'W-1', 'Now'].forEach(function (wk, idx) {
          var t = make('text', { x: px(idx) - 8, y: h - 6, fill: '#475569', 'font-size': 8.5 });
          t.textContent = wk;
        });
        if (targetLine) {
          make('line', {
            x1: px(targetLine.x1), y1: py(targetLine.y1),
            x2: px(targetLine.x2), y2: py(targetLine.y2),
            stroke: state.cvdPalette ? '#D55E00' : '#b45309', 'stroke-width': 1.5, 'stroke-dasharray': '4 3',
          });
        }
        var strokeCol = state.cvdPalette ? (opts.cvdColor || '#0072B2') : (opts.color || '#0f766e');
        var dParts = [];
        points.forEach(function (v, idx) {
          if (v == null || !Number.isFinite(Number(v))) return;
          dParts.push((dParts.length ? 'L' : 'M') + px(idx).toFixed(1) + ',' + py(Number(v)).toFixed(1));
        });
        if (dParts.length >= 2) {
          make('path', { d: dParts.join(' '), fill: 'none', stroke: strokeCol, 'stroke-width': 2.5, 'stroke-linejoin': 'round' });
        }
        points.forEach(function (v, idx) {
          if (v == null || !Number.isFinite(Number(v))) return;
          make('circle', { cx: px(idx).toFixed(1), cy: py(Number(v)).toFixed(1), r: 3.5, fill: strokeCol });
        });
        return svg;
      }

      var series = (detail && (detail.sixWeekMinutes || detail.weeklySeries)) || st.weeklySeries;
      if (!Array.isArray(series) || !series.length) series = [st.weeklyMinutes];
      var paceWeeks = getPaceWeeks();
      var stepSeries = (detail && Array.isArray(detail.sixWeekSteps)) ? detail.sixWeekSteps : [null, null, null, null, null, st.currentStep];
      var readProfile = (detail && detail.student) || st;
      var observations = readProfile.oralObservations;
      var wcpmSeries = observations && Array.isArray((detail && detail.sixWeekWcpm) || readProfile.sixWeekWcpm)
        ? ((detail && detail.sixWeekWcpm) || readProfile.sixWeekWcpm) : [null, null, null, null, null, null];
      var grid = el('div', 'dc-drawer-grid');

      var isMath = st.domain === 'math';
      var maxStep = isMath ? 20 : 16;
      var chartBox = el('div');
      chartBox.appendChild(el('strong', '', (isMath ? 'Math' : 'Reading') + ' practice · ' + st.weeklyGoalMin + ' min weekly goal'));
      if (series.length < 2 || !series.slice(0, -1).some(function (v) { return v != null; })) {
        chartBox.appendChild(el('p', 'hint', st.weeklyMinutes + ' minutes recorded in the last 7 days. No earlier weekly totals are available.'));
      } else if (typeof document.createElementNS === 'function') {
        chartBox.appendChild(buildSparklineSvg(series, st.weeklyGoalMin));
        chartBox.appendChild(el('p', 'hint', 'A dash means there is no record for that week.'));
      }
      grid.appendChild(chartBox);

      var ovBox = el('div');
      ovBox.appendChild(el('strong', '', 'Teacher Overrides (Applies to Student Device)'));
      var stepRow = el('div', 'dc-actions');
      var stepSel = el('select');
      stepSel.setAttribute('aria-label', isMath ? 'Set Guided Math Pathway step' : 'Set Pathway step');
      for (var stp = 1; stp <= maxStep; stp += 1) {
        var optLbl = isMath
          ? (stp >= 11 ? ('Math Step ' + stp + ' (Secondary / HS RTI)') : ('Math Step ' + stp))
          : (stp >= 11 ? ('Step ' + stp + ' (Reading Studio)') : ('Step ' + stp));
        var o = el('option', '', optLbl);
        o.value = String(stp);
        if (stp === Number(st.currentStep)) o.selected = true;
        stepSel.appendChild(o);
      }
      var stepBtn = el('button', 'dc-btn dc-btn-primary', 'Update Step');
      stepBtn.type = 'button';
      stepBtn.addEventListener('click', function () {
        applyTeacherOverrideAction(st.code, { action: 'set_step', step: Number(stepSel.value) });
        host.hidden = true;
      });
      stepRow.appendChild(stepSel);
      stepRow.appendChild(stepBtn);
      ovBox.appendChild(stepRow);

      var goalRow = el('div', 'dc-actions');
      var goalLbl = el('label', 'hint', 'Weekly goal (min):');
      goalLbl.setAttribute('for', 'dc-override-goal-input');
      var goalInp = el('input', 'dc-input');
      goalInp.type = 'number';
      goalInp.id = 'dc-override-goal-input';
      goalInp.min = '15';
      goalInp.max = '120';
      goalInp.step = '5';
      goalInp.value = String(Math.max(15, Math.min(120, Math.round(Number(st.weeklyGoalMin) || 45))));
      goalInp.setAttribute('aria-label', 'Set weekly minutes goal (15 to 120 minutes)');
      var goalBtn = el('button', 'dc-btn', 'Update Weekly Goal');
      goalBtn.type = 'button';
      goalBtn.id = 'dc-override-goal-btn';
      goalBtn.addEventListener('click', function () {
        var clamped = Math.max(15, Math.min(120, Math.round(Number(goalInp.value) || 45)));
        goalInp.value = String(clamped);
        applyTeacherOverrideAction(st.code, { action: 'set_weekly_goal', weeklyGoalMin: clamped });
      });
      goalRow.appendChild(goalLbl);
      goalRow.appendChild(goalInp);
      goalRow.appendChild(goalBtn);
      ovBox.appendChild(goalRow);

      var accommRow = el('div', 'dc-actions');
      var untimedLbl = el('label', 'dc-inline-check');
      var untimedCb = el('input');
      untimedCb.type = 'checkbox';
      untimedCb.id = 'dc-override-untimed';
      untimedCb.checked = Boolean(st.untimedMode);
      untimedLbl.appendChild(untimedCb);
      untimedLbl.appendChild(el('span', '', 'Untimed Mode (IEP)'));
      accommRow.appendChild(untimedLbl);

      var langLbl = el('label', 'hint', 'Home Language:');
      langLbl.setAttribute('for', 'dc-override-home-lang');
      var langSel = el('select', 'dc-input');
      langSel.id = 'dc-override-home-lang';
      langSel.setAttribute('aria-label', 'Home Language for L1 Transfer');
      var currentHomeLang = normalizeCaregiverLang(st.homeLanguage || 'en');
      getCaregiverLanguages().forEach(function (code) {
        var meta = CAREGIVER_LANG_META[code] || CAREGIVER_LANG_META.en;
        var lo = el('option', '', (meta.label || code) + ' (' + code + ')');
        lo.value = code;
        if (currentHomeLang === code) lo.selected = true;
        langSel.appendChild(lo);
      });
      accommRow.appendChild(langLbl);
      accommRow.appendChild(langSel);

      var accommBtn = el('button', 'dc-btn', 'Save IEP Accommodations');
      accommBtn.type = 'button';
      accommBtn.id = 'dc-override-accomm-btn';
      accommBtn.addEventListener('click', function () {
        applyTeacherOverrideAction(st.code, {
          action: 'set_accommodations',
          untimedMode: Boolean(untimedCb.checked),
          homeLanguage: String(langSel.value || 'en'),
        });
      });
      accommRow.appendChild(accommBtn);
      ovBox.appendChild(accommRow);

      var initialOverrides = (detail && Array.isArray(detail.recentOverrides))
        ? detail.recentOverrides.slice()
        : ((detail && Array.isArray(detail.pendingOverrides))
          ? detail.pendingOverrides.map(function (ov) { return Object.assign({ appliedAt: '', status: 'pending' }, ov); })
          : (Array.isArray(st.recentOverrides) ? st.recentOverrides.slice() : []));
      st.recentOverrides = initialOverrides;
      var ovStatusBox = el('div', 'dc-override-status-box');
      ovStatusBox.id = 'dc-drawer-overrides';
      renderOverrideStatusList(ovStatusBox, initialOverrides);
      ovBox.appendChild(ovStatusBox);

      if (state.liveMode && syncClient && syncClient.isConfigured() && typeof syncClient.revokeStudentSyncTokens === 'function') {
        var revRow = el('div', 'dc-actions');
        var revBtn = el('button', 'dc-btn', 'Revoke QR Sync Tokens');
        revBtn.type = 'button';
        revBtn.id = 'dc-revoke-sync-tokens';
        revBtn.addEventListener('click', async function () {
          try {
            var revRes = await syncClient.revokeStudentSyncTokens(st.code);
            var nRev = (revRes && typeof revRes.revokedCount === 'number') ? revRes.revokedCount : null;
            var msg = nRev != null
              ? ('Revoked ' + nRev + ' QR sync token' + (nRev === 1 ? '' : 's') + ' for ' + st.code + '.')
              : ('Revoked QR sync tokens for ' + st.code + '.');
            if ($('dc-connect-status')) $('dc-connect-status').textContent = msg;
            announce(msg);
            revBtn.textContent = nRev != null ? ('Revoked (' + nRev + ')') : 'Revoked';
          } catch (err) {
            if ($('dc-connect-status')) {
              $('dc-connect-status').textContent = 'Could not revoke QR sync tokens: ' + ((err && err.message) || 'request failed.');
            }
          }
        });
        revRow.appendChild(revBtn);
        ovBox.appendChild(revRow);
      }
      grid.appendChild(ovBox);
      host.appendChild(grid);
      var trendWrap = el('div', 'dc-trend-wrap');
      var stepStats = computeTrendSlope(stepSeries);
      var stepCard = el('div', 'dc-trend-card');
      stepCard.setAttribute('data-trend-kind', 'steps');
      stepCard.appendChild(el('strong', '', '6-Week Step Velocity (Target: 1 step / ' + paceWeeks + ' wk)'));
      if (typeof document.createElementNS === 'function') {
        stepCard.appendChild(buildTrendSvg(stepSeries, { title: '6-week step velocity with criterion-referenced pace target', color: '#0f766e', targetSlopePerWeek: 1 / paceWeeks }));
      }
      stepCard.appendChild(el('p', 'hint', stepStats.count + ' dated point(s) · ' + (stepStats.ready ? (stepStats.label + ' (' + (stepStats.slopePerWeek >= 0 ? '+' : '') + stepStats.slopePerWeek + ' steps/wk)') : stepStats.label)));
      trendWrap.appendChild(stepCard);

      var wcpmStats = computeTrendSlope(wcpmSeries);
      var wcpmCard = el('div', 'dc-trend-card');
      wcpmCard.setAttribute('data-trend-kind', 'wcpm');
      wcpmCard.appendChild(el('strong', '', '6-Week Oral Fluency (WCPM)'));
      if (typeof document.createElementNS === 'function') {
        wcpmCard.appendChild(buildTrendSvg(wcpmSeries, { title: '6-week oral WCPM trend', color: '#1d4ed8', cvdColor: '#009E73' }));
      }
      wcpmCard.appendChild(el('p', 'hint', 'Only timed first readings enter this chart. Each point is the last observation that week. Passage difficulty can vary.'));
      wcpmCard.appendChild(el('p', 'hint', wcpmStats.count + ' dated point(s) · ' + (wcpmStats.ready
        ? 'Observed change ' + (wcpmStats.slopePerWeek >= 0 ? '+' : '') + wcpmStats.slopePerWeek + ' WCPM/wk' : wcpmStats.label)));
      if (observations) {
        var labels = { first: 'Timed first reading', untimed: 'Untimed', supported: 'With help', reread: 'Reread for practice', earlier: 'Earlier record, timing unverified' };
        Object.keys(labels).forEach(function (key) {
          var r = observations[key];
          if (!r) return;
          var line = [labels[key]];
          if (r.title) line.push(r.title);
          if (Number.isFinite(r.stamp)) line.push(new Date(r.stamp).toLocaleDateString());
          if (r.rate != null) line.push(r.rate + ' WCPM in ' + r.seconds + 's');
          if (r.accuracy != null) line.push(r.accuracy + '% accuracy');
          if (r.reported != null) line.push('reported rate ' + r.reported + ' excluded');
          wcpmCard.appendChild(el('p', 'hint', line.join(' · ')));
        });
        if (observations.first && observations.first.rate === 0) {
          wcpmCard.appendChild(el('p', '', 'Zero words correct. Check the markings and reading conditions with the teacher.'));
        }
      } else if (readProfile.latestWcpm != null) {
        wcpmCard.appendChild(el('p', 'hint', 'Earlier reported rate ' + readProfile.latestWcpm + '. Verify the timing and update the school hub for a measured trend.'));
      }
      trendWrap.appendChild(wcpmCard);
      host.appendChild(trendWrap);

      var actions = el('div', 'dc-actions');
      var selectedNoteLang = normalizeCaregiverLang($('dc-note-lang') && $('dc-note-lang').value);
      var pathwayPage = isMath ? 'packets-math-pathway.html' : 'packets-pathway.html';
      var pwA = el('a', 'dc-btn dc-btn-primary', (isMath ? 'Launch Guided Math Pathway (Step ' : 'Launch Student Pathway (Step ') + st.currentStep + ')');
      pwA.href = pathwayPage + '#step=' + st.currentStep + '&student=' + encodeURIComponent(st.code);
      actions.appendChild(pwA);
      if (isMath) {
        var mathSbA = el('a', 'dc-btn', 'Print 1-Page Math Skill Builder');
        mathSbA.href = 'packets-math-pathway.html#step=' + st.currentStep + '&builder=1';
        actions.appendChild(mathSbA);
        var mathDiInfo = resolveMathDiStudio(st.currentStep, '', '', '');
        var mathDiA = el('a', 'dc-btn', mathDiInfo.label);
        mathDiA.href = mathDiInfo.href;
        actions.appendChild(mathDiA);
        var mathCertA = el('a', 'dc-btn', 'Print Milestone Certificate');
        mathCertA.href = 'packets-math-pathway.html#print=cert&step=' + st.currentStep + '&student=' + encodeURIComponent(st.code);
        actions.appendChild(mathCertA);
        var mathFamA = el('a', 'dc-btn', 'Print Bilingual Family Note');
        mathFamA.href = 'packets-math-pathway.html#print=family&lang=' + encodeURIComponent(selectedNoteLang) + '&step=' + st.currentStep + '&student=' + encodeURIComponent(st.code);
        actions.appendChild(mathFamA);
      } else {
        var certA = el('a', 'dc-btn', 'Print Milestone Certificate');
        certA.href = 'packets-pathway.html#step=' + st.currentStep + '&student=' + encodeURIComponent(st.code) + '&print=cert';
        actions.appendChild(certA);
        var famA = el('a', 'dc-btn', 'Print Bilingual Family Note');
        famA.href = 'packets-pathway.html#step=' + st.currentStep + '&student=' + encodeURIComponent(st.code) + '&print=family' + (selectedNoteLang !== 'en' ? ('&lang=' + encodeURIComponent(selectedNoteLang)) : '');
        actions.appendChild(famA);
      }
      var certDlBtn = el('button', 'dc-btn', isMath ? 'Download Milestone Certificate (.html)' : 'Download Reading Certificate (.html)');
      certDlBtn.type = 'button';
      certDlBtn.id = 'dc-detail-certificate';
      certDlBtn.addEventListener('click', function () {
        var lang = normalizeCaregiverLang($('dc-note-lang') && $('dc-note-lang').value);
        var activeCls = state.dataset && state.dataset.classDashboards ? state.dataset.classDashboards[state.activeClassId] : null;
        var html = buildMilestoneCertificatesDocument([st], {
          lang: lang,
          className: (activeCls && activeCls.classInfo && activeCls.classInfo.name) || '',
        });
        announce(downloadBlob('reading-certificate-' + String(st.code || 'learner').replace(/[^a-z0-9_-]/gi, '-') + '-' + lang + '.html', html, 'text/html;charset=utf-8')
          ? 'Downloaded milestone certificate for ' + (st.displayAlias || st.code) + '.'
          : 'The certificate could not be saved. Check your download settings.');
      });
      actions.appendChild(certDlBtn);
      var careBtn = el('button', 'dc-btn', 'Download 1-Page Caregiver Summary (.html)');
      careBtn.type = 'button';
      careBtn.id = 'dc-detail-family-note';
      careBtn.addEventListener('click', function () {
        var lang = normalizeCaregiverLang($('dc-note-lang') && $('dc-note-lang').value);
        var signedSlope = (stepStats.slopePerWeek >= 0 ? '+' : '') + stepStats.slopePerWeek;
        var trendI18n = {
          es: { ready: 'Crecimiento en 6 semanas: ' + signedSlope + ' pasos/semana.', building: 'Construyendo tendencia de 6 semanas a medida que se acumulan las sesiones.' },
          fr: { ready: 'Progression sur 6 semaines : ' + signedSlope + ' étapes/semaine.', building: 'Tendance sur 6 semaines en cours de construction au fil des séances.' },
          zh: { ready: '6周进展：每周 ' + signedSlope + ' 阶。', building: '随着每周练习增加，正在生成 6 周趋势。' },
          ar: { ready: 'التقدم خلال 6 أسابيع: ' + signedSlope + ' خطوة/أسبوع.', building: 'يتم بناء اتجاه التقدم خلال 6 أسابيع مع تراكم الجلسات الأسبوعية.' },
          vi: { ready: 'Tiến độ 6 tuần: ' + signedSlope + ' bước/tuần.', building: 'Đang hình thành xu hướng 6 tuần khi các buổi học được tích lũy.' },
          pt: { ready: 'Progresso em 6 semanas: ' + signedSlope + ' etapas/semana.', building: 'Construindo a tendência de 6 semanas conforme as sessões semanais acumulam.' },
        };
        var locTrend = trendI18n[lang];
        var trendLine = stepStats.ready
          ? (locTrend ? locTrend.ready : ('6-week ' + (isMath ? 'math' : 'reading') + ' growth: ' + stepStats.label + ' (' + signedSlope + ' steps/week).'))
          : (locTrend ? locTrend.building : 'Building a 6-week trend line as weekly sessions accumulate.');
        var html = buildCaregiverNotesDocument([st], { lang: lang, trendByCode: Object.fromEntries([[st.code, trendLine]]) });
        downloadBlob('caregiver-note-' + String(st.code || 'learner').replace(/[^a-z0-9_-]/gi, '-') + '-' + lang + '.html', html, 'text/html;charset=utf-8');
      });
      actions.appendChild(careBtn);
      var iepBtn = el('button', 'dc-btn', '1-Page IEP / MTSS Progress Brief (.html)');
      iepBtn.type = 'button';
      iepBtn.id = 'dc-detail-iep-brief';
      iepBtn.addEventListener('click', function () {
        var activeCls = state.dataset && state.dataset.classDashboards ? state.dataset.classDashboards[state.activeClassId] : null;
        var html = buildStudentIepBriefHtml(st, {
          className: (activeCls && activeCls.classInfo && activeCls.classInfo.name) || '',
          skillGroups: (activeCls && activeCls.skillGroups) || [],
          paceWeeks: paceWeeks,
          stepStats: stepStats,
          wcpmStats: wcpmStats,
          sixWeekMinutes: series,
          sixWeekSteps: stepSeries,
          sixWeekWcpm: wcpmSeries,
        });
        announce(downloadBlob('iep-mtss-brief-' + String(st.code || 'learner').replace(/[^a-z0-9_-]/gi, '-') + '.html', html, 'text/html;charset=utf-8')
          ? 'Prepared 1-page IEP/MTSS progress brief for ' + (st.displayAlias || st.code) + '.'
          : 'The brief could not be saved. Check your download settings.');
      });
      actions.appendChild(iepBtn);
      if (root.AlloPacketClassReports) {
        var briefBtn = el('button', 'dc-btn', 'Download MTSS / IEP progress brief');
        briefBtn.type = 'button';
        briefBtn.id = 'dc-detail-brief';
        briefBtn.addEventListener('click', function () {
          announce(downloadBlob('individual-progress-brief.html', learnerBrief(st), 'text/html;charset=utf-8')
            ? 'Prepared one learner progress brief.' : 'The report could not be saved. Check your download settings.');
        });
        actions.appendChild(briefBtn);
      }
      var stemLabsList = Array.isArray(st.stemLabs) ? st.stemLabs.slice(0, 12) : [];
      if (stemLabsList.length) {
        var stemBox = el('div', 'dc-drawer-writing');
        stemBox.setAttribute('data-dc-stem-labs', 'true');
        stemBox.appendChild(el('strong', '', 'Standalone STEM Labs & CER Evidence (' + stemLabsList.length + ')'));
        stemLabsList.forEach(function (lab) {
          if (!lab || typeof lab !== 'object') return;
          var card = el('div', 'dc-writing-sample-item');
          card.setAttribute('data-dc-stem-lab-id', cleanSingleLine(lab.toolId || 'stem', 32));
          var metaParts = [cleanSingleLine(lab.toolTitle || lab.toolId || 'STEM Lab', 64)];
          if (lab.milestonesTotal > 0) {
            metaParts.push((Number(lab.milestonesDone) || 0) + '/' + Number(lab.milestonesTotal) + ' milestones');
          }
          if (lab.summary) metaParts.push(cleanSingleLine(lab.summary, 120));
          card.appendChild(el('p', 'dc-writing-sample-meta', metaParts.join(' · ')));
          if (lab.cer && typeof lab.cer === 'object') {
            var cerClaim = cleanSingleLine(lab.cer.claim || '', 300);
            var cerEvidence = cleanSingleLine(lab.cer.evidence || '', 400);
            var cerReasoning = cleanSingleLine(lab.cer.reasoning || '', 400);
            if (cerClaim) card.appendChild(el('p', 'dc-writing-sample-text', 'Claim: ' + cerClaim));
            if (cerEvidence) card.appendChild(el('p', 'dc-writing-sample-text', 'Evidence: ' + cerEvidence));
            if (cerReasoning) card.appendChild(el('p', 'dc-writing-sample-text', 'Reasoning: ' + cerReasoning));
          }
          stemBox.appendChild(card);
        });
        host.appendChild(stemBox);
      }
      var oralA = el('a', 'dc-btn', isMath ? 'Math Quick Check' : '1-Min Oral Reading Check');
      oralA.href = isMath ? 'packets-check.html' : 'packets-literacy-cbm.html';
      actions.appendChild(oralA);
      host.appendChild(actions);
      document.querySelectorAll('#dc-student-tbody tr').forEach(function (r) {
        r.classList.toggle('is-active-row', r.getAttribute('data-student-row') === st.code);
      });
      announce('Opened student details for ' + (st.displayAlias || st.code) + '.');
      scrollIntoViewRespectingMotion(host, { block: 'nearest' });
    }

    function renderKpis() {
      var host = $('dc-kpi-row');
      if (!host) return;
      clear(host);
      var ds = state.dataset, kpis;
      var group = ds.classDashboards[state.activeClassId];
      if ($('dc-groups-link')) $('dc-groups-link').hidden = state.activeExecTab !== 'triage' ||
        !(group && group.skillGroups && group.skillGroups.length);
      if (state.activeExecTab === 'triage') {
        if (!group) return;
        var summary = group.usageSummary || {};
        // Use the same updated statuses as the roster after a teacher edits a goal.
        var roster = group.students || [];
        var count = function (status, fallback) {
          return String(roster.length === group.studentCount
            ? roster.filter(function (student) { return student.domain !== 'typing' && student.usageStatus === status; }).length
            : fallback || 0);
        };
        kpis = [
          ['Students in this class', String(group.studentCount || 0)],
          ['Met weekly goal', count('met', summary.met)],
          ['On track', count('on_track', summary.onTrack)],
          ['Need more minutes', count('needs_minutes', summary.needsMinutes)],
        ];
      } else {
        // A local upload splits one class by subject, never by school.
        var local = ds.source === 'local';
        var district = !local && state.activeExecTab === 'rollup';
        var board = district ? ds.districtBoard : ds.schoolBoard;
        if (!board) return;
        kpis = [
          [local ? 'Student records by subject' : district ? 'Students in district' : 'Students in school', String(board.studentCount || 0)],
          [local ? 'Subjects' : district ? 'Schools' : 'Classes', String((district ? board.schoolCount : board.classCount) || 0)],
          ['Met weekly goal', String(board.usageMetPct || 0) + '%'],
          ['Teaching alerts', String(board.activeAlerts || 0)],
        ];
      }
      kpis.forEach(function (pair) {
        var box = el('div', 'dc-kpi');
        box.appendChild(el('div', 'dc-kpi-label', pair[0]));
        box.appendChild(el('div', 'dc-kpi-val', pair[1]));
        host.appendChild(box);
      });
    }

    function renderParaSubGroupScript(g, classLabel) {
      var host = $('dc-badges-sheet');
      if (!host || !g) return;
      clearPrintPreview();
      var isMathGroup = g.domain === 'math';
      host.hidden = false;
      host.setAttribute('data-para-script', g.id || 'group');
      host.appendChild(el('h2', '', '1-Page Para/Sub Small-Group Script — ' + (isMathGroup ? 'Math ' : 'Reading ') + 'Step ' + g.step + ': ' + (g.skillName || g.skillCode || 'Targeted Skill')));
      host.appendChild(el('p', 'hint', (classLabel || 'Class') + ' · Generated ' + localDateIso() + ' · Pseudonymous code names only · 5-minute clipboard script (zero AI).'));

      var focusList = Array.isArray(g.words) && g.words.length
        ? g.words.join(', ')
        : (isMathGroup ? ('Step ' + g.step + ' visual math examples (' + (g.skillName || 'core strategy') + ')') : ('Step ' + g.step + ' focus words (' + (g.skillName || 'target pattern') + ')'));
      var cueBox = el('div', 'dc-card');
      cueBox.appendChild(el('strong', '', 'Target Focus: ' + focusList));
      var ol = el('ol');
      if (isMathGroup) {
        ol.appendChild(el('li', '', 'Model (1 min — My turn): Show one worked example step-by-step on blocks, number line, fraction bar, or balance scale and state the key rule aloud.'));
        ol.appendChild(el('li', '', 'Lead (2 min — Together): Guide the group through 2 examples together; if a learner hesitates, immediately model the exact step and retry together calmly.'));
        ol.appendChild(el('li', '', 'Test (2 min — Your turn): Give each learner 1 quick independent try on the focus skill and check Got it or Not yet below.'));
      } else {
        ol.appendChild(el('li', '', 'Model (1 min — My turn): Point under each sound or word part in the first focus word, blend smoothly, and read the whole word aloud.'));
        ol.appendChild(el('li', '', 'Lead (2 min — Together): Blend and read 2 focus words together; if a learner misses a sound or chunk, point to the part, model it once, and repeat together.'));
        ol.appendChild(el('li', '', 'Test (2 min — Your turn): Give each learner 1 quick independent read/spell turn from the focus list and check Got it or Not yet below.'));
      }
      cueBox.appendChild(ol);
      if (Array.isArray(g.l1Notes) && g.l1Notes.length) {
        cueBox.appendChild(el('p', 'dc-l1-pill', 'L1 Transfer Cue: ' + g.l1Notes[0] + ' (start with 2-min contrastive listening).'));
      }
      host.appendChild(cueBox);

      var wrap = el('div', 'dc-table-wrap');
      wrap.tabIndex = 0;
      wrap.setAttribute('role', 'region');
      wrap.setAttribute('aria-label', 'Small-group clipboard checklist');
      var tbl = el('table', 'dc-table');
      tbl.appendChild(el('caption', 'sr-only', 'Small-group clipboard checklist'));
      var thead = el('thead');
      var hTr = el('tr');
      ['Learner Code', 'Got it', 'Not yet', 'Quick Clipboard Note'].forEach(function (lbl) {
        var th = el('th', '', lbl);
        th.scope = 'col';
        hTr.appendChild(th);
      });
      thead.appendChild(hTr);
      tbl.appendChild(thead);
      var tb = el('tbody');
      var stList = Array.isArray(g.students) && g.students.length ? g.students : [{ code: 'SmallGroup', displayAlias: 'SmallGroup' }];
      stList.forEach(function (stObj) {
        var tr = el('tr');
        var codeTh = el('th', '', stObj.displayAlias || stObj.code);
        codeTh.scope = 'row';
        tr.appendChild(codeTh);
        tr.appendChild(el('td', '', '\u2610 Got it'));
        tr.appendChild(el('td', '', '\u2610 Not yet'));
        tr.appendChild(el('td', '', '______________________'));
        tb.appendChild(tr);
      });
      tbl.appendChild(tb);
      wrap.appendChild(tbl);
      host.appendChild(wrap);

      var actRow = el('div', 'dc-actions dc-no-print');
      var prBtn = el('button', 'dc-btn dc-btn-primary', 'Print 1-Page Para/Sub Script');
      prBtn.type = 'button';
      prBtn.addEventListener('click', function () { window.print(); });
      var hdBtn = el('button', 'dc-btn', 'Hide Script');
      hdBtn.type = 'button';
      hdBtn.addEventListener('click', function () {
        host.hidden = true;
        host.removeAttribute('data-para-script');
      });
      actRow.appendChild(prBtn);
      actRow.appendChild(hdBtn);
      host.appendChild(actRow);
      announce('Prepared 1-page Para/Sub small-group script.');
      scrollIntoViewRespectingMotion(host, { block: 'nearest' });
    }

    function buildReteachSheet(classLabel, groups) {
      function escH(v) {
        return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
      }
      var rowsHtml = groups.map(function (g) {
        var learners = g.students.map(function (x) { return escH(x.displayAlias || x.code); }).join(', ');
        var words = (g.words && g.words.length) ? escH(g.words.join(', ')) : '—';
        var l1 = (Array.isArray(g.l1Notes) && g.l1Notes.length) ? ('<br><small>L1 transfer: ' + escH(g.l1Notes[0]) + '</small>') : '';
        var stepPrefix = g.domain === 'math' ? 'Math Step ' : 'Step ';
        return '<tr><td>' + (g.domain === 'typing' ? 'Typing' : stepPrefix + escH(g.step)) + '</td><td><strong>' + escH(g.skillName) + '</strong>' + l1 + '</td><td>' + learners + '</td><td>' + words + '</td><td>&#9744;</td></tr>';
      }).join('\n');
      var cvdOnSheet = !!state.cvdPalette;
      var sheetCvdCss = cvdOnSheet
        ? ':root[data-cvd-palette="okabe-ito"]{--cvd-blue:#0072B2;--cvd-orange:#E69F00;--cvd-vermillion:#D55E00;--cvd-green:#009E73;--cvd-sky:#56B4E9;--cvd-purple:#CC79A7}:root[data-cvd-palette="okabe-ito"] th{background:#F0F7FC;border-bottom:2px solid #0072B2}:root[data-cvd-palette="okabe-ito"] :focus-visible{outline:3px solid #0072B2;outline-offset:2px}'
        : '';
      return [
        '<!doctype html><html lang="en"' + (cvdOnSheet ? ' data-cvd-palette="okabe-ito"' : '') + '><head><meta charset="utf-8"><meta name="referrer" content="no-referrer">',
        '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'">',
        '<title>5-Minute Small-Group Reteach Sheet</title>',
        '<style>:root{color-scheme:light}body{font-family:system-ui,-apple-system,sans-serif;margin:1.25rem;color:#0f172a;background:#fff}h1{font-size:1.25rem;margin:0 0 .35rem}p{color:#475569;margin:0 0 1rem;font-size:.9rem}table{width:100%;border-collapse:collapse}th,td{border:1px solid #94a3b8;padding:.45rem .6rem;text-align:left;vertical-align:top;font-size:.9rem}th{background:#f1f5f9}:focus-visible{outline:3px solid #000;outline-offset:2px}' + sheetCvdCss + '@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:0.01ms!important;transition-duration:0.01ms!important;scroll-behavior:auto!important}}@media (forced-colors:active){th,td{border-color:CanvasText}}@media print{body{margin:.5rem;color:#000;background:#fff}p{color:#000}th{background:#fff;color:#000}th,td{border-color:#000}}</style>',
        '</head><body>',
        '<h1>5-Minute Small-Group Reteach Sheet — ' + escH(classLabel) + '</h1>',
        '<p>Generated ' + escH(localDateIso()) + ' · Pseudonymous learner codes only · Offline zero-script printable sheet.</p>',
        '<table><thead><tr><th scope="col">Step</th><th scope="col">Skill &amp; Notes</th><th scope="col">Learners</th><th scope="col">Focus Words</th><th scope="col">Done</th></tr></thead><tbody>',
        rowsHtml,
        '</tbody></table></body></html>',
      ].join('\n');
    }

    // Explicit roles preserve the header relationships when narrow layouts
    // change the table's display properties. Use the same labels in both views.
    function appendProgressRow(body, row) {
      var headings = body.parentElement.tHead.rows[0].cells;
      row.setAttribute('role', 'row');
      Array.from(row.cells).forEach(function (cell, i) {
        cell.setAttribute('role', i ? 'cell' : 'rowheader');
        if (i && !cell.classList.contains('dc-no-print')) {
          cell.setAttribute('data-column', headings[i].textContent.trim());
        }
      });
      body.appendChild(row);
    }

    function renderClassPanel(clsDash) {
      var grpHost = $('dc-skill-groups');
      var tbody = $('dc-student-tbody');
      if (!grpHost || !tbody) return;
      clear(grpHost);
      clear(tbody);
      state.lastFilteredStudents = [];
      if (!clsDash) return;

      var groups = Array.isArray(clsDash.skillGroups) ? clsDash.skillGroups : [];
      if (!groups.length) {
        grpHost.appendChild(el('p', 'hint', 'No active 5-minute teacher check-in flags in this class right now.'));
      } else {
        var classLabel = (clsDash.classInfo && clsDash.classInfo.name) || clsDash.name || 'Class';
        var classIdSlug = String((clsDash.classInfo && clsDash.classInfo.id) || clsDash.id || state.activeClassId || 'class').replace(/[^a-z0-9_-]/gi, '-');
        var sheetBar = el('div', 'dc-actions dc-no-print');
        var sheetBtn = el('button', 'dc-btn', 'Download 1-Page Small-Group Reteach Sheet (.html)');
        sheetBtn.type = 'button';
        sheetBtn.id = 'dc-print-reteach-sheet';
        sheetBtn.addEventListener('click', function () {
          var html = buildReteachSheet(classLabel, groups);
          downloadBlob('small-group-reteach-' + classIdSlug + '.html', html, 'text/html;charset=utf-8');
          setInlineActionStatus(sheetBtn, 'Downloaded reteach sheet.');
          announce('Downloaded small-group reteach sheet for ' + classLabel + '.');
        });
        sheetBar.appendChild(sheetBtn);
        var copyBtn = el('button', 'dc-btn', 'Copy 5-Min DI Summary');
        copyBtn.type = 'button';
        copyBtn.id = 'dc-copy-di-summary';
        copyBtn.addEventListener('click', function () {
          var lines = ['5-Min Small-Group DI Queue — ' + classLabel];
          groups.forEach(function (g) {
            var who = g.students.map(function (x) { return x.displayAlias || x.code; }).join(', ');
            var wPart = (g.words && g.words.length) ? ((g.domain === 'typing' ? ' \u00b7 Keys: ' : g.domain === 'math' ? ' · Focus: ' : ' · Words: ') + g.words.join(', ')) : '';
            lines.push('- ' + (g.domain === 'typing' ? 'Typing' : (g.domain === 'math' ? 'Math Step ' : 'Step ') + g.step) + ' — ' + g.skillName + ': ' + who + wPart);
          });
          var txt = lines.join('\n');
          if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
            Promise.resolve(navigator.clipboard.writeText(txt)).then(function () {
              copyBtn.textContent = 'Copied ' + groups.length + (groups.length === 1 ? ' group!' : ' groups!');
              setInlineActionStatus(copyBtn, 'Copied ' + groups.length + (groups.length === 1 ? ' DI group.' : ' DI groups.'));
            }).catch(function () {
              copyBtn.textContent = 'Clipboard unavailable';
              setInlineActionStatus(copyBtn, 'Clipboard unavailable.');
            });
          } else {
            copyBtn.setAttribute('data-copied-summary', txt);
            copyBtn.textContent = 'Summary ready (' + groups.length + ')';
            setInlineActionStatus(copyBtn, 'DI summary ready (' + groups.length + ').');
          }
        });
        sheetBar.appendChild(copyBtn);
        grpHost.appendChild(sheetBar);
        groups.forEach(function (g) {
          var isMathGroup = g.domain === 'math';
          var card = el('div', 'dc-group-card');
          card.setAttribute('data-skill-group', g.id);
          if (g.domain === 'typing') {
            card.setAttribute('data-domain', 'typing');
            card.appendChild(el('strong', '', 'Typing \u00b7 ' + (g.words || []).join(', ')));
            card.appendChild(el('p', '', g.students.map(function (x) { return x.displayAlias || x.code; }).join(', ')));
            var drillLink = el('a', 'dc-btn dc-btn-primary', 'Practice these keys');
            drillLink.href = g.diStudioHref || 'packets-typing.html';
            card.appendChild(drillLink);
            grpHost.appendChild(card);
            return;
          }
          card.setAttribute('data-cvd-cue', isMathGroup ? 'math-di' : 'reading-di');
          card.setAttribute('data-dc-group-cue', isMathGroup ? 'math-di' : 'reading-di');
          if (isMathGroup) card.setAttribute('data-domain', 'math');
          var names = g.students.map(function (x) { return x.displayAlias || x.code; }).join(', ');
          card.appendChild(el('strong', '', (isMathGroup ? 'Math Step ' : 'Step ') + g.step + ' — ' + g.skillName + ' (' + g.students.length + ' ' + (g.students.length === 1 ? 'learner' : 'learners') + ')'));
          card.appendChild(el('p', '', 'Learners: ' + names + (g.words && g.words.length ? ((isMathGroup ? ' · Focus items: ' : ' · Focus words: ') + g.words.join(', ')) : '')));
          if (Array.isArray(g.l1Notes) && g.l1Notes.length) {
            card.appendChild(el('p', 'dc-l1-pill', 'L1 Phonological Transfer Note: ' + g.l1Notes[0] + ' (try 3-min contrastive listening first)'));
          }
          var row = el('div', 'dc-actions');
          var diFallback = isMathGroup ? resolveMathDiStudio(g.step, g.skillCode, g.skillName, '').href : 'packets-chain-teach.html';
          var diA = el('a', 'dc-btn dc-btn-primary', g.diStudioLabel || 'Launch 5-min Small-Group DI');
          diA.href = g.diStudioHref || diFallback;
          row.appendChild(diA);
          var sbA = el('a', 'dc-btn', 'Print 1-Page Skill Builder');
          sbA.href = g.skillBuilderHref || ((isMathGroup ? 'packets-math-pathway.html' : 'packets-pathway.html') + '#step=' + g.step + '&builder=1');
          row.appendChild(sbA);
          var wpA = el('a', 'dc-btn', 'Send to Weekly Rotation Planner');
          wpA.href = (g.weekPlannerHref && /rows=/.test(g.weekPlannerHref)) ? g.weekPlannerHref : buildWeekPlannerHrefForGroup(g);
          row.appendChild(wpA);
          var paraBtn = el('button', 'dc-btn', 'Print 1-Page Para/Sub Group Script');
          paraBtn.type = 'button';
          paraBtn.setAttribute('data-para-script-group', g.id);
          paraBtn.addEventListener('click', function () {
            renderParaSubGroupScript(g, classLabel);
          });
          row.appendChild(paraBtn);
          var oralA = el('a', 'dc-btn', isMathGroup ? 'Math Quick Check' : '1-Min Oral Reading Check');
          oralA.href = g.oralCheckHref || (isMathGroup ? 'packets-check.html' : 'packets-literacy-cbm.html');
          row.appendChild(oralA);
          var clearBtn = el('button', 'dc-btn', 'Mark Retaught & Clear');
          clearBtn.type = 'button';
          clearBtn.setAttribute('data-clear-group', g.id);
          clearBtn.addEventListener('click', function () {
            (g.students || []).forEach(function (stObj) {
              applyTeacherOverrideAction(stObj.code, { action: 'mark_retaught', alertId: g.id });
            });
          });
          row.appendChild(clearBtn);
          card.appendChild(row);
          grpHost.appendChild(card);
        });
      }

      var allStudents = clsDash.students || [];
      var qStr = String(state.rosterQuery || '').trim().toLowerCase();
      var fMode = state.rosterFilter || 'all';
      var filteredStudents = allStudents.filter(function (st) {
        if (qStr) {
          var hay = (String(st.displayAlias || '') + ' ' + String(st.code || '')).toLowerCase();
          if (hay.indexOf(qStr) < 0) return false;
        }
        if (fMode === 'di') return Array.isArray(st.needsTeacherAlerts) && st.needsTeacherAlerts.length > 0;
        if (fMode === 'minutes') return st.domain !== 'typing' && st.usageStatus === 'needs_minutes';
        if (fMode === 'met') return st.domain !== 'typing' && st.usageStatus === 'met';
        return true;
      });
      var sortMode = state.rosterSort || 'code';
      filteredStudents = filteredStudents.slice().sort(function (a, b) {
        if (sortMode === 'di_first') {
          var aD = (a.needsTeacherAlerts || []).length;
          var bD = (b.needsTeacherAlerts || []).length;
          if (bD !== aD) return bD - aD;
        } else if (sortMode === 'minutes_asc') {
          var aM = Number(a.weeklyMinutes || 0);
          var bM = Number(b.weeklyMinutes || 0);
          if (aM !== bM) return aM - bM;
        } else if (sortMode === 'step_asc') {
          var aS = Number(a.currentStep || 1);
          var bS = Number(b.currentStep || 1);
          if (aS !== bS) return aS - bS;
        }
        return String(a.displayAlias || a.code || '').localeCompare(String(b.displayAlias || b.code || ''));
      });
      var countEl = $('dc-roster-count');
      if (countEl) countEl.textContent = 'Showing ' + filteredStudents.length + ' of ' + allStudents.length + (allStudents.length === 1 ? ' learner' : ' learners');
      state.lastFilteredStudents = filteredStudents;

      filteredStudents.forEach(function (st) {
        var tr = el('tr');
        tr.setAttribute('data-student-row', st.code);
        var name = el('th', '', st.displayAlias || st.code);
        name.scope = 'row';
        tr.appendChild(name);
        var isMathRow = st.domain === 'math';
        if (st.domain === 'typing') {
          var drills = Number(st.typingSummary && st.typingSummary.sessionsCount) || 0;
          tr.appendChild(el('td', '', 'Typing'));
          tr.appendChild(el('td', '', '\u2014'));
          tr.appendChild(el('td', '', drills + (drills === 1 ? ' drill' : ' drills')));
          for (var blank = 0; blank < 3; blank++) tr.appendChild(el('td', '', '\u2014'));
        } else {
          var stepText = (isMathRow ? 'Math Step ' : 'Step ') + st.currentStep + (st.secondaryTrack ? (' (' + st.secondaryTrack + ')') : '');
          tr.appendChild(el('td', '', stepText));
          tr.appendChild(el('td', '', st.weeklyMinutes + ' / ' + st.weeklyGoalMin + ' min'));
          var badgeTd = el('td');
          var bCls = st.usageStatus === 'met' ? 'dc-badge dc-badge-met' : (st.usageStatus === 'on_track' ? 'dc-badge dc-badge-track' : 'dc-badge dc-badge-need');
          var bLbl = st.usageStatus === 'met' ? 'Goal met' : (st.usageStatus === 'on_track' ? 'On track' : 'Needs minutes');
          var bSym = st.usageStatus === 'met' ? '\u2713 ' : (st.usageStatus === 'on_track' ? '\u25D0 ' : '\u25B2 ');
          var bCue = st.usageStatus === 'met' ? 'met' : (st.usageStatus === 'on_track' ? 'on_track' : 'needs_minutes');
          var badgeSpan = el('span', bCls);
          badgeSpan.setAttribute('data-cvd-cue', bCue);
          badgeSpan.setAttribute('data-dc-status-cue', bCue);
          var cueSpan = el('span', 'dc-cue', bSym);
          cueSpan.setAttribute('aria-hidden', 'true');
          badgeSpan.appendChild(cueSpan);
          badgeSpan.appendChild(document.createTextNode(bLbl));
          badgeTd.appendChild(badgeSpan);
          tr.appendChild(badgeTd);
          tr.appendChild(el('td', '', st.firstTryPct != null ? (st.firstTryPct + '%') : '—'));
          var recentOral = st.oralObservations && st.latestWcpm != null
            ? st.latestWcpm + ' WCPM' + (st.latestOralAccuracy != null ? ' (' + st.latestOralAccuracy + '%)' : '') +
              (st.latestWcpm === 0 ? ' · review' : '') : (st.latestWcpm != null ? 'Verify timing' : '—');
          if (st.latestUntimedAccuracy != null) recentOral += ' · ' + st.latestUntimedAccuracy + '% untimed';
          tr.appendChild(el('td', '', recentOral));
          tr.appendChild(el('td', '', st.needsTeacherAlerts && st.needsTeacherAlerts.length ? st.needsTeacherAlerts.map(function (a) { return (a.domain === 'math' || isMathRow ? 'Math Step ' : 'Step ') + a.step + ' — ' + (a.skillName || ''); }).join('; ') : 'None'));
        }

        var actTd = el('td', 'dc-no-print');
        var actWrap = el('div', 'dc-row-actions');
        var inspBtn = el('button', 'dc-btn', 'Details');
        inspBtn.type = 'button';
        inspBtn.setAttribute('data-inspect-student', st.code);
        inspBtn.setAttribute('aria-label', 'Details for ' + name.textContent);
        inspBtn.setAttribute('aria-controls', 'dc-student-drawer');
        inspBtn.addEventListener('click', function () { openStudentDrawer(st); });
        actWrap.appendChild(inspBtn);
        var openA = el('a', 'dc-btn', st.domain === 'typing' ? 'Typing practice' : isMathRow ? 'Math Pathway' : 'Pathway');
        openA.href = buildStudentLaunchUrl(st);
        openA.setAttribute('aria-label', openA.textContent + ' for ' + name.textContent);
        actWrap.appendChild(openA);
        actTd.appendChild(actWrap);
        tr.appendChild(actTd);
        appendProgressRow(tbody, tr);
      });
    }

    function renderSchoolPanel(schBoard) {
      var chartHost = $('dc-step-chart');
      var distHost = $('dc-step-dist');
      var mathSec = $('dc-math-step-section');
      var mathChartHost = $('dc-math-step-chart');
      var mathDistHost = $('dc-math-step-dist');
      var tbody = $('dc-school-tbody');
      if (!distHost || !tbody) return;
      clear(distHost);
      clear(tbody);
      if (mathChartHost) clear(mathChartHost);
      if (mathDistHost) clear(mathDistHost);
      if (mathSec) mathSec.hidden = true;
      if (!schBoard) return;
      renderStepBarChart(chartHost, schBoard.stepDistribution, { maxSteps: 16, ariaLabel: 'Reading learners across Steps 1 to 16' });
      for (var s = 1; s <= 16; s += 1) {
        var cell = el('div', 'dc-step-cell');
        cell.appendChild(el('span', 'hint', s >= 11 ? ('Step ' + s + ' (Studio)') : ('Step ' + s)));
        cell.appendChild(el('strong', '', String((schBoard.stepDistribution && schBoard.stepDistribution[s]) || 0)));
        distHost.appendChild(cell);
      }
      var hasMathDist = Boolean(schBoard.mathStepDistribution && (schBoard.hasMath || Object.keys(schBoard.mathStepDistribution).some(function (k) { return Number(schBoard.mathStepDistribution[k] || 0) > 0; })));
      if (hasMathDist && mathSec && mathDistHost) {
        mathSec.hidden = false;
        renderStepBarChart(mathChartHost, schBoard.mathStepDistribution, {
          maxSteps: 20,
          coreColor: '#0f766e',
          upperColor: '#7c3aed',
          upperLabelColor: '#5b21b6',
          ariaLabel: 'Math learners across Steps 1 to 20',
        });
        for (var ms = 1; ms <= 20; ms += 1) {
          var mCell = el('div', 'dc-step-cell');
          mCell.appendChild(el('span', 'hint', ms >= 11 ? ('Math Step ' + ms + ' (HS RTI)') : ('Math Step ' + ms)));
          mCell.appendChild(el('strong', '', String(Number(schBoard.mathStepDistribution[ms] || 0))));
          mathDistHost.appendChild(mCell);
        }
      }
      (schBoard.classes || []).forEach(function (c) {
        var tr = el('tr');
        var cTh = el('th', '', c.name);
        cTh.scope = 'row';
        tr.appendChild(cTh);
        tr.appendChild(el('td', '', c.gradeBand || ''));
        tr.appendChild(el('td', '', String(c.studentCount || 0)));
        tr.appendChild(el('td', '', String(c.usageMetPct || 0) + '%'));
        tr.appendChild(el('td', '', String(c.activeAlerts || 0)));
        tbody.appendChild(tr);
      });
    }

    function renderDistrictPanel(distBoard) {
      var tbody = $('dc-district-tbody');
      if (!tbody) return;
      clear(tbody);
      if (!distBoard) return;
      (distBoard.schools || []).forEach(function (sc) {
        var tr = el('tr');
        var scTh = el('th', '', sc.name);
        scTh.scope = 'row';
        tr.appendChild(scTh);
        tr.appendChild(el('td', '', String(sc.classCount || 0)));
        tr.appendChild(el('td', '', String(sc.studentCount || 0)));
        tr.appendChild(el('td', '', String(sc.usageMetPct || 0) + '%'));
        tr.appendChild(el('td', '', String(sc.activeAlerts || 0)));
        tbody.appendChild(tr);
      });
    }

    function renderGrowthPanel(ds) {
      var host = $('dc-growth-summary');
      if (!host || !ds) return;
      if (ds.source === 'local' && !localCohorts.has(ds)) localCohorts.set(ds, new Map());
      mountCohortEditor = root.AlloPilot && root.AlloPilot.mount($('dc-pilot-growth'), {
        sessions: ds.localSessions || [], demo: ds.source === 'demo', cohorts: localCohorts.get(ds)
      });
      clear(host);
      var allStudents = [];
      Object.keys(ds.classDashboards || {}).forEach(function (cid) {
        ((ds.classDashboards[cid] && ds.classDashboards[cid].students) || []).forEach(function (st) {
          allStudents.push(st);
        });
      });
      var counts = { on_pace: 0, boost_minutes: 0, targeted_5min_di: 0, specialist_checkin: 0 };
      allStudents.forEach(function (st) {
        var alCount = (st.needsTeacherAlerts || []).length;
        var grp = st.supportGroup || (alCount >= 2 ? 'specialist_checkin' : (alCount === 1 ? 'targeted_5min_di' : (st.usageStatus === 'needs_minutes' ? 'boost_minutes' : 'on_pace')));
        counts[grp] = (counts[grp] || 0) + 1;
      });
      var cards = [
        ['On Pace', String(counts.on_pace), 'on_pace', '\u2713 '],
        ['Boost Weekly Minutes', String(counts.boost_minutes), 'boost_minutes', '\u25D0 '],
        ['Targeted 5-Min DI', String(counts.targeted_5min_di), 'targeted_5min_di', '\u25B2 '],
        ['Specialist Check-In', String(counts.specialist_checkin), 'specialist_checkin', '\u25C6 '],
      ];
      cards.forEach(function (item) {
        var box = el('div', 'dc-kpi');
        box.setAttribute('data-cvd-cue', item[2]);
        box.setAttribute('data-dc-tier-cue', item[2]);
        var lblEl = el('div', 'dc-kpi-label');
        var symEl = el('span', 'dc-cue', item[3]);
        symEl.setAttribute('aria-hidden', 'true');
        lblEl.appendChild(symEl);
        lblEl.appendChild(document.createTextNode(item[0]));
        box.appendChild(lblEl);
        box.appendChild(el('div', 'dc-kpi-val', item[1]));
        host.appendChild(box);
      });
    }

    function renderPulseBar(clsDash, livePulse) {
      var bar = $('dc-pulse-bar');
      if (!bar) return;
      var keepFocus = document.activeElement && document.activeElement.id === 'dc-toggle-live-pulse';
      clear(bar);
      if (!clsDash) {
        bar.hidden = true;
        return;
      }
      bar.hidden = state.activeTab && state.activeTab !== 'class';
      var students = clsDash.students || [];
      var activeNow = livePulse ? livePulse.activeNowCount : students.filter(function (s) { return s.usageStatus !== 'needs_minutes'; }).length;
      var certsReady = livePulse ? livePulse.certificatesReadyCount : students.filter(function (s) { return Number(s.stepsGained || 0) > 0; }).length;
      var oralDone = livePulse ? livePulse.oralChecksCount : students.filter(function (s) { return s.latestWcpm != null; }).length;
      var alertsN = (clsDash.skillGroups || []).length;
      bar.appendChild(el('strong', '', 'Classroom Pulse:'));
      bar.appendChild(el('span', 'dc-pulse-chip', 'Active: ' + activeNow));
      bar.appendChild(el('span', 'dc-pulse-chip', '5-Min DI Waiting: ' + alertsN));
      bar.appendChild(el('span', 'dc-pulse-chip', 'Certificates Ready: ' + certsReady));
      bar.appendChild(el('span', 'dc-pulse-chip', 'Oral WCPM Logged: ' + oralDone));
      var readyStudents = students.filter(function (s) { return Number(s.stepsGained || 0) > 0; });
      if (certsReady > 0 && (readyStudents.length || students.length)) {
        var certReadyBtn = el('button', 'dc-btn', 'Print Ready Certificates (.html)');
        certReadyBtn.type = 'button';
        certReadyBtn.id = 'dc-print-ready-certs';
        certReadyBtn.addEventListener('click', function () {
          var lang = normalizeCaregiverLang($('dc-note-lang') && $('dc-note-lang').value);
          var targets = readyStudents.length ? readyStudents : students;
          if (!targets.length) return;
          var html = buildMilestoneCertificatesDocument(targets, {
            lang: lang,
            className: (clsDash.classInfo && clsDash.classInfo.name) || clsDash.name || '',
          });
          announce(downloadBlob('reading-certificates-' + String((clsDash.classInfo && clsDash.classInfo.id) || state.activeClassId || 'class').replace(/[^a-z0-9_-]/gi, '-') + '-' + lang + '.html', html, 'text/html;charset=utf-8')
            ? 'Downloaded ready milestone certificates for ' + targets.length + ' learners.'
            : 'The certificates could not be saved. Check your download settings.');
        });
        bar.appendChild(certReadyBtn);
      }
      var pulseBtn = el('button', 'dc-btn dc-pulse-toggle', state.pulseTimer ? 'Live Pulse: On (15s)' : 'Live Pulse: Off');
      pulseBtn.type = 'button';
      pulseBtn.id = 'dc-toggle-live-pulse';
      pulseBtn.setAttribute('aria-pressed', state.pulseTimer ? 'true' : 'false');
      pulseBtn.disabled = !state.liveMode;
      if (pulseBtn.disabled) pulseBtn.title = 'Connect to a district hub to refresh classroom counts.';
      pulseBtn.addEventListener('click', toggleLivePulse);
      bar.appendChild(pulseBtn);
      if (keepFocus && !pulseBtn.disabled && !bar.hidden) pulseBtn.focus({ preventScroll: true });
    }

    function renderTyping(sessions, expanded, hubStudents) {
      var panel = $('dc-typing'), body = $('dc-typing-rows');
      if (!panel || !body) return;
      clear(body);
      var students = new Map();
      (hubStudents || []).forEach(function (st) {
        var summary = st.typingSummary;
        if (!summary || !summary.sessionsCount) return;
        students.set(st.code, {
          label: st.displayAlias || st.code,
          count: summary.sessionsCount,
          latest: {
            date: summary.latestFinished && String(summary.latestFinished).slice(0, 10),
            typingMetrics: {
              metricComparable: summary.latestComparable,
              wpm: summary.latestWpm,
              accuracyPct: summary.latestAccuracyPct
            }
          }
        });
      });
      sessions.forEach(function (session) {
        var row = students.get(session.learner) || { count: 0, latest: session };
        row.count++;
        if (typingResultTime(session) >= typingResultTime(row.latest)) row.latest = session;
        students.set(session.learner, row);
      });
      panel.hidden = !students.size;
      panel.open = !!(expanded && students.size);
      $('dc-typing-title').textContent = 'Typing practice · ' + students.size + (students.size === 1 ? ' student' : ' students');
      students.forEach(function (entry, learner) {
        var session = entry.latest, metrics = session.typingMetrics || {};
        var row = el('tr'), label = el('th', '', entry.label || learner);
        label.scope = 'row';
        row.appendChild(label);
        row.appendChild(el('td', '', entry.count));
        row.appendChild(el('td', '', session.date || session.title || '—'));
        row.appendChild(el('td', '', metrics.metricComparable === false ? 'Practice only' :
          Number.isFinite(metrics.wpm) ? metrics.wpm : '—'));
        row.appendChild(el('td', '', Number.isFinite(metrics.accuracyPct) ? metrics.accuracyPct + '%' : '—'));
        appendProgressRow(body, row);
      });
    }

    function renderDataset(ds) {
      if (state.dataset !== ds) {
        stopLivePulse();
        var staleStatus = $(state.liveMode ? 'dc-local-status' : 'dc-connect-status');
        if (staleStatus) staleStatus.textContent = '';
      }
      clearPrintPreview();
      var drawer = $('dc-student-drawer');
      if (drawer && (state.dataset !== ds || drawer.getAttribute('data-class') !== state.activeClassId)) {
        drawer.hidden = true;
        drawer.removeAttribute('data-drawer-student');
        drawer.removeAttribute('data-class');
        clear(drawer);
      }
      if (state.dataset !== ds || !ds) {
        renderTyping([], false);
        showLocalExports(null);
      }
      state.dataset = ds;
      var dashSec = $('dc-dashboard');
      if (dashSec) dashSec.hidden = !ds;
      if ($('dc-exec-tabs')) $('dc-exec-tabs').hidden = !ds;
      if (!ds) return;

      var sel = $('dc-class-select');
      if (sel) {
        clear(sel);
        (ds.classes || []).forEach(function (c) {
          var opt = el('option', '', c.name || c.id);
          opt.value = c.id;
          sel.appendChild(opt);
        });
        if (!state.activeClassId || !ds.classDashboards[state.activeClassId]) {
          state.activeClassId = ds.classes && ds.classes[0] ? ds.classes[0].id : '';
        }
        sel.value = state.activeClassId;
      }

      var activeCls = ds.classDashboards[state.activeClassId] || null;
      renderPulseBar(activeCls, state.livePulse || null);
      var local = ds.source === 'local';
      if (dashSec) dashSec.classList.toggle('dc-local-class', local);
      if ($('dc-classes-title')) $('dc-classes-title').textContent = local ? 'Results by subject' : 'Classes in this school';
      if ($('dc-exec-tab-rollup')) $('dc-exec-tab-rollup').textContent = local ? 'Growth and reports' : 'District reports and growth';
      if (hubSummary && !state.liveMode) hubSummary.textContent = hubPrompt;
      renderKpis();
      renderClassPanel(activeCls);
      if (ds.source === 'live') {
        var students = activeCls && activeCls.students || [];
        renderTyping([], students.length > 0 && students.every(function (s) { return s.domain === 'typing'; }), students);
      }
      renderSchoolPanel(ds.schoolBoard);
      renderDistrictPanel(ds.districtBoard);
      renderGrowthPanel(ds);
    }

    function buildStudentLaunchUrl(st, syncInfo) {
      var page = st && st.domain === 'math' ? 'packets-math-pathway.html' : 'packets-pathway.html';
      var rel = page + '#step=' + st.currentStep + '&student=' + encodeURIComponent(st.code);
      if (st.domain === 'typing') {
        rel = 'packets-typing.html#student=' + encodeURIComponent(st.code) + '&zen=1';
      }
      if (syncInfo && syncInfo.hub && syncInfo.token) {
        rel += '&hub=' + encodeURIComponent(syncInfo.hub) + '&syncToken=' + encodeURIComponent(syncInfo.token);
      }
      if (typeof window !== 'undefined' && window.location && /^https?:/.test(window.location.protocol)) {
        return new URL(rel, window.location.href).href;
      }
      return rel;
    }

    async function renderCodeCards() {
      var host = $('dc-badges-sheet');
      if (!host || !state.dataset) return;
      var activeCls = state.dataset.classDashboards[state.activeClassId];
      if (!activeCls) return;
      var revision = clearPrintPreview();
      host.hidden = false;
      host.appendChild(el('h2', '', 'Printable QR Student Launch Cards — ' + (activeCls.classInfo ? activeCls.classInfo.name : 'Class')));
      var includeSync = Boolean($('dc-qr-include-sync') && $('dc-qr-include-sync').checked && state.liveMode && syncClient && syncClient.isConfigured());
      var cfg = includeSync ? syncClient.getConfig() : null;
      var isMathClass = activeCls.domain === 'math';
      var isTypingClass = (activeCls.students || []).length > 0 && activeCls.students.every(function (st) { return st.domain === 'typing'; });
      host.appendChild(el('p', 'hint', isTypingClass
        ? ('Scan a card to open Typing Practice for that learner.' + (includeSync ? ' This card includes Hub sync.' : ''))
        : includeSync
        ? 'Cut out cards so learners scan their QR badge to open their step with a 7-day ingest-only Hub sync token (write-only, revocable in Learner Deep-Dive).'
        : (isMathClass
          ? 'Cut out cards so learners scan their QR badge on any Chromebook or tablet to open their exact Guided Math Pathway step without passwords.'
          : 'Cut out cards so early readers scan their QR badge on any Chromebook or tablet to open their exact Guided Reading Pathway step without passwords.')));
      var icons = ['🦊', '🦉', '🐦', '🐻', '🐢', '🐬', '🦋', '🦌', '🐝', '🐋', '🐧', '🦝'];
      var grid = el('div', 'dc-badges-grid');
      var studentsList = activeCls.students || [];
      for (var idx = 0; idx < studentsList.length; idx += 1) {
        var st = studentsList[idx];
        var syncInfo = null;
        if (includeSync && cfg && (cfg.mode === 'self_hosted' || cfg.mode === 'apps_script') && cfg.endpointUrl && typeof syncClient.issueStudentSyncToken === 'function') {
          try {
            var tokJson = await syncClient.issueStudentSyncToken(st.code, 7);
            if (tokJson && tokJson.token) {
              syncInfo = { hub: cfg.endpointUrl, token: tokJson.token, mode: cfg.mode };
            }
          } catch (_) {}
        }
        if (revision !== printRevision) return;
        var card = el('div', 'dc-code-card');
        card.setAttribute('data-qr-card', st.code);
        card.appendChild(el('strong', '', icons[idx % icons.length] + ' ' + (st.displayAlias || st.code)));
        var launchUrl = buildStudentLaunchUrl(st, syncInfo);
        var qrSvg = buildQrSvg(launchUrl);
        if (qrSvg) card.appendChild(qrSvg);
        card.appendChild(el('p', '', 'Code: ' + st.code));
        var startStepLabel = st.domain === 'typing' ? 'Start typing practice' : st.domain === 'math'
          ? ('Start: Math Step ' + st.currentStep + (st.currentStep >= 11 ? ' (Secondary / HS RTI)' : ''))
          : ('Start: Step ' + st.currentStep + (st.currentStep >= 11 ? ' (Reading Studio)' : ''));
        card.appendChild(el('p', 'hint', startStepLabel + (syncInfo ? ' · Hub sync' : '')));
        grid.appendChild(card);
      }
      host.appendChild(grid);
      var row = el('div', 'dc-actions dc-no-print');
      var pr = el('button', 'dc-btn dc-btn-primary', 'Print QR Student Cards');
      pr.type = 'button';
      pr.addEventListener('click', function () { window.print(); });
      var hd = el('button', 'dc-btn', 'Hide Code Cards');
      hd.type = 'button';
      hd.addEventListener('click', function () { host.hidden = true; });
      row.appendChild(pr);
      row.appendChild(hd);
      host.appendChild(row);
    }

    function syncQrOptionAvailability() {
      var cb = $('dc-qr-include-sync');
      if (!cb) return;
      var cfg = (syncClient && typeof syncClient.getConfig === 'function') ? syncClient.getConfig() : null;
      var supportedMode = Boolean(cfg && (cfg.mode === 'self_hosted' || cfg.mode === 'apps_script'));
      var liveReady = Boolean(state.liveMode && syncClient && syncClient.isConfigured() && supportedMode && state.sourceKind !== 'class_mailbox');
      cb.disabled = !liveReady;
      if (!liveReady) cb.checked = false;
      cb.title = liveReady
        ? 'Embed a 7-day student Hub sync token in each student QR card fragment (self-hosted Docker or Google Workspace Apps Script Hub).'
        : 'Connect to a live District Hub (self-hosted Docker or Google Workspace Apps Script) to issue student QR sync tokens.';
    }

    function openChromebookKiosk() {
      if (!state.dataset) return;
      var activeCls = state.dataset.classDashboards[state.activeClassId];
      if (!activeCls || !Array.isArray(activeCls.students) || !activeCls.students.length) return;
      if (activeCls.students.some(function (st) { return st.domain === 'typing'; })) {
        // A pathway roster encodes only step numbers. Pick here so each new tab
        // gets one learner code and the correct activity, including mixed classes.
        var picker = el('dialog', 'dc-card');
        picker.setAttribute('role', 'dialog');
        picker.setAttribute('aria-labelledby', 'dc-pick-learner-title');
        var title = el('h2', '', 'Choose a learner');
        title.id = 'dc-pick-learner-title';
        picker.appendChild(title);
        var choices = el('div', 'dc-actions');
        activeCls.students.forEach(function (st) {
          var link = el('a', 'dc-btn', st.displayAlias || st.code);
          link.href = buildStudentLaunchUrl(st);
          link.target = '_blank';
          link.rel = 'noopener';
          var activity = st.domain === 'typing' ? 'typing practice' : st.domain === 'math' ? 'math' : 'reading';
          link.setAttribute('aria-label', link.textContent + ', open ' + activity + ' in a new tab');
          choices.appendChild(link);
        });
        picker.appendChild(choices);
        var close = el('button', 'dc-btn', 'Back to class');
        close.type = 'button';
        close.addEventListener('click', function () { picker.close(); });
        picker.appendChild(close);
        picker.addEventListener('close', function () { picker.remove(); });
        if (typeof picker.showModal !== 'function') {
          announce('Use the activity link next to each learner in the class list.');
          return;
        }
        document.body.appendChild(picker);
        picker.showModal();
        return;
      }
      var rosterParam = activeCls.students.map(function (st) {
        return encodeURIComponent(st.code) + ':' + Number(st.currentStep || 1);
      }).join(',');
      var kioskPage = activeCls.domain === 'math' ? 'packets-math-pathway.html' : 'packets-pathway.html';
      window.open(kioskPage + '#zen=1&roster=' + rosterParam, '_blank', 'noopener');
    }

    function exportConsolidatedCsv() {
      if (!state.dataset) return;
      var activeCls = state.dataset.classDashboards[state.activeClassId];
      if (!activeCls) return;
      var header = ['learner_code', 'class_id', 'current_step', 'secondary_track', 'weekly_minutes', 'weekly_goal_min', 'usage_status', 'first_try_pct', 'needs_teacher_count', 'domain'];
      var lines = [header.join(',')];
      (activeCls.students || []).forEach(function (st) {
        if (st.domain === 'typing') {
          lines.push([st.code, st.classId, '', '', '', '', 'practice', '', '', 'typing'].map(csvCell).join(','));
          return;
        }
        lines.push([st.code, st.classId, st.currentStep, st.secondaryTrack || '', st.weeklyMinutes, st.weeklyGoalMin, st.usageStatus, st.firstTryPct == null ? '' : st.firstTryPct, (st.needsTeacherAlerts || []).length, st.domain || activeCls.domain || 'reading'].map(csvCell).join(','));
      });
      downloadBlob('district-console-' + (state.activeClassId || 'class') + '.csv', lines.join('\n') + '\n', 'text/csv;charset=utf-8');
      setInlineActionStatus('dc-export-csv', 'Exported consolidated CSV.');
      announce('Exported consolidated CSV for ' + (state.activeClassId || 'class') + '.');
    }

    function syncModeUi() {
      var mode = $('dc-hub-mode') ? $('dc-hub-mode').value : 'self_hosted';
      var urlLbl = $('dc-hub-url-label');
      var urlInp = $('dc-hub-url');
      var tokLbl = $('dc-hub-token-label');
      var tokInp = $('dc-hub-token');
      var btn = $('dc-connect-btn');
      var hint = $('dc-hub-mode-hint');
      function setHintWithSetupLink(text) {
        if (!hint) return;
        clear(hint);
        hint.appendChild(document.createTextNode(text + ' Setting up a hub for your team? '));
        var setupA = el('a', '', 'Open the district setup guide');
        setupA.href = 'packets-district-setup.html';
        hint.appendChild(setupA);
        hint.appendChild(document.createTextNode('.'));
      }
      if (mode === 'class_mailbox') {
        if (urlLbl) urlLbl.textContent = 'Full Class Mailbox Web App URL (/exec)';
        if (urlInp) urlInp.placeholder = 'https://script.google.com/macros/s/.../exec';
        if (tokLbl) tokLbl.textContent = 'Full Class Mailbox private admin token (never saved)';
        if (tokInp) tokInp.placeholder = 'Admin token from your Full Class Mailbox';
        if (btn) btn.textContent = 'Pull Class Mailbox Submissions';
        setHintWithSetupLink('Reads saved Google Drive submissions directly from your existing Full Class Mailbox Web App (POST text/plain; zero extra Apps Script needed).');
      } else if (mode === 'apps_script') {
        if (urlLbl) urlLbl.textContent = 'Google Workspace District Hub URL (/exec)';
        if (urlInp) urlInp.placeholder = 'https://script.google.com/macros/s/.../exec';
        if (tokLbl) tokLbl.textContent = 'District RBAC token (teacher, principal, or admin)';
        if (tokInp) tokInp.placeholder = 'Token from District Hub Script Properties';
        if (btn) btn.textContent = 'Connect & Load Live Hub';
        setHintWithSetupLink('Connects to your district Google Sheets District Hub Web App for multi-school RBAC, backpacks, and overrides.');
      } else {
        if (urlLbl) urlLbl.textContent = 'District Hub URL';
        if (urlInp) urlInp.placeholder = 'https://reading.mydistrict.org or http://localhost:8787';
        if (tokLbl) tokLbl.textContent = 'District RBAC token (teacher, principal, or admin)';
        if (tokInp) tokInp.placeholder = 'Issued by your district IT admin';
        if (btn) btn.textContent = 'Connect & Load Live Hub';
        setHintWithSetupLink('Use the address and token from your school to switch between the classes you have access to.');
      }
    }

    function syncSnapshotButton() {
      var btn = $('dc-save-snapshot-btn');
      if (!btn) return;
      btn.hidden = !(Array.isArray(state.loadedSessions) && state.loadedSessions.length > 0);
    }

    function saveLocalSnapshot() {
      if (!Array.isArray(state.loadedSessions) || !state.loadedSessions.length) return;
      var snap = {
        kind: 'alloflow-packet-results-bundle',
        schemaVersion: 1,
        source: state.sourceKind || 'class_mailbox',
        exportedAt: new Date().toISOString(),
        sessions: state.loadedSessions,
      };
      var dateTag = new Date().toISOString().slice(0, 10);
      downloadBlob('class-mailbox-snapshot-' + dateTag + '.json', JSON.stringify(snap, null, 2), 'application/json;charset=utf-8');
    }

    async function postMailboxJson(endpointUrl, payload) {
      var fetchFn = (root && typeof root.fetch === 'function') ? root.fetch : (typeof fetch === 'function' ? fetch : null);
      if (!fetchFn) throw new Error('Network fetch is unavailable in this browser.');
      var resp = await fetchFn(endpointUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        redirect: 'follow',
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
        body: JSON.stringify(payload),
      });
      if (!resp || !resp.ok) {
        throw new Error('Class Mailbox returned HTTP ' + (resp ? resp.status : 'error') + '.');
      }
      var raw = typeof resp.text === 'function' ? await resp.text() : JSON.stringify(await resp.json());
      var parsed = safeJsonParse(raw);
      if (!parsed || typeof parsed !== 'object') {
        throw new Error('Class Mailbox returned an unreadable response.');
      }
      return parsed;
    }

    var mailboxPage = null;
    var mailboxGeneration = 0;
    function clearMailboxPage() {
      mailboxGeneration++;
      mailboxPage = null;
      if ($('dc-mailbox-more')) $('dc-mailbox-more').hidden = true;
    }
    async function pullClassMailbox(rawUrl, rawToken, append) {
      var status = $('dc-connect-status');
      var urlCheck = validateClassMailboxUrl(rawUrl);
      if (!urlCheck.ok) {
        if (status) status.textContent = urlCheck.error;
        return;
      }
      var token = String(rawToken || '').trim();
      if (!token) {
        if (status) status.textContent = 'Enter your Full Class Mailbox private admin token.';
        return;
      }
      if (token.indexOf('lite1_') === 0) {
        if (status) status.textContent = MAILBOX_LITE_HONEST_MSG;
        return;
      }
      var previous = append && mailboxPage;
      if (append && (!previous || previous.url !== urlCheck.url || previous.dataset !== state.loadedSessions)) {
        clearMailboxPage();
        if (status) status.textContent = 'The data source changed. Pull the mailbox again to start a fresh check.';
        return;
      }
      if (!append) clearMailboxPage();
      var generation = mailboxGeneration, dataset = state.loadedSessions;
      if ($('dc-connect-btn')) $('dc-connect-btn').disabled = true;
      if ($('dc-mailbox-more')) $('dc-mailbox-more').disabled = true;
      if (status) status.textContent = 'Checking Full Class Mailbox...';
      try {
        var hello = await postMailboxJson(urlCheck.url, { a: 'hello' });
        if (hello && hello.lite === true) {
          if (status) status.textContent = MAILBOX_LITE_HONEST_MSG;
          return;
        }
        if (!hello || hello.ok !== true) {
          throw new Error('This endpoint did not answer as a Full Class Mailbox.');
        }
        if (!(Number(hello.v) >= 29)) {
          throw new Error('Your Full Class Mailbox is v' + hello.v + '. Redeploy v29 or newer to pull Drive submissions.');
        }

        if (status) status.textContent = 'Listing Google Drive submissions from Full Class Mailbox...';
        if (generation !== mailboxGeneration) return;
        var request = { a: 'listsubmissions', admin: token, all: true };
        if (previous) request.before = previous.next;
        var listResp = await postMailboxJson(urlCheck.url, request);
        if (!listResp || listResp.ok !== true) {
          var reason = listResp && listResp.e;
          if (reason === 'not-admin') throw new Error('Admin token was rejected by this Full Class Mailbox.');
          if (reason === 'live-only') {
            if (status) status.textContent = MAILBOX_LITE_HONEST_MSG;
            return;
          }
          if (reason === 'rate-limited') throw new Error('Class Mailbox is busy. Try again in a minute.');
          throw new Error('Could not list Drive submissions (' + String(reason || 'error') + ').');
        }

        var items = Array.isArray(listResp.items)
          ? listResp.items
          : (Array.isArray(listResp.submissions) ? listResp.submissions : []);
        if (!Array.isArray(listResp.items) && !Array.isArray(listResp.submissions)) throw new Error('Invalid Drive submission list.');
        var incomplete = listResp.complete === false || !!(previous && previous.incomplete);
        var more = Math.max(0, Number(listResp.more) || 0) + Math.max(0, items.length - 300);
        if (!items.length) {
          if (status) status.textContent = incomplete || more ? 'The Drive list is incomplete. Check again before reporting results.'
            : 'Connected to Full Class Mailbox — 0 Drive submissions found yet (admin token not saved).';
          return;
        }

        var sessions = previous ? previous.sessions.slice() : [];
        var pulledFiles = previous ? previous.pulled : 0;
        var skipped = previous ? previous.skipped : 0;
        var maxItems = Math.min(items.length, 300);
        for (var i = 0; i < maxItems; i += 1) {
          if (generation !== mailboxGeneration || dataset !== state.loadedSessions) return;
          if (status) status.textContent = 'Reading Drive submission ' + (i + 1) + ' of ' + maxItems + '…';
          var item = items[i];
          if (!item || typeof item !== 'object') { skipped++; continue; }
          var subName = typeof item.n === 'string' && item.n ? item.n : '';
          var subId = typeof item.id === 'string' && item.id ? item.id : '';
          var fileKey = subName || subId;
          if (!fileKey) { skipped++; continue; }

          var assembled = '';
          var totalParts = 1;
          var fetchedOk = false;
          for (var part = 1; part <= totalParts && part <= 60; part += 1) {
            var reqBody = subName
              ? { a: 'getsubmission', admin: token, n: subName, part: part }
              : { a: 'getsubmission', admin: token, id: subId, n: subId, part: part };
            var subResp = await postMailboxJson(urlCheck.url, reqBody);
            if (!subResp || subResp.ok !== true) {
              fetchedOk = false;
              break;
            }
            var chunk = '';
            if (typeof subResp.data === 'string') chunk = subResp.data;
            else if (typeof subResp.content === 'string') chunk = subResp.content;
            else if (subResp.submission && typeof subResp.submission === 'object') chunk = JSON.stringify(subResp.submission);
            else if (subResp.payload && typeof subResp.payload === 'object') chunk = JSON.stringify(subResp.payload);
            assembled += chunk;
            if (assembled.length > 8 * 1024 * 1024) {
              fetchedOk = false;
              break;
            }
            var parts = subResp.of == null ? 1 : Number(subResp.of);
            if (!Number.isInteger(parts) || parts < 1 || parts > 60 || (part > 1 && totalParts !== parts)
                || (subResp.part != null && subResp.part !== part) || (subResp.n && subResp.n !== fileKey)
                || (part === parts && subResp.chars != null && subResp.chars !== assembled.length)) {
              fetchedOk = false;
              break;
            }
            totalParts = parts;
            fetchedOk = true;
          }
          if (!fetchedOk || !assembled) { skipped++; continue; }
          var parsedList = await extractSessionsFromText(assembled, fileKey, reader, item);
          if (parsedList.length) { sessions = sessions.concat(parsedList); pulledFiles++; }
          else skipped++;
        }

        if (generation !== mailboxGeneration || dataset !== state.loadedSessions) return;
        var canPage = more > 0 && hello.submissionPages === 1 && typeof listResp.next === 'string'
          && /^submission-[A-Za-z0-9_-]{1,120}\.json$/.test(listResp.next) && listResp.next !== request.before;
        // Re-read the teacher credential from the input on each click.
        mailboxPage = canPage ? { url: urlCheck.url, next: listResp.next, sessions: sessions,
          dataset: dataset, pulled: pulledFiles, skipped: skipped, incomplete: incomplete } : null;
        if ($('dc-mailbox-more')) $('dc-mailbox-more').hidden = !canPage;
        var notice = (more ? ' ' + more + ' older submission(s) remain. ' + (canPage ? 'Choose Load older mailbox submissions.' : 'Update the mailbox script for paging.') : '')
          + (incomplete ? ' The mailbox index is incomplete. Check Drive for other work.' : '')
          + (skipped ? ' ' + skipped + ' file(s) could not be read as Packets results.' : '');
        if (!sessions.length) {
          if (status) status.textContent = 'No readable Packets reading results on these pages.' + notice;
          return;
        }

        var board = buildLocalBoardFromSessions(sessions, {
          source: 'class_mailbox',
          groupByClass: true,
          defaultClassId: 'class_mailbox',
          defaultClassName: 'Class Mailbox (Google Drive)',
          schoolName: 'Full Class Mailbox (Google Drive)',
          gradeBand: 'Class Mailbox',
        });
        state.liveMode = false;
        state.sourceKind = 'class_mailbox';
        state.loadedSessions = sessions;
        if (mailboxPage) mailboxPage.dataset = sessions;
        state.activeClassId = board.classes && board.classes[0] ? board.classes[0].id : 'class_mailbox';
        syncQrOptionAvailability();
        syncSnapshotButton();
        renderDataset(board);
        if ($('dc-source-fold')) $('dc-source-fold').open = !!notice;
        var stCount = board.schoolBoard ? board.schoolBoard.studentCount : 0;
        var clsCount = board.classes ? board.classes.length : 1;
        var subWord = pulledFiles === 1 ? '1 Drive submission' : (pulledFiles + ' Drive submissions');
        var stWord = stCount === 1 ? '1 student' : (stCount + ' students');
        var clsWord = clsCount === 1 ? '1 class' : (clsCount + ' classes');
        if ($('dc-source-summary')) {
          $('dc-source-summary').textContent = (notice ? 'Partial results · ' : '') + 'Full Class Mailbox loaded (' + subWord + ', ' + stWord + ' across ' + clsWord + ') — click to change or save snapshot';
        }
        if (status) {
          status.textContent = 'Pulled ' + subWord + ' from Full Class Mailbox (' + stWord + ' across ' + clsWord + '). The token stays in this tab.' + (notice || ' Click Save Local Snapshot (.json) to keep an offline copy.');
        }
      } catch (err) {
        if (status) status.textContent = 'Could not pull Class Mailbox submissions: ' + ((err && err.message) || 'check /exec URL and admin token.');
      } finally {
        if ($('dc-connect-btn')) $('dc-connect-btn').disabled = false;
        if ($('dc-mailbox-more')) $('dc-mailbox-more').disabled = false;
      }
    }


    async function connectLiveHub() {
      var status = $('dc-connect-status');
      var mode = $('dc-hub-mode') ? $('dc-hub-mode').value : 'self_hosted';
      var url = $('dc-hub-url') ? $('dc-hub-url').value.trim() : '';
      var token = $('dc-hub-token') ? $('dc-hub-token').value.trim() : '';
      var lockRes = validateHubDomainLock(mode, url);
      if (!lockRes.ok) {
        if (status) status.textContent = lockRes.error;
        return;
      }
      if (mode === 'class_mailbox') {
        await pullClassMailbox(url, token);
        return;
      }
      clearMailboxPage();
      if (!syncClient) return;
      var cfgRes = syncClient.configure({ mode: mode, endpointUrl: url, token: token, persist: false });
      if (!cfgRes.ok) {
        if (status) status.textContent = cfgRes.error;
        return;
      }
      if (status) status.textContent = 'Connecting to district hub...';
      state.liveMode = false;
      stopLivePulse(true);
      syncQrOptionAvailability();
      stopFolderWatch();
      clearRoster();
      var revision = ++sourceRevision;
      try {
        var health = await syncClient.getHealth();
        var classes = [];
        var classDashboards = {};
        var distBoard = null;
        var schBoard = null;
        if (mode === 'apps_script') {
          var sheetResp = null;
          try {
            sheetResp = await syncClient.getDistrictDashboard();
          } catch (_) {
            sheetResp = await syncClient.getClassDashboard('');
          }
          var sheetDash = (sheetResp && sheetResp.dashboard) || { students: [] };
          var byClass = Object.create(null);
          (sheetDash.students || []).forEach(function (st) {
            var cid = String(st.classId || 'default_class');
            if (!byClass[cid]) {
              byClass[cid] = { id: cid, school_id: String(st.schoolId || 'default_school'), name: cid, grade_band: 'Workspace', students: [] };
            }
            byClass[cid].students.push(st);
          });
          Object.keys(byClass).sort().forEach(function (cid) {
            var bucket = byClass[cid];
            var stList = bucket.students;
            var met = stList.filter(function (x) { return x.usageStatus === 'met'; }).length;
            var onTrack = stList.filter(function (x) { return x.usageStatus === 'on_track'; }).length;
            var needMin = stList.filter(function (x) { return x.usageStatus === 'needs_minutes'; }).length;
            var info = { id: bucket.id, school_id: bucket.school_id, name: bucket.name, grade_band: bucket.grade_band };
            classes.push(info);
            classDashboards[cid] = {
              scope: 'class', classInfo: info, studentCount: stList.length,
              usageSummary: { met: met, onTrack: onTrack, needsMinutes: needMin, metPct: stList.length ? Math.round((met / stList.length) * 100) : 0 },
              skillGroups: [], students: stList,
            };
          });
        } else {
          var clsResp = await syncClient.listClasses();
          classes = (clsResp && clsResp.classes) || [];
          for (var i = 0; i < classes.length; i += 1) {
            var d = await syncClient.getClassDashboard(classes[i].id);
            if (d && d.dashboard) classDashboards[classes[i].id] = d.dashboard;
          }
          try {
            var distResp = await syncClient.getDistrictDashboard();
            if (distResp && distResp.dashboard) distBoard = distResp.dashboard;
          } catch (_) {}
          var firstSchoolId = classes[0] ? classes[0].school_id : '';
          if (firstSchoolId) {
            try {
              var schResp = await syncClient.getSchoolDashboard(firstSchoolId);
              if (schResp && schResp.dashboard) schBoard = schResp.dashboard;
            } catch (_) {}
          }
        }
        if (revision !== sourceRevision) return;
        state.liveMode = true;
        syncQrOptionAvailability();
        renderDataset({ source: 'live', classes: classes, classDashboards: classDashboards, schoolBoard: schBoard, districtBoard: distBoard });
        if ($('dc-source-fold')) $('dc-source-fold').open = false;
        var clsWord = classes.length === 1 ? '1 class' : (classes.length + ' classes');
        if (hubSummary) hubSummary.textContent = 'Connected to ' + (health.districtName || 'shared hub') + ' (' + clsWord + ') — change connection';
        if (status) status.textContent = 'Connected to ' + (health.districtName || 'District Hub') + ' (' + clsWord + ' loaded).';
      } catch (err) {
        if (revision !== sourceRevision) return;
        if (status) status.textContent = 'Could not connect: ' + ((err && err.message) || 'check URL and district token');
      }
    }

    // A directory handle lives only in this tab. Each scan goes through
    // the same validation and deduplication as the ordinary file picker.
    var folderWatch = null;
    var rosterRevision = 0;
    function stopFolderWatch() {
      if (!folderWatch) return;
      root.clearInterval(folderWatch.timer);
      folderWatch = null;
      sourceRevision++;
      $('dc-rescan-folder').hidden = true;
      $('dc-stop-folder').hidden = true;
      $('dc-folder-status').textContent = 'Stopped checking the folder. The last results stay on screen.';
    }

    async function scanFolder(watch, manual) {
      if (!watch || watch !== folderWatch || watch.busy || (!manual && document.hidden)) return;
      watch.busy = true;
      var files = [], keys = [];
      async function collect(dir, prefix, depth) {
        for await (var item of dir.values()) {
          if (watch !== folderWatch || files.length > reader.MAX_FILES) break;
          if (!item.name || item.name[0] === '.') continue;
          if (item.kind === 'directory' && depth < 4) {
            await collect(item, prefix + item.name + '/', depth + 1);
          } else if (item.kind === 'file' && /\.(?:csv|json)$/i.test(item.name)) {
            var file = await item.getFile();
            files.push(file);
            keys.push([prefix + item.name, file.size, file.lastModified]);
          }
        }
      }
      try {
        await collect(watch.dir, '', 0);
        if (watch !== folderWatch) return;
        if (files.length > reader.MAX_FILES) {
          stopFolderWatch();
          $('dc-folder-status').textContent = 'Choose a smaller folder with up to ' + reader.MAX_FILES + ' results files.';
          return;
        }
        var key = JSON.stringify(keys.sort());
        if (files.length && (manual || watch.key !== key)) {
          await handleDroppedFiles(files, watch);
          if (watch !== folderWatch) return;
        }
        watch.key = key;
        $('dc-folder-status').textContent = (files.length ? 'Checked ' + files.length + (files.length === 1 ? ' file.' : ' files.') : 'No results files found. The current view is unchanged.') + ' Checking every minute while this page is visible.';
      } catch (_) {
        if (watch !== folderWatch) return;
        stopFolderWatch();
        $('dc-folder-status').textContent = 'Could not read that folder. Choose it again or open individual class files.';
      } finally { watch.busy = false; }
    }

    function clearRoster() {
      rosterRevision++;
      $('dc-start-class').hidden = true;
      $('dc-ready-codes').textContent = '';
      $('dc-roster-title').textContent = 'Class roster';
      $('dc-roster-status').textContent = '';
      $('dc-roster-codes').value = '';
      ['dc-start-reading', 'dc-start-math'].forEach(function (id) { $(id).removeAttribute('href'); });
    }

    function showRoster(parsed) {
      if (!parsed || !parsed.ok || !parsed.entries.length) {
        $('dc-roster-status').textContent = (parsed && parsed.error) || 'Choose a code list or a Packets class. Use Open class files for results.';
        return;
      }
      stopFolderWatch();
      sourceRevision++;
      state.liveMode = false;
      state.activeClassId = '';
      renderDataset(null);
      syncQrOptionAvailability();
      clearRoster();
      var entries = parsed.entries;
      $('dc-roster-title').textContent = (parsed.className || 'Class roster') + ' · ' + entries.length + (entries.length === 1 ? ' student' : ' students');
      $('dc-ready-codes').textContent = entries.map(function (row) { return row.code; }).join(' · ');
      function setLaunch(id, page, prop) {
        var roster = entries.map(function (row) {
          return encodeURIComponent(row.code) + ':' + (row[prop] || 'place');
        }).join(',');
        $(id).href = page + '#zen=1&roster=' + roster;
      }
      setLaunch('dc-start-reading', 'packets-pathway.html', 'readingStep');
      setLaunch('dc-start-math', 'packets-math-pathway.html', 'mathStep');
      $('dc-start-class').hidden = false;
      $('dc-local-tools').open = false;
      $('dc-local-status').textContent = 'Roster ready. Codes are not counted as practice results.';
      $('dc-roster-title').focus();
    }

    // A saved class export contains only checked sessions, never a hub
    // configuration, an access token or a folder handle.
    var localSessions = null, loadedResults = null;
    function importKey(session) {
      return session._normalizedBackpack ? session.kind + ':' + session.sessionId : session.sessionId;
    }
    function showLocalExports(sessions) {
      // Backpacks can share a view with ordinary results. Results bundles cannot
      // preserve their daily logs, so never save a partial bundle as the whole class.
      localSessions = sessions && sessions.length ? sessions : null;
      loadedResults = localSessions && sessions.every(function (s) {
        return !s._normalizedBackpack && s.sessionId;
      }) ? sessions : null;
      if ($('dc-local-exports')) $('dc-local-exports').hidden = !localSessions;
      if ($('dc-save-snapshot')) $('dc-save-snapshot').hidden = !loadedResults;
      if ($('dc-handoff-to-results')) $('dc-handoff-to-results').hidden = !loadedResults;
      var open = $('dc-drop-files');
      var openBtn = $('dc-import-files-btn');
      var openLabel = localSessions ? 'Open a different class' : 'Open class files (CSV or JSON)';
      if (open && open.labels && open.labels[0]) open.labels[0].textContent = openLabel;
      if (openBtn) openBtn.textContent = openLabel;
    }
    function sendClassFile(filename, raw, page, hash) {
      var api = root.AlloPacketHandoff;
      var status = $('dc-local-status');
      if (!api || typeof api.redirect !== 'function' || !root.TextEncoder) {
        if (status) status.textContent = 'Could not open the next page. Save the file and open it there.';
        return;
      }
      var bytes = new root.TextEncoder().encode(raw);
      api.redirect({ name: filename, bytes: bytes.buffer }, page, hash).catch(function () {
        if (status) status.textContent = 'Could not transfer the file. Save it and open it on the next page.';
      });
    }
    function localExport(transfer) {
      if (!loadedResults) return;
      var bundle = reader.makeBundle({ sessions: loadedResults, savedLocal: new Date().toISOString() });
      var payload = JSON.stringify(bundle);
      if (transfer) sendClassFile('class-results.json', payload, 'packets-results.html', '#import-results');
      else downloadBlob('class-results-' + localDateIso() + '.json', payload, 'application/json;charset=utf-8');
    }
    function openClassStudy() {
      var current = state.dataset && state.dataset.classDashboards[state.activeClassId];
      if (!current || !current.students || !current.students.length) return;
      var codes = current.students.map(function (st) { return { code: st.code }; });
      sendClassFile('class-codes.json', JSON.stringify({
        kind: 'alloflow-educator-handoff/1', classId: 'selected',
        className: (current.classInfo && current.classInfo.name) || 'Class',
        snapshot: { classDashboards: { selected: { domain: current.domain, students: codes } } }
      }), 'packets-rti.html', '#class-roster');
    }

    function setupClassFiles() {
      if (!$('dc-local-tools')) return;
      $('dc-save-snapshot').addEventListener('click', function () { localExport(false); });
      $('dc-handoff-to-results').addEventListener('click', function () { localExport(true); });
      $('dc-handoff-to-rti').addEventListener('click', openClassStudy);
      var choose = $('dc-open-class-folder');
      if (typeof root.showDirectoryPicker !== 'function') {
        choose.hidden = true;
        $('dc-folder-help').textContent = 'This browser supports individual files. Use Open class files to choose several results at once.';
      } else {
        choose.addEventListener('click', async function () {
          var rev = sourceRevision;
          try {
            var dir = await root.showDirectoryPicker({ mode: 'read' });
            if (rev !== sourceRevision) return;
            stopFolderWatch();
            sourceRevision++;
            var watch = folderWatch = { dir: dir, key: '', busy: false };
            $('dc-folder-status').textContent = 'Checking the class folder…';
            $('dc-rescan-folder').hidden = false;
            $('dc-stop-folder').hidden = false;
            watch.timer = root.setInterval(function () { scanFolder(watch, false); }, 60000);
            await scanFolder(watch, true);
          } catch (e) {
            if (rev === sourceRevision && (!e || e.name !== 'AbortError')) {
              $('dc-folder-status').textContent = 'Choose a folder you can read, or open individual class files.';
            }
          }
        });
      }
      $('dc-stop-folder').addEventListener('click', function () { stopFolderWatch(); choose.focus(); });
      $('dc-rescan-folder').addEventListener('click', function () { if (folderWatch) scanFolder(folderWatch, true); });
      $('dc-roster-start-btn').addEventListener('click', function () {
        showRoster(parseDay1RosterText($('dc-roster-codes').value, 'roster.txt'));
      });
      $('dc-roster-file').addEventListener('change', async function (e) {
        var file = e.target.files && e.target.files[0];
        e.target.value = '';
        if (!file) return;
        var rev = ++rosterRevision, source = sourceRevision;
        try {
          if (file.size > 1024 * 1024) throw new Error();
          var text = await file.text();
          if (rev === rosterRevision && source === sourceRevision) showRoster(parseDay1RosterText(text, file.name));
        } catch (_) {
          if (rev === rosterRevision) $('dc-roster-status').textContent = 'Choose a readable roster smaller than 1 MB.';
        }
      });
      $('dc-close-roster').addEventListener('click', function () {
        clearRoster();
        $('dc-local-status').textContent = 'Roster cleared.';
        $('dc-local-tools').open = true;
        $('dc-roster-codes').focus();
      });
    }

    async function handleDroppedFiles(fileList, watch, append) {
      if (watch && watch !== folderWatch) return;
      if (!watch) stopFolderWatch();
      var status = $('dc-local-status');
      if (!reader || typeof reader.read !== 'function') {
        if (status) status.textContent = 'The local Results reader did not load. Reopen the complete Packets folder.';
        return;
      }
      if (fileList.length > reader.MAX_FILES) {
        if (status) status.textContent = 'Choose at most ' + reader.MAX_FILES + ' files at a time.';
        return;
      }
      if (append && !localSessions) return;
      var revision = ++sourceRevision, byId = new Map(), omitted = 0;
      if (append) localSessions.forEach(function (session) { byId.set(importKey(session), session); });
      for (var i = 0; i < fileList.length; i += 1) {
        var f = fileList[i];
        if (f.size > reader.MAX_BYTES) { omitted++; continue; }
        var rawText;
        try { rawText = await f.text(); } catch (_) { omitted++; continue; }
        if (revision !== sourceRevision) return;
        var rawObj = rawText && rawText.trim().charAt(0) === '{' ? safeParseJsonObj(rawText) : null;
        if (!watch && !append && fileList.length === 1 && rawObj && rawObj.kind === 'alloflow-packets-class') {
          var roster = parsePacketsClassRosterJson(rawText);
          if (roster) { showRoster(roster); return; }
        }
        var bpSess = rawObj && !rawObj._normalizedBackpack ? normalizeDroppedBackpack(rawObj, 'bp-' + String(rawObj.learnerCode || rawObj.learner || 'learner') + '-' + (rawObj.updatedAt || rawObj.exportedAt || f.name || i)) : null;
        if (bpSess) {
          if (byId.has(importKey(bpSess))) { omitted++; continue; }
          if (byId.size >= reader.MAX_SESSIONS) {
            if (status) status.textContent = 'Too many sessions for one report. Choose up to ' + reader.MAX_SESSIONS + '.';
            return;
          }
          byId.set(importKey(bpSess), bpSess);
          continue;
        }
        var parsed;
        try { parsed = await reader.read(rawText, { name: f.name, lastModified: f.lastModified }); }
        catch (_) { omitted++; continue; }
        if (revision !== sourceRevision) return;
        if (!parsed || !parsed.ok) { omitted++; continue; }
        var incoming = parsed.bundle ? parsed.bundle.sessions : parsed.sessions;
        var rawIsMath = Boolean(rawObj && detectSessionDomain(rawObj) === 'math');
        for (var s of incoming) {
          var sid = s && (s.sessionId || s.sid);
          if (!sid || s.integrity === 'changed' || !String(s.learner || '').trim()) { omitted++; continue; }
          if (!s.sessionId) s = Object.assign({}, s, { sessionId: sid });
          if (rawIsMath) {
            s = Object.assign({}, s, {
              domain: 'math',
              activity: rawObj.activity || s.activity || 'guided_math_pathway',
              currentStep: clampStepForDomain(rawObj.currentStep || (rawObj.packet && rawObj.packet.pathwayStep) || s.pathwayStep || 1, 'math'),
              weeklyGoalMin: Number(rawObj.weeklyGoalMin) || 45,
              activeMs: rawObj.activeMs || rawObj.durationMs || (s.activeS != null ? s.activeS * 1000 : 0),
              needsTeacherAlerts: Array.isArray(rawObj.needsTeacherAlerts) ? rawObj.needsTeacherAlerts : [],
            });
          }
          var prior = byId.get(s.sessionId);
          if (prior) {
            omitted++;
            if (s.integrity !== 'ok' || (prior.integrity === 'ok' && !(prior.qrShort && !s.qrShort))) continue;
          } else if (byId.size >= reader.MAX_SESSIONS) {
            if (status) status.textContent = 'Too many sessions for one report. Choose up to ' + reader.MAX_SESSIONS + '.';
            return;
          }
          byId.set(s.sessionId, s);
        }
      }
      if (revision !== sourceRevision) return;
      var sessions = Array.from(byId.values());
      if (!sessions.length) {
        if (status) status.textContent = 'No usable coded sessions. Check for missing learner codes, changed files or invalid CSV or JSON. The current view is unchanged.';
        return;
      }
      clearMailboxPage();
      state.liveMode = false;
      syncQrOptionAvailability();
      clearRoster();
      // Typing and STEM have their own metrics. Never count them toward a pathway's weekly minutes.
      var typing = sessions.filter(isTypingResult);
      var pathways = sessions.filter(function (s) { return !isTypingResult(s) && !isStemResult(s); });
      var localBoard = sessions.length ? buildLocalBoardFromSessions(sessions) : null;
      state.activeClassId = localBoard && localBoard.classes.length ? localBoard.classes[0].id : '';
      renderDataset(localBoard);
      if (typing.length) renderTyping(typing, !pathways.length);
      showLocalExports(sessions);
      var localMsg = 'Loaded ' + sessions.length + (sessions.length === 1 ? ' session' : ' sessions') + ' offline.' + (omitted ? ' Skipped ' + omitted + ' invalid, uncoded, changed or duplicate entries.' : '') +
        (loadedResults ? '' : ' Keep the original Backpacks to reopen these results.') +
        (sessions.some(isStemResult) ? (loadedResults ? ' Review STEM work in Add up results.' : ' Open the STEM files separately in Add up results.') : '');
      if (status) status.textContent = localMsg;
      setInlineActionStatus('dc-import-files-btn', localMsg);
    }

    async function handleExportRtiCsv() {
      if (state.liveMode && syncClient && syncClient.isConfigured()) {
        try {
          var liveCsv = await syncClient.exportRtiCsv(state.activeClassId ? { classId: state.activeClassId } : null);
          downloadBlob('district-rti-export.csv', liveCsv, 'text/csv;charset=utf-8');
          return;
        } catch (_) {}
      }
      exportConsolidatedCsv();
    }

    async function handleOneRosterImport() {
      var status = $('dc-or-status');
      if (!state.liveMode || !syncClient || !syncClient.isConfigured()) {
        if (status) status.textContent = 'Connect to your live District Hub with an admin or principal token first to import OneRoster CSV files.';
        return;
      }
      async function readFileInput(id) {
        var inp = $(id);
        return (inp && inp.files && inp.files[0]) ? inp.files[0].text() : '';
      }
      try {
        var payload = {
          orgsCsv: await readFileInput('dc-or-orgs'),
          classesCsv: await readFileInput('dc-or-classes'),
          usersCsv: await readFileInput('dc-or-users'),
          enrollmentsCsv: await readFileInput('dc-or-enr'),
        };
        if (!payload.usersCsv && !payload.classesCsv) {
          if (status) status.textContent = 'Select at least users.csv or classes.csv to import.';
          return;
        }
        var res = await syncClient.importOneRosterCsv(payload);
        if (res && res.binderLookupCsv) {
          downloadBlob('teacher-binder-lookup.csv', res.binderLookupCsv, 'text/csv;charset=utf-8');
        }
        if (status) status.textContent = 'Imported ' + (res.imported.students || 0) + ' students across ' + (res.imported.classes || 0) + ' classes. Downloaded offline Teacher Binder Lookup CSV.';
        await connectLiveHub();
      } catch (err) {
        if (status) status.textContent = 'Import failed: ' + ((err && err.message) || 'check CSV headers and admin token.');
      }
    }

    execViews.forEach(function (ev, i) {
      var eBtn = $('dc-exec-tab-' + ev);
      if (!eBtn) return;
      eBtn.addEventListener('click', function () { setExecTab(ev); });
      eBtn.addEventListener('keydown', function (event) {
        if (event.altKey || event.metaKey || event.ctrlKey) return;
        var next;
        if (event.key === 'Home') next = 0;
        else if (event.key === 'End') next = execViews.length - 1;
        else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
          var stepDir = event.key === 'ArrowRight' ? 1 : -1;
          if (typeof getComputedStyle === 'function' && getComputedStyle(eBtn).direction === 'rtl') stepDir = -stepDir;
          next = (i + stepDir + execViews.length) % execViews.length;
        } else return;
        event.preventDefault();
        setExecTab(execViews[next], { focusTab: true });
      });
    });
    if (root && root.addEventListener) {
      root.addEventListener('hashchange', function () { applyExecHash(); });
    }
    views.forEach(function (t, i) {
      var btn = $('dc-tab-' + t);
      if (!btn) return;
      btn.addEventListener('click', function () { setTab(t); });
      btn.addEventListener('keydown', function (event) {
        if (event.altKey || event.metaKey || event.ctrlKey) return;
        var next;
        if (event.key === 'Home') next = 0;
        else if (event.key === 'End') next = views.length - 1;
        else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
          var step = event.key === 'ArrowRight' ? 1 : -1;
          if (getComputedStyle(btn).direction === 'rtl') step = -step;
          next = (i + step + views.length) % views.length;
        } else return;
        event.preventDefault();
        setTab(views[next]);
        $('dc-tab-' + views[next]).focus();
      });
    });
    if ($('dc-class-select')) {
      $('dc-class-select').addEventListener('change', function (e) {
        stopLivePulse();
        state.activeClassId = e.target.value;
        if (state.dataset) renderDataset(state.dataset);
      });
    }
    if ($('dc-hub-mode')) {
      $('dc-hub-mode').addEventListener('change', syncModeUi);
      $('dc-hub-mode').addEventListener('change', clearMailboxPage);
      syncModeUi();
    }
    if ($('dc-hub-url')) $('dc-hub-url').addEventListener('input', clearMailboxPage);
    if ($('dc-mailbox-more')) $('dc-mailbox-more').addEventListener('click', function () {
      pullClassMailbox($('dc-hub-url').value, $('dc-hub-token').value, true);
    });
    if ($('dc-connect-btn')) $('dc-connect-btn').addEventListener('click', connectLiveHub);
    if ($('dc-save-snapshot-btn')) $('dc-save-snapshot-btn').addEventListener('click', saveLocalSnapshot);
    if ($('dc-disconnect-btn')) {
      $('dc-disconnect-btn').addEventListener('click', function () {
        clearMailboxPage();
        stopFolderWatch();
        sourceRevision++;
        if (syncClient) syncClient.configure(null);
        state.liveMode = false;
        state.sourceKind = '';
        state.loadedSessions = [];
        if ($('dc-hub-token')) $('dc-hub-token').value = '';
        if (hubSummary) hubSummary.textContent = hubPrompt;
        if (state.dataset && state.dataset.source === 'live' && $('dc-local-status')) {
          $('dc-local-status').textContent = 'Disconnected. Showing the last results loaded from the hub.';
        }
        stopLivePulse(true);
        syncQrOptionAvailability();
        syncSnapshotButton();
        if ($('dc-connect-status')) $('dc-connect-status').textContent = 'Disconnected from hub.';
      });
    }
    setupClassFiles();
    if ($('dc-load-demo')) {
      $('dc-load-demo').addEventListener('click', function () {
        clearMailboxPage();
        stopFolderWatch();
        clearRoster();
        sourceRevision++;
        state.liveMode = false;
        state.sourceKind = 'demo';
        state.loadedSessions = [];
        syncQrOptionAvailability();
        syncSnapshotButton();
        state.activeClassId = 'cls_rm104';
        renderDataset(buildSampleSchoolDataset());
        if ($('dc-source-fold')) $('dc-source-fold').open = false;
        if ($('dc-local-status')) $('dc-local-status').textContent = 'Viewing sample data. Use the Class menu to switch between classes.';
        setInlineActionStatus('dc-load-demo', 'Sample demo loaded (12 students).');
        announce('Loaded sample school demo locally.');
      });
    }
    if ($('dc-import-files-btn') && $('dc-drop-files')) {
      $('dc-import-files-btn').addEventListener('click', function () {
        $('dc-drop-files').click();
      });
    }
    if ($('dc-add-files')) {
      $('dc-add-files').addEventListener('change', function (e) {
        if (e.target.files && e.target.files.length) handleDroppedFiles(Array.from(e.target.files), null, true);
        e.target.value = '';
      });
    }
    if ($('dc-drop-files')) {
      $('dc-drop-files').disabled = false;
      $('dc-drop-files').addEventListener('change', function (e) {
        if (e.target.files && e.target.files.length) handleDroppedFiles(Array.from(e.target.files));
        e.target.value = '';
      });
    }
    // Use the same local reader, validation, and de-duplication as the file picker.
    var handoff = root.AlloPacketHandoff;
    if (handoff && root.location.hash === handoff.RESULTS_HASH) {
      var initialRevision = sourceRevision;
      try { root.history.replaceState(null, '', root.location.pathname + root.location.search); } catch (_) {}
      handoff.take().then(function (result) {
        if (initialRevision !== sourceRevision) return;
        if (!result || !result.bytes) {
          $('dc-local-status').textContent = 'The saved results are no longer waiting. Open the CSV or JSON files here.';
          return;
        }
        return handleDroppedFiles([new root.File([result.bytes], result.name || 'results.json')]);
      }).catch(function () {
        if (initialRevision === sourceRevision) $('dc-local-status').textContent = 'Could not open the saved results. Choose your CSV or JSON files here.';
      });
    }

    function stopLivePulse(redraw) {
      if (state.pulseTimer) clearInterval(state.pulseTimer.id);
      state.pulseTimer = null;
      state.livePulse = null;
      if (redraw && state.dataset) renderPulseBar(state.dataset.classDashboards[state.activeClassId], null);
    }
    if (root && root.addEventListener) root.addEventListener('pagehide', function () {
      stopFolderWatch();
      if (state.pulseTimer) stopLivePulse(true);
    });
    function toggleLivePulse() {
      if (state.pulseTimer) return stopLivePulse(true);
      if (!state.liveMode || !syncClient || !syncClient.isConfigured() || !state.activeClassId) return;
      // The object also identifies this run. A delayed response from a previous
      // class, connection or page visit must never replace the current counts.
      var run = { busy: false }, classId = state.activeClassId;
      async function tickPulse() {
        if (state.pulseTimer !== run || run.busy || !state.liveMode || !syncClient.isConfigured()) return;
        run.busy = true;
        try {
          var resp = await syncClient.getClassPulse(classId);
          if (state.pulseTimer !== run || !resp || !resp.pulse) return;
          state.livePulse = resp.pulse;
          renderPulseBar(state.dataset.classDashboards[classId], resp.pulse);
        } catch (_) {
          // Keep the last snapshot available for the next refresh.
        } finally { run.busy = false; }
      }
      state.pulseTimer = run;
      run.id = setInterval(tickPulse, 15000);
      renderPulseBar(state.dataset.classDashboards[classId], null);
      tickPulse();
    }

    async function renderMtssPacket() {
      var host = $('dc-badges-sheet');
      if (!host || !state.dataset) return;
      var revision = clearPrintPreview();
      var pkt = null;
      if (state.liveMode && syncClient && syncClient.isConfigured()) {
        try {
          var schId = state.dataset.schoolBoard && state.dataset.schoolBoard.school ? state.dataset.schoolBoard.school.id : '';
          var resp = await syncClient.getMtssPacket(schId);
          if (resp && resp.packet) pkt = resp.packet;
        } catch (_) {}
      }
      if (revision !== printRevision) return;
      if (!pkt) {
        var allSt = [];
        Object.keys(state.dataset.classDashboards || {}).forEach(function (cid) {
          ((state.dataset.classDashboards[cid] && state.dataset.classDashboards[cid].students) || []).forEach(function (s) { allSt.push(s); });
        });
        var sc = { on_pace: 0, boost_minutes: 0, targeted_5min_di: 0, specialist_checkin: 0 };
        allSt.forEach(function (s) {
          var alN = (s.needsTeacherAlerts || []).length;
          var g = s.supportGroup || (alN >= 2 ? 'specialist_checkin' : (alN === 1 ? 'targeted_5min_di' : (s.usageStatus === 'needs_minutes' ? 'boost_minutes' : 'on_pace')));
          sc[g] = (sc[g] || 0) + 1;
        });
        var oralLogged = allSt.filter(function (s) { return s.latestWcpm != null; });
        var avgWcpm = oralLogged.length ? Math.round(oralLogged.reduce(function (a, b) { return a + Number(b.latestWcpm || 0); }, 0) / oralLogged.length) : null;
        pkt = {
          schoolName: (state.dataset.schoolBoard && state.dataset.schoolBoard.school && state.dataset.schoolBoard.school.name) || 'Building Summary',
          studentCount: allSt.length,
          coreCount: allSt.filter(function (s) { return s.domain !== 'math' && Number(s.currentStep || 1) <= 10; }).length,
          readingStudioCount: allSt.filter(function (s) { return s.domain !== 'math' && Number(s.currentStep || 1) >= 11; }).length,
          mathCount: allSt.filter(function (s) { return s.domain === 'math'; }).length,
          usageMetPct: (state.dataset.schoolBoard && state.dataset.schoolBoard.usageMetPct) || 0,
          supportCounts: sc,
          crossClassDiGroups: (state.dataset.schoolBoard && state.dataset.schoolBoard.topSkillGroups) || [],
          oralFluencySummary: { loggedCount: oralLogged.length, avgWcpm: avgWcpm },
          l1EquityNote: 'Review multilingual learners\' home-language transfer notes (3-min contrastive listening) before changing intervention tier.',
          disclaimer: 'Criterion-referenced MTSS data-team brief — informal instructional monitoring, not a standardized norm or formal diagnosis.',
        };
      }
      clear(host);
      host.hidden = false;
      host.setAttribute('data-mtss-packet', '1');
      host.appendChild(el('h2', '', 'MTSS Data-Team Brief — ' + pkt.schoolName));
      var genDate = pkt.generatedAt ? String(pkt.generatedAt).slice(0, 10) : localDateIso();
      var paceW = $('dc-pace-weeks') ? Math.max(1, Math.min(8, Math.round(Number($('dc-pace-weeks').value) || 3))) : 3;
      host.appendChild(el('p', 'hint dc-mtss-meta', 'Generated ' + genDate + ' · Building Scope: ' + pkt.schoolName + ' · Local Seasonal Pace Target: 1 step every ' + paceW + ' weeks · ' + pkt.disclaimer));

      var mGrid = el('div', 'dc-mtss-grid');
      var studioCount = pkt.readingStudioCount != null ? pkt.readingStudioCount : (pkt.powerUpCount || 0);
      var monitoredParts = [pkt.coreCount + ' Core', studioCount + ' Reading Studio (Steps 11–16)'];
      if (pkt.mathCount) monitoredParts.push(pkt.mathCount + ' Math (Steps 1–20)');
      [
        ['Total Monitored', pkt.studentCount + ' learners (' + monitoredParts.join(' · ') + ')'],
        ['Weekly Goal Met', pkt.usageMetPct + '% of building'],
        ['Support Grouping', 'On Pace: ' + pkt.supportCounts.on_pace + ' · Boost Weekly Minutes: ' + pkt.supportCounts.boost_minutes + ' · 5-Min DI: ' + pkt.supportCounts.targeted_5min_di + ' · Specialist: ' + pkt.supportCounts.specialist_checkin],
        ['Oral Fluency (WCPM)', pkt.oralFluencySummary.loggedCount + ' logged' + (pkt.oralFluencySummary.avgWcpm != null ? (' · Avg ' + pkt.oralFluencySummary.avgWcpm + ' WCPM') : '')],
      ].forEach(function (pair) {
        var box = el('div', 'dc-kpi');
        box.appendChild(el('div', 'dc-kpi-label', pair[0]));
        box.appendChild(el('p', '', pair[1]));
        mGrid.appendChild(box);
      });
      host.appendChild(mGrid);
      host.appendChild(el('p', 'dc-equity-callout', 'Multilingual Equity Check: ' + pkt.l1EquityNote));
      if (pkt.crossClassDiGroups && pkt.crossClassDiGroups.length) {
        host.appendChild(el('h3', '', 'Cross-Classroom 5-Minute DI Priority Groups'));
        var ul = el('ul');
        pkt.crossClassDiGroups.forEach(function (g) {
          var groupCount = Array.isArray(g.students) ? g.students.length : Number(g.studentCount || 0);
          ul.appendChild(el('li', '', 'Step ' + g.step + ' (' + g.skillName + ') — ' + groupCount + (groupCount === 1 ? ' learner: ' : ' learners: ') + (g.students || []).map(function (x) { return x.displayAlias || x.code; }).join(', ')));
        });
        host.appendChild(ul);
      }
      var row = el('div', 'dc-actions dc-no-print');
      var pr = el('button', 'dc-btn dc-btn-primary', 'Print MTSS Data-Team Packet');
      pr.type = 'button';
      pr.addEventListener('click', function () { window.print(); });
      var dlBriefBtn = el('button', 'dc-btn', 'Download MTSS Executive Brief (.html)');
      dlBriefBtn.type = 'button';
      dlBriefBtn.id = 'dc-download-mtss-html';
      dlBriefBtn.addEventListener('click', function () {
        var stepDist = (state.dataset && state.dataset.schoolBoard && state.dataset.schoolBoard.stepDistribution) || {};
        var html = buildMtssExecutiveBriefHtml(pkt, stepDist, paceW);
        var slug = String(pkt.schoolName || 'building').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'building';
        announce(downloadBlob('mtss-executive-brief-' + slug + '.html', html, 'text/html;charset=utf-8')
          ? 'Downloaded MTSS executive brief for ' + pkt.schoolName + '.'
          : 'The brief could not be saved. Check your download settings.');
      });
      var copyHuddleBtn = el('button', 'dc-btn', 'Copy Principal Huddle Summary');
      copyHuddleBtn.type = 'button';
      copyHuddleBtn.id = 'dc-copy-mtss-brief';
      copyHuddleBtn.addEventListener('click', function () {
        var txt = formatPrincipalHuddleSummary(pkt, paceW);
        copyHuddleBtn.setAttribute('data-copied-summary', txt);
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          Promise.resolve(navigator.clipboard.writeText(txt)).then(function () {
            copyHuddleBtn.textContent = 'Copied Huddle Summary!';
            announce('Copied Principal Huddle Summary to clipboard.');
          }).catch(function () {
            copyHuddleBtn.textContent = 'Summary Ready';
          });
        } else {
          copyHuddleBtn.textContent = 'Summary Ready';
        }
      });
      var hd = el('button', 'dc-btn', 'Hide Packet');
      hd.type = 'button';
      hd.addEventListener('click', function () { host.hidden = true; });
      row.appendChild(pr);
      row.appendChild(dlBriefBtn);
      row.appendChild(copyHuddleBtn);
      row.appendChild(hd);
      host.appendChild(row);
      announce('Prepared MTSS Data-Team brief for ' + pkt.schoolName + '.');
      setInlineActionStatus('dc-print-mtss', 'Prepared MTSS brief for ' + pkt.schoolName + '.');
      scrollIntoViewRespectingMotion(host, { block: 'nearest' });
    }

    if ($('dc-export-csv')) $('dc-export-csv').addEventListener('click', exportConsolidatedCsv);
    if ($('dc-export-rti')) $('dc-export-rti').addEventListener('click', handleExportRtiCsv);
    if ($('dc-print-mtss')) $('dc-print-mtss').addEventListener('click', renderMtssPacket);
    if ($('dc-pace-weeks')) {
      try {
        var savedPace = window.sessionStorage && window.sessionStorage.getItem('alloflow-dc-pace-weeks');
        if (savedPace && Number(savedPace) >= 1 && Number(savedPace) <= 8) $('dc-pace-weeks').value = String(Math.round(Number(savedPace)));
      } catch (_) {}
      var syncPaceLabel = function () {
        var n = Math.max(1, Math.min(8, Math.round(Number($('dc-pace-weeks').value) || 3)));
        $('dc-pace-weeks').value = String(n);
        if ($('dc-pace-label')) $('dc-pace-label').textContent = 'Current local target: 1 step every ' + n + ' week' + (n === 1 ? '' : 's') + ' (criterion-referenced)';
        try { if (window.sessionStorage) window.sessionStorage.setItem('alloflow-dc-pace-weeks', String(n)); } catch (_) {}
      };
      syncPaceLabel();
      $('dc-pace-weeks').addEventListener('change', syncPaceLabel);
    }
    if ($('dc-or-import-btn')) $('dc-or-import-btn').addEventListener('click', handleOneRosterImport);
    if ($('dc-open-kiosk')) $('dc-open-kiosk').addEventListener('click', openChromebookKiosk);
    if ($('dc-print-badges')) $('dc-print-badges').addEventListener('click', renderCodeCards);
    if ($('dc-roster-search')) {
      $('dc-roster-search').addEventListener('input', function (e) {
        state.rosterQuery = String(e.target.value || '');
        if (state.dataset && state.dataset.classDashboards[state.activeClassId]) {
          renderClassPanel(state.dataset.classDashboards[state.activeClassId]);
        }
      });
    }
    if ($('dc-roster-filter')) {
      $('dc-roster-filter').addEventListener('change', function (e) {
        state.rosterFilter = String(e.target.value || 'all');
        if (state.dataset && state.dataset.classDashboards[state.activeClassId]) {
          renderClassPanel(state.dataset.classDashboards[state.activeClassId]);
          var fTxt = ($('dc-roster-count') && $('dc-roster-count').textContent) || state.rosterFilter;
          setInlineActionStatus('dc-roster-filter', 'Showing: ' + fTxt + '.');
          announce('Filtered classroom roster: ' + fTxt + '.');
        }
      });
    }
    if ($('dc-roster-sort')) {
      $('dc-roster-sort').addEventListener('change', function (e) {
        state.rosterSort = String(e.target.value || 'code');
        if (state.dataset && state.dataset.classDashboards[state.activeClassId]) {
          renderClassPanel(state.dataset.classDashboards[state.activeClassId]);
          announce('Sorted classroom roster by ' + state.rosterSort + '.');
        }
      });
    }
    function filteredRosterCsv(rowsList) {
      var head = ['learner_code', 'current_step', 'weekly_minutes', 'weekly_goal_min', 'usage_status', 'first_try_pct', 'oral_wcpm', 'needs_5min_di', 'untimed_accuracy_pct'];
      var lines = [head.join(',')];
      rowsList.forEach(function (st) {
        var alertsStr = (st.needsTeacherAlerts || []).map(function (a) { return 'Step ' + a.step + ' ' + (a.skillName || ''); }).join('; ');
        lines.push([
          st.displayAlias || st.code,
          st.currentStep,
          st.weeklyMinutes,
          st.weeklyGoalMin,
          st.usageStatus,
          st.firstTryPct != null ? st.firstTryPct : '',
          st.oralObservations && st.latestWcpm != null ? st.latestWcpm : '',
          alertsStr,
          st.latestUntimedAccuracy != null ? st.latestUntimedAccuracy : '',
        ].map(csvCell).join(','));
      });
      return lines.join('\n') + '\n';
    }

    if ($('dc-export-filtered-csv')) {
      $('dc-export-filtered-csv').addEventListener('click', function () {
        var rowsList = Array.isArray(state.lastFilteredStudents) ? state.lastFilteredStudents : [];
        downloadBlob('filtered-roster-' + String(state.rosterFilter || 'all') + '.csv', filteredRosterCsv(rowsList), 'text/csv;charset=utf-8');
        setInlineActionStatus('dc-export-filtered-csv', 'Exported ' + rowsList.length + ' filtered learners.');
        announce('Exported filtered roster CSV (' + rowsList.length + ' learners).');
      });
    }
    function populateNoteLanguageSelect() {
      var sel = $('dc-note-lang');
      if (!sel) return;
      var prev = normalizeCaregiverLang(sel.value || 'en');
      clear(sel);
      var bi = root && root.AlloPacketStationBilingual;
      getCaregiverLanguages().forEach(function (code) {
        var meta = CAREGIVER_LANG_META[code] || CAREGIVER_LANG_META.en;
        var pack = (bi && typeof bi.getLanguagePack === 'function' && code !== 'en') ? bi.getLanguagePack(code) : null;
        var optLabel = meta.label;
        if (!optLabel && pack && pack.nativeName) optLabel = pack.nativeName + (pack.name ? (' (' + pack.name + ')') : '');
        var opt = el('option', '', optLabel || code);
        opt.value = code;
        if (code === prev) opt.selected = true;
        sel.appendChild(opt);
      });
      sel.value = prev;
    }

    function buildCaregiverNotesDocument(rowsList, opts) {
      var lang = normalizeCaregiverLang(opts && opts.lang);
      var meta = CAREGIVER_LANG_META[lang] || CAREGIVER_LANG_META.en;
      var dir = (CAREGIVER_RTL_LANGS[lang] || meta.dir === 'rtl') ? 'rtl' : 'ltr';
      var trendByCode = (opts && opts.trendByCode) || {};
      function escH(v) {
        return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
      }
      var dateStr = localDateIso();
      var pages = rowsList.map(function (st) {
        var curStep = Number(st.currentStep || 1);
        var isMathSt = st.domain === 'math';
        var tips;
        if (lang === 'en') {
          tips = isMathSt
            ? (curStep <= 4
              ? ['Play a 3-minute make-10 jump game ("Start at 7 — how many to reach 10?").', 'Group everyday items into tens and ones to practice place-value trading.']
              : (curStep <= 10
                ? ['Break larger products into friendly parts (e.g., 14 × 6 = 10 × 6 + 4 × 6).', 'Compare everyday fractions against 1/2 while cooking or measuring.']
                : ['Check positive and negative signs by hopping to 0 first on a quick number line.', 'Ask your student to plug their answer back into the equation to verify both sides match.']))
            : (curStep <= 4
              ? ['Play a 3-minute sound swap game ("Say cat — now change /c/ to /m/").', 'Point under each letter sound as your child blends short words aloud.']
              : (curStep <= 10
                ? ['Read a short page together: you read one paragraph smoothly, then they echo it.', 'When a longer word appears, cover the ending and spot the smaller base word first.']
                : ['Spot prefixes and roots in everyday words (re-, un-, -tion, struct, port).', 'Ask one open question after 5 minutes of reading: "What was the strongest clue or reason?"']));
        } else if (lang === 'es') {
          tips = isMathSt
            ? (curStep <= 4
              ? ['Practiquen 3 minutos de saltos al 10 en voz alta ("Si tenemos 7, ¿cuánto falta para 10?").', 'Usen objetos cotidianos para agrupar decenas y unidades (10 unidades = 1 decena).']
              : (curStep <= 10
                ? ['Dividan multiplicaciones en partes amigables (por ejemplo, 14 × 6 = 10 × 6 + 4 × 6).', 'Comparen fracciones usando 1/2 como punto de referencia en cocina o medidas.']
                : ['Verifiquen signos (+ y −) dando un salto hasta 0 primero en la recta numérica.', 'Pida que explique paso a paso cómo comprobó su respuesta al sustituir el valor en la ecuación.']))
            : (curStep <= 4
              ? ['Jueguen 3 minutos a cambiar sonidos ("Di sol — ahora cambia /s/ por /c/").', 'Señale debajo de cada sonido de letra mientras su estudiante une palabras cortas en voz alta.']
              : (curStep <= 10
                ? ['Lean juntos una página corta: usted lee un párrafo con calma y luego su estudiante lo repite.', 'Cuando aparezca una palabra larga, cubran el final y busquen primero la palabra base.']
                : ['Identifiquen prefijos y raíces en palabras cotidianas (re-, des-, -ción, port, struct).', 'Haga una pregunta abierta tras 5 minutos de lectura: "¿Cuál fue la pista o razón más fuerte?"']));
        } else {
          tips = isMathSt
            ? [meta.mathTip1 || CAREGIVER_LANG_META.en.mathTip1, meta.mathTip2 || CAREGIVER_LANG_META.en.mathTip2]
            : [meta.readTip1 || CAREGIVER_LANG_META.en.readTip1, meta.readTip2 || CAREGIVER_LANG_META.en.readTip2];
        }
        var heading = (isMathSt ? meta.mathHead : meta.readHead) + ' — ';
        var sub = escH(meta.dateLbl || 'Date:') + ' ' + escH(dateStr) + ' · ' + escH(isMathSt ? meta.subMath : meta.subRead);
        var stepLbl = isMathSt ? meta.stepMath : meta.stepRead;
        var stepWord = (meta.stepWord || 'Step') + ' ';
        var minLbl = meta.minLbl || 'Weekly Active Practice:';
        var minUnit = ' ' + (meta.minOf || 'of') + ' ';
        var minEnd = ' ' + (meta.minEnd || 'minutes');
        var ideasTitle = meta.ideas || '5-Minute At-Home Ideas';
        var trendHtml = trendByCode[st.code]
          ? ('<br><strong>' + escH(meta.prog || 'Progress Note:') + '</strong> ' + escH(trendByCode[st.code]))
          : '';
        return [
          '<article class="note-page">',
          '<h1>' + escH(heading) + escH(st.displayAlias || st.code) + '</h1>',
          '<small>' + sub + '</small>',
          '<div class="box"><strong>' + escH(stepLbl) + '</strong> ' + escH(stepWord) + escH(curStep) + '<br><strong>' + escH(minLbl) + '</strong> ' + escH(st.weeklyMinutes) + escH(minUnit) + escH(st.weeklyGoalMin) + escH(minEnd) + trendHtml + '</div>',
          '<div class="box"><strong>' + escH(ideasTitle) + '</strong><ul><li>' + escH(tips[0]) + '</li><li>' + escH(tips[1]) + '</li></ul></div>',
          '</article>',
        ].join('\n');
      }).join('\n');
      var docTitle = meta.docTitle || 'Class Caregiver Progress Notes';
      var useCvd = !!(opts && opts.cvdPalette != null ? opts.cvdPalette : state.cvdPalette);
      var cvdCss = useCvd
        ? ':root[data-cvd-palette="okabe-ito"]{--cvd-blue:#0072B2;--cvd-orange:#E69F00;--cvd-vermillion:#D55E00;--cvd-green:#009E73;--cvd-sky:#56B4E9;--cvd-purple:#CC79A7}:root[data-cvd-palette="okabe-ito"] .box{border-color:#0072B2;border-left:5px solid #009E73;background:#F5FAFD}:root[data-cvd-palette="okabe-ito"] :focus-visible{outline:3px solid #0072B2;outline-offset:2px}'
        : '';
      return [
        '<!doctype html><html lang="' + lang + '" dir="' + dir + '"' + (useCvd ? ' data-cvd-palette="okabe-ito"' : '') + '><head><meta charset="utf-8"><meta name="referrer" content="no-referrer">',
        '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'">',
        '<title>' + escH(docTitle) + '</title>',
        '<style>:root{color-scheme:light}body{font-family:system-ui,-apple-system,sans-serif;max-width:44rem;margin:0 auto;padding:1rem;color:#0f172a;background:#fff;line-height:1.55}[dir="rtl"]{text-align:right}.note-page{padding:1rem 0;border-bottom:2px dashed #cbd5e1;page-break-after:always}.note-page:last-child{border-bottom:0;page-break-after:auto}h1{font-size:1.35rem;margin:0 0 .25rem}.box{border:1px solid #cbd5e1;border-radius:10px;padding:.9rem 1rem;margin:.85rem 0;background:#f8fafc}ul{margin:.4rem 0 0;padding-inline-start:1.25rem}small{color:#475569}:focus-visible{outline:3px solid #000;outline-offset:2px}' + cvdCss + '@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:0.01ms!important;transition-duration:0.01ms!important;scroll-behavior:auto!important}}@media (forced-colors:active){.box{border-color:CanvasText}}@media print{body{color:#000;background:#fff}.box{background:#fff;border-color:#000}small{color:#000}.note-page{border-bottom:0}}</style>',
        '</head><body>',
        pages,
        '</body></html>',
      ].join('\n');
    }

    populateNoteLanguageSelect();

    // Limit every item in the archive to the visible class and roster filter.
    // In particular, a family note must never contain another child's results.
    function learnerBrief(st) {
      function weeks(series, current) {
        var values = Array.isArray(series) ? series.slice(-6) : [];
        if (!values.length && current != null) values.push(current);
        return [null, null, null, null, null, null].concat(values).slice(-6);
      }
      var oral = st.oralObservations ? st.latestWcpm : null;
      return root.AlloPacketClassReports.learnerBrief(Object.assign({}, st, { latestWcpm: oral }), {
        minutesSeries: weeks(st.sixWeekMinutes || st.weeklySeries, st.weeklyMinutes),
        stepSeries: weeks(st.sixWeekSteps, st.currentStep),
        wcpmSeries: weeks(st.oralObservations && st.sixWeekWcpm, oral),
        mathMasterySeries: weeks(st.sixWeekMasteryPct),
        generatedDate: localDateIso(),
      });
    }

    var homeCardBtn = $('dc-download-parent-qr-sheet');
    var canShareCards = /^https?:$/.test(root.location.protocol) &&
      !/^(?:localhost|127(?:\.\d+){3}|0\.0\.0\.0|\[::1\])$/i.test(root.location.hostname) &&
      !root.location.username && !root.location.password;
    if (homeCardBtn && !canShareCards) {
      homeCardBtn.disabled = true;
      $('dc-home-card-help').textContent = 'Open Packets at a web address families can reach to include take-home QR cards. The offline ZIP still includes printable notes.';
    }

    function conferenceDownload(cardsOnly) {
      var status = $('dc-conference-status');
      var active = state.dataset && state.dataset.classDashboards[state.activeClassId];
      var rows = active && state.lastFilteredStudents;
      var reports = root.AlloPacketClassReports;
      if (!rows || !rows.length || !rows.every(function (st) { return active.students.indexOf(st) !== -1; })) {
        status.textContent = 'Choose a class and adjust the roster filter to show at least one learner.';
        return;
      }
      if (!reports || (!cardsOnly && !root.AlloPacketZip)) {
        status.textContent = 'Reopen the complete Packets folder to load the printable reports.';
        return;
      }
      var lang = normalizeCaregiverLang($('dc-note-lang').value);
      var label = (active.classInfo && active.classInfo.name) || active.name || 'Class';
      try {
        var cards = '';
        if (canShareCards) {
          var entries = rows.map(function (st) {
            var subject = st.domain || active.domain || 'reading';
            var step = clampStepForDomain(st.currentStep, subject);
            var entry = { code: st.code, currentStep: step, domain: subject };
            // Do not copy the teacher's URL, hub credentials or a sync token.
            entry[subject === 'math' ? 'mathUrl' : 'readingUrl'] = buildStudentLaunchUrl(entry) + '&zen=1';
            return entry;
          });
          cards = reports.homeCards(entries, { lang: lang });
        }
        if (cardsOnly) {
          if (cards) status.textContent = downloadBlob('take-home-cards-' + lang + '.html', cards, 'text/html;charset=utf-8')
            ? 'Prepared cards for the ' + rows.length + ' selected learners. Give each family only their own card.'
            : 'The cards could not be saved. Check your download settings.';
          return;
        }

        var zip = root.AlloPacketZip.create();
        zip.add('00_Filtered_Roster_Summary.csv', filteredRosterCsv(rows));
        var selected = new Set(rows.map(function (st) { return st.code; }));
        var groups = (active.skillGroups || []).map(function (g) {
          return Object.assign({}, g, {
            students: (g.students || []).filter(function (st) { return selected.has(st.code); }),
          });
        }).filter(function (g) { return g.students.length; });
        if (groups.length) zip.add('01_5Min_Small_Group_Reteach.html', buildReteachSheet(label, groups));
        if (cards) zip.add('02_Take_Home_Cards_' + lang + '.html', cards);
        var milestones = rows.filter(function (st) { return reports.stepsGained(st) > 0; });
        if (milestones.length) zip.add('03_Milestone_Certificates_' + lang + '.html', reports.certificates(milestones, {
          className: label, date: localDateIso(), lang: lang, domain: active.domain,
        }));
        rows.forEach(function (st, index) {
          var slug = String(st.displayAlias || st.code || '').replace(/[^a-z0-9_-]+/gi, '-').slice(0, 45);
          var prefix = String(index + 1).padStart(2, '0') + '_' + (slug || 'learner');
          zip.add('caregiver_notes/' + prefix + '_caregiver_note_' + lang + '.html', buildCaregiverNotesDocument([st], { lang: lang }));
          zip.add('iep_briefs/' + prefix + '_iep_mtss_brief.html', learnerBrief(st));
        });
        zip.add('README-conference-pack.txt', [
          'AlloFlow class conference pack · ' + localDateIso(),
          'Keep the ZIP, roster, teaching materials and reports private. Review the data before using it.',
          'Give each family only their own caregiver note and any individual card or certificate.',
          'Missing weekly observations are left blank. These practice results are for informal monitoring.',
          cards ? 'Check the QR destination on a student device before distributing cards.' : 'Use a family-accessible web address for take-home QR cards.',
        ].join('\r\n'));
        status.textContent = downloadBlob('class-conference-pack-' + lang + '.zip', zip.finish(), 'application/zip')
          ? 'Conference pack ready for ' + rows.length + (rows.length === 1 ? ' learner.' : ' learners.')
          : 'The ZIP could not be saved. Check your download settings.';
      } catch (_) {
        status.textContent = 'Unable to prepare the download. Try a smaller selection or download the caregiver notes separately.';
      }
    }
    if (homeCardBtn) homeCardBtn.addEventListener('click', function () { conferenceDownload(true); });
    if ($('dc-export-conference-zip')) $('dc-export-conference-zip').addEventListener('click', function () { conferenceDownload(false); });

    if ($('dc-export-class-notes')) {
      $('dc-export-class-notes').addEventListener('click', function () {
        var rowsList = Array.isArray(state.lastFilteredStudents) ? state.lastFilteredStudents : [];
        if (!rowsList.length) return;
        var lang = normalizeCaregiverLang($('dc-note-lang') && $('dc-note-lang').value);
        var html = buildCaregiverNotesDocument(rowsList, { lang: lang });
        downloadBlob('class-caregiver-notes-' + String(state.rosterFilter || 'all') + '-' + lang + '.html', html, 'text/html;charset=utf-8');
        setInlineActionStatus('dc-export-class-notes', 'Downloaded notes for ' + rowsList.length + ' learners.');
        announce('Downloaded class caregiver notes for ' + rowsList.length + ' learners.');
      });
    }
    ensureSrStatus();
    state.cvdPalette = readDcCvdPref();
    mountCvdPaletteToggle();
    var quickBar = document.querySelector('.dc-quick-bar');
    if (quickBar) {
      quickBar.addEventListener('keydown', function (ev) {
        if (ev.key !== 'ArrowRight' && ev.key !== 'ArrowLeft' && ev.key !== 'Home' && ev.key !== 'End') return;
        var btns = Array.prototype.filter.call(quickBar.querySelectorAll('button,input[type="file"]'), function (b) { return !b.hidden && !b.disabled; });
        if (!btns.length) return;
        var cur = btns.indexOf(document.activeElement);
        if (cur < 0) return;
        ev.preventDefault();
        var nextIdx = ev.key === 'Home' ? 0 : ev.key === 'End' ? btns.length - 1 : (cur + (ev.key === 'ArrowRight' ? 1 : -1) + btns.length) % btns.length;
        if (btns[nextIdx] && typeof btns[nextIdx].focus === 'function') btns[nextIdx].focus();
      });
    }
    document.addEventListener('keydown', function (e) {
      if (!e || e.repeat || e.isComposing || e.keyCode === 229 || e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.target && e.target.closest && e.target.closest('[role="dialog"]')) return;
      if (e.key === 'Escape') {
        if (closeStudentDrawer()) return;
        var sheet = $('dc-badges-sheet');
        if (sheet && !sheet.hidden) {
          clearPrintPreview();
          announce('Closed printable preview.');
          return;
        }
        var srcFold = $('dc-source-fold');
        if (srcFold && srcFold.open && document.activeElement && srcFold.contains(document.activeElement)) {
          srcFold.open = false;
          if ($('dc-source-summary') && typeof $('dc-source-summary').focus === 'function') $('dc-source-summary').focus();
          announce('Collapsed District Hub connection section.');
          return;
        }
        return;
      }
      if ((e.key === 'c' || e.key === 'C') && !isEditableTarget(e.target)) {
        e.preventDefault();
        toggleCvdPalette();
      }
    });
    syncQrOptionAvailability();
    setExecTab(state.activeExecTab, { silent: true });
    applyExecHash();
    try {
      var demoSearch = String(root && root.location && root.location.search || '');
      var demoHash = String(root && root.location && root.location.hash || '');
      if (!state.dataset && $('dc-load-demo') && (/(?:^|[?&])demo=1(?:&|$)/i.test(demoSearch) || /(?:^|[#&])demo=1(?:&|$)/i.test(demoHash))) {
        $('dc-load-demo').click();
      }
    } catch (_) {}
    api.setExecTab = setExecTab;
    api.applyExecHash = applyExecHash;
    api.buildCaregiverNotesDocument = buildCaregiverNotesDocument;
  }

  var api = {
    parseDay1RosterText: parseDay1RosterText,
    parsePacketsClassRosterJson: parsePacketsClassRosterJson,
    buildSampleSchoolDataset: buildSampleSchoolDataset,
    buildLocalBoardFromSessions: buildLocalBoardFromSessions,
    getAllowedMailboxDomain: getAllowedMailboxDomain,
    validateHubDomainLock: validateHubDomainLock,
    detectSessionDomain: detectSessionDomain,
    resolveMathDiStudio: resolveMathDiStudio,
    normalizeMathBackpackSession: normalizeMathBackpackSession,
    normalizeReadingBackpackSession: normalizeReadingBackpackSession,
    normalizeStoryTrailSaveSession: normalizeStoryTrailSaveSession,
    normalizeDroppedBackpack: normalizeDroppedBackpack,
    buildWeekPlannerHrefForGroup: buildWeekPlannerHrefForGroup,
    getCaregiverLanguages: getCaregiverLanguages,
    buildMilestoneCertificatesDocument: buildMilestoneCertificatesDocument,
    buildStudentIepBriefHtml: buildStudentIepBriefHtml,
    buildMtssExecutiveBriefHtml: buildMtssExecutiveBriefHtml,
    formatPrincipalHuddleSummary: formatPrincipalHuddleSummary,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.AlloDistrictConsole = api;

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
  }
}(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this)));
