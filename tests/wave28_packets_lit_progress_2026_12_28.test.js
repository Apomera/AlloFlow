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

function bootHubPage(htmlFile, scripts, opts = {}) {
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
  win.URL.createObjectURL = () => 'blob:w28-lit-progress';
  win.URL.revokeObjectURL = () => {};
  win.HTMLAnchorElement.prototype.click = function () {};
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
  if (opts.setupWindow) opts.setupWindow(win, doc);

  const ctx = dom.getInternalVMContext();
  for (const s of scripts) {
    vm.runInContext(read(s), ctx, { filename: s });
  }
  doc.dispatchEvent(new win.Event('DOMContentLoaded', { bubbles: true }));
  return { dom, win, doc, scrollCalls };
}

function assertStandaloneA11yAndCsp(html, label, { expectCvd = false, checkFullCsp = true } = {}) {
  expect(html, `${label} non-empty`).toBeTruthy();
  const cspMatch = html.match(/<meta\s+http-equiv="Content-Security-Policy"\s+content="([^"]+)"/i);
  expect(cspMatch, `${label} CSP meta`).toBeTruthy();
  const csp = cspMatch[1];
  expect(csp, `${label} default-src none`).toContain("default-src 'none'");
  expect(csp, `${label} script-src none`).toContain("script-src 'none'");
  if (checkFullCsp) {
    expect(csp, `${label} connect-src none`).toContain("connect-src 'none'");
    expect(csp, `${label} form-action none`).toContain("form-action 'none'");
    expect(csp, `${label} base-uri none`).toContain("base-uri 'none'");
  }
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

describe('Wave 28: Student Literacy & Progress Packets Hubs WCAG 2.2 AA, Okabe-Ito CVD & Keyboard Parity', () => {
  it('1. packets-grammar.js supports Okabe-Ito CVD toggle + clause/format cues, polite aria-live, reduced-motion, Escape/Arrow/C keydown, and host CSP safety', () => {
    const { win, doc, scrollCalls } = bootHubPage('packets-grammar.html', [
      'packets-page.js',
      'word_sounds_take_home_loader.js',
      'packets_grammar_bank.js',
      'packet_grammar_builder.js',
      'packets_station_bilingual.js',
      'packets_qr_crypto.js',
      'packets_verify_core.js',
      'packets_handoff.js',
      'packets_zip.js',
      'packets_studio_helpers.js',
      'packets_teacher_drafts.js',
      'packets-grammar.js',
    ]);

    expect(doc.querySelectorAll('style').length).toBe(0);

    const sr = doc.getElementById('packets-sr-status');
    expect(sr).toBeTruthy();
    expect(sr.classList.contains('sr-only')).toBe(true);
    expect(sr.getAttribute('role')).toBe('status');
    expect(sr.getAttribute('aria-live')).toBe('polite');
    expect(sr.getAttribute('aria-atomic')).toBe('true');

    // Non-color cues on grammar unit cards & format preview items
    expect(doc.querySelectorAll('#unit-list [data-cvd-cue]').length).toBeGreaterThan(0);
    expect(doc.querySelectorAll('#item-preview [data-gram-format-cue]').length).toBeGreaterThan(0);

    // Okabe-Ito CVD toggle + 'c' shortcut
    const cvdBtn = doc.querySelector('[data-cvd-toggle="1"]');
    expect(cvdBtn).toBeTruthy();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    cvdBtn.click();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBe('okabe-ito');
    expect(sr.textContent).toMatch(/Okabe-Ito colorblind palette turned on/i);

    // 'c' ignored inside text input, works on body
    const titleInp = doc.getElementById('f-title');
    titleInp.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');

    doc.body.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBeNull();
    expect(sr.textContent).toMatch(/Okabe-Ito colorblind palette turned off/i);

    // Roving ArrowRight/End on step tabs and semester/zone filter bars
    const tabs = doc.querySelectorAll('.step-tab');
    tabs[0].focus();
    tabs[0].dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(doc.activeElement).toBe(tabs[1]);

    const zBtns = doc.querySelectorAll('#zone-filters button');
    zBtns[0].focus();
    zBtns[0].dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(doc.activeElement).toBe(zBtns[1]);

    // Escape dismisses #reopen-note
    const reopenNote = doc.getElementById('reopen-note');
    reopenNote.hidden = false;
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(reopenNote.hidden).toBe(true);
    expect(sr.textContent).toMatch(/Closed file notice/i);

    // Step navigation respects prefers-reduced-motion: reduce and announces packet build
    doc.getElementById('next-1').click();
    expect(scrollCalls.length).toBeGreaterThan(0);
    expect(scrollCalls[scrollCalls.length - 1].opts.behavior).toBe('auto');
    doc.getElementById('next-2').click();
    expect(sr.textContent).toMatch(/Built|Step 3/i);
  });

  it('2. packets-morphology.js supports Okabe-Ito CVD toggle + prefix/root/suffix cues, polite aria-live, reduced-motion, Escape/Arrow/C keydown, and host CSP safety', () => {
    const { win, doc, scrollCalls } = bootHubPage('packets-morphology.html', [
      'packets-page.js',
      'word_sounds_take_home_loader.js',
      'packets_morphology_bank.js',
      'packet_morphology_builder.js',
      'packets_vocab_media.js',
      'packets_station_bilingual.js',
      'packets_qr_crypto.js',
      'packets_verify_core.js',
      'packets_handoff.js',
      'packets_zip.js',
      'packets_studio_helpers.js',
      'packets_teacher_drafts.js',
      'packets-morphology.js',
    ]);

    expect(doc.querySelectorAll('style').length).toBe(0);
    expect(doc.getElementById('live-status')).toBeTruthy();
    expect(doc.getElementById('live-status').getAttribute('aria-atomic')).toBe('true');

    const sr = doc.getElementById('morph-sr-status');
    expect(sr).toBeTruthy();
    expect(sr.classList.contains('sr-only')).toBe(true);
    expect(sr.getAttribute('role')).toBe('status');
    expect(sr.getAttribute('aria-live')).toBe('polite');
    expect(sr.getAttribute('aria-atomic')).toBe('true');

    // Non-color cues on word set cards & morpheme prefix/root/suffix chips
    expect(doc.querySelectorAll('#set-list [data-cvd-cue]').length).toBeGreaterThan(0);
    expect(doc.querySelectorAll('#word-preview [data-morph-part-role]').length).toBeGreaterThan(0);

    // CVD toggle + 'c' shortcut
    const cvdBtn = doc.querySelector('[data-cvd-toggle="1"]');
    expect(cvdBtn).toBeTruthy();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    cvdBtn.click();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBe('okabe-ito');
    expect(sr.textContent).toMatch(/Okabe-Ito colorblind palette turned on/i);

    const customTa = doc.getElementById('f-custom-words');
    customTa.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');

    doc.body.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBeNull();

    // Roving ArrowRight on step tabs + semester/zone filters
    const tabs = doc.querySelectorAll('.step-tab');
    tabs[0].focus();
    tabs[0].dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(doc.activeElement).toBe(tabs[1]);

    const sBtns = doc.querySelectorAll('#semester-filters button');
    sBtns[0].focus();
    sBtns[0].dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(doc.activeElement).toBe(sBtns[1]);

    // Escape dismisses #reopen-note
    const reopenNote = doc.getElementById('reopen-note');
    reopenNote.hidden = false;
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(reopenNote.hidden).toBe(true);
    expect(sr.textContent).toMatch(/Closed file notice/i);

    // Step navigation respects prefers-reduced-motion: reduce
    doc.getElementById('next-1').click();
    expect(scrollCalls.length).toBeGreaterThan(0);
    expect(scrollCalls[scrollCalls.length - 1].opts.behavior).toBe('auto');
  });

  it('3. packets-pictures.js supports Okabe-Ito CVD toggle + category cues, polite aria-live, reduced-motion, Escape/Arrow/C keydown, host CSP safety, and Word Wall HTML parity', async () => {
    const myWordsMod = require(path.join(ROOT, 'packets_my_words.js'));
    const store = myWordsMod.create({ indexedDB: fakeIndexedDB() });
    await store.put('cat', {
      picture: {
        dataUri: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==',
        credit: { own: true },
      },
    });

    const { win, doc, scrollCalls } = bootHubPage('packets-pictures.html', [
      'packets-page.js',
      'packets_studio_helpers.js',
      'packets-pictures.js',
    ], {
      setupWindow(w) {
        w.AlloPacketMyWords = Object.assign({}, myWordsMod, store);
      },
    });
    await new Promise((r) => setTimeout(r, 60));

    expect(doc.querySelectorAll('style').length).toBe(0);

    const sr = doc.getElementById('said');
    expect(sr).toBeTruthy();
    expect(sr.classList.contains('sr-only')).toBe(true);
    expect(sr.getAttribute('role')).toBe('status');
    expect(sr.getAttribute('aria-live')).toBe('polite');
    expect(sr.getAttribute('aria-atomic')).toBe('true');

    // Non-color category cues on saved pictures
    expect(doc.querySelectorAll('#mine-list [data-pic-category-cue]').length).toBeGreaterThan(0);

    // CVD toggle + 'c' shortcut
    const cvdBtn = doc.querySelector('[data-cvd-toggle="1"]');
    expect(cvdBtn).toBeTruthy();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    cvdBtn.click();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBe('okabe-ito');
    expect(sr.textContent).toMatch(/Okabe-Ito colorblind palette turned on/i);

    const wordInp = doc.getElementById('word');
    wordInp.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');

    doc.body.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBeNull();

    // Roving ArrowRight in #word-wall-controls buttons
    const wallBtns = doc.querySelectorAll('#word-wall-controls button');
    expect(wallBtns.length).toBeGreaterThanOrEqual(2);
    wallBtns[0].focus();
    wallBtns[0].dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(doc.activeElement).toBe(wallBtns[1]);

    // Open Draw Studio -> respects reduced-motion, swatch non-color cues, Escape closes
    wordInp.value = 'sun';
    wordInp.dispatchEvent(new win.Event('input', { bubbles: true }));
    doc.getElementById('open-studio').click();
    expect(doc.getElementById('studio-modal')).toBeTruthy();
    expect(scrollCalls.length).toBeGreaterThan(0);
    expect(scrollCalls[scrollCalls.length - 1].opts.behavior).toBe('auto');
    expect(doc.querySelectorAll('#studio-modal [data-cvd-cue]').length).toBeGreaterThan(0);

    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(doc.getElementById('studio-modal')).toBeNull();

    // Escape closes #remove-all-ask
    const ask = doc.getElementById('remove-all-ask');
    ask.hidden = false;
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(ask.hidden).toBe(true);

    // Standalone Word Wall HTML parity (monochrome default vs Okabe-Ito CVD)
    const sampleEntries = [{
      word: 'cat',
      picture: {
        dataUri: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==',
        credit: { own: true },
      },
    }];
    assertStandaloneA11yAndCsp(win.AlloPacketPictures.buildWordWallHtml(sampleEntries, { cvdPalette: false }), 'word-wall monochrome', { expectCvd: false });
    assertStandaloneA11yAndCsp(win.AlloPacketPictures.buildWordWallHtml(sampleEntries, { cvdPalette: true }), 'word-wall CVD', { expectCvd: true });
  });

  it('4. packets-read-along.js supports Okabe-Ito CVD toggle + sentence/syllable cues, polite aria-live, reduced-motion, Escape/Arrow/C keydown, host CSP safety, and printable HTML parity', () => {
    const { win, doc } = bootHubPage('packets-read-along.html', [
      'packets-page.js',
      'word_sounds_take_home_loader.js',
      'packet_read_along_builder.js',
      'syllable_table_en.js',
      'packets_voice_engine.js',
      'packets_verify_core.js',
      'packets_reopen.js',
      'packets_handoff.js',
      'packets_zip.js',
      'packets_station_bilingual.js',
      'packets_studio_helpers.js',
      'packets_teacher_drafts.js',
      'packets-read-along.js',
    ]);

    expect(doc.querySelectorAll('style').length).toBe(0);

    const sr = doc.getElementById('ra-sr-status');
    expect(sr).toBeTruthy();
    expect(sr.classList.contains('sr-only')).toBe(true);
    expect(sr.getAttribute('role')).toBe('status');
    expect(sr.getAttribute('aria-live')).toBe('polite');
    expect(sr.getAttribute('aria-atomic')).toBe('true');

    // CVD toggle + 'c' shortcut
    const cvdBtn = doc.querySelector('[data-cvd-toggle="1"]');
    expect(cvdBtn).toBeTruthy();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    cvdBtn.click();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBe('okabe-ito');
    expect(sr.textContent).toMatch(/Okabe-Ito colorblind palette turned on/i);

    const textArea = doc.getElementById('f-text');
    textArea.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');

    doc.body.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBeNull();

    // Quick-start recipes: roving ArrowRight + click renders sentence rows & preview with non-color cues
    const recipes = doc.querySelectorAll('#ra-quick-recipes button[data-ra-recipe]');
    expect(recipes.length).toBeGreaterThanOrEqual(2);
    recipes[0].focus();
    recipes[0].dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(doc.activeElement).toBe(recipes[1]);

    recipes[0].click();
    expect(doc.querySelectorAll('#line-rows [data-cvd-cue]').length).toBeGreaterThan(0);
    expect(doc.getElementById('preview-card').getAttribute('data-cvd-cue')).toBeTruthy();

    // Escape dismisses #reopen-note
    const reopenNote = doc.getElementById('reopen-note');
    reopenNote.hidden = false;
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(reopenNote.hidden).toBe(true);
    expect(sr.textContent).toMatch(/Closed file notice/i);

    // Printable HTML exports parity (monochrome default vs Okabe-Ito CVD)
    const wsOpts = { title: 'The Garden Seed', text: 'Sam put a small seed in a red pot. He gave the seed water.' };
    assertStandaloneA11yAndCsp(win.AlloReadAlongWorksheet.buildReadAlongWorksheetHtml({ ...wsOpts, cvdPalette: false }), 'read-along worksheet monochrome', { expectCvd: false });
    assertStandaloneA11yAndCsp(win.AlloReadAlongWorksheet.buildReadAlongWorksheetHtml({ ...wsOpts, cvdPalette: true }), 'read-along worksheet CVD', { expectCvd: true });

    assertStandaloneA11yAndCsp(win.AlloReadAlongWorksheet.buildReadAlongCornellHtml({ title: 'The Garden Seed', cvdPalette: false }), 'read-along cornell monochrome', { expectCvd: false });
    assertStandaloneA11yAndCsp(win.AlloReadAlongWorksheet.buildReadAlongCornellHtml({ title: 'The Garden Seed', cvdPalette: true }), 'read-along cornell CVD', { expectCvd: true });

    const scriptOpts = { title: 'The Garden Seed', pages: [['Sam put a small seed in a red pot.']], questions: [] };
    assertStandaloneA11yAndCsp(win.AlloReadAlongWorksheet.buildReadAloudScriptHtml({ ...scriptOpts, cvdPalette: false }), 'read-along script monochrome', { expectCvd: false, checkFullCsp: false });
    assertStandaloneA11yAndCsp(win.AlloReadAlongWorksheet.buildReadAloudScriptHtml({ ...scriptOpts, cvdPalette: true }), 'read-along script CVD', { expectCvd: true, checkFullCsp: false });
  });

  it('5. packets-my-progress.js supports Okabe-Ito CVD toggle + mastery/growth SVG stroke patterns & non-color cues, polite aria-live, reduced-motion, Escape/Arrow/C keydown, host CSP safety, and export HTML parity', async () => {
    const { win, doc, scrollCalls } = bootHubPage('packets-my-progress.html', [
      'packets-page.js',
      'word_sounds_take_home_loader.js',
      'packets_results_reader.js',
      'packets_handoff.js',
      'packets-my-progress.js',
    ]);

    expect(doc.querySelectorAll('style').length).toBe(0);

    const sr = doc.getElementById('said');
    expect(sr).toBeTruthy();
    expect(sr.classList.contains('sr-only')).toBe(true);
    expect(sr.getAttribute('role')).toBe('status');
    expect(sr.getAttribute('aria-live')).toBe('polite');
    expect(sr.getAttribute('aria-atomic')).toBe('true');

    // Load 2 real CSV files so dashboard, weekly ring, mastery cards, and sparklines render
    const makeCsv = (sessionId, date, ok) => {
      const table = win.AlloWordSoundsTakeHome.resultsCsv({
        kind: 'alloflow-take-home-result',
        schemaVersion: 3,
        player: 'alloflow-word-sounds-take-home/2',
        sessionId,
        packet: { id: 'morph-1', version: 'v1', engine: 'alloflow-packet/1', form: '', mode: 'practice' },
        lessonId: 'morph-1',
        revision: 'v1',
        lessonTitle: 'Academic Prefixes',
        learner: 'CedarOwl4',
        startedLocal: `${date}T10:00:00`,
        finishedLocal: `${date}T10:15:00`,
        durationMs: 900000,
        activeMs: 900000,
        items: [
          { n: 1, itemId: 'm1', activity: 'morph_peel', word: 'preview', target: 'pre-view', responses: ['pre-view'], attempts: 1, firstTry: true, correct: true, done: true, ms: 5000, supports: {}, practice: null, flag: '' },
          { n: 2, itemId: 'm2', activity: 'morph_meaning', word: 'predict', target: 'say before', responses: ok ? ['say before'] : ['say after'], attempts: ok ? 1 : 2, firstTry: ok, correct: ok, done: true, ms: 6000, supports: {}, practice: null, flag: '' },
        ],
      });
      const hash = win.AlloWordSoundsTakeHome.sha256(table.basis).hex;
      return table.text({ method: 'sha256', value: hash });
    };

    const today = new Date();
    const isoDay = (offset) => {
      const d = new Date(today.getTime() - offset * 86400000);
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    };
    const f1 = { name: 'r1.csv', size: 1024, text: async () => makeCsv('w28-s1', isoDay(2), false) };
    const f2 = { name: 'r2.csv', size: 1024, text: async () => makeCsv('w28-s2', isoDay(0), true) };
    await win.AlloPacketMyProgress._controller.handleFiles([f1, f2]);

    // Non-color cues on strand cards, tier badges, goal ring, sparklines, level map
    expect(doc.querySelectorAll('#strand-grid [data-cvd-cue]').length).toBeGreaterThan(0);
    expect(doc.querySelectorAll('#strand-grid .cvd-tier-cue').length).toBeGreaterThan(0);
    expect(doc.querySelector('#weekly-goal-ring-host svg[data-cvd-cue]')).toBeTruthy();
    expect(doc.querySelector('#weekly-goal-ring-host .goal-ring-track').getAttribute('stroke-dasharray')).toBeTruthy();
    expect(doc.querySelector('#strand-grid [data-strand-sparkline] polyline').getAttribute('stroke-dasharray')).toBeTruthy();
    expect(doc.querySelectorAll('#level-map-box [data-cvd-cue]').length).toBe(36);

    // CVD toggle + Okabe-Ito SVG strokes & meter fills + 'c' shortcut
    const cvdBtn = doc.querySelector('[data-cvd-toggle="1"]');
    expect(cvdBtn).toBeTruthy();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    cvdBtn.click();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBe('okabe-ito');
    expect(sr.textContent).toMatch(/Okabe-Ito colorblind palette turned on/i);
    const ringStroke = doc.querySelector('#weekly-goal-ring-host .goal-ring-progress').getAttribute('stroke');
    expect(['#009E73', '#0072B2']).toContain(ringStroke);

    const certInp = doc.getElementById('cert-name');
    certInp.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');

    doc.body.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBeNull();

    // Roving ArrowRight on .band-switch buttons
    const bandBtns = doc.querySelectorAll('#launchpad-section .band-switch button');
    bandBtns[0].focus();
    bandBtns[0].dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(doc.activeElement).toBe(bandBtns[1]);

    // Copy summary fallback respects reduced-motion and Escape dismisses #copy-box
    doc.getElementById('copy-summary').click();
    expect(doc.getElementById('copy-box').hidden).toBe(false);
    expect(scrollCalls.length).toBeGreaterThan(0);
    expect(scrollCalls[scrollCalls.length - 1].opts.behavior).toBe('auto');
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(doc.getElementById('copy-box').hidden).toBe(true);
    expect(sr.textContent).toMatch(/Closed summary box/i);

    // Standalone HTML exports parity (monochrome default vs Okabe-Ito CVD)
    const sum = win.AlloPacketMyProgress._controller.getLastSummary();
    assertStandaloneA11yAndCsp(win.AlloPacketMyProgress.buildCertificateHtml(sum, { cvdPalette: false }), 'certificate monochrome', { expectCvd: false });
    assertStandaloneA11yAndCsp(win.AlloPacketMyProgress.buildCertificateHtml(sum, { cvdPalette: true }), 'certificate CVD', { expectCvd: true });
    assertStandaloneA11yAndCsp(win.AlloPacketMyProgress.buildStudyPlanHtml(sum, { cvdPalette: false }), 'study plan monochrome', { expectCvd: false });
    assertStandaloneA11yAndCsp(win.AlloPacketMyProgress.buildStudyPlanHtml(sum, { cvdPalette: true }), 'study plan CVD', { expectCvd: true });
    assertStandaloneA11yAndCsp(win.AlloPacketMyProgress.buildMyWordsFlashcardsHtml(sum, { cvdPalette: false }), 'flashcards monochrome', { expectCvd: false });
    assertStandaloneA11yAndCsp(win.AlloPacketMyProgress.buildMyWordsFlashcardsHtml(sum, { cvdPalette: true }), 'flashcards CVD', { expectCvd: true });
  });

  it('6. all 5 Wave 28 hub files maintain exact 3-copy SHA-256 mirror parity across root, public, and build', () => {
    const files = [
      'packets-grammar.js',
      'packets-morphology.js',
      'packets-pictures.js',
      'packets-read-along.js',
      'packets-my-progress.js',
    ];
    const hasBuildMirror = fs.existsSync(BUILD_ROOT);
    for (const file of files) {
      const rootHash = sha256(path.join(ROOT, file));
      const pubHash = sha256(path.join(PUBLIC_ROOT, file));
      expect(pubHash, `${file} public parity`).toBe(rootHash);
      if (hasBuildMirror) expect(sha256(path.join(BUILD_ROOT, file)), `${file} build parity`).toBe(rootHash);
    }
  });
});
