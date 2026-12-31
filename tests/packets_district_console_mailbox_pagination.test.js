// @vitest-environment jsdom
import { describe, expect, it, afterEach } from 'vitest';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { JSDOM } from 'jsdom';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const read = (f) => readFileSync(path.join(ROOT, f), 'utf8');
const sha256 = (f) => createHash('sha256').update(readFileSync(path.join(ROOT, f))).digest('hex');

const openWindows = [];
afterEach(() => {
  while (openWindows.length) {
    try { openWindows.pop().close(); } catch (_) {}
  }
});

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

function makeTakeHomeSubmission(learner, sessionId, step) {
  return JSON.stringify({
    kind: 'alloflow-take-home-submission',
    schemaVersion: 1,
    studentName: learner,
    assignmentId: 'PK-demo-page',
    submissionDate: '2026-12-30T15:00:00.000Z',
    takeHomeResult: {
      kind: 'alloflow-take-home-result',
      schemaVersion: 1,
      sessionId,
      activity: 'guided_reading_pathway',
      learner,
      learnerCode: learner,
      classId: 'cls_mailbox_p1',
      className: 'Room 204 Reading',
      pathwayStep: step,
      currentStep: step,
      weeklyMinutes: 46,
      weeklyGoalMin: 45,
      activeMs: 900000,
      finishedAt: '2026-12-30T15:00:00.000Z',
      items: [
        { step, skillCode: 'pu_clauses', skillName: 'Subordinate clauses', prompt: 'Pick the main clause.', chosen: 'A', correct: true, firstTry: true, attempts: 1, ms: 4200 },
      ],
    },
  });
}

describe('District Console Full Class Mailbox Pagination & Mode UI (ported from mailbox-full-lite)', () => {
  it('maintains byte-for-byte mirror parity with desktop/web-app/public/ and preserves #dc-import-files-btn a11y', () => {
    for (const rel of ['packets-district-console.html', 'packets-district-console.js']) {
      expect(sha256('desktop/web-app/public/' + rel), rel + ' mirror SHA-256').toBe(sha256(rel));
    }
    const html = read('packets-district-console.html');
    expect(html).toContain('id="dc-mailbox-more"');
    expect(html).toContain('id="dc-import-files-btn"');
    expect(html).toMatch(/id="dc-drop-files"[^>]*hidden[^>]*aria-hidden="true"/);
  });

  it('switches labels via syncModeUi, paginates v36 Drive submissions with before cursor, and clears paging cleanly', async () => {
    const { w, d, blobs } = mountConsole();
    const endpoint = 'https://script.google.com/macros/s/AKfycbx-paging-demo/exec';
    const adminToken = 'mb_admin_paging_secret_9876543210';
    const sub1 = makeTakeHomeSubmission('RiverFox12', 'sess-mb-page-1', 12);
    const sub2 = makeTakeHomeSubmission('CedarOwl12', 'sess-mb-page-2', 11);
    const splitAt = Math.floor(sub1.length / 2);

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
          items: body.before
            ? [{ n: 'submission-CedarOwl12-20261230-bbbb2222.json', at: 1735570300000 }]
            : [{ n: 'submission-RiverFox12-20261230-aaaa1111.json', at: 1735570000000 }],
          more: body.before ? 0 : 1,
          next: body.before ? '' : 'submission-RiverFox12-20261230-aaaa1111.json',
          complete: true,
        };
      } else if (body.a === 'getsubmission') {
        expect(body.admin).toBe(adminToken);
        if (body.n === 'submission-RiverFox12-20261230-aaaa1111.json') {
          reply = body.part === 1
            ? { ok: true, n: body.n, part: 1, of: 2, chars: sub1.length, data: sub1.slice(0, splitAt) }
            : { ok: true, n: body.n, part: 2, of: 2, chars: sub1.length, data: sub1.slice(splitAt) };
        } else if (body.n === 'submission-CedarOwl12-20261230-bbbb2222.json') {
          reply = { ok: true, n: body.n, part: 1, of: 1, chars: sub2.length, data: sub2 };
        }
      }
      const txt = JSON.stringify(reply);
      return { ok: true, status: 200, text: async () => txt, json: async () => reply };
    };

    // 1. Mode switching updates button label & hints via syncModeUi
    const modeSel = d.getElementById('dc-hub-mode');
    modeSel.value = 'class_mailbox';
    modeSel.dispatchEvent(new w.Event('change', { bubbles: true }));
    expect(d.getElementById('dc-connect-btn').textContent).toBe('Pull Class Mailbox Submissions');
    expect(d.getElementById('dc-mailbox-more').hidden).toBe(true);

    // 2. First page pull surfaces Partial results + #dc-mailbox-more + keeps source fold open
    d.getElementById('dc-hub-url').value = endpoint;
    d.getElementById('dc-hub-token').value = adminToken;
    d.getElementById('dc-connect-btn').click();
    await new Promise((r) => setTimeout(r, 40));

    expect(fetchCalls).toHaveLength(4); // hello + listsubmissions + 2 parts sub1
    expect(d.getElementById('dc-source-summary').textContent).toContain('Partial results');
    expect(d.getElementById('dc-mailbox-more').hidden).toBe(false);
    expect(d.getElementById('dc-source-fold').open).toBe(true);
    expect(d.querySelectorAll('#dc-student-tbody tr')).toHaveLength(1);

    // 3. Click #dc-mailbox-more -> sends before cursor, merges page 2, hides button, clears Partial results
    d.getElementById('dc-mailbox-more').click();
    await new Promise((r) => setTimeout(r, 40));

    expect(fetchCalls).toHaveLength(7); // + hello + listsubmissions(before) + 1 part sub2
    expect(fetchCalls[5].body.before).toBe('submission-RiverFox12-20261230-aaaa1111.json');
    expect(d.getElementById('dc-mailbox-more').hidden).toBe(true);
    expect(d.getElementById('dc-source-summary').textContent).not.toContain('Partial results');
    expect(d.getElementById('dc-source-fold').open).toBe(false);
    expect(d.querySelectorAll('#dc-student-tbody tr')).toHaveLength(2);
    expect(d.getElementById('dc-connect-status').textContent).toContain('2 Drive submissions');

    // Every POST uses text/plain;charset=utf-8 (zero CORS preflight)
    for (const c of fetchCalls) {
      expect(c.url).toBe(endpoint);
      expect(c.method).toBe('POST');
      expect(c.headers['Content-Type']).toBe('text/plain;charset=utf-8');
    }

    // Snapshot export excludes admin token & URL
    d.getElementById('dc-save-snapshot-btn').click();
    expect(blobs).toHaveLength(1);
    const snapText = await blobs[0].text();
    expect(snapText).not.toContain(adminToken);
    expect(snapText).not.toContain(endpoint);

    // Disconnect clears token and snapshot button
    d.getElementById('dc-disconnect-btn').click();
    expect(d.getElementById('dc-hub-token').value).toBe('');
    expect(d.getElementById('dc-save-snapshot-btn').hidden).toBe(true);
  });

  it('rejects tampered part/chars metadata cleanly and hides #dc-mailbox-more when URL or mode changes', async () => {
    const { w, d } = mountConsole();
    const endpoint = 'https://script.google.com/macros/s/AKfycbx-guard-demo/exec';
    const adminToken = 'mb_admin_guard_secret_1234567890';
    const sub1 = makeTakeHomeSubmission('PineHawk8', 'sess-mb-guard-1', 11);

    w.fetch = async (url, init) => {
      const body = JSON.parse(init.body);
      let reply = { ok: false, e: 'bad-action' };
      if (body.a === 'hello') {
        reply = { ok: true, v: 36, activities: [], delivery: ['drive'], submissionPages: 1 };
      } else if (body.a === 'listsubmissions') {
        reply = {
          ok: true,
          items: [
            { n: 'submission-PineHawk8-20261230-aaaa1111.json' },
            { n: 'submission-BadChars-20261230-cccc3333.json' },
          ],
          more: 2,
          next: 'submission-BadChars-20261230-cccc3333.json',
          complete: true,
        };
      } else if (body.a === 'getsubmission') {
        if (body.n === 'submission-PineHawk8-20261230-aaaa1111.json') {
          reply = { ok: true, n: body.n, part: 1, of: 1, chars: sub1.length, data: sub1 };
        } else {
          // Deliberate chars mismatch -> must be skipped, not trusted
          reply = { ok: true, n: body.n, part: 1, of: 1, chars: 999999, data: sub1 };
        }
      }
      const txt = JSON.stringify(reply);
      return { ok: true, status: 200, text: async () => txt, json: async () => reply };
    };

    const modeSel = d.getElementById('dc-hub-mode');
    modeSel.value = 'class_mailbox';
    modeSel.dispatchEvent(new w.Event('change', { bubbles: true }));
    d.getElementById('dc-hub-url').value = endpoint;
    d.getElementById('dc-hub-token').value = adminToken;
    d.getElementById('dc-connect-btn').click();
    await new Promise((r) => setTimeout(r, 40));

    expect(d.getElementById('dc-mailbox-more').hidden).toBe(false);
    expect(d.getElementById('dc-connect-status').textContent).toContain('1 file(s) could not be read');
    expect(d.getElementById('dc-connect-status').textContent).toContain('2 older submission(s) remain');

    // Changing URL invalidates cached pagination cursor & hides Load older button
    d.getElementById('dc-hub-url').value = 'https://script.google.com/macros/s/AKfycbx-other/exec';
    d.getElementById('dc-hub-url').dispatchEvent(new w.Event('input', { bubbles: true }));
    expect(d.getElementById('dc-mailbox-more').hidden).toBe(true);
  });

  it('keeps Mailbox Lite isolated (0 calls for lite1_ token; 1 hello call only for lite endpoint, no double-init)', async () => {
    const { w, d } = mountConsole();
    const endpoint = 'https://script.google.com/macros/s/AKfycbx-lite-demo/exec';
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
    d.getElementById('dc-hub-token').value = 'lite1_abcdef0123456789abcdef0123456789';
    d.getElementById('dc-connect-btn').click();
    await new Promise((r) => setTimeout(r, 20));
    expect(calls).toHaveLength(0);

    d.getElementById('dc-hub-token').value = 'full_admin_token_never_transmitted_1234';
    d.getElementById('dc-connect-btn').click();
    await new Promise((r) => setTimeout(r, 20));
    expect(calls).toEqual([{ a: 'hello' }]);
    expect(d.getElementById('dc-connect-status').textContent).toContain('end-to-end encrypted');
  });

  it('enforces oral-reading/2 clinical verification in buildLocalBoardFromSessions while preserving L1 notes and PowerUp DI routing', () => {
    const { w } = mountConsole();
    const board = w.AlloDistrictConsole.buildLocalBoardFromSessions([
      {
        learner: 'VerifiedOwl12',
        title: 'Guided Reading Pathway — Step 12',
        activeMs: 2800000,
        items: [
          {
            activity: 'pathway_needs_teacher',
            target: 'step_12:subordinate_clause',
            word: 'although',
            correct: false,
            attempts: 2,
            l1_transfer: 'Spanish transfer: contrastive clause order.',
          },
          {
            activity: 'pathway_oral_wcpm',
            word: 'Harbor Bridge',
            target: 'step_12:oral_wcpm',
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
            recordedAt: '2026-12-30T14:20:00.000Z',
            wcpm: 118,
            accuracy_pct: 97,
          },
        ],
      },
      {
        learner: 'LegacyFox12',
        title: 'Guided Reading Pathway — Step 12',
        activeMs: 2400000,
        items: [
          // Unverified legacy oral WCPM without oral-reading/2 must NOT populate verified latestWcpm
          { activity: 'pathway_oral_wcpm', word: 'Earlier Check', wcpm: 130, accuracy_pct: 99, correct: true },
          { activity: 'pathway_step', correct: true, firstTry: true },
        ],
      },
    ]);
    const cls = board.classDashboards.local_drop;
    const verified = cls.students.find((s) => s.code === 'VerifiedOwl12');
    const legacy = cls.students.find((s) => s.code === 'LegacyFox12');
    expect(verified.latestWcpm).toBe(118);
    expect(verified.latestOralAccuracy).toBe(97);
    expect(verified.oralObservations.first).toMatchObject({ rate: 118, accuracy: 97, seconds: 60 });
    expect(legacy.latestWcpm).toBeNull();
    expect(legacy.oralObservations).toBeNull();
    expect(legacy.firstTryPct).toBe(100); // oral item excluded from quiz firstTryPct
    expect(cls.skillGroups[0].diStudioHref).toContain('packets-grammar-teach.html');
    expect(cls.skillGroups[0].l1Notes).toEqual(['Spanish transfer: contrastive clause order.']);
  });
});
