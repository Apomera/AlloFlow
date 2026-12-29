/* Private cross-lesson review. One teacher file, with no device database or network dependency.
 * Student activities already carry lessonId, revision and a per-attempt sessionId.
 * Only a teacher's own file maps those references to a class and a learner.
 */
(function (root, build) {
  'use strict';
  const common = typeof module === 'object' && module.exports;
  const api = build(common ? require('./packets_results_reader.js') : root.AlloPacketResults, root);
  if (common) module.exports = api;
  else root.AlloPacketLearningReview = api;
})(typeof window === 'undefined' ? globalThis : window, function (reader, root) {
  'use strict';

  const KIND = 'alloflow-packets-class-review/1';
  const VERSION = 1;
  const LIMIT = 16 * 1024 * 1024;
  const MAX_RESULTS = 5000;
  const own = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
  const obj = value => value && typeof value === 'object' && !Array.isArray(value);
  const clone = value => JSON.parse(JSON.stringify(value));
  const canonical = value => Array.isArray(value) ? '[' + value.map(canonical).join(',') + ']'
    : obj(value) ? '{' + Object.keys(value).sort().map(k => JSON.stringify(k) + ':' + canonical(value[k])).join(',') + '}'
      : JSON.stringify(value);
  function need(ok, message) { if (!ok) throw new Error(message || 'Check this teacher file. The current record has not changed.'); }
  function str(value, max, optional) {
    need(typeof value === 'string' && value.length <= max && (optional || value.trim()) && !/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(value));
    return value;
  }
  function choice(value, allowed) { need(allowed.includes(value)); return value; }
  function validDate(day) {
    if (typeof day !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(day) || !isFinite(Date.parse(day))) return false;
    return new Date(day).toISOString().slice(0, 10) === day;
  }
  function today() {
    const date = new Date();
    return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  }
  function byteLen(text) {
    if (reader && typeof reader.byteLength === 'function') return reader.byteLength(text);
    if (typeof TextEncoder === 'function') return new TextEncoder().encode(text).length;
    return String(text || '').length * 3;
  }
  function safeParse(raw) {
    need(typeof raw === 'string' && raw.length > 0 && byteLen(raw) <= LIMIT,
      'This teacher file exceeds 16 MiB or is empty. Keep the original file.');
    const stripped = raw.charCodeAt(0) === 0xFEFF ? raw.slice(1) : raw;
    try {
      return JSON.parse(stripped, function (k, v) {
        return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v;
      });
    } catch (_) {
      throw new Error('This teacher file could not be read. Keep the original file.');
    }
  }
  const pretty = s => String(s || '').replace(/_/g, ' ');
  const tidy = s => String(s || '').trim().normalize('NFC');
  const codeKey = code => tidy(code).normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
  function id() {
    const bytes = new Uint8Array(16);
    need(root.crypto && root.crypto.getRandomValues, 'This browser cannot make a new private record. Keep your original and try an up-to-date browser.');
    root.crypto.getRandomValues(bytes);
    return Array.from(bytes, n => n.toString(16).padStart(2, '0')).join('');
  }
  function ref(value) { need(typeof value === 'string' && /^[a-f0-9]{32}$/.test(value)); return value; }
  function code(value) {
    const name = tidy(str(value, 60));
    need(codeKey(name) && !/[\n\r\t]/.test(name), 'Choose a short learner code. Do not enter a student name.');
    return name;
  }
  const learnerFor = (book, key) => book.learners.find(p => p.id === key);
  const classFor = (book, key) => book.classes.find(c => c.id === key);
  const attempt = (book, sid) => book.results.sessions.find(s => s.sessionId === sid);
  const linkFor = (book, sid) => book.links.find(l => l.sid === sid);
  const linked = (book, sid) => (linkFor(book, sid) || {}).learner || '';
  const groupName = (book, group) => (classFor(book, group) || {}).name || 'Class';
  const caption = (book, person) => person.code + ' · ' + groupName(book, person.group) + (person.retired ? ' · earlier owner' : '');
  const pending = (book, sid) => book.conflicts.some(c => c.sid === sid && c.resolution === 'pending');
  function touch(book, parents) {
    book.parents = parents || [book.revisionId];
    book.revisionId = id();
    book.revision++;
    book.updated = new Date().toISOString();
    return book;
  }
  function cleanResults(results) {
    need(reader && reader.readBundle, 'Open Add up results with the matching offline kit.');
    need(obj(results) && Array.isArray(results.sessions) && results.sessions.length <= MAX_RESULTS,
      'The file has too many attempts or is missing its results. Keep the original file.');
    const saved = reader.readBundle(results);
    need(saved.ok && saved.sessions.length === results.sessions.length, 'This version cannot read every result. Keep the original and open it with its matching kit.');
    for (let i = 0; i < saved.sessions.length; ++i) {
      const before = results.sessions[i], after = saved.sessions[i];
      need(before.sessionId === after.sessionId && Array.isArray(before.items) && before.items.length === after.items.length,
        'A result is incomplete. Keep both files and check the version.');
      before.items.forEach((item, j) => {
        if (item.activity === 'comp_reflect' || item.activity === 'pathway_cer_write') {
          need((item.responses || []).length === after.items[j].responses.length && (item.responses || [])[0] === after.items[j].responses[0],
            'A written response could not be reopened in full. Keep the original file.');
        }
      });
    }
    const safe = reader.makeBundle(saved);
    if (saved.returnChecklist) safe.returnChecklist = saved.returnChecklist;
    return safe;
  }
  function create(results) {
    return { kind: KIND, version: VERSION, record: id(), revision: 1, revisionId: id(), parents: [],
      updated: new Date().toISOString(), classes: [], learners: [], assignments: [], links: [],
      observations: [], decisions: [], conflicts: [], results: cleanResults(results || reader.makeBundle({})) };
  }

  function addClass(book, label) {
    const name = tidy(label);
    need(name && name.length <= 60 && !/[\r\n\t]/.test(name), 'Give the class a short, distinct label.');
    need(book.classes.length < 200 && !book.classes.some(c => c.name.toLowerCase() === name.toLowerCase()),
      'Choose the existing class or give the new one a different label.');
    const group = { id: id(), name };
    book.classes.push(group);
    touch(book);
    return group;
  }
  function renameClass(book, classId, label) {
    const group = classFor(book, classId);
    need(group, 'Choose the class to rename.');
    const name = tidy(label);
    need(name && name.length <= 60 && !/[\r\n\t]/.test(name), 'Give the class a short, distinct label.');
    need(!book.classes.some(c => c.id !== classId && c.name.toLowerCase() === name.toLowerCase()),
      'Another class already uses that label. Choose a different label.');
    if (group.name === name) return group;
    group.name = name;
    touch(book);
    return group;
  }
  function removeEmptyClass(book, classId) {
    const idx = book.classes.findIndex(c => c.id === classId);
    need(idx >= 0, 'Choose the class to remove.');
    need(!book.learners.some(p => p.group === classId), 'Only a class with no confirmed learners can be removed.');
    const removed = book.classes.splice(idx, 1)[0];
    touch(book);
    return removed;
  }
  function estimateBytes(book) {
    return byteLen(JSON.stringify(book));
  }
  function extractClass(book, classId) {
    const clean = validate(book);
    const group = classFor(clean, classId);
    need(group, 'Choose a valid class to split into its own file.');
    const learners = clean.learners.filter(p => p.group === classId).map(clone);
    const learnerIds = new Set(learners.map(p => p.id));
    const assignments = clean.assignments.filter(a => learnerIds.has(a.learner)).map(clone);
    const links = clean.links.filter(l => l.learner && learnerIds.has(l.learner)).map(clone);
    const sids = new Set(links.map(l => l.sid));
    const sessions = clean.results.sessions.filter(s => sids.has(s.sessionId)).map(clone);
    const conflicts = clean.conflicts.filter(c => sids.has(c.sid)).map(clone);
    const observations = clean.observations.filter(n => learnerIds.has(n.learner) && sids.has(n.sid)).map(clone);
    const decisions = clean.decisions.filter(d => learnerIds.has(d.learner)).map(d => {
      const copy = clone(d);
      copy.support = copy.support.filter(r => sids.has(r.sid));
      return copy;
    });
    const results = reader.makeBundle({ sessions });
    return validate({
      kind: KIND, version: VERSION, record: id(), revision: 1, revisionId: id(), parents: [clean.revisionId],
      updated: new Date().toISOString(),
      classes: [clone(group)], learners, assignments, links, observations, decisions, conflicts, results
    });
  }
  function confirmLearner(book, group, value, replacing) {
    need(classFor(book, group), 'Choose the class first.');
    const label = code(value);
    const existing = book.learners.find(p => p.group === group && !p.retired && codeKey(p.code) === codeKey(label));
    need(book.learners.length < 2000, 'This file has reached the learner limit. Keep this copy and start another class file.');
    if (existing) {
      need(existing.id === replacing, 'That code or a very similar one is in use. Select the learner, or confirm a change of owner.');
      existing.retired = true;
    } else need(!replacing, 'The selected code has changed. Check the class again.');
    const person = { id: id(), group, code: label, retired: false };
    book.learners.push(person);
    touch(book);
    return person;
  }

  // Only generated, per-assignment references can enroll a learner. A stable
  // catalog id, title, or abbreviated label is never an assignment key.
  const generated = s => typeof s === 'string' && /^(?:pf-[a-f0-9]{32}|[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}|th-[a-z0-9]{6,12}-[a-z0-9]{5,10})$/i.test(s);
  function assignmentData(source) {
    const rev = (typeof source?.revision === 'number' && Number.isInteger(source.revision) && source.revision >= 0)
      ? String(source.revision)
      : source?.revision;
    need(obj(source) && generated(source.packetId) && typeof rev === 'string' && /^[a-z0-9._-]{1,40}$/i.test(rev),
      'This activity has no unique assignment and version. Make a fresh copy or confirm its returns individually.');
    const total = source.total == null ? 0 : source.total;
    need(Number.isInteger(total) && total >= 0 && total <= 600);
    const focus = source.focus == null ? '' : str(source.focus, 80, true);
    return { packetId: source.packetId, revision: rev, focus, total };
  }
  function fromActivity(text, verifier) {
    need(verifier && verifier.readParts, 'This kit needs the file checker. Your class is unchanged.');
    const parsed = verifier.readParts(text);
    const lesson = parsed.lesson;
    need(parsed.ok && parsed.kind === 'packet' && !parsed.manifestError && parsed.manifest && lesson && !lesson.submit && !lesson.resume &&
      /^alloflow-take-home-lesson\//.test(lesson.schema), 'Choose the fresh offline activity made for this assignment. Do not choose a pause file or a connected link.');
    return assignmentData({ packetId: lesson.lessonId, revision: lesson.revision });
  }
  function fromChecklist(data, book, group) {
    need(obj(data) && data.kind === 'alloflow-packets-class' && data.version === 1 &&
      data.fileReturns && data.fileReturns.version === 1 && Array.isArray(data.fileReturns.rows) &&
      data.fileReturns.rows.length > 0 && data.fileReturns.rows.length <= 40 && Array.isArray(data.students),
      'Choose the Packets Class teacher copy for this file assignment.');
    const seen = new Set();
    return data.fileReturns.rows.map(row => {
      need(obj(row) && typeof row.code === 'string' && !seen.has(row.code) && data.students.some(p => p && p.code === row.code) &&
        Number.isInteger(row.total) && row.total > 0 && row.total <= 120 && row.focus && /^pf-[a-f0-9]{32}$/.test(row.packetId),
        'Check the original teacher assignment list before importing.');
      seen.add(row.code);
      const person = book.learners.find(p => p.group === group && !p.retired && p.code === row.code);
      return { ...assignmentData(row), code: code(row.code), learner: person && person.id || '' };
    });
  }
  function matches(book, row, result) {
    const owner = learnerFor(book, row.learner);
    return !!(owner && !owner.retired && result.learner === owner.code && row.packetId === result.packetId &&
      result.packetVersion === row.revision && result.integrity === 'ok' && !result.qrShort &&
      !/^old-/.test(result.sessionId) && result.items.length && (!row.total || row.total === result.items.length) &&
      (!row.focus || result.items.every(i => i.activity === row.focus)));
  }
  function matchNew(book) {
    let count = 0;
    const linkedIds = new Set(book.links.map(l => l.sid));
    const byPacket = new Map();
    book.assignments.forEach(row => {
      if (!byPacket.has(row.packetId)) byPacket.set(row.packetId, []);
      byPacket.get(row.packetId).push(row);
    });
    for (const s of book.results.sessions) {
      if (linkedIds.has(s.sessionId) || pending(book, s.sessionId)) continue;
      const hits = (byPacket.get(s.packetId) || []).filter(row => matches(book, row, s));
      if (hits.length !== 1) continue;
      book.links.push({ sid: s.sessionId, learner: hits[0].learner, via: hits[0].id });
      count++;
    }
    return count;
  }
  function register(book, rows) {
    need(Array.isArray(rows) && rows.length && rows.length <= 500 && book.assignments.length + rows.length <= 20000,
      'Choose at least one confirmed recipient for this assignment.');
    const add = [];
    for (const source of rows) {
      const learner = learnerFor(book, source.learner);
      need(learner && !learner.retired && (!source.code || learner.code === source.code),
        'Confirm each learner code in this class before registering the assignment.');
      const data = assignmentData(source);
      const current = book.assignments.concat(add).filter(a => a.packetId === data.packetId);
      need(current.every(a => a.revision === data.revision && learnerFor(book, a.learner).group === learner.group),
        'That activity is registered for a different class or version. Make a new activity for this class.');
      const existing = current.find(a => learnerFor(book, a.learner).code === learner.code);
      if (existing) {
        need(existing.learner === learner.id && existing.focus === data.focus && existing.total === data.total,
          'This assignment belongs to the earlier owner of the code or its contents differ. Make a fresh assignment.');
        continue;
      }
      add.push({ ...data, id: id(), learner: learner.id });
    }
    book.assignments.push(...add);
    const linkedCount = matchNew(book);
    if (add.length || linkedCount) touch(book);
    return { assignments: add.length, linked: linkedCount };
  }
  function link(book, sid, person) {
    need(attempt(book, sid) && (!person || learnerFor(book, person)), 'Select a return and a confirmed learner.');
    need(!person || !pending(book, sid), 'Choose between the conflicting copies before linking this work.');
    const before = linked(book, sid);
    if (before !== person) {
      // Moving an attempt must not move the teacher's interpretation with it.
      invalidate(book, sid);
    }
    book.links = book.links.filter(l => l.sid !== sid);
    // A deliberate unlink survives future imports and assignment registration.
    book.links.push({ sid, learner: person, via: person ? 'teacher' : 'hold' });
    touch(book);
  }

  function signature(s) {
    // A different file name, format or download time does not make a new try.
    return JSON.stringify([s.learner, s.packetId, s.packetVersion, s.mode, s.form,
      s.items.map(i => [i.activity, i.word, i.responses, i.correct, i.firstTry, i.tries, i.attempted, i.practice, i.flag])]);
  }
  function writingItems(s) {
    return s.items.filter(i => i.activity === 'comp_reflect' || i.activity === 'pathway_cer_write');
  }
  function continuation(shorter, full) {
    if (shorter.packetId !== full.packetId || shorter.packetVersion !== full.packetVersion ||
      shorter.learner !== full.learner || full.qrShort || full.integrity !== 'ok') return false;
    const left = writingItems(shorter), right = writingItems(full);
    if (!left.length && !shorter.qrShort) return false;
    if (left.length > right.length) return false;
    let gain = !!shorter.qrShort;
    for (let j = 0; j < left.length; ++j) {
      const old = left[j].responses[0] || '', next = right[j].responses[0] || '';
      if (left[j].activity !== right[j].activity || !next.startsWith(old)) return false;
      if (old !== next) {
        if (!shorter.qrShort && old.length !== 260) return false;
        gain = true;
      }
    }
    return gain;
  }
  function invalidate(book, sid) {
    for (const row of book.decisions) {
      if (row.status === 'confirmed' && row.support.some(r => r.sid === sid)) row.status = 'recheck';
    }
  }
  function record(book, session) {
    const s = reader.cleanSession(session);
    need(s, 'This is not a completed return. Keep the original file.');
    const first = attempt(book, s.sessionId);
    if (first) {
      if (signature(s) === signature(first)) {
        if ((first.qrShort && !s.qrShort && s.integrity === 'ok') || (first.integrity !== 'ok' && s.integrity === 'ok' && !s.qrShort)) {
          book.results.sessions[book.results.sessions.indexOf(first)] = s;
          return 'fuller';
        }
        return 'duplicate';
      }
      if (continuation(first, s)) {
        book.results.sessions[book.results.sessions.indexOf(first)] = s;
        invalidate(book, s.sessionId);
        return 'fuller';
      }
      if (continuation(s, first) || book.conflicts.some(c => c.sid === s.sessionId && signature(c.other) === signature(s))) return 'duplicate';
      need(book.conflicts.length < MAX_RESULTS, 'Save a separate class file before adding more copies.');
      book.conflicts.push({ id: id(), sid: s.sessionId, resolution: 'pending', other: s });
      invalidate(book, s.sessionId);
      return 'conflict';
    }
    need(book.results.sessions.length < MAX_RESULTS, 'Keep this file. Start another class file before adding more results.');
    book.results.sessions.push(s);
    return 'added';
  }
  function addResults(book, sessions) {
    need(Array.isArray(sessions) && sessions.every(s => reader.cleanSession(s)), 'One or more returns could not be read.');
    const available = new Set(book.results.sessions.map(s => s.sessionId));
    sessions.forEach(s => available.add(s.sessionId));
    need(available.size <= MAX_RESULTS, 'Save a separate class file before adding this many returns.');
    const counts = { added: 0, duplicate: 0, fuller: 0, conflict: 0, linked: 0 };
    for (const s of sessions) counts[record(book, s)]++;
    counts.linked = matchNew(book);
    if (counts.linked || counts.added || counts.fuller || counts.conflict) touch(book);
    return counts;
  }
  function selectCopy(book, key, useOther) {
    const conflict = book.conflicts.find(c => c.id === key);
    need(conflict && conflict.resolution === 'pending');
    if (useOther) {
      const first = attempt(book, conflict.sid);
      book.results.sessions[book.results.sessions.indexOf(first)] = conflict.other;
      conflict.other = first;
      book.links = book.links.filter(l => l.sid !== first.sessionId);
      book.links.push({ sid: first.sessionId, learner: '', via: 'hold' });
      for (const note of book.observations) if (note.sid === first.sessionId && !note.archived) note.archived = true;
    }
    conflict.resolution = 'reviewed';
    matchNew(book);
    touch(book);
  }

  const SUBJECTS = ['reading', 'math'];
  const SEEN = ['unknown', 'familiar', 'new'];
  const HELP = ['unknown', 'none', 'directions', 'clue', 'model'];
  const RATING = ['pending', 'demonstrated', 'developing', 'not-observed'];
  const DECISIONS = ['pending', 'another', 'confirmed', 'recheck'];
  const CONCLUSIONS = ['undecided', 'continue', 'revisit', 'progress', 'adjust'];
  const words = (s, fallback) => tidy(s) || fallback;
  function subjectOf(it) {
    const a = it.activity || '';
    if (/^(?:math_|fact_|number_|fraction_|place_value|arithmetic|math$|quantity|counting)/.test(a)) return 'math';
    if (/^(?:pathway_|read_|gram_|comp_|morph_|reading_|phon|word_|syllable|spell|cbm_|lit_|vocab|maze|rhym|letter|sound|isolation|blending|segment|initial|decod|fluenc)/.test(a)) return 'reading';
    return '';
  }
  function mathFact(it) {
    const task = String(it.word || it.stimulus || it.prompt || '');
    const match = /(?:^|\s)(\d{1,3})\s*([+\-−×x*÷/])\s*(\d{1,3})(?=\s|=|$|\?)/.exec(task);
    return match ? match[1] + ' ' + match[2].replace('−', '-').replace(/[x*]/, '×').replace('/', '÷') + ' ' + match[3] : '';
  }
  function skillOf(it) {
    const fact = mathFact(it);
    if (fact) return ({ '+':'Addition', '-':'Subtraction', '×':'Multiplication', '÷':'Division' })[fact.split(' ')[1]];
    const a = it.activity;
    if (a === 'comp_reflect' || a === 'pathway_cer_write') return 'Explain a reading';
    if (a === 'pathway_oral_wcpm') return 'Oral reading';
    if (!subjectOf(it) || !a || /^(?:pathway_step|pathway_needs_teacher|math_studio_worksheet|read_along|comp_choice|exit_ticket)$/.test(a)) return '';
    return pretty(a).replace(/^./, c => c.toUpperCase());
  }
  function supports(it) {
    const raw = [it.supports, ...(it.supportsUsed || [])].filter(Boolean).join(';');
    const tokens = raw.split(/[;|,]/).map(s => s.trim()).filter(s => s && !/:(?:0|no|false)$/i.test(s));
    const access = tokens.filter(s => /textLarger|textLargest|textExtraLarge|large.?print|font|contrast|spacing|ruler|directions|magnif|colors|spacing|audio|read.?aloud|heard|keyboard|captions|language/i.test(s));
    const requested = tokens.filter(s => !access.includes(s) && /prompt|hint|model|clue|scaffold|math_prompted|math_hint|teach|show.?answer/i.test(s));
    const shown = (it.stepsSeen || []).filter(x => !/^(?:directions|intro|none|start|question|listen|access)$/i.test(x));
    if (it.modeledFirst) shown.push('model');
    if (it.helpLevel > 0) shown.push('help level ' + it.helpLevel);
    if (it.part === 'teaching') shown.push('teaching');
    return { access, requested, shown, helpMode: it.helpMode || '',
      known: it.helpLevel === 0 || tokens.some(t => /math_(?:independent|transferred|retained|corrected)/.test(t)),
      extra: tokens.filter(t => !access.includes(t) && !requested.includes(t)) };
  }
  function noteFor(book, sid, index, learner) {
    return book.observations.find(n => !n.archived && n.learner === learner && n.sid === sid && n.index === index);
  }
  function describe(book, session, index) {
    const it = session.items[index], learner = linked(book, session.sessionId);
    const note = noteFor(book, session.sessionId, index, learner) || {};
    const subject = note.subject || subjectOf(it), skill = note.skill || skillOf(it);
    const fact = subject === 'math' ? mathFact(it) : '';
    const date = note.date || (!session.dateFromFile && validDate(session.date) ? session.date : '');
    const tools = supports(it);
    const helped = !!(tools.requested.length || tools.shown.length || note.help === 'model' || note.help === 'clue');
    const known = helped || tools.known || note.help === 'none' || note.help === 'directions';
    const written = /^(?:comp_reflect|pathway_cer_write|pathway_oral_wcpm|exit_ticket|read_along)$/.test(it.activity) || it.practice;
    const reviewed = !written || ['demonstrated', 'developing'].includes(note.rating);
    const correct = written ? note.rating === 'demonstrated' : it.correct === true;
    const corrected = !!(it.attempted && ((it.responses || []).length > 1 || (correct && !written && it.firstTry === false) ||
      it.tries > 1 || /math_corrected/.test(it.supports)));
    const missing = [];
    if (!learner) missing.push('learner');
    if (pending(book, session.sessionId)) missing.push('conflicting copies');
    if (!date || date > today()) missing.push('date');
    if (!subject || !skill) missing.push('specific skill');
    if (session.integrity === 'changed') missing.push('confirmation from the original file');
    if (session.qrShort) missing.push('complete return');
    if (!it.attempted || ['paused','time_up'].includes(it.flag)) missing.push('completed response');
    if (!known) missing.push('help used');
    if (subject === 'reading' && (!note.seen || note.seen === 'unknown')) missing.push('whether the text was new');
    if (!reviewed || note.rating === 'not-observed') missing.push('teacher review');
    return { sid: session.sessionId, index, learner, subject, skill, date, fact, note, tools, helped, known,
      seen: note.seen || 'unknown', correct, corrected, reviewed, written, missing, item: it, session,
      independent: !missing.length && !helped && !corrected && correct && (written || it.firstTry === true) };
  }
  function observe(book, sid, index, values) {
    const learner = linked(book, sid), s = attempt(book, sid);
    need(learner && !pending(book, sid) && s && s.items[index], 'Confirm the learner and the copy before making a teacher observation.');
    const before = noteFor(book, sid, index, learner);
    const note = { id: before ? before.id : id(), sid, learner, index,
      subject: choice(values.subject, SUBJECTS), skill: str(tidy(values.skill), 120),
      date: values.date || '', seen: choice(values.seen || 'unknown', SEEN),
      help: choice(values.help || 'unknown', HELP), rating: choice(values.rating || 'pending', RATING),
      note: str(values.note || '', 1200, true) };
    need(!note.date || (validDate(note.date) && note.date <= today()), 'Choose the date the learner worked, or leave it unknown.');
    if (before && canonical(before) === canonical(note)) return;
    if (before) book.observations.splice(book.observations.indexOf(before), 1);
    invalidate(book, sid);
    book.observations.push(note);
    touch(book);
  }
  function removeObservation(book, sid, index) {
    const learner = linked(book, sid);
    if (!learner) return false;
    const before = noteFor(book, sid, index, learner);
    if (!before) return false;
    book.observations.splice(book.observations.indexOf(before), 1);
    invalidate(book, sid);
    touch(book);
    return true;
  }
  function evidence(book, person, subject, skill) {
    const rows = [];
    if (!learnerFor(book, person)) return rows;
    const ids = new Set(book.links.filter(l => l.learner === person).map(l => l.sid));
    for (const session of book.results.sessions) {
      if (!ids.has(session.sessionId) || pending(book, session.sessionId)) continue;
      session.items.forEach((it, index) => {
        const row = describe(book, session, index);
        if ((!subject || subject === row.subject) && (!skill || skill.toLowerCase() === row.skill.toLowerCase())) rows.push(row);
      });
    }
    return rows.sort((a,b) => (a.date || '9999').localeCompare(b.date || '9999') || a.session.start - b.session.start || a.index - b.index);
  }
  function recommend(book, person, subject, skill) {
    const rows = evidence(book, person, subject, skill);
    const gaps = Array.from(new Set(rows.flatMap(row => row.missing)));
    const first = rows.find(r => r.date && r.item.attempted && r.session.integrity !== 'changed' && !r.session.qrShort);
    let explanation = '', next = '', retained = null, fresh = null;
    if (!rows.length || !first || !skill || !subject) {
      explanation = 'There is no dated, linked sample of this skill yet.';
      next = 'Check the learner, date and skill. Collect a finished response before deciding.';
    } else if (subject === 'math') {
      const same = rows.filter(r => first.fact && r.fact === first.fact && r.date > first.date);
      retained = same.find(r => r.independent);
      fresh = rows.find(r => r !== first && first.fact && r.fact && r.fact !== first.fact && r.independent &&
        r.fact.split(' ')[1] === first.fact.split(' ')[1] && r.seen === 'new' &&
        !rows.slice(0, rows.indexOf(r)).some(o => o.fact === r.fact));
      explanation = (first.corrected ? 'A correction shows a retry.' : first.helped ? 'A prompt helped on the first example.' :
        'The first example is a starting point.') + ' ' +
        (retained ? 'A later first answer without a prompt on ' + first.fact + ' supports retention.' :
          'A later independent answer to the same fact is still missing.') + ' ' +
        (fresh ? 'The new example ' + fresh.fact + ' gives separate evidence of transfer.' :
          'A different unfamiliar example is still needed to check transfer.');
      next = !first.fact ? 'Record one learner’s response to a specific fact before comparing days.' :
        !retained ? 'Revisit ' + first.fact + ' on another day. Record the first answer before offering a strategy.' :
          !fresh ? 'Try a different fact using the same strategy' + (first.fact === '8 + 5' ? ', such as 8 + 4' : '') + '. Confirm it is new.' :
          'Compare how the learner used the strategy. Choose whether to continue, revisit or adjust instruction.';
    } else {
      const later = rows.filter(r => r.date > first.date && r.session.sessionId !== first.session.sessionId);
      fresh = later.find(r => r.seen === 'new' && r.independent && r.session.packetId !== first.session.packetId);
      const days = new Map();
      for (const r of rows) {
        if (!r.date || r.written || !r.item.attempted) continue;
        const stat = days.get(r.date) || { correct: 0, total: 0 };
        if (r.item.firstTry && r.correct) stat.correct++;
        stat.total++; days.set(r.date, stat);
      }
      const scores = Array.from(days.values());
      const rate = v => v.correct + ' of ' + v.total;
      const comparison = scores.length > 1 ? 'First answers changed from ' + rate(scores[0]) + ' to ' + rate(scores[scores.length - 1]) + '. ' : '';
      explanation = comparison + (first.helped ? 'The first response used a clue or a model. ' : '') +
        (fresh ? 'A later response on unfamiliar material was demonstrated without an answer clue.' :
          'Familiar material and retries cannot establish independent use on new text.');
      next = fresh ? 'Review the explanation alongside the original before deciding whether to adjust instruction.' :
        'Use an unfamiliar passage or new words for the same skill. Aim for about a week between samples. Record any clue separately from access tools.';
    }
    if (gaps.length) explanation += ' Still needed — ' + gaps.join(', ') + '.';
    const comparable = !!(first && fresh && (subject !== 'math' || retained) && !gaps.length);
    return { rows, explanation, next, gaps, comparable, retained, fresh, first };
  }
  function decide(book, person, subject, skill, input) {
    const result = recommend(book, person, subject, skill);
    need(result.rows.length && SUBJECTS.includes(subject) && skill, 'Choose a learner, subject and skill with linked evidence.');
    const status = choice(input.status, ['pending','another','confirmed']);
    const conclusion = choice(input.conclusion || 'undecided', CONCLUSIONS);
    need(status !== 'confirmed' || conclusion !== 'undecided', 'Choose a conclusion before confirming.');
    need(status !== 'confirmed' || !['progress','adjust'].includes(conclusion) || result.comparable,
      'Keep the judgment open. Check the missing details and collect the separate later and unfamiliar samples first.');
    const record = { id: id(), learner: person, subject, skill, status, conclusion: status === 'confirmed' ? conclusion : 'undecided',
      date: today(), next: str(words(input.next, result.next), 1600), note: str(input.note || '', 1600, true),
      support: result.rows.map(r => ({ sid: r.sid, index: r.index })) };
    book.decisions.push(record);
    touch(book);
    return record;
  }

  // ---------------------------------------------------------------------------
  // Validated file reader, serializer, vault protection and divergent-copy merge
  // ---------------------------------------------------------------------------
  function validate(raw) {
    need(obj(raw), 'This is not a private class review file.');
    need(raw.kind === KIND, 'This file is not an AlloFlow private class review record.');
    need(raw.version === VERSION, 'This class review file was saved by a newer or unsupported version. Keep the original file.');
    const recordId = ref(raw.record);
    need(Number.isInteger(raw.revision) && raw.revision >= 1 && raw.revision <= 1000000);
    const revisionId = ref(raw.revisionId);
    need(Array.isArray(raw.parents) && raw.parents.length <= 200);
    const parents = raw.parents.map(ref);
    const updated = str(raw.updated, 60);
    need(isFinite(Date.parse(updated)));
    const results = cleanResults(raw.results);
    const sessionMap = new Map(results.sessions.map(s => [s.sessionId, s]));

    need(Array.isArray(raw.classes) && raw.classes.length <= 200);
    const classIds = new Set(), classNames = new Set();
    const classes = raw.classes.map(c => {
      need(obj(c));
      const cid = ref(c.id), name = tidy(str(c.name, 60));
      need(name && !/[\r\n\t]/.test(name) && !classIds.has(cid) && !classNames.has(name.toLowerCase()));
      classIds.add(cid); classNames.add(name.toLowerCase());
      return { id: cid, name };
    });

    need(Array.isArray(raw.learners) && raw.learners.length <= 2000);
    const learnerIds = new Set(), activeCodes = new Set();
    const learners = raw.learners.map(p => {
      need(obj(p));
      const pid = ref(p.id), grp = ref(p.group), lbl = code(p.code);
      need(classIds.has(grp) && typeof p.retired === 'boolean' && !learnerIds.has(pid));
      if (!p.retired) {
        const key = grp + '\t' + codeKey(lbl);
        need(!activeCodes.has(key));
        activeCodes.add(key);
      }
      learnerIds.add(pid);
      return { id: pid, group: grp, code: lbl, retired: p.retired };
    });

    need(Array.isArray(raw.assignments) && raw.assignments.length <= 20000);
    const assignIds = new Set();
    const assignments = raw.assignments.map(a => {
      need(obj(a));
      const aid = ref(a.id), lid = ref(a.learner);
      need(learnerIds.has(lid) && !assignIds.has(aid));
      const data = assignmentData(a);
      assignIds.add(aid);
      return { id: aid, learner: lid, ...data };
    });

    need(Array.isArray(raw.links) && raw.links.length <= MAX_RESULTS);
    const linkedSids = new Set();
    const links = raw.links.map(l => {
      need(obj(l) && typeof l.sid === 'string' && sessionMap.has(l.sid) && !linkedSids.has(l.sid));
      const lid = l.learner === '' ? '' : ref(l.learner);
      need(!lid || learnerIds.has(lid));
      const via = String(l.via || '');
      need(via === 'teacher' || via === 'hold' || assignIds.has(via));
      need((via === 'hold') === (lid === ''));
      linkedSids.add(l.sid);
      return { sid: l.sid, learner: lid, via };
    });

    need(Array.isArray(raw.conflicts) && raw.conflicts.length <= MAX_RESULTS);
    const conflictIds = new Set();
    const conflicts = raw.conflicts.map(c => {
      need(obj(c));
      const cid = ref(c.id);
      need(!conflictIds.has(cid) && typeof c.sid === 'string' && sessionMap.has(c.sid));
      const resolution = choice(c.resolution, ['pending', 'reviewed']);
      const other = reader.cleanSession(c.other);
      need(other && other.sessionId === c.sid);
      conflictIds.add(cid);
      return { id: cid, sid: c.sid, resolution, other };
    });

    need(Array.isArray(raw.observations) && raw.observations.length <= 50000);
    const obsIds = new Set();
    const observations = raw.observations.map(n => {
      need(obj(n));
      const nid = ref(n.id), lid = ref(n.learner);
      need(!obsIds.has(nid) && learnerIds.has(lid) && typeof n.sid === 'string' && sessionMap.has(n.sid));
      const session = sessionMap.get(n.sid);
      need(Number.isInteger(n.index) && n.index >= 0 && n.index < session.items.length);
      const day = n.date || '';
      need(!day || validDate(day));
      const entry = {
        id: nid, sid: n.sid, learner: lid, index: n.index,
        subject: choice(n.subject, SUBJECTS), skill: str(tidy(n.skill), 120),
        date: day, seen: choice(n.seen || 'unknown', SEEN),
        help: choice(n.help || 'unknown', HELP), rating: choice(n.rating || 'pending', RATING),
        note: str(n.note || '', 1200, true)
      };
      if (n.archived === true) entry.archived = true;
      obsIds.add(nid);
      return entry;
    });

    need(Array.isArray(raw.decisions) && raw.decisions.length <= 20000);
    const decIds = new Set();
    const decisions = raw.decisions.map(d => {
      need(obj(d));
      const did = ref(d.id), lid = ref(d.learner);
      need(!decIds.has(did) && learnerIds.has(lid));
      need(validDate(d.date));
      need(Array.isArray(d.support) && d.support.length <= 500);
      const support = d.support.map(r => {
        need(obj(r) && typeof r.sid === 'string' && sessionMap.has(r.sid));
        const s = sessionMap.get(r.sid);
        need(Number.isInteger(r.index) && r.index >= 0 && r.index < s.items.length);
        return { sid: r.sid, index: r.index };
      });
      decIds.add(did);
      return {
        id: did, learner: lid, subject: choice(d.subject, SUBJECTS), skill: str(tidy(d.skill), 120),
        status: choice(d.status, DECISIONS), conclusion: choice(d.conclusion || 'undecided', CONCLUSIONS),
        date: d.date, next: str(d.next, 1600), note: str(d.note || '', 1600, true), support
      };
    });

    return {
      kind: KIND, version: VERSION, record: recordId, revision: raw.revision, revisionId, parents,
      updated, classes, learners, assignments, links, observations, decisions, conflicts, results
    };
  }

  function serialize(book) {
    const clean = validate(book);
    const text = JSON.stringify(clean);
    need(byteLen(text) <= LIMIT, 'This teacher file exceeds 16 MiB and cannot be reopened here. Save smaller class files separately.');
    return text;
  }
  function parse(raw) {
    return validate(typeof raw === 'string' ? safeParse(raw) : raw);
  }
  function openAny(raw) {
    const parsed = typeof raw === 'string' ? safeParse(raw) : raw;
    if (obj(parsed) && parsed.kind === KIND) return { book: validate(parsed), migrated: false };
    if (obj(parsed) && parsed.kind === reader.BUNDLE_KIND) {
      return { book: create(parsed), migrated: true };
    }
    throw new Error('This is not a private class review or results teacher file. Keep the original file.');
  }

  function lockRecord(book, vault, session) {
    need(vault && typeof vault.lock === 'function' && session, 'Provide an unlocked vault session before saving a locked class file.');
    const clean = validate(book);
    const envelope = vault.lock(clean, session);
    const text = JSON.stringify(envelope);
    need(byteLen(text) <= LIMIT, 'The locked teacher file exceeds 16 MiB. Save smaller class files separately.');
    return { envelope, text };
  }
  async function unlockRecord(rawText, vault, secret, session) {
    need(vault && typeof vault.unlock === 'function', 'Vault support is required to open a locked class file.');
    const parsed = typeof rawText === 'string' ? safeParse(rawText) : rawText;
    need(obj(parsed) && (parsed.kind === 'packets-rti-locked/1' || parsed.format === 'packets-rti-locked/1'), 'This file is not a locked teacher file.');
    let opened;
    if (session && typeof vault.openWithSession === 'function') {
      const same = vault.openWithSession(parsed, session);
      if (same && (same.ok || same.file != null)) opened = { file: same.file != null ? same.file : same.data, session };
    }
    if (!opened) {
      need(typeof secret === 'string' && secret.trim(), 'Enter the passphrase or recovery code to unlock this class file.');
      opened = await vault.unlock(parsed, secret);
    }
    const result = openAny(opened.file != null ? opened.file : opened.data);
    return { book: result.book, migrated: result.migrated, session: opened.session, locked: true };
  }

  // Compare two validated class review copies without modifying either one.
  function compareCopies(current, incoming) {
    const a = validate(current), b = validate(incoming);
    const sameRecord = a.record === b.record;
    const identical = sameRecord && a.revisionId === b.revisionId && canonical(a) === canonical(b);
    const incomingIsNewer = sameRecord && b.parents.includes(a.revisionId);
    const currentIsNewer = sameRecord && a.parents.includes(b.revisionId);
    const relation = identical ? 'identical' : incomingIsNewer ? 'descendant' : currentIsNewer ? 'ancestor' : 'divergent';

    const aClasses = new Map(a.classes.map(c => [c.id, c]));
    const aClassNames = new Map(a.classes.map(c => [c.name.toLowerCase(), c]));
    const newClasses = b.classes.filter(c => !aClasses.has(c.id));
    const classNameConflicts = newClasses
      .filter(c => aClassNames.has(c.name.toLowerCase()))
      .map(c => ({ name: c.name, currentId: aClassNames.get(c.name.toLowerCase()).id, incomingId: c.id }));
    const aLearners = new Map(a.learners.map(p => [p.id, p]));
    const newLearners = b.learners.filter(p => !aLearners.has(p.id));
    const learnerCodeConflicts = newLearners
      .filter(p => !p.retired && a.learners.some(x => x.group === p.group && !x.retired && codeKey(x.code) === codeKey(p.code)))
      .map(p => ({ group: p.group, code: p.code, incomingId: p.id }));
    const aSids = new Map(a.results.sessions.map(s => [s.sessionId, s]));
    const newReturns = [], changedReturns = [];
    for (const s of b.results.sessions) {
      const cur = aSids.get(s.sessionId);
      if (!cur) newReturns.push(s.sessionId);
      else if (signature(cur) !== signature(s) && !continuation(cur, s) && !continuation(s, cur)) {
        changedReturns.push(s.sessionId);
      }
    }

    const linkConflicts = [];
    const aLinks = new Map(a.links.map(l => [l.sid, l]));
    for (const l of b.links) {
      const cur = aLinks.get(l.sid);
      if (cur && cur.learner !== l.learner) {
        linkConflicts.push({ sid: l.sid, current: cur, incoming: l });
      }
    }

    const obsKey = n => n.sid + '\t' + n.index + '\t' + n.learner;
    const aObs = new Map(a.observations.filter(n => !n.archived).map(n => [obsKey(n), n]));
    const obsConflicts = [], newObservations = [];
    for (const n of b.observations.filter(x => !x.archived)) {
      const k = obsKey(n), cur = aObs.get(k);
      if (!cur) newObservations.push(n.id);
      else if (canonical({ ...cur, id: '' }) !== canonical({ ...n, id: '' })) {
        obsConflicts.push({ key: k, current: cur, incoming: n });
      }
    }

    const decKey = d => d.learner + '\t' + d.subject + '\t' + d.skill.toLowerCase();
    const latestByKey = list => {
      const map = new Map();
      for (const d of list) map.set(decKey(d), d);
      return map;
    };
    const aDec = latestByKey(a.decisions), bDec = latestByKey(b.decisions);
    const decisionConflicts = [], newDecisions = [];
    for (const [k, d] of bDec) {
      const cur = aDec.get(k);
      if (!cur) newDecisions.push(d.id);
      else if (cur.id !== d.id && canonical({ ...cur, id: '' }) !== canonical({ ...d, id: '' })) {
        decisionConflicts.push({ key: k, current: cur, incoming: d });
      }
    }

    const hasConflicts = !!(classNameConflicts.length || learnerCodeConflicts.length || changedReturns.length || linkConflicts.length || obsConflicts.length || decisionConflicts.length);
    return {
      sameRecord, relation, hasConflicts,
      current: { revision: a.revision, revisionId: a.revisionId, classes: a.classes.map(c => c.name), returns: a.results.sessions.length },
      incoming: { revision: b.revision, revisionId: b.revisionId, classes: b.classes.map(c => c.name), returns: b.results.sessions.length },
      newClasses: newClasses.map(c => c.name),
      classNameConflicts,
      newLearners: newLearners.map(p => p.code),
      learnerCodeConflicts,
      newReturns, changedReturns, linkConflicts, newObservations, obsConflicts, newDecisions, decisionConflicts
    };
  }

  // Merge two copies into a brand new copy, keeping both originals untouched.
  // Conflicting links, observations or decisions require an explicit choice ('current' or 'incoming').
  function mergeCopies(current, incoming, choices) {
    const diff = compareCopies(current, incoming);
    const picks = choices || {};
    const linksPick = picks.links || {};
    const obsPick = picks.observations || {};
    const decPick = picks.decisions || {};

    for (const c of diff.linkConflicts) {
      need(linksPick[c.sid] === 'current' || linksPick[c.sid] === 'incoming',
        'Choose which learner link to keep for ' + c.sid + ' before saving a merged copy.');
    }
    for (const c of diff.obsConflicts) {
      need(obsPick[c.key] === 'current' || obsPick[c.key] === 'incoming',
        'Choose which observation to keep before saving a merged copy.');
    }
    for (const c of diff.decisionConflicts) {
      need(decPick[c.key] === 'current' || decPick[c.key] === 'incoming',
        'Choose which teaching decision to keep before saving a merged copy.');
    }

    const merged = clone(validate(current));
    const other = validate(incoming);

    // 1. Classes
    const classIds = new Set(merged.classes.map(c => c.id));
    const classNames = new Set(merged.classes.map(c => c.name.toLowerCase()));
    for (const c of other.classes) {
      if (!classIds.has(c.id)) {
        need(!classNames.has(c.name.toLowerCase()), 'Both copies have a different class named ' + c.name + '. Rename one first.');
        merged.classes.push(clone(c));
        classIds.add(c.id); classNames.add(c.name.toLowerCase());
      }
    }

    // 2. Learners
    const learnerIds = new Set(merged.learners.map(p => p.id));
    for (const p of other.learners) {
      if (!learnerIds.has(p.id)) {
        if (!p.retired) {
          const clash = merged.learners.find(x => x.group === p.group && !x.retired && codeKey(x.code) === codeKey(p.code));
          need(!clash, 'Both copies created a different learner for code ' + p.code + '. Resolve the learner first.');
        }
        merged.learners.push(clone(p));
        learnerIds.add(p.id);
      } else if (p.retired) {
        const existing = merged.learners.find(x => x.id === p.id);
        if (existing) existing.retired = true;
      }
    }

    // 3. Assignments
    const assignIds = new Set(merged.assignments.map(a => a.id));
    for (const a of other.assignments) {
      if (!assignIds.has(a.id)) {
        merged.assignments.push(clone(a));
        assignIds.add(a.id);
      }
    }

    // 4. Results (preserves fuller copies and records conflicting returns in conflicts[])
    for (const s of other.results.sessions) record(merged, s);

    // 5. Links
    const mergedLinks = new Map(merged.links.map(l => [l.sid, l]));
    for (const l of other.links) {
      const cur = mergedLinks.get(l.sid);
      if (!cur) {
        merged.links.push(clone(l));
        mergedLinks.set(l.sid, l);
      } else if (cur.learner !== l.learner && linksPick[l.sid] === 'incoming') {
        merged.links = merged.links.filter(x => x.sid !== l.sid);
        merged.links.push(clone(l));
        invalidate(merged, l.sid);
      }
    }

    // 6. Observations
    const obsKey = n => n.sid + '\t' + n.index + '\t' + n.learner;
    const mergedObs = new Map(merged.observations.filter(n => !n.archived).map(n => [obsKey(n), n]));
    for (const n of other.observations.filter(x => !x.archived)) {
      const k = obsKey(n), cur = mergedObs.get(k);
      if (!cur) {
        merged.observations.push(clone(n));
        mergedObs.set(k, n);
      } else if (canonical({ ...cur, id: '' }) !== canonical({ ...n, id: '' }) && obsPick[k] === 'incoming') {
        merged.observations = merged.observations.filter(x => x.id !== cur.id);
        merged.observations.push(clone(n));
        invalidate(merged, n.sid);
      }
    }

    // 7. Decisions
    const decKey = d => d.learner + '\t' + d.subject + '\t' + d.skill.toLowerCase();
    const mergedDecIds = new Set(merged.decisions.map(d => d.id));
    const latestMerged = new Map();
    for (const d of merged.decisions) latestMerged.set(decKey(d), d);
    for (const d of other.decisions) {
      if (mergedDecIds.has(d.id)) continue;
      const k = decKey(d), cur = latestMerged.get(k);
      if (!cur || decPick[k] === 'incoming') {
        merged.decisions.push(clone(d));
        mergedDecIds.add(d.id);
        latestMerged.set(k, d);
      }
    }

    matchNew(merged);
    merged.revision = Math.max(merged.revision, other.revision);
    touch(merged, [current.revisionId, other.revisionId]);
    return validate(merged);
  }

  return {
    KIND, VERSION, LIMIT, SUBJECTS, SEEN, HELP, RATING, DECISIONS, CONCLUSIONS,
    create, validate, serialize, parse, openAny, lockRecord, unlockRecord,
    addClass, renameClass, removeEmptyClass, extractClass, estimateBytes, confirmLearner, fromActivity, fromChecklist, register, link,
    addResults, selectCopy, describe, observe, removeObservation, evidence, recommend, decide,
    compareCopies, mergeCopies, caption
  };
});
