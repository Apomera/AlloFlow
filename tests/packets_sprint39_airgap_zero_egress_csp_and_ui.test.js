import { describe, expect, it, afterEach } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const siteBuilder = require(path.join(ROOT, 'dev-tools', 'build_packets_site.cjs'));
const verifier = require(path.join(ROOT, 'dev-tools', 'verify_district_build.cjs'));
const districtSetup = require(path.join(ROOT, 'packets_district_setup.js'));

const createdDirs = [];
const openWindows = [];

afterEach(() => {
  while (openWindows.length) {
    try { openWindows.pop().close(); } catch (_) {}
  }
  while (createdDirs.length) {
    try { fs.rmSync(createdDirs.pop(), { recursive: true, force: true }); } catch (_) {}
  }
});

function runScriptsInHtml(html, pathname, scriptPaths) {
  const dom = new JSDOM(html, {
    url: 'https://packets.school.test' + pathname,
    runScripts: 'outside-only',
  });
  openWindows.push(dom.window);
  const ctx = dom.getInternalVMContext();
  for (const rel of scriptPaths) {
    vm.runInContext(fs.readFileSync(path.join(ROOT, rel), 'utf8'), ctx, { filename: rel });
  }
  return { win: dom.window, doc: dom.window.document };
}

describe('Sprint 39: Browser-enforced zero-egress CSP & air-gap UI for Mode A (--offline-only)', () => {
  // Allow for the offline build and both full manifest audits on slower disks.
  it('strips external https:// hosts from built --offline-only CSPs, updates manifest egress metadata, and fails closed on CSP tampering', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'allo-s39-csp-'));
    createdDirs.push(tmp);
    const out = path.join(tmp, 'site');

    const targetPages = [
      'packets.html',
      'packets-class.html',
      'packets-open.html',
      'packets-lesson.html',
      'packets-read-along.html',
      'packets-district-setup.html',
    ];
    siteBuilder.build({ out, pages: targetPages, offlineOnly: true, quiet: true });

    const classHtml = fs.readFileSync(path.join(out, 'packets-class.html'), 'utf8');
    const openHtml = fs.readFileSync(path.join(out, 'packets-open.html'), 'utf8');
    const lessonHtml = fs.readFileSync(path.join(out, 'packets-lesson.html'), 'utf8');
    const raHtml = fs.readFileSync(path.join(out, 'packets-read-along.html'), 'utf8');

    const getCsp = (html) => {
      const m = /<meta\b[^>]*http-equiv=["']Content-Security-Policy["'][^>]*\bcontent="([^"]*)"/i.exec(html);
      return m ? m[1] : '';
    };
    const classCsp = getCsp(classHtml);
    const openCsp = getCsp(openHtml);
    const lessonCsp = getCsp(lessonHtml);
    const raCsp = getCsp(raHtml);

    expect(classCsp).toContain("connect-src 'self';");
    expect(classCsp).not.toMatch(/https?:\/\//i);
    expect(openCsp).toContain("connect-src 'none'");
    expect(openCsp).not.toMatch(/https?:\/\//i);
    expect(lessonCsp).toContain("connect-src 'none'");
    expect(lessonCsp).not.toMatch(/https?:\/\//i);
    expect(raCsp).toContain("connect-src 'self' blob:;");
    expect(raCsp).not.toMatch(/https?:\/\//i);

    // Repo source files remain completely untouched
    expect(fs.readFileSync(path.join(ROOT, 'packets-class.html'), 'utf8')).toContain('https://script.google.com');
    expect(fs.readFileSync(path.join(ROOT, 'packets-read-along.html'), 'utf8')).toContain('https://huggingface.co');

    // Manifest reflects offlineOnly: true and zero active external fetch endpoints
    const manifestRaw = fs.readFileSync(path.join(out, siteBuilder.MANIFEST), 'utf8');
    const manifest = JSON.parse(manifestRaw);
    expect(manifest.offlineOnly).toBe(true);
    expect(manifest.otherSites.every((s) => /plain links/i.test(s.when))).toBe(true);

    const audited = districtSetup.inspectBuiltSiteManifest(manifestRaw);
    expect(audited.ok).toBe(true);
    expect(audited.offlineOnly).toBe(true);
    expect(audited.offlineEgressClean).toBe(true);
    expect(audited.reportText).toContain('Air-gap egress:');
    expect(audited.reportText).toContain('0 active external fetch endpoints');

    // Manifest auditor flags an offlineOnly manifest tampered with an active external site
    const badManifest = JSON.stringify({
      ...manifest,
      otherSites: [{ site: 'script.google.com', pages: ['packets-class.html'], when: 'uploads' }],
    });
    const badAudited = districtSetup.inspectBuiltSiteManifest(badManifest);
    expect(badAudited.ok).toBe(false);
    expect(badAudited.offlineEgressClean).toBe(false);

    // Verifier passes clean build with explicit zero-egress CSP confirmation
    const okAudit = verifier.verifyBuild({ site: out, offlineOnly: true });
    expect(okAudit.ok).toBe(true);
    expect(okAudit.checks.some((c) => c.includes('Zero external CSP origins verified'))).toBe(true);

    // Tamper: re-inject an external CSP host into packets-open.html AND update manifest SHA-256 -> verifier MUST still fail closed!
    const openPath = path.join(out, 'packets-open.html');
    const tamperedOpen = openHtml.replace("connect-src 'none'", 'connect-src https://script.google.com');
    const buf = Buffer.from(tamperedOpen, 'utf8');
    fs.writeFileSync(openPath, buf);
    const updatedManifest = {
      ...manifest,
      entries: manifest.entries.map((e) => (e.path === 'packets-open.html'
        ? { ...e, bytes: buf.length, sha256: crypto.createHash('sha256').update(buf).digest('hex') }
        : e)),
    };
    fs.writeFileSync(path.join(out, siteBuilder.MANIFEST), JSON.stringify(updatedManifest, null, 1) + '\n');

    const tamperedAudit = verifier.verifyBuild({ site: out, offlineOnly: true });
    expect(tamperedAudit.ok).toBe(false);
    expect(tamperedAudit.errors.some((e) => e.includes('CSP still allows external origin(s)') && e.includes('packets-open.html'))).toBe(true);
  }, 120000);

  it('prunes Class Mailbox, Drive upload, Read-Along AI download, Lesson links, and Handoff buttons in air-gapped Mode A runtime', async () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'allo-s39-ui-'));
    createdDirs.push(tmp);
    const out = path.join(tmp, 'site');

    siteBuilder.build({
      out,
      pages: ['packets.html', 'packets-class.html', 'packets-read-along.html', 'packets-lesson.html'],
      offlineOnly: true,
      quiet: true,
    });

    // 1. packets-class.html: hides Class Mailbox fold, Send cards to Drive button, Classroom button & Drive promo <p>, and shows zero-egress CSP in proof box
    const cls = runScriptsInHtml(fs.readFileSync(path.join(out, 'packets-class.html'), 'utf8'), '/packets-class.html', ['packets-page.js']);
    expect(cls.doc.getElementById('connected').hidden).toBe(true);
    expect(cls.doc.getElementById('send-quick-cards-drive').hidden).toBe(true);
    expect(cls.doc.getElementById('classroom-import-btn').hidden).toBe(true);
    const drivePromoLink = cls.doc.querySelector('a[href="packets-drive.html"]');
    expect(drivePromoLink.hidden).toBe(true);
    expect(drivePromoLink.parentElement.hidden).toBe(true);
    const airgapNote = cls.doc.querySelector('[data-offline-airgap-note="true"]');
    expect(airgapNote).toBeTruthy();
    expect(airgapNote.textContent).toContain('Air-gapped school site');
    expect(cls.doc.querySelector('[data-show-rule]').textContent).not.toContain('script.google.com');

    // 2. packets-read-along.html: disables & hides Hugging Face voice download while keeping microphone/Device Voice intact
    const ra = runScriptsInHtml(fs.readFileSync(path.join(out, 'packets-read-along.html'), 'utf8'), '/packets-read-along.html', ['packets-page.js']);
    expect(ra.doc.getElementById('get-voice').hidden).toBe(true);
    expect(ra.doc.getElementById('get-voice').disabled).toBe(true);
    expect(ra.doc.getElementById('f-voice').disabled).toBe(true);
    expect(ra.doc.getElementById('hear-sample').hidden).toBe(true);
    expect(ra.doc.querySelector('[data-offline-voice-note="true"]').textContent).toContain('air-gapped school site');
    expect(ra.doc.querySelector('[data-show-rule]').textContent).not.toContain('huggingface.co');

    // 3. packets-lesson.html + packets-lesson.js: hides feedback link and skips mailbox network call
    const lessonDom = new JSDOM(fs.readFileSync(path.join(out, 'packets-lesson.html'), 'utf8'), {
      url: 'https://packets.school.test/packets-lesson.html#test',
      runScripts: 'outside-only',
    });
    openWindows.push(lessonDom.window);
    let mailboxOpenCalled = false;
    lessonDom.window.AlloPacketClassMailbox = {
      open: async () => { mailboxOpenCalled = true; throw new Error('should not be called'); },
    };
    vm.runInContext(fs.readFileSync(path.join(ROOT, 'packets-lesson.js'), 'utf8'), lessonDom.getInternalVMContext(), { filename: 'packets-lesson.js' });
    expect(mailboxOpenCalled).toBe(false);
    expect(lessonDom.window.document.querySelector('a[href*="packets-feedback.html"]').hidden).toBe(true);
    expect(lessonDom.window.document.querySelector('footer').hidden).toBe(true);
    expect(lessonDom.window.document.getElementById('status').textContent).toContain('offline files only');

    // 4. packets_handoff.js suppresses Drive & Classroom buttons in air-gapped builds, keeps Add to Unit Playlist, and stays intact in normal builds
    const offHandoff = runScriptsInHtml(
      '<!doctype html><html><head><meta name="alloflow-offline-only" content="1"></head><body><div id="box"></div></body></html>',
      '/packets-make.html',
      ['packets_handoff.js']
    );
    const offBox = offHandoff.doc.getElementById('box');
    const getFile = () => ({ name: 'sample.html', bytes: new Uint8Array([65, 66]) });
    expect(offHandoff.win.AlloPacketHandoff.mountSendToDriveButton(offBox, getFile)).toBeNull();
    expect(offHandoff.win.AlloPacketHandoff.mountClassroomRosterButton(offBox, () => {})).toBeNull();
    const playlistBtn = offHandoff.win.AlloPacketHandoff.mountAddToPlaylistButton(offBox, getFile);
    expect(playlistBtn).toBeTruthy();
    expect(offBox.querySelector('[data-add-to-playlist]')).toBeTruthy();
    expect(offBox.querySelector('[data-send-to-drive]')).toBeNull();
    await expect(offHandoff.win.AlloPacketHandoff.sendToDrive(getFile())).rejects.toThrow(/air-gapped/i);

    const normHandoff = runScriptsInHtml(
      '<!doctype html><html><head></head><body><div id="box"></div></body></html>',
      '/packets-make.html',
      ['packets_handoff.js']
    );
    const normBox = normHandoff.doc.getElementById('box');
    normHandoff.win.AlloPacketHandoff.mountAddToPlaylistButton(normBox, getFile);
    normHandoff.win.AlloPacketHandoff.mountClassroomRosterButton(normBox, () => {});
    expect(normBox.querySelector('[data-add-to-playlist]')).toBeTruthy();
    expect(normBox.querySelector('[data-send-to-drive]')).toBeTruthy();
    expect(normBox.querySelector('[data-classroom-import]')).toBeTruthy();
  }, 30000);

  it('keeps Teacher Day-1 Quick-Start Card studio counts synced to 14 studios and 12-studio Firm-Up Radar', () => {
    const modeA = districtSetup.buildDistrictConfig({ mode: 'offline', name: 'Oakridge USD' });
    const cardHtml = districtSetup.formatTeacherRolloutCardHtml(modeA);
    expect(cardHtml).toContain('all 14 K–8 Literacy &amp; Visual Math studios');
    expect(cardHtml).toContain('12-studio Firm-Up Radar');
  });
});
