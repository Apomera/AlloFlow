import { afterEach, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { createHmac, randomUUID, webcrypto } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const buildMailboxLite = require(path.join(ROOT, 'dev-tools', 'build_mailbox_lite.cjs'));
const districtSetup = require(path.join(ROOT, 'packets_district_setup.js'));
const driveDeliver = require(path.join(ROOT, 'packets_drive_deliver.js'));
const districtRelease = require(path.join(ROOT, 'dev-tools', 'build_district_release.cjs'));

const createdDirs = [];
afterEach(() => {
  while (createdDirs.length) {
    fs.rmSync(createdDirs.pop(), { recursive: true, force: true });
  }
  vi.restoreAllMocks();
});

function deployLiteSandbox(key) {
  const lite = buildMailboxLite();
  const cache = new Map();
  const props = new Map();
  const context = {
    Date: { now: Date.now },
    CacheService: {
      getScriptCache: () => ({
        get: (k) => cache.get(k) ?? null,
        put: (k, v) => cache.set(k, v),
        remove: (k) => cache.delete(k),
        removeAll: (keys) => keys.forEach((k) => cache.delete(k)),
        getAll: (keys) => Object.fromEntries(keys.map((k) => [k, cache.get(k)])),
      }),
    },
    PropertiesService: {
      getScriptProperties: () => ({
        getProperty: (k) => props.get(k) ?? null,
        setProperty: (k, v) => props.set(k, v),
        getProperties: () => Object.fromEntries(props),
        deleteProperty: (k) => props.delete(k),
      }),
    },
    LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock() {} }) },
    Utilities: {
      getUuid: randomUUID,
      computeHmacSha256Signature: (s, k) => createHmac('sha256', k).update(s).digest(),
      base64EncodeWebSafe: (b) => b.toString('base64url'),
    },
    ContentService: {
      MimeType: { JSON: 'json' },
      createTextOutput: (s) => ({ setMimeType: () => JSON.parse(s) }),
    },
  };
  vm.runInNewContext(
    lite.replace("PRECONFIGURED_ADMIN_TOKEN = ''", "PRECONFIGURED_ADMIN_TOKEN = '" + key + "'"),
    context
  );
  return {
    doGet: () => context.doGet(),
    call: (a, fields = {}) =>
      context.doPost({ postData: { contents: JSON.stringify({ a, c: 'LITE36', ...fields }) } }),
  };
}

describe('Sprint 36: Mailbox Lite server & codec hardening', () => {
  it('identifies Lite in doGet(), fails closed on non-lite1_ bootstrap keys, and exports a zero-scope manifest', () => {
    const validAdmin = 'lite1_' + 'a'.repeat(64);
    const okBox = deployLiteSandbox(validAdmin);
    expect(okBox.doGet()).toMatchObject({
      ok: true,
      service: 'alloflow-class-mailbox',
      lite: true,
      liteCrypto: 1,
    });
    expect(okBox.call('auth', { admin: validAdmin }).admin).toBe(true);

    // Non-lite1_ PRECONFIGURED_ADMIN_TOKEN must fail closed
    const badAdmin = 'full_key_' + 'b'.repeat(40);
    const badBox = deployLiteSandbox(badAdmin);
    expect(badBox.call('auth', { admin: badAdmin }).admin).toBe(false);

    // Explicit zero-scope appsscript.json manifest
    const anonManifest = JSON.parse(buildMailboxLite.LITE_MANIFEST);
    expect(anonManifest.oauthScopes).toEqual([]);
    expect(anonManifest.runtimeVersion).toBe('V8');
    expect(anonManifest.webapp).toEqual({ access: 'ANYONE_ANONYMOUS', executeAs: 'USER_DEPLOYING' });

    const domainManifest = JSON.parse(buildMailboxLite.buildManifest({ access: 'DOMAIN', timeZone: 'America/Chicago' }));
    expect(domainManifest.oauthScopes).toEqual([]);
    expect(domainManifest.webapp).toEqual({ access: 'DOMAIN', executeAs: 'USER_DEPLOYING' });
    expect(domainManifest.timeZone).toBe('America/Chicago');
  });

  it('rejects null on non-nullable Lite roster fields while allowing null on nullable fields', () => {
    const admin = 'lite1_' + 'c'.repeat(64);
    const box = deployLiteSandbox(admin);
    const kHash = 'lh1_' + 'A'.repeat(43);
    expect(box.call('open', { admin, k: kHash }).ok).toBe(true);
    expect(box.call('dset', { admin, p: 's', d: { roster: {} } }).ok).toBe(true);
    const joined = box.call('join', { k: kHash });
    expect(joined.ok).toBe(true);

    // Nullable fields still allow null
    for (const field of ['signal', 'viewingResourceId', 'readingTheme', 'readingThemeFavorites', 'wsProgress', 'wsProbeResult']) {
      expect(box.call('dpatch', { uid: joined.uid, pt: joined.pt, p: 's', u: { ['roster.' + joined.uid + '.' + field]: null } }).ok).toBe(true);
    }

    // Non-nullable fields reject plaintext null
    for (const field of ['xp', 'organizerProgress', 'activityProgress', 'imageDelivery']) {
      expect(box.call('dpatch', { uid: joined.uid, pt: joined.pt, p: 's', u: { ['roster.' + joined.uid + '.' + field]: null } }).ok).toBe(false);
    }
  });

  it('evicts poll options FIFO past 512 entries without dropping options from the current active poll', async () => {
    const codecWin = {};
    new Function('window', fs.readFileSync(path.join(ROOT, 'mailbox_lite_codec_module.js'), 'utf8'))(codecWin);
    const Codec = codecWin.AlloModules.MailboxLiteCodec;

    const clean = (k, v) => (k === '__proto__' || k === 'prototype' || k === 'constructor' ? undefined : v);
    let seq = 0;
    const cipherToPlain = new Map();
    const box = async (pathOrTag, value, read) => {
      if (!read) {
        const ct = 'E1.' + String(++seq).padStart(16, 'a') + '.' + 'B'.repeat(24);
        cipherToPlain.set(ct, JSON.stringify(value));
        return ct;
      }
      return JSON.parse(cipherToPlain.get(value), clean);
    };

    const codec = Codec.create(box, clean);
    // Fill option map with 511 historical poll options
    const oldBatch = Array.from({ length: 511 }, (_, i) => 'Historical option #' + i);
    const encodedOld = await codec.encode({ a: 'dset', p: 's', d: { democracy: { activeOptions: oldBatch } } });
    await codec.decode({ a: 'dget', p: 's' }, { d: encodedOld.d });

    // Now publish a 4-option poll that crosses the 512 boundary mid-batch
    const activePoll = ['Choice Alpha', 'Choice Beta', 'Choice Gamma', 'Choice Delta'];
    const encodedNew = await codec.encode({ a: 'dset', p: 's', d: { democracy: { activeOptions: activePoll } } });
    await codec.decode({ a: 'dget', p: 's' }, { d: encodedNew.d });

    // Every single option in the active poll — especially the FIRST one — must remain votable!
    for (const choice of activePoll) {
      const voteWire = await codec.encode({ a: 'dpatch', p: 's', u: { 'democracy.votes.mb-student01': choice } });
      expect(encodedNew.d.democracy.activeOptions).toContain(voteWire.u['democracy.votes.mb-student01']);
    }
  });
});

describe('Sprint 36: Mailbox Lite setup & update UI refinements', () => {
  it('offers a copyable zero-scope manifest, Workspace URL note, Lite update notice, and connected Lite badge', async () => {
    const modulesDir = path.resolve(ROOT, 'desktop/web-app/node_modules');
    const React = require(path.join(modulesDir, 'react'));
    const ReactDOMClient = require(path.join(modulesDir, 'react-dom/client'));
    const { act } = require(path.join(modulesDir, 'react-dom/test-utils'));
    global.React = window.React = React;
    global.IS_REACT_ACT_ENVIRONMENT = true;
    delete window.AlloModules?.ShareSessionSurfaces;
    loadAlloModule('view_share_session_surfaces_module.js');
    const ClassMailboxSetupView = window.AlloModules.ClassMailboxSetupView;

    const Icon = () => null;
    const copied = [];
    const baseProps = {
      ClipboardList: Icon, Copy: Icon, ExternalLink: Icon, Eye: Icon, EyeOff: Icon,
      FolderDown: Icon, Maximize: Icon, Printer: Icon, Sparkles: Icon, X: Icon,
      addDirectionsToPack: () => {}, alloPersistMailboxConfig: () => {},
      closeAllMailboxSessions: () => {}, connectMailbox: () => {},
      copyMailboxScriptSource: () => {}, copyToClipboard: (v) => copied.push(v),
      deriveDirectionsDraft: () => {}, directionsDeriving: false,
      exportMailboxConfig: () => {}, importMailboxConfig: () => {},
      mailboxScriptState: { status: 'ready' }, mailboxScriptVersion: 35,
      mbAdminInput: '', mbBusy: false, mbConfig: null,
      mbDirectionsDraft: null, mbHwEvidence: {}, mbLive: null,
      mbMode: 'sync', mbNow: Date.now(), mbQrSvg: '', mbQrError: false,
      mbResumable: [], mbRoster: {}, mbShowAdmin: false, mbStatus: '',
      mbUrlInput: '', openStudentQrPreview: () => {}, printQrSheet: () => {},
      requestEndLiveSession: () => {}, resumeMailboxLiveSession: () => {},
      retryMailboxScriptSource: () => {}, rotateMailboxAdmin: () => {},
      sendPackHome: () => {}, setMbAdminInput: () => {}, setMbConfig: () => {},
      setMbDirectionsDraft: () => {}, setMbMode: () => {}, setMbPanelOpen: () => {},
      setMbResumable: () => {}, setMbShowAdmin: () => {}, setMbStatus: () => {},
      setMbUrlInput: () => {}, setShowDirectionsComposer: () => {},
      setShowSessionModal: () => {}, shareFullPackToMailbox: () => {},
      startMailboxLiveSession: () => {}, t: () => '',
    };

    const host = document.createElement('div');
    document.body.appendChild(host);
    const root = ReactDOMClient.createRoot(host);
    try {
      await act(async () => { root.render(React.createElement(ClassMailboxSetupView, baseProps)); });
      // Click "Mailbox Lite (pilot)" button
      const liteBtn = Array.from(host.querySelectorAll('button')).find((b) => /Mailbox Lite/i.test(b.textContent || ''));
      expect(liteBtn).toBeTruthy();
      await act(async () => { liteBtn.click(); });

      expect(host.textContent).toContain('/a/macros/your-domain/s/');
      const manifestBlock = host.querySelector('[data-mailbox-lite-manifest="true"]');
      expect(manifestBlock).toBeTruthy();
      const copyManifestBtn = Array.from(manifestBlock.querySelectorAll('button')).find((b) => /zero-scope manifest/i.test(b.textContent || ''));
      expect(copyManifestBtn).toBeTruthy();
      await act(async () => { copyManifestBtn.click(); });
      expect(copied.length).toBe(1);
      expect(JSON.parse(copied[0]).oauthScopes).toEqual([]);

      // Render connected outdated Lite deployment -> sees Lite update notice + E2EE badge + Lite key guidance
      await act(async () => {
        root.render(React.createElement(ClassMailboxSetupView, {
          ...baseProps,
          mbConfig: {
            url: 'https://script.google.com/a/macros/school.edu/s/AKfycbLite/exec',
            admin: 'lite1_' + 'a'.repeat(64),
            v: 33,
            latencyMs: 95,
          },
        }));
      });
      expect(host.querySelector('[data-mailbox-lite-update-notice="33"]')).toBeTruthy();
      expect(host.querySelector('[data-mailbox-lite-badge="true"]')?.textContent).toContain('Zero Drive scopes');
      expect(host.textContent).toContain('The QR contains the class key');
      expect(host.textContent).toContain('Saving your mailbox connection does not save the class key');
      expect(host.textContent).toContain('Project Settings');
      await act(async () => {
        root.render(React.createElement(ClassMailboxSetupView, { ...baseProps, mbConfig: {
          url: 'https://script.google.com/macros/s/test/exec', admin: 'lite1_' + 'b'.repeat(40), v: 36,
        }, mbResumable: [{ c: 'TEST99', k: 'lh1_' + 'x'.repeat(43) }] }));
      });
      expect(host.textContent).toContain('original teacher browser and class key');
      expect(host.querySelector('[data-help-key="class_mailbox_resume_session"]')).toBeNull();
      expect(host.textContent).toContain('Close all sessions');
    } finally {
      await act(async () => { root.unmount(); });
      host.remove();
    }
  });
});

describe('Sprint 36: Packets Mailbox Lite detection & diagnostics', () => {
  it('diagnoses lite1_ tokens, Lite hello responses, and live-only errors cleanly in packets_class_mailbox.js', async () => {
    const clientCode = fs.readFileSync(path.join(ROOT, 'packets_class_mailbox.js'), 'utf8');
    const liteUrl = 'https://script.google.com/a/macros/school.edu/s/AKfycbLiteTest/exec';
    const fullUrl = 'https://script.google.com/a/macros/school.edu/s/AKfycbFullTest/exec';
    const calls = [];
    const win = {
      crypto: webcrypto,
      async fetch(target, init) {
        const body = JSON.parse(init.body);
        calls.push({ target, ...body });
        if (body.a === 'hello') {
          if (target === liteUrl) {
            return { ok: true, json: async () => ({ ok: true, v: 35, lite: true, liteCrypto: 1, activities: [], delivery: [] }) };
          }
          return { ok: true, json: async () => ({ ok: true, v: 35, activities: ['poll'], delivery: ['drive', 'doc'] }) };
        }
        return { ok: true, json: async () => ({ ok: false, e: 'live-only' }) };
      },
    };
    new Function('window', 'module', clientCode)(win, undefined);
    const api = win.AlloPacketClassMailbox;

    // 1. lite1_ token against a full Class Mailbox fails right after hello (never calling auth)
    await expect(api.connect(fullUrl, 'lite1_' + 'a'.repeat(40))).rejects.toThrow(/Mailbox Lite.*token/i);
    expect(calls.map((c) => c.a)).toEqual(['hello']);

    // 2. Non-lite token against a Lite endpoint fails right after hello (never calling auth)
    calls.length = 0;
    await expect(api.connect(liteUrl, 'f'.repeat(40))).rejects.toThrow(/Mailbox Lite deployment/i);
    expect(calls.map((c) => c.a)).toEqual(['hello']);
  });

  it('classifies Mailbox Lite hello payloads and blocks Lite connection files & URLs in packets-drive.html', async () => {
    expect(driveDeliver.classifyMailboxHello({ ok: true, v: 35, lite: true, liteCrypto: 1, delivery: [] })).toMatchObject({
      ok: false,
      kind: 'lite',
    });
    expect(driveDeliver.classifyMailboxHello({ ok: true, v: 35, delivery: [] })).toMatchObject({
      ok: false,
      kind: 'outdated',
    });
    expect(driveDeliver.classifyMailboxHello({ ok: true, v: 35, delivery: ['drive', 'doc'] })).toMatchObject({
      ok: true,
      kind: 'full',
      version: 35,
    });

    // Mount real packets-drive.html DOM and test Lite URL + Lite token rejection
    const html = fs.readFileSync(path.join(ROOT, 'packets-drive.html'), 'utf8');
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const fetchSpy = vi.fn(async () => ({
      ok: true,
      json: async () => ({ ok: true, v: 35, lite: true, liteCrypto: 1, delivery: [] }),
    }));
    const win = { fetch: fetchSpy, location: { protocol: 'https:', origin: 'https://packets.school.edu', hostname: 'packets.school.edu' }, navigator: {} };
    driveDeliver.mount(doc, win);

    // Test lite1_ token rejected locally with clear Mailbox Lite message
    doc.getElementById('drive-endpoint').value = 'https://script.google.com/a/macros/school.edu/s/AKfycbLite/exec';
    doc.getElementById('drive-token').value = 'lite1_' + 'a'.repeat(40);
    doc.getElementById('drive-connect').click();
    await new Promise((r) => setTimeout(r, 20));
    expect(doc.getElementById('drive-connect-status').textContent).toMatch(/Mailbox Lite/i);
    expect(fetchSpy).not.toHaveBeenCalled();

    // Test full token against a Mailbox Lite URL rejected right after hello
    doc.getElementById('drive-token').value = 'x'.repeat(40);
    doc.getElementById('drive-connect').click();
    await new Promise((r) => setTimeout(r, 20));
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    expect(doc.getElementById('drive-connect-status').textContent).toMatch(/Mailbox Lite deployment/i);
  });
});

describe('Sprint 36: Turnkey District Release bundles Mailbox Lite strictly outside site/', () => {
  it('auto-bundles AST-verified zero-scope apps-script/mailbox_lite/ outside site/ and omits it in --offline-only', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'allo-s36-rel-'));
    createdDirs.push(tmp);
    const cfgPath = path.join(tmp, 'school-config.json');
    fs.writeFileSync(cfgPath, JSON.stringify({
      kind: 'alloflow-district-config/1',
      version: 1,
      districtName: 'Oakridge USD',
      allowedMailboxDomain: 'oakridge.k12.us',
    }), 'utf8');

    // Non-offline Mode B release
    const outB = path.join(tmp, 'release-b');
    const resB = districtRelease.buildRelease({
      out: outB,
      districtConfig: cfgPath,
      pages: ['packets.html', 'packets-drive.html', 'packets-district-setup.html', 'packets-results.html'],
      log: () => {},
    });
    expect(resB.ok).toBe(true);
    expect(resB.liteBundled).toBe(true);
    const liteDir = path.join(outB, 'apps-script', 'mailbox_lite');
    expect(fs.existsSync(path.join(liteDir, 'Code.gs'))).toBe(true);
    expect(fs.existsSync(path.join(liteDir, 'appsscript.json'))).toBe(true);
    expect(fs.existsSync(path.join(liteDir, 'README.md'))).toBe(true);
    expect(fs.existsSync(path.join(outB, 'site', 'apps-script'))).toBe(false);

    const bundledCode = fs.readFileSync(path.join(liteDir, 'Code.gs'), 'utf8');
    expect(bundledCode).toContain("var PRECONFIGURED_ADMIN_TOKEN = '';");
    expect(bundledCode).not.toMatch(/DriveApp|UrlFetchApp|Session\.|ScriptApp|GmailApp|FormApp/);
    expect(JSON.parse(fs.readFileSync(path.join(liteDir, 'appsscript.json'), 'utf8')).oauthScopes).toEqual([]);
    expect(fs.readFileSync(path.join(liteDir, 'README.md'), 'utf8')).toContain('oakridge.k12.us');
    expect(fs.readFileSync(resB.summaryPath, 'utf8')).toContain('apps-script/mailbox_lite/');

    // Offline-only Mode A release omits Mailbox Lite
    const outA = path.join(tmp, 'release-a');
    const resA = districtRelease.buildRelease({
      out: outA,
      offlineOnly: true,
      pages: ['packets.html', 'packets-district-setup.html', 'packets-results.html'],
      log: () => {},
    });
    expect(resA.ok).toBe(true);
    expect(resA.liteBundled).toBe(false);
    expect(fs.existsSync(path.join(outA, 'apps-script', 'mailbox_lite'))).toBe(false);

    // IT docs & playbook mention Mode B0 Mailbox Lite zero-scope posture
    const setupRes = districtSetup.buildDistrictConfig({ mode: 'apps-script', name: 'Oakridge USD', domain: 'oakridge.k12.us' });
    expect(districtSetup.formatItChecklist(setupRes)).toContain('Mode B0 · Mailbox Lite');
    expect(districtSetup.formatItSecurityBriefHtml(setupRes)).toContain('"oauthScopes": []');
    expect(districtSetup.formatGoogleAdminGuide(setupRes)).toContain('apps-script/mailbox_lite/');
    expect(fs.readFileSync(path.join(ROOT, 'docs', 'google_byo_district_playbook.md'), 'utf8')).toContain('Mode B0: Mailbox Lite');
  });
});

describe('Sprint 38: connectMailbox Lite recovery/mismatch & student #allo_mb=L1... hash scrubbing', () => {
  function connectHarness({ pasted = '', stored = '', hello = { ok: true, v: 35, lite: true, liteCrypto: 1 }, authOk = true } = {}) {
    const artifact = fs.readFileSync(path.join(ROOT, 'host_handlers_module.js'), 'utf8');
    const url = 'https://script.google.com/a/macros/school.edu/s/AKfycbLite/exec';
    const cache = new Map(stored ? [['admin-key', stored], ['url-key', url]] : []);
    const localStorage = { getItem: (k) => cache.get(k) || null, setItem: (k, v) => cache.set(k, v) };
    const win = { React: {}, AlloModules: {}, crypto: webcrypto };
    vm.runInContext(artifact, vm.createContext({ window: win, localStorage, Date, console: { log() {}, warn() {}, error() {} } }));
    const actions = [];
    const deps = {
      mbUrlInput: url,
      mbRemember: true,
      mbAdminInput: pasted,
      mbLive: null,
      ALLO_MB_ADMIN_KEY: 'admin-key',
      ALLO_MB_URL_KEY: 'url-key',
      ALLO_MB_VERSION_KEY: 'version-key',
      _alloCleanMailboxUrl: vi.fn((u) => (String(u || '').includes('/exec') ? url : '')),
      _alloMailboxCall: vi.fn(async (_u, payload) => {
        actions.push(payload.a);
        if (payload.a === 'hello') return hello;
        if (payload.a === 'auth') return { ok: true, admin: authOk };
        if (payload.a === 'mysessions') return { ok: true, sessions: [] };
        throw new Error('Unexpected action: ' + payload.a);
      }),
      setMbBusy: vi.fn(),
      setMbStatus: vi.fn(),
      alloPersistMailboxConfig: vi.fn(),
      setMbAdminInput: vi.fn(),
      setMbConfig: vi.fn(),
      setMbResumable: vi.fn(),
      warnLog: vi.fn(),
    };
    return { connect: win.AlloModules.HostHandlers(deps).connectMailbox, deps, actions };
  }

  it('diagnoses Lite/Full token mismatches and gives accurate Lite recovery instead of broken claim loops', async () => {
    const liteKey = 'lite1_' + 'a'.repeat(64);
    const fullKey = 'f'.repeat(40);

    // 1. Lite URL + Full token -> rejected right after hello (never calling auth)
    const h1 = connectHarness({ pasted: fullKey, hello: { ok: true, v: 35, lite: true, liteCrypto: 1 } });
    expect(await h1.connect()).toBeUndefined();
    expect(h1.actions).toEqual(['hello']);
    expect(h1.deps.setMbStatus).toHaveBeenLastCalledWith(expect.stringMatching(/Mailbox Lite deployment.*lite1_/i));

    // 2. Full URL + lite1_ token -> rejected right after hello (never calling auth)
    const h2 = connectHarness({ pasted: liteKey, hello: { ok: true, v: 35 } });
    expect(await h2.connect()).toBeUndefined();
    expect(h2.actions).toEqual(['hello']);
    expect(h2.deps.setMbStatus).toHaveBeenLastCalledWith(expect.stringMatching(/Full Class Mailbox/i));

    // 3. Lite URL + empty token -> does NOT call claim; explains Lite cannot be claimed over the web
    const h3 = connectHarness({ pasted: '', hello: { ok: true, v: 35, lite: true, liteCrypto: 1 } });
    expect(await h3.connect()).toBeUndefined();
    expect(h3.actions).toEqual(['hello']);
    expect(h3.deps.setMbStatus).toHaveBeenLastCalledWith(expect.stringMatching(/Mailbox Lite cannot be claimed/i));

    // 4. Lite URL + wrong lite1_ token -> calls auth, gives Lite Code.gs/redeploy guidance
    const h4 = connectHarness({ pasted: liteKey, hello: { ok: true, v: 35, lite: true, liteCrypto: 1 }, authOk: false });
    expect(await h4.connect()).toBeUndefined();
    expect(h4.actions).toEqual(['hello', 'auth']);
    expect(h4.deps.setMbStatus).toHaveBeenLastCalledWith(expect.stringMatching(/Lite Code\.gs/i));

    // 5. Lite URL + valid lite1_ token -> connects cleanly
    const h5 = connectHarness({ pasted: liteKey, hello: { ok: true, v: 35, lite: true, liteCrypto: 1 }, authOk: true });
    const connected = await h5.connect();
    expect(connected).toMatchObject({ admin: liteKey, v: 35 });
    expect(h5.actions).toEqual(['hello', 'auth', 'mysessions']);
  });

  it('scrubs #allo_mb=L1... room keys from browser history via replaceState while preserving retry entry and other hash params', () => {
    const anti = fs.readFileSync(path.join(ROOT, 'AlloFlowANTI.txt'), 'utf8');
    const start = anti.indexOf('function _alloScrubLiteRoomKeyFromHash(');
    const end = anti.indexOf('// A saved student link', start);
    expect(start).toBeGreaterThan(0);
    expect(end).toBeGreaterThan(start);
    const scrub = new Function(anti.slice(start, end) + '\nreturn _alloScrubLiteRoomKeyFromHash;')();

    const roomKey = 'L1.' + 'a3'.repeat(32);
    const replaced = [];
    const fakeWin = {
      location: {
        href: 'https://school.example/?allo_mb=eyJ1IjoiaHR0cHM6Ly9zY3JpcHQuZ29vZ2xlLmNvbSJ9#allo_mb=' + roomKey + '&panel=open',
        hash: '#allo_mb=' + roomKey + '&panel=open',
      },
      history: {
        state: { page: 1 },
        replaceState(st, _title, next) {
          replaced.push({ st, next });
          fakeWin.location.href = next;
          fakeWin.location.hash = new URL(next).hash;
        },
      },
    };
    expect(scrub(fakeWin)).toBe(true);
    expect(replaced).toHaveLength(1);
    expect(replaced[0].next).not.toContain(roomKey);
    expect(replaced[0].next).toContain('#panel=open');
    // Calling again after scrubbing is a safe no-op
    expect(scrub(fakeWin)).toBe(false);

    // Non-Lite hash stays untouched
    const otherWin = {
      location: { href: 'https://school.example/#section=2', hash: '#section=2' },
      history: { state: null, replaceState: vi.fn() },
    };
    expect(scrub(otherWin)).toBe(false);
    expect(otherWin.history.replaceState).not.toHaveBeenCalled();

    // Retry-safe ref caching and offline-history guard are wired in AlloFlowANTI.txt
    expect(anti).toContain('mbJoinEntryRef.current = freshEntry;');
    expect(anti).toContain('if (freshEntry.lite === 1) _alloScrubLiteRoomKeyFromHash();');
    expect(anti).toContain("window.__alloQrStudentMode?.type === 'mailbox-live'");
  });

  it('keeps Organizer Reflection student hint and Teacher Submission Inbox banner accurate for Mailbox Lite', async () => {
    const anti = fs.readFileSync(path.join(ROOT, 'AlloFlowANTI.txt'), 'utf8');
    // OrganizerReflectionBoard uses download (not mailbox) when mbStudent.liveOnly is true
    expect(anti).toContain("reflectionSubmissionMethod: _alloLanConfig() ? 'lan' : (mbStudent?.url && !mbStudent.liveOnly) ? 'mailbox' : 'download'");

    // Execute the real host __alloMailboxSubmissions hook with a Lite connection
    const hookStart = anti.indexOf('      const call = payload => _alloMailboxCallWithRetry(connection.url');
    const hookEnd = anti.indexOf('      return () => { try { delete window.__alloMailboxSubmissions', hookStart);
    expect(hookStart).toBeGreaterThan(-1);
    expect(hookEnd).toBeGreaterThan(hookStart);
    const fakeWin = {};
    const transport = vi.fn();
    const openSetup = vi.fn();
    const liteConn = { url: 'https://script.google.com/macros/s/LITE/exec', admin: 'lite1_' + 'a'.repeat(40) };
    new Function('window', 'connection', 'ready', '_alloMailboxCallWithRetry', 'setMbPanelOpen', anti.slice(hookStart, hookEnd))(
      fakeWin, liteConn, true, transport, () => openSetup(),
    );
    expect(fakeWin.__alloMailboxSubmissions.connected).toBe(false);
    expect(fakeWin.__alloMailboxSubmissions.liteConnected).toBe(true);
    expect(await fakeWin.__alloMailboxSubmissions.pull({})).toEqual({ ok: false, e: 'live-only' });
    expect(transport).not.toHaveBeenCalled();

    // Mount real SubmissionInbox with liteConnected: true and verify Lite guidance renders
    const modulesDir = path.resolve(ROOT, 'desktop/web-app/node_modules');
    const React = require(path.join(modulesDir, 'react'));
    const ReactDOMClient = require(path.join(modulesDir, 'react-dom/client'));
    const { act } = require(path.join(modulesDir, 'react-dom/test-utils'));
    global.React = window.React = React;
    global.IS_REACT_ACT_ENVIRONMENT = true;
    window.__alloMailboxSubmissions = fakeWin.__alloMailboxSubmissions;
    delete window.AlloModules?.SubmissionInbox;
    loadAlloModule('view_submission_inbox_module.js');
    const SubmissionInbox = window.AlloModules.SubmissionInbox.SubmissionInbox;

    const host = document.createElement('div');
    document.body.appendChild(host);
    const root = ReactDOMClient.createRoot(host);
    try {
      await act(async () => {
        root.render(React.createElement(SubmissionInbox, {
          isOpen: true,
          onClose: () => {},
          rosterKey: null,
          addToast: () => {},
          t: () => '',
        }));
      });
      const liteNote = host.querySelector('[data-si-mailbox-lite-note="true"]');
      expect(liteNote).toBeTruthy();
      expect(liteNote.textContent).toContain('Mailbox Lite is connected');
      expect(liteNote.textContent).toContain('+ Add submissions');
      const manageBtn = liteNote.querySelector('button');
      expect(manageBtn.textContent).toContain('Manage Mailbox');
      await act(async () => { manageBtn.click(); });
      expect(openSetup).toHaveBeenCalledTimes(1);
    } finally {
      await act(async () => { root.unmount(); });
      host.remove();
      delete window.__alloMailboxSubmissions;
    }
  });
});
