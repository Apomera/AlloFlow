// @vitest-environment jsdom
import { describe, expect, it, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import path from 'node:path';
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
    expect(codes).toEqual(['en', 'es', 'fr', 'zh', 'ar', 'vi', 'pt']);

    d.getElementById('dc-load-demo').click();
    sel.value = 'ar';

    d.getElementById('dc-export-class-notes').click();
    expect(blobs.length).toBe(1);
    const arHtml = await blobs[0].text();
    expect(arHtml).toContain('<html lang="ar" dir="rtl">');
    expect(arHtml).toContain("connect-src 'none'");
    expect(arHtml).toContain('ملاحظة تقدم القراءة');

    d.getElementById('dc-export-conference-zip').click();
    expect(blobs.length).toBe(2);
    const zipBytes = new Uint8Array(await blobs[1].arrayBuffer());
    const entries = listZipEntries(zipBytes);
    const names = Object.keys(entries);

    expect(names).toContain('00_Filtered_Roster_Summary.csv');
    expect(names).toContain('01_5Min_Small_Group_Reteach.html');
    expect(names).toContain('README-conference-pack.txt');

    const noteFiles = names.filter((n) => n.endsWith('_caregiver_note_ar.html'));
    expect(noteFiles.length).toBe(5);
    const oneNote = entries[noteFiles[0]].toString('utf8');
    expect(oneNote).toContain('<html lang="ar" dir="rtl">');
    expect(oneNote).toContain("connect-src 'none'");

    const gauges = d.querySelectorAll('svg[data-minutes-gauge]');
    expect(gauges.length).toBe(5);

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
        reply = { ok: true, v: 35, activities: [], delivery: ['drive'] };
      } else if (body.a === 'listsubmissions') {
        expect(body.admin).toBe(adminToken);
        reply = {
          ok: true,
          items: [
            { n: 'submission-RiverFox12-20261224-aaaa1111.json', at: 1735050000000, kind: 'homework', src: 'PK-demo-1', got: 0 },
            { n: 'submission-CedarOwl12-20261224-bbbb2222.json', at: 1735050300000, kind: 'homework', src: 'PK-demo-1', got: 0 },
          ],
          more: 0,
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
    expect(fetchCalls.length).toBe(5); // hello + listsubmissions + 2 parts sub1 + 1 part sub2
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
});
