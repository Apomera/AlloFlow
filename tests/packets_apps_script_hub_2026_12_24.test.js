import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createHash, randomUUID } from 'node:crypto';
import { createRequire } from 'node:module';
import vm from 'node:vm';

const require = createRequire(import.meta.url);
const districtSync = require('../packets_district_sync.js');
const engine = require('../packets_pathway_engine.js');
const { DistrictHubStore } = require('../district-hub/store.cjs');

function makeMemoryStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => { map.set(k, String(v)); },
    removeItem: (k) => { map.delete(k); },
  };
}

function createAppsScriptSandbox(initialProps = {}) {
  const sheets = new Map();
  const propStore = new Map(Object.entries(initialProps));
  let lockAcquired = 0;
  let lockReleased = 0;

  function makeSheet(name) {
    const data = [];
    return {
      name,
      _data: data,
      appendRow(row) {
        data.push(row.slice());
      },
      getDataRange() {
        return {
          getValues() {
            return data.map((r) => r.slice());
          },
        };
      },
      getRange(startRow, startCol, numRows, numCols) {
        return {
          setValues(values) {
            for (let r = 0; r < numRows; r += 1) {
              const rowIdx = startRow - 1 + r;
              while (data.length <= rowIdx) data.push([]);
              const target = data[rowIdx];
              for (let c = 0; c < numCols; c += 1) {
                const colIdx = startCol - 1 + c;
                while (target.length <= colIdx) target.push('');
                target[colIdx] = values[r][c];
              }
            }
          },
        };
      },
    };
  }

  const SpreadsheetApp = {
    getActiveSpreadsheet() {
      return {
        getSheetByName(name) {
          return sheets.get(name) || null;
        },
        insertSheet(name) {
          const sh = makeSheet(name);
          sheets.set(name, sh);
          return sh;
        },
      };
    },
  };

  const PropertiesService = {
    getScriptProperties() {
      return {
        getProperty(k) {
          return propStore.has(k) ? propStore.get(k) : null;
        },
        setProperty(k, v) {
          propStore.set(k, String(v));
        },
      };
    },
  };

  const ContentService = {
    MimeType: {
      JSON: 'application/json',
      CSV: 'text/csv',
      TEXT: 'text/plain',
    },
    createTextOutput(text) {
      let mime = 'text/plain';
      const content = String(text == null ? '' : text);
      return {
        setMimeType(m) {
          mime = m;
          return this;
        },
        getContent() {
          return content;
        },
        getMimeType() {
          return mime;
        },
      };
    },
  };

  const LockService = {
    getScriptLock() {
      return {
        waitLock() { lockAcquired += 1; },
        releaseLock() { lockReleased += 1; },
      };
    },
  };

  const sandbox = {
    SpreadsheetApp,
    PropertiesService,
    ContentService,
    LockService,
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
    encodeURIComponent,
    decodeURIComponent,
  };

  const code = readFileSync('apps_script/district_progress_hub/Code.gs', 'utf8');
  vm.createContext(sandbox);
  vm.runInContext(code, sandbox, { filename: 'apps_script/district_progress_hub/Code.gs' });

  return {
    sandbox,
    sheets,
    getLockCounts: () => ({ acquired: lockAcquired, released: lockReleased }),
  };
}

function createGasFetchBridge(sandbox, baseUrl, callLog) {
  return async function mockGasFetch(url, init = {}) {
    const method = String(init.method || 'GET').toUpperCase();
    const headers = init.headers || {};
    callLog.push({ url, method, headers: { ...headers }, body: init.body });

    // Strict CORS & Apps Script wire-protocol assertions on EVERY call:
    const headerKeysLower = Object.keys(headers).map((k) => k.toLowerCase());
    expect(headerKeysLower, `Forbidden Authorization header on ${method} ${url}`).not.toContain('authorization');
    const ctKey = Object.keys(headers).find((k) => k.toLowerCase() === 'content-type');
    if (ctKey) {
      expect(String(headers[ctKey]).toLowerCase(), `Forbidden JSON Content-Type on ${method} ${url}`).not.toContain('application/json');
    }

    const parsed = new URL(url);
    expect(parsed.pathname, `Must never append /api/v1/... to GAS URL: ${url}`).not.toContain('/api/v1/');
    expect(parsed.origin + parsed.pathname).toBe(baseUrl);

    const parameter = {};
    parsed.searchParams.forEach((val, key) => {
      parameter[key] = val;
    });

    let output;
    if (method === 'POST') {
      expect(ctKey, 'Apps Script POST must set Content-Type').toBeTruthy();
      expect(String(headers[ctKey]).toLowerCase()).toBe('text/plain;charset=utf-8');
      output = sandbox.doPost({
        parameter,
        postData: { contents: String(init.body || '{}'), type: headers[ctKey] },
      });
    } else {
      output = sandbox.doGet({ parameter });
    }

    const rawText = output.getContent();
    return {
      ok: true,
      status: 200,
      headers: { get: (k) => (String(k).toLowerCase() === 'content-type' ? output.getMimeType() : null) },
      async text() { return rawText; },
      async json() { return JSON.parse(rawText); },
    };
  };
}

describe('Tier A Google Workspace Apps Script District Hub (Code.gs + packets_district_sync.js)', () => {
  const GAS_URL = 'https://script.google.com/macros/s/AKfycb_test_district_hub/exec';

  it('completes full end-to-end flow via packets_district_sync.js in apps_script mode with zero CORS preflight headers', async () => {
    const teacherTokens = {
      'tok-prin-or': { id: 'prin_casco', role: 'principal', schoolId: 'sch_or1' },
      'tok-teach-or': { id: 'tch_1', role: 'teacher', schoolId: 'sch_or1', classIds: ['cls_or1'] },
      'tok-teach-other': { id: 'tch_other', role: 'teacher', schoolId: 'sch_other', classIds: ['cls_other'] },
    };

    const { sandbox, sheets, getLockCounts } = createAppsScriptSandbox({
      DISTRICT_NAME: 'Casco Bay Workspace District',
      PSEUDONYMOUS_ONLY: '1',
      ADMIN_TOKEN: 'tok-admin-gas',
      TEACHER_TOKENS_JSON: JSON.stringify(teacherTokens),
    });

    const callLog = [];
    const fetchFn = createGasFetchBridge(sandbox, GAS_URL, callLog);

    const adminClient = districtSync.createSyncClient({ storage: makeMemoryStorage(), fetchFn });
    expect(adminClient.configure({
      mode: 'apps_script',
      endpointUrl: GAS_URL,
      token: 'tok-admin-gas',
      schoolId: 'sch_or1',
      classId: 'cls_or1',
    }).ok).toBe(true);

    // 1. Health check (public, zero student data)
    const health = await adminClient.getHealth();
    expect(health.ok).toBe(true);
    expect(health.service).toBe('alloflow-district-hub-apps-script');
    expect(health.districtName).toBe('Casco Bay Workspace District');
    expect(health.pseudonymousOnly).toBe(true);

    // 2. Import OneRoster 1.1 CSV bundle (2 schools, 2 classes, 3 students)
    const orRes = await adminClient.importOneRosterCsv({
      orgsCsv: [
        'sourcedId,name,type',
        'sch_or1,Casco Bay Middle,school',
        'sch_other,Harbor Elementary,school',
      ].join('\n'),
      classesCsv: [
        'sourcedId,title,grades,schoolSourcedId',
        'cls_or1,Room 302 PowerUp,06-08,sch_or1',
        'cls_other,Room 101 Core,02,sch_other',
      ].join('\n'),
      usersCsv: [
        'sourcedId,role,givenName,familyName,username',
        'stu_101,student,Sofia,Alvarez,salvarez',
        'stu_102,student,Amina,Farah,afarah',
        'stu_201,student,Lucas,Reed,lreed',
        'tch_1,teacher,Elena,Morales,emorales',
      ].join('\n'),
      enrollmentsCsv: [
        'sourcedId,classSourcedId,schoolSourcedId,userSourcedId,role',
        'e1,cls_or1,sch_or1,tch_1,teacher',
        'e2,cls_or1,sch_or1,stu_101,student',
        'e3,cls_or1,sch_or1,stu_102,student',
        'e4,cls_other,sch_other,stu_201,student',
      ].join('\n'),
    });
    expect(orRes.ok).toBe(true);
    expect(orRes.imported.schools).toBe(2);
    expect(orRes.imported.classes).toBe(2);
    expect(orRes.imported.students).toBe(3);
    expect(orRes.pseudonymousOnly).toBe(true);
    expect(orRes.binderLookupCsv).toContain('Sofia,Alvarez');
    expect(orRes.binderLookupCsv).toContain('Amina,Farah');

    // Verify ZERO real student PII landed in the Google Sheet Roster tab!
    const rosterJson = JSON.stringify(sheets.get('Roster').getDataRange().getValues());
    expect(rosterJson).not.toContain('Sofia');
    expect(rosterJson).not.toContain('Alvarez');
    expect(rosterJson).not.toContain('Amina');

    // Extract derived pseudonymous student codes for cls_or1
    const binderLines = orRes.binderLookupCsv.trim().split('\n').slice(1);
    const sofiaCode = binderLines[0].split(',')[0];
    const aminaCode = binderLines[1].split(',')[0];
    expect(sofiaCode).toMatch(/^[A-Z][a-z]+[A-Z][a-z]+\d{2}$/);
    expect(aminaCode).toMatch(/^[A-Z][a-z]+[A-Z][a-z]+\d{2}$/);

    // 3. Enqueue & flush PowerUp Step 12 session + Oral Reading WCPM + L1 transfer alert
    const prof = engine.createProfile({ learnerCode: sofiaCode, startStep: 12, homeLanguage: 'es' });
    for (let t = 0; t < 10; t += 1) engine.recordActiveSeconds(prof, 282); // 47 min -> meets 45 min goal
    engine.recordOralReadingCheck(prof, {
      step: 12,
      passageTitle: 'Estuary Restoration',
      wordsRead: 124,
      errors: 2,
      seconds: 60,
    });
    const sessionPayload = engine.buildTakeHomeResult(prof, { sessionId: 'sess-gas-pu12-001' });
    sessionPayload.items.push({
      activity: 'pathway_needs_teacher',
      teach_kind: 'needs_teacher',
      target: 'step12:subordinate_clause_syntax',
      missed_sound: 'step12:subordinate_clause_syntax',
      word: 'although',
      correct: false,
      attempts: 3,
      l1_transfer: 'Spanish cognate clause framing — try 3-min contrastive syntax modeling',
    });

    const enq = adminClient.enqueueSession(sessionPayload, prof);
    expect(enq.ok).toBe(true);
    expect(adminClient.readQueue()).toHaveLength(1);

    const flush1 = await adminClient.flushQueue();
    expect(flush1.ok).toBe(true);
    expect(flush1.sent).toBe(1);
    expect(flush1.remaining).toBe(0);

    // Re-enqueue exact same sessionId -> idempotent deduplication
    adminClient.enqueueSession(sessionPayload, prof);
    const flushDup = await adminClient.flushQueue();
    expect(flushDup.ok).toBe(true);
    expect(flushDup.sent).toBe(1);
    expect(sheets.get('Sessions').getDataRange().getValues().length).toBe(2); // header + 1 unique row

    // 4. listClasses (admin sees both classes; teacher sees only cls_or1)
    const classesResp = await adminClient.listClasses();
    expect(classesResp.ok).toBe(true);
    expect(classesResp.classes).toHaveLength(2);

    const teacherClient = districtSync.createSyncClient({ storage: makeMemoryStorage(), fetchFn });
    teacherClient.configure({ mode: 'apps_script', endpointUrl: GAS_URL, token: 'tok-teach-or' });
    const tClasses = await teacherClient.listClasses();
    expect(tClasses.classes).toHaveLength(1);
    expect(tClasses.classes[0].id).toBe('cls_or1');

    // 5. getClassDashboard -> PowerUp Step 12, Oral WCPM, skillGroups with DI links + L1 note, usageSummary
    const clsDashResp = await teacherClient.getClassDashboard('cls_or1');
    expect(clsDashResp.ok).toBe(true);
    const clsDash = clsDashResp.dashboard;
    expect(clsDash.classInfo.id).toBe('cls_or1');
    expect(clsDash.classInfo.name).toBe('Room 302 PowerUp');
    expect(clsDash.studentCount).toBe(2);
    expect(clsDash.usageSummary).toEqual({ met: 1, onTrack: 0, needsMinutes: 1, metPct: 50 });

    const sofiaRow = clsDash.students.find((s) => s.code === sofiaCode);
    expect(sofiaRow).toBeTruthy();
    expect(sofiaRow.currentStep).toBe(12);
    expect(sofiaRow.stepsGained).toBe(11); // started at Step 1 from OneRoster -> reached Step 12
    expect(sofiaRow.latestWcpm).toBe(122);
    expect(sofiaRow.latestOralAccuracy).toBe(98);
    expect(sofiaRow.usageStatus).toBe('met');

    expect(clsDash.skillGroups).toHaveLength(1);
    const sg = clsDash.skillGroups[0];
    expect(sg.id).toBe('step12:subordinate_clause_syntax');
    expect(sg.step).toBe(12);
    expect(sg.diStudioHref).toContain('packets-sentence-teach.html#words=although');
    expect(sg.diStudioLabel).toBe('Academic Syntax DI Script');
    expect(sg.skillBuilderHref).toBe('packets-pathway.html#step=12&builder=1');
    expect(sg.weekPlannerHref).toContain('packets-week-planner.html#learners=');
    expect(sg.oralCheckHref).toBe('packets-literacy-cbm.html');
    expect(sg.words).toContain('although');
    expect(sg.l1Notes[0]).toContain('Spanish');

    // 6. getSchoolDashboard -> Steps 1-16 stepDistribution including Step 12
    const schResp = await adminClient.getSchoolDashboard('sch_or1');
    expect(schResp.ok).toBe(true);
    expect(schResp.dashboard.school.name).toBe('Casco Bay Middle');
    expect(schResp.dashboard.stepDistribution[12]).toBe(1);
    expect(schResp.dashboard.stepDistribution[1]).toBe(1);
    expect(schResp.dashboard.stepDistribution[16]).toBe(0);

    // 7. getDistrictDashboard -> multi-school rollup + Steps 1-16 distribution
    const distResp = await adminClient.getDistrictDashboard();
    expect(distResp.ok).toBe(true);
    expect(distResp.dashboard.schoolCount).toBe(2);
    expect(distResp.dashboard.studentCount).toBe(3);
    expect(distResp.dashboard.stepDistribution[12]).toBe(1);

    // 8. getClassPulse -> activeNow, alertsWaiting, certificatesReady, oralChecks
    const pulseResp = await teacherClient.getClassPulse('cls_or1');
    expect(pulseResp.ok).toBe(true);
    expect(pulseResp.pulse.activeNowCount).toBe(1);
    expect(pulseResp.pulse.alertsWaiting).toBe(1);
    expect(pulseResp.pulse.certificatesReadyCount).toBe(1);
    expect(pulseResp.pulse.oralChecksCount).toBe(1);
    expect(pulseResp.pulse.oralChecks[0].wcpm).toBe(122);

    // 9. getStudentDetail -> 4-week + 6-week series + backpack flag
    const detResp = await teacherClient.getStudentDetail(sofiaCode);
    expect(detResp.ok).toBe(true);
    expect(detResp.detail.student.currentStep).toBe(12);
    expect(detResp.detail.weeklySeries).toHaveLength(4);
    expect(detResp.detail.sixWeekMinutes).toHaveLength(6);
    expect(detResp.detail.sixWeekSteps[5]).toBe(12);
    expect(detResp.detail.sixWeekWcpm[5]).toBe(122);
    expect(detResp.detail.hasBackpack).toBe(true);

    // 10. getGrowthDashboard
    const grResp = await teacherClient.getGrowthDashboard({ classId: 'cls_or1' });
    expect(grResp.ok).toBe(true);
    expect(['Fall', 'Winter', 'Spring']).toContain(grResp.growth.benchmarkWindow);
    expect(grResp.growth.studentCount).toBe(2);
    expect(grResp.growth.totalStepsGained).toBe(11);

    // 11. applyOverride (mark_retaught + set_step) -> clears alert & queues pendingOverrides
    const ov1 = await teacherClient.applyOverride(sofiaCode, { action: 'mark_retaught', alertId: sg.id });
    expect(ov1.ok).toBe(true);
    expect(ov1.action).toBe('mark_retaught');

    const ov2 = await teacherClient.applyOverride(sofiaCode, { action: 'set_step', step: 14 });
    expect(ov2.ok).toBe(true);

    // Verify alert cleared and step advanced to 14 on class dashboard
    const afterDash = (await teacherClient.getClassDashboard('cls_or1')).dashboard;
    expect(afterDash.skillGroups).toHaveLength(0);
    expect(afterDash.students.find((s) => s.code === sofiaCode).currentStep).toBe(14);

    // 12. pullBackpack -> returns saved backpack + both pendingOverrides from Overrides tab
    const bpResp = await teacherClient.pullBackpack(sofiaCode);
    expect(bpResp.ok).toBe(true);
    expect(bpResp.backpack.learnerCode).toBe(sofiaCode);
    expect(bpResp.pendingOverrides).toHaveLength(2);
    expect(bpResp.pendingOverrides[0].action).toBe('mark_retaught');
    expect(bpResp.pendingOverrides[1].action).toBe('set_step');

    // 13. getMtssPacket -> PowerUp count, avgWcpm, L1 equity note
    const mtssResp = await adminClient.getMtssPacket('sch_or1');
    expect(mtssResp.ok).toBe(true);
    expect(mtssResp.packet.kind).toBe('alloflow-mtss-data-packet/1');
    expect(mtssResp.packet.schoolName).toBe('Casco Bay Middle');
    expect(mtssResp.packet.powerUpCount).toBe(1);
    expect(mtssResp.packet.coreCount).toBe(1);
    expect(mtssResp.packet.oralFluencySummary.avgWcpm).toBe(122);

    // 14. exportRtiCsv -> valid CSV text with header and student row
    const rtiCsv = await adminClient.exportRtiCsv();
    expect(rtiCsv).toContain('learner_code,school_id,class_id,benchmark_window,initial_step,current_step,steps_gained');
    expect(rtiCsv).toContain(sofiaCode + ',sch_or1,cls_or1,');

    // 15. Verify LockService balance and AuditLog entries
    const locks = getLockCounts();
    expect(locks.acquired).toBeGreaterThanOrEqual(4);
    expect(locks.released).toBe(locks.acquired);
    const auditRows = sheets.get('AuditLog').getDataRange().getValues();
    expect(auditRows.length).toBeGreaterThanOrEqual(5);

    // Confirm both GET and POST calls occurred and all passed strict CORS assertions
    expect(callLog.some((c) => c.method === 'POST')).toBe(true);
    expect(callLog.some((c) => c.method === 'GET')).toBe(true);
  });

  it('enforces strict RBAC, /api/v1/... fallback routing, prototype pollution protection, and formula escaping', async () => {
    const teacherTokens = {
      'tok-prin-a': { id: 'p_a', role: 'principal', schoolId: 'sch_a' },
      'tok-teach-a': { id: 't_a', role: 'teacher', schoolId: 'sch_a', classIds: ['cls_a'] },
      'tok-stud-a': { id: 'Fox10', role: 'student', schoolId: 'sch_a', classIds: ['cls_a'], studentCode: 'Fox10' },
    };
    const { sandbox, sheets } = createAppsScriptSandbox({
      DISTRICT_NAME: 'Security Check District',
      PSEUDONYMOUS_ONLY: '1',
      ADMIN_TOKEN: 'tok-admin',
      TEACHER_TOKENS_JSON: JSON.stringify(teacherTokens),
    });

    const callLog = [];
    const fetchFn = createGasFetchBridge(sandbox, GAS_URL, callLog);

    // Seed two schools via /api/v1/roster/import route compatibility + formula-injection string
    const seedRes = JSON.parse(sandbox.doPost({
      parameter: {},
      postData: {
        contents: JSON.stringify({
          route: '/api/v1/roster/import',
          token: 'tok-admin',
          schools: [
            { id: 'sch_a', name: '=HYPERLINK("http://evil")' },
            { id: 'sch_b', name: 'School B' },
          ],
          classes: [
            { id: 'cls_a', schoolId: 'sch_a', name: 'Class A', teacherId: 't_a' },
            { id: 'cls_b', schoolId: 'sch_b', name: 'Class B', teacherId: 't_b' },
          ],
          students: [
            { code: 'Fox10', schoolId: 'sch_a', classId: 'cls_a', currentStep: 5 },
            { code: 'Owl20', schoolId: 'sch_b', classId: 'cls_b', currentStep: 6 },
          ],
        }),
      },
    }).getContent());
    expect(seedRes.ok).toBe(true);

    // Formula injection escaped in Schools sheet
    const schoolRows = sheets.get('Schools').getDataRange().getValues();
    expect(String(schoolRows[1][1])).toMatch(/^'=HYPERLINK/);

    // Prototype pollution check on JSON payload
    const protoRes = JSON.parse(sandbox.doPost({
      parameter: {},
      postData: {
        contents: '{"route":"sessions","token":"tok-stud-a","__proto__":{"polluted":true},"session":{"learner":"Fox10","sessionId":"s_proto","items":[]}}',
      },
    }).getContent());
    expect(protoRes.ok).toBe(true);
    expect(({}).polluted).toBeUndefined();

    // Student RBAC denials
    const stuClient = districtSync.createSyncClient({ storage: makeMemoryStorage(), fetchFn });
    stuClient.configure({ mode: 'apps_script', endpointUrl: GAS_URL, token: 'tok-stud-a' });
    await expect(stuClient.listClasses()).rejects.toThrow(/Educator role required/i);
    await expect(stuClient.getClassDashboard('cls_a')).rejects.toThrow(/Educator role required/i);
    await expect(stuClient.getDistrictDashboard()).rejects.toThrow(/District admin role required/i);
    await expect(stuClient.getMtssPacket('sch_a')).rejects.toThrow(/Educator role required/i);
    await expect(stuClient.exportRtiCsv()).rejects.toThrow(/Educator role required/i);
    await expect(stuClient.pullBackpack('Owl20')).rejects.toThrow(/Not authorized/i);
    await expect(stuClient.applyOverride('Fox10', { action: 'set_step', step: 16 })).rejects.toThrow(/Educator role required/i);

    // Student CAN pull own backpack
    const ownBp = await stuClient.pullBackpack('Fox10');
    expect(ownBp.ok).toBe(true);
    expect(ownBp.studentCode).toBe('Fox10');

    // Teacher RBAC: can read cls_a, CANNOT read cls_b, sch_a, or district
    const tClient = districtSync.createSyncClient({ storage: makeMemoryStorage(), fetchFn });
    tClient.configure({ mode: 'apps_script', endpointUrl: GAS_URL, token: 'tok-teach-a' });
    expect((await tClient.getClassDashboard('cls_a')).ok).toBe(true);
    await expect(tClient.getClassDashboard('cls_b')).rejects.toThrow(/Not authorized/i);
    await expect(tClient.getSchoolDashboard('sch_a')).rejects.toThrow(/Principal or district admin/i);
    await expect(tClient.getDistrictDashboard()).rejects.toThrow(/District admin role required/i);

    // Principal RBAC: can read sch_a, CANNOT read sch_b or district
    const pClient = districtSync.createSyncClient({ storage: makeMemoryStorage(), fetchFn });
    pClient.configure({ mode: 'apps_script', endpointUrl: GAS_URL, token: 'tok-prin-a' });
    expect((await pClient.getSchoolDashboard('sch_a')).ok).toBe(true);
    await expect(pClient.getSchoolDashboard('sch_b')).rejects.toThrow(/Principal or district admin/i);
    await expect(pClient.getDistrictDashboard()).rejects.toThrow(/District admin role required/i);

    // Legacy /api/v1/... route string passed directly to doGet works cleanly too
    const legacyGet = JSON.parse(sandbox.doGet({
      parameter: { route: '/api/v1/dashboard/class/cls_a', token: 'tok-teach-a' },
    }).getContent());
    expect(legacyGet.ok).toBe(true);
    expect(legacyGet.dashboard.classInfo.id).toBe('cls_a');
  });

  it('issues SHA-256 hashed 1-scan Student QR sync tokens in SyncTokens, enforces strict student scope, and revokes immediately', async () => {
    const teacherTokens = {
      'tok-prin-a': { id: 'p_a', role: 'principal', schoolId: 'sch_a' },
      'tok-teach-a': { id: 't_a', role: 'teacher', schoolId: 'sch_a', classIds: ['cls_a'] },
      'tok-teach-b': { id: 't_b', role: 'teacher', schoolId: 'sch_b', classIds: ['cls_b'] },
    };
    const { sandbox, sheets } = createAppsScriptSandbox({
      DISTRICT_NAME: 'QR Sync District',
      PSEUDONYMOUS_ONLY: '1',
      ADMIN_TOKEN: 'tok-admin',
      TEACHER_TOKENS_JSON: JSON.stringify(teacherTokens),
    });

    const callLog = [];
    const fetchFn = createGasFetchBridge(sandbox, GAS_URL, callLog);

    // Seed two classes and two students
    const seedRes = JSON.parse(sandbox.doPost({
      parameter: {},
      postData: {
        contents: JSON.stringify({
          route: 'roster_import',
          token: 'tok-admin',
          schools: [
            { id: 'sch_a', name: 'School A' },
            { id: 'sch_b', name: 'School B' },
          ],
          classes: [
            { id: 'cls_a', schoolId: 'sch_a', name: 'Class A', teacherId: 't_a' },
            { id: 'cls_b', schoolId: 'sch_b', name: 'Class B', teacherId: 't_b' },
          ],
          students: [
            { code: 'Fox10', schoolId: 'sch_a', classId: 'cls_a', currentStep: 4 },
            { code: 'Owl20', schoolId: 'sch_b', classId: 'cls_b', currentStep: 5 },
          ],
        }),
      },
    }).getContent());
    expect(seedRes.ok).toBe(true);

    // Teacher for cls_a issues a 7-day student QR sync token for Fox10
    const teacherClient = districtSync.createSyncClient({ storage: makeMemoryStorage(), fetchFn });
    teacherClient.configure({ endpointUrl: GAS_URL, token: 'tok-teach-a' });
    expect(teacherClient.getConfig().mode).toBe('apps_script');

    const issued = await teacherClient.issueStudentSyncToken('Fox10', 7);
    expect(issued.ok).toBe(true);
    expect(issued.studentCode).toBe('Fox10');
    expect(issued.token).toMatch(/^st_[0-9a-f]{48}$/);
    expect(Date.parse(issued.expiresAt)).toBeGreaterThan(Date.now());

    // Teacher for cls_a CANNOT issue or revoke sync tokens for Owl20 (cls_b)
    await expect(teacherClient.issueStudentSyncToken('Owl20', 7)).rejects.toThrow(/Not authorized/i);
    await expect(teacherClient.revokeStudentSyncTokens('Owl20')).rejects.toThrow(/Not authorized/i);

    // Verify SyncTokens sheet headers, exact SHA-256 hash, and ZERO plaintext token storage
    const tokSheet = sheets.get('SyncTokens');
    expect(tokSheet).toBeTruthy();
    const tokRows = tokSheet.getDataRange().getValues();
    expect(tokRows[0]).toEqual(['token_hash', 'student_code', 'issued_by', 'expires_at', 'revoked_at', 'created_at']);
    expect(tokRows).toHaveLength(2);
    const expectedHash = createHash('sha256').update(issued.token).digest('hex');
    expect(tokRows[1][0]).toBe(expectedHash);
    expect(tokRows[1][1]).toBe('Fox10');
    expect(tokRows[1][2]).toBe('t_a');
    expect(tokRows[1][4]).toBe('');
    expect(JSON.stringify(tokRows)).not.toContain(issued.token);
    expect(JSON.stringify(sheets.get('AuditLog').getDataRange().getValues())).not.toContain(issued.token);

    // Student Chromebook client auto-detects apps_script mode from script.google.com URL
    const studentClient = districtSync.createSyncClient({ storage: makeMemoryStorage(), fetchFn });
    const sCfg = studentClient.configure({ endpointUrl: GAS_URL, token: issued.token });
    expect(sCfg.ok).toBe(true);
    expect(sCfg.config.mode).toBe('apps_script');

    // Student QR token CAN submit own session + backpack
    const prof = engine.createProfile({ learnerCode: 'Fox10', startStep: 4 });
    engine.recordActiveSeconds(prof, 300);
    const ownSession = engine.buildTakeHomeResult(prof, { sessionId: 'sess-qr-fox-1' });
    studentClient.enqueueSession(ownSession, prof);
    const flushed = await studentClient.flushQueue();
    expect(flushed.ok).toBe(true);
    expect(flushed.sent).toBe(1);
    expect(flushed.remaining).toBe(0);

    // Teacher applies an override -> student QR token CAN pull own backpack + pending overrides
    await teacherClient.applyOverride('Fox10', { action: 'set_step', step: 6 });
    const ownBp = await studentClient.pullBackpack('Fox10');
    expect(ownBp.ok).toBe(true);
    expect(ownBp.studentCode).toBe('Fox10');
    expect(ownBp.backpack.learnerCode).toBe('Fox10');
    expect(ownBp.pendingOverrides).toHaveLength(1);
    expect(ownBp.pendingOverrides[0].action).toBe('set_step');

    // Student QR token CANNOT read dashboards, classes, other students, or manage tokens
    await expect(studentClient.listClasses()).rejects.toThrow(/Educator role required/i);
    await expect(studentClient.getClassDashboard('cls_a')).rejects.toThrow(/Educator role required/i);
    await expect(studentClient.getClassPulse('cls_a')).rejects.toThrow(/Educator role required/i);
    await expect(studentClient.getSchoolDashboard('sch_a')).rejects.toThrow(/Educator role required/i);
    await expect(studentClient.getDistrictDashboard()).rejects.toThrow(/Educator role required/i);
    await expect(studentClient.getGrowthDashboard({ classId: 'cls_a' })).rejects.toThrow(/Educator role required/i);
    await expect(studentClient.getStudentDetail('Fox10')).rejects.toThrow(/Educator role required/i);
    await expect(studentClient.getMtssPacket('sch_a')).rejects.toThrow(/Educator role required/i);
    await expect(studentClient.exportRtiCsv()).rejects.toThrow(/Educator role required/i);
    await expect(studentClient.pullBackpack('Owl20')).rejects.toThrow(/Not authorized/i);
    await expect(studentClient.applyOverride('Fox10', { action: 'set_step', step: 16 })).rejects.toThrow(/Educator role required/i);
    await expect(studentClient.issueStudentSyncToken('Fox10', 7)).rejects.toThrow(/Educator role required/i);
    await expect(studentClient.revokeStudentSyncTokens('Fox10')).rejects.toThrow(/Educator role required/i);

    // Student QR token CANNOT submit a session or backpack for another student (Owl20)
    const crossSessionRes = JSON.parse(sandbox.doPost({
      parameter: {},
      postData: {
        contents: JSON.stringify({
          route: 'sessions',
          token: issued.token,
          session: { sessionId: 'sess-qr-cross', learner: 'Owl20', items: [] },
        }),
      },
    }).getContent());
    expect(crossSessionRes.ok).toBe(false);
    expect(crossSessionRes.error).toMatch(/own reading sessions/i);

    const crossBpRes = JSON.parse(sandbox.doPost({
      parameter: {},
      postData: {
        contents: JSON.stringify({
          route: 'backpack',
          token: issued.token,
          studentCode: 'Owl20',
          backpack: { learnerCode: 'Owl20', currentStep: 9 },
        }),
      },
    }).getContent());
    expect(crossBpRes.ok).toBe(false);
    expect(crossBpRes.error).toMatch(/own backpack/i);

    // Revoking immediately invalidates the student QR token
    const rev1 = await teacherClient.revokeStudentSyncTokens('Fox10');
    expect(rev1.ok).toBe(true);
    expect(rev1.studentCode).toBe('Fox10');
    expect(rev1.revokedCount).toBe(1);

    const rev2 = await teacherClient.revokeStudentSyncTokens('Fox10');
    expect(rev2.ok).toBe(true);
    expect(rev2.revokedCount).toBe(0);

    await expect(studentClient.pullBackpack('Fox10')).rejects.toThrow(/District token required/i);
    const postAfterRev = JSON.parse(sandbox.doPost({
      parameter: {},
      postData: {
        contents: JSON.stringify({
          route: 'sessions',
          token: issued.token,
          session: { sessionId: 'sess-qr-after-rev', learner: 'Fox10', items: [] },
        }),
      },
    }).getContent());
    expect(postAfterRev.ok).toBe(false);
    expect(postAfterRev.error).toMatch(/District token required/i);

    // Legacy /api/v1/student/:code/sync-token and /revoke-sync-tokens fallbacks also work
    const fallbackIssue = JSON.parse(sandbox.doPost({
      parameter: {},
      postData: {
        contents: JSON.stringify({
          route: '/api/v1/student/Fox10/sync-token',
          token: 'tok-teach-a',
          ttlDays: 99, // clamped to 30
        }),
      },
    }).getContent());
    expect(fallbackIssue.ok).toBe(true);
    expect(fallbackIssue.token).toMatch(/^st_[0-9a-f]{48}$/);
    const maxExpMs = Date.now() + 31 * 86400000;
    expect(Date.parse(fallbackIssue.expiresAt)).toBeLessThan(maxExpMs);

    const fallbackRev = JSON.parse(sandbox.doPost({
      parameter: {},
      postData: {
        contents: JSON.stringify({
          route: '/api/v1/student/Fox10/revoke-sync-tokens',
          token: 'tok-teach-a',
        }),
      },
    }).getContent());
    expect(fallbackRev.ok).toBe(true);
    expect(fallbackRev.revokedCount).toBe(1);

    // Expired SyncTokens row is rejected cleanly
    const expiredRaw = 'st_' + 'a'.repeat(48);
    const expiredHash = createHash('sha256').update(expiredRaw).digest('hex');
    tokSheet.appendRow([expiredHash, 'Fox10', 't_a', '2020-01-01T00:00:00.000Z', '', '2019-12-25T00:00:00.000Z']);
    const expRes = JSON.parse(sandbox.doGet({
      parameter: { route: 'backpack', token: expiredRaw, code: 'Fox10' },
    }).getContent());
    expect(expRes.ok).toBe(false);
    expect(expRes.error).toMatch(/District token required/i);
  });

  it('auto-detects script.google.com and script.googleusercontent.com as apps_script mode while honoring explicit mode', async () => {
    const client = districtSync.createSyncClient({ storage: makeMemoryStorage() });

    expect(client.configure({ endpointUrl: 'https://script.google.com/macros/s/demo/exec', token: 'st_123' }).config.mode).toBe('apps_script');
    expect(client.configure({ endpointUrl: 'https://script.googleusercontent.com/macros/echo?user_content_key=abc', token: 'st_123' }).config.mode).toBe('apps_script');
    expect(client.configure({ endpointUrl: 'https://script.google.com/macros/s/demo/exec', mode: 'self_hosted', token: 'tok' }).config.mode).toBe('self_hosted');
    expect(client.configure({ endpointUrl: 'https://hub.district.edu', mode: 'apps_script', token: 'tok' }).config.mode).toBe('apps_script');
    expect(client.configure({ endpointUrl: 'https://hub.district.edu', token: 'tok' }).config.mode).toBe('self_hosted');
    expect(client.configure({ endpointUrl: 'https://evil-script.google.com.attacker.test/exec', token: 'tok' }).config.mode).toBe('self_hosted');

    // Verify self_hosted mode issueStudentSyncToken (POST) & revokeStudentSyncTokens (DELETE) wire format
    const shCalls = [];
    const shClient = districtSync.createSyncClient({
      storage: makeMemoryStorage(),
      fetchFn: async (url, init = {}) => {
        shCalls.push({ url, method: init.method, headers: init.headers || {}, body: init.body });
        const reply = init.method === 'DELETE'
          ? { ok: true, studentCode: 'Fox10', revokedCount: 2 }
          : { ok: true, studentCode: 'Fox10', token: 'st_self_hosted_demo', expiresAt: '2027-01-01T00:00:00.000Z' };
        return { ok: true, status: 200, json: async () => reply };
      },
    });
    shClient.configure({ endpointUrl: 'https://hub.district.edu', token: 'tok-teach-1' });
    const shIss = await shClient.issueStudentSyncToken('Fox10', 14);
    expect(shIss.token).toBe('st_self_hosted_demo');
    const shRev = await shClient.revokeStudentSyncTokens('Fox10');
    expect(shRev.revokedCount).toBe(2);
    expect(shCalls[0].url).toBe('https://hub.district.edu/api/v1/student/Fox10/sync-token');
    expect(shCalls[0].method).toBe('POST');
    expect(shCalls[0].headers.Authorization).toBe('Bearer tok-teach-1');
    expect(JSON.parse(shCalls[0].body)).toEqual({ ttlDays: 14 });
    expect(shCalls[1].url).toBe('https://hub.district.edu/api/v1/student/Fox10/sync-token');
    expect(shCalls[1].method).toBe('DELETE');
    expect(shCalls[1].headers.Authorization).toBe('Bearer tok-teach-1');

    // Verify GAS Utilities.computeDigest (signed Java bytes) + Utilities.getUuid path in Code.gs
    const { sandbox, sheets } = createAppsScriptSandbox({
      ADMIN_TOKEN: 'tok-admin',
      PSEUDONYMOUS_ONLY: '1',
    });
    sandbox.Utilities = {
      DigestAlgorithm: { SHA_256: 'SHA_256' },
      Charset: { UTF_8: 'UTF_8' },
      getUuid: () => randomUUID(),
      computeDigest: (_alg, str) => Array.from(createHash('sha256').update(String(str), 'utf8').digest(), (b) => (b > 127 ? b - 256 : b)),
    };
    sandbox.doPost({
      parameter: {},
      postData: { contents: JSON.stringify({ route: 'roster_import', token: 'tok-admin', students: [{ code: 'Bear7', schoolId: 's1', classId: 'c1' }] }) },
    });
    const utilIssued = JSON.parse(sandbox.doPost({
      parameter: {},
      postData: { contents: JSON.stringify({ route: 'sync_token', token: 'tok-admin', studentCode: 'Bear7', ttlDays: 7 }) },
    }).getContent());
    expect(utilIssued.ok).toBe(true);
    expect(utilIssued.token).toMatch(/^st_[0-9a-f]{48}$/);
    const expectedUtilHash = createHash('sha256').update(utilIssued.token, 'utf8').digest('hex');
    expect(sheets.get('SyncTokens').getDataRange().getValues()[1][0]).toBe(expectedUtilHash);
    const utilBp = JSON.parse(sandbox.doGet({
      parameter: { route: 'backpack', token: utilIssued.token, code: 'Bear7' },
    }).getContent());
    expect(utilBp.ok).toBe(true);
    expect(utilBp.studentCode).toBe('Bear7');
  });

  it('tracks pendingOverrides end-to-end and marks applied_at once student syncs backpack or session', async () => {
    const teacherTokens = {
      'tok-teach-ov': { id: 't_ov', role: 'teacher', schoolId: 'sch_ov', classIds: ['cls_ov'] },
    };
    const { sandbox, sheets } = createAppsScriptSandbox({
      DISTRICT_NAME: 'Override Sync District',
      PSEUDONYMOUS_ONLY: '1',
      ADMIN_TOKEN: 'tok-admin',
      TEACHER_TOKENS_JSON: JSON.stringify(teacherTokens),
    });
    const callLog = [];
    const fetchFn = createGasFetchBridge(sandbox, GAS_URL, callLog);

    sandbox.doPost({
      parameter: {},
      postData: {
        contents: JSON.stringify({
          route: 'roster_import',
          token: 'tok-admin',
          schools: [{ id: 'sch_ov', name: 'Oak Elementary' }],
          classes: [{ id: 'cls_ov', schoolId: 'sch_ov', name: 'Room 10', teacherId: 't_ov' }],
          students: [{ code: 'Wren8', schoolId: 'sch_ov', classId: 'cls_ov', currentStep: 4, weeklyGoalMin: 45 }],
        }),
      },
    });

    const tClient = districtSync.createSyncClient({ storage: makeMemoryStorage(), fetchFn });
    tClient.configure({ endpointUrl: GAS_URL, token: 'tok-teach-ov' });
    const issued = await tClient.issueStudentSyncToken('Wren8', 7);

    const sClient = districtSync.createSyncClient({ storage: makeMemoryStorage(), fetchFn });
    sClient.configure({ endpointUrl: GAS_URL, token: issued.token });

    // Teacher queues 3 overrides (mark_retaught, set_step, set_weekly_goal)
    await tClient.applyOverride('Wren8', { action: 'mark_retaught', alertId: 'step4:digraph_sh_ch' });
    await tClient.applyOverride('Wren8', { action: 'set_step', step: 6 });
    await tClient.applyOverride('Wren8', { action: 'set_weekly_goal', weeklyGoalMin: 60 });

    const beforePull = await sClient.pullBackpack('Wren8');
    expect(beforePull.ok).toBe(true);
    expect(beforePull.pendingOverrides).toHaveLength(3);
    const ids = beforePull.pendingOverrides.map((ov) => ov.id);

    // Student acknowledges overrides via saveBackpack -> Code.gs marks applied_at in Overrides sheet
    const prof = engine.createProfile({ learnerCode: 'Wren8', startStep: 6 });
    prof.weeklyGoalMin = 60;
    const ackRes = await sClient.saveBackpack('Wren8', prof, ids);
    expect(ackRes.ok).toBe(true);
    expect(ackRes.overridesApplied).toBe(3);

    // Overrides sheet now has non-empty applied_at on all 3 rows, and pullBackpack returns []
    const ovRows = sheets.get('Overrides').getDataRange().getValues();
    expect(ovRows).toHaveLength(4); // header + 3 rows
    for (let r = 1; r <= 3; r += 1) {
      expect(String(ovRows[r][5]).trim().length).toBeGreaterThan(10);
    }
    const afterPull = await sClient.pullBackpack('Wren8');
    expect(afterPull.pendingOverrides).toEqual([]);

    // Another override queued later is also marked applied_at on next session+backpack sync
    await tClient.applyOverride('Wren8', { action: 'set_step', step: 7 });
    expect((await sClient.pullBackpack('Wren8')).pendingOverrides).toHaveLength(1);
    const prof7 = engine.createProfile({ learnerCode: 'Wren8', startStep: 7 });
    sClient.enqueueSession(engine.buildTakeHomeResult(prof7, { sessionId: 'sess-ov-ack-1' }), prof7);
    const fl = await sClient.flushQueue();
    expect(fl.ok).toBe(true);
    expect((await sClient.pullBackpack('Wren8')).pendingOverrides).toEqual([]);
  });

  it('surfaces actionable Google Apps Script HTML-vs-JSON diagnostics, rejects /dev URLs, and exposes capability flags on health', async () => {
    // 1. validateEndpoint rejects Apps Script /dev URLs with clear /exec guidance
    const devCheck = districtSync.validateEndpoint('https://script.google.com/macros/s/AKfycb_test/dev');
    expect(devCheck.ok).toBe(false);
    expect(devCheck.error).toMatch(/\/dev/i);
    expect(devCheck.error).toMatch(/\/exec/i);
    expect(districtSync.validateEndpoint('https://script.google.com/macros/s/AKfycb_test/exec').ok).toBe(true);

    // 2. HTML Google Sign-In response (200 OK) triggers actionable diagnostic in fetchJson, flushQueue, and exportRtiCsv
    const htmlPage = '<!DOCTYPE html><html><head><title>Sign in - Google Accounts</title></head><body><a href="https://accounts.google.com/ServiceLogin">Sign in</a></body></html>';
    const htmlFetch = async () => ({
      ok: true,
      status: 200,
      headers: { get: (k) => (String(k).toLowerCase() === 'content-type' ? 'text/html; charset=utf-8' : null) },
      async text() { return htmlPage; },
      async json() { return JSON.parse(htmlPage); },
    });
    const htmlClient = districtSync.createSyncClient({ storage: makeMemoryStorage(), fetchFn: htmlFetch });
    htmlClient.configure({ endpointUrl: GAS_URL, token: 'tok-teach-1' });

    await expect(htmlClient.getHealth()).rejects.toThrow(/HTML sign-in or error page instead of JSON.*\/exec.*Execute as: Me/i);
    await expect(htmlClient.exportRtiCsv()).rejects.toThrow(/HTML sign-in or error page instead of JSON/i);

    // flushQueue keeps the session queued (never silently drops it!) and reports actionable error
    htmlClient.enqueueSession({ sessionId: 'sess-html-1', learner: 'Fox10', items: [] });
    const flushRes = await htmlClient.flushQueue();
    expect(flushRes.ok).toBe(false);
    expect(flushRes.sent).toBe(0);
    expect(flushRes.remaining).toBe(1);
    expect(flushRes.error).toMatch(/HTML sign-in or error page instead of JSON/i);
    expect(htmlClient.readQueue()).toHaveLength(1);

    // Also handle mocks without .text() whose .json() throws SyntaxError: Unexpected token '<'
    const jsonOnlyHtmlClient = districtSync.createSyncClient({
      storage: makeMemoryStorage(),
      fetchFn: async () => ({
        ok: true,
        status: 200,
        async json() { throw new SyntaxError("Unexpected token '<', \"<!DOCTYPE \"... is not valid JSON"); },
      }),
    });
    jsonOnlyHtmlClient.configure({ endpointUrl: GAS_URL, token: 'tok-teach-1' });
    await expect(jsonOnlyHtmlClient.listClasses()).rejects.toThrow(/HTML sign-in or error page instead of JSON/i);

    // 3. Code.gs health exposes syncTokensEnabled & minimalScopeReady without leaking secrets on unauthenticated calls
    const { sandbox } = createAppsScriptSandbox({
      DISTRICT_NAME: 'Diag District',
      PSEUDONYMOUS_ONLY: '1',
      ADMIN_TOKEN: 'secret-admin-tok',
      TEACHER_TOKENS_JSON: JSON.stringify({ 'secret-teach-tok': { id: 't1', role: 'teacher', schoolId: 's1', classIds: ['c1'] } }),
    });
    const pubHealth = JSON.parse(sandbox.doGet({ parameter: { route: 'health' } }).getContent());
    expect(pubHealth.ok).toBe(true);
    expect(pubHealth.syncTokensEnabled).toBe(true);
    expect(pubHealth.minimalScopeReady).toBe(true);
    expect(pubHealth.authenticatedRole).toBeUndefined();
    expect(JSON.stringify(pubHealth)).not.toContain('secret-admin-tok');
    expect(JSON.stringify(pubHealth)).not.toContain('secret-teach-tok');

    const authHealth = JSON.parse(sandbox.doGet({ parameter: { route: 'health', token: 'secret-teach-tok' } }).getContent());
    expect(authHealth.authenticatedRole).toBe('teacher');
    const clsOut = JSON.parse(sandbox.doGet({ parameter: { route: 'classes', token: 'secret-teach-tok' } }).getContent());
    expect(clsOut.actorRole).toBe('teacher');
  });

  it('supports set_accommodations override (untimedMode + homeLanguage) with sanitization parity across Code.gs and DistrictHubStore', async () => {
    const teacherTokens = {
      'tok-teach-acc': { id: 't_acc', role: 'teacher', schoolId: 'sch_acc', classIds: ['cls_acc'] },
    };
    const { sandbox } = createAppsScriptSandbox({
      DISTRICT_NAME: 'Accommodations District',
      PSEUDONYMOUS_ONLY: '1',
      ADMIN_TOKEN: 'tok-admin',
      TEACHER_TOKENS_JSON: JSON.stringify(teacherTokens),
    });
    const fetchFn = createGasFetchBridge(sandbox, GAS_URL, []);

    sandbox.doPost({
      parameter: {},
      postData: {
        contents: JSON.stringify({
          route: 'roster_import',
          token: 'tok-admin',
          schools: [{ id: 'sch_acc', name: 'Harbor' }],
          classes: [{ id: 'cls_acc', schoolId: 'sch_acc', name: 'Rm 2', teacherId: 't_acc' }],
          students: [{ code: 'Finch5', schoolId: 'sch_acc', classId: 'cls_acc', currentStep: 4 }],
        }),
      },
    });

    const tClient = districtSync.createSyncClient({ storage: makeMemoryStorage(), fetchFn });
    tClient.configure({ endpointUrl: GAS_URL, token: 'tok-teach-acc' });
    const issued = await tClient.issueStudentSyncToken('Finch5', 7);
    const sClient = districtSync.createSyncClient({ storage: makeMemoryStorage(), fetchFn });
    sClient.configure({ endpointUrl: GAS_URL, token: issued.token });

    // Valid set_accommodations on Code.gs
    const gasRes = await tClient.applyOverride('Finch5', { action: 'set_accommodations', untimedMode: true, homeLanguage: 'ES' });
    expect(gasRes.ok).toBe(true);
    expect(gasRes.action).toBe('set_accommodations');
    expect(gasRes.accommodations).toEqual({ untimedMode: true, homeLanguage: 'es' });

    // Invalid language sanitized to '' on Code.gs
    const gasBadLang = await tClient.applyOverride('Finch5', { action: 'set_accommodations', untimedMode: false, homeLanguage: '<script>' });
    expect(gasBadLang.accommodations).toEqual({ untimedMode: false, homeLanguage: '' });

    // Student QR token cannot apply set_accommodations
    await expect(sClient.applyOverride('Finch5', { action: 'set_accommodations', untimedMode: true, homeLanguage: 'es' })).rejects.toThrow(/Educator role required/i);

    const pulled = await sClient.pullBackpack('Finch5');
    expect(pulled.pendingOverrides).toHaveLength(2);
    expect(pulled.pendingOverrides[0].action).toBe('set_accommodations');
    expect(pulled.pendingOverrides[0].payload).toEqual({ action: 'set_accommodations', untimedMode: true, homeLanguage: 'es' });

    // Code.gs student_detail returns recentOverrides transitioning pending -> applied after saveBackpack
    const gasDetBefore = await tClient.getStudentDetail('Finch5');
    expect(gasDetBefore.detail.recentOverrides).toHaveLength(2);
    expect(gasDetBefore.detail.recentOverrides[0].status).toBe('pending');
    expect(gasDetBefore.detail.recentOverrides[0].appliedAt).toBe('');
    expect(JSON.stringify(gasDetBefore.detail.recentOverrides)).not.toContain(issued.token);

    await sClient.saveBackpack('Finch5', engine.createProfile({ learnerCode: 'Finch5', startStep: 4 }), pulled.pendingOverrides.map((o) => o.id));
    const gasDetAfter = await tClient.getStudentDetail('Finch5');
    expect(gasDetAfter.detail.recentOverrides).toHaveLength(2);
    expect(gasDetAfter.detail.recentOverrides.every((o) => o.status === 'applied' && o.appliedAt.length > 10)).toBe(true);

    // Parity check on self-hosted SQLite DistrictHubStore
    const store = new DistrictHubStore(':memory:', { pseudonymousOnly: true });
    try {
      store.importRoster({
        schools: [{ id: 'sch_acc', name: 'Harbor' }],
        classes: [{ id: 'cls_acc', schoolId: 'sch_acc', name: 'Rm 2', teacherId: 't_acc' }],
        students: [{ code: 'Finch5', schoolId: 'sch_acc', classId: 'cls_acc', currentStep: 4 }],
      });
      const sqlRes = store.applyOverride('Finch5', { action: 'set_accommodations', untimedMode: true, homeLanguage: 'es' }, { id: 't_acc', role: 'teacher' });
      expect(sqlRes.ok).toBe(true);
      expect(sqlRes.accommodations).toEqual({ untimedMode: true, homeLanguage: 'es' });
      const sqlBad = store.applyOverride('Finch5', { action: 'set_accommodations', untimedMode: false, homeLanguage: 'zz_invalid' }, { id: 't_acc', role: 'teacher' });
      expect(sqlBad.accommodations).toEqual({ untimedMode: false, homeLanguage: '' });
      const bp = store.getBackpack('Finch5');
      expect(bp.pendingOverrides).toHaveLength(2);
      expect(bp.pendingOverrides[0].payload).toEqual({ action: 'set_accommodations', untimedMode: true, homeLanguage: 'es' });

      const sqlDetBefore = store.getStudentDetail('Finch5');
      expect(sqlDetBefore.recentOverrides).toHaveLength(2);
      expect(sqlDetBefore.recentOverrides[0].status).toBe('pending');
      store.saveBackpack('Finch5', engine.createProfile({ learnerCode: 'Finch5', startStep: 4 }), { id: 'Finch5', role: 'student' });
      const sqlDetAfter = store.getStudentDetail('Finch5');
      expect(sqlDetAfter.recentOverrides.every((o) => o.status === 'applied' && o.appliedAt.length > 10)).toBe(true);
    } finally {
      store.close();
    }
  });
});
