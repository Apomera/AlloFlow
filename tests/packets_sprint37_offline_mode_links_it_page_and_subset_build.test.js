import { afterEach, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const siteBuilder = require(path.join(ROOT, 'dev-tools', 'build_packets_site.cjs'));
const verifier = require(path.join(ROOT, 'dev-tools', 'verify_district_build.cjs'));

const createdDirs = [];
afterEach(() => {
  while (createdDirs.length) {
    fs.rmSync(createdDirs.pop(), { recursive: true, force: true });
  }
  vi.restoreAllMocks();
});

function runPacketsPageOnHtml(html, pathname) {
  const pageJs = fs.readFileSync(path.join(ROOT, 'packets-page.js'), 'utf8');
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const openCalls = [];
  const win = {
    document: doc,
    location: { protocol: 'https:', host: 'packets.school.edu', hostname: 'packets.school.edu', pathname: pathname || '/packets-district-setup.html', search: '', hash: '' },
    open: (url, target, features) => { openCalls.push({ url, target, features }); return null; },
    addEventListener: () => {},
    MutationObserver: window.MutationObserver,
    innerWidth: 1280,
  };
  new Function('window', 'document', pageJs)(win, doc);
  return { doc, win, openCalls };
}

describe('Sprint 37: Air-gapped Mode A offline-only build, link pruning, subset builds & IT page', () => {
  it('succeeds on narrow --pages subset builds loading packets-print-cards.js without packets-results.html', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'allo-s37-sub-'));
    createdDirs.push(tmp);
    const out = path.join(tmp, 'site');
    const built = siteBuilder.build({
      out,
      pages: ['packets.html', 'packets-morphology-teach.html', 'packets-district-setup.html'],
      offlineOnly: true,
      log: () => {},
    });
    expect(built.count).toBeGreaterThan(5);
    expect(fs.existsSync(path.join(out, 'packets_zip.js'))).toBe(true);
    const audit = verifier.verifyBuild({ site: out, offlineOnly: true });
    expect(audit.ok).toBe(true);
  });

  it('stamps alloflow-offline-only meta tag on --offline-only builds and fails verification if stripped', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'allo-s37-off-'));
    createdDirs.push(tmp);
    const out = path.join(tmp, 'site');
    siteBuilder.build({
      out,
      pages: ['packets.html', 'packets-district-setup.html', 'packets-morphology-teach.html', 'packets-quiz-export.html', 'packets-it.html'],
      offlineOnly: true,
      log: () => {},
    });

    for (const page of ['index.html', 'packets.html', 'packets-district-setup.html', 'packets-morphology-teach.html', 'packets-quiz-export.html', 'packets-it.html', 'allopedia-k3.html', 'pae-study.html', 'pae-library.html']) {
      const builtHtml = fs.readFileSync(path.join(out, page), 'utf8');
      expect(builtHtml).toContain('<meta name="alloflow-offline-only" content="1">');
    }
    expect(verifier.verifyBuild({ site: out, offlineOnly: true }).ok).toBe(true);

    const adultPage = path.join(out, 'pae-study.html');
    const studyHtml = fs.readFileSync(adultPage, 'utf8');
    fs.writeFileSync(adultPage, studyHtml.replace("connect-src 'none'", "connect-src https://example.org"));
    expect(verifier.verifyBuild({ site: out, offlineOnly: true }).errors.some(e =>
      e.includes('external origin') && e.includes('pae-study.html'))).toBe(true);
    fs.writeFileSync(adultPage, studyHtml);

    // Tamper: strip meta tag from packets-it.html -> verifier must catch it
    const itPath = path.join(out, 'packets-it.html');
    fs.writeFileSync(itPath, fs.readFileSync(itPath, 'utf8').replace('<meta name="alloflow-offline-only" content="1">', ''), 'utf8');
    const tampered = verifier.verifyBuild({ site: out, offlineOnly: true });
    expect(tampered.ok).toBe(false);
    expect(tampered.errors.some((e) => e.includes('alloflow-offline-only'))).toBe(true);
  });

  it('prunes omitted links, hides Drive-upload buttons, and redirects studio Form Builder handoffs to packets-quiz-export.html in offline-only mode', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'allo-s37-dom-'));
    createdDirs.push(tmp);
    const out = path.join(tmp, 'site');
    siteBuilder.build({
      out,
      pages: ['packets.html', 'packets-district-setup.html', 'packets-morphology-teach.html', 'packets-quiz-export.html'],
      offlineOnly: true,
      log: () => {},
    });

    // 1. District Setup built for Mode A
    const dsBuilt = fs.readFileSync(path.join(out, 'packets-district-setup.html'), 'utf8');
    const ds = runPacketsPageOnHtml(dsBuilt, '/packets-district-setup.html');
    expect(ds.win.AlloPacketPage.isOfflineOnly()).toBe(true);
    const topLink = ds.doc.querySelector('a.top-link');
    expect(topLink.getAttribute('href')).toBe('packets-quiz-export.html');
    expect(topLink.textContent).toBe('Offline Quiz & Paper Builder');
    const feedbackLink = ds.doc.querySelector('a[href*="packets-feedback.html"]');
    expect(feedbackLink.hidden).toBe(true);
    expect(ds.doc.querySelectorAll('a[href^="packets-drive.html"]:not([hidden])').length).toBe(0);

    // 2. Morphology Studio built for Mode A
    const morphBuilt = fs.readFileSync(path.join(out, 'packets-morphology-teach.html'), 'utf8');
    const morph = runPacketsPageOnHtml(morphBuilt, '/packets-morphology-teach.html');
    expect(morph.doc.getElementById('mt-send-drive').hidden).toBe(true);
    expect(morph.doc.getElementById('mt-done-open-form').textContent).toBe('Open in Offline Quiz & Paper Builder');
    // Clicking studio Quiz Builder calls window.open('packets-drive.html#form-title=...') -> redirected to packets-quiz-export.html!
    morph.win.open('packets-drive.html#form-title=Morph%20Check&form-lines=Q1%20%7C%20*A%20%7C%20B', '_blank', 'noopener');
    expect(morph.openCalls).toEqual([
      { url: 'packets-quiz-export.html#form-title=Morph%20Check&form-lines=Q1%20%7C%20*A%20%7C%20B', target: '_blank', features: 'noopener' },
    ]);

    // 3. Normal (non-offline) source page remains completely unchanged
    const normalDs = runPacketsPageOnHtml(fs.readFileSync(path.join(ROOT, 'packets-district-setup.html'), 'utf8'), '/packets-district-setup.html');
    expect(normalDs.win.AlloPacketPage.isOfflineOnly()).toBe(false);
    expect(normalDs.doc.querySelector('a.top-link').getAttribute('href')).toBe('packets-drive.html');
    expect(normalDs.doc.querySelector('a[href*="packets-feedback.html"]').hidden).toBe(false);
  });

  it('updates packets-it.html with District Setup, Offline Quiz Builder, and Mode B0 Mailbox Lite while preserving IT guide invariants', () => {
    const itHtml = fs.readFileSync(path.join(ROOT, 'packets-it.html'), 'utf8');
    const doc = new DOMParser().parseFromString(itHtml, 'text/html');
    expect(doc.querySelector('a[href="packets-district-setup.html"]')).toBeTruthy();
    expect(doc.querySelector('a[href="packets-quiz-export.html"]')).toBeTruthy();
    expect(itHtml).toContain('Mailbox Lite');
    expect(itHtml).toContain('"oauthScopes": []');
    expect(doc.body.textContent.replace(/#learner=\w*/g, '')).not.toMatch(/\blearners?\b/i);
    expect([...doc.querySelectorAll('h2')].map((h) => h.textContent.trim())).toEqual([
      'Where the data goes',
      'Check it yourself',
      'The facts, for a privacy review',
      'Known limits',
    ]);
  });
});
