// AlloFlow Guided Reading Pathway — Deterministic Adaptive Engine.
// Plain UMD script for browser pages (window.AlloReadingPathway) and Node (module.exports).
// Zero AI, zero accounts, zero network calls, zero DOM markup strings, deterministic logic.
// Implements:
//   - Adaptive staircase placement across 16 grade-label-free milestones (Steps 1–16)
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
  var DISCLAIMER = 'Informal reading practice. Results stay here unless you save them, turn them in or use a connected district hub.';

  var oral = root && root.AlloPathwayOral;
  if (!oral && typeof require === 'function') oral = require('./packets_pathway_oral.js');
  var returns = root && root.AlloPathwayReturns;
  if (!returns && typeof require === 'function') returns = require('./packets_pathway_returns.js');

  function getBank() {
    if (root && root.AlloReadingPathwayBank) return root.AlloReadingPathwayBank;
    if (typeof require === 'function') {
      try { return require('./packets_pathway_bank.js'); } catch (_) {}
    }
    return null;
  }

  function getPowerUp() {
    if (root && root.AlloReadingPathwayPowerUp) return root.AlloReadingPathwayPowerUp;
    if (typeof require === 'function') {
      try { return require('./packets_pathway_powerup.js'); } catch (_) {}
    }
    return null;
  }

  function getAllMilestones(bank) {
    var base = (bank && Array.isArray(bank.MILESTONES)) ? bank.MILESTONES.slice() : [];
    var pu = getPowerUp();
    if (pu && Array.isArray(pu.POWERUP_MILESTONES)) {
      pu.POWERUP_MILESTONES.forEach(function (m) { base.push(m); });
    }
    return base;
  }

  function getMilestoneAny(bank, step) {
    var all = getAllMilestones(bank);
    var s = Math.round(Number(step) || 1);
    for (var i = 0; i < all.length; i += 1) {
      if (all[i].step === s) return all[i];
    }
    return bank && typeof bank.getMilestone === 'function' ? bank.getMilestone(Math.min(10, Math.max(1, s))) : null;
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
    var all = getAllMilestones(bank);
    var maxStep = all.length || 10;
    var n = Math.round(Number(step) || 1);
    return Math.max(1, Math.min(maxStep, n));
  }

  function isoNow(now) {
    var d = now instanceof Date ? now : Number.isFinite(now) ? new Date(now) : new Date();
    var pad = function (v) { return v < 10 ? '0' + v : String(v); };
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate())
      + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
  }

  function createProfile(options) {
    var opts = options || {};
    var bank = getBank();
    var milestones = {};
    var strands = {};
    var allMs = getAllMilestones(bank);
    allMs.forEach(function (m) {
      milestones[m.step] = {
        step: m.step,
        completedIds: [],
        independentIds: [],
        attempted: 0,
        firstTryRight: 0,
        guidedRight: 0,
        lessonRight: 0,
        unlocked: m.step === 1,
        mastered: false,
        badgeEarnedAt: null,
      };
    });
    if (bank) {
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
    var autoSkin = opts.skin === 'cards' ? 'cards' : (opts.skin === 'cottage' ? 'cottage' : (startStep >= 11 ? 'cards' : 'cottage'));
    return {
      kind: BACKPACK_KIND,
      schemaVersion: SCHEMA_VERSION,
      learnerCode: cleanCode(opts.learnerCode, 'Reader1'),
      currentStep: startStep,
      skin: autoSkin,
      homeLanguage: typeof opts.homeLanguage === 'string' && opts.homeLanguage ? opts.homeLanguage.slice(0, 12) : 'en',
      untimedMode: Boolean(opts.untimedMode),
      autoRead: Boolean(opts.autoRead),
      slowPace: Boolean(opts.slowPace),
      naturalVoice: Boolean(opts.naturalVoice),
      schoolMode: opts.schoolMode === true,
      strictUnitGates: Boolean(opts.strictUnitGates || opts.schoolMode === true),
      weeklyGoalMin: Math.max(15, Math.min(120, Number(opts.weeklyGoalMin) || 45)),
      activeMinutes: 0,
      activeSeconds: 0,
      weeklyLog: {},
      capstoneCompletedSteps: [],
      storyAudio: [],
      oralShown: [],
      oralChecks: [],
      oralClips: [],
      cerWrites: [],
      writingDrafts: [],
      strandStepMastery: {},
      skillRetention: {},
      fluencyFastCount: 0,
      l1TransferFlags: [],
      milestones: milestones,
      strands: strands,
      skillCycles: {},
      needsTeacherQueue: [],
      teacherChecks: [],
      completedItemIds: [],
      attemptHistory: [],
      returnSequence: 0,
      resultWindow: newResultWindow(0, 0),
      placement: null,
      secondaryHandoff: null,
      updatedAt: isoNow(),
    };
  }

  // ==================== ADAPTIVE STAIRCASE PLACEMENT ====================

  function createPlacementSession(startStep, options) {
    var bank = getBank();
    var opts = options || {};
    var s = clampStep(startStep || 3, bank);
    var upper = s >= 11 && getPowerUp() && typeof getPowerUp().getPlacementItemsForStep === 'function';
    if (!upper) s = Math.min(s, 10);
    return {
      done: false,
      currentStep: s,
      startStep: s,
      secondary: !!upper,
      seed: String(opts.seed || opts.learnerCode || 'reader').slice(0, 72),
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
    var source = session.secondary ? getPowerUp() : bank;
    var pair = source.getPlacementItemsForStep(session.currentStep);
    return bank.preparePlacementItem(pair[session.itemOffsetAtStep], session.seed, session.responses.length);
  }

  // Save chosen IDs only. Rebuild the path and score against the current
  // local questions, never an answer key or a suggested step from a file.
  function placementProgress(session) {
    return { version: 'pathway-3', startStep: session.startStep,
      responses: session.responses.map(function (r) {
        return { item: r.itemId, option: r.optionId, listened: !!r.listenRequested };
      }),
      listened: !!session.listenRequested,
      evidence: session.result && session.result.evidence ? session.result.evidence.index : null
    };
  }

  function resumePlacement(profile) {
    var saved = profile && profile.placementProgress;
    if (!saved || saved.version !== 'pathway-3' || [1, 3, 11].indexOf(saved.startStep) < 0 ||
        !Array.isArray(saved.responses) || saved.responses.length > 12) return null;
    var session = createPlacementSession(saved.startStep, { learnerCode: profile.learnerCode });
    for (var i = 0; i < saved.responses.length; i++) {
      var r = saved.responses[i], question = getCurrentPlacementItem(session);
      if (!question || !r || r.item !== question.id || !Array.isArray(question.optionIds)) return null;
      var index = question.optionIds.indexOf(r.option);
      if (index < 0) return null;
      session.listenRequested = r.listened === true;
      answerPlacementItem(session, index);
    }
    session.listenRequested = saved.listened === true;
    if (saved.evidence != null && !confirmPlacement(session, saved.evidence)) return null;
    return session;
  }

  // A substantial move gets a separate task with connected text. The
  // learner identifies evidence without seeing a second set of paraphrases.
  function placementText(session) {
    var result = session && session.result;
    if (!result || result.recommendedStep - session.startStep < 2) return null;
    var s = result.recommendedStep;
    if (s <= 5) return {
      prompt: 'Which sentence tells why Pat ran back?',
      lines: ['Pat ran to the bus.', 'His bag was still on the step.', 'Pat ran back to get it.'], index: 1
    };
    if (s <= 7) return {
      prompt: 'Which sentence shows the dog knew the route?',
      lines: ['The dog led us straight home.', 'We took off our muddy boots.', 'It was nearly time for dinner.'], index: 0
    };
    if (s <= 10) return {
      prompt: 'Which sentence gives evidence that the new cover kept rain out?',
      lines: ['We built a lid for our book cart.', 'Dark clouds gathered during recess.', 'All the pages stayed dry in the rain.'], index: 2
    };
    if (s <= 13) return {
      prompt: 'Select the evidence that the repair reduced the waste of water.',
      lines: ['A custodian fixed a leak in the garden hose.', 'Daily water use dropped by a third.', 'The school had started a garden club in April.'], index: 1
    };
    if (s === 14) return {
      prompt: 'Which sentence limits what the team can conclude about the whole school?',
      lines: ['Only members of the film club voted.', 'The final count was posted in the main hallway.', 'A documentary won by a large margin.'], index: 0
    };
    if (s === 15) return {
      prompt: 'Select the observation that most directly challenges the claim that the new lamps alone drew a crowd.',
      lines: ['The plaza installed lamps in May.', 'More people visited in June than in April.', 'A free concert series also began in June.', 'The lamps were paid for by the town.'], index: 2
    };
    return {
      prompt: 'Which sentence identifies a missing comparison that would help test the claim about speed?',
      lines: ['A company described its new route as faster.', 'It tracked a hundred trips on the new route.', 'All drivers began their journeys before noon.', 'The study did not time the old route.'], index: 3
    };
  }

  function confirmPlacement(session, index) {
    var task = placementText(session);
    if (!task || session.result.evidence || !Number.isInteger(index) || index < 0 || index >= task.lines.length) return null;
    session.result.evidence = { prompt: task.prompt, response: task.lines[index], index: index,
      correct: task.index === index, listenRequested: session.listenRequested === true };
    return session.result.evidence;
  }

  function finalizePlacement(session, recommendedStep, reason, secondaryTrack) {
    var bank = getBank();
    var recStep = clampStep(recommendedStep, bank);
    var ms = getMilestoneAny(bank, recStep);
    var totalRight = session.responses.filter(function (r) { return r.correct; }).length;
    var secondaryReady = !!secondaryTrack;
    session.done = true;
    session.result = {
      recommendedStep: recStep,
      formVersion: 'pathway-3', provisional: true, needsTeacherCheck: true,
      sampled: session.responses.map(function (r) {
        return { id: r.itemId, skill: r.area || r.strand, correct: r.correct, listenRequested: r.listenRequested === true };
      }),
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

    if (!Number.isInteger(choiceIndex) || choiceIndex < 0 || choiceIndex >= item.optionIds.length) {
      return { done: false, invalid: true, nextItem: item };
    }
    var correct = item.optionIds[choiceIndex] === item.targetId;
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
      area: item.area, optionId: item.optionIds[choiceIndex], choiceIndex: choiceIndex,
      correct: correct, listenRequested: session.listenRequested === true
    });
    session.listenRequested = false;

    if (session.secondary) {
      // A pair at each adjacent step, including the final one. No two-step
      // jumps. Keep the suggestion separate from a teacher's strand choices.
      if (session.itemOffsetAtStep === 0) {
        session.itemOffsetAtStep++;
      } else if (session.stepScores[step].right === 2 && step < 16) {
        session.currentStep++;
        session.itemOffsetAtStep = 0;
      } else {
        var note = session.stepScores[step].right < 2
          ? 'Try a new example from Step ' + step + ' with your teacher before choosing a lesson.'
          : 'Try an unfamiliar passage with your teacher before beginning Step 16.';
        return { done: true, correct: correct, result: finalizePlacement(session, step, note,
          step >= 15 ? 'advanced' : step >= 13 ? 'builder' : 'bridge') };
      }
      return { done: false, correct: correct, nextItem: getCurrentPlacementItem(session) };
    }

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
      var reader = root && root.AlloPacketResults;
      if (!reader && typeof require === 'function') reader = require('./packets_results_reader.js');
      var check = reader && reader.secondaryPlacement && reader.secondaryPlacement([parsedSession]);
      if (check) {
        var start = check.catNudge ? 8 : 10;
        var detail = buildExternalPlacementResult(bank, start, 'hs_reading_placement',
          (check.legacy ? 'Earlier form. Its answer order could suggest a level that is too high. ' :
            !check.complete ? 'This check is incomplete. ' : 'Provisional results. ') +
          'Keep the current step. Confirm each start with a teacher on new work.',
          check.overallTrack);
        detail.secondaryStrands = check.strands;
        detail.legacy = check.legacy;
        detail.complete = check.complete;
        return detail;
      }
      var summaryItem = items.find(function (it) { return String(it.activity || '').toLowerCase() === 'hs_placement_summary'; });
      var raw = summaryItem ? String(summaryItem.word || summaryItem.pattern || summaryItem.notes || '') : '';
      var recCat = /recommend[_\s-]?cat|cat_check|bridge/i.test(raw) && /cat/i.test(raw);
      var trackMatch = /\b(bridge|builder|advanced)\b/i.exec(raw);
      if (!trackMatch && !recCat) return null;
      var track = trackMatch ? trackMatch[1].toLowerCase() : 'builder';
      if (recCat) {
        return buildExternalPlacementResult(bank, 8, 'hs_reading_placement', 'Earlier summary only. Keep the current step and check decoding on a fresh sample with a teacher.', 'bridge');
      }
      return buildExternalPlacementResult(bank, 10, 'hs_reading_placement', 'Earlier summary only. Keep the current step and choose each starting point with a teacher.', track);
    }

    return null;
  }

  function buildExternalPlacementResult(bank, step, sourceKind, reason, secondaryTrack) {
    var s = clampStep(step, bank);
    var ms = getMilestoneAny(bank, s);
    return {
      sourceKind: sourceKind,
      provisional: sourceKind === 'hs_reading_placement', needsTeacherCheck: sourceKind === 'hs_reading_placement',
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

  function evaluateItemSubmission(item, phase, submission) {
    if (phase === 'micro_lesson') {
      return Number(submission) === item.microLesson.checkAnswer;
    }
    var iType = item && item.itemType ? item.itemType : 'mc';
    if (iType === 'text_evidence_click') {
      return !!submission && Number.isInteger(submission.sentenceIndex) && submission.sentenceIndex >= 0 &&
        Array.isArray(item.sentences) && submission.sentenceIndex < item.sentences.length && submission.sentenceIndex === item.evidenceIndex;
    }
    if (iType === 'morpheme_tile_build') {
      var parts = submission && submission.morphemes;
      return Array.isArray(parts) && parts.length > 0 && Array.isArray(item.expectedMorphemes) &&
        parts.length === item.expectedMorphemes.length && item.expectedMorphemes.every(function (part, i) {
          var expected = typeof part === 'string' ? part : part.text;
          return typeof parts[i] === 'string' && parts[i].trim().toLowerCase() === expected.toLowerCase();
        });
    }
    if (iType === 'organizer_slot_match') {
      var filled = submission && submission.slotAssignments;
      return !!filled && typeof filled === 'object' && !Array.isArray(filled) && Array.isArray(item.slots) &&
        item.slots.length > 0 && Object.keys(filled).length === item.slots.length && item.slots.every(function (slot) {
          return Object.prototype.hasOwnProperty.call(filled, slot.id) && filled[slot.id] === slot.expectedCardId;
        });
    }
    if (iType === 'elkonin_sound_tap' && (!submission || !Array.isArray(submission.tileValues) ||
        !Array.isArray(item.boxes) || !item.boxes.length || submission.tappedCount !== item.boxes.length)) return false;
    if ((iType === 'sound_box_map' || iType === 'elkonin_sound_tap') && submission && typeof submission === 'object' && Array.isArray(submission.tileValues)) {
      var expectedBoxes = Array.isArray(item.boxes) ? item.boxes : [];
      if (submission.tileValues.length !== expectedBoxes.length) return false;
      for (var b = 0; b < expectedBoxes.length; b += 1) {
        if (String(submission.tileValues[b] || '').toLowerCase() !== String(expectedBoxes[b] || '').toLowerCase()) return false;
      }
      return true;
    }
    if (iType === 'syllable_tap_split' && submission && typeof submission === 'object' && Array.isArray(submission.splitIndices)) {
      var expectedSplits = Array.isArray(item.splitIndices) ? item.splitIndices : [];
      var got = submission.splitIndices.map(function (n) { return Number(n); }).filter(function (n) { return Number.isFinite(n); }).sort(function (a, b) { return a - b; });
      if (got.length !== expectedSplits.length) return false;
      for (var k = 0; k < expectedSplits.length; k += 1) {
        if (got[k] !== expectedSplits[k]) return false;
      }
      return true;
    }
    if (iType === 'pattern_sort_2bin' && submission && Array.isArray(submission.sortPicks)) {
      return Array.isArray(item.sortCards) && item.sortCards.length > 0 && submission.sortPicks.length === item.sortCards.length &&
        item.sortCards.every(function (card, i) { return submission.sortPicks[i] === card.bin; });
    }
    if (iType === 'pattern_sort_2bin' && submission && typeof submission === 'object' && typeof submission.sortCorrectCount === 'number') {
      var totalCards = Number(submission.sortTotal || (item.sortCards && item.sortCards.length) || 4);
      return totalCards > 0 && submission.sortCorrectCount >= totalCards;
    }
    if (iType === 'word_chain_swap' && submission && Array.isArray(submission.chainPicks)) {
      return Array.isArray(item.chain) && item.chain.length > 0 && submission.chainPicks.length === item.chain.length &&
        item.chain.every(function (rung, i) { return submission.chainPicks[i] === rung.targetWord; });
    }
    if (iType === 'word_chain_swap' && submission && typeof submission === 'object' && typeof submission.chainCorrectCount === 'number') {
      var totalRungs = Number(submission.chainTotal || (item.chain && item.chain.length) || 3);
      return totalRungs > 0 && submission.chainCorrectCount >= totalRungs;
    }
    if (iType === 'fluency_phrase_scoop' && submission && typeof submission === 'object' && Array.isArray(submission.breakIndices)) {
      var expBreaks = Array.isArray(item.expectedBreaks) ? item.expectedBreaks : [];
      var gotBreaks = submission.breakIndices.map(function (n) { return Number(n); }).filter(function (n) { return Number.isFinite(n); }).sort(function (a, b) { return a - b; });
      if (gotBreaks.length !== expBreaks.length) return false;
      for (var fb = 0; fb < expBreaks.length; fb += 1) {
        if (gotBreaks[fb] !== expBreaks[fb]) return false;
      }
      return true;
    }
    if (iType === 'audio_dictation_spell' && submission && typeof submission === 'object' && Array.isArray(submission.tileValues)) {
      var expGraph = Array.isArray(item.graphemes) ? item.graphemes : [];
      if (submission.tileValues.length !== expGraph.length) return false;
      for (var g = 0; g < expGraph.length; g += 1) {
        if (String(submission.tileValues[g] || '').toLowerCase() !== String(expGraph[g] || '').toLowerCase()) return false;
      }
      return true;
    }
    if (iType === 'clause_assemble' && submission && typeof submission === 'object' && Array.isArray(submission.chunks)) {
      var expCh = Array.isArray(item.expectedChunks) ? item.expectedChunks : [];
      if (submission.chunks.length !== expCh.length) return false;
      for (var c = 0; c < expCh.length; c += 1) {
        if (String(submission.chunks[c] || '').trim() !== String(expCh[c] || '').trim()) return false;
      }
      return true;
    }
    var idx = (submission && typeof submission === 'object' && submission.choiceIndex != null)
      ? Number(submission.choiceIndex)
      : Number(submission);
    return phase === 'guided' ? (idx === item.guidedAnswer) : (idx === item.answer);
  }

  function getL1Module(provided) {
    if (provided && typeof provided.getLanguage === 'function') return provided;
    if (root && root.AlloPacketL1Phonology) return root.AlloPacketL1Phonology;
    if (typeof require === 'function') {
      try { return require('./packets_l1_phonology.js'); } catch (_) {}
    }
    return null;
  }

  function evaluateL1Transfer(homeLanguage, item, l1Module) {
    var langCode = String(homeLanguage || '').toLowerCase().trim().slice(0, 8);
    if (!langCode || langCode === 'en' || !item) return null;
    if (item.strand !== 'phonics' && item.strand !== 'phonological' && item.strand !== 'fluency') return null;
    var mod = getL1Module(l1Module);
    if (!mod || typeof mod.getLanguage !== 'function') return null;
    var lang = mod.getLanguage(langCode);
    if (!lang || !Array.isArray(lang.patterns)) return null;

    var word = String(item.targetWord || '').toLowerCase();
    var skill = String(item.skillCode || '').toLowerCase();
    var phoneme = String(item.phonemeKey || '').toLowerCase();

    for (var i = 0; i < lang.patterns.length; i += 1) {
      var pat = lang.patterns[i];
      if (!pat) continue;
      var matched = false;
      if (pat.wordRegex instanceof RegExp && word && pat.wordRegex.test(word)) matched = true;
      var tokens = Array.isArray(pat.targetTokens) ? pat.targetTokens : [];
      if (!matched && tokens.length) {
        for (var t = 0; t < tokens.length; t += 1) {
          var tok = String(tokens[t] || '').toLowerCase();
          if (tok && (phoneme === tok || skill.indexOf(tok) >= 0)) {
            matched = true;
            break;
          }
        }
      }
      if (matched) {
        return {
          matched: true,
          languageCode: lang.code,
          languageName: lang.name,
          patternId: pat.id || '',
          patternLabel: pat.label || '',
          examplePair: pat.examplePair || '',
          note: pat.note || lang.summary || '',
          studentTip: 'Sound contrast clue (' + lang.name + '): compare ' + (pat.examplePair || pat.label) + '.',
        };
      }
    }
    return null;
  }

  function requestClue(branchState) {
    if (!branchState || branchState.resolved || branchState.phase !== 'standard') return false;
    branchState.phase = 'guided';
    branchState.helpLevel = 1;
    branchState.stepsSeen = 2;
    return true;
  }

  // Preserve what was selected, not the answer key. Do not convert a legacy
  // count-only sort/chain into guesses about which cards the learner chose.
  function responseText(value) {
    return typeof value === 'string' ? value.replace(/\s*\|\s*/g, ' / ').replace(/\s+/g, ' ').trim().slice(0, 200) : '';
  }

  function describeResponse(item, phase, picked) {
    if (picked && typeof picked === 'object') {
      if (Number.isInteger(picked.sentenceIndex) && item.sentences && item.sentences[picked.sentenceIndex]) {
        return responseText('Sentence ' + (picked.sentenceIndex + 1) + ' · ' + item.sentences[picked.sentenceIndex]);
      }
      if (Array.isArray(picked.morphemes)) return responseText(picked.morphemes.join(' + '));
      if (picked.slotAssignments && Array.isArray(item.slots)) {
        return responseText(item.slots.map(function (slot) {
          var card = item.cards.find(function (c) { return c.id === picked.slotAssignments[slot.id]; });
          return slot.label + ' → ' + (card ? card.text : '?');
        }).join(' / '));
      }
      if (item.itemType === 'elkonin_sound_tap' && Array.isArray(picked.tileValues)) {
        return responseText(picked.tappedCount + ' taps · ' + picked.tileValues.join(' · '));
      }
      if (Array.isArray(picked.tileValues)) return responseText(picked.tileValues.join(' · '));
      if (Array.isArray(picked.chunks)) return responseText(picked.chunks.join(' '));
      if (Array.isArray(picked.splitIndices)) {
        return responseText(String(item.word || item.stimulus || '').split('').map(function (ch, i) {
          return (picked.splitIndices.indexOf(i) >= 0 ? ' · ' : '') + ch;
        }).join(''));
      }
      if (Array.isArray(picked.breakIndices) && Array.isArray(item.phraseWords)) {
        return responseText(item.phraseWords.map(function (word, i) {
          return word + (picked.breakIndices.indexOf(i) >= 0 ? ' /' : '');
        }).join(' '));
      }
      if (Array.isArray(picked.sortPicks) && Array.isArray(item.sortCards)) {
        return responseText(item.sortCards.map(function (card, i) {
          return card.word + ' → ' + (item.bins[picked.sortPicks[i]] || '?');
        }).join(', '));
      }
      if (Array.isArray(picked.chainPicks)) return responseText(picked.chainPicks.join(' → '));
      if (picked.choiceIndex == null) return '';
      picked = picked.choiceIndex;
    }
    var list = phase === 'micro_lesson' ? item.microLesson.checkChoices :
      (phase === 'guided' ? item.guidedChoices : item.choices);
    if (!Array.isArray(list) || !Number.isInteger(Number(picked))) return '';
    var selected = list[Number(picked)];
    if (typeof selected === 'string' && !selected.trim()) return 'No punctuation';
    return responseText(typeof selected === 'string' ? selected : selected && selected.word);
  }

  function expectedResponse(item, phase, answer) {
    if (answer && typeof answer === 'object') {
      if (item.itemType === 'text_evidence_click') return describeResponse(item, phase, { sentenceIndex: item.evidenceIndex });
      if (item.itemType === 'morpheme_tile_build') return describeResponse(item, phase, {
        morphemes: item.expectedMorphemes.map(function (m) { return typeof m === 'string' ? m : m.text; }),
      });
      if (item.itemType === 'organizer_slot_match') {
        var expected = Object.create(null);
        item.slots.forEach(function (slot) { expected[slot.id] = slot.expectedCardId; });
        return describeResponse(item, phase, { slotAssignments: expected });
      }
      if (item.itemType === 'elkonin_sound_tap') return describeResponse(item, phase, {
        tappedCount: item.boxes.length, tileValues: item.boxes,
      });
      if (Array.isArray(answer.tileValues)) return describeResponse(item, phase, { tileValues: item.boxes || item.graphemes });
      if (Array.isArray(answer.chunks)) return describeResponse(item, phase, { chunks: item.expectedChunks });
      if (Array.isArray(answer.splitIndices)) return describeResponse(item, phase, { splitIndices: item.splitIndices });
      if (Array.isArray(answer.breakIndices)) return describeResponse(item, phase, { breakIndices: item.expectedBreaks });
      if (Array.isArray(answer.sortPicks)) return describeResponse(item, phase, { sortPicks: item.sortCards.map(function (c) { return c.bin; }) });
      if (Array.isArray(answer.chainPicks)) return describeResponse(item, phase, { chainPicks: item.chain.map(function (r) { return r.targetWord; }) });
    }
    return describeResponse(item, phase, phase === 'guided' ? item.guidedAnswer : item.answer);
  }

  function submitBranchChoice(branchState, item, choiceIndex) {
    if (!item || !branchState || branchState.resolved) return { phase: 'done', outcome: null };
    var result = advanceBranch(branchState, item, choiceIndex);
    if (result.phase === 'done' && result.outcome) {
      result.responses = branchState.attempts.map(function (a) {
        return describeResponse(item, a.phase, a.choiceIndex);
      });
      result.responsePhases = branchState.attempts.map(function (a) { return a.phase; });
      result.attempts = branchState.attempts.length;
      if (item.passage) {
        result.listenRequested = branchState.listenRequested === true;
        result.markedParagraph = branchState.markedParagraph || 0;
      }
      if (result.teacherAlert) {
        // A learner may have asked for help before making any selection.
        var first = branchState.attempts[0];
        var evidence = result.teacherAlert;
        evidence.itemId = item.id;
        evidence.itemType = item.itemType || 'mc';
        evidence.soundTask = item.soundTask || '';
        evidence.ruleTitle = responseText(item.microLesson.ruleTitle);
        evidence.prompt = responseText(item.prompt);
        evidence.stimulus = responseText(item.stimulus);
        evidence.firstPhase = first.phase;
        evidence.firstResponse = result.responses[0];
        evidence.expectedResponse = expectedResponse(item, first.phase, first.choiceIndex);
        evidence.checkPrompt = responseText(item.microLesson.checkPrompt);
        evidence.checkStimulus = responseText(item.microLesson.checkStimulus);
        evidence.checkResponse = result.responses[result.responses.length - 1];
        evidence.checkExpected = describeResponse(item, 'micro_lesson', item.microLesson.checkAnswer);
        evidence.ruleBody = responseText(item.microLesson.ruleBody);
        if (result.markedParagraph) evidence.markedParagraph = result.markedParagraph;
      }
    }
    return result;
  }

  function advanceBranch(branchState, item, choiceIndex) {
    var bank = getBank();
    if (!branchState || !item || branchState.resolved) {
      return { phase: 'done', outcome: branchState ? branchState.outcome : null };
    }
    var idx = typeof choiceIndex === 'object' && choiceIndex !== null ? choiceIndex : Number(choiceIndex);

    if (branchState.phase === 'standard') {
      var right1 = evaluateItemSubmission(item, 'standard', idx);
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
      // Branch to Step 2: Guided Practice (2 choices / scaffolded tactile tray + visual cue + concise hint)
      requestClue(branchState);
      return {
        phase: 'guided',
        correct: false,
        outcome: null,
        helpMode: 'guided',
        helpLevel: 1,
        stepsSeen: 2,
        visualCue: item.visualCue,
        guidedHint: item.guidedHint,
        choices: Array.isArray(item.guidedChoices) ? item.guidedChoices.slice() : [],
        message: item.pictureChoices ? 'Listen again and choose one of the two pictures.' : 'Use the clue and try again.',
      };
    }

    if (branchState.phase === 'guided') {
      var right2 = evaluateItemSubmission(item, 'guided', idx);
      branchState.attempts.push({ phase: 'guided', choiceIndex: idx, correct: right2 });
      if (right2) {
        branchState.phase = 'done';
        branchState.resolved = true;
        branchState.outcome = 'completed_guided';
        return {
          phase: 'done',
          correct: true,
          outcome: 'completed_guided',
          attempts: branchState.attempts.length,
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
        message: 'Read the example, then try the check.',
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
          attempts: branchState.attempts.length,
          helpMode: 'micro_lesson',
          helpLevel: 2,
          stepsSeen: 3,
          message: 'You used the lesson to finish the check. We’ll try this skill again later.',
        };
      }

      // Missed after explicit micro-lesson -> increment cycle count.
      var newCycles = branchState.priorCycles + 1;
      if (newCycles >= MAX_MICRO_LESSON_CYCLES) {
        var ms = getMilestoneAny(bank, item.step);
        branchState.outcome = 'needs_teacher_pivot';
        var lesson = buildSkillBuilderSheet(item);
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
          diStudioHref: lesson.diStudioHref,
          diStudioLabel: lesson.diStudioLabel,
          diCue: lesson.iDoScript,
          skillBuilderWords: lesson.youDoWords,
          flaggedAt: isoNow(),
        };
        return {
          phase: 'done',
          correct: false,
          outcome: 'needs_teacher_pivot',
          attempts: branchState.attempts.length,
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
        attempts: branchState.attempts.length,
        helpMode: 'micro_lesson',
        helpLevel: 2,
        stepsSeen: 3,
        microLessonCycles: newCycles,
        message: 'No worries — we will take a quick breather and come back to this pattern once more later.',
      };
    }

    return { phase: 'done', outcome: branchState.outcome };
  }

  // Use the task's skill, including sentence work tagged as fluency, before
  // using the more general step. These IDs are also used by older backpacks.
  var CLAUSE_COACHING = {
    11: ['clause', 'cause', 'clause'], 12: ['agreement', 'punctuation', 'evidence'],
    13: ['modifier', 'cause', 'contrast'], 14: ['parallel', 'contrast', 'clause'],
    15: ['punctuation', 'academic', 'qualify'], 16: ['colon', 'synthesis', 'qualify']
  };

  function lessonForTask(task, step) {
    var sk = String(task.skillCode || '').toLowerCase();
    var word = String(task.targetWord || '').toLowerCase();
    var assembly = /^clause_s(\d+)_cl\d+_([1-3])$/.exec(sk);
    // Some short secondary checks use a different code from their
    // longer partner. Follow what each prompt actually asks the reader to do.
    if (step === 11 && /^(?:main_ramp|main_heat)$/.test(sk)) return 'mainIdea';
    if (step === 11 && sk === 'pu_clause_boundary') return 'commas';
    if (step === 12 && /^(?:detail_bike|detail_bus)$/.test(sk)) return 'evidence';
    if (step === 13 && /^(?:infer_studio|infer_field)$/.test(sk)) return 'inference';
    if (step === 13 && sk === 'build_reason') return 'cause';
    if (step === 14 && sk === 'build_despite') return 'contrast';
    if (step === 16 && sk === 'build_list') return 'colon';
    if (step === 16 && /^(?:cross_train|cross_seeds)$/.test(sk)) return 'synthesis';
    if (assembly && CLAUSE_COACHING[assembly[1]]) return CLAUSE_COACHING[assembly[1]][Number(assembly[2]) - 1];
    var rule = String(task.ruleTitle || (task.microLesson && task.microLesson.ruleTitle) || '').toLowerCase();
    if (/syntax_|grammar_/.test(sk)) {
      if (/elliptical/.test(sk)) return /superlative/.test(rule) ? 'degrees' : 'comparison';
      if (/register_tone/.test(sk)) return /hedging|calibrated/.test(rule) ? 'qualify' : 'register';
      if (/coherence/.test(sk)) return 'cohesion';
      if (/correlative|parallel/.test(rule) || /_parallel$/.test(sk)) return 'parallel';
      if (/modifier/.test(sk)) return 'modifier';
      if (/passive|active voice/.test(rule)) return 'voice';
      if (/colon/.test(rule) && !/semicolon/.test(rule)) return 'colon';
      if (/punct_voice/.test(sk)) return /transition/.test(rule) ? 'cohesion' : 'punctuation';
      if (/combining/.test(sk)) return /wordy|redundan|compression|concise|throat-clearing/.test(rule) ? 'concise' : 'combine';
      if (/rhetorical_editing/.test(sk)) return /hedg|qualif|claim/.test(rule) ? 'qualify' : 'cohesion';
      if (/participle/.test(rule) && /tense|irreg_questions/.test(sk)) return 'participle';
      if (/_sva$|irreg_questions/.test(sk)) return 'agreement';
      if (/_tense$/.test(sk)) return 'tense';
      if (/_pos$/.test(sk)) return 'parts';
      if (/pronoun_case/.test(sk) || /object pronoun/.test(rule)) return 'caseForm';
      if (/possessive|its vs/.test(rule)) return 'possession';
      if (/apostrophe_hyphen/.test(sk)) return 'hyphen';
      if (/_pronouns$/.test(sk)) return 'pronoun';
      if (/colon_dash/.test(sk) && !/colon/.test(rule)) return 'dash';
      if (/_commas$/.test(sk) || /appositive/.test(rule)) return 'commas';
      if (/participial/.test(sk)) return 'modifier';
      if (/semicolon|conjunctive-adverb/.test(rule)) return 'punctuation';
      if (/run-on|splice|coordinating conjunction/.test(rule) || /compound_complex/.test(sk)) return 'joining';
      if (/contrast|although|whereas/.test(rule)) return 'contrast';
      if (/_bbs$/.test(sk) || /cause|effect/.test(rule)) return 'cause';
    }
    if (/sva_|agreement/.test(sk)) return 'agreement';
    if (/modifier/.test(sk)) return 'modifier';
    if (/parallel/.test(sk)) return 'parallel';
    if (/semicolon/.test(sk)) return 'punctuation';
    if (/colon_/.test(sk)) return 'colon';
    if (/transition_contrast|concession|reading_contrast/.test(sk)) return 'contrast';
    if (/concise/.test(sk)) return 'concise';
    if (/hedging|qualified/.test(sk)) return 'qualify';
    if (/clause|syntax|grammar|reading_boundary/.test(sk)) return 'clause';
    if (/cause|subordinate/.test(sk)) return 'cause';
    if (/vocab_context|vocab_interpret/.test(sk) || word === 'interpret') {
      return word === 'interpret' || /vocab_interpret/.test(sk) ? 'interpret' : (step < 9 ? 'vocabulary' : 'academic');
    }
    if (task.strand === 'comprehension') {
      if (/craft|purpose/.test(sk)) return 'craft';
      if (/synthesis|cross_text|compare/.test(sk)) return 'synthesis';
      if (/inference/.test(sk)) return 'inference';
      if (/main_idea|summary/.test(sk)) return 'mainIdea';
      if (/sequence/.test(sk)) return 'sequence';
      if (/cloze/.test(sk)) return step < 9 ? 'vocabulary' : 'academic';
      return /detail/.test(sk) || step < 6 ? 'detail' : 'evidence';
    }
    if (task.strand === 'fluency') {
      if (/heart_fluency/.test(sk) && step < 9) return 'heart';
      if (/blend_minimal_pair/.test(sk)) return 'blend';
      if (/heart_fluency/.test(sk)) return 'academic';
      return 'phrase';
    }
    if (/root|greek/.test(sk)) return 'roots';
    if (/suffix|plural_es/.test(sk)) return 'suffix';
    if (/prefix|morpheme|morph_meaning|affix|assimilated/.test(sk)) return 'affixes';
    if (task.strand === 'vocabulary') return step < 9 ? 'vocabulary' : 'academic';
    if (/syllable|vccv|schwa|c_le|split_|^morph_/.test(sk) || task.itemType === 'syllable_tap_split') return step < 3 ? 'beats' : 'syllable';
    if (/rhyme/.test(sk) || task.soundTask === 'rhyme' || /^pic_match_(a_hat|u_rug|a_fan)$/.test(sk)) return 'rhyme';
    if (/pic_match/.test(sk) && step === 2) return 'short';
    if (/initial_sound|letter_sound|sort_initial|pic_match/.test(sk)) return 'firstSound';
    if (/vowel|short|cvc/.test(sk) && step < 4) return 'short';
    if (step < 3 && sk) return 'soundMap';
    if (/floss|double/.test(sk)) return 'doubled';
    if (/digraph|sort_sh/.test(sk) && step !== 5) return 'digraph';
    if (/soft_|hard_cg/.test(sk)) return 'soft';
    if (/r_ctrl|r_control/.test(sk) || ((step === 7 || step === 8) && /[aeiou]r/.test(word))) return 'rVowel';
    if (/aw_au/.test(sk) || (step === 8 && /aw|au|ough|ow|youth/.test(word))) return 'flexible';
    if (/diphthong|oi_oy/.test(sk) || (step === 8 && /oi|oy|ou|ow/.test(word))) return 'glide';
    if (/tch|dge/.test(sk) || (step === 8 && /tch|dge/.test(word))) return 'ending';
    if (/silent_kn|kn_wr/.test(sk) || (step === 8 && /^(kn|wr)/.test(word))) return 'silent';
    if (step === 8 && sk && /ai|ay|ee|oa/.test(word)) return 'vowelTeam';
    return [null, 'rhyme', 'soundMap', 'short', 'digraph', 'blend', 'silentE', 'vowelTeam', 'complex',
      'syllable', 'affixes', 'affixes', 'agreement', 'roots', 'academic', 'punctuation', 'synthesis'][step];
  }

  var STUDIOS = {
    sounds: ['packets-make.html#teach=1', 'Sound practice'],
    chain: ['packets-chain-teach.html', 'Word chaining'],
    spelling: ['packets-spelling-teach.html', 'Spelling'],
    morphology: ['packets-morphology-teach.html', 'Word parts'],
    vocab: ['packets-vocab-teach.html', 'Vocabulary'],
    sentence: ['packets-sentence-teach.html', 'Sentence practice'],
    fluency: ['packets-fluency-teach.html', 'Fluent reading'],
    comprehension: ['packets-comprehension.html', 'Comprehension']
  };

  function buildDiLink(studio, words) {
    var base = STUDIOS[studio][0];
    if (words.length && /^(chain|spelling|morphology|vocab)$/.test(studio)) {
      return base + '#words=' + encodeURIComponent(words.slice(0, 8).join(','));
    }
    return base;
  }

  // ==================== PROFILE PROGRESSION & SELECTION ====================

  var SECONDARY_KEYS = ['word_study', 'grammar', 'comprehension'];
  var TRACK_START = { bridge: 11, builder: 13, advanced: 15 };

  var DECISION_REASONS = {
    sample: 'Independent sample on a new task',
    classwork: 'Recent classwork',
    supported: 'Supported sample or access need',
    reteach: 'Reteach an earlier pattern',
    stretch: 'More challenge on familiar skills'
  };

  function setSecondaryStart(profile, key, level, reason, now) {
    var row = profile && profile.secondaryHandoff && profile.secondaryHandoff.strands[key];
    if (!row || SECONDARY_KEYS.indexOf(key) < 0 || (level && !own(TRACK_START, level)) ||
        (reason && !own(DECISION_REASONS, reason))) return false;
    row.override = level || '';
    row.decision = reason || '';
    row.decidedAt = level && reason ? isoNow(now) : '';
    profile.updatedAt = isoNow(now);
    return !!row.decidedAt;
  }

  function secondaryHandoff(bank, track, previous, incoming) {
    if (!bank || !own(TRACK_START, track)) return null;
    var out = { track: track, info: bank.SECONDARY_TRACKS[track], unlockedAt: isoNow(), strands: {} };
    SECONDARY_KEYS.forEach(function (key) {
      var old = previous && previous.strands && previous.strands[key];
      var fresh = incoming && incoming[key];
      var source = fresh && (!old || Number(fresh.time || 0) >= Number(old.time || 0)) ? fresh : old;
      if (!source || !own(TRACK_START, source.track) || !Number.isInteger(source.total) ||
          source.total < 1 || source.total > 999 || !Number.isInteger(source.correct) ||
          source.correct < 0 || source.correct > source.total) return;
      out.strands[key] = {
        strand: key, track: source.track, provisional: true,
        legacy: source.legacy !== false, complete: source.complete === true,
        reason: responseText(source.reason) || 'Confirm with a teacher',
        form: /^[AB]$/.test(source.form) ? source.form : '',
        decision: old && own(DECISION_REASONS, old.decision) ? old.decision : '',
        decidedAt: old && typeof old.decidedAt === 'string' ? responseText(old.decidedAt) : '',
        date: /^\d{4}-\d{2}-\d{2}$/.test(source.date) ? source.date : '',
        time: Number.isFinite(source.time) ? source.time : 0,
        total: source.total, correct: source.correct,
        supported: Number.isInteger(source.supported) && source.supported >= 0 && source.supported <= source.total ? source.supported : null,
        override: old && own(TRACK_START, old.override) ? old.override : '',
      };
    });
    return out;
  }

  function secondarySkill(item) {
    if (item.strand === 'comprehension') return 'comprehension';
    if (/clause|sva_|subordinate|concession|semicolon|colon_|grammar|syntax|parallelism|modifier_clarity/.test(item.skillCode)) return 'grammar';
    if (item.strand === 'structural' || /prefix|suffix|root|greek|morpheme/.test(item.skillCode)) return 'word_study';
    return '';
  }

  // Keep the main map position. Use a matched example from either of the
  // two steps in a track, preferring new work before an assisted retry.
  function selectSecondaryItem(profile, key, extraItems) {
    var handoff = profile && profile.secondaryHandoff;
    var row = handoff && handoff.strands && handoff.strands[key];
    if (!row || SECONDARY_KEYS.indexOf(key) < 0) return null;
    if (!row.override || !own(DECISION_REASONS, row.decision)) return null;
    var start = TRACK_START[row.override];
    if (!start) return null;
    var bank = getBank();
    var best = null;
    var bestScore = Infinity;
    for (var step = start; step <= start + 1; step++) {
      var m = profile.milestones[step];
      if (!m) continue;
      var pool = buildCombinedStepItems(bank, step, extraItems);
      pool.forEach(function (item) {
        if (secondarySkill(item) !== key || profile.needsTeacherQueue.some(function (a) {
          return !a.resolved && a.id === 'step' + item.step + ':' + item.skillCode;
        })) return;
        var seen = profile.attemptHistory.filter(function (h) { return h.step === item.step && h.itemId === item.id; }).length;
        var score = (m.independentIds.indexOf(item.id) >= 0 ? 1000 : 0) + seen;
        if (score < bestScore) { best = item; bestScore = score; }
      });
    }
    return best ? Object.assign({}, best, { _secondarySkill: key }) : null;
  }

  function applyPlacement(profile, placementResult) {
    var bank = getBank();
    if (!profile || !placementResult) return profile;
    var step = clampStep(placementResult.recommendedStep || 1, bank);
    profile.placement = placementResult;
    delete profile.placementProgress;
    if (placementResult.sourceKind === 'hs_reading_placement') {
      // Import is informational. Only an explicit choice can start a strand.
      if (placementResult.secondaryStrands) profile.secondaryHandoff = secondaryHandoff(bank,
        placementResult.secondaryTrack, profile.secondaryHandoff, placementResult.secondaryStrands);
      profile.updatedAt = isoNow();
      return profile;
    }
    profile.currentStep = step;
    for (var s = 1; s <= step; s += 1) {
      if (profile.milestones[s]) {
        profile.milestones[s].unlocked = true;
      }
    }
    if (placementResult.secondaryReady && placementResult.secondaryTrack && bank) {
      profile.secondaryHandoff = secondaryHandoff(bank, placementResult.secondaryTrack, profile.secondaryHandoff, placementResult.secondaryStrands);
    }
    profile.updatedAt = isoNow();
    return profile;
  }

  var FALLBACK_STEP_STRANDS = {
    1: ['phonological', 'phonics', 'fluency', 'vocabulary'],
    2: ['phonological', 'phonics', 'fluency', 'vocabulary'],
    3: ['phonics', 'fluency', 'vocabulary', 'comprehension'],
    4: ['phonics', 'fluency', 'vocabulary', 'comprehension'],
    5: ['phonics', 'fluency', 'vocabulary', 'comprehension'],
    6: ['phonics', 'fluency', 'vocabulary', 'comprehension'],
    7: ['phonics', 'fluency', 'vocabulary', 'comprehension'],
    8: ['phonics', 'fluency', 'vocabulary', 'comprehension'],
    9: ['structural', 'fluency', 'vocabulary', 'comprehension'],
    10: ['structural', 'fluency', 'vocabulary', 'comprehension'],
    11: ['structural', 'fluency', 'vocabulary', 'comprehension'],
    12: ['structural', 'fluency', 'vocabulary', 'comprehension'],
    13: ['structural', 'fluency', 'vocabulary', 'comprehension'],
    14: ['structural', 'fluency', 'vocabulary', 'comprehension'],
    15: ['structural', 'fluency', 'vocabulary', 'comprehension'],
    16: ['structural', 'fluency', 'vocabulary', 'comprehension'],
  };

  function stepRuleOf(bank, step) {
    if (bank && typeof bank.stepRule === 'function') return bank.stepRule(step);
    var s = clampStep(step || 1, bank);
    var strands = FALLBACK_STEP_STRANDS[s] || FALLBACK_STEP_STRANDS[3];
    var ms = bank && typeof bank.getMilestone === 'function' ? bank.getMilestone(s) : null;
    var target = (ms && Number(ms.independentTarget)) || 8;
    return { strands: strands, perStrand: STRAND_UNIT_TARGET, target: target, version: 'school-2' };
  }

  function coverageFor(profile, step) {
    var rule = stepRuleOf(getBank(), step);
    var counts = {}, ids = Object.create(null), story = false, listened = false;
    var forms = Object.create(null), seen = Object.create(null);
    rule.strands.forEach(function (st) { counts[st] = 0; });
    // Reconstruct independent work from dated first responses. Neither a
    // badge nor the last answer to an incomplete story can finish a step.
    (profile.attemptHistory || []).forEach(function (h) {
      if (!h || h.step !== step || h.rule !== rule.version || !h.timestamp || !Number.isFinite(Date.parse(h.timestamp))) return;
      if (h.listenRequested || h.storyReadAloud) listened = true;
      var independent = !h.practice && h.firstTry === true && h.correct === true && h.newItem === true &&
        !Number(h.helpLevel) && (!h.helpMode || h.helpMode === 'standard') && h.stepsSeen === 1;
      if (h.storyForm) {
        if (h.outcome !== 'story_check' || !h.storyTitle || !Number.isInteger(h.storyIndex)) return;
        var name = h.storyForm + '/' + h.storyTitle;
        var previous = forms[name];
        if (h.storyIndex === 0) {
          if (!previous) forms[name] = { open: independent && !h.storyReadAloud };
          else previous.open = false;
        } else if (previous && previous.open && h.storyIndex === 1) {
          previous.open = false;
          if (independent && h.storyPassed && !h.storyReadAloud) story = true;
        }
        return;
      }
      if (!h.itemId) return;
      var key = h.signature && h.skillCode + '/' + h.signature;
      var repeat = ids[h.itemId] || (key && seen[key]);
      ids[h.itemId] = true;
      if (key) seen[key] = true;
      if (!repeat && independent && h.outcome === 'mastered' && own(counts, h.strand) && h.attempts === 1) {
        counts[h.strand]++;
      }
    });
    var covered = rule.strands.every(function (st) { return counts[st] >= rule.perStrand; });
    var needsSupport = (profile.needsTeacherQueue || []).some(function (a) { return a.step === step; });
    return { step: step, counts: counts, story: story, listened: listened, pendingLesson: needsSupport,
      complete: covered && story && !needsSupport, rule: rule.version };
  }

  function schoolSummary(profile) {
    if (!profile || !profile.schoolMode) return [];
    return Object.keys(profile.milestones).map(function (s) {
      return coverageFor(profile, Number(s));
    }).filter(function (r) {
      return r.story || r.pendingLesson || Object.keys(r.counts).some(function (k) { return r.counts[k] > 0; });
    });
  }

  var STRAND_UNIT_TARGET = 2;
  var RETENTION_DAYS = [7, 14, 30];

  function getStepStrandChecklist(profile, step) {
    var bank = getBank();
    var s = clampStep(step || (profile && profile.currentStep) || 1, bank);
    var req = stepRuleOf(bank, s).strands;
    var map = profile && profile.schoolMode ? coverageFor(profile, s).counts :
      (profile && profile.strandStepMastery && profile.strandStepMastery[s]) || {};
    var labelMap = {};
    if (bank && Array.isArray(bank.STRANDS)) {
      bank.STRANDS.forEach(function (st) { labelMap[st.id] = st.label; });
    }
    return req.map(function (stId) {
      var count = Number(map[stId] || 0);
      return {
        strand: stId,
        label: labelMap[stId] || stId,
        completed: count,
        target: STRAND_UNIT_TARGET,
        done: count >= STRAND_UNIT_TARGET,
      };
    });
  }

  // True 5-Unit Mastery Model per Step: 4 required strand units + Unit 5 (Connected Story Check Capstone)
  function getStepUnits(profile, step) {
    var bank = getBank();
    var s = clampStep(step || (profile && profile.currentStep) || 1, bank);
    var strandUnits = getStepStrandChecklist(profile, s);
    var capDone = profile && profile.schoolMode ? coverageFor(profile, s).story :
      Boolean(profile && Array.isArray(profile.capstoneCompletedSteps) && profile.capstoneCompletedSteps.indexOf(s) >= 0);
    var units = strandUnits.concat([{
      strand: 'capstone',
      label: 'Connected Story Check',
      completed: capDone ? 1 : 0,
      target: 1,
      done: capDone,
    }]);
    var unitsDone = units.filter(function (u) { return u.done; }).length;
    return {
      step: s,
      units: units,
      unitsDone: unitsDone,
      totalUnits: units.length,
      allUnitsComplete: unitsDone >= units.length,
    };
  }

  // Keep drafts separate from the work a learner deliberately submits.
  // In particular, no heuristic or self-check box awards a scored first try.
  function writingRow(input, draft) {
    if (!input || !Number.isInteger(input.step) || input.step < 1 || input.step > 16 ||
        typeof input.text !== 'string' || input.text.length > 400 || (!draft && !input.text.trim())) return null;
    var id = input.id || input.itemId;
    if (typeof id !== 'string' || !id.trim() || id.length > 100) return null;
    var checks = input.checks || {};
    var row = {
      id: id, step: input.step, passageTitle: String(input.passageTitle || 'Evidence write').slice(0, 100),
      prompt: String(input.prompt || 'Make a claim. Cite a detail. Explain how it supports the claim.').slice(0, 220),
      passageText: String(input.passageText || '').slice(0, 2400),
      text: input.text, checks: { claim: checks.claim === true, evidence: checks.evidence === true, reasoning: checks.reasoning === true },
      selfChecked: input.selfChecked === true,
      support: ['independent', 'read_aloud', 'help', 'dictated'].indexOf(input.support) >= 0 ? input.support : 'unspecified'
    };
    if (typeof input.recordedAt === 'string') row.recordedAt = input.recordedAt.slice(0, 40);
    if (!draft && Number.isSafeInteger(input.seq) && input.seq > 0) row.seq = input.seq;
    if (!draft && Number.isFinite(input.activeSecondsAt) && input.activeSecondsAt >= 0) row.activeSecondsAt = input.activeSecondsAt;
    return row;
  }

  function saveWritingDraft(profile, input) {
    var row = writingRow(input, true);
    if (!profile || !row) return false;
    profile.writingDrafts = profile.writingDrafts.filter(function (r) { return r.id !== row.id; });
    if (row.text.length) {
      row.recordedAt = isoNow(input.now);
      profile.writingDrafts.push(row);
    }
    profile.updatedAt = isoNow(input.now);
    return true;
  }

  function recordEvidenceWrite(profile, input) {
    var row = writingRow(input, false);
    if (!profile || !row) return null;
    var previous = profile.cerWrites.slice().reverse().find(function (r) { return r.id === row.id; });
    profile.writingDrafts = profile.writingDrafts.filter(function (r) { return r.id !== row.id; });
    if (previous && previous.text === row.text && previous.support === row.support &&
        previous.selfChecked === row.selfChecked && previous.prompt === row.prompt &&
        JSON.stringify(previous.checks) === JSON.stringify(row.checks)) return previous;
    // Preserve the version attached to any receipt or in-flight delivery.
    row.recordedAt = isoNow(input.now);
    row.activeSecondsAt = profile.activeSeconds;
    row.seq = ++profile.returnSequence;
    profile.cerWrites.push(row);
    profile.updatedAt = row.recordedAt;
    return row;
  }

  function writtenItem(row) {
    var flags = {};
    if (row.selfChecked) {
      ['claim', 'evidence', 'reasoning'].forEach(function (key) {
        flags['cer_' + key] = row.checks[key] ? 1 : 0;
      });
    }
    return {
      itemId: 'cer_' + row.step + '_' + row.seq, activity: 'pathway_cer_write',
      word: row.passageTitle, target: 'step_' + row.step + ':cer_write', prompt: row.prompt,
      response: row.text, responses: [row.text], recordedAt: row.recordedAt || '',
      writing_support: row.support, supports: flags, sound: 'cer_write',
      correct: false, firstTry: false, practice: true, scored: false, done: true, attempts: 1,
      help_mode: 'standard', help_level: 0, steps_seen: 1, missed_sound: '', teach_kind: '', taught_from: 'comprehension'
    };
  }

  function recordOralReadingCheck(profile, entry) {
    if (!profile || !entry || !oral) return null;
    var rec = entry.ticket ? oral.finish(profile, entry)
      : oral.external(profile, entry, Number(entry.step || profile.currentStep));
    if (!rec) return null;
    // The hub can run in a different time zone from the classroom.
    rec.recordedAt = new Date(entry.now instanceof Date || Number.isFinite(entry.now) ? entry.now : Date.now()).toISOString();
    rec.activeSecondsAt = profile.activeSeconds;
    rec.seq = ++profile.returnSequence;
    profile.oralChecks.push(rec);
    profile.updatedAt = isoNow(entry.now);
    return rec;
  }

  function nextPracticeDay(ts) {
    var next = new Date(ts);
    next.setHours(24, 0, 0, 0);
    return next.getTime();
  }

  function scheduleRetention(profile, item, cleanPass, now) {
    if (!profile || !item) return null;
    if (!profile.skillRetention || typeof profile.skillRetention !== 'object') profile.skillRetention = {};
    var key = 'step' + item.step + ':' + item.skillCode;
    var ts = (now instanceof Date ? now.getTime() : (typeof now === 'number' ? now : Date.now()));
    var cur = profile.skillRetention[key];
    // Today's extra examples cannot finish or postpone tomorrow's check.
    if (!Number.isFinite(ts)) return null;
    if (cur && (cur.needsRepair || Number.isFinite(cur.teacherCheckAt)) && Number(cur.nextReviewAt) > ts) return cur;
    // Even a correct repeat or a different skill is useful practice only.
    // Do not clear a teacher concern or increase the spacing interval with it.
    if (cur && Number(cur.nextReviewAt) <= ts && ((cur.strand && cur.strand !== item.strand) ||
        cur.skillCode !== item.skillCode || cur.itemId === item.id || previousExample(profile, item))) return cur;
    completeTeacherCheck(profile, cur, ts, cleanPass, item);
    if (cleanPass) {
      // More examples on the same day are practice, not a spaced review.
      if (cur && Number(cur.nextReviewAt) > ts) return cur;
      var stage = cur && !cur.needsRepair ? Math.min(RETENTION_DAYS.length - 1, Number(cur.stage || 0) + 1) : 0;
      var days = RETENTION_DAYS[stage] || 7;
      profile.skillRetention[key] = {
        key: key,
        itemId: item.id,
        step: item.step,
        strand: item.strand,
        skillCode: item.skillCode,
        stage: stage,
        nextReviewAt: ts + days * 86400000,
        lastReviewedAt: ts,
      };
    } else {
      // A first encounter can require support too. Revisit that skill on
      // the next local day, preferring a different example when available.
      profile.skillRetention[key] = {
        key: key, itemId: item.id, step: item.step, strand: item.strand,
        skillCode: item.skillCode, stage: 0, needsRepair: true,
        nextReviewAt: nextPracticeDay(ts), lastReviewedAt: ts
      };
    }
    return profile.skillRetention[key] || null;
  }

  function getDueReviews(profile, now) {
    if (!profile || !profile.skillRetention || typeof profile.skillRetention !== 'object') return [];
    var ts = (now instanceof Date ? now.getTime() : (typeof now === 'number' ? now : Date.now()));
    var out = [];
    Object.keys(profile.skillRetention).forEach(function (k) {
      var rec = profile.skillRetention[k];
      if (rec && Number(rec.nextReviewAt) > 0 && Number(rec.nextReviewAt) <= ts) {
        out.push(rec);
      }
    });
    out.sort(function (a, b) {
      return Number(Number.isFinite(b.teacherCheckAt)) - Number(Number.isFinite(a.teacherCheckAt)) ||
        Number(!!b.needsRepair) - Number(!!a.needsRepair) || Number(a.nextReviewAt) - Number(b.nextReviewAt);
    });
    return out;
  }

  // Use the learner's history, including work already returned or restored
  // from a backpack. A fresh example of the same skill is still new evidence.
  function practicedToday(profile, step, now) {
    var seen = Object.create(null);
    var day = todayKey(now);
    (profile.attemptHistory || []).forEach(function (h, index) {
      if (h && h.step === step && h.itemId && !h.storyForm && String(h.timestamp).slice(0, 10) === day) {
        seen[h.itemId] = index + 1;
      }
    });
    return seen;
  }

  function exampleSignature(it) {
    if (!it || !it.prompt) return '';
    var stimulus = responseText(it.stimulus) || responseText(it.phonemeKey) ||
      responseText(it.targetWord) || responseText(it.passage && it.passage.title);
    return (responseText(it.prompt) + '|' + stimulus).toLowerCase();
  }

  function previousExample(profile, item) {
    return !!(profile && item && (profile.attemptHistory || []).some(function (h) {
      return h.step === item.step && !h.storyForm && (h.itemId === item.id ||
        (h.skillCode === item.skillCode && h.signature && h.signature === exampleSignature(item)));
    }));
  }

  function isPracticeRepeat(profile, item, now) {
    return !!(profile && item && item.id && (practicedToday(profile, item.step, now)[item.id] ||
      (profile.schoolMode && previousExample(profile, item))));
  }

  function recordOutcome(profile, item, submission, options) {
    if (!profile || !item || !submission || !submission.outcome) return { advanced: false, unlockedSecondary: false };
    var opts = options || {};
    var step = item.step;
    var mState = profile.milestones[step];
    var stState = profile.strands[item.strand];
    var key = 'step' + step + ':' + item.skillCode;
    var newItem = !previousExample(profile, item);
    var practice = isPracticeRepeat(profile, item, opts.now) || (!newItem && Boolean(profile.schoolMode || item._isSpacedReview));
    var independent = !practice && submission.firstTry !== false && submission.outcome === 'mastered' && !(Number(submission.helpLevel) > 0)
      && (!submission.helpMode || submission.helpMode === 'standard') && !(Number(submission.stepsSeen) > 1)
      && !(Number(submission.attempts) > 1) && submission.correct !== false;

    if (mState && !practice) {
      mState.unlocked = true;
      mState.attempted += 1;
      if (independent) mState.firstTryRight += 1;
      else if (submission.outcome === 'completed_guided') mState.guidedRight += 1;
      else if (submission.outcome === 'completed_after_lesson') mState.lessonRight += 1;
    }
    if (stState && !practice) {
      stState.attempted += 1;
      if (independent) stState.mastered += 1;
      else if (submission.outcome === 'completed_guided') stState.guided += 1;
      else if (submission.outcome === 'completed_after_lesson') stState.microLesson += 1;
    }

    var completed = submission.correct !== false && (submission.outcome === 'mastered'
      || submission.outcome === 'completed_guided'
      || submission.outcome === 'completed_after_lesson');

    // Track optional fluency automaticity pace (never penalizes accuracy!)
    var withinFluencyTarget;
    if (independent && item.strand === 'fluency' && item.fluencyTargetMs > 0 && !profile.untimedMode) {
      var elapsed = Number(opts.responseMs || submission.responseMs || 0);
      if (elapsed > 0 && Number.isFinite(elapsed)) withinFluencyTarget = elapsed <= item.fluencyTargetMs;
      if (withinFluencyTarget) {
        profile.fluencyFastCount = Number(profile.fluencyFastCount || 0) + 1;
      }
    }

    // Keep assisted completions visible while counting distinct independent examples for progression.
    if (completed) {
      if (profile.completedItemIds.indexOf(item.id) < 0) profile.completedItemIds.push(item.id);
      if (mState && mState.completedIds.indexOf(item.id) < 0) mState.completedIds.push(item.id);
      profile.skillCycles[key] = 0;
      if (independent) creditIndependent(profile, step, item.id, item.strand);
    } else {
      profile.skillCycles[key] = Number(submission.microLessonCycles || ((profile.skillCycles[key] || 0) + 1));
    }
    // A correct retry neither resets a successful review nor clears the need
    // for a fresh check tomorrow. A continued difficulty still gets support.
    if (!practice || !completed) scheduleRetention(profile, item, independent, opts.now);

    // Detect L1 phonological transfer when multilingual learner misses a sound/phonics item
    var l1Info = !completed ? evaluateL1Transfer(profile.homeLanguage, item, opts.l1Module) : null;
    if (l1Info) {
      if (!Array.isArray(profile.l1TransferFlags)) profile.l1TransferFlags = [];
      if (!profile.l1TransferFlags.some(function (f) { return f.patternId === l1Info.patternId && f.step === step; })) {
        profile.l1TransferFlags.push({
          step: step,
          skillCode: item.skillCode,
          languageCode: l1Info.languageCode,
          languageName: l1Info.languageName,
          patternId: l1Info.patternId,
          patternLabel: l1Info.patternLabel,
          examplePair: l1Info.examplePair,
          note: l1Info.note,
        });
      }
    }

    if (submission.outcome === 'needs_teacher_pivot' && submission.teacherAlert) {
      if (l1Info) {
        submission.teacherAlert.l1TransferNote = l1Info.languageName + ' · ' + l1Info.examplePair + '. Listen to both sounds with the reader before choosing a support.';
        submission.teacherAlert.l1Language = l1Info.languageCode;
      }
      var existing = null;
      for (var i = 0; i < profile.needsTeacherQueue.length; i += 1) {
        if (profile.needsTeacherQueue[i].id === submission.teacherAlert.id) {
          existing = profile.needsTeacherQueue[i];
          break;
        }
      }
      if (existing) {
        var priorWords = Array.isArray(existing.missedWords) ? existing.missedWords : [];
        Object.assign(existing, submission.teacherAlert, { missedWords: priorWords });
        if (item.targetWord && existing.missedWords.indexOf(item.targetWord) < 0) {
          existing.missedWords.push(item.targetWord);
        }
      } else {
        profile.needsTeacherQueue.push(submission.teacherAlert);
      }
    }

    profile.attemptHistory.push({
      seq: ++profile.returnSequence,
      activeSecondsAt: profile.activeSeconds,
      itemId: item.id,
      rule: profile.schoolMode ? stepRuleOf(getBank(), step).version : 'practice-2',
      newItem: newItem, signature: exampleSignature(item), reviewKey: item._reviewKey || '', prompt: responseText(item.prompt), stimulus: responseText(item.stimulus),
      lessonId: lessonForTask(item, item.step),
      withinFluencyTarget: withinFluencyTarget,
      listenRequested: submission.listenRequested === true,
      markedParagraph: submission.markedParagraph || 0,
      step: item.step,
      strand: item.strand,
      skillCode: item.skillCode,
      targetWord: item.targetWord || (item.passage && item.passage.title) || item.id,
      outcome: submission.outcome,
      practice: practice,
      correct: completed,
      firstTry: independent,
      helpMode: submission.helpMode || 'standard',
      helpLevel: Number(submission.helpLevel || 0),
      stepsSeen: Number(submission.stepsSeen || 1),
      attempts: Number(submission.attempts || submission.stepsSeen || 1),
      responses: Array.isArray(submission.responses) ? submission.responses.slice(0, 3).map(responseText) : [],
      responsePhases: Array.isArray(submission.responsePhases) ? submission.responsePhases.slice(0, 3) : [],
      teachKind: submission.outcome === 'needs_teacher_pivot' ? 'needs_teacher' : '',
      l1TransferNote: l1Info ? (l1Info.languageName + ': ' + l1Info.patternLabel + ' (' + l1Info.examplePair + ')') : '',
      timestamp: isoNow(opts.now),
    });

    profile.updatedAt = isoNow();
    var progress = evaluateStep(profile, step);
    progress.practice = practice;
    return progress;
  }

  function creditIndependent(profile, step, id, strand) {
    var m = profile.milestones[step];
    if (!m || !id || !own(profile.strands, strand) || m.independentIds.indexOf(id) >= 0) return;
    m.independentIds.push(id);
    var counts = profile.strandStepMastery[step] || (profile.strandStepMastery[step] = {});
    counts[strand] = Number(counts[strand] || 0) + 1;
  }

  function getStepGoal(profile, step) {
    // A stable sample size even when extra item pools are loaded mid-session.
    var units = getStepUnits(profile, step);
    if (profile.schoolMode || profile.strictUnitGates) return { count: units.unitsDone, target: units.totalUnits, label: 'units' };
    var m = profile.milestones[step];
    var target = stepRuleOf(getBank(), step).target;
    return { count: m ? m.independentIds.length : 0, target: target, label: 'independent answers' };
  }

  function evaluateStep(profile, step) {
    var bank = getBank();
    var mState = profile.milestones[step];
    var advanced = false;
    var unlockedSecondary = false;
    if (bank && mState && (profile.schoolMode ? !mState.schoolCompletedAt : !mState.mastered)) {
      var goal = getStepGoal(profile, step);
      var needsSupport = profile.needsTeacherQueue.some(function (a) { return a.step === step; });
      if (goal.target > 0 && goal.count >= goal.target && !needsSupport) {
        mState.mastered = true;
        if (profile.schoolMode) mState.schoolCompletedAt = isoNow();
        mState.badgeEarnedAt = mState.badgeEarnedAt || isoNow();
        if (step === bank.MILESTONES.length) {
          // Completed Step 10 -> unlock Secondary Reading Tracks AND Step 11 (Reading Bridge I)!
          var firstTryRate = mState.attempted ? (mState.firstTryRight / mState.attempted) : 0.7;
          var track = firstTryRate >= 0.85 ? 'advanced' : (firstTryRate >= 0.65 ? 'builder' : 'bridge');
          profile.secondaryHandoff = secondaryHandoff(bank, track, profile.secondaryHandoff);
          unlockedSecondary = true;
        }
        if (profile.milestones[step + 1]) {
          profile.milestones[step + 1].unlocked = true;
          if (profile.currentStep === step) {
            profile.currentStep = step + 1;
            advanced = true;
          }
        }
      }
    }

    profile.updatedAt = isoNow();
    return { advanced: advanced, unlockedSecondary: unlockedSecondary, currentStep: profile.currentStep };
  }

  // A teacher check is an observation, never a scored answer or a badge.
  // A follow-up becomes due on the next local school day the learner practices.
  var CHECK_OBSERVATIONS = ['independent', 'with_support', 'revisit', 'not_checked'];

  function recordTeacherCheck(profile, alertId, options) {
    var opts = options || {};
    if (!profile || CHECK_OBSERVATIONS.indexOf(opts.observation) < 0) return null;
    var alert = profile.needsTeacherQueue.find(function (a) { return a.id === alertId; });
    if (!alert || alertId !== 'step' + alert.step + ':' + alert.skillCode) return null;
    var ts = opts.now instanceof Date ? opts.now.getTime() : (typeof opts.now === 'number' ? opts.now : Date.now());
    if (!Number.isFinite(ts)) return null;
    var check = {
      key: alertId, step: alert.step, skillName: responseText(alert.skillName) || alert.skillCode,
      observation: opts.observation, taughtAt: ts, dueAt: nextPracticeDay(ts), followUp: 'pending'
    };
    if (!Array.isArray(profile.teacherChecks)) profile.teacherChecks = [];
    profile.teacherChecks.push(check);
    profile.teacherChecks = profile.teacherChecks.slice(-50);
    profile.skillRetention[alertId] = {
      key: alertId, itemId: alert.itemId || '', step: alert.step, skillCode: alert.skillCode,
      strand: alert.strand, stage: 0, needsRepair: true, teacherCheckAt: ts,
      nextReviewAt: check.dueAt
    };
    resolveTeacherAlert(profile, alertId);
    profile.updatedAt = isoNow(new Date(ts));
    return check;
  }

  function completeTeacherCheck(profile, rec, ts, cleanPass, item) {
    if (!rec || !Number.isFinite(rec.teacherCheckAt) || ts < rec.nextReviewAt) return;
    var check = (profile.teacherChecks || []).find(function (c) {
      return c.key === rec.key && c.taughtAt === rec.teacherCheckAt && c.followUp === 'pending';
    });
    if (check) {
      check.followUp = cleanPass ? 'independent' : 'needs_practice';
      check.checkedAt = ts;
      check.followUpItem = item.id;
      check.followUpPrompt = responseText(item.prompt);
      check.followUpStimulus = responseText(item.stimulus);
    }
    delete rec.teacherCheckAt;
  }

  function resolveTeacherAlert(profile, alertId) {
    if (!profile || !alertId) return false;
    var before = profile.needsTeacherQueue.length;
    profile.needsTeacherQueue = profile.needsTeacherQueue.filter(function (a) { return a.id !== alertId; });
    if (own(profile.skillCycles, alertId)) profile.skillCycles[alertId] = 0;
    profile.updatedAt = isoNow();
    return profile.needsTeacherQueue.length < before;
  }

  function todayKey(now) {
    return isoNow(now).slice(0, 10);
  }

  function dailyUsage(log) {
    var out = {};
    if (!log || typeof log !== 'object' || Array.isArray(log)) return out;
    Object.keys(log).forEach(function (key) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) return;
      var date = new Date(key + 'T12:00:00');
      if (!Number.isFinite(date.getTime()) || todayKey(date) !== key) return;
      var value = log[key];
      if (typeof value !== 'number' || !Number.isFinite(value) || value < 0 || value > 86400) return;
      out[key] = Math.floor(value);
    });
    return out;
  }

  function recordActiveSeconds(profile, deltaSec, now) {
    if (!profile) return 0;
    var add = Math.max(0, Math.min(300, Math.round(Number(deltaSec) || 0)));
    if (!add) return Number(profile.activeSeconds || 0);
    profile.activeSeconds = Math.max(0, Number(profile.activeSeconds) || 0) + add;
    profile.activeMinutes = Number((profile.activeSeconds / 60).toFixed(2));
    profile.weeklyLog = dailyUsage(profile.weeklyLog);
    var key = todayKey(now);
    profile.weeklyLog[key] = Math.min(86400, (profile.weeklyLog[key] || 0) + add);
    // Prune entries older than 30 days to keep backpacks tiny
    var keys = Object.keys(profile.weeklyLog).sort();
    if (keys.length > 30) {
      keys.slice(0, keys.length - 30).forEach(function (k) { delete profile.weeklyLog[k]; });
    }
    return profile.activeSeconds;
  }

  function getWeeklyUsage(profile, now) {
    var d = now instanceof Date ? new Date(now.getTime()) : Number.isFinite(now) ? new Date(now) : new Date();
    var goalMin = Math.max(15, Math.min(120, Number(profile && profile.weeklyGoalMin) || 45));
    var log = dailyUsage(profile && profile.weeklyLog);
    // Legacy backpacks can have only a lifetime total. Never assign that to this week.
    var known = Object.keys(log).length > 0 || !(profile && (Number(profile.activeSeconds) > 0 || Number(profile.activeMinutes) > 0));
    var sec7 = 0;
    d.setHours(12, 0, 0, 0);
    for (var i = 0; i < 7; i += 1) {
      sec7 += log[todayKey(d)] || 0;
      d.setDate(d.getDate() - 1); // Seven local calendar dates even across a clock change.
    }
    var pct = Math.min(100, Math.floor((sec7 * 100) / (goalMin * 60)));
    var met = known && sec7 >= goalMin * 60;
    return {
      known: known,
      weeklySeconds: known ? sec7 : null,
      weeklyMinutes: known ? Math.floor(sec7 / 60) : null,
      goalMin: goalMin,
      remainingMinutes: known ? Math.max(0, goalMin - Math.floor(sec7 / 60)) : null,
      pct: known ? pct : null,
      met: met,
      status: !known ? 'unknown' : met ? 'met' : (pct >= 50 ? 'on_track' : 'needs_minutes'),
    };
  }

  // Reconstruct an interrupted Story Check from the scored responses.
  // Only match a current, local question. Never restore prompts or keys from
  // an uploaded file, and never repeat a response in the next return.
  function openStoryCheck(profile, forms, now) {
    if (!profile || !Array.isArray(forms) || !forms.length) return null;
    var step = forms[0].step;
    var history = (profile.attemptHistory || []).filter(function (h) {
      return h && h.step === step && h.outcome === 'story_check' && h.storyForm;
    });
    var last = history[history.length - 1];
    var pos = last ? forms.findIndex(function (cap) {
      return cap.form === last.storyForm && cap.title === last.storyTitle;
    }) : -1;
    var answers = [];
    if (pos >= 0) {
      var old = forms[pos];
      var offset = last.storyIndex + 1;
      if (Number.isInteger(offset) && offset > 0 && offset < old.questions.length && history.length >= offset) {
        history.slice(-offset).forEach(function (h, i) {
          var q = old.questions[i];
          var evidence = q.kind === 'evidence_click';
          var list = evidence ? old.sentences : q.choices;
          var selected = h.responses && h.responses[0];
          if (h.storyForm !== old.form || h.storyTitle !== old.title || h.storyIndex !== i ||
              h.targetWord !== responseText(q.prompt) || list.indexOf(selected) < 0) return;
          answers.push({ prompt: q.prompt, response: selected, evidence: evidence,
            correct: selected === list[evidence ? q.evidenceIndex : q.answer], listenRequested: !!h.listenRequested });
        });
        if (answers.length !== offset) answers = [];
      }
    }
    var cap = forms[answers.length ? pos : (pos + 1) % forms.length];
    var day = todayKey(now);
    var practice = answers.length ? !!last.practice : history.some(function (h) {
      return h.storyTitle === cap.title && h.storyForm === cap.form && (profile.schoolMode || String(h.timestamp).slice(0, 10) === day);
    });
    return {
      capstone: cap, index: answers.length, right: answers.filter(function (a) { return a.correct; }).length,
      answers: answers, practice: practice, listenRequested: false, learner: profile.learnerCode,
      readAloud: !!(profile.schoolMode && step > 2 && (profile.storyAudio || []).indexOf(step + ':' + cap.form) >= 0),
      sequence: profile.returnSequence, complete: false
    };
  }

  function requestStoryAudio(profile, session, kind) {
    if (!session || session.complete || session.learner !== profile.learnerCode) return;
    session.listenRequested = true;
    var cap = session.capstone;
    // Steps 1 and 2 are listening tasks. Directions and spoken choices
    // remain available at every step without turning them into a clue.
    if (kind !== 'story' || !profile.schoolMode || cap.step <= 2) return;
    var id = cap.step + ':' + cap.form;
    session.readAloud = true;
    if (profile.storyAudio.indexOf(id) < 0) profile.storyAudio.push(id);
  }

  function submitStoryChoice(profile, session, question, index, now) {
    if (!profile || !session || session.complete || session.learner !== profile.learnerCode ||
        session.sequence !== profile.returnSequence || !Number.isInteger(index)) return null;
    var cap = session.capstone;
    if (!cap || !question || question !== cap.questions[session.index]) return null;
    var evidence = question.kind === 'evidence_click';
    var list = evidence ? cap.sentences : question.choices;
    if (!list || index < 0 || index >= list.length) return null;
    var correct = index === (evidence ? question.evidenceIndex : question.answer);
    var selected = list[index];
    var practice = !!(session.practice || session.readAloud);
    session.answers.push({ prompt: question.prompt, response: selected, evidence: evidence,
      correct: correct, listenRequested: !!session.listenRequested });
    profile.attemptHistory.push({
      seq: ++profile.returnSequence, step: cap.step, itemId: 'story_' + cap.step + '_' + cap.form + '_' + session.index,
      activeSecondsAt: profile.activeSeconds,
      rule: profile.schoolMode ? stepRuleOf(getBank(), cap.step).version : 'practice-2',
      newItem: !practice, storyForm: cap.form, storyTitle: cap.title, storyIndex: session.index,
      strand: 'comprehension', skillCode: evidence ? 'text_evidence' : 'story_check',
      targetWord: responseText(question.prompt), responses: [responseText(selected)], responsePhases: ['standard'],
      listenRequested: !!session.listenRequested, storyReadAloud: !!session.readAloud, practice: practice, outcome: 'story_check',
      correct: correct, firstTry: correct && !practice, helpLevel: 0, helpMode: 'standard',
      stepsSeen: 1, timestamp: isoNow(now)
    });
    session.sequence = profile.returnSequence;
    session.listenRequested = false;
    session.index++;
    if (correct) session.right++;
    session.complete = session.index === cap.questions.length;
    var last = profile.attemptHistory[profile.attemptHistory.length - 1];
    last.storyPassed = session.complete && !practice && session.right / session.index >= STEP_MASTERY_THRESHOLD;
    var passed = session.complete && !practice && recordCapstoneComplete(profile, cap.step, session.right, session.index);
    profile.updatedAt = isoNow(now);
    return { complete: session.complete, correct: correct, passed: !!passed, practice: practice };
  }

  function recordCapstoneComplete(profile, step, rightCount, totalCount, answers) {
    if (!profile) return false;
    var s = Number(step);
    var total = Number(totalCount);
    var right = Number(rightCount);
    if (!Number.isInteger(s) || !own(profile.milestones, s) || !Number.isInteger(total) || total < 1
        || !Number.isInteger(right) || right < 0 || right > total) return false;
    if (!Array.isArray(profile.capstoneCompletedSteps)) profile.capstoneCompletedSteps = [];
    var passed = right / total >= STEP_MASTERY_THRESHOLD;
    if (answers != null) {
      if (!Array.isArray(answers) || answers.length !== total || !answers.every(function (answer) {
        return answer && typeof answer.correct === 'boolean';
      }) || answers.filter(function (answer) { return answer.correct; }).length !== right) return false;
      answers.forEach(function (answer, index) {
        profile.attemptHistory.push({
          seq: ++profile.returnSequence, step: s, itemId: 'story_' + s + '_' + index,
          activeSecondsAt: profile.activeSeconds,
          strand: 'comprehension', skillCode: answer.evidence ? 'text_evidence' : 'story_check',
          targetWord: String(answer.prompt || 'Story Check').slice(0, 100),
          responses: answer.response ? [responseText(answer.response)] : [],
          responsePhases: answer.response ? ['standard'] : [],
          listenRequested: answer.listenRequested === true,
          outcome: 'story_check', correct: answer.correct, firstTry: answer.correct,
          helpLevel: 0, helpMode: 'standard', stepsSeen: 1, timestamp: isoNow(),
        });
      });
    }
    if (passed && profile.capstoneCompletedSteps.indexOf(s) < 0) {
      profile.capstoneCompletedSteps.push(s);
    }
    if (passed) evaluateStep(profile, s);
    profile.updatedAt = isoNow();
    return passed;
  }

  function buildCombinedStepItems(bank, step, extraItems) {
    var base = step <= 10
      ? bank.getItemsForStep(step)
      : (getPowerUp() ? getPowerUp().POWERUP_ITEMS.filter(function (it) { return it.step === step; }) : []);
    if (bank.getSchoolItems) base = base.concat(bank.getSchoolItems(step));
    if (!Array.isArray(extraItems) || !extraItems.length) return base;
    var extrasForStep = extraItems.filter(function (it) { return it && it.step === step; });
    if (!extrasForStep.length) return base;
    // Interleave: keep first anchor item first, then weave 1 tactile/generated item every 2 anchor items!
    var merged = [];
    var seen = Object.create(null);
    var pushUnique = function (it) {
      if (!it || !it.id || seen[it.id]) return;
      seen[it.id] = true;
      merged.push(it);
    };
    var ei = 0;
    for (var i = 0; i < base.length; i += 1) {
      pushUnique(base[i]);
      if (i % 2 === 0 && ei < extrasForStep.length) {
        pushUnique(extrasForStep[ei]);
        ei += 1;
      }
    }
    while (ei < extrasForStep.length) {
      pushUnique(extrasForStep[ei]);
      ei += 1;
    }
    return merged;
  }

  // Both delivery routes include the compact fluency and vocabulary sets
  // even when the optional generator pool has not loaded.
  function schoolPool(step, items) {
    var deep = root && root.AlloReadingPathwayDeepBanks;
    if (!deep && typeof require === 'function') {
      try { deep = require('./packets_pathway_deep_banks.js'); } catch (_) {}
    }
    if (!deep) return items;
    var seen = Object.create(null);
    var additions = (deep.getReadingPairs ? deep.getReadingPairs(step) : [])
      .concat(deep.FLUENCY_ITEMS || [], deep.VOCAB_ITEMS || []);
    var all = items.concat(additions);
    return all.concat(getBank().schoolAlternates(step, all)).filter(function (it) {
      if (!it || it.step !== step || seen[it.id]) return false;
      seen[it.id] = true;
      return true;
    });
  }

  function selectNextItem(profile, options) {
    var bank = getBank();
    if (!bank || !profile) return null;
    var opts = options || {};
    var step = clampStep(opts.step || profile.currentStep || 1, bank);
    var excludeId = opts.excludeItemId || '';
    var flaggedMap = {};
    (profile.needsTeacherQueue || []).forEach(function (a) { flaggedMap[a.id] = true; });
    var stepState = profile.milestones[step] || {};
    var doneSet = Object.create(null);
    (stepState.completedIds || []).forEach(function (id) { doneSet[id] = true; });
    var credited = Object.create(null);
    (stepState.independentIds || []).forEach(function (id) { credited[id] = true; });
    var seen = practicedToday(profile, step, opts.now);
    var stepItems = buildCombinedStepItems(bank, step, opts.extraItems);
    if (profile.schoolMode || profile.strictUnitGates) stepItems = schoolPool(step, stepItems);
    if (profile.schoolMode) (profile.attemptHistory || []).forEach(function (h) {
      if (h.step === step && !h.storyForm && h.itemId) doneSet[h.itemId] = true;
    });

    // Anti-frustration confidence pivot: pick an unflagged sibling strand item on this step first,
    // or a familiar confidence item from the previous step if needed.
    if (opts.confidencePivot) {
      var pivotCandidates = stepItems.filter(function (it) {
        return it.id !== excludeId && !flaggedMap['step' + it.step + ':' + it.skillCode] && it.strand !== opts.avoidStrand;
      });
      var uncompletedPivot = pivotCandidates.filter(function (it) { return !doneSet[it.id] && !seen[it.id]; });
      if (uncompletedPivot.length) return uncompletedPivot[0];
      if (pivotCandidates.length) return pivotCandidates[0];
      if (step > 1) {
        var prevItems = buildCombinedStepItems(bank, step - 1, opts.extraItems);
        var familiar = prevItems.find(function (it) {
          return it.id !== excludeId && !flaggedMap['step' + it.step + ':' + it.skillCode];
        });
        if (familiar) return familiar;
      }
    }

    var eligible = stepItems.filter(function (it) {
      return it.id !== excludeId && !seen[it.id] && !doneSet[it.id] && !flaggedMap['step' + it.step + ':' + it.skillCode] &&
        (!profile.schoolMode || !previousExample(profile, it));
    });
    // Honor a requested first task only within the normal pool of fresh
    // questions. The next turn returns to the usual review schedule.
    if (opts.firstTask) {
      var requested = eligible.find(function (it) { return it.itemType === opts.firstTask; });
      if (requested) return requested;
    }

    // Spaced retention check: if a previously mastered skill is due for its 7/14/30-day review,
    // mix it cleanly without demoting the learner's step.
    if (!opts.skipReviews) {
      var due = getDueReviews(profile, opts.now);
      for (var d = 0; d < due.length; d += 1) {
        var dueRec = due[d];
        if (opts.reviewKey && dueRec.key !== opts.reviewKey) continue;
        if (flaggedMap[dueRec.key]) continue;
        var duePool = buildCombinedStepItems(bank, dueRec.step, opts.extraItems);
        duePool = schoolPool(dueRec.step, duePool);
        // Reserve questions cannot occur in ordinary free play. Prefer them
        // to an unreviewed substitution from a broad generator category.
        var variants = bank.matchedReviews(dueRec.step, dueRec.skillCode, duePool);
        var seenDue = dueRec.step === step ? seen : practicedToday(profile, dueRec.step, opts.now);
        var matchItem = variants.concat(duePool).find(function (it) {
          return it.id !== excludeId && it.id !== dueRec.itemId && !seenDue[it.id] &&
            it.step === dueRec.step && (!dueRec.strand || it.strand === dueRec.strand) && it.skillCode === dueRec.skillCode &&
            !previousExample(profile, it);
        });
        if (matchItem) {
          return Object.assign({}, matchItem, { _isSpacedReview: true, _reviewKey: dueRec.key });
        }
      }
    }

    if (opts.reviewKey) return null;

    // Give a fresh example first. Revisit assisted examples when that strand runs out.
    var retry = profile.schoolMode ? [] : stepItems.filter(function (it) {
      return it.id !== excludeId && !seen[it.id] && doneSet[it.id] && !credited[it.id] && !flaggedMap['step' + it.step + ':' + it.skillCode];
    });
    if (eligible.length || retry.length) {
      // Zero-Reading Audio-First K-1 preference: surface picture_sound_match items first on Steps 1-2
      if (opts.preferPictureFirst && step <= 2) {
        var units = getStepStrandChecklist(profile, step);
        var low = Math.min.apply(null, units.map(function (u) { return u.completed; }));
        var picFirst = eligible.find(function (it) {
          return it.itemType === 'picture_sound_match' && units.some(function (u) {
            return u.strand === it.strand && !u.done && u.completed === low;
          });
        });
        if (picFirst) return picFirst;
      }
      // Prefer an item from an incomplete required strand on this step for balanced Lexia-style coverage
      if (opts.balanceStrands || profile.schoolMode || profile.strictUnitGates) {
        var checklist = getStepStrandChecklist(profile, step);
        var pending = checklist.filter(function (c) { return !c.done; });
        var pool = eligible.concat(retry);
        for (var n = 0; n < STRAND_UNIT_TARGET; n += 1) {
          var strands = pending.filter(function (c) { return c.completed === n; }).map(function (c) { return c.strand; });
          var balanced = pool.find(function (it) { return strands.indexOf(it.strand) >= 0; });
          if (balanced) return balanced;
        }
      }
      // When a required strand runs out, more work in a different strand
      // cannot close it. Let the learner choose a story or teacher follow-up.
      if (profile.schoolMode) return null;
      return eligible[0] || retry[0];
    }

    if (profile.schoolMode) return null;

    // If all unflagged items at this step are done, offer review items at this step (not flagged).
    var reviewable = stepItems.filter(function (it) {
      return it.id !== excludeId && !flaggedMap['step' + it.step + ':' + it.skillCode];
    });
    // Once no new example is available, rotate the least recent examples
    // instead of presenting the same two questions over and over.
    reviewable.sort(function (a, b) { return (seen[a.id] || 0) - (seen[b.id] || 0); });
    if (reviewable.length) return reviewable[0];

    // Never present a harder, locked step when every skill here needs support.
    if (step > 1) {
      var easier = buildCombinedStepItems(bank, step - 1, opts.extraItems).find(function (it) {
        return !flaggedMap['step' + it.step + ':' + it.skillCode];
      });
      if (easier) return easier;
    }
    return null;
  }

  // ==================== 1-PAGE PRINTABLE SKILL BUILDER DATA ====================

  // Reopen only a bank-authored lesson. Never turn response text or a
  // learner's name from a return into a teaching prompt or a practice URL.
  function returnedSkillSheet(step, itemId, skillCode, extraItems) {
    var bank = getBank();
    if (!bank || !Number.isInteger(step) || step < 1 || step > getAllMilestones(bank).length) return null;
    var skill = String(skillCode || '');
    var id = String(itemId || '');
    if (!/^[a-z0-9_.-]{1,80}$/i.test(skill) || (id && !/^[a-z0-9_.-]{1,80}$/i.test(id))) return null;
    var pool = schoolPool(step, buildCombinedStepItems(bank, step, extraItems));
    if (step <= 2) {
      var expanded = root && root.AlloReadingPathwayExpandedModes;
      if (!expanded && typeof require === 'function') expanded = require('./packets_pathway_expanded_modes.js');
      if (expanded && expanded.PICTURE_SOUND_ITEMS) pool = pool.concat(expanded.PICTURE_SOUND_ITEMS);
    }
    if (id) {
      var task = pool.find(function (q) { return q.id === id; });
      if (task) return task.step === step && task.skillCode === skill ? buildSkillBuilderSheet(task) : null;
    }
    // Earlier or generated items may lack a stable ID. A skill-level
    // fallback is appropriate only when every match teaches the same rule.
    var matches = pool.filter(function (q) { return q.step === step && q.skillCode === skill; });
    if (!matches.length) return null;
    var lesson = lessonForTask(matches[0], step);
    if (matches.some(function (q) { return lessonForTask(q, step) !== lesson; })) return null;
    var sheet = buildSkillBuilderSheet(matches[0]);
    if (sheet) sheet.scopeNote = 'Same skill with a different example. Compare the original task before teaching. ' + sheet.scopeNote;
    return sheet;
  }

  // A group target is a related skill the teacher can choose. It never
  // changes a learner's placement, a saved plan or a demonstration score.
  // Match a curriculum code and its step, never a fragment of a response.
  var GROUP_TARGETS = [
    [4, 'digraph_sh_ch sort_sh_ch', 'digraph', 'word', 'sound'],
    [9, 'syllable_vccv split_vccv', 'syllable', 'word', 'bridge'],
    [10, 'prefix_un_re prefix_dis_pre', 'affixes', 'word', 'builder'],
    [11, 'pu_prefix_re pu_prefix_dis build_refix', 'affixes', 'word', 'builder'],
    [14, 'pu_suffix_tion_ity', 'suffix', 'word', 'advanced'],
    [13, 'pu_subordinate_cause build_reason', 'cause', 'sentence', 'bridge'],
    [12, 'pu_transition_contrast', 'contrast', 'sentence', 'builder'],
    [14, 'pu_cohesion_concession build_despite', 'contrast', 'sentence', 'builder'],
    [15, 'pu_semicolon_conj_adv build_link', 'punctuation', 'sentence', 'advanced'],
    [3, 'cvc_detail', 'detail', 'meaning', 'bridge'],
    [4, 'reading_detail', 'detail', 'meaning', 'bridge'],
    [5, 'blend_detail', 'detail', 'meaning', 'bridge'],
    [6, 'vce_inference', 'inference', 'meaning', 'builder'],
    [13, 'pu_inference infer_studio infer_field', 'inference', 'meaning', 'builder'],
    [16, 'pu_cross_text cross_train cross_seeds', 'synthesis', 'meaning', 'advanced']
  ];
  function teacherReview(step, skill, lessonId) {
    var bank = getBank();
    if (!bank || !bank.LATER_CHECKS || !Number.isInteger(step) || step < 1 || step > 16) return null;
    var group = GROUP_TARGETS.find(function (row) {
      return row[0] === step && row[1].split(' ').indexOf(skill) !== -1;
    });
    if (group && !lessonId) lessonId = group[2];
    if (typeof lessonId !== 'string' || !own(bank.TEACHER_LESSONS, lessonId) || !own(bank.LATER_CHECKS, lessonId)) return null;
    var check = bank.LATER_CHECKS[lessonId];
    var review = { step: step, lessonId: lessonId, prompt: check[0], key: check[1] };
    if (group && group[2] === lessonId) {
      review.skill = skill;
      review.strand = group[3];
      review.level = group[4];
    }
    return review;
  }

  function buildSkillBuilderSheet(stepOrAlert) {
    var bank = getBank();
    if (!bank || !bank.TEACHER_LESSONS) return null;
    var task = stepOrAlert && typeof stepOrAlert === 'object' ? stepOrAlert : {};
    var step = clampStep(typeof stepOrAlert === 'number' ? stepOrAlert : task.step, bank);
    var ms = getMilestoneAny(bank, step);
    var lessonId = lessonForTask(task, step);
    var plan = bank.TEACHER_LESSONS[lessonId];
    if (!ms || !plan) return null;
    // Keep phrases, punctuation and learner responses out of word-list links.
    var words = [];
    function addWord(w) {
      var word = responseText(w);
      if (/^[a-zA-Z][a-zA-Z'-]{0,35}$/.test(word) && words.length < 10 && words.indexOf(word) < 0) words.push(word);
    }
    if (plan.words.length || lessonId === 'heart') {
      addWord(task.targetWord);
      if (Array.isArray(task.missedWords)) task.missedWords.slice(0, 4).forEach(addWord);
      plan.words.forEach(addWord);
    }
    var studioWords = words.slice();
    if (plan.studio === 'chain') {
      // A chain depends on the order of adjacent words. Keep its model intact.
      studioWords = plan.words;
    }
    var objective = plan.goal;
    var script = plan.model;
    if (lessonId === 'heart' && words[0]) objective += ' Focus on “' + words[0] + '”.';
    var focus = responseText(task.skillName) || ms.targetPattern || ms.focus || ms.name;
    var connect = responseText(task.ruleBody || (task.microLesson && task.microLesson.ruleBody));
    return {
      title: '1-Page Skill Builder: Step ' + ms.step + ' — ' + ms.name,
      lessonId: lessonId,
      teacherReview: teacherReview(ms.step, task.skillCode, lessonId),
      step: ms.step,
      milestoneName: ms.name,
      cottageLandmark: ms.cottageLandmark || ms.worldTitle || ms.name,
      skillFocus: focus,
      targetPattern: objective,
      iDoScript: script,
      weDoPrompts: plan.together.concat([connect ? 'Connect this to the original task. ' + connect
        : 'Ask the learner to show or explain how they decided. Offer a prompt only if needed.']),
      youDoWords: words,
      sentences: [plan.exit],
      answerKey: plan.key,
      diStudioHref: buildDiLink(plan.studio, studioWords),
      diStudioLabel: 'Open ' + STUDIOS[plan.studio][1].toLowerCase(),
      scopeNote: 'Informal practice. The learner can speak, point, mark the text or write an answer.',
    };
  }

  // ==================== STANDARD PACKETS RESULT EXPORT (CSV + JSON) ====================

  // ==================== WAVE 6: ERROR-PATTERN DIAGNOSTICS, CERTIFICATES & BILINGUAL FAMILY NOTES ====================

  function analyzeErrorPatterns(profile) {
    if (!profile) return { totalMisses: 0, patterns: [] };
    var history = Array.isArray(profile.attemptHistory) ? profile.attemptHistory : [];
    var misses = history.filter(function (h) { return h && !h.practice && (!h.correct || h.helpLevel >= 2); });
    var buckets = Object.create(null);
    function bump(code, label, prescription, diHref, isL1) {
      if (!buckets[code]) {
        buckets[code] = { code: code, label: label, count: 0, prescription: prescription, diHref: diHref, isL1Transfer: Boolean(isL1) };
      }
      buckets[code].count += 1;
    }

    // Group by what was practiced. A clue or a slower selection on its own
    // cannot identify why a reader had difficulty.
    var catalog = getBank().TEACHER_LESSONS;
    var legacyCodes = {
      short: 'medial_vowel_confusion', digraph: 'digraph_voicing_confusion', blend: 'consonant_blend_drop',
      silentE: 'silent_e_omission', vowelTeam: 'vowel_team_r_confusion', syllable: 'multisyllabic_chunking',
      clause: 'sentence_structure', vocabulary: 'word_meaning', phrase: 'phrased_reading', evidence: 'text_evidence'
    };
    misses.forEach(function (m) {
      var id = own(catalog, m.lessonId) ? m.lessonId : lessonForTask(m, clampStep(m.step, getBank()));
      var plan = catalog[id];
      if (plan) bump(legacyCodes[id] || 'lesson_' + id, plan.goal, plan.model, STUDIOS[plan.studio][0], false);
      if (m.l1TransferNote) {
        bump('l1_phonological_transfer', 'Optional sound comparison',
          'Try a short listening check together. A home language and a missed item alone cannot tell us why the learner chose an answer.',
          'packets-make.html#teach=1', true);
      }
    });

    // A grammar or meaning question tagged as fluency has no automaticity
    // target. Only compare explicitly timed independent word responses.
    var timed = history.filter(function (h) { return h && typeof h.withinFluencyTarget === 'boolean'; });
    if (!profile.untimedMode && timed.length >= 4 &&
        timed.filter(function (h) { return h.withinFluencyTarget; }).length < timed.length / 2) {
      bump('fluency_automaticity_gap', 'Optional oral reading check',
        'The reader answered accurately but took time to choose. Listen to a short passage together before planning any fluency practice.',
        'packets-literacy-cbm.html', false);
    }


    var patterns = Object.keys(buckets).map(function (k) { return buckets[k]; })
      .sort(function (a, b) { return (b.isL1Transfer ? 1 : 0) - (a.isL1Transfer ? 1 : 0) || b.count - a.count; });
    return { totalMisses: misses.length, patterns: patterns };
  }

  function buildMilestoneCertificate(profile, step) {
    var bank = getBank();
    var s = clampStep(step || (profile && profile.currentStep) || 1, bank);
    var ms = getMilestoneAny(bank, s) || { step: s, name: 'Step ' + s, focus: '' };
    var checklist = getStepStrandChecklist(profile, s);
    return {
      kind: 'alloflow-milestone-certificate/1',
      learnerCode: (profile && profile.learnerCode) || 'Reader',
      step: s,
      milestoneName: ms.name,
      focus: ms.focus || '',
      issuedDate: todayKey(),
      strandsSummary: checklist.map(function (c) { return c.label + ' (' + c.completed + ')'; }),
      headline: 'Reading Milestone Certificate',
      statement: 'Celebrates steady effort and growth through Step ' + s + ': ' + ms.name + '.',
      disclaimer: DISCLAIMER,
    };
  }

  var FAMILY_TRANSLATIONS = {
    en: { dir: 'ltr', title: 'Family Reading Progress Note', reader: 'Reader', weekly: 'Weekly reading practice', words: 'Words to notice together', workingOn: 'Currently building', gamesTitle: 'Three 2-minute home games (zero prep)', closing: 'Short, joyful reading moments add up every week!' },
    es: { dir: 'ltr', title: 'Nota Familiar de Progreso en Lectura', reader: 'Lector', weekly: 'Práctica semanal de lectura', words: 'Palabras para observar juntos', workingOn: 'Practicando ahora', gamesTitle: 'Tres juegos de 2 minutos en casa (sin preparación)', closing: '¡Los momentos breves y alegres de lectura suman cada semana!' },
    pt: { dir: 'ltr', title: 'Nota Familiar de Progresso em Leitura', reader: 'Leitor', weekly: 'Prática semanal de leitura', words: 'Palavras para observar juntos', workingOn: 'Praticando agora', gamesTitle: 'Três jogos de 2 minutos em casa (sem preparo)', closing: 'Momentos curtos e alegres de leitura fazem grande diferença toda semana!' },
    fr: { dir: 'ltr', title: 'Note Familiale de Progrès en Lecture', reader: 'Lecteur', weekly: 'Temps de lecture hebdomadaire', words: 'Mots à observer ensemble', workingOn: 'Compétence en cours', gamesTitle: 'Trois jeux de 2 minutes à la maison (sans préparation)', closing: 'Quelques minutes de lecture joyeuse chaque jour font toute la différence !' },
    ar: { dir: 'rtl', title: 'ملاحظة عائلية حول تقدم القراءة', reader: 'القارئ', weekly: 'وقت القراءة الأسبوعي', words: 'كلمات للملاحظة معًا', workingOn: 'المهارة الحالية', gamesTitle: 'ثلاث ألعاب منزلية لمدة دقيقتين (بدون تحضير)', closing: 'دقائق القراءة اليومية القصيرة تصنع فرقًا كبيرًا كل أسبوع!' },
    vi: { dir: 'ltr', title: 'Ghi Chú Gia Đình Về Tiến Bộ Đọc', reader: 'Người đọc', weekly: 'Thời gian đọc trong tuần', words: 'Các từ cùng chú ý', workingOn: 'Kỹ năng đang luyện', gamesTitle: 'Ba trò chơi đọc 2 phút tại nhà', closing: 'Vài phút đọc sách vui vẻ mỗi ngày sẽ tạo nên tiến bộ lớn!' },
    zh: { dir: 'ltr', title: '家庭阅读进展便条', reader: '小读者', weekly: '本周阅读练习时间', words: '可以一起留意的词语', workingOn: '当前练习重点', gamesTitle: '三个两分钟家庭阅读小游戏（无需准备）', closing: '每天几分钟轻松愉快的阅读，每周都会带来显著进步！' },
    so: { dir: 'ltr', title: 'Qoraalka Horumarka Akhriska ee Qoyska', reader: 'Akhristaha', weekly: 'Waqtiga akhriska ee toddobaadka', words: 'Erayo la wada eego', workingOn: 'Hadda waxaa la baranayaa', gamesTitle: 'Saddex ciyaarood oo 2-daqiiqo ah oo guriga ah', closing: 'Daqiiqado gaaban oo akhris farxad leh ayaa toddobaad kasta wax weyn tara!' },
    ht: { dir: 'ltr', title: 'Nòt Fanmi sou Pwogrè Lekti', reader: 'Lektè', weekly: 'Tan lekti pou semèn nan', words: 'Mo pou nou gade ansanm', workingOn: 'Konpetans n ap pratike kounye a', gamesTitle: 'Twa jwèt 2 minit lakay (san preparasyon)', closing: 'Ti moman lekti kè kontan chak jou pote gwo pwogrè!' },
    sw: { dir: 'ltr', title: 'Taarifa ya Familia ya Maendeleo ya Kusoma', reader: 'Msomaji', weekly: 'Muda wa kusoma kwa wiki', words: 'Maneno ya kuangalia pamoja', workingOn: 'Ujuzi unaofanyiwa mazoezi sasa', gamesTitle: 'Michezo mitatu ya dakika 2 nyumbani', closing: 'Dakika chache za kusoma kwa furaha kila siku huleta maendeleo makubwa!' },
    fa: { dir: 'rtl', title: 'یادداشت خانوادگی پیشرفت خواندن', reader: 'خواننده', weekly: 'زمان تمرین هفتگی خواندن', words: 'واژه‌هایی برای تمرین با هم', workingOn: 'مهارت در حال تمرین', gamesTitle: 'سه بازی دو دقیقه‌ای خواندن در خانه', closing: 'چند دقیقه خواندن آرام و شاد هر روز پیشرفت بزرگی می‌سازد!' },
    ln: { dir: 'ltr', title: 'Mokanda ya Libota mpo na Bokoli ya Kotánga', reader: 'Motángi', weekly: 'Ntango ya kotánga na pɔ́sɔ', words: 'Maloba ya kotala elɔngɔ́', workingOn: 'Makoki tozali kosala sikoyo', gamesTitle: 'Masano misato ya miniti 2 na ndako (kozanga bolengeli)', closing: 'Miniti moke ya kotánga na esengo mokolo na mokolo esalisaka mingi!' },
    rw: { dir: 'ltr', title: 'Inyandiko y’Umuryango ku Iterambere mu Gusoma', reader: 'Umusomyi', weekly: 'Igihe cyo gusoma mu cyumweru', words: 'Amagambo yo kurebera hamwe', workingOn: 'Ubumenyi buri kwigwa ubu', gamesTitle: 'Imikino itatu y’iminota 2 mu rugo (nta myiteguro)', closing: 'Iminota mike yo gusoma mwishimye buri munsi igira akamaro kanini!' },
    rn: { dir: 'ltr', title: 'Urwandiko rw’Umuryango ku Iterambere mu Gusoma', reader: 'Umusomyi', weekly: 'Umwanya wo gusoma mu ndwi', words: 'Amajambo yo kurabira hamwe', workingOn: 'Ubumenyi buriko burigwa ubu', gamesTitle: 'Inkino zitatu z’iminota 2 muhira (ata myiteguro)', closing: 'Iminota mike yo gusoma munezerewe buri musi irafasha cane!' },
    ps: { dir: 'rtl', title: 'د لوستلو د پرمختګ کورنی یادښت', reader: 'لوستونکی', weekly: 'د اونۍ د لوستلو تمرین', words: 'هغه کلمې چې یوځای یې وګورئ', workingOn: 'اوسنی مهارت', gamesTitle: 'په کور کې د دوو دقیقو درې لوبې (بې له چمتووالي)', closing: 'هره ورځ څو لنډې او خوښې دقیقې لوستل هره اونۍ لوی بدلون راولي!' },
    uk: { dir: 'ltr', title: 'Сімейна нотатка про поступ у читанні', reader: 'Читач', weekly: 'Щотижнева практика читання', words: 'Слова, на які варто звернути увагу разом', workingOn: 'Зараз розвиваємо', gamesTitle: 'Три 2-хвилинні домашні ігри (без підготовки)', closing: 'Короткі й радісні хвилини читання щотижня дають чудовий результат!' },
    ru: { dir: 'ltr', title: 'Семейная заметка об успехах в чтении', reader: 'Читатель', weekly: 'Еженедельная практика чтения', words: 'Слова, на которые стоит обратить внимание вместе', workingOn: 'Сейчас тренируем', gamesTitle: 'Три 2-минутные домашние игры (без подготовки)', closing: 'Короткие и радостные минуты чтения каждую неделю приносят заметную пользу!' },
    hi: { dir: 'ltr', title: 'परिवार के लिए पठन प्रगति नोट', reader: 'पाठक', weekly: 'साप्ताहिक पठन अभ्यास', words: 'साथ मिलकर देखने के लिए शब्द', workingOn: 'अभी अभ्यास किया जा रहा कौशल', gamesTitle: 'घर पर 2 मिनट के तीन खेल (बिना तैयारी)', closing: 'हर दिन कुछ मिनटों का आनंददायक पठन हर सप्ताह बड़ा अंतर लाता है!' },
    bn: { dir: 'ltr', title: 'পরিবারের জন্য পঠন অগ্রগতি নোট', reader: 'পাঠক', weekly: 'সাপ্তাহিক পড়ার অনুশীলন', words: 'একসাথে লক্ষ করার মতো শব্দ', workingOn: 'এখন যা অনুশীলন করা হচ্ছে', gamesTitle: 'বাসায় ২ মিনিটের তিনটি খেলা (প্রস্তুতি ছাড়াই)', closing: 'প্রতিদিন কয়েক মিনিটের আনন্দময় পড়া প্রতি সপ্তাহে বড় অগ্রগতি আনে!' },
    ur: { dir: 'rtl', title: 'خاندان کے لیے مطالعے کی پیش رفت کا نوٹ', reader: 'قاری', weekly: 'ہفتہ وار مطالعے کی مشق', words: 'ساتھ مل کر دیکھنے کے الفاظ', workingOn: 'فی الحال زیرِ مشق مہارت', gamesTitle: 'گھر پر 2 منٹ کے تین کھیل (بغیر تیاری)', closing: 'روزانہ چند منٹ کا خوشگوار مطالعہ ہر ہفتے نمایاں فرق لاتا ہے!' },
    ne: { dir: 'ltr', title: 'परिवारका लागि पठन प्रगति नोट', reader: 'पाठक', weekly: 'साप्ताहिक पठन अभ्यास', words: 'सँगै हेर्नका लागि शब्दहरू', workingOn: 'अहिले अभ्यास भइरहेको सीप', gamesTitle: 'घरमा २ मिनेटका तीन खेलहरू (तयारी बिना)', closing: 'हरेक दिन केही मिनेटको रमाइलो पठनले हरेक हप्ता ठूलो प्रगति ल्याउँछ!' },
    ko: { dir: 'ltr', title: '가정용 읽기 성장 안내장', reader: '독자', weekly: '주간 읽기 연습', words: '함께 살펴볼 단어', workingOn: '현재 연습 중인 영역', gamesTitle: '집에서 하는 2분 읽기 놀이 3가지 (준비물 없음)', closing: '매일 짧고 즐거운 읽기 시간이 모여 매주 큰 성장을 만듭니다!' },
    tl: { dir: 'ltr', title: 'Tala ng Pamilya sa Pag-unlad sa Pagbasa', reader: 'Mambabasa', weekly: 'Lingguhang pagsasanay sa pagbasa', words: 'Mga salitang maaaring pansinin nang sabay', workingOn: 'Kasalukuyang sinasanay', gamesTitle: 'Tatlong 2-minutong laro sa bahay (walang paghahanda)', closing: 'Ang maiikli at masayang sandali ng pagbasa bawat araw ay nagbubunga bawat linggo!' },
  };

  function buildFamilyProgressNote(profile, langCode) {
    var bank = getBank();
    var lang = String(langCode || (profile && profile.homeLanguage) || 'en').toLowerCase().slice(0, 8);
    var tr = FAMILY_TRANSLATIONS[lang] || FAMILY_TRANSLATIONS.en;
    var s = clampStep((profile && profile.currentStep) || 1, bank);
    var ms = getMilestoneAny(bank, s) || { step: s, name: 'Step ' + s, focus: '', skillBuilderWords: [] };
    var words = (ms.skillBuilderWords || []).slice(0, 6);
    var games = s <= 2
      ? [
          'Sound Spy: Pick a letter sound (like /s/ or /m/) and spot 3 things in the room that start with that sound.',
          'Rhyme Toss: Say a short word (cat, sun, hop) and take turns naming real or silly rhymes.',
          'Clap the Beats: Clap syllables in dinner foods or family names (ba-na-na = 3 claps).',
        ]
      : (s <= 6
        ? [
            'One-Sound Swap: Start with a word like "' + (words[0] || 'ship') + '" and ask what happens if you change just one sound.',
            'Word Hunt on Packages: Spot today\'s pattern (' + ms.name + ') on cereal boxes, street signs, or recipe labels.',
            'Echo Read 2 Sentences: Read a short sentence smoothly together, then let your child echo it with expression.',
          ]
        : [
            'Break & Guess: Spot a long word in a story or news headline and break it into word parts together.',
            'Why Did That Happen?: After reading 1 page, ask "What clue in the story proves that?"',
            'Word-Family Challenge: Pick a focus word like "' + (words[0] || 'predict') + '" and see how many related words you can build.',
          ]);
    var usage = getWeeklyUsage(profile);
    return {
      kind: 'alloflow-family-progress-note/1',
      languageCode: FAMILY_TRANSLATIONS[lang] ? lang : 'en',
      dir: tr.dir || 'ltr',
      title: tr.title,
      readerLabel: tr.reader,
      weeklyLabel: tr.weekly,
      wordsLabel: tr.words,
      workingOnLabel: tr.workingOn,
      gamesTitle: tr.gamesTitle,
      closing: tr.closing,
      learnerCode: (profile && profile.learnerCode) || 'Reader',
      step: s,
      milestoneName: ms.name,
      focus: ms.focus || '',
      sampleWords: words,
      weeklyMinutes: usage.weeklyMinutes,
      weeklyGoalMin: usage.goalMin,
      homeGames: games,
      issuedDate: todayKey(),
      disclaimer: DISCLAIMER,
    };
  }

  // Keep one identity for JSON, CSV and mailbox copies. Only an explicit export
  // or receipt closes a window. The next answer then starts a separate return.
  function newResultWindow(after, seconds) {
    var random = root && root.crypto && typeof root.crypto.randomUUID === 'function'
      ? root.crypto.randomUUID() : Date.now().toString(36) + '-' + Math.random().toString(36).slice(2);
    return { id: 'pathway-' + random, after: after, activeBase: seconds, started: isoNow() };
  }

  function currentResultWindow(profile) {
    if (!profile) return newResultWindow(0, 0);
    var win = profile.resultWindow || (profile.resultWindow = newResultWindow(0, 0));
    if (win.closed && profile.returnSequence > win.through) {
      win = profile.resultWindow = newResultWindow(win.through, win.seconds);
    }
    return win;
  }

  function buildTakeHomeResult(profile, options) {
    var opts = options || {};
    var win = currentResultWindow(profile);
    return returns.build(profile, win, opts, function (batch) {
      return renderReturn(profile, win, opts, batch);
    });
  }

  function renderReturn(profile, win, opts, batch) {
    var bank = getBank();
    var history = batch.history;
    var items = history.map(function (h) {
      var seen = Math.max(1, Number(h.stepsSeen) || 1);
      var first = h.firstTry === true || (h.firstTry == null && h.outcome === 'mastered');
      return {
        itemId: h.itemId || ('step_' + h.step + '_' + h.skillCode),
        timestamp: h.timestamp, sequence: h.seq, rule: h.rule || 'legacy', newItem: h.newItem === true,
        reviewKey: h.reviewKey || '', prompt: h.prompt || '', stimulus: h.stimulus || '',
        storyForm: h.storyForm || '', storyPassed: h.storyPassed === true,
        activity: h.teachKind === 'needs_teacher' ? 'pathway_needs_teacher' : 'pathway_step',
        word: h.targetWord || h.itemId,
        target: 'step_' + h.step + ':' + h.skillCode,
        correct: !!h.correct,
        firstTry: Boolean(!h.practice && h.correct && first && seen === 1 && !Number(h.helpLevel) && (!h.helpMode || h.helpMode === 'standard')),
        practice: h.practice === true, scored: h.practice !== true,
        attempts: Math.max(1, Number(h.attempts) || seen),
        responses: Array.isArray(h.responses) ? h.responses.slice(0, 3).map(responseText) : [],
        responsePhases: Array.isArray(h.responsePhases) ? h.responsePhases.slice(0, 3) : [],
        supports: Object.assign({}, h.listenRequested ? { listen_requested: 1 } : {},
          h.markedParagraph ? { marked_paragraph: h.markedParagraph } : {},
          h.storyReadAloud ? { passage_audio: 1 } : h.storyForm && h.practice ? { story_review: 1 } : {},
          !h.storyForm && h.practice ? { practice_repeat: 1 } : {},
          h.responsePhases && h.responsePhases[0] === 'guided' ? { clue_requested: 1 } : {}),
        done: true,
        helpMode: h.helpMode || 'standard',
        helpLevel: Number(h.helpLevel || 0),
        stepsSeen: ['standard', 'guided', 'micro_lesson'].slice(0, seen),
        missedSound: h.correct ? '' : ('step_' + h.step + ':' + h.skillCode),
        teachKind: h.teachKind || '',
        taughtFrom: h.strand || '',
        sound: 'step_' + h.step + '_' + h.skillCode,
        help_mode: h.helpMode || 'standard',
        help_level: Number(h.helpLevel || 0),
        steps_seen: Number(h.stepsSeen || 1),
        missed_sound: h.correct ? '' : ('step_' + h.step + ':' + h.skillCode),
        teach_kind: h.teachKind || '',
        taught_from: h.strand || '',
        l1_transfer: h.l1TransferNote || '',
      };
    });

    // A teacher observation is not a multiple-choice first try.
    batch.oral.forEach(function (oc) { items.push(oral.item(oc)); });
    batch.writing.forEach(function (r) { items.push(writtenItem(r)); });

    var currentMs = getMilestoneAny(bank, profile ? profile.currentStep : 1);
    var activeMs = batch.activeMs;
    var graded = items.filter(function (it) { return it.scored; });
    var totalRight = graded.filter(function (it) { return it.correct; }).length;
    return {
      kind: 'alloflow-take-home-result',
      schemaVersion: 3,
      player: 'alloflow-reading-pathway/1',
      sessionId: opts.sessionId || win.id,
      returnSequence: batch.through,
      pathwayEvidence: { route: 'full', contentVersion: bank.VERSION,
        rule: profile.schoolMode ? stepRuleOf(bank, 1).version : 'practice-2',
        coverage: schoolSummary(profile) },
      packet: {
        id: 'guided-reading-pathway-step-' + (profile ? profile.currentStep : 1),
        version: 'v2',
        engine: 'alloflow-packet/1',
        mode: 'practice',
        measure: 'guided_pathway',
        pathwayStep: profile ? profile.currentStep : 1,
      },
      lessonId: 'guided-reading-pathway-step-' + (profile ? profile.currentStep : 1),
      revision: 'v2',
      lessonTitle: 'Guided Reading Pathway — Step ' + (profile ? profile.currentStep : 1) + (currentMs ? (' (' + currentMs.name + ')') : ''),
      activityTitles: {
        pathway_step: 'Guided Reading Pathway',
        pathway_cer_write: 'Quick Evidence Write',
        pathway_oral_wcpm: 'Teacher reading observation',
        pathway_needs_teacher: 'Needs 5-Min Teacher Lesson',
      },
      learner: cleanCode(profile && profile.learnerCode, 'Reader1'),
      learnerName: cleanCode(profile && profile.learnerCode, 'Reader1'),
      startedLocal: opts.startedLocal || (batch.first && (batch.first.timestamp || batch.first.recordedAt)) || win.started,
      finishedLocal: opts.finishedLocal || batch.finished || isoNow(),
      durationMs: activeMs,
      activeMs: activeMs,
      score: {
        value: profile ? profile.currentStep : 1,
        measure: 'guided_pathway',
        unit: 'milestone_1_to_16',
        right: totalRight,
        total: graded.length,
        firstTry: graded.filter(function (it) { return it.firstTry; }).length,
      },
      items: items,
    };
  }

  // ==================== PORTABLE BACKPACK EXPORT / IMPORT ====================

  function forSync(profile) {
    var copy = Object.assign({}, profile);
    delete copy.oralClips;
    delete copy.writingDrafts;
    delete copy.placementProgress;
    return copy;
  }

  function exportBackpack(profile, compact, options) {
    if (!profile || typeof profile !== 'object') return '';
    var copy = Object.assign({}, profile);
    if (compact || !options || options.includeVoice !== true) {
      if (profile.oralClips && profile.oralClips.length) copy.recordingsOmitted = profile.oralClips.length;
      delete copy.oralClips;
    }
    copy.kind = BACKPACK_KIND;
    copy.schemaVersion = SCHEMA_VERSION;
    copy.updatedAt = isoNow();
    return JSON.stringify(copy, null, compact ? 0 : 2);
  }

  function importBackpack(rawText) {
    if (typeof rawText !== 'string' || !rawText.trim()) return { ok: false, error: 'Empty backpack file.' };
    var parsed;
    try {
      parsed = JSON.parse(rawText, function (k, v) {
        return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v;
      });
    } catch (_) { return { ok: false, error: 'Could not read JSON in that backpack file.' }; }
    if (!parsed || parsed.kind !== BACKPACK_KIND || !parsed.milestones) {
      return { ok: false, error: 'That file is not a Guided Reading Pathway backpack.' };
    }
    var base = createProfile({
      learnerCode: parsed.learnerCode,
      startStep: parsed.currentStep || 1,
      skin: parsed.skin,
      homeLanguage: parsed.homeLanguage,
      untimedMode: parsed.untimedMode,
      autoRead: parsed.autoRead,
      slowPace: parsed.slowPace,
      naturalVoice: parsed.naturalVoice,
      weeklyGoalMin: parsed.weeklyGoalMin,
    });
    var reflection = parsed.udlReflection;
    if (reflection && typeof reflection === 'object' && !Array.isArray(reflection)) {
      base.udlReflection = {
        feeling: typeof reflection.feeling === 'string' ? reflection.feeling.slice(0, 40) : '',
        focusGoal: typeof reflection.focusGoal === 'string' ? reflection.focusGoal.slice(0, 120) : '',
      };
    }
    base.activeMinutes = Math.max(0, Number(parsed.activeMinutes) || 0);
    base.activeSeconds = Math.max(0, Number(parsed.activeSeconds) || Math.round(base.activeMinutes * 60));
    base.weeklyLog = dailyUsage(parsed.weeklyLog);
    base.capstoneCompletedSteps = Array.isArray(parsed.capstoneCompletedSteps) ? parsed.capstoneCompletedSteps.slice(0, 18) : [];
    base.storyAudio = (Array.isArray(parsed.storyAudio) ? parsed.storyAudio : []).filter(function (id) {
      return typeof id === 'string' && /^(?:[3-9]|1[0-6]):[ABC]$/.test(id);
    }).slice(0, 42);
    if (parsed.oralClips != null && (!Array.isArray(parsed.oralClips) ||
        parsed.oralClips.some(function (raw) { return !oral || !oral.keep(base, raw); }))) {
      return { ok: false, error: 'This backpack has recordings this copy cannot restore. Keep the original file and open it in the version that made it.' };
    }
    if (oral) oral.restore(base, parsed);
    else if (parsed.oralChecks && parsed.oralChecks.length) {
      return { ok: false, error: 'Open this file in a complete Guided Reading copy to retain the observations.' };
    }
    base.warmUpHistory = Array.isArray(parsed.warmUpHistory) ? parsed.warmUpHistory.slice(-20) : [];
    base.schoolMode = parsed.schoolMode === true;
    base.strictUnitGates = Boolean(base.schoolMode || parsed.strictUnitGates);
    var hasIndependentRecords = false;
    base.skillRetention = parsed.skillRetention && typeof parsed.skillRetention === 'object' ? parsed.skillRetention : {};
    base.fluencyFastCount = Math.max(0, Number(parsed.fluencyFastCount) || 0);
    base.l1TransferFlags = Array.isArray(parsed.l1TransferFlags) ? parsed.l1TransferFlags.slice(0, 50) : [];
    Object.keys(base.milestones).forEach(function (k) {
      if (parsed.milestones && parsed.milestones[k]) {
        base.milestones[k] = Object.assign({}, base.milestones[k], parsed.milestones[k]);
        var ms = base.milestones[k];
        ms.completedIds = Array.isArray(ms.completedIds) ? ms.completedIds : [];
        if (Array.isArray(parsed.milestones[k].independentIds)) hasIndependentRecords = true;
        ms.independentIds = Array.isArray(ms.independentIds) ? ms.independentIds : [];
      }
    });
    Object.keys(base.strands).forEach(function (k) {
      if (parsed.strands && parsed.strands[k]) {
        base.strands[k] = Object.assign({}, base.strands[k], parsed.strands[k]);
      }
    });
    base.skillCycles = parsed.skillCycles && typeof parsed.skillCycles === 'object' ? parsed.skillCycles : {};
    if (Array.isArray(parsed.needsTeacherQueue)) {
      parsed.needsTeacherQueue.slice(0, 50).forEach(function (entry) {
        if (!entry || !own(base.milestones, entry.step) || !/^[a-z0-9_.-]{1,100}$/i.test(entry.skillCode || '')) return;
        var id = 'step' + entry.step + ':' + entry.skillCode;
        if (base.needsTeacherQueue.some(function (a) { return a.id === id; })) return;
        var restored = { id: id, step: Number(entry.step), skillCode: entry.skillCode,
          microLessonCycles: Math.max(1, Number(entry.microLessonCycles) || 2),
          missedWords: Array.isArray(entry.missedWords) ? entry.missedWords.slice(0, 10).map(responseText).filter(Boolean) : [] };
        ['itemId', 'itemType', 'soundTask', 'strand', 'skillName', 'targetWord', 'prompt', 'stimulus', 'checkStimulus', 'ruleTitle', 'ruleBody',
          'firstPhase', 'firstResponse', 'expectedResponse', 'checkPrompt', 'checkResponse', 'checkExpected',
          'flaggedAt', 'l1TransferNote', 'l1Language'].forEach(function (k) { restored[k] = responseText(entry[k]); });
        var plan = buildSkillBuilderSheet(restored);
        if (Number.isInteger(entry.markedParagraph) && entry.markedParagraph > 0 && entry.markedParagraph <= 99) {
          restored.markedParagraph = entry.markedParagraph;
        }
        if (!plan) return;
        restored.milestoneName = plan.milestoneName;
        restored.cottageLandmark = plan.cottageLandmark;
        restored.diStudioHref = plan.diStudioHref;
        restored.diStudioLabel = plan.diStudioLabel;
        restored.diCue = plan.iDoScript;
        restored.skillBuilderWords = plan.youDoWords;
        base.needsTeacherQueue.push(restored);
      });
    }
    if (Array.isArray(parsed.teacherChecks)) {
      parsed.teacherChecks.slice(-50).forEach(function (entry) {
        if (!entry || !own(base.milestones, entry.step) || CHECK_OBSERVATIONS.indexOf(entry.observation) < 0 ||
            typeof entry.key !== 'string' || entry.key.indexOf('step' + entry.step + ':') !== 0 ||
            !Number.isFinite(entry.taughtAt) || !Number.isFinite(entry.dueAt) || entry.dueAt <= entry.taughtAt ||
            ['independent', 'needs_practice', 'pending'].indexOf(entry.followUp) < 0) return;
        base.teacherChecks.push({ step: Number(entry.step), key: entry.key, observation: entry.observation,
          skillName: responseText(entry.skillName), taughtAt: entry.taughtAt, dueAt: entry.dueAt,
          checkedAt: Number.isFinite(entry.checkedAt) ? entry.checkedAt : undefined, followUp: entry.followUp,
          followUpItem: responseText(entry.followUpItem), followUpPrompt: responseText(entry.followUpPrompt),
          followUpStimulus: responseText(entry.followUpStimulus) });
      });
    }
    base.completedItemIds = Array.isArray(parsed.completedItemIds)
      ? parsed.completedItemIds.filter(function (id) { return typeof id === 'string' && id.length <= 180; }) : [];
    base.attemptHistory = Array.isArray(parsed.attemptHistory) ? parsed.attemptHistory.filter(function (row) {
      return row && Number.isInteger(row.step) && base.milestones[row.step] && typeof row.correct === 'boolean';
    }) : [];
    if (parsed.cerWrites != null && (!Array.isArray(parsed.cerWrites) ||
        parsed.cerWrites.some(function (input) {
          var row = writingRow(input, false);
          if (!row) return true;
          base.cerWrites.push(row);
          return false;
        }))) return { ok: false, error: 'This file has writing that could not be restored in full. Keep the original backpack and open it in the version that made it.' };
    if (parsed.writingDrafts != null && (!Array.isArray(parsed.writingDrafts) ||
        parsed.writingDrafts.some(function (input) {
          var row = writingRow(input, true);
          if (!row) return true;
          base.writingDrafts.push(row);
          return false;
        }))) return { ok: false, error: 'This copy cannot open all the drafts. Keep the original backpack.' };
    returns.restore(base, parsed, /^pathway-[a-zA-Z0-9-]{6,50}$/);
    // Older backpacks mixed assisted answers into strand counts. Preserve earned badges
    // and reconstruct pending units only from documented independent attempts.
    if (hasIndependentRecords && parsed.strandStepMastery && typeof parsed.strandStepMastery === 'object') {
      base.strandStepMastery = parsed.strandStepMastery;
    } else {
      base.attemptHistory.forEach(function (h) {
        if (h && !h.practice && h.correct && h.outcome === 'mastered' && !Number(h.helpLevel) &&
            h.firstTry !== false && !(Number(h.attempts) > 1) && !(Number(h.stepsSeen) > 1)) {
          creditIndependent(base, h.step, h.itemId, h.strand);
        }
      });
    }
    if (base.schoolMode) Object.keys(base.milestones).forEach(function (s) {
      if (!coverageFor(base, Number(s)).complete) delete base.milestones[s].schoolCompletedAt;
      else base.milestones[s].schoolCompletedAt = base.milestones[s].badgeEarnedAt || isoNow();
    });
    base.placement = parsed.placement || null;
    if (parsed.placementProgress) {
      base.placementProgress = parsed.placementProgress;
      var resumed = resumePlacement(base);
      if (resumed) base.placementProgress = placementProgress(resumed);
      else delete base.placementProgress;
    }
    if (parsed.secondaryHandoff) {
      // Derive links from the local catalog. A saved profile supplies evidence only.
      base.secondaryHandoff = secondaryHandoff(getBank(), parsed.secondaryHandoff.track, parsed.secondaryHandoff);
    }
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
    placementProgress: placementProgress,
    resumePlacement: resumePlacement,
    placementText: placementText,
    confirmPlacement: confirmPlacement,
    answerPlacementItem: answerPlacementItem,
    placeFromExternalSession: placeFromExternalSession,
    applyPlacement: applyPlacement,
    createBranchState: createBranchState,
    requestClue: requestClue,
    submitBranchChoice: submitBranchChoice,
    evaluateL1Transfer: evaluateL1Transfer,
    getAllMilestones: getAllMilestones,
    getMilestoneAny: getMilestoneAny,
    getStepStrandChecklist: getStepStrandChecklist,
    getStepUnits: getStepUnits,
    getStepGoal: getStepGoal,
    coverageFor: coverageFor,
    schoolSummary: schoolSummary,
    latestTimedReading: function (profile) { return oral ? oral.latest(profile) : null; },
    recordOralReadingCheck: recordOralReadingCheck,
    saveWritingDraft: saveWritingDraft,
    recordEvidenceWrite: recordEvidenceWrite,
    scheduleRetention: scheduleRetention,
    getDueReviews: getDueReviews,
    recordOutcome: recordOutcome,
    isPracticeRepeat: isPracticeRepeat,
    recordActiveSeconds: recordActiveSeconds,
    getWeeklyUsage: getWeeklyUsage,
    recordCapstoneComplete: recordCapstoneComplete,
    openStoryCheck: openStoryCheck,
    requestStoryAudio: requestStoryAudio,
    submitStoryChoice: submitStoryChoice,
    resolveTeacherAlert: resolveTeacherAlert,
    recordTeacherCheck: recordTeacherCheck,
    selectNextItem: selectNextItem,
    selectSecondaryItem: selectSecondaryItem,
    setSecondaryStart: setSecondaryStart,
    DECISION_REASONS: DECISION_REASONS,
    buildSkillBuilderSheet: buildSkillBuilderSheet, returnedSkillSheet: returnedSkillSheet, teacherReview: teacherReview,
    analyzeErrorPatterns: analyzeErrorPatterns,
    buildMilestoneCertificate: buildMilestoneCertificate,
    buildFamilyProgressNote: buildFamilyProgressNote,
    buildTakeHomeResult: buildTakeHomeResult,
    holdReturn: returns.hold,
    markReturned: returns.markReturned,
    forSync: forSync,
    exportBackpack: exportBackpack,
    importBackpack: importBackpack,
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.AlloReadingPathway = api;
}(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this)));
