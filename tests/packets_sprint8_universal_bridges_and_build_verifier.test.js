import { afterAll, afterEach, describe, expect, it, vi } from 'vitest';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { webcrypto } from 'node:crypto';
import { createRequire } from 'node:module';
import { TextDecoder, TextEncoder } from 'node:util';
import vm from 'node:vm';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const districtCli = require('../dev-tools/init_district_config.cjs');
const siteBuilder = require('../dev-tools/build_packets_site.cjs');
const buildVerifier = require('../dev-tools/verify_district_build.cjs');

const read = (file) => readFileSync(file, 'utf8');
const openWindows = [];
const tempDirs = [];

afterEach(() => {
  while (openWindows.length) {
    try { openWindows.pop().close(); } catch (_) {}
  }
});
afterAll(() => {
  for (const d of tempDirs) {
    try { rmSync(d, { recursive: true, force: true }); } catch (_) {}
  }
});

describe('Sprint 8: Universal Drive handoff & Classroom Roster bridge in packets_handoff.js', () => {
  it('auto-mounts Send to Google Drive alongside Add to Unit Playlist and hands off bytes cleanly', async () => {
    const dom = new JSDOM('<!doctype html><html><body><div id="row"></div></body></html>', {
      url: 'https://packets.school.edu/packets-vocab.html',
      runScripts: 'outside-only'
    });
    const w = dom.window, d = w.document;
    openWindows.push(w);
    w.TextEncoder = TextEncoder;
    w.eval(read('packets_handoff.js'));

    const ho = w.AlloPacketHandoff;
    const redirected = [];
    ho.redirect = vi.fn(async (file, href, hash) => {
      redirected.push({ file, href, hash });
      return true;
    });

    const row = d.getElementById('row');
    ho.mountAddToPlaylistButton(row, () => ({ name: 'short-vowels.html', bytes: '<html>packet</html>' }));

    expect(row.querySelector('[data-add-to-playlist="1"]')).toBeTruthy();
    const driveBtn = row.querySelector('[data-send-to-drive="1"]');
    expect(driveBtn).toBeTruthy();
    expect(driveBtn.textContent).toBe('Send to Google Drive');

    driveBtn.click();
    await new Promise((r) => setTimeout(r, 20));
    expect(redirected).toHaveLength(1);
    expect(redirected[0].href).toBe('packets-drive.html');
    expect(redirected[0].hash).toBe('#deliver-file');
    expect(redirected[0].file.name).toBe('short-vowels.html');
    expect(new TextDecoder().decode(new Uint8Array(redirected[0].file.bytes))).toBe('<html>packet</html>');
  });

  it('mounts Import from Google Classroom inside mountBatchListHelper and mountClassList over HTTPS, enforces same-origin popup verification, and omits on file://', async () => {
    // 1. HTTPS origin: mounts and receives verified Classroom roster postMessage
    const dom = new JSDOM('<!doctype html><html><body><details><div class="field"><textarea id="names"></textarea></div></details></body></html>', {
      url: 'https://packets.school.edu/packets-choice.html',
      runScripts: 'outside-only'
    });
    const w = dom.window, d = w.document;
    openWindows.push(w);
    w.eval(read('packets_handoff.js'));

    const replies = [];
    const fakePopup = {
      postMessage: vi.fn((msg, origin) => { replies.push({ msg, origin }); })
    };
    w.open = vi.fn(() => fakePopup);

    const ta = d.getElementById('names');
    w.AlloPacketHandoff.mountBatchListHelper(ta, { maxNames: 40 });
    const importBtn = d.querySelector('[data-classroom-import="1"]');
    expect(importBtn).toBeTruthy();
    expect(importBtn.textContent).toBe('Import from Google Classroom');

    importBtn.click();
    expect(w.open).toHaveBeenCalledWith('classroom-import.html', '_blank');

    // Wrong origin must be ignored
    w.dispatchEvent(new w.MessageEvent('message', {
      origin: 'https://evil.example',
      source: fakePopup,
      data: { type: 'alloflow-classroom-roster', protocol: 1, json: JSON.stringify({ students: { Evil1: {} } }) }
    }));
    expect(ta.value).toBe('');

    // Valid same-origin message from popup populates textarea and sends ack
    w.dispatchEvent(new w.MessageEvent('message', {
      origin: 'https://packets.school.edu',
      source: fakePopup,
      data: {
        type: 'alloflow-classroom-roster',
        protocol: 1,
        json: JSON.stringify({ students: { BlueFox: {}, RedOwl: {}, GreenFinch: {} } })
      }
    }));
    expect(ta.value).toBe('BlueFox\nRedOwl\nGreenFinch');
    expect(replies).toHaveLength(1);
    expect(replies[0].msg).toMatchObject({ type: 'alloflow-classroom-roster-received', ok: true });
    expect(replies[0].origin).toBe('https://packets.school.edu');

    // 2. file:// origin: Classroom button must stay omitted
    const fileDom = new JSDOM('<!doctype html><html><body><div class="field"><textarea id="fnames"></textarea></div></body></html>', {
      url: 'file:///C:/Users/teacher/packets-choice.html',
      runScripts: 'outside-only'
    });
    const fw = fileDom.window, fd = fw.document;
    openWindows.push(fw);
    fw.eval(read('packets_handoff.js'));
    fw.AlloPacketHandoff.mountBatchListHelper(fd.getElementById('fnames'), { maxNames: 40 });
    expect(fd.querySelector('[data-classroom-import="1"]')).toBeNull();
  });
});

describe('Sprint 8: Starter Pack Library Send to Google Drive handoff', () => {
  it('renders data-pack-drive on Starter Pack cards and hands off a built offline HTML packet to packets-drive.html#deliver-file', async () => {
    const html = read('packets-packs.html');
    const scripts = [...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/gi)].map((m) => m[1]);
    const dom = new JSDOM(html, { url: 'https://packets.school.edu/packets-packs.html', runScripts: 'outside-only', pretendToBeVisual: true });
    const w = dom.window, d = w.document;
    openWindows.push(w);
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    Object.defineProperty(w, 'crypto', { configurable: true, value: webcrypto });
    w.HTMLElement.prototype.scrollIntoView = () => {};

    const ctx = dom.getInternalVMContext();
    for (const s of scripts) {
      vm.runInContext(read(s), ctx, { filename: s });
    }
    d.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
    await new Promise((r) => setTimeout(r, 60));

    const redirected = [];
    w.AlloPacketHandoff.redirect = vi.fn(async (file, href, hash) => {
      redirected.push({ file, href, hash });
      return true;
    });

    const driveBtn = d.querySelector('[data-pack-drive]');
    expect(driveBtn).toBeTruthy();
    driveBtn.click();
    for (let i = 0; i < 100 && !redirected.length; i++) {
      await new Promise((r) => setTimeout(r, 20));
    }
    expect(redirected).toHaveLength(1);
    expect(redirected[0].href).toBe('packets-drive.html');
    expect(redirected[0].hash).toBe('#deliver-file');
    expect(redirected[0].file.name).toMatch(/\.html$/);
    expect(new TextDecoder().decode(new Uint8Array(redirected[0].file.bytes))).toContain('alloflow-packet-manifest');
  });
});

describe('Sprint 8: Post-Build District Deployment Audit CLI (verify_district_build.cjs)', () => {
  // This integration check writes two sites and re-reads their contents in four separate audits.
  it('passes verified district & offline-only builds, and fails on tampered hashes, unlisted files, or secret leaks', () => {
    const workDir = mkdtempSync(join(tmpdir(), 'alloflow-sprint8-verify-'));
    tempDirs.push(workDir);
    const cfgPath = join(workDir, 'district.json');
    const siteDir = join(workDir, 'site');
    const offlineDir = join(workDir, 'site-offline');

    districtCli.runCli([
      '--out=' + cfgPath,
      '--name=Oakridge USD',
      '--domain=oakridge.k12.us',
      '--client-id=777666555-oak.apps.googleusercontent.com',
      '--origin=https://packets.oakridge.k12.us',
      '--generate-rti-key',
    ], { log() {}, error() {} });

    const subsetPages = ['packets.html', 'packets-class.html', 'packets-lesson.html', 'packets-drive.html', 'packets-rti.html'];
    siteBuilder.build({ out: siteDir, pages: subsetPages, districtConfig: cfgPath, quiet: true });

    // 1. Clean district build passes 100%
    const okRes = buildVerifier.verifyBuild({ site: siteDir, districtConfig: cfgPath });
    expect(okRes.ok, okRes.errors.join('\n')).toBe(true);
    expect(okRes.checks.some((c) => /Manifest SHA-256 verified/.test(c))).toBe(true);
    expect(okRes.checks.some((c) => /oakridge\.k12\.us/.test(c))).toBe(true);
    expect(okRes.checks.some((c) => /RTI recovery public key/.test(c))).toBe(true);
    expect(okRes.checks.some((c) => /Google Classroom OAuth/.test(c))).toBe(true);

    // 2. Clean offline-only build passes with --offline-only
    siteBuilder.build({ out: offlineDir, pages: subsetPages, districtConfig: cfgPath, offlineOnly: true, quiet: true });
    const okOff = buildVerifier.verifyBuild({ site: offlineDir, districtConfig: cfgPath, offlineOnly: true });
    expect(okOff.ok, okOff.errors.join('\n')).toBe(true);

    // 3. Tampered file triggers SHA-256 mismatch
    writeFileSync(join(siteDir, 'packets-class.html'), readFileSync(join(siteDir, 'packets-class.html'), 'utf8') + '\n<!-- edit -->', 'utf8');
    const tamperRes = buildVerifier.verifyBuild({ site: siteDir, districtConfig: cfgPath });
    expect(tamperRes.ok).toBe(false);
    expect(tamperRes.errors.some((e) => /SHA-256 mismatch.*packets-class\.html/.test(e))).toBe(true);

    // 4. Accidentally dropped private recovery key file triggers BOTH unlisted-file & secret-leak failures
    writeFileSync(join(siteDir, 'oakridge.PRIVATE-RECOVERY-KEY.txt'), 'AFSK1.secretkeymaterial1234567890', 'utf8');
    const leakRes = buildVerifier.verifyBuild({ site: siteDir, districtConfig: cfgPath });
    expect(leakRes.ok).toBe(false);
    expect(leakRes.errors.some((e) => /Unlisted file/.test(e))).toBe(true);
    expect(leakRes.errors.some((e) => /Private key or secret filename/.test(e))).toBe(true);
    expect(leakRes.errors.some((e) => /Detected secret key/.test(e))).toBe(true);
  }, 120000);
});
