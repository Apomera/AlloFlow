import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { webcrypto } from 'node:crypto';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const read = (f) => readFileSync(f, 'utf8');

const liteTurnIn = require('../packets_mailbox_lite_turnin.js');
const reader = require('../packets_results_reader.js');
const bank = require('../packets_pathway_bank.js');
const engine = require('../packets_pathway_engine.js');

const SAMPLE_URL = 'https://script.google.com/macros/s/AKfycbxPathwayTest1234567890/exec';
const DOMAIN_URL = 'https://script.google.com/a/macros/springfield.edu/s/AKfycbxPathwayDomain99/exec';
const ADMIN_TOKEN = 'lite1_0123456789abcdef0123456789abcdef';
const FULL_PACK_ID = 'PK-12345678-1234-4123-8123-123456789abc';
const FULL_SECRET = '0123456789abcdef0123456789abcdef0123456789abcdef';

const BOOT_SCRIPTS = [
  'packets-page.js',
  'word_sounds_take_home_loader.js',
  'packets_results_reader.js',
  'packets_handoff.js',
  'packets_station_bilingual.js',
  'packets_l1_phonology.js',
  'word_sounds_wordlist_en.js',
  'packets_morphology_bank.js',
  'packets_grammar_bank.js',
  'packets_comp_passages.js',
  'packets_pathway_bank.js',
  'packets_pathway_deep_banks.js',
  'packets_pathway_expanded_modes.js',
  'packets_pathway_powerup.js',
  'packets_pathway_minibooks.js',
  'packets_pathway_soundwall.js',
  'packets_pathway_generators.js',
  'packets_pathway_engine.js',
  'packets_district_sync.js',
  'packets_mailbox_lite_turnin.js',
  'packet_pathway_builder.js',
  'packets-pathway.js',
];

function bootPathwayDom(hash = '', opts = {}) {
  const html = read('packets-pathway.html');
  const dom = new JSDOM(html, {
    url: 'https://packets.test/packets-pathway.html' + hash,
    runScripts: 'outside-only',
  });
  const w = dom.window;
  Object.defineProperty(w, 'crypto', { value: webcrypto, configurable: true });
  const fetchCalls = [];
  const downloads = [];
  w.fetch = async (url, init) => {
    fetchCalls.push({ url: String(url), init });
    if (typeof opts.onFetch === 'function') return opts.onFetch(String(url), init);
    return { ok: true, status: 200, text: async () => JSON.stringify({ ok: true }), json: async () => ({ ok: true }) };
  };
  w.Blob = class MockBlob {
    constructor(parts, blobOpts) {
      this._text = parts.join('');
      this.type = (blobOpts && blobOpts.type) || '';
    }
  };
  const blobStore = new Map();
  let blobSeq = 0;
  w.URL.createObjectURL = (blob) => {
    const u = 'blob:mock-' + (++blobSeq);
    blobStore.set(u, blob);
    return u;
  };
  w.URL.revokeObjectURL = () => {};
  w.HTMLAnchorElement.prototype.click = function () {
    const b = blobStore.get(this.href);
    downloads.push({ filename: this.download, text: b ? b._text : '', type: b ? b.type : '' });
  };
  if (opts.offline) {
    Object.defineProperty(w.navigator, 'onLine', { value: false, configurable: true });
  }
  for (const s of BOOT_SCRIPTS) w.eval(read(s));
  w.document.dispatchEvent(new w.Event('DOMContentLoaded'));
  return { dom, w, doc: w.document, fetchCalls, downloads };
}

function makeLiteMockServer() {
  const state = { sessions: {}, boxes: {}, seq: 0, bodies: [] };
  const mockFetch = async (_url, init) => {
    state.bodies.push(init.body);
    const body = JSON.parse(init.body);
    const reply = (obj) => ({ ok: true, status: 200, text: async () => JSON.stringify(obj), json: async () => obj });
    if (body.a === 'open') {
      if (body.admin !== ADMIN_TOKEN) return reply({ ok: false, e: 'not-admin' });
      state.sessions[body.c] = { k: body.k };
      state.boxes[body.c] = [];
      return reply({ ok: true, t: Date.now() });
    }
    if (body.a === 'join') {
      const s = state.sessions[body.c];
      if (!s) return reply({ ok: false, e: 'no-session' });
      if (s.k !== body.k) return reply({ ok: false, e: 'denied' });
      return reply({ ok: true, uid: 'mb-pathwaystudent01', pt: 'lp1_validparticipanttoken999999', t: Date.now() });
    }
    if (body.a === 'send') {
      if (!state.sessions[body.c]) return reply({ ok: false, e: 'no-session' });
      state.seq += 1;
      state.boxes[body.c].push([state.seq, { i: state.seq, f: body.uid, t: Date.now(), v: body.v }]);
      return reply({ ok: true, i: state.seq });
    }
    if (body.a === 'recv') {
      const since = parseInt(body.since, 10) || 0;
      const msgs = (state.boxes[body.c] || []).filter((m) => m[0] > since);
      return reply({ ok: true, b: { up: { n: state.seq, m: msgs, latest: state.seq } }, t: Date.now() });
    }
    return reply({ ok: false, e: 'bad-action' });
  };
  return { state, mockFetch };
}

async function waitFor(predicate, timeoutMs = 3000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    if (predicate()) return;
    await new Promise((r) => setTimeout(r, 15));
  }
  throw new Error('Timed out waiting for async UI condition');
}

describe('Literacy Pathway — Google Class Mailbox & Mailbox Lite Turn-In', () => {
  it('enforces accurate CSP, zero AI/WASM/HF directives, accurate proof-line file count (26), and dormant zero-fetch default', () => {
    const html = read('packets-pathway.html');
    const dom = new JSDOM(html);
    const doc = dom.window.document;

    const csp = doc.querySelector('meta[http-equiv="Content-Security-Policy"]')?.getAttribute('content') || '';
    expect(csp).toContain("script-src 'self'");
    expect(csp).toContain("connect-src 'self' http://localhost:* http://127.0.0.1:* https://script.google.com https://script.googleusercontent.com");
    expect(csp).not.toMatch(/huggingface|hf\.co|wasm-unsafe-eval|worker-src|unsafe-inline|unsafe-eval/);

    const scripts = [...doc.querySelectorAll('script[src]')].map((s) => s.getAttribute('src'));
    expect(scripts).toContain('packets_mailbox_lite_turnin.js');
    const icons = doc.querySelectorAll('link[rel="icon"]').length;
    const styles = doc.querySelectorAll('link[rel="stylesheet"]').length;
    expect(1 + icons + styles + scripts.length).toBe(26);
    expect(doc.getElementById('file-count')?.textContent.trim()).toBe('twenty-six');
    expect(doc.querySelector('.proof-body')?.textContent).toContain('packets_mailbox_lite_turnin.js');
    expect(doc.querySelector('[data-pw-mailbox-turnin="true"]')).toBeTruthy();
    dom.window.close();

    // Dormant zero-fetch default on normal boot (with no mailbox link)
    const booted = bootPathwayDom('#student=QuietOwl3&step=4');
    expect(booted.fetchCalls).toEqual([]);
    expect(booted.doc.getElementById('pw-zen-turnin').hidden).toBe(true);
    expect(booted.doc.getElementById('pw-mailbox-submit').disabled).toBe(true);
    booted.dom.window.close();
  });

  it('completes Mailbox Lite E2EE round-trip (encrypt -> send -> pollReturns decrypt -> packets_results_reader.js ingest) and scrubs #lite-turnin from hash', async () => {
    const server = makeLiteMockServer();
    const opened = await liteTurnIn.openSession({
      endpoint: SAMPLE_URL,
      adminToken: ADMIN_TOKEN,
      fetch: server.mockFetch,
    });
    const teacherLink = liteTurnIn.buildStudentTurnInUrl('https://packets.test/packets-pathway.html', opened);
    const liteHash = new URL(teacherLink).hash; // #lite-turnin=...

    // Combine benign display params + #lite-turnin= in URL fragment
    const booted = bootPathwayDom(liteHash + '&student=RiverFox4&step=4', { onFetch: server.mockFetch });
    const { doc, w, fetchCalls } = booted;

    // 1. Secret fragment is immediately scrubbed while benign display params remain
    expect(w.location.hash).not.toContain('lite-turnin');
    expect(w.location.hash).not.toContain(opened.roomKey);
    expect(w.location.hash).toContain('student=RiverFox4');
    expect(w.location.hash).toContain('step=4');

    // 2. Zero network calls on boot before explicit turn-in press!
    expect(fetchCalls).toEqual([]);

    // 3. Unobtrusive Zen bar 1-click pill is visible ONLY because a teacher mailbox link was loaded
    const zenBtn = doc.getElementById('pw-zen-turnin');
    expect(zenBtn.hidden).toBe(false);
    expect(doc.getElementById('pw-mailbox-summary').textContent).toContain(opened.code);
    expect(doc.getElementById('pw-mailbox-summary').textContent).not.toContain(opened.roomKey);

    // 4. Complete one practice item, then click 1-click Zen "Turn in session"
    const firstChoice = doc.querySelector('#pw-stage-host [data-pw-choice="0"]');
    if (firstChoice) firstChoice.click();
    zenBtn.click();

    await waitFor(() => /Turned in to Google Mailbox Lite/.test(doc.getElementById('pw-mailbox-status').textContent));
    expect(zenBtn.textContent).toContain('Turned in');

    // 5. Wire traffic is strictly E1. AES-GCM ciphertext — zero plaintext student code name or words
    const sendWire = server.state.bodies.filter((b) => JSON.parse(b).a === 'send').join('\n');
    expect(sendWire).toContain('"v":"E1.');
    expect(sendWire).not.toContain('RiverFox4');
    expect(sendWire).not.toContain('Guided Reading Pathway');

    // 6. Teacher polls & decrypts via AlloPacketMailboxLiteTurnIn.pollReturns -> parses cleanly in packets_results_reader.js!
    const polled = await liteTurnIn.pollReturns({
      endpoint: opened.endpoint,
      adminToken: ADMIN_TOKEN,
      code: opened.code,
      roomKey: opened.roomKey,
      since: 0,
      fetch: server.mockFetch,
    });
    expect(polled.items).toHaveLength(1);
    expect(polled.items[0].codeName).toBe('RiverFox4');
    expect(polled.items[0].ext).toBe('json');

    const parsed = await reader.read(polled.items[0].text, { name: polled.items[0].name });
    expect(parsed.ok).toBe(true);
    expect(parsed.sessions).toHaveLength(1);
    expect(parsed.sessions[0].learner).toBe('RiverFox4');
    expect(parsed.sessions[0].title).toContain('Guided Reading Pathway');
    expect(parsed.sessions[0].integrity).not.toBe('changed');
    expect(parsed.sessions[0].items.length).toBeGreaterThanOrEqual(1);
    booted.dom.window.close();
  });

  it('supports #mailbox=lite&url=...&code=...&key=... query-style hash and pasting a Mailbox Lite link in the UI', async () => {
    const server = makeLiteMockServer();
    const opened = await liteTurnIn.openSession({
      endpoint: DOMAIN_URL,
      adminToken: ADMIN_TOKEN,
      fetch: server.mockFetch,
    });
    const hash = '#student=CedarJay8&step=6&mailbox=lite&url=' + encodeURIComponent(opened.endpoint)
      + '&code=' + encodeURIComponent(opened.code) + '&key=' + encodeURIComponent(opened.roomKey);

    const booted = bootPathwayDom(hash, { onFetch: server.mockFetch });
    expect(booted.w.location.hash).not.toContain('key=');
    expect(booted.w.location.hash).not.toContain('url=');
    expect(booted.w.location.hash).not.toContain('mailbox=');
    expect(booted.w.location.hash).toContain('student=CedarJay8');
    expect(booted.fetchCalls).toEqual([]);

    booted.doc.getElementById('pw-mailbox-submit').click();
    await waitFor(() => /Turned in to Google Mailbox Lite/.test(booted.doc.getElementById('pw-mailbox-status').textContent));

    const polled = await liteTurnIn.pollReturns({
      endpoint: opened.endpoint,
      adminToken: ADMIN_TOKEN,
      code: opened.code,
      roomKey: opened.roomKey,
      since: 0,
      fetch: server.mockFetch,
    });
    expect(polled.items).toHaveLength(1);
    expect(polled.items[0].codeName).toBe('CedarJay8');
    booted.dom.window.close();

    // Also test pasting a full teacher link from packets-class.html into #pw-mailbox-link-input
    const cleanBoot = bootPathwayDom('#step=5', { onFetch: server.mockFetch });
    const linkFromClass = liteTurnIn.buildStudentTurnInUrl('https://packets.test/packets-open.html', opened);
    const inp = cleanBoot.doc.getElementById('pw-mailbox-link-input');
    inp.value = linkFromClass;
    cleanBoot.doc.getElementById('pw-mailbox-load-link').click();
    expect(inp.value).toBe(''); // Secret cleared from input after loading!
    expect(cleanBoot.doc.getElementById('pw-mailbox-submit').disabled).toBe(false);
    expect(cleanBoot.doc.getElementById('pw-zen-turnin').hidden).toBe(false);
    cleanBoot.dom.window.close();
  });

  it('submits Full Google Class Mailbox putsubmission chunks matching Code.gs & packets-results.html and scrubs #mb= / #mailbox=full', async () => {
    const futureExp = new Date(Date.now() + 86400000).toISOString();
    const mbToken = Buffer.from(JSON.stringify([SAMPLE_URL, FULL_PACK_ID, FULL_SECRET, futureExp])).toString('base64url');
    const receivedChunks = [];
    let attemptCount = 0;

    const booted = bootPathwayDom('#student=BirchFox9&step=6&mb=' + mbToken, {
      onFetch: async (url, init) => {
        attemptCount += 1;
        expect(url).toBe(SAMPLE_URL);
        expect(init.method).toBe('POST');
        expect(init.credentials).toBe('omit');
        expect(init.referrerPolicy).toBe('no-referrer');
        const body = JSON.parse(init.body);
        // Simulate a transient 'busy' response on the first request to verify automatic retry!
        if (attemptCount === 1) {
          return { ok: true, status: 200, text: async () => JSON.stringify({ ok: false, e: 'busy' }) };
        }
        receivedChunks.push(body);
        return {
          ok: true,
          status: 200,
          text: async () => JSON.stringify({ ok: true, filename: 'submission-BirchFox9-20261224-12345678.json' }),
        };
      },
    });

    // Hash scrubbed of mb= and secret
    expect(booted.w.location.hash).not.toContain('mb=');
    expect(booted.w.location.hash).not.toContain(FULL_SECRET);
    expect(booted.w.location.hash).toContain('student=BirchFox9');
    expect(booted.fetchCalls).toEqual([]);

    booted.doc.getElementById('pw-mailbox-submit').click();
    await waitFor(() => /Turned in to Google Class Mailbox/.test(booted.doc.getElementById('pw-mailbox-status').textContent));

    expect(attemptCount).toBe(2); // 1 transient busy + 1 successful retry
    expect(receivedChunks).toHaveLength(1);
    const req = receivedChunks[0];
    expect(req.a).toBe('putsubmission');
    expect(req.id).toBe(FULL_PACK_ID);
    expect(req.k).toBe(FULL_SECRET);
    expect(req.sid).toMatch(/^SUB-[0-9a-f-]{36}$/i);
    expect(req.part).toBe(1);
    expect(req.of).toBe(1);

    const submission = JSON.parse(req.data);
    expect(submission.kind).toBe('alloflow-take-home-submission');
    expect(submission.assignmentId).toBe(FULL_PACK_ID);
    expect(submission.studentName).toBe('BirchFox9');
    expect(submission.takeHomeResult.kind).toBe('alloflow-take-home-result');
    expect(submission.takeHomeResult.lessonId).toBe(FULL_PACK_ID);
    expect(submission.takeHomeResult.packet.id).toBe(FULL_PACK_ID);
    expect(submission.takeHomeResult.finishedAt).toBeTruthy();

    // Verify packets_results_reader.js unwraps and ingests the exact Drive submission JSON cleanly!
    const parsed = await reader.read(req.data, { name: 'submission-BirchFox9-20261224-12345678.json' });
    expect(parsed.ok).toBe(true);
    expect(parsed.sessions).toHaveLength(1);
    expect(parsed.sessions[0].learner).toBe('BirchFox9');
    expect(parsed.sessions[0].title).toContain('Guided Reading Pathway');
    booted.dom.window.close();
  });

  it('strictly validates https://script.google.com/.../exec endpoints and rejects arbitrary/non-Google URLs before any fetch', async () => {
    const booted = bootPathwayDom('#step=3');
    const api = booted.w.AlloReadingPathwayMailbox;
    const badUrls = [
      'https://evil.example.com/macros/s/abc/exec',
      'https://script.google.com.evil.com/macros/s/abc/exec',
      'http://script.google.com/macros/s/abc/exec',
      'https://script.google.com/macros/s/abc/exec?token=leak',
      'https://script.google.com/macros/s/abc/exec#frag',
      'https://script.google.com/macros/s/abc/dev',
      'javascript:alert(1)',
      'http://127.0.0.1:8080/exec',
    ];
    for (const bad of badUrls) {
      expect(api.validateEndpoint(bad).ok, bad).toBe(false);
      await expect(api.submitFullMailbox({
        endpoint: bad,
        packId: FULL_PACK_ID,
        secret: FULL_SECRET,
        resultObj: engine.buildTakeHomeResult(engine.createProfile({ learnerCode: 'Test1', startStep: 3 })),
        fetch: booted.w.fetch,
      })).rejects.toThrow(/script\.google\.com/);
    }
    expect(booted.fetchCalls).toEqual([]);

    // Passing a malicious URL via #mailbox=full hash must be rejected AND scrubbed with zero fetch
    booted.dom.window.close();
    const evilBoot = bootPathwayDom('#step=3&mailbox=full&url=' + encodeURIComponent('https://evil.example.com/exec') + '&packId=' + FULL_PACK_ID + '&secret=' + FULL_SECRET);
    expect(evilBoot.w.location.hash).not.toContain('evil');
    expect(evilBoot.w.location.hash).not.toContain(FULL_SECRET);
    expect(evilBoot.doc.getElementById('pw-mailbox-submit').disabled).toBe(true);
    expect(evilBoot.doc.getElementById('pw-mailbox-status').textContent).toContain('script.google.com');
    expect(evilBoot.fetchCalls).toEqual([]);
    evilBoot.dom.window.close();

    // Manual Full Class Mailbox entry rejects non-Google URLs and clears secret after valid connect
    const manualBoot = bootPathwayDom('#step=5');
    const doc = manualBoot.doc;
    doc.getElementById('pw-mailbox-mode').value = 'full';
    doc.getElementById('pw-mailbox-mode').dispatchEvent(new manualBoot.w.Event('change'));
    expect(doc.getElementById('pw-mailbox-full-fields').hidden).toBe(false);
    expect(doc.getElementById('pw-mailbox-lite-fields').hidden).toBe(true);

    doc.getElementById('pw-mailbox-url').value = 'https://evil.example.com/macros/s/abc/exec';
    doc.getElementById('pw-mailbox-pack-id').value = FULL_PACK_ID;
    doc.getElementById('pw-mailbox-secret').value = FULL_SECRET;
    doc.getElementById('pw-mailbox-apply-manual').click();
    expect(doc.getElementById('pw-mailbox-submit').disabled).toBe(true);
    expect(doc.getElementById('pw-mailbox-status').textContent).toContain('script.google.com');

    doc.getElementById('pw-mailbox-url').value = SAMPLE_URL;
    doc.getElementById('pw-mailbox-apply-manual').click();
    expect(doc.getElementById('pw-mailbox-submit').disabled).toBe(false);
    expect(doc.getElementById('pw-mailbox-secret').value).toBe(''); // Secret scrubbed from input field
    expect(doc.getElementById('pw-zen-turnin').hidden).toBe(false);
    expect(manualBoot.fetchCalls).toEqual([]);
    manualBoot.dom.window.close();
  });

  it('automatically downloads an offline JSON backup when offline and preserves Pathway DI flags & Oral WCPM in turn-in payloads', async () => {
    const key = liteTurnIn.generateRoomKey();
    const link = liteTurnIn.buildStudentTurnInUrl('https://packets.test/packets-pathway.html', {
      endpoint: SAMPLE_URL,
      code: 'M4K8P2',
      roomKey: key,
    });
    const booted = bootPathwayDom(new URL(link).hash + '&student=MapleCub2&step=6', { offline: true });
    booted.doc.getElementById('pw-mailbox-submit').click();

    await waitFor(() => booted.downloads.length === 1);
    expect(booted.fetchCalls).toEqual([]);
    expect(booted.downloads[0].filename).toBe('pathway-results-maplecub2.json');
    expect(booted.doc.getElementById('pw-mailbox-status').textContent).toContain('Offline right now');
    expect(booted.doc.getElementById('pw-mailbox-retry').hidden).toBe(false);

    // Backup JSON is directly ingestible by packets_results_reader.js
    const parsedBackup = await reader.read(booted.downloads[0].text, { name: booted.downloads[0].filename });
    expect(parsedBackup.ok).toBe(true);
    expect(parsedBackup.sessions[0].learner).toBe('MapleCub2');

    // Pure buildTurnInResult carries step, mastered skills, active minutes, Oral WCPM, DI flags, pseudonymous code name only
    const prof = engine.createProfile({ learnerCode: 'PineFinch5', startStep: 6 });
    prof.milestones[5].mastered = true;
    engine.recordActiveSeconds(prof, 300);
    engine.recordActiveSeconds(prof, 300);
    engine.recordOralReadingCheck(prof, { step: 6, passageTitle: 'Lake Path', wordsRead: 88, errors: 2, seconds: 60 });
    const item6 = bank.getItemsForStep(6)[0];
    const br = engine.createBranchState(item6, 1);
    engine.submitBranchChoice(br, item6, (item6.answer + 1) % 4);
    engine.submitBranchChoice(br, item6, (item6.guidedAnswer + 1) % 2);
    engine.recordOutcome(prof, item6, engine.submitBranchChoice(br, item6, (item6.microLesson.checkAnswer + 1) % 2));

    const payload = booted.w.AlloReadingPathwayMailbox.buildTurnInResult(engine, prof);
    expect(payload.learner).toBe('PineFinch5');
    expect(payload.pathwaySummary.currentStep).toBe(6);
    expect(payload.pathwaySummary.masteredSteps).toContain(5);
    expect(payload.pathwaySummary.activeMinutes).toBe(10);
    expect(payload.pathwaySummary.latestWcpm).toBe(86);
    expect(payload.pathwaySummary.needsTeacherCount).toBe(1);
    expect(payload.items.some((it) => it.activity === 'pathway_needs_teacher' && it.teachKind === 'needs_teacher')).toBe(true);
    expect(payload.items.some((it) => it.activity === 'pathway_oral_wcpm' && it.wcpm === 86)).toBe(true);

    const parsedRich = await reader.read(JSON.stringify(payload), { name: 'pathway-results-pinefinch5.json' });
    expect(parsedRich.ok).toBe(true);
    expect(parsedRich.sessions[0].learner).toBe('PineFinch5');
    expect(parsedRich.sessions[0].items.some((it) => it.activity === 'pathway_needs_teacher')).toBe(true);
    booted.dom.window.close();
  });
});
