import { afterEach, describe, expect, it } from 'vitest';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { TextDecoder, TextEncoder } from 'node:util';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(__dirname, '..');
const PUBLIC_ROOT = path.join(ROOT, 'desktop', 'web-app', 'public');
const BUILD_ROOT = path.join(ROOT, 'desktop', 'web-app', 'build');

const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const sha256 = (filePath) => crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');

const openWindows = [];
afterEach(() => {
  while (openWindows.length) {
    try { openWindows.pop().close(); } catch (_) {}
  }
});

function bootHtmlPage(htmlFile, scripts, opts = {}) {
  const html = read(htmlFile);
  const scrollCalls = [];
  const downloads = [];
  const dom = new JSDOM(html, {
    url: opts.url || `https://packets.local/${htmlFile}`,
    runScripts: 'outside-only',
    pretendToBeVisual: true,
  });
  const win = dom.window;
  const doc = win.document;
  openWindows.push(win);

  const initialStyleCount = doc.querySelectorAll('style').length;

  win.TextEncoder = TextEncoder;
  win.TextDecoder = TextDecoder;
  win.Blob = class MockBlob {
    constructor(parts, blobOpts) {
      this._parts = parts || [];
      this.type = (blobOpts && blobOpts.type) || '';
      this.body = this._parts.map((p) => (typeof p === 'string' ? p : Buffer.isBuffer(p) ? p.toString('utf8') : String(p))).join('');
      this._buf = Buffer.concat(this._parts.map((p) => (Buffer.isBuffer(p) ? p : (p instanceof Uint8Array ? Buffer.from(p) : Buffer.from(String(p), 'utf8')))));
    }
    get size() { return this._buf.length; }
  };
  win.URL.createObjectURL = (blob) => {
    downloads.push({ blob });
    return `blob:https://packets.local/w31-${downloads.length}`;
  };
  win.URL.revokeObjectURL = () => {};
  win.HTMLAnchorElement.prototype.click = function () {
    if (downloads.length) downloads[downloads.length - 1].name = this.download;
  };
  win.scrollTo = function () {};
  win.print = function () {};
  win.matchMedia = (query) => ({
    matches: opts.reducedMotion !== false && /prefers-reduced-motion\s*:\s*reduce/i.test(query),
    media: query,
    addEventListener() {},
    removeEventListener() {},
  });
  win.HTMLElement.prototype.scrollIntoView = function (arg) {
    scrollCalls.push({ id: this.id, tag: this.tagName, opts: arg });
  };
  if (typeof opts.beforeScripts === 'function') {
    opts.beforeScripts(win, doc);
  }

  const ctx = dom.getInternalVMContext();
  for (const s of scripts) {
    const code = typeof s === 'string' ? read(s) : s.code;
    const filename = typeof s === 'string' ? s : s.name;
    vm.runInContext(code, ctx, { filename });
  }
  doc.dispatchEvent(new win.Event('DOMContentLoaded', { bubbles: true }));
  return { dom, win, doc, scrollCalls, downloads, initialStyleCount };
}

function assertPrintableHtmlCspAndA11y(html, label, { expectCvd = false } = {}) {
  expect(html, `${label} non-empty`).toBeTruthy();
  const cspMatch = html.match(/<meta\s+http-equiv="Content-Security-Policy"\s+content="([^"]+)"/i);
  expect(cspMatch, `${label} CSP meta`).toBeTruthy();
  const csp = cspMatch[1];
  expect(csp, `${label} default-src none`).toContain("default-src 'none'");
  expect(csp, `${label} script-src none`).toContain("script-src 'none'");
  expect(csp, `${label} connect-src none`).toContain("connect-src 'none'");
  expect(csp, `${label} form-action none`).toContain("form-action 'none'");
  expect(csp, `${label} base-uri none`).toContain("base-uri 'none'");
  expect(csp, `${label} object-src none`).toContain("object-src 'none'");
  expect(html, `${label} no inline script`).not.toMatch(/<script\b/i);
  expect(html, `${label} prefers-reduced-motion`).toMatch(/@media\s*\(prefers-reduced-motion:\s*reduce\)/i);
  expect(html, `${label} forced-colors`).toMatch(/@media\s*\(forced-colors:\s*active\)/i);
  expect(html, `${label} :focus-visible`).toMatch(/:focus-visible\s*\{[^}]*outline:\s*3px\s+solid/i);
  expect(html, `${label} print monochrome`).toMatch(/@media\s+print\s*\{[^}]*color:#000/i);

  if (expectCvd) {
    expect(html, `${label} data-cvd-palette`).toContain('data-cvd-palette="okabe-ito"');
    expect(html, `${label} Okabe-Ito blue`).toContain('#0072B2');
    expect(html, `${label} Okabe-Ito green`).toContain('#009E73');
    expect(html, `${label} Okabe-Ito vermillion`).toContain('#D55E00');
  } else {
    expect(html, `${label} monochrome default omits data-cvd-palette`).not.toContain('data-cvd-palette="okabe-ito"');
  }
}

describe('Wave 31: Shared Packets Helpers, Reading Download & Tool-Page WCAG 2.2 AA, Okabe-Ito CVD & Keyboard Parity', () => {
  it('1. packets_family_note.js generates CSP/WCAG-hardened bilingual printable HTML with conditional Okabe-Ito CVD and polite aria-live export announcements', () => {
    const FamilyNote = require(path.join(ROOT, 'packets_family_note.js'));
    const Bilingual = require(path.join(ROOT, 'packets_station_bilingual.js'));

    const noteOpts = {
      title: 'Place Value Practice',
      studioLabel: 'Place Value Studio',
      items: [{ primary: '27 + 15 = 42', secondary: 'Trade 10 ones for 1 ten' }],
      homeLang: 'ar',
      stationBilingual: Bilingual,
      date: '2026-12-28',
    };

    const monoNote = FamilyNote.buildFamilyPracticeNoteHtml(noteOpts);
    assertPrintableHtmlCspAndA11y(monoNote, 'family note monochrome', { expectCvd: false });
    expect(monoNote).toContain('dir="rtl"');
    expect(monoNote).toContain('lang="ar"');

    const cvdNote = FamilyNote.buildFamilyPracticeNoteHtml({ ...noteOpts, cvdPalette: true });
    assertPrintableHtmlCspAndA11y(cvdNote, 'family note Okabe-Ito CVD', { expectCvd: true });
    expect(cvdNote).toContain('dir="rtl"');
    expect(cvdNote).toContain('lang="ar"');

    const esNote = FamilyNote.buildFamilyPracticeNoteHtml({ ...noteOpts, homeLang: 'es', cvdPalette: true });
    assertPrintableHtmlCspAndA11y(esNote, 'family note ES CVD', { expectCvd: true });
    expect(esNote).toContain('lang="es"');

    const slips = [
      { title: 'Group A', items: [{ primary: '3/4 > 2/3' }] },
      { title: 'Group B', items: [{ primary: '1/2 = 2/4' }] },
    ];
    assertPrintableHtmlCspAndA11y(
      FamilyNote.buildBatchFamilyNotesHtml(slips, { homeLang: 'ar', stationBilingual: Bilingual, cvdPalette: false }),
      'batch family notes monochrome',
      { expectCvd: false }
    );
    assertPrintableHtmlCspAndA11y(
      FamilyNote.buildBatchFamilyNotesHtml(slips, { homeLang: 'ar', stationBilingual: Bilingual, cvdPalette: true }),
      'batch family notes CVD',
      { expectCvd: true }
    );

    assertPrintableHtmlCspAndA11y(
      FamilyNote.buildStudioSessionSummaryHtml({ studioTitle: 'Fractions', learners: ['BlueFox'], missedText: '3/4 vs 5/8', cvdPalette: false }),
      'session summary monochrome',
      { expectCvd: false }
    );
    assertPrintableHtmlCspAndA11y(
      FamilyNote.buildStudioSessionSummaryHtml({ studioTitle: 'Fractions', learners: ['BlueFox'], missedText: '3/4 vs 5/8', cvdPalette: true }),
      'session summary CVD',
      { expectCvd: true }
    );

    // Host export inherits active Okabe-Ito palette, adds 0 host <style> tags, and announces politely via aria-live
    const { win, doc, downloads, initialStyleCount } = bootHtmlPage('packets-math-studio.html', ['packets_family_note.js']);
    expect(doc.querySelectorAll('style').length).toBe(initialStyleCount);
    expect(doc.querySelectorAll('style').length).toBe(0);

    doc.documentElement.setAttribute('data-cvd-palette', 'okabe-ito');
    const res = win.AlloPacketFamilyNote.downloadFamilyNote(doc, win, 'note-test.html', {
      title: 'Fraction Warmup',
      items: [{ primary: '1/2 = 2/4' }],
      homeLang: 'es',
      stationBilingual: Bilingual,
    });
    expect(res.ok).toBe(true);
    expect(res.html).toContain('data-cvd-palette="okabe-ito"');
    expect(downloads.length).toBe(1);
    const sr = doc.getElementById('packets-sr-status');
    expect(sr.getAttribute('aria-live')).toBe('polite');
    expect(sr.textContent).toMatch(/Downloaded printable family practice note/i);
  });

  it('2. packets_handoff.js provides Okabe-Ito CVD awareness, polite .sr-only aria-live announcements, reduced-motion scroll guards, Escape dismissal, and 0 host <style> tags', () => {
    const { win, doc, scrollCalls, initialStyleCount } = bootHtmlPage('packets-math-studio.html', ['packets_handoff.js']);
    const Handoff = win.AlloPacketHandoff;
    expect(doc.querySelectorAll('style').length).toBe(initialStyleCount);
    expect(doc.querySelectorAll('style').length).toBe(0);

    // CVD preference awareness + readiness bar cues
    expect(Handoff.isCvdPaletteActive(doc)).toBe(false);
    Handoff.applyCvdPalette(doc, true);
    expect(Handoff.isCvdPaletteActive(doc)).toBe(true);
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBe('okabe-ito');

    const anchor = doc.querySelector('main h1');
    const bar = Handoff.renderReadinessBar(anchor, { bytes: 42000, homeLanguages: ['es'], stationMode: true });
    expect(bar.getAttribute('data-cvd-cue')).toBe('readiness-bar');
    expect(bar.getAttribute('data-cvd-palette')).toBe('okabe-ito');
    expect(bar.getAttribute('aria-live')).toBe('polite');
    expect(bar.querySelectorAll('.readiness-chip[data-cvd-cue]').length).toBeGreaterThanOrEqual(2);

    // Reduced-motion scrollIntoView guard
    expect(Handoff.prefersReducedMotion(win)).toBe(true);
    Handoff.scrollIntoViewRespectingMotion(anchor, { block: 'center' }, win);
    expect(scrollCalls.length).toBeGreaterThan(0);
    expect(scrollCalls[scrollCalls.length - 1].opts.behavior).toBe('auto');

    // Follow-up mount: polite .sr-only aria-live announcements + Escape dismissal of open review + apply announcement
    const spec = Handoff.followup.encode({
      draft: { kind: 'math_practice', facts: ['3+4', '5+6'], method: 'ccc' },
    });
    let appliedDraft = null;
    let acceptRef = null;
    Handoff.followup.mount(
      doc,
      'math_practice',
      (d) => { appliedDraft = d; return true; },
      (reviewEl, draft, accept) => {
        acceptRef = () => accept(draft);
        reviewEl.textContent = 'Reviewing ' + draft.facts.join(', ');
      },
      Promise.resolve({ href: spec.href, draft: JSON.parse(spec.body).draft })
    );

    const sr = doc.getElementById('packets-sr-status') || doc.getElementById('handoff-sr-status');
    expect(sr).toBeTruthy();
    expect(sr.classList.contains('sr-only')).toBe(true);
    expect(sr.getAttribute('role')).toBe('status');
    expect(sr.getAttribute('aria-live')).toBe('polite');

    const panel = doc.querySelector('[data-cvd-cue="handoff-followup"]');
    expect(panel).toBeTruthy();
    expect(panel.getAttribute('data-cvd-palette')).toBe('okabe-ito');

    return new Promise((resolve) => setTimeout(resolve, 10)).then(() => {
      expect(sr.textContent).toMatch(/follow-up draft ready to review/i);

      // Escape dismisses open review cleanly
      doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      expect(sr.textContent).toMatch(/Follow-up preview dismissed/i);

      // Applying draft announces politely
      acceptRef();
      expect(appliedDraft).toBeTruthy();
      expect(sr.textContent).toMatch(/follow-up draft applied/i);

      // Build problem notice announces politely and dismisses on Escape
      const prob = doc.createElement('div');
      prob.id = 'build-problem';
      prob.hidden = true;
      const probTxt = doc.createElement('p');
      probTxt.id = 'build-problem-text';
      prob.appendChild(probTxt);
      doc.body.appendChild(prob);

      Handoff.showBuildProblem(doc, new Error('disk full'), 'Could not build packet.');
      expect(prob.hidden).toBe(false);
      expect(prob.getAttribute('data-cvd-cue')).toBe('problem');
      expect(sr.textContent).toContain('Could not build packet.');

      doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      expect(prob.hidden).toBe(true);
      expect(sr.textContent).toMatch(/Dismissed build problem notice/i);
      expect(doc.querySelectorAll('style').length).toBe(0);
    });
  });

  it('3. packets-vocab-lookup.js provides Okabe-Ito CVD toggle + non-color cues, polite aria-live announcer, reduced-motion guard, Escape/C shortcuts, and 0 host <style> tags', async () => {
    const { win, doc, scrollCalls, initialStyleCount } = bootHtmlPage('packets-vocab-lookup.html', [
      'packets-page.js',
      'packets_studio_helpers.js',
      'packets-vocab-lookup.js',
    ], {
      url: 'https://packets.local/packets-vocab-lookup.html#word=habitat',
      beforeScripts(w) {
        w.fetch = async () => ({
          ok: true,
          status: 200,
          headers: { get: () => '200' },
          text: async () => JSON.stringify([
            {
              license: { name: 'CC BY-SA 3.0' },
              meanings: [
                { partOfSpeech: 'noun', definitions: [{ definition: 'The natural home of an animal or plant', example: 'A forest is a bear habitat.' }] },
              ],
            },
          ]),
        });
      },
    });

    expect(doc.querySelectorAll('style').length).toBe(initialStyleCount);
    expect(doc.querySelectorAll('style').length).toBe(0);

    const sr = doc.getElementById('packets-sr-status');
    expect(sr).toBeTruthy();
    expect(sr.getAttribute('aria-live')).toBe('polite');
    expect(doc.getElementById('look-line').getAttribute('aria-live')).toBe('polite');
    expect(doc.getElementById('use-line').getAttribute('aria-live')).toBe('polite');

    // Okabe-Ito CVD toggle + 'c' shortcut
    const cvdBtn = doc.querySelector('[data-cvd-toggle="1"]');
    expect(cvdBtn).toBeTruthy();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    cvdBtn.click();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBe('okabe-ito');
    expect(sr.textContent).toMatch(/Okabe-Ito colorblind palette turned on/i);

    // 'c' ignored inside #word text input
    const wordInp = doc.getElementById('word');
    wordInp.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');

    // 'c' outside inputs toggles off
    doc.body.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBeNull();

    // Non-color cues on sheets, consent switch, and lookup results
    const online = doc.getElementById('online-on');
    expect(online.parentNode.getAttribute('data-cvd-cue')).toBe('consent-off');
    online.checked = true;
    online.dispatchEvent(new win.Event('change', { bubbles: true }));
    expect(online.parentNode.getAttribute('data-cvd-cue')).toBe('consent-on');

    doc.getElementById('look').click();
    await new Promise((r) => setTimeout(r, 20));

    expect(doc.getElementById('found').hidden).toBe(false);
    expect(doc.querySelectorAll('#meanings .radio[data-cvd-cue]').length).toBe(1);
    expect(sr.textContent).toMatch(/Found 1 meaning/i);
    expect(scrollCalls.length).toBeGreaterThan(0);
    expect(scrollCalls[scrollCalls.length - 1].opts.behavior).toBe('auto');

    // Escape dismisses open meanings panel cleanly
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(doc.getElementById('found').hidden).toBe(true);
    expect(sr.textContent).toMatch(/Closed meanings panel/i);
  });

  it('4. packets-math-studio.js provides Okabe-Ito CVD toggle + non-color cues, polite aria-live, reduced-motion guard, Escape/C and roving Arrow/Home/End navigation, and 0 host <style> tags', () => {
    const { win, doc, scrollCalls, initialStyleCount } = bootHtmlPage('packets-math-studio.html', [
      'packets-page.js',
      'packets-math-studio.js',
    ], {
      url: 'https://packets.local/packets-math-studio.html#learners=BlueFox,RedPanda',
    });

    expect(doc.querySelectorAll('style').length).toBe(initialStyleCount);
    expect(doc.querySelectorAll('style').length).toBe(0);

    const sr = doc.getElementById('packets-sr-status');
    expect(sr).toBeTruthy();
    expect(sr.getAttribute('aria-live')).toBe('polite');
    expect(sr.textContent).toMatch(/Showing 2 small-group learners/i);

    // Non-color cues on strands, workspace buttons, download link, tool links, and learners ribbon
    expect(doc.querySelectorAll('main .strand[data-cvd-cue]').length).toBe(3);
    expect(doc.querySelectorAll('[data-math-studio-hosted] a.btn[data-cvd-cue]').length).toBe(4);
    expect(doc.querySelector('[data-math-studio-download-link]').getAttribute('data-cvd-cue')).toBe('offline-download');
    expect(doc.getElementById('math-studio-learners-ribbon').getAttribute('data-cvd-cue')).toBe('learners-ribbon');
    expect(doc.querySelectorAll('[data-learner-chip][data-cvd-cue="learner-chip"]').length).toBe(2);

    // Okabe-Ito CVD toggle + 'c' shortcut
    const cvdBtn = doc.querySelector('[data-cvd-toggle="1"]');
    expect(cvdBtn).toBeTruthy();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    cvdBtn.click();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBe('okabe-ito');
    expect(sr.textContent).toMatch(/Okabe-Ito colorblind palette turned on/i);

    doc.body.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBeNull();

    // Roving ArrowRight / End / Home navigation on hosted workspace bar (does not trap Tab)
    const hostedBtns = Array.from(doc.querySelectorAll('[data-math-studio-hosted] .actions a'));
    expect(hostedBtns.length).toBe(4);
    hostedBtns[0].focus();
    hostedBtns[0].dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(doc.activeElement).toBe(hostedBtns[1]);
    hostedBtns[1].dispatchEvent(new win.KeyboardEvent('keydown', { key: 'End', bubbles: true }));
    expect(doc.activeElement).toBe(hostedBtns[3]);
    hostedBtns[3].dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
    expect(doc.activeElement).toBe(hostedBtns[0]);

    // Escape dismisses learners ribbon first, then open details with reduced-motion scrollIntoView
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(doc.getElementById('math-studio-learners-ribbon')).toBeNull();
    expect(sr.textContent).toMatch(/Cleared small-group learners ribbon/i);

    const proof = doc.querySelector('details.proof');
    proof.open = true;
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(proof.open).toBe(false);
    expect(scrollCalls.length).toBeGreaterThan(0);
    expect(scrollCalls[scrollCalls.length - 1].opts.behavior).toBe('auto');
    expect(sr.textContent).toMatch(/Closed details panel/i);
  });

  it('5. packets-reading-download.js provides Okabe-Ito CVD toggle + non-color cues, polite aria-live download announcer, reduced-motion guard, Escape/C shortcuts, and 0 host <style> tags', async () => {
    const zip = require(path.join(ROOT, 'packets_zip.js'));
    const shell = '<!doctype html><html lang="en" data-reading-kit><body>Blank planner</body></html>';
    const blank = zip.create();
    blank.add('Start here.html', shell);
    const base = Buffer.concat(blank.finish());
    const recBytes = Buffer.from('// audio stub');
    const digest = (b) => crypto.createHash('sha256').update(b).digest('hex');
    const fullPack = zip.create();
    fullPack.add('Start here.html', shell.replace('<html lang="en" data-reading-kit>', '<html lang="en" data-reading-kit data-reading-audio>'));
    fullPack.add('program/step1.js', recBytes);
    const expectedSize = Buffer.concat(fullPack.finish()).length;
    const config = {
      file: 'packets-reading-pilot-test.zip',
      version: '1.0',
      bytes: base.length,
      integrity: 'sha256-' + Buffer.from(digest(base), 'hex').toString('base64'),
      audio: {
        bytes: expectedSize,
        files: [{ file: 'step1.js', bytes: recBytes.length, integrity: 'sha256-' + Buffer.from(digest(recBytes), 'hex').toString('base64') }],
      },
    };
    const configuredScript = read('packets-reading-download.js').replace('var kit = null;', 'var kit = ' + JSON.stringify(config) + ';');

    // A) Standalone kit=null keeps #pw-teacher-kit hidden and injects 0 <style> tags
    const standalone = bootHtmlPage('packets-pathway.html', ['packets_zip.js', 'packets-reading-download.js'], {
      url: 'https://packets.local/packets-pathway.html#pw-teacher-kit',
    });
    expect(standalone.doc.getElementById('pw-teacher-kit').hidden).toBe(true);
    expect(standalone.doc.querySelectorAll('style').length).toBe(0);

    // B) Configured audio kit on packets-pathway.html#pw-teacher-kit
    let pendingResolve = null;
    const { win, doc, scrollCalls, initialStyleCount } = bootHtmlPage('packets-pathway.html', [
      'packets_zip.js',
      { name: 'packets-reading-download-configured.js', code: configuredScript },
    ], {
      url: 'https://packets.local/packets-pathway.html#pw-teacher-kit',
      beforeScripts(w) {
        w.fetch = (file, opts) => new Promise((resolve, reject) => {
          if (opts && opts.signal) {
            opts.signal.addEventListener('abort', () => reject(new Error('Aborted')));
          }
          pendingResolve = () => {
            const bytes = file === config.file ? base : recBytes;
            resolve({ ok: true, arrayBuffer: async () => new w.Uint8Array(bytes).buffer });
          };
        });
      },
    });

    expect(doc.querySelectorAll('style').length).toBe(initialStyleCount);
    expect(doc.querySelectorAll('style').length).toBe(0);

    const kitHost = doc.getElementById('pw-teacher-kit');
    expect(kitHost.hidden).toBe(false);
    expect(kitHost.getAttribute('data-cvd-cue')).toBe('audio-kit-panel');
    expect(doc.getElementById('pw-kit-build').getAttribute('data-cvd-cue')).toBe('kit-prepare');

    // Reduced-motion scroll guard on #pw-teacher-kit hash navigation
    expect(scrollCalls.length).toBeGreaterThan(0);
    expect(scrollCalls[scrollCalls.length - 1].opts.behavior).toBe('auto');

    // Polite aria-live on status + .sr-only announcer
    const kitStatus = doc.getElementById('pw-kit-status');
    expect(kitStatus.getAttribute('aria-live')).toBe('polite');
    const sr = doc.getElementById('rd-sr-status') || doc.getElementById('packets-sr-status');
    expect(sr).toBeTruthy();
    expect(sr.getAttribute('aria-live')).toBe('polite');

    // Okabe-Ito CVD toggle + 'c' shortcut
    const cvdBtn = doc.querySelector('[data-cvd-toggle="1"]');
    expect(cvdBtn).toBeTruthy();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    cvdBtn.click();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBe('okabe-ito');
    expect(sr.textContent).toMatch(/Okabe-Ito colorblind palette turned on/i);

    doc.body.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBeNull();

    // Start preparing audio kit, then press Escape to cancel cleanly
    doc.getElementById('pw-kit-build').click();
    expect(kitStatus.textContent).toMatch(/Preparing the blank planner/i);
    expect(sr.textContent).toMatch(/Preparing the blank planner/i);

    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await new Promise((r) => setTimeout(r, 10));
    expect(kitStatus.textContent).toMatch(/Download canceled/i);
    expect(sr.textContent).toMatch(/Download canceled/i);
    expect(typeof pendingResolve).toBe('function');

    // C) Configured offline kit card on packets-reading-plan.html
    const rp = bootHtmlPage('packets-reading-plan.html', [
      { name: 'packets-reading-download-rp.js', code: configuredScript },
    ], {
      url: 'https://packets.local/packets-reading-plan.html',
    });
    expect(rp.doc.querySelectorAll('style').length).toBe(0);
    expect(rp.doc.getElementById('rp-kit-download').getAttribute('data-cvd-cue')).toBe('kit-download');
    expect(rp.doc.querySelector('[data-cvd-cue="reading-kit-box"]')).toBeTruthy();
    expect(rp.doc.querySelector('[data-cvd-toggle="1"]')).toBeTruthy();
  });

  it('6. tool-page.js provides Okabe-Ito CVD toggle + non-color cues, reduced-motion guard, Escape/C shortcuts, preserves existing aria-live copy status, and injects 0 host <style> tags', async () => {
    let copiedValue = '';
    const { win, doc, scrollCalls, initialStyleCount } = bootHtmlPage('tool-water-cycle.html', ['tool-page.js'], {
      url: 'https://apomera.github.io/AlloFlow/tool-water-cycle.html#share-heading',
      beforeScripts(w) {
        Object.defineProperty(w.navigator, 'clipboard', {
          configurable: true,
          value: {
            writeText: async (txt) => { copiedValue = txt; },
          },
        });
      },
    });

    expect(doc.querySelectorAll('style').length).toBe(initialStyleCount);
    expect(doc.querySelectorAll('style').length).toBe(0);

    // Reduced-motion scroll guard on initial hash navigation
    expect(scrollCalls.length).toBeGreaterThan(0);
    expect(scrollCalls[scrollCalls.length - 1].opts.behavior).toBe('auto');

    // Existing copy button + aria-live="polite" status preserved
    const copyBtn = doc.querySelector('.tool-page-copy-btn:not([data-cvd-toggle])');
    const copyStatus = doc.querySelector('.tool-page-copy-status');
    expect(copyBtn).toBeTruthy();
    expect(copyStatus).toBeTruthy();
    expect(copyStatus.getAttribute('role')).toBe('status');
    expect(copyStatus.getAttribute('aria-live')).toBe('polite');
    expect(copyStatus.getAttribute('aria-atomic')).toBe('true');

    copyBtn.click();
    await new Promise((r) => setTimeout(r, 10));
    expect(copiedValue).toContain('alloflow-cdn.pages.dev/water-cycle');
    expect(copyStatus.textContent).toContain('Copied Cloudflare link for Water Cycle.');

    // Non-color cues on tool page sections and links
    expect(doc.querySelector('.tool-page-eyebrow').getAttribute('data-cvd-cue')).toBe('tool-category');
    expect(doc.querySelector('.tool-page-open').getAttribute('data-cvd-cue')).toBe('tool-launch');
    expect(doc.querySelector('.tool-page-manual').getAttribute('data-cvd-cue')).toBe('tool-manual');
    expect(doc.querySelectorAll('.tool-page-block[data-cvd-cue]').length).toBeGreaterThanOrEqual(3);

    // Okabe-Ito CVD toggle + 'c' shortcut
    const cvdBtn = doc.querySelector('[data-cvd-toggle="1"]');
    expect(cvdBtn).toBeTruthy();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    cvdBtn.click();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBe('okabe-ito');
    expect(copyStatus.textContent).toMatch(/Okabe-Ito colorblind palette turned on/i);

    // 'c' outside inputs toggles off
    doc.body.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBeNull();
    expect(copyStatus.textContent).toMatch(/Okabe-Ito colorblind palette turned off/i);

    // Escape clears transient status text
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(copyStatus.textContent).toBe('');
  });

  it('7. maintains exact 3-copy SHA-256 mirror parity for the 5 mirrored scripts and keeps root-only tool-page.js uncopied in desktop/web-app', () => {
    const mirrored = [
      'packets_family_note.js',
      'packets_handoff.js',
      'packets-vocab-lookup.js',
      'packets-math-studio.js',
      'packets-reading-download.js',
    ];
    const hasBuildMirror = fs.existsSync(BUILD_ROOT);
    for (const rel of mirrored) {
      const rootFile = path.join(ROOT, rel);
      const pubFile = path.join(PUBLIC_ROOT, rel);
      const buildFile = path.join(BUILD_ROOT, rel);
      expect(fs.existsSync(rootFile), `root ${rel}`).toBe(true);
      expect(fs.existsSync(pubFile), `public ${rel}`).toBe(true);
      const h = sha256(rootFile);
      expect(sha256(pubFile), `public parity ${rel}`).toBe(h);
      if (hasBuildMirror) {
        expect(fs.existsSync(buildFile), `build ${rel}`).toBe(true);
        expect(sha256(buildFile), `build parity ${rel}`).toBe(h);
      }
    }

    expect(fs.existsSync(path.join(ROOT, 'tool-page.js'))).toBe(true);
    expect(fs.existsSync(path.join(PUBLIC_ROOT, 'tool-page.js'))).toBe(false);
    expect(fs.existsSync(path.join(BUILD_ROOT, 'tool-page.js'))).toBe(false);
  });
});
