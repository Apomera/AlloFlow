import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const read = (f) => readFileSync(f, 'utf8');

const { createDistrictHubServer } = require('../district-hub/server.cjs');
const { DistrictHubStore } = require('../district-hub/store.cjs');
const districtSync = require('../packets_district_sync.js');
const bank = require('../packets_pathway_bank.js');
const engine = require('../packets_pathway_engine.js');

const UNSAFE_SINK_RE = new RegExp(
  '\\b(' + [
    ['inner', 'HTML'].join(''),
    ['outer', 'HTML'].join(''),
    ['insertAdjacent', 'HTML'].join(''),
    ['document', 'write'].join('\\.'),
    'eval\\s*\\(',
    'new\\s+Function',
  ].join('|') + ')'
);
const BRITISH = /practis|standardis|licence|colour|\bmarking\b|\bmarked\b|\btick(?:ed|s)?\b|USB stick|\bwhilst\b|\bmaths\b|favour|behaviour|\bcentre\b/i;
const PROMISES = /\b(?:safe|safely|safety|safer|unsafe|secure|securely|security|insecure|guarantee[ds]?|certifi(?:ed|cation)|compliant|compliance|tamper-?proof|trusted|bulletproof)\b/i;

function makeMemoryStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => { map.set(k, String(v)); },
    removeItem: (k) => { map.delete(k); },
  };
}

describe('AlloFlow District Progress Hub (Self-Hosted Server + RBAC + Sync Client + Console)', () => {
  let server;
  let store;
  let baseUrl;

  const TOKENS = {
    'tok-admin': { id: 'admin_1', role: 'district_admin' },
    'tok-prin-east': { id: 'prin_east', role: 'principal', schoolId: 'sch_east' },
    'tok-teach-104': { id: 't_morales', role: 'teacher', schoolId: 'sch_east', classIds: ['cls_rm104'] },
    'tok-stud-fox': { id: 'RiverFox4', role: 'student', schoolId: 'sch_east', classIds: ['cls_rm104'], studentCode: 'RiverFox4' },
  };

  beforeAll(async () => {
    const built = createDistrictHubServer({
      dbPath: ':memory:',
      districtName: 'Portland Demo District',
      pseudonymousOnly: true,
      allowedOrigins: ['https://reading.district.test'],
      tokens: TOKENS,
    });
    server = built.server;
    store = built.store;
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const addr = server.address();
    baseUrl = `http://127.0.0.1:${addr.port}`;
  });

  afterAll(async () => {
    if (server) await new Promise((resolve) => server.close(resolve));
    if (store) store.close();
  });

  it('enforces origin allowlist, RBAC scoping, pseudonymous roster import, idempotent sync, skill-grouped 5-min DI alerts, overrides, and hard delete', async () => {
    // 1. Health endpoint works without student data; untrusted origin is rejected with 403
    const hOk = await fetch(baseUrl + '/api/v1/health');
    expect(hOk.status).toBe(200);
    const hData = await hOk.json();
    expect(hData.districtName).toBe('Portland Demo District');
    expect(hData.pseudonymousOnly).toBe(true);

    const badOrigin = await fetch(baseUrl + '/api/v1/health', { headers: { Origin: 'https://evil.example' } });
    expect(badOrigin.status).toBe(403);

    // Unauthenticated call rejected with 401
    const unauth = await fetch(baseUrl + '/api/v1/dashboard/district');
    expect(unauth.status).toBe(401);

    // 2. Import roster as district_admin (pseudonymousOnly strips displayAlias to code)
    const rosterResp = await fetch(baseUrl + '/api/v1/roster/import', {
      method: 'POST',
      headers: { Authorization: 'Bearer tok-admin', 'Content-Type': 'application/json' },
      body: JSON.stringify({
        schools: [
          { id: 'sch_east', name: 'Eastside Elementary' },
          { id: 'sch_west', name: 'Westside Middle' },
        ],
        classes: [
          { id: 'cls_rm104', schoolId: 'sch_east', name: 'Room 104', teacherId: 't_morales', gradeBand: 'K-5' },
          { id: 'cls_west1', schoolId: 'sch_west', name: 'West Lab', teacherId: 't_other', gradeBand: '6-8' },
        ],
        students: [
          { code: 'RiverFox4', schoolId: 'sch_east', classId: 'cls_rm104', displayAlias: 'Real Name Should Strip', weeklyGoalMin: 45, currentStep: 4 },
          { code: 'CedarOwl2', schoolId: 'sch_east', classId: 'cls_rm104', displayAlias: 'Another Name', weeklyGoalMin: 45, currentStep: 4 },
          { code: 'WestStar1', schoolId: 'sch_west', classId: 'cls_west1', weeklyGoalMin: 45, currentStep: 9 },
        ],
      }),
    });
    expect(rosterResp.status).toBe(200);

    // 3. Offline-first sync client stays dormant until configured and rejects insecure remote http://
    const client = districtSync.createSyncClient({ storage: makeMemoryStorage(), fetchFn: fetch });
    expect(client.isConfigured()).toBe(false);
    expect(districtSync.validateEndpoint('http://remote.example.com').ok).toBe(false);
    expect(client.configure({ endpointUrl: baseUrl, token: 'tok-teach-104', schoolId: 'sch_east', classId: 'cls_rm104' }).ok).toBe(true);

    // Generate two realistic Guided Pathway sessions where BOTH students hit anti-frustration needs_teacher on Step 4
    const makeFlaggedSession = (code, sid) => {
      const p = engine.createProfile({ learnerCode: code, startStep: 4, homeLanguage: 'es' });
      for (let t = 0; t < 10; t += 1) engine.recordActiveSeconds(p, 282); // 10 active intervals = 47 min -> meets 45 min goal
      const item = bank.getItemsForStep(4)[0];
      const br = engine.createBranchState(item, 1);
      engine.submitBranchChoice(br, item, (item.answer + 1) % 4);
      engine.submitBranchChoice(br, item, (item.guidedAnswer + 1) % 2);
      engine.recordOutcome(p, item, engine.submitBranchChoice(br, item, (item.microLesson.checkAnswer + 1) % 2));
      return { session: engine.buildTakeHomeResult(p, { sessionId: sid }), backpack: p };
    };

    const s1 = makeFlaggedSession('RiverFox4', 'sess-fox-001');
    const s2 = makeFlaggedSession('CedarOwl2', 'sess-owl-001');
    client.enqueueSession(s1.session, s1.backpack);
    client.enqueueSession(s2.session, s2.backpack);
    expect(client.readQueue()).toHaveLength(2);

    const flush1 = await client.flushQueue();
    expect(flush1.ok).toBe(true);
    expect(flush1.sent).toBe(2);
    expect(flush1.remaining).toBe(0);

    // Idempotency: re-sending exact same sessionId deduplicates cleanly
    const dupResp = await fetch(baseUrl + '/api/v1/sessions', {
      method: 'POST',
      headers: { Authorization: 'Bearer tok-stud-fox', 'Content-Type': 'application/json' },
      body: JSON.stringify({ session: s1.session }),
    });
    const dupJson = await dupResp.json();
    expect(dupJson.deduplicated).toBe(true);

    // 4. Verify RBAC boundaries:
    // - Student cannot access class dashboard
    expect((await fetch(baseUrl + '/api/v1/dashboard/class/cls_rm104', { headers: { Authorization: 'Bearer tok-stud-fox' } })).status).toBe(403);
    // - Teacher can access own class cls_rm104, NOT cls_west1, NOT district rollup
    const clsDashResp = await fetch(baseUrl + '/api/v1/dashboard/class/cls_rm104', { headers: { Authorization: 'Bearer tok-teach-104' } });
    expect(clsDashResp.status).toBe(200);
    expect((await fetch(baseUrl + '/api/v1/dashboard/class/cls_west1', { headers: { Authorization: 'Bearer tok-teach-104' } })).status).toBe(403);
    expect((await fetch(baseUrl + '/api/v1/dashboard/district', { headers: { Authorization: 'Bearer tok-teach-104' } })).status).toBe(403);
    // - Principal can access sch_east, NOT sch_west
    expect((await fetch(baseUrl + '/api/v1/dashboard/school/sch_east', { headers: { Authorization: 'Bearer tok-prin-east' } })).status).toBe(200);
    expect((await fetch(baseUrl + '/api/v1/dashboard/school/sch_west', { headers: { Authorization: 'Bearer tok-prin-east' } })).status).toBe(403);

    // 5. Verify Classroom Dashboard: pseudonymous names, usage met, AND skill-grouped 5-min DI cluster!
    const clsDash = (await clsDashResp.json()).dashboard;
    expect(clsDash.studentCount).toBe(2);
    expect(clsDash.students[0].displayAlias).toBe(clsDash.students[0].code); // real name stripped!
    expect(clsDash.usageSummary.metPct).toBe(100);
    expect(clsDash.skillGroups).toHaveLength(1);
    expect(clsDash.skillGroups[0].students).toHaveLength(2);
    expect(clsDash.skillGroups[0].diStudioHref).toContain('packets-chain-teach.html');
    expect(clsDash.skillGroups[0].weekPlannerHref).toContain('packets-week-planner.html');
    expect(clsDash.skillGroups[0].oralCheckHref).toBe('packets-literacy-cbm.html');
    expect(clsDash.skillGroups[0].l1Notes.length).toBeGreaterThanOrEqual(1);
    expect(clsDash.skillGroups[0].l1Notes[0]).toContain('Spanish');

    // 6. Teacher override: mark retaught & advance step -> updates dashboard + queues pending override for student backpack
    const ovResp = await fetch(baseUrl + '/api/v1/student/RiverFox4/override', {
      method: 'POST',
      headers: { Authorization: 'Bearer tok-teach-104', 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'mark_retaught', alertId: clsDash.skillGroups[0].id }),
    });
    expect(ovResp.status).toBe(200);
    const bpResp = await fetch(baseUrl + '/api/v1/student/RiverFox4/backpack', {
      headers: { Authorization: 'Bearer tok-stud-fox' },
    });
    const bpJson = await bpResp.json();
    expect(bpJson.backpack.learnerCode).toBe('RiverFox4');
    expect(bpJson.pendingOverrides).toHaveLength(1);

    // 7. District admin rollup, audit log, and permanent retention deletion
    const distResp = await fetch(baseUrl + '/api/v1/dashboard/district', { headers: { Authorization: 'Bearer tok-admin' } });
    expect(distResp.status).toBe(200);
    const dist = (await distResp.json()).dashboard;
    expect(dist.schoolCount).toBe(2);
    expect(dist.studentCount).toBe(3);

    const delResp = await fetch(baseUrl + '/api/v1/student/RiverFox4', {
      method: 'DELETE',
      headers: { Authorization: 'Bearer tok-admin' },
    });
    expect((await delResp.json()).deleted).toBe(true);

    const auditResp = await fetch(baseUrl + '/api/v1/audit?limit=10', { headers: { Authorization: 'Bearer tok-admin' } });
    const audit = await auditResp.json();
    expect(audit.entries.some((e) => e.action === 'student_hard_delete')).toBe(true);

    // 8. Wave 7: OneRoster 1.1 CSV Importer (pseudonymous derivation + binder lookup CSV) + Student Detail + Growth + RTI CSV export
    const orResp = await fetch(baseUrl + '/api/v1/roster/oneroster-csv', {
      method: 'POST',
      headers: { Authorization: 'Bearer tok-admin', 'Content-Type': 'application/json' },
      body: JSON.stringify({
        orgsCsv: 'sourcedId,name,type\nsch_or1,Casco Bay Elementary,school\n',
        classesCsv: 'sourcedId,title,grades,schoolSourcedId\ncls_or1,Room 302 Reading,03,sch_or1\n',
        usersCsv: 'sourcedId,role,givenName,familyName,username\nstu_101,student,Sofia,Alvarez,salvarez\nstu_102,student,Amina,Farah,afarah\ntch_1,teacher,Elena,Morales,emorales\n',
        enrollmentsCsv: 'sourcedId,classSourcedId,schoolSourcedId,userSourcedId,role\ne1,cls_or1,sch_or1,tch_1,teacher\ne2,cls_or1,sch_or1,stu_101,student\ne3,cls_or1,sch_or1,stu_102,student\n',
      }),
    });
    expect(orResp.status).toBe(200);
    const orData = await orResp.json();
    expect(orData.imported.students).toBe(2);
    expect(orData.binderLookupCsv).toContain('Sofia,Alvarez');
    expect(orData.binderLookupCsv).toContain('Amina,Farah');
    // Verify real PII names are NOT stored in SQLite (pseudonymousOnly!)
    const orClassDash = await (await fetch(baseUrl + '/api/v1/dashboard/class/cls_or1', { headers: { Authorization: 'Bearer tok-admin' } })).json();
    expect(JSON.stringify(orClassDash)).not.toContain('Sofia');
    expect(JSON.stringify(orClassDash)).not.toContain('Alvarez');
    const derivedCode = orClassDash.dashboard.students[0].code;

    // Student Deep-Dive Detail (4-week series)
    const detResp = await fetch(baseUrl + '/api/v1/student/' + encodeURIComponent(derivedCode) + '/detail', {
      headers: { Authorization: 'Bearer tok-admin' },
    });
    expect(detResp.status).toBe(200);
    const detJson = await detResp.json();
    expect(detJson.detail.weeklySeries).toHaveLength(4);

    // Growth Dashboard & RTI CSV Export
    const grResp = await fetch(baseUrl + '/api/v1/dashboard/growth', { headers: { Authorization: 'Bearer tok-admin' } });
    expect(grResp.status).toBe(200);
    const grJson = await grResp.json();
    expect(['Fall', 'Winter', 'Spring']).toContain(grJson.growth.benchmarkWindow);
    expect(grJson.growth.studentCount).toBeGreaterThanOrEqual(3);

    const rtiResp = await fetch(baseUrl + '/api/v1/export/rti', { headers: { Authorization: 'Bearer tok-admin' } });
    expect(rtiResp.status).toBe(200);
    const rtiCsv = await rtiResp.text();
    expect(rtiCsv).toContain('learner_code,school_id,class_id,benchmark_window');
    expect(rtiCsv).toContain(derivedCode);
  });

  it('ships hygiene-verified packets-district-console.html, Docker files, and Tier A Google Apps Script Hub', () => {
    for (const f of [
      'district-hub/Dockerfile',
      'district-hub/docker-compose.yml',
      'district-hub/README.md',
      'apps_script/district_progress_hub/Code.gs',
      'apps_script/district_progress_hub/README.md',
      'packets_district_sync.js',
      'packets-district-console.html',
      'packets-district-console.css',
      'packets-district-console.js',
    ]) {
      expect(existsSync(f), f).toBe(true);
    }

    const htmlSrc = read('packets-district-console.html');
    const jsSync = read('packets_district_sync.js');
    const jsConsole = read('packets-district-console.js');
    expect(htmlSrc.split('AlloFlow Packets').length - 1).toBe(1);
    expect(jsSync).not.toMatch(UNSAFE_SINK_RE);
    expect(jsConsole).not.toMatch(UNSAFE_SINK_RE);
    expect(jsSync).not.toContain('AlloFlow Packets');
    expect(jsConsole).not.toContain('AlloFlow Packets');

    const dom = new JSDOM(htmlSrc, {
      runScripts: 'outside-only',
      url: 'https://packets.test/packets-district-console.html',
    });
    const doc = dom.window.document;
    expect(doc.getElementById('file-count')?.textContent.trim()).toBe('twelve');
    const mainText = doc.querySelector('main')?.textContent || '';
    expect(mainText).not.toMatch(BRITISH);
    expect(mainText).not.toMatch(PROMISES);

    for (const s of ['packets-page.js', 'packets_results_reader.js', 'packets_qr_crypto.js', 'packets_district_sync.js', 'packets-district-console.js']) {
      dom.window.eval(read(s));
    }
    doc.dispatchEvent(new dom.window.Event('DOMContentLoaded'));

    // Click Load Sample School Demo -> renders Classroom Pulse, KPIs, Skill-Grouped DI Card, School & District rollups, and QR Code Cards
    doc.getElementById('dc-load-demo').click();
    expect(doc.getElementById('dc-dashboard').hidden).toBe(false);
    expect(doc.getElementById('dc-pulse-bar').hidden).toBe(false);
    expect(doc.querySelectorAll('#dc-skill-groups [data-skill-group]').length).toBeGreaterThanOrEqual(1);
    expect(doc.querySelectorAll('#dc-student-tbody tr').length).toBe(5);
    expect(doc.querySelectorAll('#dc-district-tbody tr').length).toBe(2);

    doc.getElementById('dc-print-badges').click();
    expect(doc.getElementById('dc-badges-sheet').hidden).toBe(false);
    expect(doc.querySelectorAll('.dc-code-card').length).toBe(5);
    // Real scannable QR SVG rendered onto every single student card!
    expect(doc.querySelectorAll('.dc-code-card svg.dc-qr-svg path').length).toBe(5);

    // V2 UI: 16-Step K-12 SVG bar chart, Growth & RTI tab, MTSS Data-Team Packet, Student Deep-Dive Drawer with cert/family links
    expect(doc.querySelectorAll('#dc-step-chart svg rect').length).toBe(16);
    doc.getElementById('dc-tab-growth').click();
    expect(doc.getElementById('dc-panel-growth').hidden).toBe(false);
    expect(doc.querySelectorAll('#dc-growth-summary .dc-kpi').length).toBe(4);
    doc.getElementById('dc-print-mtss').click();
    expect(doc.getElementById('dc-badges-sheet').getAttribute('data-mtss-packet')).toBe('1');
    doc.getElementById('dc-tab-class').click();
    doc.querySelector('[data-inspect-student="RiverFox4"]').click();
    expect(doc.getElementById('dc-student-drawer').hidden).toBe(false);
    expect(doc.getElementById('dc-student-drawer').innerHTML || doc.getElementById('dc-student-drawer').textContent).toContain('Print Milestone Certificate');
    expect(doc.querySelectorAll('#dc-student-drawer svg rect').length).toBe(4);
    doc.querySelector('[data-clear-group]').click();
    expect(doc.querySelectorAll('#dc-skill-groups [data-skill-group]').length).toBe(0);
    dom.window.close();
  });

  it('V2 Hub API: ingests Oral Reading WCPM & Step 12 PowerUp sessions and serves RBAC-checked /api/v1/dashboard/pulse/:classId', async () => {
    const tmpDir = mkdtempSync(join(tmpdir(), 'alloflow-hub-pulse-'));
    const store = new DistrictHubStore(join(tmpDir, 'hub.sqlite'), { districtName: 'Portland Pulse District' });
    const tokens = {
      'tok-teacher': { id: 'teacher_1', role: 'teacher', schoolId: 'sch_north', classIds: ['cls_rm104'] },
      'tok-student': { id: 'RiverFox4', role: 'student', schoolId: 'sch_north', classIds: ['cls_rm104'] },
    };
    const { server } = createDistrictHubServer({ store, tokens, allowedOrigins: ['*'] });
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const baseUrl = 'http://127.0.0.1:' + server.address().port;

    try {
      store.importRoster({
        schools: [{ id: 'sch_north', name: 'North Middle' }],
        classes: [{ id: 'cls_rm104', schoolId: 'sch_north', name: 'Room 104', teacherId: 'teacher_1', gradeBand: '6-8' }],
        students: [{ code: 'RiverFox4', displayAlias: 'RiverFox4', schoolId: 'sch_north', classId: 'cls_rm104', currentStep: 10, weeklyGoalMin: 45 }],
      }, { id: 'admin', role: 'district_admin' });

      // Ingest PowerUp Step 12 session + embedded Oral Reading WCPM check!
      const prof = engine.createProfile({ learnerCode: 'RiverFox4', startStep: 12 });
      engine.recordOralReadingCheck(prof, { step: 12, passageTitle: 'Lobster Trap Conservation', wordsRead: 118, errors: 2, seconds: 60 });
      store.upsertSession(engine.buildTakeHomeResult(prof), { schoolId: 'sch_north', classId: 'cls_rm104' });

      const dash = store.getClassDashboard('cls_rm104');
      expect(dash.students[0].currentStep).toBe(12);
      expect(dash.students[0].stepsGained).toBe(2);
      expect(dash.students[0].latestWcpm).toBe(116);
      expect(dash.students[0].latestOralAccuracy).toBe(98);

      // RBAC check on GET /api/v1/dashboard/pulse/cls_rm104
      const stuResp = await fetch(baseUrl + '/api/v1/dashboard/pulse/cls_rm104', { headers: { Authorization: 'Bearer tok-student' } });
      expect(stuResp.status).toBe(403);
      const tResp = await fetch(baseUrl + '/api/v1/dashboard/pulse/cls_rm104', { headers: { Authorization: 'Bearer tok-teacher' } });
      expect(tResp.status).toBe(200);
      const tJson = await tResp.json();
      expect(tJson.pulse.activeNowCount).toBe(1);
      expect(tJson.pulse.certificatesReadyCount).toBe(1);
      expect(tJson.pulse.oralChecksCount).toBe(1);
      expect(tJson.pulse.oralChecks[0].wcpm).toBe(116);

      // Wave 10 MTSS Data-Team Packet endpoint (RBAC-checked!)
      const stuMtss = await fetch(baseUrl + '/api/v1/report/mtss-packet', { headers: { Authorization: 'Bearer tok-student' } });
      expect(stuMtss.status).toBe(403);
      const tMtss = await fetch(baseUrl + '/api/v1/report/mtss-packet?schoolId=sch_north', { headers: { Authorization: 'Bearer tok-teacher' } });
      expect(tMtss.status).toBe(200);
      const mJson = await tMtss.json();
      expect(mJson.packet.kind).toBe('alloflow-mtss-data-packet/1');
      expect(mJson.packet.schoolName).toBe('North Middle');
      expect(mJson.packet.powerUpCount).toBe(1);
      expect(mJson.packet.oralFluencySummary.avgWcpm).toBe(116);
    } finally {
      await new Promise((resolve) => server.close(resolve));
      store.close();
      rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
