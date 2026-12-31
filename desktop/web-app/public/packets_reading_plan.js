// Weekly reading plans and code-only returns. Pure data helpers, no storage, network or roster sync.
(function (root, factory) {
  'use strict';
  var node = typeof module !== 'undefined' && module.exports && typeof require === 'function';
  var api = factory(node ? require('./packets_reading_lessons.js') : root.AlloReadingLessons, root);
  if (node) module.exports = api;
  if (root) root.AlloReadingPlan = api;
})(typeof window !== 'undefined' ? window : globalThis, function (content, root) {
  'use strict';
  var VERSION = 'packets-reading-plan/3';
  var RETURN = 'packets-reading-return/2';
  var RULE = 'teacher-observation/2';
  var PHASES = ['entry', 'apply', 'later', 'spare'];
  var TARGETS = ['word', 'spell', 'sentence', 'meaning'];
  var LABELS = { word: 'Reading words', spell: 'Spelling', sentence: 'Sentence relationship', meaning: 'Evidence and meaning' };
  var MODES = { typed: 'Keyboard', oral: 'Spoken or signed', point: 'Pointing or AAC', paper: 'Paper', scribe: 'Transcribed by an adult' };
  var ACCESS = { own: 'I read the passage', heard: 'I listened to the passage', together: 'We read it together' };
  var HELP = { none: 'I did this on my own', directions: 'Help with directions only', clue: 'A clue', model: 'A worked example', skip: 'Not tried' };
  var SCORES = { unseen: 'Not observed', independent: 'Independent', supported: 'Supported', developing: 'Still learning' };
  var REASONS = { sample: 'New reading sample', work: 'Recent classwork', review: 'Needs another example', access: 'Access support', challenge: 'Ready for a challenge', starting: 'Starting sample needed' };
  var ERRORS = {
    word: { onset: 'Confused initial sounds', vowel: 'Changed a vowel', part: 'Omitted a word part', join: 'Could not blend the parts', nonword: 'Invented word was difficult' },
    spell: { sound: 'Missed a sound', ending: 'Changed an ending', base: 'Changed the base', pattern: 'Spelling pattern' },
    sentence: { fragment: 'Incomplete clause', reversed: 'Cause and result reversed', contrast: 'Missed the contrast', boundary: 'Punctuation between clauses' },
    meaning: { locate: 'Could not locate detail', evidence: 'No supporting detail', inference: 'Link between clues missing', scope: 'Claim exceeds evidence' }
  };
  var own = function (o, k) { return !!o && typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k); };
  function need(ok, message) { if (!ok) throw new Error(message); }
  function code(value) {
    var t = String(value || '').trim().toUpperCase();
    need(/^[A-Z0-9][A-Z0-9_-]{0,19}$/.test(t), 'Use a code of 1–20 letters, numbers, dashes or underscores. Start with a letter or number.');
    return t;
  }
  function date(value) {
    var d = typeof value === 'string' && /^\d{4}-\d\d-\d\d$/.test(value) ? new Date(value + 'T12:00:00Z') : null;
    need(d && isFinite(d.getTime()) && d.toISOString().slice(0, 10) === value, 'Use a valid calendar date.');
    return value;
  }
  function today() {
    var d = new Date();
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  }
  function plusDays(day, count) {
    var d = new Date(date(day) + 'T12:00:00Z');
    d.setUTCDate(d.getUTCDate() + count);
    return d.toISOString().slice(0, 10);
  }
  function token(prefix) {
    return prefix + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
  }
  function roster(raw) {
    var rows = (Array.isArray(raw) ? raw : String(raw || '').split(/[\s,]+/)).filter(Boolean).map(code);
    need(rows.length > 0 && rows.length <= 60, 'Enter 1–60 learner codes for this group.');
    need(new Set(rows).size === rows.length, 'Each code must appear just once in this group.');
    return rows;
  }
  function values(keys, src, convert) {
    var result = {};
    keys.forEach(function (k) { result[k] = convert(src && src[k], k); });
    return result;
  }
  function emptyStudy() {
    return { kind: VERSION, plans: [], active: '', issues: [], ops: { rehearsals: 0, withoutCoaching: 0, accessTest: false, unresolved: 0, admin: [null, null, null, null] } };
  }
  function makePlan(opts, id) {
    var input = opts || {};
    var start = date(input.start), due = date(input.due);
    need(due > start, 'Schedule the delayed check on a later day.');
    need(['ms', 'hs'].includes(input.band), 'Choose a practice library.');
    need(Number.isInteger(input.week) && input.week >= 1 && input.week <= 12, 'Choose week 1 through 12.');
    need(Number.isInteger(input.set) && input.set >= 1 && input.set <= 4, 'Choose one of the four lesson sets.');
    need(own(content.languages, input.language), 'Choose a language for the directions.');
    var levels = values(content.strands, input.levels, function (v, k) {
      need(own(content.skillNames[k], v), 'Choose all three skill levels.');
      return v;
    });
    var reasons = values(content.strands, input.reasons, function (v) {
      need(own(REASONS, v), 'Choose the reason for each start.');
      return v;
    });
    need(!id || (typeof id === 'string' && /^group-[a-z0-9-]{5,45}$/.test(id)), 'Unrecognized group identifier.');
    return { id: id || token('group'), version: content.VERSION, group: code(input.group), codes: roster(input.codes),
      language: input.language, levels: levels, reasons: reasons, band: input.band, week: input.week, set: input.set,
      start: start, due: due, attempts: [], absences: [], spares: [], lessons: [] };
  }
  function addGroup(study, opts) {
    var plan = makePlan(opts);
    need(study.plans.length < 100, 'Save this teacher file before starting another term.');
    need(!study.plans.some(function (p) { return p.group === plan.group && p.start === plan.start; }),
      'That group already has a plan for this date. Give the revised plan a new group code.');
    study.plans.push(plan);
    study.active = plan.id;
    return plan;
  }
  function phaseId(plan, phase) {
    need(PHASES.includes(phase), 'Choose a sample for this group.');
    return plan.id + '-' + phase;
  }
  function task(plan, phase) {
    return { kind: RETURN, version: plan.version, rule: RULE, assignment: phaseId(plan, phase), phase: phase,
      group: plan.group, due: phase === 'later' || phase === 'spare' ? plan.due : plan.start, body: content.lesson(plan, phase).learner };
  }
  function emptyAttempt(task, reader, route) {
    return { kind: RETURN, version: task.version, rule: RULE, assignment: task.assignment, phase: task.phase,
      code: code(reader), attempt: token('try'), date: today(), route: route || 'paper', state: 'complete',
      access: 'own', answers: values(TARGETS, null, function () { return { mode: 'paper', help: 'skip', response: '' }; }) };
  }
  // Keep the earliest exposure and reported help for this one attempt, even
  // if a later save was completed on a different day or on a different device.
  function retainHistory(data, original) {
    var prior = original.history || {};
    var first = date(original.firstDate == null ? original.date : original.firstDate);
    need(first <= data.date, 'First work cannot be later than the return date.');
    if (!data.firstDate || first < data.firstDate) data.firstDate = first;
    var seen = data.history || (data.history = {});
    var saved = original.firstSaved || {};
    need(typeof saved === 'object' && !Array.isArray(saved), 'Check the earlier draft in this file.');
    var drafts = data.firstSaved || {};
    data.firstSaved = {};
    TARGETS.forEach(function (k) {
      var earlier = own(saved, k) ? saved[k] : original.answers[k].response;
      need(typeof earlier === 'string' && earlier.length <= 1200, 'An earlier draft is invalid or too long.');
      earlier = earlier.trim() || drafts[k] || '';
      if (earlier && earlier !== data.answers[k].response) data.firstSaved[k] = earlier;
      var help = [seen[k], original.answers[k].help, prior[k]];
      if (help.includes('model')) seen[k] = 'model';
      else if (help.includes('clue')) seen[k] = 'clue';
    });
    if ([seen.access, original.access, prior.access].includes('heard')) seen.access = 'heard';
    else if ([seen.access, original.access, prior.access].includes('together')) seen.access = 'together';
    // Use a fixed property order for duplicate and backup comparisons.
    data.history = {};
    TARGETS.concat('access').forEach(function (k) { if (seen[k]) data.history[k] = seen[k]; });
  }
  function cleanAttempt(data, plan) {
    need(data && data.kind === RETURN && data.version === plan.version && data.rule === RULE, 'Unrecognized return version. Keep the original file for review.');
    need(phaseId(plan, data.phase) === data.assignment, 'The return belongs to another assignment.');
    var reader = code(data.code);
    need(plan.codes.includes(reader), 'This code is not on the group list. Confirm the code and assignment with the teacher.');
    need(typeof data.attempt === 'string' && /^try-[a-z0-9-]{5,50}$/.test(data.attempt), 'A valid attempt identifier is required.');
    need(['file', 'paper', 'teacher'].includes(data.route) && ['partial', 'complete'].includes(data.state) && own(ACCESS, data.access), 'The file is missing the route or response mode.');
    var result = { kind: RETURN, version: plan.version, rule: RULE, assignment: data.assignment, phase: data.phase,
      code: reader, attempt: data.attempt, date: date(data.date), route: data.route, state: data.state, access: data.access };
    result.answers = values(TARGETS, data.answers, function (a) {
      need(a && own(MODES, a.mode) && own(HELP, a.help) && typeof a.response === 'string' && a.response.length <= 1200, 'A response is invalid or too long.');
      need(a.help === 'skip' || a.response.trim() || data.state === 'partial' || a.mode !== 'typed', 'A typed answer is blank. Choose Not tried if this task was skipped.');
      return { mode: a.mode, help: a.help, response: a.response.trim() };
    });
    retainHistory(result, data);
    need(data.state === 'partial' || TARGETS.some(function (k) { return result.answers[k].help !== 'skip'; }), 'No observations yet. Save a partial file to continue.');
    return result;
  }
  function recordFor(p, reader, phase) {
    return p.attempts.find(function (row) { return row.data.code === reader && row.data.phase === phase; });
  }
  function isDelayed(phase) { return phase === 'later' || phase === 'spare'; }
  function register(study, raw, received) {
    var plan = raw && study.plans.find(function (p) { return PHASES.some(function (phase) { return phaseId(p, phase) === raw.assignment; }); });
    need(plan, 'No matching assignment. Open the teacher file that created this sample.');
    var data = cleanAttempt(raw, plan), stamp = date(received || today());
    need(stamp <= today() && data.date <= stamp, 'The work date is in the future. Check the device clock and review the original.');
    need(data.date >= plan.start || data.state === 'partial', 'The work date comes before this assignment.');
    var prev = recordFor(plan, data.code, data.phase);
    var used = study.plans.some(function (p) {
      return p.attempts.some(function (r) { return r !== prev && r.data.attempt === data.attempt; });
    });
    need(!used, 'This attempt already belongs to a different learner or assignment.');
    if (prev) {
      if (prev.data.attempt === data.attempt && data.date >= prev.data.date) {
        if (prev.data.state === 'complete') need(TARGETS.every(function (k) {
          return !data.firstSaved[k] || data.firstSaved[k] === (prev.data.firstSaved[k] || prev.data.answers[k].response);
        }), 'The first draft differs from the completed work. Keep both files for review.');
        retainHistory(data, prev.data);
      }
      if (JSON.stringify(prev.data) === JSON.stringify(data)) return { status: 'duplicate', plan: plan, row: prev };
      need(prev.data.state === 'partial' && prev.data.attempt === data.attempt,
        'A different response is already on file for this code and task. Keep both originals and check the learner code. Use a spare for a fresh task.');
      need(data.date >= prev.data.date, 'An earlier partial file cannot replace a later one.');
      need(TARGETS.every(function (k) {
        var a = prev.data.answers[k], b = data.answers[k];
        return (!a.response || b.response) && (a.help === 'skip' || b.help !== 'skip');
      }), 'This file omits an earlier answer. Keep the more complete copy.');
    }
    var row = { data: data, received: stamp, ratings: {}, acknowledged: false };
    if (prev) plan.attempts[plan.attempts.indexOf(prev)] = row;
    else plan.attempts.push(row);
    if (data.phase === 'spare' && !plan.spares.includes(data.code)) plan.spares.push(data.code);
    plan.absences = plan.absences.filter(function (a) { return a !== data.code + '/' + data.phase; });
    return { status: prev ? 'resumed' : data.state === 'partial' ? 'partial' : 'received', plan: plan, row: row };
  }
  function setAbsent(plan, reader, phase, absent) {
    need(plan.codes.includes(reader) && PHASES.includes(phase) && !recordFor(plan, reader, phase), 'Use an expected assignment without a return.');
    var id = reader + '/' + phase;
    plan.absences = plan.absences.filter(function (key) { return key !== id; });
    if (absent) plan.absences.push(id);
  }
  function strandFor(key) { return key === 'spell' ? 'word' : key; }
  // One event per actual lesson, even when several readers attended. The
  // original response stays unchanged. Teaching never supplies a new score.
  var METHODS = { model: 'Modeled the skill', guided: 'Practiced together', prompted: 'Prompted a strategy' };
  function nextPhase(source) {
    return { entry: 'apply', apply: 'later', later: 'spare', spare: '' }[source];
  }
  function logLesson(plan, input, restoring) {
    var l = input || {}, key = l.key, source = l.source;
    need(TARGETS.includes(key) && PHASES.includes(source) && own(METHODS, l.method), 'Choose the skill, original task and teaching method.');
    need(!l.error || own(ERRORS[key], l.error), 'Choose the observed error for this skill.');
    var codes = roster(l.codes);
    var when = date(l.date), due = date(l.due);
    need(when >= plan.start && when <= today(), 'Use the actual lesson day, between the plan start and today.');
    need(due >= when && (source === 'entry' || (due > when && due >= plan.due)),
      'Use a later day for the follow-up, on or after the original check date.');
    need(Number.isInteger(l.minutes) && l.minutes > 0 && l.minutes <= 180, 'Use the actual number of minutes from 1 to 180.');
    var previous = l.id && plan.lessons.find(function (item) { return item.id === l.id; });
    if (restoring) {
      need(!previous && typeof l.id === 'string' && /^lesson-[a-z0-9-]{5,50}$/.test(l.id), 'Invalid or repeated lesson ID.');
    } else if (l.id) {
      need(previous && previous.key === key && previous.source === source, 'Open the original lesson before making a correction.');
    }
    codes.forEach(function (reader) {
      var row = recordFor(plan, reader, source);
      need(row && row.reviewed && when >= row.data.date && row.data.answers[key].help !== 'skip',
        'Select readers with a reviewed response for this skill on or before the lesson.');
      need(!plan.lessons.some(function (item) {
        return item !== previous && item.key === key && item.source === source && item.date === when && item.codes.includes(reader);
      }), 'A lesson for this task, date and reader is already recorded. Correct the minutes in the existing record.');
    });
    var event = { id: l.id || token('lesson'), key: key, source: source, codes: codes, date: when,
      minutes: l.minutes, method: l.method, error: l.error || '', due: due };
    if (previous) plan.lessons[plan.lessons.indexOf(previous)] = event;
    else plan.lessons.push(event);
    if (source === 'later') codes.forEach(function (reader) {
      if (!plan.spares.includes(reader)) plan.spares.push(reader);
    });
    return event;
  }
  function checkDay(plan, reader, phase, key) {
    var day = isDelayed(phase) ? plan.due : plan.start;
    // A later response follows the actual application, even when it was late.
    var apply = isDelayed(phase) && recordFor(plan, reader, 'apply');
    if (apply && apply.data.date >= day) day = plusDays(apply.data.date, 1);
    plan.lessons.forEach(function (item) {
      if (key && item.key !== key) return;
      var applies = nextPhase(item.source) === phase || (phase === 'spare' && item.source === 'apply');
      if (applies && item.codes.includes(reader) && item.due > day) day = item.due;
    });
    return day;
  }
  function targetName(plan, key) {
    var strand = strandFor(key), level = plan.levels[strand];
    var prefix = strand === 'word' && level === 'builder' ? ' · ' + ['re-', 'un-', 'pre-', 'mis-'][plan.set - 1] : '';
    return (key === 'spell' ? content.spellingGoals[level] : content.skillNames[strand][level]) + prefix;
  }
  function alreadySeen(study, plan, data, key) {
    var k = strandFor(key);
    return study.plans.some(function (p) {
      if (p === plan || p.set !== plan.set || (p.levels[k] !== plan.levels[k] && k !== 'meaning')) return false;
      var earlier = recordFor(p, data.code, data.phase);
      if (!earlier) return false; // The prompt was visible even when an answer was skipped.
      var priorDate = earlier.data.firstDate || earlier.data.date, firstDate = data.firstDate || data.date;
      return priorDate < firstDate || (priorDate === firstDate && study.plans.indexOf(p) < study.plans.indexOf(plan));
    });
  }
  function earlierNote(key) {
    var reason = key === 'sentence' ? 'The earlier passage modeled this sentence' :
      key === 'meaning' ? 'An earlier exercise gave a reading clue' : 'Earlier word set';
    return reason + ' · verify on a new task';
  }
  function evidence(study, p, row, key) {
    var d = row.data, a = d.answers[key], mark = row.ratings[key] || {};
    var earlier = isDelayed(d.phase) ? recordFor(p, d.code, 'apply') : null;
    var first = d.firstDate || d.date;
    var early = first < checkDay(p, d.code, d.phase, key) || (isDelayed(d.phase) && (!earlier || earlier.data.state !== 'complete' ||
      earlier.data.date >= first || earlier.data.answers[key].help === 'skip'));
    var retired = content.retiredSample(p, d.phase, key);
    var repeat = alreadySeen(study, p, d, key);
    var history = d.history || {};
    var modeled = !!history[key] || a.help === 'clue' || a.help === 'model' || mark.assisted === true;
    var heard = key === 'meaning' && (d.access !== 'own' || !!history.access);
    var missing = d.state !== 'complete' || a.help === 'skip';
    var level = missing || !own(SCORES, mark.level) ? 'unseen' : mark.level;
    if (level === 'independent' && (modeled || heard)) level = 'supported';
    return { level: level, fresh: !repeat && !retired, retired: retired, early: early, listened: heard, error: mark.error || '',
      independent: level === 'independent' && !repeat && !retired && !early,
      note: missing ? 'Not observed' : retired ? earlierNote(key) :
        repeat ? 'Repeated material' : early ? 'No qualifying interval' :
        heard ? 'Listening or shared reading' : modeled ? 'Help with the target' : SCORES[level] };
  }
  function rate(study, plan, row, ratings) {
    need(row && plan.attempts.includes(row) && row.data.state === 'complete', 'Finish the sample before recording a teacher observation.');
    row.ratings = values(TARGETS, ratings, function (r, k) {
      need(r && own(SCORES, r.level) && (!r.error || own(ERRORS[k], r.error)), 'Choose a rating and a matching error for each skill.');
      var history = row.data.history || {};
      var helped = r.assisted === true || !!history[k] || ['clue', 'model'].includes(row.data.answers[k].help) ||
        (k === 'meaning' && (row.data.access !== 'own' || !!history.access));
      var level = row.data.answers[k].help === 'skip' ? 'unseen' : helped && r.level === 'independent' ? 'supported' : r.level;
      return { level: level, assisted: helped, error: level === 'independent' ? '' : r.error || '' };
    });
    row.reviewed = today();
    return row;
  }

  function expected(plan, phase) { return phase === 'spare' ? plan.spares : plan.codes; }
  function ledger(plan, phase, day) {
    var asOf = date(day || today());
    return expected(plan, phase).map(function (reader) {
      var row = recordFor(plan, reader, phase);
      var due = checkDay(plan, reader, phase);
      var status = row ? row.data.state === 'partial' ? 'Partial' : row.acknowledged ? 'Confirmed' : 'Received' :
        plan.absences.includes(reader + '/' + phase) ? 'Absent' : due <= asOf ? 'Missing' : 'Scheduled';
      return { code: reader, status: status, row: row, due: due, phase: phase };
    });
  }
  function nextGroups(study, day) {
    var groups = {}, asOf = date(day || today());
    study.plans.forEach(function (plan) {
      plan.codes.forEach(function (reader) {
        var applied = recordFor(plan, reader, 'apply');
        var entry = recordFor(plan, reader, 'entry');
        var later = recordFor(plan, reader, 'later'), spare = recordFor(plan, reader, 'spare');
        TARGETS.forEach(function (key) {
          var strand = strandFor(key), level = plan.levels[strand];
          var row = spare || later || applied || entry;
          var ev = row && evidence(study, plan, row, key);
          var delayed = row && isDelayed(row.data.phase);
          var absent = !applied && plan.absences.includes(reader + '/apply');
          var action = absent ? 'Offer the missed task' :
            !row ? 'Collect a starting sample' :
            row.data.state === 'partial' ? 'Recover unfinished work' :
            !row.reviewed ? 'Review first response' :
            ev.early || !ev.fresh ? 'Use a different sample' :
            ev.level === 'unseen' ? 'Observe this skill' :
            ev.level !== 'independent' ? 'Teach in a small group' :
            row === entry ? 'Try the independent task' :
            !delayed ? (plan.due <= asOf ? 'Check again now' : 'Check again later') : '';
          if (!action) return;
          // Keep each follow-up due. A newer independent response for the same
          // skill can retire an older teaching suggestion, never a missing return.
          if (action === 'Teach in a small group' && study.plans.some(function (p) {
            if (p === plan || p.levels[strand] !== level) return false;
            // Each Builder set teaches a different prefix. Success with un-
            // cannot retire a pending lesson about re-, pre- or mis-.
            if (strand === 'word' && level === 'builder' && plan.set !== p.set) return false;
            return p.attempts.some(function (other) {
              return other.data.code === reader && other.data.date > row.data.date &&
                other.data.phase !== 'entry' && evidence(study, p, other, key).independent;
            });
          })) {
            if (delayed) return;
            action = plan.due <= asOf ? 'Check again now' : 'Check again later';
          }
          var source = absent ? 'apply' : row ? row.data.phase : 'entry';
          var targetPhase = action === 'Try the independent task' || absent ? 'apply' :
            action === 'Check again now' || action === 'Check again later' ? 'later' : source;
          var taught = plan.lessons.filter(function (l) {
            return l.key === key && l.source === source && l.codes.includes(reader);
          }).sort(function (a, b) { return b.date.localeCompare(a.date); })[0];
          var freshPlan = false;
          if (action === 'Teach in a small group' && taught) {
            targetPhase = nextPhase(source);
            freshPlan = !targetPhase;
            action = 'Follow up after teaching';
          } else if (action === 'Use a different sample' || (action === 'Observe this skill' && row.data.answers[key].help === 'skip')) {
            // Never send a teacher back to a spent spare, or use a delayed
            // sample to replace an application that has not happened yet.
            if (!applied) {
              targetPhase = 'apply';
              action = 'Try the independent task';
            } else if (source === 'later' && !spare && !ev.retired && !content.retiredSample(plan, 'spare', key) &&
                applied.data.answers[key].help !== 'skip') {
              targetPhase = 'spare';
            } else freshPlan = true;
          }
          if (targetPhase && content.retiredSample(plan, targetPhase, key) &&
              !['Recover unfinished work', 'Review first response', 'Teach in a small group'].includes(action)) freshPlan = true;
          if (freshPlan) action = 'Plan a new sample';
          if (!targetPhase) targetPhase = source;
          var due = freshPlan && taught ? taught.due : checkDay(plan, reader, targetPhase);
          if (action === 'Check again now' && due > asOf) action = 'Check again later';
          var error = action === 'Teach in a small group' && ev ? ev.error : '';
          var id = [plan.id, key, level, action, error, source, targetPhase, due].join('/');
          var group = groups[id] || (groups[id] = { plan: plan, strand: strand, key: key, level: level,
            label: LABELS[key], target: targetName(plan, key), action: action, error: error,
            move: error ? content.teachingMoves[key][error] : '', freshPlan: freshPlan,
            focus: error ? ERRORS[key][error] : '', due: due, phase: targetPhase, source: source, codes: [] });
          group.codes.push(reader);
        });
      });
    });
    return Object.keys(groups).map(function (id) { return groups[id]; }).sort(function (a, b) {
      return a.due.localeCompare(b.due) || a.action.localeCompare(b.action);
    });
  }
  function historyFor(study, reader) {
    var rows = [];
    study.plans.forEach(function (plan) {
      if (!plan.codes.includes(reader)) return;
      PHASES.forEach(function (phase) {
        if (!expected(plan, phase).includes(reader)) return;
        var slot = ledger(plan, phase).find(function (s) { return s.code === reader; });
        var row = slot.row;
        var marks = {};
        if (row) TARGETS.forEach(function (key) {
          var observed = evidence(study, plan, row, key), a = row.data.answers[key];
          var history = row.data.history || {};
          var help = history[key] || a.help;
          var note = row.data.state === 'partial' ? 'Unfinished' : !row.reviewed ? 'Awaiting review' :
            observed.level === 'unseen' ? 'Not observed' : observed.independent ? 'Independent' :
            observed.level === 'independent' ? 'Practice only' : SCORES[observed.level];
          var details = [note, MODES[a.mode], (row.data.route === 'file' ? 'Learner report · ' : '') + HELP[help]];
          if (key === 'meaning') details.push(ACCESS[history.access || row.data.access]);
          if (row.ratings[key] && row.ratings[key].assisted && !observed.listened && !['clue', 'model'].includes(help)) details.push('Adult help');
          if (observed.early) details.push('No qualifying interval');
          if (observed.retired) details.push(earlierNote(key));
          else if (!observed.fresh) details.push('Repeated material');
          if (observed.error) details.push(ERRORS[key][observed.error]);
          marks[key] = { summary: details.join(' · '), target: targetName(plan, key), independent: observed.independent };
        });
        rows.push({ date: row ? row.data.date : slot.due, phase: phase, status: slot.status, marks: marks,
          group: plan.group, planId: plan.id, set: plan.set, route: row ? row.data.route : '', reviewed: row ? row.reviewed || '' : '' });
      });
      plan.lessons.forEach(function (event) {
        if (!event.codes.includes(reader)) return;
        rows.push({ date: event.date, group: plan.group, planId: plan.id, lessonId: event.id,
          target: targetName(plan, event.key), key: event.key, method: METHODS[event.method], minutes: event.minutes,
          focus: ERRORS[event.key][event.error] || '', due: event.due });
      });
    });
    return rows.sort(function (a, b) { return a.date.localeCompare(b.date); });
  }
  function opsSummary(study, day) {
    var asOf = date(day || today());
    var out = { lessons: 0, teachingMinutes: 0, attendances: 0, expected: 0, received: 0, due: 0, checked: 0, absent: 0,
      partial: 0, missing: 0, acknowledged: 0, pendingReview: 0, attempted: 0, independent: 0 };
    // Count actual instruction or a reviewed start/application on the day it
    // happened. Paperwork, elapsed time and delayed checks alone cannot add a week.
    var days = new Set();
    study.plans.forEach(function (plan) {
      if (plan.start > asOf) return;
      plan.lessons.forEach(function (lesson) {
        if (lesson.date > asOf) return;
        days.add(lesson.date);
        out.lessons++;
        out.teachingMinutes += lesson.minutes;
        out.attendances += lesson.codes.length;
      });
      plan.attempts.forEach(function (row) {
        if (isDelayed(row.data.phase) || row.data.state !== 'complete' || row.received > asOf ||
            !row.reviewed || row.reviewed > asOf) return;
        if (TARGETS.some(function (k) { return row.ratings[k] && row.ratings[k].level !== 'unseen'; })) days.add(row.data.date);
      });
      ledger(plan, 'apply', asOf).forEach(function (slot) {
        out.expected++;
        if (slot.status === 'Absent') out.absent++;
        else if (!slot.row || slot.row.received > asOf) out.missing++;
        else if (slot.row.data.state === 'partial') out.partial++;
        if (slot.row && slot.row.data.state === 'complete' && slot.row.received <= asOf) {
          out.received++;
          if (slot.row.acknowledged) out.acknowledged++;
          if (!slot.row.reviewed || slot.row.reviewed > asOf) out.pendingReview++;
          else TARGETS.forEach(function (k) {
            var ev = evidence(study, plan, slot.row, k);
            if (ev.level !== 'unseen') out.attempted++;
            if (ev.independent) out.independent++;
          });
        }
        if (plan.due <= asOf) {
          out.due++;
          // A reviewed delayed observation may show an error. Completion and success differ.
          var done = ['later', 'spare'].some(function (phase) {
            var row = recordFor(plan, slot.code, phase);
            return row && row.reviewed && row.reviewed <= asOf && row.received <= asOf && TARGETS.every(function (k) {
              var ev = evidence(study, plan, row, k);
              return ev.fresh && !ev.early && ev.level !== 'unseen';
            });
          });
          if (done) out.checked++;
        }
      });
    });
    out.returnRate = out.expected ? out.received / out.expected : null;
    out.reviewRate = out.due ? out.checked / out.due : null;
    var s = study.ops;
    out.rehearsed = s.rehearsals >= 5 && s.withoutCoaching / s.rehearsals >= 0.8 && s.accessTest && !s.unresolved;
    var dates = Array.from(days).sort();
    var weeks = new Set();
    dates.forEach(function (day) {
      weeks.add(Math.floor((Date.parse(day) - Date.parse(dates[0])) / 604800000));
    });
    out.activeWeeks = weeks.size;
    out.fourWeeks = dates.length > 0 && plusDays(dates[0], 27) <= asOf;
    out.readyForDiscussion = out.rehearsed && out.fourWeeks && out.activeWeeks >= 4 && out.returnRate >= 0.9 && out.reviewRate >= 0.8 &&
      out.pendingReview === 0 && out.acknowledged === out.received &&
      s.admin.every(function (n) { return n !== null; }) && s.admin[3] <= 10;
    return out;
  }
  function updateOps(study, input) {
    function number(n) {
      need(Number.isInteger(n) && n >= 0 && n <= 10080, 'Enter a whole number from zero through 10,080.');
      return n;
    }
    need(input && Array.isArray(input.admin) && input.admin.length === 4, 'Record four weeks of administrative time.');
    var ops = { rehearsals: number(input.rehearsals), withoutCoaching: number(input.withoutCoaching),
      accessTest: input.accessTest === true, unresolved: number(input.unresolved),
      admin: input.admin.map(function (n) { return n == null ? null : number(n); }) };
    need(ops.withoutCoaching <= ops.rehearsals, 'The number finishing without coaching cannot exceed the number who tried.');
    study.ops = ops;
  }
  function restore(raw) {
    need(raw && (raw.kind === VERSION || raw.kind === 'packets-reading-plan/2') && Array.isArray(raw.plans) && raw.plans.length <= 100, 'Open a teacher reading plan saved with this version.');
    var study = emptyStudy();
    updateOps(study, raw.ops);
    raw.plans.forEach(function (saved) {
      need(saved && [content.VERSION, content.PREVIOUS, content.PRIOR].includes(saved.version) && typeof saved.id === 'string' && saved.id && !study.plans.some(function (p) { return p.id === saved.id; }),
        'The plan version or group ID cannot be restored. Keep the prior file.');
      var plan = makePlan(saved, saved.id);
      plan.version = saved.version;
      study.plans.push(plan);
      need(Array.isArray(saved.attempts) && saved.attempts.length <= 240 && Array.isArray(saved.spares) && Array.isArray(saved.absences), 'The return list is damaged.');
      plan.spares = saved.spares.filter(function (s, i, a) { return plan.codes.includes(s) && a.indexOf(s) === i; });
      saved.attempts.forEach(function (savedRow) {
        need(savedRow && savedRow.data && savedRow.data.assignment === phaseId(plan, savedRow.data.phase), 'Mismatched assignment.');
        var rec = register(study, savedRow.data, savedRow.received);
        need(rec.status === 'received' || rec.status === 'partial', 'This backup has more than one copy of the same attempt.');
        if (savedRow.reviewed) {
          rate(study, plan, rec.row, savedRow.ratings);
          rec.row.reviewed = date(savedRow.reviewed);
          need(rec.row.reviewed >= rec.row.received && rec.row.reviewed <= today(), 'Check the observation date in this file.');
        }
        rec.row.acknowledged = savedRow.acknowledged === true && rec.row.data.state === 'complete';
      });
      var events = raw.kind === 'packets-reading-plan/2' && saved.lessons === undefined ? [] : saved.lessons;
      need(Array.isArray(events), 'This file is missing its record of lessons.');
      events.forEach(function (item) { logLesson(plan, item, true); });
      saved.absences.slice(0, 240).forEach(function (key) {
        var pair = String(key).split('/');
        setAbsent(plan, pair[0], pair[1], true);
      });
    });
    if (study.plans.length) {
      need(study.plans.some(function (p) { return p.id === raw.active; }), 'This file is missing its active group.');
      study.active = raw.active;
    }
    return study;
  }

  // Pull one real stage per strand from the selected week's catalog. The independent
  // check is deliberately not a playlist stage. It never contains an answer key.
  function unitConfig(plan, supplied) {
    var catalog = supplied || root.AlloPacketStarterPacks;
    need(catalog, 'Open the complete teacher page for catalog practice.');
    var units = plan.band === 'ms' ? catalog.MS_READING_UNITS : catalog.HS_READING_UNITS;
    var stages = [], sources = [];
    content.strands.forEach(function (key, i) {
      var level = plan.levels[key];
      if (level === 'sound') return; // Use the separate sound lesson and the guided pathway.
      var track = { bridge: 1, builder: 2, advanced: 3 }[level];
      var unit = units.find(function (u) { return u.id === 'oer_' + plan.band + '_t' + track + '_w' + plan.week; });
      var stage = unit && unit.buildConfig.stages.find(function (st) { return st.activity.indexOf(['morph_', 'gram_', 'comp_'][i]) === 0; });
      need(stage, 'The selected week is missing one of its stages.');
      stages.push(Object.assign({}, stage));
      sources.push(unit.id);
    });
    return { title: 'Reading practice ' + plan.group + ' · Week ' + plan.week, adaptiveScaffold: true,
      homeLanguages: plan.language === 'en' ? [] : [plan.language], stages: stages, sources: sources };
  }
  function practicePacket(plan, deps) {
    var libs = deps || {};
    var playlist = libs.playlist || root.AlloPacketPlaylist;
    need(playlist, 'The practice builder is unavailable. Print the reading sample instead.');
    return playlist.buildPlaylistPacket(Object.assign(unitConfig(plan, libs.catalog), { builders: libs.builders }));
  }

  // Everything below must work in an air-gapped, saved HTML file. The student
  // runtime has no access to the teacher plan, roster, examples or answer keys.
  function learnerRuntime() {
    'use strict';
    var $ = function (id) { return document.getElementById(id); };
    var info = JSON.parse($('task').textContent);
    var keys = ['word', 'spell', 'sentence', 'meaning'];
    function localDate() {
      var d = new Date();
      return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    }
    var attempt = '', saved = true, lastCode = '', firstDate = localDate(), pastHelp = {}, firstSaved = {}, loadNumber = 0;
    function remember(row) {
      var old = row.history || {};
      keys.forEach(function (k) {
        var original = row.firstSaved && row.firstSaved[k] || row.answers[k].response;
        if (!firstSaved[k] && original.trim()) firstSaved[k] = original.trim();
        var hints = [pastHelp[k], old[k], row.answers[k].help];
        if (hints.includes('model')) pastHelp[k] = 'model';
        else if (hints.includes('clue')) pastHelp[k] = 'clue';
      });
      if ([pastHelp.access, old.access, row.access].includes('heard')) pastHelp.access = 'heard';
      else if ([pastHelp.access, old.access, row.access].includes('together')) pastHelp.access = 'together';
    }
    function message(s) { $('notice').textContent = s; $('notice').focus(); }
    // The offline opener does not allow native dialogs. Keep a pending
    // replacement tied to this file selection and this learner's edits.
    var pendingChoice = null;
    function resolveChoice(yes) {
      if (!pendingChoice) return;
      var choice = pendingChoice;
      pendingChoice = null;
      $('replace-choice').hidden = true;
      if (!yes) choice.from.focus();
      choice.resolve(yes);
    }
    function ask(from, question, action) {
      resolveChoice(false);
      $('replace-question').textContent = question;
      $('replace-yes').textContent = action;
      $('replace-choice').hidden = false;
      $('replace-no').focus();
      return new Promise(function (resolve) { pendingChoice = { from: from, resolve: resolve }; });
    }
    $('replace-no').onclick = function () { resolveChoice(false); };
    $('replace-yes').onclick = function () { resolveChoice(true); };
    $('replace-choice').onkeydown = function (e) { if (e.key === 'Escape') { e.preventDefault(); resolveChoice(false); } };
    function reset() {
      resolveChoice(false);
      document.querySelectorAll('textarea,input').forEach(function (n) { n.value = ''; });
      document.querySelectorAll('select').forEach(function (n) { n.selectedIndex = 0; });
      $('code').readOnly = false;
      $('notice').textContent = '';
      attempt = ''; lastCode = ''; saved = true;
      loadNumber++; firstDate = localDate(); pastHelp = {}; firstSaved = {};
      if (window.speechSynthesis) window.speechSynthesis.cancel();
    }
    function changed() { loadNumber++; resolveChoice(false); saved = false; $('notice').textContent = ''; }
    document.addEventListener('input', changed);
    document.addEventListener('change', function (e) { if (e.target.tagName === 'SELECT') changed(); });
    function val(s) { return $(s).value; }
    function save(partial) {
      resolveChoice(false);
      var code = val('code').trim().toUpperCase();
      if (!/^[A-Z0-9][A-Z0-9_-]{0,19}$/.test(code) || (lastCode && lastCode !== code)) {
        message('Use your own class code. Ask your teacher if you are unsure.'); $('code').focus(); return;
      }
      var answers = {}, any = false;
      for (var i = 0; i < keys.length; i++) {
        var k = keys[i], mode = val(k + '-mode'), help = val(k + '-help'), response = val(k + '-response').trim();
        if (!partial && (!help || (!mode && help !== 'skip') || (mode === 'typed' && !response && help !== 'skip'))) {
          message('Choose your response method and help for each task. Choose Not tried if you skipped a task.');
          $(k + (!help ? '-help' : !mode ? '-mode' : '-response')).focus(); return;
        }
        if (help && help !== 'skip') any = true;
        answers[k] = { response: response, help: help || 'skip', mode: mode || 'typed' };
      }
      if (!partial && (!any || !val('access'))) {
        message(!any ? 'Use Save unfinished work if you have not tried a task.' : 'Tell us who read the passage.');
        if (any) $('access').focus();
        return;
      }
      if (!attempt) attempt = 'try-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
      lastCode = code; $('code').readOnly = true;
      loadNumber++;
      var row = { kind: info.kind, version: info.version, rule: info.rule, assignment: info.assignment, phase: info.phase,
        code: code, attempt: attempt, date: localDate(), firstDate: firstDate,
        route: 'file', state: partial ? 'partial' : 'complete', access: val('access') || 'own', answers: answers };
      remember(row); row.history = pastHelp;
      row.firstSaved = {};
      keys.forEach(function (k) {
        if (firstSaved[k] && firstSaved[k] !== answers[k].response) row.firstSaved[k] = firstSaved[k];
      });
      if (partial) {
        row.openFields = {};
        document.querySelectorAll('select').forEach(function (n) { if (!n.value) row.openFields[n.id] = true; });
      }
      try {
        var a = document.createElement('a');
        var url = URL.createObjectURL(new Blob([JSON.stringify(row)], { type: 'application/json' }));
        a.href = url; a.download = [info.group, code, info.phase, row.state, attempt.slice(-6)].join('-') + '.json';
        document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(url); }, 2500);
        saved = true;
        message(partial ? 'Check Downloads for your unfinished file. Keep it so you can continue here.' :
          'Check Downloads. Give your file to the teacher and ask them to confirm your code. Saving does not send it.');
      } catch (_) { message('Could not create a file. Keep this window open and ask the teacher to record your work.'); }
    }
    $('partial').onclick = function () { save(true); };
    $('finish').onclick = function () { save(false); };
    $('print').onclick = function () { window.print(); };
    $('clear').onclick = async function () {
      var token = ++loadNumber;
      if (!await ask(this, 'Clear this screen for the next reader? Check your file first. Unsaved answers will be lost.', 'Clear my answers') || token !== loadNumber) return;
      reset(); $('code').focus();
    };
    $('resume').onchange = async function () {
      resolveChoice(false);
      var f = this.files && this.files[0], token = ++loadNumber; this.value = '';
      if (!f) return;
      try {
        if (f.size > 90000) throw Error();
        var text = await f.text();
        if (token !== loadNumber) return;
        var row = JSON.parse(text);
        var code = val('code').trim().toUpperCase();
        if (!code || row.kind !== info.kind || row.version !== info.version || row.rule !== info.rule ||
            row.state !== 'partial' || row.assignment !== info.assignment || row.phase !== info.phase ||
            row.code !== code || !/^try-[a-z0-9-]{5,50}$/.test(row.attempt)) throw Error();
        var began = row.firstDate || row.date;
        function validDay(day) {
          return typeof day === 'string' && /^\d{4}-\d\d-\d\d$/.test(day) &&
            new Date(day + 'T12:00:00Z').toISOString().slice(0, 10) === day;
        }
        if (!validDay(began) || !validDay(row.date) || began > row.date || row.date > localDate()) throw Error();
        function option(id, value) { return Array.from($(id).options).some(function (o) { return o.value === value; }); }
        if (!option('access', row.access) || !keys.every(function (k) {
          var a = row.answers[k];
          var draft = row.firstSaved && row.firstSaved[k];
          return a && typeof a.response === 'string' && a.response.length <= 1200 &&
            (draft === undefined || (typeof draft === 'string' && draft.length <= 1200)) &&
            option(k + '-mode', a.mode) && option(k + '-help', a.help);
        })) throw Error();
        if (keys.some(function (k) { return val(k + '-response'); }) &&
            !await ask(this, 'Replace the answers on this screen with the unfinished file?', 'Use this file')) return;
        if (token !== loadNumber) return;
        if (attempt !== row.attempt) { pastHelp = {}; firstSaved = {}; }
        if (began < firstDate) firstDate = began;
        remember(row);
        lastCode = code; attempt = row.attempt; $('code').readOnly = true;
        $('access').value = row.access;
        keys.forEach(function (k) {
          $(k + '-response').value = row.answers[k].response;
          $(k + '-mode').value = row.answers[k].mode; $(k + '-help').value = row.answers[k].help;
        });
        document.querySelectorAll('select').forEach(function (n) { if (row.openFields && row.openFields[n.id] === true) n.value = ''; });
        saved = true; message('Your unfinished work is open. Continue with the next task.');
      } catch (_) { if (token !== loadNumber) return; message('Use your code and the unfinished file for this exact task. The current answers are unchanged.'); }
    };
    $('read').onclick = function () {
      var synth = window.speechSynthesis, voice = synth && synth.getVoices().find(function (v) {
        return v.localService && v.lang.toLowerCase().split('-')[0] === info.body.language;
      });
      if (!voice || !window.SpeechSynthesisUtterance) { message('No local voice is available. Ask an adult to read the directions.'); return; }
      synth.cancel();
      var u = new SpeechSynthesisUtterance(info.body.directions.join(' '));
      u.voice = voice; u.lang = voice.lang;
      u.onerror = function () { message('The voice is unavailable. Ask an adult to read the directions.'); };
      synth.speak(u);
    };
    window.addEventListener('beforeunload', function (e) { if (!saved) { e.preventDefault(); e.returnValue = ''; } });
    window.addEventListener('pagehide', reset);
    window.addEventListener('pageshow', function (e) { if (e.persisted) reset(); });
  }
  function escape(value) {
    return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function options(obj) {
    return '<option value="">Choose</option>' + Object.keys(obj).map(function (k) {
      return '<option value="' + escape(k) + '">' + escape(obj[k]) + '</option>';
    }).join('');
  }
  function studentHtml(plan, phase) {
    var info = task(plan, phase), material = info.body, h = escape;
    var json = JSON.stringify(info).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026');
    function response(key, number, prompt) {
      var id = key + '-response';
      return '<section><h2>' + number + ' · ' + LABELS[key] + '</h2>' + prompt +
        '<label for="' + id + '">Your response or an adult’s record</label>' +
        '<textarea id="' + id + '" maxlength="1200" rows="' + (number > 2 ? '4' : '2') + '" autocomplete="off" spellcheck="false" autocapitalize="off" autocorrect="off"></textarea>' +
        '<div class="pair"><label>How did you respond?<select id="' + key + '-mode">' + options(MODES) + '</select></label>' +
        '<label>What help did you have?<select id="' + key + '-help">' + options(HELP) + '</select></label></div>' +
        '<p class="print">Response method __________________ &nbsp; Help given __________________</p></section>';
    }
    return [
      '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">',
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; connect-src \'none\'; base-uri \'none\'; form-action \'none\'; object-src \'none\'">',
      '<title>Reading · ' + h(material.title) + '</title><style>',
      'body{max-width:44rem;margin:0 auto;padding:1.2rem;background:#f7f8f3;color:#143234;font:1.12rem/1.62 system-ui,sans-serif}h1,h2{line-height:1.22}h1{font:700 2.25rem/1.2 Georgia,serif;margin:.4rem 0}h2{font-size:1.3rem;color:#145853;margin:.25rem 0}.cap{color:#325d59;font-weight:700}',
      '*{box-sizing:border-box;overflow-wrap:anywhere}button,input,select,textarea{font:inherit;border:1px solid #52716e;border-radius:.45rem;color:inherit;padding:.55rem;background:white;max-width:100%;min-height:48px}textarea,select,input,label{display:block;width:100%}label{font-weight:600;font-size:1rem}textarea{margin:.3rem 0 .7rem}button{cursor:pointer;margin:.2rem 0}button.primary{background:#10504c;color:white;font-weight:700}section{padding:1rem 1.2rem;background:white;border:1px solid #c2d1ca;border-radius:.7rem;margin:1rem 0}.pair{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,14rem),1fr));gap:.65rem}.reading{font:1.26rem/1.7 Georgia,serif}.words{font-size:1.65rem;word-spacing:.8rem;font-weight:650}*:focus-visible{outline:3px solid #98430a;outline-offset:3px}#notice{font-weight:700}.print{display:none}',
      '@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}',
      '@media (forced-colors:active){body,section,button,input,select,textarea{background:Canvas;color:CanvasText;border-color:CanvasText}*:focus-visible{outline:3px solid Highlight}}',
      '@media print{body{background:white;font-size:11pt;line-height:1.3;padding:0}h1{font-size:16pt}h2{font-size:13pt}button,.screen,.pair,select,#notice{display:none}section{break-inside:avoid;margin:.4rem 0;padding:.5rem}p{margin:.4rem 0}.print{display:block}.reading{font-size:12pt;line-height:1.35}.words{font-size:15pt}textarea{border:0;border-bottom:1px solid black;min-height:2.4em;padding:0}label{font-size:10pt}}',
      '</style></head><body><main><p class="cap">Reading · ' + h(info.group) + ' · ' + h(material.phase) + '</p>',
      '<h1>' + h(material.title) + '</h1><p lang="' + h(material.language) + '">' + h(material.directions.join(' ')) + '</p>',
      '<div class="screen"><button type="button" id="read">Hear directions</button> <button type="button" id="print">Print</button></div>',
      '<label>Your code<input id="code" maxlength="20" autocomplete="off"></label>',
      '<details class="screen"><summary>Continue unfinished work</summary><label>Enter your code above, then choose your partial file<input id="resume" type="file" accept=".json"></label></details>',
      response('word', 1, '<p>' + h(material.readPrompt) + '</p><p class="words">' + h(material.word) + ' · ' + h(material.invented) + '</p><p class="reading">' + h(material.line) + '</p>'),
      response('spell', 2, '<p>' + h(material.spellPrompt) + '</p>'),
      response('sentence', 3, '<p>' + h(material.sentencePrompt) + '</p><p class="reading">' + h(material.sentence) + '</p>'),
      response('meaning', 4, '<p class="reading">' + h(material.passage) + '</p>' + (material.second ? '<h3>Second source</h3><p class="reading">' + h(material.second) + '</p>' : '') +
        '<label class="screen">Who read the passage?<select id="access">' + options(ACCESS) + '</select></label><p class="print">I read it / I listened / We read together</p><p>' + h(material.question) + '</p>'),
      '<p class="screen">Save before closing. If you edit a saved answer, your teacher can see the first draft and the change. Give your file to your teacher and check they received it. Clear the screen before the next reader. Downloads remain on this device.</p>',
      '<button type="button" class="primary" id="finish">Save for teacher</button> <button type="button" id="partial">Save unfinished work</button> <button type="button" id="clear">Clear for next reader</button>',
      '<div id="replace-choice" class="screen" role="group" aria-labelledby="replace-question" hidden><p id="replace-question"></p><button type="button" id="replace-no">Keep working</button> <button type="button" id="replace-yes">Clear my answers</button></div>',
      '<p id="notice" role="status" tabindex="-1"></p><small>' + h(info.version + ' · ' + info.assignment) + '</small>',
      '</main><script type="application/json" id="task">' + json + '</script><script>(' + learnerRuntime.toString() + ')();</script></body></html>'
    ].join('');
  }
  return {
    VERSION: VERSION, RETURN: RETURN, RULE: RULE, PHASES: PHASES, TARGETS: TARGETS, LABELS: LABELS,
    MODES: MODES, ACCESS: ACCESS, HELP: HELP, SCORES: SCORES, REASONS: REASONS, ERRORS: ERRORS,
    code: code, date: date, today: today, plusDays: plusDays, roster: roster, makePlan: makePlan, addGroup: addGroup,
    emptyStudy: emptyStudy, task: task, phaseId: phaseId, emptyAttempt: emptyAttempt, cleanAttempt: cleanAttempt,
    recordFor: recordFor, register: register, ledger: ledger, evidence: evidence, rate: rate, setAbsent: setAbsent,
    METHODS: METHODS, historyFor: historyFor, logLesson: logLesson, nextPhase: nextPhase, checkDay: checkDay, targetName: targetName,
    nextGroups: nextGroups, updateOps: updateOps, opsSummary: opsSummary, restore: restore,
    unitConfig: unitConfig, practicePacket: practicePacket, studentHtml: studentHtml
  };
});

