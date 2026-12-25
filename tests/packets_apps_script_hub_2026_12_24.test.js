import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';

const require = createRequire(import.meta.url);
const districtSync = require('../packets_district_sync.js');
const engine = require('../packets_pathway_engine.js');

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
    expect(sg.diStudioHref).toContain('packets-grammar-teach.html#words=although');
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
});
