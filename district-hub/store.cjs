// AlloFlow District Progress Hub — Self-Hosted SQLite Storage & Consolidated Analytics Engine.
// Runs entirely on district infrastructure using Node's built-in node:sqlite (Node >= 22.5, zero npm runtime deps).
// Supports:
//   - Schools, classes, and students (optional pseudonymous-only mode; real student names never required)
//   - Idempotent ingestion of standard alloflow-take-home-result (schemaVersion 3) sessions
//   - Cross-device student Guided Reading Pathway backpacks + pending teacher overrides
//   - Classroom dashboard: weekly active minutes vs target + skill-grouped "Needs 5-Min DI" clusters
//   - School & District consolidated rollups + local RTI export rows
//   - Immutable audit log + hard student deletion for district retention compliance
'use strict';

const crypto = require('node:crypto');
const { DatabaseSync } = require('node:sqlite');

const DI_STUDIOS_BY_STEP = {
  1: { href: 'packets-make.html#teach=1', label: 'Sound Skills DI Script' },
  2: { href: 'packets-make.html#teach=1', label: 'Sound Blending DI Script' },
  3: { href: 'packets-chain-teach.html', label: 'Word Chaining DI Script' },
  4: { href: 'packets-chain-teach.html', label: 'Digraph Chaining DI Script' },
  5: { href: 'packets-chain-teach.html', label: 'Blend Chaining DI Script' },
  6: { href: 'packets-chain-teach.html', label: 'Silent-e Contrast DI Script' },
  7: { href: 'packets-spelling-teach.html', label: 'Vowel Team Spelling DI Script' },
  8: { href: 'packets-spelling-teach.html', label: 'Complex Patterns DI Script' },
  9: { href: 'packets-morphology-teach.html', label: 'Syllable Split DI Script' },
  10: { href: 'packets-morphology-teach.html', label: 'Morphology Peel DI Script' },
  11: { href: 'packets-morphology-teach.html', label: 'PowerUp Bridge DI Script' },
  12: { href: 'packets-grammar-teach.html', label: 'Academic Syntax DI Script' },
  13: { href: 'packets-morphology-teach.html', label: 'Greek Morpheme DI Script' },
  14: { href: 'packets-comprehension-teach.html', label: 'Comprehension Craft DI Script' },
  15: { href: 'packets-grammar-teach.html', label: 'Argument & Syntax DI Script' },
  16: { href: 'packets-comprehension-teach.html', label: 'Cross-Text Synthesis DI Script' },
};

function cleanText(value, maxLen) {
  return String(value == null ? '' : value)
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen || 120);
}

function safeParseJson(raw) {
  return JSON.parse(raw, (k, v) => (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v);
}

function cleanCode(value) {
  return String(value == null ? '' : value)
    .replace(/[^\w.-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 48);
}

function isoNow(now) {
  const d = now instanceof Date ? now : new Date();
  return d.toISOString();
}

// A writing sample and a teacher observation are never graded questions,
// even in earlier files that copied a self-check flag into "correct".
function readingCounts(items) {
  let total = 0, correct = 0, first = 0;
  for (const it of items) {
    if (!it || it.activity === 'comp_reflect' || it.activity === 'pathway_oral_wcpm' || it.activity === 'pathway_cer_write' ||
        it.scored === false || it.practice || it.done === false || it.attempted === false) continue;
    total++;
    if (it.correct === true || it.correct === 1 || String(it.correct).toLowerCase() === 'true') {
      correct++;
      const tries = Number(it.attempts || it.tries || it.steps_seen || 1);
      if (tries === 1 && it.firstTry !== false && !Number(it.helpLevel || it.help_level || 0)) first++;
    }
  }
  return { total, correct, first };
}

// Keep this store standalone for districts. Validate counts again because
// an offline result can be posted without going through the browser reader.
function oralRecord(it, session, until) {
  const valid = (v, min, max) => Number.isInteger(v) && v >= min && v <= max;
  const stamp = Date.parse(it.recordedAt || '');
  const words = it.words_read, errors = it.oral_errors;
  const timed = it.oral_use === 'first' || it.oral_use === 'reread';
  const rate = it.oral_use === 'reread' ? it.practice_wcpm : it.wcpm;
  const counted = valid(words, 1, 2000) && valid(it.passage_words, words, 2000) && valid(errors, 0, words) &&
    valid(it.self_corrections, 0, words - errors) && it.accuracy_pct === Math.round(100 * (words - errors) / words);
  const confirmed = it.oral_rule === 'oral-reading/2' && it.oral_confirmed === true && Number.isFinite(stamp) &&
    stamp <= until && counted;
  const title = cleanText(it.word, 100);
  const form = cleanText(it.oral_form, 60);
  if (confirmed && timed && it.untimed === false && !(it.supports && it.supports.untimed) &&
      ['watch', 'timer'].includes(it.oral_timing) && valid(it.oral_seconds, 1, 60) &&
      valid(rate, 0, 600) && rate === Math.round(60 * (words - errors) / it.oral_seconds)) {
    return { stamp, use: it.oral_use, form, title, rate, accuracy: it.accuracy_pct, seconds: it.oral_seconds };
  }
  if (confirmed && ['untimed', 'supported'].includes(it.oral_use) && it.untimed === true && it.wcpm == null && it.oral_seconds == null) {
    return { stamp, use: it.oral_use, form, title, accuracy: it.accuracy_pct };
  }
  const previous = it.earlier_wcpm ?? it.earlierWcpm ?? it.wcpm;
  if (valid(previous, 0, 600)) {
    const fallback = Date.parse(session.finished_local || session.received_at || '');
    return { stamp: Number.isFinite(stamp) && stamp <= until ? stamp : fallback, use: 'earlier', form, title, reported: previous };
  }
  return null;
}

function readingSummary(sessions, until) {
  const observations = [];
  let total = 0, first = 0;
  for (const session of sessions) {
    if (session.measure === 'typing_drill') continue;
    const json = session.payload_json;
    if (json && /"(?:comp_reflect|pathway_(?:oral_wcpm|cer_write|step|needs_teacher))"/.test(json)) {
      try {
        const parsed = safeParseJson(json);
        if (parsed && Array.isArray(parsed.items)) {
          const counts = readingCounts(parsed.items);
          total += counts.total;
          first += counts.first;
          for (const item of parsed.items) {
            if (!item || item.activity !== 'pathway_oral_wcpm') continue;
            const row = oralRecord(item, session, until);
            if (row && row.stamp <= until) observations.push(row);
          }
          continue;
        }
      } catch (_) { /* A damaged payload cannot supply a rate. */ }
    }
    total += Number(session.items_total || 0);
    first += Number(session.items_first_try || 0);
  }
  const latest = {}, seen = new Set(), weekly = Array(6).fill(null);
  observations.sort((a, b) => a.stamp - b.stamp);
  for (const row of observations) {
    // A repeat from another device is practice, even when both said first.
    if (row.form && row.use === 'first' && seen.has(row.form)) {
      if (seen.has(row.form + '/' + row.stamp)) continue;
      row.use = 'reread';
    }
    if (row.form) { seen.add(row.form); seen.add(row.form + '/' + row.stamp); }
    latest[row.use] = row;
    const age = Math.floor((until - row.stamp) / (7 * 86400000));
    if (row.use === 'first' && age >= 0 && age < 6) weekly[5 - age] = row.rate;
  }
  return { total, first, latest, weekly };
}

function districtJson(object) {
  return JSON.stringify(object, (k, v) => {
    if (k === 'oralClips' || k === 'writingDrafts' || k === 'cerDrafts') return undefined;
    if (k === 'dataUrl' && typeof v === 'string' && /^data:audio\//i.test(v)) return undefined;
    return v;
  });
}

function parseStepFromSession(sessionObj) {
  let maxStep = 0;
  const items = Array.isArray(sessionObj && sessionObj.items) ? sessionObj.items : [];
  for (const it of items) {
    const raw = String(it.target || it.itemId || it.sound || it.missed_sound || it.missedSound || '');
    const m = /step[_\s-]?(\d+)/i.exec(raw);
    if (m) maxStep = Math.max(maxStep, Math.min(16, Number(m[1]) || 0));
  }
  if (sessionObj && sessionObj.score && sessionObj.score.measure === 'guided_pathway') {
    maxStep = Math.max(maxStep, Math.min(16, Math.round(Number(sessionObj.score.value) || 0)));
  }
  const titleM = /step\s+(\d+)/i.exec(String((sessionObj && (sessionObj.lessonTitle || sessionObj.title)) || ''));
  if (titleM) maxStep = Math.max(maxStep, Math.min(16, Number(titleM[1]) || 0));
  return maxStep;
}

function extractNeedsTeacher(sessionObj) {
  const out = [];
  const seen = new Set();
  const items = Array.isArray(sessionObj && sessionObj.items) ? sessionObj.items : [];
  for (const it of items) {
    const act = String(it.activity || '').toLowerCase();
    const tk = String(it.teach_kind || it.teachKind || '').toLowerCase();
    if (act !== 'pathway_needs_teacher' && tk !== 'needs_teacher') continue;
    const raw = String(it.missed_sound || it.missedSound || it.target || it.itemId || it.sound || '');
    const m = /step[_\s-]?(\d+)/i.exec(raw);
    const step = m ? Math.max(1, Math.min(16, Number(m[1]) || 1)) : 1;
    const skillCode = raw.replace(/^step[_\s-]?\d+[:_]?/i, '') || cleanCode(it.word || 'pattern');
    const key = 'step' + step + ':' + skillCode;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({
      id: key,
      step,
      skillCode,
      skillName: skillCode.replace(/_/g, ' '),
      word: cleanText(it.word, 40),
      l1Note: cleanText(it.l1_transfer || it.l1TransferNote || '', 180),
    });
  }
  return out;
}

function diLinkForGroup(step, words) {
  const s = Math.max(1, Math.min(16, Number(step) || 1));
  const info = DI_STUDIOS_BY_STEP[s] || DI_STUDIOS_BY_STEP[3];
  const uniqueWords = [...new Set((words || []).filter(Boolean))].slice(0, 10);
  if (s > 2 && uniqueWords.length) {
    return {
      href: info.href + '#words=' + encodeURIComponent(uniqueWords.join(',')),
      label: info.label,
    };
  }
  return { href: info.href, label: info.label };
}

class DistrictHubStore {
  constructor(dbPath, options = {}) {
    this.dbPath = dbPath || ':memory:';
    this.pseudonymousOnly = Boolean(options.pseudonymousOnly);
    this.db = new DatabaseSync(this.dbPath);
    this._initSchema();
  }

  _initSchema() {
    this.db.exec(`
      PRAGMA journal_mode = WAL;
      PRAGMA foreign_keys = ON;

      CREATE TABLE IF NOT EXISTS schools (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS classes (
        id TEXT PRIMARY KEY,
        school_id TEXT NOT NULL,
        name TEXT NOT NULL,
        teacher_id TEXT NOT NULL DEFAULT '',
        grade_band TEXT NOT NULL DEFAULT 'K-5',
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS students (
        code TEXT PRIMARY KEY,
        school_id TEXT NOT NULL,
        class_id TEXT NOT NULL,
        display_alias TEXT NOT NULL DEFAULT '',
        weekly_goal_min INTEGER NOT NULL DEFAULT 45,
        initial_step INTEGER NOT NULL DEFAULT 1,
        current_step INTEGER NOT NULL DEFAULT 1,
        secondary_track TEXT NOT NULL DEFAULT '',
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS backpacks (
        student_code TEXT PRIMARY KEY,
        backpack_json TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS sessions (
        session_id TEXT PRIMARY KEY,
        student_code TEXT NOT NULL,
        school_id TEXT NOT NULL DEFAULT '',
        class_id TEXT NOT NULL DEFAULT '',
        measure TEXT NOT NULL DEFAULT '',
        title TEXT NOT NULL DEFAULT '',
        started_local TEXT NOT NULL DEFAULT '',
        finished_local TEXT NOT NULL DEFAULT '',
        active_ms INTEGER NOT NULL DEFAULT 0,
        items_total INTEGER NOT NULL DEFAULT 0,
        items_first_try INTEGER NOT NULL DEFAULT 0,
        items_correct INTEGER NOT NULL DEFAULT 0,
        highest_step INTEGER NOT NULL DEFAULT 0,
        needs_teacher_json TEXT NOT NULL DEFAULT '[]',
        payload_json TEXT NOT NULL,
        received_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS teacher_overrides (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        student_code TEXT NOT NULL,
        actor_id TEXT NOT NULL,
        action TEXT NOT NULL,
        payload_json TEXT NOT NULL,
        created_at TEXT NOT NULL,
        applied_at TEXT NOT NULL DEFAULT ''
      );

      CREATE TABLE IF NOT EXISTS audit_log (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        actor_id TEXT NOT NULL,
        role TEXT NOT NULL,
        action TEXT NOT NULL,
        target TEXT NOT NULL,
        details_json TEXT NOT NULL DEFAULT '{}',
        created_at TEXT NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_students_class ON students(class_id);
      CREATE INDEX IF NOT EXISTS idx_students_school ON students(school_id);
      CREATE INDEX IF NOT EXISTS idx_sessions_student ON sessions(student_code);
      CREATE INDEX IF NOT EXISTS idx_sessions_class ON sessions(class_id);

      CREATE TABLE IF NOT EXISTS student_sync_tokens (
        token_hash TEXT PRIMARY KEY,
        student_code TEXT NOT NULL,
        school_id TEXT NOT NULL,
        class_id TEXT NOT NULL,
        expires_at TEXT NOT NULL,
        revoked INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_sync_tokens_student ON student_sync_tokens(student_code);
    `);
  }

  close() {
    this.db.close();
  }

  logAudit(actorId, role, action, target, details = {}) {
    this.db.prepare(
      'INSERT INTO audit_log (actor_id, role, action, target, details_json, created_at) VALUES (?, ?, ?, ?, ?, ?)'
    ).run(
      cleanText(actorId || 'system', 80),
      cleanText(role || 'system', 32),
      cleanText(action, 64),
      cleanText(target, 80),
      JSON.stringify(details || {}),
      isoNow()
    );
  }

  getAuditLog(limit = 50) {
    const cap = Math.max(1, Math.min(500, Number(limit) || 50));
    return this.db.prepare('SELECT * FROM audit_log ORDER BY id DESC LIMIT ?').all(cap);
  }

  importRoster(roster, actor = { id: 'admin', role: 'district_admin' }) {
    const now = isoNow();
    const schools = Array.isArray(roster && roster.schools) ? roster.schools : [];
    const classes = Array.isArray(roster && roster.classes) ? roster.classes : [];
    const students = Array.isArray(roster && roster.students) ? roster.students : [];

    const upSchool = this.db.prepare(
      'INSERT INTO schools (id, name, created_at) VALUES (?, ?, ?) ON CONFLICT(id) DO UPDATE SET name = excluded.name'
    );
    const ensureSchool = this.db.prepare(
      'INSERT OR IGNORE INTO schools (id, name, created_at) VALUES (?, ?, ?)'
    );
    const upClass = this.db.prepare(
      'INSERT INTO classes (id, school_id, name, teacher_id, grade_band, created_at) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET school_id = excluded.school_id, name = excluded.name, teacher_id = excluded.teacher_id, grade_band = excluded.grade_band'
    );
    const upStudent = this.db.prepare(
      'INSERT INTO students (code, school_id, class_id, display_alias, weekly_goal_min, initial_step, current_step, secondary_track, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(code) DO UPDATE SET school_id = excluded.school_id, class_id = excluded.class_id, display_alias = excluded.display_alias, weekly_goal_min = excluded.weekly_goal_min, updated_at = excluded.updated_at'
    );

    let sCount = 0;
    let cCount = 0;
    let stCount = 0;

    for (const s of schools) {
      const id = cleanCode(s.id);
      if (!id) continue;
      upSchool.run(id, cleanText(s.name || id, 120), now);
      sCount += 1;
    }
    for (const c of classes) {
      const id = cleanCode(c.id);
      const schoolId = cleanCode(c.schoolId || c.school_id || 'default_school');
      if (!id) continue;
      ensureSchool.run(schoolId, cleanText(c.schoolName || schoolId, 120), now);
      upClass.run(id, schoolId, cleanText(c.name || id, 120), cleanText(c.teacherId || c.teacher_id || '', 80), cleanText(c.gradeBand || c.grade_band || 'K-5', 24), now);
      cCount += 1;
    }
    for (const st of students) {
      const code = cleanCode(st.code || st.learnerCode || st.studentCode);
      if (!code) continue;
      const schoolId = cleanCode(st.schoolId || st.school_id || 'default_school');
      const classId = cleanCode(st.classId || st.class_id || 'default_class');
      const alias = this.pseudonymousOnly ? code : cleanText(st.displayAlias || st.alias || code, 80);
      const goalMin = Math.max(15, Math.min(120, Math.round(Number(st.weeklyGoalMin || st.weekly_goal_min) || 45)));
      const step = Math.max(1, Math.min(16, Math.round(Number(st.currentStep || st.current_step) || 1)));
      const initStep = Math.max(1, Math.min(16, Math.round(Number(st.initialStep || st.initial_step) || step)));
      const track = cleanText(st.secondaryTrack || st.secondary_track || '', 24);
      upStudent.run(code, schoolId, classId, alias, goalMin, initStep, step, track, now, now);
      stCount += 1;
    }

    this.logAudit(actor.id, actor.role, 'roster_import', 'district', { schools: sCount, classes: cCount, students: stCount, pseudonymousOnly: this.pseudonymousOnly });
    return { schools: sCount, classes: cCount, students: stCount };
  }

  listClasses(scope = {}) {
    if (scope.schoolId) {
      return this.db.prepare('SELECT * FROM classes WHERE school_id = ? ORDER BY name').all(cleanCode(scope.schoolId));
    }
    if (scope.teacherId) {
      return this.db.prepare('SELECT * FROM classes WHERE teacher_id = ? ORDER BY name').all(cleanText(scope.teacherId, 80));
    }
    return this.db.prepare('SELECT * FROM classes ORDER BY school_id, name').all();
  }

  getClassById(classId) {
    return this.db.prepare('SELECT * FROM classes WHERE id = ?').get(cleanCode(classId)) || null;
  }

  getStudent(code) {
    return this.db.prepare('SELECT * FROM students WHERE code = ?').get(cleanCode(code)) || null;
  }

  upsertSession(sessionObj, meta = {}, actor = { id: 'student', role: 'student' }) {
    if (!sessionObj || typeof sessionObj !== 'object') {
      throw new Error('Session payload must be a JSON object.');
    }
    const learnerCode = cleanCode(sessionObj.learner || sessionObj.learnerName || meta.studentCode);
    if (!learnerCode) throw new Error('Session payload must include a learner code.');
    const sessionId = cleanCode(sessionObj.sessionId || (learnerCode + '_' + (sessionObj.finishedLocal || Date.now())));
    const now = isoNow();

    // A reading window is saved repeatedly. A delayed receipt cannot replace later work.
    const existing = this.db.prepare('SELECT student_code, payload_json FROM sessions WHERE session_id = ?').get(sessionId);
    if (existing) {
      if (existing.student_code !== learnerCode) throw new Error('That session belongs to a different reader.');
      const prior = safeParseJson(existing.payload_json || '{}');
      if (Number.isSafeInteger(prior.returnSequence) &&
          (!Number.isSafeInteger(sessionObj.returnSequence) || sessionObj.returnSequence < prior.returnSequence)) {
        return { ok: true, sessionId, studentCode: learnerCode, deduplicated: true, superseded: true };
      }
    }

    // Ensure student record exists (auto-enrolls cleanly into specified/default class if new)
    let student = this.getStudent(learnerCode);
    const schoolId = cleanCode((student && student.school_id) || meta.schoolId || 'default_school');
    const classId = cleanCode((student && student.class_id) || meta.classId || 'default_class');
    if (!student) {
      this.importRoster({
        schools: [{ id: schoolId, name: schoolId }],
        classes: [{ id: classId, schoolId, name: classId }],
        students: [{ code: learnerCode, schoolId, classId }],
      }, actor);
      student = this.getStudent(learnerCode);
    }

    const items = Array.isArray(sessionObj.items) ? sessionObj.items : [];
    const { total: itemsTotal, correct: itemsCorrect, first: itemsFirstTry } = readingCounts(items);
    const highestStep = parseStepFromSession(sessionObj);
    const alerts = extractNeedsTeacher(sessionObj);
    const activeMs = Math.max(0, Math.round(Number(sessionObj.activeMs || sessionObj.durationMs) || 0));
    const measure = cleanText((sessionObj.packet && sessionObj.packet.measure) || sessionObj.measure || '', 48);
    const title = cleanText(sessionObj.lessonTitle || sessionObj.title || 'Reading session', 140);

    // Idempotent insert/update on session_id so offline sync retries never double-count!
    this.db.prepare(`
      INSERT INTO sessions (
        session_id, student_code, school_id, class_id, measure, title,
        started_local, finished_local, active_ms, items_total, items_first_try,
        items_correct, highest_step, needs_teacher_json, payload_json, received_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(session_id) DO UPDATE SET
        finished_local = excluded.finished_local,
        active_ms = excluded.active_ms,
        items_total = excluded.items_total,
        items_first_try = excluded.items_first_try,
        items_correct = excluded.items_correct,
        highest_step = excluded.highest_step,
        needs_teacher_json = excluded.needs_teacher_json,
        payload_json = excluded.payload_json,
        received_at = excluded.received_at
    `).run(
      sessionId, learnerCode, schoolId, classId, measure, title,
      cleanText(sessionObj.startedLocal || now, 40),
      cleanText(sessionObj.finishedLocal || now, 40),
      activeMs, itemsTotal, itemsFirstTry, itemsCorrect, highestStep,
      JSON.stringify(alerts), districtJson(sessionObj), now
    );

    if (highestStep > 0 && highestStep > Number(student.current_step || 1)) {
      this.db.prepare('UPDATE students SET current_step = ?, updated_at = ? WHERE code = ?')
        .run(highestStep, now, learnerCode);
    }

    if (meta.backpack && typeof meta.backpack === 'object') {
      this.saveBackpack(learnerCode, meta.backpack, actor);
    }

    this.logAudit(actor.id, actor.role, existing ? 'session_dedup_update' : 'session_ingest', learnerCode, {
      sessionId, measure, itemsTotal, alertsCount: alerts.length,
    });
    return {
      ok: true,
      sessionId,
      deduplicated: Boolean(existing),
      studentCode: learnerCode,
      alertsFound: alerts.length,
    };
  }

  markOverridesApplied(studentCode, overrideIds = null) {
    const code = cleanCode(studentCode);
    if (!code) return 0;
    const now = isoNow();
    if (Array.isArray(overrideIds) && overrideIds.length) {
      let count = 0;
      const stmt = this.db.prepare("UPDATE teacher_overrides SET applied_at = ? WHERE student_code = ? AND id = ? AND applied_at = ''");
      for (const rawId of overrideIds) {
        const numId = Number(rawId);
        if (!Number.isInteger(numId) || numId <= 0) continue;
        const r = stmt.run(now, code, numId);
        count += Number(r && r.changes) || 0;
      }
      return count;
    }
    const res = this.db.prepare("UPDATE teacher_overrides SET applied_at = ? WHERE student_code = ? AND applied_at = ''").run(now, code);
    return Number(res && res.changes) || 0;
  }

  getRecentOverrides(studentCode, limit = 10) {
    const code = cleanCode(studentCode);
    const cap = Math.max(1, Math.min(50, Number(limit) || 10));
    return this.db.prepare(
      'SELECT id, action, payload_json, created_at, applied_at FROM teacher_overrides WHERE student_code = ? ORDER BY id DESC LIMIT ?'
    ).all(code, cap).map((r) => {
      const appliedAt = String(r.applied_at || '').trim();
      return {
        id: r.id,
        action: r.action,
        payload: safeParseJson(r.payload_json || '{}'),
        createdAt: r.created_at,
        appliedAt,
        status: appliedAt ? 'applied' : 'pending',
      };
    });
  }

  saveBackpack(studentCode, backpackObj, actor = { id: 'student', role: 'student' }, options = {}) {
    const code = cleanCode(studentCode);
    if (!code) throw new Error('Student code required.');
    const now = isoNow();
    const json = districtJson(typeof backpackObj === 'string' ? safeParseJson(backpackObj) : backpackObj || {});
    this.db.prepare(
      'INSERT INTO backpacks (student_code, backpack_json, updated_at) VALUES (?, ?, ?) ON CONFLICT(student_code) DO UPDATE SET backpack_json = excluded.backpack_json, updated_at = excluded.updated_at'
    ).run(code, json, now);

    // Sync current step / secondary track onto student summary row if present
    try {
      const parsed = typeof backpackObj === 'string' ? safeParseJson(backpackObj) : backpackObj;
      if (parsed && parsed.currentStep) {
        const st = Math.max(1, Math.min(16, Math.round(Number(parsed.currentStep) || 1)));
        const sec = parsed.secondaryHandoff && parsed.secondaryHandoff.track ? cleanText(parsed.secondaryHandoff.track, 24) : '';
        const goal = parsed.weeklyGoalMin ? Math.max(15, Math.min(120, Math.round(Number(parsed.weeklyGoalMin)))) : null;
        if (goal) {
          this.db.prepare('UPDATE students SET current_step = ?, secondary_track = ?, weekly_goal_min = ?, updated_at = ? WHERE code = ?')
            .run(st, sec, goal, now, code);
        } else {
          this.db.prepare('UPDATE students SET current_step = ?, secondary_track = ?, updated_at = ? WHERE code = ?')
            .run(st, sec, now, code);
        }
      }
    } catch (_) {}

    const ids = (options && Array.isArray(options.appliedOverrideIds) && options.appliedOverrideIds.length)
      ? options.appliedOverrideIds
      : null;
    const overridesApplied = this.markOverridesApplied(code, ids);
    this.logAudit(actor.id, actor.role, 'backpack_save', code, { overridesApplied });
    return { ok: true, studentCode: code, updatedAt: now, overridesApplied };
  }

  getBackpack(studentCode) {
    const code = cleanCode(studentCode);
    const row = this.db.prepare('SELECT backpack_json, updated_at FROM backpacks WHERE student_code = ?').get(code);
    const overrides = this.db.prepare(
      "SELECT id, action, payload_json, created_at FROM teacher_overrides WHERE student_code = ? AND applied_at = '' ORDER BY id ASC"
    ).all(code).map((r) => ({
      id: r.id,
      action: r.action,
      payload: safeParseJson(r.payload_json || '{}'),
      createdAt: r.created_at,
    }));
    let backpack = null;
    if (row && row.backpack_json) {
      try { backpack = safeParseJson(districtJson(safeParseJson(row.backpack_json))); } catch (_) {}
    }
    return {
      studentCode: code,
      backpack,
      updatedAt: row ? row.updated_at : null,
      pendingOverrides: overrides,
    };
  }

  applyOverride(studentCode, override, actor = { id: 'teacher', role: 'teacher' }) {
    const code = cleanCode(studentCode);
    const student = this.getStudent(code);
    if (!student) throw new Error('Student not found: ' + code);
    const now = isoNow();
    const action = cleanText(override && override.action, 40);
    if (!['set_step', 'set_weekly_goal', 'mark_retaught', 'set_accommodations'].includes(action)) {
      throw new Error('Unsupported override action: ' + action);
    }

    let storedPayload = override;
    let accommodations = null;
    if (action === 'set_step') {
      const nextStep = Math.max(1, Math.min(16, Math.round(Number(override.step) || 1)));
      this.db.prepare('UPDATE students SET current_step = ?, updated_at = ? WHERE code = ?').run(nextStep, now, code);
      storedPayload = { action: 'set_step', step: nextStep };
    } else if (action === 'set_weekly_goal') {
      const nextGoal = Math.max(15, Math.min(120, Math.round(Number(override.weeklyGoalMin) || 45)));
      this.db.prepare('UPDATE students SET weekly_goal_min = ?, updated_at = ? WHERE code = ?').run(nextGoal, now, code);
      storedPayload = { action: 'set_weekly_goal', weeklyGoalMin: nextGoal };
    } else if (action === 'mark_retaught') {
      // Remove matching alert from stored session alert caches for this student so teacher queue clears cleanly
      const alertId = cleanText(override.alertId || '', 80);
      const rows = this.db.prepare('SELECT session_id, needs_teacher_json FROM sessions WHERE student_code = ?').all(code);
      const upd = this.db.prepare('UPDATE sessions SET needs_teacher_json = ? WHERE session_id = ?');
      for (const r of rows) {
        let arr = [];
        try { arr = safeParseJson(r.needs_teacher_json || '[]'); } catch (_) {}
        const filtered = arr.filter((a) => a.id !== alertId);
        if (filtered.length !== arr.length) upd.run(JSON.stringify(filtered), r.session_id);
      }
      storedPayload = { action: 'mark_retaught', alertId };
    } else if (action === 'set_accommodations') {
      const allowedLangs = new Set(['en', 'es', 'fr', 'zh', 'ar', 'vi', 'pt', 'ht', 'so', 'ru', 'uk']);
      const rawLang = String(override.homeLanguage == null ? '' : override.homeLanguage).trim().toLowerCase();
      const homeLanguage = allowedLangs.has(rawLang) ? rawLang : '';
      const untimedMode = Boolean(override.untimedMode);
      accommodations = { untimedMode, homeLanguage };
      storedPayload = { action: 'set_accommodations', untimedMode, homeLanguage };
      this.db.prepare('UPDATE students SET updated_at = ? WHERE code = ?').run(now, code);
    }

    this.db.prepare(
      'INSERT INTO teacher_overrides (student_code, actor_id, action, payload_json, created_at) VALUES (?, ?, ?, ?, ?)'
    ).run(code, cleanText(actor.id, 80), action, JSON.stringify(storedPayload), now);

    this.logAudit(actor.id, actor.role, 'teacher_override_' + action, code, storedPayload);
    const out = { ok: true, studentCode: code, action, appliedAt: now };
    if (accommodations) out.accommodations = accommodations;
    return out;
  }

  issueStudentSyncToken(studentCode, options = {}, actor = { id: 'teacher', role: 'teacher' }) {
    const code = cleanCode(studentCode);
    const st = this.getStudent(code);
    if (!st) throw new Error('Student not found.');
    const ttlDays = Math.max(1, Math.min(30, Math.round(Number(options.ttlDays) || 7)));
    const nowMs = Date.now();
    const createdAt = new Date(nowMs).toISOString();
    const expiresAt = new Date(nowMs + ttlDays * 86400000).toISOString();
    // Opportunistically prune expired/revoked tokens so the table stays bounded all year
    this.db.prepare('DELETE FROM student_sync_tokens WHERE revoked = 1 OR expires_at <= ?').run(createdAt);
    const rawToken = 'st_' + crypto.randomBytes(24).toString('base64url');
    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
    this.db.prepare(
      'INSERT INTO student_sync_tokens (token_hash, student_code, school_id, class_id, expires_at, revoked, created_at) VALUES (?, ?, ?, ?, ?, 0, ?)'
    ).run(tokenHash, code, st.school_id, st.class_id, expiresAt, createdAt);
    this.logAudit(actor.id, actor.role, 'issue_sync_token', code, { ttlDays, expiresAt });
    return { ok: true, token: rawToken, studentCode: code, expiresAt, scope: 'ingest_only' };
  }

  verifyStudentSyncToken(rawToken, now = new Date()) {
    const raw = String(rawToken || '').trim();
    if (!raw || !raw.startsWith('st_')) return null;
    const tokenHash = crypto.createHash('sha256').update(raw).digest('hex');
    const row = this.db.prepare('SELECT * FROM student_sync_tokens WHERE token_hash = ?').get(tokenHash);
    if (!row || Number(row.revoked) !== 0) return null;
    const nowMs = now instanceof Date ? now.getTime() : Date.now();
    if (Date.parse(row.expires_at) <= nowMs) return null;
    if (!this.getStudent(row.student_code)) return null;
    return {
      id: row.student_code,
      role: 'student_ingest',
      schoolId: row.school_id,
      classIds: [row.class_id],
      studentCode: row.student_code,
    };
  }

  revokeStudentSyncTokens(studentCode, actor = { id: 'teacher', role: 'teacher' }) {
    const code = cleanCode(studentCode);
    const res = this.db.prepare('UPDATE student_sync_tokens SET revoked = 1 WHERE student_code = ? AND revoked = 0').run(code);
    this.logAudit(actor.id, actor.role, 'revoke_sync_tokens', code, { revokedCount: res.changes });
    return { ok: true, studentCode: code, revokedCount: res.changes };
  }

  deleteStudent(studentCode, actor = { id: 'admin', role: 'district_admin' }) {
    const code = cleanCode(studentCode);
    const s1 = this.db.prepare('DELETE FROM sessions WHERE student_code = ?').run(code);
    this.db.prepare('DELETE FROM backpacks WHERE student_code = ?').run(code);
    this.db.prepare('DELETE FROM teacher_overrides WHERE student_code = ?').run(code);
    const sTok = this.db.prepare('DELETE FROM student_sync_tokens WHERE student_code = ?').run(code);
    const s2 = this.db.prepare('DELETE FROM students WHERE code = ?').run(code);
    this.logAudit(actor.id, actor.role, 'student_hard_delete', code, {
      sessionsRemoved: s1.changes,
      tokensRemoved: sTok.changes,
      studentRemoved: s2.changes,
    });
    return { ok: true, studentCode: code, deleted: s2.changes > 0, sessionsRemoved: s1.changes, tokensRemoved: sTok.changes };
  }

  // ==================== CONSOLIDATED ANALYTICS (CLASS / SCHOOL / DISTRICT) ====================

  _buildStudentSummary(st, sessions, cutoffMs) {
    let weeklyMs = 0;
    let totalMs = 0;
    const observations = readingSummary(sessions, cutoffMs + 7 * 86400000);
    const { total: itemsTotal, first: itemsFirstTry, latest } = observations;
    let latestFinished = '';
    const activeAlertsMap = new Map();

    for (const s of sessions) {
      // A typing drill is separate from reading practice time and goals.
      if (s.measure === 'typing_drill') continue;
      totalMs += Number(s.active_ms || 0);
      const ts = Date.parse(s.finished_local || s.received_at || '') || Date.parse(s.received_at || '') || 0;
      if (ts >= cutoffMs) weeklyMs += Number(s.active_ms || 0);
      if ((s.finished_local || s.received_at) > latestFinished) latestFinished = s.finished_local || s.received_at;

      let alerts = [];
      try { alerts = safeParseJson(s.needs_teacher_json || '[]'); } catch (_) {}
      for (const a of alerts) {
        if (!activeAlertsMap.has(a.id)) activeAlertsMap.set(a.id, a);
      }
    }

    const weeklyMinutes = Math.round(weeklyMs / 60000);
    const goalMin = Number(st.weekly_goal_min || 45);
    const usagePct = goalMin > 0 ? Math.min(100, Math.round((weeklyMinutes / goalMin) * 100)) : 0;
    const usageStatus = usagePct >= 100 ? 'met' : (usagePct >= 50 ? 'on_track' : 'needs_minutes');
    const firstTryPct = itemsTotal > 0 ? Math.round((itemsFirstTry / itemsTotal) * 100) : null;

    return {
      code: st.code,
      displayAlias: this.pseudonymousOnly ? st.code : (st.display_alias || st.code),
      schoolId: st.school_id,
      classId: st.class_id,
      initialStep: Number(st.initial_step || 1),
      currentStep: Number(st.current_step || 1),
      stepsGained: Math.max(0, Number(st.current_step || 1) - Number(st.initial_step || 1)),
      latestWcpm: latest.first?.rate ?? null,
      latestOralAccuracy: latest.first?.accuracy ?? null,
      latestUntimedAccuracy: latest.untimed?.accuracy ?? null,
      oralObservations: latest,
      sixWeekWcpm: observations.weekly,
      secondaryTrack: st.secondary_track || '',
      weeklyMinutes,
      weeklyGoalMin: goalMin,
      usagePct,
      usageStatus,
      supportGroup: activeAlertsMap.size >= 2
        ? 'specialist_checkin'
        : (activeAlertsMap.size === 1
          ? 'targeted_5min_di'
          : (usageStatus === 'needs_minutes' ? 'boost_minutes' : 'on_pace')),
      totalMinutes: Math.round(totalMs / 60000),
      sessionCount: sessions.length,
      itemsTotal,
      firstTryPct,
      latestFinished,
      needsTeacherAlerts: [...activeAlertsMap.values()],
    };
  }

  getStudentDetail(studentCode, now = new Date()) {
    const code = cleanCode(studentCode);
    const st = this.getStudent(code);
    if (!st) return null;
    const nowMs = now instanceof Date ? now.getTime() : Date.now();
    const cutoffMs = nowMs - 7 * 86400000;
    const sessions = this.db.prepare("SELECT * FROM sessions WHERE student_code = ? AND measure <> 'typing_drill' ORDER BY received_at DESC, rowid DESC").all(code);
    const drill = this.db.prepare("SELECT payload_json, active_ms FROM sessions WHERE student_code = ? AND measure = 'typing_drill' ORDER BY finished_local DESC LIMIT 1").get(code);
    let latestTyping = null;
    if (drill) {
      try {
        const m = safeParseJson(drill.payload_json).typingMetrics;
        if (m && Number.isInteger(m.accuracyPct) && m.accuracyPct >= 0 && m.accuracyPct <= 100) {
          latestTyping = { accuracyPct: m.accuracyPct, durationSec: Math.round(drill.active_ms / 1000),
            wpm: m.metricComparable === true && Number.isInteger(m.wpm) && m.wpm >= 0 ? m.wpm : null };
        }
      } catch (_) { /* A malformed drill cannot replace reading evidence. */ }
    }
    const summary = this._buildStudentSummary(st, sessions, cutoffMs);

    // 6-week rolling active minutes, highest step, and latest Oral WCPM [5w ago ... this week]
    const sixWeekMinutes = [0, 0, 0, 0, 0, 0];
    const sixWeekSteps = [null, null, null, null, null, null];
    const sixWeekWcpm = summary.sixWeekWcpm;
    for (const s of sessions) {
      const ts = Date.parse(s.finished_local || s.received_at || '') || Date.parse(s.received_at || '') || 0;
      const ageDays = Math.floor((nowMs - ts) / 86400000);
      if (ageDays >= 0 && ageDays < 42) {
        const bucket = 5 - Math.floor(ageDays / 7);
        sixWeekMinutes[bucket] += Math.round(Number(s.active_ms || 0) / 60000);
        const hs = Number(s.highest_step || 0);
        if (hs > 0 && (sixWeekSteps[bucket] == null || hs > sixWeekSteps[bucket])) {
          sixWeekSteps[bucket] = hs;
        }
      }
    }
    const weeklySeries = sixWeekMinutes.slice(2);

    const bp = this.getBackpack(code);
    const recentSessions = sessions.slice(0, 10).map((s) => ({
      sessionId: s.session_id,
      title: s.title,
      measure: s.measure,
      finishedLocal: s.finished_local,
      activeMinutes: Math.round(Number(s.active_ms || 0) / 60000),
      itemsTotal: s.items_total,
      itemsFirstTry: s.items_first_try,
      highestStep: s.highest_step,
    }));

    return {
      student: summary,
      latestTyping,
      weeklySeries,
      sixWeekMinutes,
      sixWeekSteps,
      sixWeekWcpm,
      recentSessions,
      pendingOverrides: bp.pendingOverrides || [],
      recentOverrides: this.getRecentOverrides(code, 10),
      hasBackpack: Boolean(bp.backpack),
    };
  }

  getGrowthDashboard(scope = {}, now = new Date()) {
    const nowMs = now instanceof Date ? now.getTime() : Date.now();
    const cutoffMs = nowMs - 7 * 86400000;
    let students;
    let sessions;
    if (scope.schoolId) {
      const sid = cleanCode(scope.schoolId);
      students = this.db.prepare('SELECT * FROM students WHERE school_id = ? ORDER BY code').all(sid);
      sessions = this.db.prepare('SELECT * FROM sessions WHERE school_id = ?').all(sid);
    } else if (scope.classId) {
      const cid = cleanCode(scope.classId);
      students = this.db.prepare('SELECT * FROM students WHERE class_id = ? ORDER BY code').all(cid);
      sessions = this.db.prepare('SELECT * FROM sessions WHERE class_id = ?').all(cid);
    } else {
      students = this.db.prepare('SELECT * FROM students ORDER BY school_id, class_id, code').all();
      sessions = this.db.prepare('SELECT * FROM sessions').all();
    }

    const byStudent = new Map();
    for (const s of sessions) {
      if (!byStudent.has(s.student_code)) byStudent.set(s.student_code, []);
      byStudent.get(s.student_code).push(s);
    }
    const rows = students.map((st) => this._buildStudentSummary(st, byStudent.get(st.code) || [], cutoffMs));
    const supportCounts = { on_pace: 0, boost_minutes: 0, targeted_5min_di: 0, specialist_checkin: 0 };
    let totalStepsGained = 0;
    for (const r of rows) {
      supportCounts[r.supportGroup] = (supportCounts[r.supportGroup] || 0) + 1;
      totalStepsGained += r.stepsGained;
    }

    const month = (now instanceof Date ? now : new Date()).getMonth() + 1;
    const benchmarkWindow = month >= 8 && month <= 11 ? 'Fall' : (month >= 3 && month <= 7 ? 'Spring' : 'Winter');

    return {
      benchmarkWindow,
      studentCount: rows.length,
      totalStepsGained,
      avgStepsGained: rows.length ? Number((totalStepsGained / rows.length).toFixed(2)) : 0,
      supportCounts,
      students: rows,
      disclaimer: 'Criterion-referenced instructional support grouping — not a standardized norm or formal diagnosis.',
    };
  }

  exportRtiCsv(scope = {}, now = new Date()) {
    const board = this.getGrowthDashboard(scope, now);
    const header = ['learner_code', 'school_id', 'class_id', 'benchmark_window', 'initial_step', 'current_step', 'steps_gained', 'weekly_minutes', 'weekly_goal_min', 'first_try_pct', 'active_alerts', 'support_group'];
    const esc = (v) => {
      let s = String(v == null ? '' : v);
      if (/^[=+@\t\r]|^-(?!\d+(?:\.\d+)?$)/.test(s)) s = "'" + s;
      return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
    };
    const lines = [header.join(',')];
    for (const r of board.students) {
      lines.push([
        r.code, r.schoolId, r.classId, board.benchmarkWindow,
        r.initialStep, r.currentStep, r.stepsGained,
        r.weeklyMinutes, r.weeklyGoalMin,
        r.firstTryPct == null ? '' : r.firstTryPct,
        r.needsTeacherAlerts.length, r.supportGroup,
      ].map(esc).join(','));
    }
    return lines.join('\n') + '\n';
  }

  _groupSkillAlerts(studentSummaries) {
    const groups = new Map();
    for (const st of studentSummaries) {
      for (const al of st.needsTeacherAlerts) {
        if (!groups.has(al.id)) {
          groups.set(al.id, {
            id: al.id,
            step: al.step,
            skillCode: al.skillCode,
            skillName: al.skillName,
            students: [],
            words: [],
            l1Notes: [],
          });
        }
        const g = groups.get(al.id);
        if (!g.students.some((x) => x.code === st.code)) {
          g.students.push({ code: st.code, displayAlias: st.displayAlias });
        }
        if (al.word && !g.words.includes(al.word)) g.words.push(al.word);
        if (al.l1Note && !g.l1Notes.includes(al.l1Note)) g.l1Notes.push(al.l1Note);
      }
    }
    return [...groups.values()]
      .sort((a, b) => b.students.length - a.students.length || a.step - b.step)
      .map((g) => {
        const di = diLinkForGroup(g.step, g.words);
        const learnerCodes = g.students.map((x) => x.code).join(',');
        return {
          ...g,
          diStudioHref: di.href,
          diStudioLabel: di.label,
          skillBuilderHref: 'packets-pathway.html#step=' + g.step + '&builder=1',
          weekPlannerHref: 'packets-week-planner.html#learners=' + encodeURIComponent(learnerCodes),
          oralCheckHref: 'packets-literacy-cbm.html',
        };
      });
  }

  getClassDashboard(classId, now = new Date()) {
    const cls = this.getClassById(classId);
    if (!cls) return null;
    const cutoffMs = (now instanceof Date ? now.getTime() : Date.now()) - 7 * 86400000;
    const students = this.db.prepare('SELECT * FROM students WHERE class_id = ? ORDER BY code').all(cls.id);
    const sessions = this.db.prepare('SELECT * FROM sessions WHERE class_id = ?').all(cls.id);
    const byStudent = new Map();
    for (const s of sessions) {
      if (!byStudent.has(s.student_code)) byStudent.set(s.student_code, []);
      byStudent.get(s.student_code).push(s);
    }

    const rows = students.map((st) => this._buildStudentSummary(st, byStudent.get(st.code) || [], cutoffMs));
    const skillGroups = this._groupSkillAlerts(rows);
    const metCount = rows.filter((r) => r.usageStatus === 'met').length;
    const onTrackCount = rows.filter((r) => r.usageStatus === 'on_track').length;
    const needsMinCount = rows.filter((r) => r.usageStatus === 'needs_minutes').length;

    return {
      scope: 'class',
      classInfo: cls,
      studentCount: rows.length,
      usageSummary: {
        met: metCount,
        onTrack: onTrackCount,
        needsMinutes: needsMinCount,
        metPct: rows.length ? Math.round((metCount / rows.length) * 100) : 0,
      },
      skillGroups,
      students: rows,
      disclaimer: 'District-hosted instructional monitoring — criterion-referenced practice progress, not a standardized test or school grade.',
    };
  }

  getSchoolDashboard(schoolId, now = new Date()) {
    const sid = cleanCode(schoolId);
    const school = this.db.prepare('SELECT * FROM schools WHERE id = ?').get(sid);
    if (!school) return null;
    const cutoffMs = (now instanceof Date ? now.getTime() : Date.now()) - 7 * 86400000;
    const classes = this.db.prepare('SELECT * FROM classes WHERE school_id = ? ORDER BY name').all(sid);
    const students = this.db.prepare('SELECT * FROM students WHERE school_id = ? ORDER BY code').all(sid);
    const sessions = this.db.prepare('SELECT * FROM sessions WHERE school_id = ?').all(sid);
    const byStudent = new Map();
    for (const s of sessions) {
      if (!byStudent.has(s.student_code)) byStudent.set(s.student_code, []);
      byStudent.get(s.student_code).push(s);
    }

    const rows = students.map((st) => this._buildStudentSummary(st, byStudent.get(st.code) || [], cutoffMs));
    const stepDistribution = {};
    for (let i = 1; i <= 16; i += 1) stepDistribution[i] = 0;
    rows.forEach((r) => { stepDistribution[r.currentStep] = (stepDistribution[r.currentStep] || 0) + 1; });

    const metCount = rows.filter((r) => r.usageStatus === 'met').length;
    const activeAlerts = rows.reduce((acc, r) => acc + r.needsTeacherAlerts.length, 0);

    return {
      scope: 'school',
      school,
      classCount: classes.length,
      studentCount: rows.length,
      usageMetPct: rows.length ? Math.round((metCount / rows.length) * 100) : 0,
      activeAlerts,
      stepDistribution,
      topSkillGroups: this._groupSkillAlerts(rows).slice(0, 8),
      classes: classes.map((c) => {
        const cRows = rows.filter((r) => r.classId === c.id);
        const cMet = cRows.filter((r) => r.usageStatus === 'met').length;
        return {
          id: c.id,
          name: c.name,
          teacherId: c.teacher_id,
          gradeBand: c.grade_band,
          studentCount: cRows.length,
          usageMetPct: cRows.length ? Math.round((cMet / cRows.length) * 100) : 0,
          activeAlerts: cRows.reduce((acc, r) => acc + r.needsTeacherAlerts.length, 0),
        };
      }),
      disclaimer: 'District-hosted instructional monitoring — criterion-referenced practice progress, not a standardized test or school grade.',
    };
  }

  getDistrictDashboard(now = new Date()) {
    const schools = this.db.prepare('SELECT * FROM schools ORDER BY name').all();
    const schoolBoards = schools.map((s) => this.getSchoolDashboard(s.id, now)).filter(Boolean);
    const totalStudents = schoolBoards.reduce((a, b) => a + b.studentCount, 0);
    const totalMet = schoolBoards.reduce((a, b) => a + Math.round((b.usageMetPct / 100) * b.studentCount), 0);
    const totalAlerts = schoolBoards.reduce((a, b) => a + b.activeAlerts, 0);
    const stepDistribution = {};
    for (let i = 1; i <= 16; i += 1) {
      stepDistribution[i] = schoolBoards.reduce((a, b) => a + (b.stepDistribution[i] || 0), 0);
    }

    return {
      scope: 'district',
      schoolCount: schoolBoards.length,
      studentCount: totalStudents,
      usageMetPct: totalStudents ? Math.round((totalMet / totalStudents) * 100) : 0,
      activeAlerts: totalAlerts,
      stepDistribution,
      schools: schoolBoards.map((b) => ({
        id: b.school.id,
        name: b.school.name,
        classCount: b.classCount,
        studentCount: b.studentCount,
        usageMetPct: b.usageMetPct,
        activeAlerts: b.activeAlerts,
      })),
      disclaimer: 'District-hosted instructional monitoring — criterion-referenced practice progress, not a standardized test or school grade.',
    };
  }

  getClassPulse(classId, now = new Date()) {
    const dash = this.getClassDashboard(classId, now);
    if (!dash) return null;
    const nowMs = now instanceof Date ? now.getTime() : Date.now();
    const activeWindowMs = nowMs - 15 * 60 * 1000;
    const activeNow = [];
    const certificatesToPrint = [];
    const oralChecks = [];

    for (const st of dash.students || []) {
      const lastRaw = st.latestFinished || st.latestActivityAt || '';
      const lastTs = Date.parse(lastRaw) || 0;
      if (lastTs >= activeWindowMs) {
        activeNow.push({ code: st.code, displayAlias: st.displayAlias, step: st.currentStep, latestActivityAt: lastRaw });
      }
      if (Number(st.stepsGained || 0) > 0) {
        certificatesToPrint.push({ code: st.code, displayAlias: st.displayAlias, step: st.currentStep, stepsGained: st.stepsGained });
      }
      if (st.latestWcpm != null) {
        oralChecks.push({ code: st.code, displayAlias: st.displayAlias, wcpm: st.latestWcpm, accuracyPct: st.latestOralAccuracy });
      }
    }

    return {
      classId: dash.classInfo.id,
      className: dash.classInfo.name,
      checkedAt: isoNow(),
      activeNowCount: activeNow.length,
      activeNow,
      alertsWaiting: (dash.skillGroups || []).length,
      certificatesReadyCount: certificatesToPrint.length,
      certificatesToPrint,
      oralChecksCount: oralChecks.length,
      oralChecks,
    };
  }

  buildMtssDataPacket(schoolId = '', now = new Date()) {
    const schools = schoolId
      ? [this.db.prepare('SELECT * FROM schools WHERE id = ?').get(cleanCode(schoolId))].filter(Boolean)
      : this.db.prepare('SELECT * FROM schools ORDER BY name').all();
    const targetSchool = schools[0] || null;
    const schoolBoard = targetSchool ? this.getSchoolDashboard(targetSchool.id, now) : null;
    const growth = this.getGrowthDashboard(targetSchool ? { schoolId: targetSchool.id } : {}, now);
    const students = (growth && growth.students) || [];
    const oralList = students.filter((s) => s.latestWcpm != null);
    const avgWcpm = oralList.length
      ? Math.round(oralList.reduce((acc, s) => acc + Number(s.latestWcpm || 0), 0) / oralList.length)
      : null;
    const l1AlertCount = ((schoolBoard && schoolBoard.topSkillGroups) || []).reduce(
      (acc, g) => acc + (Array.isArray(g.l1Notes) && g.l1Notes.length
        ? (Array.isArray(g.students) ? g.students.length : Number(g.studentCount || 0))
        : 0),
      0
    );
    const coreCount = students.filter((s) => Number(s.currentStep || 1) <= 10).length;
    const powerUpCount = students.filter((s) => Number(s.currentStep || 1) >= 11).length;

    return {
      kind: 'alloflow-mtss-data-packet/1',
      generatedAt: isoNow(),
      districtName: this.districtName,
      schoolName: targetSchool ? targetSchool.name : 'All Connected Schools',
      studentCount: students.length,
      coreCount,
      powerUpCount,
      usageMetPct: schoolBoard ? schoolBoard.usageMetPct : 0,
      supportCounts: (growth && growth.supportCounts) || { on_pace: 0, boost_minutes: 0, targeted_5min_di: 0, specialist_checkin: 0 },
      crossClassDiGroups: (schoolBoard && schoolBoard.topSkillGroups) || [],
      specialistCheckInList: students
        .filter((s) => s.supportGroup === 'specialist_checkin')
        .map((s) => ({ code: s.code, displayAlias: s.displayAlias, step: s.currentStep, alerts: (s.needsTeacherAlerts || []).length, latestWcpm: s.latestWcpm })),
      oralFluencySummary: {
        loggedCount: oralList.length,
        avgWcpm,
      },
      l1EquityNote: l1AlertCount > 0
        ? (l1AlertCount + ' flagged sound pattern(s) match normal home-language (L1) phonological transfer. Try 3-minute contrastive listening before intensifying tier placement.')
        : 'Review multilingual learners\' home-language transfer notes before changing intervention tier.',
      disclaimer: 'Criterion-referenced MTSS data-team brief — informal instructional monitoring, not a standardized norm or formal diagnosis.',
    };
  }
}

module.exports = {
  DistrictHubStore,
  DI_STUDIOS_BY_STEP,
  parseStepFromSession,
  extractNeedsTeacher,
};
