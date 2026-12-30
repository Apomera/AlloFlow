// Teacher-side evidence bridge. Only fixed labels and bounded numbers may cross
// into the clipboard or family file. The roster ordinal is local to this view.
(function (root) {
  'use strict';
  var has = function (obj, key) { return Object.prototype.hasOwnProperty.call(obj, key); };
  // Snapshot of the bank's public skill labels. Unrecognized tags stay private.
  var STANDARDS = {
    "CCSS.MATH.K.CC.B.5": "Counting groups",
    "CCSS.MATH.K.OA.A.2": "Addition and subtraction stories within 10",
    "CCSS.MATH.1.OA.A.1": "Addition and subtraction stories within 20",
    "CCSS.MATH.1.NBT.B.2": "Tens and ones",
    "CCSS.MATH.2.NBT.B.5": "Addition and subtraction within 100",
    "CCSS.MATH.2.MD.C.8": "Money and change",
    "CCSS.MATH.3.OA.A.3": "Multiplication and division in equal groups",
    "CCSS.MATH.3.NF.A.3": "Equivalent fractions and comparisons",
    "CCSS.MATH.4.NBT.B.5": "Multi-digit multiplication",
    "CCSS.MATH.4.MD.A.3": "Rectangle area and perimeter",
    "CCSS.MATH.5.NF.A.2": "Adding and subtracting fractions in stories",
    "CCSS.MATH.5.MD.C.5": "Volume of rectangular prisms",
    "CCSS.MATH.6.RP.A.3": "Ratio reasoning, unit rates and percent",
    "CCSS.MATH.6.EE.B.7": "One-step equations",
    "CCSS.MATH.7.RP.A.2": "Proportional relationships",
    "CCSS.MATH.7.NS.A.1": "Adding and subtracting signed numbers",
    "CCSS.MATH.8.EE.C.7": "Linear equations in one variable",
    "CCSS.MATH.8.F.B.4": "Linear functions, slope and initial value",
    "CCSS.MATH.HSA.REI.B.4": "Solving quadratic equations",
    "CCSS.MATH.HSF.LE.A.1": "Linear versus exponential change",
    "CCSS.7.NS.A.1": "Adding and subtracting signed numbers",
    "CCSS.7.NS.A.2": "Multiplying and dividing rational numbers",
    "CCSS.7.EE.A.1": "Equivalent expressions and distributive property",
    "CCSS.8.EE.A.1": "Integer exponents",
    "CCSS.8.EE.C.7": "Linear equations in one variable",
    "CCSS.8.F.B.4": "Linear functions, slope and initial value",
    "CCSS.8.G.B.7": "Pythagorean theorem in right triangles",
    "CCSS.HSA.REI.B.3": "Linear equations and inequalities in one variable",
    "CCSS.HSA.REI.B.4": "Solving quadratic equations",
    "CCSS.HSA.REI.C.6": "Systems of linear equations",
    "CCSS.HSF.IF.C.7": "Graphing linear and algebraic functions",
    "CCSS.HSN.RN.A.2": "Radicals and rational exponents",
    "CCSS.HSG.SRT.C.8": "Right-triangle trigonometry and Pythagorean theorem",
    "CCSS.HSS.ID.A.2": "Comparing center and spread of data sets",
    "CCSS.HSS.ID.B.6": "Scatter plots, trend lines and residuals",
    "CCSS.HSS.CP.A.2": "Independent probability events",
    "CCSS.HSS.CP.A.4": "Two-way tables and conditional probability",
    "CCSS.ELA.RL.K.1": "Details in stories",
    "CCSS.ELA.RI.K.1": "Details in informational text",
    "CCSS.ELA.RL.1.3": "Characters, settings and events",
    "CCSS.ELA.RI.1.2": "Main topics and supporting details",
    "CCSS.ELA.RL.2.2": "Lessons in fables and stories",
    "CCSS.ELA.RI.2.3": "Connections between steps and events",
    "CCSS.ELA.RL.3.3": "Character traits, motives and actions",
    "CCSS.ELA.RI.3.4": "Informational vocabulary in context",
    "CCSS.ELA.RL.4.2": "Theme and summary",
    "CCSS.ELA.RI.4.5": "Informational text structure",
    "CCSS.ELA.RL.5.6": "Narrator and point of view",
    "CCSS.ELA.RI.5.8": "Reasons and evidence in informational text",
    "CCSS.ELA.RL.6.4": "Figurative language, meaning and tone",
    "CCSS.ELA.RI.6.2": "Central ideas and objective summaries",
    "CCSS.ELA.RL.7.3": "How setting, character and plot interact",
    "CCSS.ELA.RI.7.8": "Evaluating reasons and evidence",
    "CCSS.ELA.RL.8.6": "Point of view, irony and suspense",
    "CCSS.ELA.RI.8.5": "How sentences build a paragraph",
    "CCSS.ELA.RL.9-10.3": "Conflicting motives and character development",
    "CCSS.ELA.RI.9-10.8": "Validity and sufficiency of arguments",
    "CCSS.ELA.RL.11-12.5": "Literary structure and the effect of endings",
    "CCSS.ELA.RI.11-12.6": "Rhetoric, style and purpose",
    "NGSS.K-LS1-1": "What plants and animals need",
    "NGSS.K-ESS2-1": "Patterns in local weather",
    "NGSS.1-PS4-1": "Sound and vibration",
    "NGSS.1-LS3-1": "Comparing young plants and animals with parents",
    "NGSS.2-PS1-1": "Sorting materials by observable properties",
    "NGSS.2-LS2-1": "Fair tests of plant needs",
    "NGSS.3-LS4-3": "Habitat needs and survival",
    "NGSS.3-PS2-2": "Predicting motion from patterns",
    "NGSS.4-PS3-2": "Evidence of energy transfer",
    "NGSS.4-ESS2-1": "Erosion and weathering evidence",
    "NGSS.5-PS1-2": "Conservation of matter during change",
    "NGSS.5-LS1-1": "Where plant growth material comes from",
    "NGSS.MS-LS2-1": "Resource availability and populations",
    "NGSS.MS-PS1-2": "Evidence of chemical change",
    "NGSS.HS-ESS3-4": "Evaluating environmental design solutions",
    "NGSS.HS-LS4-3": "Trait frequency and natural selection"
  };
  var SKILLS = {
    syllables_rhyme: 'Syllables and rhyme', hearing_sounds: 'Hearing sounds', letters_sounds: 'Letters and sounds',
    spelling: 'Spelling', reading_words: 'Reading words', reading_sentences: 'Reading sentences',
    vocabulary: 'Vocabulary', visual_math: 'Visual math', math_facts: 'Math facts',
    comprehension_strategy: 'Guided comprehension', word_study_morphology: 'Word parts',
    grammar_syntax: 'Sentence structure', guided_pathway: 'Guided reading',
    guided_math_pathway: 'Guided math pathway', literacy_fluency: 'Reading fluency tasks'
  };
  var MATH_PATHWAY_STEPS = {
    1: 'Make-10 and early number jumps',
    2: 'Tens, ones and place-value trading',
    3: 'Open number-line addition and subtraction',
    4: 'Three-digit place value and hundreds trading',
    5: 'Multiplication arrays and equal groups',
    6: 'Partial products and area models',
    7: 'Unit fractions and equivalent fraction bars',
    8: 'Comparing and adding fractions visually',
    9: 'Analog clocks, elapsed time and fraction lines',
    10: 'Balance-scale one- and two-step equations',
    11: 'Signed integers and rational fractions',
    12: 'Expressions, order of operations and distributive property',
    13: 'Multi-step linear equations',
    14: 'Slope, intercepts and linear graphing',
    15: 'Systems of linear equations',
    16: 'Exponents, radicals and scientific notation',
    17: 'Quadratics, factoring and vertex or roots',
    18: 'Geometry, Pythagorean theorem and right-triangle trigonometry',
    19: 'Data, statistics and probability',
    20: 'SAT and PSAT math problem-solving readiness'
  };
  var SUPPORTS = {
    quiz_audio_started: 'Quiz read-aloud playback',
    math_hint: 'Math hints', hint_1: 'Guided math hint (stage 1)', hint_2: 'Worked math hint (stage 2)',
    hint_3: 'Worked math model (stage 3)', math_scaffold: 'Visual math scaffold',
    workedexample: 'Worked examples', model_viewed: 'Worked models',
    lookback: 'Looking back at the text', rule_card_used: 'Rule cards', vocab_glossary: 'Glossary',
    active_highlight: 'Reading highlights', signal_words: 'Signal words', organizer_tip: 'Graphic organizer',
    blend_audio: 'Sound blending audio', cognate_bridge: 'Cognate support', slow_audio: 'Slower audio'
  };
  var UDL_TOOLS = {
    textLarger: 'Larger text', textLargest: 'Largest text', textExtraLarge: 'Extra-large text',
    contrastHigh: 'High contrast', contrastSoft: 'Soft contrast', colorsDark: 'Dark colors',
    spacingWide: 'Wider spacing', spacingExtraWide: 'Extra-wide spacing',
    lettersLexend: 'Lexend font', lettersAtkinson: 'Atkinson font', lettersOpenDyslexic: 'OpenDyslexic font',
    readingFocus: 'Reading focus line', readingRuler: 'Reading ruler', boldStart: 'Bold word starts',
    magnifier: 'Magnifier', readChoices: 'Read choices aloud', readAloud: 'Read aloud',
    slowAudio: 'Slower audio (0.75x)', switchScan: 'Switch auto-scan'
  };
  var TRIALS = ['Read-aloud directions', 'Extra time', 'Visual model', 'Shorter task steps', 'Quiet setting', 'Communication board', 'Movement break'];
  function counts() { return { right: 0, total: 0 }; }
  function add(dst, right, total) {
    if (Number.isSafeInteger(right) && Number.isSafeInteger(total) && right >= 0 && right <= total && total > 0 && total <= 1000000) {
      dst.right += right;
      dst.total += total;
    }
  }
  function numberGood(v, limit) { return typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= limit; }
  // A copied file's modification date cannot establish the order of two checks.
  function observationTime(s) {
    if (s.dateFromFile) return 0;
    if (Number.isFinite(s.start) && s.start > 0) return s.start;
    var time = Date.parse(s.finishedLocal || s.startedLocal || s.date || '');
    return Number.isFinite(time) && time > 0 ? time : 0;
  }
  function firstReadingRate(it) {
    var time = typeof it.recordedAt === 'string' ? Date.parse(it.recordedAt) : NaN;
    if (it.oral_rule !== 'oral-reading/2' || it.oral_use !== 'first' || it.oral_confirmed !== true || it.untimed ||
      it.attempted === false || !Number.isFinite(time) || time > Date.now() ||
      (it.oral_timing !== 'timer' && it.oral_timing !== 'watch') || !numberGood(it.wcpm, 600) ||
      !Number.isInteger(it.oral_seconds) || it.oral_seconds < 1 || it.oral_seconds > 60 ||
      !Number.isInteger(it.words_read) || it.words_read < 1 || !Number.isInteger(it.passage_words) ||
      it.words_read > it.passage_words || it.passage_words > 2000 ||
      !Number.isInteger(it.oral_errors) || it.oral_errors < 0 || it.oral_errors > it.words_read ||
      !Number.isInteger(it.self_corrections) || it.self_corrections < 0 || it.self_corrections > it.words_read - it.oral_errors ||
      it.accuracy_pct !== Math.round(100 * (it.words_read - it.oral_errors) / it.words_read)) return null;
    var rate = Math.round((it.words_read - it.oral_errors) * 60 / it.oral_seconds);
    return rate === it.wcpm ? { rate: rate, time: time } : null;
  }
  function pct(pair) { return Math.round(100 * pair.right / pair.total); }
  function ratio(pair) { return pair.right + ' of ' + pair.total + ' (' + pct(pair) + '%)'; }
  function grouped(group, label) { return group[label] || (group[label] = Object.assign(counts(), { label: label })); }
  function standardOf(it) {
    var match = /(?:^|[;,])\s*std:([a-z0-9.-]+)(?=\s*(?:[;,]|$))/i.exec(String(it.supports || ''));
    var key = match && match[1].toUpperCase();
    return key && has(STANDARDS, key) ? key : '';
  }
  function isMathPathwayActivity(act) {
    var low = String(act || '').trim().toLowerCase();
    return low === 'guided_math_pathway' || low === 'math_pathway' || low === 'math_pathway_story' || low === 'hs_rti_problem';
  }
  function isMathPathwaySession(s) {
    if (!s || typeof s !== 'object') return false;
    if (isMathPathwayActivity(s.activity)) return true;
    var pid = String(s.packetId || '');
    if (/^(?:guided-math-pathway|hs-math-rti)(?:$|[-_])/i.test(pid)) return true;
    var dom = String(s.domain || '').trim().toLowerCase();
    var title = String(s.title || '');
    if (dom === 'math' && (Number(s.pathwayStep) > 0 || Number(s.currentStep) > 0 || /math\s*pathway|hs\s*math\s*rti/i.test(title))) return true;
    if (/guided\s+math\s+pathway|hs\s+math\s+rti/i.test(title)) return true;
    return false;
  }
  function extractMathStep(it, s) {
    var direct = it && Number(it.step);
    if (Number.isInteger(direct) && direct >= 1 && direct <= 20) return direct;
    var probes = [it && it.itemId, it && it.missedSound, it && it.missed_sound, it && it.target, s && s.packetId];
    for (var i = 0; i < probes.length; i++) {
      var m = /(?:^|[^a-z])(?:mp-s|step[_\s-]?)(\d{1,2})(?:$|[^0-9])/i.exec(String(probes[i] || ''));
      if (m) {
        var n = Number(m[1]);
        if (Number.isInteger(n) && n >= 1 && n <= 20) return n;
      }
    }
    var sessStep = Number((s && (s.pathwayStep != null ? s.pathwayStep : s.currentStep)) || 0);
    return Number.isInteger(sessStep) && sessStep >= 1 && sessStep <= 20 ? sessStep : 0;
  }
  function summary(options) {
    var o = options || {}, api = o.reader || root.AlloPacketResults || root.AlloPacketResultsReader;
    var practice = counts(), math = counts(), mathPathway = counts(), comprehension = counts(), fluency = [], oral = [], probes = [];
    var mathStepMax = 0, mathNeedsTeacherSteps = [];
    var udlCarryover = { untimed: 0, soundBridge: 0, tools: Object.create(null) };
    var skills = Object.create(null), standards = Object.create(null), comparisons = Object.create(null);
    var seen = new Set(), removed = 0, rows = (o.sessions || []).filter(function (s) {
      if (!s || s.integrity === 'changed' || (s.sessionId && seen.has(s.sessionId))) { removed++; return false; }
      if (s.sessionId) seen.add(s.sessionId);
      return true;
    }).sort(function (a, b) { return observationTime(a) - observationTime(b); });
    var baseline = [], strengths = [], needs = [], supports = [], hasQuizCheck = false;
    var previousCheck, uncertainOrder = false;
    var student = 'Learner ' + String(Number.isInteger(o.ordinal) && o.ordinal > 0 && o.ordinal < 100000 ? o.ordinal : 1).padStart(3, '0');
    var source = o.sample === true ? 'SAMPLE · Practice data only · ' : '';
    rows.forEach(function (s) {
      var probe = s.mode === 'probe';
      if (s.untimed === true || (s.score && s.score.untimed === true) || (Array.isArray(s.flags) && s.flags.indexOf('untimed') >= 0)) {
        udlCarryover.untimed += 1;
      }
      if (typeof s.soundBridge === 'string' && /^[a-z]{2,3}$/i.test(s.soundBridge.trim())) {
        udlCarryover.soundBridge += 1;
      }
      if (s.score && Array.isArray(s.score.tools)) {
        var seenTools = Object.create(null);
        s.score.tools.forEach(function (tc) {
          var key = String(tc || '').trim();
          if (key && has(UDL_TOOLS, key) && !seenTools[key]) {
            seenTools[key] = true;
            udlCarryover.tools[key] = (udlCarryover.tools[key] || 0) + 1;
          }
        });
      }
      // A submitted offline quiz stores a key and grade on each auto-scored item.
      // It doesn't write a timed probe score line. Never infer a rate from it.
      var quizCheck = probe && s.measure === 'exit_ticket' && s.score && s.score.noScore === 'no_score_line';
      if (probe && !quizCheck && (!s.score || s.score.noScore || s.value == null)) return;
      if (probe && (s.measure === 'orf' || s.measure === 'cbm_orf_wcpm') && s.unit === 'wcpm' && numberGood(s.value, 600)) {
        if (s.untimed || s.score.untimed) return;
        var when = observationTime(s);
        if (!when || when === previousCheck) uncertainOrder = true;
        previousCheck = when;
        fluency.push(Math.round(s.value));
      } else if (probe && numberGood(s.value, 100000)) {
        var units = { digits_correct_per_minute: 'digits correct per minute', items_correct: 'items correct',
          cls_per_min: 'correct letter sounds per minute', lpm: 'letters per minute', seconds: 'seconds' };
        var checks = { math_dcpm: 'Math computation', maze_correct_3m: 'Reading maze', nwf: 'Letter sounds', nwf_cls: 'Letter sounds',
          cbm_nwf_cls: 'Letter sounds', lnf: 'Letter naming', cbm_lnf_lpm: 'Letter naming', ran: 'Rapid naming', cbm_ran_sec: 'Rapid naming' };
        if (has(checks, s.measure) && has(units, s.unit)) probes.push(checks[s.measure] + ' · ' + s.value + ' ' + units[s.unit]);
      }
      var mathPathSess = !probe && isMathPathwaySession(s);
      if (mathPathSess) {
        var sessMathStep = extractMathStep(null, s);
        if (sessMathStep > mathStepMax) mathStepMax = sessMathStep;
      }
      (s.items || []).forEach(function (it) {
        if (!it) return;
        if (quizCheck && (it.activity !== 'exit_ticket' || !it.target || it.tries !== 1)) return;
        if (it.activity === 'pathway_oral_wcpm') {
          var observation = firstReadingRate(it);
          if (observation) oral.push(observation);
          return;
        }
        var rawAct = String(it.activity || '').toLowerCase();
        var rawTk = String(it.teachKind || it.teach_kind || '').toLowerCase();
        if (mathPathSess && (rawAct === 'pathway_needs_teacher' || rawTk === 'needs_teacher')) {
          var ntStep = extractMathStep(it, s);
          if (ntStep >= 1 && ntStep <= 20) {
            if (ntStep > mathStepMax) mathStepMax = ntStep;
            if (mathNeedsTeacherSteps.indexOf(ntStep) < 0) mathNeedsTeacherSteps.push(ntStep);
          }
          return;
        }
        if (it.practice || it.scored === false || !it.attempted || it.part === 'teaching' ||
          it.activity === 'pathway_cer_write' || it.activity === 'read_along') return;
        var ok = it.correct === true && (probe && !quizCheck || it.firstTry === true);
        if (quizCheck) hasQuizCheck = true;
        if (!probe || quizCheck) add(practice, ok ? 1 : 0, 1);
        if (!probe && (isMathPathwayActivity(rawAct) || (mathPathSess && /^manip_/i.test(rawAct)))) {
          add(mathPathway, ok ? 1 : 0, 1);
          var mpStep = extractMathStep(it, s);
          if (mpStep >= 1 && mpStep <= 20) {
            if (mpStep > mathStepMax) mathStepMax = mpStep;
            var stepBucket = grouped(skills, 'Guided math · Step ' + mpStep + ' (' + MATH_PATHWAY_STEPS[mpStep] + ')');
            stepBucket.mathStep = mpStep;
            add(stepBucket, ok ? 1 : 0, 1);
          } else {
            add(grouped(skills, SKILLS.guided_math_pathway), ok ? 1 : 0, 1);
          }
        }
        var standard = standardOf(it);
        if (standard) add(grouped(standards, standard), it.correct === true ? 1 : 0, 1);
        if (it.activity === 'comp_passage_item' && it.correct && (!probe && it.firstTry || probe) && !it.helpLevel && !it.modeledFirst) {
          add(comprehension, 1, 1);
        } else if (it.activity === 'comp_passage_item') add(comprehension, 0, 1);
        var tokens = String(it.supports || '').split(/[;,]/).map(function (t) { return t.trim().toLowerCase().split(/[:=]/); });
        var applied = tokens.filter(function (t) { return has(SUPPORTS, t[0]) && (t.length === 1 || t[1] === 'true' || Number(t[1]) > 0); });
        if ((probe && !quizCheck) || !it.activity) return;
        var k = JSON.stringify([s.mode, it.activity, standard, s.packetId || '', s.form || '']);
        var group = comparisons[k] || (comparisons[k] = Object.create(null));
        if (applied.length < 2) add(grouped(group, applied.length ? applied[0][0] : 'other'), it.correct ? 1 : 0, 1);
      });
      if (!probe) (s.byStrand || []).forEach(function (r) {
        if (mathPathSess && r.strand === 'visual_math') return;
        if (has(SKILLS, r.strand)) add(grouped(skills, SKILLS[r.strand]), r.firstTry, r.graded);
      });
    });
    // The existing reader excludes ungraded open responses and distinguishes help from independent answers.
    var scored = rows.filter(function (s) { return s.mode !== 'probe'; });
    if (api && api.readAlongComprehensionReport) {
      api.readAlongComprehensionReport(scored, o.openMarks).skills.forEach(function (r) {
        add(comprehension, r.rightNoHelp, r.items);
        add(grouped(skills, 'Read-along · ' + r.name), r.rightNoHelp, r.items);
      });
    }
    if (api && api.mathFamilyMasteryReport) {
      api.mathFamilyMasteryReport(scored).buckets.forEach(function (r) {
        add(math, r.firstTryRight, r.items);
        add(grouped(skills, r.label), r.firstTryRight, r.items);
      });
    }
    if (api && api.literacySkillMasteryReport) {
      api.literacySkillMasteryReport(scored).buckets.forEach(function (r) {
        if (r.key !== 'fluency_sentence_comprehension') add(grouped(skills, r.label), r.firstTryRight, r.items);
      });
    }

    // Sessions can arrive out of order, including several reads from one day.
    oral = oral.sort(function (a, b) { return a.time - b.time; }).map(function (point) { return point.rate; });
    var district = o.district || {}, detail = o.detail || {};
    if (!(o.sessions || []).length) {
      var weekly = (Array.isArray(detail.sixWeekWcpm) ? detail.sixWeekWcpm : []).filter(function (n) { return numberGood(n, 600); });
      if (weekly.length) oral = weekly.map(Math.round);
      else if (numberGood(district.latestWcpm, 600)) oral.push(Math.round(district.latestWcpm));
      (Array.isArray(detail.recentSessions) ? detail.recentSessions : []).forEach(function (s) {
        if (s && !/^typing/.test(s.measure || '')) add(practice, s.itemsFirstTry, s.itemsTotal);
      });
      if (!practice.total && numberGood(district.firstTryPct, 100)) {
        baseline.push('The Hub reports ' + Math.round(district.firstTryPct) + '% correct on the first try. Item counts were unavailable.');
      }
      if (district.domain === 'math' && Number.isInteger(district.currentStep) && district.currentStep > 0 && district.currentStep <= 20) {
        mathStepMax = district.currentStep;
        baseline.push('The current guided math pathway placement is step ' + district.currentStep + ' of 20 (' + MATH_PATHWAY_STEPS[district.currentStep] + ').');
      } else if (Number.isInteger(district.currentStep) && district.currentStep > 0 && district.currentStep <= 20) {
        baseline.push('The current guided reading placement is step ' + district.currentStep + '.');
      }
      var districtMathStep = Number.isInteger(district.mathStep) ? district.mathStep : district.currentMathStep;
      if (district.domain !== 'math' && Number.isInteger(districtMathStep) && districtMathStep > 0 && districtMathStep <= 20) {
        mathStepMax = districtMathStep;
        baseline.push('The current guided math pathway placement is step ' + districtMathStep + ' of 20 (' + MATH_PATHWAY_STEPS[districtMathStep] + ').');
      }
    }

    if (practice.total) baseline.push((hasQuizCheck ? 'Across the scored items, including single-submission quizzes' : rows.length ? 'Across the loaded practice items' : 'Across recent Hub sessions') +
      ', the learner answered ' + ratio(practice) + ' correctly on the first try.');
    function describeFluency(points, label) {
      if (!points.length) return;
      baseline.push(label + ' · ' + points[0] + ' words correct per minute' +
        (points.length > 1 ? ' at the first observation and ' + points[points.length - 1] + ' at the last (' + points.length + ' observations)' : ' in one observation') + '.');
    }
    if (uncertainOrder && fluency.length > 1) {
      var rates = fluency.slice().sort(function (a, b) { return a - b; });
      baseline.push('Oral reading checks · ' + rates.length + ' observations ranged from ' + rates[0] + ' to ' +
        rates[rates.length - 1] + ' words correct per minute. Verify the dates and times before describing a change.');
      // A single value on the family sheet would imply a most recent check.
      fluency = [];
    } else describeFluency(fluency, 'Oral reading check');
    describeFluency(oral, 'Guided oral reading');
    if (probes.length) baseline.push('Recorded checks · ' + probes.slice(-4).join(' / ') + '.');
    if (comprehension.total) baseline.push('Comprehension · ' + ratio(comprehension) + ' correct on the first try with no recorded help.');
    if (math.total) baseline.push('Math facts · ' + ratio(math) + ' correct on the first try without a recorded math prompt.');
    if (mathPathway.total) {
      baseline.push('Guided math pathway' + (mathStepMax ? ' (step ' + mathStepMax + ' of 20 · ' + MATH_PATHWAY_STEPS[mathStepMax] + ')' : '') +
        ' · ' + ratio(mathPathway) + ' correct on the first try.');
    }
    var buckets = Object.keys(skills).map(function (k) { return skills[k]; }).filter(function (b) { return b.total; });
    var std = Object.keys(standards).sort().map(function (k) {
      var pair = standards[k];
      return { right: pair.right, total: pair.total, metric: 'correct', label: STANDARDS[k] + ' (' + k + ')' };
    });
    if (std.length) baseline.push('Scored quiz items by standard · ' + std.map(function (r) { return r.label + ' ' + ratio(r); }).join(' / ') + '.');
    if (removed) baseline.push('Excluded ' + removed + ' duplicate or changed ' + (removed === 1 ? 'result.' : 'results.'));
    var ranked = buckets.concat(std).sort(function (a, b) { return (b.right / b.total - a.right / a.total) || b.total - a.total; });
    function describe(r) {
      return r.label + ' · ' + ratio(r) + ' ' + (r.metric || (r.label.indexOf('Read-along') === 0 ? 'correct without help' : 'correct on the first try')) + '.';
    }
    var top = ranked.find(function (r) { return r.right >= 2; });
    var focus = ranked.slice().reverse().find(function (r) { return r !== top && r.right < r.total; });
    if (top) strengths.push(describe(top));
    else if (practice.right) strengths.push('The learner answered ' + practice.right + (practice.right === 1 ? ' item' : ' items') + ' correctly on the first try. Check a work sample to name the skill.');
    if (focus) {
      needs.push('Check ' + describe(focus) + (focus.mathStep
        ? (' Model one visual example (step ' + focus.mathStep + ' Skill Builder), then try a similar new item.')
        : ' Model one example, then try a similar new item.'));
    } else if (top && top.right < top.total) {
      var missed = top.total - top.right;
      needs.push('Review the ' + (missed === 1 ? 'missed item' : missed + ' missed items') + ' together. Then check ' + top.label + ' with a new example.');
    }
    if (mathNeedsTeacherSteps.length) {
      mathNeedsTeacherSteps.sort(function (a, b) { return a - b; });
      needs.push('Guided math teacher check-in flagged at ' + mathNeedsTeacherSteps.map(function (st) {
        return 'step ' + st + ' (' + MATH_PATHWAY_STEPS[st] + ')';
      }).join(', ') + '. Model one visual example together, then check a fresh item before advancing.');
    }
    var supportComparisons = [];
    Object.keys(comparisons).forEach(function (k) {
      var group = comparisons[k], base = group.other;
      if (!base || base.total < 2) return;
      Object.keys(group).forEach(function (key) {
        var after = group[key];
        if (key !== 'other' && after.total >= 2) supportComparisons.push({ name: SUPPORTS[key], before: base, after: after });
      });
    });
    supportComparisons.sort(function (a, b) { return (b.before.total + b.after.total) - (a.before.total + a.after.total); });
    supportComparisons.slice(0, 3).forEach(function (r) {
      supports.push(r.name + ' · ' + ratio(r.after) + ' correct with this support recorded compared with ' + ratio(r.before) +
        ' without a listed support on the same activity and form. Item difficulty or selection could explain the difference.');
    });
    if (!supports.length) supports.push('No matched support comparison is available. Confirm what helped with the learner, family and team.');
    var udlNotes = [];
    if (udlCarryover.untimed > 0) {
      udlNotes.push('Untimed check (' + udlCarryover.untimed + (udlCarryover.untimed === 1 ? ' session)' : ' sessions)'));
    }
    if (udlCarryover.soundBridge > 0) {
      udlNotes.push('Home-language sound bridge (' + udlCarryover.soundBridge + (udlCarryover.soundBridge === 1 ? ' session)' : ' sessions)'));
    }
    Object.keys(udlCarryover.tools).sort(function (a, b) {
      return (udlCarryover.tools[b] - udlCarryover.tools[a]) || (a < b ? -1 : a > b ? 1 : 0);
    }).slice(0, 6).forEach(function (k) {
      var n = udlCarryover.tools[k];
      udlNotes.push(UDL_TOOLS[k] + ' (' + n + (n === 1 ? ' session)' : ' sessions)'));
    });
    if (udlNotes.length) {
      supports.push('Recorded access and language supports across loaded sessions · ' + udlNotes.join(' / ') + '. Recorded use shows access provided, not measured effectiveness; confirm with the learner, family and team.');
    }
    var data = {
      sample: o.sample === true, practice: practice, math: math, mathPathway: mathPathway,
      mathStep: mathStepMax >= 1 && mathStepMax <= 20 ? mathStepMax : null,
      comprehension: comprehension,
      wcpm: fluency.length ? fluency[fluency.length - 1] : oral.length ? oral[oral.length - 1] : null
    };
    function text(trial) {
      var evidence = supports.slice();
      if (trial && Number.isInteger(trial.index) && TRIALS[trial.index] && trial.confirmed === true) {
        var first = counts(), next = counts();
        add(first, trial.before, trial.total); add(next, trial.after, trial.total);
        if (!first.total || !next.total || first.total > 1000) throw new Error('Use whole counts from 0 to the number of items in each condition.');
        if (!supportComparisons.length) evidence = [];
        evidence.unshift('Teacher comparison on equivalent tasks · ' + TRIALS[trial.index] + '. ' + ratio(first) +
          ' correct without and ' + ratio(next) + ' with this support. ' + (next.right > first.right ? 'Accuracy was higher with it in this check. Confirm in another setting.' :
            'Accuracy did not increase in this check. Ask about effort and access before making a change.'));
      }
      return [
        source + student + ' · Present levels of academic achievement and functional performance (PLAAFP) · Team discussion draft',
        'Baseline\n' + (baseline.join('\n') || 'No scored baseline is available. Collect a classroom work sample.'),
        'Strengths\n' + (strengths.join('\n') || 'Ask the learner and family for examples of successful participation. More skill evidence is needed.'),
        'Specific skill need\n' + (needs.join('\n') || 'Check an independent example in class before identifying a specific need.'),
        'Tested accommodations that worked · Evidence to review\n' + evidence.join('\n'),
        'Before using this draft, verify the dates and conditions, describe how the disability affects participation and progress in the curriculum, and add family input and functional examples. The team decides goals and services.'
      ].join('\n\n');
    }
    return { text: text, data: data, standards: std, skills: buckets };
  }

  function mount(host, options) {
    var doc = host.ownerDocument, win = doc.defaultView, family = win.AlloIepFamily;
    var report = summary(options), panel, tools, status;
    function el(tag, parent, text, cls) {
      var n = doc.createElement(tag);
      if (cls) n.className = cls;
      if (text) n.textContent = text;
      parent.appendChild(n);
      return n;
    }
    function input(parent, tag, label) { return el(tag, el('label', parent, label + ' ')); }
    function button(parent, label, action) {
      var b = el('button', parent, label, options.district ? 'dc-btn' : 'btn btn-small');
      b.type = 'button'; b.addEventListener('click', action); return b;
    }
    var RTL_LANGS = { ar: true, fa: true, ps: true, ur: true, he: true, yi: true };
    function dirOfLang(code) {
      var base = String(code || 'en').trim().toLowerCase().split(/[-_]/)[0];
      return RTL_LANGS[base] ? 'rtl' : 'ltr';
    }
    function select(parent, label, values) {
      var node = input(parent, 'select', label);
      values.forEach(function (v) {
        var opt = el('option', node, v.name);
        opt.value = v.code;
        if (v.lang) {
          opt.setAttribute('lang', v.lang);
          opt.setAttribute('dir', v.dir || dirOfLang(v.lang));
        }
      });
      return node;
    }
    function countInput(label, min) {
      var n = input(countsBox, 'input', label);
      n.type = 'number'; n.min = min; n.max = '1000'; n.step = '1'; return n;
    }
    panel = el('section', host, null, 'af-iep no-print dc-no-print');
    panel.setAttribute('aria-label', 'IEP meeting preparation');
    el(options && options.headingLevel === 3 ? 'h3' : 'h4', panel, 'IEP meeting preparation');
    el('p', panel, 'Uses a temporary learner number. Verify the results and keep copies in approved school records. The family sheet includes classroom counts.', 'hint');
    tools = el('div', panel, null, 'af-iep-actions');
    var copy = button(tools, 'Copy plain-language PLAAFP data summary', copyText);
    var copyInline = el('span', tools, null, 'inline-action-status');
    copyInline.setAttribute('aria-live', 'polite');
    copyInline.setAttribute('aria-atomic', 'true');
    var familyPreview = null;
    if (family) {
      var lang = select(tools, 'Family language', family.languages.map(function (l) {
        return { code: l.code, name: l.name + (l.code === 'en' ? '' : ' + English'), lang: l.code, dir: l.dir || dirOfLang(l.code) };
      }));
      var saveFamilyBtn = button(tools, 'Save family IEP prep sheet', function () {
        var url, link;
        try {
          url = win.URL.createObjectURL(new win.Blob([family.build(report.data, lang.value)], { type: 'text/html;charset=utf-8' }));
          link = el('a', doc.body); link.href = url; link.download = 'iep-prep-' + lang.value + '.html'; link.click();
          status.textContent = 'Family sheet prepared. Open the downloaded file to print it.';
          familyInline.textContent = 'Saved iep-prep-' + lang.value + '.html.';
        } catch (_) {
          status.textContent = 'Check browser download permissions and try again.';
          familyInline.textContent = 'Could not save family sheet.';
        } finally {
          if (link) link.remove();
          if (url) win.setTimeout(function () { try { win.URL.revokeObjectURL(url); } catch (_) {} }, 20000);
        }
      });
      var familyInline = el('span', tools, null, 'inline-action-status');
      familyInline.setAttribute('aria-live', 'polite');
      familyInline.setAttribute('aria-atomic', 'true');
      if (typeof family.preview === 'function') {
        familyPreview = el('div', panel, null, 'af-iep-family-note');
        var renderFamilyPreview = function () {
          familyPreview.textContent = '';
          var code = lang.value || 'en';
          if (code === 'en') {
            familyPreview.hidden = true;
            return;
          }
          var info = family.preview(code);
          var dirVal = info && info.dir ? info.dir : dirOfLang(code);
          familyPreview.hidden = false;
          familyPreview.setAttribute('lang', info.code || code);
          familyPreview.setAttribute('dir', dirVal);
          var h = el('p', familyPreview, info.title, 'af-iep-family-title');
          h.setAttribute('lang', info.code || code);
          h.setAttribute('dir', dirVal);
          var introP = el('p', familyPreview, info.intro, 'hint');
          introP.setAttribute('lang', info.code || code);
          introP.setAttribute('dir', dirVal);
          if (info.ask) {
            var askP = el('p', familyPreview, info.ask, 'hint');
            askP.setAttribute('lang', info.code || code);
            askP.setAttribute('dir', dirVal);
          }
        };
        lang.addEventListener('change', renderFamilyPreview);
        renderFamilyPreview();
      }
    }
    if (options && Array.isArray(options.glossary) && options.glossary.length) {
      var glossSec = el('div', panel, null, 'af-iep-glossary');
      el('p', glossSec, 'Bilingual glossary terms', 'hint');
      var glossUl = el('ul', glossSec, null, 'af-iep-glossary-list');
      options.glossary.forEach(function (entry) {
        if (!entry || typeof entry !== 'object') return;
        var word = String(entry.word || entry.term || '').trim();
        var tr = String(entry.translation || entry.text || '').trim();
        var trLang = String(entry.lang || 'es').trim().toLowerCase();
        if (!word && !tr) return;
        var li = el('li', glossUl);
        if (word) {
          var enSpan = el('span', li, word, 'af-iep-gloss-en');
          enSpan.setAttribute('lang', 'en');
          enSpan.setAttribute('dir', 'ltr');
        }
        if (word && tr) li.appendChild(doc.createTextNode(' — '));
        if (tr) {
          var trSpan = el('span', li, tr, 'af-iep-gloss-tr');
          trSpan.setAttribute('lang', trLang);
          trSpan.setAttribute('dir', dirOfLang(trLang));
        }
      });
    }
    if (options && Array.isArray(options.passages) && options.passages.length) {
      var passSec = el('div', panel, null, 'af-iep-passages');
      options.passages.forEach(function (psg) {
        if (!psg || typeof psg !== 'object' || !psg.text) return;
        var pLang = String(psg.lang || 'en').trim().toLowerCase();
        var pNode = el('p', passSec, String(psg.text), 'af-iep-passage');
        pNode.setAttribute('lang', pLang);
        pNode.setAttribute('dir', dirOfLang(pLang));
      });
    }
    var preview = el('details', panel);
    el('summary', preview, 'Review the evidence or add an observed support comparison');
    var output = input(preview, 'textarea', 'PLAAFP draft');
    output.rows = 12; output.readOnly = true; output.value = report.text();
    var ordNum = Number.isInteger(options && options.ordinal) && options.ordinal > 0 && options.ordinal < 100000 ? options.ordinal : 1;
    var saveDraftRow = el('div', preview, null, 'af-iep-draft-actions');
    var saveDraftInline = el('span', saveDraftRow, null, 'inline-action-status');
    saveDraftInline.setAttribute('aria-live', 'polite');
    saveDraftInline.setAttribute('aria-atomic', 'true');
    var saveDraft = button(saveDraftRow, 'Save PLAAFP draft (.txt)', function () {
      if (!update()) return;
      var url, link;
      try {
        url = win.URL.createObjectURL(new win.Blob([output.value + '\n'], { type: 'text/plain;charset=utf-8' }));
        link = el('a', doc.body); link.href = url; link.download = 'plaafp-draft-learner-' + String(ordNum).padStart(3, '0') + '.txt'; link.click();
        status.textContent = 'PLAAFP draft saved. Verify the evidence before sharing.';
        saveDraftInline.textContent = 'Saved PLAAFP draft (.txt).';
      } catch (_) {
        status.textContent = 'Check browser download permissions and try again.';
        saveDraftInline.textContent = 'Could not save PLAAFP draft.';
      }
      finally {
        if (link) link.remove();
        if (url) win.setTimeout(function () { try { win.URL.revokeObjectURL(url); } catch (_) {} }, 20000);
      }
    });
    saveDraftRow.appendChild(saveDraftInline);
    var trial = el('fieldset', preview);
    el('legend', trial, 'Optional classroom comparison');
    el('p', trial, 'Use existing records of comparable tasks with the same number of items. Keep required supports in place. These counts stay in this view.', 'hint');
    var countsBox = el('div', trial, null, 'af-iep-counts');
    var type = select(countsBox, 'Support', TRIALS.map(function (label, i) { return { code: String(i), name: label }; }));
    var total = countInput('Items in each check', '1'), before = countInput('Correct without', '0'), after = countInput('Correct with', '0');
    var include = input(trial, 'input', 'I verified these comparable tasks. Include this observation');
    include.type = 'checkbox';
    status = el('p', panel, null, 'hint'); status.setAttribute('role', 'status');

    function setInvalid(bad) {
      [total, before, after].forEach(function (n) {
        if (bad) n.setAttribute('aria-invalid', 'true');
        else n.removeAttribute('aria-invalid');
      });
    }
    function update() {
      try {
        output.value = report.text({ index: Number(type.value), before: before.valueAsNumber, after: after.valueAsNumber,
          total: total.valueAsNumber, confirmed: include.checked });
        copy.disabled = saveDraft.disabled = false;
        setInvalid(false);
        status.textContent = '';
        return true;
      } catch (error) {
        copy.disabled = saveDraft.disabled = true;
        setInvalid(true);
        output.value = ''; status.textContent = error.message; return false;
      }
    }
    trial.addEventListener('input', update);
    trial.addEventListener('change', update);
    function copyText() {
      if (!update()) return;
      function selectText() {
        preview.open = true; output.focus(); output.select();
        status.textContent = 'Use Copy on the selected draft. The text stays on this device.';
        copyInline.textContent = 'Selected draft — press Copy.';
      }
      function copied() {
        status.textContent = 'PLAAFP draft copied. Verify the evidence before sharing.';
        copyInline.textContent = 'Copied PLAAFP draft.';
      }
      try {
        if (win.navigator.clipboard && win.navigator.clipboard.writeText) {
          Promise.resolve(win.navigator.clipboard.writeText(output.value)).then(copied, selectText);
        } else selectText();
      } catch (_) { selectText(); }
    }
  }

  var api = { summary: summary, mount: mount, standardOf: standardOf, standards: STANDARDS };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.AlloPlaafp = api;
})(typeof window !== 'undefined' ? window : globalThis);
