import { describe, it, expect, vi } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { webcrypto } from 'node:crypto';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

const site = require('../dev-tools/build_packets_site.cjs');
const domainPortalGen = require('../dev-tools/build_domain_portal_module.cjs');
const mailboxLiteGen = require('../dev-tools/build_mailbox_lite_module.cjs');
const classDraft = require('../packets_class_draft.js');

function parseHeaderBlocks(text) {
  const blocks = new Map();
  let cur = null;
  for (const raw of text.split(/\r?\n/)) {
    const t = raw.trim();
    if (!t || t.startsWith('#')) continue;
    if (!/^\s/.test(raw)) {
      cur = t;
      if (!blocks.has(cur)) blocks.set(cur, []);
      continue;
    }
    if (cur) blocks.get(cur).push(t);
  }
  return blocks;
}

describe('Packets engineering & security Quick Wins (2026-12-18)', () => {
  it('awaits async render() in packets-lesson.js showRosterPicker() so picking a code name mounts srcdoc cleanly', async () => {
    const html = read('packets-lesson.html');
    const dom = new JSDOM(html, {
      url: 'https://packets.example.test/packets-lesson.html#roster',
      runScripts: 'outside-only',
    });
    const w = dom.window;
    w.AlloPacketClass = {
      codeValid: (c) => typeof c === 'string' && c.length > 0,
      focus: { blending: 'Blending' },
    };
    w.AlloPacketBuilder = {
      withCodeName: (docHtml, code) => docHtml.replace('__CODE__', code),
    };
    w.AlloWordSoundsTakeHome = {
      sha256: () => ({ hex: '0123456789abcdef' }),
      buildHtml: () => '<!doctype html><html><head><title>Lesson</title></head><body>__CODE__</body></html>',
    };
    w.createWordSoundsCore = () => ({});
    w.AlloPacketStationBilingual = {};
    w.AlloPacketClassMailbox = {
      open: async (fragment) => {
        if (fragment === '#roster') {
          return {
            kind: 'class-roster',
            pin: '',
            entries: [{ code: 'BlueHeron7', fragment: '#student-blueheron7' }],
          };
        }
        return {
          lesson: {
            lessonId: 'les-1',
            revision: 'r1',
            classCode: 'BlueHeron7',
            blocks: [{ activity: 'blending', items: ['cat'] }],
            homeLanguages: [],
          },
          submit: null,
          submitLite: null,
        };
      },
    };

    const script = read('packets-lesson.js');
    w.eval(script);

    await new Promise((r) => setTimeout(r, 20));
    const btn = w.document.querySelector('#roster-choices button');
    expect(btn).toBeTruthy();
    expect(btn.textContent).toBe('BlueHeron7');

    btn.click();
    await new Promise((r) => setTimeout(r, 20));

    const frame = w.document.querySelector('iframe');
    expect(frame).toBeTruthy();
    expect(frame.getAttribute('sandbox')).toBe('allow-scripts allow-downloads');
    expect(frame.srcdoc).toContain('packet-store-snapshot');
    expect(frame.srcdoc).toContain('BlueHeron7');
    dom.window.close();
  });

  it('revalidates unversioned JS/CSS assets while keeping immutable shards unchanged', () => {
    const rootBlocks = parseHeaderBlocks(read('_headers'));
    for (const rule of ['/packets*.js', '/packets*.css', '/packet_*.js', '/word_sounds_*.js']) {
      expect(rootBlocks.get(rule) || [], rule).toContain('Cache-Control: public, max-age=0, must-revalidate');
      expect(rootBlocks.get(rule) || [], rule).not.toContain('Cache-Control: public, max-age=86400, stale-while-revalidate=604800');
    }
    for (const shard of ['/packets_vocab/*', '/packets_vocab_ext/*', '/packets_cat_pools/*', '/word_sounds_symbols/*', '/packets_meaning_audio/*']) {
      expect(rootBlocks.get(shard) || [], shard).toContain('Cache-Control: public, max-age=31536000, immutable');
    }

    const siteBlocks = parseHeaderBlocks(site.headersText(['packets.html']));
    expect(siteBlocks.get('/*.js') || []).toContain('Cache-Control: public, max-age=0, must-revalidate');
    expect(siteBlocks.get('/*.css') || []).toContain('Cache-Control: public, max-age=0, must-revalidate');
    expect(siteBlocks.get('/word_audio_shards/*') || []).toContain('Cache-Control: public, max-age=31536000, immutable');
  });

  it('replaces window.prompt with a CSP-safe masked passphrase dialog in packets-results.html / .js', async () => {
    const resultsHtml = read('packets-results.html');
    const resultsJs = read('packets-results.js');

    expect(resultsJs).not.toMatch(/\bwindow\.prompt\s*\(/);
    expect(resultsJs).toMatch(/function _safeJsonParse\(raw\)[\s\S]{0,280}__proto__/);
    expect(resultsJs).toMatch(/unlockResultsBundleText[\s\S]{0,240}_safeJsonParse\(/);

    const dom = new JSDOM(resultsHtml, {
      url: 'https://packets.example.test/packets-results.html',
      runScripts: 'outside-only',
    });
    const doc = dom.window.document;
    const dialog = doc.getElementById('results-vault-dialog');
    const input = doc.getElementById('results-vault-input');
    const toggle = doc.getElementById('results-vault-toggle');
    const submit = doc.getElementById('results-vault-submit');
    const cancel = doc.getElementById('results-vault-cancel');
    expect(dialog).toBeTruthy();
    expect(input && input.getAttribute('type')).toBe('password');
    expect(toggle && toggle.getAttribute('aria-pressed')).toBe('false');
    expect(submit && cancel).toBeTruthy();
    expect(dialog.getAttribute('hidden')).not.toBeNull();
    expect(resultsHtml).not.toMatch(/\son[a-z]+\s*=/i);
    expect(resultsHtml).not.toMatch(/style\s*=/i);

    const csp = doc.querySelector('meta[http-equiv="Content-Security-Policy"]').getAttribute('content');
    expect(csp).toContain("connect-src 'none'");
    expect(csp).not.toContain('unsafe-inline');

    // Verify dialog runs cleanly inside packets-results.js (Show/Hide toggle, Escape cancel, focus return, clear value)
    if (!dom.window.crypto) dom.window.crypto = webcrypto;
    dom.window.eval(read('packets_results_reader.js'));
    dom.window.eval(read('packets_followup.js'));
    dom.window.eval(resultsJs);

    // Pre-seed a fake vault so saveLockedBundle opens the dialog immediately without dynamic script loading
    dom.window.AlloPacketQrCrypto = {};
    dom.window.AlloRTIVault = {
      checkPassphrase: (p) => ({ ok: String(p).length >= 10, message: 'Too short.' }),
      create: vi.fn(async () => ({ session: { id: 's1' }, recoveryCode: 'ABCD-EFGH-JKLM-NPQR-STVW' })),
      lock: vi.fn(() => ({ kind: 'packets-rti-locked/1' })),
    };

    const lockBox = doc.getElementById('lock-bundle');
    const saveBtn = doc.getElementById('save-bundle');
    expect(lockBox && saveBtn).toBeTruthy();
    lockBox.checked = true;
    saveBtn.focus();
    saveBtn.click();

    await new Promise((r) => setTimeout(r, 20));
    expect(dialog.hidden).toBe(false);
    expect(input.type).toBe('password');

    toggle.click();
    expect(input.type).toBe('text');
    expect(toggle.getAttribute('aria-pressed')).toBe('true');

    input.value = 'secret-passphrase-123';
    dialog.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    await new Promise((r) => setTimeout(r, 20));

    expect(dialog.hidden).toBe(true);
    expect(input.value).toBe('');
    expect(input.type).toBe('password');
    expect(toggle.getAttribute('aria-pressed')).toBe('false');
    expect(doc.activeElement).toBe(saveBtn);
    expect(dom.window.AlloRTIVault.create).not.toHaveBeenCalled();

    // Inspect what reaches the vault, including nested keys, through each JSON parser.
    const files = doc.getElementById('files');
    const unlock = vi.fn(async () => { throw new Error('Invalid test bundle'); });
    dom.window.AlloRTIVault.unlock = unlock;
    const raw = '{"kind":"packets-rti-locked/1","__proto__":{"polluted":true},"data":{"prototype":1,"constructor":2,"value":3}}';
    for (const useHelper of [false, true]) {
      if (useHelper) dom.window.eval(read('packets_studio_helpers.js'));
      const file = new dom.window.File([raw], 'locked.json', { type: 'application/json' });
      Object.defineProperty(files, 'files', { configurable: true, value: [file] });
      files.dispatchEvent(new dom.window.Event('change'));
      await vi.waitFor(() => expect(dialog.hidden).toBe(false));
      input.value = 'test-passphrase';
      submit.click();
      await vi.waitFor(() => expect(unlock).toHaveBeenCalledTimes(1));
      const parsed = unlock.mock.calls[0][0];
      expect(Object.keys(parsed).sort()).toEqual(['data', 'kind']);
      expect(Object.keys(parsed.data)).toEqual(['value']);
      expect(parsed.data.value).toBe(3);
      expect(input.value).toBe('');
      unlock.mockClear();
    }

    dom.window.close();
  });

  it('hardens packets-class.js, packets_class_draft.js, and packets-rti.js JSON parsing and mailbox remember cleanup', () => {
    const classJs = read('packets-class.js');
    const rtiJs = read('packets-rti.js');
    const draftJs = read('packets_class_draft.js');

    // Unchecking the active connection must remove its token from both stores,
    // without deleting another teacher's independently saved connection.
    const { window } = new JSDOM(read('packets-class.html'), {
      url: 'https://packets.example.test/packets-class.html', runScripts: 'outside-only'
    });
    try {
      const doc = window.document, storage = window.localStorage;
      for (const script of doc.querySelectorAll('script[src^="packets_class"],script[src="packets_studio_helpers.js"],script[src="packets-class.js"]')) {
        window.eval(read(script.getAttribute('src')));
      }
      const keys = ['alloflow-packets-mailbox/1', 'alloflow-packets-mailbox-lite/1'];
      const url = 'https://script.google.com/macros/s/sample/exec';
      const saved = JSON.stringify({v:1, url, token:'T'.repeat(30)});
      const other = JSON.stringify({v:1, url:url.replace('sample','second'), token:'U'.repeat(30)});
      doc.getElementById('endpoint').value = url;
      const remember = doc.getElementById('mb-remember');
      for (const pair of [[saved,saved], [saved,other], [other,saved], ['{bad',saved]]) {
        keys.forEach((key,i) => storage.setItem(key, pair[i]));
        remember.checked = true;
        remember.click();
        expect(remember.checked).toBe(false);
        expect(keys.map(key => storage.getItem(key))).toEqual(pair.map(value => value === saved ? null : value));
      }
    } finally { window.close(); }
    // Tightened mailbox URL regex matching packets_class_mailbox.js
    expect(classJs).toContain('const MAILBOX_URL_RE = /^https:\\/\\/script\\.google\\.com\\/(?:a\\/macros\\/([A-Za-z0-9.-]+)\\/|macros\\/)s\\/[A-Za-z0-9_-]+\\/exec$/;');
    expect(classJs).not.toContain('const keepable = (url, token) => /^https:\\/\\/script\\.google\\.com\\/\\S+\\/exec$/');
    // Revivers present at all updated JSON.parse sites
    expect(classJs).toContain("parseJsonSafe(readStorage(key, ''), null)");
    expect(classJs).toContain("parseJsonSafe(localStorage.getItem(key) || '', null)");
    expect(classJs).toContain("const safeJsonReviver = (k, v) => (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v;");
    expect(classJs.match(/JSON\.parse\([^\n]+?\)/g)).toEqual(['JSON.parse(raw, safeJsonReviver)']);
    expect(rtiJs).toContain('data = parseJsonStrict(await file.text())');
    expect(rtiJs).toContain('sh.safeJsonParse(raw, { throwOnError: true })');
    expect(rtiJs).toContain("JSON.parse(String(raw || '').replace(/^\\uFEFF/, ''), (k, v) => (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v)");
    expect(draftJs).toMatch(/JSON\.parse\(raw\.trimStart\(\), \(k, v\) =>/);

    // Functional check: packets_class_draft.decode passes a reviver that strips __proto__ / constructor / prototype
    const parseSpy = vi.spyOn(JSON, 'parse');
    expect(() => classDraft.decode('{"kind":"alloflow-packets-lesson-draft","version":1,"title":"Test","__proto__":{"polluted":true},"constructor":{"bad":1},"prototype":{"bad":2}}')).toThrow();
    expect(parseSpy).toHaveBeenCalledTimes(1);
    const reviver = parseSpy.mock.calls[0][1];
    expect(typeof reviver).toBe('function');
    expect(reviver('__proto__', { polluted: true })).toBeUndefined();
    expect(reviver('constructor', { bad: 1 })).toBeUndefined();
    expect(reviver('prototype', { bad: 2 })).toBeUndefined();
    expect(reviver('title', 'Test')).toBe('Test');
    expect(Object.prototype.polluted).toBeUndefined();
    parseSpy.mockRestore();
  });

  it('keeps generated domain portal and Mailbox Lite modules in sync with hardened source guards', () => {
    expect(read('packets_domain_portal_source.js')).toBe(domainPortalGen.buildSourceModuleText());
    expect(read('packets_mailbox_lite_source.js')).toBe(mailboxLiteGen.buildSourceModuleText());

    const portal = require('../packets_domain_portal_source.js');
    expect(portal.indexHtml).toContain("ev.origin !== 'null'");
    expect(portal.indexHtml).toContain('PORTAL_MAX_SUBMIT_CHARS = 2 * 1024 * 1024');
    expect(portal.indexHtml).toContain('sanitizePortalFileName');
    expect(portal.indexHtml).toContain('isAllowedPortalMime');
    expect(portal.indexHtml).toContain('portalSubmitInFlight');

    const lite = require('../packets_mailbox_lite_source.js');
    expect(lite.codeGs).toContain('var MAX_POST_CHARS = 12 * 1024 * 1024;');
    expect(lite.codeGs).not.toContain('var MAX_POST_CHARS = 40 * 1024 * 1024;');
    // Full session_mailbox Code.gs stays untouched
    expect(read('apps_script/session_mailbox/Code.gs')).toContain('var MAX_POST_CHARS = 40 * 1024 * 1024;');

    // Functional check on embedded domain portal message listener (rejects foreign origin, oversized text, bad MIME)
    const dom = new JSDOM(portal.indexHtml, {
      url: 'https://script.google.com/a/macros/example.test/s/abc/exec',
      runScripts: 'outside-only',
    });
    const w = dom.window;
    const putPortalSubmission = vi.fn();
    const runner = {
      withSuccessHandler(fn) { this._ok = fn; return this; },
      withFailureHandler(fn) { this._err = fn; return this; },
      getPortalPack() {
        this._ok({ ok: true, packId: 'PK-1', kind: 'html', data: '<!doctype html><html><body>Hi</body></html>' });
      },
      putPortalSubmission(...args) { putPortalSubmission(...args); },
    };
    w.google = { script: { run: runner } };
    const inlineScript = w.document.querySelector('script').textContent;
    w.eval(inlineScript);

    w.document.getElementById('pack-id').value = 'PK-1';
    w.document.getElementById('pack-key').value = 'secret-key-1234';
    w.document.getElementById('open-btn').click();

    const frame = w.document.getElementById('player-frame');
    expect(frame.hidden).toBe(false);

    // 1. Foreign origin rejected
    w.dispatchEvent(new w.MessageEvent('message', {
      source: frame.contentWindow,
      origin: 'https://evil.example',
      data: { kind: 'alloflow-packet-save', name: 'r.csv', text: 'alloflow-packet-result/1', type: 'text/csv' },
    }));
    expect(putPortalSubmission).not.toHaveBeenCalled();

    // 2. Disallowed MIME rejected
    w.dispatchEvent(new w.MessageEvent('message', {
      source: frame.contentWindow,
      origin: 'null',
      data: { kind: 'alloflow-packet-save', name: 'r.csv', text: 'alloflow-packet-result/1', type: 'text/html' },
    }));
    expect(putPortalSubmission).not.toHaveBeenCalled();

    // 3. Oversized payload rejected
    w.dispatchEvent(new w.MessageEvent('message', {
      source: frame.contentWindow,
      origin: 'null',
      data: { kind: 'alloflow-packet-save', name: 'r.csv', text: 'x'.repeat(2 * 1024 * 1024 + 1), type: 'text/csv' },
    }));
    expect(putPortalSubmission).not.toHaveBeenCalled();

    // 4. Valid save accepted, then rapid duplicate blocked by in-flight guard
    w.dispatchEvent(new w.MessageEvent('message', {
      source: frame.contentWindow,
      origin: 'null',
      data: { kind: 'alloflow-packet-save', name: '../bad:name?.csv', text: 'alloflow-packet-result/1', type: 'text/csv;charset=utf-8' },
    }));
    w.dispatchEvent(new w.MessageEvent('message', {
      source: frame.contentWindow,
      origin: 'null',
      data: { kind: 'alloflow-packet-save', name: 'r2.csv', text: 'alloflow-packet-result/1', type: 'text/csv' },
    }));
    expect(putPortalSubmission).toHaveBeenCalledTimes(1);
    dom.window.close();
  });

  it('wires quick wins test in verify.yml and pure-Node plan script in package.json', () => {
    const pkg = JSON.parse(read('package.json'));
    expect(pkg.scripts['check:packets-plan']).toContain('build_packets_site.cjs --plan');
    const wf = read('.github/workflows/verify.yml');
    expect(wf).toContain('tests/packets_quick_wins_2026_12_18.test.js');
  });
});
