/**
 * AlloFlow District Progress Hub — Google Workspace Apps Script Edition (Tier A, $0/year).
 * Runs entirely inside a school or district's own Google Workspace domain backed by a single
 * district-owned Google Spreadsheet (tabs: Roster, Sessions, Backpacks, Overrides, AuditLog).
 *
 * Implements the same JSON contract as district-hub/server.cjs so schools can pilot at $0
 * on Google Workspace and graduate seamlessly to self-hosted Docker when scaling district-wide.
 *
 * Setup:
 *   1. Create a blank Google Sheet in a district-controlled Shared Drive.
 *   2. Extensions -> Apps Script -> paste this file.
 *   3. Set Script Properties: DISTRICT_NAME, ADMIN_TOKEN, TEACHER_TOKENS_JSON, PSEUDONYMOUS_ONLY ("1").
 *   4. Deploy -> Web app -> Execute as: Me -> Access: Anyone within your Google Workspace domain.
 */

var MAX_HUB_POST_CHARS = 512 * 1024;
var MAX_SHEET_CELL_CHARS = 49000;

var SHEET_TABS = {
  roster: ['code', 'school_id', 'class_id', 'display_alias', 'weekly_goal_min', 'current_step', 'secondary_track', 'updated_at'],
  sessions: ['session_id', 'student_code', 'school_id', 'class_id', 'measure', 'title', 'finished_local', 'active_ms', 'items_total', 'items_first_try', 'highest_step', 'needs_teacher_json', 'received_at'],
  backpacks: ['student_code', 'backpack_json', 'updated_at'],
  overrides: ['student_code', 'actor_id', 'action', 'payload_json', 'created_at', 'applied_at'],
  audit: ['actor_id', 'role', 'action', 'target', 'details_json', 'created_at']
};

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

function safeJsonParse_(raw, fallback) {
  try {
    return JSON.parse(String(raw || ''), function (k, v) {
      return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v;
    });
  } catch (_) {
    return fallback;
  }
}

function normalizeHubDomain_(rawDomain, payload) {
  var d = String(rawDomain || '').trim().toLowerCase();
  if (d === 'math' || d === 'reading') return d;
  if (payload && typeof payload === 'object') {
    var pd = String(payload.domain || '').trim().toLowerCase();
    if (pd === 'math' || pd === 'reading') return pd;
    var schema = String(payload.schema || '').trim().toLowerCase();
    if (schema.indexOf('math') >= 0) return 'math';
    var measure = String((payload.packet && payload.packet.measure) || payload.measure || '').trim().toLowerCase();
    if (isMathMeasure_(measure)) return 'math';
  }
  return 'reading';
}

function isMathMeasure_(measure) {
  var m = String(measure || '').trim().toLowerCase();
  return m === 'guided_math_pathway' || m === 'hs_rti_problem' || m === 'math_pathway' || /^(?:guided_math|hs_rti_math|math_)/.test(m);
}

function backpackRowKey_(code, domain) {
  return String(code || '').trim() + ':' + normalizeHubDomain_(domain, null);
}

function sheetCell_(v) {
  if (typeof v === 'number' || typeof v === 'boolean') return v;
  var s = String(v == null ? '' : v);
  if (/^[=+@\t\r]|^-(?!\d+(?:\.\d+)?$)/.test(s)) return "'" + s;
  return s;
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
  return null;
}

function findStudentScope_(code) {
  var target = String(code || '').trim();
  if (!target) return null;
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var rsh = ss.getSheetByName('Roster');
  if (rsh) {
    var rrows = rsh.getDataRange().getValues();
    for (var i = 1; i < rrows.length; i++) {
      if (String(rrows[i][0]) === target) {
        return { schoolId: String(rrows[i][1] || ''), classId: String(rrows[i][2] || '') };
      }
    }
  }
  var ssh = ss.getSheetByName('Sessions');
  if (ssh) {
    var srows = ssh.getDataRange().getValues();
    for (var j = 1; j < srows.length; j++) {
      if (String(srows[j][1]) === target) {
        return { schoolId: String(srows[j][2] || ''), classId: String(srows[j][3] || '') };
      }
    }
  }
  return null;
}

function canAccessClass_(actor, classId) {
  var target = String(classId || '').trim();
  if (!actor || !target) return false;
  if (actor.role === 'district_admin') return true;
  if (actor.role === 'teacher' || actor.role === 'specialist') {
    return Array.isArray(actor.classIds) && actor.classIds.indexOf(target) >= 0;
  }
  if (actor.role === 'principal') {
    if (!actor.schoolId) return false;
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var rsh = ss.getSheetByName('Roster');
    if (rsh) {
      var rrows = rsh.getDataRange().getValues();
      for (var i = 1; i < rrows.length; i++) {
        if (String(rrows[i][2]) === target) return String(rrows[i][1]) === actor.schoolId;
      }
    }
    var ssh = ss.getSheetByName('Sessions');
    if (ssh) {
      var srows = ssh.getDataRange().getValues();
      for (var j = 1; j < srows.length; j++) {
        if (String(srows[j][3]) === target) return String(srows[j][2]) === actor.schoolId;
      }
    }
    return false;
  }
  return false;
}

function canAccessStudent_(actor, code) {
  var target = String(code || '').trim();
  if (!actor || !target) return false;
  if (actor.role === 'district_admin') return true;
  if (actor.role === 'student') return Boolean(actor.studentCode && actor.studentCode === target);
  var info = findStudentScope_(target);
  if (!info) return actor.role === 'teacher' || actor.role === 'specialist' || actor.role === 'principal';
  if (actor.role === 'principal') return Boolean(actor.schoolId && info.schoolId === actor.schoolId);
  if (actor.role === 'teacher' || actor.role === 'specialist') {
    return Array.isArray(actor.classIds) && actor.classIds.indexOf(info.classId) >= 0;
  }
  return false;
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

function doGet(e) {
  var params = (e && e.parameter) || {};
  var route = String(params.route || 'health');
  var props = PropertiesService.getScriptProperties();

  if (route === 'health') {
    return jsonOut_({
      ok: true,
      service: 'alloflow-district-hub-apps-script',
      version: 1,
      districtName: props.getProperty('DISTRICT_NAME') || 'District Google Workspace Reading Hub',
      pseudonymousOnly: props.getProperty('PSEUDONYMOUS_ONLY') !== '0'
    });
  }

  var actor = authActor_(String(params.token || ''));
  if (!actor) return jsonOut_({ ok: false, error: 'District token required.' });

  if (route === 'backpack' && params.code) {
    var code = String(params.code).trim();
    if (!canAccessStudent_(actor, code)) {
      return jsonOut_({ ok: false, error: 'Not authorized for this student record.' });
    }
    var reqDomain = params.domain ? normalizeHubDomain_(params.domain, null) : '';
    var targetDomain = reqDomain || 'reading';
    var targetKey = backpackRowKey_(code, targetDomain);
    var sh = getSheet_('Backpacks', SHEET_TABS.backpacks);
    var rows = sh.getDataRange().getValues();
    var bp = null;
    var updatedAt = null;
    var legacyRow = null;
    for (var i = 1; i < rows.length; i++) {
      var rk = String(rows[i][0] || '');
      if (rk === targetKey) {
        bp = safeJsonParse_(rows[i][1], null);
        if (bp) bp = safeJsonParse_(districtBackpack_(bp), null);
        updatedAt = rows[i][2];
        break;
      }
      if (targetDomain === 'reading' && rk === code && !legacyRow) {
        legacyRow = rows[i];
      }
    }
    if (!bp && legacyRow) {
      bp = safeJsonParse_(legacyRow[1], null);
      if (bp) bp = safeJsonParse_(districtBackpack_(bp), null);
      updatedAt = legacyRow[2];
    }
    return jsonOut_({ ok: true, studentCode: code, domain: targetDomain, backpack: bp, updatedAt: updatedAt, pendingOverrides: [] });
  }

  if (route === 'dashboard_district' || route === 'dashboard_class') {
    if (actor.role === 'student') {
      return jsonOut_({ ok: false, error: 'Educator role required.' });
    }
    if (route === 'dashboard_district') {
      if (actor.role !== 'district_admin') {
        return jsonOut_({ ok: false, error: 'District admin role required.' });
      }
      return jsonOut_({ ok: true, dashboard: buildSheetDashboard_('') });
    }
    var requestedClass = String(params.classId || '').trim();
    if (!requestedClass && (actor.role === 'teacher' || actor.role === 'specialist') && Array.isArray(actor.classIds) && actor.classIds.length) {
      requestedClass = String(actor.classIds[0] || '').trim();
    }
    if (!requestedClass) {
      return jsonOut_({ ok: false, error: 'Class ID required.' });
    }
    if (!canAccessClass_(actor, requestedClass)) {
      return jsonOut_({ ok: false, error: 'Not authorized for this class.' });
    }
    return jsonOut_({ ok: true, dashboard: buildSheetDashboard_(requestedClass) });
  }

  return jsonOut_({ ok: false, error: 'Unknown route.' });
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var rawPost = String((e && e.postData && e.postData.contents) || '');
    if (rawPost.length > MAX_HUB_POST_CHARS) {
      return jsonOut_({ ok: false, error: 'Request payload exceeds maximum hub size limit (' + MAX_HUB_POST_CHARS + ' chars).' });
    }
    var body = safeJsonParse_(rawPost || '{}', {});
    var actor = authActor_(String(body.token || ''));
    if (!actor) return jsonOut_({ ok: false, error: 'District token required.' });
    var route = String(body.route || 'sessions');

    if (route === 'sessions') {
      var session = body.session || {};
      var code = String(session.learner || session.learnerName || body.studentCode || '').trim();
      if (!code) {
        return jsonOut_({ ok: false, error: 'Student code required.' });
      }
      if (actor.role === 'student' && (!actor.studentCode || actor.studentCode !== code)) {
        return jsonOut_({ ok: false, error: 'Students may only submit their own reading sessions.' });
      }
      if (actor.role !== 'district_admin' && actor.role !== 'student') {
        if (!canAccessStudent_(actor, code)) {
          return jsonOut_({ ok: false, error: 'Not authorized for this student record.' });
        }
        var postSchool = String(body.schoolId || '').trim();
        var postClass = String(body.classId || '').trim();
        if (actor.role === 'principal' && (!actor.schoolId || (postSchool && postSchool !== actor.schoolId))) {
          return jsonOut_({ ok: false, error: 'Not authorized for this school.' });
        }
        if ((actor.role === 'teacher' || actor.role === 'specialist') && postClass && !canAccessClass_(actor, postClass)) {
          return jsonOut_({ ok: false, error: 'Not authorized for this class.' });
        }
      }
      var sid = String(session.sessionId || (code + '_' + Date.now()));
      var sh = getSheet_('Sessions', SHEET_TABS.sessions);
      var rows = sh.getDataRange().getValues();
      var items = Array.isArray(session.items) ? session.items : [];
      var counts = readingCounts_(items);
      var evidence = readingEvidence_(session, items);
      var column = rows.length ? rows[0].indexOf('reading_evidence_json') : -1;
      var update = -1;
      for (var i = 1; i < rows.length; i++) {
        if (String(rows[i][0]) !== sid) continue;
        if (String(rows[i][1]) !== code) return jsonOut_({ ok: false, error: 'The session and reader do not match.' });
        var prior = column >= 0 ? (safeJsonParse_(rows[i][column], {}) || {}) : {};
        if (evidence.sequence == null || (Number.isSafeInteger(prior.sequence) && prior.sequence > evidence.sequence)) {
          return jsonOut_({ ok: true, sessionId: sid, deduplicated: true, studentCode: code });
        }
        update = i;
        break;
      }
      if (column < 0) {
        column = Math.max(rows[0].length, SHEET_TABS.sessions.length);
        sh.getRange(1, column + 1).setValue('reading_evidence_json');
      }
      var alerts = [];
      items.forEach(function (it) {
        if (!it) return;
        if (String(it.activity || '') === 'pathway_needs_teacher' || String(it.teach_kind || '') === 'needs_teacher') {
          alerts.push({ word: it.word || '', target: it.target || it.missed_sound || '' });
        }
      });
      var resolvedSchool = String(body.schoolId || actor.schoolId || 'default_school').trim() || 'default_school';
      var resolvedClass = String(body.classId || (Array.isArray(actor.classIds) && actor.classIds[0]) || 'default_class').trim() || 'default_class';
      var activeMs = Math.max(0, Math.round(Number(session.activeMs || 0) || 0));
      var saved = [
        sheetCell_(sid), sheetCell_(code), sheetCell_(resolvedSchool), sheetCell_(resolvedClass),
        sheetCell_((session.packet && session.packet.measure) || ''), sheetCell_(session.lessonTitle || ''),
        sheetCell_(session.finishedLocal || new Date().toISOString()), activeMs,
        counts.graded, counts.first, Number((session.score && session.score.value) || 1),
        sheetCell_(JSON.stringify(alerts)), new Date().toISOString()
      ];
      if (body.backpack) {
        var sessDomain = normalizeHubDomain_(body.domain || (session && session.domain), body.backpack || session);
        var sessBpRes = saveSheetBackpack_(code, body.backpack, sessDomain);
        if (!sessBpRes.ok) return jsonOut_(sessBpRes);
      }
      var summary = sheetCell_(JSON.stringify(evidence));
      if (update < 0) {
        while (saved.length < column) saved.push('');
        saved.push(summary);
        sh.appendRow(saved);
      } else {
        // The open reading window grows after every short sync. Update in
        // place, preserving school, class and any additional teacher columns.
        saved[2] = sheetCell_(rows[update][2]);
        saved[3] = sheetCell_(rows[update][3]);
        sh.getRange(update + 1, 1, 1, SHEET_TABS.sessions.length).setValues([saved]);
        sh.getRange(update + 1, column + 1).setValue(summary);
      }
      logAudit_(actor, update < 0 ? 'session_ingest' : 'session_dedup_update', code, { sessionId: sid, items: items.length });
      return jsonOut_({ ok: true, sessionId: sid, deduplicated: update >= 0, studentCode: code });
    }

    if (route === 'backpack' && body.studentCode && body.backpack) {
      var bpCode = String(body.studentCode).trim();
      if (!bpCode) {
        return jsonOut_({ ok: false, error: 'Student code required.' });
      }
      if (!canAccessStudent_(actor, bpCode)) {
        return jsonOut_({ ok: false, error: actor.role === 'student' ? 'Students may only save their own backpack.' : 'Not authorized for this student record.' });
      }
      var bpDomain = normalizeHubDomain_(body.domain, body.backpack);
      var bpRes = saveSheetBackpack_(bpCode, body.backpack, bpDomain);
      if (!bpRes.ok) return jsonOut_(bpRes);
      logAudit_(actor, 'backpack_save', bpCode, { domain: bpDomain });
      return jsonOut_({ ok: true, studentCode: bpCode, domain: bpDomain });
    }

    return jsonOut_({ ok: false, error: 'Unsupported POST route.' });
  } finally {
    lock.releaseLock();
  }
}

// Keep only the counts needed by the dashboard. The existing 13 columns
// remain in place, including on sheets that have teacher-added columns.
function readingEvidence_(session, items) {
  var observations = [];
  function whole(v, lo, hi) { return Number.isInteger(v) && v >= lo && v <= hi; }
  items.forEach(function (it) {
    if (!it || it.activity !== 'pathway_oral_wcpm') return;
    var stamp = Date.parse(it.recordedAt || '');
    var words = it.words_read, errors = it.oral_errors;
    var use = it.oral_use;
    var form = String(it.oral_form || '').slice(0, 60);
    var measured = it.oral_rule === 'oral-reading/2' && it.oral_confirmed === true &&
      Number.isFinite(stamp) && stamp <= Date.now() && whole(words, 1, 2000) &&
      whole(it.passage_words, words, 2000) && whole(errors, 0, words) &&
      whole(it.self_corrections, 0, words - errors) && it.accuracy_pct === Math.round(100 * (words - errors) / words);
    var rate = use === 'reread' ? it.practice_wcpm : it.wcpm;
    if (measured && (use === 'first' || use === 'reread') && it.untimed === false && !(it.supports && it.supports.untimed) &&
        (it.oral_timing === 'watch' || it.oral_timing === 'timer') && whole(it.oral_seconds, 1, 60) &&
        whole(rate, 0, 600) && rate === Math.round(60 * (words - errors) / it.oral_seconds)) {
      observations.push({ stamp: stamp, form: form, use: use, rate: rate, accuracy: it.accuracy_pct, seconds: it.oral_seconds });
    } else if (measured && (use === 'untimed' || use === 'supported') &&
               it.untimed === true && it.wcpm == null && it.oral_seconds == null) {
      observations.push({ stamp: stamp, form: form, use: use, accuracy: it.accuracy_pct });
    } else {
      var old = it.earlier_wcpm != null ? it.earlier_wcpm : it.earlierWcpm != null ? it.earlierWcpm : it.wcpm;
      if (whole(old, 0, 600)) observations.push({ stamp: Number.isFinite(stamp) ? stamp : Date.now(), form: form, use: 'earlier', reported: old });
    }
  });
  return { sequence: Number.isSafeInteger(session.returnSequence) ? session.returnSequence : null, oral: observations };
}

function oralSummary_(list, now) {
  var latest = {}, weeks = [null, null, null, null, null, null], seen = Object.create(null);
  list.sort(function (a, b) { return a.stamp - b.stamp; });
  list.forEach(function (r) {
    if (!r || !Number.isFinite(r.stamp) || r.stamp > now || !/^(first|reread|supported|untimed|earlier)$/.test(r.use)) return;
    if (r.form && r.use === 'first' && seen[r.form]) {
      if (seen[r.form + '/' + r.stamp]) return;
      r.use = 'reread';
    }
    if (r.form) { seen[r.form] = true; seen[r.form + '/' + r.stamp] = true; }
    latest[r.use] = r;
    var age = Math.floor((now - r.stamp) / (7 * 86400000));
    if (r.use === 'first' && age >= 0 && age < 6) weeks[5 - age] = r.rate;
  });
  return { latest: latest, weeks: weeks };
}

function readingCounts_(items) {
  var counts = { graded: 0, first: 0 };
  items.forEach(function (it) {
    if (!it || it.activity === 'comp_reflect' || it.activity === 'pathway_oral_wcpm' || it.activity === 'pathway_cer_write' ||
        it.scored === false || it.practice || it.done === false || it.attempted === false) return;
    counts.graded++;
    if (it.correct === true && it.firstTry !== false && !Number(it.helpLevel || it.help_level || 0) &&
        Number(it.attempts || it.tries || 1) === 1) counts.first++;
  });
  return counts;
}

function districtBackpack_(bp) {
  var value = typeof bp === 'string' ? safeJsonParse_(bp, null) : bp;
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('A backpack object is required.');
  return JSON.stringify(value, function (k, v) {
    if (k === 'oralClips' || k === 'writingDrafts' || k === 'cerDrafts') return undefined;
    if (k === 'dataUrl' && typeof v === 'string' && /^data:audio\//i.test(v)) return undefined;
    return v;
  });
}

function saveSheetBackpack_(code, bp, domainHint) {
  var domain = normalizeHubDomain_(domainHint, bp);
  var rowKey = backpackRowKey_(code, domain);
  var payload;
  try {
    payload = districtBackpack_(bp);
  } catch (err) {
    return { ok: false, error: (err && err.message) ? err.message : 'Invalid backpack payload.' };
  }
  if (payload.length > MAX_SHEET_CELL_CHARS) {
    return {
      ok: false,
      error: 'Backpack exceeds Google Sheets 50,000-character cell limit (' + payload.length + ' chars). Trim archived history before syncing.'
    };
  }
  var sh = getSheet_('Backpacks', SHEET_TABS.backpacks);
  var rows = sh.getDataRange().getValues();
  var now = new Date().toISOString();
  var legacyIdx = -1;
  for (var i = 1; i < rows.length; i++) {
    var rk = String(rows[i][0] || '');
    if (rk === rowKey) {
      sh.getRange(i + 1, 2, 1, 2).setValues([[sheetCell_(payload), now]]);
      return { ok: true, domain: domain, key: rowKey };
    }
    if (domain === 'reading' && rk === String(code) && legacyIdx < 0) {
      legacyIdx = i;
    }
  }
  if (legacyIdx >= 0) {
    sh.getRange(legacyIdx + 1, 1, 1, 3).setValues([[sheetCell_(rowKey), sheetCell_(payload), now]]);
    return { ok: true, domain: domain, key: rowKey };
  }
  sh.appendRow([sheetCell_(rowKey), sheetCell_(payload), now]);
  return { ok: true, domain: domain, key: rowKey };
}

function buildSheetDashboard_(classIdFilter) {
  var sh = getSheet_('Sessions', SHEET_TABS.sessions);
  var rows = sh.getDataRange().getValues();
  var column = rows.length ? rows[0].indexOf('reading_evidence_json') : -1;
  var byStudent = Object.create(null);
  var cutoff = Date.now() - 7 * 86400000;
  for (var i = 1; i < rows.length; i++) {
    var row = rows[i];
    if (classIdFilter && String(row[3]) !== classIdFilter) continue;
    // Keep typing results on the Sessions sheet without adding reading minutes.
    if (String(row[4]) === 'typing_drill') continue;
    var code = String(row[1] || '');
    if (!code) continue;
    if (!byStudent[code]) {
      byStudent[code] = {
        code: code, displayAlias: code, classId: String(row[3]), schoolId: String(row[2]),
        readingStep: 0, mathStep: 0,
        readingWeeklyMs: 0, mathWeeklyMs: 0,
        readingItemsTotal: 0, readingItemsFirstTry: 0,
        mathItemsTotal: 0, mathItemsFirstTry: 0,
        alerts: [], oral: []
      };
    }
    var st = byStudent[code];
    var isMath = isMathMeasure_(row[4]);
    var stepVal = Number(row[10]) || 1;
    var ts = Date.parse(String(row[6] || row[12] || '')) || 0;
    if (isMath) {
      st.mathStep = Math.max(st.mathStep, stepVal);
      if (ts >= cutoff) st.mathWeeklyMs += Number(row[7] || 0);
      st.mathItemsTotal += Number(row[8] || 0);
      st.mathItemsFirstTry += Number(row[9] || 0);
    } else {
      var evidence = column >= 0 ? safeJsonParse_(row[column], null) : null;
      if (evidence && Array.isArray(evidence.oral)) evidence.oral.forEach(function (v) {
        if (v && typeof v === 'object') st.oral.push(v);
      });
      st.readingStep = Math.max(st.readingStep, stepVal);
      if (ts >= cutoff) st.readingWeeklyMs += Number(row[7] || 0);
      st.readingItemsTotal += Number(row[8] || 0);
      st.readingItemsFirstTry += Number(row[9] || 0);
    }
    try {
      var al = JSON.parse(String(row[11] || '[]'));
      al.forEach(function (a) { st.alerts.push(a); });
    } catch (_) {}
  }
  var students = Object.keys(byStudent).map(function (k) {
    var s = byStudent[k];
    var readingMins = Math.round(s.readingWeeklyMs / 60000);
    var mathMins = Math.round(s.mathWeeklyMs / 60000);
    var hasReading = s.readingStep > 0;
    var primaryMins = hasReading ? readingMins : mathMins;
    var primaryStep = hasReading ? s.readingStep : (s.mathStep || 1);
    var primaryItems = hasReading ? s.readingItemsTotal : s.mathItemsTotal;
    var primaryFirst = hasReading ? s.readingItemsFirstTry : s.mathItemsFirstTry;
    var spoken = oralSummary_(s.oral, cutoff + 7 * 86400000);
    return {
      code: s.code, displayAlias: s.displayAlias, classId: s.classId, schoolId: s.schoolId,
      currentStep: primaryStep,
      readingStep: s.readingStep || null,
      mathStep: s.mathStep || null,
      weeklyMinutes: primaryMins,
      readingMinutes: readingMins,
      mathMinutes: mathMins,
      weeklyGoalMin: 45,
      usagePct: Math.min(100, Math.round((primaryMins / 45) * 100)),
      usageStatus: primaryMins >= 45 ? 'met' : (primaryMins >= 23 ? 'on_track' : 'needs_minutes'),
      firstTryPct: primaryItems ? Math.round((primaryFirst / primaryItems) * 100) : null,
      readingFirstTryPct: s.readingItemsTotal ? Math.round((s.readingItemsFirstTry / s.readingItemsTotal) * 100) : null,
      mathFirstTryPct: s.mathItemsTotal ? Math.round((s.mathItemsFirstTry / s.mathItemsTotal) * 100) : null,
      latestWcpm: spoken.latest.first ? spoken.latest.first.rate : null,
      latestOralAccuracy: spoken.latest.first ? spoken.latest.first.accuracy : null,
      latestUntimedAccuracy: spoken.latest.untimed ? spoken.latest.untimed.accuracy : null,
      oralObservations: spoken.latest, sixWeekWcpm: spoken.weeks,
      needsTeacherAlerts: s.alerts
    };
  });
  return {
    scope: classIdFilter ? 'class' : 'district',
    studentCount: students.length,
    students: students,
    disclaimer: 'District Google Workspace monitoring — criterion-referenced practice progress, not a standardized test or school grade.'
  };
}
