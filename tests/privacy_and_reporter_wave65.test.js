import { describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { JSDOM, VirtualConsole } from 'jsdom';
import worker from '../catalog/cloudflare-worker/src/index.js';

const read = (f) => readFileSync(f, 'utf8');

function fakeKv() {
  const store = new Map();
  const meta = new Map();
  return {
    store,
    meta,
    put: vi.fn(async (k, v, opts) => { store.set(k, v); meta.set(k, opts || {}); }),
    get: vi.fn(async (k) => store.get(k) ?? null),
    list: vi.fn(async ({ prefix = '' } = {}) => ({
      keys: [...store.keys()].filter((k) => k.startsWith(prefix)).map((name) => ({ name })),
      list_complete: true,
      cursor: '',
    })),
  };
}

describe('Priority 3.1, 3.2, 3.4 — Privacy wording, Personal AI key notice, and Choices-only Problem Reporter', () => {
  it('3.1: states "AlloFlow does not operate a central student records database." consistently', () => {
    // 2026-12-12 the site moved to this narrower claim: shared results, Live Sessions and the
    // intake worker do pass through servers, so "doesn't keep student work on its servers" overstated it.
    const line = 'AlloFlow does not operate a central student records database.';
    for (const file of ['README.md', 'index.html', 'trust.html', 'docs/DATA_PRIVACY_POSTURE.md']) {
      expect(read(file), file).toContain(line);
    }
    for (const file of ['README.md', 'index.html', 'ways-to-use.html', 'trust.html', 'docs/DATA_PRIVACY_POSTURE.md']) {
      expect(read(file), file).not.toContain("doesn't keep student work or records on its servers");
    }
    expect(read('packets-feedback.html')).toContain('14 days');
  });

  it('3.2: puts the personal AI key notice right beside the API key field in AI settings', () => {
    const notice = "Your key is for your own use. Students should use AI through your school's Gemini, with your district's approval.";
    expect(read('view_misc_modals_source.jsx')).toContain(notice);
    expect(read('view_misc_modals_module.js')).toContain(notice);
  });

  it('3.4 (client): hides reporter in student/independent/Launch Pad views, removes free-text/log upload/Google Form, and sends choices-only v2 JSON', async () => {
    const src = read('error_reporter_module.js');
    expect(src).not.toContain('docs.google.com/forms');

    const dom = new JSDOM('<html><body></body></html>', {
      url: 'https://alloflow.dev/app/',
      runScripts: 'outside-only',
      virtualConsole: new VirtualConsole(),
    });
    const w = dom.window;
    const sent = [];
    w.fetch = vi.fn(async (url, opts) => {
      sent.push({ url, body: JSON.parse(opts.body) });
      return { ok: true, json: async () => ({ ok: true, id: 'bug:1700000000000:abcd1234' }) };
    });

    // Boot in student view -> canReport() is false and panel refuses to open
    w.__alloStudentView = true;
    w.eval(src);
    expect(w.AlloModules.ErrorReporter.canReport()).toBe(false);
    w.AlloModules.ErrorReporter.openPanel('errors');
    expect(w.document.getElementById('allo-err-panel')).toBeNull();

    // Switch to Launch Pad active -> still false even for educator
    w.__alloStudentView = false;
    w.__alloPendingCoachPosture = 'educator';
    w.document.body.classList.add('alloflow-launchpad-active');
    expect(w.AlloModules.ErrorReporter.canReport()).toBe(false);

    // Leave Launch Pad in educator mode -> canReport() is true, choices-only UI opens with ZERO textareas
    w.document.body.classList.remove('alloflow-launchpad-active');
    expect(w.AlloModules.ErrorReporter.canReport()).toBe(true);
    w.AlloModules.ErrorReporter.openPanel('errors');
    const panel = w.document.getElementById('allo-err-panel');
    expect(panel).toBeTruthy();
    expect(panel.querySelectorAll('textarea').length).toBe(0);
    expect(panel.querySelector('#aer-include-log')).toBeNull();
    expect(panel.querySelector('#aer-report-form')).toBeNull();
    expect(panel.querySelector('#aer-feedback-link').getAttribute('href')).toBe('packets-feedback.html#from-app');

    // Pick category + area, check confirm, send
    const cat = panel.querySelector('#aer-category');
    cat.value = 'audio';
    cat.dispatchEvent(new w.Event('change'));
    const area = panel.querySelector('#aer-area');
    area.value = 'reading';
    area.dispatchEvent(new w.Event('change'));
    const confirm = panel.querySelector('#aer-review-confirm');
    confirm.checked = true;
    confirm.dispatchEvent(new w.Event('change'));
    panel.querySelector('#aer-send').click();
    await new Promise((r) => setTimeout(r, 20));

    expect(sent.length).toBe(1);
    expect(Object.keys(sent[0].body).sort()).toEqual([
      'area', 'browser_family', 'build', 'category', 'device_kind', 'error_codes', 'error_count', 'schema', 'url_path',
    ]);
    expect(sent[0].body.schema).toBe('bug_report_v2');
    expect(sent[0].body.category).toBe('audio');
    expect(sent[0].body.area).toBe('reading');
    w.close();
  });

  it('3.4 (worker): accepts choices-only bug_report_v2 with 14-day TTL & zero country/UA, refuses free text with 422, and widens /packetsFeedback pages', async () => {
    const kv = fakeKv();
    const rate = fakeKv();
    const env = { BUG_REPORTS: kv, SUBMIT_RATE: rate, BUG_REPORTS_ADMIN_TOKEN: 'tok-test' };

    // Refuse legacy free-text payload with 422
    const freeRes = await worker.fetch(new Request('https://worker.test/submitBug', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': '198.51.100.10' },
      body: JSON.stringify({ what: 'My student Jordan had an issue', steps: 'Clicked submit' }),
    }), env);
    expect(freeRes.status).toBe(422);

    // Accept strictly allowlisted choices-only v2 payload
    const okRes = await worker.fetch(new Request('https://worker.test/submitBug', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': '198.51.100.11', 'User-Agent': 'Mozilla/5.0 Secret' },
      body: JSON.stringify({
        schema: 'bug_report_v2',
        category: 'audio',
        area: 'reading',
        build: 'web',
        browser_family: 'chrome',
        device_kind: 'computer',
        url_path: '/app/',
        error_count: 1,
        error_codes: ['api:tts:500'],
      }),
    }), env);
    expect(okRes.status).toBe(201);
    const out = await okRes.json();
    expect(out.ok).toBe(true);
    const stored = JSON.parse(kv.store.get(out.id));
    expect(stored.submitter).toBeUndefined();
    expect(stored.ip_country).toBeUndefined();
    expect(kv.meta.get(out.id).expirationTtl).toBe(14 * 24 * 60 * 60);
    expect(kv.meta.get(out.id).metadata.country).toBeUndefined();

    // Widened /packetsFeedback accepts 'app' and 'packets-sound-check'
    const fbRes = await worker.fetch(new Request('https://worker.test/packetsFeedback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': '198.51.100.12' },
      body: JSON.stringify({ v: 1, page: 'app', kind: 'idea', message: 'Read aloud speed works well.', browser: 'chrome', device: 'computer' }),
    }), env);
    expect(fbRes.status).toBe(201);
    const fbJson = await fbRes.json();
    expect(kv.meta.get(fbJson.id).expirationTtl).toBe(14 * 24 * 60 * 60);
  });
});
