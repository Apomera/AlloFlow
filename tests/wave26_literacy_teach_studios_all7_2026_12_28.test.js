import { afterEach, describe, expect, it } from 'vitest';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { TextDecoder, TextEncoder } from 'node:util';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(__dirname, '..');
const PUBLIC_ROOT = path.join(ROOT, 'desktop', 'web-app', 'public');
const BUILD_ROOT = path.join(ROOT, 'desktop', 'web-app', 'build');

const chainStudio = require(path.join(ROOT, 'packets_chain_teach_studio.js'));
const fluencyStudio = require(path.join(ROOT, 'packets_fluency_teach_studio.js'));
const morphStudio = require(path.join(ROOT, 'packets_morphology_teach_studio.js'));
const sentenceStudio = require(path.join(ROOT, 'packets_sentence_teach_studio.js'));
const soundStudio = require(path.join(ROOT, 'packets_sound_teach_studio.js'));
const spellingStudio = require(path.join(ROOT, 'packets_spelling_teach_studio.js'));
const vocabStudio = require(path.join(ROOT, 'packets_vocab_teach_studio.js'));
const phonemesDict = require(path.join(ROOT, 'word_sounds_phonemes_en.js'));

const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const sha256 = (filePath) => crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');

const openWindows = [];
afterEach(() => {
  while (openWindows.length) {
    try { openWindows.pop().close(); } catch (_) {}
  }
});

function bootStudioPage(htmlFile, scripts, opts = {}) {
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
  win.URL.createObjectURL = () => 'blob:w26-lit-studio';
  win.URL.revokeObjectURL = () => {};
  win.HTMLAnchorElement.prototype.click = function () {};
  win.scrollTo = function () {};
  win.matchMedia = (query) => ({
    matches: /prefers-reduced-motion\s*:\s*reduce/i.test(query),
    media: query,
    addEventListener() {},
    removeEventListener() {},
  });
  win.HTMLElement.prototype.scrollIntoView = function (arg) {
    scrollCalls.push({ id: this.id, opts: arg });
  };

  const ctx = dom.getInternalVMContext();
  for (const s of scripts) {
    vm.runInContext(read(s), ctx, { filename: s });
  }
  return { dom, win, doc, scrollCalls };
}

function assertGeneratedHtmlA11yAndCsp(html, label, { expectCvd = false, allowInteractiveScript = false } = {}) {
  expect(html, `${label} non-empty`).toBeTruthy();
  const cspMatch = html.match(/<meta\s+http-equiv="Content-Security-Policy"\s+content="([^"]+)"/i);
  expect(cspMatch, `${label} CSP meta`).toBeTruthy();
  const csp = cspMatch[1];
  expect(csp, `${label} default-src none`).toContain("default-src 'none'");
  expect(csp, `${label} connect-src none`).toContain("connect-src 'none'");
  expect(csp, `${label} form-action none`).toContain("form-action 'none'");
  expect(csp, `${label} base-uri none`).toContain("base-uri 'none'");
  if (!allowInteractiveScript) {
    expect(csp, `${label} script-src none`).toContain("script-src 'none'");
    expect(html, `${label} no inline script`).not.toMatch(/<script\b/i);
  }
  expect(html, `${label} prefers-reduced-motion`).toMatch(/@media\s*\(prefers-reduced-motion:\s*reduce\)/i);
  expect(html, `${label} forced-colors`).toMatch(/@media\s*\(forced-colors:\s*active\)/i);
  expect(html, `${label} :focus-visible`).toMatch(/:focus-visible\s*\{[^}]*outline:\s*3px\s+solid/i);
  expect(html, `${label} print monochrome`).toMatch(/@media\s+print\s*\{/i);

  if (expectCvd) {
    expect(html, `${label} html data-cvd-palette`).toContain('data-cvd-palette="okabe-ito"');
    expect(html, `${label} Okabe-Ito blue`).toContain('#0072B2');
    expect(html, `${label} Okabe-Ito vermillion`).toContain('#D55E00');
    expect(html, `${label} Okabe-Ito green`).toContain('#009E73');
  } else {
    expect(html, `${label} monochrome default omits data-cvd-palette`).not.toContain('data-cvd-palette="okabe-ito"');
  }
}

describe('Wave 26: All 7 Literacy Teach Studios WCAG 2.2 AA, Okabe-Ito CVD & Keyboard Parity', () => {
  it('1. packets_chain_teach_studio.js supports Okabe-Ito CVD toggle + diff cues, polite aria-live, reduced-motion, Escape/Arrow/C keydown, and strict-CSP printable parity', () => {
    const { win, doc, scrollCalls } = bootStudioPage('packets-chain-teach.html', [
      'packets-page.js',
      'packets_station_bilingual.js',
      'packets_handoff.js',
      'packets_family_note.js',
      'packets_studio_helpers.js',
      'packets_teach_studio_core.js',
      'packets_di_example_builder.js',
      'packets_chain_teach_studio.js',
    ]);

    const sr = doc.getElementById('wc-sr-status');
    expect(sr).toBeTruthy();
    expect(sr.getAttribute('role')).toBe('status');
    expect(sr.getAttribute('aria-live')).toBe('polite');
    expect(sr.getAttribute('aria-atomic')).toBe('true');
    expect(sr.classList.contains('sr-only')).toBe(true);

    // Escape closes custom builder drawer
    const drawer = doc.getElementById('wc-custom-builder');
    drawer.open = true;
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(drawer.open).toBe(false);
    expect(sr.textContent).toMatch(/Closed panel/i);

    // Start live chain -> respects prefers-reduced-motion: reduce
    doc.getElementById('wc-start').click();
    expect(doc.getElementById('wc-live').hidden).toBe(false);
    expect(scrollCalls[scrollCalls.length - 1].opts.behavior).toBe('auto');
    expect(sr.textContent).toMatch(/Started live word chain/i);

    // CVD toggle + Okabe-Ito SVG cue strip
    const cvdBtn = doc.querySelector('[data-cvd-toggle="1"]');
    expect(cvdBtn).toBeTruthy();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    cvdBtn.click();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBe('okabe-ito');
    expect(sr.textContent).toMatch(/Okabe-Ito colorblind palette turned on/i);
    const svg = doc.querySelector('#wc-cvd-cue svg.wc-cvd-svg');
    expect(svg && svg.getAttribute('data-cvd-palette')).toBe('okabe-ito');
    expect(svg.outerHTML).toContain('#0072B2');
    expect(svg.outerHTML).toContain('#D55E00');
    expect(svg.outerHTML).toContain('stroke-dasharray');

    // ArrowRight roving focus inside toolbar without trapping focus
    const textBtn = doc.getElementById('wc-text-size');
    textBtn.focus();
    textBtn.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(doc.activeElement).toBe(doc.getElementById('wc-board-toggle'));

    // Single-key 'c' toggles CVD off outside inputs
    doc.body.focus();
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBeNull();
    expect(sr.textContent).toMatch(/Okabe-Ito colorblind palette turned off/i);

    // Printable sheet parity (monochrome default vs Okabe-Ito CVD)
    const words = ['cat', 'sat', 'sit', 'sip'];
    assertGeneratedHtmlA11yAndCsp(chainStudio.buildChainSheetHtml(words, { title: 'Mono Chain' }), 'chain monochrome', { expectCvd: false });
    assertGeneratedHtmlA11yAndCsp(chainStudio.buildChainSheetHtml(words, { title: 'CVD Chain', cvdPalette: true }), 'chain CVD', { expectCvd: true });
  });

  it('2. packets_fluency_teach_studio.js supports Okabe-Ito CVD toggle + phrase-scoop cues, polite aria-live, reduced-motion, Escape/Arrow/C keydown, and strict-CSP desk sheet parity', () => {
    const { win, doc, scrollCalls } = bootStudioPage('packets-fluency-teach.html', [
      'packets-page.js',
      'packets_station_bilingual.js',
      'packets_handoff.js',
      'packets_family_note.js',
      'packets_studio_helpers.js',
      'packets_teach_studio_core.js',
      'packets_di_example_builder.js',
      'packets_fluency_teach_studio.js',
    ]);

    const sr = doc.getElementById('ft-sr-status');
    expect(sr).toBeTruthy();
    expect(sr.getAttribute('role')).toBe('status');
    expect(sr.getAttribute('aria-live')).toBe('polite');
    expect(sr.getAttribute('aria-atomic')).toBe('true');
    expect(sr.classList.contains('sr-only')).toBe(true);

    const drawer = doc.getElementById('ft-custom-builder');
    drawer.open = true;
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(drawer.open).toBe(false);
    expect(sr.textContent).toMatch(/Closed panel/i);

    doc.getElementById('ft-start').click();
    expect(doc.getElementById('ft-live').hidden).toBe(false);
    expect(scrollCalls[scrollCalls.length - 1].opts.behavior).toBe('auto');

    const cvdBtn = doc.querySelector('[data-cvd-toggle="1"]');
    expect(cvdBtn).toBeTruthy();
    cvdBtn.click();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBe('okabe-ito');
    const svg = doc.querySelector('#ft-cvd-cue svg.ft-cvd-svg');
    expect(svg && svg.getAttribute('data-cvd-palette')).toBe('okabe-ito');
    expect(svg.outerHTML).toContain('#0072B2');
    expect(svg.outerHTML).toContain('#D55E00');

    // Advance from preview to echo stage -> announces politely
    doc.getElementById('ft-preview-next').click();
    expect(sr.textContent).toMatch(/Echo Read/i);

    // ArrowRight roving focus in board tools
    const textBtn = doc.getElementById('ft-text-size');
    textBtn.focus();
    textBtn.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(doc.activeElement).toBe(doc.getElementById('ft-board-toggle'));

    // Single-key 'c' toggles CVD off
    doc.body.focus();
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBeNull();

    const parsed = fluencyStudio.splitPassage('Sam walked to the pond. A frog sat on a flat stone.');
    const pre = fluencyStudio.parsePreviewWords('pond | a small body of water');
    assertGeneratedHtmlA11yAndCsp(fluencyStudio.buildFluencyDeskSheetHtml(parsed, pre, { title: 'Mono Fluency' }), 'fluency monochrome', { expectCvd: false });
    assertGeneratedHtmlA11yAndCsp(fluencyStudio.buildFluencyDeskSheetHtml(parsed, pre, { title: 'CVD Fluency', cvdPalette: true }), 'fluency CVD', { expectCvd: true });
  });

  it('3. packets_morphology_teach_studio.js supports Okabe-Ito CVD toggle + prefix/root/suffix cues, polite aria-live, reduced-motion, Escape/Arrow/C keydown, and strict-CSP matrix parity', () => {
    const { win, doc, scrollCalls } = bootStudioPage('packets-morphology-teach.html', [
      'packets-page.js',
      'packets_handoff.js',
      'packets_station_bilingual.js',
      'packets_family_note.js',
      'packets_studio_helpers.js',
      'packets_teach_studio_core.js',
      'packets_di_example_builder.js',
      'packets_morphology_bank.js',
      'packets_morphology_teach_studio.js',
    ]);

    const sr = doc.getElementById('mt-sr-status');
    expect(sr).toBeTruthy();
    expect(sr.getAttribute('role')).toBe('status');
    expect(sr.getAttribute('aria-live')).toBe('polite');
    expect(sr.getAttribute('aria-atomic')).toBe('true');
    expect(sr.classList.contains('sr-only')).toBe(true);

    const drawer = doc.getElementById('mt-custom-builder');
    drawer.open = true;
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(drawer.open).toBe(false);
    expect(sr.textContent).toMatch(/Closed panel/i);

    doc.getElementById('mt-start').click();
    expect(doc.getElementById('mt-live').hidden).toBe(false);
    expect(scrollCalls[scrollCalls.length - 1].opts.behavior).toBe('auto');

    const cvdBtn = doc.querySelector('[data-cvd-toggle="1"]');
    expect(cvdBtn).toBeTruthy();
    cvdBtn.click();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBe('okabe-ito');
    const svg = doc.querySelector('#mt-cvd-cue svg.mt-cvd-svg');
    expect(svg && svg.getAttribute('data-cvd-palette')).toBe('okabe-ito');
    expect(svg.outerHTML).toContain('#E69F00');
    expect(svg.outerHTML).toContain('#009E73');
    expect(svg.outerHTML).toContain('#0072B2');

    // Step advance announces politely
    doc.getElementById('mt-next-step').click();
    expect(sr.textContent).toMatch(/Step 2/i);

    // ArrowRight roving focus in board tools
    const textBtn = doc.getElementById('mt-text-size');
    textBtn.focus();
    textBtn.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(doc.activeElement).toBe(doc.getElementById('mt-board-toggle'));

    // Single-key 'c' toggles CVD off
    doc.body.focus();
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBeNull();

    const entries = morphStudio.parseMorphemeLines('un + predict + able | cannot be known ahead | Mountain weather is unpredictable.');
    assertGeneratedHtmlA11yAndCsp(morphStudio.buildPrintableMatrixHtml(entries, { title: 'Mono Matrix' }), 'morphology monochrome', { expectCvd: false });
    assertGeneratedHtmlA11yAndCsp(morphStudio.buildPrintableMatrixHtml(entries, { title: 'CVD Matrix', cvdPalette: true }), 'morphology CVD', { expectCvd: true });
  });

  it('4. packets_sentence_teach_studio.js supports Okabe-Ito CVD toggle + clause/connector cues, polite aria-live, reduced-motion, Escape/Arrow/C keydown, and strict-CSP worksheet parity', () => {
    const { win, doc, scrollCalls } = bootStudioPage('packets-sentence-teach.html', [
      'packets-page.js',
      'packets_station_bilingual.js',
      'packets_handoff.js',
      'packets_family_note.js',
      'packets_studio_helpers.js',
      'packets_teach_studio_core.js',
      'packets_di_example_builder.js',
      'packets_sentence_teach_studio.js',
    ]);

    const sr = doc.getElementById('se-sr-status');
    expect(sr).toBeTruthy();
    expect(sr.getAttribute('role')).toBe('status');
    expect(sr.getAttribute('aria-live')).toBe('polite');
    expect(sr.getAttribute('aria-atomic')).toBe('true');
    expect(sr.classList.contains('sr-only')).toBe(true);

    const drawer = doc.getElementById('se-custom-builder');
    drawer.open = true;
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(drawer.open).toBe(false);
    expect(sr.textContent).toMatch(/Closed panel/i);

    doc.getElementById('se-start').click();
    expect(doc.getElementById('se-live').hidden).toBe(false);
    expect(scrollCalls[scrollCalls.length - 1].opts.behavior).toBe('auto');

    const cvdBtn = doc.querySelector('[data-cvd-toggle="1"]');
    expect(cvdBtn).toBeTruthy();
    cvdBtn.click();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBe('okabe-ito');
    const svg = doc.querySelector('#se-cvd-cue svg.se-cvd-svg');
    expect(svg && svg.getAttribute('data-cvd-palette')).toBe('okabe-ito');
    expect(svg.outerHTML).toContain('#0072B2');
    expect(svg.outerHTML).toContain('#D55E00');
    expect(svg.outerHTML).toContain('stroke-dasharray');

    // Step advance & reveal announce politely
    doc.getElementById('se-next-phase').click();
    expect(sr.textContent).toMatch(/Step 2/i);
    doc.getElementById('se-next-phase').click();
    expect(sr.textContent).toMatch(/Step 3/i);
    doc.getElementById('se-reveal').click();
    expect(sr.textContent).toMatch(/Revealed model sentence/i);

    // ArrowRight roving focus
    const textBtn = doc.getElementById('se-text-size');
    textBtn.focus();
    textBtn.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(doc.activeElement).toBe(doc.getElementById('se-board-toggle'));

    // Single-key 'c' toggles CVD off
    doc.body.focus();
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBeNull();

    const stems = sentenceStudio.parseSentenceLines('bbs | Frogs live near ponds because ___ | because (reason) | Frogs live near ponds because they need water.');
    assertGeneratedHtmlA11yAndCsp(sentenceStudio.buildSentenceWorksheetHtml(stems, { title: 'Mono Sentences' }), 'sentence monochrome', { expectCvd: false });
    assertGeneratedHtmlA11yAndCsp(sentenceStudio.buildSentenceWorksheetHtml(stems, { title: 'CVD Sentences', cvdPalette: true }), 'sentence CVD', { expectCvd: true });
  });

  it('5. packets_sound_teach_studio.js supports Okabe-Ito CVD toggle + phonics cues, preserves existing aria-live + sr-only announcer, reduced-motion, Escape/Arrow/C keydown, and offline deck parity', () => {
    const { win, doc, scrollCalls } = bootStudioPage('packets-make.html', [
      'packets_sound_teach_lines_en.js',
      'packets_l1_phonology.js',
      'packets_sound_teach_studio.js',
    ]);

    win.AlloSoundTeachStudio.open({
      words: ['ship', 'chat'],
      sound: 'sh',
      dictionary: phonemesDict,
      loadTeachClips: async () => ({}),
      loadPhonemeClip: async () => '',
      loadWordClip: async () => '',
    });

    const view = doc.getElementById('sound-teach-studio-view');
    expect(view && !view.hidden).toBe(true);
    expect(scrollCalls[scrollCalls.length - 1].opts.behavior).toBe('auto');

    // Preserves existing #sts-status live region AND adds idempotent .sr-only #sts-sr-status
    const visStatus = doc.getElementById('sts-status');
    expect(visStatus.getAttribute('role')).toBe('status');
    expect(visStatus.getAttribute('aria-live')).toBe('polite');
    expect(visStatus.getAttribute('aria-atomic')).toBe('true');

    const sr = doc.getElementById('sts-sr-status');
    expect(sr).toBeTruthy();
    expect(sr.getAttribute('role')).toBe('status');
    expect(sr.getAttribute('aria-live')).toBe('polite');
    expect(sr.getAttribute('aria-atomic')).toBe('true');
    expect(sr.classList.contains('sr-only')).toBe(true);

    // Okabe-Ito CVD toggle button + SVG legend
    const cvdBtn = doc.querySelector('#sound-teach-studio-view [data-cvd-toggle="1"]');
    expect(cvdBtn).toBeTruthy();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    cvdBtn.click();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBe('okabe-ito');
    expect(sr.textContent).toMatch(/Okabe-Ito colorblind palette turned on/i);
    const svg = doc.querySelector('#sts-cvd-cue svg.sts-cvd-svg');
    expect(svg && svg.getAttribute('data-cvd-palette')).toBe('okabe-ito');
    expect(svg.outerHTML).toContain('#0072B2');
    expect(svg.outerHTML).toContain('#D55E00');

    // ArrowRight roving focus inside top toolbar without trapping focus
    const closeBtn = doc.getElementById('sts-close');
    closeBtn.focus();
    closeBtn.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(doc.activeElement).toBe(doc.getElementById('sts-play-full'));

    // Single-key 'c' toggles CVD off
    doc.body.focus();
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBeNull();
    expect(sr.textContent).toMatch(/Okabe-Ito colorblind palette turned off/i);

    // Escape exits board view first, then closes overlay cleanly
    doc.getElementById('sts-projector').click();
    expect(view.classList.contains('sts-projector-mode')).toBe(true);
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(view.classList.contains('sts-projector-mode')).toBe(false);
    expect(view.hidden).toBe(false);
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(view.hidden).toBe(true);

    // Standalone offline deck HTML parity (monochrome default vs Okabe-Ito CVD)
    const mSh = soundStudio.buildBeatModel('sh');
    assertGeneratedHtmlA11yAndCsp(
      soundStudio.buildOfflineTeachHtml([mSh], {}, { title: 'Mono Sounds' }),
      'sound offline monochrome',
      { expectCvd: false, allowInteractiveScript: true },
    );
    assertGeneratedHtmlA11yAndCsp(
      soundStudio.buildOfflineTeachHtml([mSh], {}, { title: 'CVD Sounds', cvdPalette: true }),
      'sound offline CVD',
      { expectCvd: true, allowInteractiveScript: true },
    );
  });

  it('6. packets_spelling_teach_studio.js supports Okabe-Ito CVD toggle + sound-box cues, polite aria-live, reduced-motion, Escape/Arrow/C keydown, and strict-CSP Elkonin sheet parity', () => {
    const { win, doc, scrollCalls } = bootStudioPage('packets-spelling-teach.html', [
      'packets-page.js',
      'packets_station_bilingual.js',
      'packets_handoff.js',
      'packets_family_note.js',
      'packets_studio_helpers.js',
      'packets_teach_studio_core.js',
      'packets_di_example_builder.js',
      'packets_spelling_teach_studio.js',
    ]);

    const sr = doc.getElementById('st-sr-status');
    expect(sr).toBeTruthy();
    expect(sr.getAttribute('role')).toBe('status');
    expect(sr.getAttribute('aria-live')).toBe('polite');
    expect(sr.getAttribute('aria-atomic')).toBe('true');
    expect(sr.classList.contains('sr-only')).toBe(true);

    const drawer = doc.getElementById('st-custom-builder');
    drawer.open = true;
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(drawer.open).toBe(false);
    expect(sr.textContent).toMatch(/Closed panel/i);

    doc.getElementById('st-start').click();
    expect(doc.getElementById('st-live').hidden).toBe(false);
    expect(scrollCalls[scrollCalls.length - 1].opts.behavior).toBe('auto');

    const cvdBtn = doc.querySelector('[data-cvd-toggle="1"]');
    expect(cvdBtn).toBeTruthy();
    cvdBtn.click();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBe('okabe-ito');
    const svg = doc.querySelector('#st-cvd-cue svg.st-cvd-svg');
    expect(svg && svg.getAttribute('data-cvd-palette')).toBe('okabe-ito');
    expect(svg.outerHTML).toContain('#0072B2');
    expect(svg.outerHTML).toContain('#D55E00');
    expect(svg.outerHTML).toContain('#009E73');

    // Tap, advance to write, reveal -> polite announcements
    doc.getElementById('st-tap-next-box').click();
    expect(sr.textContent).toMatch(/Tapped sound box/i);
    doc.getElementById('st-next-phase').click();
    expect(sr.textContent).toMatch(/Step 2/i);
    doc.getElementById('st-reveal').click();
    expect(sr.textContent).toMatch(/Revealed spelling/i);

    // ArrowRight roving focus
    const textBtn = doc.getElementById('st-text-size');
    textBtn.focus();
    textBtn.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(doc.activeElement).toBe(doc.getElementById('st-board-toggle'));

    // Single-key 'c' toggles CVD off
    doc.body.focus();
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBeNull();

    const entries = spellingStudio.parseSpellingLines('ship | sh-i-p | The big ship sailed.\nshine | sh-i_e-n | Stars shine bright.');
    assertGeneratedHtmlA11yAndCsp(spellingStudio.buildElkoninSheetHtml(entries, { title: 'Mono Elkonin' }), 'spelling monochrome', { expectCvd: false });
    assertGeneratedHtmlA11yAndCsp(spellingStudio.buildElkoninSheetHtml(entries, { title: 'CVD Elkonin', cvdPalette: true }), 'spelling CVD', { expectCvd: true });
  });

  it('7. packets_vocab_teach_studio.js supports Okabe-Ito CVD toggle + tier/POS cues, polite aria-live, reduced-motion, Escape/Arrow/C keydown, and strict-CSP desk script parity', () => {
    const { win, doc, scrollCalls } = bootStudioPage('packets-vocab-teach.html', [
      'packets-page.js',
      'packets_vocab_bank_en.js',
      'packets_station_bilingual.js',
      'packets_handoff.js',
      'packets_family_note.js',
      'packets_studio_helpers.js',
      'packets_teach_studio_core.js',
      'packets_di_example_builder.js',
      'packets_vocab_teach_studio.js',
    ]);

    const sr = doc.getElementById('vt-sr-status');
    expect(sr).toBeTruthy();
    expect(sr.getAttribute('role')).toBe('status');
    expect(sr.getAttribute('aria-live')).toBe('polite');
    expect(sr.getAttribute('aria-atomic')).toBe('true');
    expect(sr.classList.contains('sr-only')).toBe(true);

    const drawer = doc.getElementById('vt-custom-builder');
    drawer.open = true;
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(drawer.open).toBe(false);
    expect(sr.textContent).toMatch(/Closed panel/i);

    doc.getElementById('vt-start').click();
    expect(doc.getElementById('vt-live').hidden).toBe(false);
    expect(scrollCalls[scrollCalls.length - 1].opts.behavior).toBe('auto');

    const cvdBtn = doc.querySelector('[data-cvd-toggle="1"]');
    expect(cvdBtn).toBeTruthy();
    cvdBtn.click();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBe('okabe-ito');
    const svg = doc.querySelector('#vt-cvd-cue svg.vt-cvd-svg');
    expect(svg && svg.getAttribute('data-cvd-palette')).toBe('okabe-ito');
    expect(svg.outerHTML).toContain('#0072B2');
    expect(svg.outerHTML).toContain('#009E73');
    expect(svg.outerHTML).toContain('#D55E00');

    // Step advances & reveal announce politely
    doc.getElementById('vt-next-phase').click();
    expect(sr.textContent).toMatch(/Step 2/i);
    doc.getElementById('vt-next-phase').click();
    expect(sr.textContent).toMatch(/Step 3/i);
    doc.getElementById('vt-reveal').click();
    expect(sr.textContent).toMatch(/Revealed meaning/i);

    // ArrowRight roving focus
    const textBtn = doc.getElementById('vt-text-size');
    textBtn.focus();
    textBtn.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(doc.activeElement).toBe(doc.getElementById('vt-board-toggle'));

    // Single-key 'c' toggles CVD off
    doc.body.focus();
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBeNull();

    const entries = vocabStudio.parseVocabLines('habitat | natural home of a plant or animal | A pond is a habitat for frogs.');
    assertGeneratedHtmlA11yAndCsp(vocabStudio.buildVocabScriptHtml(entries, { title: 'Mono Vocab' }), 'vocab monochrome', { expectCvd: false });
    assertGeneratedHtmlA11yAndCsp(vocabStudio.buildVocabScriptHtml(entries, { title: 'CVD Vocab', cvdPalette: true }), 'vocab CVD', { expectCvd: true });
  });

  it('8. preserves 3-copy SHA-256 parity across root, public, and build mirrors for all 7 owned Literacy Teach Studio files', () => {
    const owned = [
      'packets_chain_teach_studio.js',
      'packets_fluency_teach_studio.js',
      'packets_morphology_teach_studio.js',
      'packets_sentence_teach_studio.js',
      'packets_sound_teach_studio.js',
      'packets_spelling_teach_studio.js',
      'packets_vocab_teach_studio.js',
    ];
    for (const rel of owned) {
      const rootFile = path.join(ROOT, rel);
      const pubFile = path.join(PUBLIC_ROOT, rel);
      const buildFile = path.join(BUILD_ROOT, rel);
      expect(fs.existsSync(rootFile), `root ${rel}`).toBe(true);
      expect(fs.existsSync(pubFile), `public ${rel}`).toBe(true);
      const h = sha256(rootFile);
      expect(sha256(pubFile), `public parity ${rel}`).toBe(h);
      if (fs.existsSync(BUILD_ROOT)) {
        expect(fs.existsSync(buildFile), `build ${rel}`).toBe(true);
        expect(sha256(buildFile), `build parity ${rel}`).toBe(h);
      }
    }
  });
});
