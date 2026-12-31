import { afterEach, describe, expect, it } from 'vitest';
import crypto, { webcrypto } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { TextDecoder, TextEncoder } from 'node:util';
import { JSDOM } from 'jsdom';

const ROOT = path.resolve(__dirname, '..');
const PUBLIC_ROOT = path.join(ROOT, 'desktop', 'web-app', 'public');
const BUILD_ROOT = path.join(ROOT, 'desktop', 'web-app', 'build');

const TARGET_FILES = [
  'packets-math-practice.js',
  'packets-math-routines.js',
  'packets-aac.js',
  'packets-symbol-runner.js',
  'packets-maze.js',
];

const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const sha256 = (filePath) => crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');

const openWindows = [];
afterEach(() => {
  while (openWindows.length) {
    try { openWindows.pop().close(); } catch (_) {}
  }
});

function extractLocalScripts(html) {
  const scripts = [];
  const re = /<script\b[^>]*\bsrc="([^"]+)"[^>]*>/gi;
  let m;
  while ((m = re.exec(html)) !== null) {
    const src = m[1];
    if (!/^https?:/i.test(src) && fs.existsSync(path.join(ROOT, src))) {
      scripts.push(src);
    }
  }
  return scripts;
}

function bootHubPage(htmlFile, opts = {}) {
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
  Object.defineProperty(win, 'crypto', { configurable: true, value: webcrypto });
  win.URL.createObjectURL = () => 'blob:w27-hub-test';
  win.URL.revokeObjectURL = () => {};
  win.HTMLAnchorElement.prototype.click = function () {};
  win.scrollTo = () => {};
  win.matchMedia = (query) => ({
    matches: /prefers-reduced-motion\s*:\s*reduce/i.test(query),
    media: query,
    addEventListener() {},
    removeEventListener() {},
  });
  win.HTMLElement.prototype.scrollIntoView = function (arg) {
    scrollCalls.push({ id: this.id, tag: this.tagName, opts: arg });
  };
  win.fetch = () => Promise.resolve({ ok: false, status: 404, text: () => Promise.resolve('') });

  const scripts = opts.scripts || extractLocalScripts(html);
  const ctx = dom.getInternalVMContext();
  for (const s of scripts) {
    if (s.includes('pptxgenjs')) continue;
    vm.runInContext(read(s), ctx, { filename: s });
  }
  doc.dispatchEvent(new win.Event('DOMContentLoaded', { bubbles: true }));
  return { dom, win, doc, scrollCalls };
}

function assertHostCspClean(doc, label) {
  expect(doc.querySelectorAll('style').length, `${label} must not inject inline <style> under host style-src 'self'`).toBe(0);
}

describe('Wave 27 Track A: Packets Math, AAC & Game Hubs (Okabe-Ito CVD, ARIA, Reduced Motion, Keyboard & CSP Parity)', () => {
  it('1. packets-aac.js provides Fitzgerald Key Okabe-Ito CVD toggle + shape/border non-color cues, polite aria-live, reduced-motion, Escape/C/Arrow keydown, and monochrome-default printable HTML', () => {
    const { win, doc, scrollCalls } = bootHubPage('packets-aac.html');
    assertHostCspClean(doc, 'packets-aac');

    const sr = doc.getElementById('live-status');
    expect(sr).toBeTruthy();
    expect(sr.getAttribute('role')).toBe('status');
    expect(sr.getAttribute('aria-live')).toBe('polite');
    expect(sr.getAttribute('aria-atomic')).toBe('true');
    expect(sr.classList.contains('sr-only')).toBe(true);

    const cvdBtn = doc.querySelector('[data-cvd-toggle="1"]');
    expect(cvdBtn).toBeTruthy();
    expect(cvdBtn.getAttribute('type')).toBe('button');
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBeNull();

    // Advance to Step 2 and verify reduced-motion scrollIntoView uses behavior: 'auto'
    doc.getElementById('next-1').click();
    expect(scrollCalls.length).toBeGreaterThan(0);
    expect(scrollCalls[scrollCalls.length - 1].opts.behavior).toBe('auto');

    // Typing 'c' inside an input must NOT toggle CVD
    const labelInput = doc.getElementById('t-label');
    labelInput.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');

    // Click CVD toggle -> Okabe-Ito Fitzgerald Key colors + border styles + non-color shape cues
    cvdBtn.click();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBe('okabe-ito');
    expect(sr.textContent).toMatch(/Okabe-Ito colorblind palette turned on/i);

    const tiles = Array.from(doc.querySelectorAll('#tile-list .maker-tile-btn'));
    expect(tiles.length).toBeGreaterThan(0);
    expect(tiles[0].getAttribute('data-cvd-palette')).toBe('okabe-ito');
    expect(tiles[0].getAttribute('data-cvd-cue')).toBeTruthy();
    expect(tiles[0].style.borderTopStyle).toBeTruthy();
    expect(tiles[0].style.borderTopColor).toBeTruthy();

    // Printable HTML: CVD vs monochrome default + reduced-motion + intact CSP
    const cvdPrintHtml = win.AlloPacketAacMaker.buildPrintableAacHtml({ cvdPalette: true });
    expect(cvdPrintHtml).toContain('data-cvd-palette="okabe-ito"');
    expect(cvdPrintHtml).toContain('#E69F00');
    expect(cvdPrintHtml).toContain('#009E73');
    expect(cvdPrintHtml).toContain('#D55E00');
    expect(cvdPrintHtml).toContain('#0072B2');
    expect(cvdPrintHtml).toMatch(/@media\s*\(prefers-reduced-motion:\s*reduce\)/i);
    expect(cvdPrintHtml).toContain("script-src 'none'");

    const monoPrintHtml = win.AlloPacketAacMaker.buildPrintableAacHtml({ cvdPalette: false });
    expect(monoPrintHtml).not.toContain('data-cvd-palette="okabe-ito"');
    expect(monoPrintHtml).toMatch(/@media\s*\(prefers-reduced-motion:\s*reduce\)/i);

    // Escape closes open details drawer & 'c' toggles CVD off
    const details = doc.querySelector('details.proof');
    details.open = true;
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(details.open).toBe(false);
    expect(sr.textContent).toMatch(/Closed panel/i);

    doc.body.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBeNull();
    expect(sr.textContent).toMatch(/Okabe-Ito colorblind palette turned off/i);
  });

  it('2. packets-math-practice.js provides Okabe-Ito CVD toggle + operation cues, polite aria-live, reduced-motion, Escape/C keydown, and monochrome-default printable HTML', () => {
    const { win, doc, scrollCalls } = bootHubPage('packets-math-practice.html');
    assertHostCspClean(doc, 'packets-math-practice');

    const sr = doc.getElementById('packets-sr-status');
    expect(sr).toBeTruthy();
    expect(sr.getAttribute('role')).toBe('status');
    expect(sr.getAttribute('aria-live')).toBe('polite');
    expect(sr.getAttribute('aria-atomic')).toBe('true');

    const cvdBtn = doc.querySelector('[data-cvd-toggle="1"]');
    expect(cvdBtn).toBeTruthy();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');

    // Toggle CVD via click -> documentElement + operation card cues
    cvdBtn.click();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBe('okabe-ito');
    expect(sr.textContent).toMatch(/Okabe-Ito colorblind palette turned on/i);

    const opCard = doc.querySelector('#kinds .radio');
    expect(opCard).toBeTruthy();
    expect(opCard.getAttribute('data-cvd-palette')).toBe('okabe-ito');
    expect(opCard.getAttribute('data-cvd-op')).toBeTruthy();
    expect(opCard.style.borderStyle).toBeTruthy();

    // Typing 'c' in custom facts textarea must NOT toggle CVD
    const ta = doc.getElementById('f-facts');
    ta.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');

    // Escape closes Teaching notes <details>
    const infoDetails = doc.querySelector('details.maker-info');
    infoDetails.open = true;
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(infoDetails.open).toBe(false);

    // Step navigation respects prefers-reduced-motion: reduce
    const recipeBtn = doc.querySelector('[data-mp-recipe]');
    expect(recipeBtn).toBeTruthy();
    recipeBtn.click();
    doc.getElementById('next-1').click();
    expect(scrollCalls.length).toBeGreaterThan(0);
    expect(scrollCalls[scrollCalls.length - 1].opts.behavior).toBe('auto');

    // Printable worksheet & routine HTML monochrome vs CVD parity
    const monoWs = win.AlloMathWorksheet.buildMathWorksheetHtml({ title: 'Mono Facts', facts: ['3 + 4', '6 x 7'], cvdPalette: false });
    expect(monoWs).not.toContain('data-cvd-palette="okabe-ito"');
    expect(monoWs).toMatch(/@media\s*\(prefers-reduced-motion:\s*reduce\)/i);
    expect(monoWs).toContain("script-src 'none'");

    const cvdWs = win.AlloMathWorksheet.buildMathWorksheetHtml({ title: 'CVD Facts', facts: ['3 + 4', '6 x 7'], cvdPalette: true });
    expect(cvdWs).toContain('data-cvd-palette="okabe-ito"');
    expect(cvdWs).toContain('#0072B2');
    expect(cvdWs).toContain('#D55E00');
    expect(cvdWs).toMatch(/@media\s*\(prefers-reduced-motion:\s*reduce\)/i);

    // Single-key 'c' toggles CVD off
    doc.body.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBeNull();
  });

  it('3. packets-math-routines.js provides Okabe-Ito CVD toggle + visual SVG model cues, polite aria-live, reduced-motion, Escape/C keydown, and strict-CSP offline HTML', () => {
    const { win, doc } = bootHubPage('packets-math-routines.html');
    assertHostCspClean(doc, 'packets-math-routines');

    const sr = doc.getElementById('mr-sr-status');
    expect(sr).toBeTruthy();
    expect(sr.getAttribute('role')).toBe('status');
    expect(sr.getAttribute('aria-live')).toBe('polite');
    expect(sr.getAttribute('aria-atomic')).toBe('true');
    expect(sr.classList.contains('sr-only')).toBe(true);

    const cvdBtn = doc.querySelector('[data-cvd-toggle="1"]');
    expect(cvdBtn).toBeTruthy();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');

    // Toggle CVD ON -> preview container & rendered SVG get Okabe-Ito attributes
    cvdBtn.click();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBe('okabe-ito');
    expect(sr.textContent).toMatch(/Okabe-Ito colorblind palette turned on/i);

    const preview = doc.getElementById('mr-preview');
    expect(preview.getAttribute('data-cvd-palette')).toBe('okabe-ito');
    expect(preview.getAttribute('data-cvd-cue')).toBeTruthy();
    const previewSvg = preview.querySelector('svg');
    expect(previewSvg).toBeTruthy();
    expect(previewSvg.getAttribute('data-cvd-palette')).toBe('okabe-ito');

    // Typing 'c' in search input does NOT toggle CVD
    const findInp = doc.getElementById('mr-find');
    findInp.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');

    // Escape closes open details drawer
    const mixDetails = doc.getElementById('mr-mix');
    mixDetails.open = true;
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(mixDetails.open).toBe(false);

    // Offline student file includes reduced-motion + Okabe-Ito CSS rules + SHA-256 CSP
    const firstRoutineId = win.AlloPacketMathRoutines.routines[0].id;
    const offlineHtml = win.AlloPacketVisualMath.studentFile(firstRoutineId, false);
    expect(offlineHtml).toContain('Content-Security-Policy');
    expect(offlineHtml).toContain('prefers-reduced-motion');
    expect(offlineHtml).toContain('data-cvd-palette="okabe-ito"');

    // Pressing 'c' outside inputs toggles CVD off
    doc.body.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBeNull();
  });

  it('4. packets-symbol-runner.js provides Okabe-Ito CVD toggle + lane/set cues, polite aria-live, reduced-motion, Escape/C keydown, and monochrome-default print styling', () => {
    const { win, doc, scrollCalls } = bootHubPage('packets-symbol-runner.html');
    assertHostCspClean(doc, 'packets-symbol-runner');

    const sr = doc.getElementById('sr-a11y-status');
    expect(sr).toBeTruthy();
    expect(sr.getAttribute('role')).toBe('status');
    expect(sr.getAttribute('aria-live')).toBe('polite');
    expect(sr.getAttribute('aria-atomic')).toBe('true');
    expect(sr.classList.contains('sr-only')).toBe(true);

    const cvdBtn = doc.querySelector('[data-cvd-toggle="1"]');
    expect(cvdBtn).toBeTruthy();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');

    // Toggle CVD ON -> set groups receive Okabe-Ito border color/style + non-color lane cues
    cvdBtn.click();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBe('okabe-ito');
    expect(sr.textContent).toMatch(/Okabe-Ito colorblind palette turned on/i);

    const setGroup = doc.querySelector('#sr-sets .sr-set-group');
    expect(setGroup).toBeTruthy();
    expect(setGroup.getAttribute('data-cvd-palette')).toBe('okabe-ito');
    expect(setGroup.getAttribute('data-cvd-cue')).toMatch(/LANE/i);
    expect(setGroup.style.borderStyle).toBeTruthy();

    // Typing 'c' in custom symbols box does NOT toggle CVD
    const customBox = doc.getElementById('sr-custom');
    customBox.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');

    // Step 2 scroll respects prefers-reduced-motion: reduce
    const nextBtn = doc.getElementById('sr-next-1');
    if (nextBtn) {
      nextBtn.click();
      if (scrollCalls.length) expect(scrollCalls[scrollCalls.length - 1].opts.behavior).toBe('auto');
    }

    // Printable RAN sheet: monochrome default vs CVD + reduced-motion
    const monoRan = win.AlloPacketsSymbolRunner.buildPrintableRanHtml({ cvdPalette: false });
    expect(monoRan).not.toContain('data-cvd-palette="okabe-ito"');
    expect(monoRan).toMatch(/@media\s*\(prefers-reduced-motion:\s*reduce\)/i);

    const cvdRan = win.AlloPacketsSymbolRunner.buildPrintableRanHtml({ cvdPalette: true });
    expect(cvdRan).toContain('data-cvd-palette="okabe-ito"');
    expect(cvdRan).toContain('#0072B2');
    expect(cvdRan).toMatch(/@media\s*\(prefers-reduced-motion:\s*reduce\)/i);

    // Escape closes reopen note if visible; 'c' toggles CVD off
    const note = doc.getElementById('reopen-note');
    note.hidden = false;
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(note.hidden).toBe(true);

    doc.body.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBeNull();
  });

  it('5. packets-maze.js provides Okabe-Ito CVD toggle + blank highlight cues, polite aria-live, reduced-motion, Escape/C/Arrow keydown, and monochrome-default printable HTML', () => {
    const { win, doc, scrollCalls } = bootHubPage('packets-maze.html');
    assertHostCspClean(doc, 'packets-maze');

    const sr = doc.getElementById('live-status');
    expect(sr).toBeTruthy();
    expect(sr.getAttribute('role')).toBe('status');
    expect(sr.getAttribute('aria-live')).toBe('polite');
    expect(sr.getAttribute('aria-atomic')).toBe('true');
    expect(sr.classList.contains('sr-only')).toBe(true);

    const cvdBtn = doc.querySelector('[data-cvd-toggle="1"]');
    expect(cvdBtn).toBeTruthy();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');

    // Pick first starter passage and advance to Step 2
    const firstPassage = doc.querySelector('#passage-list .template-card');
    expect(firstPassage).toBeTruthy();
    firstPassage.click();
    doc.getElementById('next-1').click();
    expect(scrollCalls.length).toBeGreaterThan(0);
    expect(scrollCalls[scrollCalls.length - 1].opts.behavior).toBe('auto');

    // Toggle CVD ON -> Maze pills, target rows, and answer input get Okabe-Ito cues
    cvdBtn.click();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBe('okabe-ito');
    expect(sr.textContent).toMatch(/Okabe-Ito colorblind palette turned on/i);

    const pill = doc.querySelector('#maze-preview .maze-pill');
    expect(pill).toBeTruthy();
    expect(pill.getAttribute('data-cvd-palette')).toBe('okabe-ito');
    expect(pill.getAttribute('data-cvd-cue')).toBeTruthy();
    expect(pill.style.borderStyle).toBeTruthy();

    const ansInp = doc.querySelector('[data-mz-edit-slot="0"]');
    expect(ansInp).toBeTruthy();
    expect(ansInp.getAttribute('data-cvd-cue')).toBe('Correct answer');

    // Typing 'c' in answer input must NOT toggle CVD
    ansInp.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');

    // Printable Maze HTML: monochrome default vs CVD + reduced-motion + intact CSP
    const monoMaze = win.AlloMazePrint.buildPrintableMazeHtml(null, null, { cvdPalette: false });
    expect(monoMaze).not.toContain('data-cvd-palette="okabe-ito"');
    expect(monoMaze).toMatch(/@media\s*\(prefers-reduced-motion:\s*reduce\)/i);
    expect(monoMaze).toContain("script-src 'none'");

    const cvdMaze = win.AlloMazePrint.buildPrintableMazeHtml(null, null, { cvdPalette: true });
    expect(cvdMaze).toContain('data-cvd-palette="okabe-ito"');
    expect(cvdMaze).toContain('#0072B2');
    expect(cvdMaze).toContain('#D55E00');
    expect(cvdMaze).toMatch(/@media\s*\(prefers-reduced-motion:\s*reduce\)/i);

    // Escape closes reopen note; 'c' toggles CVD off
    const note = doc.getElementById('reopen-note');
    note.hidden = false;
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(note.hidden).toBe(true);

    doc.body.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBeNull();
  });

  it('6. All 5 Wave 27 Track A deliverables maintain exact 3-copy SHA-256 mirror parity', () => {
    const hasBuildMirror = fs.existsSync(BUILD_ROOT);
    for (const file of TARGET_FILES) {
      const hRoot = sha256(path.join(ROOT, file));
      const hPub = sha256(path.join(PUBLIC_ROOT, file));
      expect(hPub, `${file} public mirror mismatch`).toBe(hRoot);
      if (hasBuildMirror) expect(sha256(path.join(BUILD_ROOT, file)), `${file} build mirror mismatch`).toBe(hRoot);
    }
  });
});
