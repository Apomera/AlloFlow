// @vitest-environment jsdom
import { describe, expect, it, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import zlib from 'node:zlib';
import { JSDOM } from 'jsdom';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const read = (f) => readFileSync(path.join(ROOT, f), 'utf8');

const openWindows = [];
afterEach(() => {
  while (openWindows.length) {
    try { openWindows.pop().close(); } catch (_) {}
  }
});

function listZipEntries(bytes) {
  const buf = Buffer.from(bytes);
  const out = {};
  let off = 0;
  while (off + 30 <= buf.length) {
    if (buf.readUInt32LE(off) !== 0x04034b50) break;
    const method = buf.readUInt16LE(off + 8);
    const compSize = buf.readUInt32LE(off + 18);
    const nameLen = buf.readUInt16LE(off + 26);
    const extraLen = buf.readUInt16LE(off + 28);
    const name = buf.slice(off + 30, off + 30 + nameLen).toString('utf8');
    const dataStart = off + 30 + nameLen + extraLen;
    const raw = buf.slice(dataStart, dataStart + compSize);
    out[name] = method === 8 ? zlib.inflateRawSync(raw) : raw;
    off = dataStart + compSize;
  }
  return out;
}

function mountConsole() {
  const html = read('packets-district-console.html');
  const scripts = [...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/gi)].map((m) => m[1]);
  const dom = new JSDOM(html, {
    url: 'https://packets.test/packets-district-console.html',
    runScripts: 'outside-only',
    pretendToBeVisual: true,
  });
  const w = dom.window;
  const d = w.document;
  openWindows.push(w);
  const blobs = [];
  w.TextEncoder = TextEncoder;
  w.TextDecoder = TextDecoder;
  w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
  w.scrollTo = () => {};
  w.HTMLElement.prototype.scrollIntoView = () => {};
  w.URL.createObjectURL = (blob) => {
    blobs.push(blob);
    return `blob:mock-${blobs.length}`;
  };
  w.URL.revokeObjectURL = () => {};
  w.HTMLAnchorElement.prototype.click = function () {};
  for (const s of scripts) {
    if (/^https?:/i.test(s)) continue;
    w.eval(read(s));
  }
  d.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
  return { w, d, blobs };
}

describe('District Console 7-Language RTL Caregiver Notes & Conference Pack ZIP', () => {
  it('offers all 7 home languages, emits RTL Arabic HTML, and bundles an offline Conference Pack ZIP', async () => {
    const { d, blobs } = mountConsole();
    const sel = d.getElementById('dc-note-lang');
    expect(sel).toBeTruthy();
    const codes = [...sel.options].map((o) => o.value);
    for (const coreLang of ['en', 'es', 'fr', 'zh', 'ar', 'vi', 'pt']) {
      expect(codes).toContain(coreLang);
    }
    expect(codes.length).toBeGreaterThanOrEqual(7);

    d.getElementById('dc-load-demo').click();
    sel.value = 'ar';

    d.getElementById('dc-export-class-notes').click();
    expect(blobs.length).toBe(1);
    const arHtml = await blobs[0].text();
    expect(arHtml).toContain('<html lang="ar" dir="rtl">');
    expect(arHtml).toContain("connect-src 'none'");
    expect(arHtml).toContain('مذكرة تقدم القراءة');

    d.getElementById('dc-export-conference-zip').click();
    expect(blobs.length).toBe(2);
    const zipBytes = new Uint8Array(await blobs[1].arrayBuffer());
    const entries = listZipEntries(zipBytes);
    const names = Object.keys(entries);

    expect(names).toContain('00_Filtered_Roster_Summary.csv');
    expect(names).toContain('01_5Min_Small_Group_Reteach.html');
    expect(names).toContain('03_Milestone_Certificates_ar.html');
    expect(names).toContain('README-conference-pack.txt');

    const certZipHtml = entries['03_Milestone_Certificates_ar.html'].toString('utf8');
    expect(certZipHtml).toContain('dir="rtl"');
    expect(certZipHtml).toContain("connect-src 'none'");
    expect(certZipHtml).not.toContain('<script');
    expect(certZipHtml).toContain('MapleFinch3');
    expect(certZipHtml).toContain('LoonSong2');

    const noteFiles = names.filter((n) => n.endsWith('_caregiver_note_ar.html'));
    expect(noteFiles.length).toBe(5);
    const iepFiles = names.filter((n) => n.startsWith('iep_briefs/') && n.endsWith('_iep_mtss_brief.html'));
    expect(iepFiles.length).toBe(5);
    const oneIep = entries[iepFiles[0]].toString('utf8');
    expect(oneIep).toContain("script-src 'none'");
    expect(oneIep).toContain("connect-src 'none'");
    expect(oneIep).not.toMatch(/<script\b/i);
    const oneNote = entries[noteFiles[0]].toString('utf8');
    expect(oneNote).toContain('<html lang="ar" dir="rtl">');
    expect(oneNote).toContain("connect-src 'none'");

    expect(d.querySelectorAll('#dc-student-tbody tr').length).toBe(5);

    const inspectBtn = d.querySelector('button[data-inspect-student="RiverFox4"]');
    expect(inspectBtn).toBeTruthy();
    inspectBtn.click();
    sel.value = 'fr';
    const detailBtn = d.getElementById('dc-detail-family-note');
    expect(detailBtn).toBeTruthy();
    detailBtn.click();
    expect(blobs.length).toBe(3);
    const frNote = await blobs[2].text();
    expect(frNote).toContain('<html lang="fr" dir="ltr">');
    expect(frNote).toContain('Tendance sur 6 semaines');
    expect(frNote).not.toContain('Building a 6-week trend');

    // Classroom Pulse Bar Print Ready Certificates (.html) in Arabic RTL + Deep-Dive individual certificate in French
    sel.value = 'ar';
    const readyCertBtn = d.getElementById('dc-print-ready-certs');
    expect(readyCertBtn).toBeTruthy();
    readyCertBtn.click();
    expect(blobs.length).toBe(4);
    const arCertHtml = await blobs[3].text();
    expect(arCertHtml).toContain('<html lang="ar" dir="rtl">');
    expect(arCertHtml).toContain("connect-src 'none'");
    expect(arCertHtml).toContain('size:landscape');
    expect(arCertHtml).toContain('شهادة إنجاز في القراءة');
    expect((arCertHtml.match(/class="cert-card"/g) || []).length).toBe(2);
    expect(arCertHtml).not.toContain('<script');

    sel.value = 'fr';
    const detailCertBtn = d.getElementById('dc-detail-certificate');
    expect(detailCertBtn).toBeTruthy();
    detailCertBtn.click();
    expect(blobs.length).toBe(5);
    const frCertHtml = await blobs[4].text();
    expect(frCertHtml).toContain('<html lang="fr" dir="ltr">');
    expect(frCertHtml).toContain("connect-src 'none'");
    expect(frCertHtml).toContain('CERTIFICAT DE RÉUSSITE EN LECTURE');
    expect(frCertHtml).toContain('RiverFox4');
    expect(frCertHtml).not.toContain('<script');
  });

  it('generates zero-script 7-language landscape milestone certificates (Core 1-10 and PowerUp 11-16)', () => {
    const { w } = mountConsole();
    const fn = w.AlloDistrictConsole.buildMilestoneCertificatesDocument;
    expect(typeof fn).toBe('function');

    const langs = ['en', 'es', 'fr', 'zh', 'ar', 'vi', 'pt'];
    for (const lang of langs) {
      const html = fn([
        { code: 'PineFox4', displayAlias: 'PineFox4', currentStep: 4, stepsGained: 1 },
        { code: 'SkyHawk14', displayAlias: 'SkyHawk14', currentStep: 14, stepsGained: 2 },
      ], { lang, className: 'Room 204', date: '2026-12-24' });
      expect(html).toContain(`<html lang="${lang}" dir="${lang === 'ar' ? 'rtl' : 'ltr'}">`);
      expect(html).toContain("connect-src 'none'");
      expect(html).not.toContain('<script');
      expect(html).toContain('PineFox4');
      expect(html).toContain('SkyHawk14');
      expect(html).toContain('cert-badge is-core');
      expect(html).toContain('cert-badge is-powerup');
    }
  });

  it('preserves PowerUp Steps 11-16, Oral WCPM, L1 notes, and V2 DI links in buildLocalBoardFromSessions', () => {
    const { w } = mountConsole();
    const board = w.AlloDistrictConsole.buildLocalBoardFromSessions([
      {
        learner: 'SkyHawk14',
        title: 'Guided Reading Pathway — Step 14 (Argument Evidence)',
        activeMs: 2800000,
        items: [
          {
            activity: 'pathway_needs_teacher',
            target: 'step_14:claim_evidence',
            word: 'evidence',
            correct: false,
            attempts: 2,
            l1_transfer: 'Spanish cognate bridge: evidencia / claim support.',
          },
          {
            activity: 'pathway_oral_wcpm',
            word: 'Lobster Trap Conservation',
            target: 'step_14:oral_wcpm',
            correct: true,
            attempts: 1,
            oral_rule: 'oral-reading/2',
            oral_use: 'first',
            oral_confirmed: true,
            oral_timing: 'timer',
            oral_seconds: 60,
            untimed: false,
            words_read: 127,
            passage_words: 140,
            oral_errors: 3,
            self_corrections: 1,
            recordedAt: '2026-12-24T14:20:00.000Z',
            wcpm: 124,
            accuracy_pct: 98,
          },
        ],
      },
    ]);
    const clsDash = board.classDashboards.local_drop;
    const st = clsDash.students[0];
    expect(st.currentStep).toBe(14);
    expect(st.latestWcpm).toBe(124);
    expect(st.latestOralAccuracy).toBe(98);
    expect(st.needsTeacherAlerts[0].step).toBe(14);
    expect(board.schoolBoard.stepDistribution[14]).toBe(1);
    expect(clsDash.skillGroups).toHaveLength(1);
    expect(clsDash.skillGroups[0].diStudioHref).toContain('packets-comprehension-teach.html');
    expect(clsDash.skillGroups[0].oralCheckHref).toBe('packets-literacy-cbm.html');
    expect(clsDash.skillGroups[0].l1Notes).toEqual(['Spanish cognate bridge: evidencia / claim support.']);
  });
});

describe('District Console Full Class Mailbox Bridge & Honest Mailbox Lite Guard', () => {
  it('pulls Drive submissions via Full Class Mailbox POST text/plain, renders Step 12 + WCPM + L1 + Snapshot + Conference Pack ZIP', async () => {
    const { w, d, blobs } = mountConsole();
    const endpoint = 'https://script.google.com/macros/s/demo/exec';
    const adminToken = 'full_admin_token_demo_1234567890abcdef';

    const sub1Payload = JSON.stringify({
      kind: 'alloflow-take-home-submission',
      studentName: 'RiverFox12',
      classCode: 'Period 2 Literacy Lab',
      takeHomeResult: {
        kind: 'alloflow-take-home-result',
        schemaVersion: 3,
        sessionId: 'mb-sess-12-a',
        lessonTitle: 'Guided Reading Pathway — Step 12 (Academic Syntax)',
        learner: 'RiverFox12',
        activeMs: 2820000,
        finishedLocal: '2026-12-24T14:20:00',
        items: [
          {
            itemId: 'step_12_subordinate_clause',
            activity: 'pathway_needs_teacher',
            word: 'although',
            target: 'step_12:subordinate_clause',
            missed_sound: 'step_12:subordinate_clause',
            teach_kind: 'needs_teacher',
            correct: false,
            attempts: 3,
            l1_transfer: 'Spanish transfer: contrastive clause order (aunque / although).',
          },
          {
            itemId: 'oral_step_12',
            activity: 'pathway_oral_wcpm',
            word: 'Harbor Bridge Restoration',
            target: 'step_12:oral_wcpm',
            correct: true,
            attempts: 1,
            oral_rule: 'oral-reading/2',
            oral_use: 'first',
            oral_confirmed: true,
            oral_timing: 'timer',
            oral_seconds: 60,
            untimed: false,
            words_read: 122,
            passage_words: 135,
            oral_errors: 4,
            self_corrections: 1,
            recordedAt: '2026-12-24T14:20:00.000Z',
            wcpm: 118,
            accuracy_pct: 97,
          },
        ],
      },
    });
    const sub2Payload = JSON.stringify({
      kind: 'alloflow-take-home-result',
      schemaVersion: 3,
      sessionId: 'mb-sess-12-b',
      classCode: 'Period 2 Literacy Lab',
      lessonTitle: 'Guided Reading Pathway — Step 12 (Academic Syntax)',
      learner: 'CedarOwl12',
      activeMs: 2100000,
      finishedLocal: '2026-12-24T14:25:00',
      items: [
        {
          itemId: 'step_12_subordinate_clause',
          activity: 'pathway_needs_teacher',
          word: 'whereas',
          target: 'step_12:subordinate_clause',
          missed_sound: 'step_12:subordinate_clause',
          teach_kind: 'needs_teacher',
          correct: false,
          attempts: 3,
          l1_transfer: 'Spanish transfer: contrastive clause order (aunque / although).',
        },
      ],
    });
    const splitAt = Math.floor(sub1Payload.length / 2);
    const sub1Part1 = sub1Payload.slice(0, splitAt);
    const sub1Part2 = sub1Payload.slice(splitAt);

    const fetchCalls = [];
    w.fetch = async (url, init) => {
      const headers = (init && init.headers) || {};
      const body = JSON.parse(init.body);
      fetchCalls.push({ url, method: init.method, headers, body });

      let reply = { ok: false, e: 'bad-action' };
      if (body.a === 'hello') {
        reply = { ok: true, v: 36, activities: [], delivery: ['drive'], submissionPages: 1 };
      } else if (body.a === 'listsubmissions') {
        expect(body.admin).toBe(adminToken);
        reply = {
          ok: true,
          items: body.before ? [
            { n: 'submission-CedarOwl12-20261224-bbbb2222.json', at: 1735050300000, kind: 'homework', src: 'PK-demo-1', got: 0 },
          ] : [
            { n: 'submission-RiverFox12-20261224-aaaa1111.json', at: 1735050000000, kind: 'homework', src: 'PK-demo-1', got: 0 },
          ],
          more: body.before ? 0 : 1,
          next: body.before ? '' : 'submission-RiverFox12-20261224-aaaa1111.json',
          complete: true,
        };
      } else if (body.a === 'getsubmission') {
        expect(body.admin).toBe(adminToken);
        if (body.n === 'submission-RiverFox12-20261224-aaaa1111.json') {
          reply = body.part === 1
            ? { ok: true, n: body.n, part: 1, of: 2, chars: sub1Payload.length, data: sub1Part1 }
            : { ok: true, n: body.n, part: 2, of: 2, chars: sub1Payload.length, data: sub1Part2 };
        } else if (body.n === 'submission-CedarOwl12-20261224-bbbb2222.json') {
          reply = { ok: true, n: body.n, part: 1, of: 1, chars: sub2Payload.length, data: sub2Payload };
        }
      }
      const txt = JSON.stringify(reply);
      return { ok: true, status: 200, text: async () => txt, json: async () => reply };
    };

    const modeSel = d.getElementById('dc-hub-mode');
    expect([...modeSel.options].map((o) => o.value)).toContain('class_mailbox');
    modeSel.value = 'class_mailbox';
    modeSel.dispatchEvent(new w.Event('change', { bubbles: true }));
    expect(d.getElementById('dc-connect-btn').textContent).toContain('Pull Class Mailbox Submissions');

    d.getElementById('dc-hub-url').value = endpoint;
    d.getElementById('dc-hub-token').value = adminToken;
    d.getElementById('dc-connect-btn').click();

    await new Promise((r) => setTimeout(r, 30));

    // Assert every POST used text/plain;charset=utf-8 (zero CORS preflight!) and never application/json
    expect(d.getElementById('dc-source-summary').textContent).toContain('Partial results');
    expect(d.getElementById('dc-mailbox-more').hidden).toBe(false);
    d.getElementById('dc-mailbox-more').click();
    await new Promise((r) => setTimeout(r, 40));
    expect(fetchCalls.length).toBe(7); // two index pages plus three file parts
    expect(fetchCalls[5].body.before).toBe('submission-RiverFox12-20261224-aaaa1111.json');
    expect(d.getElementById('dc-mailbox-more').hidden).toBe(true);
    expect(d.getElementById('dc-source-summary').textContent).not.toContain('Partial results');
    for (const c of fetchCalls) {
      expect(c.url).toBe(endpoint);
      expect(c.method).toBe('POST');
      expect(c.headers['Content-Type']).toBe('text/plain;charset=utf-8');
      expect(c.headers['Content-Type']).not.toContain('application/json');
      expect(c.headers.Authorization).toBeUndefined();
    }

    // Dashboard visible with 2 pulled students, Step 12, WCPM, L1 transfer note, and Grammar DI Studio link
    expect(d.getElementById('dc-dashboard').hidden).toBe(false);
    const rows = [...d.querySelectorAll('#dc-student-tbody tr')];
    expect(rows).toHaveLength(2);
    const foxRow = d.querySelector('#dc-student-tbody tr[data-student-row="RiverFox12"]');
    expect(foxRow).toBeTruthy();
    expect(foxRow.textContent).toContain('Step 12');
    expect(foxRow.textContent).toContain('118 WCPM (97%)');

    const groupCard = d.querySelector('#dc-skill-groups [data-skill-group="step12:subordinate_clause"]');
    expect(groupCard).toBeTruthy();
    expect(groupCard.textContent).toContain('L1 Phonological Transfer Note');
    expect(groupCard.textContent).toContain('Spanish transfer');
    const diLink = groupCard.querySelector('a.dc-btn-primary');
    expect(diLink.getAttribute('href')).toContain('packets-grammar-teach.html');

    // Status message & zero token persistence
    expect(d.getElementById('dc-connect-status').textContent).toContain('2 Drive submissions');
    expect(d.getElementById('dc-connect-status').textContent).toContain('2 students');
    expect(JSON.stringify(w.localStorage)).not.toContain(adminToken);

    // Save Local Snapshot (.json) downloads a clean bundle with zero admin token
    const snapBtn = d.getElementById('dc-save-snapshot-btn');
    expect(snapBtn.hidden).toBe(false);
    snapBtn.click();
    expect(blobs.length).toBe(1);
    const snapText = await blobs[0].text();
    expect(snapText).not.toContain(adminToken);
    expect(snapText).not.toContain(endpoint);
    const snapJson = JSON.parse(snapText);
    expect(snapJson.kind).toBe('alloflow-packet-results-bundle');
    expect(snapJson.sessions).toHaveLength(2);

    // Conference Pack ZIP works seamlessly on pulled Class Mailbox data
    d.getElementById('dc-note-lang').value = 'es';
    d.getElementById('dc-export-conference-zip').click();
    expect(blobs.length).toBe(2);
    const entries = listZipEntries(new Uint8Array(await blobs[1].arrayBuffer()));
    const names = Object.keys(entries);
    expect(names).toContain('00_Filtered_Roster_Summary.csv');
    expect(names).toContain('01_5Min_Small_Group_Reteach.html');
    expect(names.filter((n) => n.endsWith('_caregiver_note_es.html'))).toHaveLength(2);
    expect(entries['00_Filtered_Roster_Summary.csv'].toString('utf8')).toContain('118');
    expect(entries['01_5Min_Small_Group_Reteach.html'].toString('utf8')).toContain('Spanish transfer');
  });

  it('honestly explains Mailbox Lite E2EE isolation when given a lite1_ token or Mailbox Lite /exec endpoint', async () => {
    const { w, d } = mountConsole();
    const endpoint = 'https://script.google.com/macros/s/lite-demo/exec';
    const calls = [];
    w.fetch = async (url, init) => {
      const body = JSON.parse(init.body);
      calls.push(body);
      const reply = { ok: true, lite: true, v: 2, liteCrypto: 1 };
      return { ok: true, status: 200, text: async () => JSON.stringify(reply), json: async () => reply };
    };

    const modeSel = d.getElementById('dc-hub-mode');
    modeSel.value = 'class_mailbox';
    modeSel.dispatchEvent(new w.Event('change', { bubbles: true }));
    d.getElementById('dc-hub-url').value = endpoint;

    // 1. lite1_ token rejected locally with zero network calls
    d.getElementById('dc-hub-token').value = 'lite1_abcdef0123456789abcdef0123456789';
    d.getElementById('dc-connect-btn').click();
    await new Promise((r) => setTimeout(r, 15));
    expect(calls).toHaveLength(0);
    expect(d.getElementById('dc-connect-status').textContent).toContain('Mailbox Lite');
    expect(d.getElementById('dc-connect-status').textContent).toContain('packets-class.html');

    // 2. Non-lite token against a Mailbox Lite endpoint stops after hello (never transmits admin token!)
    d.getElementById('dc-hub-token').value = 'full_admin_token_should_not_be_sent_123456';
    d.getElementById('dc-connect-btn').click();
    await new Promise((r) => setTimeout(r, 20));
    expect(calls).toEqual([{ a: 'hello' }]);
    expect(d.getElementById('dc-connect-status').textContent).toContain('end-to-end encrypted');
    expect(d.getElementById('dc-workspace-paths-guide').textContent).toContain('Mailbox Lite');
  });

  it('enables 1-scan QR sync & token revocation in apps_script mode via text/plain POST and disables it in class_mailbox mode', async () => {
    const { w, d } = mountConsole();
    const gasEndpoint = 'https://script.google.com/macros/s/gas-qr-demo/exec';
    const teachToken = 'tok-teach-gas-qr';
    const fetchCalls = [];
    let issuedCounter = 0;

    w.fetch = async (url, init = {}) => {
      const method = String(init.method || 'GET').toUpperCase();
      const headers = init.headers || {};
      const parsed = new URL(url);
      const body = init.body ? JSON.parse(init.body) : null;
      fetchCalls.push({ url, method, headers, body });

      // Every GAS call must avoid Authorization headers and application/json preflights
      expect(headers.Authorization).toBeUndefined();
      if (method === 'POST') {
        expect(headers['Content-Type']).toBe('text/plain;charset=utf-8');
      }

      const route = method === 'POST' ? body.route : parsed.searchParams.get('route');
      let reply = { ok: false, error: 'unexpected route: ' + route };
      if (route === 'health') {
        reply = { ok: true, service: 'alloflow-district-hub-apps-script', districtName: 'Casco Bay GAS Hub', pseudonymousOnly: true };
      } else if (route === 'classes') {
        reply = { ok: true, classes: [{ id: 'cls_rm104', school_id: 'sch_east', name: 'Room 104', grade_band: 'K-5' }] };
      } else if (route === 'dashboard_class') {
        reply = {
          ok: true,
          dashboard: {
            scope: 'class',
            classInfo: { id: 'cls_rm104', school_id: 'sch_east', name: 'Room 104', grade_band: 'K-5' },
            studentCount: 2,
            usageSummary: { met: 1, onTrack: 1, needsMinutes: 0, metPct: 50 },
            skillGroups: [],
            students: [
              { code: 'RiverFox4', displayAlias: 'RiverFox4', classId: 'cls_rm104', currentStep: 4, weeklyMinutes: 46, weeklyGoalMin: 45, usagePct: 100, usageStatus: 'met', firstTryPct: 88, needsTeacherAlerts: [] },
              { code: 'CedarOwl2', displayAlias: 'CedarOwl2', classId: 'cls_rm104', currentStep: 5, weeklyMinutes: 30, weeklyGoalMin: 45, usagePct: 67, usageStatus: 'on_track', firstTryPct: 80, needsTeacherAlerts: [] },
            ],
          },
        };
      } else if (route === 'dashboard_school') {
        reply = { ok: true, dashboard: { scope: 'school', school: { id: 'sch_east', name: 'Eastside' }, classCount: 1, studentCount: 2, usageMetPct: 50, activeAlerts: 0, stepDistribution: { 4: 1, 5: 1 }, classes: [] } };
      } else if (route === 'dashboard_district') {
        reply = { ok: false, error: 'District admin role required.' };
      } else if (route === 'student_detail') {
        reply = {
          ok: true,
          detail: {
            student: { code: 'RiverFox4', currentStep: 4, weeklyMinutes: 46, weeklyGoalMin: 45 },
            sixWeekMinutes: [20, 25, 30, 35, 40, 46],
            sixWeekSteps: [null, null, 2, 3, 4, 4],
            sixWeekWcpm: [null, null, null, null, null, null],
            recentOverrides: [
              { id: 2, action: 'set_accommodations', payload: { untimedMode: true, homeLanguage: 'es' }, createdAt: '2026-12-24T19:00:00.000Z', appliedAt: '', status: 'pending' },
              { id: 1, action: 'set_step', payload: { step: 4 }, createdAt: '2026-12-23T15:00:00.000Z', appliedAt: '2026-12-23T16:10:00.000Z', status: 'applied' },
            ],
          },
        };
      } else if (route === 'sync_token') {
        issuedCounter += 1;
        reply = { ok: true, studentCode: body.studentCode, token: 'st_gas_' + body.studentCode.toLowerCase() + '_' + issuedCounter, expiresAt: '2027-01-01T00:00:00.000Z' };
      } else if (route === 'revoke_sync_tokens') {
        reply = { ok: true, studentCode: body.studentCode, revokedCount: 1 };
      } else if (route === 'override') {
        reply = { ok: true, studentCode: body.studentCode, action: body.action, appliedAt: '2026-12-24T20:00:00.000Z' };
      }
      const txt = JSON.stringify(reply);
      return { ok: true, status: 200, text: async () => txt, json: async () => reply };
    };

    // Initially disabled before live connection
    const qrCheck = d.getElementById('dc-qr-include-sync');
    expect(qrCheck.disabled).toBe(true);

    // Connect in apps_script mode
    const modeSel = d.getElementById('dc-hub-mode');
    modeSel.value = 'apps_script';
    modeSel.dispatchEvent(new w.Event('change', { bubbles: true }));
    d.getElementById('dc-hub-url').value = gasEndpoint;
    d.getElementById('dc-hub-token').value = teachToken;
    d.getElementById('dc-connect-btn').click();
    await new Promise((r) => setTimeout(r, 40));

    // Enabled in live apps_script mode!
    expect(d.getElementById('dc-dashboard').hidden).toBe(false);
    expect(qrCheck.disabled).toBe(false);
    qrCheck.checked = true;

    // Spy on qrMatrix to inspect exact launch URLs embedded in printed QR badges
    const qrUrls = [];
    const origQrMatrix = w.AlloPacketQrCrypto.qrMatrix;
    w.AlloPacketQrCrypto.qrMatrix = (text) => {
      qrUrls.push(text);
      return origQrMatrix(text);
    };

    d.getElementById('dc-print-badges').click();
    await new Promise((r) => setTimeout(r, 40));

    const issueCalls = fetchCalls.filter((c) => c.method === 'POST' && c.body && c.body.route === 'sync_token');
    expect(issueCalls).toHaveLength(2);
    expect(issueCalls[0].headers['Content-Type']).toBe('text/plain;charset=utf-8');
    expect(issueCalls[0].body).toEqual({
      studentCode: 'RiverFox4',
      ttlDays: 7,
      route: 'sync_token',
      token: teachToken,
    });
    expect(qrUrls).toHaveLength(2);
    expect(qrUrls[0]).toContain('&hub=' + encodeURIComponent(gasEndpoint));
    expect(qrUrls[0]).toContain('&syncToken=st_gas_riverfox4_1');
    expect(d.querySelectorAll('.dc-code-card svg.dc-qr-svg path')).toHaveLength(2);
    expect(d.querySelector('.dc-code-card[data-qr-card="RiverFox4"]').textContent).toContain('Hub sync');

    // Learner Deep-Dive Revoke QR Sync Tokens works in apps_script mode via text/plain POST
    d.querySelector('button[data-inspect-student="RiverFox4"]').click();
    await new Promise((r) => setTimeout(r, 30));

    // Teacher Overrides & Chromebook Sync Status pills render both pending and applied states cleanly
    const ovBox = d.getElementById('dc-drawer-overrides');
    expect(ovBox).toBeTruthy();
    expect(ovBox.textContent).toContain('Waiting for Chromebook sync');
    expect(ovBox.textContent).toContain('Applied on Chromebook · 2026-12-23');
    expect(ovBox.querySelectorAll('[data-override-status="pending"]')).toHaveLength(1);
    expect(ovBox.querySelectorAll('[data-override-status="applied"]')).toHaveLength(1);

    const revBtn = d.getElementById('dc-revoke-sync-tokens');
    expect(revBtn).toBeTruthy();
    revBtn.click();
    await new Promise((r) => setTimeout(r, 30));

    const revCalls = fetchCalls.filter((c) => c.method === 'POST' && c.body && c.body.route === 'revoke_sync_tokens');
    expect(revCalls).toHaveLength(1);
    expect(revCalls[0].headers['Content-Type']).toBe('text/plain;charset=utf-8');
    expect(revCalls[0].body).toEqual({
      studentCode: 'RiverFox4',
      route: 'revoke_sync_tokens',
      token: teachToken,
    });
    expect(d.getElementById('dc-connect-status').textContent).toContain('Revoked 1 QR sync token for RiverFox4');

    // IEP Weekly Goal override input + button clamps 15..120 and dispatches set_weekly_goal via GAS text/plain POST
    const goalInp = d.getElementById('dc-override-goal-input');
    const goalBtn = d.getElementById('dc-override-goal-btn');
    expect(goalInp).toBeTruthy();
    expect(goalBtn).toBeTruthy();
    goalInp.value = '200'; // exceeds 120 -> clamped to 120
    goalBtn.click();
    await new Promise((r) => setTimeout(r, 30));

    const ovCalls = fetchCalls.filter((c) => c.method === 'POST' && c.body && c.body.route === 'override');
    expect(ovCalls).toHaveLength(1);
    expect(ovCalls[0].headers['Content-Type']).toBe('text/plain;charset=utf-8');
    expect(ovCalls[0].body.studentCode).toBe('RiverFox4');
    expect(ovCalls[0].body.action).toBe('set_weekly_goal');
    expect(ovCalls[0].body.weeklyGoalMin).toBe(120);

    // IEP Accommodations override controls dispatch set_accommodations via GAS text/plain POST
    d.querySelector('button[data-inspect-student="RiverFox4"]').click();
    await new Promise((r) => setTimeout(r, 30));
    const untimedCb = d.getElementById('dc-override-untimed');
    const homeLangSel = d.getElementById('dc-override-home-lang');
    const accommBtn = d.getElementById('dc-override-accomm-btn');
    expect(untimedCb).toBeTruthy();
    expect(homeLangSel).toBeTruthy();
    expect(accommBtn).toBeTruthy();
    untimedCb.checked = true;
    homeLangSel.value = 'es';
    accommBtn.click();
    await new Promise((r) => setTimeout(r, 30));

    const accommCalls = fetchCalls.filter((c) => c.method === 'POST' && c.body && c.body.route === 'override' && c.body.action === 'set_accommodations');
    expect(accommCalls).toHaveLength(1);
    expect(accommCalls[0].headers['Content-Type']).toBe('text/plain;charset=utf-8');
    expect(accommCalls[0].body.studentCode).toBe('RiverFox4');
    expect(accommCalls[0].body.untimedMode).toBe(true);
    expect(accommCalls[0].body.homeLanguage).toBe('es');

    // Switching to class_mailbox mode disables and unchecks #dc-qr-include-sync
    w.fetch = async (url, init) => {
      const body = JSON.parse(init.body);
      let reply = { ok: true, v: 35, activities: [], delivery: ['drive'] };
      if (body.a === 'listsubmissions') {
        reply = { ok: true, items: [{ n: 'sub-1.json', at: 1735050000000 }] };
      } else if (body.a === 'getsubmission') {
        reply = {
          ok: true, n: 'sub-1.json', part: 1, of: 1,
          data: JSON.stringify({ kind: 'alloflow-take-home-result', learner: 'RiverFox4', activeMs: 600000, items: [] }),
        };
      }
      const txt = JSON.stringify(reply);
      return { ok: true, status: 200, text: async () => txt, json: async () => reply };
    };
    modeSel.value = 'class_mailbox';
    modeSel.dispatchEvent(new w.Event('change', { bubbles: true }));
    d.getElementById('dc-hub-url').value = 'https://script.google.com/macros/s/mailbox-demo/exec';
    d.getElementById('dc-hub-token').value = 'full_mailbox_admin_token_123456';
    d.getElementById('dc-connect-btn').click();
    await new Promise((r) => setTimeout(r, 40));

    expect(qrCheck.disabled).toBe(true);
    expect(qrCheck.checked).toBe(false);
  });

  it('configures packets-pathway.js in apps_script mode cleanly from a Google Apps Script #hub= QR launch URL', async () => {
    const gasEndpoint = 'https://script.google.com/macros/s/gas-pathway-demo/exec';
    const qrToken = 'st_gas_qr_pathway_token_0123456789abcdef';
    const html = read('packets-pathway.html');
    const dom = new JSDOM(html, {
      url: 'https://packets.test/packets-pathway.html#step=4&student=RiverFox4&hub=' + encodeURIComponent(gasEndpoint) + '&syncToken=' + encodeURIComponent(qrToken),
      runScripts: 'outside-only',
      pretendToBeVisual: true,
    });
    const w = dom.window;
    const d = w.document;
    openWindows.push(w);

    const calls = [];
    w.fetch = async (url, init = {}) => {
      const method = String(init.method || 'GET').toUpperCase();
      const headers = init.headers || {};
      const body = init.body ? JSON.parse(init.body) : null;
      calls.push({ url, method, headers, body });
      if (method === 'GET') {
        const reply = {
          ok: true,
          studentCode: 'RiverFox4',
          backpack: null,
          pendingOverrides: [{ id: 1, action: 'set_step', payload: { step: 5 } }],
        };
        return { ok: true, status: 200, json: async () => reply, text: async () => JSON.stringify(reply) };
      }
      const reply = { ok: true, sessionId: 's1', deduplicated: false, studentCode: 'RiverFox4' };
      return { ok: true, status: 200, json: async () => reply, text: async () => JSON.stringify(reply) };
    };
    w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
    w.scrollTo = () => {};

    for (const s of ['packets_pathway_bank.js', 'packets_pathway_returns.js', 'packets_pathway_engine.js', 'packet_pathway_builder.js', 'packets_district_sync.js', 'packets-pathway.js']) {
      w.eval(read(s));
    }
    d.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
    await new Promise((r) => setTimeout(r, 30));

    // Hash scrubbed immediately so token never stays in browser history
    expect(w.location.hash).not.toContain('syncToken');
    expect(w.location.hash).not.toContain('hub=');
    expect(w.location.hash).toContain('student=RiverFox4');

    // Boot override pull used GAS GET query params with zero Authorization header
    const getCalls = calls.filter((c) => c.method === 'GET');
    expect(getCalls).toHaveLength(1);
    expect(getCalls[0].url).toContain(gasEndpoint + '?route=backpack&token=' + qrToken + '&code=RiverFox4');
    expect(getCalls[0].headers.Authorization).toBeUndefined();
    expect(d.getElementById('pw-step-select').value).toBe('5');

    // Complete one practice item (may take up to 3 branch clicks if choice 0 is a distractor) so flushSyncNow has a non-empty session to sync
    for (let stepClick = 0; stepClick < 3; stepClick += 1) {
      const btn = d.querySelector('#pw-stage-host .pw-choice-btn');
      if (!btn) break;
      btn.click();
    }
    // Visibility-hidden flush uses GAS CORS-safe text/plain POST with zero Authorization header
    Object.defineProperty(d, 'visibilityState', { value: 'hidden', configurable: true });
    d.dispatchEvent(new w.Event('visibilitychange'));
    await new Promise((r) => setTimeout(r, 30));

    const postCalls = calls.filter((c) => c.method === 'POST');
    expect(postCalls.length).toBeGreaterThanOrEqual(2);
    for (const pc of postCalls) {
      expect(pc.url).toBe(gasEndpoint);
      expect(pc.headers['Content-Type']).toBe('text/plain;charset=utf-8');
      expect(pc.headers.Authorization).toBeUndefined();
      expect(pc.body.token).toBe(qrToken);
    }
    const bpAckCall = postCalls.find((c) => c.body.route === 'backpack');
    expect(bpAckCall).toBeTruthy();
    expect(bpAckCall.body.appliedOverrideIds).toEqual([1]);
    const sessCall = postCalls.find((c) => c.body.route === 'sessions');
    expect(sessCall).toBeTruthy();
    expect(sessCall.body.session.learner).toBe('RiverFox4');

    // Explicit #hubMode=apps_script also activates apps_script mode on non-Google custom hosts and scrubs #hubMode
    const customDom = new JSDOM(html, {
      url: 'https://packets.test/packets-pathway.html#step=3&student=CedarOwl2&hub=' + encodeURIComponent('https://hub-proxy.district.test/gas') + '&syncToken=st_custom_tok&hubMode=apps_script',
      runScripts: 'outside-only',
      pretendToBeVisual: true,
    });
    const cw = customDom.window;
    const cd = cw.document;
    openWindows.push(cw);
    const customCalls = [];
    cw.fetch = async (url, init = {}) => {
      customCalls.push({ url, method: init.method || 'GET', headers: init.headers || {} });
      const reply = { ok: true, studentCode: 'CedarOwl2', backpack: null, pendingOverrides: [] };
      return { ok: true, status: 200, json: async () => reply, text: async () => JSON.stringify(reply) };
    };
    cw.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
    cw.scrollTo = () => {};
    for (const s of ['packets_pathway_bank.js', 'packets_pathway_returns.js', 'packets_pathway_engine.js', 'packet_pathway_builder.js', 'packets_district_sync.js', 'packets-pathway.js']) {
      cw.eval(read(s));
    }
    cd.dispatchEvent(new cw.Event('DOMContentLoaded', { bubbles: true }));
    await new Promise((r) => setTimeout(r, 25));

    expect(cw.location.hash).not.toContain('hubMode');
    expect(cw.location.hash).not.toContain('syncToken');
    expect(customCalls).toHaveLength(1);
    expect(customCalls[0].url).toContain('https://hub-proxy.district.test/gas?route=backpack&token=st_custom_tok&code=CedarOwl2');
    expect(customCalls[0].headers.Authorization).toBeUndefined();
  });

  it('syncs Code.gs applyOverride (mark_retaught + set_step + set_weekly_goal) -> pullBackpack -> packets-pathway.js -> marks applied_at', async () => {
    // Live Apps Script sandbox wired directly into JSDOM packets-pathway.js via fetch
    const sheets = new Map();
    const makeSheet = (name) => {
      const data = [];
      return {
        name,
        appendRow(row) { data.push(row.slice()); },
        getDataRange() { return { getValues: () => data.map((r) => r.slice()) }; },
        getRange(startRow, startCol, numRows, numCols) {
          return {
            setValues(values) {
              for (let r = 0; r < numRows; r += 1) {
                const ri = startRow - 1 + r;
                while (data.length <= ri) data.push([]);
                for (let c = 0; c < numCols; c += 1) {
                  const ci = startCol - 1 + c;
                  while (data[ri].length <= ci) data[ri].push('');
                  data[ri][ci] = values[r][c];
                }
              }
            },
          };
        },
      };
    };
    const props = new Map(Object.entries({
      DISTRICT_NAME: 'E2E Override Hub',
      PSEUDONYMOUS_ONLY: '1',
      ADMIN_TOKEN: 'tok-admin',
      TEACHER_TOKENS_JSON: JSON.stringify({ 'tok-teach': { id: 't1', role: 'teacher', schoolId: 's1', classIds: ['c1'] } }),
    }));
    const sandbox = {
      SpreadsheetApp: {
        getActiveSpreadsheet: () => ({
          getSheetByName: (n) => sheets.get(n) || null,
          insertSheet: (n) => { const sh = makeSheet(n); sheets.set(n, sh); return sh; },
        }),
      },
      PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => (props.has(k) ? props.get(k) : null) }) },
      ContentService: {
        MimeType: { JSON: 'application/json', CSV: 'text/csv', TEXT: 'text/plain' },
        createTextOutput: (t) => ({ setMimeType() { return this; }, getContent: () => String(t) }),
      },
      LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
      console, Date, Math, JSON, Object, Array, String, Number, Boolean, RegExp, Error, encodeURIComponent, decodeURIComponent,
    };
    vm.createContext(sandbox);
    vm.runInContext(read('apps_script/district_progress_hub/Code.gs'), sandbox, { filename: 'Code.gs' });

    const gasPost = (bodyObj) => JSON.parse(sandbox.doPost({ parameter: {}, postData: { contents: JSON.stringify(bodyObj) } }).getContent());
    const gasGet = (parameter) => JSON.parse(sandbox.doGet({ parameter }).getContent());

    // 1. Seed roster + student backpack containing an active needs_teacher flag
    expect(gasPost({
      route: 'roster_import',
      token: 'tok-admin',
      schools: [{ id: 's1', name: 'Oak' }],
      classes: [{ id: 'c1', schoolId: 's1', name: 'Rm 1', teacherId: 't1' }],
      students: [{ code: 'Fox10', schoolId: 's1', classId: 'c1', currentStep: 4, weeklyGoalMin: 45 }],
    }).ok).toBe(true);

    const qrIssued = gasPost({ route: 'sync_token', token: 'tok-teach', studentCode: 'Fox10', ttlDays: 7 });
    expect(qrIssued.ok).toBe(true);

    const initialBackpack = {
      kind: 'alloflow-reading-pathway-backpack',
      schemaVersion: 1,
      learnerCode: 'Fox10',
      currentStep: 4,
      weeklyGoalMin: 45,
      needsTeacherQueue: [{
        id: 'step4:digraph_sh_ch',
        step: 4,
        skillCode: 'digraph_sh_ch',
        skillName: 'sh vs ch digraphs',
        missedWords: ['ship'],
      }],
    };
    expect(gasPost({ route: 'backpack', token: qrIssued.token, studentCode: 'Fox10', backpack: initialBackpack }).ok).toBe(true);

    // 2. Teacher applies mark_retaught, set_step (6), set_weekly_goal (60), and set_accommodations (untimedMode + es)
    expect(gasPost({ route: 'override', token: 'tok-teach', studentCode: 'Fox10', action: 'mark_retaught', alertId: 'step4:digraph_sh_ch' }).ok).toBe(true);
    expect(gasPost({ route: 'override', token: 'tok-teach', studentCode: 'Fox10', action: 'set_step', step: 6 }).ok).toBe(true);
    expect(gasPost({ route: 'override', token: 'tok-teach', studentCode: 'Fox10', action: 'set_weekly_goal', weeklyGoalMin: 60 }).ok).toBe(true);
    expect(gasPost({ route: 'override', token: 'tok-teach', studentCode: 'Fox10', action: 'set_accommodations', untimedMode: true, homeLanguage: 'es' }).ok).toBe(true);
    expect(gasGet({ route: 'backpack', token: qrIssued.token, code: 'Fox10' }).pendingOverrides).toHaveLength(4);

    // 3. Student opens Guided Reading Pathway from QR badge -> auto-hydrates backpack, applies all 3 overrides, acknowledges to Code.gs
    const gasEndpoint = 'https://script.google.com/macros/s/e2e-override-demo/exec';
    const html = read('packets-pathway.html');
    const dom = new JSDOM(html, {
      url: 'https://packets.test/packets-pathway.html#step=4&student=Fox10&hub=' + encodeURIComponent(gasEndpoint) + '&syncToken=' + encodeURIComponent(qrIssued.token),
      runScripts: 'outside-only',
      pretendToBeVisual: true,
    });
    const w = dom.window;
    const d = w.document;
    openWindows.push(w);
    w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
    w.scrollTo = () => {};
    w.fetch = async (url, init = {}) => {
      const method = String(init.method || 'GET').toUpperCase();
      const parsed = new URL(url);
      let out;
      if (method === 'POST') {
        expect(init.headers['Content-Type']).toBe('text/plain;charset=utf-8');
        expect(init.headers.Authorization).toBeUndefined();
        out = sandbox.doPost({ parameter: {}, postData: { contents: String(init.body || '{}') } }).getContent();
      } else {
        const parameter = {};
        parsed.searchParams.forEach((v, k) => { parameter[k] = v; });
        out = sandbox.doGet({ parameter }).getContent();
      }
      return { ok: true, status: 200, text: async () => out, json: async () => JSON.parse(out) };
    };

    for (const s of ['packets_pathway_bank.js', 'packets_pathway_returns.js', 'packets_pathway_engine.js', 'packet_pathway_builder.js', 'packets_district_sync.js', 'packets-pathway.js']) {
      w.eval(read(s));
    }
    d.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
    await new Promise((r) => setTimeout(r, 50));

    // Verify student Chromebook UI reflects step=6, weeklyGoal=60, untimedMode=true, homeLanguage=es, and cleared teacher alert
    expect(d.getElementById('pw-step-select').value).toBe('6');
    expect(d.getElementById('pw-weekly-goal').value).toBe('60');
    expect(d.getElementById('pw-toggle-untimed').getAttribute('aria-pressed')).toBe('true');
    expect(d.getElementById('pw-open-warmup').getAttribute('aria-disabled')).toBe('true');
    expect(d.getElementById('pw-home-lang').value).toBe('es');
    expect(d.getElementById('pw-feedback').textContent).toContain('Applied updated teacher settings');
    const alertsText = (d.getElementById('pw-alerts-list') && d.getElementById('pw-alerts-list').textContent) || '';
    expect(alertsText).not.toContain('digraph_sh_ch');

    // Verify Code.gs marked all 4 overrides applied_at and stored cleared backpack with IEP accommodations!
    const afterBp = gasGet({ route: 'backpack', token: qrIssued.token, code: 'Fox10' });
    expect(afterBp.pendingOverrides).toEqual([]);
    expect(afterBp.backpack.currentStep).toBe(6);
    expect(afterBp.backpack.weeklyGoalMin).toBe(60);
    expect(afterBp.backpack.untimedMode).toBe(true);
    expect(afterBp.backpack.homeLanguage).toBe('es');
    expect(afterBp.backpack.needsTeacherQueue).toEqual([]);
  });

  it('exports a zero-script 1-Page IEP / MTSS Progress Brief (.html) and applies clamped Weekly Goal override from Learner Deep-Dive', async () => {
    const { w, d, blobs } = mountConsole();
    d.getElementById('dc-load-demo').click();

    // Inspect RiverFox4 (has active Step 4 digraph DI alert)
    d.querySelector('button[data-inspect-student="RiverFox4"]').click();
    const iepBtn = d.getElementById('dc-detail-iep-brief');
    expect(iepBtn).toBeTruthy();
    iepBtn.click();
    expect(blobs.length).toBe(1);

    const iepHtml = await blobs[0].text();
    expect(iepHtml).toContain("default-src 'none'");
    expect(iepHtml).toContain("script-src 'none'");
    expect(iepHtml).toContain("connect-src 'none'");
    expect(iepHtml).not.toMatch(/<script\b/i);
    expect(iepHtml).toContain('Individual IEP / MTSS Reading Progress Brief');
    expect(iepHtml).toContain('RiverFox4');
    expect(iepHtml).toContain('Step 4');
    expect(iepHtml).toContain('sh vs ch digraphs');
    expect(iepHtml).toContain('<svg class="iep-growth-svg"');
    expect(iepHtml).toContain('<polyline');
    expect(iepHtml).toContain('<title>');
    expect(iepHtml).toMatch(/criterion-referenced/i);

    // Direct helper test with PowerUp Step 12 + WCPM + L1 transfer note + 6-week SVG + XSS escaping
    const puHtml = w.AlloDistrictConsole.buildStudentIepBriefHtml({
      code: 'Sky<Hawk>12',
      displayAlias: 'Sky<Hawk>12',
      initialStep: 10,
      currentStep: 12,
      stepsGained: 2,
      weeklyMinutes: 50,
      weeklyGoalMin: 45,
      usageStatus: 'met',
      firstTryPct: 86,
      latestWcpm: 124,
      latestOralAccuracy: 98,
      untimedMode: true,
      homeLanguage: 'es',
      needsTeacherAlerts: [{
        id: 'step12:syntax',
        step: 12,
        skillName: 'subordinate clauses',
        word: 'although',
        l1Note: 'Spanish cognate clause order.',
      }],
    }, {
      className: 'Room 302 PowerUp',
      paceWeeks: 3,
      sixWeekSteps: [null, 9, 10, 10, 11, 12],
    });
    expect(puHtml).toContain("script-src 'none'");
    expect(puHtml).toContain("connect-src 'none'");
    expect(puHtml).toContain("img-src 'none'");
    expect(puHtml).toContain('Sky&lt;Hawk&gt;12');
    expect(puHtml).not.toContain('Sky<Hawk>12');
    expect(puHtml).toContain('PowerUp Reading Pathway (Steps 11–16)');
    expect(puHtml).toContain('PowerUp (S11+)');
    expect(puHtml).toContain('Untimed fluency enabled');
    expect(puHtml).toContain('Home-language L1 support (ES)');
    expect(puHtml).toContain('124 WCPM (98% accuracy)');
    expect(puHtml).toContain('Spanish cognate clause order.');

    // Weekly Goal override input clamps below 15 -> 15 and updates the local roster + optimistic override status immediately
    const goalInp = d.getElementById('dc-override-goal-input');
    const goalBtn = d.getElementById('dc-override-goal-btn');
    goalInp.value = '5';
    goalBtn.click();
    const updatedRow = d.querySelector('#dc-student-tbody tr[data-student-row="RiverFox4"]');
    expect(updatedRow.textContent).toContain('48 / 15 min');
    expect(d.getElementById('dc-drawer-overrides').textContent).toContain('Waiting for Chromebook sync');
  });

  it('downloads 1-Page Building MTSS Executive Brief (.html) with inline SVG step chart and copies Principal Huddle Summary', async () => {
    const { w, d, blobs } = mountConsole();
    d.getElementById('dc-load-demo').click();

    let copiedSummary = '';
    Object.defineProperty(w.navigator, 'clipboard', {
      configurable: true,
      value: { writeText: async (txt) => { copiedSummary = String(txt); } },
    });

    d.getElementById('dc-tab-growth').click();
    d.getElementById('dc-print-mtss').click();
    await new Promise((r) => setTimeout(r, 20));

    const dlBtn = d.getElementById('dc-download-mtss-html');
    const copyBtn = d.getElementById('dc-copy-mtss-brief');
    expect(dlBtn).toBeTruthy();
    expect(copyBtn).toBeTruthy();

    dlBtn.click();
    expect(blobs.length).toBe(1);
    const mtssHtml = await blobs[0].text();
    expect(mtssHtml).toContain("default-src 'none'");
    expect(mtssHtml).toContain("script-src 'none'");
    expect(mtssHtml).toContain("connect-src 'none'");
    expect(mtssHtml).toContain("img-src 'none'");
    expect(mtssHtml).not.toMatch(/<script\b/i);
    expect(mtssHtml).toContain('<svg class="mtss-step-svg"');
    expect(mtssHtml).toContain('Core Pathway (Steps 1–10)');
    expect(mtssHtml).toContain('PowerUp Pathway (Steps 11–16)');
    expect(mtssHtml).toContain('Eastside Elementary (Demo)');
    expect(mtssHtml).toMatch(/criterion-referenced/i);

    // XSS escaping check on direct helper
    const xssMtss = w.AlloDistrictConsole.buildMtssExecutiveBriefHtml(
      { schoolName: 'Oak <School>', studentCount: 4, coreCount: 3, powerUpCount: 1, usageMetPct: 75, supportCounts: { on_pace: 3, boost_minutes: 1, targeted_5min_di: 0, specialist_checkin: 0 }, oralFluencySummary: { loggedCount: 2, avgWcpm: 112 } },
      { 4: 3, 12: 1 },
      3
    );
    expect(xssMtss).toContain('Oak &lt;School&gt;');
    expect(xssMtss).not.toContain('Oak <School>');

    copyBtn.click();
    await new Promise((r) => setTimeout(r, 20));
    expect(copiedSummary).toContain('MTSS Principal Huddle Summary — Eastside Elementary (Demo)');
    expect(copiedSummary).toContain('Support Grouping:');
    expect(copiedSummary).toMatch(/Criterion-referenced/i);
    expect(copyBtn.getAttribute('data-copied-summary')).toBe(copiedSummary);
  });

  it('surfaces actionable Google Apps Script HTML error feedback in packets-pathway.js Retry Hub Sync without dropping queued sessions', async () => {
    const gasEndpoint = 'https://script.google.com/macros/s/gas-html-err/exec';
    const html = read('packets-pathway.html');
    const dom = new JSDOM(html, {
      url: 'https://packets.test/packets-pathway.html#step=4&student=RiverFox4&hub=' + encodeURIComponent(gasEndpoint) + '&syncToken=st_retry_demo',
      runScripts: 'outside-only',
      pretendToBeVisual: true,
    });
    const w = dom.window;
    const d = w.document;
    openWindows.push(w);
    w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
    w.scrollTo = () => {};
    w.fetch = async () => ({
      ok: true,
      status: 200,
      headers: { get: () => 'text/html; charset=utf-8' },
      text: async () => '<!DOCTYPE html><html><body>accounts.google.com Sign in</body></html>',
      json: async () => { throw new SyntaxError("Unexpected token '<'"); },
    });

    for (const s of ['packets_pathway_bank.js', 'packets_pathway_returns.js', 'packets_pathway_engine.js', 'packet_pathway_builder.js', 'packets_district_sync.js', 'packets-pathway.js']) {
      w.eval(read(s));
    }
    d.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
    await new Promise((r) => setTimeout(r, 25));

    // Answer one practice item (up to 3 branch clicks) so a real session is queued via visibilitychange hidden (remains queued because GAS returned HTML!)
    for (let stepClick = 0; stepClick < 3; stepClick += 1) {
      const btn = d.querySelector('#pw-stage-host .pw-choice-btn');
      if (!btn) break;
      btn.click();
    }
    Object.defineProperty(d, 'visibilityState', { value: 'hidden', configurable: true });
    d.dispatchEvent(new w.Event('visibilitychange'));
    await new Promise((r) => setTimeout(r, 25));

    // Trigger usage strip refresh to render Retry Hub Sync button, then click Retry
    d.getElementById('pw-weekly-goal').dispatchEvent(new w.Event('change'));
    const retryBtn = d.getElementById('pw-retry-sync');
    expect(retryBtn).toBeTruthy();
    retryBtn.click();
    await new Promise((r) => setTimeout(r, 30));

    expect(d.getElementById('pw-feedback').textContent).toMatch(/HTML sign-in or error page instead of JSON/i);
    expect(d.getElementById('pw-feedback').textContent).toMatch(/1 session\(s\) remain queued/i);
  });
});
