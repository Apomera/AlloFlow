import { afterAll, describe, expect, it, vi } from 'vitest';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const qrCrypto = require('../packets_qr_crypto.js');
const siteBuilder = require('../dev-tools/build_packets_site.cjs');

const read = (file) => readFileSync(file, 'utf8');
const tempDirs = [];
afterAll(() => {
  for (const dir of tempDirs) {
    try { rmSync(dir, { recursive: true, force: true }); } catch (_) {}
  }
});

describe('Sprint 3: School domain lock in packets_class_mailbox.js', () => {
  const mailboxCode = read('packets_class_mailbox.js');

  function loadMailbox(metaDomain) {
    const html = metaDomain != null
      ? `<!doctype html><html><head><meta name="alloflow-mailbox-domain" content="${metaDomain}"></head><body></body></html>`
      : '<!doctype html><html><head></head><body></body></html>';
    const dom = new JSDOM(html, { url: 'https://packets.school.edu/packets-class.html', runScripts: 'outside-only' });
    const w = dom.window;
    const calls = [];
    w.fetch = vi.fn(async (url, opts) => {
      const body = JSON.parse(opts.body);
      calls.push({ url, body });
      if (body.a === 'hello') return { ok: true, json: async () => ({ ok: true, v: 35 }) };
      if (body.a === 'auth') return { ok: true, json: async () => ({ ok: true, admin: true }) };
      return { ok: true, json: async () => ({ ok: true }) };
    });
    Object.defineProperty(w, 'crypto', { configurable: true, value: globalThis.crypto });
    w.eval(mailboxCode);
    return { dom, api: w.AlloPacketClassMailbox, calls };
  }

  it('preserves exact exported API keys [connect, open]', () => {
    const { api, dom } = loadMailbox('');
    expect(Object.keys(api).sort()).toEqual(['connect', 'open']);
    dom.window.close();
  });

  it('enforces school domain lock on connect() and open() when meta[name=alloflow-mailbox-domain] is set', async () => {
    const { api, dom, calls } = loadMailbox('school.edu');
    const token = 'A'.repeat(36);
    const wsUrl = 'https://script.google.com/a/macros/school.edu/s/AKfycb1234567890/exec';
    const consumerUrl = 'https://script.google.com/macros/s/AKfycb1234567890/exec';
    const otherDomainUrl = 'https://script.google.com/a/macros/other.org/s/AKfycb1234567890/exec';

    await expect(api.connect(consumerUrl, token)).rejects.toThrow(/school\.edu/);
    await expect(api.connect(otherDomainUrl, token)).rejects.toThrow(/school\.edu/);
    expect(calls).toHaveLength(0);

    const client = await api.connect(wsUrl, token);
    expect(typeof client.publish).toBe('function');
    expect(calls.length).toBeGreaterThanOrEqual(2);

    const badPayload = Buffer.from(JSON.stringify([
      consumerUrl,
      'PK-11111111-1111-4111-8111-111111111111',
      'a'.repeat(48),
      new Date(Date.now() + 86400000).toISOString(),
      'b'.repeat(64)
    ])).toString('base64url');
    await expect(api.open('#practice=' + badPayload)).rejects.toThrow(/school\.edu/);
    dom.window.close();
  });
});

describe('Sprint 3: Opt-in Send to Google Drive page and helper', () => {
  const driveHtml = read('packets-drive.html');
  const driveApi = require('../packets_drive_deliver.js');

  it('keeps strict opt-in CSP, domain meta, zero inline script/style, and US English on packets-drive.html', () => {
    const doc = new JSDOM(driveHtml).window.document;
    const csp = doc.querySelector('meta[http-equiv="Content-Security-Policy"]')?.getAttribute('content') || '';
    expect(csp).toContain("default-src 'none'");
    expect(csp).toContain("script-src 'self'");
    expect(csp).toContain("style-src 'self'");
    expect(csp).toContain("connect-src 'self' https://script.google.com https://script.googleusercontent.com");
    expect(doc.querySelector('meta[name="alloflow-mailbox-domain"]')?.getAttribute('content')).toBe('');
    expect(doc.querySelectorAll('style').length).toBe(0);
    expect(doc.querySelectorAll('[style]').length).toBe(0);
    expect(doc.querySelectorAll('#product-name').length).toBe(1);
    for (const s of doc.querySelectorAll('script')) {
      expect(s.textContent.trim()).toBe('');
      expect(s.getAttribute('src')).toMatch(/^[\w.-]+\.js$/);
    }
  });

  it('validates endpoints with domain lock, parses connection files, form lines, and MIME types', () => {
    const wsUrl = 'https://script.google.com/a/macros/district.org/s/AKfycb123456/exec';
    const pubUrl = 'https://script.google.com/macros/s/AKfycb123456/exec';
    expect(driveApi.validateEndpoint(wsUrl, '').ok).toBe(true);
    expect(driveApi.validateEndpoint(pubUrl, '').ok).toBe(true);
    expect(driveApi.validateEndpoint(wsUrl, 'district.org').ok).toBe(true);
    expect(driveApi.validateEndpoint(pubUrl, 'district.org').ok).toBe(false);
    expect(driveApi.validateEndpoint(wsUrl, 'other.edu').ok).toBe(false);

    const conn = driveApi.parseConnectionFile(JSON.stringify({
      kind: 'alloflow-mailbox-connection/1',
      version: 1,
      url: wsUrl,
      adminToken: 'T'.repeat(32)
    }));
    expect(conn).toEqual({ url: wsUrl, adminToken: 'T'.repeat(32) });
    const legacy = { kind: 'alloflow-session-mailbox', v: 1, url: wsUrl, admin: 'T'.repeat(32), scriptVersion: 35 };
    expect(driveApi.parseConnectionFile(JSON.stringify(legacy))).toEqual(conn);
    expect(driveApi.parseConnectionFile(JSON.stringify({ ...legacy, adminToken: 'X'.repeat(32) }))).toBeNull();
    expect(driveApi.parseConnectionFile(JSON.stringify({ ...legacy, url: 'https://unrelated.test/exec' }))).toBeNull();
    expect(driveApi.parseConnectionFile(JSON.stringify({ ...legacy, admin: '' }))).toBeNull();
    expect(driveApi.parseConnectionFile('{"kind":"wrong"}')).toBeNull();
    expect(driveApi.googleFormIssue(Array(60).fill('Why?').join('\n'))).toBe('');
    expect(driveApi.googleFormIssue(Array(61).fill('Why?').join('\n'))).toContain('60 questions');
    expect(driveApi.googleFormIssue('Pick|' + Array.from({ length: 13 }, (_, i) => i).join('|'))).toContain('12 choices');
    expect(driveApi.googleFormIssue('Pick|A| *A ')).toContain('distinct');
    expect(driveApi.googleFormIssue('Pick|*A|*B')).toContain('one correct');

    const items = driveApi.parseFormLines('What rhymes with cat? | dog | *hat | sun\nWrite a sentence');
    expect(items).toEqual([
      { type: 'mc', prompt: 'What rhymes with cat?', options: ['dog', 'hat', 'sun'], points: 1, correct: 'hat' },
      { type: 'short', prompt: 'Write a sentence', points: 1 }
    ]);

    expect(driveApi.mimeForFile({ name: 'report.docx' })).toBe('application/vnd.openxmlformats-officedocument.wordprocessingml.document');
    expect(driveApi.mimeForFile({ name: 'slides.pptx' })).toBe('application/vnd.openxmlformats-officedocument.presentationml.presentation');
    expect(driveApi.mimeForFile({ name: 'summary.csv' })).toBe('text/csv');
  });
});

describe('Sprint 3: Domain-locked Google Workspace Student Portal Apps Script template', () => {
  const manifest = JSON.parse(read('apps_script/packets_domain_portal/appsscript.json'));
  const codeGs = read('apps_script/packets_domain_portal/Code.gs');
  const indexHtml = read('apps_script/packets_domain_portal/Index.html');

  it('ships with DOMAIN access, USER_DEPLOYING, minimal scopes, and sandboxed player iframe', () => {
    expect(manifest.webapp.access).toBe('DOMAIN');
    expect(manifest.webapp.executeAs).toBe('USER_DEPLOYING');
    expect(manifest.oauthScopes).toEqual([
      'https://www.googleapis.com/auth/userinfo.email',
      'https://www.googleapis.com/auth/drive.file'
    ]);
    expect(indexHtml).toContain('sandbox="allow-scripts"');
    expect(indexHtml).toContain('google.script.run');
  });

  function runPortalSandbox(opts = {}) {
    const propsMap = new Map(Object.entries(opts.props || {}));
    const folders = new Map();
    const savedFiles = [];

    function makeFolder(name) {
      const files = [];
      const folderObj = {
        name,
        files,
        getFoldersByName(sub) {
          const found = folders.has(name + '/' + sub) ? [folders.get(name + '/' + sub)] : [];
          let i = 0;
          return { hasNext: () => i < found.length, next: () => found[i++] };
        },
        createFolder(sub) {
          const child = makeFolder(name + '/' + sub);
          folders.set(name + '/' + sub, child);
          return child;
        },
        getFilesByName(fileName) {
          const found = files.filter((f) => f.name === fileName);
          let i = 0;
          return { hasNext: () => i < found.length, next: () => found[i++] };
        },
        getFiles() {
          let i = 0;
          return { hasNext: () => i < files.length, next: () => files[i++] };
        },
        createFile(fileName, content, mime) {
          const rec = {
            name: fileName,
            content,
            mime,
            getBlob: () => ({ getDataAsString: () => rec.content }),
            setTrashed: () => {}
          };
          files.push(rec);
          savedFiles.push(rec);
          return rec;
        }
      };
      return folderObj;
    }

    const rootFolder = makeFolder('root');
    if (opts.seedPacks) {
      const main = rootFolder.createFolder('AlloFlow Class Mailbox');
      for (const [fname, content] of Object.entries(opts.seedPacks)) {
        main.createFile(fname, content, 'application/json');
      }
    }

    const sandbox = {
      Date, JSON, Math, Object, Array, String, Number, Boolean, RegExp, Error, parseInt, isFinite,
      MimeType: { PLAIN_TEXT: 'text/plain' },
      Session: {
        getActiveUser: () => ({ getEmail: () => opts.activeEmail ?? 'student@school.edu' }),
        getEffectiveUser: () => ({ getEmail: () => opts.ownerEmail ?? 'teacher@school.edu' })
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
        getUuid: () => '11111111-2222-4333-8444-555555555555'
      },
      LockService: {
        getScriptLock: () => ({ tryLock: () => true, releaseLock: () => {} })
      },
      CacheService: {
        getScriptCache: () => {
          const cacheMap = new Map();
          return {
            get: (k) => (cacheMap.has(k) ? cacheMap.get(k) : null),
            put: (k, v) => cacheMap.set(k, String(v))
          };
        }
      },
      HtmlService: {
        XFrameOptionsMode: { DENY: 'DENY' },
        createHtmlOutput: (s) => ({
          _text: s,
          setTitle() { return this; },
          setXFrameOptionsMode() { return this; }
        }),
        createTemplateFromFile: () => ({
          evaluate: () => ({ setTitle() { return this; }, setXFrameOptionsMode() { return this; } })
        })
      }
    };
    vm.createContext(sandbox);
    vm.runInContext(codeGs, sandbox);
    return { sandbox, savedFiles };
  }

  it('fails closed when ALLOWED_DOMAIN is unconfigured or user is outside the domain', () => {
    const noDomain = runPortalSandbox({ props: {}, ownerEmail: '', activeEmail: 'student@school.edu' });
    expect(noDomain.sandbox.getPortalPack('PK-11111111-1111-4111-8111-111111111111', 'a'.repeat(48))).toEqual({ ok: false, e: 'domain-not-configured' });

    const wrongDomain = runPortalSandbox({ props: { ALLOWED_DOMAIN: 'school.edu' }, activeEmail: 'outsider@gmail.com' });
    expect(wrongDomain.sandbox.getPortalPack('PK-11111111-1111-4111-8111-111111111111', 'a'.repeat(48))).toEqual({ ok: false, e: 'domain-denied' });
    expect(wrongDomain.sandbox.putPortalSubmission('PK-11111111-1111-4111-8111-111111111111', 'a'.repeat(48), '{}')).toEqual({ ok: false, e: 'domain-denied' });
  });

  it('serves verified packs to domain users and stores code-name-only submissions with zero student email', () => {
    const packId = 'PK-11111111-1111-4111-8111-111111111111';
    const secret = 'a'.repeat(48);
    const seed = {
      ['pack-' + packId + '.json']: JSON.stringify({
        packId,
        k: secret,
        expiresAt: new Date(Date.now() + 86400000).toISOString(),
        title: 'Short Vowels',
        classCode: 'BlueFox',
        html: '<!doctype html><html><body>Practice</body></html>'
      })
    };
    const { sandbox, savedFiles } = runPortalSandbox({
      props: { ALLOWED_DOMAIN: 'school.edu' },
      activeEmail: 'alice.student@school.edu',
      ownerEmail: 'teacher@school.edu',
      seedPacks: seed
    });

    expect(sandbox.getPortalPack(packId, 'b'.repeat(48))).toEqual({ ok: false, e: 'denied' });
    const got = sandbox.getPortalPack(packId, secret);
    expect(got.ok).toBe(true);
    expect(got.kind).toBe('html');
    expect(got.data).toContain('Practice');

    const submitted = sandbox.putPortalSubmission(packId, secret, JSON.stringify({
      kind: 'alloflow-take-home-result',
      learner: 'BlueFox',
      score: { correct: 4, total: 5 },
      finishedAt: new Date().toISOString()
    }));
    expect(submitted.ok).toBe(true);
    const subFile = savedFiles.find((f) => f.name.startsWith('submission-'));
    expect(subFile).toBeTruthy();
    expect(subFile.content).toContain('BlueFox');
    expect(subFile.content).not.toContain('alice.student@school.edu');
    expect(subFile.content).not.toContain('@school.edu');

    // Non-owner student is never reported as portal owner
    const status = sandbox.getTeacherPortalStatus();
    expect(status.ok).toBe(true);
    expect(status.isOwner).toBe(false);
  });
});

describe('Sprint 3: Classroom Import local district OAuth config loader', () => {
  const html = read('classroom-import.html');
  const app = read('classroom_import_app.js');
  const defaultConfig = read('classroom_import_config.js');

  function bootClassroom() {
    const dom = new JSDOM(html, { url: 'https://packets.school.edu/classroom-import.html', runScripts: 'outside-only' });
    const w = dom.window;
    w.AlloModules = {
      GoogleClassroomImport: {
        READONLY_SCOPES: [
          'https://www.googleapis.com/auth/classroom.courses.readonly',
          'https://www.googleapis.com/auth/classroom.rosters.readonly'
        ],
        createConnector: vi.fn()
      }
    };
    w.eval(defaultConfig);
    w.eval(app);
    return { dom, w, $: (id) => w.document.getElementById(id) };
  }

  it('stays disabled by default, rejects malformed/wrong-origin local JSON, and activates on a valid reviewed config', async () => {
    const { dom, w, $ } = bootClassroom();
    expect(w.document.querySelector('script[src="https://accounts.google.com/gsi/client"]')).toBeNull();
    expect($('connect-classroom').disabled).toBe(true);

    const input = $('district-config-file');
    expect(input).toBeTruthy();

    // 1. Wrong origin fails closed
    const badFile = {
      size: 200,
      text: async () => JSON.stringify({
        kind: 'alloflow-classroom-oauth-config/1',
        enabled: true,
        reviewedDeployment: true,
        clientId: '123456-district.apps.googleusercontent.com',
        allowedOrigins: ['https://wrong.example.org']
      })
    };
    Object.defineProperty(input, 'files', { configurable: true, value: [badFile] });
    await input.onchange();
    expect(w.document.querySelector('script[src="https://accounts.google.com/gsi/client"]')).toBeNull();
    expect($('import-status').textContent).toContain('stays disabled');

    // 2. Valid unified district config activates GSI cleanly in tab memory
    const goodFile = {
      size: 300,
      text: async () => JSON.stringify({
        allowedMailboxDomain: 'school.edu',
        classroomOAuth: {
          enabled: true,
          reviewedDeployment: true,
          clientId: '123456-district.apps.googleusercontent.com',
          allowedOrigins: ['https://packets.school.edu'],
          allowedAccountIds: []
        }
      })
    };
    Object.defineProperty(input, 'files', { configurable: true, value: [goodFile] });
    await input.onchange();
    const gsi = w.document.querySelector('script[src="https://accounts.google.com/gsi/client"]');
    expect(gsi).toBeTruthy();

    // Repo classroom_import_config.js must stay disabled
    expect(defaultConfig).toContain('enabled: false');
    expect(defaultConfig).toContain('reviewedDeployment: false');
    dom.window.close();
  });
});

describe('Sprint 3: Unified --district-config build in dev-tools/build_packets_site.cjs', () => {
  it('injects domain lock, RTI key, Classroom OAuth config, and Math Studio into build output without mutating repo', () => {
    const tempRoot = mkdtempSync(join(tmpdir(), 'alloflow-sprint3-build-'));
    tempDirs.push(tempRoot);
    const outDir = join(tempRoot, 'site');
    const offlineDir = join(tempRoot, 'site-offline');
    const cfgPath = join(tempRoot, 'district.json');
    const keypair = qrCrypto.generateKeyPair();

    writeFileSync(cfgPath, JSON.stringify({
      districtName: 'Example Unified School District',
      rtiDistrictPublicKey: keypair.publicKey,
      allowedMailboxDomain: 'exampleusd.edu',
      classroomOAuth: {
        enabled: true,
        reviewedDeployment: true,
        clientId: '999888777-exampleusd.apps.googleusercontent.com',
        allowedOrigins: ['https://packets.exampleusd.edu'],
        allowedAccountIds: ['100200300']
      }
    }, null, 2));

    const subsetPages = [
      'packets.html',
      'packets-lesson.html',
      'packets-drive.html',
      'packets-rti.html',
      'packets-math-studio.html'
    ];
    const res = siteBuilder.build({
      out: outDir,
      pages: subsetPages,
      districtConfig: cfgPath,
      quiet: true
    });

    // Domain lock injected into built copies only (and repo packets-class.html has empty meta)
    for (const p of ['packets-lesson.html', 'packets-drive.html']) {
      expect(readFileSync(join(outDir, p), 'utf8')).toContain('<meta name="alloflow-mailbox-domain" content="exampleusd.edu">');
      expect(read(p)).toContain('<meta name="alloflow-mailbox-domain" content="">');
    }
    expect(read('packets-class.html')).toContain('<meta name="alloflow-mailbox-domain" content="">');
    // RTI district key injected
    expect(readFileSync(join(outDir, 'packets-rti.html'), 'utf8')).toContain(keypair.publicKey);
    // Classroom import files emitted & configured (repo untouched)
    expect(existsSync(join(outDir, 'classroom-import.html'))).toBe(true);
    const builtCfg = readFileSync(join(outDir, 'classroom_import_config.js'), 'utf8');
    expect(builtCfg).toContain('enabled: true');
    expect(builtCfg).toContain('reviewedDeployment: true');
    expect(builtCfg).toContain('999888777-exampleusd.apps.googleusercontent.com');
    expect(builtCfg).toContain('https://packets.exampleusd.edu');
    expect(read('classroom_import_config.js')).toContain('enabled: false');

    // Math Studio generated bundle included + manifest SHA-256 accurate
    expect(existsSync(join(outDir, 'math-studio', 'Start.html'))).toBe(true);
    const manifest = JSON.parse(readFileSync(join(outDir, 'packets-site-manifest.json'), 'utf8'));
    const entryByPath = new Map(manifest.entries.map((e) => [e.path, e]));
    for (const checkPath of ['packets-lesson.html', 'packets-drive.html', 'packets-rti.html', 'classroom_import_config.js', 'math-studio/Start.html']) {
      const entry = entryByPath.get(checkPath);
      expect(entry, checkPath).toBeTruthy();
      const actualHash = createHash('sha256').update(readFileSync(join(outDir, checkPath))).digest('hex');
      expect(entry.sha256).toBe(actualHash);
    }
    expect(res.headers).toContain('/classroom-import');
    expect(res.headers).toContain('/math-studio/*');

    // Offline-only build excludes packets-drive.html and classroom-import.html
    siteBuilder.build({
      out: offlineDir,
      pages: subsetPages,
      offlineOnly: true,
      districtConfig: cfgPath,
      quiet: true
    });
    expect(existsSync(join(offlineDir, 'packets-drive.html'))).toBe(false);
    expect(existsSync(join(offlineDir, 'classroom-import.html'))).toBe(false);
    expect(readFileSync(join(offlineDir, 'packets-lesson.html'), 'utf8')).toContain('content="exampleusd.edu"');
  }, 120000);

  it('wires packets-class.html, packets-it.html, packets-results.html, and for-districts.html cleanly', () => {
    const clsHtml = read('packets-class.html');
    expect(clsHtml).toContain('id="classroom-import-btn"');
    expect(clsHtml).toContain('id="mailbox-setup-wizard"');
    expect(clsHtml).toContain('id="mb-gen-script"');
    expect(clsHtml).toContain('href="packets-drive.html"');

    const resHtml = read('packets-results.html');
    expect(resHtml).toContain('href="packets-drive.html"');

    const itHtml = read('packets-it.html');
    expect(itHtml).toContain('packets-drive.html');
    expect(itHtml).toContain('apps_script/packets_domain_portal/');
    expect(itHtml).toContain('docs/google_byo_district_playbook.md');

    const distHtml = read('for-districts.html');
    expect(distHtml).toContain('classroom.googleapis.com');
    expect(distHtml).toContain('docs/google_byo_district_playbook.md');
  });
});
