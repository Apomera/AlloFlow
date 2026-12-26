// AlloFlow Guided Math Pathway — Deterministic Adaptive CRA Engine.
// Plain UMD script for browser pages (window.AlloMathPathway) and Node (module.exports).
// Zero AI, zero accounts, zero network calls, zero DOM markup strings, deterministic logic.
// Implements:
//   - Adaptive untimed placement across 13 K-8 grade-label-free math milestones (10 Core + 3 Bridge)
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
    var max = (bank && Array.isArray(bank.MILESTONES)) ? bank.MILESTONES.length : 13;
    return Math.max(1, Math.min(max, Math.round(Number(step) || 1)));
  }

  function isoNow(now) {
    var d = now instanceof Date ? now : new Date();
    var pad = function (v) { return v < 10 ? '0' + v : String(v); };
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate())
      + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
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
        unlocked: m.step <= startStep,
        mastered: false,
        badgeEarnedAt: null,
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
      needsTeacherQueue: [],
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

  function startPlacement() {
    var bank = getBank();
    var items = (bank && Array.isArray(bank.PLACEMENT_ITEMS)) ? bank.PLACEMENT_ITEMS.slice() : [];
    return {
      items: items,
      idx: 0,
      answers: [],
      done: items.length === 0,
      recommendedStep: 1,
    };
  }

  function recordPlacementAnswer(pState, chosen) {
    if (!pState || pState.done) return pState;
    var item = pState.items[pState.idx];
    if (!item) { pState.done = true; return pState; }
    var correct = String(chosen || '').trim() === String(item.answer || '').trim();
    pState.answers.push({ id: item.id, targetStep: item.targetStep, chosen: String(chosen || ''), correct: correct });
    pState.idx += 1;
    if (pState.idx >= pState.items.length) {
      pState.done = true;
      var rec = 1;
      for (var i = 0; i < pState.answers.length; i++) {
        if (pState.answers[i].correct) {
          rec = Math.min(13, pState.answers[i].targetStep + 1);
        } else {
          rec = Math.max(1, pState.answers[i].targetStep);
          break;
        }
      }
      pState.recommendedStep = rec;
    }
    return pState;
  }

  function applyPlacement(profile, recommendedStep, summary) {
    var bank = getBank();
    var step = clampStep(recommendedStep, bank);
    profile.currentStep = step;
    profile.placement = {
      at: isoNow(),
      recommendedStep: step,
      correctCount: summary && Number.isFinite(summary.correctCount) ? summary.correctCount : 0,
      totalCount: summary && Number.isFinite(summary.totalCount) ? summary.totalCount : 0,
    };
    Object.keys(profile.milestones).forEach(function (k) {
      var n = Number(k);
      if (n <= step) profile.milestones[k].unlocked = true;
    });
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
      resolved: false,
      pivotSuggested: false,
    };
  }

  function pickNextItem(profile, opts) {
    var bank = getBank();
    if (!bank) return null;
    var step = clampStep((opts && opts.step) || (profile && profile.currentStep) || 1, bank);
    var ms = bank.getMilestone(step);
    var poolItems = (opts && Array.isArray(opts.extraItems) && opts.extraItems.length) ? opts.extraItems : ms.items;
    var msState = (profile && profile.milestones && profile.milestones[step]) || { completedIds: [] };
    var doneSet = Object.create(null);
    (msState.completedIds || []).forEach(function (id) { doneSet[id] = true; });
    for (var i = 0; i < poolItems.length; i++) {
      if (!doneSet[poolItems[i].id]) {
        return { step: step, milestone: ms, item: poolItems[i], indexInStep: i, totalInStep: poolItems.length };
      }
    }
    // Prioritize another independent try after support, before ordinary review.
    var ids = msState.independentIds || [];
    for (var j = 0; j < poolItems.length; j++) {
      if (ids.indexOf(poolItems[j].id) < 0) return { step: step, milestone: ms, item: poolItems[j], indexInStep: j, totalInStep: poolItems.length };
    }
    // All items in active pool completed -> rotate cleanly
    var idx = (msState.attempted || 0) % poolItems.length;
    return { step: step, milestone: ms, item: poolItems[idx], indexInStep: idx, totalInStep: poolItems.length };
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
        supports: supports, earlierReturn: first > 0 && first <= after,
        attempts: Number(row.attemptNo) || (previous ? previous.attempts + 1 : 1)
      });
      if (previous) {
        problem.firstResponse = previous.firstResponse || previous.response;
        if (previous.phase === 'micro_lesson') problem.phase = 'micro_lesson';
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
    var hist = problemOutcomes((profile && profile.attemptHistory) || [], 0);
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
    var sprints = (profile && Array.isArray(profile.fluencySprints)) ? profile.fluencySprints : [];
    var caps = (profile && profile.capstones && typeof profile.capstones === 'object') ? profile.capstones : {};
    var capsPassed = Object.keys(caps).filter(function (k) { return caps[k] && caps[k].passed; }).length;
    return {
      totalAttempts: profile && Array.isArray(profile.attemptHistory) ? profile.attemptHistory.length : 0,
      totalProblems: total,
      firstTryPct: total ? Math.round((firstTry / total) * 100) : 0,
      guidedWins: guidedWins,
      lessonWins: lessonWins,
      supportTagCounts: tags,
      latestSprint: sprints.length ? sprints[sprints.length - 1] : null,
      capstonesPassed: capsPassed,
    };
  }

  function recordCapstoneAttempt(profile, step, results) {
    if (!profile) return null;
    if (!profile.capstones || typeof profile.capstones !== 'object') profile.capstones = {};
    var s = clampStep(step || profile.currentStep, getBank());
    var rows = Array.isArray(results) ? results : [];
    var expected = getBank().getCapstoneForStep(s);
    if (!expected.length || rows.length !== expected.length || !expected.every(function (item, idx) {
      return rows[idx] && rows[idx].id === item.id && typeof rows[idx].correct === 'boolean';
    })) return null;
    var correct = rows.filter(function (r) { return r && r.correct; }).length;
    var total = rows.length;
    var passed = total > 0 && correct === total && !rows.some(function (r) { return r.usedHint; });
    rows.forEach(function (r) {
      if (!r || !r.id || typeof r.correct !== 'boolean') return;
      profile.attemptHistory.push({
        seq: ++profile.returnSequence, at: isoNow(), step: s, itemId: r.id,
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
      at: isoNow(),
      correct: correct,
      total: total,
      passed: passed,
    };
    profile.capstones[s] = entry;
    profile.updatedAt = isoNow();
    return entry;
  }

  function addTeacherAlert(profile, ms, item) {
    if (!profile || !ms) return;
    if (!Array.isArray(profile.needsTeacherQueue)) profile.needsTeacherQueue = [];
    var exists = profile.needsTeacherQueue.some(function (a) {
      return a.step === ms.step && !a.resolved && (!a.itemId || a.itemId === (item && item.id));
    });
    if (exists) return;
    profile.needsTeacherQueue.push({
      id: 'di-math-s' + ms.step + '-' + Date.now(),
      step: ms.step,
      milestoneName: ms.name,
      strand: ms.strand,
      itemId: item ? item.id : '',
      studioHref: ms.studioHref || 'packets-math-studio.html',
      studioLabel: ms.studioLabel || 'Math Intervention Studio',
      flaggedAt: isoNow(),
      resolved: false,
    });
  }

  function isIndependent(h) {
    return !!h.correct && h.phase === 'standard' && !(h.attempts > 1 || h.attemptNo > 1) && !(Array.isArray(h.supports) ? h.supports : []).some(function (tag) {
      return tag === 'hint' || tag === 'workedExample';
    });
  }

  function evaluateAttempt(profile, branchState, item, isCorrect, meta) {
    if (branchState.resolved) return { correct: true, nextPhase: 'done', stepCompleted: false };
    var bank = getBank();
    var step = clampStep(branchState.step || profile.currentStep, bank);
    var ms = bank ? bank.getMilestone(step) : { step: step, name: 'Step ' + step, strand: 'number_place_value', items: [] };
    var msState = profile.milestones[step] || (profile.milestones[step] = {
      step: step, completedIds: [], attempted: 0, firstTryRight: 0, guidedRight: 0, lessonRight: 0, unlocked: true, mastered: false, badgeEarnedAt: null,
    });
    var stState = profile.strands[ms.strand] || (profile.strands[ms.strand] = {
      id: ms.strand, attempted: 0, mastered: 0, guided: 0, microLesson: 0,
    });

    var prevPhase = branchState.phase;
    var responseText = meta && meta.response != null ? String(meta.response) : '';
    var supportsUsed = meta && Array.isArray(meta.supports) ? meta.supports.slice() : [];
    if (!branchState.firstSeq) branchState.firstSeq = profile.returnSequence + 1;

    profile.attemptHistory.push({
      seq: ++profile.returnSequence,
      activeSecondsAt: profile.activeSeconds,
      firstSeq: branchState.firstSeq,
      attemptNo: (Number(branchState.misses) || 0) + 1,
      at: isoNow(),
      step: step,
      strand: ms.strand,
      activity: item ? item.activity : 'math_pathway',
      itemId: item ? item.id : '',
      prompt: item ? String(item.prompt || '').slice(0, 120) : '',
      phase: prevPhase,
      labelMode: branchState.labelMode,
      correct: Boolean(isCorrect),
      response: responseText.slice(0, 80),
      supports: supportsUsed,
    });

    var outcome = {
      correct: Boolean(isCorrect),
      nextPhase: prevPhase,
      labelMode: branchState.labelMode,
      stepCompleted: false,
      stepAdvancedTo: null,
      teacherAlerted: false,
      pivotStep: null,
    };

    if (isCorrect) {
      msState.attempted += 1;
      stState.attempted += 1;
      var independent = isIndependent(profile.attemptHistory[profile.attemptHistory.length - 1]) && !branchState.misses;
      if (!msState.independentIds) msState.independentIds = [];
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
      if (item && item.id) {
        if (msState.completedIds.indexOf(item.id) < 0) msState.completedIds.push(item.id);
        if (profile.completedItemIds.indexOf(item.id) < 0) profile.completedItemIds.push(item.id);
      }
      branchState.resolved = true;
      outcome.nextPhase = 'done';

      // Clear unresolved alert for this step on independent mastery
      if (independent && Array.isArray(profile.needsTeacherQueue)) {
        profile.needsTeacherQueue.forEach(function (a) {
          if (a.step === step && (!a.itemId || a.itemId === (item && item.id))) a.resolved = true;
        });
      }

      // Check step completion
      if (ms.items && ms.items.length > 0 && msState.independentIds.length >= ms.items.length) {
        if (!msState.mastered) {
          msState.mastered = true;
          msState.badgeEarnedAt = isoNow();
          outcome.stepCompleted = true;
        }
        var maxStep = bank ? bank.MILESTONES.length : 13;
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
        profile.skillCycles[key] = (profile.skillCycles[key] || 0) + 1;
        outcome.nextPhase = 'micro_lesson';
        outcome.labelMode = 'always';
        if (profile.skillCycles[key] >= MAX_MICRO_LESSON_CYCLES) {
          addTeacherAlert(profile, ms, item);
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

    profile.updatedAt = isoNow();
    return outcome;
  }

  function recordActiveSeconds(profile, secs) {
    if (!profile || !(secs > 0)) return;
    profile.activeSeconds = (Number(profile.activeSeconds) || 0) + Math.round(secs);
    profile.activeMinutes = Math.floor(profile.activeSeconds / 60);
    var day = new Date().toISOString().slice(0, 10);
    if (!profile.weeklyLog || typeof profile.weeklyLog !== 'object') profile.weeklyLog = {};
    profile.weeklyLog[day] = (Number(profile.weeklyLog[day]) || 0) + Math.round(secs);
  }

  function getWeeklyActiveMinutes(profile) {
    if (!profile) return 0;
    var log = profile.weeklyLog || {};
    var now = Date.now();
    var totalSec = 0;
    Object.keys(log).forEach(function (d) {
      var ts = Date.parse(d + 'T12:00:00Z');
      if (isFinite(ts) && (now - ts) <= 7 * 86400000) {
        totalSec += Number(log[d]) || 0;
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
    // An answer already turned in as a miss can still be corrected, but the
    // correction in a later return is practice, not a second scored problem.
    var scored = history.filter(function (p) { return !p.earlierReturn; });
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
      weeklyMinutes: getWeeklyActiveMinutes(profile),
      weeklyGoalMin: profile.weeklyGoalMin || 45,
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
      needsTeacherAlerts: lite ? alerts.filter(function (a) {
        return history.some(function (h) { return a.itemId ? a.itemId === h.itemId : a.step === h.step; });
      }) : alerts,
      strands: profile.strands,
      items: history.map(function (h, idx) {
        var help = h.phase === 'micro_lesson' || h.supports.indexOf('workedExample') >= 0 ? 2
          : (h.phase === 'guided' || h.supports.indexOf('hint') >= 0 || h.attempts > 1) ? 1 : 0;
        var supports = {};
        (h.supports || []).forEach(function (key) {
          if (/^[a-z][a-z0-9_]*$/i.test(key) && !(key in Object.prototype)) supports[key] = 1;
        });
        return {
          index: idx + 1,
          id: h.itemId || ('item-' + (idx + 1)),
          itemId: h.itemId || ('item-' + (idx + 1)), done: true,
          target: 'step_' + h.step + ':' + h.strand,
          attempts: h.attempts,
          practice: h.earlierReturn, scored: !h.earlierReturn,
          helpMode: ['standard', 'guided', 'micro_lesson'][help], helpLevel: help,
          stepsSeen: ['standard', 'guided', 'micro_lesson'].slice(0, help + 1),
          word: h.prompt || ('Step ' + h.step),
          activity: h.activity || 'guided_math_pathway',
          strand: h.strand || '',
          step: h.step,
          correct: !!h.correct,
          firstTry: !h.earlierReturn && isIndependent(h),
          responses: [h.firstResponse, h.response].filter(Boolean),
          response: h.response || '',
          supports: supports,
          at: h.at || '',
        };
      }),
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

  function exportBackpack(profile, compact) {
    return JSON.stringify(profile, null, compact ? 0 : 2);
  }

  function importBackpack(rawText) {
    try {
      var parsed = JSON.parse(String(rawText || ''), function (k, v) {
        return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v;
      });
      if (!parsed || typeof parsed !== 'object' || parsed.kind !== BACKPACK_KIND) return null;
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
      if (parsed.milestones && typeof parsed.milestones === 'object') {
        Object.keys(base.milestones).forEach(function (k) {
          if (parsed.milestones[k] && typeof parsed.milestones[k] === 'object') {
            base.milestones[k] = Object.assign({}, base.milestones[k], parsed.milestones[k]);
            ['completedIds', 'independentIds'].forEach(function (field) {
              var values = base.milestones[k][field];
              base.milestones[k][field] = Array.isArray(values)
                ? Array.from(new Set(values.filter(function (id) { return typeof id === 'string' && id.length <= 120; }))).slice(-400) : [];
            });
          }
        });
      }
      if (parsed.strands && typeof parsed.strands === 'object') {
        Object.keys(base.strands).forEach(function (k) {
          if (parsed.strands[k] && typeof parsed.strands[k] === 'object') {
            base.strands[k] = Object.assign({}, base.strands[k], parsed.strands[k]);
          }
        });
      }
      if (parsed.skillCycles && typeof parsed.skillCycles === 'object') {
        Object.keys(base.milestones).forEach(function (s) {
          var key = 's' + s;
          var count = parsed.skillCycles[key];
          if (Number.isSafeInteger(count) && count >= 0) base.skillCycles[key] = count;
        });
      }
      if (Array.isArray(parsed.needsTeacherQueue)) base.needsTeacherQueue = parsed.needsTeacherQueue.filter(function (a) { return a && base.milestones[a.step]; }).slice(-40);
      if (Array.isArray(parsed.completedItemIds)) base.completedItemIds = parsed.completedItemIds.filter(function (id) {
        return typeof id === 'string' && id.length <= 180;
      });
      if (Array.isArray(parsed.attemptHistory)) {
        base.attemptHistory = parsed.attemptHistory.filter(function (r) {
          return r && typeof r.correct === 'boolean' && Number.isInteger(r.step) && base.milestones[r.step];
        });
      }
      if (!returns.restore(base, parsed, /^math-[a-zA-Z0-9-]{6,50}$/)) {
        base.attemptHistory.forEach(function (row) {
          var m = base.milestones[row.step];
          if (m && isIndependent(row) && row.itemId && m.independentIds.indexOf(row.itemId) < 0) m.independentIds.push(row.itemId);
        });
      }
      if (Array.isArray(parsed.fluencySprints)) base.fluencySprints = parsed.fluencySprints.slice(-20);
      if (parsed.capstones && typeof parsed.capstones === 'object') base.capstones = Object.assign({}, parsed.capstones);
      if (parsed.weeklyLog && typeof parsed.weeklyLog === 'object') base.weeklyLog = parsed.weeklyLog;
      if (Number.isFinite(Number(parsed.activeSeconds))) {
        base.activeSeconds = Math.max(0, Math.round(Number(parsed.activeSeconds)));
        base.activeMinutes = Math.floor(base.activeSeconds / 60);
      }
      if (parsed.placement && typeof parsed.placement === 'object') base.placement = parsed.placement;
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
    };
    var chosen = s <= 4 ? decks.early : (s <= 6 ? decks.mul : (s <= 8 ? decks.frac : decks.upper));
    return {
      step: s,
      title: s <= 4 ? 'Make-10 & Fact Automaticity Sprint'
        : (s <= 6 ? 'Multiplication & Division Fluency Sprint'
          : (s <= 8 ? 'Fraction Benchmarks Fluency Sprint' : 'Mental Algebra, Time & Integer Sprint')),
      automaticThresholdMs: 3500,
      cards: chosen.slice(),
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

  function buildFamilyMathNote(profile, lang) {
    var bank = getBank();
    var isEs = String(lang || '').toLowerCase() === 'es';
    var step = clampStep((profile && profile.currentStep) || 1, bank);
    var ms = bank ? bank.getMilestone(step) : { step: step, name: 'Step ' + step, strand: 'number_place_value' };
    var mins = getWeeklyActiveMinutes(profile);
    var goal = (profile && profile.weeklyGoalMin) || 45;
    var tips = isEs
      ? (step <= 4
        ? ['Cuenten monedas o frijoles en grupos de 10 y unidades sueltas; pida a su estudiante decir el número total.', 'Pregunte "¿Cuánto falta para llegar a 10?" con números pequeños durante el desayuno o en camino a la escuela.']
        : (step <= 6
          ? ['Busquen arreglos en casa (cartones de huevos, baldosas, ventanas) y digan la multiplicación que forman.', 'Separen un número grande en decenas y unidades (por ejemplo, 24 × 3 = 20 × 3 + 4 × 3) antes de sumar.']
          : (step <= 8
            ? ['Al cocinar o cortar fruta, comparen mitades, cuartos y tercios preguntando cuál parte es más grande y por qué.', 'Dibujen dos barras del mismo tamaño para comparar fracciones antes de escribir <, = o >.']
            : ['Practiquen leyendo un reloj de manecillas y calculando cuántos minutos faltan para la siguiente hora en punto.', 'Resuelvan acertijos cortos de equilibrio ("Pensé en un número, le sumé 5 y dio 12 — ¿cuál es?") explicando cada paso.'])))
      : (step <= 4
        ? ['Group everyday objects (coins, beans, blocks) into bundles of 10 and leftover ones, and ask your child to name the total.', 'Play a 2-minute "Make 10" game ("If I say 7, how many more to make 10?") during breakfast or a walk.']
        : (step <= 6
          ? ['Spot arrays around the home (egg cartons, muffin tins, window panes) and name the matching multiplication equation.', 'Break bigger multiplication into friendly tens and ones (for example, 24 × 3 = 20 × 3 + 4 × 3) before adding.']
          : (step <= 8
            ? ['When cooking or cutting snacks, compare halves, thirds, and fourths and talk about why fewer cuts make bigger pieces.', 'Sketch two equal-length bars to compare fractions visually before choosing <, =, or >.']
            : ['Read an analog clock together and ask how many minutes until the next hour or 25 minutes later.', 'Play quick balance riddles ("I thought of a number, added 5, and got 12 — how can we undo it?") and talk through each step.'])));
    return {
      lang: isEs ? 'es' : 'en',
      headline: (isEs ? 'Nota Familiar de Matemáticas — ' : 'Family Math Progress Note — ') + ((profile && profile.learnerCode) || 'MathExplorer1'),
      issuedDate: new Date().toISOString().slice(0, 10),
      stepLine: isEs
        ? ('Paso actual: Paso ' + ms.step + ' (' + ms.name + ') · Práctica semanal activa: ' + mins + ' de ' + goal + ' minutos.')
        : ('Current milestone: Step ' + ms.step + ' (' + ms.name + ') · Weekly active math practice: ' + mins + ' of ' + goal + ' minutes.'),
      tipsHeading: isEs ? 'Ideas de 5 minutos en casa (sin materiales especiales)' : '5-Minute At-Home Ideas (No Special Materials Needed)',
      tips: tips,
      disclaimer: isEs
        ? 'Guía informal de práctica matemática — no es una prueba estandarizada ni calificación escolar.'
        : DISCLAIMER,
    };
  }

  function importExternalMathResults(rawText) {
    var txt = String(rawText || '').trim();
    if (!txt) return null;
    // 1. Native Guided Math Pathway Backpack
    var bp = importBackpack(txt);
    if (bp) return { source: 'backpack', profile: bp, summary: 'Loaded Math Backpack for ' + bp.learnerCode + ' (Step ' + bp.currentStep + ').' };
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
      var items = (Array.isArray(parsed.items) ? parsed.items : []).filter(function (it) {
        return it && !it.practice && it.scored !== false && it.attempted !== false && it.done !== false && typeof it.correct === 'boolean';
      });
      var total = items.length;
      var correct = items.filter(function (it) { return it && it.correct === true; }).length;
      if (!total) return null;
      var acc = Math.round((correct / total) * 100);
      var recStep = 1;
      var reason = '';
      if (act === 'guided_math_pathway' || (parsed.domain === 'math' && Number(parsed.currentStep))) {
        recStep = clampStep(Number(parsed.currentStep || (parsed.packet && parsed.packet.pathwayStep) || items[0].step), getBank());
        reason = 'Opened Step ' + recStep + ' from math results. To restore full progress, load a backpack.';
      } else if (act === 'math_placement_item' || act === 'math_placement_summary' || String(parsed.measure || '').toLowerCase() === 'hs_math_placement' || items.some(function (it) { return it && (it.activity === 'math_placement_item' || it.activity === 'math_placement_summary'); })) {
        recStep = acc >= 85 ? 13 : (acc >= 70 ? 11 : (acc >= 50 ? 8 : 6));
        reason = 'Auto-placed from 6–12 Math Placement Check (' + acc + '% accuracy) -> Step ' + recStep + '.';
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
      return { source: 'result', profile: prof, summary: reason };
    }
    // 3. Standard result CSV and older 15-column downloads. A group file
    // belongs in Add up results, not a single learner's practice session.
    var reader = root && (root.AlloPacketResults || root.AlloPacketResultsReader);
    if (!reader && typeof require === 'function') reader = require('./packets_results_reader.js');
    if (reader && reader.readCsv && !/^learner,domain,step,/i.test(txt)) {
      var data = reader.readCsv(txt);
      if (!data.ok || !data.sessions || data.sessions.length !== 1) return null;
      var session = data.sessions[0];
      var idStep = /^guided-math-pathway-step-(\d{1,2})$/.exec(session.packetId);
      var titleStep = /^Guided Math Pathway \(Step (\d{1,2})\b/.exec(session.title);
      var exact = idStep || titleStep;
      if (!exact || !session.items.some(function (it) { return it.attempted && !it.practice; })) return null;
      var actual = clampStep(Number(exact[1]), getBank());
      if (actual !== Number(exact[1])) return null;
      return {
        source: 'csv', profile: createProfile({ learnerCode: session.learner, startStep: actual }),
        summary: 'Opened Step ' + actual + ' from math results. To restore full progress, load a backpack.'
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
        return { source: 'csv', profile: csvProf, summary: 'Loaded Guided Math Pathway CSV for ' + who + ' (Step ' + cStep + ').' };
      }
    }
    return null;
  }

  function buildMilestoneCertificate(profile, step) {
    var bank = getBank();
    var ms = bank ? bank.getMilestone(step || profile.currentStep) : { step: 1, name: 'Step 1', strand: 'number_place_value' };
    return {
      headline: 'Math Milestone Certificate',
      learnerCode: profile.learnerCode,
      statement: 'Completed Step ' + ms.step + ' (' + ms.name + ') on the AlloFlow Guided Math Pathway.',
      issuedDate: new Date().toISOString().slice(0, 10),
      disclaimer: DISCLAIMER,
    };
  }

  var api = {
    SCHEMA_VERSION: SCHEMA_VERSION,
    BACKPACK_KIND: BACKPACK_KIND,
    STORAGE_KEY: STORAGE_KEY,
    DISCLAIMER: DISCLAIMER,
    createProfile: createProfile,
    startPlacement: startPlacement,
    recordPlacementAnswer: recordPlacementAnswer,
    applyPlacement: applyPlacement,
    createBranchState: createBranchState,
    pickNextItem: pickNextItem,
    evaluateAttempt: evaluateAttempt,
    recordActiveSeconds: recordActiveSeconds,
    getWeeklyActiveMinutes: getWeeklyActiveMinutes,
    buildTakeHomeResult: buildTakeHomeResult,
    holdReturn: returns.hold,
    markReturned: returns.markReturned,
    buildCsvExport: buildCsvExport,
    exportBackpack: exportBackpack,
    importBackpack: importBackpack,
    importExternalMathResults: importExternalMathResults,
    buildAutomaticityWarmup: buildAutomaticityWarmup,
    recordWarmupSprint: recordWarmupSprint,
    buildFamilyMathNote: buildFamilyMathNote,
    summarizeDiagnostics: summarizeDiagnostics,
    recordCapstoneAttempt: recordCapstoneAttempt,
    buildMilestoneCertificate: buildMilestoneCertificate,
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.AlloMathPathway = api;
})(typeof window !== 'undefined' ? window : globalThis);
