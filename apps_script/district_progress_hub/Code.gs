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

function authActor_(token) {
  var props = PropertiesService.getScriptProperties();
  var adminTok = props.getProperty('ADMIN_TOKEN') || '';
  if (adminTok && token === adminTok) return { id: 'district-admin', role: 'district_admin' };
  try {
    var map = JSON.parse(props.getProperty('TEACHER_TOKENS_JSON') || '{}');
    if (token && Object.prototype.hasOwnProperty.call(map, token)) return map[token];
  } catch (_) {}
  return null;
}

function logAudit_(actor, action, target, details) {
  var sh = getSheet_('AuditLog', SHEET_TABS.audit);
  sh.appendRow([
    actor ? actor.id : 'system',
    actor ? actor.role : 'system',
    action,
    target || '',
    JSON.stringify(details || {}),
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
    var sh = getSheet_('Backpacks', SHEET_TABS.backpacks);
    var rows = sh.getDataRange().getValues();
    var bp = null;
    var updatedAt = null;
    for (var i = 1; i < rows.length; i++) {
      if (String(rows[i][0]) === code) {
        try { bp = JSON.parse(rows[i][1]); } catch (_) {}
        updatedAt = rows[i][2];
        break;
      }
    }
    return jsonOut_({ ok: true, studentCode: code, backpack: bp, updatedAt: updatedAt, pendingOverrides: [] });
  }

  if (route === 'dashboard_district' || route === 'dashboard_class') {
    return jsonOut_({ ok: true, dashboard: buildSheetDashboard_(params.classId || '') });
  }

  return jsonOut_({ ok: false, error: 'Unknown route.' });
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    var actor = authActor_(String(body.token || ''));
    if (!actor) return jsonOut_({ ok: false, error: 'District token required.' });
    var route = String(body.route || 'sessions');

    if (route === 'sessions') {
      var session = body.session || {};
      var code = String(session.learner || session.learnerName || body.studentCode || '').trim();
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
        sid, code, body.schoolId || 'default_school', body.classId || 'default_class',
        (session.packet && session.packet.measure) || '', session.lessonTitle || '',
        session.finishedLocal || new Date().toISOString(), Number(session.activeMs || 0),
        items.length, firstTry, Number((session.score && session.score.value) || 1),
        JSON.stringify(alerts), new Date().toISOString()
      ]);
      if (body.backpack) saveSheetBackpack_(code, body.backpack);
      logAudit_(actor, 'session_ingest', code, { sessionId: sid, items: items.length });
      return jsonOut_({ ok: true, sessionId: sid, deduplicated: false, studentCode: code });
    }

    if (route === 'backpack' && body.studentCode && body.backpack) {
      saveSheetBackpack_(String(body.studentCode), body.backpack);
      logAudit_(actor, 'backpack_save', String(body.studentCode), {});
      return jsonOut_({ ok: true, studentCode: String(body.studentCode) });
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
      sh.getRange(i + 1, 2, 1, 2).setValues([[payload, now]]);
      return;
    }
  }
  sh.appendRow([code, payload, now]);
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
