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
    var allMs = getAllMilestones(bank);
    allMs.forEach(function (m) {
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
      strictUnitGates: Boolean(opts.strictUnitGates),
      naturalVoice: Boolean(opts.naturalVoice),
      autoRead: Boolean(opts.autoRead),
      slowPace: Boolean(opts.slowPace),
      weeklyGoalMin: Math.max(15, Math.min(120, Number(opts.weeklyGoalMin) || 45)),
      activeMinutes: 0,
      activeSeconds: 0,
      weeklyLog: {},
      capstoneCompletedSteps: [],
      oralChecks: [],
      strandStepMastery: {},
      skillRetention: {},
      fluencyFastCount: 0,
      l1TransferFlags: [],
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

  function evaluateItemSubmission(item, phase, submission) {
    if (phase === 'micro_lesson') {
      return Number(submission) === item.microLesson.checkAnswer;
    }
    var iType = item && item.itemType ? item.itemType : 'mc';
    if (iType === 'sound_box_map' && submission && typeof submission === 'object' && Array.isArray(submission.tileValues)) {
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
    if (iType === 'pattern_sort_2bin' && submission && typeof submission === 'object' && typeof submission.sortCorrectCount === 'number') {
      var totalCards = Number(submission.sortTotal || (item.sortCards && item.sortCards.length) || 4);
      return totalCards > 0 && submission.sortCorrectCount >= totalCards;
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

  function submitBranchChoice(branchState, item, choiceIndex) {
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
        choices: Array.isArray(item.guidedChoices) ? item.guidedChoices.slice() : [],
        message: 'Let us try again with a visual clue and narrower choices.',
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

  var STEP_REQUIRED_STRANDS = {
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

  var STRAND_UNIT_TARGET = 2;
  var RETENTION_DAYS = [7, 14, 30];

  function getStepStrandChecklist(profile, step) {
    var bank = getBank();
    var s = clampStep(step || (profile && profile.currentStep) || 1, bank);
    var req = STEP_REQUIRED_STRANDS[s] || STEP_REQUIRED_STRANDS[3];
    var map = (profile && profile.strandStepMastery && profile.strandStepMastery[s]) || {};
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
    var capDone = Boolean(profile && Array.isArray(profile.capstoneCompletedSteps) && profile.capstoneCompletedSteps.indexOf(s) >= 0);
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

  function recordOralReadingCheck(profile, entry) {
    if (!profile || !entry) return null;
    var wordsRead = Math.max(1, Math.round(Number(entry.wordsRead) || 0));
    var errors = Math.max(0, Math.min(wordsRead, Math.round(Number(entry.errors) || 0)));
    var seconds = Math.max(5, Math.min(300, Math.round(Number(entry.seconds) || 60)));
    var wordsCorrect = Math.max(0, wordsRead - errors);
    var wcpm = Math.round((wordsCorrect / seconds) * 60);
    var accuracyPct = Math.round((wordsCorrect / wordsRead) * 100);
    var rec = {
      step: clampStep(entry.step || profile.currentStep || 1, getBank()),
      passageTitle: String(entry.passageTitle || 'Connected Passage').slice(0, 100),
      wordsRead: wordsRead,
      wordsCorrect: wordsCorrect,
      errors: errors,
      seconds: seconds,
      wcpm: wcpm,
      accuracyPct: accuracyPct,
      recordedAt: isoNow(entry.now),
    };
    if (!Array.isArray(profile.oralChecks)) profile.oralChecks = [];
    profile.oralChecks.push(rec);
    if (profile.oralChecks.length > 50) profile.oralChecks = profile.oralChecks.slice(-50);
    profile.updatedAt = isoNow(entry.now);
    return rec;
  }

  function scheduleRetention(profile, item, cleanPass, now) {
    if (!profile || !item) return null;
    if (!profile.skillRetention || typeof profile.skillRetention !== 'object') profile.skillRetention = {};
    var key = 'step' + item.step + ':' + item.skillCode;
    var ts = (now instanceof Date ? now.getTime() : (typeof now === 'number' ? now : Date.now()));
    var cur = profile.skillRetention[key];
    if (cleanPass) {
      var stage = cur ? Math.min(RETENTION_DAYS.length - 1, Number(cur.stage || 0) + 1) : 0;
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
    } else if (cur) {
      // Targeted skill-only reset: never demote the student's whole step!
      cur.stage = 0;
      cur.nextReviewAt = ts;
      cur.lastReviewedAt = ts;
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
    out.sort(function (a, b) { return Number(a.nextReviewAt) - Number(b.nextReviewAt); });
    return out;
  }

  function recordOutcome(profile, item, submission, options) {
    var bank = getBank();
    if (!profile || !item || !submission) return { advanced: false, unlockedSecondary: false };
    var opts = options || {};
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

    // Track optional fluency automaticity pace (never penalizes accuracy!)
    if (completed && item.strand === 'fluency' && item.fluencyTargetMs > 0 && !profile.untimedMode) {
      var elapsed = Number(opts.responseMs || submission.responseMs || 0);
      if (elapsed > 0 && elapsed <= item.fluencyTargetMs) {
        profile.fluencyFastCount = Number(profile.fluencyFastCount || 0) + 1;
      }
    }

    // Track per-step strand unit completion & 7-day spaced retention
    if (completed) {
      if (!profile.strandStepMastery || typeof profile.strandStepMastery !== 'object') profile.strandStepMastery = {};
      if (!profile.strandStepMastery[step]) profile.strandStepMastery[step] = {};
      profile.strandStepMastery[step][item.strand] = (Number(profile.strandStepMastery[step][item.strand]) || 0) + 1;

      if (profile.completedItemIds.indexOf(item.id) < 0) profile.completedItemIds.push(item.id);
      if (mState && mState.completedIds.indexOf(item.id) < 0) mState.completedIds.push(item.id);
      if (submission.outcome === 'mastered' || submission.outcome === 'completed_guided') {
        profile.skillCycles[key] = 0;
        scheduleRetention(profile, item, true, opts.now);
      }
    } else {
      profile.skillCycles[key] = Number(submission.microLessonCycles || ((profile.skillCycles[key] || 0) + 1));
      scheduleRetention(profile, item, false, opts.now);
    }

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
        submission.teacherAlert.l1TransferNote = l1Info.languageName + ' L1 transfer (' + l1Info.patternLabel + ': ' + l1Info.examplePair + ') — ' + l1Info.note;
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
        existing.microLessonCycles = submission.teacherAlert.microLessonCycles;
        existing.flaggedAt = submission.teacherAlert.flaggedAt;
        if (submission.teacherAlert.l1TransferNote) existing.l1TransferNote = submission.teacherAlert.l1TransferNote;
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
      l1TransferNote: l1Info ? (l1Info.languageName + ': ' + l1Info.patternLabel + ' (' + l1Info.examplePair + ')') : '',
      timestamp: isoNow(opts.now),
    });

    // Check milestone completion & auto-advancement
    var advanced = false;
    var unlockedSecondary = false;
    if (bank && mState) {
      var stepItems = step <= 10 ? bank.getItemsForStep(step) : (getPowerUp() ? getPowerUp().POWERUP_ITEMS.filter(function (x) { return x.step === step; }) : []);
      var ratio = stepItems.length ? (mState.completedIds.length / stepItems.length) : 0;
      var unresolvedOnStep = profile.needsTeacherQueue.filter(function (a) { return a.step === step; }).length;
      var unitGateOk = !profile.strictUnitGates || getStepUnits(profile, step).allUnitsComplete;
      if (ratio >= STEP_MASTERY_THRESHOLD && unresolvedOnStep <= 1 && unitGateOk && !mState.mastered) {
        mState.mastered = true;
        mState.badgeEarnedAt = isoNow();
        var allMsCount = getAllMilestones(bank).length;
        if (step < bank.MILESTONES.length) {
          var nextStep = step + 1;
          if (profile.milestones[nextStep]) profile.milestones[nextStep].unlocked = true;
          if (profile.currentStep === step) {
            profile.currentStep = nextStep;
            advanced = true;
          }
        } else if (step === bank.MILESTONES.length) {
          // Completed Step 10 -> unlock Secondary Reading Tracks AND Step 11 (PowerUp Bridge I)!
          var firstTryRate = mState.attempted ? (mState.firstTryRight / mState.attempted) : 0.7;
          var track = firstTryRate >= 0.85 ? 'advanced' : (firstTryRate >= 0.65 ? 'builder' : 'bridge');
          profile.secondaryHandoff = {
            track: track,
            info: bank.SECONDARY_TRACKS[track],
            unlockedAt: isoNow(),
          };
          unlockedSecondary = true;
          if (profile.milestones[11]) profile.milestones[11].unlocked = true;
        } else if (step < allMsCount) {
          var nextPu = step + 1;
          if (profile.milestones[nextPu]) profile.milestones[nextPu].unlocked = true;
          if (profile.currentStep === step) {
            profile.currentStep = nextPu;
            advanced = true;
          }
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

  function todayKey(now) {
    var d = now instanceof Date ? now : new Date();
    var pad = function (v) { return v < 10 ? '0' + v : String(v); };
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }

  function recordActiveSeconds(profile, deltaSec, now) {
    if (!profile) return 0;
    var add = Math.max(0, Math.min(300, Math.round(Number(deltaSec) || 0)));
    if (!add) return Number(profile.activeSeconds || 0);
    profile.activeSeconds = Math.max(0, Number(profile.activeSeconds) || 0) + add;
    profile.activeMinutes = Number((profile.activeSeconds / 60).toFixed(2));
    if (!profile.weeklyLog || typeof profile.weeklyLog !== 'object') profile.weeklyLog = {};
    var key = todayKey(now);
    profile.weeklyLog[key] = (Number(profile.weeklyLog[key]) || 0) + add;
    // Prune entries older than 30 days to keep backpacks tiny
    var keys = Object.keys(profile.weeklyLog).sort();
    if (keys.length > 30) {
      keys.slice(0, keys.length - 30).forEach(function (k) { delete profile.weeklyLog[k]; });
    }
    return profile.activeSeconds;
  }

  function getWeeklyUsage(profile, now) {
    var d = now instanceof Date ? now : new Date();
    var goalMin = Math.max(15, Math.min(120, Number(profile && profile.weeklyGoalMin) || 45));
    var log = (profile && profile.weeklyLog && typeof profile.weeklyLog === 'object') ? profile.weeklyLog : {};
    var sec7 = 0;
    for (var i = 0; i < 7; i += 1) {
      var day = new Date(d.getTime() - i * 86400000);
      sec7 += Number(log[todayKey(day)] || 0);
    }
    if (sec7 === 0 && profile && Number(profile.activeSeconds) > 0) {
      sec7 = Number(profile.activeSeconds);
    }
    var mins = Math.round(sec7 / 60);
    var pct = Math.min(100, Math.round((sec7 / (goalMin * 60)) * 100));
    var status = pct >= 100 ? 'met' : (pct >= 50 ? 'on_track' : 'needs_minutes');
    return {
      weeklySeconds: sec7,
      weeklyMinutes: mins,
      goalMin: goalMin,
      remainingMinutes: Math.max(0, goalMin - mins),
      pct: pct,
      met: pct >= 100,
      status: status,
    };
  }

  function recordCapstoneComplete(profile, step, rightCount, totalCount) {
    if (!profile) return false;
    var s = Math.max(1, Math.min(10, Math.round(Number(step) || 1)));
    if (!Array.isArray(profile.capstoneCompletedSteps)) profile.capstoneCompletedSteps = [];
    var passed = Number(rightCount) >= Math.max(1, Number(totalCount) - 1);
    if (passed && profile.capstoneCompletedSteps.indexOf(s) < 0) {
      profile.capstoneCompletedSteps.push(s);
    }
    profile.updatedAt = isoNow();
    return passed;
  }

  function buildCombinedStepItems(bank, step, extraItems) {
    var base = step <= 10
      ? bank.getItemsForStep(step)
      : (getPowerUp() ? getPowerUp().POWERUP_ITEMS.filter(function (it) { return it.step === step; }) : []);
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
    var stepItems = buildCombinedStepItems(bank, step, opts.extraItems);

    // Anti-frustration confidence pivot: pick an unflagged sibling strand item on this step first,
    // or a familiar confidence item from the previous step if needed.
    if (opts.confidencePivot) {
      var pivotCandidates = stepItems.filter(function (it) {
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

    var eligible = stepItems.filter(function (it) {
      return it.id !== excludeId && !doneSet[it.id] && !flaggedMap['step' + it.step + ':' + it.skillCode];
    });

    // Spaced retention check: if a previously mastered skill is due for its 7/14/30-day review,
    // mix it cleanly without demoting the learner's step.
    if (!opts.skipReviews) {
      var due = getDueReviews(profile, opts.now);
      if (due.length) {
        var dueRec = due[0];
        var duePool = buildCombinedStepItems(bank, dueRec.step, opts.extraItems);
        var matchItem = duePool.find(function (it) {
          return it.id === dueRec.itemId || (it.step === dueRec.step && it.skillCode === dueRec.skillCode);
        });
        if (matchItem && matchItem.id !== excludeId) {
          return Object.assign({}, matchItem, { _isSpacedReview: true });
        }
      }
    }

    if (eligible.length) {
      // Zero-Reading Audio-First K-1 preference: surface picture_sound_match items first on Steps 1-2
      if (opts.preferPictureFirst && step <= 2) {
        var picFirst = eligible.find(function (it) { return it.itemType === 'picture_sound_match'; });
        if (picFirst) return picFirst;
      }
      // Prefer an item from an incomplete required strand on this step for balanced Lexia-style coverage
      if (opts.balanceStrands) {
        var checklist = getStepStrandChecklist(profile, step);
        var unfinished = checklist.filter(function (c) { return !c.done; }).map(function (c) { return c.strand; });
        if (unfinished.length) {
          var balanced = eligible.find(function (it) { return unfinished.indexOf(it.strand) >= 0; });
          if (balanced) return balanced;
        }
      }
      return eligible[0];
    }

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
    var ms = getMilestoneAny(bank, step);
    var skillName = (stepOrAlert && stepOrAlert.skillName) || ms.targetPattern || ms.focus || ms.name;
    var extraWords = (stepOrAlert && Array.isArray(stepOrAlert.missedWords)) ? stepOrAlert.missedWords : [];
    var words = [];
    extraWords.forEach(function (w) { if (w && words.indexOf(w) < 0) words.push(w); });
    (ms.skillBuilderWords || []).forEach(function (w) { if (words.length < 10 && words.indexOf(w) < 0) words.push(w); });

    return {
      title: '1-Page Skill Builder: Step ' + ms.step + ' — ' + ms.name,
      step: ms.step,
      milestoneName: ms.name,
      cottageLandmark: ms.cottageLandmark || ms.worldTitle || ms.name,
      skillFocus: skillName,
      targetPattern: ms.targetPattern || ms.focus || '',
      iDoScript: ms.diCue || '',
      weDoPrompts: [
        'Point to the pattern in the first 3 words and say the sounds together slowly.',
        'Read each word across the row; stop and tap the pattern if a sound feels tricky.',
        'Have the student explain the rule in their own words before moving to the sentences.',
      ],
      youDoWords: words,
      sentences: Array.isArray(ms.skillBuilderSentences) ? ms.skillBuilderSentences.slice() : ['Read and explain each focus word in context with a partner.'],
      diStudioHref: buildDiLink(ms, { targetWord: words[0] || '' }),
      diStudioLabel: ms.diStudioLabel || 'Launch 5-min DI Studio',
      scopeNote: 'Informal practice sheet — not a standardized test or school grade.',
    };
  }

  // ==================== STANDARD PACKETS RESULT EXPORT (CSV + JSON) ====================

  // ==================== WAVE 6: ERROR-PATTERN DIAGNOSTICS, CERTIFICATES & BILINGUAL FAMILY NOTES ====================

  function analyzeErrorPatterns(profile) {
    if (!profile) return { totalMisses: 0, patterns: [] };
    var history = Array.isArray(profile.attemptHistory) ? profile.attemptHistory : [];
    var misses = history.filter(function (h) { return h && (!h.correct || h.helpLevel >= 2); });
    var buckets = Object.create(null);
    function bump(code, label, prescription, diHref, isL1) {
      if (!buckets[code]) {
        buckets[code] = { code: code, label: label, count: 0, prescription: prescription, diHref: diHref, isL1Transfer: Boolean(isL1) };
      }
      buckets[code].count += 1;
    }

    misses.forEach(function (m) {
      var step = Number(m.step || 1);
      var sk = String(m.skillCode || '').toLowerCase();
      if (m.l1TransferNote) {
        bump('l1_phonological_transfer', 'L1 Phonological Transfer (' + m.l1TransferNote + ')',
          'Start with 3 minutes of calm contrastive minimal-pair listening before assuming a phonics deficit.',
          'packets-make.html#teach=1', true);
      }
      if (step <= 3 && (sk.indexOf('vowel') >= 0 || sk.indexOf('cvc') >= 0 || sk.indexOf('short') >= 0 || m.strand === 'phonological')) {
        bump('medial_vowel_confusion', 'Short-Vowel & Sound Blending Precision',
          'Run a 5-minute Elkonin 3-box short-vowel contrast sort (a/e/i/o/u).',
          'packets-chain-teach.html', false);
      } else if (step === 4 || sk.indexOf('digraph') >= 0) {
        bump('digraph_voicing_confusion', 'Consonant Digraph Discrimination (sh / ch / th / wh / ck)',
          'Practice 5-minute mouth-position cues and digraph word chaining (ship -> shop -> chop).',
          'packets-chain-teach.html', false);
      } else if (step === 5 || sk.indexOf('blend') >= 0) {
        bump('consonant_blend_drop', 'Consonant Blend Segmentation',
          'Use 4-box sound mapping to keep both consonant sounds audible in blends (plan vs pan).',
          'packets-chain-teach.html', false);
      } else if (step === 6 || sk.indexOf('silent_e') >= 0 || sk.indexOf('vce') >= 0) {
        bump('silent_e_omission', 'Silent-e Long-Vowel Signal',
          'Practice 5-minute short-vs-long silent-e contrast cards (cap/cape, kit/kite, hop/hope).',
          'packets-chain-teach.html', false);
      } else if (step === 7 || step === 8) {
        bump('vowel_team_r_confusion', 'Vowel Teams, R-Controlled & Complex Patterns',
          'Sort target spelling patterns side-by-side (ai/ay, ee/ea, ar/or/er, oi/oy) in the Spelling DI Studio.',
          'packets-spelling-teach.html', false);
      } else if (step >= 9 || m.strand === 'structural') {
        bump('multisyllabic_chunking', 'Multisyllabic Division & Affix Peeling',
          'Model Spot-the-Vowel syllable breaks and Peel-the-Prefix/Suffix in the Morphology DI Studio.',
          'packets-morphology-teach.html', false);
      }
    });

    // Fluency automaticity diagnostic: accurate reader who needs calm phrasing / automaticity practice
    var fluStat = profile.strands && profile.strands.fluency;
    if (fluStat && fluStat.attempted >= 4 && !profile.untimedMode && Number(profile.fluencyFastCount || 0) < Math.floor(fluStat.attempted / 2)) {
      bump('fluency_automaticity_gap', 'Heart-Word & Phrased Reading Automaticity',
        'Pair 2-minute Heart-Word flash review with Phrase-Scoop rereading and an optional 1-minute oral reading check.',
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
    en: { title: 'Family Reading Progress Note', reader: 'Reader', weekly: 'Weekly reading practice', words: 'Words to notice together', workingOn: 'Currently building', gamesTitle: 'Three 2-minute home games (zero prep)', closing: 'Short, joyful reading moments add up every week!' },
    es: { title: 'Nota Familiar de Progreso en Lectura', reader: 'Lector', weekly: 'Práctica semanal de lectura', words: 'Palabras para observar juntos', workingOn: 'Practicando ahora', gamesTitle: 'Tres juegos de 2 minutos en casa (sin preparación)', closing: '¡Los momentos breves y alegres de lectura suman cada semana!' },
    ar: { title: 'ملاحظة عائلية حول تقدم القراءة', reader: 'القارئ', weekly: 'وقت القراءة الأسبوعي', words: 'كلمات للملاحظة معًا', workingOn: 'المهارة الحالية', gamesTitle: 'ثلاث ألعاب منزلية لمدة دقيقتين (بدون تحضير)', closing: 'دقائق القراءة اليومية القصيرة تصنع فرقًا كبيرًا كل أسبوع!' },
    so: { title: 'Qoraalka Horumarka Akhriska ee Qoyska', reader: 'Akhristaha', weekly: 'Waqtiga akhriska ee toddobaadka', words: 'Erayo la wada eego', workingOn: 'Hadda waxaa la baranayaa', gamesTitle: 'Saddex ciyaarood oo 2-daqiiqo ah oo guriga ah', closing: 'Daqiiqado gaaban oo akhris farxad leh ayaa toddobaad kasta wax weyn tara!' },
    fr: { title: 'Note Familiale de Progrès en Lecture', reader: 'Lecteur', weekly: 'Temps de lecture hebdomadaire', words: 'Mots à observer ensemble', workingOn: 'Compétence en cours', gamesTitle: 'Trois jeux de 2 minutes à la maison (sans préparation)', closing: 'Quelques minutes de lecture joyeuse chaque jour font toute la différence !' },
    pt: { title: 'Nota Familiar de Progresso em Leitura', reader: 'Leitor', weekly: 'Prática semanal de leitura', words: 'Palavras para observar juntos', workingOn: 'Praticando agora', gamesTitle: 'Três jogos de 2 minutos em casa (sem preparo)', closing: 'Momentos curtos e alegres de leitura fazem grande diferença toda semana!' },
    vi: { title: 'Ghi Chú Gia Đình Về Tiến Bộ Đọc', reader: 'Người đọc', weekly: 'Thời gian đọc trong tuần', words: 'Các từ cùng chú ý', workingOn: 'Kỹ năng đang luyện', gamesTitle: 'Ba trò chơi đọc 2 phút tại nhà', closing: 'Vài phút đọc sách vui vẻ mỗi ngày sẽ tạo nên tiến bộ lớn!' },
    ht: { title: 'Nòt Fanmi sou Pwogrè Lekti', reader: 'Lektè', weekly: 'Tan lekti pou semèn nan', words: 'Mo pou nou gade ansanm', workingOn: 'Konpetans n ap pratike kounye a', gamesTitle: 'Twa jwèt 2 minit lakay (san preparasyon)', closing: 'Ti moman lekti kè kontan chak jou pote gwo pwogrè!' },
    zh: { title: '家庭阅读进展便条', reader: '小读者', weekly: '本周阅读练习时间', words: '可以一起留意的词语', workingOn: '当前练习重点', gamesTitle: '三个两分钟家庭阅读小游戏（无需准备）', closing: '每天几分钟轻松愉快的阅读，每周都会带来显著进步！' },
    sw: { title: 'Taarifa ya Familia ya Maendeleo ya Kusoma', reader: 'Msomaji', weekly: 'Muda wa kusoma kwa wiki', words: 'Maneno ya kuangalia pamoja', workingOn: 'Ujuzi unaofanyiwa mazoezi sasa', gamesTitle: 'Michezo mitatu ya dakika 2 nyumbani', closing: 'Dakika chache za kusoma kwa furaha kila siku huleta maendeleo makubwa!' },
    fa: { title: 'یادداشت خانوادگی پیشرفت خواندن', reader: 'خواننده', weekly: 'زمان تمرین هفتگی خواندن', words: 'واژه‌هایی برای تمرین با هم', workingOn: 'مهارت در حال تمرین', gamesTitle: 'سه بازی دو دقیقه‌ای خواندن در خانه', closing: 'چند دقیقه خواندن آرام و شاد هر روز پیشرفت بزرگی می‌سازد!' },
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
        l1_transfer: h.l1TransferNote || '',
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
        l1_transfer: al.l1TransferNote || '',
      });
    });

    // Include latest Oral Reading Fluency (WCPM) checks so District Hub tracks read-aloud fluency too
    (profile && Array.isArray(profile.oralChecks) ? profile.oralChecks.slice(-3) : []).forEach(function (oc) {
      items.push({
        itemId: 'oral_step_' + oc.step,
        activity: 'pathway_oral_wcpm',
        word: oc.passageTitle,
        target: 'step_' + oc.step + ':oral_wcpm',
        correct: oc.accuracyPct >= 90,
        attempts: 1,
        sound: 'oral_wcpm',
        help_mode: 'standard',
        help_level: 0,
        steps_seen: 1,
        missed_sound: '',
        teach_kind: '',
        taught_from: 'fluency',
        wcpm: oc.wcpm,
        accuracy_pct: oc.accuracyPct,
      });
    });

    var currentMs = getMilestoneAny(bank, profile ? profile.currentStep : 1);
    var trackedSec = Number(profile && profile.activeSeconds) || 0;
    var activeMs = trackedSec > 0
      ? Math.max(15000, trackedSec * 1000)
      : Math.max(60000, Math.round((Number(profile && profile.activeMinutes) || Math.max(1, items.length)) * 60000));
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
      weeklyGoalMin: parsed.weeklyGoalMin,
    });
    base.activeMinutes = Math.max(0, Number(parsed.activeMinutes) || 0);
    base.activeSeconds = Math.max(0, Number(parsed.activeSeconds) || Math.round(base.activeMinutes * 60));
    base.weeklyLog = parsed.weeklyLog && typeof parsed.weeklyLog === 'object' ? parsed.weeklyLog : {};
    base.capstoneCompletedSteps = Array.isArray(parsed.capstoneCompletedSteps) ? parsed.capstoneCompletedSteps.slice(0, 18) : [];
    base.oralChecks = Array.isArray(parsed.oralChecks) ? parsed.oralChecks.slice(-50) : [];
    base.warmUpHistory = Array.isArray(parsed.warmUpHistory) ? parsed.warmUpHistory.slice(-20) : [];
    base.strictUnitGates = Boolean(parsed.strictUnitGates);
    base.naturalVoice = Boolean(parsed.naturalVoice);
    base.autoRead = Boolean(parsed.autoRead);
    base.slowPace = Boolean(parsed.slowPace);
    base.strandStepMastery = parsed.strandStepMastery && typeof parsed.strandStepMastery === 'object' ? parsed.strandStepMastery : {};
    base.skillRetention = parsed.skillRetention && typeof parsed.skillRetention === 'object' ? parsed.skillRetention : {};
    base.fluencyFastCount = Math.max(0, Number(parsed.fluencyFastCount) || 0);
    base.l1TransferFlags = Array.isArray(parsed.l1TransferFlags) ? parsed.l1TransferFlags.slice(0, 50) : [];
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
    evaluateL1Transfer: evaluateL1Transfer,
    getAllMilestones: getAllMilestones,
    getMilestoneAny: getMilestoneAny,
    getStepStrandChecklist: getStepStrandChecklist,
    getStepUnits: getStepUnits,
    recordOralReadingCheck: recordOralReadingCheck,
    scheduleRetention: scheduleRetention,
    getDueReviews: getDueReviews,
    recordOutcome: recordOutcome,
    recordActiveSeconds: recordActiveSeconds,
    getWeeklyUsage: getWeeklyUsage,
    recordCapstoneComplete: recordCapstoneComplete,
    resolveTeacherAlert: resolveTeacherAlert,
    selectNextItem: selectNextItem,
    buildSkillBuilderSheet: buildSkillBuilderSheet,
    analyzeErrorPatterns: analyzeErrorPatterns,
    buildMilestoneCertificate: buildMilestoneCertificate,
    buildFamilyProgressNote: buildFamilyProgressNote,
    buildTakeHomeResult: buildTakeHomeResult,
    exportBackpack: exportBackpack,
    importBackpack: importBackpack,
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.AlloReadingPathway = api;
}(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this)));
