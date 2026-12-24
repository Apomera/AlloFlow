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
    if (actor.role === 'student' && (!actor.studentCode || actor.studentCode !== code)) {
      return jsonOut_({ ok: false, error: 'Not authorized for this student record.' });
    }
    var sh = getSheet_('Backpacks', SHEET_TABS.backpacks);
    var rows = sh.getDataRange().getValues();
    var bp = null;
    var updatedAt = null;
    for (var i = 1; i < rows.length; i++) {
      if (String(rows[i][0]) === code) {
        bp = safeJsonParse_(rows[i][1], null);
        updatedAt = rows[i][2];
        break;
      }
    }
    return jsonOut_({ ok: true, studentCode: code, backpack: bp, updatedAt: updatedAt, pendingOverrides: [] });
  }

  if (route === 'dashboard_district' || route === 'dashboard_class') {
    if (actor.role === 'student') {
      return jsonOut_({ ok: false, error: 'Educator role required.' });
    }
    if (route === 'dashboard_district' && actor.role !== 'district_admin') {
      return jsonOut_({ ok: false, error: 'District admin role required.' });
    }
    return jsonOut_({ ok: true, dashboard: buildSheetDashboard_(params.classId || '') });
  }

  return jsonOut_({ ok: false, error: 'Unknown route.' });
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var body = safeJsonParse_((e && e.postData && e.postData.contents) || '{}', {});
    var actor = authActor_(String(body.token || ''));
    if (!actor) return jsonOut_({ ok: false, error: 'District token required.' });
    var route = String(body.route || 'sessions');

    if (route === 'sessions') {
      var session = body.session || {};
      var code = String(session.learner || session.learnerName || body.studentCode || '').trim();
      if (actor.role === 'student' && (!actor.studentCode || actor.studentCode !== code)) {
        return jsonOut_({ ok: false, error: 'Students may only submit their own reading sessions.' });
      }
      var sid = String(session.sessionId || (code + '_' + Date.now()));
      var sh = getSheet_('Sessions', SHEET_TABS.sessions);
      var rows = sh.getDataRange().getValues();
      for (var i = 1; i < rows.length; i++) {
        if (String(rows[i][0]) === sid) {
          return jsonOut_({ ok: true, sessionId: sid, deduplicated: true, studentCode: code });
        }
      }
      var items = Array.isArray(session.items) ? session.items : [];
      var firstTry = 0;
      var alerts = [];
      items.forEach(function (it) {
        if (it.correct && Number(it.attempts || it.tries || 1) <= 1) firstTry += 1;
        if (String(it.activity || '') === 'pathway_needs_teacher' || String(it.teach_kind || '') === 'needs_teacher') {
          alerts.push({ word: it.word || '', target: it.target || it.missed_sound || '' });
        }
      });
      sh.appendRow([
        sheetCell_(sid), sheetCell_(code), sheetCell_(body.schoolId || 'default_school'), sheetCell_(body.classId || 'default_class'),
        sheetCell_((session.packet && session.packet.measure) || ''), sheetCell_(session.lessonTitle || ''),
        sheetCell_(session.finishedLocal || new Date().toISOString()), Number(session.activeMs || 0),
        items.length, firstTry, Number((session.score && session.score.value) || 1),
        sheetCell_(JSON.stringify(alerts)), new Date().toISOString()
      ]);
      if (body.backpack) saveSheetBackpack_(code, body.backpack);
      logAudit_(actor, 'session_ingest', code, { sessionId: sid, items: items.length });
      return jsonOut_({ ok: true, sessionId: sid, deduplicated: false, studentCode: code });
    }

    if (route === 'backpack' && body.studentCode && body.backpack) {
      var bpCode = String(body.studentCode).trim();
      if (actor.role === 'student' && (!actor.studentCode || actor.studentCode !== bpCode)) {
        return jsonOut_({ ok: false, error: 'Students may only save their own backpack.' });
      }
      saveSheetBackpack_(bpCode, body.backpack);
      logAudit_(actor, 'backpack_save', bpCode, {});
      return jsonOut_({ ok: true, studentCode: bpCode });
    }

    return jsonOut_({ ok: false, error: 'Unsupported POST route.' });
  } finally {
    lock.releaseLock();
  }
}

function saveSheetBackpack_(code, bp) {
  var sh = getSheet_('Backpacks', SHEET_TABS.backpacks);
  var rows = sh.getDataRange().getValues();
  var payload = typeof bp === 'string' ? bp : JSON.stringify(bp);
  var now = new Date().toISOString();
  for (var i = 1; i < rows.length; i++) {
    if (String(rows[i][0]) === code) {
      sh.getRange(i + 1, 2, 1, 2).setValues([[sheetCell_(payload), now]]);
      return;
    }
  }
  sh.appendRow([sheetCell_(code), sheetCell_(payload), now]);
}

function buildSheetDashboard_(classIdFilter) {
  var sh = getSheet_('Sessions', SHEET_TABS.sessions);
  var rows = sh.getDataRange().getValues();
  var byStudent = {};
  var cutoff = Date.now() - 7 * 86400000;
  for (var i = 1; i < rows.length; i++) {
    var row = rows[i];
    if (classIdFilter && String(row[3]) !== classIdFilter) continue;
    var code = String(row[1] || '');
    if (!code) continue;
    if (!byStudent[code]) {
      byStudent[code] = { code: code, displayAlias: code, classId: String(row[3]), schoolId: String(row[2]), currentStep: 1, weeklyMs: 0, itemsTotal: 0, itemsFirstTry: 0, alerts: [] };
    }
    var st = byStudent[code];
    st.currentStep = Math.max(st.currentStep, Number(row[10]) || 1);
    var ts = Date.parse(String(row[6] || row[12] || '')) || 0;
    if (ts >= cutoff) st.weeklyMs += Number(row[7] || 0);
    st.itemsTotal += Number(row[8] || 0);
    st.itemsFirstTry += Number(row[9] || 0);
    try {
      var al = JSON.parse(String(row[11] || '[]'));
      al.forEach(function (a) { st.alerts.push(a); });
    } catch (_) {}
  }
  var students = Object.keys(byStudent).map(function (k) {
    var s = byStudent[k];
    var mins = Math.round(s.weeklyMs / 60000);
    return {
      code: s.code, displayAlias: s.displayAlias, classId: s.classId, schoolId: s.schoolId,
      currentStep: s.currentStep, weeklyMinutes: mins, weeklyGoalMin: 45,
      usagePct: Math.min(100, Math.round((mins / 45) * 100)),
      usageStatus: mins >= 45 ? 'met' : (mins >= 23 ? 'on_track' : 'needs_minutes'),
      firstTryPct: s.itemsTotal ? Math.round((s.itemsFirstTry / s.itemsTotal) * 100) : null,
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
