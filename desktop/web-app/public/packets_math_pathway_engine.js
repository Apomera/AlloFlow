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
  if (!returns && typeof require === 'function') returns = require('./packets_pathway_returns.js');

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
    var max = (bank && Array.isArray(bank.MILESTONES)) ? bank.MILESTONES.length : 20;
    return Math.max(1, Math.min(max, Math.round(Number(step) || 1)));
  }

  function isoNow(now) {
    var d = now instanceof Date ? now : Number.isFinite(now) ? new Date(now) : new Date();
    var pad = function (v) { return v < 10 ? '0' + v : String(v); };
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate())
      + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
  }

  function todayKey(now) {
    return isoNow(now).slice(0, 10);
  }

  function dailyUsage(log) {
    var out = Object.create(null);
    if (!log || typeof log !== 'object' || Array.isArray(log)) return out;
    Object.keys(log).forEach(function (key) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) return;
      var date = new Date(key + 'T12:00:00');
      if (!Number.isFinite(date.getTime()) || todayKey(date) !== key) return;
      var value = Number(log[key]);
      if (!Number.isFinite(value) || value < 0 || value > 86400) return;
      out[key] = Math.round(value);
    });
    return out;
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
      skillRetention: {},
      needsTeacherQueue: [],
      completedItemIds: [],
      attemptHistory: [],
      returnSequence: 0,
      resultWindow: newWindow(0, 0),
      fluencySprints: [],
      capstones: {},
      placement: null,
      hsRti: createDefaultHsRtiState(bank, startStep, opts),
      updatedAt: isoNow(),
    };
  }

  function createDefaultHsRtiState(bank, startStep, opts) {
    var options = opts || {};
    var domains = {};
    var hsList = (bank && Array.isArray(bank.HS_RTI_DOMAINS)) ? bank.HS_RTI_DOMAINS : [];
    var activeDomainId = 'hs_linear_equations';
    hsList.forEach(function (d) {
      domains[d.domainId] = {
        domainId: d.domainId,
        step: d.step,
        attempted: 0,
        correct: 0,
        firstTryCorrect: 0,
        consecutiveMisses: 0,
        consecutiveCorrect: 0,
        mastered: false,
        masteryPct: 0,
        misconceptionCounts: {},
      };
      if (d.step === startStep) activeDomainId = d.domainId;
    });
    if (options.hsDomainId && domains[options.hsDomainId]) activeDomainId = options.hsDomainId;
    return {
      enabled: Boolean(options.hsRtiMode) || startStep >= 14,
      activeDomainId: activeDomainId,
      seedBase: Math.abs(Math.round(Number(options.seedBase) || 101)) || 101,
      problemCounter: 0,
      domains: domains,
      routing: {
        active: false,
        stack: [],
        history: [],
      },
      interventionQueue: [],
    };
  }

  function ensureHsRtiState(profile) {
    if (!profile) return null;
    var bank = getBank();
    if (!profile.hsRti || typeof profile.hsRti !== 'object' || Array.isArray(profile.hsRti)) {
      profile.hsRti = createDefaultHsRtiState(bank, profile.currentStep || 1, {});
    }
    var hs = profile.hsRti;
    if (!hs.domains || typeof hs.domains !== 'object') hs.domains = {};
    var hsList = (bank && Array.isArray(bank.HS_RTI_DOMAINS)) ? bank.HS_RTI_DOMAINS : [];
    hsList.forEach(function (d) {
      if (!hs.domains[d.domainId] || typeof hs.domains[d.domainId] !== 'object') {
        hs.domains[d.domainId] = {
          domainId: d.domainId,
          step: d.step,
          attempted: 0,
          correct: 0,
          firstTryCorrect: 0,
          consecutiveMisses: 0,
          consecutiveCorrect: 0,
          mastered: false,
          masteryPct: 0,
          misconceptionCounts: {},
        };
      } else if (!hs.domains[d.domainId].misconceptionCounts || typeof hs.domains[d.domainId].misconceptionCounts !== 'object') {
        hs.domains[d.domainId].misconceptionCounts = {};
      }
    });
    if (!hs.activeDomainId || !hs.domains[hs.activeDomainId]) {
      hs.activeDomainId = (hsList[2] && hsList[2].domainId) || (hsList[0] && hsList[0].domainId) || 'hs_linear_equations';
    }
    if (!hs.routing || typeof hs.routing !== 'object') hs.routing = { active: false, stack: [], history: [] };
    if (!Array.isArray(hs.routing.stack)) hs.routing.stack = [];
    if (!Array.isArray(hs.routing.history)) hs.routing.history = [];
    hs.routing.active = hs.routing.stack.length > 0;
    if (!Array.isArray(hs.interventionQueue)) hs.interventionQueue = [];
    if (!Number.isFinite(Number(hs.seedBase)) || Number(hs.seedBase) < 1) hs.seedBase = 101;
    if (!Number.isFinite(Number(hs.problemCounter)) || Number(hs.problemCounter) < 0) hs.problemCounter = 0;
    return hs;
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
    var chosenStr = chosen == null ? '' : String(chosen);
    var answerStr = item.answer == null ? '' : String(item.answer);
    var correct = chosenStr.trim() === answerStr.trim();
    pState.answers.push({ id: item.id, targetStep: item.targetStep, chosen: chosenStr, correct: correct });
    pState.idx += 1;
    if (pState.idx >= pState.items.length) {
      pState.done = true;
      var rec = 1;
      var maxPlStep = (getBank() && Array.isArray(getBank().MILESTONES)) ? getBank().MILESTONES.length : 20;
      for (var i = 0; i < pState.answers.length; i++) {
        if (pState.answers[i].correct) {
          rec = Math.min(maxPlStep, pState.answers[i].targetStep + 1);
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

  var RETENTION_DAYS = [7, 14, 30];

  function scheduleRetention(profile, step, item, cleanPass, now) {
    if (!profile) return null;
    if (!profile.skillRetention || typeof profile.skillRetention !== 'object') profile.skillRetention = {};
    var s = Math.max(1, Math.round(Number(step) || 1));
    var key = 's' + s;
    var ts = Number.isFinite(now) ? now : (now instanceof Date ? now.getTime() : Date.now());
    var cur = Object.prototype.hasOwnProperty.call(profile.skillRetention, key) ? profile.skillRetention[key] : null;
    if (cleanPass) {
      if (cur && !cur.needsRepair && Number(cur.nextReviewAt) > ts) return cur;
      var stage = cur && !cur.needsRepair ? Math.min(RETENTION_DAYS.length - 1, Number(cur.stage || 0) + 1) : 0;
      var days = RETENTION_DAYS[stage] || 7;
      profile.skillRetention[key] = {
        key: key,
        step: s,
        itemId: item && item.id ? String(item.id) : (cur && cur.itemId ? String(cur.itemId) : ''),
        stage: stage,
        needsRepair: false,
        lastReviewedAt: ts,
        nextReviewAt: ts + days * 86400000,
      };
    } else {
      profile.skillRetention[key] = {
        key: key,
        step: s,
        itemId: item && item.id ? String(item.id) : (cur && cur.itemId ? String(cur.itemId) : ''),
        stage: 0,
        needsRepair: true,
        lastReviewedAt: ts,
        nextReviewAt: ts + 86400000,
      };
    }
    return profile.skillRetention[key];
  }

  function getDueReviews(profile, now) {
    if (!profile || !profile.skillRetention || typeof profile.skillRetention !== 'object') return [];
    var ts = Number.isFinite(now) ? now : (now instanceof Date ? now.getTime() : Date.now());
    var due = [];
    Object.keys(profile.skillRetention).forEach(function (k) {
      if (!Object.prototype.hasOwnProperty.call(profile.skillRetention, k)) return;
      var rec = profile.skillRetention[k];
      if (rec && Number(rec.nextReviewAt) > 0 && Number(rec.nextReviewAt) <= ts) {
        due.push(rec);
      }
    });
    due.sort(function (a, b) {
      return (Number(!!b.needsRepair) - Number(!!a.needsRepair)) || (Number(a.nextReviewAt) - Number(b.nextReviewAt));
    });
    return due;
  }

  function pickNextItem(profile, opts) {
    var bank = getBank();
    if (!bank) return null;
    if (opts && opts.reviewKey && profile && profile.skillRetention && Object.prototype.hasOwnProperty.call(profile.skillRetention, opts.reviewKey)) {
      var revRec = profile.skillRetention[opts.reviewKey];
      var revStep = clampStep(revRec.step || 1, bank);
      var revMs = bank.getMilestone(revStep);
      if (revMs && Array.isArray(revMs.items) && revMs.items.length) {
        var chosenIdx = 0;
        if (revRec.itemId) {
          for (var ri = 0; ri < revMs.items.length; ri += 1) {
            if (revMs.items[ri].id === revRec.itemId) { chosenIdx = ri; break; }
          }
        }
        return {
          step: revStep,
          milestone: revMs,
          item: revMs.items[chosenIdx],
          indexInStep: chosenIdx,
          totalInStep: revMs.items.length,
          isSpiralReview: true,
          reviewKey: revRec.key || opts.reviewKey,
          reviewReason: revRec.needsRepair ? 'repair' : 'spaced_review',
        };
      }
    }
    if (opts && opts.includeSpiral) {
      var dueList = getDueReviews(profile, opts.now);
      if (dueList.length) {
        var firstDue = dueList[0];
        var spiralPick = pickNextItem(profile, { reviewKey: firstDue.key });
        if (spiralPick) return spiralPick;
      }
    }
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
      return tag === 'hint' || tag === 'workedExample' || /^hint_[123]$/.test(tag);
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
      scheduleRetention(profile, step, item, independent, meta && meta.now);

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
      if (branchState.misses === 1) scheduleRetention(profile, step, item, false, meta && meta.now);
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

  function recordActiveSeconds(profile, secs, now) {
    if (!profile) return;
    var add = Math.round(Number(secs) || 0);
    if (!(add > 0)) return;
    profile.activeSeconds = Math.max(0, Number(profile.activeSeconds) || 0) + add;
    profile.activeMinutes = Math.floor(profile.activeSeconds / 60);
    var log = dailyUsage(profile.weeklyLog);
    var day = todayKey(now);
    log[day] = Math.min(86400, (log[day] || 0) + add);
    var keys = Object.keys(log).sort();
    if (keys.length > 30) {
      keys.slice(0, keys.length - 30).forEach(function (k) { delete log[k]; });
    }
    profile.weeklyLog = log;
  }

  function getWeeklyUsage(profile, now) {
    var log = dailyUsage(profile && profile.weeklyLog);
    var goal = Math.max(15, Math.min(120, Number(profile && profile.weeklyGoalMin) || 45));
    var d = now instanceof Date ? new Date(now.getTime()) : Number.isFinite(now) ? new Date(now) : new Date();
    d.setHours(12, 0, 0, 0);
    var totalSec = 0;
    for (var i = 0; i < 7; i += 1) {
      totalSec += log[todayKey(d)] || 0;
      d.setDate(d.getDate() - 1);
    }
    // Use seconds for the bar so a partial final minute cannot complete the goal.
    return {
      weeklySeconds: totalSec,
      weeklyMinutes: Math.floor(totalSec / 60),
      goalMin: goal,
      pct: Math.min(100, Math.floor(totalSec * 100 / (goal * 60))),
    };
  }

  function getWeeklyActiveMinutes(profile, now) {
    return getWeeklyUsage(profile, now).weeklyMinutes;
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
        dueReviewCount: getDueReviews(profile).length,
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
          : (h.phase === 'guided' || h.supports.indexOf('hint') >= 0 || h.supports.some(function (t) { return /^hint_[123]$/.test(t); }) || h.attempts > 1) ? 1 : 0;
        var supports = {};
        var stepMs = bank && bank.getMilestone ? bank.getMilestone(h.step) : null;
        var stdCode = h.standard || (stepMs && Array.isArray(stepMs.standards) && stepMs.standards[0]) || '';
        if (stdCode && /^[A-Z0-9._:-]+$/i.test(stdCode)) supports.std = stdCode;
        (h.supports || []).forEach(function (key) {
          if (/^[a-z][a-z0-9_]*$/i.test(key) && !(key in Object.prototype)) supports[key] = 1;
        });
        var row = {
          index: idx + 1,
          id: h.itemId || ('item-' + (idx + 1)),
          itemId: h.itemId || ('item-' + (idx + 1)), done: true,
          target: h.target || ('step_' + h.step + ':' + h.strand),
          attempts: h.attempts,
          practice: h.earlierReturn, scored: !h.earlierReturn,
          helpMode: ['standard', 'guided', 'micro_lesson'][help], helpLevel: help,
          stepsSeen: ['standard', 'guided', 'micro_lesson'].slice(0, help + 1),
          word: h.expression || h.prompt || ('Step ' + h.step),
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
        if (stdCode) {
          row.standard = stdCode;
          row.standards = [stdCode];
        }
        if (h.domainId) row.domainId = h.domainId;
        return row;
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
      if (typeof parsed.focusGoal === 'string' && parsed.focusGoal.length <= 120) base.focusGoal = parsed.focusGoal;
      var reflection = parsed.udlReflection;
      if (reflection && typeof reflection === 'object' && !Array.isArray(reflection)) {
        base.udlReflection = {
          feeling: typeof reflection.feeling === 'string' ? reflection.feeling.slice(0, 40) : '',
          focusGoal: typeof reflection.focusGoal === 'string' ? reflection.focusGoal.slice(0, 120) : '',
          context: typeof reflection.context === 'string' ? reflection.context.slice(0, 60) : '',
          updatedAt: typeof reflection.updatedAt === 'string' ? reflection.updatedAt.slice(0, 20) : '',
        };
      }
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
      if (parsed.skillRetention && typeof parsed.skillRetention === 'object' && !Array.isArray(parsed.skillRetention)) {
        Object.keys(base.milestones).forEach(function (s) {
          var key = 's' + s;
          var rec = Object.prototype.hasOwnProperty.call(parsed.skillRetention, key) ? parsed.skillRetention[key] : null;
          if (rec && typeof rec === 'object' && !Array.isArray(rec) && Number.isFinite(Number(rec.nextReviewAt))) {
            base.skillRetention[key] = {
              key: key,
              step: Number(s),
              itemId: typeof rec.itemId === 'string' ? rec.itemId.slice(0, 120) : '',
              stage: Math.max(0, Math.min(RETENTION_DAYS.length - 1, Math.round(Number(rec.stage) || 0))),
              needsRepair: Boolean(rec.needsRepair),
              lastReviewedAt: Number.isFinite(Number(rec.lastReviewedAt)) ? Number(rec.lastReviewedAt) : 0,
              nextReviewAt: Math.max(0, Number(rec.nextReviewAt)),
            };
          }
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
      if (Array.isArray(parsed.fluencySprints)) {
        base.fluencySprints = parsed.fluencySprints.filter(function (sp) {
          return sp && typeof sp === 'object' && !Array.isArray(sp) && Number.isFinite(Number(sp.total));
        }).slice(-20);
      }
      if (parsed.capstones && typeof parsed.capstones === 'object' && !Array.isArray(parsed.capstones)) {
        var cleanCaps = {};
        Object.keys(base.milestones).forEach(function (k) {
          var c = parsed.capstones[k];
          if (c && typeof c === 'object' && !Array.isArray(c) && typeof c.passed === 'boolean') {
            cleanCaps[k] = {
              step: Number(k),
              at: typeof c.at === 'string' ? c.at.slice(0, 40) : '',
              correct: Math.max(0, Math.round(Number(c.correct) || 0)),
              total: Math.max(0, Math.round(Number(c.total) || 0)),
              passed: c.passed,
            };
          }
        });
        base.capstones = cleanCaps;
      }
      base.weeklyLog = dailyUsage(parsed.weeklyLog);
      if (Number.isFinite(Number(parsed.activeSeconds))) {
        base.activeSeconds = Math.max(0, Math.round(Number(parsed.activeSeconds)));
        base.activeMinutes = Math.floor(base.activeSeconds / 60);
      }
      if (parsed.placement && typeof parsed.placement === 'object') base.placement = parsed.placement;
      if (parsed.hsRti && typeof parsed.hsRti === 'object' && !Array.isArray(parsed.hsRti)) {
        var hs = ensureHsRtiState(base);
        var srcHs = parsed.hsRti;
        hs.enabled = Boolean(srcHs.enabled);
        if (typeof srcHs.activeDomainId === 'string' && hs.domains[srcHs.activeDomainId]) {
          hs.activeDomainId = srcHs.activeDomainId;
        }
        if (Number.isFinite(Number(srcHs.seedBase)) && Number(srcHs.seedBase) >= 1) {
          hs.seedBase = Math.round(Number(srcHs.seedBase));
        }
        if (Number.isFinite(Number(srcHs.problemCounter)) && Number(srcHs.problemCounter) >= 0) {
          hs.problemCounter = Math.round(Number(srcHs.problemCounter));
        }
        if (srcHs.domains && typeof srcHs.domains === 'object') {
          Object.keys(hs.domains).forEach(function (dId) {
            var sd = srcHs.domains[dId];
            if (!sd || typeof sd !== 'object' || Array.isArray(sd)) return;
            var td = hs.domains[dId];
            td.attempted = Math.max(0, Math.round(Number(sd.attempted) || 0));
            td.correct = Math.max(0, Math.round(Number(sd.correct) || 0));
            td.firstTryCorrect = Math.max(0, Math.round(Number(sd.firstTryCorrect) || 0));
            td.consecutiveMisses = Math.max(0, Math.round(Number(sd.consecutiveMisses) || 0));
            td.consecutiveCorrect = Math.max(0, Math.round(Number(sd.consecutiveCorrect) || 0));
            td.mastered = Boolean(sd.mastered);
            td.masteryPct = Math.max(0, Math.min(100, Math.round(Number(sd.masteryPct) || 0)));
            var cleanMc = {};
            if (sd.misconceptionCounts && typeof sd.misconceptionCounts === 'object') {
              Object.keys(sd.misconceptionCounts).forEach(function (mcKey) {
                if (/^[a-z0-9_]{1,64}$/i.test(mcKey) && !(mcKey in Object.prototype)) {
                  var cnt = Math.round(Number(sd.misconceptionCounts[mcKey]) || 0);
                  if (cnt > 0) cleanMc[mcKey] = cnt;
                }
              });
            }
            td.misconceptionCounts = cleanMc;
          });
        }
        if (srcHs.routing && typeof srcHs.routing === 'object') {
          if (Array.isArray(srcHs.routing.stack)) {
            hs.routing.stack = srcHs.routing.stack.filter(function (f) {
              return f && typeof f === 'object' && hs.domains[f.targetDomainId] && hs.domains[f.prereqDomainId];
            }).slice(0, 2).map(function (f) {
              return {
                targetDomainId: f.targetDomainId,
                prereqDomainId: f.prereqDomainId,
                reason: String(f.reason || '').slice(0, 160),
                misconceptionCode: String(f.misconceptionCode || '').slice(0, 64),
                masteryTarget: Math.max(1, Math.min(5, Math.round(Number(f.masteryTarget) || 3))),
                prereqCorrect: Math.max(0, Math.round(Number(f.prereqCorrect) || 0)),
                depth: Math.max(1, Math.min(2, Math.round(Number(f.depth) || 1))),
                startedAt: String(f.startedAt || '').slice(0, 40),
              };
            });
          }
          if (Array.isArray(srcHs.routing.history)) {
            hs.routing.history = srcHs.routing.history.filter(function (h) {
              return h && typeof h === 'object' && hs.domains[h.targetDomainId] && hs.domains[h.prereqDomainId];
            }).slice(-30);
          }
          hs.routing.active = hs.routing.stack.length > 0;
        }
        if (Array.isArray(srcHs.interventionQueue)) {
          hs.interventionQueue = srcHs.interventionQueue.filter(function (q) {
            return q && typeof q === 'object' && hs.domains[q.domainId];
          }).slice(-40);
        }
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

  var FAMILY_MATH_LANGS = {
    en: { code: 'en', name: 'English', nativeName: 'English', dir: 'ltr', headlinePrefix: 'Family Math Progress Note — ', stepPrefix: 'Current milestone: Step ', weeklyPrefix: ' · Weekly active math practice: ', ofWord: ' of ', minutesWord: ' minutes.', tipsHeading: '5-Minute At-Home Ideas (No Special Materials Needed)', disclaimer: DISCLAIMER },
    es: { code: 'es', name: 'Spanish', nativeName: 'Espa\u00f1ol', dir: 'ltr', headlinePrefix: 'Nota Familiar de Matem\u00e1ticas \u2014 ', stepPrefix: 'Paso actual: Paso ', weeklyPrefix: ' \u00b7 Pr\u00e1ctica semanal activa: ', ofWord: ' de ', minutesWord: ' minutos.', tipsHeading: 'Ideas de 5 minutos en casa (sin materiales especiales)', disclaimer: 'Gu\u00eda informal de pr\u00e1ctica matem\u00e1tica \u2014 no es una prueba estandarizada ni calificaci\u00f3n escolar.' },
    pt: { code: 'pt', name: 'Portuguese', nativeName: 'Portugu\u00eas', dir: 'ltr', headlinePrefix: 'Nota Familiar de Matem\u00e1tica \u2014 ', stepPrefix: 'Etapa atual: Etapa ', weeklyPrefix: ' \u00b7 Pr\u00e1tica semanal ativa de matem\u00e1tica: ', ofWord: ' de ', minutesWord: ' minutos.', tipsHeading: 'Ideias de 5 minutos em casa (sem materiais especiais)', disclaimer: 'Guia informal de pr\u00e1tica de matem\u00e1tica \u2014 n\u00e3o \u00e9 um teste padronizado nem nota escolar.' },
    fr: { code: 'fr', name: 'French', nativeName: 'Fran\u00e7ais', dir: 'ltr', headlinePrefix: 'Note familiale de math\u00e9matiques \u2014 ', stepPrefix: '\u00c9tape actuelle : \u00c9tape ', weeklyPrefix: ' \u00b7 Pratique hebdomadaire active : ', ofWord: ' sur ', minutesWord: ' minutes.', tipsHeading: 'Id\u00e9es de 5 minutes \u00e0 la maison (sans mat\u00e9riel sp\u00e9cial)', disclaimer: 'Guide informel de pratique math\u00e9matique \u2014 ni test standardis\u00e9 ni note scolaire.' },
    ar: { code: 'ar', name: 'Arabic', nativeName: '\u0627\u0644\u0639\u0631\u0628\u064a\u0629', dir: 'rtl', headlinePrefix: '\u0645\u0644\u0627\u062d\u0638\u0629 \u0639\u0627\u0626\u0644\u064a\u0629 \u062d\u0648\u0644 \u062a\u0642\u062f\u0645 \u0627\u0644\u0631\u064a\u0627\u0636\u064a\u0627\u062a \u2014 ', stepPrefix: '\u0627\u0644\u062e\u0637\u0648\u0629 \u0627\u0644\u062d\u0627\u0644\u064a\u0629: \u0627\u0644\u062e\u0637\u0648\u0629 ', weeklyPrefix: ' \u00b7 \u0627\u0644\u062a\u062f\u0631\u064a\u0628 \u0627\u0644\u0623\u0633\u0628\u0648\u0639\u064a \u0627\u0644\u0646\u0634\u0637: ', ofWord: ' \u0645\u0646 ', minutesWord: ' \u062f\u0642\u064a\u0642\u0629.', tipsHeading: '\u0623\u0641\u0643\u0627\u0631 \u0644\u0645\u062f\u0629 5 \u062f\u0642\u0627\u0626\u0642 \u0641\u064a \u0627\u0644\u0645\u0646\u0632\u0644 (\u062f\u0648\u0646 \u0623\u062f\u0648\u0627\u062a \u062e\u0627\u0635\u0629)', disclaimer: '\u062f\u0644\u064a\u0644 \u062a\u062f\u0631\u064a\u0628 \u063a\u064a\u0631 \u0631\u0633\u0645\u064a \u0641\u064a \u0627\u0644\u0631\u064a\u0627\u0636\u064a\u0627\u062a \u2014 \u0644\u064a\u0633 \u0627\u062e\u062a\u0628\u0627\u0631\u064b\u0627 \u0645\u0639\u064a\u0627\u0631\u064a\u064b\u0627 \u0648\u0644\u0627 \u062f\u0631\u062c\u0629 \u0645\u062f\u0631\u0633\u064a\u0629.' },
    vi: { code: 'vi', name: 'Vietnamese', nativeName: 'Ti\u1ebfng Vi\u1ec7t', dir: 'ltr', headlinePrefix: 'Ghi ch\u00fa gia \u0111\u00ecnh v\u1ec1 ti\u1ebfn b\u1ed9 To\u00e1n \u2014 ', stepPrefix: 'B\u01b0\u1edbc hi\u1ec7n t\u1ea1i: B\u01b0\u1edbc ', weeklyPrefix: ' \u00b7 Th\u1eddi gian luy\u1ec7n To\u00e1n h\u1eb1ng tu\u1ea7n: ', ofWord: ' / ', minutesWord: ' ph\u00fat.', tipsHeading: '\u00dd t\u01b0\u1edfng 5 ph\u00fat t\u1ea1i nh\u00e0 (kh\u00f4ng c\u1ea7n d\u1ee5ng c\u1ee5 \u0111\u1eb7c bi\u1ec7t)', disclaimer: 'H\u01b0\u1edbng d\u1eabn luy\u1ec7n t\u1eadp To\u00e1n kh\u00f4ng ch\u00ednh th\u1ee9c \u2014 kh\u00f4ng ph\u1ea3i b\u00e0i ki\u1ec3m tra chu\u1ea9n h\u00f3a hay \u0111i\u1ec3m s\u1ed1.' },
    zh: { code: 'zh', name: 'Simplified Chinese', nativeName: '\u7b80\u4f53\u4e2d\u6587', dir: 'ltr', headlinePrefix: '\u6570\u5b66\u5b66\u4e60\u8fdb\u5c55\u5bb6\u5ead\u901a\u77e5 \u2014 ', stepPrefix: '\u5f53\u524d\u6b65\u9aa4\uff1a\u7b2c ', weeklyPrefix: ' \u00b7 \u6bcf\u5468\u6709\u6548\u6570\u5b66\u7ec3\u4e60\uff1a', ofWord: ' / ', minutesWord: ' \u5206\u949f\u3002', tipsHeading: '\u5bb6\u5ead 5 \u5206\u949f\u5c0f\u7ec3\u4e60\uff08\u65e0\u9700\u7279\u6b8a\u6750\u6599\uff09', disclaimer: '\u975e\u6b63\u5f0f\u6570\u5b66\u7ec3\u4e60\u6307\u5357 \u2014 \u975e\u6807\u51c6\u5316\u6d4b\u8bd5\u6216\u5b66\u6821\u6210\u7ee9\u3002' },
    so: { code: 'so', name: 'Somali', nativeName: 'Soomaali', dir: 'ltr', headlinePrefix: 'Warqadda Qoyska ee Horumarka Xisaabta \u2014 ', stepPrefix: 'Tallaabada hadda: Tallaabo ', weeklyPrefix: ' \u00b7 Tababarka xisaabta toddobaadka: ', ofWord: ' ka mid ah ', minutesWord: ' daqiiqo.', tipsHeading: 'Fikrado 5 daqiiqo ah oo guriga ah (qalab gaar ah looma baahna)', disclaimer: 'Hagaha tababarka xisaabta ee aan rasmiga ahayn \u2014 ma aha imtixaan rasmi ah ama darajo dugsi.' },
    ht: { code: 'ht', name: 'Haitian Creole', nativeName: 'Krey\u00f2l Ayisyen', dir: 'ltr', headlinePrefix: 'N\u00f2t Fanmi pou Pwogr\u00e8 Matematik \u2014 ', stepPrefix: 'Etap akty\u00e8l: Etap ', weeklyPrefix: ' \u00b7 Pratik matematik chak sem\u00e8n: ', ofWord: ' sou ', minutesWord: ' minit.', tipsHeading: 'Lide 5 minit lakay (pa bezwen matery\u00e8l espesyal)', disclaimer: 'Gid pratik matematik enf\u00f2m\u00e8l \u2014 se pa yon t\u00e8s estanda ni yon n\u00f2t lek\u00f2l.' },
    sw: { code: 'sw', name: 'Swahili', nativeName: 'Kiswahili', dir: 'ltr', headlinePrefix: 'Ujumbe wa Familia kuhusu Maendeleo ya Hisabati \u2014 ', stepPrefix: 'Hatua ya sasa: Hatua ', weeklyPrefix: ' \u00b7 Mazoezi ya hisabati ya wiki: ', ofWord: ' kati ya ', minutesWord: ' dakika.', tipsHeading: 'Mawazo ya dakika 5 nyumbani (hakuna vifaa maalum vinavyohitajika)', disclaimer: 'Mwongozo usio rasmi wa mazoezi ya hisabati \u2014 si mtihani rasmi wala alama ya shule.' },
    fa: { code: 'fa', name: 'Farsi / Dari', nativeName: '\u0641\u0627\u0631\u0633\u06cc / \u062f\u0631\u06cc', dir: 'rtl', headlinePrefix: '\u06cc\u0627\u062f\u062f\u0627\u0634\u062a \u062e\u0627\u0646\u0648\u0627\u062f\u06af\u06cc \u067e\u06cc\u0634\u0631\u0641\u062a \u0631\u06cc\u0627\u0636\u06cc \u2014 ', stepPrefix: '\u0645\u0631\u062d\u0644\u0647 \u0641\u0639\u0644\u06cc: \u06af\u0627\u0645 ', weeklyPrefix: ' \u00b7 \u062a\u0645\u0631\u06cc\u0646 \u0641\u0639\u0627\u0644 \u0647\u0641\u062a\u06af\u06cc \u0631\u06cc\u0627\u0636\u06cc: ', ofWord: ' \u0627\u0632 ', minutesWord: ' \u062f\u0642\u06cc\u0642\u0647.', tipsHeading: '\u0627\u06cc\u062f\u0647\u200c\u0647\u0627\u06cc 5 \u062f\u0642\u06cc\u0642\u0647\u200c\u0627\u06cc \u062f\u0631 \u062e\u0627\u0646\u0647 (\u0628\u062f\u0648\u0646 \u0648\u0633\u0627\u06cc\u0644 \u062e\u0627\u0635)', disclaimer: '\u0631\u0627\u0647\u0646\u0645\u0627\u06cc \u063a\u06cc\u0631\u0631\u0633\u0645\u06cc \u062a\u0645\u0631\u06cc\u0646 \u0631\u06cc\u0627\u0636\u06cc \u2014 \u0622\u0632\u0645\u0648\u0646 \u0627\u0633\u062a\u0627\u0646\u062f\u0627\u0631\u062f \u06cc\u0627 \u0646\u0645\u0631\u0647 \u0645\u062f\u0631\u0633\u0647 \u0646\u06cc\u0633\u062a.' },
    ln: { code: 'ln', name: 'Lingala', nativeName: 'Ling\u00e1la', dir: 'ltr', headlinePrefix: 'Mokanda mpo na Libota: Bokoli na Matematiki \u2014 ', stepPrefix: 'Etambe ya lelo: Etambe ', weeklyPrefix: ' \u00b7 Komesana ya matematiki na p\u0254s\u0254: ', ofWord: ' na kati ya ', minutesWord: ' miniti.', tipsHeading: 'Makanisi ya miniti 5 na ndako (esengeli bisaleli ya sipesiale te)', disclaimer: 'Litambwisi ya komesana na matematiki kaka \u2014 ezali ekizam\u025b ya leta te mpe noti ya kelasi te.' },
    rw: { code: 'rw', name: 'Kinyarwanda', nativeName: 'Ikinyarwanda', dir: 'ltr', headlinePrefix: 'Ubutumwa ku Muryango: Iterambere mu Mibare \u2014 ', stepPrefix: 'Intambwe igezweho: Intambwe ', weeklyPrefix: ' \u00b7 Imyitozo y\u2019imibare mu cyumweru: ', ofWord: ' kuri ', minutesWord: ' iminota.', tipsHeading: 'Ibitekerezo by\u2019iminota 5 mu rugo (nta bikoresho byihariye bikenewe)', disclaimer: 'Ubuyobozi bw\u2019imyitozo y\u2019imibare gusa \u2014 si ikizamini rusange cyangwa amanota y\u2019ishuri.' },
    rn: { code: 'rn', name: 'Kirundi', nativeName: 'Ikirundi', dir: 'ltr', headlinePrefix: 'Ubutumwa ku Muryango: Iterambere mu Biharuro \u2014 ', stepPrefix: 'Intambwe igezweko: Intambwe ', weeklyPrefix: ' \u00b7 Imyimenyerezo y\u2019ibiharuro mu ndwi: ', ofWord: ' kuri ', minutesWord: ' iminota.', tipsHeading: 'Ivyiyumviro vy\u2019iminota 5 muhira (nta bikoresho bidasanzwe bikenewe)', disclaimer: 'Ubuyobozi bw\u2019imyimenyerezo y\u2019ibiharuro gusa \u2014 si ikibazo c\u2019ishure canke amanota.' },
    ps: { code: 'ps', name: 'Pashto', nativeName: '\u067e\u069a\u062a\u0648', dir: 'rtl', headlinePrefix: '\u062f \u0631\u06cc\u0627\u0636\u064a \u062f \u067e\u0631\u0645\u062e\u062a\u06ab \u06a9\u0648\u0631\u0646\u06cd \u06cc\u0627\u062f\u069a\u062a \u2014 ', stepPrefix: '\u0627\u0648\u0633\u0646\u06cc \u067e\u0693\u0627\u0648: \u06ab\u0627\u0645 ', weeklyPrefix: ' \u00b7 \u062f \u0627\u0648\u0646\u06cd \u0641\u0639\u0627\u0644 \u062f \u0631\u06cc\u0627\u0636\u064a \u062a\u0645\u0631\u06cc\u0646: ', ofWord: ' \u0644\u0647 ', minutesWord: ' \u062f\u0642\u06cc\u0642\u0648.', tipsHeading: '\u067e\u0647 \u06a9\u0648\u0631 \u06a9\u06d0 \u062f 5 \u062f\u0642\u06cc\u0642\u0648 \u0627\u0633\u0627\u0646\u0647 \u062a\u0645\u0631\u06cc\u0646\u0648\u0646\u0647 (\u0681\u0627\u0646\u06ab\u0693\u0648 \u062a\u0648\u06a9\u0648 \u062a\u0647 \u0627\u0693\u062a\u06cc\u0627 \u0646\u0634\u062a\u0647)', disclaimer: '\u062f \u0631\u06cc\u0627\u0636\u064a \u062f \u062a\u0645\u0631\u06cc\u0646 \u063a\u06cc\u0631\u0631\u0633\u0645\u064a \u0644\u0627\u0631\u069a\u0648\u062f \u2014 \u0645\u0639\u06cc\u0627\u0631\u064a \u0627\u0632\u0645\u0648\u06cc\u0646\u0647 \u06cc\u0627 \u062f \u069a\u0648\u0648\u0646\u0681\u064a \u0646\u0645\u0631\u0647 \u0646\u0647 \u062f\u0647.' },
    uk: { code: 'uk', name: 'Ukrainian', nativeName: '\u0423\u043a\u0440\u0430\u0457\u043d\u0441\u044c\u043a\u0430', dir: 'ltr', headlinePrefix: '\u041f\u0430\u043c\u2019\u044f\u0442\u043a\u0430 \u0434\u043b\u044f \u0440\u043e\u0434\u0438\u043d\u0438: \u043f\u0440\u043e\u0433\u0440\u0435\u0441 \u0437 \u043c\u0430\u0442\u0435\u043c\u0430\u0442\u0438\u043a\u0438 \u2014 ', stepPrefix: '\u041f\u043e\u0442\u043e\u0447\u043d\u0438\u0439 \u043a\u0440\u043e\u043a: \u041a\u0440\u043e\u043a ', weeklyPrefix: ' \u00b7 \u0429\u043e\u0442\u0438\u0436\u043d\u0435\u0432\u0430 \u0430\u043a\u0442\u0438\u0432\u043d\u0430 \u043f\u0440\u0430\u043a\u0442\u0438\u043a\u0430: ', ofWord: ' \u0437 ', minutesWord: ' \u0445\u0432.', tipsHeading: '5-\u0445\u0432\u0438\u043b\u0438\u043d\u043d\u0456 \u0456\u0434\u0435\u0457 \u0434\u043b\u044f \u0434\u043e\u043c\u0443 (\u0431\u0435\u0437 \u0441\u043f\u0435\u0446\u0456\u0430\u043b\u044c\u043d\u0438\u0445 \u043c\u0430\u0442\u0435\u0440\u0456\u0430\u043b\u0456\u0432)', disclaimer: '\u041d\u0435\u0444\u043e\u0440\u043c\u0430\u043b\u044c\u043d\u0438\u0439 \u043e\u0440\u0456\u0454\u043d\u0442\u0438\u0440 \u0434\u043b\u044f \u043f\u0440\u0430\u043a\u0442\u0438\u043a\u0438 \u043c\u0430\u0442\u0435\u043c\u0430\u0442\u0438\u043a\u0438 \u2014 \u043d\u0435 \u0441\u0442\u0430\u043d\u0434\u0430\u0440\u0442\u0438\u0437\u043e\u0432\u0430\u043d\u0438\u0439 \u0442\u0435\u0441\u0442 \u0456 \u043d\u0435 \u0448\u043a\u0456\u043b\u044c\u043d\u0430 \u043e\u0446\u0456\u043d\u043a\u0430.' },
    ru: { code: 'ru', name: 'Russian', nativeName: '\u0420\u0443\u0441\u0441\u043a\u0438\u0439', dir: 'ltr', headlinePrefix: '\u041f\u0430\u043c\u044f\u0442\u043a\u0430 \u0434\u043b\u044f \u0441\u0435\u043c\u044c\u0438: \u043f\u0440\u043e\u0433\u0440\u0435\u0441\u0441 \u043f\u043e \u043c\u0430\u0442\u0435\u043c\u0430\u0442\u0438\u043a\u0435 \u2014 ', stepPrefix: '\u0422\u0435\u043a\u0443\u0449\u0438\u0439 \u0448\u0430\u0433: \u0428\u0430\u0433 ', weeklyPrefix: ' \u00b7 \u0415\u0436\u0435\u043d\u0435\u0434\u0435\u043b\u044c\u043d\u0430\u044f \u0430\u043a\u0442\u0438\u0432\u043d\u0430\u044f \u043f\u0440\u0430\u043a\u0442\u0438\u043a\u0430: ', ofWord: ' \u0438\u0437 ', minutesWord: ' \u043c\u0438\u043d.', tipsHeading: '5-\u043c\u0438\u043d\u0443\u0442\u043d\u044b\u0435 \u0438\u0434\u0435\u0438 \u0434\u043b\u044f \u0434\u043e\u043c\u0430 (\u0431\u0435\u0437 \u0441\u043f\u0435\u0446\u0438\u0430\u043b\u044c\u043d\u044b\u0445 \u043c\u0430\u0442\u0435\u0440\u0438\u0430\u043b\u043e\u0432)', disclaimer: '\u041d\u0435\u0444\u043e\u0440\u043c\u0430\u043b\u044c\u043d\u044b\u0439 \u043e\u0440\u0438\u0435\u043d\u0442\u0438\u0440 \u0434\u043b\u044f \u043f\u0440\u0430\u043a\u0442\u0438\u043a\u0438 \u043c\u0430\u0442\u0435\u043c\u0430\u0442\u0438\u043a\u0438 \u2014 \u043d\u0435 \u0441\u0442\u0430\u043d\u0434\u0430\u0440\u0442\u0438\u0437\u0438\u0440\u043e\u0432\u0430\u043d\u043d\u044b\u0439 \u0442\u0435\u0441\u0442 \u0438 \u043d\u0435 \u0448\u043a\u043e\u043b\u044c\u043d\u0430\u044f \u043e\u0446\u0435\u043d\u043a\u0430.' },
    hi: { code: 'hi', name: 'Hindi', nativeName: '\u0939\u093f\u0928\u094d\u0926\u0940', dir: 'ltr', headlinePrefix: '\u0917\u0923\u093f\u0924 \u092a\u094d\u0930\u0917\u0924\u093f \u092a\u093e\u0930\u093f\u0935\u093e\u0930\u093f\u0915 \u0928\u094b\u091f \u2014 ', stepPrefix: '\u0935\u0930\u094d\u0924\u092e\u093e\u0928 \u091a\u0930\u0923: \u091a\u0930\u0923 ', weeklyPrefix: ' \u00b7 \u0938\u093e\u092a\u094d\u0924\u093e\u0939\u093f\u0915 \u0938\u0915\u094d\u0930\u093f\u092f \u0917\u0923\u093f\u0924 \u0905\u092d\u094d\u092f\u093e\u0938: ', ofWord: ' / ', minutesWord: ' \u092e\u093f\u0928\u091f\u0964', tipsHeading: '\u0918\u0930 \u092a\u0930 5 \u092e\u093f\u0928\u091f \u0915\u0947 \u0906\u0938\u093e\u0928 \u0909\u092a\u093e\u092f (\u0915\u093f\u0938\u0940 \u0935\u093f\u0936\u0947\u0937 \u0938\u093e\u092e\u0917\u094d\u0930\u0940 \u0915\u0940 \u0906\u0935\u0936\u094d\u092f\u0915\u0924\u093e \u0928\u0939\u0940\u0902)', disclaimer: '\u0905\u0928\u094c\u092a\u091a\u093e\u0930\u093f\u0915 \u0917\u0923\u093f\u0924 \u0905\u092d\u094d\u092f\u093e\u0938 \u092e\u093e\u0930\u094d\u0917\u0926\u0930\u094d\u0936\u093f\u0915\u093e \u2014 \u092f\u0939 \u0915\u094b\u0908 \u092e\u093e\u0928\u0915\u0940\u0915\u0943\u0924 \u092a\u0930\u0940\u0915\u094d\u0937\u093e \u092f\u093e \u0938\u094d\u0915\u0942\u0932 \u0917\u094d\u0930\u0947\u0921 \u0928\u0939\u0940\u0902 \u0939\u0948\u0964' },
    bn: { code: 'bn', name: 'Bengali', nativeName: '\u09ac\u09be\u0982\u09b2\u09be', dir: 'ltr', headlinePrefix: '\u0997\u09a3\u09bf\u09a4 \u0985\u0997\u09cd\u09b0\u0997\u09a4\u09bf\u09b0 \u09aa\u09be\u09b0\u09bf\u09ac\u09be\u09b0\u09bf\u0995 \u09ac\u09be\u09b0\u09cd\u09a4\u09be \u2014 ', stepPrefix: '\u09ac\u09b0\u09cd\u09a4\u09ae\u09be\u09a8 \u09a7\u09be\u09aa: \u09a7\u09be\u09aa ', weeklyPrefix: ' \u00b7 \u09b8\u09be\u09aa\u09cd\u09a4\u09be\u09b9\u09bf\u0995 \u09b8\u0995\u09cd\u09b0\u09bf\u09af\u09bc \u0997\u09a3\u09bf\u09a4 \u0985\u09a8\u09c1\u09b6\u09c0\u09b2\u09a8: ', ofWord: ' / ', minutesWord: ' \u09ae\u09bf\u09a8\u09bf\u099f\u0964', tipsHeading: '\u09ac\u09be\u09a1\u09bc\u09bf\u09a4\u09c7 \u09eb \u09ae\u09bf\u09a8\u09bf\u099f\u09c7\u09b0 \u09b8\u09b9\u099c \u09a7\u09be\u09b0\u09a3\u09be (\u09ac\u09bf\u09b6\u09c7\u09b7 \u0989\u09aa\u0995\u09b0\u09a3 \u09b2\u09be\u0997\u09ac\u09c7 \u09a8\u09be)', disclaimer: '\u0985\u09a8\u09be\u09a8\u09c1\u09b7\u09cd\u09a0\u09be\u09a8\u09bf\u0995 \u0997\u09a3\u09bf\u09a4 \u0985\u09a8\u09c1\u09b6\u09c0\u09b2\u09a8 \u09a8\u09bf\u09b0\u09cd\u09a6\u09c7\u09b6\u09bf\u0995\u09be \u2014 \u098f\u099f\u09bf \u09ae\u09be\u09a8\u09b8\u09ae\u09cd\u09ae\u09a4 \u09aa\u09b0\u09c0\u0995\u09cd\u09b7\u09be \u09ac\u09be \u09b8\u09cd\u0995\u09c1\u09b2\u09c7\u09b0 \u09a8\u09ae\u09cd\u09ac\u09b0 \u09a8\u09af\u09bc\u0964' },
    ur: { code: 'ur', name: 'Urdu', nativeName: '\u0627\u0631\u062f\u0648', dir: 'rtl', headlinePrefix: '\u0631\u06cc\u0627\u0636\u06cc \u06a9\u06cc \u067e\u06cc\u0634 \u0631\u0641\u062a \u06a9\u0627 \u062e\u0627\u0646\u062f\u0627\u0646\u06cc \u0646\u0648\u0679 \u2014 ', stepPrefix: '\u0645\u0648\u062c\u0648\u062f\u06c1 \u0645\u0631\u062d\u0644\u06c1: \u0645\u0631\u062d\u0644\u06c1 ', weeklyPrefix: ' \u00b7 \u06c1\u0641\u062a\u06c1 \u0648\u0627\u0631 \u0641\u0639\u0627\u0644 \u0631\u06cc\u0627\u0636\u06cc \u0645\u0634\u0642: ', ofWord: ' \u0627\u0632 ', minutesWord: ' \u0645\u0646\u0679\u06d4', tipsHeading: '\u06af\u06be\u0631 \u067e\u0631 5 \u0645\u0646\u0679 \u06a9\u06d2 \u0622\u0633\u0627\u0646 \u0645\u0634\u0648\u0631\u06d2 (\u06a9\u0633\u06cc \u062e\u0627\u0635 \u0633\u0627\u0645\u0627\u0646 \u06a9\u06cc \u0636\u0631\u0648\u0631\u062a \u0646\u06c1\u06cc\u06ba)', disclaimer: '\u063a\u06cc\u0631 \u0631\u0633\u0645\u06cc \u0631\u06cc\u0627\u0636\u06cc \u0645\u0634\u0642 \u0631\u06c1\u0646\u0645\u0627 \u2014 \u06cc\u06c1 \u0645\u0639\u06cc\u0627\u0631\u06cc \u0627\u0645\u062a\u062d\u0627\u0646 \u06cc\u0627 \u0627\u0633\u06a9\u0648\u0644 \u06af\u0631\u06cc\u0688 \u0646\u06c1\u06cc\u06ba \u06c1\u06d2\u06d4' },
    ne: { code: 'ne', name: 'Nepali', nativeName: '\u0928\u0947\u092a\u093e\u0932\u0940', dir: 'ltr', headlinePrefix: '\u0917\u0923\u093f\u0924 \u092a\u094d\u0930\u0917\u0924\u093f \u092a\u093e\u0930\u093f\u0935\u093e\u0930\u093f\u0915 \u0928\u094b\u091f \u2014 ', stepPrefix: '\u0939\u093e\u0932\u0915\u094b \u091a\u0930\u0923: \u091a\u0930\u0923 ', weeklyPrefix: ' \u00b7 \u0938\u093e\u092a\u094d\u0924\u093e\u0939\u093f\u0915 \u0938\u0915\u094d\u0930\u093f\u092f \u0917\u0923\u093f\u0924 \u0905\u092d\u094d\u092f\u093e\u0938: ', ofWord: ' / ', minutesWord: ' \u092e\u093f\u0928\u0947\u091f\u0964', tipsHeading: '\u0918\u0930\u092e\u093e \u096b \u092e\u093f\u0928\u0947\u091f\u0915\u093e \u0938\u091c\u093f\u0932\u093e \u0909\u092a\u093e\u092f (\u0935\u093f\u0936\u0947\u0937 \u0938\u093e\u092e\u0917\u094d\u0930\u0940 \u091a\u093e\u0939\u093f\u0901\u0926\u0948\u0928)', disclaimer: '\u0905\u0928\u094c\u092a\u091a\u093e\u0930\u093f\u0915 \u0917\u0923\u093f\u0924 \u0905\u092d\u094d\u092f\u093e\u0938 \u092e\u093e\u0930\u094d\u0917\u0926\u0930\u094d\u0936\u0928 \u2014 \u092f\u094b \u092e\u093e\u0928\u0915\u0940\u0915\u0943\u0924 \u092a\u0930\u0940\u0915\u094d\u0937\u093e \u0935\u093e \u0935\u093f\u0926\u094d\u092f\u093e\u0932\u092f \u0917\u094d\u0930\u0947\u0921 \u0939\u094b\u0907\u0928\u0964' },
    ko: { code: 'ko', name: 'Korean', nativeName: '\ud55c\uad6d\uc5b4', dir: 'ltr', headlinePrefix: '\uc218\ud559 \ud559\uc2b5 \uc9c4\ud589 \uac00\uc815 \uc548\ub0b4 \u2014 ', stepPrefix: '\ud604\uc7ac \ub2e8\uacc4: \ub2e8\uacc4 ', weeklyPrefix: ' \u00b7 \uc8fc\uac04 \uc218\ud559 \uc5f0\uc2b5: ', ofWord: ' / ', minutesWord: '\ubd84.', tipsHeading: '\uac00\uc815\uc5d0\uc11c 5\ubd84 \uc5f0\uc2b5 \uc544\uc774\ub514\uc5b4(\ud2b9\ubcc4\ud55c \uc900\ube44\ubb3c \ubd88\ud544\uc694)', disclaimer: '\ube44\uacf5\uc2dd \uc218\ud559 \uc5f0\uc2b5 \uc548\ub0b4 \u2014 \ud45c\uc900\ud654 \uc2dc\ud5d8\uc774\ub098 \ud559\uad50 \uc131\uc801\uc774 \uc544\ub2d9\ub2c8\ub2e4.' },
    tl: { code: 'tl', name: 'Tagalog', nativeName: 'Tagalog', dir: 'ltr', headlinePrefix: 'Tala sa Pamilya para sa Pag-unlad sa Math \u2014 ', stepPrefix: 'Kasalukuyang hakbang: Hakbang ', weeklyPrefix: ' \u00b7 Lingguhang aktibong pagsasanay sa math: ', ofWord: ' sa ', minutesWord: ' minuto.', tipsHeading: 'Mga 5-minutong gawain sa bahay (walang kailangang espesyal na gamit)', disclaimer: 'Impormal na gabay sa pagsasanay sa math \u2014 hindi pamantayang pagsusulit o marka sa paaralan.' },
  };
  var FAMILY_MATH_LANG_ORDER = ['en', 'es', 'pt', 'fr', 'ar', 'vi', 'zh', 'so', 'ht', 'sw', 'fa', 'ln', 'rw', 'rn', 'ps', 'uk', 'ru', 'hi', 'bn', 'ur', 'ne', 'ko', 'tl'];

  function listFamilyMathLanguages() {
    return FAMILY_MATH_LANG_ORDER.map(function (c) {
      var m = FAMILY_MATH_LANGS[c];
      return { code: m.code, name: m.name, nativeName: m.nativeName, dir: m.dir };
    });
  }

  function buildFamilyMathNote(profile, lang) {
    var bank = getBank();
    var rawCode = String(lang || '').trim().toLowerCase();
    if (rawCode.indexOf('-') > 0) rawCode = rawCode.split('-')[0];
    var meta = Object.prototype.hasOwnProperty.call(FAMILY_MATH_LANGS, rawCode) ? FAMILY_MATH_LANGS[rawCode] : FAMILY_MATH_LANGS.en;
    var isEs = meta.code === 'es';
    var step = clampStep((profile && profile.currentStep) || 1, bank);
    var ms = bank ? bank.getMilestone(step) : { step: step, name: 'Step ' + step, strand: 'number_place_value' };
    var mins = getWeeklyActiveMinutes(profile);
    var goal = (profile && profile.weeklyGoalMin) || 45;
    var tips;
    if (isEs) {
      if (step <= 4) {
        tips = ['Cuenten monedas o frijoles en grupos de 10 y unidades sueltas; pida a su estudiante decir el n\u00famero total.', 'Pregunte "\u00bfCu\u00e1nto falta para llegar a 10?" con n\u00fameros peque\u00f1os durante el desayuno o en camino a la escuela.'];
      } else if (step <= 6) {
        tips = ['Busquen arreglos en casa (cartones de huevos, baldosas, ventanas) y digan la multiplicaci\u00f3n que forman.', 'Separen un n\u00famero grande en decenas y unidades (por ejemplo, 24 \u00d7 3 = 20 \u00d7 3 + 4 \u00d7 3) antes de sumar.'];
      } else if (step <= 8) {
        tips = ['Al cocinar o cortar fruta, comparen mitades, cuartos y tercios preguntando cu\u00e1l parte es m\u00e1s grande y por qu\u00e9.', 'Dibujen dos barras del mismo tama\u00f1o para comparar fracciones antes de escribir <, = o >.'];
      } else if (step <= 10) {
        tips = ['Practiquen leyendo un reloj de manecillas y calculando cu\u00e1ntos minutos faltan para la siguiente hora en punto.', 'Resuelvan acertijos cortos de equilibrio ("Pens\u00e9 en un n\u00famero, le sum\u00e9 5 y dio 12 \u2014 \u00bfcu\u00e1l es?") explicando cada paso.'];
      } else if (step <= 12) {
        tips = ['Al comprar o ajustar una receta, comparen precios por unidad o razones (por ejemplo, 2 por $5 frente a 4 por $9) y pida a su estudiante explicar su razonamiento.', 'Usen cambios de temperatura o saldo en una tabla sencilla para hablar sobre n\u00fameros positivos y negativos en contexto.'];
      } else if (step <= 15) {
        tips = ['Comparen dos planes de la vida diaria (costo inicial m\u00e1s tarifa por mes o por hora) y pregunten en qu\u00e9 punto cuestan lo mismo.', 'Cuando practiquen ecuaciones o sistemas de dos pasos, pidan a su estudiante sustituir su respuesta en el problema original para comprobar si funciona.'];
      } else if (step <= 18) {
        tips = ['Miren una tabla o gr\u00e1fica juntos y pregunten si el patr\u00f3n cambia a ritmo constante (lineal) o cada vez m\u00e1s r\u00e1pido (curvo/cuadr\u00e1tico).', 'Inviten a su estudiante a explicar en voz alta un paso resuelto con exponentes o funciones antes de pasar al siguiente ejercicio.'];
      } else {
        tips = ['Comparen medidas de \u00e1rea, volumen o escala en un plano, mapa o proyecto del hogar explicando qu\u00e9 unidades se usan.', 'Al leer una gr\u00e1fica o estad\u00edstica en las noticias o deportes, pregunten si el promedio y la variaci\u00f3n respaldan el titular.'];
      }
    } else {
      if (step <= 4) {
        tips = ['Group everyday objects (coins, beans, blocks) into bundles of 10 and leftover ones, and ask your child to name the total.', 'Play a 2-minute "Make 10" game ("If I say 7, how many more to make 10?") during breakfast or a walk.'];
      } else if (step <= 6) {
        tips = ['Spot arrays around the home (egg cartons, muffin tins, window panes) and name the matching multiplication equation.', 'Break bigger multiplication into friendly tens and ones (for example, 24 \u00d7 3 = 20 \u00d7 3 + 4 \u00d7 3) before adding.'];
      } else if (step <= 8) {
        tips = ['When cooking or cutting snacks, compare halves, thirds, and fourths and talk about why fewer cuts make bigger pieces.', 'Sketch two equal-length bars to compare fractions visually before choosing <, =, or >.'];
      } else if (step <= 10) {
        tips = ['Read an analog clock together and ask how many minutes until the next hour or 25 minutes later.', 'Play quick balance riddles ("I thought of a number, added 5, and got 12 \u2014 how can we undo it?") and talk through each step.'];
      } else if (step <= 12) {
        tips = ['While shopping or scaling a recipe, compare unit prices or ratios (for example, 2 for $5 vs. 4 for $9) and ask your student to talk through their reasoning.', 'Use everyday temperature drops or elevation changes to discuss adding and subtracting signed numbers.'];
      } else if (step <= 15) {
        tips = ['Compare two everyday plans that have a starting fee plus a per-unit rate, and ask when both plans cost the same.', 'After solving a multi-step equation or system, invite your student to plug the value back into the original equation to verify it works.'];
      } else if (step <= 18) {
        tips = ['Look at a simple table or graph together and ask whether the pattern grows at a steady rate (linear) or bends faster (curved/quadratic).', 'Ask your student to talk aloud through one worked step with functions or exponents before trying a fresh problem on their own.'];
      } else {
        tips = ['Compare area, volume, or scale measurements on a room sketch, map, or household project and talk about which units fit best.', 'When reading a chart in sports or news, ask whether the average and spread genuinely match the headline claim.'];
      }
    }
    return {
      lang: meta.code,
      dir: meta.dir,
      name: meta.name,
      nativeName: meta.nativeName,
      headline: meta.headlinePrefix + ((profile && profile.learnerCode) || 'MathExplorer1'),
      issuedDate: todayKey(),
      stepLine: meta.stepPrefix + ms.step + ' (' + ms.name + ')' + meta.weeklyPrefix + mins + meta.ofWord + goal + meta.minutesWord,
      tipsHeading: meta.tipsHeading,
      tips: tips,
      disclaimer: meta.disclaimer,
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
      issuedDate: todayKey(),
      disclaimer: DISCLAIMER,
    };
  }

  // =========================================================================
  // High School Math RTI Engine (Steps 11–20):
  //   - Infinite-Practice Seeded Problem Selection (33 Generators across 10 Domains)
  //   - 3-Stage Progressive Worked Hint Fading & Misconception-Specific Coaching
  //   - Interactive SVG Coordinate-Plane & Number-Line Grading (evaluatePlotAnswer)
  //   - Prerequisite Skill-Tree Auto-Routing (2 misses -> 1-2 rungs down -> 3 correct -> re-test target)
  //   - Weekly Mastery Progress & 1-Click 24-Column Results CSV + Teacher Intervention Queue CSV
  // =========================================================================

  var HS_PREREQ_MASTERY_TARGET = 3;
  var HS_ROUTE_MISS_TRIGGER = 2;
  var HS_MAX_ROUTE_DEPTH = 2;

  function setHsRtiMode(profile, enabled, domainIdOrStep) {
    if (!profile) return null;
    var bank = getBank();
    var hs = ensureHsRtiState(profile);
    hs.enabled = Boolean(enabled);
    if (domainIdOrStep != null && bank && typeof bank.getHsRtiDomain === 'function') {
      var dom = bank.getHsRtiDomain(domainIdOrStep);
      if (dom && hs.domains[dom.domainId]) {
        hs.activeDomainId = dom.domainId;
        profile.currentStep = dom.step;
        if (profile.milestones[dom.step]) profile.milestones[dom.step].unlocked = true;
      }
    } else if (hs.enabled && profile.currentStep < 11 && bank && typeof bank.getHsRtiDomain === 'function') {
      var curDom = bank.getHsRtiDomain(hs.activeDomainId);
      if (curDom) {
        profile.currentStep = curDom.step;
        if (profile.milestones[curDom.step]) profile.milestones[curDom.step].unlocked = true;
      }
    }
    profile.updatedAt = isoNow();
    return hs;
  }

  function getHsRtiProblem(profile, opts) {
    var bank = getBank();
    if (!bank || typeof bank.generateHsRtiProblem !== 'function') return null;
    var hs = ensureHsRtiState(profile);
    var options = opts || {};
    var targetKey = options.domainId || options.step || hs.activeDomainId;
    var dom = bank.getHsRtiDomain(targetKey);
    var seed;
    if (options.seed != null && Number.isFinite(Number(options.seed))) {
      seed = Math.abs(Math.round(Number(options.seed))) || 1;
    } else {
      hs.problemCounter += 1;
      seed = hs.seedBase + hs.problemCounter * 17;
    }
    var prob = bank.generateHsRtiProblem(dom.domainId, seed, options);
    var topFrame = hs.routing.stack.length ? hs.routing.stack[hs.routing.stack.length - 1] : null;
    if (topFrame && topFrame.prereqDomainId === dom.domainId) {
      prob.routingContext = {
        targetDomainId: topFrame.targetDomainId,
        targetLabel: bank.getHsRtiDomain(topFrame.targetDomainId).shortLabel,
        prereqDomainId: topFrame.prereqDomainId,
        prereqLabel: dom.shortLabel,
        prereqCorrect: topFrame.prereqCorrect,
        masteryTarget: topFrame.masteryTarget,
        depth: topFrame.depth,
      };
    } else {
      prob.routingContext = null;
    }
    return prob;
  }

  function buildProgressiveHintStages(problem) {
    if (!problem || typeof problem !== 'object') return [];
    if (Array.isArray(problem.progressiveHints) && problem.progressiveHints.length === 3) {
      return problem.progressiveHints.map(function (st) { return Object.assign({}, st); });
    }
    var bank = getBank();
    if (bank && typeof bank.buildProgressiveHintStages === 'function') {
      return bank.buildProgressiveHintStages(problem);
    }
    var hints = Array.isArray(problem.hints) ? problem.hints : [];
    return [
      { stage: 1, title: 'Step 1: Strategy & Setup', text: hints[0] || 'Identify the governing math rule and set up your starting equation.', supportTag: 'hint_1' },
      { stage: 2, title: 'Step 2: Guided Transformation', text: hints[1] || 'Apply the intermediate algebraic transformation step by step.', supportTag: 'hint_2' },
      { stage: 3, title: 'Step 3: Near-Final Check', text: hints[2] || 'Complete the final simplification and check signs and units.', supportTag: 'hint_3' },
    ];
  }

  function getHsRtiHint(problem, level) {
    if (!problem || !Array.isArray(problem.hints) || !problem.hints.length) return null;
    var stages = buildProgressiveHintStages(problem);
    var lvl = Math.max(1, Math.min(problem.hints.length, Math.round(Number(level) || 1)));
    var st = stages[lvl - 1] || null;
    return {
      level: lvl,
      total: problem.hints.length,
      stageTitle: st ? st.title : ('Step ' + lvl),
      text: problem.hints[lvl - 1],
      stageText: st ? st.text : problem.hints[lvl - 1],
      supportTag: 'hint_' + lvl,
    };
  }

  function normalizePlotPoint(pt) {
    if (Array.isArray(pt) && pt.length >= 2) {
      var x0 = Number(pt[0]), y0 = Number(pt[1]);
      if (Number.isFinite(x0) && Number.isFinite(y0)) return { x: x0, y: y0 };
    } else if (pt && typeof pt === 'object') {
      var x1 = Number(pt.x), y1 = Number(pt.y);
      if (Number.isFinite(x1) && Number.isFinite(y1)) return { x: x1, y: y1 };
    }
    return null;
  }

  function pointsMatchApprox(a, b, tol) {
    return Math.abs(a.x - b.x) <= tol && Math.abs(a.y - b.y) <= tol;
  }

  function evaluatePlotAnswer(plotSpec, submission) {
    if (!plotSpec || typeof plotSpec !== 'object') {
      return { correct: false, kind: '', feedback: 'No interactive graph target is defined for this item.', misconceptionCode: '' };
    }
    var sub = submission && typeof submission === 'object' ? submission : {};
    var tol = 1e-6;
    var kind = String(plotSpec.kind || '');

    if (kind === 'number_line_inequality') {
      var boundary = sub.boundary == null ? NaN : Number(sub.boundary);
      if (!Number.isFinite(boundary)) {
        return { correct: false, kind: kind, feedback: 'Place a boundary point on the number line first.', misconceptionCode: '' };
      }
      var targetB = Number(plotSpec.boundary);
      var targetInc = Boolean(plotSpec.inclusive);
      var targetDir = plotSpec.direction === 'left' ? 'left' : 'right';
      var subInc = Boolean(sub.inclusive);
      var subDir = sub.direction === 'left' ? 'left' : (sub.direction === 'right' ? 'right' : '');
      var bOk = Math.abs(boundary - targetB) <= tol;
      var incOk = subInc === targetInc;
      var dirOk = subDir === targetDir;
      if (bOk && incOk && dirOk) {
        return {
          correct: true,
          kind: kind,
          feedback: 'Exact match! ' + (plotSpec.solutionLabel || ('x ' + (targetDir === 'left' ? (targetInc ? '≤' : '<') : (targetInc ? '≥' : '>')) + ' ' + targetB)) + ' graphed accurately.',
          misconceptionCode: '',
          responseText: 'boundary=' + boundary + ';' + (subInc ? 'closed' : 'open') + ';' + subDir,
        };
      }
      if (bOk && incOk && !dirOk) {
        return {
          correct: false,
          kind: kind,
          feedback: plotSpec.flippedByNegative
            ? 'Boundary and circle match, but remember: dividing or multiplying by a NEGATIVE flips the inequality direction!'
            : 'Boundary and circle match, but check which direction to shade (' + targetDir + ').',
          misconceptionCode: plotSpec.flippedByNegative ? 'misconception_forgot_flip_inequality_sign' : 'misconception_wrong_shade_direction',
          responseText: 'boundary=' + boundary + ';' + (subInc ? 'closed' : 'open') + ';' + subDir,
        };
      }
      if (bOk && !incOk && dirOk) {
        return {
          correct: false,
          kind: kind,
          feedback: targetInc
            ? 'Boundary and ray direction match, but ≤ / ≥ includes the endpoint — switch to a CLOSED circle (●).'
            : 'Boundary and ray direction match, but < / > excludes the endpoint — switch to an OPEN circle (○).',
          misconceptionCode: 'misconception_open_closed_circle',
          responseText: 'boundary=' + boundary + ';' + (subInc ? 'closed' : 'open') + ';' + subDir,
        };
      }
      return {
        correct: false,
        kind: kind,
        feedback: 'Check the boundary point value, open/closed circle, and ray shading direction.',
        misconceptionCode: bOk ? 'misconception_open_closed_circle' : 'misconception_wrong_boundary',
        responseText: 'boundary=' + boundary + ';' + (subInc ? 'closed' : 'open') + ';' + subDir,
      };
    }

    var rawPts = Array.isArray(sub.points) ? sub.points : [];
    var pts = [];
    for (var i = 0; i < rawPts.length; i++) {
      var np = normalizePlotPoint(rawPts[i]);
      if (np) pts.push(np);
    }

    if (kind === 'coordinate_line') {
      if (pts.length < 2) {
        return { correct: false, kind: kind, feedback: 'Plot 2 distinct points on the coordinate plane to define the line.', misconceptionCode: '' };
      }
      var p1 = pts[0], p2 = pts[1];
      if (pointsMatchApprox(p1, p2, tol)) {
        return { correct: false, kind: kind, feedback: 'Your two points overlap. Plot 2 distinct points on the line.', misconceptionCode: '' };
      }
      var a = Number(plotSpec.a), b = Number(plotSpec.b), c = Number(plotSpec.c);
      var ok1 = Math.abs(a * p1.x + b * p1.y - c) <= tol;
      var ok2 = Math.abs(a * p2.x + b * p2.y - c) <= tol;
      var respLine = '(' + p1.x + ',' + p1.y + '),(' + p2.x + ',' + p2.y + ')';
      if (ok1 && ok2) {
        return {
          correct: true,
          kind: kind,
          feedback: 'Exact line! Both plotted points satisfy ' + (plotSpec.equationLabel || 'the linear equation') + '.',
          misconceptionCode: '',
          responseText: respLine,
        };
      }
      if (ok1 || ok2) {
        return {
          correct: false,
          kind: kind,
          feedback: 'One point is on the line, but the second point is off — check your slope (rise over run).',
          misconceptionCode: 'misconception_swapped_rise_run',
          responseText: respLine,
        };
      }
      return {
        correct: false,
        kind: kind,
        feedback: 'Neither plotted point lies on the target line. Check both the y-intercept and slope.',
        misconceptionCode: 'misconception_off_line_points',
        responseText: respLine,
      };
    }

    if (kind === 'coordinate_point' || kind === 'quadratic_vertex') {
      var targetPt = normalizePlotPoint(plotSpec.targetPoints && plotSpec.targetPoints[0]);
      if (!targetPt) return { correct: false, kind: kind, feedback: 'Missing target point.', misconceptionCode: '' };
      if (!pts.length) {
        return { correct: false, kind: kind, feedback: 'Plot a point (x, y) on the coordinate plane first.', misconceptionCode: '' };
      }
      var chosen = pts[pts.length - 1];
      var respPt = '(' + chosen.x + ', ' + chosen.y + ')';
      if (pointsMatchApprox(chosen, targetPt, tol)) {
        return {
          correct: true,
          kind: kind,
          feedback: 'Exact coordinates! (' + targetPt.x + ', ' + targetPt.y + ') is spot-on.',
          misconceptionCode: '',
          responseText: respPt,
        };
      }
      if (targetPt.x !== targetPt.y && Math.abs(chosen.x - targetPt.y) <= tol && Math.abs(chosen.y - targetPt.x) <= tol) {
        return {
          correct: false,
          kind: kind,
          feedback: 'Careful — you swapped x and y! Move horizontally for x first, then vertically for y.',
          misconceptionCode: 'misconception_swapped_x_y',
          responseText: respPt,
        };
      }
      return {
        correct: false,
        kind: kind,
        feedback: 'Not at the target point yet — check both x (horizontal) and y (vertical) coordinates.',
        misconceptionCode: kind === 'quadratic_vertex' ? 'misconception_vertex_h_sign_flip' : 'misconception_wrong_intersection',
        responseText: respPt,
      };
    }

    if (kind === 'quadratic_roots' || kind === 'quadratic_features') {
      var targets = (Array.isArray(plotSpec.targetPoints) ? plotSpec.targetPoints : []).map(normalizePlotPoint).filter(Boolean);
      if (kind === 'quadratic_features' && plotSpec.vertex) {
        var vp = normalizePlotPoint(plotSpec.vertex);
        if (vp && !targets.some(function (t) { return pointsMatchApprox(t, vp, tol); })) targets.push(vp);
      }
      if (pts.length < targets.length) {
        return {
          correct: false,
          kind: kind,
          feedback: 'Plot all ' + targets.length + ' target points on the coordinate plane (' + pts.length + ' of ' + targets.length + ' placed).',
          misconceptionCode: '',
        };
      }
      var matched = targets.every(function (tp) {
        return pts.some(function (sp) { return pointsMatchApprox(sp, tp, tol); });
      });
      var respPts = pts.map(function (p) { return '(' + p.x + ',' + p.y + ')'; }).join('; ');
      if (matched && pts.length === targets.length) {
        return {
          correct: true,
          kind: kind,
          feedback: 'Exact match! All ' + targets.length + ' quadratic points plotted accurately.',
          misconceptionCode: '',
          responseText: respPts,
        };
      }
      if (kind === 'quadratic_roots' && targets.length === 2) {
        var flippedMatch = targets.every(function (tp) {
          return pts.some(function (sp) { return Math.abs(sp.x - (-tp.x)) <= tol && Math.abs(sp.y) <= tol; });
        });
        if (flippedMatch) {
          return {
            correct: false,
            kind: kind,
            feedback: 'Remember the Zero Product Property: flip the signs of the factor constants to get the x-intercepts!',
            misconceptionCode: 'misconception_forgot_zero_product_flip',
            responseText: respPts,
          };
        }
      }
      return {
        correct: false,
        kind: kind,
        feedback: 'Check each plotted point against the parabola\'s x-intercepts (y = 0) and vertex.',
        misconceptionCode: 'misconception_wrong_quadratic_points',
        responseText: respPts,
      };
    }

    return { correct: false, kind: kind, feedback: 'Unsupported plot kind: ' + kind, misconceptionCode: '' };
  }

  function upsertInterventionQueue(hs, bank, entry) {
    var dom = bank.getHsRtiDomain(entry.domainId);
    var existing = null;
    for (var i = 0; i < hs.interventionQueue.length; i++) {
      if (hs.interventionQueue[i].domainId === dom.domainId && !hs.interventionQueue[i].resolved) {
        existing = hs.interventionQueue[i];
        break;
      }
    }
    if (existing) {
      if (entry.misconceptionCode) existing.topMisconceptionCode = entry.misconceptionCode;
      if (entry.misconceptionLabel) existing.topMisconceptionLabel = entry.misconceptionLabel;
      if (entry.blockingPrereqId) existing.blockingPrereqId = entry.blockingPrereqId;
      if (entry.status) existing.status = entry.status;
      if (entry.recommendedAction) existing.recommendedAction = entry.recommendedAction;
      existing.missCount = (existing.missCount || 0) + (entry.incrementMiss ? 1 : 0);
      existing.updatedAt = entry.at || isoNow();
      return existing;
    }
    var item = {
      id: 'hs-q-' + dom.domainId + '-' + (hs.interventionQueue.length + 1),
      domainId: dom.domainId,
      step: dom.step,
      domainLabel: dom.label,
      standards: dom.standards.slice(),
      status: entry.status || 'watch',
      topMisconceptionCode: entry.misconceptionCode || '',
      topMisconceptionLabel: entry.misconceptionLabel || '',
      blockingPrereqId: entry.blockingPrereqId || '',
      recommendedAction: entry.recommendedAction || ('5-minute targeted reteach on ' + dom.shortLabel),
      missCount: entry.incrementMiss ? 1 : 0,
      flaggedAt: entry.at || isoNow(),
      updatedAt: entry.at || isoNow(),
      resolved: false,
    };
    hs.interventionQueue.push(item);
    if (hs.interventionQueue.length > 40) hs.interventionQueue = hs.interventionQueue.slice(-40);
    return item;
  }

  function chooseBlockingPrerequisite(hs, bank, domainId, misconception) {
    var node = bank.HS_SKILL_TREE && bank.HS_SKILL_TREE[domainId];
    if (!node || !Array.isArray(node.prerequisites) || !node.prerequisites.length) return null;
    var activeIds = Object.create(null);
    activeIds[domainId] = true;
    (hs.routing.stack || []).forEach(function (f) {
      activeIds[f.targetDomainId] = true;
      activeIds[f.prereqDomainId] = true;
    });
    if (misconception && misconception.prerequisiteDomainId &&
        node.prerequisites.indexOf(misconception.prerequisiteDomainId) >= 0 &&
        !activeIds[misconception.prerequisiteDomainId]) {
      return misconception.prerequisiteDomainId;
    }
    for (var i = 0; i < node.prerequisites.length; i++) {
      var cand = node.prerequisites[i];
      if (!activeIds[cand] && hs.domains[cand] && !hs.domains[cand].mastered) return cand;
    }
    for (var j = 0; j < node.prerequisites.length; j++) {
      if (!activeIds[node.prerequisites[j]]) return node.prerequisites[j];
    }
    return null;
  }

  function evaluateHsRtiAttempt(profile, problem, rawResponse, opts) {
    var bank = getBank();
    if (!profile || !problem || !bank || typeof bank.diagnoseHsRtiResponse !== 'function') return null;
    var options = opts || {};
    var hs = ensureHsRtiState(profile);
    var dom = bank.getHsRtiDomain(problem.domainId || problem.step);
    var dState = hs.domains[dom.domainId];
    var nowStr = isoNow(options.now);
    var diag = bank.diagnoseHsRtiResponse(problem, rawResponse);

    var hintsUsed = Math.max(0, Math.min(3, Math.round(Number(options.hintsUsed) || 0)));
    var workedExampleShown = Boolean(options.workedExampleShown);
    var attemptNo = Math.max(1, Math.round(Number(options.attemptNo) || 1));
    var supportsUsed = Array.isArray(options.supports) ? options.supports.slice() : [];
    for (var hi = 1; hi <= hintsUsed; hi++) {
      var hTag = 'hint_' + hi;
      if (supportsUsed.indexOf(hTag) < 0) supportsUsed.push(hTag);
    }
    if (workedExampleShown && supportsUsed.indexOf('workedExample') < 0) supportsUsed.push('workedExample');
    if (diag.misconception && supportsUsed.indexOf(diag.misconception.code) < 0) {
      supportsUsed.push(diag.misconception.code);
    }

    var phase = workedExampleShown ? 'micro_lesson' : ((hintsUsed > 0 || attemptNo > 1) ? 'guided' : 'standard');
    var seq = ++profile.returnSequence;
    var firstSeq = Number(options.firstSeq) || seq;
    var stdCode = problem.standard || (dom.standards && dom.standards[0]) || '';

    profile.attemptHistory.push({
      seq: seq,
      activeSecondsAt: profile.activeSeconds,
      firstSeq: firstSeq,
      attemptNo: attemptNo,
      at: nowStr,
      step: dom.step,
      strand: dom.strand,
      activity: 'hs_rti_problem',
      domainId: dom.domainId,
      standard: stdCode,
      itemId: problem.id,
      prompt: String(problem.prompt || '').slice(0, 140),
      expression: String(problem.expression || problem.word || '').slice(0, 120),
      target: String(problem.answer || problem.target || '').slice(0, 80),
      phase: phase,
      labelMode: phase === 'standard' ? 'after' : 'always',
      correct: diag.correct,
      response: String(rawResponse == null ? '' : rawResponse).slice(0, 80),
      supports: supportsUsed,
      misconceptionCode: diag.misconception ? diag.misconception.code : '',
      ms: Math.max(0, Math.round(Number(options.ms) || 0)),
    });

    var msState = profile.milestones[dom.step] || (profile.milestones[dom.step] = {
      step: dom.step, completedIds: [], independentIds: [], attempted: 0, firstTryRight: 0, guidedRight: 0, lessonRight: 0, unlocked: true, mastered: false, badgeEarnedAt: null,
    });
    var stState = profile.strands[dom.strand] || (profile.strands[dom.strand] = {
      id: dom.strand, attempted: 0, mastered: 0, guided: 0, microLesson: 0,
    });

    var outcome = {
      correct: diag.correct,
      domainId: dom.domainId,
      step: dom.step,
      standard: stdCode,
      misconception: diag.misconception,
      nextHintLevel: diag.correct ? 0 : Math.min(3, hintsUsed + 1),
      nextHintText: '',
      autoRouted: false,
      routedToDomainId: null,
      routedToStep: null,
      routeFrame: null,
      prereqProgress: null,
      prereqMastered: false,
      returnedToDomainId: null,
      returnedToStep: null,
      domainMastered: false,
      teacherAlerted: false,
      firstSeq: firstSeq,
    };

    if (diag.correct) {
      dState.attempted += 1;
      dState.correct += 1;
      dState.consecutiveMisses = 0;
      dState.consecutiveCorrect += 1;
      var independent = phase === 'standard' && attemptNo === 1 && hintsUsed === 0 && !workedExampleShown;
      if (independent) dState.firstTryCorrect += 1;
      dState.masteryPct = Math.round((dState.correct / dState.attempted) * 100);
      if ((dState.correct >= 3 && dState.masteryPct >= 80) || dState.consecutiveCorrect >= 3) {
        if (!dState.mastered) outcome.domainMastered = true;
        dState.mastered = true;
      }

      msState.attempted += 1;
      stState.attempted += 1;
      if (!msState.independentIds) msState.independentIds = [];
      if (independent) {
        msState.firstTryRight += 1;
        stState.mastered += 1;
        if (msState.independentIds.indexOf(problem.id) < 0) msState.independentIds.push(problem.id);
      } else if (phase === 'guided') {
        msState.guidedRight += 1;
        stState.guided += 1;
      } else {
        msState.lessonRight += 1;
        stState.microLesson += 1;
      }
      if (msState.completedIds.indexOf(problem.id) < 0) msState.completedIds.push(problem.id);
      if (profile.completedItemIds.indexOf(problem.id) < 0) profile.completedItemIds.push(problem.id);
      if (dState.mastered && !msState.mastered && msState.independentIds.length >= 3) {
        msState.mastered = true;
        msState.badgeEarnedAt = nowStr;
        var nextStep = Math.min(bank.MILESTONES.length, dom.step + 1);
        if (profile.milestones[nextStep]) profile.milestones[nextStep].unlocked = true;
      }

      // Resolve intervention queue item on verified domain mastery
      if (dState.mastered) {
        hs.interventionQueue.forEach(function (q) {
          if (q.domainId === dom.domainId && !q.resolved) {
            q.resolved = true;
            q.status = 'mastered';
            q.updatedAt = nowStr;
          }
        });
      }

      // Check active prerequisite route verification (3 correct to return & re-test target!)
      if (hs.routing.stack.length > 0) {
        var topFrame = hs.routing.stack[hs.routing.stack.length - 1];
        if (topFrame.prereqDomainId === dom.domainId) {
          topFrame.prereqCorrect += 1;
          outcome.prereqProgress = {
            prereqDomainId: dom.domainId,
            targetDomainId: topFrame.targetDomainId,
            correct: topFrame.prereqCorrect,
            target: topFrame.masteryTarget,
          };
          if (topFrame.prereqCorrect >= topFrame.masteryTarget) {
            hs.routing.stack.pop();
            hs.routing.active = hs.routing.stack.length > 0;
            hs.routing.history.push({
              targetDomainId: topFrame.targetDomainId,
              prereqDomainId: topFrame.prereqDomainId,
              reason: topFrame.reason,
              misconceptionCode: topFrame.misconceptionCode,
              prereqCorrect: topFrame.prereqCorrect,
              masteryTarget: topFrame.masteryTarget,
              depth: topFrame.depth,
              status: 'verified_returned',
              startedAt: topFrame.startedAt,
              completedAt: nowStr,
            });
            var returnDom = bank.getHsRtiDomain(topFrame.targetDomainId);
            hs.activeDomainId = returnDom.domainId;
            profile.currentStep = returnDom.step;
            if (hs.domains[returnDom.domainId]) hs.domains[returnDom.domainId].consecutiveMisses = 0;
            outcome.prereqMastered = true;
            outcome.returnedToDomainId = returnDom.domainId;
            outcome.returnedToStep = returnDom.step;
          }
        }
      }
    } else {
      // Incorrect attempt
      dState.attempted += 1;
      dState.consecutiveMisses += 1;
      dState.consecutiveCorrect = 0;
      dState.masteryPct = Math.round((dState.correct / dState.attempted) * 100);

      var hintInfo = getHsRtiHint(problem, outcome.nextHintLevel);
      outcome.nextHintText = hintInfo ? hintInfo.text : '';

      if (diag.misconception) {
        dState.misconceptionCounts[diag.misconception.code] = (dState.misconceptionCounts[diag.misconception.code] || 0) + 1;
        upsertInterventionQueue(hs, bank, {
          domainId: dom.domainId,
          misconceptionCode: diag.misconception.code,
          misconceptionLabel: diag.misconception.label,
          blockingPrereqId: diag.misconception.prerequisiteDomainId || '',
          status: 'misconception_watch',
          recommendedAction: diag.misconception.coaching,
          incrementMiss: true,
          at: nowStr,
        });
      }

      // Prerequisite Skill-Tree Auto-Routing: 2 consecutive misses -> route 1-2 rungs down!
      if (dState.consecutiveMisses >= HS_ROUTE_MISS_TRIGGER && options.allowAutoRoute !== false) {
        var preId = hs.routing.stack.length < HS_MAX_ROUTE_DEPTH
          ? chooseBlockingPrerequisite(hs, bank, dom.domainId, diag.misconception)
          : null;
        if (preId) {
          var preDom = bank.getHsRtiDomain(preId);
          var frame = {
            targetDomainId: dom.domainId,
            prereqDomainId: preId,
            reason: 'Missed 2 in a row on ' + dom.shortLabel + (diag.misconception ? (' — ' + diag.misconception.label) : ''),
            misconceptionCode: diag.misconception ? diag.misconception.code : '',
            masteryTarget: HS_PREREQ_MASTERY_TARGET,
            prereqCorrect: 0,
            depth: hs.routing.stack.length + 1,
            startedAt: nowStr,
          };
          hs.routing.stack.push(frame);
          hs.routing.active = true;
          hs.routing.history.push(Object.assign({}, frame, { status: 'routed' }));
          if (hs.routing.history.length > 30) hs.routing.history = hs.routing.history.slice(-30);
          hs.activeDomainId = preId;
          profile.currentStep = preDom.step;
          if (profile.milestones[preDom.step]) profile.milestones[preDom.step].unlocked = true;
          dState.consecutiveMisses = 0;

          upsertInterventionQueue(hs, bank, {
            domainId: dom.domainId,
            misconceptionCode: frame.misconceptionCode,
            misconceptionLabel: diag.misconception ? diag.misconception.label : '2 consecutive misses',
            blockingPrereqId: preId,
            status: 'auto_routed_prereq',
            recommendedAction: 'Auto-routed ' + frame.depth + ' rung(s) down to ' + preDom.shortLabel + ' (' + HS_PREREQ_MASTERY_TARGET + ' correct to verify & return).',
            incrementMiss: !diag.misconception,
            at: nowStr,
          });

          outcome.autoRouted = true;
          outcome.routedToDomainId = preId;
          outcome.routedToStep = preDom.step;
          outcome.routeFrame = frame;
        } else {
          // Base rung (Signed Integers & Fractions) or already 2 rungs deep -> flag Teacher Check-In
          addTeacherAlert(profile, bank.getMilestone(dom.step), problem);
          upsertInterventionQueue(hs, bank, {
            domainId: dom.domainId,
            misconceptionCode: diag.misconception ? diag.misconception.code : '',
            misconceptionLabel: diag.misconception ? diag.misconception.label : 'Blocked at foundational rung',
            status: 'needs_teacher',
            recommendedAction: '5-minute direct teacher reteach on ' + dom.shortLabel + ' (' + dom.standards.join(', ') + ').',
            incrementMiss: !diag.misconception,
            at: nowStr,
          });
          dState.consecutiveMisses = 0;
          outcome.teacherAlerted = true;
        }
      }
    }

    profile.updatedAt = nowStr;
    return outcome;
  }

  function returnFromPrerequisiteRoute(profile) {
    var bank = getBank();
    var hs = ensureHsRtiState(profile);
    if (!hs || !hs.routing.stack.length || !bank) return null;
    var popped = hs.routing.stack.pop();
    hs.routing.active = hs.routing.stack.length > 0;
    var targetDom = bank.getHsRtiDomain(popped.targetDomainId);
    hs.activeDomainId = targetDom.domainId;
    profile.currentStep = targetDom.step;
    profile.updatedAt = isoNow();
    return targetDom;
  }

  function getHsRtiSkillTreeSummary(profile) {
    var bank = getBank();
    var hs = ensureHsRtiState(profile);
    var list = (bank && Array.isArray(bank.HS_RTI_DOMAINS)) ? bank.HS_RTI_DOMAINS : [];
    var topFrame = hs.routing.stack.length ? hs.routing.stack[hs.routing.stack.length - 1] : null;
    var blockedSet = Object.create(null);
    hs.routing.stack.forEach(function (f) { blockedSet[f.targetDomainId] = f.prereqDomainId; });
    var masteredCount = 0;
    var domains = list.map(function (d) {
      var st = hs.domains[d.domainId] || { attempted: 0, correct: 0, firstTryCorrect: 0, mastered: false, masteryPct: 0, misconceptionCounts: {} };
      if (st.mastered) masteredCount += 1;
      var status = st.mastered ? 'mastered'
        : (topFrame && topFrame.prereqDomainId === d.domainId ? 'remediating'
          : (blockedSet[d.domainId] ? 'blocked'
            : (st.attempted > 0 ? 'in_progress' : 'not_started')));
      var topMc = '';
      var topMcCnt = 0;
      Object.keys(st.misconceptionCounts || {}).forEach(function (k) {
        if (st.misconceptionCounts[k] > topMcCnt) { topMcCnt = st.misconceptionCounts[k]; topMc = k; }
      });
      return {
        domainId: d.domainId,
        step: d.step,
        shortLabel: d.shortLabel,
        label: d.label,
        standards: d.standards.slice(),
        prerequisites: d.prerequisites.slice(),
        attempted: st.attempted,
        correct: st.correct,
        firstTryCorrect: st.firstTryCorrect,
        masteryPct: st.masteryPct,
        mastered: st.mastered,
        status: status,
        topMisconceptionCode: topMc,
        topMisconceptionCount: topMcCnt,
        blockingPrereqId: blockedSet[d.domainId] || '',
      };
    });
    var usage = getWeeklyUsage(profile);
    var overallMasteryPct = list.length ? Math.round((masteredCount / list.length) * 100) : 0;
    return {
      enabled: hs.enabled,
      activeDomainId: hs.activeDomainId,
      totalDomains: list.length,
      masteredCount: masteredCount,
      overallMasteryPct: overallMasteryPct,
      weeklyMinutes: usage.weeklyMinutes,
      weeklyGoalMin: usage.goalMin,
      weeklyGoalPct: usage.pct,
      routingActive: hs.routing.active,
      activeRoute: topFrame ? Object.assign({}, topFrame, {
        targetLabel: bank.getHsRtiDomain(topFrame.targetDomainId).shortLabel,
        prereqLabel: bank.getHsRtiDomain(topFrame.prereqDomainId).shortLabel,
      }) : null,
      routeStack: hs.routing.stack.slice(),
      domains: domains,
      interventionQueue: hs.interventionQueue.filter(function (q) { return !q.resolved; }),
    };
  }

  function guardCsvCell(value) {
    var s = value == null ? '' : String(value);
    if (/^(?:[\t\r\n\v\f\u00A0\uFEFF ]*[=+\-@|]|[\t\r\n])/.test(s)) s = "'" + s;
    return '"' + s.replace(/"/g, '""') + '"';
  }

  function buildHsRtiResultsCsv(profile, opts) {
    var loader = root && root.AlloWordSoundsTakeHome;
    if (!loader && typeof require === 'function') {
      require('./word_sounds_take_home_loader.js');
      loader = root && root.AlloWordSoundsTakeHome;
    }
    if (!loader || !loader.resultsCsv) throw new Error('CSV tools are unavailable. Save JSON instead.');
    var bank = getBank();
    var options = opts || {};
    var hs = ensureHsRtiState(profile);
    var rawHistory = (profile && Array.isArray(profile.attemptHistory)) ? profile.attemptHistory : [];
    var hsRows = rawHistory.filter(function (r) { return r && (r.activity === 'hs_rti_problem' || r.step >= 11); });
    var sourceRows = (options.includeAll || !hsRows.length) ? rawHistory : hsRows;
    var outcomes = problemOutcomes(sourceRows, 0);
    var finished = (outcomes.length && outcomes[outcomes.length - 1].at) || isoNow();
    var started = (outcomes.length && outcomes[0].at) || finished;
    var activeMs = Math.max(0, Math.round((Number(profile && profile.activeSeconds) || 0) * 1000));
    var dom = bank ? bank.getHsRtiDomain(hs ? hs.activeDomainId : (profile.currentStep || 11)) : { step: 11, label: 'HS Math RTI' };

    // Strict 24-column alloflow-packet-result/1 payload (omits helpMode/helpLevel so column count stays exact 24)
    var items = outcomes.map(function (h, idx) {
      var stepMs = bank && bank.getMilestone ? bank.getMilestone(h.step) : null;
      var stdCode = h.standard || (stepMs && Array.isArray(stepMs.standards) && stepMs.standards[0]) || '';
      var supports = {};
      if (stdCode && /^[A-Z0-9._:-]+$/i.test(stdCode)) supports.std = stdCode;
      (h.supports || []).forEach(function (key) {
        if (/^[a-z][a-z0-9_]*$/i.test(key) && !(key in Object.prototype)) supports[key] = 1;
      });
      return {
        n: idx + 1,
        itemId: h.itemId || ('hs-item-' + (idx + 1)),
        activity: h.activity || 'hs_rti_problem',
        practice: false,
        word: h.expression || h.prompt || ('Step ' + h.step),
        target: h.target || ('step_' + h.step),
        responses: [h.firstResponse, h.response].filter(Boolean),
        correct: !!h.correct,
        firstTry: isIndependent(h),
        attempts: h.attempts || 1,
        ms: Math.max(0, Math.round(Number(h.ms) || 0)),
        supports: supports,
        flag: h.misconceptionCode || '',
      };
    });

    var payload = {
      sessionId: (profile && profile.resultWindow && profile.resultWindow.id) || ('math-hs-rti-' + Date.now().toString(36)),
      packet: {
        id: 'hs-math-rti-step-' + dom.step,
        version: 'v1',
        form: 'A',
        mode: 'practice',
      },
      learner: cleanCode(profile && profile.learnerCode, 'MathExplorer1'),
      startedLocal: started,
      finishedLocal: finished,
      durationMs: activeMs,
      activeMs: activeMs,
      lessonTitle: 'HS Math RTI (' + dom.label + ')',
      activityTitles: { hs_rti_problem: 'HS Math RTI Adaptive Practice' },
      items: items,
    };

    var table = loader.resultsCsv(payload);
    return table.text({ method: 'sha256', value: loader.sha256(table.basis).hex });
  }

  function buildTeacherInterventionQueueCsv(profile) {
    var summary = getHsRtiSkillTreeSummary(profile);
    var bank = getBank();
    var learner = cleanCode(profile && profile.learnerCode, 'MathExplorer1');
    var header = [
      'learner_code', 'domain_id', 'step', 'domain_label', 'standards',
      'status', 'mastery_pct', 'attempted', 'correct',
      'top_misconception', 'blocking_prerequisite', 'recommended_action', 'flagged_at',
    ];
    var queueByDomain = Object.create(null);
    (summary.interventionQueue || []).forEach(function (q) { queueByDomain[q.domainId] = q; });

    var rows = summary.domains.filter(function (d) {
      return d.attempted > 0 || queueByDomain[d.domainId] || d.status === 'blocked' || d.status === 'remediating';
    }).map(function (d) {
      var q = queueByDomain[d.domainId];
      var preLabel = d.blockingPrereqId && bank ? bank.getHsRtiDomain(d.blockingPrereqId).shortLabel : '';
      var recAction = (q && q.recommendedAction)
        || (d.status === 'blocked' ? ('Auto-routed to prerequisite: ' + preLabel)
          : (d.mastered ? 'Mastered — advance to next HS RTI domain'
            : ('Continue scaffolded practice on ' + d.shortLabel)));
      return [
        learner,
        d.domainId,
        String(d.step),
        d.label,
        d.standards.map(function (s) { return 'std:' + s; }).join(';'),
        (q && q.status) || d.status,
        String(d.masteryPct),
        String(d.attempted),
        String(d.correct),
        (q && q.topMisconceptionLabel) || d.topMisconceptionCode || '',
        preLabel,
        recAction,
        (q && q.flaggedAt) || isoNow(),
      ];
    });
    return '\uFEFF' + [header].concat(rows).map(function (r) { return r.map(guardCsvCell).join(','); }).join('\r\n') + '\r\n';
  }

  var api = {
    SCHEMA_VERSION: SCHEMA_VERSION,
    BACKPACK_KIND: BACKPACK_KIND,
    STORAGE_KEY: STORAGE_KEY,
    DISCLAIMER: DISCLAIMER,
    HS_PREREQ_MASTERY_TARGET: HS_PREREQ_MASTERY_TARGET,
    HS_ROUTE_MISS_TRIGGER: HS_ROUTE_MISS_TRIGGER,
    HS_MAX_ROUTE_DEPTH: HS_MAX_ROUTE_DEPTH,
    createProfile: createProfile,
    startPlacement: startPlacement,
    recordPlacementAnswer: recordPlacementAnswer,
    applyPlacement: applyPlacement,
    createBranchState: createBranchState,
    RETENTION_DAYS: RETENTION_DAYS,
    scheduleRetention: scheduleRetention,
    getDueReviews: getDueReviews,
    pickNextItem: pickNextItem,
    evaluateAttempt: evaluateAttempt,
    recordActiveSeconds: recordActiveSeconds,
    getWeeklyUsage: getWeeklyUsage,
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
    listFamilyMathLanguages: listFamilyMathLanguages,
    FAMILY_MATH_LANGS: FAMILY_MATH_LANGS,
    summarizeDiagnostics: summarizeDiagnostics,
    recordCapstoneAttempt: recordCapstoneAttempt,
    buildMilestoneCertificate: buildMilestoneCertificate,
    ensureHsRtiState: ensureHsRtiState,
    setHsRtiMode: setHsRtiMode,
    getHsRtiProblem: getHsRtiProblem,
    getHsRtiHint: getHsRtiHint,
    buildProgressiveHintStages: buildProgressiveHintStages,
    evaluatePlotAnswer: evaluatePlotAnswer,
    evaluateHsRtiAttempt: evaluateHsRtiAttempt,
    returnFromPrerequisiteRoute: returnFromPrerequisiteRoute,
    getHsRtiSkillTreeSummary: getHsRtiSkillTreeSummary,
    buildHsRtiResultsCsv: buildHsRtiResultsCsv,
    buildTeacherInterventionQueueCsv: buildTeacherInterventionQueueCsv,
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.AlloMathPathway = api;
})(typeof window !== 'undefined' ? window : globalThis);
