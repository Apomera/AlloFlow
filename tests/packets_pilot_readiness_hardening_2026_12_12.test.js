import { describe, it, expect, afterAll } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createHash, webcrypto } from 'node:crypto';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';
import { presentCopies } from './helpers/build_mirrors.js';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const sha256 = (rel) => createHash('sha256').update(fs.readFileSync(path.join(ROOT, rel))).digest('hex');

const site = require('../dev-tools/build_packets_site.cjs');
const qr = require('../packets_qr_crypto.js');
const { inspectWorkflow } = require('../dev-tools/check_security_safeguards.cjs');

const dirs = [];
afterAll(() => {
  for (const d of dirs) {
    try { fs.rmSync(d, { recursive: true, force: true }); } catch (_) {}
  }
});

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

describe('Packets pilot readiness & configuration hardening (2026-12-12)', () => {
  it('hardens root _headers for /packets* with DENY framing, no-referrer, scoped Permissions-Policy, and asset caching', () => {
    const blocks = parseHeaderBlocks(read('_headers'));
    const p = blocks.get('/packets*') || [];
    expect(p).toContain('! Referrer-Policy');
    expect(p).toContain('! Permissions-Policy');
    expect(p).toContain('! Content-Security-Policy');
    expect(p).toContain('X-Frame-Options: DENY');
    expect(p).toContain('Referrer-Policy: no-referrer');
    expect(p).toContain("Content-Security-Policy: frame-ancestors 'none'; object-src 'none'; base-uri 'none'");
    expect(p.some((l) => l.startsWith('Permissions-Policy:') && l.includes('camera=()') && l.includes('microphone=()'))).toBe(true);
    expect(p).toContain('Cache-Control: no-cache');

    for (const r of ['/packets-qr', '/packets-qr.html']) {
      const qrRules = blocks.get(r) || [];
      expect(qrRules, r).toContain('! Permissions-Policy');
      expect(qrRules.some((l) => l.includes('camera=(self)') && l.includes('microphone=()')), r).toBe(true);
    }
    for (const r of ['/packets-make', '/packets-make.html', '/packets-read-along', '/packets-read-along.html']) {
      const micRules = blocks.get(r) || [];
      expect(micRules, r).toContain('! Permissions-Policy');
      expect(micRules.some((l) => l.includes('microphone=(self)') && l.includes('camera=()')), r).toBe(true);
    }
    for (const shard of ['/packets_vocab/*', '/packets_vocab_ext/*', '/packets_cat_pools/*', '/word_sounds_symbols/*', '/packets_meaning_audio/*']) {
      expect(blocks.get(shard) || [], shard).toContain('Cache-Control: public, max-age=31536000, immutable');
    }
    expect(blocks.get('/packets*.js') || []).toContain('Cache-Control: public, max-age=86400, stale-while-revalidate=604800');
  });

  it('adds HSTS, Cache-Control, --offline-only, and --district-rti-key injection to dev-tools/build_packets_site.cjs', () => {
    if (!globalThis.crypto) globalThis.crypto = webcrypto;
    const headers = site.headersText(['packets.html', 'packets-qr.html', 'packets-make.html']);
    const blocks = parseHeaderBlocks(headers);
    expect(blocks.get('/*')).toContain('Strict-Transport-Security: max-age=31536000; includeSubDomains');
    expect(blocks.get('/packets')).toContain('Cache-Control: no-cache');
    expect(blocks.get('/word_audio_shards/*')).toContain('Cache-Control: public, max-age=31536000, immutable');
    expect(blocks.get('/*.js')).toContain('Cache-Control: public, max-age=86400, stale-while-revalidate=604800');

    const offlinePlan = site.plan({ offlineOnly: true });
    for (const optPage of site.OUTBOUND_OPTIONAL_PAGES) {
      expect(offlinePlan.pages, optPage).not.toContain(optPage);
    }
    expect(offlinePlan.pages).toContain('packets.html');
    expect(offlinePlan.pages).toContain('packets-rti.html');

    expect(() => site.validateDistrictRtiKey('not-a-key')).toThrow(/AFPK1/);
    const pair = qr.generateKeyPair('District Test');
    expect(site.validateDistrictRtiKey(pair.publicKey)).toBe(pair.publicKey);

    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'packets-district-key-'));
    dirs.push(tmp);
    const out = path.join(tmp, 'site');
    const built = site.build({ out, quiet: true, pages: ['packets.html', 'packets-rti.html'], districtRtiKey: pair.publicKey });
    const builtRti = fs.readFileSync(path.join(out, 'packets-rti.html'), 'utf8');
    expect(builtRti).toContain(`<meta name="alloflow-rti-district-key" content="${pair.publicKey}">`);
    // Repo copy remains untouched (empty meta content).
    expect(read('packets-rti.html')).toContain('<meta name="alloflow-rti-district-key" content="">');
    const manifest = JSON.parse(fs.readFileSync(path.join(out, site.MANIFEST), 'utf8'));
    const rtiEntry = manifest.entries.find((e) => e.path === 'packets-rti.html');
    expect(rtiEntry.bytes).toBe(Buffer.byteLength(builtRti, 'utf8'));
    expect(rtiEntry.sha256).toBe(createHash('sha256').update(builtRti, 'utf8').digest('hex'));
    expect(built.count).toBeGreaterThan(5);
  });

  it('adds proof disclosure to packets-class.html, skip link and lazy activity builders to packets-lesson.html, and Make for my class to packets-page.js', () => {
    const classDoc = new JSDOM(read('packets-class.html')).window.document;
    const proof = classDoc.querySelector('header details.proof');
    expect(proof).toBeTruthy();
    expect(proof.hasAttribute('open')).toBe(false);
    expect(proof.querySelector('[data-show-rule]')).toBeTruthy();

    const lessonHtml = read('packets-lesson.html');
    const lessonDoc = new JSDOM(lessonHtml).window.document;
    const skip = lessonDoc.querySelector('a.skip');
    expect(skip).toBeTruthy();
    expect(skip.getAttribute('href')).toBe('#welcome');
    expect(lessonDoc.getElementById('welcome').getAttribute('tabindex')).toBe('-1');
    // Activity-specific builders are lazy-loaded in packets-lesson.js instead of eagerly fetched on every student visit.
    for (const lazy of ['word_sounds_core.js', 'packet_math_practice_builder.js', 'packet_read_along_builder.js', 'packets_class_recordings.js']) {
      expect(lessonHtml, lazy).not.toContain(`src="${lazy}"`);
      expect(read('packets-lesson.js'), lazy).toContain(`'${lazy}'`);
    }
    const lessonPlan = site.plan({ pages: ['packets.html', 'packets-lesson.html'] });
    for (const lazy of ['word_sounds_core.js', 'packet_math_practice_builder.js', 'packet_read_along_builder.js', 'packets_class_recordings.js']) {
      expect(lessonPlan.files.has(lazy), 'site plan retains ' + lazy).toBe(true);
    }

    expect(read('packets-page.js')).toContain("['packets-class.html', 'Make for my class']");
    const menuDom = new JSDOM(read('packets-vocab.html'), { runScripts: 'outside-only', url: 'https://packets.test/site/packets-vocab.html' });
    menuDom.window.eval(read('packets-page.js'));
    const menuLinks = [...menuDom.window.document.querySelectorAll('details.top-menu nav a[href]')];
    // 2026-12-13: DI teach studios and Math Intervention Studio expanded TOP_MENU_GROUPS beyond the initial 25 links.
    expect(menuLinks.length).toBeGreaterThanOrEqual(25);
    expect(menuLinks.some((a) => a.getAttribute('href') === 'packets-class.html' && a.textContent === 'Make for my class')).toBe(true);
    menuDom.window.close();
  });

  it('discloses the Open-page sandboxed microphone boundary for Read-Along files with Student Voice Practice', () => {
    const openDoc = new JSDOM(read('packets-open.html')).window.document;
    const micNote = openDoc.getElementById('mic-note');
    expect(micNote).toBeTruthy();
    expect(micNote.hidden).toBe(true);
    expect(micNote.textContent).toContain('Open a practice file');
    expect(read('packets-open.js')).toContain("show('mic-note'");
    expect(read('docs/packets-rti-pilot.md')).not.toMatch(/Saved files are unencrypted|requests an unencrypted JSON download/);
  });

  it('adds a workflow-safeguard-compliant packets-gate job in .github/workflows/verify.yml and keeps modified deliverables mirrored', () => {
    const yml = read('.github/workflows/verify.yml');
    expect(inspectWorkflow(yml, 'verify.yml')).toEqual([]);
    expect(yml).toContain('packets-gate:');
    expect(yml).toContain('node dev-tools/build_packets_site.cjs --plan --offline-only');
    expect(yml).toContain('node dev-tools/build_word_sounds_take_home.cjs --check');

    const mirrored = [
      'packets-about.html',
      'packets-class.html',
      'packets-feedback.html',
      'packets-feedback.js',
      'packets-it.html',
      'packets-lesson.html',
      'packets-lesson.js',
      'packets-open.html',
      'packets-open.js',
      'packets-page.js',
    ];
    for (const file of mirrored) {
      const rootHash = sha256(file);
      for (const dir of presentCopies(['desktop/web-app/public', 'desktop/app-build', 'desktop/web-app/build'])) {
        expect(sha256(`${dir}/${file}`), `${dir}/${file}`).toBe(rootHash);
      }
    }
  });
});
