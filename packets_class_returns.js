// One checklist per assignment. Only the teacher has the list of recipients.
(function (root) {
  'use strict';
  const common = typeof module === 'object' && module.exports;
  const kit = common ? require('./packets_class.js') : root.AlloPacketClass;
  const key = row => row.packId || row.code;
  const lookup = (id, code) => id + '|' + code;
  function packetId() {
    const bytes = root.crypto.getRandomValues(new Uint8Array(16));
    return 'pf-' + Array.from(bytes, n => n.toString(16).padStart(2, '0')).join('');
  }
  function prepare(group, variants, now = Date.now()) {
    const versions = new Map();
    for (const v of variants) {
      for (const code of v.codes) versions.set(code, v);
    }
    const rows = [];
    for (const {code} of group.students) {
      const v = versions.get(code);
      if (!v) continue;
      const {lesson, total} = v.ready;
      rows.push({code, focus:v.profile.focus, total, packetId:lesson.lessonId, revision:lesson.revision});
    }
    return kit.checklist(group, {version:1, created:now, rows});
  }
  function teacherCopy(classFile, checklist, received) {
    const file = kit.teacherFile(classFile);
    const rows = checklist.rows.map(r => received.has(r.code) ? {...r, received:true} : r);
    file.fileReturns = kit.checklist(file, {...checklist, rows});
    return file;
  }

  const matchesFocusActivity = (focus, act) => {
    if (focus === 'math_comp_practice') return act === 'math_computation';
    if (focus === 'math_secondary') return act === 'math_secondary' || act === 'math_sec_rational' || act === 'math_sec_algebra' || act === 'math_sec_geometry';
    return act === focus;
  };
  // Use the original CSV or JSON check value. A summary may still be useful
  // in Review progress, but cannot check off a student for this assignment.
  function matches(row, s) {
    if (!row || !s || s.mode !== 'practice' || s.integrity !== 'ok' || !s.sessionId ||
        s.packetId !== (row.packetId || row.packId) || (row.revision && row.revision !== s.packetVersion) ||
        s.learner !== row.code || s.dateFromFile || !Number.isFinite(Date.parse(s.finishedLocal)) ||
        !Array.isArray(s.items) || s.items.length !== row.total) return false;
    return s.items.every(i => i && matchesFocusActivity(row.focus, i.activity) && i.attempted &&
      i.flag !== 'paused' && i.flag !== 'time_up' && i.part !== 'teaching' &&
      i.part !== 'transfer' && (row.focus === 'read_along' || !i.practice));
  }
  function reconcile(rows, sessions, mailbox = new Map()) {
    const expected = new Map(), seen = new Map(), received = new Map();
    for (const row of rows) {
      expected.set(lookup(row.packetId || row.packId, row.code), row);
      if (row.received) received.set(key(row), {saved:true});
    }
    let unmatched = 0, duplicates = 0, conflicts = 0;
    for (const s of sessions) {
      const row = expected.get(lookup(s.packetId, s.learner));
      if (!matches(row, s)) { unmatched++; continue; }
      const id = lookup(key(row), s.sessionId);
      if (seen.has(id)) {
        const prior = seen.get(id);
        const different = prior.session.items.some((item, i) => {
          const other = s.items[i];
          return item.word !== other.word || item.firstTry !== other.firstTry || item.correct !== other.correct;
        });
        if (different && !prior.conflict) { prior.conflict = true; conflicts++; }
        else duplicates++;
        continue;
      }
      seen.set(id, {row, session:s});
    }
    for (const {row, session, conflict} of seen.values()) {
      if (conflict) continue;
      const id = key(row), date = Date.parse(session.finishedLocal);
      if (!received.get(id)?.session || received.get(id).received < date)
        received.set(id, {session, received:date, local:true});
    }
    // A teacher may have both a fallback file and the mailbox receipt. Count a
    // lesson once and prefer the mailbox's timestamp over the device clock.
    for (const row of rows) {
      if (row.packId && mailbox.has(row.packId)) received.set(row.packId, mailbox.get(row.packId));
    }
    return {received, unmatched, duplicates, conflicts};
  }
  const api = { packetId, prepare, teacherCopy, key, matches, reconcile };
  if (common) module.exports = api;
  else root.AlloPacketClassReturns = api;
})(typeof window === 'undefined' ? globalThis : window);
