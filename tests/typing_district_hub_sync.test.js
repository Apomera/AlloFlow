import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(__dirname, '..');

function loadTypingSync() {
  const code = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_typingpractice.js'), 'utf8');
  const storageMap = new Map();
  const localStorage = {
    getItem: (k) => (storageMap.has(k) ? storageMap.get(k) : null),
    setItem: (k, v) => storageMap.set(k, String(v)),
    removeItem: (k) => storageMap.delete(k),
  };
  const replacedUrls = [];
  const win = {
    localStorage,
    location: { pathname: '/app/', search: '?tool=typingPractice', hash: '' },
    history: { replaceState: (_s, _t, u) => replacedUrls.push(u) },
    AlloStemTools: {},
    URL,
    URLSearchParams,
    console,
  };
  const sandbox = {
    window: win,
    self: win,
    globalThis: win,
    document: {
      head: { appendChild: () => {} },
      getElementById: () => null,
      createElement: () => ({ id: '', textContent: '', style: {}, setAttribute: () => {} }),
    },
    localStorage,
    URL,
    URLSearchParams,
    console,
    setTimeout,
    clearTimeout,
  };
  vm.runInNewContext(code, sandbox, { filename: 'stem_tool_typingpractice.js' });
  return { sync: win.AlloTypingPracticeHubSync, win, localStorage, replacedUrls };
}

function loadCodeGs() {
  const src = fs.readFileSync(path.join(ROOT, 'apps_script', 'district_progress_hub', 'Code.gs'), 'utf8');
  const sheets = new Map();
  function makeSheet(name) {
    const data = [];
    const sh = {
      getName: () => name,
      getLastRow: () => data.length,
      getMaxColumns: () => Math.max(20, ...data.map((r) => r.length)),
      appendRow: (row) => { data.push(row.slice()); },
      getDataRange: () => ({ getValues: () => data.map((r) => r.slice()) }),
      getRange: (r, c, nr, nc) => ({
        setValues: (vals) => {
          for (let i = 0; i < nr; i++) {
            while (data.length < r + i) data.push([]);
            for (let j = 0; j < nc; j++) data[r - 1 + i][c - 1 + j] = vals[i][j];
          }
        },
      }),
      deleteRow: (r) => { data.splice(r - 1, 1); },
    };
    sheets.set(name, sh);
    return sh;
  }
  const props = {
    DISTRICT_NAME: 'Portland Public Schools',
    ADMIN_TOKEN: 'adm_test_secret_123',
    PSEUDONYMOUS_ONLY: '1',
    TEACHER_TOKENS_JSON: JSON.stringify({
      tok_teach_1: { id: 't_1', role: 'teacher', schoolId: 'pps_hs', classIds: ['cls_9a'] },
    }),
  };
  const sandbox = {
    SpreadsheetApp: {
      getActiveSpreadsheet: () => ({
        getSheetByName: (n) => sheets.get(n) || null,
        insertSheet: (n) => makeSheet(n),
      }),
    },
    PropertiesService: {
      getScriptProperties: () => ({ getProperty: (k) => props[k] || '' }),
    },
    ContentService: {
      MimeType: { JSON: 'application/json', CSV: 'text/csv' },
      createTextOutput: (txt) => ({
        _txt: txt,
        setMimeType() { return this; },
        getContent() { return this._txt; },
      }),
    },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    Utilities: {
      DigestAlgorithm: { SHA_256: 'SHA_256' },
      Charset: { UTF_8: 'UTF_8' },
      computeDigest: (_alg, str) => {
        const crypto = require('node:crypto');
        return Array.from(crypto.createHash('sha256').update(String(str)).digest());
      },
    },
    console,
    Date,
    Math,
    JSON,
    Object,
    Array,
    String,
    Number,
    Boolean,
    RegExp,
    Error,
    isFinite,
    parseInt,
    parseFloat,
  };
  vm.runInNewContext(src, sandbox, { filename: 'Code.gs' });
  return { gs: sandbox, sheets };
}

describe('Component 1: Typing Practice Zero-Touch District Progress Hub Sync', () => {
  it('stays strictly dormant (0 network calls) when unconfigured and rejects unsafe URLs', async () => {
    const { sync, localStorage } = loadTypingSync();
    expect(sync).toBeTruthy();
    expect(sync.isConfigured()).toBe(false);

    let fetchCalls = 0;
    const res = await sync.enqueueAndFlush(
      { drillId: 'home-row', drillName: 'Home Row', wpm: 28, accuracy: 96, durationSec: 60, errors: 2, charCount: 140, date: '2026-12-27T17:00:00.000Z' },
      { studentName: 'BlueFox', masteryLevel: 3, keyboardLayout: 'qwerty' },
      { id: 'home-row', name: 'Home Row' },
      { fetchFn: async () => { fetchCalls += 1; return { ok: true }; }, storage: localStorage }
    );
    expect(res.reason).toBe('not_configured');
    expect(fetchCalls).toBe(0);

    expect(sync.validateHubUrl('http://evil.example.com').ok).toBe(false);
    expect(sync.validateHubUrl('https://script.google.com/macros/s/abc/dev').ok).toBe(false);
    expect(sync.validateHubUrl('https://script.google.com/macros/s/abc/exec')).toMatchObject({ ok: true, isAppsScript: true });
    expect(sync.validateHubUrl('http://localhost:8787')).toMatchObject({ ok: true, isAppsScript: false });
  });

  it('bootstraps from 1-scan QR hash, scrubs history, and posts CORS-safe Apps Script text/plain payload', async () => {
    const { sync, win, localStorage, replacedUrls } = loadTypingSync();
    win.location.hash = '#student=BlueFox&hub=https%3A%2F%2Fscript.google.com%2Fmacros%2Fs%2Fdemo%2Fexec&syncToken=st_demo123&classId=cls_9a';
    const cfg = sync.bootstrapFromEnvironment();
    expect(cfg).toMatchObject({
      mode: 'apps_script',
      token: 'st_demo123',
      studentCode: 'BlueFox',
      classId: 'cls_9a',
    });
    expect(replacedUrls).toContain('/app/?tool=typingPractice');

    const sentReqs = [];
    const out = await sync.enqueueAndFlush(
      {
        drillId: 'home-row',
        drillName: 'Home Row',
        wpm: 34,
        accuracy: 97,
        durationSec: 120,
        errors: 3,
        charCount: 340,
        newMasteryLevel: 4,
        masteryAdvanced: true,
        accommodationsUsed: ['Left Hand Only', 'High Contrast'],
        errorChars: { f: 2, j: 1 },
        date: '2026-12-27T17:15:00.000Z',
      },
      { studentName: 'BlueFox', masteryLevel: 3, keyboardLayout: 'left-hand' },
      { id: 'home-row', name: 'Home Row' },
      {
        storage: localStorage,
        fetchFn: async (url, init) => {
          sentReqs.push({ url, headers: init.headers, body: JSON.parse(init.body) });
          return { ok: true };
        },
      }
    );
    expect(out).toMatchObject({ ok: true, sent: 1, remaining: 0 });
    expect(sentReqs).toHaveLength(1);
    expect(sentReqs[0].headers['Content-Type']).toBe('text/plain;charset=utf-8');
    expect(sentReqs[0].body.route).toBe('sessions');
    expect(sentReqs[0].body.token).toBe('st_demo123');
    expect(sentReqs[0].body.session.domain).toBe('typing');
    expect(sentReqs[0].body.session.typingMetrics).toMatchObject({
      wpm: 34,
      accuracyPct: 97,
      masteryLevel: 4,
      keyboardLayout: 'left-hand',
      accommodationsUsed: ['Left Hand Only', 'High Contrast'],
    });
  });

  it('separates typing from pathway goals in SQLite and Apps Script and clears SQLite backups on deletion', () => {
    const { DistrictHubStore } = require(path.join(ROOT, 'district-hub', 'store.cjs'));
    const store = new DistrictHubStore(':memory:', { districtName: 'PPS', pseudonymousOnly: true });
    store.importRoster({
      schools: [{ id: 'pps_hs', name: 'Portland High School' }],
      classes: [{ id: 'cls_9a', schoolId: 'pps_hs', name: 'Grade 9A', teacherId: 't_1' }],
      students: [{ code: 'BlueFox', schoolId: 'pps_hs', classId: 'cls_9a', currentStep: 5 }],
    });
    const { sync } = loadTypingSync();
    const tpSess = sync.buildHubSession(
      {
        drillId: 'top-row',
        drillName: 'Top Row',
        wpm: 31,
        accuracy: 95,
        durationSec: 180,
        errors: 4,
        charCount: 465,
        newMasteryLevel: 3,
        accommodationsUsed: ['Right Hand Only'],
        errorChars: { r: 3, t: 1 },
        date: new Date().toISOString(),
      },
      { studentName: 'BlueFox', masteryLevel: 3, keyboardLayout: 'right-hand' },
      { id: 'top-row', name: 'Top Row' }
    );
    store.upsertSession(tpSess, { schoolId: 'pps_hs', classId: 'cls_9a' });
    store.saveBackpack('BlueFox', { domain: 'typing', kind: 'alloflow-typing-backpack', masteryLevel: 3 }, 'typing');

    const dash = store.getClassDashboard('cls_9a');
    expect(dash.students).toHaveLength(1);
    const st = dash.students[0];
    // Typing session MUST NOT overwrite Reading currentStep (remains 5)
    expect(st.currentStep).toBe(5);
    expect(st.hasTyping).toBe(true);
    expect(st.typingSummary).toMatchObject({
      sessionsCount: 1,
      latestWpm: 31,
      bestWpm: 31,
      avgAccuracyPct: 95,
      masteryLevel: 3,
      accommodationsUsed: ['Right Hand Only'],
    });
    expect(st).toMatchObject({ currentStep: 5, weeklyMinutes: 0, totalMinutes: 0, sessionCount: 0, itemsTotal: 0 });
    const next = {
      ...tpSess, sessionId: 'typing-assisted-2', finishedLocal: new Date(Date.now() + 30000).toISOString(),
      typingMetrics: { ...tpSess.typingMetrics, metricComparable: false, wpm: 99, accuracyPct: 78 },
    };
    store.upsertSession(next, { schoolId: 'pps_hs', classId: 'cls_9a' });
    const mixed = store.getStudentDetail('BlueFox');
    expect(mixed.student.typingSummary).toMatchObject({
      latestWpm: null, latestComparable: false, latestAccuracyPct: 78, bestWpm: 31,
      avgAccuracyPct: 95, sessionsCount: 2, comparableCount: 1,
    });
    expect(mixed.student.weeklyMinutes).toBe(0);
    expect(mixed.recentSessions).toEqual([]);
    // Hard delete purges typing backpack too
    store.deleteStudent('BlueFox');
    expect(store.getBackpack('BlueFox', 'typing')).toMatchObject({ domain: 'typing', backpack: null });
    store.close();

    // Parity check in Apps Script Code.gs
    const { gs } = loadCodeGs();
    expect(gs.normalizeHubDomain_('', tpSess)).toBe('typing');
    expect(gs.parseStepFromSession_(tpSess)).toBe(0);
    expect(gs.backpackRowKey_('BlueFox', 'typing')).toBe('BlueFox:typing');
    expect(gs.backpackRowKey_('BlueFox', 'typing')).not.toBe(gs.backpackRowKey_('BlueFox', 'reading'));
    const postRes = JSON.parse(gs.doPost({
      postData: { contents: JSON.stringify({ route: 'sessions', token: 'tok_teach_1', classId: 'cls_9a', schoolId: 'pps_hs', session: tpSess }) },
      parameter: {},
    }).getContent());
    expect(postRes.ok).toBe(true);
    const clsRes = JSON.parse(gs.doGet({
      parameter: { route: 'dashboard_class', token: 'tok_teach_1', classId: 'cls_9a' },
    }).getContent());
    expect(clsRes.ok).toBe(true);
    expect(clsRes.dashboard.students[0].domain).toBe('typing');
    expect(clsRes.dashboard.students[0].typingSummary).toMatchObject({
      sessionsCount: 1,
      latestWpm: 31,
      avgAccuracyPct: 95,
      masteryLevel: 3,
    });
    expect(clsRes.dashboard.students[0]).toMatchObject({ weeklyMinutes: 0, itemsTotal: 0, sessionCount: 0 });
    const extra = JSON.parse(gs.doPost({
      postData: { contents: JSON.stringify({ route: 'sessions', token: 'tok_teach_1', classId: 'cls_9a', schoolId: 'pps_hs', session: next }) },
      parameter: {},
    }).getContent());
    expect(extra.ok).toBe(true);
    const details = gs.buildStudentDetail_('BlueFox');
    expect(details.student.typingSummary).toMatchObject({
      latestWpm: null, latestComparable: false, latestAccuracyPct: 78, bestWpm: 31,
      avgAccuracyPct: 95, sessionsCount: 2, comparableCount: 1,
    });
    expect(details.recentSessions).toEqual([]);
    expect(details.sixWeekMinutes).toEqual([0, 0, 0, 0, 0, 0]);
    const delRes = JSON.parse(gs.doPost({
      postData: { contents: JSON.stringify({ route: 'delete_student', token: 'adm_test_secret_123', studentCode: 'BlueFox' }) },
      parameter: {},
    }).getContent());
    // The Sheet Hub has no remote deletion route. It must not claim the
    // records were deleted. SQLite deletion is exercised above.
    expect(delRes).toMatchObject({ ok: false, error: 'Unsupported POST route.' });
    expect(gs.buildStudentDetail_('BlueFox').student.typingSummary.sessionsCount).toBe(2);
    gs.saveSheetBackpack_('BlueFox', { domain: 'reading', currentStep: 5 }, 'reading');
    gs.saveSheetBackpack_('BlueFox', { domain: 'typing', masteryLevel: 3 }, 'typing');
    expect(gs.readBackpackRecord_('BlueFox', 'reading').backpack).toEqual({ domain: 'reading', currentStep: 5 });
    expect(gs.readBackpackRecord_('BlueFox', 'typing').backpack).toEqual({ domain: 'typing', masteryLevel: 3 });
  });

  it('parses offline Typing Practice CSV exports inside packets_results_reader.js', async () => {
    const reader = require(path.join(ROOT, 'packets_results_reader.js'));
    const csv = [
      'date,drill_id,drill_name,wpm,metric_value,metric_unit,accuracy_pct,duration_sec,paused_sec,errors,practice_mode,mistake_events_json,mistake_events_omitted,chars_typed,accommodations_used,input_methods,primary_input_method,measurement_comparable,metric_comparable,measurement_note,tag,is_new_best,is_baseline,mastery_advanced,new_mastery_level,reflection,error_chars,note,input_event_counts,input_grapheme_counts,measurement_exclusion_reasons',
      '2026-12-27T17:00:00Z,home-row,Home Row,29,29,WPM,96,90,0,2,practice,[],0,218,Left Hand Only|High Contrast,keyboard,keyboard,yes,yes,,MapleOwl,yes,yes,yes,2,,a:1|s:1,,,,'
    ].join('\n');
    const parsed = await reader.read(csv, { name: 'typing_practice_MapleOwl_2026-12-27.csv' });
    expect(parsed.ok).toBe(true);
    expect(parsed.sessions).toHaveLength(1);
    expect(parsed.sessions[0].domain).toBe('typing');
    expect(parsed.sessions[0].learner).toBe('MapleOwl');
    expect(parsed.sessions[0].typingMetrics).toMatchObject({
      wpm: 29,
      accuracyPct: 96,
      masteryLevel: 2,
      accommodationsUsed: ['Left Hand Only', 'High Contrast'],
      topErrorChars: { a: 1, s: 1 },
    });
  });
});
