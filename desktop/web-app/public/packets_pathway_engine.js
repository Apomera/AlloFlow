// AlloFlow Guided Reading Pathway — Deterministic Adaptive Engine.
// Plain UMD script for browser pages (window.AlloReadingPathway) and Node (module.exports).
// Zero AI, zero accounts, zero network calls, zero DOM markup strings, deterministic logic.
// Implements:
//   - Adaptive staircase placement across 10 grade-label-free milestones (Steps 1-10)
//   - Auto-placement from imported Word Reading Check (CAT), Sound Skills Check, or 3-Strand Secondary Placement
//   - Standardized 3-step branching: Standard -> Guided Practice -> 30-second Explicit Micro-Lesson
//   - Anti-frustration stop-loop: flags needs_teacher after 2 unsuccessful micro-lesson cycles and pivots smoothly
//   - Standard alloflow-take-home-result (schemaVersion 3) export + portable JSON student backpack
(function (root) {
  'use strict';

  var SCHEMA_VERSION = 1;
  var BACKPACK_KIND = 'alloflow-reading-pathway-backpack';
  var STORAGE_KEY = 'alloflow-packets-pathway/1';
  var MAX_MICRO_LESSON_CYCLES = 2;
  var STEP_MASTERY_THRESHOLD = 0.8;
  var DISCLAIMER = 'Informal practice guide only — not a standardized test, diagnostic evaluation, or school grade. Everything stays in this browser tab.';

  function getBank() {
    if (root && root.AlloReadingPathwayBank) return root.AlloReadingPathwayBank;
    if (typeof require === 'function') {
      try { return require('./packets_pathway_bank.js'); } catch (_) {}
    }
    return null;
  }

  function own(obj, key) {
    return Object.prototype.hasOwnProperty.call(obj, key);
  }

  function cleanCode(value, fallback) {
    var s = String(value == null ? '' : value).replace(/[^\w .-]+/g, ' ').replace(/\s+/g, ' ').trim();
    if (!s) return fallback || 'Reader1';
    return s.slice(0, 40);
  }

  function clampStep(step, bank) {
    var maxStep = bank && bank.MILESTONES ? bank.MILESTONES.length : 10;
    var n = Math.round(Number(step) || 1);
    return Math.max(1, Math.min(maxStep, n));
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
    if (bank) {
      bank.MILESTONES.forEach(function (m) {
        milestones[m.step] = {
          step: m.step,
          completedIds: [],
          attempted: 0,
          firstTryRight: 0,
          guidedRight: 0,
          lessonRight: 0,
          unlocked: m.step === 1,
          mastered: false,
          badgeEarnedAt: null,
        };
      });
      bank.STRANDS.forEach(function (st) {
        strands[st.id] = {
          id: st.id,
          attempted: 0,
          mastered: 0,
          guided: 0,
          microLesson: 0,
        };
      });
    }
    var startStep = clampStep(opts.startStep || 1, bank);
    if (milestones[startStep]) {
      for (var s = 1; s <= startStep; s += 1) {
        if (milestones[s]) milestones[s].unlocked = true;
      }
    }
    return {
      kind: BACKPACK_KIND,
      schemaVersion: SCHEMA_VERSION,
      learnerCode: cleanCode(opts.learnerCode, 'Reader1'),
      currentStep: startStep,
      skin: opts.skin === 'cards' ? 'cards' : 'cottage',
      weeklyGoalMin: Math.max(15, Math.min(120, Number(opts.weeklyGoalMin) || 45)),
      activeMinutes: 0,
      milestones: milestones,
      strands: strands,
      skillCycles: {},
      needsTeacherQueue: [],
      completedItemIds: [],
      attemptHistory: [],
      placement: null,
      secondaryHandoff: null,
      updatedAt: isoNow(),
    };
  }

  // ==================== ADAPTIVE STAIRCASE PLACEMENT ====================

  function createPlacementSession(startStep) {
    var bank = getBank();
    var s = clampStep(startStep || 3, bank);
    return {
      done: false,
      currentStep: s,
      itemOffsetAtStep: 0,
      stepScores: {},
      stepOrder: [],
      responses: [],
      maxItems: 12,
      result: null,
    };
  }

  function getCurrentPlacementItem(session) {
    var bank = getBank();
    if (!bank || !session || session.done) return null;
    var pair = bank.getPlacementItemsForStep(session.currentStep);
    return pair[session.itemOffsetAtStep] || null;
  }

  function finalizePlacement(session, recommendedStep, reason, secondaryTrack) {
    var bank = getBank();
    var recStep = clampStep(recommendedStep, bank);
    var ms = bank ? bank.getMilestone(recStep) : null;
    var totalRight = session.responses.filter(function (r) { return r.correct; }).length;
    var secondaryReady = !!secondaryTrack;
    session.done = true;
    session.result = {
      recommendedStep: recStep,
      milestoneId: ms ? ms.id : ('step_' + recStep),
      milestoneName: ms ? ms.name : ('Step ' + recStep),
      cottageLandmark: ms ? ms.cottageLandmark : ('Step ' + recStep),
      itemsGiven: session.responses.length,
      totalRight: totalRight,
      checkedSteps: session.stepOrder.slice(),
      stepScores: JSON.parse(JSON.stringify(session.stepScores)),
      secondaryReady: secondaryReady,
      secondaryTrack: secondaryTrack || null,
      secondaryInfo: secondaryTrack && bank ? (bank.SECONDARY_TRACKS[secondaryTrack] || null) : null,
      reason: reason,
      disclaimer: DISCLAIMER,
      completedAt: isoNow(),
    };
    return session.result;
  }

  function answerPlacementItem(session, choiceIndex) {
    var bank = getBank();
    if (!bank || !session || session.done) return { done: true, result: session ? session.result : null };
    var item = getCurrentPlacementItem(session);
    if (!item) return { done: true, result: finalizePlacement(session, session.currentStep, 'Placement completed.') };

    var correct = Number(choiceIndex) === item.answer;
    var step = session.currentStep;
    if (!own(session.stepScores, step)) {
      session.stepScores[step] = { right: 0, total: 0 };
      session.stepOrder.push(step);
    }
    session.stepScores[step].total += 1;
    if (correct) session.stepScores[step].right += 1;

    session.responses.push({
      itemId: item.id,
      step: step,
      strand: item.strand,
      choiceIndex: Number(choiceIndex),
      correct: correct,
    });

    // If first item at this step was answered, ask the second item at the same step
    // unless we hit maxItems.
    var pair = bank.getPlacementItemsForStep(step);
    if (session.itemOffsetAtStep + 1 < pair.length && session.responses.length < session.maxItems) {
      session.itemOffsetAtStep += 1;
      return { done: false, correct: correct, nextItem: getCurrentPlacementItem(session) };
    }

    // Completed pair for this step -> decide next step or finalize.
    var sc = session.stepScores[step];
    var maxStep = bank.MILESTONES.length;
    session.itemOffsetAtStep = 0;

    if (session.responses.length >= session.maxItems) {
      var bestStep = pickPlacementFromScores(session.stepScores, maxStep);
      return { done: true, correct: correct, result: finalizePlacement(session, bestStep.step, bestStep.reason, bestStep.secondaryTrack) };
    }

    if (sc.right === 2) {
      if (step >= maxStep) {
        return {
          done: true,
          correct: correct,
          result: finalizePlacement(session, maxStep, 'Strong accuracy through Step 10 — ready for Secondary Reading Tracks or Step 10 mastery review.', 'builder'),
        };
      }
      // Step up: jump +2 if never missed yet, otherwise +1 to narrow in cleanly.
      var anyMissedAbove = Object.keys(session.stepScores).some(function (k) {
        return Number(k) > step && session.stepScores[k].right < 2;
      });
      var nextUp = anyMissedAbove ? step + 1 : Math.min(maxStep, step + 2);
      if (own(session.stepScores, nextUp)) {
        // Adjacent step above was already tested and missed -> place there!
        return {
          done: true,
          correct: correct,
          result: finalizePlacement(session, Math.min(maxStep, step + 1), 'Solid on Step ' + step + '; starting instruction at Step ' + Math.min(maxStep, step + 1) + '.'),
        };
      }
      session.currentStep = nextUp;
      return { done: false, correct: correct, nextItem: getCurrentPlacementItem(session) };
    }

    if (sc.right === 1) {
      // Instructional zone found! Verify one step lower if we jumped over it and haven't tested below.
      if (step > 1 && !own(session.stepScores, step - 1) && session.stepOrder.length === 1) {
        session.currentStep = step - 1;
        return { done: false, correct: correct, nextItem: getCurrentPlacementItem(session) };
      }
      return {
        done: true,
        correct: correct,
        result: finalizePlacement(session, step, 'Mixed accuracy at Step ' + step + ' — ideal starting zone for guided practice.'),
      };
    }

    // 0 of 2 right -> step down unless already at Step 1 or step-1 was already solid (2/2)
    if (step <= 1) {
      return {
        done: true,
        correct: correct,
        result: finalizePlacement(session, 1, 'Starting at Step 1 (Listening & Rhyme) to build a calm foundation.'),
      };
    }
    var prevStep = step - 1;
    if (own(session.stepScores, prevStep) && session.stepScores[prevStep].right === 2) {
      return {
        done: true,
        correct: correct,
        result: finalizePlacement(session, step, 'Solid on Step ' + prevStep + '; starting instruction at Step ' + step + '.'),
      };
    }
    var nextDown = step > 2 && !own(session.stepScores, step - 1) && session.responses.length <= 4 ? step - 1 : prevStep;
    session.currentStep = Math.max(1, nextDown);
    return { done: false, correct: correct, nextItem: getCurrentPlacementItem(session) };
  }

  function pickPlacementFromScores(stepScores, maxStep) {
    var highestSolid = 0;
    var lowestGap = null;
    for (var s = 1; s <= maxStep; s += 1) {
      if (!own(stepScores, s)) continue;
      var sc = stepScores[s];
      if (sc.right >= 2) highestSolid = s;
      else if (lowestGap === null) lowestGap = s;
    }
    if (highestSolid >= maxStep && lowestGap === null) {
      return { step: maxStep, secondaryTrack: 'builder', reason: 'Strong accuracy through Step 10 — ready for Secondary Tracks.' };
    }
    if (lowestGap !== null) {
      return { step: lowestGap, secondaryTrack: null, reason: 'Starting at Step ' + lowestGap + ' based on check responses.' };
    }
    var target = Math.min(maxStep, highestSolid + 1);
    return { step: target, secondaryTrack: null, reason: 'Starting at Step ' + target + ' right after your solid step.' };
  }

  // ==================== EXTERNAL PACKETS AUTO-PLACEMENT ====================

  function placeFromExternalSession(parsedSession) {
    var bank = getBank();
    if (!parsedSession || typeof parsedSession !== 'object') return null;
    var items = Array.isArray(parsedSession.items) ? parsedSession.items : [];
    var measure = String(parsedSession.measure || (parsedSession.packet && parsedSession.packet.measure) || '').toLowerCase();
    var hasAct = function (name) {
      return items.some(function (it) { return String(it.activity || '').toLowerCase() === name; });
    };

    // 1. Word Reading Check (CAT) -> maps CAT Tiers 1..8 directly onto Pathway Steps 3..10
    if (measure === 'word_reading_cat' || hasAct('word_reading_cat')) {
      var tierStats = {};
      items.forEach(function (it) {
        var m = /tier[_\s-]?(\d+)/i.exec(String(it.sound || it.item || it.pattern || it.part || it.word || ''));
        var tNum = Number(it.tier || (m ? m[1] : 0));
        if (tNum >= 1 && tNum <= 8) {
          if (!tierStats[tNum]) tierStats[tNum] = { right: 0, total: 0 };
          tierStats[tNum].total += 1;
          if (it.correct === true || it.correct === 1 || String(it.correct).toLowerCase() === 'true') {
            tierStats[tNum].right += 1;
          }
        }
      });
      var teachTier = null;
      var highestChecked = 0;
      for (var t = 1; t <= 8; t += 1) {
        if (!tierStats[t]) continue;
        highestChecked = t;
        var pct = tierStats[t].total ? (tierStats[t].right / tierStats[t].total) : 0;
        if (pct < 0.75 && teachTier === null) {
          teachTier = t;
        }
      }
      // Also check score summary if present
      if (teachTier === null && parsedSession.score && Number(parsedSession.score.value) >= 1 && Number(parsedSession.score.value) <= 8) {
        var scoreTier = Math.round(Number(parsedSession.score.value));
        if (scoreTier < 8) teachTier = scoreTier + 1;
      }
      if (teachTier === 1 && tierStats[1] && tierStats[1].total > 0 && (tierStats[1].right / tierStats[1].total) < 0.5) {
        return buildExternalPlacementResult(bank, 2, 'word_reading_cat', 'Word Reading Check showed Step 1 CVC needs sound-blending support — starting at Step 2 (Sounds & Letters).', null);
      }
      if (teachTier !== null) {
        var mappedStep = clampStep(teachTier + 2, bank);
        return buildExternalPlacementResult(bank, mappedStep, 'word_reading_cat', 'Placed directly from Word Reading Check (CAT Tier ' + teachTier + ' -> Pathway Step ' + mappedStep + ').', null);
      }
      if (highestChecked >= 8) {
        return buildExternalPlacementResult(bank, 10, 'word_reading_cat', 'All 8 Word Reading Check steps were solid — ready for Step 10 or Secondary Reading Tracks.', 'builder');
      }
      return buildExternalPlacementResult(bank, 3, 'word_reading_cat', 'Placed at Step 3 (Short Vowel Words) from Word Reading Check.', null);
    }

    // 2. Sound Skills Check -> Steps 1 or 2
    if (measure === 'sound_skills_check' || measure === 'sound_check' || hasAct('sound_check') || hasAct('sound_skills_check')) {
      var right = items.filter(function (it) { return it.correct === true || String(it.correct).toLowerCase() === 'true'; }).length;
      var acc = items.length ? right / items.length : 0;
      var targetStep = acc < 0.75 ? 1 : 2;
      return buildExternalPlacementResult(bank, targetStep, 'sound_skills_check', 'Placed from Sound Skills Check (' + right + ' of ' + items.length + ' right -> Step ' + targetStep + ').', null);
    }

    // 3. 3-Strand Secondary Placement -> Bridge / Builder / Advanced (or Step 8-9 if CAT recommended)
    if (measure === 'hs_reading_placement' || hasAct('hs_placement_summary') || hasAct('hs_placement_item')) {
      var summaryItem = items.find(function (it) { return String(it.activity || '').toLowerCase() === 'hs_placement_summary'; });
      var raw = summaryItem ? String(summaryItem.word || summaryItem.pattern || summaryItem.notes || '') : '';
      var recCat = /recommend[_\s-]?cat|cat_check|bridge/i.test(raw) && /cat/i.test(raw);
      var trackMatch = /\b(bridge|builder|advanced)\b/i.exec(raw);
      var track = trackMatch ? trackMatch[1].toLowerCase() : 'builder';
      if (recCat) {
        return buildExternalPlacementResult(bank, 8, 'hs_reading_placement', 'Secondary placement recommended a foundational decoding check — starting at Step 8 (Complex Patterns) before Secondary Tracks.', 'bridge');
      }
      return buildExternalPlacementResult(bank, 10, 'hs_reading_placement', 'Placed from 3-Strand Placement into ' + (bank && bank.SECONDARY_TRACKS[track] ? bank.SECONDARY_TRACKS[track].label : track) + '.', track);
    }

    return null;
  }

  function buildExternalPlacementResult(bank, step, sourceKind, reason, secondaryTrack) {
    var s = clampStep(step, bank);
    var ms = bank ? bank.getMilestone(s) : null;
    return {
      sourceKind: sourceKind,
      recommendedStep: s,
      milestoneId: ms ? ms.id : ('step_' + s),
      milestoneName: ms ? ms.name : ('Step ' + s),
      cottageLandmark: ms ? ms.cottageLandmark : ('Step ' + s),
      secondaryReady: !!secondaryTrack,
      secondaryTrack: secondaryTrack || null,
      secondaryInfo: secondaryTrack && bank ? (bank.SECONDARY_TRACKS[secondaryTrack] || null) : null,
      reason: reason,
      disclaimer: DISCLAIMER,
      completedAt: isoNow(),
    };
  }

  // ==================== 3-STEP BRANCHING + ANTI-FRUSTRATION PIVOT ====================

  function createBranchState(item, priorCycles) {
    return {
      itemId: item.id,
      step: item.step,
      strand: item.strand,
      skillCode: item.skillCode,
      skillName: item.skillName,
      phase: 'standard',       // 'standard' | 'guided' | 'micro_lesson' | 'done'
      helpLevel: 0,            // 0 = standard, 1 = guided, 2 = micro_lesson
      stepsSeen: 1,
      priorCycles: Math.max(0, Number(priorCycles) || 0),
      attempts: [],
      resolved: false,
      outcome: null,           // 'mastered' | 'completed_guided' | 'completed_after_lesson' | 'retry_later' | 'needs_teacher_pivot'
    };
  }

  function submitBranchChoice(branchState, item, choiceIndex) {
    var bank = getBank();
    if (!branchState || !item || branchState.resolved) {
      return { phase: 'done', outcome: branchState ? branchState.outcome : null };
    }
    var idx = Number(choiceIndex);

    if (branchState.phase === 'standard') {
      var right1 = idx === item.answer;
      branchState.attempts.push({ phase: 'standard', choiceIndex: idx, correct: right1 });
      if (right1) {
        branchState.phase = 'done';
        branchState.resolved = true;
        branchState.outcome = 'mastered';
        return {
          phase: 'done',
          correct: true,
          outcome: 'mastered',
          helpMode: 'standard',
          helpLevel: 0,
          stepsSeen: 1,
          message: 'Nice work — right on the first try.',
        };
      }
      // Branch to Step 2: Guided Practice (2 choices + visual cue + concise hint)
      branchState.phase = 'guided';
      branchState.helpLevel = 1;
      branchState.stepsSeen = 2;
      return {
        phase: 'guided',
        correct: false,
        outcome: null,
        helpMode: 'guided',
        helpLevel: 1,
        stepsSeen: 2,
        visualCue: item.visualCue,
        guidedHint: item.guidedHint,
        choices: item.guidedChoices.slice(),
        message: 'Let us narrow it down to two choices with a quick visual clue.',
      };
    }

    if (branchState.phase === 'guided') {
      var right2 = idx === item.guidedAnswer;
      branchState.attempts.push({ phase: 'guided', choiceIndex: idx, correct: right2 });
      if (right2) {
        branchState.phase = 'done';
        branchState.resolved = true;
        branchState.outcome = 'completed_guided';
        return {
          phase: 'done',
          correct: true,
          outcome: 'completed_guided',
          helpMode: 'guided',
          helpLevel: 1,
          stepsSeen: 2,
          message: 'Good catch using the clue.',
        };
      }
      // Branch to Step 3: 30-second Explicit Micro-Lesson (I do -> We do -> Try one more)
      branchState.phase = 'micro_lesson';
      branchState.helpLevel = 2;
      branchState.stepsSeen = 3;
      return {
        phase: 'micro_lesson',
        correct: false,
        outcome: null,
        helpMode: 'micro_lesson',
        helpLevel: 2,
        stepsSeen: 3,
        microLesson: item.microLesson,
        message: 'Quick 30-second pattern mini-lesson — then try one fresh example.',
      };
    }

    if (branchState.phase === 'micro_lesson') {
      var right3 = idx === item.microLesson.checkAnswer;
      branchState.attempts.push({ phase: 'micro_lesson', choiceIndex: idx, correct: right3 });
      branchState.phase = 'done';
      branchState.resolved = true;
      if (right3) {
        branchState.outcome = 'completed_after_lesson';
        return {
          phase: 'done',
          correct: true,
          outcome: 'completed_after_lesson',
          helpMode: 'micro_lesson',
          helpLevel: 2,
          stepsSeen: 3,
          message: 'You applied the rule on the fresh check — great stick-with-it focus.',
        };
      }

      // Missed after explicit micro-lesson -> increment cycle count.
      var newCycles = branchState.priorCycles + 1;
      if (newCycles >= MAX_MICRO_LESSON_CYCLES) {
        var ms = bank ? bank.getMilestone(item.step) : null;
        branchState.outcome = 'needs_teacher_pivot';
        var diHref = buildDiLink(ms, item);
        var alert = {
          id: 'step' + item.step + ':' + item.skillCode,
          step: item.step,
          milestoneName: ms ? ms.name : ('Step ' + item.step),
          cottageLandmark: ms ? ms.cottageLandmark : ('Step ' + item.step),
          strand: item.strand,
          skillCode: item.skillCode,
          skillName: item.skillName,
          targetWord: item.targetWord || '',
          missedWords: item.targetWord ? [item.targetWord] : [],
          microLessonCycles: newCycles,
          diStudioHref: diHref,
          diStudioLabel: ms ? ms.diStudioLabel : 'Open 5-min Direct Instruction Studio',
          diCue: ms ? ms.diCue : '',
          skillBuilderWords: ms ? ms.skillBuilderWords.slice() : [],
          flaggedAt: isoNow(),
        };
        return {
          phase: 'done',
          correct: false,
          outcome: 'needs_teacher_pivot',
          helpMode: 'micro_lesson',
          helpLevel: 2,
          stepsSeen: 3,
          microLessonCycles: newCycles,
          teacherAlert: alert,
          message: 'Good effort trying that pattern — your teacher has a quick 5-minute tip for it. Let us switch to a skill you are ready for now.',
        };
      }

      branchState.outcome = 'retry_later';
      return {
        phase: 'done',
        correct: false,
        outcome: 'retry_later',
        helpMode: 'micro_lesson',
        helpLevel: 2,
        stepsSeen: 3,
        microLessonCycles: newCycles,
        message: 'No worries — we will take a quick breather and come back to this pattern once more later.',
      };
    }

    return { phase: 'done', outcome: branchState.outcome };
  }

  function buildDiLink(milestone, item) {
    if (!milestone) return 'packets-chain-teach.html';
    var base = milestone.diStudioHref || 'packets-chain-teach.html';
    var words = [];
    if (item && item.targetWord) words.push(item.targetWord);
    if (Array.isArray(milestone.skillBuilderWords)) {
      milestone.skillBuilderWords.forEach(function (w) {
        if (words.length < 8 && words.indexOf(w) < 0) words.push(w);
      });
    }
    if (base === 'packets-chain-teach.html' || base === 'packets-spelling-teach.html' || base === 'packets-morphology-teach.html' || base === 'packets-vocab-teach.html') {
      return base + '#words=' + encodeURIComponent(words.join(','));
    }
    return base;
  }

  // ==================== PROFILE PROGRESSION & SELECTION ====================

  function applyPlacement(profile, placementResult) {
    var bank = getBank();
    if (!profile || !placementResult) return profile;
    var step = clampStep(placementResult.recommendedStep || 1, bank);
    profile.placement = placementResult;
    profile.currentStep = step;
    for (var s = 1; s <= step; s += 1) {
      if (profile.milestones[s]) {
        profile.milestones[s].unlocked = true;
        if (s < step) profile.milestones[s].mastered = true;
      }
    }
    if (placementResult.secondaryReady && placementResult.secondaryTrack && bank) {
      profile.secondaryHandoff = {
        track: placementResult.secondaryTrack,
        info: bank.SECONDARY_TRACKS[placementResult.secondaryTrack] || bank.SECONDARY_TRACKS.builder,
        unlockedAt: isoNow(),
      };
    }
    profile.updatedAt = isoNow();
    return profile;
  }

  function recordOutcome(profile, item, submission) {
    var bank = getBank();
    if (!profile || !item || !submission) return { advanced: false, unlockedSecondary: false };
    var step = item.step;
    var mState = profile.milestones[step];
    var stState = profile.strands[item.strand];
    var key = 'step' + step + ':' + item.skillCode;

    if (mState) {
      mState.unlocked = true;
      mState.attempted += 1;
      if (submission.outcome === 'mastered') mState.firstTryRight += 1;
      else if (submission.outcome === 'completed_guided') mState.guidedRight += 1;
      else if (submission.outcome === 'completed_after_lesson') mState.lessonRight += 1;
    }
    if (stState) {
      stState.attempted += 1;
      if (submission.outcome === 'mastered') stState.mastered += 1;
      else if (submission.outcome === 'completed_guided') stState.guided += 1;
      else if (submission.outcome === 'completed_after_lesson') stState.microLesson += 1;
    }

    var completed = submission.outcome === 'mastered'
      || submission.outcome === 'completed_guided'
      || submission.outcome === 'completed_after_lesson';

    if (completed) {
      if (profile.completedItemIds.indexOf(item.id) < 0) profile.completedItemIds.push(item.id);
      if (mState && mState.completedIds.indexOf(item.id) < 0) mState.completedIds.push(item.id);
      // Clear pending cycle count once mastered cleanly
      if (submission.outcome === 'mastered' || submission.outcome === 'completed_guided') {
        profile.skillCycles[key] = 0;
      }
    } else {
      profile.skillCycles[key] = Number(submission.microLessonCycles || ((profile.skillCycles[key] || 0) + 1));
    }

    if (submission.outcome === 'needs_teacher_pivot' && submission.teacherAlert) {
      var existing = null;
      for (var i = 0; i < profile.needsTeacherQueue.length; i += 1) {
        if (profile.needsTeacherQueue[i].id === submission.teacherAlert.id) {
          existing = profile.needsTeacherQueue[i];
          break;
        }
      }
      if (existing) {
        existing.microLessonCycles = submission.teacherAlert.microLessonCycles;
        existing.flaggedAt = submission.teacherAlert.flaggedAt;
        if (item.targetWord && existing.missedWords.indexOf(item.targetWord) < 0) {
          existing.missedWords.push(item.targetWord);
        }
      } else {
        profile.needsTeacherQueue.push(submission.teacherAlert);
      }
    }

    profile.attemptHistory.push({
      itemId: item.id,
      step: item.step,
      strand: item.strand,
      skillCode: item.skillCode,
      targetWord: item.targetWord || item.id,
      outcome: submission.outcome,
      correct: completed,
      helpMode: submission.helpMode || 'standard',
      helpLevel: Number(submission.helpLevel || 0),
      stepsSeen: Number(submission.stepsSeen || 1),
      teachKind: submission.outcome === 'needs_teacher_pivot' ? 'needs_teacher' : '',
      timestamp: isoNow(),
    });

    // Check milestone completion & auto-advancement
    var advanced = false;
    var unlockedSecondary = false;
    if (bank && mState) {
      var stepItems = bank.getItemsForStep(step);
      var ratio = stepItems.length ? (mState.completedIds.length / stepItems.length) : 0;
      var unresolvedOnStep = profile.needsTeacherQueue.filter(function (a) { return a.step === step; }).length;
      if (ratio >= STEP_MASTERY_THRESHOLD && unresolvedOnStep <= 1 && !mState.mastered) {
        mState.mastered = true;
        mState.badgeEarnedAt = isoNow();
        if (step < bank.MILESTONES.length) {
          var nextStep = step + 1;
          if (profile.milestones[nextStep]) profile.milestones[nextStep].unlocked = true;
          if (profile.currentStep === step) {
            profile.currentStep = nextStep;
            advanced = true;
          }
        } else {
          // Completed Step 10 -> unlock Secondary Reading Tracks!
          var firstTryRate = mState.attempted ? (mState.firstTryRight / mState.attempted) : 0.7;
          var track = firstTryRate >= 0.85 ? 'advanced' : (firstTryRate >= 0.65 ? 'builder' : 'bridge');
          profile.secondaryHandoff = {
            track: track,
            info: bank.SECONDARY_TRACKS[track],
            unlockedAt: isoNow(),
          };
          unlockedSecondary = true;
        }
      }
    }

    profile.updatedAt = isoNow();
    return { advanced: advanced, unlockedSecondary: unlockedSecondary, currentStep: profile.currentStep };
  }

  function resolveTeacherAlert(profile, alertId) {
    if (!profile || !alertId) return false;
    var before = profile.needsTeacherQueue.length;
    profile.needsTeacherQueue = profile.needsTeacherQueue.filter(function (a) { return a.id !== alertId; });
    if (own(profile.skillCycles, alertId)) profile.skillCycles[alertId] = 0;
    profile.updatedAt = isoNow();
    return profile.needsTeacherQueue.length < before;
  }

  function selectNextItem(profile, options) {
    var bank = getBank();
    if (!bank || !profile) return null;
    var opts = options || {};
    var step = clampStep(opts.step || profile.currentStep || 1, bank);
    var excludeId = opts.excludeItemId || '';
    var flaggedMap = {};
    (profile.needsTeacherQueue || []).forEach(function (a) { flaggedMap[a.id] = true; });
    var doneSet = {};
    (profile.completedItemIds || []).forEach(function (id) { doneSet[id] = true; });

    // Anti-frustration confidence pivot: pick an unflagged sibling strand item on this step first,
    // or a familiar confidence item from the previous step if needed.
    if (opts.confidencePivot) {
      var pivotCandidates = bank.getItemsForStep(step).filter(function (it) {
        return it.id !== excludeId && !flaggedMap['step' + it.step + ':' + it.skillCode] && it.strand !== opts.avoidStrand;
      });
      var uncompletedPivot = pivotCandidates.filter(function (it) { return !doneSet[it.id]; });
      if (uncompletedPivot.length) return uncompletedPivot[0];
      if (pivotCandidates.length) return pivotCandidates[0];
      if (step > 1) {
        var prevItems = bank.getItemsForStep(step - 1);
        if (prevItems.length) return prevItems[0];
      }
    }

    var stepItems = bank.getItemsForStep(step);
    var eligible = stepItems.filter(function (it) {
      return it.id !== excludeId && !doneSet[it.id] && !flaggedMap['step' + it.step + ':' + it.skillCode];
    });
    if (eligible.length) return eligible[0];

    // If all unflagged items at this step are done, offer review items at this step (not flagged).
    var reviewable = stepItems.filter(function (it) {
      return it.id !== excludeId && !flaggedMap['step' + it.step + ':' + it.skillCode];
    });
    if (reviewable.length) return reviewable[0];

    // Fallback: advance to next step or step-1 confidence item so the learner is never stuck.
    if (step < bank.MILESTONES.length) return bank.getItemsForStep(step + 1)[0] || null;
    return stepItems[0] || null;
  }

  // ==================== 1-PAGE PRINTABLE SKILL BUILDER DATA ====================

  function buildSkillBuilderSheet(stepOrAlert) {
    var bank = getBank();
    if (!bank) return null;
    var step = typeof stepOrAlert === 'number'
      ? stepOrAlert
      : Number((stepOrAlert && stepOrAlert.step) || 1);
    var ms = bank.getMilestone(step);
    var skillName = (stepOrAlert && stepOrAlert.skillName) || ms.targetPattern;
    var extraWords = (stepOrAlert && Array.isArray(stepOrAlert.missedWords)) ? stepOrAlert.missedWords : [];
    var words = [];
    extraWords.forEach(function (w) { if (w && words.indexOf(w) < 0) words.push(w); });
    ms.skillBuilderWords.forEach(function (w) { if (words.length < 10 && words.indexOf(w) < 0) words.push(w); });

    return {
      title: '1-Page Skill Builder: Step ' + ms.step + ' — ' + ms.name,
      step: ms.step,
      milestoneName: ms.name,
      cottageLandmark: ms.cottageLandmark,
      skillFocus: skillName,
      targetPattern: ms.targetPattern,
      iDoScript: ms.diCue,
      weDoPrompts: [
        'Point to the pattern in the first 3 words and say the sounds together slowly.',
        'Read each word across the row; stop and tap the pattern if a sound feels tricky.',
        'Have the student explain the rule in their own words before moving to the sentences.',
      ],
      youDoWords: words,
      sentences: ms.skillBuilderSentences.slice(),
      diStudioHref: buildDiLink(ms, { targetWord: words[0] || '' }),
      diStudioLabel: ms.diStudioLabel,
      scopeNote: 'Informal practice sheet — not a standardized test or school grade.',
    };
  }

  // ==================== STANDARD PACKETS RESULT EXPORT (CSV + JSON) ====================

  function buildTakeHomeResult(profile, options) {
    var opts = options || {};
    var bank = getBank();
    var nowStr = isoNow();
    var history = Array.isArray(profile && profile.attemptHistory) ? profile.attemptHistory : [];
    var items = history.map(function (h) {
      return {
        itemId: 'step_' + h.step + '_' + h.skillCode,
        activity: h.teachKind === 'needs_teacher' ? 'pathway_needs_teacher' : 'pathway_step',
        word: h.targetWord || h.itemId,
        target: 'step_' + h.step + ':' + h.skillCode,
        correct: !!h.correct,
        attempts: h.stepsSeen || 1,
        sound: 'step_' + h.step + '_' + h.skillCode,
        help_mode: h.helpMode || 'standard',
        help_level: Number(h.helpLevel || 0),
        steps_seen: Number(h.stepsSeen || 1),
        missed_sound: h.correct ? '' : ('step_' + h.step + ':' + h.skillCode),
        teach_kind: h.teachKind || '',
        taught_from: h.strand || '',
      };
    });

    // Also include explicit rows for any active needs_teacher flags not already logged as final row
    var loggedAlerts = {};
    items.forEach(function (it) {
      if (it.activity === 'pathway_needs_teacher' && it.missed_sound) loggedAlerts[it.missed_sound] = true;
    });
    (profile && profile.needsTeacherQueue || []).forEach(function (al) {
      var code = 'step_' + al.step + ':' + al.skillCode;
      if (loggedAlerts[code]) return;
      items.push({
        itemId: 'step_' + al.step + '_' + al.skillCode,
        activity: 'pathway_needs_teacher',
        word: (al.missedWords && al.missedWords[0]) || al.targetWord || al.skillName,
        target: code,
        correct: false,
        attempts: 3,
        sound: 'step_' + al.step + '_' + al.skillCode,
        help_mode: 'micro_lesson',
        help_level: 2,
        steps_seen: 3,
        missed_sound: code,
        teach_kind: 'needs_teacher',
        taught_from: al.strand || '',
      });
    });

    var currentMs = bank ? bank.getMilestone(profile ? profile.currentStep : 1) : null;
    var activeMs = Math.max(60000, Math.round((Number(profile && profile.activeMinutes) || Math.max(1, items.length)) * 60000));
    var totalRight = items.filter(function (it) { return it.correct; }).length;
    return {
      kind: 'alloflow-take-home-result',
      schemaVersion: 3,
      player: 'alloflow-reading-pathway/1',
      sessionId: opts.sessionId || ('pathway-' + Date.now()),
      packet: {
        id: 'guided-reading-pathway-step-' + (profile ? profile.currentStep : 1),
        version: 'v1',
        engine: 'alloflow-packet/1',
        mode: 'practice',
        measure: 'guided_pathway',
      },
      lessonId: 'guided-reading-pathway-step-' + (profile ? profile.currentStep : 1),
      revision: 'v1',
      lessonTitle: 'Guided Reading Pathway — Step ' + (profile ? profile.currentStep : 1) + (currentMs ? (' (' + currentMs.name + ')') : ''),
      activityTitles: {
        pathway_step: 'Guided Reading Pathway',
        pathway_needs_teacher: 'Needs 5-Min Teacher Lesson',
      },
      learner: cleanCode(profile && profile.learnerCode, 'Reader1'),
      learnerName: cleanCode(profile && profile.learnerCode, 'Reader1'),
      startedLocal: opts.startedLocal || nowStr,
      finishedLocal: opts.finishedLocal || nowStr,
      durationMs: activeMs,
      activeMs: activeMs,
      score: {
        value: profile ? profile.currentStep : 1,
        measure: 'guided_pathway',
        unit: 'milestone_1_to_10',
        right: totalRight,
        total: items.length,
      },
      items: items,
    };
  }

  // ==================== PORTABLE BACKPACK EXPORT / IMPORT ====================

  function exportBackpack(profile) {
    if (!profile || typeof profile !== 'object') return '';
    var copy = JSON.parse(JSON.stringify(profile));
    copy.kind = BACKPACK_KIND;
    copy.schemaVersion = SCHEMA_VERSION;
    copy.updatedAt = isoNow();
    return JSON.stringify(copy, null, 2);
  }

  function importBackpack(rawText) {
    if (typeof rawText !== 'string' || !rawText.trim()) return { ok: false, error: 'Empty backpack file.' };
    var parsed;
    try { parsed = JSON.parse(rawText); } catch (_) { return { ok: false, error: 'Could not read JSON in that backpack file.' }; }
    if (!parsed || parsed.kind !== BACKPACK_KIND || !parsed.milestones) {
      return { ok: false, error: 'That file is not a Guided Reading Pathway backpack.' };
    }
    var base = createProfile({
      learnerCode: parsed.learnerCode,
      startStep: parsed.currentStep || 1,
      skin: parsed.skin,
      weeklyGoalMin: parsed.weeklyGoalMin,
    });
    base.activeMinutes = Math.max(0, Number(parsed.activeMinutes) || 0);
    Object.keys(base.milestones).forEach(function (k) {
      if (parsed.milestones && parsed.milestones[k]) {
        base.milestones[k] = Object.assign({}, base.milestones[k], parsed.milestones[k]);
      }
    });
    Object.keys(base.strands).forEach(function (k) {
      if (parsed.strands && parsed.strands[k]) {
        base.strands[k] = Object.assign({}, base.strands[k], parsed.strands[k]);
      }
    });
    base.skillCycles = parsed.skillCycles && typeof parsed.skillCycles === 'object' ? parsed.skillCycles : {};
    base.needsTeacherQueue = Array.isArray(parsed.needsTeacherQueue) ? parsed.needsTeacherQueue.slice(0, 50) : [];
    base.completedItemIds = Array.isArray(parsed.completedItemIds) ? parsed.completedItemIds.slice(0, 500) : [];
    base.attemptHistory = Array.isArray(parsed.attemptHistory) ? parsed.attemptHistory.slice(-500) : [];
    base.placement = parsed.placement || null;
    base.secondaryHandoff = parsed.secondaryHandoff || null;
    base.updatedAt = isoNow();
    return { ok: true, profile: base };
  }

  var api = {
    SCHEMA_VERSION: SCHEMA_VERSION,
    BACKPACK_KIND: BACKPACK_KIND,
    STORAGE_KEY: STORAGE_KEY,
    MAX_MICRO_LESSON_CYCLES: MAX_MICRO_LESSON_CYCLES,
    STEP_MASTERY_THRESHOLD: STEP_MASTERY_THRESHOLD,
    DISCLAIMER: DISCLAIMER,
    createProfile: createProfile,
    createPlacementSession: createPlacementSession,
    getCurrentPlacementItem: getCurrentPlacementItem,
    answerPlacementItem: answerPlacementItem,
    placeFromExternalSession: placeFromExternalSession,
    applyPlacement: applyPlacement,
    createBranchState: createBranchState,
    submitBranchChoice: submitBranchChoice,
    recordOutcome: recordOutcome,
    resolveTeacherAlert: resolveTeacherAlert,
    selectNextItem: selectNextItem,
    buildSkillBuilderSheet: buildSkillBuilderSheet,
    buildTakeHomeResult: buildTakeHomeResult,
    exportBackpack: exportBackpack,
    importBackpack: importBackpack,
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.AlloReadingPathway = api;
}(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this)));
