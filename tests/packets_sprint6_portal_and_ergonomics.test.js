import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { createHash, webcrypto } from 'node:crypto';
import { createRequire } from 'node:module';
import { TextDecoder, TextEncoder } from 'node:util';
import vm from 'node:vm';
import { JSDOM } from 'jsdom';
import { core } from './helpers/word_sounds_core.js';

const require = createRequire(import.meta.url);
const MP = require('../packet_math_practice_builder.js');
const read = (file) => readFileSync(file, 'utf8');

const openWindows = [];
afterEach(() => {
  while (openWindows.length) {
    try { openWindows.pop().close(); } catch (_) {}
  }
});

describe('Sprint 6: Turnkey DOMAIN-locked Workspace School Portal (Teacher Console + Auto Turn-In)', () => {
  const codeGs = read('apps_script/packets_domain_portal/Code.gs');
  const indexHtml = read('apps_script/packets_domain_portal/Index.html');

  function makePortalEnv(opts = {}) {
    let activeEmail = opts.activeEmail || 'teacher@school.edu';
    const ownerEmail = opts.ownerEmail || 'teacher@school.edu';
    const propsMap = new Map(Object.entries(opts.props || { ALLOWED_DOMAIN: 'school.edu' }));
    const folders = new Map();
    let uuidSeq = 1;

    function makeFolder(name) {
      const files = [];
      const folderObj = {
        name,
        files,
        setSharing() {},
        getFoldersByName(sub) {
          const hit = folders.has(name + '/' + sub) ? [folders.get(name + '/' + sub)] : [];
          let i = 0;
          return { hasNext: () => i < hit.length, next: () => hit[i++] };
        },
        createFolder(sub) {
          const child = makeFolder(name + '/' + sub);
          folders.set(name + '/' + sub, child);
          return child;
        },
        getFilesByName(fileName) {
          const hit = files.filter((f) => f.name === fileName);
          let i = 0;
          return { hasNext: () => i < hit.length, next: () => hit[i++] };
        },
        getFiles() {
          let i = 0;
          return { hasNext: () => i < files.length, next: () => files[i++] };
        },
        createFile(fileName, content, mime) {
          const rec = {
            name: fileName,
            content: String(content),
            mime,
            createdAt: new Date(),
            setSharing() {},
            getName: () => rec.name,
            getSize: () => rec.content.length,
            getDateCreated: () => rec.createdAt,
            getBlob: () => ({ getDataAsString: () => rec.content }),
            setContent: (next) => { rec.content = String(next); }
          };
          files.push(rec);
          return rec;
        }
      };
      return folderObj;
    }

    const rootFolder = makeFolder('root');
    const cacheMap = new Map();
    const sandbox = {
      Date, JSON, Math, Object, Array, String, Number, Boolean, RegExp, Error, parseInt, isFinite, encodeURIComponent,
      MimeType: { PLAIN_TEXT: 'text/plain' },
      Session: {
        getActiveUser: () => ({ getEmail: () => activeEmail }),
        getEffectiveUser: () => ({ getEmail: () => ownerEmail })
      },
      ScriptApp: {
        getService: () => ({ getUrl: () => 'https://script.google.com/a/macros/school.edu/s/AKfycbPORTAL/exec' })
      },
      PropertiesService: {
        getScriptProperties: () => ({
          getProperty: (k) => (propsMap.has(k) ? propsMap.get(k) : null),
          setProperty: (k, v) => propsMap.set(k, String(v))
        })
      },
      DriveApp: {
        Access: { PRIVATE: 'PRIVATE' },
        Permission: { NONE: 'NONE' },
        getFoldersByName: (n) => rootFolder.getFoldersByName(n),
        createFolder: (n) => rootFolder.createFolder(n)
      },
      Utilities: {
        DigestAlgorithm: { SHA_256: 'sha256' },
        Charset: { UTF_8: 'utf8' },
        computeDigest: (_alg, str) => Array.from(createHash('sha256').update(String(str)).digest()),
        base64EncodeWebSafe: (bytes) => Buffer.from(bytes).toString('base64url'),
        getUuid: () => {
          const hex = String(uuidSeq++).padStart(12, '0');
          return `11111111-2222-4333-8444-${hex}`;
        }
      },
      CacheService: {
        getScriptCache: () => ({
          get: (k) => (cacheMap.has(k) ? cacheMap.get(k) : null),
          put: (k, v) => cacheMap.set(k, String(v))
        })
      },
      HtmlService: {
        XFrameOptionsMode: { DENY: 'DENY' },
        createHtmlOutput: (s) => ({ _text: s, setTitle() { return this; }, setXFrameOptionsMode() { return this; } }),
        createTemplateFromFile: () => ({ evaluate: () => ({ setTitle() { return this; }, setXFrameOptionsMode() { return this; } }) })
      }
    };
    vm.createContext(sandbox);
    vm.runInContext(codeGs, sandbox);
    return {
      sandbox,
      folders,
      setActiveEmail: (e) => { activeEmail = e; }
    };
  }

  it('enforces owner-only teacher console RPCs, accepts CSV and JSON student turn-ins with zero email saved, and honors link revocation', () => {
    const env = makePortalEnv({ activeEmail: 'teacher@school.edu', ownerEmail: 'teacher@school.edu' });
    const { sandbox } = env;

    // 1. Owner publishes a standalone offline Packets HTML file
    const sampleHtml = '<!doctype html><html><head><meta http-equiv="Content-Security-Policy" content="default-src \'none\'"></head><body><script id="packet-manifest" type="application/json">{"kind":"alloflow-packet-manifest"}</script></body></html>';
    const pub = sandbox.publishPortalHtmlPack(sampleHtml, 'Week 4 Short Vowels', 7);
    expect(pub.ok).toBe(true);
    expect(pub.packId).toMatch(/^PK-/);
    expect(pub.secret.length).toBeGreaterThanOrEqual(24);
    expect(pub.studentUrl).toContain('https://script.google.com/a/macros/school.edu/s/AKfycbPORTAL/exec?id=');

    // Reject non-packet HTML cleanly
    expect(sandbox.publishPortalHtmlPack('<html><body>random page</body></html>', 'Bad', 7)).toEqual({ ok: false, e: 'not-packet' });

    // 2. Switch to a school student: blocked from ALL teacher RPCs fail-closed
    env.setActiveEmail('maya.student@school.edu');
    expect(sandbox.publishPortalHtmlPack(sampleHtml, 'Hack', 7)).toEqual({ ok: false, e: 'not-owner' });
    expect(sandbox.listPortalPacks()).toEqual({ ok: false, e: 'not-owner' });
    expect(sandbox.revokePortalPack(pub.packId)).toEqual({ ok: false, e: 'not-owner' });
    expect(sandbox.listPortalSubmissions(pub.packId)).toEqual({ ok: false, e: 'not-owner' });
    expect(sandbox.getPortalSubmission('submission-x.csv')).toEqual({ ok: false, e: 'not-owner' });

    // 3. Student opens pack and turns in BOTH a standard Packets CSV (alloflow-packet-save) and JSON
    const opened = sandbox.getPortalPack(pub.packId, pub.secret);
    expect(opened.ok).toBe(true);
    expect(opened.kind).toBe('html');

    const csvText = '\uFEFF"format","session_id","learner"\r\n"alloflow-packet-result/1","sess-1","BlueFox"\r\n';
    const csvTurnin = sandbox.putPortalSubmission(pub.packId, pub.secret, csvText, { format: 'csv' });
    expect(csvTurnin.ok).toBe(true);
    expect(csvTurnin.format).toBe('csv');
    expect(csvTurnin.filename).toMatch(/\.csv$/);

    const jsonTurnin = sandbox.putPortalSubmission(pub.packId, pub.secret, JSON.stringify({
      kind: 'alloflow-take-home-result',
      learner: 'BlueFox',
      items: []
    }), { format: 'json' });
    expect(jsonTurnin.ok).toBe(true);
    expect(jsonTurnin.format).toBe('json');

    // 4. Switch back to owner: verify pack listing, submission download, zero student emails, path-traversal guard, and revocation
    env.setActiveEmail('teacher@school.edu');
    const packsRes = sandbox.listPortalPacks();
    expect(packsRes.ok).toBe(true);
    expect(packsRes.packs).toHaveLength(1);
    expect(packsRes.packs[0].submissions).toBe(2);
    expect(packsRes.packs[0].closed).toBe(false);

    const subsRes = sandbox.listPortalSubmissions(pub.packId);
    expect(subsRes.ok).toBe(true);
    expect(subsRes.submissions).toHaveLength(2);
    for (const s of subsRes.submissions) {
      const dl = sandbox.getPortalSubmission(s.fileName);
      expect(dl.ok).toBe(true);
      expect(dl.text).toContain('BlueFox');
      expect(dl.text).not.toContain('maya.student@school.edu');
      expect(dl.text).not.toContain('@school.edu');
    }
    expect(sandbox.getPortalSubmission('../pack-' + pub.packId + '.json')).toEqual({ ok: false, e: 'bad-request' });

    // Revoke link immediately closes student access while preserving submissions
    expect(sandbox.revokePortalPack(pub.packId)).toEqual({ ok: true, packId: pub.packId, revoked: true });
    env.setActiveEmail('maya.student@school.edu');
    expect(sandbox.getPortalPack(pub.packId, pub.secret)).toEqual({ ok: false, e: 'expired' });
    expect(sandbox.putPortalSubmission(pub.packId, pub.secret, csvText, { format: 'csv' })).toEqual({ ok: false, e: 'expired' });
  });

  it('keeps sandbox="allow-scripts" without allow-same-origin and bridges standard alloflow-packet-save in Index.html', () => {
    expect(indexHtml).toContain('sandbox="allow-scripts"');
    expect(indexHtml).not.toContain('allow-same-origin');
    expect(indexHtml).toContain("msg.kind === 'alloflow-packet-save'");
    expect(indexHtml).toContain('publishPortalHtmlPack');
    expect(indexHtml).toContain('listPortalSubmissions');
    expect(indexHtml).toContain('revokePortalPack');
  });
});

describe('Sprint 6: Chromebook folder launcher & Drive handoff on packets-open.js', () => {
  it('progressively mounts #choose-folder when showDirectoryPicker is available, lists valid Packets HTML files, and wires #send-to-drive', async () => {
    const lender = { crypto: webcrypto };
    lender.window = lender;
    new Function('window', read('word_sounds_take_home_loader.js')).call(lender, lender);
    const loader = lender.AlloWordSoundsTakeHome;
    const mathHtml = MP.buildMathPracticePacket({ lesson: MP.lessonFromMathPractice({ loader, mode: 'ccc', factSet: 'mul-7' }), loader }).html;

    const dom = new JSDOM(read('packets-open.html'), { runScripts: 'outside-only', pretendToBeVisual: true, url: 'https://packets.test/packets-open.html' });
    const w = dom.window, d = w.document;
    openWindows.push(w);
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    Object.defineProperty(w, 'crypto', { configurable: true, value: webcrypto });
    w.showDirectoryPicker = vi.fn(async () => ({
      async *values() {
        yield { kind: 'file', name: '.hidden.html', getFile: async () => new w.File([mathHtml], '.hidden.html', { type: 'text/html' }) };
        yield { kind: 'file', name: 'not-a-packet.html', getFile: async () => new w.File(['<html><body>hello</body></html>'], 'not-a-packet.html', { type: 'text/html' }) };
        yield {
          kind: 'directory',
          name: 'Week4',
          async *values() {
            yield {
              kind: 'file',
              name: 'mul-7-practice.html',
              getFile: async () => ({
                name: 'mul-7-practice.html',
                size: mathHtml.length,
                type: 'text/html',
                arrayBuffer: async () => new TextEncoder().encode(mathHtml).buffer
              })
            };
          }
        };
      }
    }));

    for (const s of ['packets-page.js', 'packets_verify_core.js', 'packets_handoff.js', 'packets-open.js']) {
      w.eval(read(s));
    }
    const redirected = [];
    w.AlloPacketHandoff.redirect = vi.fn(async (file, href, hash) => {
      redirected.push({ file, href, hash });
      return true;
    });

    const folderBtn = d.getElementById('choose-folder');
    expect(folderBtn).toBeTruthy();
    expect(folderBtn.textContent).toBe('Open a folder');
    folderBtn.click();

    for (let i = 0; i < 100 && !d.querySelector('#folder-list button'); i++) {
      await new Promise((r) => setTimeout(r, 15));
    }
    const openItemBtn = d.querySelector('#folder-list button');
    expect(openItemBtn).toBeTruthy();
    expect(d.getElementById('folder-meta').textContent).toContain('1 practice file');

    openItemBtn.click();
    for (let i = 0; i < 100 && d.getElementById('found').hidden; i++) {
      await new Promise((r) => setTimeout(r, 15));
    }
    expect(d.getElementById('found').hidden).toBe(false);

    const driveBtn = d.getElementById('send-to-drive');
    expect(driveBtn).toBeTruthy();
    driveBtn.click();
    await new Promise((r) => setTimeout(r, 20));
    expect(redirected).toHaveLength(1);
    expect(redirected[0].href).toBe('packets-drive.html');
    expect(redirected[0].hash).toBe('#deliver-file');
    expect(redirected[0].file.name).toBe('mul-7-practice.html');
  });
});

describe('Sprint 6: Present & Print Word sheet -> Google Docs & Sealed QR summary -> Google Sheets', () => {
  it('wires #pe-sheet-send-drive in packets-present-export.js and hands off a real .docx to packets-drive.html#deliver-file', async () => {
    const html = read('packets-present-export.html');
    const scripts = [...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/gi)].map((m) => m[1]);
    const dom = new JSDOM(html, { url: 'https://packets.test/packets-present-export.html', runScripts: 'outside-only', pretendToBeVisual: true });
    const w = dom.window, d = w.document;
    openWindows.push(w);
    Object.defineProperty(w, 'crypto', { configurable: true, value: webcrypto });
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
    w.scrollTo = () => {};
    w.HTMLElement.prototype.scrollIntoView = () => {};

    const ctx = dom.getInternalVMContext();
    for (const pre of ['packets_zip.js', 'packets_docx.js', 'packets_handoff.js']) {
      vm.runInContext(read(pre), ctx, { filename: pre });
    }
    const redirected = [];
    w.AlloPacketHandoff.redirect = vi.fn(async (file, href, hash) => {
      redirected.push({ file, href, hash });
      return true;
    });
    for (const s of scripts) {
      if (!s || /^https?:/i.test(s) || /^vendor\//i.test(s)) continue;
      vm.runInContext(read(s.split('?')[0]), ctx, { filename: s });
    }
    d.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
    await new Promise((r) => setTimeout(r, 60));

    const driveBtn = d.getElementById('pe-sheet-send-drive');
    expect(driveBtn).toBeTruthy();
    expect(driveBtn.textContent).toBe('Send to Google Docs');
    driveBtn.click();
    for (let i = 0; i < 100 && !redirected.length; i++) {
      await new Promise((r) => setTimeout(r, 20));
    }
    expect(redirected).toHaveLength(1);
    expect(redirected[0].href).toBe('packets-drive.html');
    expect(redirected[0].hash).toBe('#deliver-file');
    expect(redirected[0].file.name).toMatch(/\.docx$/);
    const sig = new Uint8Array(redirected[0].file.bytes.slice(0, 2));
    expect(Array.from(sig)).toEqual([0x50, 0x4b]); // PK ZIP header of valid .docx
  });

  it('mounts #send-qr-sheets on packets-qr.js and hands off a formula-safe CSV summary to packets-drive.html#deliver-file', async () => {
    const Q = require('../packets_qr_crypto.js');
    const ZIP = require('../packets_zip.js');
    const dom = new JSDOM(read('packets-qr.html'), { url: 'https://packets.test/packets-qr.html', runScripts: 'outside-only', pretendToBeVisual: true });
    const w = dom.window, d = w.document;
    openWindows.push(w);
    if (d.readyState === 'loading') await new Promise((r) => d.addEventListener('DOMContentLoaded', r, { once: true }));
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    Object.defineProperty(w, 'crypto', { configurable: true, value: globalThis.crypto });
    w.URL.createObjectURL = () => 'blob:qr';
    w.URL.revokeObjectURL = () => {};
    w.HTMLElement.prototype.scrollIntoView = () => {};
    w.AlloPacketQrCrypto = Q;
    w.AlloPacketZip = ZIP;
    const redirected = [];
    w.AlloPacketHandoff = {
      redirect: vi.fn(async (file, href, hash) => {
        redirected.push({ file, href, hash });
        return true;
      })
    };
    for (const s of ['packets-page.js', 'word_sounds_take_home_loader.js', 'packets-qr.js']) {
      w.eval(read(s));
    }

    // Use built-in sample sealed QRs (3 students)
    d.getElementById('demo-start').click();
    await new Promise((r) => setTimeout(r, 30));
    d.getElementById('demo-unlock').click();
    for (let i = 0; i < 100 && !d.getElementById('send-qr-sheets'); i++) {
      await new Promise((r) => setTimeout(r, 20));
    }
    const sheetsBtn = d.getElementById('send-qr-sheets');
    expect(sheetsBtn).toBeTruthy();
    sheetsBtn.click();
    await new Promise((r) => setTimeout(r, 30));
    expect(redirected).toHaveLength(1);
    expect(redirected[0].href).toBe('packets-drive.html');
    expect(redirected[0].hash).toBe('#deliver-file');
    expect(redirected[0].file.name).toMatch(/^sealed-qr-summary__.*\.csv$/);
    const csv = new TextDecoder().decode(new Uint8Array(redirected[0].file.bytes));
    expect(csv).toContain('"student","packet","kind","summary","finished_at"');
    expect(csv).toContain('BlueHeron7');
  });
});
