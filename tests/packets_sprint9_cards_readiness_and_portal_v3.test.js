import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { createHash, webcrypto } from 'node:crypto';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const driveApi = require('../packets_drive_deliver.js');
const portalSource = require('../packets_domain_portal_source.js');
const portalBuilder = require('../dev-tools/build_domain_portal_module.cjs');

const read = (file) => readFileSync(file, 'utf8');
const openWindows = [];
afterEach(() => {
  while (openWindows.length) {
    try { openWindows.pop().close(); } catch (_) {}
  }
});

describe('Sprint 9: Multilingual Student & Family Quick-Start Cards (packets-class)', () => {
  it('generates print-ready 4-up cut-apart cards with English, Spanish, and RTL Arabic home-language blocks, QR adaptation, and XSS escaping', () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', { url: 'https://packets.test/packets-class.html', runScripts: 'outside-only' });
    const w = dom.window;
    openWindows.push(w);
    Object.defineProperty(w, 'crypto', { configurable: true, value: webcrypto });

    const ctx = dom.getInternalVMContext();
    for (const s of ['word_sounds_take_home_loader.js', 'packets_station_bilingual.js', 'packets_class_levels.js', 'packets_class.js', 'packets_class_build.js']) {
      vm.runInContext(read(s), ctx, { filename: s });
    }

    const build = w.AlloPacketClassBuild;
    expect(typeof build.studentQuickStartCardsHtml).toBe('function');

    const variants = [
      { profile: { focus: 'blending', language: 'es', difficulty: 'medium' }, codes: ['BlueFox'], ready: { html: '<!doctype html><html></html>' } },
      { profile: { focus: 'read_along', language: 'ar', difficulty: 'medium' }, codes: ['GreenOwl'], ready: { html: '<!doctype html><html></html>' } },
      { profile: { focus: 'math_ccc', language: 'en', difficulty: 'medium' }, codes: ['<Sun"Kid>'], ready: { html: '<!doctype html><html></html>' } }
    ];

    const fileCards = build.studentQuickStartCardsHtml(variants, null, { qrMode: false, deliveryMode: 'file' });
    expect(fileCards).toContain("default-src 'none'; script-src 'none'");
    expect(fileCards).not.toContain('<script');
    expect(fileCards).toContain('01-BlueFox.html');
    expect(fileCards).toContain('02-GreenOwl.html');
    expect(fileCards).toContain('Save my work');
    // Spanish home-language card
    expect(fileCards).toContain('lang="es" dir="ltr"');
    expect(fileCards).toContain('Nota para la familia');
    expect(fileCards).toContain('Sin internet');
    // Arabic RTL home-language card
    expect(fileCards).toContain('lang="ar" dir="rtl"');
    // XSS escaping on code name
    expect(fileCards).toContain('&lt;Sun&quot;Kid&gt;');
    expect(fileCards).not.toContain('<Sun"Kid>');

    // Sealed QR mode switches step 3 instructions cleanly
    const qrCards = build.studentQuickStartCardsHtml(variants, null, { qrMode: true, deliveryMode: 'file' });
    expect(qrCards).toContain('Sealed QR code');
    expect(qrCards).not.toContain('turn in the saved results file');

    // UI wiring present in packets-class.html and packets-class.js
    const classHtml = read('packets-class.html');
    const classJs = read('packets-class.js');
    expect(classHtml).toContain('id="class-cards-fold"');
    expect(classHtml).toContain('id="include-cards-in-zip"');
    expect(classHtml).toContain('id="download-quick-cards"');
    expect(classHtml).toContain('id="send-quick-cards-drive"');
    expect(classJs).toContain('00-Student-Quick-Start-Cards.html');
    expect(classJs).toContain('studentQuickStartCardsHtml');
  });
});

describe('Sprint 9: District & Device Readiness Diagnostic Panel (packets-drive)', () => {
  it('inspects district lock, origin, folder picker, WebCrypto, storage, and CSP locally with zero secret leaks', async () => {
    const html = read('packets-drive.html')
      .replace('<meta name="alloflow-mailbox-domain" content="">', '<meta name="alloflow-mailbox-domain" content="riverside.k12.ca.us">');
    const dom = new JSDOM(html, { url: 'https://packets.riverside.k12.ca.us/packets-drive.html', runScripts: 'outside-only' });
    const w = dom.window, d = w.document;
    openWindows.push(w);

    Object.defineProperty(w, 'crypto', { configurable: true, value: webcrypto });
    w.showDirectoryPicker = vi.fn();
    w.ALLOFLOW_CLASSROOM_IMPORT_CONFIG = {
      enabled: true,
      reviewedDeployment: true,
      clientId: '12345-test.apps.googleusercontent.com',
      allowedOrigins: ['https://packets.riverside.k12.ca.us']
    };
    Object.defineProperty(w.navigator, 'storage', {
      configurable: true,
      value: { estimate: async () => ({ quota: 2 * 1024 * 1024 * 1024, usage: 12 * 1024 * 1024 }) }
    });
    const copied = [];
    Object.defineProperty(w.navigator, 'clipboard', {
      configurable: true,
      value: { writeText: vi.fn(async (t) => { copied.push(t); }) }
    });
    const blobs = [];
    w.URL.createObjectURL = (b) => { blobs.push(b); return 'blob:ready'; };
    w.URL.revokeObjectURL = () => {};
    w.HTMLAnchorElement.prototype.click = function () {};

    const secretToken = 'SuperSecretAdminToken_9876543210abcdef';
    const report = await driveApi.collectReadinessReport(d, w, {
      connected: true,
      workspaceDomain: 'riverside.k12.ca.us',
      caps: { version: 29, deliver: true, forms: true }
    });
    const byId = Object.fromEntries(report.checks.map((c) => [c.id, c]));
    expect(byId.origin.status).toBe('ready');
    expect(byId.domain_lock.status).toBe('ready');
    expect(byId.domain_lock.detail).toContain('riverside.k12.ca.us');
    expect(byId.classroom_oauth.status).toBe('ready');
    expect(byId.folder_picker.status).toBe('ready');
    expect(byId.webcrypto.status).toBe('ready');
    expect(byId.storage.status).toBe('ready');
    expect(byId.storage.detail).toContain('2.0 GB');
    expect(byId.csp.detail).toContain('https://script.google.com');

    const text = driveApi.formatReadinessText(report);
    expect(text).toContain('District & Device Readiness Report');
    expect(text).toContain('riverside.k12.ca.us');
    expect(text).not.toContain(secretToken);

    // Mount page UI, open details panel, copy and download report
    driveApi.mount(d, w);
    d.getElementById('drive-token').value = secretToken;
    const panel = d.getElementById('readiness-panel');
    panel.open = true;
    panel.dispatchEvent(new w.Event('toggle'));
    await new Promise((r) => setTimeout(r, 30));

    expect(d.querySelectorAll('#readiness-list > li').length).toBeGreaterThanOrEqual(8);
    d.getElementById('readiness-copy').click();
    await new Promise((r) => setTimeout(r, 30));
    expect(copied).toHaveLength(1);
    expect(copied[0]).toContain('[OK] District mailbox domain lock');
    expect(copied[0]).not.toContain(secretToken);

    d.getElementById('readiness-download').click();
    await new Promise((r) => setTimeout(r, 30));
    expect(blobs).toHaveLength(1);
    expect(d.getElementById('readiness-status').textContent).toContain('AlloFlow-Packets-IT-Readiness.txt');
  });

  it('flags warn status cleanly when opened over file:// without WebCrypto or folder picker', async () => {
    const dom = new JSDOM(read('packets-drive.html'), { url: 'file:///C:/Users/teacher/packets-drive.html', runScripts: 'outside-only' });
    const w = dom.window, d = w.document;
    openWindows.push(w);
    Object.defineProperty(w, 'crypto', { configurable: true, value: {} });

    const report = await driveApi.collectReadinessReport(d, w, { connected: false });
    const byId = Object.fromEntries(report.checks.map((c) => [c.id, c]));
    expect(byId.origin.status).toBe('warn');
    expect(byId.webcrypto.status).toBe('warn');
    expect(byId.folder_picker.status).toBe('info');
    expect(byId.domain_lock.status).toBe('info');
  });
});

describe('Sprint 9: Domain-Locked Workspace School Portal v3 (Batch Publish + Single-ZIP Returns)', () => {
  const codeGs = read('apps_script/packets_domain_portal/Code.gs');
  const indexHtml = read('apps_script/packets_domain_portal/Index.html');

  it('keeps packets_domain_portal_source.js at v3+ in exact byte parity and enforces owner-only downloadPortalReturnsZip', () => {
    expect(portalSource.version).toBeGreaterThanOrEqual(3);
    expect(read('packets_domain_portal_source.js')).toBe(portalBuilder.buildSourceModuleText());
    expect(indexHtml).toContain('id="t-file" type="file" multiple');
    expect(indexHtml).toContain('id="t-download-links-csv"');
    expect(indexHtml).toContain('id="t-download-all-zip"');
    expect(indexHtml).toContain('sandbox="allow-scripts"');
    expect(indexHtml).not.toContain('allow-same-origin');

    let activeEmail = 'teacher@school.edu';
    const ownerEmail = 'teacher@school.edu';
    const folders = new Map();
    let uuidSeq = 1;
    let lastZippedNames = [];

    function makeFolder(name) {
      const files = [];
      return {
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
            setSharing() {},
            getName: () => rec.name,
            getSize: () => rec.content.length,
            getBlob: () => {
              let bName = rec.name;
              const blobObj = {
                getName: () => bName,
                setName: (n) => { bName = n; return blobObj; },
                getDataAsString: () => rec.content,
                getBytes: () => Array.from(Buffer.from(rec.content, 'utf8'))
              };
              return blobObj;
            },
            setContent: (next) => { rec.content = String(next); }
          };
          files.push(rec);
          return rec;
        }
      };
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
        getService: () => ({ getUrl: () => 'https://script.google.com/a/macros/school.edu/s/AKfycbV3/exec' })
      },
      PropertiesService: {
        getScriptProperties: () => ({
          getProperty: (k) => (k === 'ALLOWED_DOMAIN' ? 'school.edu' : null)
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
        base64Encode: (bytes) => Buffer.from(bytes).toString('base64'),
        zip: (blobs, zipName) => {
          lastZippedNames = blobs.map((b) => b.getName());
          const joined = blobs.map((b) => b.getName() + ':' + b.getDataAsString()).join('\n');
          return {
            getName: () => zipName,
            getBytes: () => Array.from(Buffer.from(joined, 'utf8'))
          };
        },
        getUuid: () => `11111111-2222-4333-8444-${String(uuidSeq++).padStart(12, '0')}`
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

    const status = sandbox.getTeacherPortalStatus();
    expect(status.ok).toBe(true);
    expect(status.v).toBeGreaterThanOrEqual(3);

    const sampleHtml = '<!doctype html><html><head><meta http-equiv="Content-Security-Policy" content="default-src \'none\'"></head><body><script id="packet-manifest" type="application/json">{"kind":"alloflow-packet-manifest"}</script></body></html>';
    const pub = sandbox.publishPortalHtmlPack(sampleHtml, '01-BlueFox', 7);
    expect(pub.ok).toBe(true);

    // No submissions yet -> clean error
    expect(sandbox.downloadPortalReturnsZip(pub.packId)).toEqual({ ok: false, e: 'no-submissions' });
    // Bad packId rejected
    expect(sandbox.downloadPortalReturnsZip('../etc/passwd')).toEqual({ ok: false, e: 'bad-request' });

    // Student submits CSV + JSON, but is blocked from downloadPortalReturnsZip
    activeEmail = 'alex.student@school.edu';
    expect(sandbox.downloadPortalReturnsZip(pub.packId)).toEqual({ ok: false, e: 'not-owner' });
    expect(sandbox.putPortalSubmission(pub.packId, pub.secret, '\uFEFF"format","learner"\r\n"alloflow-packet-result/1","BlueFox"\r\n', { format: 'csv' }).ok).toBe(true);
    expect(sandbox.putPortalSubmission(pub.packId, pub.secret, JSON.stringify({ kind: 'alloflow-take-home-result', learner: 'BlueFox', items: [] }), { format: 'json' }).ok).toBe(true);

    // Outside-domain account denied
    activeEmail = 'attacker@gmail.com';
    expect(sandbox.downloadPortalReturnsZip(pub.packId)).toEqual({ ok: false, e: 'domain-denied' });

    // Owner downloads single-pack ZIP and all-lessons ZIP with zero student emails stored
    activeEmail = 'teacher@school.edu';
    const zipOne = sandbox.downloadPortalReturnsZip(pub.packId);
    expect(zipOne.ok).toBe(true);
    expect(zipOne.count).toBe(2);
    expect(zipOne.fileName).toBe('Packets-returns-' + pub.packId + '.zip');
    expect(lastZippedNames).toHaveLength(2);
    const decoded = Buffer.from(zipOne.dataB64, 'base64').toString('utf8');
    expect(decoded).toContain('BlueFox');
    expect(decoded).not.toContain('alex.student@school.edu');

    const zipAll = sandbox.downloadPortalReturnsZip('');
    expect(zipAll.ok).toBe(true);
    expect(zipAll.fileName).toBe('Packets-portal-returns.zip');
    expect(zipAll.count).toBe(2);
  });
});
