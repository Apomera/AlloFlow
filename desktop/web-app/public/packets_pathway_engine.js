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
  var MAX_ORAL_CLIPS = 3;
  var MAX_ORAL_CLIP_SEC = 45;
  var MAX_ORAL_CLIP_DATAURL_LEN = 360000;
  var ORAL_CLIP_DATAURL_RE = /^data:audio\/(?:webm|ogg|mp4|mpeg|wav)(?:;[a-z0-9.=_-]+)*;base64,[A-Za-z0-9+/=]+$/i;
  var DISCLAIMER = 'Informal reading practice. Results stay here unless you save them, turn them in or use a connected district hub.';

  var returns = root && root.AlloPathwayReturns;
  if (!returns && typeof require === 'function') { try { returns = require('./packets_pathway_returns.js'); } catch (_) {} }
  if (!returns) {
    returns = {
      build: function (profile, win, opts, render) {
        var p = profile || {};
        var attempts = p.attemptHistory || [];
        var oral = p.oralChecks || [];
        return render({ through: p.returnSequence || 0, activeMs: Math.max(0, Number(p.activeSeconds) || 0) * 1000, finished: '', first: attempts[0] || oral[0], history: attempts, oral: oral });
      },
      hold: function () { return false; },
      markReturned: function () { return false; },
      restore: function (profile) {
        var all = (profile.attemptHistory || []).concat(profile.oralChecks || []);
        all.forEach(function (row) { if (row && row.seq == null) row.seq = ++profile.returnSequence; });
        return false;
      },
    };
  }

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

  function isPlainObject(v) {
    return Boolean(v && typeof v === 'object' && !Array.isArray(v));
  }

  function clampNonNegInt(v, max) {
    var n = Number(v);
    if (!Number.isFinite(n) || n <= 0) return 0;
    var r = Math.round(n);
    return max != null ? Math.min(max, r) : r;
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

  function parseTimestampMs(val) {
    if (typeof val === 'number' && Number.isFinite(val)) return val;
    if (val instanceof Date) {
      var dt = val.getTime();
      return Number.isFinite(dt) ? dt : NaN;
    }
    if (typeof val !== 'string') return NaN;
    var s = val.trim();
    if (!s) return NaN;
    var localMatch = /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::(\d{2})(?:\.(\d{1,3}))?)?$/.exec(s);
    if (localMatch) {
      var msPart = localMatch[7] ? Number((localMatch[7] + '000').slice(0, 3)) : 0;
      return new Date(
        Number(localMatch[1]),
        Number(localMatch[2]) - 1,
        Number(localMatch[3]),
        Number(localMatch[4]),
        Number(localMatch[5]),
        Number(localMatch[6] || 0),
        msPart
      ).getTime();
    }
    var parsed = Date.parse(s);
    return Number.isFinite(parsed) ? parsed : NaN;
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
      strictUnitGates: Boolean(opts.strictUnitGates),
      weeklyGoalMin: Math.max(15, Math.min(120, Number(opts.weeklyGoalMin) || 45)),
      activeMinutes: 0,
      activeSeconds: 0,
      weeklyLog: {},
      capstoneCompletedSteps: [],
      miniBooksCompleted: [],
      miniBookLog: [],
      oralChecks: [],
      oralClips: [],
      cerWrites: [],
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
      importedSessionIds: [],
      attemptHistory: [],
      returnSequence: 0,
      resultWindow: newResultWindow(0, 0, opts.now),
      placement: null,
      secondaryHandoff: null,
      updatedAt: isoNow(opts.now),
    };
  }

  // ==================== ADAPTIVE STAIRCASE PLACEMENT ====================

  function getPlacementItems(bank, step) {
    var n = Math.round(Number(step) || 1);
    var list = bank && typeof bank.getPlacementItemsForStep === 'function'
      ? bank.getPlacementItemsForStep(n) : [];
    if (Array.isArray(list) && list.length) return list;
    var pu = getPowerUp();
    if (pu && typeof pu.getPlacementItemsForStep === 'function') {
      var puList = pu.getPlacementItemsForStep(n);
      if (Array.isArray(puList) && puList.length) return puList;
    }
    if (pu && Array.isArray(pu.POWERUP_PLACEMENT_ITEMS)) {
      var filtered = pu.POWERUP_PLACEMENT_ITEMS.filter(function (it) { return it && it.step === n; });
      if (filtered.length) return filtered;
    }
    return [];
  }

  function getMaxPlacementStep(bank) {
    var all = getAllMilestones(bank);
    var highest = bank && Array.isArray(bank.MILESTONES) ? bank.MILESTONES.length : 10;
    for (var i = 0; i < all.length; i += 1) {
      var st = all[i] && all[i].step;
      if (st > highest && getPlacementItems(bank, st).length > 0) highest = st;
    }
    return highest;
  }

  function isStepSolid(sc) {
    return !!(sc && sc.total >= 2 && sc.right >= 2);
  }

  function secondaryTrackForStep(step, maxStep) {
    if (step >= 15) return 'advanced';
    if (step >= 13) return 'builder';
    if (step >= 11) return 'bridge';
    if (step >= 10 && maxStep <= 10) return 'builder';
    return null;
  }

  function drawPlacementTiebreaker(bank, session, step) {
    if (!bank || !session) return null;
    var used = session.usedItemIds || {};
    var pool = buildCombinedStepItems(bank, step);
    var valid = pool.filter(function (it) {
      if (!it || !it.id || used[it.id]) return false;
      var iType = it.itemType || 'mc';
      if (iType !== 'mc' && iType !== 'sentence_cloze') return false;
      if (!Array.isArray(it.choices) || it.choices.length < 2) return false;
      if (!Number.isInteger(it.answer) || it.answer < 0 || it.answer >= it.choices.length) return false;
      return it.choices.every(function (c) { return typeof c === 'string' && c.trim().length > 0; });
    });
    var chosen = valid.find(function (it) { return !it.guidedPreview; }) || valid[0] || null;
    if (!chosen) return null;
    return typeof bank.preparePracticeItem === 'function' ? bank.preparePracticeItem(chosen) : chosen;
  }

  var PLACEMENT_BAND_START = { k2: 1, g35: 3, g612: 11 };

  function createPlacementSession(startStep, options) {
    var bank = getBank();
    var opts = (startStep && typeof startStep === 'object') ? startStep : (options || {});
    var rawStart = (startStep && typeof startStep === 'object') ? opts.startStep : startStep;
    var availMax = getMaxPlacementStep(bank);
    var maxStep = opts.maxStep != null
      ? Math.max(1, Math.min(availMax, Math.round(Number(opts.maxStep) || availMax)))
      : availMax;
    var bandKey = typeof opts.band === 'string' ? opts.band.toLowerCase().trim() : '';
    var defaultStart = own(PLACEMENT_BAND_START, bandKey) ? PLACEMENT_BAND_START[bandKey] : 3;
    var s = Math.max(1, Math.min(maxStep, Math.round(Number(rawStart != null ? rawStart : defaultStart) || defaultStart)));
    var defaultMaxItems = maxStep > 10 ? 18 : 14;
    var maxItems = opts.maxItems != null ? Math.max(4, Math.min(22, Math.round(Number(opts.maxItems) || defaultMaxItems))) : defaultMaxItems;
    return {
      done: false,
      currentStep: s,
      maxStep: maxStep,
      band: bandKey || null,
      itemOffsetAtStep: 0,
      stepScores: {},
      stepOrder: [],
      responses: [],
      tiebreakerItems: {},
      usedItemIds: {},
      maxItems: maxItems,
      result: null,
    };
  }

  function getCurrentPlacementItem(session) {
    var bank = getBank();
    if (!bank || !session || session.done) return null;
    var pair = getPlacementItems(bank, session.currentStep);
    if (session.itemOffsetAtStep < pair.length) {
      return pair[session.itemOffsetAtStep] || null;
    }
    if (session.tiebreakerItems && session.tiebreakerItems[session.currentStep]) {
      return session.tiebreakerItems[session.currentStep];
    }
    return null;
  }

  function finalizePlacement(session, recommendedStep, reason, secondaryTrack) {
    var bank = getBank();
    var recStep = clampStep(recommendedStep, bank);
    var ms = getMilestoneAny(bank, recStep);
    var totalRight = session.responses.filter(function (r) { return r.correct; }).length;
    var resolvedTrack = secondaryTrack || (recStep >= 11 ? secondaryTrackForStep(recStep, session.maxStep || getMaxPlacementStep(bank)) : null);
    var secondaryReady = !!resolvedTrack;
    session.done = true;
    session.result = {
      recommendedStep: recStep,
      milestoneId: ms ? ms.id : ('step_' + recStep),
      milestoneName: ms ? ms.name : ('Step ' + recStep),
      cottageLandmark: ms ? (ms.cottageLandmark || ms.worldTitle || ms.name) : ('Step ' + recStep),
      itemsGiven: session.responses.length,
      totalRight: totalRight,
      checkedSteps: session.stepOrder.slice(),
      stepScores: JSON.parse(JSON.stringify(session.stepScores)),
      secondaryReady: secondaryReady,
      secondaryTrack: resolvedTrack || null,
      secondaryInfo: resolvedTrack && bank ? (bank.SECONDARY_TRACKS[resolvedTrack] || null) : null,
      skin: recStep >= 11 ? 'cards' : 'cottage',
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
    var maxStep = session.maxStep || getMaxPlacementStep(bank);
    if (!own(session.stepScores, step)) {
      session.stepScores[step] = { right: 0, total: 0 };
      session.stepOrder.push(step);
    }
    session.stepScores[step].total += 1;
    if (correct) session.stepScores[step].right += 1;
    if (!session.usedItemIds) session.usedItemIds = {};
    if (item.id) session.usedItemIds[item.id] = true;

    session.responses.push({
      itemId: item.id,
      step: step,
      strand: item.strand,
      choiceIndex: Number(choiceIndex),
      correct: correct,
    });

    // If first item in the pair at this step was answered, ask the second item unless maxItems reached.
    var pair = getPlacementItems(bank, step);
    if (session.itemOffsetAtStep + 1 < pair.length && session.responses.length < session.maxItems) {
      session.itemOffsetAtStep += 1;
      return { done: false, correct: correct, nextItem: getCurrentPlacementItem(session) };
    }

    var sc = session.stepScores[step];

    if (session.responses.length >= session.maxItems) {
      session.itemOffsetAtStep = 0;
      var bestAtCap = pickPlacementFromScores(session.stepScores, maxStep);
      return { done: true, correct: correct, result: finalizePlacement(session, bestAtCap.step, bestAtCap.reason, bestAtCap.secondaryTrack) };
    }

    // 1 of 2 on the calibrated pair -> give a clean 3rd tiebreaker item from this step before deciding!
    if (sc.total === pair.length && sc.right === 1) {
      var tieItem = drawPlacementTiebreaker(bank, session, step);
      if (tieItem) {
        if (!session.tiebreakerItems) session.tiebreakerItems = {};
        session.tiebreakerItems[step] = tieItem;
        session.itemOffsetAtStep = pair.length;
        return { done: false, correct: correct, nextItem: tieItem };
      }
    }

    // Completed evaluation for this step -> decide next step or finalize.
    session.itemOffsetAtStep = 0;

    if (isStepSolid(sc)) {
      if (step >= maxStep || (step === maxStep - 1 && maxStep >= 15)) {
        var topTrack = secondaryTrackForStep(maxStep, maxStep) || 'builder';
        var topMsg = maxStep >= 11
          ? ('Strong accuracy through Step ' + step + ' — placed into PowerUp & Secondary Reading Tracks.')
          : 'Strong accuracy through Step 10 — ready for Secondary Reading Tracks or Step 10 mastery review.';
        return {
          done: true,
          correct: correct,
          result: finalizePlacement(session, maxStep, topMsg, topTrack),
        };
      }
      var lowestMissedAbove = null;
      Object.keys(session.stepScores).forEach(function (k) {
        var kn = Number(k);
        if (kn > step && !isStepSolid(session.stepScores[k])) {
          if (lowestMissedAbove === null || kn < lowestMissedAbove) lowestMissedAbove = kn;
        }
      });
      var nextUp;
      if (lowestMissedAbove !== null) {
        nextUp = step + 1;
        if (nextUp >= lowestMissedAbove || own(session.stepScores, nextUp)) {
          var placeUp = Math.min(maxStep, lowestMissedAbove);
          return {
            done: true,
            correct: correct,
            result: finalizePlacement(
              session,
              placeUp,
              'Solid on Step ' + step + '; starting instruction at Step ' + placeUp + '.',
              placeUp >= 11 ? secondaryTrackForStep(placeUp, maxStep) : null
            ),
          };
        }
      } else {
        nextUp = Math.min(maxStep, step + 2);
        if (own(session.stepScores, nextUp)) {
          nextUp = Math.min(maxStep, step + 1);
          if (own(session.stepScores, nextUp)) {
            var resolved = pickPlacementFromScores(session.stepScores, maxStep);
            return { done: true, correct: correct, result: finalizePlacement(session, resolved.step, resolved.reason, resolved.secondaryTrack) };
          }
        }
      }
      session.currentStep = nextUp;
      return { done: false, correct: correct, nextItem: getCurrentPlacementItem(session) };
    }

    if (sc.right === 1) {
      // Instructional zone confirmed (1/3 or 1/2 without tiebreaker).
      // Always verify a skipped step directly below before finalizing!
      if (step > 1 && !own(session.stepScores, step - 1)) {
        session.currentStep = step - 1;
        return { done: false, correct: correct, nextItem: getCurrentPlacementItem(session) };
      }
      return {
        done: true,
        correct: correct,
        result: finalizePlacement(
          session,
          step,
          'Mixed accuracy at Step ' + step + ' — ideal starting zone for guided practice.',
          step >= 11 ? secondaryTrackForStep(step, maxStep) : null
        ),
      };
    }

    // 0 of 2 right -> step down unless already at Step 1 or step-1 was already solid.
    if (step <= 1) {
      return {
        done: true,
        correct: correct,
        result: finalizePlacement(session, 1, 'Starting at Step 1 (Listening & Rhyme) to build a calm foundation.'),
      };
    }
    var prevStep = step - 1;
    if (own(session.stepScores, prevStep) && isStepSolid(session.stepScores[prevStep])) {
      return {
        done: true,
        correct: correct,
        result: finalizePlacement(
          session,
          step,
          'Solid on Step ' + prevStep + '; starting instruction at Step ' + step + '.',
          step >= 11 ? secondaryTrackForStep(step, maxStep) : null
        ),
      };
    }
    var highestSolidBelow = 0;
    Object.keys(session.stepScores).forEach(function (k) {
      var kn = Number(k);
      if (kn < step && isStepSolid(session.stepScores[k]) && kn > highestSolidBelow) {
        highestSolidBelow = kn;
      }
    });
    var nextDown;
    if (highestSolidBelow > 0) {
      nextDown = prevStep;
      while (nextDown > highestSolidBelow && own(session.stepScores, nextDown)) nextDown -= 1;
      if (nextDown <= highestSolidBelow) {
        return {
          done: true,
          correct: correct,
          result: finalizePlacement(
            session,
            step,
            'Solid on Step ' + highestSolidBelow + '; starting instruction at Step ' + step + '.',
            step >= 11 ? secondaryTrackForStep(step, maxStep) : null
          ),
        };
      }
    } else {
      nextDown = step >= 3 && !own(session.stepScores, step - 2) ? (step - 2) : prevStep;
      while (nextDown >= 1 && own(session.stepScores, nextDown)) nextDown -= 1;
      if (nextDown < 1) {
        var fallbackDown = pickPlacementFromScores(session.stepScores, maxStep);
        return { done: true, correct: correct, result: finalizePlacement(session, fallbackDown.step, fallbackDown.reason, fallbackDown.secondaryTrack) };
      }
    }
    session.currentStep = Math.max(1, nextDown);
    return { done: false, correct: correct, nextItem: getCurrentPlacementItem(session) };
  }

  function pickPlacementFromScores(stepScores, maxStep) {
    var highestSolid = 0;
    var lowestGap = null;
    for (var s = 1; s <= maxStep; s += 1) {
      if (!own(stepScores, s)) continue;
      var sc = stepScores[s];
      if (isStepSolid(sc)) {
        highestSolid = s;
      } else if (sc.total >= 2 || sc.right === 0) {
        if (lowestGap === null) lowestGap = s;
      }
    }
    if (highestSolid >= maxStep && lowestGap === null) {
      var topTrack = secondaryTrackForStep(maxStep, maxStep) || 'builder';
      return {
        step: maxStep,
        secondaryTrack: topTrack,
        reason: 'Strong accuracy through Step ' + maxStep + ' — ready for ' + (maxStep >= 11 ? 'PowerUp & Secondary Reading Tracks.' : 'Secondary Tracks.'),
      };
    }
    if (lowestGap !== null) {
      return {
        step: lowestGap,
        secondaryTrack: lowestGap >= 11 ? secondaryTrackForStep(lowestGap, maxStep) : null,
        reason: 'Starting at Step ' + lowestGap + ' based on check responses.',
      };
    }
    var target = Math.min(maxStep, highestSolid + 1);
    var track = target >= 11 ? secondaryTrackForStep(target, maxStep) : (highestSolid >= 10 && maxStep <= 10 ? 'builder' : null);
    return {
      step: target,
      secondaryTrack: track,
      reason: 'Starting at Step ' + target + ' right after your solid step.',
    };
  }

  // ==================== EXTERNAL PACKETS AUTO-PLACEMENT ====================

  function placeFromExternalSession(parsedSession) {
    var bank = getBank();
    if (!parsedSession || typeof parsedSession !== 'object') return null;
    var items = Array.isArray(parsedSession.items) ? parsedSession.items : [];
    var measure = String(parsedSession.measure || (parsedSession.score && parsedSession.score.measure) || (parsedSession.packet && parsedSession.packet.measure) || '').toLowerCase();
    var hasAct = function (name) {
      return items.some(function (it) { return it && String(it.activity || '').toLowerCase() === name; });
    };
    var isItemCorrect = function (it) {
      return it && (it.correct === true || it.correct === 1 || String(it.correct).toLowerCase() === 'true' || String(it.correct) === '1');
    };
    var isScoredItem = function (it) {
      return it && it.practice !== true && it.scored !== false;
    };

    // 1. Word Reading Check (CAT) -> maps CAT Tiers 1..8 directly onto Pathway Steps 3..10 (or Step 11 PowerUp when mastered)
    if (measure === 'word_reading_cat' || hasAct('word_reading_cat')) {
      var tierStats = {};
      var catRight = 0;
      var catTotal = 0;
      items.filter(isScoredItem).forEach(function (it) {
        var m = /tier[_\s-]?(\d+)/i.exec(String(it.sound || it.item || it.pattern || it.part || it.word || ''));
        var tNum = Number(it.tier || (m ? m[1] : 0));
        if (tNum >= 1 && tNum <= 8) {
          if (!tierStats[tNum]) tierStats[tNum] = { right: 0, total: 0 };
          tierStats[tNum].total += 1;
          catTotal += 1;
          if (isItemCorrect(it)) {
            tierStats[tNum].right += 1;
            catRight += 1;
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
      // Also check score summary if present (including summary-only score.value === 8!)
      var scoreVal = parsedSession.score && Number(parsedSession.score.value);
      if (teachTier === null && Number.isFinite(scoreVal) && scoreVal >= 1) {
        var scoreTier = Math.round(scoreVal);
        if (scoreTier < 8) teachTier = scoreTier + 1;
        else highestChecked = Math.max(highestChecked, 8);
      }
      if (teachTier === 1 && tierStats[1] && tierStats[1].total > 0 && (tierStats[1].right / tierStats[1].total) < 0.5) {
        return buildExternalPlacementResult(bank, 2, 'word_reading_cat', 'Word Reading Check showed Step 1 CVC needs sound-blending support — starting at Step 2 (Sounds & Letters).', null);
      }
      if (teachTier !== null) {
        var mappedStep = clampStep(teachTier + 2, bank);
        return buildExternalPlacementResult(bank, mappedStep, 'word_reading_cat', 'Placed directly from Word Reading Check (CAT Tier ' + teachTier + ' -> Pathway Step ' + mappedStep + ').', null);
      }
      if (highestChecked >= 8) {
        var summaryTotal = parsedSession.score && Number(parsedSession.score.total);
        var summaryRight = parsedSession.score && Number(parsedSession.score.right);
        var catAcc = catTotal > 0 ? (catRight / catTotal) : (summaryTotal > 0 && Number.isFinite(summaryRight) ? (summaryRight / summaryTotal) : 0);
        var catTrack = catAcc >= 0.9 ? 'advanced' : 'builder';
        var catTopStep = getPowerUp() && getAllMilestones(bank).length >= 11 ? 11 : 10;
        return buildExternalPlacementResult(
          bank,
          catTopStep,
          'word_reading_cat',
          catTopStep >= 11
            ? 'All 8 Word Reading Check steps were solid — starting at Step 11 (PowerUp Bridge I) with Secondary Reading Tracks.'
            : 'All 8 Word Reading Check steps were solid — ready for Step 10 or Secondary Reading Tracks.',
          catTrack
        );
      }
      if (highestChecked >= 1) {
        var nextCatStep = clampStep(highestChecked + 3, bank);
        return buildExternalPlacementResult(bank, nextCatStep, 'word_reading_cat', 'Solid through CAT Tier ' + highestChecked + ' — starting at Pathway Step ' + nextCatStep + '.', null);
      }
      return buildExternalPlacementResult(bank, 3, 'word_reading_cat', 'Placed at Step 3 (Short Vowel Words) from Word Reading Check.', null);
    }

    // 2. Sound Skills Check -> Steps 1, 2, or 3
    if (measure === 'sound_skills_check' || measure === 'sound_check' || hasAct('sound_check') || hasAct('sound_skills_check')) {
      var soundItems = items.filter(isScoredItem);
      var right = soundItems.filter(isItemCorrect).length;
      var total = soundItems.length;
      if (total === 0 && parsedSession.score && Number(parsedSession.score.total) > 0) {
        total = Math.round(Number(parsedSession.score.total));
        right = Math.max(0, Math.min(total, Math.round(Number(parsedSession.score.right) || 0)));
      }
      var acc = total ? right / total : 0;
      var targetStep = acc < 0.75 ? 1 : (acc >= 0.95 && total >= 4 ? 3 : 2);
      return buildExternalPlacementResult(bank, targetStep, 'sound_skills_check', 'Placed from Sound Skills Check (' + right + ' of ' + total + ' right -> Step ' + targetStep + ').', null);
    }

    // 3. 3-Strand Secondary Placement -> PowerUp Steps 11/13/15 (or Step 8 if CAT recommended)
    if (measure === 'hs_reading_placement' || hasAct('hs_placement_summary') || hasAct('hs_placement_item')) {
      var reader = root && root.AlloPacketResults;
      if (!reader && typeof require === 'function') reader = require('./packets_results_reader.js');
      var check = reader && reader.secondaryPlacement && reader.secondaryPlacement([parsedSession]);
      if (check) {
        var maxMs = getAllMilestones(bank).length || 10;
        var trackStart = own(TRACK_START, check.overallTrack) ? TRACK_START[check.overallTrack] : 11;
        var start = check.catNudge ? 8 : Math.min(maxMs, trackStart);
        var detail = buildExternalPlacementResult(bank, start, 'hs_reading_placement',
          'Saved a separate starting point for each skill sampled. ' +
          (check.catNudge ? 'Try a short decoding check alongside your other reading.' : 'Choose a skill or try them together.'),
          check.overallTrack);
        detail.secondaryStrands = check.strands;
        return detail;
      }
      var summaryItem = items.find(function (it) { return it && String(it.activity || '').toLowerCase() === 'hs_placement_summary'; });
      var raw = summaryItem ? String(summaryItem.word || summaryItem.pattern || summaryItem.notes || '') : '';
      var recCat = /recommend[_\s-]?cat|cat_check|bridge/i.test(raw) && /cat/i.test(raw);
      var trackMatch = /\b(bridge|builder|advanced)\b/i.exec(raw);
      if (!trackMatch && !recCat) return null;
      var track = trackMatch ? trackMatch[1].toLowerCase() : 'builder';
      if (recCat) {
        return buildExternalPlacementResult(bank, 8, 'hs_reading_placement', 'Secondary placement recommended a foundational decoding check — starting at Step 8 (Complex Patterns) before Secondary Tracks.', 'bridge');
      }
      var directStep = Math.min(getAllMilestones(bank).length || 10, own(TRACK_START, track) ? TRACK_START[track] : 11);
      return buildExternalPlacementResult(bank, directStep, 'hs_reading_placement', 'Placed from 3-Strand Placement into ' + (bank && bank.SECONDARY_TRACKS[track] ? bank.SECONDARY_TRACKS[track].label : track) + '.', track);
    }

    // Shared helpers for Wave 1-80 external session placement (SoR Phonics, Elementary Comp, Maze, Literacy CBM)
    var scoredItems = items.filter(isScoredItem);
    var scoredRight = scoredItems.filter(isItemCorrect).length;
    var scoredTotal = scoredItems.length;
    if (scoredTotal === 0 && parsedSession.score && Number(parsedSession.score.total) > 0) {
      scoredTotal = Math.round(Number(parsedSession.score.total));
      scoredRight = Math.max(0, Math.min(scoredTotal, Math.round(Number(parsedSession.score.right) || 0)));
    }
    var sessionAcc = scoredTotal > 0 ? (scoredRight / scoredTotal) : null;
    var metaHay = [
      measure,
      parsedSession.zone || '',
      parsedSession.lessonId || '',
      parsedSession.lessonTitle || '',
      parsedSession.packet && parsedSession.packet.id || '',
      parsedSession.packet && parsedSession.packet.zone || '',
      parsedSession.packet && parsedSession.packet.title || '',
    ].concat(items.slice(0, 8).map(function (it) {
      return it ? [it.itemId || '', it.target || '', it.pattern || '', it.sound || '', it.word || ''].join(' ') : '';
    })).join(' ').toLowerCase();

    var inferPhonicsStepHint = function () {
      var explicitStep = Number(parsedSession.step || (parsedSession.packet && (parsedSession.packet.pathwayStep || parsedSession.packet.step)) || 0);
      if (Number.isInteger(explicitStep) && explicitStep >= 2 && explicitStep <= 10) return explicitStep;
      if (/multisyll|affix|prefix|suffix|root/.test(metaHay)) return 10;
      if (/two[_\s-]?syl|vccv|c[_\s-]?le|syllable/.test(metaHay)) return 9;
      if (/diphthong|soft[_\s-]?cg|tch|dge|oi[_\s-]?oy|ou[_\s-]?ow/.test(metaHay)) return 8;
      if (/vowel[_\s-]?team|r[_\s-]?control|bossy[_\s-]?r|ai[_\s-]?ay|ee[_\s-]?ea/.test(metaHay)) return 7;
      if (/silent[_\s-]?e|vce|magic[_\s-]?e|long[_\s-]?vowel/.test(metaHay)) return 6;
      if (/blend|ccvc|cvcc/.test(metaHay)) return 5;
      if (/digraph|floss|sh[_\s-]?ch|ck/.test(metaHay)) return 4;
      if (/cvc|short[_\s-]?vowel/.test(metaHay)) return 3;
      return 0;
    };

    // 4. Wave 1-80 Phonics Science of Reading returns (heart_words, word_chain, sound_box_dictation, decodable_transfer)
    var sorMatches = [
      { key: 'sound_box_dictation', label: 'Sound-Box Dictation', match: measure === 'sound_box_dictation' || measure === 'sound_box_dictation_items' || hasAct('sound_box_dictation'), baseStep: 3, hiStep: 5 },
      { key: 'word_chain', label: 'Word Chaining', match: measure === 'word_chain' || measure === 'word_chain_items' || hasAct('word_chain'), baseStep: 3, hiStep: 5 },
      { key: 'heart_words', label: 'Heart Words', match: measure === 'heart_words' || measure === 'heart_words_items' || hasAct('heart_words'), baseStep: 3, hiStep: 5 },
      { key: 'decodable_transfer', label: 'Decodable Text Transfer', match: measure === 'decodable_transfer' || hasAct('decodable_transfer'), baseStep: 4, hiStep: 6 },
    ];
    var sorHit = sorMatches.find(function (m) { return m.match; });
    if (sorHit) {
      var accVal = sessionAcc != null ? sessionAcc : 0.7;
      var hintStep = inferPhonicsStepHint();
      var sorStep;
      if (hintStep >= 2) {
        sorStep = accVal < 0.75 ? hintStep : (accVal >= 0.9 ? Math.min(10, hintStep + 1) : hintStep);
      } else {
        sorStep = accVal < 0.70 ? sorHit.baseStep : (accVal < 0.85 ? sorHit.baseStep + 1 : sorHit.hiStep);
      }
      var pctTxt = scoredTotal > 0 ? (scoredRight + ' of ' + scoredTotal + ' right, ' + Math.round(accVal * 100) + '%') : 'completed';
      return buildExternalPlacementResult(
        bank,
        sorStep,
        sorHit.key,
        'Placed from ' + sorHit.label + ' (' + pctTxt + ' -> Step ' + sorStep + ').',
        null
      );
    }

    // 5. Literacy CBM returns (ORF / WCPM, NWF, LNF, RAN)
    var pickFiniteRate = function () {
      var cands = [
        parsedSession.score && parsedSession.score.score,
        parsedSession.score && parsedSession.score.value,
        parsedSession.value,
        parsedSession.wcpm,
      ];
      for (var ci = 0; ci < cands.length; ci += 1) {
        var v = cands[ci];
        if (v !== null && v !== undefined && v !== '' && typeof v !== 'boolean' && Number.isFinite(Number(v))) {
          return Number(v);
        }
      }
      return NaN;
    };
    var cbmRate = pickFiniteRate();
    var isCbmOrf = measure === 'cbm_orf' || measure === 'cbm_orf_wcpm' || measure === 'orf' || measure === 'wcpm' || hasAct('cbm_orf');
    var isCbmNwf = measure === 'cbm_nwf' || measure === 'cbm_nwf_cls' || measure === 'nwf' || hasAct('cbm_nwf');
    var isCbmLnf = measure === 'cbm_lnf' || measure === 'cbm_lnf_lpm' || measure === 'lnf' || hasAct('cbm_lnf');
    var isCbmRan = measure === 'cbm_ran' || measure === 'cbm_ran_sec' || measure === 'cbm_ran_ipm' || measure === 'ran' || hasAct('cbm_ran');
    if (isCbmLnf) {
      var lnfRate = Number.isFinite(cbmRate) ? cbmRate : 25;
      var lnfStep = lnfRate < 25 ? 1 : (lnfRate < 40 ? 2 : 3);
      return buildExternalPlacementResult(bank, lnfStep, 'cbm_lnf', 'Placed from Letter Naming Fluency (' + Math.round(lnfRate) + ' LPM -> Step ' + lnfStep + ').', null);
    }
    if (isCbmRan) {
      var isRanSec = measure === 'cbm_ran_sec' || (parsedSession.score && String(parsedSession.score.unit || '').toLowerCase() === 'seconds');
      var ranRate = Number.isFinite(cbmRate) ? cbmRate : (isRanSec ? 50 : 55);
      var ranStep = isRanSec
        ? (ranRate > 55 ? 2 : (ranRate > 40 ? 3 : 4))
        : (ranRate < 45 ? 2 : (ranRate < 65 ? 3 : 4));
      return buildExternalPlacementResult(bank, ranStep, 'cbm_ran', 'Placed from Rapid Naming (' + Math.round(ranRate) + (isRanSec ? 's' : ' IPM') + ' -> Step ' + ranStep + ').', null);
    }
    if (isCbmNwf) {
      var nwfRate = Number.isFinite(cbmRate) ? cbmRate : 35;
      var nwfStep = nwfRate < 28 ? 2 : (nwfRate < 45 ? 3 : (nwfRate < 65 ? 4 : 5));
      return buildExternalPlacementResult(bank, nwfStep, 'cbm_nwf', 'Placed from Nonsense Word Fluency (' + Math.round(nwfRate) + ' CLS/min -> Step ' + nwfStep + ').', null);
    }
    if (isCbmOrf) {
      var orfRate = Number.isFinite(cbmRate) ? cbmRate : 60;
      var orfStep = orfRate < 45 ? 4 : (orfRate < 75 ? 6 : (orfRate < 105 ? 8 : (orfRate < 130 ? 10 : 11)));
      var orfTrack = orfStep >= 11 ? 'bridge' : null;
      return buildExternalPlacementResult(bank, orfStep, 'cbm_orf', 'Placed from Oral Reading Fluency (' + Math.round(orfRate) + ' WCPM -> Step ' + orfStep + ').', orfTrack);
    }

    // 6. Maze Reading returns (Elementary 2-3 / 4-5 & Secondary 6-12)
    if (measure === 'maze' || measure === 'maze_reading' || measure === 'maze_correct_3m' || measure === 'cbm_maze' || hasAct('maze_reading')) {
      var mazeCorrect = Number.isFinite(cbmRate) ? cbmRate : scoredRight;
      var mazeAcc = sessionAcc != null ? sessionAcc : (mazeCorrect >= 16 ? 0.9 : (mazeCorrect >= 10 ? 0.78 : 0.65));
      var mazeStep = 7;
      var mazeTrack = null;
      if (/g2_?3|elem_?23|grade\s*2|grade\s*3/.test(metaHay)) {
        mazeStep = (mazeAcc < 0.70 || (scoredTotal === 0 && mazeCorrect < 8)) ? 5 : ((mazeAcc < 0.85 || (scoredTotal === 0 && mazeCorrect < 14)) ? 6 : 7);
      } else if (/g4_?5|elem_?45|grade\s*4|grade\s*5/.test(metaHay)) {
        mazeStep = (mazeAcc < 0.70 || (scoredTotal === 0 && mazeCorrect < 10)) ? 7 : ((mazeAcc < 0.85 || (scoredTotal === 0 && mazeCorrect < 16)) ? 8 : 9);
      } else if (/g6_?8|g9_?12|hilo|middle|high/.test(metaHay)) {
        if (mazeAcc < 0.70 || (scoredTotal === 0 && mazeCorrect < 12)) {
          mazeStep = 8;
        } else if (mazeAcc < 0.85 || (scoredTotal === 0 && mazeCorrect < 20)) {
          mazeStep = 11;
          mazeTrack = 'bridge';
        } else {
          mazeStep = 13;
          mazeTrack = 'builder';
        }
      } else {
        mazeStep = mazeAcc < 0.70 ? 6 : (mazeAcc < 0.85 ? 8 : 9);
      }
      var mazeDesc = scoredTotal > 0 ? (scoredRight + ' of ' + scoredTotal + ' right') : (Math.round(mazeCorrect) + ' correct');
      return buildExternalPlacementResult(bank, mazeStep, 'maze_reading', 'Placed from Maze Reading (' + mazeDesc + ' -> Step ' + mazeStep + ').', mazeTrack);
    }

    // 7. Elementary & Guided Comprehension returns (elem_23, elem_45, hilo, ms, hs)
    if (measure === 'comprehension' || measure === 'guided_comprehension' || measure === 'comp_passage' || measure === 'comp_passage_item' || hasAct('comp_passage_item')) {
      var compAcc = sessionAcc != null ? sessionAcc : 0.75;
      var compStep = 7;
      var compTrack = null;
      var compLabel = 'Guided Comprehension';
      if (/elem_?23|comp_elem23/.test(metaHay)) {
        compLabel = 'Elementary Comprehension (Early)';
        compStep = compAcc < 0.70 ? 5 : (compAcc < 0.85 ? 6 : 7);
      } else if (/elem_?45|comp_elem45/.test(metaHay)) {
        compLabel = 'Elementary Comprehension (Upper)';
        compStep = compAcc < 0.70 ? 7 : (compAcc < 0.85 ? 8 : 9);
      } else if (/\bhilo\b/.test(metaHay)) {
        compStep = compAcc < 0.70 ? 8 : 11;
        compTrack = compStep >= 11 ? 'bridge' : null;
      } else if (/\bms\b|comp_ms_/.test(metaHay)) {
        compStep = compAcc < 0.70 ? 9 : (compAcc < 0.85 ? 11 : 13);
        compTrack = compStep >= 13 ? 'builder' : (compStep >= 11 ? 'bridge' : null);
      } else if (/\bhs\b|comp_hs_/.test(metaHay)) {
        compStep = compAcc < 0.70 ? 11 : (compAcc < 0.85 ? 13 : 15);
        compTrack = compStep >= 15 ? 'advanced' : (compStep >= 13 ? 'builder' : 'bridge');
      } else {
        compStep = compAcc < 0.70 ? 6 : (compAcc < 0.85 ? 8 : 9);
      }
      var compPct = scoredTotal > 0 ? (scoredRight + ' of ' + scoredTotal + ' right, ' + Math.round(compAcc * 100) + '%') : 'completed';
      return buildExternalPlacementResult(bank, compStep, 'comp_passage_item', 'Placed from ' + compLabel + ' (' + compPct + ' -> Step ' + compStep + ').', compTrack);
    }

    return null;
  }

  function buildExternalPlacementResult(bank, step, sourceKind, reason, secondaryTrack) {
    var s = clampStep(step, bank);
    var ms = getMilestoneAny(bank, s);
    return {
      sourceKind: sourceKind,
      recommendedStep: s,
      milestoneId: ms ? ms.id : ('step_' + s),
      milestoneName: ms ? ms.name : ('Step ' + s),
      cottageLandmark: ms ? (ms.cottageLandmark || ms.worldTitle || ms.name) : ('Step ' + s),
      secondaryReady: !!secondaryTrack,
      secondaryTrack: secondaryTrack || null,
      secondaryInfo: secondaryTrack && bank ? (bank.SECONDARY_TRACKS[secondaryTrack] || null) : null,
      skin: s >= 11 ? 'cards' : 'cottage',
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
      var mlIdx = (submission && typeof submission === 'object' && submission.choiceIndex != null)
        ? Number(submission.choiceIndex)
        : Number(submission);
      return mlIdx === item.microLesson.checkAnswer;
    }
    var iType = item && item.itemType ? item.itemType : 'mc';
    if ((iType === 'sound_box_map' || iType === 'elkonin_sound_tap') && submission && typeof submission === 'object' && Array.isArray(submission.tileValues)) {
      var expectedBoxes = Array.isArray(item.boxes) ? item.boxes : [];
      if (submission.tileValues.length !== expectedBoxes.length) return false;
      if (iType === 'elkonin_sound_tap' && submission.tappedCount != null && Number(submission.tappedCount) !== expectedBoxes.length) return false;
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
      var gotBreaks = submission.breakIndices.map(function (n) { return Number(n); }).filter(function (n) { return Number.isFinite(n); }).sort(function (a, b) { return a - b; });
      var matchesBreakSet = function (target) {
        if (!Array.isArray(target) || gotBreaks.length !== target.length) return false;
        var sorted = target.map(function (n) { return Number(n); }).sort(function (a, b) { return a - b; });
        for (var fb = 0; fb < sorted.length; fb += 1) {
          if (gotBreaks[fb] !== sorted[fb]) return false;
        }
        return true;
      };
      if (matchesBreakSet(item.expectedBreaks)) return true;
      if (Array.isArray(item.acceptableBreaks)) {
        for (var ab = 0; ab < item.acceptableBreaks.length; ab += 1) {
          if (matchesBreakSet(item.acceptableBreaks[ab])) return true;
        }
      }
      return false;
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
    if (iType === 'text_evidence_click' && submission && typeof submission === 'object' && submission.sentenceIndex != null) {
      return Number(submission.sentenceIndex) === Number(item.evidenceIndex);
    }
    if (iType === 'morpheme_tile_build' && submission && typeof submission === 'object' && Array.isArray(submission.morphemes)) {
      var expM = Array.isArray(item.expectedMorphemes) ? item.expectedMorphemes : [];
      if (submission.morphemes.length !== expM.length) return false;
      for (var mi = 0; mi < expM.length; mi += 1) {
        var expTxt = typeof expM[mi] === 'string' ? expM[mi] : (expM[mi] && expM[mi].text);
        if (String(submission.morphemes[mi] || '').trim().toLowerCase() !== String(expTxt || '').trim().toLowerCase()) return false;
      }
      return true;
    }
    if (iType === 'organizer_slot_match' && submission && typeof submission === 'object' && submission.slotAssignments && typeof submission.slotAssignments === 'object') {
      var expSlots = Array.isArray(item.slots) ? item.slots : [];
      if (!expSlots.length) return false;
      return expSlots.every(function (sl) {
        return String(submission.slotAssignments[sl.id] || '').trim() === String(sl.expectedCardId || '').trim();
      });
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

  function escapeRegexToken(str) {
    return String(str || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function hasCleanOrthographicCluster(word, kind) {
    var w = String(word || '').toLowerCase().replace(/[^a-z]/g, '');
    if (!w || w.length < 3) return false;
    var collapsed = w
      .replace(/igh/g, 'V')
      .replace(/tch|dge/g, 'C')
      .replace(/sh|ch|th|wh|ck|ng|qu|ph|kn|wr/g, 'C')
      .replace(/[aeiou]r/g, 'V')
      .replace(/aw|au|ew|ow|oy|ay|oi|ou|oo|ee|ea|ai|oa/g, 'V')
      .replace(/([bcdfghjklmnpqrstvwxz])\1/g, '$1');
    if (kind === 'initial-s') return /^s[bcdfghjklmnpqrstvwxzC]/.test(collapsed);
    if (kind === 'initial') return /^[bcdfghjklmnpqrstvwxzC]{2,}[aeiouyV]/.test(collapsed);
    if (kind === 'final') return /[aeiouyV][bcdfghjklmnpqrstvwxzC]{2,}$/.test(collapsed);
    if (kind === 'either') {
      return /^[bcdfghjklmnpqrstvwxzC]{2,}[aeiouyV]/.test(collapsed)
        || /[aeiouyV][bcdfghjklmnpqrstvwxzC]{2,}$/.test(collapsed);
    }
    return false;
  }

  var SECONDARY_L1_NAMES = {
    es: 'Spanish',
    ar: 'Arabic',
    zh: 'Mandarin',
    vi: 'Vietnamese',
    pt: 'Portuguese (Brazil)',
    fr: 'French',
    ht: 'Haitian Creole',
    so: 'Somali',
    fa: 'Dari / Farsi',
    sw: 'Swahili',
  };

  var SECONDARY_L1_COGNATES = {
    es: {
      id: 'es-sec-cognate',
      label: 'Latin & Greek academic cognates',
      examplePair: 'reconstruct / reconstruir · transport / transportar',
      note: 'Spanish shares thousands of Latin and Greek academic roots and affixes (re-, con-, trans-, -tion/-ción, -able). Connecting English morphemes to Spanish cognates supports academic vocabulary; double-check occasional false cognates in context.',
      studentTip: 'Cognate bridge (Spanish): spot familiar Latin or Greek roots and endings shared with Spanish (such as re-, trans-, -tion/-ción).',
    },
    pt: {
      id: 'pt-sec-cognate',
      label: 'Latin & Greek academic cognates',
      examplePair: 'construct / construir · chronology / cronologia',
      note: 'Portuguese shares extensive Latin and Greek academic roots and suffixes (-tion/-ção, -ity/-idade, -able/-ável). Linking unfamiliar academic words to Portuguese cognates speeds meaning access.',
      studentTip: 'Cognate bridge (Portuguese): check whether the root or ending matches a familiar Portuguese word (-ção, -idade, -ável).',
    },
    fr: {
      id: 'fr-sec-cognate',
      label: 'Latin & Greek academic cognates',
      examplePair: 'interpret / interpréter · significant / significatif',
      note: 'French shares broad Latin and Greek academic vocabulary with English (pre-, re-, dis-, -tion, -able, -ity). Verify meaning in the sentence to catch subtle false cognates.',
      studentTip: 'Cognate bridge (French): connect familiar Latin or Greek word parts to French cognates and verify meaning in context.',
    },
    ht: {
      id: 'ht-sec-cognate',
      label: 'Romance & Latin academic cognates',
      examplePair: 'transport / transpòte · information / enfòmasyon',
      note: 'Haitian Creole shares many French- and Latin-derived academic roots (transpòte, konstwi, enfòmasyon). Linking prefixes and roots to related Haitian Creole words unlocks academic vocabulary.',
      studentTip: 'Cognate bridge (Haitian Creole): link Latin roots and endings to familiar Haitian Creole words and check sentence clues.',
    },
  };

  var SECONDARY_L1_SYNTAX = {
    sva: {
      es: { label: 'Subject-verb agreement across phrases', examplePair: 'The list of dates is ready', note: 'Spanish allows flexible subject placement and omitted subject pronouns; cover intervening prepositional phrases in English to match the core subject and verb.' },
      ar: { label: 'Subject-verb agreement & plural forms', examplePair: 'The collection of charts reveals', note: 'Arabic verb agreement varies by word order and collective plurals; isolate the single core English head noun before choosing the verb.' },
      zh: { label: 'Third-person singular verb endings (-s)', examplePair: 'Each buoy transmits / Buoys transmit', note: 'Mandarin verbs do not inflect for person or number, so English third-person -s agreement across prepositional phrases benefits from explicit checking.' },
      vi: { label: 'Verb tense & number inflections (-s/-ed)', examplePair: 'The report shows / Reports show', note: 'Vietnamese verbs do not add -s or -ed endings; isolate the main English subject and time signal to verify the verb form.' },
      pt: { label: 'Subject-verb agreement across clauses', examplePair: 'Each of the results indicates', note: 'Portuguese marks agreement differently across long phrases; cover words after "of" so the English verb matches the main subject.' },
      fr: { label: 'Written vs. spoken plural verb agreement', examplePair: 'The study reveals / Studies reveal', note: 'In French, singular and plural verb endings often sound identical aloud, so checking written English singular -s agreement across phrases helps catch mismatches.' },
      ht: { label: 'English -s verb agreement', examplePair: 'The sensor records / Sensors record', note: 'Haitian Creole uses pre-verbal tense/aspect particles rather than -s verb endings, so checking English singular subjects explicitly supports accuracy.' },
      so: { label: 'Subject-verb agreement & collective nouns', examplePair: 'The group of students collects', note: 'Somali marks subject agreement through focus and verbal particles with different collective-noun patterns; match the English verb to the core head noun.' },
      fa: { label: 'SVO word order & plural verb agreement', examplePair: 'The measurements show a shift', note: 'Dari/Farsi places verbs at the end of clauses (SOV) and can pair inanimate plurals with singular verbs; check English SVO subjects and plural verbs directly.' },
      sw: { label: 'English subject-verb agreement', examplePair: 'Each station sends / Stations send', note: 'Swahili aligns verbs with noun-class prefixes; in English, locate the core noun ahead of prepositional phrases to align singular or plural verbs.' },
    },
    clauses: {
      es: { label: 'Clause boundaries & semicolon transitions', examplePair: 'Rain fell; however, crews worked.', note: 'Spanish accepts longer comma-linked coordinate sentences where academic English separates two complete clauses with a period, semicolon, or conjunction.' },
      ar: { label: 'Subordinators vs. chained coordination', examplePair: 'Although storms rose, ferries ran.', note: 'Arabic frequently links sequential clauses with repeated "wa-" ("and"), whereas academic English uses explicit subordinators (although, because) or semicolons.' },
      zh: { label: 'Single subordinator per clause pair', examplePair: 'Although it rained, we walked. (no "but")', note: 'Mandarin pairs correlative connectors together ("although ... but", "because ... so"); English uses only one connector to join the two clauses.' },
      vi: { label: 'Single clause connector & subordination', examplePair: 'Because reefs slow waves, banks hold. (no "so")', note: 'Vietnamese often pairs "although ... but" or "because ... so"; in English academic clauses, keep one subordinator and separate clauses with a comma.' },
      pt: { label: 'Comma splice vs. semicolon transitions', examplePair: 'Costs dropped; therefore, access grew.', note: 'Portuguese allows longer comma-linked sentences in prose; academic English joins two independent thoughts with a semicolon plus transition or a conjunction.' },
      fr: { label: 'Concessive transitions & punctuation', examplePair: 'Echoes blur speech; nevertheless, panels help.', note: 'French transitions (cependant, néanmoins) follow slightly different punctuation patterns than English semicolon + conjunctive adverb + comma.' },
      ht: { label: 'Explicit clause connectors & punctuation', examplePair: 'When curbs hold trees, blocks cool.', note: 'Haitian Creole often links clauses sequentially without overt subordinators; academic English marks cause, contrast, and condition with explicit opening clauses.' },
      so: { label: 'Opening dependent clauses & focus order', examplePair: 'Because rings vary, climate records emerge.', note: 'Somali uses focus markers (baa/ayaa) and different clause-ordering rules; English opening dependent clauses end with a comma right before the main subject.' },
      fa: { label: 'SVO clauses & single contrast connector', examplePair: 'Although costs rose, output held. (no "but")', note: 'Dari/Farsi uses verb-final order and pairs "although ... but" (agarche ... amma); in English, keep one connector and place the verb right after the subject.' },
      sw: { label: 'Subordinating transitions & semicolons', examplePair: 'Pipes narrowed; consequently, flow slowed.', note: 'Swahili chains clauses smoothly with consecutive verb markers (-ka-); academic English uses explicit subordinators and semicolons to separate cause and contrast.' },
    },
    modifiers: {
      es: { label: 'Modifier placement & opening participles', examplePair: 'Examining the core, researchers logged data.', note: 'Spanish commonly places descriptive phrases after the noun; check that opening English participial phrases sit directly beside the actor performing the action.' },
      ar: { label: 'Relative clauses (which/that) & articles', examplePair: 'The bridge, which opened in 2012, links...', note: 'Arabic uses resumptive pronouns inside relative clauses and has no indefinite "a/an"; check English which/that clauses without repeating the pronoun.' },
      zh: { label: 'Post-noun relative clauses & articles (a/the)', examplePair: 'The bridge that spans the marsh...', note: 'Mandarin places modifying clauses before the noun and has no articles (a/the); trace English post-noun relative clauses and opening modifiers back to the head noun.' },
      vi: { label: 'Pre-noun modifiers & articles (a/the)', examplePair: 'A calm, well-lit reading room', note: 'Vietnamese places modifiers after the noun and uses classifiers rather than English articles; check English modifier order and opening participial subjects.' },
      pt: { label: 'Modifier placement & appositive commas', examplePair: 'Dr. Morales, a hydrologist, mapped...', note: 'Portuguese often places descriptive phrases after the noun; verify the actor right after an opening English modifier and pair commas around nonessential details.' },
      fr: { label: 'Restrictive that vs. nonessential which', examplePair: 'The trail, which winds north, stays dry.', note: 'French places most modifiers after nouns and uses qui/que differently from English restrictive "that" versus paired-comma ", which ... ,".' },
      ht: { label: 'Determiner & modifier placement', examplePair: 'The sturdy oak footbridge...', note: 'Haitian Creole places determiners and many modifiers after the noun; verify English pre-noun modifiers and paired commas around appositives.' },
      so: { label: 'Relative clauses & modifier tracking', examplePair: 'The sensors that teams placed...', note: 'Somali attaches relative clauses after the noun without an English which/who pronoun; link each English modifier cleanly to the exact noun it describes.' },
      fa: { label: 'Relative clauses & modifier linking', examplePair: 'The timber beams that survived...', note: 'Dari/Farsi links post-noun modifiers with the ezafe (-e) and uses resumptive pronouns in relative clauses; verify English pre-noun modifiers and clean which/that clauses.' },
      sw: { label: 'Modifier order & nonessential appositives', examplePair: 'The reef, a living barrier, slows waves.', note: 'Swahili places adjectives and relative clauses after the noun; check English opening modifiers and paired commas around renaming phrases.' },
    },
  };

  function evaluateSecondaryL1Transfer(langCode, langName, item) {
    if (!item || !own(SECONDARY_L1_NAMES, langCode)) return null;
    if (item.strand !== 'structural' && item.strand !== 'vocabulary' && item.strand !== 'comprehension' && item.strand !== 'fluency') {
      return null;
    }
    var skill = String(item.skillCode || '').toLowerCase();
    var displayName = langName || SECONDARY_L1_NAMES[langCode] || langCode;

    if (/(?:sva_|agreement|_tense$|participle)/.test(skill)) {
      var sva = SECONDARY_L1_SYNTAX.sva[langCode];
      if (sva) {
        return {
          matched: true,
          transferType: 'syntax',
          languageCode: langCode,
          languageName: displayName,
          patternId: langCode + '-sec-sva',
          patternLabel: sva.label,
          examplePair: sva.examplePair,
          note: sva.note,
          studentTip: 'Grammar contrast (' + displayName + '): ' + sva.label + ' — model: ' + sva.examplePair + '.',
        };
      }
    }

    if (/(?:modifier|participial|appositive|relative_|active_analytical|emdash|pronoun|comparison|voice|commas|dash|concise)/.test(skill)) {
      var modInfo = SECONDARY_L1_SYNTAX.modifiers[langCode];
      if (modInfo) {
        return {
          matched: true,
          transferType: 'syntax',
          languageCode: langCode,
          languageName: displayName,
          patternId: langCode + '-sec-modifier',
          patternLabel: modInfo.label,
          examplePair: modInfo.examplePair,
          note: modInfo.note,
          studentTip: 'Sentence structure clue (' + displayName + '): ' + modInfo.label + ' — model: ' + modInfo.examplePair + '.',
        };
      }
    }

    var isMorphOrVocab = item.strand === 'vocabulary'
      || /(?:prefix|root_|greek_|assim_|suffix|morph|multi_morpheme|vocab_|context_vocab|connotation|dictation_s1[1-6])/.test(skill);
    if (isMorphOrVocab && own(SECONDARY_L1_COGNATES, langCode) && !/(?:transition|subordinate|concession)/.test(skill)) {
      var cog = SECONDARY_L1_COGNATES[langCode];
      return {
        matched: true,
        transferType: 'cognate',
        languageCode: langCode,
        languageName: displayName,
        patternId: cog.id,
        patternLabel: cog.label,
        examplePair: cog.examplePair,
        note: cog.note,
        studentTip: cog.studentTip,
      };
    }

    if (/(?:clause|fragment|runon|run_on|splice|semicolon|colon_|transition|cohesion|concession|subordinate|counterclaim|rebuttal|combining|joining|cross_text|synthesis_verb|synthesis_thesis|parallel|hedging|qualif|quote_integration|text_struct)/.test(skill)) {
      var cl = SECONDARY_L1_SYNTAX.clauses[langCode];
      if (cl) {
        return {
          matched: true,
          transferType: 'syntax',
          languageCode: langCode,
          languageName: displayName,
          patternId: langCode + '-sec-clause',
          patternLabel: cl.label,
          examplePair: cl.examplePair,
          note: cl.note,
          studentTip: 'Clause structure clue (' + displayName + '): ' + cl.label + ' — model: ' + cl.examplePair + '.',
        };
      }
    }

    return null;
  }

  function evaluateL1Transfer(homeLanguage, item, l1Module) {
    var langCode = String(homeLanguage || '').toLowerCase().trim().slice(0, 8);
    if (!langCode || langCode === 'en' || !item) return null;
    var mod = getL1Module(l1Module);
    var lang = mod && typeof mod.getLanguage === 'function' ? mod.getLanguage(langCode) : null;

    // Secondary PowerUp Steps 11-16: cognate bridges (es/pt/fr/ht) & documented syntax contrasts (all 10 languages)
    if (Number(item.step) >= 11) {
      return evaluateSecondaryL1Transfer(langCode, lang ? lang.name : '', item);
    }

    if (item.strand !== 'phonics' && item.strand !== 'phonological' && item.strand !== 'fluency') return null;
    if (!lang || !Array.isArray(lang.patterns)) return null;

    var word = String(item.targetWord || '').trim().toLowerCase();
    var isSingleWord = Boolean(word && /^[a-z]+$/.test(word));
    // Phrase/sentence fluency items are not single-word phonology probes.
    if (item.strand === 'fluency' && !isSingleWord) return null;

    var skill = String(item.skillCode || '').toLowerCase();
    var phoneme = String(item.phonemeKey || '').toLowerCase();
    var isLongOrSoftSkill = /(?:vce_|vt_|pattern_igh|diphthong_|r_ctrl|soft_c_g)/.test(skill);

    var buildPhonologyResult = function (pat) {
      return {
        matched: true,
        transferType: 'phonology',
        languageCode: lang.code,
        languageName: lang.name,
        patternId: pat.id || '',
        patternLabel: pat.label || '',
        examplePair: pat.examplePair || '',
        note: pat.note || lang.summary || '',
        studentTip: 'Sound contrast clue (' + lang.name + '): compare ' + (pat.examplePair || pat.label) + '.',
      };
    };

    var wordFallbackPat = null;
    for (var i = 0; i < lang.patterns.length; i += 1) {
      var pat = lang.patterns[i];
      if (!pat) continue;
      var tokens = Array.isArray(pat.targetTokens) ? pat.targetTokens : [];
      var pos = pat.analysisPosition || 'any';

      // 1. Strict exact phonemeKey OR underscore-bounded skillCode token (never substring inside generic words!)
      for (var t = 0; t < tokens.length; t += 1) {
        var tok = String(tokens[t] || '').toLowerCase();
        if (!tok) continue;
        if (phoneme && phoneme === tok) {
          return buildPhonologyResult(pat);
        }
        if (tok.length === 1 && isLongOrSoftSkill) continue;
        if (tok.length === 1 && (pos === 'first' || pos === 'last') && !/(?:initial|final|first|last)/.test(skill)) continue;
        if (new RegExp('(?:^|_)' + escapeRegexToken(tok) + '(?:_|$)').test(skill)) {
          return buildPhonologyResult(pat);
        }
      }

      // 2. Single-word fallback (digraph-collapsed cluster check + spelling guardrails)
      if (!wordFallbackPat && isSingleWord) {
        if (pat.phonemeCluster) {
          if (hasCleanOrthographicCluster(word, pat.phonemeCluster)) wordFallbackPat = pat;
        } else if (pat.wordRegex instanceof RegExp) {
          if (/ee-i/.test(pat.id || '') && /igh/.test(word)) continue;
          if (pat.id === 'pt-final-stops' && /ng$/.test(word)) continue;
          if (pat.wordRegex.test(word)) wordFallbackPat = pat;
        }
      }
    }
    return wordFallbackPat ? buildPhonologyResult(wordFallbackPat) : null;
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
      if (picked.sentenceIndex != null && Array.isArray(item.sentences)) {
        var sPick = item.sentences[Number(picked.sentenceIndex)];
        return responseText(sPick ? ('S' + (Number(picked.sentenceIndex) + 1) + ': ' + sPick) : ('S' + (Number(picked.sentenceIndex) + 1)));
      }
      if (Array.isArray(picked.morphemes)) return responseText(picked.morphemes.join(' + '));
      if (picked.slotAssignments && typeof picked.slotAssignments === 'object' && Array.isArray(item.slots)) {
        return responseText(item.slots.map(function (sl) {
          var cid = picked.slotAssignments[sl.id];
          var card = Array.isArray(item.cards) ? item.cards.find(function (cd) { return cd && cd.id === cid; }) : null;
          return sl.label + ': ' + (card ? card.text.slice(0, 40) : '?');
        }).join(' | '));
      }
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
      if (Array.isArray(answer.tileValues)) return describeResponse(item, phase, { tileValues: item.boxes || item.graphemes });
      if (Array.isArray(answer.chunks)) return describeResponse(item, phase, { chunks: item.expectedChunks });
      if (Array.isArray(answer.splitIndices)) return describeResponse(item, phase, { splitIndices: item.splitIndices });
      if (Array.isArray(answer.breakIndices)) return describeResponse(item, phase, { breakIndices: item.expectedBreaks });
      if (Array.isArray(answer.sortPicks)) return describeResponse(item, phase, { sortPicks: item.sortCards.map(function (c) { return c.bin; }) });
      if (Array.isArray(answer.chainPicks)) return describeResponse(item, phase, { chainPicks: item.chain.map(function (r) { return r.targetWord; }) });
      if (answer.sentenceIndex != null) return describeResponse(item, phase, { sentenceIndex: item.evidenceIndex });
      if (Array.isArray(answer.morphemes)) return describeResponse(item, phase, { morphemes: (item.expectedMorphemes || []).map(function (m) { return typeof m === 'string' ? m : m.text; }) });
      if (answer.slotAssignments && typeof answer.slotAssignments === 'object') {
        var expMap = {};
        (item.slots || []).forEach(function (sl) { expMap[sl.id] = sl.expectedCardId; });
        return describeResponse(item, phase, { slotAssignments: expMap });
      }
    }
    if (item && phase !== 'micro_lesson') {
      if (item.itemType === 'text_evidence_click' && item.evidenceIndex != null) {
        return describeResponse(item, phase, { sentenceIndex: item.evidenceIndex });
      }
      if (item.itemType === 'morpheme_tile_build' && Array.isArray(item.expectedMorphemes)) {
        return describeResponse(item, phase, { morphemes: item.expectedMorphemes.map(function (m) { return typeof m === 'string' ? m : m.text; }) });
      }
      if (item.itemType === 'organizer_slot_match' && Array.isArray(item.slots)) {
        var expMap2 = {};
        item.slots.forEach(function (sl) { expMap2[sl.id] = sl.expectedCardId; });
        return describeResponse(item, phase, { slotAssignments: expMap2 });
      }
      if ((item.itemType === 'sound_box_map' || item.itemType === 'elkonin_sound_tap' || item.itemType === 'audio_dictation_spell') && (Array.isArray(item.boxes) || Array.isArray(item.graphemes))) {
        return describeResponse(item, phase, { tileValues: item.boxes || item.graphemes });
      }
      if (item.itemType === 'clause_assemble' && Array.isArray(item.expectedChunks)) {
        return describeResponse(item, phase, { chunks: item.expectedChunks });
      }
      if (item.itemType === 'syllable_tap_split' && Array.isArray(item.splitIndices)) {
        return describeResponse(item, phase, { splitIndices: item.splitIndices });
      }
      if (item.itemType === 'fluency_phrase_scoop' && Array.isArray(item.expectedBreaks)) {
        return describeResponse(item, phase, { breakIndices: item.expectedBreaks });
      }
      if (item.itemType === 'pattern_sort_2bin' && Array.isArray(item.sortCards)) {
        return describeResponse(item, phase, { sortPicks: item.sortCards.map(function (c) { return c.bin; }) });
      }
      if (item.itemType === 'word_chain_swap' && Array.isArray(item.chain)) {
        return describeResponse(item, phase, { chainPicks: item.chain.map(function (r) { return r.targetWord; }) });
      }
    }
    return describeResponse(item, phase, phase === 'guided' ? item.guidedAnswer : item.answer);
  }

  var DIAG_DIGRAPHS = ['tch', 'dge', 'sh', 'ch', 'th', 'wh', 'ck', 'ng', 'ph'];
  var DIAG_VOWELS = { a: 1, e: 1, i: 1, o: 1, u: 1 };
  var DIAG_SVA_PAIRS = {
    is: 'are', are: 'is', was: 'were', were: 'was', has: 'have', have: 'has',
    does: 'do', do: 'does', shows: 'show', show: 'shows', records: 'record', record: 'records',
    rings: 'ring', ring: 'rings', changes: 'change', change: 'changes',
    explains: 'explain', explain: 'explains', collects: 'collect', collect: 'collects',
    sits: 'sit', sit: 'sits', lies: 'lie', lie: 'lies', reports: 'report', report: 'reports',
  };

  function stripCommonEnds(a, b) {
    var start = 0;
    while (start < a.length && start < b.length && a.charAt(start) === b.charAt(start)) start += 1;
    var endA = a.length;
    var endB = b.length;
    while (endA > start && endB > start && a.charAt(endA - 1) === b.charAt(endB - 1)) {
      endA -= 1;
      endB -= 1;
    }
    return { a: a.slice(start, endA), b: b.slice(start, endB), start: start, endA: endA, endB: endB };
  }

  function isSubseqDropInCluster(longer, shorter) {
    if (longer.length !== shorter.length + 1) return false;
    var li = 0;
    var si = 0;
    var dropIdx = -1;
    while (li < longer.length && si < shorter.length) {
      if (longer.charAt(li) === shorter.charAt(si)) {
        li += 1;
        si += 1;
      } else if (dropIdx < 0) {
        dropIdx = li;
        li += 1;
      } else {
        return false;
      }
    }
    if (dropIdx < 0) dropIdx = longer.length - 1;
    var dropped = longer.charAt(dropIdx);
    if (DIAG_VOWELS[dropped]) return false;
    var prevIsCons = dropIdx > 0 && !DIAG_VOWELS[longer.charAt(dropIdx - 1)];
    var nextIsCons = dropIdx + 1 < longer.length && !DIAG_VOWELS[longer.charAt(dropIdx + 1)];
    return prevIsCons || nextIsCons;
  }

  function diagnoseReadingResponse(item, phase, chosen) {
    if (!item || chosen == null) return null;
    var ph = phase || 'standard';
    var chosenText = typeof chosen === 'string' ? responseText(chosen) : describeResponse(item, ph, chosen);
    var expectedText = ph === 'micro_lesson'
      ? (item.microLesson ? describeResponse(item, 'micro_lesson', item.microLesson.checkAnswer) : '')
      : expectedResponse(item, ph, typeof chosen === 'object' ? chosen : null);
    if (!chosenText || !expectedText) return null;
    var cRaw = chosenText.trim();
    var eRaw = expectedText.trim();
    if (!cRaw || !eRaw || cRaw.toLowerCase() === eRaw.toLowerCase()) return null;

    var sk = String(item.skillCode || '').toLowerCase();
    var step = Number(item.step) || 0;
    var iType = String(item.itemType || 'mc');
    var cCompact = cRaw.replace(/\s*·\s*/g, '');
    var eCompact = eRaw.replace(/\s*·\s*/g, '');
    var singleWordPair = !/\s/.test(cCompact) && !/\s/.test(eCompact);
    var cWord = cCompact.toLowerCase().replace(/[^a-z]/g, '');
    var eWord = eCompact.toLowerCase().replace(/[^a-z]/g, '');

    var mkDiag = function (code, contrastName, targetedClue, detailSentence) {
      return {
        code: code,
        label: 'Observed choice contrast: ' + contrastName,
        targetedClue: targetedClue,
        note: 'Observed choice contrast (' + cRaw + ' vs ' + eRaw + '): ' + detailSentence,
        chosen: cRaw,
        expected: eRaw,
      };
    };

    var diagnoseStepPhonicsFallback = function (st, skill) {
      if (st <= 2) {
        return mkDiag(
          'letter_sound_correspondence_gap',
          'letter-sound mapping',
          'Say each sound slowly from left to right and match every sound box to the letter that spells that sound.',
          'letter-to-sound mapping differed. Stretch each individual sound aloud and tap its matching letter.'
        );
      }
      if (st === 3 || /short|cvc/.test(skill)) {
        return mkDiag(
          'short_vowel_swap',
          'short vowel sound',
          'Stretch the middle vowel sound slowly (a as in apple, e as in edge, i as in igloo, o as in octopus, u as in up).',
          'short vowel choice differed. Stretch and compare both middle vowel sounds aloud.'
        );
      }
      if (st === 4 || /digraph|sh_ch|th_sh|floss/.test(skill)) {
        return mkDiag(
          'digraph_confusion',
          'consonant digraph sound',
          'Check the two-letter consonant team together (like sh, ch, th, wh, or ck) — two letters spell one single sound.',
          'consonant digraph spelling differed. Contrast both consonant teams slowly aloud.'
        );
      }
      if (st === 5 || /blend/.test(skill)) {
        return mkDiag(
          'blend_letter_drop',
          'consonant blend sound',
          'Stretch the consonant blend slowly and tap every single consonant sound — keep both consonants in place.',
          'a consonant inside a blend differed or was omitted. Tap each sound box inside the blend.'
        );
      }
      if (st === 6 || /vce|silent_e/.test(skill)) {
        return mkDiag(
          'silent_e_omission',
          'final silent e',
          'Check the very end of the word: final silent e signals the vowel to say its long name.',
          'final silent-e pattern differed. Compare the short-vowel and silent-e pair side by side.'
        );
      }
      if (st === 7 || /vt_|vowel_team|r_ctrl|r_control/.test(skill)) {
        return mkDiag(
          'vowel_team_or_rctrl_swap',
          'vowel team or r-controlled vowel',
          'Keep the vowel team (like ai, ay, ee, ea, oa) or vowel + r unit (ar, or, er, ir, ur) together as one vowel sound.',
          'vowel-team or r-controlled spelling differed. Read the vowel pair or bossy-r chunk together as one unit.'
        );
      }
      if (st === 8 || /diphthong|oi_oy|ou_ow|soft_c|soft_g|hard_cg|silent_kn|kn_wr|tch|dge|pattern_igh|aw_au|complex/.test(skill)) {
        var cClue = /soft_c|soft_g|hard_cg/.test(skill)
          ? 'Check the letter right after c or g: before e, i, or y, c says /s/ and g often says /j/.'
          : (/silent_kn|kn_wr/.test(skill)
            ? 'Check silent opening consonant teams: kn says /n/ and wr says /r/.'
            : 'Keep complex teams (oi/oy, ou/ow, igh, -tch, -dge) grouped together as one single sound unit.');
        return mkDiag(
          'complex_pattern_swap',
          'complex spelling pattern or soft c/g',
          cClue,
          'complex vowel, silent-letter, or soft c/g pattern differed. Inspect the multi-letter pattern together aloud.'
        );
      }
      if (st === 9) {
        return mkDiag(
          'syllable_division_error',
          'syllable division boundary',
          'Dot the vowels first, then split between twin consonants (VC|CV), after an open vowel (V|CV), or count back three letters for Consonant-le (can|dle).',
          'syllable split placement differed. Spot each vowel beat and test the VC|CV, V|CV, or Consonant-le boundary together.'
        );
      }
      if (st >= 10) {
        return mkDiag(
          'affix_root_swap',
          'prefix, root, or suffix part',
          'Peel the prefix and suffix off the base or root word, then check what each word part adds.',
          'word-part meaning or affix spelling differed. Break the word into prefix, root, and suffix together.'
        );
      }
      return null;
    };

    var diagnoseWordPair = function (cW, eW) {
      if (!cW || !eW || cW === eW) return null;
      if (cW.length === eW.length && cW.length >= 1 && cW.length <= 12) {
        var bdSwaps = 0;
        var otherDiffs = 0;
        for (var i = 0; i < cW.length; i += 1) {
          if (cW.charAt(i) !== eW.charAt(i)) {
            if ((cW.charAt(i) === 'b' && eW.charAt(i) === 'd') || (cW.charAt(i) === 'd' && eW.charAt(i) === 'b')) {
              bdSwaps += 1;
            } else {
              otherDiffs += 1;
            }
          }
        }
        if (bdSwaps > 0 && otherDiffs === 0) {
          return mkDiag(
            'bd_reversal',
            'b/d letter orientation',
            'Compare b and d carefully: for b, the straight line comes first; for d, the round circle comes first (like the word "bed").',
            'b/d letter orientation differed. Compare the letter shapes and mouth cues together.'
          );
        }
      }

      if ((eW.length >= 4 && eW.slice(-1) === 'e' && cW === eW.slice(0, -1))
          || (cW.length >= 4 && cW.slice(-1) === 'e' && eW === cW.slice(0, -1))) {
        return mkDiag(
          'silent_e_omission',
          'final silent e',
          'Check the very end of the word: final silent e signals the vowel to say its long name.',
          'final silent-e ending differed. Compare the short-vowel and silent-e pair side by side.'
        );
      }

      if (cW.length <= 12 && eW.length <= 12) {
        var diff = stripCommonEnds(cW, eW);
        var hasDigraphMatch = false;
        for (var di = 0; di < DIAG_DIGRAPHS.length; di += 1) {
          var dg = DIAG_DIGRAPHS[di];
          if (diff.a === dg || diff.b === dg) {
            hasDigraphMatch = true;
            break;
          }
          var cSlice = cW.slice(Math.max(0, diff.start - 1), Math.min(cW.length, diff.endA + 1));
          var eSlice = eW.slice(Math.max(0, diff.start - 1), Math.min(eW.length, diff.endB + 1));
          if (((cSlice.indexOf(dg) >= 0 && eSlice.indexOf(dg) < 0) || (eSlice.indexOf(dg) >= 0 && cSlice.indexOf(dg) < 0))
              && diff.a.length <= 3 && diff.b.length <= 3) {
            hasDigraphMatch = true;
            break;
          }
        }
        if (hasDigraphMatch) {
          return mkDiag(
            'digraph_confusion',
            'consonant digraph sound',
            'Check the two-letter consonant team together (like sh, ch, th, wh, or ck) — two letters spell one single sound.',
            'consonant digraph spelling differed. Contrast both consonant teams slowly aloud.'
          );
        }
      }

      if ((step === 7 || /vt_|vowel_team|r_ctrl|r_control/.test(sk)) && cW.length <= 12 && eW.length <= 12) {
        if (/(?:ai|ay|ee|ea|oa|ow|[aeiou]r)/.test(cW) || /(?:ai|ay|ee|ea|oa|ow|[aeiou]r)/.test(eW)) {
          return diagnoseStepPhonicsFallback(7, sk);
        }
      }

      if ((step === 0 || step <= 8 || item.strand === 'phonics' || item.strand === 'phonological')
          && cW.length >= 2 && eW.length >= 2 && cW.length <= 10 && eW.length <= 10) {
        var isBlendDrop = isSubseqDropInCluster(eW, cW) || isSubseqDropInCluster(cW, eW);
        if (!isBlendDrop && cW.length === eW.length && cW.length >= 4) {
          var diffIdx = -1;
          var diffCount = 0;
          for (var bi = 0; bi < cW.length; bi += 1) {
            if (cW.charAt(bi) !== eW.charAt(bi)) {
              diffIdx = bi;
              diffCount += 1;
            }
          }
          if (diffCount === 1 && !DIAG_VOWELS[cW.charAt(diffIdx)] && !DIAG_VOWELS[eW.charAt(diffIdx)]) {
            var adjPrev = diffIdx > 0 && !DIAG_VOWELS[eW.charAt(diffIdx - 1)];
            var adjNext = diffIdx + 1 < eW.length && !DIAG_VOWELS[eW.charAt(diffIdx + 1)];
            if (adjPrev || adjNext) isBlendDrop = true;
          }
        }
        if (isBlendDrop) {
          return mkDiag(
            'blend_letter_drop',
            'consonant blend sound',
            'Stretch the consonant blend slowly and tap every single consonant sound — keep both consonants in place.',
            'a consonant inside a blend differed or was omitted. Tap each sound box inside the blend.'
          );
        }
      }

      if (cW.length === eW.length && cW.length >= 1 && cW.length <= 10) {
        var vDiffs = 0;
        var vBad = false;
        for (var vi = 0; vi < cW.length; vi += 1) {
          if (cW.charAt(vi) !== eW.charAt(vi)) {
            if (DIAG_VOWELS[cW.charAt(vi)] && DIAG_VOWELS[eW.charAt(vi)]) vDiffs += 1;
            else vBad = true;
          }
        }
        if (vDiffs === 1 && !vBad) {
          return mkDiag(
            'short_vowel_swap',
            'short vowel sound',
            'Stretch the middle vowel sound slowly (a as in apple, e as in edge, i as in igloo, o as in octopus, u as in up).',
            'short vowel letters differed. Stretch and compare both vowel sounds aloud.'
          );
        }
      }
      return null;
    };

    // Active misdiagnosis fix #1: phrase scooping is prosodic chunking, NOT clause punctuation.
    if (iType === 'fluency_phrase_scoop') {
      return mkDiag(
        'phrasing_boundary_error',
        'phrase scooping and prosody',
        'Read the sentence aloud and scoop who/what, action, and where/when into smooth breath chunks instead of pausing inside a phrase.',
        'phrased reading boundaries differed. Scoop subject, verb, and prepositional phrases smoothly aloud.'
      );
    }

    // Active misdiagnosis fix #2: Step 9 and non-affix syllable splitting is syllable division, NOT affix/root swapping.
    if (iType === 'syllable_tap_split' && (step === 9 || !/affix|prefix|suffix|morph/.test(sk))) {
      return mkDiag(
        'syllable_division_error',
        'syllable division boundary',
        'Dot the vowels first, then split between twin consonants (VC|CV), after an open vowel (V|CV), or count back three letters for Consonant-le (can|dle).',
        'syllable split placement differed. Spot each vowel beat and test the VC|CV, V|CV, or Consonant-le boundary together.'
      );
    }

    // Audio-first picture sound matching: branch directly on item.soundTask.
    if (iType === 'picture_sound_match') {
      var sTask = String(item.soundTask || (/rhyme/.test(sk) ? 'rhyme' : (step === 1 ? 'first' : 'middle'))).toLowerCase();
      if (sTask === 'first') {
        return mkDiag(
          'initial_sound_mismatch',
          'starting consonant sound',
          'Stretch the very first sound of the anchor word slowly before the vowel, then test which picture begins with that same first sound.',
          'starting sound choice differed. Stretch the first sound of both words slowly aloud.'
        );
      }
      if (sTask === 'rhyme') {
        return mkDiag(
          'rhyme_ending_mismatch',
          'rhyming ending sound',
          'Say the anchor word and listen to the vowel plus ending part — rhyming words share the same ending sound even when the first sound changes.',
          'rhyming ending differed. Compare the ending vowel-plus-consonant chunks aloud.'
        );
      }
      return mkDiag(
        'short_vowel_swap',
        'middle short vowel sound',
        'Stretch the middle vowel sound slowly (a as in apple, e as in edge, i as in igloo, o as in octopus, u as in up) and match the same middle sound.',
        'middle short vowel sound differed. Stretch and compare the middle vowel in both words aloud.'
      );
    }

    var isMorphSkill = /prefix|suffix|root|greek|morph|assim|affix|plural_es/.test(sk) || item.source === 'morphology_bank';
    var isModifierOrAgreementSkill = /sva_|agreement|modifier|participial|parallel|pronoun|tense|voice|active_analytical|complete_clause|irreg_questions|reading_modifier|reading_parallel/.test(sk);
    var isClausePunctSkill = iType === 'clause_assemble'
      || /clause|semicolon|colon|comma|splice|fragment|runon|emdash|dash|appositive|relative_which|punct|boundary|joining|compound_complex|subordinate|transition|concession|cohesion|quote_integration|rebuttal_transition|reading_boundary|reading_contrast|pu_synthesis_verb|rhetorical_concession/.test(sk);

    if (isMorphSkill) {
      return mkDiag(
        'affix_root_swap',
        'prefix, root, or suffix part',
        'Peel the prefix and suffix off the base or root word, then check what each word part adds.',
        'word-part meaning or affix spelling differed. Break the word into prefix, root, and suffix together.'
      );
    }

    if (isModifierOrAgreementSkill || (singleWordPair && cWord && eWord && DIAG_SVA_PAIRS[eWord] === cWord)) {
      return mkDiag(
        'modifier_or_agreement_error',
        'subject-verb agreement or modifier alignment',
        'Find the true subject (ignoring prepositional phrases) and verify that the verb or opening modifier directly matches it.',
        'subject-verb agreement, parallelism, or modifier placement differed. Match the core actor to its action aloud.'
      );
    }

    if (isClausePunctSkill) {
      return mkDiag(
        'clause_punctuation_error',
        'clause boundary or punctuation',
        'Read each clause aloud and test whether each half can stand as a complete sentence before choosing punctuation or a connector.',
        'clause boundary, connector, or punctuation choice differed. Test both halves aloud as complete vs dependent clauses.'
      );
    }

    if (/^short\s*\/[aeiou]\/$/i.test(cRaw) && /^short\s*\/[aeiou]\/$/i.test(eRaw)) {
      return mkDiag(
        'short_vowel_swap',
        'short vowel sound',
        'Stretch the middle vowel sound slowly (a as in apple, e as in edge, i as in igloo, o as in octopus, u as in up).',
        'short vowel choice differed. Stretch and compare both middle vowel sounds aloud.'
      );
    }

    // Tactile word chains: inspect the first mismatched rung pair before falling back to the step pattern.
    if (iType === 'word_chain_swap') {
      var cRungs = (chosen && typeof chosen === 'object' && Array.isArray(chosen.chainPicks))
        ? chosen.chainPicks
        : cRaw.split(/\s*→\s*/);
      var eRungs = Array.isArray(item.chain)
        ? item.chain.map(function (r) { return r && r.targetWord ? r.targetWord : ''; })
        : eRaw.split(/\s*→\s*/);
      for (var ri = 0; ri < Math.min(cRungs.length, eRungs.length); ri += 1) {
        var rc = String(cRungs[ri] || '').toLowerCase().replace(/[^a-z]/g, '');
        var re = String(eRungs[ri] || '').toLowerCase().replace(/[^a-z]/g, '');
        if (rc && re && rc !== re) {
          var rungDiag = diagnoseWordPair(rc, re);
          if (rungDiag) return rungDiag;
          break;
        }
      }
      var chainFallback = diagnoseStepPhonicsFallback(step, sk);
      if (chainFallback) return chainFallback;
    }

    // Tactile 2-bin pattern sorts: inspect skillCode/step instead of concatenating card labels.
    if (iType === 'pattern_sort_2bin') {
      if (/initial|first/.test(sk)) {
        return mkDiag(
          'initial_sound_mismatch',
          'starting sound sort',
          'Say the very first sound of each word slowly before the vowel, then place it into the matching sound bucket.',
          'starting-sound bucket placement differed. Contrast the opening sound of each card aloud.'
        );
      }
      if (/rhyme/.test(sk)) {
        return mkDiag(
          'rhyme_ending_mismatch',
          'rhyming family sort',
          'Ignore the first sound and listen to the vowel plus ending chunk to place each word in its rhyming family.',
          'rhyming-family sort differed. Compare the ending chunks of the mismatched cards aloud.'
        );
      }
      var sortFallback = diagnoseStepPhonicsFallback(step, sk);
      if (sortFallback) return sortFallback;
    }

    if (singleWordPair && cWord && eWord && cWord !== eWord) {
      var pairDiag = diagnoseWordPair(cWord, eWord);
      if (pairDiag) return pairDiag;
    }

    // Tactile sound boxes & orthographic dictation: handle grapheme-grouping or multi-letter mismatches cleanly.
    if (iType === 'sound_box_map' || iType === 'audio_dictation_spell') {
      var boxFallback = diagnoseStepPhonicsFallback(step, sk);
      if (boxFallback) return boxFallback;
    }

    var cWordsOnly = cRaw.toLowerCase().replace(/[^a-z0-9\s]/g, '').replace(/\s+/g, ' ').trim();
    var eWordsOnly = eRaw.toLowerCase().replace(/[^a-z0-9\s]/g, '').replace(/\s+/g, ' ').trim();
    if (cWordsOnly && cWordsOnly === eWordsOnly && cRaw !== eRaw) {
      return mkDiag(
        'clause_punctuation_error',
        'clause boundary or punctuation',
        'The words match, so focus on the punctuation marks and where one complete clause ends and the next begins.',
        'punctuation placement differed between identical wording. Check clause boundaries aloud.'
      );
    }

    // Step 1-2 phonological awareness (rhyme, syllable beats, blending, segmenting, initial/final sounds).
    if (item.strand === 'phonological' || (step === 1 && /rhyme|syllable|beat|blend|segment|initial|final|phon/.test(sk))) {
      var phClue = /rhyme/.test(sk)
        ? 'Say each word aloud and compare the vowel plus ending sound — rhyming words share the exact same ending chunk.'
        : (/syllable|beat/.test(sk)
          ? 'Hold a hand under your chin as you say the word aloud and count each vowel beat.'
          : (/final|last/.test(sk)
            ? 'Stretch the word all the way to the very last sound and listen to how your mouth finishes.'
            : (/blend|segment/.test(sk)
              ? 'Slide smoothly from one sound to the next without stopping between sounds, then say the whole word.'
              : 'Stretch the very first sound slowly before the vowel and match the sound you hear.')));
      return mkDiag(
        'phonological_awareness_mismatch',
        'listening and sound awareness',
        phClue,
        'spoken sound awareness differed. Practice stretching, clapping, or contrasting the target sounds aloud.'
      );
    }

    // Step 7 vowel teams & r-controlled patterns.
    if (step === 7 && (item.strand === 'phonics' || /vt_|vowel_team|r_ctrl|r_control/.test(sk))) {
      return diagnoseStepPhonicsFallback(7, sk);
    }

    // Step 8 complex patterns, diphthongs, silent letters, and soft c/g.
    if (step === 8 && (item.strand === 'phonics' || /diphthong|oi_oy|ou_ow|soft_c|soft_g|hard_cg|silent_kn|kn_wr|tch|dge|pattern_igh|aw_au|complex/.test(sk))) {
      return diagnoseStepPhonicsFallback(8, sk);
    }

    // Steps 3-16 comprehension: calm text-evidence guidance branched by comprehension skill.
    if (item.strand === 'comprehension') {
      var compContrast = 'comprehension and text evidence';
      var compClue = 'Return to the passage and point to the exact sentence clues that support your choice.';
      var compDetail = 'comprehension choice differed from the text clues. Re-read the key sentence together and verify the evidence.';
      if (/cross_text|synthesis/.test(sk)) {
        compContrast = 'cross-text synthesis';
        compClue = 'Hold both sources in view at the same time and check how the second source adds a condition, limit, or complementary detail to the first.';
        compDetail = 'cross-text synthesis differed. Compare what each source supports before combining them.';
      } else if (/argument|eval_|source_cred|logical_gap|hasty_gen|rebuttal|counterclaim|claim/.test(sk)) {
        compContrast = 'argument evaluation and reasoning';
        compClue = 'Check whether the source, sample size, or comparison directly tests the claim without jumping to a broader conclusion.';
        compDetail = 'claim or reasoning evaluation differed. Test how well the stated evidence supports the conclusion.';
      } else if (/purpose|craft|text_struct|appeals|tone/.test(sk)) {
        compContrast = 'author purpose and text craft';
        compClue = 'Notice how the author organized the passage and why specific wording was chosen for the reader.';
        compDetail = 'author purpose or craft analysis differed. Connect the wording and structure back to the author’s goal.';
      } else if (/inference|figurative|irony|understatement/.test(sk)) {
        compContrast = 'text-based inference';
        compClue = 'Combine two explicit clues from the passage to draw a conclusion that fits the scene without guessing beyond the text.';
        compDetail = 'inference differed from the clues in the passage. Pair two explicit details from the text together.';
      } else if (/main_idea|summary|theme/.test(sk)) {
        compContrast = 'main idea or objective summary';
        compClue = 'Look for the central idea that connects all of the key details together rather than one minor detail or opinion.';
        compDetail = 'main idea or summary differed. Check which choice covers all key details in the passage.';
      } else if (/evidence|detail|verify|cause|sequence|compare|empirical_vs_opinion/.test(sk)) {
        compContrast = 'key detail and text evidence';
        compClue = 'Point directly back to the sentence in the text that names the exact detail, order, cause, or measured evidence.';
        compDetail = 'text evidence or key detail differed. Locate the supporting sentence in the passage together.';
      }
      return mkDiag('comprehension_evidence_gap', compContrast, compClue, compDetail);
    }

    if (item.strand === 'phonics' && step >= 1 && step <= 6) {
      var phonicsFallback = diagnoseStepPhonicsFallback(step, sk);
      if (phonicsFallback) return phonicsFallback;
    }

    if (step >= 9 && (item.strand === 'structural' || item.strand === 'vocabulary')) {
      return mkDiag(
        'affix_root_swap',
        'prefix, root, or suffix part',
        'Peel the prefix and suffix off the base or root word, then check what each word part adds.',
        'word-part meaning or affix spelling differed. Break the word into prefix, root, and suffix together.'
      );
    }

    if (step >= 11 && secondarySkill(item) === 'grammar') {
      return mkDiag(
        'modifier_or_agreement_error',
        'subject-verb agreement or modifier alignment',
        'Check how the subject, verb, and modifying phrases fit together across the sentence.',
        'sentence structure or agreement differed. Read both options aloud to check subject-verb and modifier fit.'
      );
    }

    if (item.strand === 'structural' && /digraph/.test(sk)) {
      return diagnoseStepPhonicsFallback(4, sk);
    }

    if (item.strand === 'vocabulary') {
      return mkDiag(
        'context_meaning_mismatch',
        'word meaning in context',
        'Re-read the surrounding sentence clues and test which meaning fits naturally right inside the sentence.',
        'word meaning choice differed. Substitute each choice into the sentence and check the surrounding clues.'
      );
    }

    if (item.strand === 'fluency') {
      if (/phras|scoop|prosody/.test(sk)) {
        return mkDiag(
          'phrasing_boundary_error',
          'phrase scooping and prosody',
          'Read the sentence aloud and group words into smooth meaning chunks instead of pausing word by word.',
          'phrased reading choice differed. Read both phrasings aloud to hear natural meaning chunks.'
        );
      }
      return mkDiag(
        'word_recognition_in_context',
        'word recognition in context',
        'Read the whole sentence aloud, check the spelling pattern in the target word, and verify that it makes sense in the blank.',
        'word recognition in sentence context differed. Read the full sentence aloud while testing the target word.'
      );
    }

    return null;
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
      var diag = branchState.lastDiagnosis || null;
      if (!diag) {
        for (var ai = 0; ai < branchState.attempts.length; ai += 1) {
          var att = branchState.attempts[ai];
          if (att && !att.correct) {
            diag = diagnoseReadingResponse(item, att.phase, att.choiceIndex);
            if (diag) break;
          }
        }
      }
      if (diag) {
        result.misconceptionCode = diag.code;
        result.misconceptionLabel = diag.label;
        result.misconceptionNote = diag.note;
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
        if (diag) {
          evidence.misconceptionCode = diag.code;
          evidence.misconceptionLabel = diag.label;
          evidence.misconceptionNote = diag.note;
        }
        if (result.markedParagraph) evidence.markedParagraph = result.markedParagraph;
      }
    }
    return result;
  }

  function buildTeacherAlertObject(bank, item, cycles, now, diag) {
    var ms = getMilestoneAny(bank, item.step);
    var lesson = buildSkillBuilderSheet(item);
    return {
      id: 'step' + item.step + ':' + item.skillCode,
      step: item.step,
      milestoneName: ms ? ms.name : ('Step ' + item.step),
      cottageLandmark: ms ? (ms.cottageLandmark || ms.worldTitle || ms.name) : ('Step ' + item.step),
      strand: item.strand,
      skillCode: item.skillCode,
      skillGroup: canonicalSkillGroup(item) || '',
      skillName: item.skillName,
      targetWord: item.targetWord || '',
      missedWords: item.targetWord ? [item.targetWord] : [],
      microLessonCycles: cycles,
      misconceptionCode: diag ? diag.code : '',
      misconceptionLabel: diag ? diag.label : '',
      misconceptionNote: diag ? diag.note : '',
      diStudioHref: lesson ? lesson.diStudioHref : '',
      diStudioLabel: lesson ? lesson.diStudioLabel : '',
      diCue: lesson ? lesson.iDoScript : '',
      skillBuilderWords: lesson ? lesson.youDoWords : [],
      flaggedAt: isoNow(now),
    };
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
      var diag1 = diagnoseReadingResponse(item, 'standard', idx);
      branchState.lastDiagnosis = diag1 || null;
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
        targetedClue: diag1 ? diag1.targetedClue : '',
        misconceptionCode: diag1 ? diag1.code : '',
        misconceptionLabel: diag1 ? diag1.label : '',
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
          attempts: branchState.attempts.length,
          helpMode: 'guided',
          helpLevel: 1,
          stepsSeen: 2,
          message: 'Good catch using the clue.',
        };
      }
      var diag2 = diagnoseReadingResponse(item, 'guided', idx);
      if (diag2) branchState.lastDiagnosis = diag2;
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
      var right3 = evaluateItemSubmission(item, 'micro_lesson', idx);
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
        branchState.outcome = 'needs_teacher_pivot';
        var alert = buildTeacherAlertObject(bank, item, newCycles, null, branchState.lastDiagnosis);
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
    11: ['clause', 'cause', 'clause', 'cause', 'clause', 'combine', 'contrast'],
    12: ['agreement', 'punctuation', 'evidence', 'agreement', 'punctuation', 'evidence', 'contrast'],
    13: ['modifier', 'cause', 'contrast', 'commas', 'modifier', 'commas', 'clause'],
    14: ['parallel', 'contrast', 'clause', 'contrast', 'parallel', 'contrast', 'evidence'],
    15: ['punctuation', 'academic', 'qualify', 'voice', 'dash', 'punctuation', 'craft'],
    16: ['colon', 'synthesis', 'qualify', 'synthesis', 'synthesis', 'colon', 'contrast']
  };

  function lessonForTask(task, step) {
    var sk = String(task.skillCode || '').toLowerCase();
    var word = String(task.targetWord || '').toLowerCase();
    var dictMatch = /^dictation_s(\d+)/.exec(sk);
    if (dictMatch) {
      var ds = Number(dictMatch[1]) || step;
      if (ds <= 2) return 'soundMap';
      if (ds === 3) return 'short';
      if (ds === 4) return 'digraph';
      if (ds === 5) return 'blend';
      if (ds === 6) return 'silentE';
      if (ds === 7) return 'vowelTeam';
      if (ds === 8) return /(?:oi|oy|ou|ow)/.test(word) ? 'glide' : 'rVowel';
      if (ds === 9) return 'syllable';
      if (ds === 10) return 'affixes';
      if (ds === 11) return 'powerupAffixes';
      return 'roots';
    }
    var assembly = /^clause_s(\d+)_cl\d+_([1-7])$/.exec(sk);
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
    if (/prefix|morpheme|morph_meaning|affix|assimilated|assim_/.test(sk)) return step >= 11 ? 'powerupAffixes' : 'affixes';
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
      'syllable', 'affixes', 'powerupAffixes', 'agreement', 'roots', 'academic', 'punctuation', 'synthesis'][step];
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

  function secondaryHandoff(bank, track, previous, incoming, now) {
    if (!bank || !own(TRACK_START, track)) return null;
    var out = { track: track, info: bank.SECONDARY_TRACKS[track], unlockedAt: isoNow(now), strands: {} };
    SECONDARY_KEYS.forEach(function (key) {
      var old = previous && previous.strands && previous.strands[key];
      var fresh = incoming && incoming[key];
      var source = fresh && (!old || Number(fresh.time || 0) >= Number(old.time || 0)) ? fresh : old;
      if (!source || !own(TRACK_START, source.track) || !Number.isInteger(source.total) ||
          source.total < 1 || source.total > 999 || !Number.isInteger(source.correct) ||
          source.correct < 0 || source.correct > source.total) return;
      out.strands[key] = {
        strand: key, track: source.track,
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
    if (!item) return '';
    if (typeof item.powerUpStrand === 'string' && SECONDARY_KEYS.indexOf(item.powerUpStrand) >= 0) {
      return item.powerUpStrand;
    }
    var sk = String(item.skillCode || '');
    if (item.strand === 'comprehension') return 'comprehension';
    if (/clause|sva_|subordinate|concession|semicolon|colon_|grammar|syntax|parallel|modifier|fragment|runon|transition|splice|participial|counterclaim|attribution|concise|active_analytical|emdash|text_struct_signal|hedging|quote_integration|synthesis_thesis|cohesion|reading_boundary|reading_contrast|reading_modifier|reading_parallel|reading_concise|reading_qualified|appositive|relative_which|pu_synthesis_verb|rebuttal_transition|rhetorical_concession/.test(sk)) {
      return 'grammar';
    }
    if (item.strand === 'fluency' && Number(item.step) >= 11) return 'grammar';
    if (item.strand === 'structural' || /prefix|suffix|root|greek|morph|assim_|vocab_|connotation/.test(sk)) {
      return 'word_study';
    }
    if (item.strand === 'vocabulary' && Number(item.step) >= 11) return 'word_study';
    return '';
  }

  var POWERUP_STRAND_LABELS = {
    word_study: 'Word Study',
    grammar: 'Grammar',
    comprehension: 'Comprehension',
  };
  var POWERUP_BANDS = [
    { key: 'foundational', label: 'Foundational', steps: [11, 12] },
    { key: 'intermediate', label: 'Intermediate', steps: [13, 14] },
    { key: 'advanced', label: 'Advanced', steps: [15, 16] },
  ];

  function getPowerUpStrandProgress(profile, options) {
    var bank = getBank();
    var opts = options || {};
    var extraItems = Array.isArray(opts.extraItems) ? opts.extraItems : [];
    var histById = Object.create(null);
    if (profile && Array.isArray(profile.attemptHistory)) {
      profile.attemptHistory.forEach(function (h) {
        if (h && h.itemId && Number(h.step) >= 11) histById[h.itemId] = h;
      });
    }

    var catalogByStep = Object.create(null);
    var skillByStepId = Object.create(null);
    for (var s = 11; s <= 16; s += 1) {
      var list = bank ? buildCombinedStepItems(bank, s, extraItems) : [];
      catalogByStep[s] = list;
      skillByStepId[s] = Object.create(null);
      list.forEach(function (it) {
        if (it && it.id) skillByStepId[s][it.id] = secondarySkill(it);
      });
    }

    var strandsOut = {};
    var totalIndependent = 0;
    var totalCompleted = 0;
    var totalItems = 0;
    var flaggedCount = 0;

    SECONDARY_KEYS.forEach(function (strandKey) {
      var entry = {
        strand: strandKey,
        label: POWERUP_STRAND_LABELS[strandKey] || strandKey,
        total: 0,
        completed: 0,
        independent: 0,
        flagged: 0,
        pct: 0,
        currentBand: 'foundational',
      };
      POWERUP_BANDS.forEach(function (band) {
        var bTotal = 0;
        var bCompleted = 0;
        var bIndependent = 0;
        var bFlagged = 0;
        band.steps.forEach(function (st) {
          var stepCat = catalogByStep[st] || [];
          stepCat.forEach(function (it) {
            if (secondarySkill(it) === strandKey) bTotal += 1;
          });
          var ms = profile && profile.milestones && profile.milestones[st];
          var compSeen = Object.create(null);
          var indSeen = Object.create(null);
          var resolveStrand = function (id) {
            if (skillByStepId[st] && skillByStepId[st][id]) return skillByStepId[st][id];
            if (histById[id]) return secondarySkill(histById[id]);
            return '';
          };
          if (ms && Array.isArray(ms.completedIds)) {
            ms.completedIds.forEach(function (id) {
              if (!id || compSeen[id]) return;
              if (resolveStrand(id) === strandKey) {
                compSeen[id] = true;
                bCompleted += 1;
              }
            });
          }
          if (ms && Array.isArray(ms.independentIds)) {
            ms.independentIds.forEach(function (id) {
              if (!id || indSeen[id]) return;
              if (resolveStrand(id) === strandKey) {
                indSeen[id] = true;
                bIndependent += 1;
              }
            });
          }
          if (profile && Array.isArray(profile.needsTeacherQueue)) {
            profile.needsTeacherQueue.forEach(function (a) {
              if (a && a.step === st && secondarySkill(a) === strandKey) bFlagged += 1;
            });
          }
        });
        var target = bTotal > 0 ? Math.min(bTotal, 4) : 0;
        var done = target > 0 && bIndependent >= target;
        var pct = bTotal > 0 ? Math.min(100, Math.round((bIndependent / bTotal) * 100)) : 0;
        entry[band.key] = {
          band: band.key,
          label: band.label,
          steps: band.steps.slice(),
          total: bTotal,
          completed: bCompleted,
          independent: bIndependent,
          target: target,
          done: done,
          pct: pct,
          flagged: bFlagged,
        };
        entry.total += bTotal;
        entry.completed += bCompleted;
        entry.independent += bIndependent;
        entry.flagged += bFlagged;
      });
      entry.pct = entry.total > 0 ? Math.min(100, Math.round((entry.independent / entry.total) * 100)) : 0;
      var handoffRow = profile && profile.secondaryHandoff && profile.secondaryHandoff.strands && profile.secondaryHandoff.strands[strandKey];
      var handoffTrack = handoffRow ? (handoffRow.override || handoffRow.track) : '';
      var curStep = Number((profile && profile.currentStep) || 1);
      if (entry.intermediate.done || handoffTrack === 'advanced' || curStep >= 15) {
        entry.currentBand = 'advanced';
      } else if (entry.foundational.done || handoffTrack === 'builder' || curStep >= 13) {
        entry.currentBand = 'intermediate';
      } else {
        entry.currentBand = 'foundational';
      }
      strandsOut[strandKey] = entry;
      totalIndependent += entry.independent;
      totalCompleted += entry.completed;
      totalItems += entry.total;
      flaggedCount += entry.flagged;
    });

    return {
      strands: strandsOut,
      list: SECONDARY_KEYS.map(function (k) { return strandsOut[k]; }),
      bands: POWERUP_BANDS.map(function (b) { return b.key; }),
      totalIndependent: totalIndependent,
      totalCompleted: totalCompleted,
      totalItems: totalItems,
      flaggedCount: flaggedCount,
    };
  }

  // Keep the main map position. Use a matched example from either of the
  // two steps in a track, preferring new work before an assisted retry.
  function selectSecondaryItem(profile, key, extraItems) {
    var handoff = profile && profile.secondaryHandoff;
    var row = handoff && handoff.strands && handoff.strands[key];
    if (!row || SECONDARY_KEYS.indexOf(key) < 0) return null;
    var start = TRACK_START[row.override || row.track];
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

  function applyPlacement(profile, placementResult, now) {
    var bank = getBank();
    if (!profile || !placementResult) return profile;
    var step = clampStep(placementResult.recommendedStep || 1, bank);
    profile.placement = placementResult;
    profile.currentStep = step;
    if (step >= 11 || placementResult.skin === 'cards') profile.skin = 'cards';
    for (var s = 1; s <= step; s += 1) {
      if (profile.milestones[s]) {
        profile.milestones[s].unlocked = true;
      }
    }
    if (placementResult.secondaryReady && placementResult.secondaryTrack && bank) {
      profile.secondaryHandoff = secondaryHandoff(bank, placementResult.secondaryTrack, profile.secondaryHandoff, placementResult.secondaryStrands, now);
    }
    profile.updatedAt = isoNow(now);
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
    var rawWords = Number(entry.wordsRead);
    if (!Number.isFinite(rawWords) || Math.round(rawWords) < 1) return null;
    var wordsRead = Math.max(1, Math.min(2000, Math.round(rawWords)));
    var errors = Math.max(0, Math.min(wordsRead, Math.round(Number(entry.errors) || 0)));
    var selfCorrections = Math.max(0, Math.min(wordsRead, Math.round(Number(entry.selfCorrections) || 0)));
    var rawSec = Number(entry.seconds);
    var seconds = Math.max(1, Math.min(3600, Math.round(Number.isFinite(rawSec) && rawSec > 0 ? rawSec : 60)));
    var wordsCorrect = Math.max(0, wordsRead - errors);
    var wcpm = Math.round((wordsCorrect / seconds) * 60);
    var accuracyPct = Math.round((wordsCorrect / wordsRead) * 100);
    var cleanWordList = function (arr) {
      if (!Array.isArray(arr)) return [];
      var out = [];
      for (var i = 0; i < arr.length && out.length < 20; i += 1) {
        var w = responseText(arr[i]).slice(0, 40);
        if (w) out.push(w);
      }
      return out;
    };
    var rec = {
      seq: ++profile.returnSequence,
      activeSecondsAt: profile.activeSeconds,
      step: clampStep(entry.step || profile.currentStep || 1, getBank()),
      passageTitle: String(entry.passageTitle || 'Connected Passage').slice(0, 100),
      wordsRead: wordsRead,
      wordsCorrect: wordsCorrect,
      errors: errors,
      selfCorrections: selfCorrections,
      errorWords: cleanWordList(entry.errorWords),
      scWords: cleanWordList(entry.scWords),
      seconds: seconds,
      wcpm: wcpm,
      accuracyPct: accuracyPct,
      untimed: Boolean(entry.untimed || profile.untimedMode),
      recordedAt: isoNow(entry.now),
    };
    if (!Array.isArray(profile.oralChecks)) profile.oralChecks = [];
    profile.oralChecks.push(rec);
    profile.updatedAt = isoNow(entry.now);
    return rec;
  }

  var oralClipSeq = 0;

  function sanitizeOralClip(raw, bank) {
    if (!isPlainObject(raw)) return null;
    var dataUrl = typeof raw.dataUrl === 'string' ? raw.dataUrl.trim() : '';
    if (!dataUrl || dataUrl.length > MAX_ORAL_CLIP_DATAURL_LEN || !ORAL_CLIP_DATAURL_RE.test(dataUrl)) return null;
    var rawText = responseText(raw.text || '').slice(0, 2400);
    var rawWords = Array.isArray(raw.words)
      ? raw.words.slice(0, 350).map(function (w) { return responseText(w).slice(0, 40); }).filter(Boolean)
      : rawText.split(/\s+/).filter(Boolean).slice(0, 350).map(function (w) { return w.slice(0, 40); });
    if (!rawWords.length && rawText) rawWords = rawText.split(/\s+/).filter(Boolean).slice(0, 350);
    var cleanText = rawText || rawWords.join(' ').slice(0, 2400);
    var step = clampStep(raw.step || 1, bank || getBank());
    var mimeMatch = /^data:(audio\/[a-z0-9.+-]+(?:;[a-z0-9.=_-]+)*);base64,/i.exec(dataUrl);
    var mime = typeof raw.mime === 'string' && /^audio\/[a-z0-9.+-]+(?:;[a-z0-9.=_-]+)*$/i.test(raw.mime.trim())
      ? raw.mime.trim().slice(0, 64)
      : (mimeMatch ? mimeMatch[1].slice(0, 64) : 'audio/webm');
    var rawId = typeof raw.id === 'string' && /^[a-zA-Z0-9_.:-]{4,64}$/.test(raw.id.trim())
      ? raw.id.trim()
      : ('clip_step' + step + '_' + Date.now().toString(36) + '_' + (++oralClipSeq).toString(36) + '_' + Math.floor(Math.random() * 1296).toString(36));
    var dur = Math.max(1, Math.min(MAX_ORAL_CLIP_SEC, Math.round(Number(raw.durationSec) || 1)));
    var bytes = clampNonNegInt(raw.byteLength, 270000);
    var recAt = typeof raw.recordedAt === 'string' && raw.recordedAt.trim()
      ? raw.recordedAt.trim().slice(0, 40)
      : isoNow(raw.now);
    return {
      id: rawId,
      step: step,
      title: responseText(raw.title || ('Step ' + step + ' Oral Reading')).slice(0, 100),
      source: raw.source === 'minibook' ? 'minibook' : 'oral_check',
      text: cleanText,
      words: rawWords,
      durationSec: dur,
      mime: mime,
      dataUrl: dataUrl,
      byteLength: bytes,
      recordedAt: recAt,
    };
  }

  function recordOralClip(profile, clip) {
    if (!profile || !clip) return null;
    var clean = sanitizeOralClip(clip, getBank());
    if (!clean) return null;
    if (!Array.isArray(profile.oralClips)) profile.oralClips = [];
    profile.oralClips = profile.oralClips.filter(function (c) { return c && c.id !== clean.id; });
    profile.oralClips.push(clean);
    if (profile.oralClips.length > MAX_ORAL_CLIPS) {
      profile.oralClips = profile.oralClips.slice(-MAX_ORAL_CLIPS);
    }
    profile.updatedAt = isoNow(clip.now);
    return clean;
  }

  function removeOralClip(profile, clipId) {
    if (!profile || !Array.isArray(profile.oralClips) || !clipId) return false;
    var before = profile.oralClips.length;
    profile.oralClips = profile.oralClips.filter(function (c) { return c && c.id !== String(clipId); });
    if (profile.oralClips.length !== before) {
      profile.updatedAt = isoNow();
      return true;
    }
    return false;
  }

  // Deterministic zero-AI self-check for PowerUp Steps 11-16 CER Quick Evidence Write
  var MAX_CER_WRITES = 20;
  var MAX_CER_CHARS = 400;
  var MAX_CER_LITE_CHARS = 180;

  function evaluateCerQuickWrite(rawText, context) {
    var txt = String(rawText || '').replace(/\s+/g, ' ').trim().slice(0, MAX_CER_CHARS);
    var words = txt ? txt.split(/\s+/).filter(Boolean) : [];
    var hasClaim = txt.length >= 20 && words.length >= 4;
    var hasQuote = /["“”'][^"“”']{2,}["“”']/.test(txt);
    var hasEvidenceCue = /\b(?:text|passage|source|sentence|author|paragraph|states|shows|reports|according to|evidence|data|percent|%|\d+)\b/i.test(txt);
    var ctxWords = [];
    if (context && typeof context === 'object') {
      String(context.passageText || context.passageTitle || '').toLowerCase().replace(/[^a-z\s]/g, ' ').split(/\s+/).forEach(function (w) {
        if (w.length >= 6 && ctxWords.indexOf(w) < 0) ctxWords.push(w);
      });
    }
    var low = txt.toLowerCase();
    var hasPassageTerm = ctxWords.some(function (w) { return low.indexOf(w) >= 0; });
    var hasEvidence = hasQuote || hasEvidenceCue || (hasClaim && hasPassageTerm);
    var hasReasoning = /\b(?:because|therefore|since|proves|demonstrates|suggests|explains|means|shows that|consequently|as a result|so that|thus|which|reveals)\b/i.test(txt);
    var count = (hasClaim ? 1 : 0) + (hasEvidence ? 1 : 0) + (hasReasoning ? 1 : 0);
    return {
      claim: hasClaim,
      evidence: hasEvidence,
      reasoning: hasReasoning,
      count: count,
      length: txt.length,
    };
  }

  function recordCerQuickWrite(profile, entry) {
    if (!profile || !entry) return null;
    var text = String(entry.text || '').replace(/\s+/g, ' ').trim().slice(0, MAX_CER_CHARS);
    if (text.length < 8) return null;
    var step = clampStep(entry.step || profile.currentStep || 11, getBank());
    var title = responseText(entry.passageTitle || entry.title || ('Step ' + step + ' Evidence Write')).slice(0, 100);
    var itemId = typeof entry.itemId === 'string' && entry.itemId.trim()
      ? entry.itemId.trim().slice(0, 64)
      : ('cer_step' + step + '_' + (++oralClipSeq));
    var checks = evaluateCerQuickWrite(text, { passageTitle: title, passageText: entry.passageText || '' });
    var rec = {
      id: itemId,
      step: step,
      passageTitle: title,
      prompt: responseText(entry.prompt || 'Quick Evidence Write (Claim, Evidence, Reasoning)').slice(0, 140),
      text: text,
      checks: { claim: checks.claim, evidence: checks.evidence, reasoning: checks.reasoning },
      recordedAt: isoNow(entry.now),
    };
    if (!Array.isArray(profile.cerWrites)) profile.cerWrites = [];
    profile.cerWrites = profile.cerWrites.filter(function (c) { return c && c.id !== rec.id; });
    profile.cerWrites.push(rec);
    if (profile.cerWrites.length > MAX_CER_WRITES) {
      profile.cerWrites = profile.cerWrites.slice(-MAX_CER_WRITES);
    }
    profile.updatedAt = isoNow(entry.now);
    return rec;
  }

  function nextPracticeDay(ts, days) {
    var offset = Math.max(1, Math.min(7, Math.round(Number(days) || 1)));
    var next = new Date(ts);
    next.setHours(24 * offset, 0, 0, 0);
    return next.getTime();
  }

  function scheduleRetention(profile, item, cleanPass, now) {
    if (!profile || !item) return null;
    if (!profile.skillRetention || typeof profile.skillRetention !== 'object') profile.skillRetention = {};
    var key = (item._reviewKey && own(profile.skillRetention, item._reviewKey))
      ? item._reviewKey
      : ('step' + item.step + ':' + item.skillCode);
    var ts = (now instanceof Date ? now.getTime() : (typeof now === 'number' ? now : Date.now()));
    var cur = profile.skillRetention[key];
    var targetStep = cur && cur.step != null ? cur.step : item.step;
    var targetStrand = (cur && cur.strand) ? cur.strand : item.strand;
    var targetSkillCode = (cur && cur.skillCode) ? cur.skillCode : item.skillCode;
    // Today's extra examples cannot finish or postpone tomorrow's check.
    if (!Number.isFinite(ts)) return null;
    if (cur && (cur.needsRepair || Number.isFinite(cur.teacherCheckAt)) && Number(cur.nextReviewAt) > ts) return cur;
    completeTeacherCheck(profile, cur, ts, cleanPass);
    if (cleanPass) {
      // More examples on the same day are practice, not a spaced review.
      if (cur && Number(cur.nextReviewAt) > ts) return cur;
      var stage = cur && !cur.needsRepair ? Math.min(RETENTION_DAYS.length - 1, Number(cur.stage || 0) + 1) : 0;
      var days = RETENTION_DAYS[stage] || 7;
      profile.skillRetention[key] = {
        key: key,
        itemId: item.id,
        step: targetStep,
        strand: targetStrand,
        skillCode: targetSkillCode,
        stage: stage,
        nextReviewAt: ts + days * 86400000,
        lastReviewedAt: ts,
      };
    } else {
      // A first encounter can require support too. Revisit that skill on
      // the next local day, preferring a different example when available.
      var repairRec = {
        key: key, itemId: item.id, step: targetStep, strand: targetStrand,
        skillCode: targetSkillCode, stage: 0, needsRepair: true,
        nextReviewAt: nextPracticeDay(ts), lastReviewedAt: ts
      };
      if (cur && Number.isFinite(cur.teacherCheckAt)) {
        repairRec.teacherCheckAt = cur.teacherCheckAt;
      }
      profile.skillRetention[key] = repairRec;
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

  function isPracticeRepeat(profile, item, now) {
    return !!(profile && item && item.id && practicedToday(profile, item.step, now)[item.id]);
  }

  var SKILL_GROUP_ALIASES = {
    short_vowels: 'short',
    cvc_decoding: 'short',
    digraphs: 'digraph',
    blends: 'blend',
    silent_e: 'silentE',
    vowel_teams: 'vowelTeam',
    soft_cg: 'soft',
    two_syllable_split: 'syllable',
    pic_match_s1_first: 'firstSound',
    pic_match_s2_middle: 'short',
    pic_match_s2_rhyme: 'rhyme',
    cat_cvc: 'short',
    cat_digraph: 'digraph',
    cat_blend: 'blend',
    cat_vce: 'silentE',
    cat_vteam: 'vowelTeam',
    cat_complex: 'complex',
    cat_two_syl: 'syllable',
    cat_multi: 'affixes',
  };

  function canonicalSkillGroup(item) {
    if (!item || item.step == null) return '';
    var raw = String(item.skillGroup || '').trim();
    if (raw) {
      if (own(SKILL_GROUP_ALIASES, raw)) return SKILL_GROUP_ALIASES[raw];
      if (/^prosody_scoop_s\d+$/i.test(raw)) return 'phrase';
      if (/^clause_s\d+$/i.test(raw)) return lessonForTask(item, item.step) || 'clause';
      if (/^dictation_s\d+$/i.test(raw)) return lessonForTask(item, item.step) || raw;
      if (/^morph_split_s\d+$/i.test(raw)) return 'syllable';
      if (/^morph_meaning_/i.test(raw)) return Number(item.step) >= 11 ? 'powerupAffixes' : 'affixes';
    }
    return lessonForTask(item, item.step) || raw || String(item.skillCode || '').trim();
  }

  function cycleKeyFor(item) {
    if (!item || item.step == null) return '';
    var group = canonicalSkillGroup(item);
    return group ? ('step' + item.step + ':' + group) : '';
  }

  function getSkillCycles(profile, item) {
    if (!profile || !item || !profile.skillCycles) return 0;
    var exactKey = 'step' + item.step + ':' + item.skillCode;
    var groupKey = cycleKeyFor(item);
    return Math.max(
      Number(profile.skillCycles[exactKey] || 0),
      groupKey ? Number(profile.skillCycles[groupKey] || 0) : 0
    );
  }

  function buildAlertFromSubmission(bankRef, it, cyc, sub, nowVal) {
    var alert = buildTeacherAlertObject(bankRef, it, cyc, nowVal);
    var phases = Array.isArray(sub.responsePhases) ? sub.responsePhases : [];
    var resps = Array.isArray(sub.responses) ? sub.responses : [];
    var firstPhase = phases[0] || (sub.helpMode || 'standard');
    alert.itemId = it.id;
    alert.itemType = it.itemType || 'mc';
    alert.soundTask = it.soundTask || '';
    alert.ruleTitle = responseText(it.microLesson && it.microLesson.ruleTitle);
    alert.prompt = responseText(it.prompt);
    alert.stimulus = responseText(it.stimulus);
    alert.firstPhase = firstPhase;
    alert.firstResponse = resps.length ? responseText(resps[0]) : '';
    alert.expectedResponse = expectedResponse(it, firstPhase, null);
    alert.checkPrompt = responseText(it.microLesson && it.microLesson.checkPrompt);
    alert.checkStimulus = responseText(it.microLesson && it.microLesson.checkStimulus);
    alert.checkResponse = resps.length ? responseText(resps[resps.length - 1]) : '';
    alert.checkExpected = it.microLesson ? describeResponse(it, 'micro_lesson', it.microLesson.checkAnswer) : '';
    alert.ruleBody = responseText(it.microLesson && it.microLesson.ruleBody);
    if (sub.misconceptionCode) alert.misconceptionCode = responseText(sub.misconceptionCode);
    if (sub.misconceptionLabel) alert.misconceptionLabel = responseText(sub.misconceptionLabel);
    if (sub.misconceptionNote) alert.misconceptionNote = responseText(sub.misconceptionNote);
    if (sub.markedParagraph) alert.markedParagraph = sub.markedParagraph;
    return alert;
  }

  function recordOutcome(profile, item, submission, options) {
    if (!profile || !item || !submission || !submission.outcome) return { advanced: false, unlockedSecondary: false };
    var opts = options || {};
    var step = item.step;
    var mState = profile.milestones[step];
    var stState = profile.strands[item.strand];
    var key = 'step' + step + ':' + item.skillCode;
    var groupKey = cycleKeyFor(item);
    var isFallbackPractice = Boolean(item._allFlaggedFallback);
    var practice = isFallbackPractice || isPracticeRepeat(profile, item, opts.now);
    var independent = !practice && submission.outcome === 'mastered' && !(Number(submission.helpLevel) > 0)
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

    var tsNow = (opts.now instanceof Date ? opts.now.getTime() : (typeof opts.now === 'number' ? opts.now : Date.now()));
    var retKey = (item._reviewKey && profile.skillRetention && own(profile.skillRetention, item._reviewKey))
      ? item._reviewKey
      : key;
    var existingRet = profile.skillRetention && profile.skillRetention[retKey];
    var wasPendingTeacherRecheck = !!(existingRet && Number.isFinite(existingRet.teacherCheckAt)
      && Number.isFinite(tsNow) && tsNow >= Number(existingRet.nextReviewAt || 0));
    var wasSpacedReview = Boolean(item._isSpacedReview
      || (existingRet && Number(existingRet.nextReviewAt) > 0 && Number(existingRet.nextReviewAt) <= tsNow && !practice));

    // Keep assisted completions visible while counting distinct independent examples for progression.
    if (!isFallbackPractice) {
      if (completed) {
        if (profile.completedItemIds.indexOf(item.id) < 0) profile.completedItemIds.push(item.id);
        if (mState && mState.completedIds.indexOf(item.id) < 0) mState.completedIds.push(item.id);
        profile.skillCycles[key] = 0;
        if (groupKey && groupKey !== key) profile.skillCycles[groupKey] = 0;
        if (independent) creditIndependent(profile, step, item.id, item.strand);
      } else {
        var prevCycles = getSkillCycles(profile, item);
        var effectiveCycles = Math.max(Number(submission.microLessonCycles || 0), prevCycles + 1);
        if (wasPendingTeacherRecheck) {
          effectiveCycles = Math.max(MAX_MICRO_LESSON_CYCLES, effectiveCycles);
        }
        profile.skillCycles[key] = effectiveCycles;
        if (groupKey && groupKey !== key) profile.skillCycles[groupKey] = effectiveCycles;
        if (effectiveCycles >= MAX_MICRO_LESSON_CYCLES && (submission.outcome !== 'needs_teacher_pivot' || !submission.teacherAlert)) {
          submission.outcome = 'needs_teacher_pivot';
          submission.microLessonCycles = effectiveCycles;
          submission.teacherAlert = buildAlertFromSubmission(getBank(), item, effectiveCycles, submission, opts.now);
          submission.message = 'Good effort trying that pattern — your teacher has a quick 5-minute tip for it. Let us switch to a skill you are ready for now.';
        }
      }
      // A correct retry neither resets a successful review nor clears the need
      // for a fresh check tomorrow. A continued difficulty still gets support.
      if (!practice || !completed) scheduleRetention(profile, item, independent, opts.now);
    }

    // Detect L1 phonological transfer when multilingual learner needs guided, micro-lesson, or teacher support
    var neededSupport = !completed || Number(submission.helpLevel || 0) >= 1
      || Number(submission.stepsSeen || 1) > 1
      || (submission.helpMode && submission.helpMode !== 'standard')
      || submission.outcome === 'completed_guided' || submission.outcome === 'completed_after_lesson'
      || submission.outcome === 'retry_later' || submission.outcome === 'needs_teacher_pivot';
    var l1Info = neededSupport ? evaluateL1Transfer(profile.homeLanguage, item, opts.l1Module) : null;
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

    if (!isFallbackPractice && submission.outcome === 'needs_teacher_pivot' && submission.teacherAlert) {
      if (opts.now != null) submission.teacherAlert.flaggedAt = isoNow(opts.now);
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
      isSpacedReview: wasSpacedReview,
      wasTeacherRecheck: wasPendingTeacherRecheck,
      misconceptionCode: responseText(submission.misconceptionCode || ''),
      misconceptionLabel: responseText(submission.misconceptionLabel || ''),
      misconceptionNote: responseText(submission.misconceptionNote || ''),
      l1TransferNote: l1Info ? (l1Info.languageName + ': ' + l1Info.patternLabel + ' (' + l1Info.examplePair + ')') : '',
      timestamp: isoNow(opts.now),
    });

    profile.updatedAt = isoNow(opts.now);
    var progress = evaluateStep(profile, step, opts.now);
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
    // A stable sample size across Steps 1-16 even when extra item pools are loaded mid-session.
    var units = getStepUnits(profile, step);
    if (profile.strictUnitGates) return { count: units.unitsDone, target: units.totalUnits, label: 'units' };
    var m = profile.milestones[step];
    var baseLen = buildCombinedStepItems(getBank(), step).length;
    var target = Math.min(8, Math.ceil(baseLen * STEP_MASTERY_THRESHOLD));
    return { count: m ? m.independentIds.length : 0, target: target, label: 'independent answers' };
  }

  function evaluateStep(profile, step, now) {
    var bank = getBank();
    var mState = profile.milestones[step];
    var advanced = false;
    var unlockedSecondary = false;
    if (bank && mState && !mState.mastered) {
      var goal = getStepGoal(profile, step);
      var latestCheckByKey = Object.create(null);
      (profile.teacherChecks || []).forEach(function (c, idx) {
        if (!c || c.step !== step || c.adHoc) return;
        var ck = String(c.key || ('idx_' + idx));
        var prev = latestCheckByKey[ck];
        var cTime = Number.isFinite(c.taughtAt) ? c.taughtAt : idx;
        var pTime = prev ? (Number.isFinite(prev.taughtAt) ? prev.taughtAt : prev._idx) : -Infinity;
        if (!prev || cTime >= pTime) {
          latestCheckByKey[ck] = { check: c, taughtAt: c.taughtAt, _idx: idx };
        }
      });
      var hasUnresolvedTeacherCheck = Object.keys(latestCheckByKey).some(function (ck) {
        var fu = latestCheckByKey[ck].check.followUp;
        return fu === 'pending' || fu === 'needs_practice';
      });
      var needsSupport = (profile.needsTeacherQueue || []).some(function (a) { return a && a.step === step; })
        || hasUnresolvedTeacherCheck;
      var powerUpStrandGateMet = true;
      if (step >= 11) {
        // Prevent advancing a PowerUp step via a single filtered strand (e.g., Word Study only).
        // Require independent passes across at least 2 distinct PowerUp strands (word_study, grammar, comprehension).
        var stepCatalog = buildCombinedStepItems(bank, step);
        var catById = Object.create(null);
        stepCatalog.forEach(function (it) {
          if (it && it.id) catById[it.id] = it;
        });
        var histById = Object.create(null);
        (profile.attemptHistory || []).forEach(function (h) {
          if (h && h.step === step && h.itemId) histById[h.itemId] = h;
        });
        var puStrands = Object.create(null);
        var resolvedAny = false;
        (mState.independentIds || []).forEach(function (id) {
          if (!id) return;
          var src = catById[id] || histById[id] || findKnownItemById(bank, id);
          var ps = src ? secondarySkill(src) : '';
          if (ps && SECONDARY_KEYS.indexOf(ps) >= 0) {
            puStrands[ps] = true;
            resolvedAny = true;
          }
        });
        if (resolvedAny && Object.keys(puStrands).length < 2) {
          powerUpStrandGateMet = false;
        }
      }
      if (goal.target > 0 && goal.count >= goal.target && !needsSupport && powerUpStrandGateMet) {
        mState.mastered = true;
        mState.badgeEarnedAt = isoNow(now);
        if (step === bank.MILESTONES.length) {
          // Completed Step 10 -> unlock Secondary Reading Tracks AND Step 11 (PowerUp Bridge I)!
          var firstTryRate = mState.attempted ? (mState.firstTryRight / mState.attempted) : 0.7;
          var track = firstTryRate >= 0.85 ? 'advanced' : (firstTryRate >= 0.65 ? 'builder' : 'bridge');
          profile.secondaryHandoff = secondaryHandoff(bank, track, profile.secondaryHandoff, null, now);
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

    profile.updatedAt = isoNow(now);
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
    var recheckDays = Math.max(1, Math.min(7, Math.round(Number(opts.recheckDays) || 1)));
    var cleanNote = responseText(opts.note || '').slice(0, 160);
    var check = {
      key: alertId,
      step: alert.step,
      strand: alert.strand || '',
      skillName: responseText(alert.skillName) || alert.skillCode,
      observation: opts.observation,
      note: cleanNote,
      recheckDays: recheckDays,
      taughtAt: ts,
      dueAt: nextPracticeDay(ts, recheckDays),
      followUp: 'pending',
    };
    if (!Array.isArray(profile.teacherChecks)) profile.teacherChecks = [];
    profile.teacherChecks.push(check);
    profile.teacherChecks = profile.teacherChecks.slice(-50);
    profile.skillRetention[alertId] = {
      key: alertId, itemId: alert.itemId || '', step: alert.step, skillCode: alert.skillCode,
      strand: alert.strand, stage: 0, needsRepair: true, teacherCheckAt: ts,
      nextReviewAt: check.dueAt
    };
    resolveTeacherAlert(profile, alertId, new Date(ts));
    profile.updatedAt = isoNow(new Date(ts));
    return check;
  }

  function recordAdHocTeacherCheck(profile, options) {
    var opts = options && typeof options === 'object' ? options : null;
    if (!profile || !opts || CHECK_OBSERVATIONS.indexOf(opts.observation) < 0) return null;
    var ts = opts.now instanceof Date ? opts.now.getTime() : (typeof opts.now === 'number' ? opts.now : Date.now());
    if (!Number.isFinite(ts)) return null;
    var bank = getBank();
    var step = clampStep(opts.step || profile.currentStep || 1, bank);
    var ms = getMilestoneAny(bank, step);
    var strand = (typeof opts.strand === 'string' && own(profile.strands, opts.strand))
      ? opts.strand
      : (step <= 2 ? 'phonological' : (step >= 9 ? 'structural' : 'phonics'));
    var rawCode = String(opts.skillCode || '').replace(/[^a-z0-9_.-]+/gi, '_').replace(/^_+|_+$/g, '').slice(0, 80);
    var skillCode = rawCode || ('confer_' + strand);
    var key = 'step' + step + ':' + skillCode;
    var skillName = responseText(opts.skillName) || (ms ? ms.name : ('Step ' + step));
    var cleanNote = responseText(opts.note || '').slice(0, 160);
    var recheckDays = Math.max(1, Math.min(7, Math.round(Number(opts.recheckDays) || 1)));
    var dueAt = nextPracticeDay(ts, recheckDays);
    var needsFollowUp = opts.observation === 'with_support' || opts.observation === 'revisit' || opts.recheckDays != null;
    var check = {
      key: key,
      step: step,
      strand: strand,
      skillName: skillName,
      observation: opts.observation,
      note: cleanNote,
      recheckDays: recheckDays,
      adHoc: true,
      taughtAt: ts,
      dueAt: dueAt,
      followUp: needsFollowUp ? 'pending' : (opts.observation === 'independent' ? 'independent' : 'pending'),
    };
    if (!Array.isArray(profile.teacherChecks)) profile.teacherChecks = [];
    profile.teacherChecks.push(check);
    profile.teacherChecks = profile.teacherChecks.slice(-50);
    if (check.followUp === 'pending') {
      if (!profile.skillRetention || typeof profile.skillRetention !== 'object') profile.skillRetention = {};
      profile.skillRetention[key] = {
        key: key, itemId: '', step: step, skillCode: skillCode,
        strand: strand, stage: 0, needsRepair: true, teacherCheckAt: ts,
        nextReviewAt: dueAt,
      };
    }
    if ((profile.needsTeacherQueue || []).some(function (a) { return a && a.id === key; })) {
      resolveTeacherAlert(profile, key, new Date(ts));
    } else {
      profile.updatedAt = isoNow(new Date(ts));
    }
    return check;
  }

  function buildRtiLogRows(profile) {
    if (!profile || typeof profile !== 'object') return [];
    var rows = [];
    var checks = Array.isArray(profile.teacherChecks) ? profile.teacherChecks : [];
    checks.forEach(function (c) {
      if (!c) return;
      var status = c.followUp === 'independent'
        ? 'rechecked_independent'
        : (c.followUp === 'needs_practice' ? 'needs_follow_up' : 'pending_recheck');
      rows.push({
        date: Number.isFinite(c.taughtAt) ? todayKey(c.taughtAt) : '',
        domain: 'reading',
        step: Number(c.step) || 1,
        strand: responseText(c.strand || ''),
        skillCode: String(c.key || '').replace(/^step\d+:/, ''),
        skillName: responseText(c.skillName) || String(c.key || ''),
        observation: c.observation || 'not_checked',
        note: responseText(c.note || '').slice(0, 160),
        nextRecheckDate: Number.isFinite(c.dueAt) ? todayKey(c.dueAt) : '',
        status: status,
        adHoc: Boolean(c.adHoc),
      });
    });
    var alerts = Array.isArray(profile.needsTeacherQueue) ? profile.needsTeacherQueue : [];
    alerts.forEach(function (a) {
      if (!a) return;
      rows.push({
        date: String(a.flaggedAt || '').slice(0, 10) || todayKey(),
        domain: 'reading',
        step: Number(a.step) || 1,
        strand: responseText(a.strand || ''),
        skillCode: responseText(a.skillCode || ''),
        skillName: responseText(a.skillName || a.skillCode || ''),
        observation: 'pending',
        note: responseText(a.misconceptionNote || a.l1TransferNote || '').slice(0, 160),
        nextRecheckDate: '',
        status: 'needs_teacher_check',
        adHoc: false,
      });
    });
    return rows;
  }

  function completeTeacherCheck(profile, rec, ts, cleanPass) {
    if (!rec || !Number.isFinite(rec.teacherCheckAt) || ts < rec.nextReviewAt) return;
    var checks = Array.isArray(profile.teacherChecks) ? profile.teacherChecks : [];
    var check = null;
    for (var i = checks.length - 1; i >= 0; i -= 1) {
      var c = checks[i];
      if (c && c.key === rec.key && (c.taughtAt === rec.teacherCheckAt || c.recheckAt === rec.teacherCheckAt) && c.followUp === 'pending') {
        check = c;
        break;
      }
    }
    if (!check) {
      for (var j = checks.length - 1; j >= 0; j -= 1) {
        var c2 = checks[j];
        if (c2 && c2.key === rec.key && (c2.followUp === 'pending' || c2.followUp === 'needs_practice')) {
          check = c2;
          break;
        }
      }
    }
    if (check) {
      check.followUp = cleanPass ? 'independent' : 'needs_practice';
      check.checkedAt = ts;
    }
    if (cleanPass) {
      delete rec.teacherCheckAt;
    } else {
      var nextAt = nextPracticeDay(ts);
      rec.teacherCheckAt = nextAt;
      if (check) {
        check.dueAt = nextAt;
        check.recheckAt = nextAt;
      }
    }
  }

  function resolveTeacherAlert(profile, alertId, now) {
    if (!profile || !alertId) return false;
    var removed = (profile.needsTeacherQueue || []).find(function (a) { return a && a.id === alertId; });
    var before = profile.needsTeacherQueue.length;
    profile.needsTeacherQueue = profile.needsTeacherQueue.filter(function (a) { return a.id !== alertId; });
    if (own(profile.skillCycles, alertId)) profile.skillCycles[alertId] = 0;
    if (removed) {
      var gKey = cycleKeyFor(removed);
      if (gKey && own(profile.skillCycles, gKey)) profile.skillCycles[gKey] = 0;
    }
    var didRemove = profile.needsTeacherQueue.length < before;
    if (didRemove && removed && own(profile.milestones, removed.step)) {
      evaluateStep(profile, removed.step, now);
    } else {
      profile.updatedAt = isoNow(now);
    }
    return didRemove;
  }

  function todayKey(now) {
    return isoNow(now).slice(0, 10);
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
    var d = now instanceof Date ? now : (Number.isFinite(now) ? new Date(now) : new Date());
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
      return h.storyTitle === cap.title && h.storyForm === cap.form && String(h.timestamp).slice(0, 10) === day;
    });
    return {
      capstone: cap, index: answers.length, right: answers.filter(function (a) { return a.correct; }).length,
      answers: answers, practice: practice, listenRequested: false, learner: profile.learnerCode,
      sequence: profile.returnSequence, complete: false
    };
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
    var practice = !!session.practice;
    session.answers.push({ prompt: question.prompt, response: selected, evidence: evidence,
      correct: correct, listenRequested: !!session.listenRequested });
    profile.attemptHistory.push({
      seq: ++profile.returnSequence, step: cap.step, itemId: 'story_' + cap.step + '_' + cap.form + '_' + session.index,
      activeSecondsAt: profile.activeSeconds,
      storyForm: cap.form, storyTitle: cap.title, storyIndex: session.index,
      strand: 'comprehension', skillCode: evidence ? 'text_evidence' : 'story_check',
      targetWord: responseText(question.prompt), responses: [responseText(selected)], responsePhases: ['standard'],
      listenRequested: !!session.listenRequested, practice: practice, outcome: 'story_check',
      correct: correct, firstTry: correct && !practice, helpLevel: 0, helpMode: 'standard',
      stepsSeen: 1, timestamp: isoNow(now)
    });
    session.sequence = profile.returnSequence;
    session.listenRequested = false;
    session.index++;
    if (correct) session.right++;
    session.complete = session.index === cap.questions.length;
    var passed = session.complete && !practice && recordCapstoneComplete(profile, cap.step, session.right, session.index, null, now);
    profile.updatedAt = isoNow(now);
    return { complete: session.complete, correct: correct, passed: !!passed, practice: practice };
  }

  function recordCapstoneComplete(profile, step, rightCount, totalCount, answers, now) {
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
          helpLevel: 0, helpMode: 'standard', stepsSeen: 1, timestamp: isoNow(now),
        });
      });
    }
    if (passed && profile.capstoneCompletedSteps.indexOf(s) < 0) {
      profile.capstoneCompletedSteps.push(s);
    }
    if (passed) evaluateStep(profile, s, now);
    profile.updatedAt = isoNow(now);
    return passed;
  }

  function getMiniBooksApi() {
    if (root && root.AlloReadingPathwayMiniBooks) return root.AlloReadingPathwayMiniBooks;
    if (typeof require === 'function') {
      try { return require('./packets_pathway_minibooks.js'); } catch (_) {}
    }
    return null;
  }

  function getDeepBanksApi() {
    if (root && root.AlloReadingPathwayDeepBanks) return root.AlloReadingPathwayDeepBanks;
    if (typeof require === 'function') {
      try { return require('./packets_pathway_deep_banks.js'); } catch (_) {}
    }
    return null;
  }

  function getExpandedModesApi() {
    if (root && root.AlloReadingPathwayExpandedModes) return root.AlloReadingPathwayExpandedModes;
    if (typeof require === 'function') {
      try { return require('./packets_pathway_expanded_modes.js'); } catch (_) {}
    }
    return null;
  }

  function getGeneratorsApi() {
    if (root && root.AlloReadingPathwayGenerators) return root.AlloReadingPathwayGenerators;
    if (typeof require === 'function') {
      try { return require('./packets_pathway_generators.js'); } catch (_) {}
    }
    return null;
  }

  function findKnownItemById(bank, itemId) {
    if (!itemId) return null;
    if (bank && typeof bank.getItemById === 'function') {
      var core = bank.getItemById(itemId);
      if (core) return core;
    }
    var searchList = function (arr) {
      if (!Array.isArray(arr)) return null;
      for (var i = 0; i < arr.length; i += 1) {
        if (arr[i] && arr[i].id === itemId) return arr[i];
      }
      return null;
    };
    var pu = getPowerUp();
    if (pu) {
      var foundPu = searchList(pu.POWERUP_ITEMS) || searchList(pu.POWERUP_EXTRA_ITEMS);
      if (foundPu) return foundPu;
    }
    var deep = getDeepBanksApi();
    if (deep) {
      var foundDeep = searchList(deep.STEP_1_2_AUDIO_FIRST)
        || searchList(deep.FLUENCY_ITEMS)
        || searchList(deep.VOCAB_ITEMS)
        || searchList(deep.STEP_3_7_COMP_ITEMS)
        || searchList(deep.STEP_8_10_COMP_ITEMS)
        || searchList(deep.WORD_CHAIN_ITEMS)
        || searchList(deep.SENTENCE_CLOZE_ITEMS)
        || searchList(deep.EXTRA_TACTILE_ITEMS);
      if (foundDeep) return foundDeep;
    }
    var exp = getExpandedModesApi();
    if (exp) {
      var foundExp = searchList(exp.PICTURE_SOUND_ITEMS) || searchList(exp.PHRASE_SCOOP_ITEMS);
      if (foundExp) return foundExp;
    }
    var gen = getGeneratorsApi();
    if (gen) {
      var foundGen = searchList(gen.BUILTIN_TACTILE_ITEMS);
      if (foundGen) return foundGen;
    }
    var mb = getMiniBooksApi();
    if (mb) {
      var foundMb = searchList(mb.DICTATION_ITEMS) || searchList(mb.CLAUSE_ASSEMBLY_ITEMS);
      if (foundMb) return foundMb;
    }
    return null;
  }

  function recordMiniBookComplete(profile, step, nowOrOpts) {
    if (!profile) return false;
    var s = Math.round(Number(step));
    if (!Number.isInteger(s) || !own(profile.milestones, s)) return false;
    if (!Array.isArray(profile.miniBooksCompleted)) profile.miniBooksCompleted = [];
    if (!Array.isArray(profile.miniBookLog)) profile.miniBookLog = [];
    if (profile.miniBooksCompleted.indexOf(s) < 0) profile.miniBooksCompleted.push(s);
    var mb = getMiniBooksApi();
    var bk = mb && typeof mb.getMiniBook === 'function' ? mb.getMiniBook(s) : null;
    var title = (bk && bk.title) ? String(bk.title).slice(0, 100) : ('Step ' + s + ' Mini-Book');
    var isObj = Boolean(nowOrOpts && typeof nowOrOpts === 'object' && !(nowOrOpts instanceof Date));
    var nowVal = isObj ? nowOrOpts.now : nowOrOpts;
    var stamp = isoNow(nowVal);
    var logEntry = { step: s, title: title, completedAt: stamp };
    if (isObj && nowOrOpts.compTotal != null && Number.isFinite(Number(nowOrOpts.compTotal))) {
      var cTotal = Math.max(0, Math.min(20, Math.round(Number(nowOrOpts.compTotal))));
      var cRight = Math.max(0, Math.min(cTotal, Math.round(Number(nowOrOpts.compRight) || 0)));
      logEntry.compRight = cRight;
      logEntry.compTotal = cTotal;
    }
    profile.miniBookLog.push(logEntry);
    if (profile.miniBookLog.length > 60) profile.miniBookLog = profile.miniBookLog.slice(-60);
    profile.attemptHistory.push({
      seq: ++profile.returnSequence,
      activeSecondsAt: profile.activeSeconds,
      itemId: 'minibook_step_' + s,
      lessonId: 'minibook',
      step: s,
      strand: 'fluency',
      skillCode: 'decodable_minibook',
      targetWord: title,
      outcome: 'minibook_complete',
      practice: true,
      correct: true,
      firstTry: false,
      helpMode: 'standard',
      helpLevel: 0,
      stepsSeen: 1,
      attempts: 1,
      responses: ['finished_book'],
      responsePhases: ['standard'],
      teachKind: '',
      l1TransferNote: '',
      timestamp: stamp,
    });
    profile.updatedAt = stamp;
    return true;
  }

  function importOfflineResult(profile, parsedSession, options) {
    var bank = getBank();
    var opts = options || {};
    if (!profile || !parsedSession || typeof parsedSession !== 'object') {
      return { ok: false, error: 'Missing profile or offline result session.' };
    }
    var items = Array.isArray(parsedSession.items) ? parsedSession.items : [];
    var measure = String(
      parsedSession.measure
      || (parsedSession.packet && parsedSession.packet.measure)
      || (parsedSession.score && parsedSession.score.measure)
      || ''
    ).toLowerCase();
    var isGuided = measure === 'guided_pathway'
      || items.some(function (it) { return it && /^pathway_/.test(String(it.activity || '').toLowerCase()); });
    if (!isGuided) {
      return { ok: false, error: 'That file is not a Guided Reading Pathway result.' };
    }
    if (!Array.isArray(profile.importedSessionIds)) profile.importedSessionIds = [];
    var sid = typeof parsedSession.sessionId === 'string' ? parsedSession.sessionId.trim().slice(0, 120) : '';
    if (sid && profile.importedSessionIds.indexOf(sid) >= 0) {
      return { ok: true, step: profile.currentStep, addedCount: 0, duplicate: true };
    }

    var isTrue = function (v) { return v === true || v === 1 || String(v).toLowerCase() === 'true' || String(v) === '1'; };
    var scoreStep = (parsedSession.score && parsedSession.score.unit === 'milestone_1_to_16')
      ? parsedSession.score.value
      : null;
    var touchedSteps = Object.create(null);
    var storyStats = Object.create(null);
    var highestStep = profile.currentStep || 1;
    var addedCount = 0;

    var addImportedOralCheck = function (entry) {
      if (!entry || typeof entry !== 'object') return;
      var wcpmVal = Number(entry.wcpm);
      if (!Number.isFinite(wcpmVal) || wcpmVal < 0) return;
      var rawTarget = String(entry.target || '');
      var tm = /^step_(\d+):/i.exec(rawTarget);
      var im = /^oral_step_(\d+)/i.exec(String(entry.itemId || ''));
      var rawStepVal = entry.step != null ? Number(entry.step) : (tm ? Number(tm[1]) : (im ? Number(im[1]) : Number(
        parsedSession.pathwayStep
        || (parsedSession.packet && parsedSession.packet.pathwayStep)
        || scoreStep
        || profile.currentStep
        || 1
      )));
      var oralStep = clampStep(rawStepVal, bank);
      var wcpmRounded = Math.round(wcpmVal);
      var accRaw = Number(entry.accuracyPct != null ? entry.accuracyPct : entry.accuracy_pct);
      var accRounded = Number.isFinite(accRaw) ? Math.max(0, Math.min(100, Math.round(accRaw))) : 0;
      var scRaw = Number(entry.selfCorrections != null ? entry.selfCorrections : entry.self_corrections);
      var scRounded = Number.isFinite(scRaw) ? Math.max(0, Math.round(scRaw)) : 0;
      var recAt = responseText(entry.recordedAt || entry.timestamp || parsedSession.finishedLocal || parsedSession.startedLocal || isoNow(opts.now));
      var title = responseText(entry.passageTitle || entry.word || ('Step ' + oralStep + ' Passage')).slice(0, 100);
      if (!Array.isArray(profile.oralChecks)) profile.oralChecks = [];
      var dup = profile.oralChecks.some(function (existing) {
        return existing && existing.step === oralStep && Number(existing.wcpm) === wcpmRounded && String(existing.recordedAt || '') === recAt;
      });
      if (dup) return;
      profile.oralChecks.push({
        seq: ++profile.returnSequence,
        activeSecondsAt: profile.activeSeconds,
        step: oralStep,
        passageTitle: title,
        wcpm: wcpmRounded,
        accuracyPct: accRounded,
        selfCorrections: scRounded,
        untimed: Boolean(entry.untimed),
        errorWords: [],
        scWords: [],
        recordedAt: recAt,
      });
      if (oralStep > highestStep) highestStep = oralStep;
      addedCount += 1;
    };

    items.forEach(function (it) {
      if (!it || typeof it !== 'object') return;
      var act = String(it.activity || '').toLowerCase();
      if (act === 'pathway_warmup') return;
      if (act === 'pathway_oral_wcpm') {
        addImportedOralCheck(it);
        return;
      }

      var targetStr = String(it.target || '');
      var m = /^step_(\d+):(.+)$/i.exec(targetStr);
      var rawStep = m ? Number(m[1]) : Number(
        it.step
        || parsedSession.pathwayStep
        || (parsedSession.packet && parsedSession.packet.pathwayStep)
        || scoreStep
        || profile.currentStep
        || 1
      );
      var step = clampStep(rawStep, bank);
      var skillCode = m ? m[2] : String(it.skillCode || it.sound || 'general');
      var itemId = typeof it.itemId === 'string' ? it.itemId.trim().slice(0, 180) : '';
      var isPractice = it.practice === true || it.scored === false;
      var isCorrect = isTrue(it.correct);
      var helpLvl = Number(it.helpLevel != null ? it.helpLevel : (it.help_level != null ? it.help_level : 0)) || 0;
      var helpMode = String(it.helpMode || it.help_mode || 'standard');
      var isFirstTry = !isPractice && isCorrect && (isTrue(it.firstTry) || isTrue(it.first_try)) && helpLvl === 0;
      var strand = String(it.taughtFrom || it.taught_from || it.strand || '');
      if (!own(profile.strands, strand)) {
        var found = findKnownItemById(bank, itemId);
        if (found && own(profile.strands, found.strand)) {
          strand = found.strand;
        } else if (/fluency|phrase_scoop|prosody_scoop|heart_fluency|blend_minimal/.test(skillCode)) {
          strand = 'fluency';
        } else if (/vocab_|context_vocab|connotation/.test(skillCode)) {
          strand = 'vocabulary';
        } else if (/comp_|main_idea|inference|author_purpose|cross_text|detail_verify|summary_|story_check|text_evidence/.test(skillCode)) {
          strand = 'comprehension';
        } else if (step <= 2 && /rhyme|phon|pic_match|syllable_beat/.test(skillCode)) {
          strand = 'phonological';
        } else {
          strand = step >= 9 ? 'structural' : 'phonics';
        }
      }

      if (step > highestStep) highestStep = step;
      touchedSteps[step] = true;

      if (skillCode === 'story_check' || skillCode === 'text_evidence' || /^story_\d+_/.test(itemId)) {
        if (!isPractice) {
          if (!storyStats[step]) storyStats[step] = { right: 0, total: 0 };
          storyStats[step].total += 1;
          if (isCorrect) storyStats[step].right += 1;
          addedCount += 1;
        }
        return;
      }

      var mState = profile.milestones[step];
      var stState = profile.strands[strand];
      var alreadyCompleted = !!(itemId && mState && mState.completedIds.indexOf(itemId) >= 0);
      var alreadyIndep = !!(itemId && mState && mState.independentIds.indexOf(itemId) >= 0);

      if (mState) {
        mState.unlocked = true;
        if (!isPractice && !alreadyCompleted) {
          mState.attempted += 1;
          if (isFirstTry) mState.firstTryRight += 1;
          else if (isCorrect && (helpLvl >= 2 || helpMode === 'micro_lesson')) mState.lessonRight += 1;
          else if (isCorrect) mState.guidedRight += 1;
        }
      }
      if (stState && !isPractice && !alreadyCompleted) {
        stState.attempted += 1;
        if (isFirstTry) stState.mastered += 1;
        else if (isCorrect && (helpLvl >= 2 || helpMode === 'micro_lesson')) stState.microLesson += 1;
        else if (isCorrect) stState.guided += 1;
      }
      if (isCorrect && itemId) {
        if (profile.completedItemIds.indexOf(itemId) < 0) profile.completedItemIds.push(itemId);
        if (mState && mState.completedIds.indexOf(itemId) < 0) mState.completedIds.push(itemId);
        if (isFirstTry && !alreadyIndep) {
          creditIndependent(profile, step, itemId, strand);
        }
      }

      var teachKind = String(it.teachKind || it.teach_kind || '').toLowerCase();
      if (act === 'pathway_needs_teacher' || teachKind === 'needs_teacher') {
        var alertId = 'step' + step + ':' + skillCode;
        var alertObj = buildTeacherAlertObject(bank, {
          id: itemId || alertId,
          step: step,
          strand: strand,
          skillCode: skillCode,
          skillName: skillCode,
          targetWord: String(it.word || ''),
        }, MAX_MICRO_LESSON_CYCLES, opts.now);
        var resps = Array.isArray(it.responses) ? it.responses.map(responseText).filter(Boolean) : [];
        if (resps.length) {
          alertObj.firstResponse = resps[0];
          alertObj.checkResponse = resps[resps.length - 1];
        }
        var existingAlert = profile.needsTeacherQueue.find(function (a) { return a && a.id === alertId; });
        if (existingAlert) {
          if (it.word && Array.isArray(existingAlert.missedWords) && existingAlert.missedWords.indexOf(it.word) < 0) {
            existingAlert.missedWords.push(String(it.word));
          }
        } else {
          profile.needsTeacherQueue.push(alertObj);
        }
      }
      if (!alreadyCompleted || act === 'pathway_needs_teacher' || teachKind === 'needs_teacher') {
        addedCount += 1;
      }
    });

    if (Array.isArray(parsedSession.oralChecks)) {
      parsedSession.oralChecks.forEach(addImportedOralCheck);
    }

    Object.keys(storyStats).forEach(function (sk) {
      var stNum = Number(sk);
      var st = storyStats[sk];
      if (st.total >= 2 && (st.right / st.total) >= STEP_MASTERY_THRESHOLD) {
        if (!Array.isArray(profile.capstoneCompletedSteps)) profile.capstoneCompletedSteps = [];
        if (profile.capstoneCompletedSteps.indexOf(stNum) < 0) profile.capstoneCompletedSteps.push(stNum);
      }
    });

    var addSec = Number(parsedSession.activeS);
    if (!Number.isFinite(addSec) || addSec <= 0) {
      addSec = Math.round((Number(parsedSession.activeMs || parsedSession.durationMs) || 0) / 1000);
    }
    if (Number.isFinite(addSec) && addSec > 0) {
      var clampedSec = Math.min(7200, Math.round(addSec));
      var remaining = clampedSec;
      while (remaining > 0) {
        var chunk = Math.min(300, remaining);
        recordActiveSeconds(profile, chunk, opts.now);
        remaining -= chunk;
      }
    }

    var reportedStep = Number(
      parsedSession.pathwayStep
      || (parsedSession.packet && parsedSession.packet.pathwayStep)
      || scoreStep
      || highestStep
    );
    var targetStep = clampStep(Math.max(profile.currentStep || 1, highestStep, Number.isFinite(reportedStep) ? reportedStep : 1), bank);
    for (var s = 1; s <= targetStep; s += 1) {
      if (profile.milestones[s]) profile.milestones[s].unlocked = true;
    }
    if (targetStep > profile.currentStep) profile.currentStep = targetStep;
    Object.keys(touchedSteps).map(Number).sort(function (a, b) { return a - b; }).forEach(function (st) {
      evaluateStep(profile, st, opts.now);
    });
    if (profile.currentStep >= 11) profile.skin = 'cards';
    if (sid) {
      profile.importedSessionIds.push(sid);
      if (profile.importedSessionIds.length > 100) profile.importedSessionIds = profile.importedSessionIds.slice(-100);
    }
    profile.updatedAt = isoNow(opts.now);
    return { ok: true, step: profile.currentStep, addedCount: addedCount };
  }

  function buildCombinedStepItems(bank, step, extraItems) {
    var pu = getPowerUp();
    var rawPu = step > 10 && pu
      ? (typeof pu.getPowerUpItemsForStep === 'function' ? pu.getPowerUpItemsForStep(step) : pu.POWERUP_ITEMS.filter(function (it) { return it.step === step; }))
      : [];
    var base = step <= 10 ? bank.getItemsForStep(step) : rawPu;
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
    var puStrand = (step >= 11 && typeof opts.powerUpStrand === 'string' && SECONDARY_KEYS.indexOf(opts.powerUpStrand) >= 0)
      ? opts.powerUpStrand
      : '';
    var flaggedMap = Object.create(null);
    var flaggedGroups = Object.create(null);
    (profile.needsTeacherQueue || []).forEach(function (a) {
      if (!a) return;
      if (a.id) flaggedMap[a.id] = true;
      var gk = cycleKeyFor(a);
      if (gk) flaggedGroups[gk] = true;
    });
    var isItemFlagged = function (it) {
      if (!it) return true;
      if (flaggedMap['step' + it.step + ':' + it.skillCode]) return true;
      var gk = cycleKeyFor(it);
      return Boolean(gk && flaggedGroups[gk]);
    };

    var hist = Array.isArray(profile.attemptHistory) ? profile.attemptHistory : [];
    var lastAttempt = hist.length ? hist[hist.length - 1] : null;
    var rawExcludeWord = opts.excludeTargetWord != null
      ? opts.excludeTargetWord
      : (lastAttempt && !lastAttempt.storyForm && lastAttempt.outcome !== 'minibook_complete' ? lastAttempt.targetWord : '');
    var excludeWord = String(rawExcludeWord || '').trim().toLowerCase();
    var pickDifferentWord = function (list) {
      if (!Array.isArray(list) || !list.length) return null;
      if (!excludeWord) return list[0];
      var diff = list.find(function (it) {
        var tw = String((it && it.targetWord) || '').trim().toLowerCase();
        return !tw || tw !== excludeWord;
      });
      return diff || list[0];
    };

    var stepState = profile.milestones[step] || {};
    var doneSet = Object.create(null);
    (stepState.completedIds || []).forEach(function (id) { doneSet[id] = true; });
    var credited = Object.create(null);
    (stepState.independentIds || []).forEach(function (id) { credited[id] = true; });
    var seen = practicedToday(profile, step, opts.now);
    var allStepItems = buildCombinedStepItems(bank, step, opts.extraItems);
    var stepItems = allStepItems;
    if (puStrand) {
      var strandOnly = allStepItems.filter(function (it) { return secondarySkill(it) === puStrand && !isItemFlagged(it); });
      if (strandOnly.length) {
        stepItems = allStepItems.filter(function (it) { return secondarySkill(it) === puStrand; });
      }
    }

    // Anti-frustration confidence pivot: pick an unflagged sibling strand item on this step first,
    // or a familiar confidence item from the previous step if needed.
    if (opts.confidencePivot) {
      var pivotCandidates = stepItems.filter(function (it) {
        return it.id !== excludeId && !isItemFlagged(it) && it.strand !== opts.avoidStrand;
      });
      var uncompletedPivot = pivotCandidates.filter(function (it) { return !doneSet[it.id] && !seen[it.id]; });
      if (uncompletedPivot.length) return pickDifferentWord(uncompletedPivot);
      if (pivotCandidates.length) return pickDifferentWord(pivotCandidates);
      if (step > 1) {
        var prevItems = buildCombinedStepItems(bank, step - 1, opts.extraItems);
        var familiar = prevItems.find(function (it) {
          return it.id !== excludeId && !isItemFlagged(it);
        });
        if (familiar) return familiar;
      }
    }

    var eligible = stepItems.filter(function (it) {
      return it.id !== excludeId && !seen[it.id] && !doneSet[it.id] && !isItemFlagged(it);
    });

    // Interleave routine skillRetention reviews: cap at 1 routine review per 2 current-step attempts.
    // Urgent teacher rechecks (Number.isFinite(dueRec.teacherCheckAt)) and explicit opts.reviewKey always run immediately.
    var day = todayKey(opts.now);
    var nonReviewCurrentCount = 0;
    var sawRoutineReviewToday = false;
    for (var hi = hist.length - 1; hi >= 0; hi -= 1) {
      var h = hist[hi];
      if (!h || h.outcome === 'minibook_complete' || h.outcome === 'story_check' || h.storyForm) continue;
      if (String(h.timestamp || '').slice(0, 10) !== day) break;
      if (h.isSpacedReview && !h.wasTeacherRecheck) {
        sawRoutineReviewToday = true;
        break;
      }
      if (h.step === step) nonReviewCurrentCount += 1;
    }
    var routineReviewAllowed = !sawRoutineReviewToday || nonReviewCurrentCount >= 2;

    // Spaced retention check: if a previously mastered skill is due for its 7/14/30-day review,
    // mix it cleanly without demoting the learner's step.
    if (!opts.skipReviews) {
      var due = getDueReviews(profile, opts.now);
      for (var d = 0; d < due.length; d += 1) {
        var dueRec = due[d];
        if (opts.reviewKey && dueRec.key !== opts.reviewKey) continue;
        var isUrgentRecheck = Number.isFinite(dueRec.teacherCheckAt);
        if (!opts.reviewKey && !isUrgentRecheck && !routineReviewAllowed) continue;
        if (flaggedMap[dueRec.key]) continue;
        var dueGroupKey = cycleKeyFor(dueRec);
        if (dueGroupKey && flaggedGroups[dueGroupKey]) continue;
        var duePool = buildCombinedStepItems(bank, dueRec.step, opts.extraItems);
        if (puStrand && !opts.reviewKey) {
          var filteredDuePool = duePool.filter(function (it) { return secondarySkill(it) === puStrand; });
          if (!filteredDuePool.length) continue;
          duePool = filteredDuePool;
        }
        var seenDue = dueRec.step === step ? seen : practicedToday(profile, dueRec.step, opts.now);
        var exactMatches = duePool.filter(function (it) {
          return it.id !== excludeId && !seenDue[it.id] && !isItemFlagged(it) && it.skillCode === dueRec.skillCode;
        });
        var altExact = exactMatches.find(function (it) { return it.id !== dueRec.itemId; });
        var matchItem = altExact || null;
        if (!matchItem && dueGroupKey) {
          var siblingMatches = duePool.filter(function (it) {
            return it.id !== excludeId && it.id !== dueRec.itemId && !seenDue[it.id] && !isItemFlagged(it) && cycleKeyFor(it) === dueGroupKey;
          });
          if (siblingMatches.length) matchItem = pickDifferentWord(siblingMatches);
        }
        if (!matchItem && exactMatches.length) {
          matchItem = exactMatches[0];
        }
        if (matchItem) {
          return Object.assign({}, matchItem, { _isSpacedReview: true, _reviewKey: dueRec.key });
        }
      }
    }

    if (opts.reviewKey) return null;

    // Give a fresh example first. Revisit assisted examples when that strand runs out.
    var retry = stepItems.filter(function (it) {
      return it.id !== excludeId && !seen[it.id] && doneSet[it.id] && !credited[it.id] && !isItemFlagged(it);
    });
    if (eligible.length || retry.length) {
      // Zero-Reading Audio-First K-1 preference: surface picture_sound_match items first on Steps 1-2
      if (opts.preferPictureFirst && step <= 2) {
        var picList = eligible.filter(function (it) { return it.itemType === 'picture_sound_match'; });
        if (picList.length) return pickDifferentWord(picList);
      }
      // Prefer an item from an incomplete required strand on this step for balanced Lexia-style coverage,
      // rotating least-recently-seen strands to prevent strand-hammering after guided help and after 2/2.
      if (opts.balanceStrands) {
        var lastSeenByStrand = Object.create(null);
        for (var si = 0; si < hist.length; si += 1) {
          var row = hist[si];
          if (row && row.step === step && row.strand && !row.storyForm && row.outcome !== 'minibook_complete') {
            lastSeenByStrand[row.strand] = si + 1;
          }
        }
        var lastStepAttempt = (lastAttempt && lastAttempt.step === step && !lastAttempt.storyForm && lastAttempt.outcome !== 'minibook_complete')
          ? lastAttempt
          : null;
        var lastWasGuidedOrMissed = Boolean(lastStepAttempt && (!lastStepAttempt.firstTry || Number(lastStepAttempt.helpLevel || 0) >= 1));
        var lastStrand = lastStepAttempt ? lastStepAttempt.strand : '';

        var checklist = getStepStrandChecklist(profile, step);
        var pending = checklist.filter(function (c) { return !c.done; });
        var pool = eligible.concat(retry);

        if (pending.length) {
          var rankedPending = pending.slice().sort(function (a, b) {
            var effA = a.completed + (lastWasGuidedOrMissed && a.strand === lastStrand && pending.length > 1 ? 1 : 0);
            var effB = b.completed + (lastWasGuidedOrMissed && b.strand === lastStrand && pending.length > 1 ? 1 : 0);
            if (effA !== effB) return effA - effB;
            return (lastSeenByStrand[a.strand] || 0) - (lastSeenByStrand[b.strand] || 0);
          });
          for (var pi = 0; pi < rankedPending.length; pi += 1) {
            var stId = rankedPending[pi].strand;
            var stEligible = eligible.filter(function (it) { return it.strand === stId; });
            if (stEligible.length) return pickDifferentWord(stEligible);
            var stRetry = retry.filter(function (it) { return it.strand === stId; });
            if (stRetry.length) return pickDifferentWord(stRetry);
          }
        } else {
          // All 4 required strands reached 2/2: continue rotating least-recently-seen strand cleanly.
          var availStrands = [];
          pool.forEach(function (it) {
            if (it.strand && availStrands.indexOf(it.strand) < 0) availStrands.push(it.strand);
          });
          availStrands.sort(function (a, b) {
            return (lastSeenByStrand[a] || 0) - (lastSeenByStrand[b] || 0);
          });
          for (var ai = 0; ai < availStrands.length; ai += 1) {
            var rStrand = availStrands[ai];
            var rEligible = eligible.filter(function (it) { return it.strand === rStrand; });
            if (rEligible.length) return pickDifferentWord(rEligible);
            var rRetry = retry.filter(function (it) { return it.strand === rStrand; });
            if (rRetry.length) return pickDifferentWord(rRetry);
          }
        }
      }
      return pickDifferentWord(eligible) || pickDifferentWord(retry);
    }

    // If all unflagged items at this step are done, offer review items at this step (not flagged).
    var reviewable = stepItems.filter(function (it) {
      return it.id !== excludeId && !isItemFlagged(it);
    });
    // Once no new example is available, rotate the least recent examples
    // instead of presenting the same two questions over and over.
    reviewable.sort(function (a, b) { return (seen[a.id] || 0) - (seen[b.id] || 0); });
    if (reviewable.length) return pickDifferentWord(reviewable);

    // Never present a harder, locked step when every skill here needs support.
    if (step > 1) {
      var easier = buildCombinedStepItems(bank, step - 1, opts.extraItems).find(function (it) {
        return !isItemFlagged(it);
      });
      if (easier) return easier;
    }
    // Never leave any learner on a blank dead-end screen when every skill here (and at step - 1) is flagged:
    // return a calm, unscored confidence-practice fallback item tagged _allFlaggedFallback: true.
    if (step >= 1) {
      var fallbackPool = stepItems.length ? stepItems : allStepItems;
      if (fallbackPool.length) {
        var candidates = fallbackPool.filter(function (it) { return it && it.id !== excludeId; });
        var ordered = (candidates.length ? candidates : fallbackPool).slice().sort(function (a, b) {
          return (seen[a.id] || 0) - (seen[b.id] || 0);
        });
        var chosenFallback = pickDifferentWord(ordered) || ordered[0];
        if (chosenFallback) {
          return Object.assign({}, chosenFallback, { _allFlaggedFallback: true });
        }
      }
    }
    return null;
  }

  // ==================== 1-PAGE PRINTABLE SKILL BUILDER DATA ====================

  var STEP_BUILDER_ENRICHMENT = {
    1: {
      warmUpHook: 'Say two spoken words aloud (sun, fun) and stretch the ending sound together so the learner hears the matching rime before looking at print.',
      contrastingPairs: [
        { a: 'sun / fun', b: 'sun / sit', cue: 'Rhyming words match at the ending (-un), not just the first sound.' },
        { a: 'bas · ket (2 beats)', b: 'um · brel · la (3 beats)', cue: 'Hold a hand under your chin to feel each vowel beat.' },
      ],
      practiceItems: ['sun / fun (rhyme)', 'cat / hat (rhyme)', 'mop / top (rhyme)', 'basket (2 beats)', 'window (2 beats)', 'moon -> /m/ (first sound)'],
      exitCheck2: { prompt: 'Say two spoken words that rhyme with CAT, then clap the beats in TIGER.', expected: 'Any real or spoken -at rhyme (hat, mat, bat) and 2 beats for ti-ger.' },
    },
    2: {
      warmUpHook: 'Slide one finger slowly across three empty sound boxes while stretching /m/ - /a/ - /p/ without pausing between sounds.',
      contrastingPairs: [
        { a: 'map (/ă/)', b: 'mop (/ŏ/)', cue: 'Open wide for short /a/ (apple); drop jaw tall for short /o/ (octopus).' },
        { a: 'pin (/ĭ/)', b: 'pen (/ĕ/)', cue: 'Small relaxed smile for /i/ (igloo); slightly wider for /e/ (edge).' },
      ],
      practiceItems: ['Blend /m/ · /a/ · /p/ -> map', 'Blend /s/ · /i/ · /t/ -> sit', 'Blend /p/ · /e/ · /g/ -> peg', 'Blend /l/ · /o/ · /g/ -> log', 'Blend /c/ · /u/ · /p/ -> cup'],
      exitCheck2: { prompt: 'Tap three sound boxes to map NET, then swap /e/ for /u/ to read the new word.', expected: 'n - e - t (3 boxes); changing /e/ to /u/ makes nut.' },
    },
    3: {
      warmUpHook: 'Write CAT on a whiteboard, tap each letter left to right, and ask the learner to predict which single letter changes to build COT.',
      contrastingPairs: [
        { a: 'hat', b: 'hot', cue: 'Middle short /a/ shifts to short /o/ while start and end stay fixed.' },
        { a: 'bug', b: 'bag', cue: 'Short /u/ (umbrella) contrasts cleanly with short /a/ (apple).' },
      ],
      practiceItems: ['cat -> hat -> hot -> hop', 'pin -> pen -> pan -> pat', 'cub -> cup -> cap -> map', 'Read: The red hen sat on a wet log.'],
      exitCheck2: { prompt: 'Build the chain BUG -> BAG -> BIG by swapping only the middle vowel each time.', expected: 'bug (u) -> bag (a) -> big (i), reading each word cleanly.' },
    },
    4: {
      warmUpHook: 'Draw three sound boxes and show why four letters in SHIP still fit inside three boxes: [sh] [i] [p].',
      contrastingPairs: [
        { a: 'ship', b: 'chip', cue: 'Smooth continuous air /sh/ vs. crisp burst /ch/.' },
        { a: 'back (-ck)', b: 'bell (-ll)', cue: 'Right after a short vowel, spell /k/ with ck and double final l, f, or s.' },
      ],
      practiceItems: ['[sh] [i] [p] -> ship', '[ch] [o] [p] -> chop', '[th] [i] [n] -> thin', '[d] [u] [ck] -> duck', '[b] [e] [ll] -> bell'],
      exitCheck2: { prompt: 'Map THICK into sound boxes and explain why it uses two digraphs.', expected: '3 boxes: [th] [i] [ck]; th spells /th/ and ck spells /k/ after short i.' },
    },
    5: {
      warmUpHook: 'Compare PAN (3 taps) and PLAN (4 taps) aloud so the learner hears both consonant sounds staying distinct inside a blend.',
      contrastingPairs: [
        { a: 'lip (3 sounds)', b: 'slip (4 sounds)', cue: 'Keep both /s/ and /l/ audible at the start.' },
        { a: 'lap (3 sounds)', b: 'lamp (4 sounds)', cue: 'Do not drop /m/ before final /p/.' },
      ],
      practiceItems: ['f-r-o-g (4 sounds)', 'c-l-a-p (4 sounds)', 's-t-o-p (4 sounds)', 'l-a-m-p (4 sounds)', 'p-l-a-n-t (5 sounds)'],
      exitCheck2: { prompt: 'Read FROG and PLANT aloud, tapping one box for each consonant inside every blend.', expected: '4 taps in f-r-o-g and 5 taps in p-l-a-n-t without dropping any consonant.' },
    },
    6: {
      warmUpHook: 'Write CAP and add an e at the end while drawing an arc from final e back to a so the learner sees how the vowel flips from short to long.',
      contrastingPairs: [
        { a: 'cap (/ă/)', b: 'cape (/ā/)', cue: 'Final silent e signals long a while staying quiet.' },
        { a: 'hop (/ŏ/)', b: 'hope (/ō/)', cue: 'Compare short o (closed) vs. long o (VCe).' },
        { a: 'cub (/ŭ/)', b: 'cube (/ū/)', cue: 'Silent e signals long u.' },
      ],
      practiceItems: ['cap -> cape', 'kit -> kite', 'hop -> hope', 'cub -> cube', 'make + ing -> making (drop silent e)'],
      exitCheck2: { prompt: 'Read TAP and TAPE side by side, then spell MAKE + ING.', expected: 'tap (short a) vs. tape (long a); making drops the silent e before -ing.' },
    },
    7: {
      warmUpHook: 'Underline ai in RAIN and ay in PLAY to show that both teams spell one long /a/ sound in different word positions.',
      contrastingPairs: [
        { a: 'rain (ai middle)', b: 'play (ay end)', cue: 'Use ai inside a syllable and ay at the end of a base word.' },
        { a: 'star (/ar/)', b: 'storm (/or/)', cue: 'Keep the vowel and bossy r together as one unit.' },
      ],
      practiceItems: ['r-[ai]-n -> rain', 'p-l-[ay] -> play', 'b-[oa]-t -> boat', 's-[ee]-d -> seed', 's-t-[ar] -> star', 'f-[er]-n -> fern'],
      exitCheck2: { prompt: 'Sort BOAT, PLAY, FERN, and RAIN into Vowel Teams vs. Bossy-R words.', expected: 'Vowel Teams: boat, play, rain; Bossy-R: fern.' },
    },
    8: {
      warmUpHook: 'Circle the letter right after c in CAT vs. CITY to show how e, i, or y flips c to /s/ and g to /j/.',
      contrastingPairs: [
        { a: 'cat (/k/)', b: 'city (/s/)', cue: 'c before e, i, or y says /s/.' },
        { a: 'coin (oi middle)', b: 'toy (oy end)', cue: 'Use oi inside a syllable and oy at the end.' },
        { a: 'knot (silent k)', b: 'write (silent w)', cue: 'kn spells /n/ and wr spells /r/.' },
      ],
      practiceItems: ['c-l-[ou]-d -> cloud', 'c-[oi]-n -> coin', 'l-[igh]-t -> light', 'b-r-i-[dge] -> bridge', 'c-i-t-y -> soft c (/s/)', 'g-e-n-t-l-e -> soft g (/j/)'],
      exitCheck2: { prompt: 'Read BRIDGE and GENTLE aloud and explain the sound of g in each word.', expected: 'In bridge, -dge spells /j/ after short i; in gentle, g before e says /j/.' },
    },
    9: {
      warmUpHook: 'Dot the two vowels in RABBIT and ROBOT first so the learner splits by vowel structure instead of guessing from the first letter.',
      contrastingPairs: [
        { a: 'rab · bit (VC|CV)', b: 'ro · bot (V|CV)', cue: 'Closed first syllable gives short vowel; open first syllable gives long vowel.' },
        { a: 'cab · in (flex VC|V)', b: 'can · dle (C-le)', cue: 'Flex to closed if long does not sound right; count back 3 for consonant-le.' },
      ],
      practiceItems: ['sun · set (compound)', 'bas · ket (VC|CV)', 'ro · bot (V|CV)', 'cab · in (flex VC|V)', 'ma · ple (open + C-le)', 'gar · den (r-controlled + closed)'],
      exitCheck2: { prompt: 'Divide CABIN and MAPLE into two syllables and name each first syllable type.', expected: 'cab·in (closed first syllable, short a) and ma·ple (open first syllable, long a + C-le).' },
    },
    10: {
      warmUpHook: 'Box the prefix and suffix on UNHELPFUL (un | help | ful) to show how peeling off affixes reveals a familiar base word immediately.',
      contrastingPairs: [
        { a: 'helpful (-ful = full of)', b: 'careless (-less = without)', cue: 'Suffixes shift meaning predictably without changing the base.' },
        { a: 'replay (re- = again)', b: 'preview (pre- = before)', cue: 'Prefixes attach cleanly to the front of a base word.' },
      ],
      practiceItems: ['un + help + ful -> unhelpful', 're + play -> replay', 'pre + view -> preview', 'dis + agree -> disagree', 'care + less -> careless', 're + use + able -> reusable'],
      exitCheck2: { prompt: 'Peel PREVIEWED and CARELESS into prefix/base/suffix and define each word.', expected: 'pre- (before) + view + -ed = looked at beforehand; care + -less (without) = without care.' },
    },
    11: {
      warmUpHook: 'Peel RECONSTRUCT into re- + con- + struct (build back together), then open an academic sentence with Although or Because using that word.',
      contrastingPairs: [
        { a: 'Although storms eroded the dock, crews rebuilt it.', b: 'Although storms eroded the dock.', cue: 'An opening dependent clause needs a comma and a complete main clause to stand as a sentence.' },
        { a: 'construct (build together)', b: 'disrupt (break apart)', cue: 'Latin roots struct (build) and rupt (break) shift meaning directly with prefixes.' },
      ],
      practiceItems: ['Peel: re + con + struct -> reconstruct', 'Peel: il + leg + ible -> illegible (in- assimilates before l)', 'Complete: Although winter snow slowed buses, ___', 'Complete: Because shade trees cool asphalt, ___', 'Identify the main idea across two short sentences.'],
      exitCheck2: { prompt: 'Explain the prefix assimilation in ILLEGIBLE (in- + leg + -ible) and use it after an opening Because clause.', expected: 'in- shifts to il- before l (not readable); accept any complete sentence with a comma after the opening Because clause.' },
    },
    12: {
      warmUpHook: 'Cover the prepositional phrase in "The collection [of tide charts] reveals..." so the learner hears the singular subject right beside its verb.',
      contrastingPairs: [
        { a: 'The collection of tide charts reveals a shift.', b: 'The tide charts reveal a shift.', cue: 'Ignore the noun inside "of ..." and match the verb to the core subject.' },
        { a: 'extract (pull out)', b: 'obstruct (build against)', cue: 'Pair Latin prefixes (ex-, ob-) with roots (tract, struct) to check precision.' },
      ],
      practiceItems: ['The list of coastal stations (is / are) updated weekly.', 'Each of the offshore buoys (transmit / transmits) live wave data.', 'Explain root tract in extract vs. retract.', 'Join with a semicolon: Solar costs fell; however, ___', 'Match one measurable fact directly to a claim.'],
      exitCheck2: { prompt: 'Choose the verb in "Each of the river sensors (record / records) daily flow" and explain why.', expected: 'records — indefinite subject Each is singular; ignore "of the river sensors".' },
    },
    13: {
      warmUpHook: 'Compare BIO + GRAPH (life + write) and CHRON + LOGY (time + study), then check who is acting right after an opening -ing phrase.',
      contrastingPairs: [
        { a: 'Examining the tree ring, scientists noted a drought.', b: 'Examining the tree ring, a drought appeared.', cue: 'Place the true actor (scientists) immediately after the comma to prevent a dangling modifier.' },
        { a: 'chronology (chron = time)', b: 'geology (geo = earth)', cue: 'Greek combining forms unlock multi-syllable STEM vocabulary.' },
      ],
      practiceItems: ['Break: bio + graph + y -> biography', 'Break: chron + o + logy -> chronology', 'Fix modifier: Comparing old charts, the sandbars shifted -> Comparing old charts, researchers tracked shifting sandbars.', 'Punctuate appositive: Dr. Morales, a hydrologist, mapped the basin.', 'Combine two text clues to make a grounded inference.'],
      exitCheck2: { prompt: 'Repair "Studying the timber rings, a severe drought was found" and explain what Greek root CHRON adds to CHRONOLOGY.', expected: 'Put the actor after the comma (e.g., "Studying the timber rings, researchers found evidence of a severe drought."); chron means time.' },
    },
    14: {
      warmUpHook: 'Read three list actions aloud (practicing, scooping, citing) to hear how matching verb forms create smooth academic rhythm.',
      contrastingPairs: [
        { a: 'check credentials, verify data, and compare reports', b: 'check credentials, verifying data, and to compare reports', cue: 'Keep every item in a series in the exact same grammatical form.' },
        { a: 'anecdotal (single story)', b: 'empirical (measured record)', cue: 'Test academic word meaning by substituting a plain synonym in context.' },
      ],
      practiceItems: ['Verify meaning in context: corroborate, substantiate, discrepancy, consensus.', 'Fix parallel list: The audit weighs bags, logs weights, and posting signs -> posts signs.', 'Pivot with a transition: Costs rose; nevertheless, ___', 'Distinguish a measured finding from an unsupported opinion.'],
      exitCheck2: { prompt: 'Revise "Students planned the survey, collected replies, and were graphing results" for parallel structure and define CORROBORATE.', expected: '"Students planned the survey, collected replies, and graphed results." Corroborate means confirm with matching evidence.' },
    },
    15: {
      warmUpHook: 'Cover "; consequently," between two independent clauses to prove both halves stand alone as full sentences before adding the transition.',
      contrastingPairs: [
        { a: 'Reefs softened waves; consequently, banks held.', b: 'Reefs softened waves, consequently banks held.', cue: 'Two independent clauses need a semicolon before a conjunctive adverb and a comma after it.' },
        { a: 'frugal (positive nuance)', b: 'stingy (negative nuance)', cue: 'Connotation reveals the writer’s attitude beyond the dictionary definition.' },
      ],
      practiceItems: ['Join cleanly: Utility logs fell 34%; consequently, savings funded two labs.', 'Join cleanly: The narrator uses spare verbs; moreover, understatement signals poise.', 'Compare connotation: bustling vs. chaotic.', 'Rewrite passive to active: Wave height was measured by sensors -> Sensors measured wave height.'],
      exitCheck2: { prompt: 'Join "Two trials matched" and "the engineers expanded the reef" using CONSEQUENTLY, and contrast FRUGAL vs. STINGY.', expected: '"Two trials matched; consequently, the engineers expanded the reef." Frugal conveys resourceful care; stingy conveys unwillingness to share.' },
    },
    16: {
      warmUpHook: 'Place Source A (broad benefit) beside Source B (budget or scope limit) and show how verbs like QUALIFIES or EXTENDS join both accurately.',
      contrastingPairs: [
        { a: 'Pilot data suggest gains across six towns.', b: 'This proves the policy works everywhere.', cue: 'Calibrate claim strength and scope strictly to the observed evidence.' },
        { a: 'Source A shows fine-free gains; however, Source B qualifies that finding with budget limits.', b: 'Source A and Source B completely disagree.', cue: 'Synthesis integrates complementary scope rather than flattening sources.' },
      ],
      practiceItems: ['Use a colon after a full clause: Both reports share one rule: ___', 'Synthesize with while: Fine-free loans widen access while clear criteria sustain collections.', 'Calibrate scope: Change "always proves" to "suggests within the observed sample".', 'Contrast methods: Whereas Study A tracked speed, Study B measured one-week recall.'],
      exitCheck2: { prompt: 'Write one sentence with a colon introducing a synthesized takeaway from two sources, keeping claim strength calibrated.', expected: 'Complete independent clause before the colon + qualified wording (e.g., suggests/indicates) reflecting both sources.' },
    },
  };

  function buildSkillBuilderL1Note(homeLanguage, step, lessonId, l1Module) {
    var langCode = String(homeLanguage || '').toLowerCase().trim().slice(0, 8);
    if (!langCode || langCode === 'en') return '';
    var mod = getL1Module(l1Module);
    var lang = mod && typeof mod.getLanguage === 'function' ? mod.getLanguage(langCode) : null;
    var displayName = (lang && lang.name) || SECONDARY_L1_NAMES[langCode] || '';
    if (!displayName) return '';

    if (step >= 11) {
      var isMorphLesson = lessonId === 'powerupAffixes' || lessonId === 'affixes' || lessonId === 'roots' || lessonId === 'suffix' || lessonId === 'academic' || lessonId === 'interpret';
      if (isMorphLesson && own(SECONDARY_L1_COGNATES, langCode)) {
        var cog = SECONDARY_L1_COGNATES[langCode];
        return displayName + ' Cognate Bridge: ' + cog.label + ' (' + cog.examplePair + '). ' + cog.note;
      }
      var bucketKey = (lessonId === 'agreement' || lessonId === 'tense' || lessonId === 'participle')
        ? 'sva'
        : ((lessonId === 'modifier' || lessonId === 'commas' || lessonId === 'pronoun' || lessonId === 'caseForm' || lessonId === 'voice' || lessonId === 'dash' || lessonId === 'concise')
          ? 'modifiers'
          : 'clauses');
      var syn = SECONDARY_L1_SYNTAX[bucketKey] && SECONDARY_L1_SYNTAX[bucketKey][langCode];
      if (syn) {
        return displayName + ' Language Lens — ' + syn.label + ' (' + syn.examplePair + '): ' + syn.note;
      }
    }

    if (lang && Array.isArray(lang.patterns) && lang.patterns.length) {
      var picked = lang.patterns[0];
      if (lessonId === 'short' || lessonId === 'soundMap') {
        picked = lang.patterns.find(function (p) { return /short|ee-i|i-e/.test(p.id || ''); }) || picked;
      } else if (lessonId === 'digraph') {
        picked = lang.patterns.find(function (p) { return /sh|ch|th|ng/.test(p.id || ''); }) || picked;
      } else if (lessonId === 'blend') {
        picked = lang.patterns.find(function (p) { return /cluster|blend/.test(p.id || ''); }) || picked;
      } else if (lessonId === 'rVowel') {
        picked = lang.patterns.find(function (p) { return /r-controlled|r-l|h-r/.test(p.id || ''); }) || picked;
      }
      return displayName + ' Sound Lens — ' + picked.label + ' (' + picked.examplePair + '): ' + picked.note;
    }
    return '';
  }

  function buildSkillBuilderSheet(stepOrAlert, options) {
    var bank = getBank();
    if (!bank || !bank.TEACHER_LESSONS) return null;
    var task = stepOrAlert && typeof stepOrAlert === 'object' ? stepOrAlert : {};
    var opts = options && typeof options === 'object' ? options : {};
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
    if (!words.length && Array.isArray(ms.skillBuilderWords)) {
      ms.skillBuilderWords.forEach(addWord);
    }
    if (!words.length) {
      addWord(task.targetWord);
      if (Array.isArray(task.missedWords)) task.missedWords.slice(0, 4).forEach(addWord);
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
    var observedContrast = responseText(task.misconceptionNote || task.misconceptionLabel || '');
    var enrich = STEP_BUILDER_ENRICHMENT[step] || STEP_BUILDER_ENRICHMENT[1];
    var homeLang = opts.homeLanguage || task.l1Language || task.homeLanguage || '';
    var l1Note = responseText(task.l1TransferNote || '') || buildSkillBuilderL1Note(homeLang, step, lessonId, opts.l1Module);
    var practiceItems = Array.isArray(enrich.practiceItems) && enrich.practiceItems.length
      ? enrich.practiceItems.slice()
      : words.slice(0, 6);
    var masteryItems = [
      { prompt: plan.exit, expected: plan.key },
      { prompt: enrich.exitCheck2.prompt, expected: enrich.exitCheck2.expected },
    ];
    var anchorPair = (enrich.contrastingPairs && enrich.contrastingPairs[0])
      ? (enrich.contrastingPairs[0].a + ' vs. ' + enrich.contrastingPairs[0].b)
      : (words[0] || ms.name);
    var sayAloudCue = 'Say: "Today we will spend five minutes practicing ' + focus
      + ' — watch how I work through ' + anchorPair + ' first, then we will try three together before you try two on your own."';
    var taskFirst = responseText(task.firstResponse || '');
    var taskExpected = responseText(task.expectedResponse || task.targetWord || '');
    var pairCue = (enrich.contrastingPairs && enrich.contrastingPairs[0] && enrich.contrastingPairs[0].cue) || '';
    var ifStuckCue = taskFirst
      ? ('If student hesitates or says "' + taskFirst + '", say: "' + (connect || pairCue || objective) + (taskExpected ? (' Let us try "' + taskExpected + '" slowly together."') : ' Let us check that part slowly together."'))
      : (enrich.contrastingPairs && enrich.contrastingPairs[0]
        ? ('If student hesitates or mixes up ' + enrich.contrastingPairs[0].a + ' and ' + enrich.contrastingPairs[0].b + ', say: "' + enrich.contrastingPairs[0].cue + ' Point and try that part with me once more."')
        : ('If student hesitates or guesses quickly, say: "Let us slow down and check the pattern together: ' + (connect || objective) + '"'));
    var exitRule = '2 of 2 unprompted on You Do = check Independent; otherwise check Revisit Tomorrow';
    return {
      title: '1-Page Skill Builder: Step ' + ms.step + ' — ' + ms.name,
      lessonId: lessonId,
      step: ms.step,
      milestoneName: ms.name,
      cottageLandmark: ms.cottageLandmark || ms.worldTitle || ms.name,
      skillFocus: focus,
      targetPattern: objective,
      observedContrast: observedContrast,
      warmUpHook: enrich.warmUpHook,
      sayAloudCue: sayAloudCue,
      ifStuckCue: ifStuckCue,
      exitRule: exitRule,
      contrastingPairs: enrich.contrastingPairs.map(function (p) { return { a: p.a, b: p.b, cue: p.cue }; }),
      l1TransferNote: l1Note,
      iDoScript: script,
      weDoPrompts: plan.together.concat([connect ? 'Connect this to the original task. ' + connect
        : 'Ask the learner to show or explain how they decided. Offer a prompt only if needed.']),
      youDoWords: words,
      practiceItems: practiceItems,
      sentences: [plan.exit],
      answerKey: plan.key,
      masteryCheck: {
        items: masteryItems,
        answerKey: '1) ' + plan.key + ' 2) ' + enrich.exitCheck2.expected,
      },
      diStudioHref: buildDiLink(plan.studio, studioWords),
      diStudioLabel: 'Open ' + STUDIOS[plan.studio][1].toLowerCase(),
      scopeNote: 'Informal practice. The learner can speak, point, mark the text or write an answer.',
    };
  }

  // ==================== STANDARD PACKETS RESULT EXPORT (CSV + JSON) ====================

  // ==================== WAVE 6: ERROR-PATTERN DIAGNOSTICS, CERTIFICATES & BILINGUAL FAMILY NOTES ====================

  function analyzeErrorPatterns(profile) {
    if (!profile) return { totalMisses: 0, patterns: [], observedContrasts: [] };
    var history = Array.isArray(profile.attemptHistory) ? profile.attemptHistory : [];
    var misses = history.filter(function (h) { return h && !h.practice && (!h.correct || h.helpLevel >= 2); });
    var buckets = Object.create(null);
    var contrastBuckets = Object.create(null);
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
      if (m.misconceptionCode) {
        var mc = String(m.misconceptionCode);
        if (!contrastBuckets[mc]) {
          contrastBuckets[mc] = {
            code: mc,
            label: responseText(m.misconceptionLabel) || ('Observed choice contrast: ' + mc.replace(/_/g, ' ')),
            count: 0,
            note: responseText(m.misconceptionNote || ''),
            sampleWords: [],
          };
        }
        contrastBuckets[mc].count += 1;
        if (m.targetWord && contrastBuckets[mc].sampleWords.length < 6 && contrastBuckets[mc].sampleWords.indexOf(m.targetWord) < 0) {
          contrastBuckets[mc].sampleWords.push(m.targetWord);
        }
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
    var observedContrasts = Object.keys(contrastBuckets).map(function (k) { return contrastBuckets[k]; })
      .sort(function (a, b) { return b.count - a.count; });
    return { totalMisses: misses.length, patterns: patterns, observedContrasts: observedContrasts };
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
    en: {
      dir: 'ltr',
      title: 'Family Reading Progress Note',
      reader: 'Reader',
      weekly: 'Weekly reading practice',
      words: 'Words to notice together',
      workingOn: 'Currently building',
      stepLabel: 'Step',
      gamesTitle: 'Three 2-minute home games (zero prep)',
      closing: 'Short, joyful reading moments add up every week!',
      disclaimer: DISCLAIMER,
      summary: {
        early: 'Step {step} ({pattern}): building listening, rhyming, and letter-sound skills.',
        mid: 'Step {step} ({pattern}): practicing word patterns and reading smooth sentences.',
        upper: 'Step {step} ({pattern}): breaking longer words into parts and using text clues for meaning.',
      },
      games: {
        early: [
          'Sound Spy: Pick a letter sound (like /s/ or /m/) and spot 3 things in the room that start with that sound.',
          'Rhyme Toss: Say a short word (cat, sun, hop) and take turns naming real or silly rhymes.',
          'Clap the Beats: Clap syllables in dinner foods or family names (ba-na-na = 3 claps).',
        ],
        mid: [
          'One-Sound Swap: Start with a word like "{word}" and ask what happens if you change just one sound.',
          'Word Hunt on Packages: Spot today\'s pattern ({pattern}) on cereal boxes, street signs, or recipe labels.',
          'Echo Read 2 Sentences: Read a short sentence smoothly together, then let your child echo it with expression.',
        ],
        upper: [
          'Break & Guess: Spot a long word in a story or news headline and break it into word parts together.',
          'Why Did That Happen?: After reading 1 page, ask "What clue in the story supports that?"',
          'Word-Family Challenge: Pick a focus word like "{word}" and see how many related words you can build.',
        ],
      },
    },
    es: {
      dir: 'ltr',
      title: 'Nota Familiar de Progreso en Lectura',
      reader: 'Lector',
      weekly: 'Práctica semanal de lectura',
      words: 'Palabras para observar juntos',
      workingOn: 'Practicando ahora',
      stepLabel: 'Paso',
      gamesTitle: 'Tres juegos de 2 minutos en casa (sin preparación)',
      closing: '¡Los momentos breves y alegres de lectura suman cada semana!',
      disclaimer: 'Práctica informal de lectura. Los resultados permanecen en este dispositivo salvo que usted los guarde o los entregue.',
      summary: {
        early: 'Paso {step} ({pattern}): desarrollando la escucha de sonidos, las rimas y la relación entre letras y sonidos.',
        mid: 'Paso {step} ({pattern}): practicando patrones de palabras y leyendo oraciones con fluidez.',
        upper: 'Paso {step} ({pattern}): dividiendo palabras largas en partes y usando pistas del texto para comprender mejor.',
      },
      games: {
        early: [
          'Espía de sonidos: Elijan un sonido de letra (como /s/ o /m/) y busquen 3 objetos en la habitación que empiecen con ese sonido.',
          'Lluvia de rimas: Digan una palabra corta (cat, sun, hop) y túrnense para inventar rimas reales o divertidas.',
          'Aplaudir las sílabas: Aplaudan las sílabas de comidas o nombres de la familia (ba-na-na = 3 aplausos).',
        ],
        mid: [
          'Cambio de un sonido: Empiecen con una palabra como "{word}" y pregunten qué palabra nueva sale al cambiar solo un sonido.',
          'Caza de palabras en envases: Busquen el patrón de hoy ({pattern}) en cajas de cereal, letreros de la calle o recetas.',
          'Lectura en eco: Lean juntos 2 oraciones cortas con ritmo natural y luego inviten a su hijo o hija a repetirlas con expresión.',
        ],
        upper: [
          'Dividir y deducir: Encuentren una palabra larga en un cuento o titular y sepárenla juntos en sus partes.',
          '¿Cómo lo sabes?: Después de leer una página, pregunten: "¿Qué pista del texto respalda esa idea?"',
          'Reto de familias de palabras: Elijan una palabra clave como "{word}" y vean cuántas palabras relacionadas pueden formar.',
        ],
      },
    },
    ar: {
      dir: 'rtl',
      title: 'ملاحظة عائلية حول تقدم القراءة',
      reader: 'القارئ',
      weekly: 'وقت القراءة الأسبوعي',
      words: 'كلمات للملاحظة معًا',
      workingOn: 'المهارة الحالية',
      stepLabel: 'الخطوة',
      gamesTitle: 'ثلاث ألعاب منزلية لمدة دقيقتين (بدون تحضير)',
      closing: 'دقائق القراءة اليومية القصيرة تصنع فرقًا كبيرًا كل أسبوع!',
      disclaimer: 'تدريب قراءة غير رسمي. تبقى النتائج على هذا الجهاز ما لم تحفظها أو تسلّمها.',
      summary: {
        early: 'الخطوة {step} ({pattern}): بناء مهارات الاستماع والقافية وربط الحروف بأصواتها.',
        mid: 'الخطوة {step} ({pattern}): التدرب على أنماط الكلمات وقراءة الجمل بسلاسة.',
        upper: 'الخطوة {step} ({pattern}): تقسيم الكلمات الطويلة إلى أجزاء واستخدام أدلة النص لفهم المعنى.',
      },
      games: {
        early: [
          'لعبة البحث عن الصوت: اختر صوت حرف (مثل /s/ أو /m/) وابحثا معًا عن ٣ أشياء في الغرفة تبدأ بهذا الصوت.',
          'لعبة القافية: قل كلمة قصيرة (مثل cat أو sun) وتبادلا ذكر كلمات حقيقية أو مرحة على نفس القافية.',
          'التصفيق للمقاطع: صفّقا مع مقاطع أسماء الأطعمة أو أفراد العائلة (ba-na-na = ٣ تصفيقات).',
        ],
        mid: [
          'تبديل صوت واحد: ابدآ بكلمة مثل "{word}" واسألا ما الكلمة الجديدة إذا غيّرنا صوتًا واحدًا فقط.',
          'صيد الكلمات اليومي: ابحثا عن نمط اليوم ({pattern}) على عبوات الطعام أو لافتات الشارع أو الوصفات.',
          'قراءة الصدى: اقرآ جملتين قصيرتين بسلاسة معًا، ثم دع طفلك يعيد قراءتهما بصوت معبّر.',
        ],
        upper: [
          'قسّم وتوقّع: اختارا كلمة طويلة من قصة أو عنوان خبر وقسّماها معًا إلى أجزاء لفهم معناها.',
          'ما الدليل في النص؟: بعد قراءة صفحة واحدة، اسأل: "ما الجملة في النص التي تدعم هذه الفكرة؟"',
          'تحدّي عائلة الكلمات: اختارا كلمة مثل "{word}" واجمعا أكبر عدد من الكلمات المرتبطة بها.',
        ],
      },
    },
    so: {
      dir: 'ltr',
      title: 'Qoraalka Horumarka Akhriska ee Qoyska',
      reader: 'Akhristaha',
      weekly: 'Waqtiga akhriska ee toddobaadka',
      words: 'Erayo la wada eego',
      workingOn: 'Hadda waxaa la baranayaa',
      stepLabel: 'Tallaabada',
      gamesTitle: 'Saddex ciyaarood oo 2-daqiiqo ah oo guriga ah',
      closing: 'Daqiiqado gaaban oo akhris farxad leh ayaa toddobaad kasta wax weyn tara!',
      disclaimer: 'Tani waa tababar akhris oo aan rasmi ahayn. Natiijooyinku waxay ku jiraan aaladdan haddii aanad kaydin ama gudbin.',
      summary: {
        early: 'Tallaabada {step} ({pattern}): dhisidda dhageysiga codadka, qaafiyadda, iyo codadka xarfaha.',
        mid: 'Tallaabada {step} ({pattern}): ku celcelinta qaababka erayada iyo akhrinta jumlado siman.',
        upper: 'Tallaabada {step} ({pattern}): u kala jajabinta erayada dhaadheer qaybo iyo isticmaalka tilmaamaha qoraalka.',
      },
      games: {
        early: [
          'Raadinta Codka: Dooro cod xaraf (sida /s/ ama /m/) oo qolka ka hel 3 shay oo codkaas ku bilowda.',
          'Ciyaarta Qaafiyadda: Sheeg eray gaaban (cat, sun, hop) oo isu beddela sheegidda erayo isku cod dhammaada.',
          'Sacabka Qaybaha: Ku sacab garaac qaybaha magacyada cuntada ama qoyska (ba-na-na = 3 sacab).',
        ],
        mid: [
          'Beddelka Hal Cod: Ka bilow eray sida "{word}" oo weydii erayga soo baxaya haddii hal cod la beddelo.',
          'Ugaarsiga Erayada: Ka raadi qaabka maanta ({pattern}) kartoonnada cuntada, calaamadaha waddada, ama cunto-karinta.',
          'Akhris Ku-celin: Si deggan u wada akhriya 2 jumladood oo gaaban, dabadeedna ilmaha ha ku celiyo cod macaan.',
        ],
        upper: [
          'Kala Jabi oo Qiyaas: Sheeko ama cinwaan war ka hel eray dheer oo u kala qaybiya qaybihiisa.',
          'Maxaa Taas Sababay?: Ka dib markaad akhridaan 1 bog, weydii: "Tilmaantee qoraalka ku jirta ayaa taas caddeynaysa?"',
          'Tartanka Qoyska Erayada: Dooro eray sida "{word}" oo arka inta eray ee la xiriira ee aad dhisi kartaan.',
        ],
      },
    },
    fr: {
      dir: 'ltr',
      title: 'Note Familiale de Progrès en Lecture',
      reader: 'Lecteur',
      weekly: 'Temps de lecture hebdomadaire',
      words: 'Mots à observer ensemble',
      workingOn: 'Compétence en cours',
      stepLabel: 'Étape',
      gamesTitle: 'Trois jeux de 2 minutes à la maison (sans préparation)',
      closing: 'Quelques minutes de lecture joyeuse chaque jour font toute la différence !',
      disclaimer: 'Pratique informelle de lecture. Les résultats restent sur cet appareil sauf si vous les enregistrez ou les remettez.',
      summary: {
        early: 'Étape {step} ({pattern}) : développer l’écoute des sons, les rimes et le lien entre lettres et sons.',
        mid: 'Étape {step} ({pattern}) : exercer les régularités des mots et lire des phrases avec aisance.',
        upper: 'Étape {step} ({pattern}) : découper les mots longs en parties et utiliser les indices du texte.',
      },
      games: {
        early: [
          'Chasse aux sons : Choisissez un son de lettre (comme /s/ ou /m/) et repérez 3 objets dans la pièce qui commencent par ce son.',
          'Jeu des rimes : Dites un mot court (cat, sun, hop) et trouvez à tour de rôle des rimes vraies ou amusantes.',
          'Frapper les syllabes : Tapez dans vos mains les syllabes des aliments ou des prénoms de la famille (ba-na-na = 3 coups).',
        ],
        mid: [
          'Échange d’un son : Partez d’un mot comme « {word} » et demandez quel mot apparaît si l’on change un seul son.',
          'Chasse aux mots du quotidien : Repérez la régularité du jour ({pattern}) sur les boîtes, panneaux ou recettes.',
          'Lecture en écho : Lisez ensemble 2 courtes phrases avec fluidité, puis laissez votre enfant les reprendre avec expression.',
        ],
        upper: [
          'Découper pour comprendre : Repérez un mot long dans une histoire ou un titre et séparez ensemble ses parties.',
          'Quel indice le montre ? : Après une page de lecture, demandez : « Quel indice du texte appuie cette idée ? »',
          'Défi famille de mots : Choisissez un mot clé comme « {word} » et cherchez combien de mots de la même famille vous pouvez former.',
        ],
      },
    },
    pt: {
      dir: 'ltr',
      title: 'Nota Familiar de Progresso em Leitura',
      reader: 'Leitor',
      weekly: 'Prática semanal de leitura',
      words: 'Palavras para observar juntos',
      workingOn: 'Praticando agora',
      stepLabel: 'Etapa',
      gamesTitle: 'Três jogos de 2 minutos em casa (sem preparo)',
      closing: 'Momentos curtos e alegres de leitura fazem grande diferença toda semana!',
      disclaimer: 'Prática informal de leitura. Os resultados permanecem neste dispositivo, a menos que você os salve ou entregue.',
      summary: {
        early: 'Etapa {step} ({pattern}): desenvolvendo escuta de sons, rimas e ligação entre letras e sons.',
        mid: 'Etapa {step} ({pattern}): praticando padrões de palavras e lendo frases com fluidez.',
        upper: 'Etapa {step} ({pattern}): dividindo palavras longas em partes e usando pistas do texto para compreender.',
      },
      games: {
        early: [
          'Espião de sons: Escolha um som de letra (como /s/ ou /m/) e encontre 3 objetos no ambiente que comecem com esse som.',
          'Bola de rimas: Diga uma palavra curta (cat, sun, hop) e revezem-se criando rimas reais ou engraçadas.',
          'Bater palmas nas sílabas: Batam palmas para as sílabas de comidas ou nomes da família (ba-na-na = 3 palmas).',
        ],
        mid: [
          'Troca de um som: Comece com uma palavra como "{word}" e pergunte que palavra surge ao trocar apenas um som.',
          'Caça-palavras em embalagens: Procure o padrão de hoje ({pattern}) em caixas de cereal, placas ou receitas.',
          'Leitura em eco: Leiam juntos 2 frases curtas com ritmo natural e depois deixe a criança repetir com expressão.',
        ],
        upper: [
          'Dividir e descobrir: Escolha uma palavra longa em uma história ou manchete e separem suas partes juntos.',
          'Como você sabe?: Depois de ler 1 página, pergunte: "Que pista do texto apoia essa ideia?"',
          'Desafio de famílias de palavras: Escolha uma palavra como "{word}" e veja quantas palavras relacionadas conseguem formar.',
        ],
      },
    },
    vi: {
      dir: 'ltr',
      title: 'Ghi Chú Gia Đình Về Tiến Bộ Đọc',
      reader: 'Người đọc',
      weekly: 'Thời gian đọc trong tuần',
      words: 'Các từ cùng chú ý',
      workingOn: 'Kỹ năng đang luyện',
      stepLabel: 'Bước',
      gamesTitle: 'Ba trò chơi đọc 2 phút tại nhà',
      closing: 'Vài phút đọc sách vui vẻ mỗi ngày sẽ tạo nên tiến bộ lớn!',
      disclaimer: 'Hoạt động luyện đọc không chính thức. Kết quả chỉ lưu trên thiết bị này trừ khi bạn lưu hoặc nộp.',
      summary: {
        early: 'Bước {step} ({pattern}): rèn kỹ năng nghe âm, nhận biết vần và ghép chữ cái với âm thanh.',
        mid: 'Bước {step} ({pattern}): luyện các mẫu từ và đọc trôi chảy các câu ngắn.',
        upper: 'Bước {step} ({pattern}): tách từ dài thành từng phần và dùng manh mối trong bài để hiểu nghĩa.',
      },
      games: {
        early: [
          'Thám tử âm thanh: Chọn một âm chữ cái (như /s/ hoặc /m/) và tìm 3 đồ vật trong phòng bắt đầu bằng âm đó.',
          'Chơi gieo vần: Nói một từ ngắn (cat, sun, hop) rồi lần lượt kể các từ có vần giống nhau.',
          'Vỗ tay theo âm tiết: Vỗ tay đếm âm tiết trong tên món ăn hoặc tên người thân (ba-na-na = 3 nhịp).',
        ],
        mid: [
          'Đổi một âm: Bắt đầu với từ như "{word}" và hỏi sẽ thành từ gì nếu chỉ đổi một âm.',
          'Tìm từ quanh nhà: Tìm mẫu chữ hôm nay ({pattern}) trên hộp ngũ cốc, biển báo hoặc công thức nấu ăn.',
          'Đọc nối nhịp: Cùng đọc trôi chảy 2 câu ngắn, sau đó để con đọc lại thật diễn cảm.',
        ],
        upper: [
          'Tách từ đoán nghĩa: Chọn một từ dài trong truyện hoặc bản tin và cùng tách thành các phần từ.',
          'Chi tiết nào cho thấy điều đó?: Sau khi đọc 1 trang, hỏi: "Chi tiết nào trong bài củng cố ý này?"',
          'Thử thách họ từ: Chọn một từ trọng tâm như "{word}" và xem hai người ghép được bao nhiêu từ liên quan.',
        ],
      },
    },
    ht: {
      dir: 'ltr',
      title: 'Nòt Fanmi sou Pwogrè Lekti',
      reader: 'Lektè',
      weekly: 'Tan lekti pou semèn nan',
      words: 'Mo pou nou gade ansanm',
      workingOn: 'Konpetans n ap pratike kounye a',
      stepLabel: 'Etap',
      gamesTitle: 'Twa jwèt 2 minit lakay (san preparasyon)',
      closing: 'Ti moman lekti kè kontan chak jou pote gwo pwogrè!',
      disclaimer: 'Pratik lekti enfòmèl. Rezilta yo rete sou aparèy sa a sof si ou sove yo oswa remèt yo.',
      summary: {
        early: 'Etap {step} ({pattern}): bati kapasite pou tande son, rim, ak konekte lèt ak son yo.',
        mid: 'Etap {step} ({pattern}): pratike modèl mo yo epi li fraz yo ak fasilite.',
        upper: 'Etap {step} ({pattern}): koupe mo long yo an moso epi sèvi ak endis nan tèks la pou konprann sans la.',
      },
      games: {
        early: [
          'Chache son: Chwazi yon son lèt (tankou /s/ oswa /m/) epi jwenn 3 bagay nan chanm nan ki kòmanse ak son sa a.',
          'Jwèt rim: Di yon mo kout (cat, sun, hop) epi fè tou pa tou pou jwenn mo ki rime avèk li.',
          'Bat bravo pou silab: Bat bravo pou chak silab nan non manje oswa non manm fanmi (ba-na-na = 3 kou).',
        ],
        mid: [
          'Chanje yon sèl son: Kòmanse ak yon mo tankou "{word}" epi mande ki nouvo mo ki soti si nou chanje yon sèl son.',
          'Chache mo sou bwat: Repere modèl jodi a ({pattern}) sou bwat sereyal, pankat lari, oswa resèt.',
          'Li an eko: Li 2 ti fraz ansanm ak yon ritm dous, epi kite timoun nan repete yo ak ekspresyon.',
        ],
        upper: [
          'Koupe epi devine: Jwenn yon mo long nan yon istwa oswa yon tit nouvèl epi separe pati li yo ansanm.',
          'Ki endis ki montre sa?: Apre nou li 1 paj, mande: "Ki endis nan tèks la ki sipòte lide sa a?"',
          'Defi fanmi mo: Chwazi yon mo tankou "{word}" epi wè konbyen mo ki gen menm rasin nou ka bati.',
        ],
      },
    },
    zh: {
      dir: 'ltr',
      title: '家庭阅读进展便条',
      reader: '小读者',
      weekly: '本周阅读练习时间',
      words: '可以一起留意的词语',
      workingOn: '当前练习重点',
      stepLabel: '阶段',
      gamesTitle: '三个两分钟家庭阅读小游戏（无需准备）',
      closing: '每天几分钟轻松愉快的阅读，每周都会带来显著进步！',
      disclaimer: '日常阅读练习记录。除非您主动保存或提交，否则结果仅保留在本设备上。',
      summary: {
        early: '第 {step} 阶段（{pattern}）：练习听辨语音、押韵和字母与发音的对应。',
        mid: '第 {step} 阶段（{pattern}）：练习拼读规律并流畅地朗读简短句子。',
        upper: '第 {step} 阶段（{pattern}）：拆解较长词语的词素结构，并结合文章线索理解含义。',
      },
      games: {
        early: [
          '声音小侦探：选一个字母发音（例如 /s/ 或 /m/），在房间里找出 3 样以这个声音开头的物品。',
          '押韵接龙：说一个短词（cat、sun、hop），轮流说出押韵的真实词语或趣味词语。',
          '拍手数音节：边念晚餐食物或家人的名字边拍手数音节（ba-na-na = 拍 3 下）。',
        ],
        mid: [
          '换一个音变新词：从 "{word}" 这样的词开始，问问只换一个音会变成什么新词。',
          '包装盒寻词：在麦片盒、路牌或食谱标签上一起寻找今天的拼读规律（{pattern}）。',
          '回声朗读两句话：先一起平稳读出两个短句，再请孩子有感情地跟读一遍。',
        ],
        upper: [
          '拆词猜意思：在故事或新闻标题里找一个长词，一起把它拆成词根和词缀来猜意思。',
          '文中线索在哪里？：读完一页后问一问：“文章里的哪句话支持这个想法？”',
          '词族小挑战：选一个重点词（如 "{word}"），看看你们能一起组成多少个相关词语。',
        ],
      },
    },
    sw: {
      dir: 'ltr',
      title: 'Taarifa ya Familia ya Maendeleo ya Kusoma',
      reader: 'Msomaji',
      weekly: 'Muda wa kusoma kwa wiki',
      words: 'Maneno ya kuangalia pamoja',
      workingOn: 'Ujuzi unaofanyiwa mazoezi sasa',
      stepLabel: 'Hatua',
      gamesTitle: 'Michezo mitatu ya dakika 2 nyumbani',
      closing: 'Dakika chache za kusoma kwa furaha kila siku huleta maendeleo makubwa!',
      disclaimer: 'Haya ni mazoezi ya kawaida ya kusoma. Matokeo hubaki kwenye kifaa hiki isipokuwa uyakusanye au uyawasilishe.',
      summary: {
        early: 'Hatua {step} ({pattern}): kujenga ujuzi wa kusikiliza sauti, vina, na sauti za herufi.',
        mid: 'Hatua {step} ({pattern}): kufanya mazoezi ya miundo ya maneno na kusoma sentensi kwa mtiririko mzuri.',
        upper: 'Hatua {step} ({pattern}): kugawanya maneno marefu katika sehemu zake na kutumia vidokezo vya maandishi.',
      },
      games: {
        early: [
          'Upelelezi wa Sauti: Chagua sauti ya herufi (kama /s/ au /m/) kisha mtafute vitu 3 chumbani vinavyoanza na sauti hiyo.',
          'Mchezo wa Vina: Sema neno fupi (cat, sun, hop) kisha mpeane zamu kutaja maneno yanayofanana mwishoni.',
          'Piga Makofi kwa Silabi: Pigeni makofi kwa silabi za vyakula au majina ya familia (ba-na-na = makofi 3).',
        ],
        mid: [
          'Badili Sauti Moja: Anza na neno kama "{word}" kisha uulize litakuwa neno gani tukibadilisha sauti moja tu.',
          'Tafuta Maneno Kwenye Vifungashio: Tafuteni muundo wa leo ({pattern}) kwenye maboksi ya chakula, vibao vya barabarani, au mapishi.',
          'Usomaji wa Mwangwi: Someni pamoja sentensi 2 fupi kwa utulivu, kisha mtoto arudie kwa hisia.',
        ],
        upper: [
          'Gawanya na Kubashiri: Tafuta neno refu kwenye hadithi au kichwa cha habari kisha mligawanye pamoja katika sehemu zake.',
          'Ushahidi Uko Wapi?: Baada ya kusoma ukurasa 1, uliza: "Ni kidokezo kipi kwenye maandishi kinachounga mkono wazo hilo?"',
          'Changamoto ya Familia ya Maneno: Chagua neno kama "{word}" muone mnaweza kuunda maneno mangapi yanayohusiana.',
        ],
      },
    },
    fa: {
      dir: 'rtl',
      title: 'یادداشت خانوادگی پیشرفت خواندن',
      reader: 'خواننده',
      weekly: 'زمان تمرین هفتگی خواندن',
      words: 'واژه‌هایی برای تمرین با هم',
      workingOn: 'مهارت در حال تمرین',
      stepLabel: 'مرحله',
      gamesTitle: 'سه بازی دو دقیقه‌ای خواندن در خانه',
      closing: 'چند دقیقه خواندن آرام و شاد هر روز پیشرفت بزرگی می‌سازد!',
      disclaimer: 'تمرین غیررسمی خواندن. نتایج روی همین دستگاه می‌ماند مگر اینکه خودتان ذخیره یا ارسال کنید.',
      summary: {
        early: 'مرحله {step} ({pattern}): تقویت گوش دادن به صداها، قافیه‌ها و پیوند حروف با صداها.',
        mid: 'مرحله {step} ({pattern}): تمرین الگوهای واژه‌ها و خواندن روان جمله‌های کوتاه.',
        upper: 'مرحله {step} ({pattern}): بخش کردن واژه‌های بلند به اجزای سازنده و استفاده از سرنخ‌های متن برای درک معنا.',
      },
      games: {
        early: [
          'پیدا کردن صدا: یک صدای حرف (مثل /s/ یا /m/) انتخاب کنید و ۳ وسیله در اتاق پیدا کنید که با همان صدا شروع می‌شوند.',
          'بازی قافیه: یک واژه کوتاه (مثل cat یا sun) بگویید و نوبتی واژه‌های هم‌قافیه واقعی یا خنده‌دار بسازید.',
          'دست زدن برای بخش‌ها: برای هر بخش از نام غذاها یا اعضای خانواده دست بزنید (ba-na-na = ۳ بار).',
        ],
        mid: [
          'تغییر یک صدا: با واژه‌ای مثل «{word}» شروع کنید و بپرسید اگر فقط یک صدا عوض شود چه واژه‌ای ساخته می‌شود.',
          'شکار واژه‌ها در خانه: الگوی امروز ({pattern}) را روی بسته‌های خوراکی، تابلوهای خیابان یا دستور پخت پیدا کنید.',
          'خواندن هم‌آوا: دو جمله کوتاه را با هم روان بخوانید و بعد بگذارید فرزندتان با لحن رسا تکرار کند.',
        ],
        upper: [
          'جدا کن و حدس بزن: یک واژه بلند در داستان یا تیتر خبر پیدا کنید و با هم آن را به اجزای آن تقسیم کنید.',
          'سرنخ متن کجاست؟: پس از خواندن یک صفحه بپرسید: «کدام جمله در متن از این ایده پشتیبانی می‌کند؟»',
          'چالش خانواده واژه‌ها: واژه‌ای مثل «{word}» انتخاب کنید و ببینید چند واژه هم‌خانواده می‌توانید بسازید.',
        ],
      },
    },
  };

  function buildFamilyProgressNote(profile, langCode) {
    var bank = getBank();
    var lang = String(langCode || (profile && profile.homeLanguage) || 'en').toLowerCase().slice(0, 8);
    var resolvedLang = FAMILY_TRANSLATIONS[lang] ? lang : 'en';
    var tr = FAMILY_TRANSLATIONS[resolvedLang];
    var s = clampStep((profile && profile.currentStep) || 1, bank);
    var ms = getMilestoneAny(bank, s) || { step: s, name: 'Step ' + s, focus: '', skillBuilderWords: [] };
    var words = (ms.skillBuilderWords || []).slice(0, 6);
    var band = s <= 2 ? 'early' : (s <= 6 ? 'mid' : 'upper');
    var fallbackWord = band === 'mid' ? 'ship' : 'predict';
    var sampleWord = words[0] || fallbackWord;
    var fill = function (tpl) {
      return String(tpl || '')
        .replace(/\{step\}/g, String(s))
        .replace(/\{pattern\}/g, ms.name)
        .replace(/\{word\}/g, sampleWord);
    };
    var rawGames = (tr.games && tr.games[band]) || FAMILY_TRANSLATIONS.en.games[band];
    var games = rawGames.map(fill);
    var milestoneSummary = fill((tr.summary && tr.summary[band]) || FAMILY_TRANSLATIONS.en.summary[band]);
    var usage = getWeeklyUsage(profile);
    return {
      kind: 'alloflow-family-progress-note/1',
      languageCode: resolvedLang,
      dir: tr.dir || 'ltr',
      title: tr.title,
      readerLabel: tr.reader,
      weeklyLabel: tr.weekly,
      wordsLabel: tr.words,
      workingOnLabel: tr.workingOn,
      stepLabel: tr.stepLabel || 'Step',
      gamesTitle: tr.gamesTitle,
      closing: tr.closing,
      learnerCode: (profile && profile.learnerCode) || 'Reader',
      step: s,
      milestoneName: ms.name,
      milestoneSummary: milestoneSummary,
      focus: ms.focus || '',
      sampleWords: words,
      weeklyMinutes: usage.weeklyMinutes,
      weeklyGoalMin: usage.goalMin,
      homeGames: games,
      issuedDate: todayKey(),
      disclaimer: tr.disclaimer || DISCLAIMER,
    };
  }

  // Keep one identity for JSON, CSV and mailbox copies. Only an explicit export
  // or receipt closes a window. The next answer then starts a separate return.
  function newResultWindow(after, seconds, now) {
    var random = root && root.crypto && typeof root.crypto.randomUUID === 'function'
      ? root.crypto.randomUUID() : Date.now().toString(36) + '-' + Math.random().toString(36).slice(2);
    return { id: 'pathway-' + random, after: after, activeBase: seconds, started: isoNow(now) };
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
    var lite = Boolean(opts && opts.mode === 'lite');
    var history = batch.history;
    var items = history.map(function (h) {
      var seen = Math.max(1, Number(h.stepsSeen) || 1);
      var first = h.firstTry === true || (h.firstTry == null && h.outcome === 'mastered');
      var itemObj = {
        itemId: h.itemId || ('step_' + h.step + '_' + h.skillCode),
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
          h.storyForm && h.practice ? { story_review: 1 } : {},
          h.outcome === 'minibook_complete' ? { minibook_completed: 1 } : {},
          !h.storyForm && h.outcome !== 'minibook_complete' && h.practice ? { practice_repeat: 1 } : {},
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
      if (h.misconceptionCode) itemObj.misconceptionCode = responseText(h.misconceptionCode);
      if (h.misconceptionLabel) itemObj.misconceptionLabel = responseText(h.misconceptionLabel);
      if (h.misconceptionNote) itemObj.misconceptionNote = responseText(h.misconceptionNote);
      return itemObj;
    });

    // A teacher observation is not a multiple-choice first try.
    batch.oral.forEach(function (oc) {
      var scVal = Math.max(0, Math.round(Number(oc.selfCorrections) || 0));
      items.push({
        itemId: 'oral_step_' + oc.step,
        activity: 'pathway_oral_wcpm',
        word: oc.passageTitle,
        target: 'step_' + oc.step + ':oral_wcpm',
        correct: false, firstTry: false, practice: true, scored: false, done: true,
        attempts: 1,
        supports: {
          wcpm: oc.wcpm,
          oral_acc: oc.accuracyPct,
          sc: scVal,
          untimed: oc.untimed ? 1 : 0,
        },
        sound: 'oral_wcpm',
        help_mode: 'standard',
        help_level: 0,
        steps_seen: 1,
        missed_sound: '',
        teach_kind: '',
        taught_from: 'fluency',
        wcpm: oc.wcpm,
        accuracy_pct: oc.accuracyPct,
        self_corrections: scVal,
        untimed: Boolean(oc.untimed),
        recordedAt: oc.recordedAt || '',
      });
    });

    // Include warm-up summaries cleanly as unscored practice rows without affecting accuracy metrics.
    var wuList = (profile && Array.isArray(profile.warmUpHistory)) ? profile.warmUpHistory : [];
    var isFinalBatch = !profile || batch.through >= (profile.returnSequence || 0);
    if (isFinalBatch && wuList.length) {
      var winStartMs = win && win.started ? parseTimestampMs(win.started) : NaN;
      wuList.forEach(function (wu, idx) {
        if (!wu || items.length >= 600) return;
        if (win && win.after > 0 && wu.ts != null && win.started) {
          var wuMs = parseTimestampMs(wu.ts);
          if (Number.isFinite(wuMs) && Number.isFinite(winStartMs)) {
            if (wuMs < winStartMs) return;
          } else if (String(wu.ts) < String(win.started || '')) {
            return;
          }
        }
        var wStep = clampStep(wu.step || (profile && profile.currentStep) || 1, bank);
        var wAuto = Math.max(0, Number(wu.automatic) || 0);
        var wTot = Math.max(1, Number(wu.total) || 1);
        items.push({
          itemId: 'warmup_step_' + wStep + '_' + idx,
          activity: 'pathway_warmup',
          word: 'Warm-Up (' + wAuto + '/' + wTot + ' automatic)',
          target: 'step_' + wStep + ':warmup',
          correct: false, firstTry: false, practice: true, scored: false, done: true,
          attempts: 1,
          sound: 'warmup',
          help_mode: 'standard',
          help_level: 0,
          steps_seen: 1,
          missed_sound: '',
          teach_kind: '',
          taught_from: 'fluency',
        });
      });
    }

    // Include PowerUp Steps 11-16 Quick Evidence Writes (pathway_cer_write, up to 400 chars; omitted from lite if oversized)
    var cerList = (profile && Array.isArray(profile.cerWrites)) ? profile.cerWrites : [];
    if (isFinalBatch && cerList.length) {
      cerList.slice(-MAX_CER_WRITES).forEach(function (cw, idx) {
        if (!cw || typeof cw.text !== 'string' || items.length >= 600) return;
        var cwText = cw.text.trim().slice(0, MAX_CER_CHARS);
        if (!cwText) return;
        if (lite && cwText.length > MAX_CER_LITE_CHARS) return;
        var cwStep = clampStep(cw.step || 11, bank);
        var chk = cw.checks && typeof cw.checks === 'object' ? cw.checks : evaluateCerQuickWrite(cwText, { passageTitle: cw.passageTitle });
        items.push({
          itemId: String(cw.id || ('cer_step_' + cwStep + '_' + idx)).slice(0, 64),
          activity: 'pathway_cer_write',
          word: responseText(cw.passageTitle || ('Step ' + cwStep + ' Evidence Write')).slice(0, 100),
          target: 'step_' + cwStep + ':cer_write',
          response: cwText,
          responses: [cwText],
          correct: Boolean(chk.claim && chk.evidence && chk.reasoning),
          firstTry: false,
          practice: true,
          scored: false,
          done: true,
          attempts: 1,
          supports: {
            cer_claim: chk.claim ? 1 : 0,
            cer_evidence: chk.evidence ? 1 : 0,
            cer_reasoning: chk.reasoning ? 1 : 0,
          },
          sound: 'cer_write',
          help_mode: 'standard',
          help_level: 0,
          steps_seen: 1,
          missed_sound: '',
          teach_kind: '',
          taught_from: 'comprehension',
          recordedAt: responseText(cw.recordedAt || ''),
        });
      });
    }

    if (items.length === 0 && profile && profile.placement) {
      items.push({
        itemId: 'placement_summary',
        activity: 'pathway_placement',
        word: 'Step ' + profile.currentStep,
        target: 'Step ' + profile.currentStep,
        correct: true,
        scored: false,
        practice: false,
        firstTry: true,
        done: true,
        attempts: 1,
        supports: { recommended_step: profile.placement.recommendedStep || profile.currentStep },
      });
    }

    var rawChecks = (profile && Array.isArray(profile.teacherChecks)) ? profile.teacherChecks : [];
    var compactChecks = rawChecks.slice(lite ? -5 : -20).map(function (c) {
      if (!c || typeof c !== 'object') return null;
      var entry = {
        key: String(c.key || ''),
        step: Number(c.step) || 1,
        strand: responseText(c.strand || ''),
        skillName: responseText(c.skillName || c.key || ('Step ' + (Number(c.step) || 1))),
        observation: responseText(c.observation || ''),
        followUp: responseText(c.followUp || 'pending'),
        note: responseText(c.note || '').slice(0, 160),
        date: Number.isFinite(c.taughtAt) ? todayKey(c.taughtAt) : '',
        nextRecheckDate: Number.isFinite(c.dueAt) ? todayKey(c.dueAt) : '',
      };
      if (Number.isFinite(c.taughtAt)) entry.taughtAt = c.taughtAt;
      if (Number.isFinite(c.dueAt)) entry.dueAt = c.dueAt;
      if (Number.isFinite(c.checkedAt)) entry.checkedAt = c.checkedAt;
      if (c.recheckDays != null && c.recheckDays !== '' && Number.isFinite(Number(c.recheckDays))) {
        entry.recheckDays = Math.max(1, Math.min(7, Math.round(Number(c.recheckDays))));
      }
      if (c.adHoc) entry.adHoc = true;
      return entry;
    }).filter(Boolean);

    var rawOral = (profile && Array.isArray(profile.oralChecks)) ? profile.oralChecks : [];
    var compactOral = rawOral.slice(-10).map(function (oc) {
      if (!oc || typeof oc !== 'object') return null;
      return {
        step: Number(oc.step) || 1,
        passageTitle: responseText(oc.passageTitle || 'Connected Passage').slice(0, 100),
        wcpm: Math.max(0, Math.round(Number(oc.wcpm) || 0)),
        accuracyPct: Math.max(0, Math.min(100, Math.round(Number(oc.accuracyPct) || 0))),
        selfCorrections: Math.max(0, Math.round(Number(oc.selfCorrections) || 0)),
        untimed: Boolean(oc.untimed),
        recordedAt: responseText(oc.recordedAt || ''),
      };
    }).filter(Boolean);

    var rawAlerts = (profile && Array.isArray(profile.needsTeacherQueue)) ? profile.needsTeacherQueue : [];
    var compactAlerts = rawAlerts.slice(0, lite ? 10 : 40).map(function (a) {
      if (!a || typeof a !== 'object') return null;
      var words = [];
      if (Array.isArray(a.missedWords)) {
        a.missedWords.forEach(function (w) {
          var cw = responseText(w).slice(0, 60);
          if (cw && words.indexOf(cw) < 0 && words.length < 8) words.push(cw);
        });
      }
      var tw = responseText(a.targetWord || '').slice(0, 60);
      if (tw && words.indexOf(tw) < 0 && words.length < 8) words.unshift(tw);
      return {
        id: String(a.id || ('step' + (Number(a.step) || 1) + ':' + (a.skillCode || 'skill'))),
        step: Number(a.step) || 1,
        domain: 'reading',
        strand: responseText(a.strand || ''),
        skillCode: responseText(a.skillCode || ''),
        skillName: responseText(a.skillName || a.skillCode || ''),
        milestoneName: responseText(a.milestoneName || ''),
        itemId: responseText(a.itemId || ''),
        word: tw || words[0] || '',
        words: words,
        firstResponse: responseText(a.firstResponse || ''),
        expectedResponse: responseText(a.expectedResponse || ''),
        misconceptionCode: responseText(a.misconceptionCode || ''),
        misconceptionLabel: responseText(a.misconceptionLabel || ''),
        misconceptionNote: responseText(a.misconceptionNote || ''),
        studioHref: responseText(a.diStudioHref || a.studioHref || ''),
        studioLabel: responseText(a.diStudioLabel || a.studioLabel || ''),
        l1TransferNote: responseText(a.l1TransferNote || ''),
      };
    }).filter(Boolean);

    var rawOralClips = (!lite && profile && Array.isArray(profile.oralClips)) ? profile.oralClips : [];
    var compactOralClips = [];
    rawOralClips.slice(-MAX_ORAL_CLIPS).forEach(function (cl) {
      var cleanCl = sanitizeOralClip(cl, bank);
      if (cleanCl) compactOralClips.push(cleanCl);
    });

    var currentMs = getMilestoneAny(bank, profile ? profile.currentStep : 1);
    var activeMs = batch.activeMs;
    var graded = items.filter(function (it) { return it.scored; });
    var totalRight = graded.filter(function (it) { return it.correct; }).length;
    var outObj = {
      kind: 'alloflow-take-home-result',
      schemaVersion: 3,
      player: 'alloflow-reading-pathway/1',
      sessionId: opts.sessionId || win.id,
      returnSequence: batch.through,
      packet: {
        id: 'guided-reading-pathway-step-' + (profile ? profile.currentStep : 1),
        version: 'v1',
        engine: 'alloflow-packet/1',
        mode: 'practice',
        measure: 'guided_pathway',
        pathwayStep: profile ? profile.currentStep : 1,
      },
      lessonId: 'guided-reading-pathway-step-' + (profile ? profile.currentStep : 1),
      revision: 'v1',
      lessonTitle: 'Guided Reading Pathway — Step ' + (profile ? profile.currentStep : 1) + (currentMs ? (' (' + currentMs.name + ')') : ''),
      activityTitles: {
        pathway_step: 'Guided Reading Pathway',
        pathway_needs_teacher: 'Needs 5-Min Teacher Lesson',
        pathway_warmup: 'Reading Warm-Up',
        pathway_oral_wcpm: 'Oral Reading Fluency Check',
        pathway_cer_write: 'Quick Evidence Write (CER)',
        pathway_placement: 'Quick Placement',
      },
      learner: cleanCode(profile && profile.learnerCode, 'Reader1'),
      learnerName: cleanCode(profile && profile.learnerCode, 'Reader1'),
      homeLanguage: (profile && typeof profile.homeLanguage === 'string' && profile.homeLanguage) ? profile.homeLanguage.slice(0, 12) : 'en',
      untimedMode: Boolean(profile && profile.untimedMode),
      weeklyGoalMin: Math.max(15, Math.min(120, Number(profile && profile.weeklyGoalMin) || 45)),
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
      teacherChecks: compactChecks,
      oralChecks: compactOral,
      needsTeacherAlerts: compactAlerts,
      items: items,
    };
    if (!lite && compactOralClips.length) {
      outObj.oralClips = compactOralClips;
    }
    return outObj;
  }

  // ==================== PORTABLE BACKPACK EXPORT / IMPORT ====================

  function compactForCloudSync(profile, maxHistory) {
    if (!profile || typeof profile !== 'object') return null;
    var copy = JSON.parse(JSON.stringify(profile));
    if (Array.isArray(copy.oralClips)) copy.oralClips = [];
    if (Array.isArray(copy.cerWrites)) copy.cerWrites = copy.cerWrites.filter(function (c) { return c && typeof c.text === 'string' && c.text.length <= MAX_CER_LITE_CHARS; }).slice(-5);
    var cap = maxHistory == null ? 120 : clampNonNegInt(maxHistory, 10000);
    if (Array.isArray(copy.attemptHistory) && copy.attemptHistory.length > cap) {
      var win = isPlainObject(copy.resultWindow) ? copy.resultWindow : null;
      var cutoff = (win && Number.isSafeInteger(win.after) && win.after > 0) ? win.after : 0;
      if (win && win.closed && Number.isSafeInteger(win.through) && win.through > cutoff) {
        cutoff = win.through;
      }
      var alreadyReturned = [];
      var unreturned = [];
      for (var i = 0; i < copy.attemptHistory.length; i += 1) {
        var row = copy.attemptHistory[i];
        if (row && Number.isSafeInteger(row.seq) && row.seq <= cutoff) {
          alreadyReturned.push(row);
        } else {
          unreturned.push(row);
        }
      }
      if (alreadyReturned.length > cap) {
        copy.attemptHistory = alreadyReturned.slice(-cap).concat(unreturned);
      }
    }
    return copy;
  }

  function exportBackpack(profile, compact) {
    if (!profile || typeof profile !== 'object') return '';
    var copy = compact ? compactForCloudSync(profile, 120) : JSON.parse(JSON.stringify(profile));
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
    if (isPlainObject(parsed) && parsed.kind === 'alloflow-math-pathway-backpack') {
      return {
        ok: false,
        domainMismatch: 'math',
        error: 'That is a Guided Math Pathway backpack. Open Guided Math Pathway (packets-math-pathway.html) to resume it.',
      };
    }
    if (!isPlainObject(parsed) || parsed.kind !== BACKPACK_KIND || !isPlainObject(parsed.milestones)) {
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
    base.activeMinutes = Math.max(0, Number.isFinite(Number(parsed.activeMinutes)) ? Number(parsed.activeMinutes) : 0);
    base.activeSeconds = Math.max(0, Number.isFinite(Number(parsed.activeSeconds)) ? Math.round(Number(parsed.activeSeconds)) : Math.round(base.activeMinutes * 60));
    base.weeklyLog = {};
    if (isPlainObject(parsed.weeklyLog)) {
      Object.keys(parsed.weeklyLog).slice(-60).forEach(function (wk) {
        if (typeof wk !== 'string' || !wk || wk.length > 24) return;
        var val = Number(parsed.weeklyLog[wk]);
        if (Number.isFinite(val) && val >= 0) base.weeklyLog[wk] = Math.round(val);
      });
    }
    var seenCapSteps = Object.create(null);
    base.capstoneCompletedSteps = Array.isArray(parsed.capstoneCompletedSteps)
      ? parsed.capstoneCompletedSteps.filter(function (s) {
          if (!Number.isInteger(s) || s < 1 || s > 16 || !own(base.milestones, s) || seenCapSteps[s]) return false;
          seenCapSteps[s] = true;
          return true;
        })
      : [];
    base.miniBooksCompleted = Array.isArray(parsed.miniBooksCompleted)
      ? parsed.miniBooksCompleted.filter(function (s, idx, arr) {
          return Number.isInteger(s) && own(base.milestones, s) && arr.indexOf(s) === idx;
        })
      : [];
    base.miniBookLog = Array.isArray(parsed.miniBookLog)
      ? parsed.miniBookLog.filter(function (row) {
          return isPlainObject(row) && Number.isInteger(row.step) && own(base.milestones, row.step);
        }).slice(-60).map(function (row) {
          var out = {
            step: row.step,
            title: responseText(row.title) || ('Step ' + row.step + ' Mini-Book'),
            completedAt: responseText(row.completedAt),
          };
          if (row.compTotal != null && Number.isFinite(Number(row.compTotal))) {
            var ct = Math.max(0, Math.min(20, Math.round(Number(row.compTotal))));
            out.compTotal = ct;
            out.compRight = Math.max(0, Math.min(ct, Math.round(Number(row.compRight) || 0)));
          }
          return out;
        })
      : [];
    base.importedSessionIds = Array.isArray(parsed.importedSessionIds)
      ? parsed.importedSessionIds.filter(function (id) { return typeof id === 'string' && id.length > 0 && id.length <= 120; }).slice(-100)
      : [];
    var cleanWordArr = function (arr) {
      return Array.isArray(arr) ? arr.slice(0, 20).map(function (w) { return responseText(w).slice(0, 40); }).filter(Boolean) : [];
    };
    base.oralChecks = Array.isArray(parsed.oralChecks) ? parsed.oralChecks.filter(function (row) {
      return isPlainObject(row) && Number.isInteger(row.step) && own(base.milestones, row.step) && Number.isFinite(Number(row.wcpm));
    }).map(function (row) {
      var clean = {
        step: row.step,
        passageTitle: responseText(row.passageTitle || 'Connected Passage').slice(0, 100),
        selfCorrections: clampNonNegInt(row.selfCorrections, 2000),
        errorWords: cleanWordArr(row.errorWords),
        scWords: cleanWordArr(row.scWords),
        wcpm: clampNonNegInt(row.wcpm, 1000),
        accuracyPct: clampNonNegInt(row.accuracyPct, 100),
        untimed: Boolean(row.untimed),
        recordedAt: typeof row.recordedAt === 'string' ? row.recordedAt.slice(0, 40) : '',
      };
      if (Number.isSafeInteger(row.seq) && row.seq >= 1) clean.seq = row.seq;
      if (row.activeSecondsAt != null && Number.isFinite(Number(row.activeSecondsAt)) && Number(row.activeSecondsAt) >= 0) {
        clean.activeSecondsAt = Math.round(Number(row.activeSecondsAt));
      }
      if (row.wordsRead != null && Number.isFinite(Number(row.wordsRead)) && Math.round(Number(row.wordsRead)) >= 1) {
        clean.wordsRead = Math.max(1, Math.min(2000, Math.round(Number(row.wordsRead))));
        clean.errors = clampNonNegInt(row.errors, clean.wordsRead);
        clean.wordsCorrect = row.wordsCorrect != null && Number.isFinite(Number(row.wordsCorrect))
          ? clampNonNegInt(row.wordsCorrect, clean.wordsRead)
          : Math.max(0, clean.wordsRead - clean.errors);
      }
      if (row.seconds != null && Number.isFinite(Number(row.seconds)) && Math.round(Number(row.seconds)) >= 1) {
        clean.seconds = Math.max(1, Math.min(3600, Math.round(Number(row.seconds))));
      }
      return clean;
    }) : [];
    base.oralClips = [];
    if (Array.isArray(parsed.oralClips)) {
      parsed.oralClips.slice(-MAX_ORAL_CLIPS).forEach(function (cl) {
        var cleanCl = sanitizeOralClip(cl, getBank());
        if (cleanCl) base.oralClips.push(cleanCl);
      });
    }
    base.cerWrites = [];
    if (Array.isArray(parsed.cerWrites)) {
      parsed.cerWrites.slice(-MAX_CER_WRITES).forEach(function (cw) {
        if (!isPlainObject(cw) || typeof cw.text !== 'string') return;
        var cleanTxt = cw.text.replace(/\s+/g, ' ').trim().slice(0, MAX_CER_CHARS);
        if (cleanTxt.length < 8) return;
        var st = clampStep(cw.step || 11, getBank());
        var chk = evaluateCerQuickWrite(cleanTxt, { passageTitle: cw.passageTitle || '' });
        base.cerWrites.push({
          id: typeof cw.id === 'string' && cw.id.trim() ? cw.id.trim().slice(0, 64) : ('cer_step' + st + '_' + (++oralClipSeq)),
          step: st,
          passageTitle: responseText(cw.passageTitle || ('Step ' + st + ' Evidence Write')).slice(0, 100),
          prompt: responseText(cw.prompt || 'Quick Evidence Write (CER)').slice(0, 140),
          text: cleanTxt,
          checks: { claim: chk.claim, evidence: chk.evidence, reasoning: chk.reasoning },
          recordedAt: typeof cw.recordedAt === 'string' ? cw.recordedAt.slice(0, 40) : '',
        });
      });
    }
    base.warmUpHistory = Array.isArray(parsed.warmUpHistory) ? parsed.warmUpHistory.slice(-20) : [];
    base.strictUnitGates = Boolean(parsed.strictUnitGates);
    var hasIndependentRecords = false;
    base.skillRetention = {};
    if (isPlainObject(parsed.skillRetention)) {
      Object.keys(parsed.skillRetention).slice(0, 200).forEach(function (rk) {
        var rec = parsed.skillRetention[rk];
        if (!isPlainObject(rec) || !Number.isInteger(rec.step) || !own(base.milestones, rec.step) || !Number.isFinite(Number(rec.nextReviewAt))) return;
        var cleanRec = {
          key: typeof rec.key === 'string' && rec.key ? rec.key.slice(0, 120) : rk.slice(0, 120),
          itemId: typeof rec.itemId === 'string' ? rec.itemId.slice(0, 180) : '',
          step: rec.step,
          strand: typeof rec.strand === 'string' ? rec.strand.slice(0, 48) : '',
          skillCode: typeof rec.skillCode === 'string' ? rec.skillCode.slice(0, 100) : '',
          stage: clampNonNegInt(rec.stage, 10),
          nextReviewAt: Number(rec.nextReviewAt),
        };
        if (Number.isFinite(Number(rec.lastReviewedAt))) cleanRec.lastReviewedAt = Number(rec.lastReviewedAt);
        if (rec.needsRepair) cleanRec.needsRepair = true;
        if (rec.teacherCheckAt != null && rec.teacherCheckAt !== '' && typeof rec.teacherCheckAt !== 'boolean' && Number.isFinite(Number(rec.teacherCheckAt))) {
          cleanRec.teacherCheckAt = Number(rec.teacherCheckAt);
        }
        base.skillRetention[rk] = cleanRec;
      });
    }
    base.fluencyFastCount = clampNonNegInt(parsed.fluencyFastCount);
    base.l1TransferFlags = Array.isArray(parsed.l1TransferFlags) ? parsed.l1TransferFlags.slice(0, 50) : [];
    var cleanIdList = function (arr) {
      if (!Array.isArray(arr)) return [];
      var seenIds = Object.create(null);
      var out = [];
      for (var i = 0; i < arr.length; i += 1) {
        var id = arr[i];
        if (typeof id === 'string' && id.length > 0 && id.length <= 180 && !seenIds[id]) {
          seenIds[id] = true;
          out.push(id);
        }
      }
      return out.slice(-400);
    };
    Object.keys(base.milestones).forEach(function (k) {
      var src = parsed.milestones[k];
      if (isPlainObject(src)) {
        var ms = base.milestones[k];
        if (Array.isArray(src.independentIds)) hasIndependentRecords = true;
        ms.completedIds = cleanIdList(src.completedIds);
        ms.independentIds = cleanIdList(src.independentIds);
        ms.attempted = clampNonNegInt(src.attempted);
        ms.firstTryRight = clampNonNegInt(src.firstTryRight);
        ms.guidedRight = clampNonNegInt(src.guidedRight);
        ms.lessonRight = clampNonNegInt(src.lessonRight);
        if (src.microLessonRight != null) ms.microLessonRight = clampNonNegInt(src.microLessonRight);
        if (src.wrong != null) ms.wrong = clampNonNegInt(src.wrong);
        if (src.independentCount != null) ms.independentCount = clampNonNegInt(src.independentCount);
        ms.unlocked = Boolean(src.unlocked || ms.unlocked);
        ms.mastered = Boolean(src.mastered);
        ms.badgeEarnedAt = typeof src.badgeEarnedAt === 'string' ? src.badgeEarnedAt.slice(0, 40) : null;
      }
    });
    if (isPlainObject(parsed.strands)) {
      Object.keys(base.strands).forEach(function (k) {
        var stSrc = parsed.strands[k];
        if (isPlainObject(stSrc)) {
          base.strands[k] = {
            id: k,
            attempted: clampNonNegInt(stSrc.attempted),
            mastered: clampNonNegInt(stSrc.mastered),
            guided: clampNonNegInt(stSrc.guided),
            microLesson: clampNonNegInt(stSrc.microLesson),
          };
        }
      });
    }
    base.skillCycles = {};
    if (isPlainObject(parsed.skillCycles)) {
      Object.keys(parsed.skillCycles).slice(0, 200).forEach(function (ck) {
        if (typeof ck !== 'string' || !ck || ck.length > 120) return;
        base.skillCycles[ck] = clampNonNegInt(parsed.skillCycles[ck], 50);
      });
    }
    if (Array.isArray(parsed.needsTeacherQueue)) {
      parsed.needsTeacherQueue.slice(0, 50).forEach(function (entry) {
        if (!entry || !own(base.milestones, entry.step) || !/^[a-z0-9_.-]{1,100}$/i.test(entry.skillCode || '')) return;
        var id = 'step' + entry.step + ':' + entry.skillCode;
        if (base.needsTeacherQueue.some(function (a) { return a.id === id; })) return;
        var restored = { id: id, step: Number(entry.step), skillCode: entry.skillCode,
          microLessonCycles: Math.max(1, Number(entry.microLessonCycles) || 2),
          missedWords: Array.isArray(entry.missedWords) ? entry.missedWords.slice(0, 10).map(responseText).filter(Boolean) : [] };
        ['itemId', 'itemType', 'soundTask', 'strand', 'skillName', 'skillGroup', 'targetWord', 'prompt', 'stimulus', 'checkStimulus', 'ruleTitle', 'ruleBody',
          'firstPhase', 'firstResponse', 'expectedResponse', 'checkPrompt', 'checkResponse', 'checkExpected',
          'misconceptionCode', 'misconceptionLabel', 'misconceptionNote',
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
        base.teacherChecks.push({
          step: Number(entry.step),
          key: entry.key,
          strand: responseText(entry.strand),
          observation: entry.observation,
          skillName: responseText(entry.skillName),
          note: responseText(entry.note || '').slice(0, 160),
          recheckDays: Math.max(1, Math.min(7, Math.round(Number(entry.recheckDays) || 1))),
          adHoc: Boolean(entry.adHoc),
          taughtAt: entry.taughtAt,
          dueAt: entry.dueAt,
          checkedAt: Number.isFinite(entry.checkedAt) ? entry.checkedAt : undefined,
          followUp: entry.followUp,
        });
      });
    }
    base.completedItemIds = Array.isArray(parsed.completedItemIds)
      ? parsed.completedItemIds.filter(function (id) { return typeof id === 'string' && id.length > 0 && id.length <= 180; }) : [];
    base.attemptHistory = Array.isArray(parsed.attemptHistory) ? parsed.attemptHistory.filter(function (row) {
      return isPlainObject(row) && Number.isInteger(row.step) && own(base.milestones, row.step) && typeof row.correct === 'boolean';
    }).map(function (row) {
      var cleanRow = {
        step: row.step,
        correct: row.correct,
      };
      if (Number.isSafeInteger(row.seq) && row.seq >= 1) cleanRow.seq = row.seq;
      if (Number.isSafeInteger(row.firstSeq) && row.firstSeq >= 1) cleanRow.firstSeq = row.firstSeq;
      if (row.activeSecondsAt != null && Number.isFinite(Number(row.activeSecondsAt)) && Number(row.activeSecondsAt) >= 0) {
        cleanRow.activeSecondsAt = Math.round(Number(row.activeSecondsAt));
      }
      if (typeof row.itemId === 'string') cleanRow.itemId = row.itemId.slice(0, 180);
      if (typeof row.lessonId === 'string') cleanRow.lessonId = row.lessonId.slice(0, 60);
      if (typeof row.withinFluencyTarget === 'boolean') cleanRow.withinFluencyTarget = row.withinFluencyTarget;
      if (typeof row.listenRequested === 'boolean') cleanRow.listenRequested = row.listenRequested;
      if (Number.isInteger(row.markedParagraph) && row.markedParagraph >= 0 && row.markedParagraph <= 99) {
        cleanRow.markedParagraph = row.markedParagraph;
      }
      if (typeof row.strand === 'string') cleanRow.strand = row.strand.slice(0, 48);
      if (typeof row.skillCode === 'string') cleanRow.skillCode = row.skillCode.slice(0, 100);
      if (typeof row.targetWord === 'string') cleanRow.targetWord = row.targetWord.slice(0, 160);
      if (typeof row.outcome === 'string') cleanRow.outcome = row.outcome.slice(0, 60);
      if (typeof row.practice === 'boolean') cleanRow.practice = row.practice;
      if (typeof row.firstTry === 'boolean') cleanRow.firstTry = row.firstTry;
      if (typeof row.helpMode === 'string') cleanRow.helpMode = row.helpMode.slice(0, 40);
      if (row.helpLevel != null) cleanRow.helpLevel = clampNonNegInt(row.helpLevel, 10);
      if (row.stepsSeen != null) cleanRow.stepsSeen = Math.max(1, clampNonNegInt(row.stepsSeen, 20));
      if (row.attempts != null) cleanRow.attempts = Math.max(1, clampNonNegInt(row.attempts, 20));
      if (Array.isArray(row.responses)) {
        cleanRow.responses = row.responses.slice(0, 5).map(function (r) { return responseText(r); });
      }
      if (Array.isArray(row.responsePhases)) {
        cleanRow.responsePhases = row.responsePhases.slice(0, 5).map(function (p) { return responseText(p).slice(0, 32); });
      }
      if (typeof row.teachKind === 'string') cleanRow.teachKind = row.teachKind.slice(0, 40);
      if (typeof row.isSpacedReview === 'boolean') cleanRow.isSpacedReview = row.isSpacedReview;
      if (typeof row.wasTeacherRecheck === 'boolean') cleanRow.wasTeacherRecheck = row.wasTeacherRecheck;
      if (typeof row.misconceptionCode === 'string') cleanRow.misconceptionCode = responseText(row.misconceptionCode).slice(0, 64);
      if (typeof row.misconceptionLabel === 'string') cleanRow.misconceptionLabel = responseText(row.misconceptionLabel).slice(0, 120);
      if (typeof row.misconceptionNote === 'string') cleanRow.misconceptionNote = responseText(row.misconceptionNote).slice(0, 240);
      if (typeof row.l1TransferNote === 'string') cleanRow.l1TransferNote = responseText(row.l1TransferNote).slice(0, 200);
      if (typeof row.storyForm === 'string') cleanRow.storyForm = row.storyForm.slice(0, 16);
      if (typeof row.storyTitle === 'string') cleanRow.storyTitle = row.storyTitle.slice(0, 120);
      if (Number.isInteger(row.storyIndex) && row.storyIndex >= 0 && row.storyIndex <= 20) cleanRow.storyIndex = row.storyIndex;
      if (typeof row.timestamp === 'string') cleanRow.timestamp = row.timestamp.slice(0, 40);
      if (typeof row.at === 'string') cleanRow.at = row.at.slice(0, 40);
      return cleanRow;
    }) : [];
    returns.restore(base, parsed, /^pathway-[a-zA-Z0-9-]{6,50}$/);
    // Older backpacks mixed assisted answers into strand counts. Preserve earned badges
    // and reconstruct pending units only from documented independent attempts.
    if (hasIndependentRecords && isPlainObject(parsed.strandStepMastery)) {
      base.strandStepMastery = {};
      Object.keys(parsed.strandStepMastery).forEach(function (sk) {
        var stNum = Number(sk);
        var srcMap = parsed.strandStepMastery[sk];
        if (!Number.isInteger(stNum) || !own(base.milestones, stNum) || !isPlainObject(srcMap)) return;
        var cleanMap = {};
        Object.keys(srcMap).forEach(function (strandKey) {
          if (own(base.strands, strandKey)) {
            cleanMap[strandKey] = clampNonNegInt(srcMap[strandKey]);
          }
        });
        base.strandStepMastery[stNum] = cleanMap;
      });
    } else {
      base.attemptHistory.forEach(function (h) {
        if (h && !h.practice && h.correct && h.outcome === 'mastered' && !Number(h.helpLevel) &&
            h.firstTry !== false && !(Number(h.attempts) > 1) && !(Number(h.stepsSeen) > 1)) {
          creditIndependent(base, h.step, h.itemId, h.strand);
        }
      });
    }
    base.placement = isPlainObject(parsed.placement) ? parsed.placement : null;
    if (isPlainObject(parsed.secondaryHandoff)) {
      // Derive links from the local catalog. A saved profile supplies evidence only.
      base.secondaryHandoff = secondaryHandoff(getBank(), parsed.secondaryHandoff.track, parsed.secondaryHandoff);
    }
    base.updatedAt = isoNow();
    return { ok: true, profile: base };
  }

  var DECISION_REASONS = {
    sample: 'Independent sample on a new task',
    classwork: 'Recent classwork',
    supported: 'Supported sample or access need',
    reteach: 'Reteach an earlier pattern',
    stretch: 'More challenge on familiar skills'
  };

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

  function coverageFor(profile, step) {
    var rule = getBank().stepRule(step);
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

  function forSync(profile) {
    var copy = Object.assign({}, profile);
    delete copy.oralClips;
    delete copy.writingDrafts;
    delete copy.placementProgress;
    return copy;
  }

  var api = {
    forSync: forSync,
    teacherReview: teacherReview,
    returnedSkillSheet: returnedSkillSheet,
    DECISION_REASONS: DECISION_REASONS,
    setSecondaryStart: setSecondaryStart,
    requestStoryAudio: requestStoryAudio,
    recordEvidenceWrite: recordEvidenceWrite,
    saveWritingDraft: saveWritingDraft,
    latestTimedReading: function (profile) { return oral ? oral.latest(profile) : null; },
    schoolSummary: schoolSummary,
    coverageFor: coverageFor,
    confirmPlacement: confirmPlacement,
    placementText: placementText,
    resumePlacement: resumePlacement,
    placementProgress: placementProgress,
    SCHEMA_VERSION: SCHEMA_VERSION,
    BACKPACK_KIND: BACKPACK_KIND,
    STORAGE_KEY: STORAGE_KEY,
    MAX_MICRO_LESSON_CYCLES: MAX_MICRO_LESSON_CYCLES,
    STEP_MASTERY_THRESHOLD: STEP_MASTERY_THRESHOLD,
    MAX_ORAL_CLIPS: MAX_ORAL_CLIPS,
    MAX_ORAL_CLIP_SEC: MAX_ORAL_CLIP_SEC,
    MAX_ORAL_CLIP_DATAURL_LEN: MAX_ORAL_CLIP_DATAURL_LEN,
    DISCLAIMER: DISCLAIMER,
    createProfile: createProfile,
    createPlacementSession: createPlacementSession,
    getCurrentPlacementItem: getCurrentPlacementItem,
    answerPlacementItem: answerPlacementItem,
    placeFromExternalSession: placeFromExternalSession,
    applyPlacement: applyPlacement,
    createBranchState: createBranchState,
    requestClue: requestClue,
    diagnoseReadingResponse: diagnoseReadingResponse,
    submitBranchChoice: submitBranchChoice,
    evaluateL1Transfer: evaluateL1Transfer,
    secondarySkill: secondarySkill,
    getPowerUpStrandProgress: getPowerUpStrandProgress,
    getAllMilestones: getAllMilestones,
    getMilestoneAny: getMilestoneAny,
    getStepStrandChecklist: getStepStrandChecklist,
    getStepUnits: getStepUnits,
    getStepGoal: getStepGoal,
    recordOralReadingCheck: recordOralReadingCheck,
    recordOralClip: recordOralClip,
    removeOralClip: removeOralClip,
    evaluateCerQuickWrite: evaluateCerQuickWrite,
    recordCerQuickWrite: recordCerQuickWrite,
    scheduleRetention: scheduleRetention,
    getDueReviews: getDueReviews,
    recordOutcome: recordOutcome,
    isPracticeRepeat: isPracticeRepeat,
    recordActiveSeconds: recordActiveSeconds,
    getWeeklyUsage: getWeeklyUsage,
    recordCapstoneComplete: recordCapstoneComplete,
    recordMiniBookComplete: recordMiniBookComplete,
    importOfflineResult: importOfflineResult,
    cycleKeyFor: cycleKeyFor,
    getSkillCycles: getSkillCycles,
    openStoryCheck: openStoryCheck,
    submitStoryChoice: submitStoryChoice,
    resolveTeacherAlert: resolveTeacherAlert,
    recordTeacherCheck: recordTeacherCheck,
    recordAdHocTeacherCheck: recordAdHocTeacherCheck,
    buildRtiLogRows: buildRtiLogRows,
    selectNextItem: selectNextItem,
    selectSecondaryItem: selectSecondaryItem,
    buildSkillBuilderSheet: buildSkillBuilderSheet,
    analyzeErrorPatterns: analyzeErrorPatterns,
    buildMilestoneCertificate: buildMilestoneCertificate,
    buildFamilyProgressNote: buildFamilyProgressNote,
    buildTakeHomeResult: buildTakeHomeResult,
    holdReturn: returns.hold,
    markReturned: returns.markReturned,
    compactForCloudSync: compactForCloudSync,
    exportBackpack: exportBackpack,
    importBackpack: importBackpack,
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.AlloReadingPathway = api;
}(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this)));
