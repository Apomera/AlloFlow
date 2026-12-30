/**
 * AlloFlow District Progress Hub — Google Workspace Apps Script Edition (Tier A, $0/year).
 * Runs entirely inside a school or district's own Google Workspace domain backed by a single
 * district-owned Google Spreadsheet (tabs: Schools, Classes, Roster, Sessions, Backpacks,
 * Overrides, SyncTokens, AuditLog).
 *
 * Implements full JSON + CSV contract parity with district-hub/server.cjs & store.cjs
 * (Core Steps 1-10 + PowerUp Steps 11-16, Oral WCPM, L1 transfer notes, 5-Min DI clusters,
 * OneRoster 1.1 CSV import, Live Classroom Pulse, Student Deep-Dive, MTSS Data-Team Packet,
 * Teacher Overrides, and RTI CSV export) so schools can pilot at $0 on Google Workspace and
 * graduate seamlessly to self-hosted Docker when scaling district-wide.
 *
 * CORS Note:
 *   Google Apps Script Web Apps do not answer CORS OPTIONS preflights. Browser clients MUST
 *   send POST requests with Content-Type: text/plain;charset=utf-8 and pass route/token in
 *   the JSON body (or query string for GET), with zero Authorization header.
 *
 * Setup:
 *   1. Create a blank Google Sheet in a district-controlled Shared Drive.
 *   2. Extensions -> Apps Script -> paste this file.
 *   3. Set Script Properties: DISTRICT_NAME, ADMIN_TOKEN, TEACHER_TOKENS_JSON, PSEUDONYMOUS_ONLY ("1").
 *   4. Deploy -> Web app -> Execute as: Me -> Access: Anyone within your Google Workspace domain.
 */

var MAX_HUB_POST_CHARS = 512 * 1024; // 512 KB payload guard
var MAX_SHEET_CELL_CHARS = 49000; // Google Sheets 50,000-char cell safety margin

var SHEET_TABS = {
  schools: ['id', 'name', 'created_at'],
  classes: ['id', 'school_id', 'name', 'teacher_id', 'grade_band', 'created_at'],
  roster: ['code', 'school_id', 'class_id', 'display_alias', 'weekly_goal_min', 'current_step', 'secondary_track', 'updated_at', 'initial_step'],
  sessions: ['session_id', 'student_code', 'school_id', 'class_id', 'measure', 'title', 'finished_local', 'active_ms', 'items_total', 'items_first_try', 'highest_step', 'needs_teacher_json', 'received_at', 'payload_json'],
  backpacks: ['student_code', 'backpack_json', 'updated_at'],
  overrides: ['student_code', 'actor_id', 'action', 'payload_json', 'created_at', 'applied_at'],
  syncTokens: ['token_hash', 'student_code', 'issued_by', 'expires_at', 'revoked_at', 'created_at'],
  audit: ['actor_id', 'role', 'action', 'target', 'details_json', 'created_at']
};

var DI_STUDIOS_BY_STEP = {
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
  16: { href: 'packets-comprehension.html', label: 'Cross-Text Synthesis DI Script' }
};

var MATH_DI_STUDIOS_BY_STEP = {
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
  17: { href: 'packets-data-teach.html', label: 'Data, Statistics & Probability DI Studio' }
};

function mathDiStudioForStep_(step) {
  var s = Math.max(1, Math.min(17, Math.round(Number(step) || 1)));
  return MATH_DI_STUDIOS_BY_STEP[s] || MATH_DI_STUDIOS_BY_STEP[1];
}

function isSafeStudioHref_(href) {
  return /^packets-[a-z0-9-]+\.html(?:#[^\s"'<>]*)?$/i.test(String(href || '').trim());
}

function cleanBackpackKey_(studentCode, domain) {
  var base = cleanCode_(studentCode);
  if (!base) return '';
  var d = String(domain || '').toLowerCase();
  if (d === 'math') return base + '::math';
  if (d === 'typing') return base + '::typing';
  return base;
}

function detectSessionDomain_(sessionObj) {
  if (!sessionObj || typeof sessionObj !== 'object') return 'reading';
  var rawDom = String(sessionObj.domain || (sessionObj.packet && sessionObj.packet.domain) || '').toLowerCase();
  if (rawDom === 'typing') return 'typing';
  if (rawDom === 'math') return 'math';
  if (rawDom === 'reading') return 'reading';
  if (String(sessionObj.kind || '').toLowerCase() === 'alloflow-typing-backpack') return 'typing';
  if (String(sessionObj.kind || '').toLowerCase() === 'alloflow-math-pathway-backpack') return 'math';
  var act = String(sessionObj.activity || '').toLowerCase();
  if (act === 'typing_practice' || act.indexOf('typing_') === 0) return 'typing';
  if (act === 'guided_math_pathway' || act.indexOf('math_') === 0 || act.indexOf('manip_') === 0) return 'math';
  var pid = String(sessionObj.packetId || (sessionObj.packet && sessionObj.packet.id) || sessionObj.lessonId || '').toLowerCase();
  if (pid.indexOf('typing-practice') === 0 || pid.indexOf('typing_practice') === 0) return 'typing';
  if (pid.indexOf('math-pathway') >= 0 || pid.indexOf('guided-math') === 0) return 'math';
  var title = String(sessionObj.lessonTitle || sessionObj.title || '').toLowerCase();
  if (title.indexOf('guided math pathway') >= 0) return 'math';
  if (sessionObj.typingMetrics && typeof sessionObj.typingMetrics === 'object') return 'typing';
  var items = Array.isArray(sessionObj.items) ? sessionObj.items : [];
  for (var i = 0; i < items.length; i++) {
    var ia = String((items[i] && items[i].activity) || '').toLowerCase();
    if (ia === 'typing_practice' || ia.indexOf('typing_') === 0) return 'typing';
    if (ia === 'guided_math_pathway' || ia.indexOf('manip_') === 0 || ia.indexOf('math_') === 0) return 'math';
  }
  return 'reading';
}

function detectBackpackDomain_(backpackObj, explicitDomain) {
  var exp = String(explicitDomain || '').toLowerCase();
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

function inferAlertDomain_(alertId) {
  var aid = String(alertId || '').toLowerCase();
  if (aid.indexOf('di-math-') === 0 || aid.indexOf('math_') === 0 || aid.indexOf('math:') === 0) return 'math';
  if (/^step\d+:/.test(aid) || aid.indexOf('di-read-') === 0) return 'reading';
  return '';
}

function overrideMatchesDomain_(action, payload, domain) {
  var target = String(domain || '').toLowerCase();
  if (target !== 'reading' && target !== 'math') return true;
  var p = payload && typeof payload === 'object' ? payload : {};
  var ovDom = String(p.domain || '').toLowerCase();
  if (ovDom === 'reading' || ovDom === 'math') return ovDom === target;
  var act = String(action || '').toLowerCase();
  if (act === 'set_weekly_goal' || act === 'set_accommodations') return true;
  if (act === 'mark_retaught') {
    var inferred = inferAlertDomain_(p.alertId);
    if (inferred) return inferred === target;
    if (p.teacherCheck && typeof p.teacherCheck === 'object') {
      var tcDom = String(p.teacherCheck.domain || '').toLowerCase();
      if (tcDom === 'reading' || tcDom === 'math') return tcDom === target;
    }
    return true;
  }
  return true;
}

function countScoredSessionItems_(items) {
  var itemsTotal = 0;
  var itemsCorrect = 0;
  var itemsFirstTry = 0;
  var list = Array.isArray(items) ? items : [];
  for (var i = 0; i < list.length; i++) {
    var it = list[i];
    if (!it || typeof it !== 'object') continue;
    var act = String(it.activity || '').toLowerCase();
    if (it.practice === true || it.scored === false || act === 'pathway_oral_wcpm' || act === 'pathway_warmup') {
      continue;
    }
    itemsTotal += 1;
    var ok = it.correct === true || it.correct === 1 || String(it.correct).toLowerCase() === 'true';
    if (ok) itemsCorrect += 1;
    var helpLvl = it.helpLevel != null ? it.helpLevel : (it.help_level || 0);
    var isFirstTry = it.firstTry !== undefined
      ? (it.firstTry === true || it.firstTry === 1 || String(it.firstTry).toLowerCase() === 'true')
      : (Number(it.attempts || it.tries || it.steps_seen || 1) <= 1 && Number(helpLvl) === 0);
    if (ok && isFirstTry) itemsFirstTry += 1;
  }
  return { itemsTotal: itemsTotal, itemsCorrect: itemsCorrect, itemsFirstTry: itemsFirstTry };
}

function parseOralTimestamp_(raw) {
  if (typeof raw === 'number' && isFinite(raw) && raw > 0) return raw;
  var s = String(raw || '').trim();
  if (!s) return 0;
  var p = Date.parse(s);
  return isFinite(p) ? p : 0;
}

function collectTimedOralSummary_(sessionEntries, readingBackpack) {
  var obs = [];
  var order = 0;
  var bpChecks = (readingBackpack && Array.isArray(readingBackpack.oralChecks)) ? readingBackpack.oralChecks : [];
  for (var bi = 0; bi < bpChecks.length; bi++) {
    var oc = bpChecks[bi];
    if (!oc || typeof oc !== 'object') continue;
    var wcpmB = Math.round(Number(oc.wcpm) || 0);
    if (wcpmB <= 0) continue;
    var accRawB = oc.accuracyPct != null ? oc.accuracyPct : oc.accuracy_pct;
    var accB = accRawB != null ? Math.round(Number(accRawB) || 0) : 0;
    var scRawB = oc.selfCorrections != null ? oc.selfCorrections : oc.self_corrections;
    var scB = Math.max(0, Math.round(Number(scRawB) || 0));
    var tsB = parseOralTimestamp_(oc.recordedAt || oc.date || readingBackpack.updatedAt);
    var seqB = Number(oc.seq) || 0;
    var titleB = cleanText_(oc.passageTitle || oc.word || '', 100).toLowerCase();
    obs.push({ ts: tsB, seq: seqB, order: order++, wcpm: wcpmB, acc: accB, sc: scB, title: titleB, source: 'backpack' });
  }
  var list = Array.isArray(sessionEntries) ? sessionEntries : [];
  for (var si = 0; si < list.length; si++) {
    var entry = list[si];
    if (!entry || !entry.payload) continue;
    var pItems = Array.isArray(entry.payload.items) ? entry.payload.items : [];
    var baseTs = parseOralTimestamp_(entry.finishedLocal || entry.receivedAt);
    for (var idx = 0; idx < pItems.length; idx++) {
      var pit = pItems[idx];
      if (!pit || pit.activity !== 'pathway_oral_wcpm') continue;
      var wcpmS = Math.round(Number(pit.wcpm) || 0);
      if (wcpmS <= 0) continue;
      var accRawS = pit.accuracy_pct != null ? pit.accuracy_pct : pit.accuracyPct;
      var accS = accRawS != null ? Math.round(Number(accRawS) || 0) : 0;
      var scRawS = pit.self_corrections != null ? pit.self_corrections : pit.selfCorrections;
      var scS = Math.max(0, Math.round(Number(scRawS) || 0));
      var tsS = parseOralTimestamp_(pit.recordedAt || pit.date) || (baseTs ? baseTs + idx : 0);
      var titleS = cleanText_(pit.word || pit.passageTitle || '', 100).toLowerCase();
      var isDup = false;
      for (var di = 0; di < obs.length; di++) {
        var ex = obs[di];
        if (ex.wcpm !== wcpmS || ex.acc !== accS || ex.sc !== scS) continue;
        if (ex.title && titleS && ex.title !== titleS) continue;
        if (ex.ts > 0 && tsS > 0) {
          if (Math.abs(ex.ts - tsS) <= 15 * 60 * 1000) { isDup = true; break; }
        } else if (ex.source !== 'session') {
          isDup = true;
          break;
        }
      }
      if (isDup) continue;
      obs.push({ ts: tsS, seq: 0, order: order++, wcpm: wcpmS, acc: accS, sc: scS, title: titleS, source: 'session' });
    }
  }
  if (!obs.length) {
    return { latestWcpm: null, latestOralAccuracy: null, latestSelfCorrections: null, wcpmDelta: null };
  }
  obs.sort(function (a, b) {
    return (a.ts - b.ts) || (a.seq - b.seq) || (a.order - b.order);
  });
  var latest = obs[obs.length - 1];
  var prev = obs.length >= 2 ? obs[obs.length - 2] : null;
  return {
    latestWcpm: latest.wcpm,
    latestOralAccuracy: latest.acc,
    latestSelfCorrections: latest.sc,
    wcpmDelta: prev ? (latest.wcpm - prev.wcpm) : null
  };
}

function cleanIsoDate_(val) {
  if (typeof val === 'number' && isFinite(val) && val > 0) {
    var d = new Date(val);
    return isNaN(d.getTime()) ? '' : d.toISOString().slice(0, 10);
  }
  var s = cleanText_(val, 40);
  var m = /^(\d{4}-\d{2}-\d{2})/.exec(s);
  if (m) return m[1];
  if (s && isFinite(Date.parse(s))) {
    var dp = new Date(Date.parse(s));
    return isNaN(dp.getTime()) ? '' : dp.toISOString().slice(0, 10);
  }
  return '';
}

function sanitizeTeacherCheck_(raw, fallbackDomain, fallbackDate) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  var dom = raw.domain === 'math'
    ? 'math'
    : (raw.domain === 'reading' ? 'reading' : (fallbackDomain === 'math' ? 'math' : 'reading'));
  var maxStep = dom === 'math' ? 17 : 16;
  var step = Math.max(1, Math.min(maxStep, Math.round(Number(raw.step) || 1)));
  var observation = cleanText_(raw.observation || raw.outcome || raw.followUp || '', 40);
  var note = cleanText_(raw.note || raw.notes || '', 240);
  var id = cleanText_(raw.id || '', 80);
  var key = cleanText_(raw.key || '', 120);
  var skillName = cleanText_(raw.skillName || raw.milestoneName || raw.skill || raw.key || '', 100);
  if (!observation && !note && !id && !key && !skillName) return null;
  var dateRaw = raw.date != null ? raw.date : (raw.taughtAt != null ? raw.taughtAt : (raw.checkedAt != null ? raw.checkedAt : fallbackDate));
  var nextRaw = raw.nextRecheckDate != null ? raw.nextRecheckDate : raw.dueAt;
  var out = {
    date: cleanIsoDate_(dateRaw),
    step: step,
    domain: dom,
    skillName: skillName || ('Step ' + step),
    observation: observation,
    note: note,
    nextRecheckDate: cleanIsoDate_(nextRaw)
  };
  if (id) out.id = id;
  if (key) out.key = key;
  var strand = cleanText_(raw.strand || '', 60);
  if (strand) out.strand = strand;
  var followUp = cleanText_(raw.followUp || '', 32);
  if (followUp) out.followUp = followUp;
  if (isFinite(Number(raw.recheckDays)) && raw.recheckDays !== '' && raw.recheckDays != null) {
    out.recheckDays = Math.max(1, Math.min(7, Math.round(Number(raw.recheckDays))));
  }
  return out;
}

function parseCheckedAtMs_(val) {
  if (val == null || val === '') return null;
  var num = typeof val === 'number'
    ? val
    : (/^\d+$/.test(String(val).trim()) ? Number(val) : Date.parse(String(val)));
  return isFinite(num) && num > 0 ? Math.round(num) : null;
}

function extractTeacherChecks_(list, defaultDomain) {
  if (!Array.isArray(list) || !list.length) return [];
  var defDom = defaultDomain === 'math' ? 'math' : 'reading';
  var out = [];
  var slice = list.slice(-40);
  for (var i = 0; i < slice.length; i++) {
    var entry = slice[i];
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) continue;
    var dom = entry.domain === 'math' ? 'math' : (entry.domain === 'reading' ? 'reading' : defDom);
    var maxStep = dom === 'math' ? 17 : 16;
    var step = Math.max(1, Math.min(maxStep, Math.round(Number(entry.step) || 1)));
    var rec = {
      date: cleanIsoDate_(entry.date != null ? entry.date : (entry.taughtAt != null ? entry.taughtAt : entry.checkedAt)),
      step: step,
      domain: dom,
      skillName: cleanText_(entry.skillName || entry.milestoneName || entry.skill || entry.key || ('Step ' + step), 100),
      observation: cleanText_(entry.observation || entry.followUp || '', 40),
      note: cleanText_(entry.note || entry.notes || '', 240),
      nextRecheckDate: cleanIsoDate_(entry.nextRecheckDate != null ? entry.nextRecheckDate : entry.dueAt)
    };
    var key = cleanText_(entry.key || '', 120);
    if (key) rec.key = key;
    var followUp = cleanText_(entry.followUp || '', 32);
    if (followUp) rec.followUp = followUp;
    var checkedAt = parseCheckedAtMs_(entry.checkedAt);
    if (checkedAt !== null) rec.checkedAt = checkedAt;
    if (entry.recheckDays != null && entry.recheckDays !== '' && isFinite(Number(entry.recheckDays))) {
      rec.recheckDays = Math.max(1, Math.min(7, Math.round(Number(entry.recheckDays))));
    }
    out.push(rec);
  }
  return out;
}

var OR_ADJECTIVES_ = [
  'Pine', 'Maple', 'Cedar', 'Birch', 'Harbor', 'River', 'Brook', 'Meadow',
  'Spruce', 'Acorn', 'Cove', 'Tide', 'Pebble', 'Clover', 'Willow', 'Linden',
  'Fern', 'Summit', 'Trail', 'Coast', 'Breeze', 'Coral', 'Granite', 'Moss',
  'Alder', 'Rowan', 'Lark', 'Marsh', 'Dune', 'Creek', 'Bay', 'Field'
];

var OR_NOUNS_ = [
  'Fox', 'Owl', 'Finch', 'Wren', 'Loon', 'Seal', 'Hawk', 'Jay',
  'Deer', 'Otter', 'Heron', 'Crane', 'Gull', 'Bear', 'Hare', 'Star',
  'Swan', 'Robin', 'Mink', 'Duck', 'Trout', 'Shell', 'Leaf', 'Kite',
  'Bumble', 'Moth', 'Lynx', 'Puffin', 'Tern', 'Osprey', 'Newt', 'Toad'
];

function getSheet_(name, headers) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.appendRow(headers);
  }
  return sh;
}

function jsonOut_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function csvOut_(csvText) {
  var mime = (ContentService && ContentService.MimeType && (ContentService.MimeType.CSV || ContentService.MimeType.TEXT)) || 'text/csv';
  return ContentService
    .createTextOutput(String(csvText || ''))
    .setMimeType(mime);
}

function safeJsonParse_(raw, fallback) {
  try {
    return JSON.parse(String(raw || ''), function (k, v) {
      return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v;
    });
  } catch (_) {
    return fallback;
  }
}

function sheetCell_(v) {
  if (typeof v === 'number' || typeof v === 'boolean') return v;
  var s = String(v == null ? '' : v);
  if (s.length > MAX_SHEET_CELL_CHARS) s = s.slice(0, MAX_SHEET_CELL_CHARS);
  if (/^[=+@\t\r]|^-(?!\d+(?:\.\d+)?$)/.test(s)) return "'" + s;
  return s;
}

function csvCell_(v) {
  var s = String(v == null ? '' : v);
  if (/^[=+@\t\r]|^-(?!\d+(?:\.\d+)?$)/.test(s)) s = "'" + s;
  return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

function cleanText_(value, maxLen) {
  return String(value == null ? '' : value)
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen || 120);
}

function cleanCode_(value) {
  return String(value == null ? '' : value)
    .replace(/[^\w.-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 48);
}

function constTimeEq_(a, b) {
  var sa = String(a || '');
  var sb = String(b || '');
  var len = Math.max(sa.length, sb.length);
  var diff = sa.length ^ sb.length;
  for (var i = 0; i < len; i++) {
    diff |= (sa.charCodeAt(i) || 0) ^ (sb.charCodeAt(i) || 0);
  }
  return diff === 0 && sa.length > 0;
}

var SHA256_K_ = [
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
];

function utf8Bytes_(str) {
  var s = String(str || '');
  var bytes = [];
  for (var i = 0; i < s.length; i++) {
    var cp = s.charCodeAt(i);
    if (cp >= 0xd800 && cp <= 0xdbff && i + 1 < s.length) {
      var lo = s.charCodeAt(i + 1);
      if (lo >= 0xdc00 && lo <= 0xdfff) {
        cp = ((cp - 0xd800) << 10) + (lo - 0xdc00) + 0x10000;
        i += 1;
      }
    }
    if (cp < 0x80) {
      bytes.push(cp);
    } else if (cp < 0x800) {
      bytes.push(0xc0 | (cp >> 6), 0x80 | (cp & 0x3f));
    } else if (cp < 0x10000) {
      bytes.push(0xe0 | (cp >> 12), 0x80 | ((cp >> 6) & 0x3f), 0x80 | (cp & 0x3f));
    } else {
      bytes.push(
        0xf0 | (cp >> 18),
        0x80 | ((cp >> 12) & 0x3f),
        0x80 | ((cp >> 6) & 0x3f),
        0x80 | (cp & 0x3f)
      );
    }
  }
  return bytes;
}

function sha256PureJsHex_(inputStr) {
  var bytes = utf8Bytes_(inputStr);
  var bitLen = bytes.length * 8;
  bytes.push(0x80);
  while ((bytes.length % 64) !== 56) bytes.push(0);
  var hi = Math.floor(bitLen / 0x100000000);
  var lo = bitLen >>> 0;
  bytes.push(
    (hi >>> 24) & 255, (hi >>> 16) & 255, (hi >>> 8) & 255, hi & 255,
    (lo >>> 24) & 255, (lo >>> 16) & 255, (lo >>> 8) & 255, lo & 255
  );

  var H = [
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
    0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19
  ];
  var W = new Array(64);

  for (var offset = 0; offset < bytes.length; offset += 64) {
    for (var i = 0; i < 16; i++) {
      var j = offset + i * 4;
      W[i] = ((bytes[j] << 24) | (bytes[j + 1] << 16) | (bytes[j + 2] << 8) | bytes[j + 3]) >>> 0;
    }
    for (var t = 16; t < 64; t++) {
      var s0 = ((W[t - 15] >>> 7) | (W[t - 15] << 25)) ^ ((W[t - 15] >>> 18) | (W[t - 15] << 14)) ^ (W[t - 15] >>> 3);
      var s1 = ((W[t - 2] >>> 17) | (W[t - 2] << 15)) ^ ((W[t - 2] >>> 19) | (W[t - 2] << 13)) ^ (W[t - 2] >>> 10);
      W[t] = (W[t - 16] + s0 + W[t - 7] + s1) >>> 0;
    }
    var a = H[0], b = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
    for (var r = 0; r < 64; r++) {
      var S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
      var ch = (e & f) ^ ((~e) & g);
      var temp1 = (h + S1 + ch + SHA256_K_[r] + W[r]) >>> 0;
      var S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
      var maj = (a & b) ^ (a & c) ^ (b & c);
      var temp2 = (S0 + maj) >>> 0;
      h = g; g = f; f = e; e = (d + temp1) >>> 0;
      d = c; c = b; b = a; a = (temp1 + temp2) >>> 0;
    }
    H[0] = (H[0] + a) >>> 0; H[1] = (H[1] + b) >>> 0;
    H[2] = (H[2] + c) >>> 0; H[3] = (H[3] + d) >>> 0;
    H[4] = (H[4] + e) >>> 0; H[5] = (H[5] + f) >>> 0;
    H[6] = (H[6] + g) >>> 0; H[7] = (H[7] + h) >>> 0;
  }

  var out = '';
  for (var k = 0; k < 8; k++) {
    out += ('00000000' + H[k].toString(16)).slice(-8);
  }
  return out;
}

function sha256Hex_(inputStr) {
  var s = String(inputStr || '');
  if (typeof Utilities !== 'undefined' && Utilities && typeof Utilities.computeDigest === 'function' && Utilities.DigestAlgorithm && Utilities.DigestAlgorithm.SHA_256) {
    try {
      var rawBytes = (Utilities.Charset && Utilities.Charset.UTF_8)
        ? Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s, Utilities.Charset.UTF_8)
        : Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s);
      var hex = '';
      for (var i = 0; i < rawBytes.length; i++) {
        var b = (rawBytes[i] + 256) & 255;
        hex += (b < 16 ? '0' : '') + b.toString(16);
      }
      if (hex.length === 64) return hex;
    } catch (_) {}
  }
  return sha256PureJsHex_(s);
}

var SYNC_TOKEN_NONCE_ = 0;

function generateSyncToken_() {
  var hex = '';
  if (typeof Utilities !== 'undefined' && Utilities && typeof Utilities.getUuid === 'function') {
    try {
      hex = (String(Utilities.getUuid()) + String(Utilities.getUuid())).replace(/[^0-9a-f]/gi, '').toLowerCase();
    } catch (_) {}
  }
  if (hex.length < 48 && typeof crypto !== 'undefined' && crypto && typeof crypto.getRandomValues === 'function') {
    try {
      var bytes = new Uint8Array(24);
      crypto.getRandomValues(bytes);
      hex = '';
      for (var i = 0; i < bytes.length; i++) {
        hex += (bytes[i] < 16 ? '0' : '') + bytes[i].toString(16);
      }
    } catch (_) {}
  }
  if (hex.length < 48) {
    SYNC_TOKEN_NONCE_ += 1;
    hex = sha256Hex_([Date.now(), SYNC_TOKEN_NONCE_, Math.random(), Math.random(), Math.random(), Math.random()].join(':'));
  }
  return 'st_' + hex.slice(0, 48);
}

function verifyStudentSyncToken_(rawToken) {
  var tok = String(rawToken || '').trim();
  if (!tok || tok.indexOf('st_') !== 0) return null;
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName('SyncTokens');
  if (!sh) return null;
  var rows = sh.getDataRange().getValues();
  var candidateHash = sha256Hex_(tok);
  var nowMs = Date.now();
  var matchedCode = '';
  for (var i = 1; i < rows.length; i++) {
    var rowHash = String(rows[i][0] || '').trim();
    if (!rowHash) continue;
    if (constTimeEq_(candidateHash, rowHash)) {
      var revokedAt = String(rows[i][4] || '').trim();
      var expiresAt = String(rows[i][3] || '').trim();
      var expMs = Date.parse(expiresAt);
      var stCode = cleanCode_(rows[i][1]);
      if (!revokedAt && expMs && expMs > nowMs && stCode) {
        matchedCode = stCode;
      }
    }
  }
  if (!matchedCode) return null;
  var rosterSh = ss.getSheetByName('Roster');
  if (!rosterSh) return null;
  var rosterRows = rosterSh.getDataRange().getValues();
  var studentExists = false;
  for (var ri = 1; ri < rosterRows.length; ri++) {
    if (cleanCode_(rosterRows[ri][0]) === matchedCode) {
      studentExists = true;
      break;
    }
  }
  if (!studentExists) return null;
  return {
    id: 'qr_' + matchedCode,
    role: 'student',
    studentCode: matchedCode,
    ingestOnly: true
  };
}

function isPseudonymousOnly_() {
  var props = PropertiesService.getScriptProperties();
  return props.getProperty('PSEUDONYMOUS_ONLY') !== '0';
}

function getDistrictName_() {
  var props = PropertiesService.getScriptProperties();
  return props.getProperty('DISTRICT_NAME') || 'District Google Workspace Reading Hub';
}

function authActor_(token) {
  var tok = String(token || '').trim();
  if (!tok) return null;
  var props = PropertiesService.getScriptProperties();
  var adminTok = String(props.getProperty('ADMIN_TOKEN') || '').trim();
  if (adminTok && constTimeEq_(tok, adminTok)) return { id: 'district-admin', role: 'district_admin' };
  var map = safeJsonParse_(props.getProperty('TEACHER_TOKENS_JSON') || '{}', {});
  if (map && typeof map === 'object') {
    var keys = Object.keys(map);
    var matched = null;
    for (var i = 0; i < keys.length; i++) {
      if (constTimeEq_(tok, keys[i])) matched = map[keys[i]];
    }
    if (matched) return matched;
  }
  return verifyStudentSyncToken_(tok);
}

function logAudit_(actor, action, target, details) {
  var sh = getSheet_('AuditLog', SHEET_TABS.audit);
  sh.appendRow([
    sheetCell_(actor ? actor.id : 'system'),
    sheetCell_(actor ? actor.role : 'system'),
    sheetCell_(action),
    sheetCell_(target || ''),
    sheetCell_(JSON.stringify(details || {})),
    new Date().toISOString()
  ]);
}

function parseStepFromSession_(sessionObj) {
  var dom = detectSessionDomain_(sessionObj);
  if (dom === 'typing') return 0;
  var maxAllowed = dom === 'math' ? 17 : 16;
  var maxStep = 0;
  if (sessionObj && Number(sessionObj.currentStep) > 0) {
    maxStep = Math.max(maxStep, Math.min(maxAllowed, Math.round(Number(sessionObj.currentStep))));
  }
  if (sessionObj && sessionObj.packet && Number(sessionObj.packet.pathwayStep) > 0) {
    maxStep = Math.max(maxStep, Math.min(maxAllowed, Math.round(Number(sessionObj.packet.pathwayStep))));
  }
  var items = Array.isArray(sessionObj && sessionObj.items) ? sessionObj.items : [];
  for (var i = 0; i < items.length; i++) {
    var it = items[i] || {};
    if (Number(it.step) > 0) {
      maxStep = Math.max(maxStep, Math.min(maxAllowed, Math.round(Number(it.step))));
    }
    var raw = String(it.target || it.itemId || it.sound || it.missed_sound || it.missedSound || '');
    var m = /step[_\s-]?(\d+)/i.exec(raw);
    if (m) maxStep = Math.max(maxStep, Math.min(maxAllowed, Number(m[1]) || 0));
  }
  if (sessionObj && sessionObj.score && sessionObj.score.measure === 'guided_pathway') {
    maxStep = Math.max(maxStep, Math.min(maxAllowed, Math.round(Number(sessionObj.score.value) || 0)));
  }
  var titleM = /step\s+(\d+)/i.exec(String((sessionObj && (sessionObj.lessonTitle || sessionObj.title)) || ''));
  if (titleM) maxStep = Math.max(maxStep, Math.min(maxAllowed, Number(titleM[1]) || 0));
  return maxStep;
}

function extractNeedsTeacher_(sessionObj) {
  var out = [];
  var seenIds = {};
  var seenSkills = {};
  var sessDom = detectSessionDomain_(sessionObj);
  var fallbackStep = parseStepFromSession_(sessionObj) || 1;

  var topAlerts = Array.isArray(sessionObj && sessionObj.needsTeacherAlerts) ? sessionObj.needsTeacherAlerts : [];
  for (var t = 0; t < topAlerts.length && t < 40; t++) {
    var al = topAlerts[t];
    if (!al || typeof al !== 'object' || al.resolved === true) continue;
    var dom = al.domain === 'math' ? 'math' : (al.domain === 'reading' ? 'reading' : sessDom);
    var maxAllowed = dom === 'math' ? 17 : 16;
    var rawTag = String(al.target || al.missedSound || al.missed_sound || al.sound || '');
    var tm = /step[_\s-]?(\d+)/i.exec(rawTag);
    var step = Math.max(1, Math.min(maxAllowed, Math.round(Number(al.step) || (tm ? Number(tm[1]) : 0) || fallbackStep || 1)));
    var skillCode = cleanCode_(al.skillCode || al.strand || rawTag.replace(/^step[_\s-]?\d+[:_]?/i, '') || al.word || 'skill') || 'skill';
    var id = cleanText_(al.id || '', 80) || ((dom === 'math' ? 'math_s' : 'step') + step + ':' + skillCode);
    var skillKey = dom + ':step' + step + ':' + skillCode;
    if (seenIds[id] || seenSkills[skillKey]) continue;
    seenIds[id] = true;
    seenSkills[skillKey] = true;
    var rawHref = cleanText_(al.studioHref || '', 160);
    out.push({
      id: id,
      domain: dom,
      step: step,
      strand: cleanText_(al.strand || '', 60),
      skillCode: skillCode,
      skillName: cleanText_(al.skillName || al.milestoneName || skillCode.replace(/_/g, ' '), 100),
      word: cleanText_(al.word || (Array.isArray(al.missedWords) && al.missedWords[0]) || (Array.isArray(al.words) && al.words[0]) || '', 80),
      l1Note: cleanText_(al.l1Note || al.l1TransferNote || al.l1_transfer || '', 180),
      misconceptionCode: cleanText_(al.misconceptionCode || '', 64),
      misconceptionLabel: cleanText_(al.misconceptionLabel || '', 120),
      misconceptionNote: cleanText_(al.misconceptionNote || '', 200),
      firstResponse: cleanText_(al.firstResponse || '', 80),
      expectedResponse: cleanText_(al.expectedResponse || '', 80),
      prompt: cleanText_(al.prompt || '', 160),
      studioHref: isSafeStudioHref_(rawHref) ? rawHref : '',
      studioLabel: cleanText_(al.studioLabel || '', 80)
    });
  }

  var items = Array.isArray(sessionObj && sessionObj.items) ? sessionObj.items : [];
  for (var i = 0; i < items.length; i++) {
    var it = items[i] || {};
    var act = String(it.activity || '').toLowerCase();
    var tk = String(it.teach_kind || it.teachKind || '').toLowerCase();
    if (act !== 'pathway_needs_teacher' && tk !== 'needs_teacher') continue;
    var itemIsMath = sessDom === 'math' || act === 'guided_math_pathway' || act.indexOf('manip_') === 0 || act.indexOf('math_') === 0;
    var itemDom = itemIsMath ? 'math' : 'reading';
    var itemMax = itemIsMath ? 17 : 16;
    var raw = String(it.missed_sound || it.missedSound || it.target || it.itemId || it.sound || '');
    var m = /step[_\s-]?(\d+)/i.exec(raw);
    var itemStep = m
      ? Math.max(1, Math.min(itemMax, Number(m[1]) || 1))
      : Math.max(1, Math.min(itemMax, Math.round(Number(it.step) || fallbackStep || 1)));
    var itemSkillCode = raw.replace(/^step[_\s-]?\d+[:_]?/i, '') || cleanCode_(it.strand || it.word || 'pattern');
    var key = (itemDom === 'math' ? 'math_s' : 'step') + itemStep + ':' + itemSkillCode;
    var itemSkillKey = itemDom + ':step' + itemStep + ':' + cleanCode_(itemSkillCode);
    if (seenIds[key] || seenSkills[itemSkillKey]) continue;
    seenIds[key] = true;
    seenSkills[itemSkillKey] = true;
    out.push({
      id: key,
      domain: itemDom,
      step: itemStep,
      strand: cleanText_(it.strand || '', 60),
      skillCode: itemSkillCode,
      skillName: itemSkillCode.replace(/_/g, ' '),
      word: cleanText_(it.word, 80),
      l1Note: cleanText_(it.l1_transfer || it.l1TransferNote || '', 180),
      misconceptionCode: cleanText_(it.misconceptionCode || '', 64),
      misconceptionLabel: cleanText_(it.misconceptionLabel || '', 120),
      misconceptionNote: cleanText_(it.misconceptionNote || '', 200),
      firstResponse: cleanText_(it.firstResponse || '', 80),
      expectedResponse: cleanText_(it.expectedResponse || '', 80),
      prompt: cleanText_(it.prompt || '', 160),
      studioHref: '',
      studioLabel: ''
    });
  }
  return out;
}

function appendHashParams_(baseHref, params) {
  if (!params || !params.length) return baseHref;
  var sep = baseHref.indexOf('#') >= 0 ? '&' : '#';
  return baseHref + sep + params.join('&');
}

function diLinkForGroup_(step, words, studentCodes, domain, explicitHref, explicitLabel) {
  var isMath = String(domain || '').toLowerCase() === 'math';
  var s = Math.max(1, Math.min(isMath ? 20 : 16, Math.round(Number(step) || 1)));
  var fallbackInfo = isMath ? mathDiStudioForStep_(s) : (DI_STUDIOS_BY_STEP[s] || DI_STUDIOS_BY_STEP[3]);
  var baseHref = (isMath && isSafeStudioHref_(explicitHref)) ? String(explicitHref).trim() : fallbackInfo.href;
  var label = (isMath && explicitLabel) ? cleanText_(explicitLabel, 80) : fallbackInfo.label;
  var uniqueItems = [];
  var seenW = {};
  (words || []).forEach(function (w) {
    var cw = cleanText_(w, 80);
    if (cw && !seenW[cw] && uniqueItems.length < 10) {
      seenW[cw] = true;
      uniqueItems.push(cw);
    }
  });
  var uniqueLearners = [];
  var seenL = {};
  (studentCodes || []).forEach(function (c) {
    var cc = cleanCode_(c);
    if (cc && !seenL[cc] && uniqueLearners.length < 12) {
      seenL[cc] = true;
      uniqueLearners.push(cc);
    }
  });
  var params = [];
  if (isMath) {
    if (uniqueItems.length) params.push('problems=' + encodeURIComponent(uniqueItems.join('\n')));
  } else if (s > 2 && uniqueItems.length) {
    params.push('words=' + encodeURIComponent(uniqueItems.join(',')));
  }
  if (uniqueLearners.length) {
    params.push('learners=' + encodeURIComponent(uniqueLearners.join(',')));
  }
  return {
    href: appendHashParams_(baseHref, params),
    label: label
  };
}

function normalizeRoute_(rawRoute, paramsObj) {
  var raw = String(rawRoute || '').trim();
  var out = { route: raw, params: {} };
  if (paramsObj && typeof paramsObj === 'object') {
    Object.keys(paramsObj).forEach(function (k) {
      out.params[k] = paramsObj[k];
    });
  }
  if (!raw) {
    out.route = 'health';
    return out;
  }

  // Strip optional query string embedded in route (e.g. /api/v1/report/mtss-packet?schoolId=s1)
  var qIdx = raw.indexOf('?');
  if (qIdx >= 0) {
    var qs = raw.slice(qIdx + 1);
    raw = raw.slice(0, qIdx);
    qs.split('&').forEach(function (pair) {
      if (!pair) return;
      var eq = pair.indexOf('=');
      var k = eq >= 0 ? decodeURIComponent(pair.slice(0, eq)) : decodeURIComponent(pair);
      var v = eq >= 0 ? decodeURIComponent(pair.slice(eq + 1)) : '';
      if (k && out.params[k] == null) out.params[k] = v;
    });
  }

  if (raw.indexOf('/api/v1/') !== 0) {
    out.route = raw;
    return out;
  }

  if (raw === '/api/v1/health') { out.route = 'health'; return out; }
  if (raw === '/api/v1/classes') { out.route = 'classes'; return out; }
  if (raw === '/api/v1/sessions') { out.route = 'sessions'; return out; }
  if (raw === '/api/v1/roster/import') { out.route = 'roster_import'; return out; }
  if (raw === '/api/v1/roster/oneroster-csv') { out.route = 'oneroster_csv'; return out; }
  if (raw === '/api/v1/dashboard/district') { out.route = 'dashboard_district'; return out; }
  if (raw === '/api/v1/dashboard/growth') { out.route = 'dashboard_growth'; return out; }
  if (raw === '/api/v1/report/mtss-packet') { out.route = 'mtss_packet'; return out; }
  if (raw === '/api/v1/export/rti') { out.route = 'export_rti'; return out; }
  if (raw === '/api/v1/audit') { out.route = 'audit'; return out; }

  var m;
  m = /^\/api\/v1\/dashboard\/class\/([^/]+)$/.exec(raw);
  if (m) { out.route = 'dashboard_class'; out.params.classId = decodeURIComponent(m[1]); return out; }
  m = /^\/api\/v1\/dashboard\/pulse\/([^/]+)$/.exec(raw);
  if (m) { out.route = 'dashboard_pulse'; out.params.classId = decodeURIComponent(m[1]); return out; }
  m = /^\/api\/v1\/dashboard\/school\/([^/]+)$/.exec(raw);
  if (m) { out.route = 'dashboard_school'; out.params.schoolId = decodeURIComponent(m[1]); return out; }
  m = /^\/api\/v1\/student\/([^/]+)\/backpack$/.exec(raw);
  if (m) { out.route = 'backpack'; out.params.code = decodeURIComponent(m[1]); return out; }
  m = /^\/api\/v1\/student\/([^/]+)\/detail$/.exec(raw);
  if (m) { out.route = 'student_detail'; out.params.code = decodeURIComponent(m[1]); return out; }
  m = /^\/api\/v1\/student\/([^/]+)\/override$/.exec(raw);
  if (m) { out.route = 'override'; out.params.code = decodeURIComponent(m[1]); return out; }
  m = /^\/api\/v1\/student\/([^/]+)\/sync-token$/.exec(raw);
  if (m) { out.route = 'sync_token'; out.params.code = decodeURIComponent(m[1]); return out; }
  m = /^\/api\/v1\/student\/([^/]+)\/revoke-sync-tokens$/.exec(raw);
  if (m) { out.route = 'revoke_sync_tokens'; out.params.code = decodeURIComponent(m[1]); return out; }
  m = /^\/api\/v1\/student\/([^/]+)$/.exec(raw);
  if (m) { out.route = 'delete_student'; out.params.code = decodeURIComponent(m[1]); return out; }

  out.route = raw;
  return out;
}

// ==================== SHEET READ / WRITE LAYER ====================

function readSessions_() {
  var sh = getSheet_('Sessions', SHEET_TABS.sessions);
  var rows = sh.getDataRange().getValues();
  var out = [];
  for (var i = 1; i < rows.length; i++) {
    var r = rows[i];
    var sid = String(r[0] || '').trim();
    var code = cleanCode_(r[1]);
    if (!sid && !code) continue;
    out.push({
      rowIndex: i + 1,
      session_id: sid,
      student_code: code,
      school_id: cleanCode_(r[2] || 'default_school'),
      class_id: cleanCode_(r[3] || 'default_class'),
      measure: String(r[4] || ''),
      title: String(r[5] || ''),
      finished_local: String(r[6] || ''),
      active_ms: Number(r[7] || 0),
      items_total: Number(r[8] || 0),
      items_first_try: Number(r[9] || 0),
      highest_step: Number(r[10] || 0),
      needs_teacher_json: String(r[11] || '[]'),
      received_at: String(r[12] || ''),
      payload_json: String(r[13] || '')
    });
  }
  return out;
}

function readRosterMap_(sessions) {
  var sh = getSheet_('Roster', SHEET_TABS.roster);
  var rows = sh.getDataRange().getValues();
  var map = {};
  for (var i = 1; i < rows.length; i++) {
    var r = rows[i];
    var code = cleanCode_(r[0]);
    if (!code) continue;
    var curStep = Math.max(1, Math.min(17, Math.round(Number(r[5]) || 1)));
    var initStep = r.length > 8 && r[8] !== '' && r[8] != null
      ? Math.max(1, Math.min(17, Math.round(Number(r[8]) || curStep)))
      : curStep;
    map[code] = {
      rowIndex: i + 1,
      code: code,
      school_id: cleanCode_(r[1] || 'default_school'),
      class_id: cleanCode_(r[2] || 'default_class'),
      display_alias: String(r[3] || code),
      weekly_goal_min: Math.max(15, Math.min(120, Math.round(Number(r[4]) || 45))),
      current_step: curStep,
      secondary_track: String(r[6] || ''),
      updated_at: String(r[7] || ''),
      initial_step: initStep
    };
  }
  (sessions || []).forEach(function (s) {
    if (!s.student_code) return;
    if (!map[s.student_code]) {
      var stStep = Math.max(1, Math.min(17, Math.round(Number(s.highest_step) || 1)));
      map[s.student_code] = {
        rowIndex: 0,
        code: s.student_code,
        school_id: s.school_id || 'default_school',
        class_id: s.class_id || 'default_class',
        display_alias: s.student_code,
        weekly_goal_min: 45,
        current_step: stStep,
        secondary_track: '',
        updated_at: s.received_at || '',
        initial_step: stStep
      };
    } else if (Number(s.highest_step || 0) > map[s.student_code].current_step) {
      map[s.student_code].current_step = Math.min(17, Number(s.highest_step));
    }
  });
  return map;
}

function readClassesMap_(rosterMap, sessions) {
  var sh = getSheet_('Classes', SHEET_TABS.classes);
  var rows = sh.getDataRange().getValues();
  var map = {};
  for (var i = 1; i < rows.length; i++) {
    var r = rows[i];
    var id = cleanCode_(r[0]);
    if (!id) continue;
    map[id] = {
      id: id,
      school_id: cleanCode_(r[1] || 'default_school'),
      name: String(r[2] || id),
      teacher_id: String(r[3] || ''),
      grade_band: String(r[4] || 'K-12'),
      created_at: String(r[5] || '')
    };
  }
  Object.keys(rosterMap || {}).forEach(function (code) {
    var st = rosterMap[code];
    if (st.class_id && !map[st.class_id]) {
      map[st.class_id] = {
        id: st.class_id,
        school_id: st.school_id || 'default_school',
        name: st.class_id,
        teacher_id: '',
        grade_band: 'K-12',
        created_at: st.updated_at || ''
      };
    }
  });
  (sessions || []).forEach(function (s) {
    if (s.class_id && !map[s.class_id]) {
      map[s.class_id] = {
        id: s.class_id,
        school_id: s.school_id || 'default_school',
        name: s.class_id,
        teacher_id: '',
        grade_band: 'K-12',
        created_at: s.received_at || ''
      };
    }
  });
  return map;
}

function readSchoolsMap_(classesMap, rosterMap, sessions) {
  var sh = getSheet_('Schools', SHEET_TABS.schools);
  var rows = sh.getDataRange().getValues();
  var map = {};
  for (var i = 1; i < rows.length; i++) {
    var r = rows[i];
    var id = cleanCode_(r[0]);
    if (!id) continue;
    map[id] = { id: id, name: String(r[1] || id), created_at: String(r[2] || '') };
  }
  Object.keys(classesMap || {}).forEach(function (cid) {
    var sid = classesMap[cid].school_id;
    if (sid && !map[sid]) map[sid] = { id: sid, name: sid, created_at: '' };
  });
  Object.keys(rosterMap || {}).forEach(function (code) {
    var sid = rosterMap[code].school_id;
    if (sid && !map[sid]) map[sid] = { id: sid, name: sid, created_at: '' };
  });
  (sessions || []).forEach(function (s) {
    if (s.school_id && !map[s.school_id]) map[s.school_id] = { id: s.school_id, name: s.school_id, created_at: '' };
  });
  return map;
}

function upsertSchoolRow_(id, name) {
  var sid = cleanCode_(id);
  if (!sid) return;
  var sh = getSheet_('Schools', SHEET_TABS.schools);
  var rows = sh.getDataRange().getValues();
  var now = new Date().toISOString();
  var cleanName = cleanText_(name || sid, 120);
  for (var i = 1; i < rows.length; i++) {
    if (cleanCode_(rows[i][0]) === sid) {
      if (name && String(rows[i][1]) !== cleanName) {
        sh.getRange(i + 1, 2, 1, 1).setValues([[sheetCell_(cleanName)]]);
      }
      return;
    }
  }
  sh.appendRow([sheetCell_(sid), sheetCell_(cleanName), now]);
}

function upsertClassRow_(clsObj) {
  var cid = cleanCode_(clsObj && clsObj.id);
  if (!cid) return;
  var sid = cleanCode_((clsObj && (clsObj.schoolId || clsObj.school_id)) || 'default_school');
  upsertSchoolRow_(sid, clsObj && clsObj.schoolName ? clsObj.schoolName : '');
  var sh = getSheet_('Classes', SHEET_TABS.classes);
  var rows = sh.getDataRange().getValues();
  var now = new Date().toISOString();
  var name = cleanText_((clsObj && clsObj.name) || cid, 120);
  var teacherId = cleanText_((clsObj && (clsObj.teacherId || clsObj.teacher_id)) || '', 80);
  var gradeBand = cleanText_((clsObj && (clsObj.gradeBand || clsObj.grade_band)) || 'K-12', 24);
  for (var i = 1; i < rows.length; i++) {
    if (cleanCode_(rows[i][0]) === cid) {
      sh.getRange(i + 1, 2, 1, 4).setValues([[
        sheetCell_(sid), sheetCell_(name), sheetCell_(teacherId), sheetCell_(gradeBand)
      ]]);
      return;
    }
  }
  sh.appendRow([sheetCell_(cid), sheetCell_(sid), sheetCell_(name), sheetCell_(teacherId), sheetCell_(gradeBand), now]);
}

function upsertRosterRow_(stObj, preserveExistingStep) {
  var code = cleanCode_(stObj && (stObj.code || stObj.learnerCode || stObj.studentCode));
  if (!code) return;
  var sh = getSheet_('Roster', SHEET_TABS.roster);
  var rows = sh.getDataRange().getValues();
  var now = new Date().toISOString();
  var pseudo = isPseudonymousOnly_();
  var sid = cleanCode_((stObj && (stObj.schoolId || stObj.school_id)) || 'default_school');
  var cid = cleanCode_((stObj && (stObj.classId || stObj.class_id)) || 'default_class');
  var alias = pseudo ? code : cleanText_((stObj && (stObj.displayAlias || stObj.alias)) || code, 80);
  var goalMin = Math.max(15, Math.min(120, Math.round(Number(stObj && (stObj.weeklyGoalMin || stObj.weekly_goal_min)) || 45)));
  var step = Math.max(1, Math.min(17, Math.round(Number(stObj && (stObj.currentStep || stObj.current_step)) || 1)));
  var initStep = Math.max(1, Math.min(17, Math.round(Number(stObj && (stObj.initialStep || stObj.initial_step)) || step)));
  var track = cleanText_((stObj && (stObj.secondaryTrack || stObj.secondary_track)) || '', 24);

  for (var i = 1; i < rows.length; i++) {
    if (cleanCode_(rows[i][0]) === code) {
      var existingStep = Math.max(1, Math.min(17, Math.round(Number(rows[i][5]) || 1)));
      var existingInit = rows[i].length > 8 && rows[i][8] !== '' && rows[i][8] != null
        ? Math.max(1, Math.min(17, Math.round(Number(rows[i][8]) || existingStep)))
        : existingStep;
      var nextStep = preserveExistingStep ? Math.max(existingStep, step) : step;
      var nextTrack = track || String(rows[i][6] || '');
      sh.getRange(i + 1, 2, 1, 8).setValues([[
        sheetCell_(sid), sheetCell_(cid), sheetCell_(alias), goalMin, nextStep, sheetCell_(nextTrack), now, existingInit
      ]]);
      return;
    }
  }
  sh.appendRow([sheetCell_(code), sheetCell_(sid), sheetCell_(cid), sheetCell_(alias), goalMin, step, sheetCell_(track), now, initStep]);
}

function updateStudentFields_(code, patch) {
  var c = cleanCode_(code);
  var sh = getSheet_('Roster', SHEET_TABS.roster);
  var rows = sh.getDataRange().getValues();
  var now = new Date().toISOString();
  for (var i = 1; i < rows.length; i++) {
    if (cleanCode_(rows[i][0]) === c) {
      var goal = patch.weeklyGoalMin != null ? patch.weeklyGoalMin : Math.max(15, Math.min(120, Math.round(Number(rows[i][4]) || 45)));
      var step = patch.currentStep != null ? patch.currentStep : Math.max(1, Math.min(17, Math.round(Number(rows[i][5]) || 1)));
      var track = patch.secondaryTrack != null ? patch.secondaryTrack : String(rows[i][6] || '');
      var initStep = rows[i].length > 8 && rows[i][8] !== '' && rows[i][8] != null ? Number(rows[i][8]) : Math.max(1, Math.min(17, Math.round(Number(rows[i][5]) || 1)));
      sh.getRange(i + 1, 5, 1, 5).setValues([[goal, step, sheetCell_(track), now, initStep]]);
      return true;
    }
  }
  return false;
}

function getPendingOverrides_(studentCode, domain) {
  var code = cleanCode_(studentCode);
  var filterDomain = String(domain || '').toLowerCase();
  var sh = getSheet_('Overrides', SHEET_TABS.overrides);
  var rows = sh.getDataRange().getValues();
  var out = [];
  for (var i = 1; i < rows.length; i++) {
    if (cleanCode_(rows[i][0]) === code && !String(rows[i][5] || '').trim()) {
      var act = String(rows[i][2] || '');
      var payload = safeJsonParse_(rows[i][3] || '{}', {});
      if ((filterDomain === 'reading' || filterDomain === 'math') && !overrideMatchesDomain_(act, payload, filterDomain)) {
        continue;
      }
      out.push({
        id: i,
        action: act,
        payload: payload,
        createdAt: String(rows[i][4] || '')
      });
    }
  }
  return out;
}

function getRecentOverrides_(studentCode, limit) {
  var code = cleanCode_(studentCode);
  var cap = Math.max(1, Math.min(50, Number(limit) || 10));
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName('Overrides');
  if (!sh) return [];
  var rows = sh.getDataRange().getValues();
  var out = [];
  for (var i = rows.length - 1; i >= 1 && out.length < cap; i--) {
    if (cleanCode_(rows[i][0]) !== code) continue;
    var appliedAt = String(rows[i][5] || '').trim();
    out.push({
      id: i,
      action: String(rows[i][2] || ''),
      payload: safeJsonParse_(rows[i][3] || '{}', {}),
      createdAt: String(rows[i][4] || ''),
      appliedAt: appliedAt,
      status: appliedAt ? 'applied' : 'pending'
    });
  }
  return out;
}

function markOverridesApplied_(studentCode, overrideIds, domain) {
  var code = cleanCode_(studentCode);
  if (!code) return 0;
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName('Overrides');
  if (!sh) return 0;
  var rows = sh.getDataRange().getValues();
  var hasExplicit = Array.isArray(overrideIds);
  var idSet = null;
  if (hasExplicit) {
    if (!overrideIds.length) return 0;
    idSet = {};
    for (var k = 0; k < overrideIds.length; k++) {
      idSet[String(overrideIds[k])] = true;
    }
  } else {
    var domNorm = String(domain || '').toLowerCase();
    if (domNorm !== 'reading' && domNorm !== 'math') return 0;
  }
  var now = new Date().toISOString();
  var appliedCount = 0;
  for (var i = 1; i < rows.length; i++) {
    if (cleanCode_(rows[i][0]) !== code) continue;
    if (String(rows[i][5] || '').trim()) continue;
    if (idSet) {
      if (!idSet[String(i)]) continue;
    } else {
      var act = String(rows[i][2] || '');
      var payload = safeJsonParse_(rows[i][3] || '{}', {});
      if (!overrideMatchesDomain_(act, payload, domain)) continue;
    }
    sh.getRange(i + 1, 6, 1, 1).setValues([[sheetCell_(now)]]);
    appliedCount += 1;
  }
  return appliedCount;
}

// ==================== RBAC HELPERS ====================

function canAccessClass_(actor, cls) {
  if (!actor || !cls) return false;
  if (actor.role === 'district_admin') return true;
  if (actor.role === 'principal') return Boolean(actor.schoolId && cleanCode_(actor.schoolId) === cleanCode_(cls.school_id));
  if (actor.role === 'teacher' || actor.role === 'specialist') {
    if (Array.isArray(actor.classIds)) {
      var targetCid = cleanCode_(cls.id);
      for (var i = 0; i < actor.classIds.length; i++) {
        if (cleanCode_(actor.classIds[i]) === targetCid) return true;
      }
    }
    return Boolean(cls.teacher_id && cls.teacher_id === actor.id);
  }
  return false;
}

function resolveEducatorClassIds_(actor, classesMap) {
  var seen = {};
  var out = [];
  if (Array.isArray(actor && actor.classIds)) {
    for (var i = 0; i < actor.classIds.length; i++) {
      var cc = cleanCode_(actor.classIds[i]);
      if (cc && !seen[cc]) {
        seen[cc] = true;
        out.push(cc);
      }
    }
  }
  Object.keys(classesMap || {}).forEach(function (cid) {
    var cls = classesMap[cid];
    if (canAccessClass_(actor, cls) && !seen[cls.id]) {
      seen[cls.id] = true;
      out.push(cls.id);
    }
  });
  return out;
}

function resolveEducatorSchoolIds_(actor, classesMap) {
  var schools = {};
  Object.keys(classesMap || {}).forEach(function (cid) {
    var cls = classesMap[cid];
    if (canAccessClass_(actor, cls) && cls.school_id) {
      schools[cleanCode_(cls.school_id)] = true;
    }
  });
  return schools;
}

function resolveGrowthOrRtiScope_(actor, params) {
  if (!actor || actor.role === 'student' || actor.ingestOnly) {
    return { ok: false, status: 403, error: 'Educator role required.' };
  }
  var reqSchool = cleanCode_(params && params.schoolId ? params.schoolId : '');
  var reqClass = cleanCode_(params && params.classId ? params.classId : '');
  if (actor.role === 'district_admin') {
    var adminScope = {};
    if (reqSchool) adminScope.schoolId = reqSchool;
    if (reqClass) adminScope.classId = reqClass;
    return { ok: true, scope: adminScope };
  }
  var sessions = readSessions_();
  var rosterMap = readRosterMap_(sessions);
  var classesMap = readClassesMap_(rosterMap, sessions);
  if (actor.role === 'principal') {
    var actorSchool = cleanCode_(actor.schoolId || '');
    if (!actorSchool) return { ok: false, status: 403, error: 'Principal account is not scoped to a school.' };
    if (reqSchool && reqSchool !== actorSchool) {
      return { ok: false, status: 403, error: 'Not authorized for this school.' };
    }
    if (reqClass) {
      var pCls = classesMap[reqClass];
      if (!pCls || !canAccessClass_(actor, pCls)) {
        return { ok: false, status: 403, error: 'Not authorized for this class.' };
      }
      return { ok: true, scope: { schoolId: actorSchool, classId: pCls.id } };
    }
    return { ok: true, scope: { schoolId: actorSchool } };
  }
  if (actor.role === 'teacher' || actor.role === 'specialist') {
    var allowedClassIds = resolveEducatorClassIds_(actor, classesMap);
    if (reqSchool) {
      var allowedSchools = resolveEducatorSchoolIds_(actor, classesMap);
      var mySchool = cleanCode_(actor.schoolId || '');
      if (!allowedSchools[reqSchool] && (!mySchool || mySchool !== reqSchool)) {
        return { ok: false, status: 403, error: 'Not authorized for this school.' };
      }
    }
    if (reqClass) {
      var tCls = classesMap[reqClass];
      var permitted = tCls ? canAccessClass_(actor, tCls) : (allowedClassIds.indexOf(reqClass) >= 0);
      if (!permitted) {
        return { ok: false, status: 403, error: 'Not authorized for this class.' };
      }
      return { ok: true, scope: { classId: tCls ? tCls.id : reqClass } };
    }
    return { ok: true, scope: { classIds: allowedClassIds } };
  }
  return { ok: false, status: 403, error: 'Educator role required.' };
}

function resolveMtssSchoolScope_(actor, requestedSchoolRaw) {
  if (!actor || actor.role === 'student' || actor.ingestOnly) {
    return { ok: false, status: 403, error: 'Educator role required.' };
  }
  var reqSchool = cleanCode_(requestedSchoolRaw || '');
  if (actor.role === 'district_admin') {
    return { ok: true, schoolId: reqSchool };
  }
  if (actor.role === 'principal') {
    var actorSchool = cleanCode_(actor.schoolId || '');
    if (!actorSchool) return { ok: false, status: 403, error: 'Principal account is not scoped to a school.' };
    if (reqSchool && reqSchool !== actorSchool) {
      return { ok: false, status: 403, error: 'Not authorized for this school MTSS packet.' };
    }
    return { ok: true, schoolId: actorSchool };
  }
  var sessions = readSessions_();
  var rosterMap = readRosterMap_(sessions);
  var classesMap = readClassesMap_(rosterMap, sessions);
  var allowedSchools = resolveEducatorSchoolIds_(actor, classesMap);
  var allowedSchoolKeys = Object.keys(allowedSchools).sort();
  if (actor.role === 'specialist') {
    if (!allowedSchoolKeys.length) {
      return { ok: false, status: 403, error: 'Not authorized for any school MTSS packet.' };
    }
    if (reqSchool) {
      if (!allowedSchools[reqSchool]) {
        return { ok: false, status: 403, error: 'Not authorized for this school MTSS packet.' };
      }
      return { ok: true, schoolId: reqSchool };
    }
    var specSchool = cleanCode_(actor.schoolId || '');
    return { ok: true, schoolId: (specSchool && allowedSchools[specSchool]) ? specSchool : allowedSchoolKeys[0] };
  }
  if (actor.role === 'teacher') {
    var teachSchool = cleanCode_(actor.schoolId || '');
    if (!teachSchool || !allowedSchools[teachSchool]) {
      return { ok: false, status: 403, error: 'Not authorized for this school MTSS packet.' };
    }
    if (reqSchool && reqSchool !== teachSchool) {
      return { ok: false, status: 403, error: 'Not authorized for this school MTSS packet.' };
    }
    return { ok: true, schoolId: teachSchool };
  }
  return { ok: false, status: 403, error: 'Not authorized for this school MTSS packet.' };
}

function canAccessStudent_(actor, studentCode) {
  if (!actor) return false;
  var code = cleanCode_(studentCode);
  if (actor.role === 'district_admin') return true;
  if (actor.role === 'student') return Boolean(actor.studentCode && cleanCode_(actor.studentCode) === code);
  var sessions = readSessions_();
  var rosterMap = readRosterMap_(sessions);
  var st = rosterMap[code];
  if (!st) return actor.role === 'teacher' || actor.role === 'specialist';
  if (actor.role === 'principal') return actor.schoolId === st.school_id;
  if (actor.role === 'teacher' || actor.role === 'specialist') {
    var classesMap = readClassesMap_(rosterMap, sessions);
    var cls = classesMap[st.class_id] || { id: st.class_id, school_id: st.school_id, teacher_id: '' };
    return canAccessClass_(actor, cls);
  }
  return false;
}

// ==================== ONEROOSTER 1.1 CSV PARSER ====================

function parseCsvText_(raw) {
  var text = String(raw || '').replace(/^\uFEFF/, '');
  var rows = [];
  var row = [];
  var cell = '';
  var inQuotes = false;

  for (var i = 0; i < text.length; i++) {
    var ch = text.charAt(i);
    if (inQuotes) {
      if (ch === '"') {
        if (text.charAt(i + 1) === '"') { cell += '"'; i += 1; }
        else inQuotes = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cell);
      cell = '';
    } else if (ch === '\r') {
      if (text.charAt(i + 1) === '\n') i += 1;
      row.push(cell);
      if (row.some(function (v) { return v.trim() !== ''; })) rows.push(row);
      row = [];
      cell = '';
    } else if (ch === '\n') {
      row.push(cell);
      if (row.some(function (v) { return v.trim() !== ''; })) rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }
  row.push(cell);
  if (row.some(function (v) { return v.trim() !== ''; })) rows.push(row);
  if (rows.length < 2) return [];

  var headers = rows[0].map(function (h) { return h.trim(); });
  var out = [];
  for (var r = 1; r < rows.length; r++) {
    var obj = {};
    for (var c = 0; c < headers.length; c++) {
      obj[headers[c]] = String(rows[r][c] || '').trim();
    }
    out.push(obj);
  }
  return out;
}

function hashBytes_(inputStr) {
  var hex = sha256Hex_(inputStr);
  var bytes = [];
  for (var i = 0; i < hex.length; i += 2) {
    bytes.push(parseInt(hex.slice(i, i + 2), 16));
  }
  return bytes;
}

function deriveFriendlyCode_(sourcedId, salt) {
  var bytes = hashBytes_(String(salt || 'alloflow-district') + ':' + String(sourcedId || ''));
  var adj = OR_ADJECTIVES_[bytes[0] % OR_ADJECTIVES_.length];
  var noun = OR_NOUNS_[bytes[1] % OR_NOUNS_.length];
  var num = (bytes[2] % 90) + 10;
  return adj + noun + String(num);
}

function importRosterBundle_(roster, actor) {
  var schools = Array.isArray(roster && roster.schools) ? roster.schools : [];
  var classes = Array.isArray(roster && roster.classes) ? roster.classes : [];
  var students = Array.isArray(roster && roster.students) ? roster.students : [];
  var sCount = 0;
  var cCount = 0;
  var stCount = 0;

  schools.forEach(function (s) {
    if (!s || !cleanCode_(s.id)) return;
    upsertSchoolRow_(s.id, s.name || s.id);
    sCount += 1;
  });
  classes.forEach(function (c) {
    if (!c || !cleanCode_(c.id)) return;
    upsertClassRow_(c);
    cCount += 1;
  });
  students.forEach(function (st) {
    if (!st || !cleanCode_(st.code || st.learnerCode || st.studentCode)) return;
    upsertRosterRow_(st, false);
    stCount += 1;
  });

  logAudit_(actor, 'roster_import', 'district', {
    schools: sCount,
    classes: cCount,
    students: stCount,
    pseudonymousOnly: isPseudonymousOnly_()
  });
  return { schools: sCount, classes: cCount, students: stCount };
}

function isInactiveOneRosterRow_(row) {
  var st = String((row && row.status) || '').trim().toLowerCase();
  return st === 'tobedeleted' || st === 'inactive';
}

function parseOneRosterBundle_(files, options) {
  var pseudo = options && options.pseudonymousOnly !== false;
  var salt = String((options && options.salt) || 'district-salt');
  var orgRows = parseCsvText_(files.orgsCsv || '');
  var classRows = parseCsvText_(files.classesCsv || '');
  var userRows = parseCsvText_(files.usersCsv || '');
  var enrollRows = parseCsvText_(files.enrollmentsCsv || '');

  var schools = [];
  orgRows.forEach(function (r) {
    if (!r.sourcedId || isInactiveOneRosterRow_(r)) return;
    schools.push({ id: r.sourcedId, name: r.name || r.sourcedId });
  });

  var teacherByClass = {};
  var studentEnrollments = {};
  enrollRows.forEach(function (e) {
    if (!e.classSourcedId || !e.userSourcedId || isInactiveOneRosterRow_(e)) return;
    var role = String(e.role || '').toLowerCase();
    if (role === 'teacher' && !teacherByClass[e.classSourcedId]) {
      teacherByClass[e.classSourcedId] = e.userSourcedId;
    } else if (role === 'student' && !studentEnrollments[e.userSourcedId]) {
      studentEnrollments[e.userSourcedId] = {
        classId: e.classSourcedId,
        schoolId: e.schoolSourcedId || ''
      };
    }
  });

  var classes = [];
  var classById = {};
  classRows.forEach(function (c) {
    if (!c.sourcedId || isInactiveOneRosterRow_(c)) return;
    var schoolId = c.schoolSourcedId || (schools[0] ? schools[0].id : 'default_school');
    var rec = {
      id: c.sourcedId,
      schoolId: schoolId,
      name: c.title || c.classCode || c.sourcedId,
      teacherId: teacherByClass[c.sourcedId] || '',
      gradeBand: c.grades || 'K-12'
    };
    classes.push(rec);
    classById[c.sourcedId] = rec;
  });

  var students = [];
  var binderLines = ['learner_code,sourced_id,given_name,family_name,class_id,school_id'];
  var usedCodes = {};

  userRows.forEach(function (u) {
    if (!u.sourcedId || isInactiveOneRosterRow_(u)) return;
    var role = String(u.role || '').toLowerCase();
    if (role && role !== 'student') return;
    var enr = studentEnrollments[u.sourcedId] || {};
    var cls = classById[enr.classId];
    var classId = enr.classId || (classes[0] ? classes[0].id : 'default_class');
    var schoolId = enr.schoolId || (cls && cls.schoolId) || (schools[0] ? schools[0].id : 'default_school');

    var baseCode = pseudo ? deriveFriendlyCode_(u.sourcedId, salt) : (u.username || u.sourcedId);
    var code = baseCode;
    var suffix = 2;
    while (usedCodes[code]) {
      code = baseCode + String(suffix);
      suffix += 1;
    }
    usedCodes[code] = true;

    var alias = pseudo ? code : ([u.givenName, u.familyName].filter(Boolean).join(' ') || code);
    students.push({
      code: code,
      schoolId: schoolId,
      classId: classId,
      displayAlias: alias,
      weeklyGoalMin: 45,
      currentStep: 1
    });

    binderLines.push([
      code,
      u.sourcedId,
      u.givenName || '',
      u.familyName || '',
      classId,
      schoolId
    ].map(csvCell_).join(','));
  });

  return {
    roster: { schools: schools, classes: classes, students: students },
    binderLookupCsv: binderLines.join('\n') + '\n',
    counts: { schools: schools.length, classes: classes.length, students: students.length }
  };
}

// ==================== CONSOLIDATED ANALYTICS ====================

function buildStudentSummary_(st, sessions, cutoffMs, pseudo) {
  var weeklyMs = 0;
  var totalMs = 0;
  var itemsTotal = 0;
  var itemsFirstTry = 0;
  var latestFinished = '';
  var hasReading = false;
  var hasMath = false;
  var maxReadingStep = 0;
  var maxMathStep = 0;
  var typingAcc = null;
  var activeAlertsMap = {};
  var activeAlertsList = [];
  var teacherChecksMap = {};
  var teacherChecksOrder = [];
  var oralSessionEntries = [];

  function followUpRank_(chk) {
    var fu = String((chk && chk.followUp) || '').toLowerCase();
    if (fu === 'independent' || fu === 'cleared') return 3;
    if (fu === 'needs_practice') return 2;
    return 1;
  }
  function mergeTeacherCheck_(winner, loser) {
    var merged = {};
    Object.keys(winner).forEach(function (k) { merged[k] = winner[k]; });
    if (!merged.note && loser.note) merged.note = loser.note;
    if (!merged.observation && loser.observation) merged.observation = loser.observation;
    if (merged.recheckDays == null && loser.recheckDays != null) merged.recheckDays = loser.recheckDays;
    return merged;
  }
  function addChecks_(list, defDom, priority, recency) {
    var prio = priority == null ? 2 : priority;
    var recTs = recency == null ? 0 : recency;
    extractTeacherChecks_(list, defDom).forEach(function (chk) {
      var k = [chk.domain, chk.key || (chk.step + ':' + chk.skillName), chk.date].join('|');
      var prevSlot = teacherChecksMap[k];
      if (!prevSlot) {
        teacherChecksMap[k] = { chk: chk, priority: prio, recency: recTs };
        teacherChecksOrder.push(k);
        return;
      }
      var prev = prevSlot.chk;
      var incChecked = Number(chk.checkedAt || 0);
      var prevChecked = Number(prev.checkedAt || 0);
      var preferIncoming = false;
      if (incChecked !== prevChecked) {
        preferIncoming = incChecked > prevChecked;
      } else {
        var incRank = followUpRank_(chk);
        var prevRank = followUpRank_(prev);
        if (incRank !== prevRank) {
          preferIncoming = incRank > prevRank;
        } else if (prio !== prevSlot.priority) {
          preferIncoming = prio > prevSlot.priority;
        } else if (recTs !== prevSlot.recency) {
          preferIncoming = recTs > prevSlot.recency;
        } else {
          preferIncoming = String(chk.nextRecheckDate || '') > String(prev.nextRecheckDate || '');
        }
      }
      if (preferIncoming) {
        teacherChecksMap[k] = { chk: mergeTeacherCheck_(chk, prev), priority: prio, recency: recTs };
      } else {
        prevSlot.chk = mergeTeacherCheck_(prev, chk);
      }
    });
  }

  (sessions || []).forEach(function (s) {
    totalMs += Number(s.active_ms || 0);
    itemsTotal += Number(s.items_total || 0);
    itemsFirstTry += Number(s.items_first_try || 0);
    var ts = Date.parse(s.finished_local || s.received_at || '') || Date.parse(s.received_at || '') || 0;
    if (ts >= cutoffMs) weeklyMs += Number(s.active_ms || 0);
    var fin = s.finished_local || s.received_at || '';
    if (fin > latestFinished) latestFinished = fin;

    var parsedPayload = s.payload_json ? safeJsonParse_(s.payload_json, null) : null;
    var sDom = parsedPayload
      ? detectSessionDomain_(parsedPayload)
      : (String(s.title || '').toLowerCase().indexOf('guided math pathway') >= 0 ? 'math' : 'reading');
    var hs = Number(s.highest_step || 0);
    if (sDom === 'typing') {
      if (!typingAcc) {
        typingAcc = {
          sessionsCount: 0, latestWpm: 0, bestWpm: 0, accSum: 0, accCount: 0,
          masteryLevel: 0, activeMs: 0, latestTs: -1, latestLayout: 'qwerty',
          accommodationsMap: {}, errorChars: {}
        };
      }
      var tm = (parsedPayload && parsedPayload.typingMetrics && typeof parsedPayload.typingMetrics === 'object') ? parsedPayload.typingMetrics : {};
      typingAcc.sessionsCount += 1;
      typingAcc.activeMs += Number(s.active_ms || 0);
      var wpmVal = Math.max(0, Math.round(Number(tm.wpm) || 0));
      var accVal = Number(tm.accuracyPct);
      if (isFinite(accVal)) { typingAcc.accSum += accVal; typingAcc.accCount += 1; }
      if (tm.metricComparable !== false && wpmVal > typingAcc.bestWpm) typingAcc.bestWpm = wpmVal;
      if (Number(tm.masteryLevel) > typingAcc.masteryLevel) typingAcc.masteryLevel = Math.round(Number(tm.masteryLevel));
      if (ts >= typingAcc.latestTs) {
        typingAcc.latestTs = ts;
        typingAcc.latestWpm = wpmVal;
        if (tm.keyboardLayout) typingAcc.latestLayout = String(tm.keyboardLayout);
      }
      if (Array.isArray(tm.accommodationsUsed)) {
        tm.accommodationsUsed.forEach(function (a) { if (a) typingAcc.accommodationsMap[String(a)] = true; });
      }
      if (tm.topErrorChars && typeof tm.topErrorChars === 'object') {
        Object.keys(tm.topErrorChars).forEach(function (ch) {
          typingAcc.errorChars[ch] = (typingAcc.errorChars[ch] || 0) + (Number(tm.topErrorChars[ch]) || 0);
        });
      }
    } else if (sDom === 'math') {
      hasMath = true;
      if (hs > maxMathStep) maxMathStep = Math.min(17, hs);
    } else {
      hasReading = true;
      if (hs > maxReadingStep) maxReadingStep = Math.min(16, hs);
    }

    var alerts = safeJsonParse_(s.needs_teacher_json || '[]', []);
    if (Array.isArray(alerts)) {
      alerts.forEach(function (a) {
        if (!a || !a.id) return;
        if (!activeAlertsMap[a.id]) {
          activeAlertsMap[a.id] = true;
          if (!a.domain) {
            var copy = {};
            Object.keys(a).forEach(function (k) { copy[k] = a[k]; });
            copy.domain = sDom;
            activeAlertsList.push(copy);
          } else {
            activeAlertsList.push(a);
          }
        }
      });
    }

    if (parsedPayload) {
      if (Array.isArray(parsedPayload.teacherChecks) && parsedPayload.teacherChecks.length) {
        addChecks_(parsedPayload.teacherChecks, sDom, 2, ts);
      }
      oralSessionEntries.push({
        finishedLocal: s.finished_local || '',
        receivedAt: s.received_at || '',
        payload: parsedPayload
      });
    }
  });

  var readBpRec = readBackpackRecord_(st.code, 'reading');
  var parsedReadBp = null;
  if (readBpRec && readBpRec.backpack && typeof readBpRec.backpack === 'object') {
    parsedReadBp = readBpRec.backpack;
    hasReading = true;
    if (Number(readBpRec.backpack.currentStep) > 0) {
      maxReadingStep = Math.max(maxReadingStep, Math.min(16, Math.round(Number(readBpRec.backpack.currentStep))));
    }
    if (Array.isArray(readBpRec.backpack.teacherChecks) && readBpRec.backpack.teacherChecks.length) {
      addChecks_(readBpRec.backpack.teacherChecks, 'reading', 3, Date.parse(readBpRec.backpack.updatedAt || '') || 0);
    }
  }
  var mathBpRec = readBackpackRecord_(st.code, 'math');
  if (mathBpRec && mathBpRec.backpack && typeof mathBpRec.backpack === 'object') {
    hasMath = true;
    if (Number(mathBpRec.backpack.currentStep) > 0) {
      maxMathStep = Math.max(maxMathStep, Math.min(17, Math.round(Number(mathBpRec.backpack.currentStep))));
    }
    if (Array.isArray(mathBpRec.backpack.teacherChecks) && mathBpRec.backpack.teacherChecks.length) {
      addChecks_(mathBpRec.backpack.teacherChecks, 'math', 3, Date.parse(mathBpRec.backpack.updatedAt || '') || 0);
    }
  }

  // Aggregate Console-logged 15-second check-ins stored inside mark_retaught Overrides rows
  var ovSh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Overrides');
  if (ovSh) {
    var ovRows = ovSh.getDataRange().getValues();
    for (var oi = 1; oi < ovRows.length; oi++) {
      if (cleanCode_(ovRows[oi][0]) !== st.code) continue;
      if (String(ovRows[oi][2] || '') !== 'mark_retaught') continue;
      var ovPl = safeJsonParse_(ovRows[oi][3] || '{}', null);
      if (ovPl && ovPl.teacherCheck && typeof ovPl.teacherCheck === 'object' && !Array.isArray(ovPl.teacherCheck)) {
        var chkObj = {};
        Object.keys(ovPl.teacherCheck).forEach(function (k) { chkObj[k] = ovPl.teacherCheck[k]; });
        if (!chkObj.date && !chkObj.taughtAt && !chkObj.checkedAt) chkObj.date = String(ovRows[oi][4] || '');
        var chkDom = ovPl.domain === 'math' ? 'math' : (chkObj.domain === 'math' ? 'math' : 'reading');
        addChecks_([chkObj], chkDom, 1, Date.parse(String(ovRows[oi][4] || '')) || 0);
      }
    }
  }

  var oralSummary = collectTimedOralSummary_(oralSessionEntries, parsedReadBp);
  var typingSummary = typingAcc ? {
    sessionsCount: typingAcc.sessionsCount,
    latestWpm: typingAcc.latestWpm,
    bestWpm: typingAcc.bestWpm,
    avgAccuracyPct: typingAcc.accCount ? Math.round(typingAcc.accSum / typingAcc.accCount) : null,
    masteryLevel: typingAcc.masteryLevel,
    activeMinutes: Math.round(typingAcc.activeMs / 60000),
    keyboardLayout: typingAcc.latestLayout,
    accommodationsUsed: Object.keys(typingAcc.accommodationsMap).sort(),
    topErrorChars: typingAcc.errorChars
  } : null;
  var domain = (hasMath && hasReading) ? 'combined' : (hasMath ? 'math' : (hasReading ? 'reading' : (typingSummary ? 'typing' : 'reading')));
  var initStep = Number(st.initial_step || 1);
  var stCur = Number(st.current_step || 1);
  var readingStep = (domain === 'reading' || domain === 'combined')
    ? Math.max(1, Math.min(16, maxReadingStep || stCur))
    : null;
  var mathStep = (domain === 'math' || domain === 'combined')
    ? Math.max(1, Math.min(17, maxMathStep || stCur))
    : null;
  var curStep = domain === 'math'
    ? Math.max(stCur, mathStep || 1)
    : (domain === 'combined' ? Math.max(stCur, readingStep || 1, mathStep || 1) : stCur);
  var teacherChecksList = teacherChecksOrder.map(function (k) { return teacherChecksMap[k].chk; });
  teacherChecksList.sort(function (a, b) { return String(b.date || '').localeCompare(String(a.date || '')); });
  teacherChecksList = teacherChecksList.slice(0, 40);

  var weeklyMinutes = Math.round(weeklyMs / 60000);
  var goalMin = Number(st.weekly_goal_min || 45);
  var usagePct = goalMin > 0 ? Math.min(100, Math.round((weeklyMinutes / goalMin) * 100)) : 0;
  var usageStatus = usagePct >= 100 ? 'met' : (usagePct >= 50 ? 'on_track' : 'needs_minutes');
  var firstTryPct = itemsTotal > 0 ? Math.round((itemsFirstTry / itemsTotal) * 100) : null;

  return {
    code: st.code,
    displayAlias: pseudo ? st.code : (st.display_alias || st.code),
    schoolId: st.school_id,
    classId: st.class_id,
    domain: domain,
    readingStep: readingStep,
    mathStep: mathStep,
    initialStep: initStep,
    currentStep: curStep,
    stepsGained: Math.max(0, curStep - initStep),
    latestWcpm: oralSummary.latestWcpm,
    latestOralAccuracy: oralSummary.latestOralAccuracy,
    latestSelfCorrections: oralSummary.latestSelfCorrections,
    wcpmDelta: oralSummary.wcpmDelta,
    secondaryTrack: st.secondary_track || '',
    weeklyMinutes: weeklyMinutes,
    weeklyGoalMin: goalMin,
    usagePct: usagePct,
    usageStatus: usageStatus,
    supportGroup: activeAlertsList.length >= 2
      ? 'specialist_checkin'
      : (activeAlertsList.length === 1
        ? 'targeted_5min_di'
        : (usageStatus === 'needs_minutes' ? 'boost_minutes' : 'on_pace')),
    totalMinutes: Math.round(totalMs / 60000),
    sessionCount: (sessions || []).length,
    itemsTotal: itemsTotal,
    firstTryPct: firstTryPct,
    latestFinished: latestFinished,
    needsTeacherAlerts: activeAlertsList,
    teacherChecks: teacherChecksList,
    hasTyping: Boolean(typingSummary),
    typingSummary: typingSummary
  };
}

function groupSkillAlerts_(studentSummaries) {
  var groups = {};
  (studentSummaries || []).forEach(function (st) {
    (st.needsTeacherAlerts || []).forEach(function (al) {
      if (!al || !al.id) return;
      var dom = al.domain === 'math' ? 'math' : 'reading';
      if (!groups[al.id]) {
        groups[al.id] = {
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
          misconceptionNote: al.misconceptionNote || ''
        };
      }
      var g = groups[al.id];
      if (!g.students.some(function (x) { return x.code === st.code; })) {
        g.students.push({ code: st.code, displayAlias: st.displayAlias });
      }
      if (al.word && g.words.indexOf(al.word) < 0) g.words.push(al.word);
      if (al.l1Note && g.l1Notes.indexOf(al.l1Note) < 0) g.l1Notes.push(al.l1Note);
      if (al.studioHref && !g.studioHref) g.studioHref = al.studioHref;
      if (al.studioLabel && !g.studioLabel) g.studioLabel = al.studioLabel;
      if (al.misconceptionLabel || al.misconceptionNote || al.misconceptionCode) {
        if (!g.misconceptionCode && al.misconceptionCode) g.misconceptionCode = al.misconceptionCode;
        if (!g.misconceptionLabel && al.misconceptionLabel) g.misconceptionLabel = al.misconceptionLabel;
        if (!g.misconceptionNote && al.misconceptionNote) g.misconceptionNote = al.misconceptionNote;
        var mKey = al.misconceptionCode || al.misconceptionLabel || al.misconceptionNote;
        if (!g.misconceptions.some(function (m) { return (m.code || m.label || m.note) === mKey; })) {
          g.misconceptions.push({
            code: al.misconceptionCode || '',
            label: al.misconceptionLabel || '',
            note: al.misconceptionNote || ''
          });
        }
      }
    });
  });

  return Object.keys(groups)
    .map(function (k) { return groups[k]; })
    .sort(function (a, b) { return b.students.length - a.students.length || a.step - b.step; })
    .map(function (g) {
      var studentCodeList = g.students.map(function (x) { return x.code; });
      var learnerCodes = studentCodeList.join(',');
      var di = diLinkForGroup_(g.step, g.words, studentCodeList, g.domain, g.studioHref, g.studioLabel);
      var isMath = g.domain === 'math';
      var weekParams = ['learners=' + encodeURIComponent(learnerCodes)];
      if (isMath) {
        weekParams.push('domain=math');
        if (g.words.length) weekParams.push('problems=' + encodeURIComponent(g.words.join('\n')));
      } else if (g.words.length) {
        weekParams.push('words=' + encodeURIComponent(g.words.join(',')));
      }
      return {
        id: g.id,
        domain: g.domain,
        step: g.step,
        strand: g.strand,
        skillCode: g.skillCode,
        skillName: g.skillName,
        students: g.students,
        studentCount: g.students.length,
        words: g.words,
        l1Notes: g.l1Notes,
        misconceptions: g.misconceptions,
        misconceptionCode: g.misconceptionCode,
        misconceptionLabel: g.misconceptionLabel,
        misconceptionNote: g.misconceptionNote,
        diStudioHref: di.href,
        diStudioLabel: di.label,
        skillBuilderHref: (isMath ? 'packets-math-pathway.html#step=' : 'packets-pathway.html#step=') + g.step + '&builder=1',
        weekPlannerHref: 'packets-week-planner.html#' + weekParams.join('&'),
        oralCheckHref: isMath ? 'packets-check.html' : 'packets-literacy-cbm.html'
      };
    });
}

function indexSessionsByStudent_(sessions) {
  var byStudent = {};
  (sessions || []).forEach(function (s) {
    if (!byStudent[s.student_code]) byStudent[s.student_code] = [];
    byStudent[s.student_code].push(s);
  });
  return byStudent;
}

function listClasses_(actor) {
  var sessions = readSessions_();
  var rosterMap = readRosterMap_(sessions);
  var classesMap = readClassesMap_(rosterMap, sessions);
  var list = Object.keys(classesMap).map(function (k) { return classesMap[k]; });
  if (actor.role === 'principal') {
    list = list.filter(function (c) { return c.school_id === actor.schoolId; });
  } else if (actor.role === 'teacher' || actor.role === 'specialist') {
    list = list.filter(function (c) { return canAccessClass_(actor, c); });
  }
  list.sort(function (a, b) {
    return String(a.school_id).localeCompare(String(b.school_id)) || String(a.name).localeCompare(String(b.name));
  });
  return list;
}

function buildClassDashboard_(classId) {
  var cid = cleanCode_(classId);
  var sessions = readSessions_();
  var rosterMap = readRosterMap_(sessions);
  var classesMap = readClassesMap_(rosterMap, sessions);
  var cls = classesMap[cid];
  if (!cls) return null;

  var pseudo = isPseudonymousOnly_();
  var cutoffMs = Date.now() - 7 * 86400000;
  var byStudent = indexSessionsByStudent_(sessions.filter(function (s) { return s.class_id === cid; }));
  var students = Object.keys(rosterMap)
    .filter(function (code) { return rosterMap[code].class_id === cid; })
    .sort()
    .map(function (code) {
      return buildStudentSummary_(rosterMap[code], byStudent[code] || [], cutoffMs, pseudo);
    });

  var skillGroups = groupSkillAlerts_(students);
  var metCount = students.filter(function (r) { return r.usageStatus === 'met'; }).length;
  var onTrackCount = students.filter(function (r) { return r.usageStatus === 'on_track'; }).length;
  var needsMinCount = students.filter(function (r) { return r.usageStatus === 'needs_minutes'; }).length;

  return {
    scope: 'class',
    classInfo: cls,
    studentCount: students.length,
    usageSummary: {
      met: metCount,
      onTrack: onTrackCount,
      needsMinutes: needsMinCount,
      metPct: students.length ? Math.round((metCount / students.length) * 100) : 0
    },
    skillGroups: skillGroups,
    students: students,
    disclaimer: 'District Google Workspace monitoring — criterion-referenced practice progress, not a standardized test or school grade.'
  };
}

function buildSchoolDashboard_(schoolId) {
  var sid = cleanCode_(schoolId);
  var sessions = readSessions_();
  var rosterMap = readRosterMap_(sessions);
  var classesMap = readClassesMap_(rosterMap, sessions);
  var schoolsMap = readSchoolsMap_(classesMap, rosterMap, sessions);
  var school = schoolsMap[sid];
  if (!school) return null;

  var pseudo = isPseudonymousOnly_();
  var cutoffMs = Date.now() - 7 * 86400000;
  var byStudent = indexSessionsByStudent_(sessions.filter(function (s) { return s.school_id === sid; }));
  var students = Object.keys(rosterMap)
    .filter(function (code) { return rosterMap[code].school_id === sid; })
    .sort()
    .map(function (code) {
      return buildStudentSummary_(rosterMap[code], byStudent[code] || [], cutoffMs, pseudo);
    });

  var hasMath = students.some(function (r) {
    return r.domain === 'math' || r.domain === 'combined' || r.mathStep != null || r.currentStep >= 17;
  });
  var maxDistStep = hasMath ? 17 : 16;
  var stepDistribution = {};
  for (var i = 1; i <= maxDistStep; i++) stepDistribution[i] = 0;
  students.forEach(function (r) {
    var k = Math.max(1, Math.min(maxDistStep, Number(r.currentStep) || 1));
    stepDistribution[k] = (stepDistribution[k] || 0) + 1;
  });

  var metCount = students.filter(function (r) { return r.usageStatus === 'met'; }).length;
  var activeAlerts = students.reduce(function (acc, r) { return acc + r.needsTeacherAlerts.length; }, 0);
  var schoolClasses = Object.keys(classesMap)
    .map(function (k) { return classesMap[k]; })
    .filter(function (c) { return c.school_id === sid; })
    .sort(function (a, b) { return String(a.name).localeCompare(String(b.name)); });

  return {
    scope: 'school',
    school: school,
    classCount: schoolClasses.length,
    studentCount: students.length,
    usageMetPct: students.length ? Math.round((metCount / students.length) * 100) : 0,
    activeAlerts: activeAlerts,
    stepDistribution: stepDistribution,
    topSkillGroups: groupSkillAlerts_(students).slice(0, 8),
    classes: schoolClasses.map(function (c) {
      var cRows = students.filter(function (r) { return r.classId === c.id; });
      var cMet = cRows.filter(function (r) { return r.usageStatus === 'met'; }).length;
      return {
        id: c.id,
        name: c.name,
        teacherId: c.teacher_id,
        gradeBand: c.grade_band,
        studentCount: cRows.length,
        usageMetPct: cRows.length ? Math.round((cMet / cRows.length) * 100) : 0,
        activeAlerts: cRows.reduce(function (acc, r) { return acc + r.needsTeacherAlerts.length; }, 0)
      };
    }),
    disclaimer: 'District Google Workspace monitoring — criterion-referenced practice progress, not a standardized test or school grade.'
  };
}

function buildDistrictDashboard_() {
  var sessions = readSessions_();
  var rosterMap = readRosterMap_(sessions);
  var classesMap = readClassesMap_(rosterMap, sessions);
  var schoolsMap = readSchoolsMap_(classesMap, rosterMap, sessions);
  var schoolIds = Object.keys(schoolsMap).sort(function (a, b) {
    return String(schoolsMap[a].name).localeCompare(String(schoolsMap[b].name));
  });
  var schoolBoards = schoolIds.map(function (sid) { return buildSchoolDashboard_(sid); }).filter(Boolean);
  var totalStudents = schoolBoards.reduce(function (a, b) { return a + b.studentCount; }, 0);
  var totalMet = schoolBoards.reduce(function (a, b) { return a + Math.round((b.usageMetPct / 100) * b.studentCount); }, 0);
  var totalAlerts = schoolBoards.reduce(function (a, b) { return a + b.activeAlerts; }, 0);
  var hasMathDist = schoolBoards.some(function (b) {
    return b && b.stepDistribution && Object.prototype.hasOwnProperty.call(b.stepDistribution, 17);
  });
  var maxDist = hasMathDist ? 17 : 16;
  var stepDistribution = {};
  for (var i = 1; i <= maxDist; i++) {
    stepDistribution[i] = schoolBoards.reduce(function (a, b) { return a + (b.stepDistribution[i] || 0); }, 0);
  }

  return {
    scope: 'district',
    schoolCount: schoolBoards.length,
    studentCount: totalStudents,
    usageMetPct: totalStudents ? Math.round((totalMet / totalStudents) * 100) : 0,
    activeAlerts: totalAlerts,
    stepDistribution: stepDistribution,
    schools: schoolBoards.map(function (b) {
      return {
        id: b.school.id,
        name: b.school.name,
        classCount: b.classCount,
        studentCount: b.studentCount,
        usageMetPct: b.usageMetPct,
        activeAlerts: b.activeAlerts
      };
    }),
    disclaimer: 'District Google Workspace monitoring — criterion-referenced practice progress, not a standardized test or school grade.'
  };
}

function buildClassPulse_(classId) {
  var dash = buildClassDashboard_(classId);
  if (!dash) return null;
  var nowMs = Date.now();
  var activeWindowMs = nowMs - 15 * 60 * 1000;
  var activeNow = [];
  var certificatesToPrint = [];
  var oralChecks = [];

  (dash.students || []).forEach(function (st) {
    var lastRaw = st.latestFinished || '';
    var lastTs = Date.parse(lastRaw) || 0;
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
        wcpmDelta: st.wcpmDelta
      });
    }
  });

  return {
    classId: dash.classInfo.id,
    className: dash.classInfo.name,
    checkedAt: new Date().toISOString(),
    activeNowCount: activeNow.length,
    activeNow: activeNow,
    alertsWaiting: (dash.skillGroups || []).length,
    certificatesReadyCount: certificatesToPrint.length,
    certificatesToPrint: certificatesToPrint,
    oralChecksCount: oralChecks.length,
    oralChecks: oralChecks
  };
}

function buildStudentDetail_(studentCode) {
  var code = cleanCode_(studentCode);
  var allSessions = readSessions_();
  var rosterMap = readRosterMap_(allSessions);
  var st = rosterMap[code];
  if (!st) return null;

  var nowMs = Date.now();
  var cutoffMs = nowMs - 7 * 86400000;
  var sessions = allSessions
    .filter(function (s) { return s.student_code === code; })
    .sort(function (a, b) { return String(b.received_at || '').localeCompare(String(a.received_at || '')); })
    .slice(0, 40);

  var summary = buildStudentSummary_(st, sessions, cutoffMs, isPseudonymousOnly_());
  var sixWeekMinutes = [0, 0, 0, 0, 0, 0];
  var sixWeekSteps = [null, null, null, null, null, null];
  var sixWeekWcpm = [null, null, null, null, null, null];
  var sixWeekWcpmTs = [0, 0, 0, 0, 0, 0];

  sessions.forEach(function (s) {
    var ts = Date.parse(s.finished_local || s.received_at || '') || Date.parse(s.received_at || '') || 0;
    var ageDays = Math.floor((nowMs - ts) / 86400000);
    if (ageDays >= 0 && ageDays < 42) {
      var bucket = 5 - Math.floor(ageDays / 7);
      sixWeekMinutes[bucket] += Math.round(Number(s.active_ms || 0) / 60000);
      var hs = Number(s.highest_step || 0);
      if (hs > 0 && (sixWeekSteps[bucket] == null || hs > sixWeekSteps[bucket])) {
        sixWeekSteps[bucket] = hs;
      }
      if (s.payload_json && String(s.payload_json).indexOf('pathway_oral_wcpm') >= 0) {
        var parsed = safeJsonParse_(s.payload_json, null);
        var items = Array.isArray(parsed && parsed.items) ? parsed.items : [];
        for (var j = 0; j < items.length; j++) {
          var pit = items[j];
          if (pit && pit.activity === 'pathway_oral_wcpm' && Number(pit.wcpm) > 0 && ts >= sixWeekWcpmTs[bucket]) {
            sixWeekWcpm[bucket] = Math.round(Number(pit.wcpm));
            sixWeekWcpmTs[bucket] = ts;
          }
        }
      }
    }
  });

  var bpInfo = readBackpackRecord_(code, 'reading');
  var mathBpInfo = readBackpackRecord_(code, 'math');
  var recentSessions = sessions.slice(0, 10).map(function (s) {
    return {
      sessionId: s.session_id,
      title: s.title,
      measure: s.measure,
      finishedLocal: s.finished_local,
      activeMinutes: Math.round(Number(s.active_ms || 0) / 60000),
      itemsTotal: s.items_total,
      itemsFirstTry: s.items_first_try,
      highestStep: s.highest_step
    };
  });

  return {
    student: summary,
    weeklySeries: sixWeekMinutes.slice(2),
    sixWeekMinutes: sixWeekMinutes,
    sixWeekSteps: sixWeekSteps,
    sixWeekWcpm: sixWeekWcpm,
    recentSessions: recentSessions,
    teacherChecks: summary.teacherChecks || [],
    pendingOverrides: getPendingOverrides_(code),
    recentOverrides: getRecentOverrides_(code, 10),
    hasBackpack: Boolean(bpInfo.backpack || mathBpInfo.backpack),
    hasReadingBackpack: Boolean(bpInfo.backpack),
    hasMathBackpack: Boolean(mathBpInfo.backpack)
  };
}

function buildGrowthDashboard_(scope) {
  var sc = scope || {};
  var sessions = readSessions_();
  var rosterMap = readRosterMap_(sessions);
  var pseudo = isPseudonymousOnly_();
  var now = new Date();
  var cutoffMs = now.getTime() - 7 * 86400000;

  var hasClassIds = Array.isArray(sc.classIds);
  var classIdSet = null;
  if (hasClassIds) {
    classIdSet = {};
    for (var ci = 0; ci < sc.classIds.length; ci++) {
      var cc = cleanCode_(sc.classIds[ci]);
      if (cc) classIdSet[cc] = true;
    }
  }

  var codes = Object.keys(rosterMap);
  if (hasClassIds) {
    codes = codes.filter(function (c) { return Boolean(classIdSet[rosterMap[c].class_id]); });
    sessions = sessions.filter(function (s) { return Boolean(classIdSet[s.class_id]); });
  }
  if (sc.schoolId) {
    var sid = cleanCode_(sc.schoolId);
    codes = codes.filter(function (c) { return rosterMap[c].school_id === sid; });
    sessions = sessions.filter(function (s) { return s.school_id === sid; });
  }
  if (sc.classId) {
    var cid = cleanCode_(sc.classId);
    codes = codes.filter(function (c) { return rosterMap[c].class_id === cid; });
    sessions = sessions.filter(function (s) { return s.class_id === cid; });
  }
  codes.sort();

  var byStudent = indexSessionsByStudent_(sessions);
  var rows = codes.map(function (c) {
    return buildStudentSummary_(rosterMap[c], byStudent[c] || [], cutoffMs, pseudo);
  });

  var supportCounts = { on_pace: 0, boost_minutes: 0, targeted_5min_di: 0, specialist_checkin: 0 };
  var totalStepsGained = 0;
  rows.forEach(function (r) {
    supportCounts[r.supportGroup] = (supportCounts[r.supportGroup] || 0) + 1;
    totalStepsGained += r.stepsGained;
  });

  var month = now.getMonth() + 1;
  var benchmarkWindow = month >= 8 && month <= 11 ? 'Fall' : (month >= 3 && month <= 7 ? 'Spring' : 'Winter');

  return {
    benchmarkWindow: benchmarkWindow,
    studentCount: rows.length,
    totalStepsGained: totalStepsGained,
    avgStepsGained: rows.length ? Number((totalStepsGained / rows.length).toFixed(2)) : 0,
    supportCounts: supportCounts,
    students: rows,
    disclaimer: 'Criterion-referenced instructional support grouping — not a standardized norm or formal diagnosis.'
  };
}

function buildMtssDataPacket_(schoolId) {
  var sessions = readSessions_();
  var rosterMap = readRosterMap_(sessions);
  var classesMap = readClassesMap_(rosterMap, sessions);
  var schoolsMap = readSchoolsMap_(classesMap, rosterMap, sessions);
  var targetSchool = null;
  if (schoolId) {
    targetSchool = schoolsMap[cleanCode_(schoolId)] || null;
  } else {
    var sKeys = Object.keys(schoolsMap).sort(function (a, b) {
      return String(schoolsMap[a].name).localeCompare(String(schoolsMap[b].name));
    });
    targetSchool = sKeys.length ? schoolsMap[sKeys[0]] : null;
  }

  var schoolBoard = targetSchool ? buildSchoolDashboard_(targetSchool.id) : null;
  var growth = buildGrowthDashboard_(targetSchool ? { schoolId: targetSchool.id } : {});
  var students = (growth && growth.students) || [];
  var oralList = students.filter(function (s) { return s.latestWcpm != null; });
  var avgWcpm = oralList.length
    ? Math.round(oralList.reduce(function (acc, s) { return acc + Number(s.latestWcpm || 0); }, 0) / oralList.length)
    : null;
  var topGroups = (schoolBoard && schoolBoard.topSkillGroups) || [];
  var l1AlertCount = topGroups.reduce(function (acc, g) {
    return acc + (Array.isArray(g.l1Notes) && g.l1Notes.length ? (g.studentCount || (g.students ? g.students.length : 0)) : 0);
  }, 0);
  var coreCount = students.filter(function (s) { return Number(s.currentStep || 1) <= 10; }).length;
  var powerUpCount = students.filter(function (s) { return Number(s.currentStep || 1) >= 11; }).length;

  return {
    kind: 'alloflow-mtss-data-packet/1',
    generatedAt: new Date().toISOString(),
    districtName: getDistrictName_(),
    schoolName: targetSchool ? targetSchool.name : 'All Connected Schools',
    studentCount: students.length,
    coreCount: coreCount,
    powerUpCount: powerUpCount,
    usageMetPct: schoolBoard ? schoolBoard.usageMetPct : 0,
    supportCounts: (growth && growth.supportCounts) || { on_pace: 0, boost_minutes: 0, targeted_5min_di: 0, specialist_checkin: 0 },
    crossClassDiGroups: topGroups,
    specialistCheckInList: students
      .filter(function (s) { return s.supportGroup === 'specialist_checkin'; })
      .map(function (s) {
        return {
          code: s.code,
          displayAlias: s.displayAlias,
          step: s.currentStep,
          alerts: (s.needsTeacherAlerts || []).length,
          latestWcpm: s.latestWcpm
        };
      }),
    oralFluencySummary: {
      loggedCount: oralList.length,
      avgWcpm: avgWcpm
    },
    l1EquityNote: l1AlertCount > 0
      ? (l1AlertCount + ' flagged sound pattern(s) match normal home-language (L1) phonological transfer. Try 3-minute contrastive listening before intensifying tier placement.')
      : 'Review multilingual learners\' home-language transfer notes before changing intervention tier.',
    disclaimer: 'Criterion-referenced MTSS data-team brief — informal instructional monitoring, not a standardized norm or formal diagnosis.'
  };
}

function exportRtiCsv_(scope) {
  var board = buildGrowthDashboard_(scope);
  var header = [
    'learner_code', 'school_id', 'class_id', 'benchmark_window',
    'initial_step', 'current_step', 'steps_gained',
    'weekly_minutes', 'weekly_goal_min', 'first_try_pct',
    'active_alerts', 'support_group',
    'domain', 'reading_step', 'math_step',
    'latest_wcpm', 'latest_oral_sc', 'oral_wcpm_delta', 'teacher_checks_count'
  ];
  var lines = [header.join(',')];
  board.students.forEach(function (r) {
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
      Array.isArray(r.teacherChecks) ? r.teacherChecks.length : 0
    ].map(csvCell_).join(','));
  });
  return lines.join('\n') + '\n';
}

var MAX_SHEET_CELL_CHARS_ = 45000;
var SHEET_CHUNK_BODY_CHARS_ = 44900;

function encodeChunkedJson_(jsonStr) {
  var str = String(jsonStr == null ? '' : jsonStr);
  if (str.length <= MAX_SHEET_CELL_CHARS_) {
    return [str];
  }
  if (typeof Utilities !== 'undefined' && Utilities && typeof Utilities.gzip === 'function' && typeof Utilities.newBlob === 'function' && typeof Utilities.base64Encode === 'function') {
    try {
      var gzBlob = Utilities.gzip(Utilities.newBlob(str, 'application/json', 'bp.json'));
      var gzEncoded = 'GZIP:' + Utilities.base64Encode(gzBlob.getBytes());
      if (gzEncoded.length <= MAX_SHEET_CELL_CHARS_) {
        return [gzEncoded];
      }
    } catch (_) {}
  }
  var chunks = [];
  for (var pos = 0; pos < str.length; pos += SHEET_CHUNK_BODY_CHARS_) {
    chunks.push(str.slice(pos, pos + SHEET_CHUNK_BODY_CHARS_));
  }
  var cells = ['CHUNK:' + chunks.length + ':' + chunks[0]];
  for (var k = 1; k < chunks.length; k++) {
    cells.push('C:' + chunks[k]);
  }
  return cells;
}

function decodeChunkedJson_(rowValues, startCol, overflowStartCol) {
  var row = Array.isArray(rowValues) ? rowValues : [];
  var col = typeof startCol === 'number' ? startCol : 1;
  var first = String(row[col] == null ? '' : row[col]);
  if (!first) return '';
  if (first.indexOf('GZIP:') === 0) {
    if (typeof Utilities !== 'undefined' && Utilities && typeof Utilities.base64Decode === 'function' && typeof Utilities.ungzip === 'function' && typeof Utilities.newBlob === 'function') {
      try {
        var rawBytes = Utilities.base64Decode(first.slice(5));
        var gzBlob = Utilities.newBlob(rawBytes, 'application/x-gzip', 'bp.json.gz');
        var outBlob = Utilities.ungzip(gzBlob);
        return typeof outBlob.getDataAsString === 'function' ? outBlob.getDataAsString('UTF-8') : '';
      } catch (_) {
        return '';
      }
    }
    return '';
  }
  if (first.indexOf('CHUNK:') === 0) {
    var m = /^CHUNK:(\d+):([\s\S]*)$/.exec(first);
    if (!m) return '';
    var expectedCount = Math.max(1, Number(m[1]) || 1);
    var out = m[2];
    var ovStart;
    if (typeof overflowStartCol === 'number') {
      ovStart = overflowStartCol;
    } else if (row[col + 1] != null && String(row[col + 1]).indexOf('C:') === 0) {
      ovStart = col + 1;
    } else if (col === 1 && row[3] != null && String(row[3]).indexOf('C:') === 0) {
      ovStart = 3;
    } else {
      ovStart = col + 1;
    }
    for (var k = 1; k < expectedCount; k++) {
      var piece = String(row[ovStart + (k - 1)] == null ? '' : row[ovStart + (k - 1)]);
      if (piece.indexOf('C:') === 0) piece = piece.slice(2);
      out += piece;
    }
    return out;
  }
  return first;
}

function compactSessionPayloadJson_(sessionObj, maxChars) {
  var limit = Math.max(2000, Number(maxChars) || MAX_SHEET_CELL_CHARS_);
  var full = JSON.stringify(sessionObj || {});
  if (full.length <= limit) return full;

  var src = (sessionObj && typeof sessionObj === 'object') ? sessionObj : {};
  var origItems = Array.isArray(src.items) ? src.items : [];
  var essentialItems = [];
  var compactScored = [];
  for (var i = 0; i < origItems.length; i++) {
    var it = origItems[i];
    if (!it || typeof it !== 'object') continue;
    var act = String(it.activity || '').toLowerCase();
    var tk = String(it.teach_kind || it.teachKind || '').toLowerCase();
    if (act === 'pathway_oral_wcpm') {
      essentialItems.push({
        activity: 'pathway_oral_wcpm',
        word: cleanText_(it.word || it.passageTitle || '', 100),
        passageTitle: cleanText_(it.passageTitle || it.word || '', 100),
        wcpm: Number(it.wcpm) || 0,
        accuracy_pct: it.accuracy_pct != null ? it.accuracy_pct : it.accuracyPct,
        self_corrections: it.self_corrections != null ? it.self_corrections : it.selfCorrections,
        recordedAt: it.recordedAt || it.date || '',
        step: Number(it.step) || 0,
        scored: false
      });
    } else if (act === 'pathway_needs_teacher' || tk === 'needs_teacher') {
      essentialItems.push({
        activity: it.activity || 'pathway_needs_teacher',
        teach_kind: 'needs_teacher',
        step: Number(it.step) || 0,
        target: cleanText_(it.target || '', 80),
        missed_sound: cleanText_(it.missed_sound || it.missedSound || '', 80),
        strand: cleanText_(it.strand || '', 60),
        word: cleanText_(it.word || '', 80),
        l1_transfer: cleanText_(it.l1_transfer || it.l1TransferNote || '', 180),
        misconceptionCode: cleanText_(it.misconceptionCode || '', 64),
        misconceptionLabel: cleanText_(it.misconceptionLabel || '', 120),
        misconceptionNote: cleanText_(it.misconceptionNote || '', 200),
        firstResponse: cleanText_(it.firstResponse || '', 80),
        expectedResponse: cleanText_(it.expectedResponse || '', 80),
        prompt: cleanText_(it.prompt || '', 160),
        correct: Boolean(it.correct),
        attempts: Number(it.attempts) || 1
      });
    } else {
      var mini = {
        activity: cleanText_(it.activity || '', 48),
        step: Number(it.step) || 0,
        word: cleanText_(it.word || '', 60),
        target: cleanText_(it.target || it.sound || '', 60),
        correct: Boolean(it.correct),
        attempts: Number(it.attempts || it.tries || 1) || 1
      };
      if (it.firstTry !== undefined) mini.firstTry = Boolean(it.firstTry);
      if (it.helpLevel != null || it.help_level != null) mini.helpLevel = Number(it.helpLevel != null ? it.helpLevel : it.help_level) || 0;
      if (it.practice === true) mini.practice = true;
      if (it.scored === false) mini.scored = false;
      compactScored.push(mini);
    }
  }

  function buildCompactedObj(scoredCap) {
    var obj = {
      kind: src.kind || 'alloflow-take-home-result',
      schemaVersion: src.schemaVersion || 3,
      sessionId: src.sessionId || '',
      learner: src.learner || src.learnerName || '',
      domain: detectSessionDomain_(src),
      activity: src.activity || '',
      packetId: src.packetId || '',
      lessonId: src.lessonId || '',
      lessonTitle: cleanText_(src.lessonTitle || src.title || '', 140),
      measure: cleanText_(src.measure || '', 48),
      currentStep: parseStepFromSession_(src),
      startedLocal: cleanText_(src.startedLocal || src.startedAt || '', 40),
      finishedLocal: cleanText_(src.finishedLocal || src.finishedAt || '', 40),
      activeMs: Math.max(0, Math.round(Number(src.activeMs || src.durationMs) || 0)),
      score: src.score || null,
      packet: src.packet ? {
        id: cleanText_(src.packet.id || '', 80),
        domain: cleanText_(src.packet.domain || '', 24),
        measure: cleanText_(src.packet.measure || '', 48),
        pathwayStep: Number(src.packet.pathwayStep) || 0
      } : null,
      pathwaySummary: src.pathwaySummary || null,
      oralChecks: Array.isArray(src.oralChecks) ? src.oralChecks.slice(-40) : [],
      teacherChecks: extractTeacherChecks_(src.teacherChecks, detectSessionDomain_(src)),
      needsTeacherAlerts: extractNeedsTeacher_(src),
      items: essentialItems.concat(scoredCap > 0 ? compactScored.slice(-scoredCap) : []),
      _compacted: true,
      _originalItemsCount: origItems.length
    };
    return JSON.stringify(obj);
  }

  var caps = [compactScored.length, 200, 100, 40, 10, 0];
  for (var c = 0; c < caps.length; c++) {
    var candidate = buildCompactedObj(caps[c]);
    if (candidate.length <= limit) return candidate;
  }

  var minimal = JSON.stringify({
    sessionId: cleanCode_(src.sessionId || ''),
    learner: cleanCode_(src.learner || src.learnerName || ''),
    domain: detectSessionDomain_(src),
    currentStep: parseStepFromSession_(src),
    lessonTitle: cleanText_(src.lessonTitle || src.title || '', 120),
    finishedLocal: cleanText_(src.finishedLocal || src.finishedAt || '', 40),
    activeMs: Math.max(0, Math.round(Number(src.activeMs || src.durationMs) || 0)),
    oralChecks: Array.isArray(src.oralChecks) ? src.oralChecks.slice(-20) : [],
    teacherChecks: extractTeacherChecks_(src.teacherChecks, detectSessionDomain_(src)).slice(-20),
    needsTeacherAlerts: extractNeedsTeacher_(src).slice(0, 20),
    items: essentialItems.slice(-20),
    _compacted: true,
    _originalItemsCount: origItems.length
  });
  return minimal.length <= limit ? minimal : JSON.stringify({
    sessionId: cleanCode_(src.sessionId || ''),
    learner: cleanCode_(src.learner || src.learnerName || ''),
    domain: detectSessionDomain_(src),
    currentStep: parseStepFromSession_(src),
    _compacted: true
  });
}

function readBackpackRecord_(code, domain) {
  var c = cleanCode_(code);
  if (!c) return { backpack: null, updatedAt: null };
  var dom = String(domain || '').toLowerCase() === 'math' ? 'math' : 'reading';
  var key = cleanBackpackKey_(c, dom);
  var sh = getSheet_('Backpacks', SHEET_TABS.backpacks);
  var rows = sh.getDataRange().getValues();
  for (var i = 1; i < rows.length; i++) {
    var rowKey = String(rows[i][0] || '').trim();
    if (rowKey === key || (dom === 'reading' && rowKey.indexOf('::') < 0 && cleanCode_(rowKey) === c)) {
      var decoded = decodeChunkedJson_(rows[i], 1, 3);
      return {
        backpack: safeJsonParse_(decoded, null),
        updatedAt: rows[i][2] || null
      };
    }
  }
  return { backpack: null, updatedAt: null };
}

function getSheetBackpack_(code, domain) {
  return readBackpackRecord_(code, domain);
}

function saveSheetBackpack_(code, bp, explicitDomain) {
  var c = cleanCode_(code);
  if (!c) return;
  var parsed = typeof bp === 'string' ? safeJsonParse_(bp, null) : bp;
  var dom = detectBackpackDomain_(parsed, explicitDomain);
  var key = cleanBackpackKey_(c, dom);
  var sh = getSheet_('Backpacks', SHEET_TABS.backpacks);
  var rows = sh.getDataRange().getValues();
  var payload = typeof bp === 'string' ? bp : JSON.stringify(bp || {});
  var encodedCells = encodeChunkedJson_(payload);
  var now = new Date().toISOString();
  var updated = false;
  var hadCurrentBp = false;
  var otherKey = cleanBackpackKey_(c, dom === 'math' ? 'reading' : 'math');
  var hasOtherBp = false;
  var otherStep = 0;
  for (var i = 1; i < rows.length; i++) {
    var rowKey = String(rows[i][0] || '').trim();
    var isOther = rowKey === otherKey || (dom === 'math' && rowKey.indexOf('::') < 0 && cleanCode_(rowKey) === c);
    if (isOther) {
      hasOtherBp = true;
      var otherBp = safeJsonParse_(decodeChunkedJson_(rows[i], 1, 3), null);
      if (otherBp && Number(otherBp.currentStep) > 0) {
        otherStep = Math.max(1, Math.min(dom === 'math' ? 16 : 17, Math.round(Number(otherBp.currentStep))));
      }
    }
    if (rowKey === key || (dom === 'reading' && rowKey.indexOf('::') < 0 && cleanCode_(rowKey) === c)) {
      hadCurrentBp = true;
      var writeVals = [sheetCell_(encodedCells[0]), now];
      for (var ec = 1; ec < encodedCells.length; ec++) {
        writeVals.push(encodedCells[ec]);
      }
      var existingTailCols = Math.max(0, rows[i].length - 1);
      while (writeVals.length < existingTailCols) {
        writeVals.push('');
      }
      var totalNeededCols = 1 + writeVals.length;
      if (typeof sh.getMaxColumns === 'function' && typeof sh.insertColumnsAfter === 'function' && totalNeededCols > sh.getMaxColumns()) {
        sh.insertColumnsAfter(sh.getMaxColumns(), totalNeededCols - sh.getMaxColumns());
      }
      sh.getRange(i + 1, 2, 1, writeVals.length).setValues([writeVals]);
      updated = true;
    }
  }
  if (!updated) {
    var appendVals = [sheetCell_(key), sheetCell_(encodedCells[0]), now];
    for (var ac = 1; ac < encodedCells.length; ac++) {
      appendVals.push(encodedCells[ac]);
    }
    if (typeof sh.getMaxColumns === 'function' && typeof sh.insertColumnsAfter === 'function' && appendVals.length > sh.getMaxColumns()) {
      sh.insertColumnsAfter(sh.getMaxColumns(), appendVals.length - sh.getMaxColumns());
    }
    sh.appendRow(appendVals);
  }
  if (parsed && typeof parsed === 'object' && parsed.currentStep) {
    var maxStep = dom === 'math' ? 17 : 16;
    var stepNum = Math.max(1, Math.min(maxStep, Math.round(Number(parsed.currentStep) || 1)));
    var patch = {
      secondaryTrack: parsed.secondaryHandoff && parsed.secondaryHandoff.track ? cleanText_(parsed.secondaryHandoff.track, 24) : ''
    };
    var rSheet = getSheet_('Roster', SHEET_TABS.roster);
    var rRows = rSheet.getDataRange().getValues();
    var existingCur = 1;
    for (var ri = 1; ri < rRows.length; ri++) {
      if (cleanCode_(rRows[ri][0]) === c) {
        existingCur = Math.max(1, Math.min(17, Math.round(Number(rRows[ri][5]) || 1)));
        break;
      }
    }
    if (hasOtherBp) {
      patch.currentStep = Math.max(otherStep || existingCur, stepNum);
    } else if (!hadCurrentBp && stepNum === 1 && existingCur > 1) {
      patch.currentStep = existingCur;
    } else {
      patch.currentStep = stepNum;
    }
    if (parsed.weeklyGoalMin) {
      patch.weeklyGoalMin = Math.max(15, Math.min(120, Math.round(Number(parsed.weeklyGoalMin))));
    }
    updateStudentFields_(c, patch);
  }
  return dom;
}

var ALLOWED_HOME_LANGS_ = ['en', 'es', 'fr', 'zh', 'ar', 'vi', 'pt', 'ht', 'so', 'ru', 'uk'];

function sanitizeHomeLanguage_(raw) {
  var lang = String(raw == null ? '' : raw).trim().toLowerCase();
  return ALLOWED_HOME_LANGS_.indexOf(lang) >= 0 ? lang : '';
}

function applyOverride_(studentCode, overrideObj, actor) {
  var code = cleanCode_(studentCode);
  var sessions = readSessions_();
  var rosterMap = readRosterMap_(sessions);
  var st = rosterMap[code];
  if (!st) throw new Error('Student not found: ' + code);

  // Ensure student has a Roster row if synthesized from Sessions
  if (!st.rowIndex) {
    upsertRosterRow_({
      code: st.code,
      schoolId: st.school_id,
      classId: st.class_id,
      displayAlias: st.display_alias,
      weeklyGoalMin: st.weekly_goal_min,
      currentStep: st.current_step,
      initialStep: st.initial_step,
      secondaryTrack: st.secondary_track
    }, true);
  }

  var now = new Date().toISOString();
  var action = cleanText_(overrideObj && overrideObj.action, 40);
  if (['set_step', 'set_weekly_goal', 'mark_retaught', 'set_accommodations'].indexOf(action) < 0) {
    throw new Error('Unsupported override action: ' + action);
  }

  var storedPayload = overrideObj;
  var extraOut = {};
  if (action === 'set_step') {
    var ovDomain = overrideObj.domain === 'reading' ? 'reading' : (overrideObj.domain === 'math' ? 'math' : '');
    var maxStep = ovDomain === 'reading' ? 16 : 17;
    var nextStep = Math.max(1, Math.min(maxStep, Math.round(Number(overrideObj.step) || 1)));
    var storedCurStep = nextStep;
    if (ovDomain) {
      var otherRec = readBackpackRecord_(code, ovDomain === 'math' ? 'reading' : 'math');
      if (otherRec && otherRec.backpack && Number(otherRec.backpack.currentStep) > 0) {
        storedCurStep = Math.max(nextStep, Math.round(Number(otherRec.backpack.currentStep)));
      }
    }
    updateStudentFields_(code, { currentStep: storedCurStep });
    storedPayload = ovDomain ? { action: 'set_step', step: nextStep, domain: ovDomain } : { action: 'set_step', step: nextStep };
  } else if (action === 'set_weekly_goal') {
    var nextGoal = Math.max(15, Math.min(120, Math.round(Number(overrideObj.weeklyGoalMin) || 45)));
    updateStudentFields_(code, { weeklyGoalMin: nextGoal });
    storedPayload = { action: 'set_weekly_goal', weeklyGoalMin: nextGoal };
  } else if (action === 'mark_retaught') {
    var alertId = cleanText_(overrideObj.alertId || '', 80);
    var sh = getSheet_('Sessions', SHEET_TABS.sessions);
    var rows = sh.getDataRange().getValues();
    for (var i = 1; i < rows.length; i++) {
      if (cleanCode_(rows[i][1]) !== code) continue;
      var arr = safeJsonParse_(rows[i][11] || '[]', []);
      if (!Array.isArray(arr)) continue;
      var filtered = arr.filter(function (a) { return a && a.id !== alertId; });
      if (filtered.length !== arr.length) {
        sh.getRange(i + 1, 12, 1, 1).setValues([[sheetCell_(JSON.stringify(filtered))]]);
      }
    }
    var rawRtDom = String(overrideObj.domain || '').toLowerCase();
    var tcRaw = (overrideObj.teacherCheck && typeof overrideObj.teacherCheck === 'object' && !Array.isArray(overrideObj.teacherCheck))
      ? overrideObj.teacherCheck
      : null;
    var tcDom = tcRaw ? String(tcRaw.domain || '').toLowerCase() : '';
    var rtDom = (rawRtDom === 'math' || rawRtDom === 'reading')
      ? rawRtDom
      : ((tcDom === 'math' || tcDom === 'reading') ? tcDom : inferAlertDomain_(alertId));
    var savedCheck = tcRaw ? sanitizeTeacherCheck_(tcRaw, rtDom || 'reading', now) : null;
    storedPayload = { action: 'mark_retaught', alertId: alertId };
    if (rtDom) storedPayload.domain = rtDom;
    if (savedCheck) {
      storedPayload.teacherCheck = savedCheck;
      extraOut.teacherCheck = savedCheck;
    }
  } else if (action === 'set_accommodations') {
    var untimedMode = Boolean(overrideObj.untimedMode);
    var homeLanguage = sanitizeHomeLanguage_(overrideObj.homeLanguage);
    storedPayload = { action: 'set_accommodations', untimedMode: untimedMode, homeLanguage: homeLanguage };
    extraOut.accommodations = { untimedMode: untimedMode, homeLanguage: homeLanguage };
  }

  var ovSheet = getSheet_('Overrides', SHEET_TABS.overrides);
  ovSheet.appendRow([
    sheetCell_(code),
    sheetCell_(actor.id),
    sheetCell_(action),
    sheetCell_(JSON.stringify(storedPayload)),
    now,
    ''
  ]);

  logAudit_(actor, 'teacher_override_' + action, code, storedPayload);
  var res = { ok: true, studentCode: code, action: action, appliedAt: now };
  if (extraOut.accommodations) res.accommodations = extraOut.accommodations;
  if (extraOut.teacherCheck) res.teacherCheck = extraOut.teacherCheck;
  return res;
}

function issueStudentSyncToken_(studentCode, ttlDays, actor) {
  var code = cleanCode_(studentCode);
  if (!code) throw new Error('Student code required.');
  var sessions = readSessions_();
  var rosterMap = readRosterMap_(sessions);
  var st = rosterMap[code];
  if (!st) throw new Error('Student not found: ' + code);

  var ttl = Math.max(1, Math.min(30, Math.round(Number(ttlDays) || 7)));
  var nowMs = Date.now();
  var createdAt = new Date(nowMs).toISOString();
  var expiresAt = new Date(nowMs + ttl * 86400000).toISOString();
  var rawToken = generateSyncToken_();
  var tokenHash = sha256Hex_(rawToken);

  var sh = getSheet_('SyncTokens', SHEET_TABS.syncTokens);
  sh.appendRow([
    sheetCell_(tokenHash),
    sheetCell_(code),
    sheetCell_(actor ? actor.id : 'educator'),
    sheetCell_(expiresAt),
    '',
    sheetCell_(createdAt)
  ]);

  logAudit_(actor, 'issue_sync_token', code, { ttlDays: ttl, expiresAt: expiresAt });
  return {
    ok: true,
    studentCode: code,
    token: rawToken,
    expiresAt: expiresAt,
    scope: 'ingest_only'
  };
}

function revokeStudentSyncTokens_(studentCode, actor) {
  var code = cleanCode_(studentCode);
  if (!code) throw new Error('Student code required.');
  var sh = getSheet_('SyncTokens', SHEET_TABS.syncTokens);
  var rows = sh.getDataRange().getValues();
  var now = new Date().toISOString();
  var revokedCount = 0;
  for (var i = 1; i < rows.length; i++) {
    if (cleanCode_(rows[i][1]) === code && !String(rows[i][4] || '').trim()) {
      sh.getRange(i + 1, 5, 1, 1).setValues([[sheetCell_(now)]]);
      revokedCount += 1;
    }
  }
  logAudit_(actor, 'revoke_sync_tokens', code, { revokedCount: revokedCount });
  return {
    ok: true,
    studentCode: code,
    revokedCount: revokedCount
  };
}

function deleteMatchingRows_(sheetName, matchFn) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(sheetName);
  if (!sh) return 0;
  var rows = sh.getDataRange().getValues();
  var removed = 0;
  var hasDeleteRow = typeof sh.deleteRow === 'function';
  for (var i = rows.length - 1; i >= 1; i--) {
    if (!matchFn(rows[i])) continue;
    if (hasDeleteRow) {
      sh.deleteRow(i + 1);
    } else {
      var width = Math.max(1, rows[i].length);
      var blanks = [];
      for (var c = 0; c < width; c++) blanks.push('');
      sh.getRange(i + 1, 1, 1, width).setValues([blanks]);
    }
    removed += 1;
  }
  return removed;
}

function deleteStudent_(studentCode, actor) {
  var code = cleanCode_(studentCode);
  if (!code) throw new Error('Student code required.');
  var mathKey = cleanBackpackKey_(code, 'math');
  var typingKey = cleanBackpackKey_(code, 'typing');
  var sessionsRemoved = deleteMatchingRows_('Sessions', function (r) {
    return cleanCode_(r[1]) === code;
  });
  var backpacksRemoved = deleteMatchingRows_('Backpacks', function (r) {
    var rk = String(r[0] || '').trim();
    return rk === code || rk === mathKey || rk === typingKey || (rk.indexOf('::') < 0 && cleanCode_(rk) === code);
  });
  var overridesRemoved = deleteMatchingRows_('Overrides', function (r) {
    return cleanCode_(r[0]) === code;
  });
  var tokensRemoved = deleteMatchingRows_('SyncTokens', function (r) {
    return cleanCode_(r[1]) === code;
  });
  var rosterRemoved = deleteMatchingRows_('Roster', function (r) {
    return cleanCode_(r[0]) === code;
  });
  logAudit_(actor, 'student_hard_delete', code, {
    sessionsRemoved: sessionsRemoved,
    backpacksRemoved: backpacksRemoved,
    overridesRemoved: overridesRemoved,
    tokensRemoved: tokensRemoved,
    studentRemoved: rosterRemoved
  });
  return {
    ok: true,
    studentCode: code,
    deleted: rosterRemoved > 0,
    sessionsRemoved: sessionsRemoved,
    backpacksRemoved: backpacksRemoved,
    overridesRemoved: overridesRemoved,
    tokensRemoved: tokensRemoved
  };
}

// ==================== WEB APP ENTRYPOINTS ====================

function doGet(e) {
  try {
    var rawParams = (e && e.parameter) || {};
    var norm = normalizeRoute_(rawParams.route || 'health', rawParams);
    var route = norm.route;
    var params = norm.params;

    if (route === 'health') {
      var healthOut = {
        ok: true,
        service: 'alloflow-district-hub-apps-script',
        version: 1,
        districtName: getDistrictName_(),
        pseudonymousOnly: isPseudonymousOnly_(),
        syncTokensEnabled: true,
        minimalScopeReady: true
      };
      var maybeTok = String(params.token || '').trim();
      if (maybeTok) {
        var maybeActor = authActor_(maybeTok);
        if (maybeActor && !maybeActor.ingestOnly) {
          healthOut.authenticatedRole = maybeActor.role;
        }
      }
      return jsonOut_(healthOut);
    }

    var actor = authActor_(String(params.token || ''));
    if (!actor) return jsonOut_({ ok: false, error: 'District token required.' });

    if (actor.ingestOnly && route !== 'backpack') {
      return jsonOut_({ ok: false, error: 'Educator role required: student QR sync tokens are limited to own sessions and backpack.' });
    }

    if (route === 'backpack') {
      var bpCode = cleanCode_(params.code || params.studentCode || '');
      if (!bpCode) return jsonOut_({ ok: false, error: 'Student code required.' });
      if (!canAccessStudent_(actor, bpCode)) {
        return jsonOut_({ ok: false, error: 'Not authorized for this student record.' });
      }
      var bpDomRaw = String(params.domain || '').toLowerCase();
      var bpDomain = bpDomRaw === 'typing' ? 'typing' : (bpDomRaw === 'math' ? 'math' : 'reading');
      var rec = readBackpackRecord_(bpCode, bpDomain);
      return jsonOut_({
        ok: true,
        studentCode: bpCode,
        domain: bpDomain,
        backpack: rec.backpack,
        updatedAt: rec.updatedAt,
        pendingOverrides: getPendingOverrides_(bpCode, bpDomain)
      });
    }

    if (route === 'classes') {
      if (actor.role === 'student') return jsonOut_({ ok: false, error: 'Educator role required.' });
      return jsonOut_({ ok: true, classes: listClasses_(actor), actorRole: actor.role });
    }

    if (route === 'dashboard_class') {
      if (actor.role === 'student') return jsonOut_({ ok: false, error: 'Educator role required.' });
      var cid = cleanCode_(params.classId || '');
      if (!cid) return jsonOut_({ ok: false, error: 'Class ID required.' });
      var sessionsC = readSessions_();
      var rosterC = readRosterMap_(sessionsC);
      var classesC = readClassesMap_(rosterC, sessionsC);
      var clsObj = classesC[cid];
      if (!clsObj) return jsonOut_({ ok: false, error: 'Class not found.' });
      if (!canAccessClass_(actor, clsObj)) return jsonOut_({ ok: false, error: 'Not authorized for this class.' });
      return jsonOut_({ ok: true, dashboard: buildClassDashboard_(cid) });
    }

    if (route === 'dashboard_pulse') {
      if (actor.role === 'student') return jsonOut_({ ok: false, error: 'Educator role required.' });
      var pid = cleanCode_(params.classId || '');
      if (!pid) return jsonOut_({ ok: false, error: 'Class ID required.' });
      var sessionsP = readSessions_();
      var rosterP = readRosterMap_(sessionsP);
      var classesP = readClassesMap_(rosterP, sessionsP);
      var pulseCls = classesP[pid];
      if (!pulseCls) return jsonOut_({ ok: false, error: 'Class not found.' });
      if (!canAccessClass_(actor, pulseCls)) return jsonOut_({ ok: false, error: 'Not authorized for this class.' });
      return jsonOut_({ ok: true, pulse: buildClassPulse_(pid) });
    }

    if (route === 'dashboard_school') {
      var sid = cleanCode_(params.schoolId || '');
      if (!sid) return jsonOut_({ ok: false, error: 'School ID required.' });
      if (actor.role !== 'district_admin' && !(actor.role === 'principal' && actor.schoolId === sid)) {
        return jsonOut_({ ok: false, error: 'Principal or district admin role required for school rollups.' });
      }
      var sBoard = buildSchoolDashboard_(sid);
      if (!sBoard) return jsonOut_({ ok: false, error: 'School not found.' });
      return jsonOut_({ ok: true, dashboard: sBoard });
    }

    if (route === 'dashboard_district') {
      if (actor.role !== 'district_admin') {
        return jsonOut_({ ok: false, error: 'District admin role required.' });
      }
      return jsonOut_({ ok: true, dashboard: buildDistrictDashboard_() });
    }

    if (route === 'dashboard_growth') {
      var gRes = resolveGrowthOrRtiScope_(actor, params);
      if (!gRes.ok) return jsonOut_({ ok: false, status: gRes.status || 403, error: gRes.error });
      return jsonOut_({ ok: true, growth: buildGrowthDashboard_(gRes.scope) });
    }

    if (route === 'student_detail') {
      if (actor.role === 'student') return jsonOut_({ ok: false, error: 'Educator role required.' });
      var dCode = cleanCode_(params.code || params.studentCode || '');
      if (!dCode) return jsonOut_({ ok: false, error: 'Student code required.' });
      if (!canAccessStudent_(actor, dCode)) return jsonOut_({ ok: false, error: 'Not authorized for this student record.' });
      var detail = buildStudentDetail_(dCode);
      if (!detail) return jsonOut_({ ok: false, error: 'Student not found.' });
      return jsonOut_({ ok: true, detail: detail });
    }

    if (route === 'mtss_packet') {
      var mRes = resolveMtssSchoolScope_(actor, params.schoolId || '');
      if (!mRes.ok) return jsonOut_({ ok: false, status: mRes.status || 403, error: mRes.error });
      return jsonOut_({ ok: true, packet: buildMtssDataPacket_(mRes.schoolId) });
    }

    if (route === 'export_rti') {
      var rRes = resolveGrowthOrRtiScope_(actor, params);
      if (!rRes.ok) return jsonOut_({ ok: false, status: rRes.status || 403, error: rRes.error });
      return csvOut_(exportRtiCsv_(rRes.scope));
    }

    if (route === 'audit') {
      if (actor.role !== 'district_admin') return jsonOut_({ ok: false, error: 'District admin role required.' });
      var cap = Math.max(1, Math.min(500, Number(params.limit) || 50));
      var ash = getSheet_('AuditLog', SHEET_TABS.audit);
      var arows = ash.getDataRange().getValues();
      var entries = [];
      for (var ai = arows.length - 1; ai >= 1 && entries.length < cap; ai--) {
        entries.push({
          id: ai,
          actor_id: arows[ai][0],
          role: arows[ai][1],
          action: arows[ai][2],
          target: arows[ai][3],
          details_json: arows[ai][4],
          created_at: arows[ai][5]
        });
      }
      return jsonOut_({ ok: true, entries: entries });
    }

    return jsonOut_({ ok: false, error: 'Unknown route.' });
  } catch (err) {
    return jsonOut_({ ok: false, error: (err && err.message) || 'Request failed.' });
  }
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var rawPost_ = String((e && e.postData && e.postData.contents) || '');
    if (rawPost_.length > MAX_HUB_POST_CHARS) {
      return jsonOut_({ ok: false, status: 413, error: 'Request payload exceeds maximum hub size limit (' + MAX_HUB_POST_CHARS + ' chars).' });
    }
    var body = safeJsonParse_(rawPost_ || '{}', {});
    var rawParams = (e && e.parameter) || {};
    var token = String(body.token || rawParams.token || '');
    var actor = authActor_(token);
    if (!actor) return jsonOut_({ ok: false, error: 'District token required.' });

    var norm = normalizeRoute_(body.route || rawParams.route || 'sessions', rawParams);
    var route = norm.route;
    var params = norm.params;

    if (actor.ingestOnly && route !== 'sessions' && route !== 'backpack') {
      return jsonOut_({ ok: false, error: 'Educator role required: student QR sync tokens are limited to own sessions and backpack.' });
    }

    if (route === 'sessions') {
      var session = body.session || body;
      var code = cleanCode_(session.learner || session.learnerName || body.studentCode || '');
      if (!code) return jsonOut_({ ok: false, status: 400, error: 'Session payload must include a learner code.' });
      if (actor.role === 'student' && (!actor.studentCode || cleanCode_(actor.studentCode) !== code)) {
        return jsonOut_({ ok: false, status: 403, error: 'Students may only submit their own reading sessions.' });
      }
      var sid = cleanCode_(session.sessionId || (code + '_' + (session.finishedLocal || Date.now())));

      // Ensure student, class, and school exist cleanly in Roster/Classes/Schools with strict RBAC
      var existingSessions = readSessions_();
      var rosterMap = readRosterMap_(existingSessions);
      var classesMap = readClassesMap_(rosterMap, existingSessions);
      var existingSt = rosterMap[code];
      var schoolId = cleanCode_((existingSt && existingSt.school_id) || body.schoolId || actor.schoolId || 'default_school');
      var classId = cleanCode_((existingSt && existingSt.class_id) || body.classId || (Array.isArray(actor.classIds) ? actor.classIds[0] : '') || 'default_class');

      if (actor.role === 'teacher' || actor.role === 'specialist' || actor.role === 'principal') {
        if (existingSt) {
          var existingAuthorized = actor.role === 'principal'
            ? Boolean(actor.schoolId && cleanCode_(actor.schoolId) === cleanCode_(existingSt.school_id))
            : canAccessClass_(actor, classesMap[existingSt.class_id] || { id: existingSt.class_id, school_id: existingSt.school_id, teacher_id: '' });
          if (!existingAuthorized) {
            return jsonOut_({ ok: false, status: 403, error: 'Not authorized to submit sessions for this student.' });
          }
          schoolId = existingSt.school_id;
          classId = existingSt.class_id;
        } else {
          var reqSchoolSess = cleanCode_(body.schoolId || '');
          var reqClassSess = cleanCode_(body.classId || '');
          if (actor.role === 'principal') {
            var prinSchool = cleanCode_(actor.schoolId || '');
            if (!prinSchool) {
              return jsonOut_({ ok: false, status: 403, error: 'Principal account is not scoped to a school.' });
            }
            if (reqSchoolSess && reqSchoolSess !== prinSchool) {
              return jsonOut_({ ok: false, status: 403, error: 'Not authorized to submit sessions for another school.' });
            }
            if (reqClassSess && classesMap[reqClassSess] && cleanCode_(classesMap[reqClassSess].school_id) !== prinSchool) {
              return jsonOut_({ ok: false, status: 403, error: 'Not authorized to submit sessions for another school.' });
            }
            schoolId = prinSchool;
            classId = reqClassSess || 'default_class';
          } else {
            var allowedClsIds = resolveEducatorClassIds_(actor, classesMap);
            var targetClsId = reqClassSess || (Array.isArray(actor.classIds) ? cleanCode_(actor.classIds[0]) : '') || allowedClsIds[0] || '';
            if (!targetClsId) {
              return jsonOut_({ ok: false, status: 403, error: 'Not authorized to submit sessions outside your assigned classes.' });
            }
            var targetClsObj = classesMap[targetClsId];
            var clsPermitted = targetClsObj ? canAccessClass_(actor, targetClsObj) : (allowedClsIds.indexOf(targetClsId) >= 0);
            if (!clsPermitted) {
              return jsonOut_({ ok: false, status: 403, error: 'Not authorized to submit sessions for this class.' });
            }
            var expectedSch = (targetClsObj && cleanCode_(targetClsObj.school_id)) || cleanCode_(actor.schoolId || '');
            if (reqSchoolSess && expectedSch && reqSchoolSess !== expectedSch) {
              return jsonOut_({ ok: false, status: 403, error: 'Not authorized to submit sessions for another school.' });
            }
            schoolId = expectedSch || reqSchoolSess || 'default_school';
            classId = targetClsObj ? targetClsObj.id : targetClsId;
          }
        }
      }

      if (!existingSt || !existingSt.rowIndex) {
        upsertSchoolRow_(schoolId, schoolId);
        upsertClassRow_({ id: classId, schoolId: schoolId, name: classId });
        upsertRosterRow_({ code: code, schoolId: schoolId, classId: classId, currentStep: 1 }, true);
      }

      var items = Array.isArray(session.items) ? session.items : [];
      var scoredCounts = countScoredSessionItems_(items);
      var highestStep = parseStepFromSession_(session);
      var alerts = extractNeedsTeacher_(session);
      var now = new Date().toISOString();
      var measure = (session.packet && session.packet.measure) || session.measure || '';
      var title = cleanText_(session.lessonTitle || session.title || 'Reading session', 140);
      var finishedLocal = cleanText_(session.finishedLocal || now, 40);
      var activeMs = Math.max(0, Math.round(Number(session.activeMs || session.durationMs) || 0));
      var compactPayloadJson = compactSessionPayloadJson_(session, MAX_SHEET_CELL_CHARS_);

      var sh = getSheet_('Sessions', SHEET_TABS.sessions);
      var rows = sh.getDataRange().getValues();
      for (var i = 1; i < rows.length; i++) {
        if (cleanCode_(rows[i][0]) === sid) {
          sh.getRange(i + 1, 5, 1, 10).setValues([[
            sheetCell_(measure),
            sheetCell_(title),
            sheetCell_(finishedLocal),
            activeMs,
            scoredCounts.itemsTotal,
            scoredCounts.itemsFirstTry,
            highestStep,
            sheetCell_(JSON.stringify(alerts)),
            now,
            sheetCell_(compactPayloadJson)
          ]]);
          if (highestStep > 0) {
            var curStepDup = existingSt ? Number(existingSt.current_step || 1) : 1;
            if (highestStep > curStepDup) {
              updateStudentFields_(code, { currentStep: highestStep });
            }
          }
          var dupOverridesApplied = 0;
          if (body.backpack && typeof body.backpack === 'object') {
            var dupDom = saveSheetBackpack_(code, body.backpack, body.domain || '');
            dupOverridesApplied = markOverridesApplied_(
              code,
              Array.isArray(body.appliedOverrideIds) ? body.appliedOverrideIds : null,
              dupDom
            );
          } else if (Array.isArray(body.appliedOverrideIds) && body.appliedOverrideIds.length) {
            dupOverridesApplied = markOverridesApplied_(code, body.appliedOverrideIds);
          }
          logAudit_(actor, 'session_dedup_update', code, { sessionId: sid, items: scoredCounts.itemsTotal, alertsCount: alerts.length, overridesApplied: dupOverridesApplied });
          return jsonOut_({ ok: true, sessionId: sid, deduplicated: true, studentCode: code, alertsFound: alerts.length, overridesApplied: dupOverridesApplied });
        }
      }

      sh.appendRow([
        sheetCell_(sid),
        sheetCell_(code),
        sheetCell_(schoolId),
        sheetCell_(classId),
        sheetCell_(measure),
        sheetCell_(title),
        sheetCell_(finishedLocal),
        activeMs,
        scoredCounts.itemsTotal,
        scoredCounts.itemsFirstTry,
        highestStep,
        sheetCell_(JSON.stringify(alerts)),
        now,
        sheetCell_(compactPayloadJson)
      ]);

      if (highestStep > 0) {
        var curStep = existingSt ? Number(existingSt.current_step || 1) : 1;
        if (highestStep > curStep) {
          updateStudentFields_(code, { currentStep: highestStep });
        }
      }

      var overridesApplied = 0;
      if (body.backpack && typeof body.backpack === 'object') {
        var savedBpDom = saveSheetBackpack_(code, body.backpack, body.domain || '');
        overridesApplied = markOverridesApplied_(
          code,
          Array.isArray(body.appliedOverrideIds) ? body.appliedOverrideIds : null,
          savedBpDom
        );
      } else if (Array.isArray(body.appliedOverrideIds) && body.appliedOverrideIds.length) {
        overridesApplied = markOverridesApplied_(code, body.appliedOverrideIds);
      }

      logAudit_(actor, 'session_ingest', code, { sessionId: sid, items: scoredCounts.itemsTotal, alertsCount: alerts.length, overridesApplied: overridesApplied });
      return jsonOut_({ ok: true, sessionId: sid, deduplicated: false, studentCode: code, alertsFound: alerts.length, overridesApplied: overridesApplied });
    }

    if (route === 'backpack') {
      var bpCode = cleanCode_(body.studentCode || params.code || '');
      var bpData = body.backpack;
      if (!bpCode || !bpData) return jsonOut_({ ok: false, error: 'Student code and backpack required.' });
      if (!canAccessStudent_(actor, bpCode)) {
        return jsonOut_({ ok: false, error: 'Students may only save their own backpack.' });
      }
      var savedDom = saveSheetBackpack_(bpCode, bpData, body.domain || params.domain || '');
      var bpOverridesApplied = markOverridesApplied_(
        bpCode,
        Array.isArray(body.appliedOverrideIds) ? body.appliedOverrideIds : null,
        savedDom
      );
      logAudit_(actor, 'backpack_save', bpCode, { domain: savedDom, overridesApplied: bpOverridesApplied });
      return jsonOut_({ ok: true, studentCode: bpCode, domain: savedDom, updatedAt: new Date().toISOString(), overridesApplied: bpOverridesApplied });
    }

    if (route === 'override') {
      if (actor.role === 'student' || actor.ingestOnly) return jsonOut_({ ok: false, error: 'Educator role required.' });
      var ovCode = cleanCode_(body.studentCode || params.code || '');
      if (!ovCode) return jsonOut_({ ok: false, error: 'Student code required.' });
      if (!canAccessStudent_(actor, ovCode)) {
        return jsonOut_({ ok: false, error: 'Not authorized for this student record.' });
      }
      var ovObj = (body.override && typeof body.override === 'object') ? body.override : body;
      return jsonOut_(applyOverride_(ovCode, ovObj, actor));
    }

    if (route === 'sync_token') {
      if (actor.role === 'student' || actor.ingestOnly) {
        return jsonOut_({ ok: false, error: 'Educator role required.' });
      }
      var tokCode = cleanCode_(body.studentCode || body.code || params.code || '');
      if (!tokCode) return jsonOut_({ ok: false, error: 'Student code required.' });
      if (!canAccessStudent_(actor, tokCode)) {
        return jsonOut_({ ok: false, error: 'Not authorized for this student record.' });
      }
      return jsonOut_(issueStudentSyncToken_(tokCode, body.ttlDays, actor));
    }

    if (route === 'revoke_sync_tokens') {
      if (actor.role === 'student' || actor.ingestOnly) {
        return jsonOut_({ ok: false, error: 'Educator role required.' });
      }
      var revCode = cleanCode_(body.studentCode || body.code || params.code || '');
      if (!revCode) return jsonOut_({ ok: false, error: 'Student code required.' });
      if (!canAccessStudent_(actor, revCode)) {
        return jsonOut_({ ok: false, error: 'Not authorized for this student record.' });
      }
      return jsonOut_(revokeStudentSyncTokens_(revCode, actor));
    }

    if (route === 'delete_student') {
      if (actor.role !== 'district_admin') {
        return jsonOut_({ ok: false, status: 403, error: 'District admin role required for permanent deletion.' });
      }
      var delCode = cleanCode_(body.studentCode || body.code || params.code || '');
      if (!delCode) return jsonOut_({ ok: false, status: 400, error: 'Student code required.' });
      return jsonOut_(deleteStudent_(delCode, actor));
    }

    if (route === 'roster_import') {
      if (actor.role !== 'district_admin' && actor.role !== 'principal') {
        return jsonOut_({ ok: false, error: 'Admin or principal role required to import rosters.' });
      }
      var imported = importRosterBundle_(body, actor);
      return jsonOut_({ ok: true, imported: imported });
    }

    if (route === 'oneroster_csv') {
      if (actor.role !== 'district_admin' && actor.role !== 'principal') {
        return jsonOut_({ ok: false, error: 'Admin or principal role required to import OneRoster CSV files.' });
      }
      var pseudo = isPseudonymousOnly_();
      var parsed = parseOneRosterBundle_({
        orgsCsv: body.orgsCsv || '',
        classesCsv: body.classesCsv || '',
        usersCsv: body.usersCsv || '',
        enrollmentsCsv: body.enrollmentsCsv || ''
      }, {
        pseudonymousOnly: pseudo,
        salt: body.salt || getDistrictName_()
      });
      var imp = importRosterBundle_(parsed.roster, actor);
      return jsonOut_({
        ok: true,
        imported: imp,
        binderLookupCsv: parsed.binderLookupCsv,
        pseudonymousOnly: pseudo
      });
    }

    return jsonOut_({ ok: false, error: 'Unsupported POST route.' });
  } catch (err) {
    return jsonOut_({ ok: false, error: (err && err.message) || 'Request failed.' });
  } finally {
    lock.releaseLock();
  }
}
