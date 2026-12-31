import { afterEach, describe, expect, it } from 'vitest';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { TextDecoder, TextEncoder } from 'node:util';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';
import { fakeIndexedDB } from './helpers/packets_fake_indexeddb.js';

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

function bootPage(htmlFile, scripts, opts = {}) {
  const html = read(htmlFile);
  const scrollCalls = [];
  const dom = new JSDOM(html, {
    url: opts.url || `https://packets.local/${htmlFile}`,
    runScripts: 'outside-only',
    pretendToBeVisual: true,
  });
  const win = dom.window;
  const doc = win.document;
  openWindows.push(win);

  win.TextEncoder = TextEncoder;
  win.TextDecoder = TextDecoder;
  win.URL.createObjectURL = () => 'blob:w29-test';
  win.URL.revokeObjectURL = () => {};
  win.HTMLAnchorElement.prototype.click = function () {};
  win.scrollTo = function () {};
  win.print = function () {};
  win.Audio = function () {
    return {
      paused: false,
      pause() { this.paused = true; },
      play() { return Promise.resolve(); },
    };
  };
  win.matchMedia = (query) => ({
    matches: opts.reducedMotion !== false && /prefers-reduced-motion\s*:\s*reduce/i.test(query),
    media: query,
    addEventListener() {},
    removeEventListener() {},
  });
  win.HTMLElement.prototype.scrollIntoView = function (arg) {
    scrollCalls.push({ id: this.id, tag: this.tagName, opts: arg });
  };
  if (typeof opts.setupWindow === 'function') {
    opts.setupWindow(win, doc);
  }

  const ctx = dom.getInternalVMContext();
  for (const s of scripts) {
    vm.runInContext(read(s), ctx, { filename: s });
  }
  doc.dispatchEvent(new win.Event('DOMContentLoaded', { bubbles: true }));
  return { dom, win, doc, scrollCalls };
}

function assertPrintableHtmlCspAndCvd(html, label, { expectCvd = false } = {}) {
  expect(html, `${label} non-empty`).toBeTruthy();
  const cspMatch = html.match(/<meta\s+http-equiv="Content-Security-Policy"\s+content="([^"]+)"/i);
  expect(cspMatch, `${label} CSP meta`).toBeTruthy();
  const csp = cspMatch[1];
  expect(csp, `${label} default-src none`).toContain("default-src 'none'");
  expect(csp, `${label} script-src none`).toContain("script-src 'none'");
  expect(csp, `${label} connect-src none`).toContain("connect-src 'none'");
  expect(csp, `${label} form-action none`).toContain("form-action 'none'");
  expect(csp, `${label} base-uri none`).toContain("base-uri 'none'");
  expect(html, `${label} no inline script`).not.toMatch(/<script\b/i);
  expect(html, `${label} prefers-reduced-motion`).toMatch(/@media\s*\(prefers-reduced-motion:\s*reduce\)/i);
  expect(html, `${label} forced-colors`).toMatch(/@media\s*\(forced-colors:\s*active\)/i);
  expect(html, `${label} :focus-visible`).toMatch(/:focus-visible\s*\{[^}]*outline:\s*3px\s+solid/i);
  expect(html, `${label} print rule`).toMatch(/@media\s+print\s*\{/i);

  if (expectCvd) {
    expect(html, `${label} html data-cvd-palette`).toContain('data-cvd-palette="okabe-ito"');
    expect(html, `${label} Okabe-Ito blue`).toContain('#0072B2');
    expect(html, `${label} Okabe-Ito vermillion`).toContain('#D55E00');
    expect(html, `${label} Okabe-Ito green`).toContain('#009E73');
  } else {
    expect(html, `${label} monochrome default omits data-cvd-palette`).not.toContain('data-cvd-palette="okabe-ito"');
  }
}

describe('Wave 29: Student Access, Voice, Feedback & STEM Lab Studio WCAG 2.2 AA, Okabe-Ito CVD & Keyboard Parity', () => {
  it('1. packets-open.js provides Okabe-Ito CVD toggle + non-color cues, polite aria-live, reduced-motion, Escape/Arrow/C keydown, and 0 host inline <style> tags', async () => {
    const g = { crypto: crypto.webcrypto };
    g.window = g;
    new Function('window', read('word_sounds_take_home_loader.js')).call(g, g);
    const TH = g.AlloWordSoundsTakeHome;
    const PC = require('../packet_check_builder.js');
    const CHECK_HTML = PC.buildCheckPacket({
      lesson: PC.lessonFromMathProblems({ title: 'Facts to 10', problems: PC.parseProblems('2+3,4+5'), timeLimitS: 60 }),
      loader: TH,
    }).html;

    const { win, doc, scrollCalls } = bootPage('packets-open.html', [
      'packets-page.js',
      'packets_studio_helpers.js',
      'packets_verify_core.js',
      'packets_handoff.js',
      'packets_mailbox_lite_turnin.js',
      'packets-open.js',
    ], {
      setupWindow(w) {
        Object.defineProperty(w, 'crypto', { configurable: true, value: crypto.webcrypto });
        Object.defineProperty(w, 'indexedDB', { configurable: true, value: fakeIndexedDB() });
      },
    });

    // Host CSP safety: 0 injected host inline <style> tags
    expect(doc.querySelectorAll('style').length).toBe(0);

    // Polite screen-reader announcer (#said)
    const sr = doc.getElementById('said');
    expect(sr).toBeTruthy();
    expect(sr.classList.contains('sr-only')).toBe(true);
    expect(sr.getAttribute('role')).toBe('status');
    expect(sr.getAttribute('aria-live')).toBe('polite');
    expect(sr.getAttribute('aria-atomic')).toBe('true');

    // Okabe-Ito CVD toggle + 'c' shortcut
    const cvdBtn = doc.querySelector('[data-cvd-toggle="1"]');
    expect(cvdBtn).toBeTruthy();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBeNull();

    cvdBtn.click();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBe('okabe-ito');
    expect(sr.textContent).toMatch(/Okabe-Ito colorblind palette turned on/i);

    // 'c' ignored inside editable input
    const tmpInput = doc.createElement('input');
    doc.body.appendChild(tmpInput);
    tmpInput.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
    tmpInput.remove();

    // 'c' outside inputs toggles off
    doc.body.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBeNull();
    expect(sr.textContent).toMatch(/Okabe-Ito colorblind palette turned off/i);

    // Load a real check packet -> non-color cues, reduced-motion scrollIntoView, roving arrows
    const input = doc.getElementById('file');
    Object.defineProperty(input, 'files', { configurable: true, value: [new win.File([CHECK_HTML], 'facts.html', { type: 'text/html' })] });
    input.dispatchEvent(new win.Event('change', { bubbles: true }));
    for (let i = 0; i < 60 && doc.getElementById('found').hidden; i++) await new Promise((r) => setTimeout(r, 10));

    expect(doc.getElementById('found').hidden).toBe(false);
    expect(doc.getElementById('found').getAttribute('data-cvd-cue')).toBe('check');
    expect(doc.getElementById('found-kind').getAttribute('data-cvd-cue')).toBe('check');
    expect(scrollCalls.length).toBeGreaterThan(0);
    expect(scrollCalls[scrollCalls.length - 1].opts.behavior).toBe('auto');

    // Roving ArrowRight on .found-more
    const anotherBtn = doc.getElementById('another');
    const keepBtn = doc.getElementById('keep-on-device');
    anotherBtn.focus();
    anotherBtn.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(doc.activeElement).toBe(keepBtn);

    // Start with CVD enabled injects Okabe-Ito + reduced-motion into sandboxed frame srcdoc
    cvdBtn.click();
    doc.getElementById('start').click();
    const frame = doc.querySelector('#run-host iframe');
    expect(frame).toBeTruthy();
    expect(frame.srcdoc).toContain('data-cvd-palette="okabe-ito"');
    expect(frame.srcdoc).toContain('#0072B2');
    expect(frame.srcdoc).toContain('@media (prefers-reduced-motion: reduce)');
    doc.getElementById('run-close').click();
    doc.getElementById('run-close').click();

    // Escape dismisses #problem notice
    const prob = doc.getElementById('problem');
    prob.hidden = false;
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(prob.hidden).toBe(true);
    expect(sr.textContent).toMatch(/Dismissed notice/i);
  });

  it('2. packets-lesson.js preserves #welcome contract and provides Okabe-Ito CVD toggle, polite aria-live, reduced-motion, Escape/Arrow/C keydown, and 0 host inline <style> tags', async () => {
    const { win, doc, scrollCalls } = bootPage('packets-lesson.html', [
      'packets_studio_helpers.js',
      'packets-lesson.js',
    ], {
      setupWindow(w) {
        w.AlloPacketClassMailbox = {
          async open() {
            return {
              kind: 'class-roster',
              pin: '1234',
              entries: [
                { code: 'BlueFox1', fragment: '#f1' },
                { code: 'CedarOwl2', fragment: '#f2' },
              ],
            };
          },
        };
      },
    });
    await new Promise((r) => setTimeout(r, 20));

    // Host CSP safety: 0 injected host inline <style> tags & #welcome contract preserved
    expect(doc.querySelectorAll('style').length).toBe(0);
    const welcome = doc.getElementById('welcome');
    expect(welcome).toBeTruthy();
    expect(welcome.getAttribute('tabindex')).toBe('-1');
    expect(doc.querySelector('a.skip').getAttribute('href')).toBe('#welcome');

    // Polite screen-reader announcer
    const sr = doc.getElementById('packets-sr-status');
    expect(sr).toBeTruthy();
    expect(sr.classList.contains('sr-only')).toBe(true);
    expect(sr.getAttribute('role')).toBe('status');
    expect(sr.getAttribute('aria-live')).toBe('polite');
    expect(sr.getAttribute('aria-atomic')).toBe('true');

    // Roster picker rendered with non-color cues + reduced-motion scrollIntoView
    expect(doc.getElementById('roster-picker').hidden).toBe(false);
    expect(doc.getElementById('status').getAttribute('data-cvd-cue')).toBe('lesson-roster');
    const rosterBtns = doc.querySelectorAll('#roster-choices button[data-cvd-cue]');
    expect(rosterBtns.length).toBe(2);
    expect(scrollCalls.length).toBeGreaterThan(0);
    expect(scrollCalls[scrollCalls.length - 1].opts.behavior).toBe('auto');

    // Roving ArrowRight on #roster-choices
    rosterBtns[0].focus();
    rosterBtns[0].dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(doc.activeElement).toBe(rosterBtns[1]);

    // Okabe-Ito CVD toggle + 'c' shortcut
    const cvdBtn = doc.querySelector('[data-cvd-toggle="1"]');
    expect(cvdBtn).toBeTruthy();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    cvdBtn.click();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBe('okabe-ito');
    expect(sr.textContent).toMatch(/Okabe-Ito colorblind palette turned on/i);

    // 'c' ignored inside #roster-pin input
    const pinInp = doc.getElementById('roster-pin');
    pinInp.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');

    // 'c' on body toggles off
    doc.body.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBeNull();
    expect(sr.textContent).toMatch(/Okabe-Ito colorblind palette turned off/i);

    // Escape closes open #lesson-comfort panel & dismisses #warning
    const comfort = doc.getElementById('lesson-comfort');
    comfort.open = true;
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(comfort.open).toBe(false);
    expect(sr.textContent).toMatch(/Closed reading comfort panel/i);

    const warnEl = doc.getElementById('warning');
    warnEl.hidden = false;
    warnEl.textContent = 'Test warning';
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(warnEl.hidden).toBe(true);
    expect(sr.textContent).toMatch(/Dismissed warning/i);
  });

  it('3. packets-voice.js provides Okabe-Ito CVD toggle + row/meter cues, polite aria-live, reduced-motion, Escape/Arrow/C keydown, <20KB size budget, and 0 host inline <style> tags', async () => {
    expect(Buffer.byteLength(read('packets-voice.js'))).toBeLessThan(20000);

    const { win, doc, scrollCalls } = bootPage('packets-voice.html', [
      'packets_my_words.js',
      'packets-voice.js',
    ], {
      url: 'https://packets.local/packets-voice.html#words=cat,zib',
      setupWindow(w) {
        w.indexedDB = fakeIndexedDB();
        w.AlloModules = { WordSoundsWordlist: { get: (word) => (word === 'cat' ? { kokoro: true } : null) } };
        w.AlloPacketVoiceEngine = {
          isReady: () => false,
          get: async (onProgress) => {
            onProgress({ stage: 'Loading voice', pct: 0.5 });
            throw new Error('offline');
          },
        };
      },
    });
    await new Promise((r) => setTimeout(r, 40));

    // Host CSP safety: 0 injected host inline <style> tags
    expect(doc.querySelectorAll('style').length).toBe(0);

    // Polite screen-reader announcer
    const sr = doc.getElementById('packets-sr-status');
    expect(sr).toBeTruthy();
    expect(sr.classList.contains('sr-only')).toBe(true);
    expect(sr.getAttribute('role')).toBe('status');
    expect(sr.getAttribute('aria-live')).toBe('polite');
    expect(sr.getAttribute('aria-atomic')).toBe('true');

    // Non-color cues on voice rows & controls
    const rows = doc.querySelectorAll('.voice-row[data-cvd-cue]');
    expect(rows.length).toBe(2);
    expect(rows[0].getAttribute('data-cvd-cue')).toBe('built-in');
    expect(rows[1].getAttribute('data-cvd-cue')).toBe('missing');
    expect(doc.getElementById('get-voice').getAttribute('data-cvd-cue')).toBe('idle');
    expect(doc.getElementById('make-all').getAttribute('data-cvd-cue')).toBe('ready');

    // Okabe-Ito CVD toggle + 'c' shortcut
    const cvdBtn = doc.querySelector('[data-cvd-toggle="1"]');
    expect(cvdBtn).toBeTruthy();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    cvdBtn.click();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBe('okabe-ito');
    expect(sr.textContent).toMatch(/Okabe-Ito colorblind palette turned on/i);

    // 'c' ignored inside #f-words textarea
    const ta = doc.getElementById('f-words');
    ta.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');

    // 'c' toggles off outside inputs
    doc.body.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBeNull();

    // Voice download triggers progress meter cue + reduced-motion scrollIntoView + Escape clears problem
    doc.getElementById('get-voice').click();
    await new Promise((r) => setTimeout(r, 30));
    expect(doc.getElementById('voice-bar').getAttribute('data-cvd-cue')).toBe('voice-progress');
    expect(scrollCalls.length).toBeGreaterThan(0);
    expect(scrollCalls[scrollCalls.length - 1].opts.behavior).toBe('auto');
    expect(doc.getElementById('voice-problem').textContent).toMatch(/offline/i);

    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(doc.getElementById('voice-problem').textContent).toBe('');
    expect(sr.textContent).toMatch(/Dismissed notice/i);
  });

  it('4. packets-feedback.js provides Okabe-Ito CVD toggle + status cues, polite aria-live, reduced-motion, Escape/Arrow/C keydown, zero storage refs, and 0 host inline <style> tags', () => {
    const src = read('packets-feedback.js');
    expect(src).not.toMatch(/localStorage|sessionStorage|indexedDB|innerHTML/);

    const { win, doc, scrollCalls } = bootPage('packets-feedback.html', [
      'packets-page.js',
      'word_sounds_wordlist_en.js',
      'packets-feedback.js',
    ]);

    // Host CSP safety: 0 injected host inline <style> tags
    expect(doc.querySelectorAll('style').length).toBe(0);

    // Polite screen-reader announcer
    const sr = doc.getElementById('fb-sr-status');
    expect(sr).toBeTruthy();
    expect(sr.classList.contains('sr-only')).toBe(true);
    expect(sr.getAttribute('role')).toBe('status');
    expect(sr.getAttribute('aria-live')).toBe('polite');
    expect(sr.getAttribute('aria-atomic')).toBe('true');

    // Non-color cues on kind labels & status elements
    expect(doc.querySelectorAll('#fb-kinds [data-cvd-cue]').length).toBe(4);
    expect(doc.getElementById('fb-sent-kind').getAttribute('data-cvd-cue')).toBe('unset');
    expect(doc.getElementById('fb-count').getAttribute('data-cvd-cue')).toBe('within-limit');

    // Okabe-Ito CVD toggle + 'c' shortcut
    const cvdBtn = doc.querySelector('[data-cvd-toggle="1"]');
    expect(cvdBtn).toBeTruthy();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    cvdBtn.click();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBe('okabe-ito');
    expect(sr.textContent).toMatch(/Okabe-Ito colorblind palette turned on/i);

    // 'c' ignored inside #fb-message textarea
    const msg = doc.getElementById('fb-message');
    msg.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');

    // 'c' on body toggles off
    doc.body.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBeNull();

    // Validation click uses reduced-motion scrollIntoView + polite announcement + Escape clears status
    doc.getElementById('fb-send').click();
    expect(scrollCalls.length).toBeGreaterThan(0);
    expect(scrollCalls[scrollCalls.length - 1].opts.behavior).toBe('auto');
    expect(doc.getElementById('fb-said').getAttribute('data-cvd-cue')).toBe('error');
    expect(sr.textContent).toMatch(/Choose what kind/i);

    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(doc.getElementById('fb-said').textContent).toBe('');
    expect(sr.textContent).toMatch(/Dismissed status notice/i);

    // Roving ArrowRight on feedback kind radios
    const radios = doc.querySelectorAll('input[name="fb-kind"]');
    radios[0].focus();
    radios[0].dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(radios[1].checked).toBe(true);
    expect(doc.getElementById('fb-sent-kind').getAttribute('data-cvd-cue')).toBe('confusing');
  });

  it('5. packets-stem-lab.js adds live studio Okabe-Ito CVD toggle + card cues + Escape/Arrow/C keydown, preserves #stem-lab-sr-status, 0 host inline <style> tags, and printable HTML parity', () => {
    const { win, doc, scrollCalls } = bootPage('packets-stem-lab.html', [
      'packets-page.js',
      'packets_studio_helpers.js',
      'packets_teacher_drafts.js',
      'word_sounds_take_home_loader.js',
      'packet_stem_lab_builder.js',
      'packets_stem_exploration_sheets.js',
      'packets_station_bilingual.js',
      'packets_qr_crypto.js',
      'packets_verify_core.js',
      'packets_handoff.js',
      'packets_zip.js',
      'packets-stem-lab.js',
    ]);

    // Host CSP safety: 0 injected host inline <style> tags
    expect(doc.querySelectorAll('style').length).toBe(0);

    // Preserves Wave 24 #stem-lab-sr-status polite aria-live announcer
    const sr = doc.getElementById('stem-lab-sr-status');
    expect(sr).toBeTruthy();
    expect(sr.classList.contains('sr-only')).toBe(true);
    expect(sr.getAttribute('role')).toBe('status');
    expect(sr.getAttribute('aria-live')).toBe('polite');
    expect(sr.getAttribute('aria-atomic')).toBe('true');

    // Non-color cues on starter cards, exploration sheets, and cases
    expect(doc.querySelectorAll('#starter-list button[data-cvd-cue]').length).toBeGreaterThan(0);
    expect(doc.querySelectorAll('#ex-sheet-card-grid button[data-cvd-cue]').length).toBeGreaterThan(0);
    expect(doc.querySelectorAll('#case-card-grid button[data-cvd-cue]').length).toBeGreaterThan(0);

    // Okabe-Ito CVD toggle + 'c' shortcut
    const cvdBtn = doc.querySelector('[data-cvd-toggle="1"]');
    expect(cvdBtn).toBeTruthy();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    cvdBtn.click();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBe('okabe-ito');
    expect(sr.textContent).toMatch(/Okabe-Ito colorblind palette turned on/i);

    // 'c' ignored inside editable input
    const titleInp = doc.getElementById('f-title');
    titleInp.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');

    // 'c' on body toggles off
    doc.body.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBeNull();
    expect(sr.textContent).toMatch(/Okabe-Ito colorblind palette turned off/i);

    // Roving ArrowRight on step tabs and lab filter bar
    const stepTabs = doc.querySelectorAll('.step-tab[data-go]');
    stepTabs[0].focus();
    stepTabs[0].dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(doc.activeElement).toBe(stepTabs[1]);

    const filterBtns = doc.querySelectorAll('#lab-filters button[data-lab-filter]');
    filterBtns[0].focus();
    filterBtns[0].dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(doc.activeElement).toBe(filterBtns[1]);

    // Escape closes #reopen-note
    const rNote = doc.getElementById('reopen-note');
    rNote.hidden = false;
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(rNote.hidden).toBe(true);
    expect(sr.textContent).toMatch(/Closed file notice/i);

    // Step navigation respects prefers-reduced-motion: reduce
    doc.getElementById('next-1').click();
    expect(scrollCalls.length).toBeGreaterThan(0);
    expect(scrollCalls[scrollCalls.length - 1].opts.behavior).toBe('auto');

    // Printable STEM worksheet & CER Lab Report HTML parity (monochrome default vs Okabe-Ito CVD)
    assertPrintableHtmlCspAndCvd(win.AlloStemLabPrint.buildPrintableHtml(null, { cvdPalette: false }), 'stem worksheet monochrome', { expectCvd: false });
    assertPrintableHtmlCspAndCvd(win.AlloStemLabPrint.buildPrintableHtml(null, { cvdPalette: true }), 'stem worksheet CVD', { expectCvd: true });
    assertPrintableHtmlCspAndCvd(win.AlloStemLabPrint.buildStemCerReportHtml(null, { cvdPalette: false }), 'stem CER monochrome', { expectCvd: false });
    assertPrintableHtmlCspAndCvd(win.AlloStemLabPrint.buildStemCerReportHtml(null, { cvdPalette: true }), 'stem CER CVD', { expectCvd: true });
  });

  it('6. enforces 3-copy SHA-256 parity across root, desktop/web-app/public, and desktop/web-app/build for all 5 Wave 29 files', () => {
    const owned = [
      'packets-open.js',
      'packets-lesson.js',
      'packets-voice.js',
      'packets-feedback.js',
      'packets-stem-lab.js',
    ];
    const hasBuildMirror = fs.existsSync(BUILD_ROOT);
    for (const rel of owned) {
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
  });
});
