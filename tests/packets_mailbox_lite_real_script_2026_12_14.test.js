// 2026-12-14: does Packets live turn-in work with the script it tells a teacher to deploy?
//  - "Generate Mailbox Lite script" on the class page read a part of the bundle under a name the bundle does not
//    have (appsscriptJson; the bundle says manifestJson), so it always answered "bundle is not loaded".
//  - The Packets client was only ever tested against a hand-written stand-in server. Here it talks to the real
//    Code.gs of the bundle the page loads, run with Google's services simulated (as tests/mailbox_lite.test.js does).
import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import { createHmac, randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { JSDOM } from 'jsdom';
import { indexOfOrThrow } from './helpers/anchored_slice.js';

const require = createRequire(import.meta.url);
const bundle = require('../packets_mailbox_lite_source.js');
const lite = require('../packets_mailbox_lite_turnin.js');
const URL_OK = 'https://script.google.com/macros/s/AKfycbRealScriptCheck/exec';

// The generated Code.gs, deployed: a fetch() that runs its doPost.
function deployed(codeGs) {
  const cache = new Map(), props = new Map();
  const context = {
    Date: { now: Date.now },
    CacheService: { getScriptCache: () => ({
      get: (k) => cache.get(k) ?? null, put: (k, v) => cache.set(k, v),
      remove: (k) => cache.delete(k), removeAll: (keys) => keys.forEach((k) => cache.delete(k)),
      getAll: (keys) => Object.fromEntries(keys.filter((k) => cache.has(k)).map((k) => [k, cache.get(k)])),
    }) },
    PropertiesService: { getScriptProperties: () => ({
      getProperty: (k) => props.get(k) ?? null, setProperty: (k, v) => props.set(k, v),
      getProperties: () => Object.fromEntries(props), deleteProperty: (k) => props.delete(k),
    }) },
    LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock() {} }) },
    Utilities: { getUuid: randomUUID, computeHmacSha256Signature: (s, k) => createHmac('sha256', k).update(s).digest(),
      base64EncodeWebSafe: (b) => b.toString('base64url') },
    ContentService: { MimeType: { JSON: 'json' }, createTextOutput: (s) => ({ setMimeType: () => JSON.parse(s) }) },
  };
  vm.runInNewContext(codeGs, context);
  const wire = [];
  const fetch = async (_url, opts) => {
    wire.push(String(opts.body));
    const answer = context.doPost({ postData: { contents: String(opts.body) } });
    return { ok: true, status: 200, text: async () => JSON.stringify(answer), json: async () => answer };
  };
  return { fetch, wire };
}

// The class page's panel, with the real bundle, and one press of "Generate Mailbox Lite script".
function generateOnPage() {
  const html = readFileSync('packets-class.html', 'utf8');
  const start = indexOfOrThrow(html, '<details id="lite-turnin-panel">');
  const panel = html.slice(start, indexOfOrThrow(html, '<p class="small">Want to copy saved files', { from: start }));
  const dom = new JSDOM('<!doctype html><body>' + panel + '</body>', { url: 'https://example.org/packets-class.html', runScripts: 'outside-only' });
  const w = dom.window;
  Object.defineProperty(w, 'crypto', { configurable: true, value: globalThis.crypto });
  let copied = '';
  Object.defineProperty(w.navigator, 'clipboard', { configurable: true, value: { writeText: async (text) => { copied = text; } } });
  w.eval(readFileSync('packets_mailbox_lite_source.js', 'utf8'));
  w.eval(readFileSync('packets_mailbox_lite_turnin.js', 'utf8'));
  const d = w.document;
  w.AlloPacketMailboxLiteTurnIn.mountTeacherPanel(d);   // the page does this itself once it has loaded
  d.getElementById('lite-gen-script').click();
  return { w, d, copied: () => copied };
}

describe('the class page makes a Mailbox Lite script a teacher can deploy', () => {
  it('the bundle the page loads has the script and its zero-permission settings file', () => {
    expect(bundle.codeGs).toContain("var PRECONFIGURED_ADMIN_TOKEN = '';");
    expect(JSON.parse(bundle.manifestJson).oauthScopes).toEqual([]);
  });

  it('Generate fills in a private token, writes it into the script, and turns the two Copy buttons on', async () => {
    const page = generateOnPage();
    const token = page.d.getElementById('lite-owner').value;
    expect(token).toMatch(/^lite1_[a-f0-9]{40}$/);
    expect(page.d.getElementById('lite-script-status').textContent).not.toContain('not loaded');
    expect(page.d.getElementById('lite-copy-code').disabled).toBe(false);
    expect(page.d.getElementById('lite-copy-manifest').disabled).toBe(false);
    page.d.getElementById('lite-copy-code').click();
    await new Promise((r) => setTimeout(r, 20));
    expect(page.copied()).toContain("var PRECONFIGURED_ADMIN_TOKEN = '" + token + "';");
    page.d.getElementById('lite-copy-manifest').click();
    await new Promise((r) => setTimeout(r, 20));
    expect(JSON.parse(page.copied()).oauthScopes).toEqual([]);
    page.w.close();
  });
});

describe('Packets live turn-in against the real generated script', () => {
  it('opens a room, takes one encrypted student result, hands it to the teacher, and closes', async () => {
    const page = generateOnPage();
    const token = page.d.getElementById('lite-owner').value;
    page.d.getElementById('lite-copy-code').click();
    await new Promise((r) => setTimeout(r, 20));
    const server = deployed(page.copied());
    page.w.close();

    const opened = await lite.openSession({ endpoint: URL_OK, adminToken: token, fetch: server.fetch });
    expect(opened.code).toMatch(/^[A-Z0-9]{4,8}$/);
    const result = JSON.stringify({ learner: 'Cedar-14', activity: 'maze', correct: 9, total: 10 });
    const sent = await lite.sendStudentResult({ endpoint: opened.endpoint, code: opened.code, roomKey: opened.roomKey,
      file: { name: 'Cedar-14-week1.json', type: 'application/json', text: result }, fetch: server.fetch });
    expect(sent.ok).toBe(true);
    // Nothing readable crossed the wire: the script only ever held an encrypted box.
    expect(server.wire.join('\n')).not.toContain('Cedar-14');

    const polled = await lite.pollReturns({ endpoint: opened.endpoint, adminToken: token, code: opened.code, roomKey: opened.roomKey, since: 0, fetch: server.fetch });
    expect(polled.items).toHaveLength(1);
    expect(polled.items[0].codeName).toBe('Cedar-14');
    expect(polled.items[0].text).toBe(result);
    expect(await lite.closeSession({ endpoint: opened.endpoint, adminToken: token, code: opened.code, fetch: server.fetch })).toBe(true);
  });

  it('refuses a wrong token, and a student link for a room that was never opened', async () => {
    const page = generateOnPage();
    page.d.getElementById('lite-copy-code').click();
    await new Promise((r) => setTimeout(r, 20));
    const server = deployed(page.copied());
    page.w.close();
    await expect(lite.openSession({ endpoint: URL_OK, adminToken: 'lite1_' + 'f'.repeat(40), fetch: server.fetch })).rejects.toThrow();
    const roomKey = await lite.generateRoomKey();
    await expect(lite.sendStudentResult({ endpoint: URL_OK, code: 'NOROOM', roomKey,
      file: { name: 'x.json', type: 'application/json', text: '{}' }, fetch: server.fetch })).rejects.toThrow();
  });
});

describe('Test connection says which part is wrong, before class', () => {
  const token = 'lite1_' + 'c'.repeat(40);
  const withToken = () => deployed(bundle.codeGs.replace("var PRECONFIGURED_ADMIN_TOKEN = '';", "var PRECONFIGURED_ADMIN_TOKEN = '" + token + "';"));

  it('a deployed script with the right token: connected, with its version', async () => {
    const ok = await lite.testConnection({ endpoint: URL_OK, adminToken: token, fetch: withToken().fetch });
    expect(ok).toMatchObject({ ok: true, endpoint: URL_OK });
    expect(ok.version).toBeGreaterThanOrEqual(35);
  });

  it('a wrong token, a script pasted without a token, an address that is not a Mailbox Lite, and nothing there at all', async () => {
    await expect(lite.testConnection({ endpoint: URL_OK, adminToken: 'lite1_' + 'f'.repeat(40), fetch: withToken().fetch })).rejects.toThrow(/did not accept this token/);
    await expect(lite.testConnection({ endpoint: URL_OK, adminToken: token, fetch: deployed(bundle.codeGs).fetch })).rejects.toThrow(/has no token inside it/);
    const fullMailbox = async () => ({ ok: true, status: 200, text: async () => JSON.stringify({ ok: true, v: 30 }) });
    await expect(lite.testConnection({ endpoint: URL_OK, adminToken: token, fetch: fullMailbox })).rejects.toThrow(/not a Mailbox Lite script/);
    const signInPage = async () => ({ ok: true, status: 200, text: async () => '<!doctype html><title>Sign in</title>' });
    await expect(lite.testConnection({ endpoint: URL_OK, adminToken: token, fetch: signInPage })).rejects.toThrow(/Could not reach that address/);
    await expect(lite.testConnection({ endpoint: 'https://example.org/exec', adminToken: token, fetch: signInPage })).rejects.toThrow();
    await expect(lite.testConnection({ endpoint: URL_OK, adminToken: '', fetch: signInPage })).rejects.toThrow(/Enter your private token/);
  });

  it('the panel offers the steps in order, the test, and a connection file, and keeps every control the script wires', () => {
    const html = readFileSync('packets-class.html', 'utf8');
    const start = indexOfOrThrow(html, '<details id="lite-turnin-panel">');
    const panel = html.slice(start, indexOfOrThrow(html, '<p class="small">Want to copy saved files', { from: start }));
    const order = ['Set up your Mailbox Lite, or update it', 'id="lite-gen-script"', 'id="lite-copy-code"', 'https://script.new', 'Deploy it.', 'id="lite-copy-manifest"', 'id="lite-endpoint"', 'id="lite-owner"', 'id="lite-folder-pick"', 'id="lite-test"', 'id="lite-start"', 'id="lite-status"', 'id="lite-active-box"'];
    const at = order.map((part) => panel.indexOf(part));
    expect(at.every((i) => i >= 0)).toBe(true);
    expect(at.slice().sort((a, b) => a - b)).toEqual(at);
    for (const id of ['lite-save-conn', 'lite-load-conn', 'lite-conn-file', 'lite-use-saved', 'lite-folder-reconnect', 'lite-stop', 'lite-check-now', 'lite-copy-link', 'lite-received-list']) expect(panel).toContain('id="' + id + '"');
    // Said in plain words: the permission detail sits only in the part for school IT.
    expect(panel.slice(0, indexOfOrThrow(panel, 'Optional for school IT'))).not.toMatch(/oauthScopes|AES-256|zero-scope|relay/);
  });
});

// Remember this mailbox on this computer (owner, 2026-12-14): off unless the teacher turns it on, and gone when turned off.
const LITE_KEY = 'alloflow-packets-mailbox-lite/1';
function litePanel(seed, otherSeed) {
  const html = readFileSync('packets-class.html', 'utf8');
  const start = indexOfOrThrow(html, '<details id="lite-turnin-panel">');
  const panel = html.slice(start, indexOfOrThrow(html, '<p class="small">Want to copy saved files', { from: start }));
  const dom = new JSDOM('<!doctype html><body>' + panel + '</body>', { url: 'https://example.org/packets-class.html', runScripts: 'outside-only' });
  const w = dom.window;
  Object.defineProperty(w, 'crypto', { configurable: true, value: globalThis.crypto });
  if (seed !== undefined) w.localStorage.setItem(LITE_KEY, seed);
  if (otherSeed !== undefined) w.localStorage.setItem('alloflow-packets-mailbox/1', otherSeed);
  w.eval(readFileSync('packets_mailbox_lite_turnin.js', 'utf8'));
  w.AlloPacketMailboxLiteTurnIn.mountTeacherPanel(w.document);
  const $ = (id) => w.document.getElementById(id);
  const tick = (on) => { $('lite-remember').checked = on; $('lite-remember').dispatchEvent(new w.Event('change')); };
  return { w, $, tick };
}

describe('Remember this mailbox on this computer', () => {
  const TOKEN = 'lite1_' + 'a'.repeat(40);

  it('Mailbox Lite: only a verified, opted-in connection is kept and unticking removes it', async () => {
    const { w, $, tick } = litePanel();
    expect($('lite-remember').checked).toBe(false);
    expect(w.localStorage.length).toBe(0);
    tick(true);   // nothing filled in yet: nothing kept
    expect(w.localStorage.length).toBe(0);
    expect($('lite-status').textContent).toMatch(/after a successful connection test/);
    $('lite-endpoint').value = URL_OK;
    $('lite-owner').value = TOKEN;
    tick(true);
    expect(w.localStorage.length).toBe(0);
    async function check(code) {
      w.fetch = deployed(code).fetch;
      $('lite-test').click();
      for (let i = 0; i < 50 && $('lite-test').disabled; i++) await new Promise(resolve => setTimeout(resolve, 2));
      expect($('lite-test').disabled).toBe(false);
    }
    await check(bundle.codeGs);
    expect(w.localStorage.length).toBe(0);
    await check(bundle.codeGs.replace("var PRECONFIGURED_ADMIN_TOKEN = '';", "var PRECONFIGURED_ADMIN_TOKEN = '" + TOKEN + "';"));
    expect($('lite-status').textContent).toMatch(/accepted your token/);
    expect(JSON.parse(w.localStorage.getItem(LITE_KEY))).toEqual({ v: 1, url: URL_OK, token: TOKEN });
    expect(w.localStorage.length).toBe(1);
    tick(false);
    expect(w.localStorage.length).toBe(0);
    expect($('lite-status').textContent).toMatch(/^Forgotten\./);
  });

  it('Mailbox Lite: a remembered mailbox is filled in on the next visit, and anything else in that slot is ignored', () => {
    const next = litePanel(JSON.stringify({ v: 1, url: URL_OK, token: TOKEN }));
    expect([next.$('lite-endpoint').value, next.$('lite-owner').value, next.$('lite-remember').checked]).toEqual([URL_OK, TOKEN, true]);
    expect(next.$('lite-status').textContent).toMatch(/remembered Mailbox Lite is filled in/);
    for (const bad of ['not json', JSON.stringify({ url: 'https://evil.example/exec', token: TOKEN }), JSON.stringify({ url: URL_OK, token: 'full-mailbox-token-1234567890' })]) {
      const p = litePanel(bad);
      expect([p.$('lite-endpoint').value, p.$('lite-owner').value, p.$('lite-remember').checked]).toEqual(['', '', false]);
    }
  });

  it('keeps a different saved project when the teacher changes or forgets the current address', () => {
    const previous = JSON.stringify({ v: 1, url: URL_OK, token: TOKEN });
    const { w, $, tick } = litePanel(previous);
    $('lite-endpoint').value = URL_OK.replace('RealScript', 'OtherScript');
    $('lite-endpoint').dispatchEvent(new w.Event('input'));
    expect($('lite-remember').checked).toBe(false);
    tick(false);
    expect(w.localStorage.getItem(LITE_KEY)).toBe(previous);
    expect($('lite-status').textContent).toMatch(/unchanged/);
    w.close();
  });

  it('one Mailbox Lite serves both sections: remembered in private links, it fills in here, and turning it off forgets it in both', () => {
    const p = litePanel(undefined, JSON.stringify({ v: 1, url: URL_OK, token: TOKEN }));
    expect([p.$('lite-endpoint').value, p.$('lite-owner').value, p.$('lite-remember').checked]).toEqual([URL_OK, TOKEN, true]);
    p.w.localStorage.setItem(LITE_KEY, JSON.stringify({ v: 1, url: URL_OK, token: TOKEN }));
    p.tick(false);
    expect(p.w.localStorage.length).toBe(0);
    const full = litePanel(undefined, JSON.stringify({ v: 1, url: URL_OK, token: 'full-mailbox-token-1234567890' }));
    expect([full.$('lite-endpoint').value, full.$('lite-remember').checked]).toEqual(['', false]);
  });

  it('Full Class Mailbox: off by default, kept only after a connection works, removed when turned off, and the page says so', () => {
    const html = readFileSync('packets-class.html', 'utf8');
    const js = readFileSync('packets-class.js', 'utf8');
    for (const id of ['mb-remember', 'lite-remember']) expect(html).toMatch(new RegExp('<input type="checkbox" id="' + id + '">'));
    expect(html).toContain('this browser keeps that mailbox\'s address and token until you turn it off');
    expect(js).toContain("const MB_REMEMBER_KEY = 'alloflow-packets-mailbox/1';");
    expect(js).toMatch(/await connectMailboxWith\(url, token\);[\s\S]{0,110}checked && !rememberMailbox\(url, token\)/);
    expect(js).toMatch(/if \(!\$\('mb-remember'\)\.checked\)[\s\S]{0,450}saved\?\.url === url\) localStorage\.removeItem\(key\);/);
    expect(js).toContain("for (const key of [MB_REMEMBER_KEY, LITE_REMEMBER_KEY])");
    expect(js).not.toMatch(/localStorage\.setItem\((?!MB_REMEMBER_KEY)/);
  });
});

describe('Updating a mailbox: Make my script keeps the token already filled in', () => {
  it('Mailbox Lite: a filled-in token goes into the new script and stays in the box; an empty box gets a new one', () => {
    const TOKEN = 'lite1_' + 'b'.repeat(40);
    const p = litePanel(JSON.stringify({ v: 1, url: URL_OK, token: TOKEN }));
    p.w.eval(readFileSync('packets_mailbox_lite_source.js', 'utf8'));
    p.$('lite-gen-script').click();
    expect(p.$('lite-owner').value).toBe(TOKEN);
    expect(p.$('lite-script-status').textContent).toMatch(/keeps the token already filled in/);
    const fresh = generateOnPage();
    expect(fresh.d.getElementById('lite-owner').value).toMatch(/^lite1_[a-f0-9]{40}$/);
  });

  it('Full Class Mailbox: keeps a full-mailbox token, never a Lite one, and the page says how to deploy the update', () => {
    const js = readFileSync('packets-class.js', 'utf8');
    expect(js).toMatch(/const kept = \/\^\[A-Za-z0-9_-\]\{24,96\}\$\/\.test\(current\) && !current\.startsWith\('lite1_'\);\s*const tok = kept \? current : randomMailboxToken\(\);/);
    const html = readFileSync('packets-class.html', 'utf8');
    expect(html.match(/Deploy &rarr; Manage deployments<\/strong>, the pencil \(Edit\), <strong>Version: New version<\/strong>/g)).toHaveLength(2);
    expect(html).toContain('<li><strong>Review access.</strong>');
    expect(html.indexOf('id="mb-copy-manifest"')).toBeLessThan(html.indexOf('<li><strong>Deploy it.</strong>'));
    expect(html).toContain('mailbox_folder_id');
    expect(html).toContain('testMailboxDrive');
    expect(html).not.toMatch(/Advanced[^<]{0,50}Go to/i);
  });
});

describe('Class page: start and share are grouped by what the teacher wants', () => {
  const doc = new JSDOM(readFileSync('packets-class.html', 'utf8')).window.document;
  const group = id => doc.getElementById(id).closest('.start-choice');
  it('first screen: new class (code names, sample, Classroom) apart from returning (class file, folder); code names not folded', () => {
    expect(group('codes').querySelector('h3').textContent).toBe('Start with code names');
    for (const id of ['use', 'sample', 'classroom-import-btn']) expect(group(id)).toBe(group('codes'));
    for (const id of ['open', 'open-folder']) expect(group(id).querySelector('h3').textContent).toBe('Open a class you saved');
    expect(doc.getElementById('codes').closest('details')).toBeNull();
  });
  it('share step: two headings, files first, then the mailbox options', () => {
    const heads = [...doc.querySelectorAll('#share-panel h3')].map(h => h.textContent);
    expect(heads.slice(0, 2)).toEqual(['Hand out files', 'Get work back automatically']);
    expect(doc.querySelector('#offline > h3 + #file-count + #download + #offline-tip')).not.toBeNull();
    expect(doc.getElementById('mailbox-choice').nextElementSibling.id).toBe('connected');
  });
});
