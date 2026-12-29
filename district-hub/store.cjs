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
  12: { href: 'packets-sentence-teach.html', label: 'Academic Syntax DI Script' },
  13: { href: 'packets-morphology-teach.html', label: 'Greek Morpheme DI Script' },
  14: { href: 'packets-comprehension.html', label: 'Comprehension Craft DI Script' },
  15: { href: 'packets-sentence-teach.html', label: 'Argument & Syntax DI Script' },
  16: { href: 'packets-comprehension.html', label: 'Cross-Text Synthesis DI Script' },
};

const MATH_DI_STUDIOS_BY_STEP = {
  1: { href: 'packets-math-teach.html', label: 'Math Facts DI Script' },
  2: { href: 'packets-place-value-teach.html', label: 'Place Value & Regrouping DI Script' },
  3: { href: 'packets-number-line-teach.html', label: 'Open Number Line DI Script' },
  4: { href: 'packets-place-value-teach.html', label: 'Place Value & Regrouping DI Script' },
  5: { href: 'packets-area-model-teach.html', label: 'Multiplication Area Model DI Script' },
  6: { href: 'packets-area-model-teach.html', label: 'Multi-Digit Area Model DI Script' },
  7: { href: 'packets-fraction-teach.html', label: 'Fraction Comparison DI Script' },
  8: { href: 'packets-fraction-teach.html', label: 'Fraction Equivalence DI Script' },
  9: { href: 'packets-time-teach.html', label: 'Clocks & Elapsed Time DI Script' },
  10: { href: 'packets-balance-teach.html', label: 'Balance-Scale Equations DI Script' },
  11: { href: 'packets-number-line-teach.html', label: 'Signed Integers Number Line DI Script' },
  12: { href: 'packets-area-model-teach.html', label: 'Rational Multiplication Area Model DI Script' },
  13: { href: 'packets-balance-teach.html', label: 'Linear Equations Balance-Scale DI Script' },
  14: { href: 'packets-ratio-teach.html', label: 'Ratios & Double Number Lines DI Script' },
  15: { href: 'packets-coord-teach.html', label: 'Coordinate Plane & Slope DI Script' },
  16: { href: 'packets-geom-teach.html', label: 'Geometry, Angles & Volume DI Script' },
  17: { href: 'packets-data-teach.html', label: 'Data, Statistics & Probability DI Studio' },
};

function mathDiStudioForStep(step) {
  const s = Math.max(1, Math.min(17, Math.round(Number(step) || 1)));
  return MATH_DI_STUDIOS_BY_STEP[s] || MATH_DI_STUDIOS_BY_STEP[1];
}

function isSafeStudioHref(href) {
  return /^packets-[a-z0-9-]+\.html(?:#[^\s"'<>]*)?$/i.test(String(href || '').trim());
}

function cleanBackpackKey(studentCode, domain) {
  const base = cleanCode(studentCode);
  if (!base) return '';
  const d = String(domain || '').toLowerCase();
  if (d === 'math') return base + '::math';
  if (d === 'typing') return base + '::typing';
  return base;
}

function detectSessionDomain(sessionObj) {
  if (!sessionObj || typeof sessionObj !== 'object') return 'reading';
  const rawDom = String(sessionObj.domain || (sessionObj.packet && sessionObj.packet.domain) || '').toLowerCase();
  if (rawDom === 'typing') return 'typing';
  if (rawDom === 'math') return 'math';
  if (rawDom === 'reading') return 'reading';
  const kind = String(sessionObj.kind || '').toLowerCase();
  if (kind === 'alloflow-typing-backpack') return 'typing';
  if (kind === 'alloflow-math-pathway-backpack') return 'math';
  const act = String(sessionObj.activity || '').toLowerCase();
  if (act === 'typing_practice' || act.startsWith('typing_')) return 'typing';
  if (act === 'guided_math_pathway' || act.startsWith('math_') || act.startsWith('manip_')) return 'math';
  const pid = String(sessionObj.packetId || (sessionObj.packet && sessionObj.packet.id) || sessionObj.lessonId || '').toLowerCase();
  if (pid.startsWith('typing-practice') || pid.startsWith('typing_practice')) return 'typing';
  if (pid.includes('math-pathway') || pid.startsWith('guided-math')) return 'math';
  const title = String(sessionObj.lessonTitle || sessionObj.title || '').toLowerCase();
  if (title.includes('guided math pathway')) return 'math';
  if (sessionObj.typingMetrics && typeof sessionObj.typingMetrics === 'object') return 'typing';
  const items = Array.isArray(sessionObj.items) ? sessionObj.items : [];
  if (items.some((it) => {
    const ia = String((it && it.activity) || '').toLowerCase();
    return ia === 'typing_practice' || ia.startsWith('typing_');
  })) {
    return 'typing';
  }
  if (items.some((it) => {
    const ia = String((it && it.activity) || '').toLowerCase();
    return ia === 'guided_math_pathway' || ia.startsWith('manip_') || ia.startsWith('math_');
  })) {
    return 'math';
  }
  return 'reading';
}

function detectBackpackDomain(backpackObj, explicitDomain) {
  const exp = String(explicitDomain || '').toLowerCase();
  if (exp === 'typing') return 'typing';
  if (exp === 'math') return 'math';
  if (exp === 'reading') return 'reading';
  if (backpackObj && typeof backpackObj === 'object') {
    if (backpackObj.kind === 'alloflow-typing-backpack' || String(backpackObj.domain || '').toLowerCase() === 'typing') {
      return 'typing';
    }
    if (backpackObj.kind === 'alloflow-math-pathway-backpack' || String(backpackObj.domain || '').toLowerCase() === 'math') {
      return 'math';
    }
  }
  return 'reading';
}

function inferAlertDomain(alertId) {
  const aid = String(alertId || '').toLowerCase();
  if (aid.startsWith('di-math-') || aid.startsWith('math_') || aid.startsWith('math:')) return 'math';
  if (/^step\d+:/.test(aid) || aid.startsWith('di-read-')) return 'reading';
  return '';
}

function overrideMatchesDomain(action, payload, domain) {
  const target = String(domain || '').toLowerCase();
  if (target !== 'reading' && target !== 'math') return true;
  const p = payload && typeof payload === 'object' ? payload : {};
  const ovDom = String(p.domain || '').toLowerCase();
  if (ovDom === 'reading' || ovDom === 'math') return ovDom === target;
  const act = String(action || '').toLowerCase();
  if (act === 'set_weekly_goal' || act === 'set_accommodations') return true;
  if (act === 'mark_retaught') {
    const inferred = inferAlertDomain(p.alertId);
    if (inferred) return inferred === target;
    if (p.teacherCheck && typeof p.teacherCheck === 'object') {
      const tcDom = String(p.teacherCheck.domain || '').toLowerCase();
      if (tcDom === 'reading' || tcDom === 'math') return tcDom === target;
    }
    return true;
  }
  return true;
}

function countScoredSessionItems(items) {
  let itemsTotal = 0;
  let itemsCorrect = 0;
  let itemsFirstTry = 0;
  for (const it of (Array.isArray(items) ? items : [])) {
    if (!it || typeof it !== 'object') continue;
    const act = String(it.activity || '').toLowerCase();
    if (it.practice === true || it.scored === false || act === 'pathway_oral_wcpm' || act === 'pathway_warmup') {
      continue;
    }
    itemsTotal += 1;
    const ok = it.correct === true || it.correct === 1 || String(it.correct).toLowerCase() === 'true';
    if (ok) itemsCorrect += 1;
    const isFirstTry = it.firstTry !== undefined
      ? (it.firstTry === true || it.firstTry === 1 || String(it.firstTry).toLowerCase() === 'true')
      : (Number(it.attempts || it.tries || it.steps_seen || 1) <= 1 && Number(it.helpLevel != null ? it.helpLevel : (it.help_level || 0)) === 0);
    if (ok && isFirstTry) itemsFirstTry += 1;
  }
  return { itemsTotal, itemsCorrect, itemsFirstTry };
}

function parseOralTimestamp(raw) {
  if (typeof raw === 'number' && Number.isFinite(raw) && raw > 0) return raw;
  const s = String(raw || '').trim();
  if (!s) return 0;
  const p = Date.parse(s);
  return Number.isFinite(p) ? p : 0;
}

function collectTimedOralSummary(sessionEntries, readingBackpack) {
  const obs = [];
  let order = 0;
  const bpChecks = (readingBackpack && Array.isArray(readingBackpack.oralChecks)) ? readingBackpack.oralChecks : [];
  for (const oc of bpChecks) {
    if (!oc || typeof oc !== 'object') continue;
    const wcpm = Math.round(Number(oc.wcpm) || 0);
    if (wcpm <= 0) continue;
    const accRaw = oc.accuracyPct != null ? oc.accuracyPct : oc.accuracy_pct;
    const acc = accRaw != null ? Math.round(Number(accRaw) || 0) : 0;
    const scRaw = oc.selfCorrections != null ? oc.selfCorrections : oc.self_corrections;
    const sc = Math.max(0, Math.round(Number(scRaw) || 0));
    const ts = parseOralTimestamp(oc.recordedAt || oc.date || readingBackpack.updatedAt);
    const seq = Number(oc.seq) || 0;
    const title = cleanText(oc.passageTitle || oc.word || '', 100).toLowerCase();
    obs.push({ ts, seq, order: order++, wcpm, acc, sc, title, source: 'backpack' });
  }
  for (const entry of (Array.isArray(sessionEntries) ? sessionEntries : [])) {
    if (!entry || !entry.payload) continue;
    const pItems = Array.isArray(entry.payload.items) ? entry.payload.items : [];
    const baseTs = parseOralTimestamp(entry.finishedLocal || entry.receivedAt);
    for (let idx = 0; idx < pItems.length; idx += 1) {
      const pit = pItems[idx];
      if (!pit || pit.activity !== 'pathway_oral_wcpm') continue;
      const wcpm = Math.round(Number(pit.wcpm) || 0);
      if (wcpm <= 0) continue;
      const accRaw = pit.accuracy_pct != null ? pit.accuracy_pct : pit.accuracyPct;
      const acc = accRaw != null ? Math.round(Number(accRaw) || 0) : 0;
      const scRaw = pit.self_corrections != null ? pit.self_corrections : pit.selfCorrections;
      const sc = Math.max(0, Math.round(Number(scRaw) || 0));
      const ts = parseOralTimestamp(pit.recordedAt || pit.date) || (baseTs ? baseTs + idx : 0);
      const title = cleanText(pit.word || pit.passageTitle || '', 100).toLowerCase();
      const isDup = obs.some((ex) => {
        if (ex.wcpm !== wcpm || ex.acc !== acc || ex.sc !== sc) return false;
        if (ex.title && title && ex.title !== title) return false;
        if (ex.ts > 0 && ts > 0) return Math.abs(ex.ts - ts) <= 15 * 60 * 1000;
        return ex.source !== 'session';
      });
      if (isDup) continue;
      obs.push({ ts, seq: 0, order: order++, wcpm, acc, sc, title, source: 'session' });
    }
  }
  if (!obs.length) {
    return { latestWcpm: null, latestOralAccuracy: null, latestSelfCorrections: null, wcpmDelta: null };
  }
  obs.sort((a, b) => (a.ts - b.ts) || (a.seq - b.seq) || (a.order - b.order));
  const latest = obs[obs.length - 1];
  const prev = obs.length >= 2 ? obs[obs.length - 2] : null;
  return {
    latestWcpm: latest.wcpm,
    latestOralAccuracy: latest.acc,
    latestSelfCorrections: latest.sc,
    wcpmDelta: prev ? (latest.wcpm - prev.wcpm) : null,
  };
}

function cleanIsoDate(val) {
  if (typeof val === 'number' && Number.isFinite(val) && val > 0) {
    const d = new Date(val);
    return Number.isNaN(d.getTime()) ? '' : d.toISOString().slice(0, 10);
  }
  const s = cleanText(val, 40);
  const m = /^(\d{4}-\d{2}-\d{2})/.exec(s);
  if (m) return m[1];
  if (s && Number.isFinite(Date.parse(s))) {
    const dp = new Date(Date.parse(s));
    return Number.isNaN(dp.getTime()) ? '' : dp.toISOString().slice(0, 10);
  }
  return '';
}

function sanitizeTeacherCheck(raw, fallbackDomain, fallbackDate) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const dom = raw.domain === 'math'
    ? 'math'
    : (raw.domain === 'reading' ? 'reading' : (fallbackDomain === 'math' ? 'math' : 'reading'));
  const maxStep = dom === 'math' ? 17 : 16;
  const step = Math.max(1, Math.min(maxStep, Math.round(Number(raw.step) || 1)));
  const observation = cleanText(raw.observation || raw.outcome || raw.followUp || '', 40);
  const note = cleanText(raw.note || raw.notes || '', 240);
  const id = cleanText(raw.id || '', 80);
  const key = cleanText(raw.key || '', 120);
  const skillName = cleanText(raw.skillName || raw.milestoneName || raw.skill || raw.key || '', 100);
  if (!observation && !note && !id && !key && !skillName) return null;
  const dateRaw = raw.date != null ? raw.date : (raw.taughtAt != null ? raw.taughtAt : (raw.checkedAt != null ? raw.checkedAt : fallbackDate));
  const nextRaw = raw.nextRecheckDate != null ? raw.nextRecheckDate : raw.dueAt;
  const out = {
    date: cleanIsoDate(dateRaw),
    step,
    domain: dom,
    skillName: skillName || ('Step ' + step),
    observation,
    note,
    nextRecheckDate: cleanIsoDate(nextRaw),
  };
  if (id) out.id = id;
  if (key) out.key = key;
  const strand = cleanText(raw.strand || '', 60);
  if (strand) out.strand = strand;
  const followUp = cleanText(raw.followUp || '', 32);
  if (followUp) out.followUp = followUp;
  if (raw.recheckDays != null && raw.recheckDays !== '' && Number.isFinite(Number(raw.recheckDays))) {
    out.recheckDays = Math.max(1, Math.min(7, Math.round(Number(raw.recheckDays))));
  }
  return out;
}

function parseCheckedAtMs(val) {
  if (val == null || val === '') return null;
  const num = typeof val === 'number'
    ? val
    : (/^\d+$/.test(String(val).trim()) ? Number(val) : Date.parse(String(val)));
  return Number.isFinite(num) && num > 0 ? Math.round(num) : null;
}

function extractTeacherChecks(list, defaultDomain = 'reading') {
  if (!Array.isArray(list) || !list.length) return [];
  const defDom = defaultDomain === 'math' ? 'math' : 'reading';
  const out = [];
  for (const entry of list.slice(-40)) {
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) continue;
    const dom = entry.domain === 'math' ? 'math' : (entry.domain === 'reading' ? 'reading' : defDom);
    const maxStep = dom === 'math' ? 17 : 16;
    const step = Math.max(1, Math.min(maxStep, Math.round(Number(entry.step) || 1)));
    const rec = {
      date: cleanIsoDate(entry.date != null ? entry.date : (entry.taughtAt != null ? entry.taughtAt : entry.checkedAt)),
      step,
      domain: dom,
      skillName: cleanText(entry.skillName || entry.milestoneName || entry.skill || entry.key || ('Step ' + step), 100),
      observation: cleanText(entry.observation || entry.followUp || '', 40),
      note: cleanText(entry.note || entry.notes || '', 240),
      nextRecheckDate: cleanIsoDate(entry.nextRecheckDate != null ? entry.nextRecheckDate : entry.dueAt),
    };
    const key = cleanText(entry.key || '', 120);
    if (key) rec.key = key;
    const followUp = cleanText(entry.followUp || '', 32);
    if (followUp) rec.followUp = followUp;
    const checkedAt = parseCheckedAtMs(entry.checkedAt);
    if (checkedAt !== null) rec.checkedAt = checkedAt;
    if (entry.recheckDays != null && entry.recheckDays !== '' && Number.isFinite(Number(entry.recheckDays))) {
      rec.recheckDays = Math.max(1, Math.min(7, Math.round(Number(entry.recheckDays))));
    }
    out.push(rec);
  }
  return out;
}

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
  const dom = detectSessionDomain(sessionObj);
  if (dom === 'typing') return 0;
  const maxAllowed = dom === 'math' ? 17 : 16;
  let maxStep = 0;
  if (sessionObj && Number(sessionObj.currentStep) > 0) {
    maxStep = Math.max(maxStep, Math.min(maxAllowed, Math.round(Number(sessionObj.currentStep))));
  }
  if (sessionObj && sessionObj.packet && Number(sessionObj.packet.pathwayStep) > 0) {
    maxStep = Math.max(maxStep, Math.min(maxAllowed, Math.round(Number(sessionObj.packet.pathwayStep))));
  }
  const items = Array.isArray(sessionObj && sessionObj.items) ? sessionObj.items : [];
  for (const it of items) {
    if (!it || typeof it !== 'object') continue;
    if (Number(it.step) > 0) {
      maxStep = Math.max(maxStep, Math.min(maxAllowed, Math.round(Number(it.step))));
    }
    const raw = String(it.target || it.itemId || it.sound || it.missed_sound || it.missedSound || '');
    const m = /step[_\s-]?(\d+)/i.exec(raw);
    if (m) maxStep = Math.max(maxStep, Math.min(maxAllowed, Number(m[1]) || 0));
  }
  if (sessionObj && sessionObj.score && sessionObj.score.measure === 'guided_pathway') {
    maxStep = Math.max(maxStep, Math.min(maxAllowed, Math.round(Number(sessionObj.score.value) || 0)));
  }
  const titleM = /step\s+(\d+)/i.exec(String((sessionObj && (sessionObj.lessonTitle || sessionObj.title)) || ''));
  if (titleM) maxStep = Math.max(maxStep, Math.min(maxAllowed, Number(titleM[1]) || 0));
  return maxStep;
}

function extractNeedsTeacher(sessionObj) {
  const out = [];
  const seenIds = new Set();
  const seenSkills = new Set();
  const sessDom = detectSessionDomain(sessionObj);
  const fallbackStep = parseStepFromSession(sessionObj) || 1;

  const topAlerts = Array.isArray(sessionObj && sessionObj.needsTeacherAlerts) ? sessionObj.needsTeacherAlerts : [];
  for (const al of topAlerts.slice(0, 40)) {
    if (!al || typeof al !== 'object' || al.resolved === true) continue;
    const dom = al.domain === 'math' ? 'math' : (al.domain === 'reading' ? 'reading' : sessDom);
    const maxAllowed = dom === 'math' ? 17 : 16;
    const rawTag = String(al.target || al.missedSound || al.missed_sound || al.sound || '');
    const m = /step[_\s-]?(\d+)/i.exec(rawTag);
    const step = Math.max(1, Math.min(maxAllowed, Math.round(Number(al.step) || (m ? Number(m[1]) : 0) || fallbackStep || 1)));
    const skillCode = cleanCode(al.skillCode || al.strand || rawTag.replace(/^step[_\s-]?\d+[:_]?/i, '') || al.word || 'skill') || 'skill';
    const id = cleanText(al.id || '', 80) || ((dom === 'math' ? 'math_s' : 'step') + step + ':' + skillCode);
    const skillKey = dom + ':step' + step + ':' + skillCode;
    if (seenIds.has(id) || seenSkills.has(skillKey)) continue;
    seenIds.add(id);
    seenSkills.add(skillKey);
    const rawHref = cleanText(al.studioHref || '', 160);
    out.push({
      id,
      domain: dom,
      step,
      strand: cleanText(al.strand || '', 60),
      skillCode,
      skillName: cleanText(al.skillName || al.milestoneName || skillCode.replace(/_/g, ' '), 100),
      word: cleanText(al.word || (Array.isArray(al.missedWords) && al.missedWords[0]) || (Array.isArray(al.words) && al.words[0]) || '', 80),
      l1Note: cleanText(al.l1Note || al.l1TransferNote || al.l1_transfer || '', 180),
      misconceptionCode: cleanText(al.misconceptionCode || '', 64),
      misconceptionLabel: cleanText(al.misconceptionLabel || '', 120),
      misconceptionNote: cleanText(al.misconceptionNote || '', 200),
      firstResponse: cleanText(al.firstResponse || '', 80),
      expectedResponse: cleanText(al.expectedResponse || '', 80),
      prompt: cleanText(al.prompt || '', 160),
      studioHref: isSafeStudioHref(rawHref) ? rawHref : '',
      studioLabel: cleanText(al.studioLabel || '', 80),
    });
  }

  const items = Array.isArray(sessionObj && sessionObj.items) ? sessionObj.items : [];
  for (const it of items) {
    if (!it || typeof it !== 'object') continue;
    const act = String(it.activity || '').toLowerCase();
    const tk = String(it.teach_kind || it.teachKind || '').toLowerCase();
    if (act !== 'pathway_needs_teacher' && tk !== 'needs_teacher') continue;
    const itemIsMath = sessDom === 'math' || act === 'guided_math_pathway' || act.startsWith('manip_') || act.startsWith('math_');
    const dom = itemIsMath ? 'math' : 'reading';
    const maxAllowed = itemIsMath ? 17 : 16;
    const raw = String(it.missed_sound || it.missedSound || it.target || it.itemId || it.sound || '');
    const m = /step[_\s-]?(\d+)/i.exec(raw);
    const step = m
      ? Math.max(1, Math.min(maxAllowed, Number(m[1]) || 1))
      : Math.max(1, Math.min(maxAllowed, Math.round(Number(it.step) || fallbackStep || 1)));
    const skillCode = raw.replace(/^step[_\s-]?\d+[:_]?/i, '') || cleanCode(it.strand || it.word || 'pattern');
    const id = (dom === 'math' ? 'math_s' : 'step') + step + ':' + skillCode;
    const skillKey = dom + ':step' + step + ':' + cleanCode(skillCode);
    if (seenIds.has(id) || seenSkills.has(skillKey)) continue;
    seenIds.add(id);
    seenSkills.add(skillKey);
    out.push({
      id,
      domain: dom,
      step,
      strand: cleanText(it.strand || '', 60),
      skillCode,
      skillName: skillCode.replace(/_/g, ' '),
      word: cleanText(it.word, 80),
      l1Note: cleanText(it.l1_transfer || it.l1TransferNote || '', 180),
      misconceptionCode: cleanText(it.misconceptionCode || '', 64),
      misconceptionLabel: cleanText(it.misconceptionLabel || '', 120),
      misconceptionNote: cleanText(it.misconceptionNote || '', 200),
      firstResponse: cleanText(it.firstResponse || '', 80),
      expectedResponse: cleanText(it.expectedResponse || '', 80),
      prompt: cleanText(it.prompt || '', 160),
      studioHref: '',
      studioLabel: '',
    });
  }
  return out;
}

function appendHashParams(baseHref, params) {
  if (!params || !params.length) return baseHref;
  const sep = baseHref.includes('#') ? '&' : '#';
  return baseHref + sep + params.join('&');
}

function diLinkForGroup(step, words, studentCodes, domain, explicitHref, explicitLabel) {
  const isMath = String(domain || '').toLowerCase() === 'math';
  const s = Math.max(1, Math.min(isMath ? 17 : 16, Math.round(Number(step) || 1)));
  const fallbackInfo = isMath ? mathDiStudioForStep(s) : (DI_STUDIOS_BY_STEP[s] || DI_STUDIOS_BY_STEP[3]);
  const baseHref = (isMath && isSafeStudioHref(explicitHref)) ? String(explicitHref).trim() : fallbackInfo.href;
  const label = (isMath && explicitLabel) ? cleanText(explicitLabel, 80) : fallbackInfo.label;
  const uniqueItems = [...new Set((words || []).map((w) => cleanText(w, 80)).filter(Boolean))].slice(0, 10);
  const uniqueLearners = [...new Set((studentCodes || []).map(cleanCode).filter(Boolean))].slice(0, 12);
  const params = [];
  if (isMath) {
    if (uniqueItems.length) params.push('problems=' + encodeURIComponent(uniqueItems.join('\n')));
  } else if (s > 2 && uniqueItems.length) {
    params.push('words=' + encodeURIComponent(uniqueItems.join(',')));
  }
  if (uniqueLearners.length) {
    params.push('learners=' + encodeURIComponent(uniqueLearners.join(',')));
  }
  return {
    href: appendHashParams(baseHref, params),
    label,
  };
}

class DistrictHubStore {
  constructor(dbPath, options = {}) {
    this.dbPath = dbPath || ':memory:';
    this.districtName = cleanText((options && options.districtName) || 'District Hub', 120) || 'District Hub';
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
      const step = Math.max(1, Math.min(17, Math.round(Number(st.currentStep || st.current_step) || 1)));
      const initStep = Math.max(1, Math.min(17, Math.round(Number(st.initialStep || st.initial_step) || step)));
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
    const { itemsTotal, itemsCorrect, itemsFirstTry } = countScoredSessionItems(items);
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
      const bpDomain = detectBackpackDomain(meta.backpack, meta.domain);
      this.saveBackpack(learnerCode, meta.backpack, actor, {
        appliedOverrideIds: meta.appliedOverrideIds,
        domain: bpDomain,
      });
    } else if (Array.isArray(meta.appliedOverrideIds) && meta.appliedOverrideIds.length) {
      this.markOverridesApplied(learnerCode, meta.appliedOverrideIds);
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

  markOverridesApplied(studentCode, overrideIds = null, options = {}) {
    const code = cleanCode(studentCode);
    if (!code) return 0;
    const now = isoNow();
    const stmt = this.db.prepare("UPDATE teacher_overrides SET applied_at = ? WHERE student_code = ? AND id = ? AND applied_at = ''");
    if (Array.isArray(overrideIds)) {
      if (!overrideIds.length) return 0;
      let count = 0;
      for (const rawId of overrideIds) {
        const numId = Number(rawId);
        if (!Number.isInteger(numId) || numId <= 0) continue;
        const r = stmt.run(now, code, numId);
        count += Number(r && r.changes) || 0;
      }
      return count;
    }
    const domain = options && String(options.domain || '').toLowerCase();
    if (domain !== 'reading' && domain !== 'math') return 0;
    const pending = this.db.prepare(
      "SELECT id, action, payload_json FROM teacher_overrides WHERE student_code = ? AND applied_at = '' ORDER BY id ASC"
    ).all(code);
    let count = 0;
    for (const row of pending) {
      let payload = {};
      try { payload = safeParseJson(row.payload_json || '{}'); } catch (_) {}
      if (!overrideMatchesDomain(row.action, payload, domain)) continue;
      const r = stmt.run(now, code, row.id);
      count += Number(r && r.changes) || 0;
    }
    return count;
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
    let parsed = null;
    try {
      parsed = typeof backpackObj === 'string' ? safeParseJson(backpackObj) : backpackObj;
    } catch (_) {}
    const domain = detectBackpackDomain(parsed, options && options.domain);
    const storageKey = cleanBackpackKey(code, domain);
    const hadCurrentBp = Boolean(this.db.prepare('SELECT 1 FROM backpacks WHERE student_code = ?').get(storageKey));
    const json = districtJson(parsed || {});
    this.db.prepare(
      'INSERT INTO backpacks (student_code, backpack_json, updated_at) VALUES (?, ?, ?) ON CONFLICT(student_code) DO UPDATE SET backpack_json = excluded.backpack_json, updated_at = excluded.updated_at'
    ).run(storageKey, json, now);

    // Sync current step / secondary track onto student summary row without clobbering the other domain
    try {
      if (domain !== 'typing' && parsed && parsed.currentStep) {
        const maxStep = domain === 'math' ? 17 : 16;
        const st = Math.max(1, Math.min(maxStep, Math.round(Number(parsed.currentStep) || 1)));
        const sec = parsed.secondaryHandoff && parsed.secondaryHandoff.track ? cleanText(parsed.secondaryHandoff.track, 24) : '';
        const goal = parsed.weeklyGoalMin ? Math.max(15, Math.min(120, Math.round(Number(parsed.weeklyGoalMin)))) : null;
        const existingStudent = this.getStudent(code);
        const otherKey = cleanBackpackKey(code, domain === 'math' ? 'reading' : 'math');
        const otherRow = this.db.prepare('SELECT backpack_json FROM backpacks WHERE student_code = ?').get(otherKey);
        let otherStep = 0;
        if (otherRow && otherRow.backpack_json) {
          try {
            const otherBp = safeParseJson(otherRow.backpack_json);
            const otherMax = domain === 'math' ? 16 : 17;
            if (otherBp && Number(otherBp.currentStep) > 0) {
              otherStep = Math.max(1, Math.min(otherMax, Math.round(Number(otherBp.currentStep))));
            }
          } catch (_) {}
        }
        const existingCur = existingStudent ? Number(existingStudent.current_step || 1) : 1;
        let nextStep = st;
        if (otherRow) {
          nextStep = Math.max(otherStep || existingCur, st);
        } else if (!hadCurrentBp && st === 1 && existingCur > 1) {
          nextStep = existingCur;
        }
        if (goal) {
          this.db.prepare('UPDATE students SET current_step = ?, secondary_track = ?, weekly_goal_min = ?, updated_at = ? WHERE code = ?')
            .run(nextStep, sec || (existingStudent ? existingStudent.secondary_track : ''), goal, now, code);
        } else {
          this.db.prepare('UPDATE students SET current_step = ?, secondary_track = ?, updated_at = ? WHERE code = ?')
            .run(nextStep, sec || (existingStudent ? existingStudent.secondary_track : ''), now, code);
        }
      }
    } catch (_) {}

    const hasExplicitIds = options && Array.isArray(options.appliedOverrideIds);
    const overridesApplied = hasExplicitIds
      ? this.markOverridesApplied(code, options.appliedOverrideIds)
      : this.markOverridesApplied(code, null, { domain });
    this.logAudit(actor.id, actor.role, 'backpack_save', code, { domain, overridesApplied });
    return { ok: true, studentCode: code, domain, updatedAt: now, overridesApplied };
  }

  getBackpack(studentCode, options = {}) {
    const code = cleanCode(studentCode);
    const rawDom = typeof options === 'string' ? options : (options && options.domain);
    const domLower = String(rawDom || '').toLowerCase();
    const domain = domLower === 'typing' ? 'typing' : (domLower === 'math' ? 'math' : 'reading');
    const storageKey = cleanBackpackKey(code, domain);
    const row = this.db.prepare('SELECT backpack_json, updated_at FROM backpacks WHERE student_code = ?').get(storageKey);
    const overrides = this.db.prepare(
      "SELECT id, action, payload_json, created_at FROM teacher_overrides WHERE student_code = ? AND applied_at = '' ORDER BY id ASC"
    ).all(code).map((r) => ({
      id: r.id,
      action: r.action,
      payload: safeParseJson(r.payload_json || '{}'),
      createdAt: r.created_at,
    })).filter((ov) => overrideMatchesDomain(ov.action, ov.payload, domain));
    let backpack = null;
    if (row && row.backpack_json) {
      try { backpack = safeParseJson(districtJson(safeParseJson(row.backpack_json))); } catch (_) {}
    }
    return {
      studentCode: code,
      domain,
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
    let savedTeacherCheck = null;
    if (action === 'set_step') {
      const ovDomain = override.domain === 'reading' ? 'reading' : (override.domain === 'math' ? 'math' : '');
      const maxStep = ovDomain === 'reading' ? 16 : 17;
      const nextStep = Math.max(1, Math.min(maxStep, Math.round(Number(override.step) || 1)));
      let storedCurrentStep = nextStep;
      if (ovDomain) {
        const otherKey = cleanBackpackKey(code, ovDomain === 'math' ? 'reading' : 'math');
        const otherRow = this.db.prepare('SELECT backpack_json FROM backpacks WHERE student_code = ?').get(otherKey);
        if (otherRow && otherRow.backpack_json) {
          try {
            const otherBp = safeParseJson(otherRow.backpack_json);
            if (otherBp && Number(otherBp.currentStep) > 0) {
              storedCurrentStep = Math.max(nextStep, Math.round(Number(otherBp.currentStep)));
            }
          } catch (_) {}
        }
      }
      this.db.prepare('UPDATE students SET current_step = ?, updated_at = ? WHERE code = ?').run(storedCurrentStep, now, code);
      storedPayload = ovDomain ? { action: 'set_step', step: nextStep, domain: ovDomain } : { action: 'set_step', step: nextStep };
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
      const rawDom = String(override.domain || '').toLowerCase();
      const tcRaw = (override.teacherCheck && typeof override.teacherCheck === 'object' && !Array.isArray(override.teacherCheck))
        ? override.teacherCheck
        : null;
      const tcDom = tcRaw ? String(tcRaw.domain || '').toLowerCase() : '';
      const rtDom = (rawDom === 'math' || rawDom === 'reading')
        ? rawDom
        : ((tcDom === 'math' || tcDom === 'reading') ? tcDom : inferAlertDomain(alertId));
      savedTeacherCheck = tcRaw ? sanitizeTeacherCheck(tcRaw, rtDom || 'reading', now) : null;
      storedPayload = { action: 'mark_retaught', alertId };
      if (rtDom) storedPayload.domain = rtDom;
      if (savedTeacherCheck) storedPayload.teacherCheck = savedTeacherCheck;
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
    if (savedTeacherCheck) out.teacherCheck = savedTeacherCheck;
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
    this.db.prepare('DELETE FROM backpacks WHERE student_code = ? OR student_code = ? OR student_code = ?').run(code, code + '::math', code + '::typing');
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
    let hasReading = false;
    let hasMath = false;
    let maxReadingStep = 0;
    let maxMathStep = 0;
    let typingAcc = null;
    const activeAlertsMap = new Map();
    const teacherChecksMap = new Map();
    const oralSessionEntries = [];

    const followUpRank = (chk) => {
      const fu = String((chk && chk.followUp) || '').toLowerCase();
      if (fu === 'independent' || fu === 'cleared') return 3;
      if (fu === 'needs_practice') return 2;
      return 1;
    };
    const mergeTeacherCheck = (winner, loser) => {
      const merged = Object.assign({}, winner);
      if (!merged.note && loser.note) merged.note = loser.note;
      if (!merged.observation && loser.observation) merged.observation = loser.observation;
      if (merged.recheckDays == null && loser.recheckDays != null) merged.recheckDays = loser.recheckDays;
      return merged;
    };
    const addChecks = (list, defDom, priority = 2, recency = 0) => {
      for (const chk of extractTeacherChecks(list, defDom)) {
        const key = [chk.domain, chk.key || (chk.step + ':' + chk.skillName), chk.date].join('|');
        const prevSlot = teacherChecksMap.get(key);
        if (!prevSlot) {
          teacherChecksMap.set(key, { chk, priority, recency });
          continue;
        }
        const prev = prevSlot.chk;
        const incChecked = Number(chk.checkedAt || 0);
        const prevChecked = Number(prev.checkedAt || 0);
        let preferIncoming = false;
        if (incChecked !== prevChecked) {
          preferIncoming = incChecked > prevChecked;
        } else {
          const incRank = followUpRank(chk);
          const prevRank = followUpRank(prev);
          if (incRank !== prevRank) {
            preferIncoming = incRank > prevRank;
          } else if (priority !== prevSlot.priority) {
            preferIncoming = priority > prevSlot.priority;
          } else if (recency !== prevSlot.recency) {
            preferIncoming = recency > prevSlot.recency;
          } else {
            preferIncoming = String(chk.nextRecheckDate || '') > String(prev.nextRecheckDate || '');
          }
        }
        if (preferIncoming) {
          teacherChecksMap.set(key, { chk: mergeTeacherCheck(chk, prev), priority, recency });
        } else {
          prevSlot.chk = mergeTeacherCheck(prev, chk);
        }
      }
    };

    for (const s of sessions) {
      // A typing drill is separate from reading practice time and goals.
      if (s.measure === 'typing_drill') continue;
      totalMs += Number(s.active_ms || 0);
      const ts = Date.parse(s.finished_local || s.received_at || '') || Date.parse(s.received_at || '') || 0;
      if (ts >= cutoffMs) weeklyMs += Number(s.active_ms || 0);
      if ((s.finished_local || s.received_at) > latestFinished) latestFinished = s.finished_local || s.received_at;

      let parsedPayload = null;
      if (s.payload_json) {
        try { parsedPayload = safeParseJson(s.payload_json); } catch (_) {}
      }
      const sDom = parsedPayload ? detectSessionDomain(parsedPayload) : (String(s.title || '').toLowerCase().includes('guided math pathway') ? 'math' : 'reading');
      const hs = Number(s.highest_step || 0);
      if (sDom === 'typing') {
        if (!typingAcc) {
          typingAcc = {
            sessionsCount: 0, latestWpm: 0, bestWpm: 0, accSum: 0, accCount: 0,
            masteryLevel: 0, activeMs: 0, latestTs: -1, latestLayout: 'qwerty',
            accommodationsSet: new Set(), errorChars: {},
          };
        }
        const tm = (parsedPayload && parsedPayload.typingMetrics && typeof parsedPayload.typingMetrics === 'object') ? parsedPayload.typingMetrics : {};
        typingAcc.sessionsCount += 1;
        typingAcc.activeMs += Number(s.active_ms || 0);
        const wpmVal = Math.max(0, Math.round(Number(tm.wpm) || 0));
        const accVal = Number(tm.accuracyPct);
        if (Number.isFinite(accVal)) { typingAcc.accSum += accVal; typingAcc.accCount += 1; }
        if (tm.metricComparable !== false && wpmVal > typingAcc.bestWpm) typingAcc.bestWpm = wpmVal;
        if (Number(tm.masteryLevel) > typingAcc.masteryLevel) typingAcc.masteryLevel = Math.round(Number(tm.masteryLevel));
        if (ts >= typingAcc.latestTs) {
          typingAcc.latestTs = ts;
          typingAcc.latestWpm = wpmVal;
          if (tm.keyboardLayout) typingAcc.latestLayout = String(tm.keyboardLayout);
        }
        if (Array.isArray(tm.accommodationsUsed)) {
          for (const a of tm.accommodationsUsed) if (a) typingAcc.accommodationsSet.add(String(a));
        }
        if (tm.topErrorChars && typeof tm.topErrorChars === 'object') {
          for (const [ch, cnt] of Object.entries(tm.topErrorChars)) {
            typingAcc.errorChars[ch] = (typingAcc.errorChars[ch] || 0) + (Number(cnt) || 0);
          }
        }
      } else if (sDom === 'math') {
        hasMath = true;
        if (hs > maxMathStep) maxMathStep = Math.min(17, hs);
      } else {
        hasReading = true;
        if (hs > maxReadingStep) maxReadingStep = Math.min(16, hs);
      }

      let alerts = [];
      try { alerts = safeParseJson(s.needs_teacher_json || '[]'); } catch (_) {}
      for (const a of alerts) {
        if (!a || !a.id) continue;
        if (!activeAlertsMap.has(a.id)) activeAlertsMap.set(a.id, a.domain ? a : Object.assign({ domain: sDom }, a));
      }
      if (parsedPayload) {
        if (Array.isArray(parsedPayload.teacherChecks) && parsedPayload.teacherChecks.length) {
          addChecks(parsedPayload.teacherChecks, sDom, 2, ts);
        }
        oralSessionEntries.push({
          finishedLocal: s.finished_local || '',
          receivedAt: s.received_at || '',
          payload: parsedPayload,
        });
      }
    }

    // Inspect Reading and Math backpacks for domain steps, oralChecks & teacherChecks
    let parsedReadBp = null;
    const readBpRow = this.db.prepare('SELECT backpack_json FROM backpacks WHERE student_code = ?').get(st.code);
    if (readBpRow && readBpRow.backpack_json) {
      try {
        const rbp = safeParseJson(readBpRow.backpack_json);
        if (rbp && typeof rbp === 'object') {
          parsedReadBp = rbp;
          hasReading = true;
          if (Number(rbp.currentStep) > 0) {
            maxReadingStep = Math.max(maxReadingStep, Math.min(16, Math.round(Number(rbp.currentStep))));
          }
          if (Array.isArray(rbp.teacherChecks) && rbp.teacherChecks.length) addChecks(rbp.teacherChecks, 'reading', 3, Date.parse(rbp.updatedAt || '') || 0);
        }
      } catch (_) {}
    }
    const mathBpRow = this.db.prepare('SELECT backpack_json FROM backpacks WHERE student_code = ?').get(st.code + '::math');
    if (mathBpRow && mathBpRow.backpack_json) {
      try {
        const mbp = safeParseJson(mathBpRow.backpack_json);
        if (mbp && typeof mbp === 'object') {
          hasMath = true;
          if (Number(mbp.currentStep) > 0) {
            maxMathStep = Math.max(maxMathStep, Math.min(17, Math.round(Number(mbp.currentStep))));
          }
          if (Array.isArray(mbp.teacherChecks) && mbp.teacherChecks.length) addChecks(mbp.teacherChecks, 'math', 3, Date.parse(mbp.updatedAt || '') || 0);
        }
      } catch (_) {}
    }

    // Aggregate Console-logged 15-second check-ins stored inside mark_retaught teacher_overrides
    const overrideRows = this.db.prepare(
      "SELECT payload_json, created_at FROM teacher_overrides WHERE student_code = ? AND action = 'mark_retaught' ORDER BY id ASC"
    ).all(st.code);
    for (const ovr of overrideRows) {
      let pl = null;
      try { pl = safeParseJson(ovr.payload_json || '{}'); } catch (_) {}
      if (pl && pl.teacherCheck && typeof pl.teacherCheck === 'object' && !Array.isArray(pl.teacherCheck)) {
        const chkEntry = (pl.teacherCheck.date || pl.teacherCheck.taughtAt || pl.teacherCheck.checkedAt)
          ? pl.teacherCheck
          : Object.assign({ date: ovr.created_at }, pl.teacherCheck);
        const chkDom = pl.domain === 'math' ? 'math' : (pl.teacherCheck.domain === 'math' ? 'math' : 'reading');
        addChecks([chkEntry], chkDom, 1, Date.parse(ovr.created_at || '') || 0);
      }
    }

    const oralSummary = collectTimedOralSummary(oralSessionEntries, parsedReadBp);
    const typingSummary = typingAcc ? {
      sessionsCount: typingAcc.sessionsCount,
      latestWpm: typingAcc.latestWpm,
      bestWpm: typingAcc.bestWpm,
      avgAccuracyPct: typingAcc.accCount ? Math.round(typingAcc.accSum / typingAcc.accCount) : null,
      masteryLevel: typingAcc.masteryLevel,
      activeMinutes: Math.round(typingAcc.activeMs / 60000),
      keyboardLayout: typingAcc.latestLayout,
      accommodationsUsed: [...typingAcc.accommodationsSet].sort(),
      topErrorChars: typingAcc.errorChars,
    } : null;
    const domain = (hasMath && hasReading) ? 'combined' : (hasMath ? 'math' : (hasReading ? 'reading' : (typingSummary ? 'typing' : 'reading')));
    const stCur = Number(st.current_step || 1);
    const readingStep = (domain === 'reading' || domain === 'combined')
      ? Math.max(1, Math.min(16, maxReadingStep || stCur))
      : null;
    const mathStep = (domain === 'math' || domain === 'combined')
      ? Math.max(1, Math.min(17, maxMathStep || stCur))
      : null;
    const effectiveCurrentStep = domain === 'math'
      ? Math.max(stCur, mathStep || 1)
      : (domain === 'combined' ? Math.max(stCur, readingStep || 1, mathStep || 1) : stCur);
    const teacherChecks = [...teacherChecksMap.values()].map((slot) => slot.chk).sort((a, b) => String(b.date || '').localeCompare(String(a.date || ''))).slice(0, 40);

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
      domain,
      readingStep,
      mathStep,
      initialStep: Number(st.initial_step || 1),
      currentStep: effectiveCurrentStep,
      stepsGained: Math.max(0, effectiveCurrentStep - Number(st.initial_step || 1)),
      latestWcpm: oralSummary.latestWcpm != null ? oralSummary.latestWcpm : (latest.first?.rate ?? null),
      latestOralAccuracy: oralSummary.latestOralAccuracy != null ? oralSummary.latestOralAccuracy : (latest.first?.accuracy ?? null),
      latestSelfCorrections: oralSummary.latestSelfCorrections,
      wcpmDelta: oralSummary.wcpmDelta,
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
      teacherChecks,
      hasTyping: Boolean(typingSummary),
      typingSummary,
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

    const bp = this.getBackpack(code, { domain: 'reading' });
    const mathBp = this.getBackpack(code, { domain: 'math' });
    const allPendingOverrides = this.db.prepare(
      "SELECT id, action, payload_json, created_at FROM teacher_overrides WHERE student_code = ? AND applied_at = '' ORDER BY id ASC"
    ).all(code).map((r) => ({
      id: r.id,
      action: r.action,
      payload: safeParseJson(r.payload_json || '{}'),
      createdAt: r.created_at,
    }));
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
      teacherChecks: summary.teacherChecks || [],
      pendingOverrides: allPendingOverrides,
      recentOverrides: this.getRecentOverrides(code, 10),
      hasBackpack: Boolean(bp.backpack || mathBp.backpack),
      hasReadingBackpack: Boolean(bp.backpack),
      hasMathBackpack: Boolean(mathBp.backpack),
    };
  }

  getGrowthDashboard(scope = {}, now = new Date()) {
    const nowMs = now instanceof Date ? now.getTime() : Date.now();
    const cutoffMs = nowMs - 7 * 86400000;
    const sc = scope && typeof scope === 'object' ? scope : {};
    const hasClassIds = Array.isArray(sc.classIds);
    const allowedClassIds = hasClassIds
      ? [...new Set(sc.classIds.map(cleanCode).filter(Boolean))]
      : null;
    let students;
    let sessions;
    if (hasClassIds && allowedClassIds.length === 0) {
      students = [];
      sessions = [];
    } else {
      const where = [];
      const params = [];
      if (sc.schoolId) {
        where.push('school_id = ?');
        params.push(cleanCode(sc.schoolId));
      }
      if (sc.classId) {
        where.push('class_id = ?');
        params.push(cleanCode(sc.classId));
      }
      if (hasClassIds) {
        where.push('class_id IN (' + allowedClassIds.map(() => '?').join(', ') + ')');
        params.push(...allowedClassIds);
      }
      const whereSql = where.length ? (' WHERE ' + where.join(' AND ')) : '';
      students = this.db.prepare('SELECT * FROM students' + whereSql + ' ORDER BY school_id, class_id, code').all(...params);
      sessions = this.db.prepare('SELECT * FROM sessions' + whereSql).all(...params);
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
    const header = [
      'learner_code', 'school_id', 'class_id', 'benchmark_window',
      'initial_step', 'current_step', 'steps_gained',
      'weekly_minutes', 'weekly_goal_min', 'first_try_pct',
      'active_alerts', 'support_group',
      'domain', 'reading_step', 'math_step',
      'latest_wcpm', 'latest_oral_sc', 'oral_wcpm_delta', 'teacher_checks_count',
    ];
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
        r.domain || 'reading',
        r.readingStep == null ? '' : r.readingStep,
        r.mathStep == null ? '' : r.mathStep,
        r.latestWcpm == null ? '' : r.latestWcpm,
        r.latestSelfCorrections == null ? '' : r.latestSelfCorrections,
        r.wcpmDelta == null ? '' : r.wcpmDelta,
        Array.isArray(r.teacherChecks) ? r.teacherChecks.length : 0,
      ].map(esc).join(','));
    }
    return lines.join('\n') + '\n';
  }

  _groupSkillAlerts(studentSummaries) {
    const groups = new Map();
    for (const st of studentSummaries) {
      for (const al of st.needsTeacherAlerts) {
        const dom = al.domain === 'math' ? 'math' : 'reading';
        if (!groups.has(al.id)) {
          groups.set(al.id, {
            id: al.id,
            domain: dom,
            step: al.step,
            strand: al.strand || '',
            skillCode: al.skillCode,
            skillName: al.skillName,
            studioHref: al.studioHref || '',
            studioLabel: al.studioLabel || '',
            students: [],
            words: [],
            l1Notes: [],
            misconceptions: [],
            misconceptionCode: al.misconceptionCode || '',
            misconceptionLabel: al.misconceptionLabel || '',
            misconceptionNote: al.misconceptionNote || '',
          });
        }
        const g = groups.get(al.id);
        if (!g.students.some((x) => x.code === st.code)) {
          g.students.push({ code: st.code, displayAlias: st.displayAlias });
        }
        if (al.word && !g.words.includes(al.word)) g.words.push(al.word);
        if (al.l1Note && !g.l1Notes.includes(al.l1Note)) g.l1Notes.push(al.l1Note);
        if (al.studioHref && !g.studioHref) g.studioHref = al.studioHref;
        if (al.studioLabel && !g.studioLabel) g.studioLabel = al.studioLabel;
        if (al.misconceptionLabel || al.misconceptionNote || al.misconceptionCode) {
          if (!g.misconceptionCode && al.misconceptionCode) g.misconceptionCode = al.misconceptionCode;
          if (!g.misconceptionLabel && al.misconceptionLabel) g.misconceptionLabel = al.misconceptionLabel;
          if (!g.misconceptionNote && al.misconceptionNote) g.misconceptionNote = al.misconceptionNote;
          const mKey = (al.misconceptionCode || al.misconceptionLabel || al.misconceptionNote);
          if (!g.misconceptions.some((m) => (m.code || m.label || m.note) === mKey)) {
            g.misconceptions.push({
              code: al.misconceptionCode || '',
              label: al.misconceptionLabel || '',
              note: al.misconceptionNote || '',
            });
          }
        }
      }
    }
    return [...groups.values()]
      .sort((a, b) => b.students.length - a.students.length || a.step - b.step)
      .map((g) => {
        const studentCodeList = g.students.map((x) => x.code);
        const learnerCodes = studentCodeList.join(',');
        const di = diLinkForGroup(g.step, g.words, studentCodeList, g.domain, g.studioHref, g.studioLabel);
        const isMath = g.domain === 'math';
        const weekParams = ['learners=' + encodeURIComponent(learnerCodes)];
        if (isMath) {
          weekParams.push('domain=math');
          if (g.words.length) weekParams.push('problems=' + encodeURIComponent(g.words.join('\n')));
        } else if (g.words.length) {
          weekParams.push('words=' + encodeURIComponent(g.words.join(',')));
        }
        return {
          ...g,
          studentCount: g.students.length,
          diStudioHref: di.href,
          diStudioLabel: di.label,
          skillBuilderHref: (isMath ? 'packets-math-pathway.html#step=' : 'packets-pathway.html#step=') + g.step + '&builder=1',
          weekPlannerHref: 'packets-week-planner.html#' + weekParams.join('&'),
          oralCheckHref: isMath ? 'packets-check.html' : 'packets-literacy-cbm.html',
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
    const hasMath = rows.some((r) => r.domain === 'math' || r.domain === 'combined' || r.mathStep != null || r.currentStep >= 17);
    const maxDistStep = hasMath ? 17 : 16;
    const stepDistribution = {};
    for (let i = 1; i <= maxDistStep; i += 1) stepDistribution[i] = 0;
    rows.forEach((r) => {
      const k = Math.max(1, Math.min(maxDistStep, Number(r.currentStep) || 1));
      stepDistribution[k] = (stepDistribution[k] || 0) + 1;
    });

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
    const hasMath = schoolBoards.some((b) => Object.prototype.hasOwnProperty.call(b.stepDistribution || {}, 17));
    const maxDistStep = hasMath ? 17 : 16;
    const stepDistribution = {};
    for (let i = 1; i <= maxDistStep; i += 1) {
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
        oralChecks.push({
          code: st.code,
          displayAlias: st.displayAlias,
          wcpm: st.latestWcpm,
          accuracyPct: st.latestOralAccuracy,
          selfCorrections: st.latestSelfCorrections,
          wcpmDelta: st.wcpmDelta,
        });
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
  MATH_DI_STUDIOS_BY_STEP,
  mathDiStudioForStep,
  diLinkForGroup,
  parseStepFromSession,
  extractNeedsTeacher,
  extractTeacherChecks,
};
