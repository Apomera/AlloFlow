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

const balanceStudio = require(path.join(ROOT, 'packets_balance_teach_studio.js'));
const fractionStudio = require(path.join(ROOT, 'packets_fraction_teach_studio.js'));
const mathStudio = require(path.join(ROOT, 'packets_math_teach_studio.js'));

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
  win.URL.createObjectURL = () => 'blob:w25-math-studio';
  win.URL.revokeObjectURL = () => {};
  win.HTMLAnchorElement.prototype.click = function () {};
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

function assertGeneratedHtmlA11yAndCsp(html, label, { expectCvd = false } = {}) {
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

describe('Wave 25: Math Teach Studios WCAG 2.2 AA, Okabe-Ito CVD & Keyboard Parity', () => {
  it('1. packets_balance_teach_studio.js supports Okabe-Ito CVD toggle + SVG cues, polite aria-live, reduced-motion, Escape/Arrow keydown, and strict-CSP worksheet parity', () => {
    const { win, doc, scrollCalls } = bootStudioPage('packets-balance-teach.html', [
      'packets-page.js',
      'packets_station_bilingual.js',
      'packets_handoff.js',
      'packets_family_note.js',
      'packets_studio_helpers.js',
      'packets_teach_studio_core.js',
      'packets_di_example_builder.js',
      'packets_math_instruction.js',
      'packets_balance_teach_studio.js',
    ]);

    // Polite SR live region
    const sr = doc.getElementById('bs-sr-status');
    expect(sr).toBeTruthy();
    expect(sr.getAttribute('role')).toBe('status');
    expect(sr.getAttribute('aria-live')).toBe('polite');
    expect(sr.getAttribute('aria-atomic')).toBe('true');
    expect(sr.classList.contains('sr-only')).toBe(true);

    // Escape closes open <details open> drawer from setup screen
    const drawer = doc.getElementById('bs-custom-builder');
    drawer.open = true;
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(drawer.open).toBe(false);
    expect(sr.textContent).toMatch(/Closed panel/i);

    // Preset change announces politely
    const presetSel = doc.getElementById('bs-preset');
    presetSel.value = 'two_step_algebra';
    presetSel.dispatchEvent(new win.Event('change', { bubbles: true }));
    expect(sr.textContent).toMatch(/Two-Step Linear Equations/i);

    // Start live session -> respects prefers-reduced-motion: reduce
    doc.getElementById('bs-start').click();
    expect(doc.getElementById('bs-live').hidden).toBe(false);
    expect(scrollCalls.length).toBeGreaterThan(0);
    expect(scrollCalls[scrollCalls.length - 1].opts.behavior).toBe('auto');

    // Okabe-Ito CVD toggle button
    const cvdBtn = doc.querySelector('[data-cvd-toggle="1"]');
    expect(cvdBtn).toBeTruthy();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBeNull();

    cvdBtn.click();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBe('okabe-ito');
    expect(sr.textContent).toMatch(/Okabe-Ito colorblind palette turned on/i);

    const liveSvg = doc.querySelector('#bs-visual svg.bs-visual-svg');
    expect(liveSvg).toBeTruthy();
    expect(liveSvg.getAttribute('data-cvd-palette')).toBe('okabe-ito');
    expect(liveSvg.outerHTML).toContain('#0072B2');
    expect(liveSvg.outerHTML).toContain('#E69F00');
    expect(liveSvg.outerHTML).toContain('stroke-dasharray');

    // Step advance & reveal announce politely
    doc.getElementById('bs-next-phase').click();
    expect(sr.textContent).toMatch(/Step 2/i);
    doc.getElementById('bs-next-phase').click();
    expect(sr.textContent).toMatch(/Step 3/i);
    doc.getElementById('bs-reveal').click();
    expect(sr.textContent).toMatch(/Revealed solution/i);

    // ArrowRight roving focus inside toolbar without trapping focus
    const textBtn = doc.getElementById('bs-text-size');
    textBtn.focus();
    textBtn.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(doc.activeElement).toBe(doc.getElementById('bs-board-toggle'));

    // Single-key 'c' toggles CVD off
    doc.body.focus();
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBeNull();
    expect(sr.textContent).toMatch(/Okabe-Ito colorblind palette turned off/i);

    // Printable worksheet HTML: default monochrome vs CVD Okabe-Ito
    const eqs = balanceStudio.parseEquationLines('x + 5 = 12\n2x + 3 = 11');
    assertGeneratedHtmlA11yAndCsp(balanceStudio.buildBalanceWorksheetHtml(eqs, { title: 'Mono Mat' }), 'balance monochrome', { expectCvd: false });
    assertGeneratedHtmlA11yAndCsp(balanceStudio.buildBalanceWorksheetHtml(eqs, { title: 'CVD Mat', cvdPalette: true }), 'balance CVD', { expectCvd: true });
  });

  it('2. packets_fraction_teach_studio.js supports Okabe-Ito CVD toggle + hatched SVG strips, polite aria-live, reduced-motion, Escape/Arrow keydown, and strict-CSP worksheet parity', () => {
    const { win, doc, scrollCalls } = bootStudioPage('packets-fraction-teach.html', [
      'packets-page.js',
      'packets_station_bilingual.js',
      'packets_handoff.js',
      'packets_family_note.js',
      'packets_studio_helpers.js',
      'packets_teach_studio_core.js',
      'packets_di_example_builder.js',
      'packets_math_instruction.js',
      'packets_fraction_teach_studio.js',
    ]);

    const sr = doc.getElementById('fr-sr-status');
    expect(sr).toBeTruthy();
    expect(sr.getAttribute('role')).toBe('status');
    expect(sr.getAttribute('aria-live')).toBe('polite');
    expect(sr.getAttribute('aria-atomic')).toBe('true');
    expect(sr.classList.contains('sr-only')).toBe(true);

    // Escape closes custom builder drawer
    const drawer = doc.getElementById('fr-custom-builder');
    drawer.open = true;
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(drawer.open).toBe(false);
    expect(sr.textContent).toMatch(/Closed panel/i);

    // Start live session -> reduced motion scroll + Step 2 visual strips
    doc.getElementById('fr-start').click();
    expect(doc.getElementById('fr-live').hidden).toBe(false);
    expect(scrollCalls[scrollCalls.length - 1].opts.behavior).toBe('auto');

    doc.getElementById('fr-next-phase').click();
    expect(sr.textContent).toMatch(/Step 2/i);

    // Toggle Okabe-Ito CVD palette -> SVG uses Okabe-Ito patterns + non-color dashes and keeps 2 circles
    const cvdBtn = doc.querySelector('[data-cvd-toggle="1"]');
    expect(cvdBtn).toBeTruthy();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    cvdBtn.click();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBe('okabe-ito');
    expect(sr.textContent).toMatch(/Okabe-Ito colorblind palette turned on/i);

    const svg = doc.querySelector('#fr-visual svg.fr-visual-svg');
    expect(svg).toBeTruthy();
    expect(svg.getAttribute('data-cvd-palette')).toBe('okabe-ito');
    expect(svg.querySelectorAll('pattern').length).toBe(2);
    expect(svg.querySelectorAll('circle').length).toBe(2);
    expect(svg.outerHTML).toContain('#0072B2');
    expect(svg.outerHTML).toContain('#D55E00');
    expect(svg.outerHTML).toContain('stroke-dasharray');

    // Step 3 reveal announces comparison
    doc.getElementById('fr-next-phase').click();
    doc.getElementById('fr-reveal').click();
    expect(sr.textContent).toMatch(/Revealed comparison/i);

    // ArrowRight navigates toolbar buttons
    const textBtn = doc.getElementById('fr-text-size');
    textBtn.focus();
    textBtn.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(doc.activeElement).toBe(doc.getElementById('fr-board-toggle'));

    // Toggle CVD off
    cvdBtn.click();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBeNull();

    // Printable worksheet HTML: default monochrome vs CVD Okabe-Ito
    const pairs = fractionStudio.parseFractionLines('1/4 vs 1/8\n2/3 vs 4/6');
    assertGeneratedHtmlA11yAndCsp(fractionStudio.buildFractionWorksheetHtml(pairs, { title: 'Mono Strips' }), 'fraction monochrome', { expectCvd: false });
    assertGeneratedHtmlA11yAndCsp(fractionStudio.buildFractionWorksheetHtml(pairs, { title: 'CVD Strips', cvdPalette: true }), 'fraction CVD', { expectCvd: true });
  });

  it('3. packets_math_teach_studio.js supports Okabe-Ito CVD toggle + SVG cues (dots/triangle/number line), polite aria-live, reduced-motion, Escape/Arrow keydown, and strict-CSP print parity across all 9 HTML exporters', () => {
    const { win, doc, scrollCalls } = bootStudioPage('packets-math-teach.html', [
      'packets-page.js',
      'word_sounds_take_home_loader.js',
      'packet_math_practice_builder.js',
      'packets_station_bilingual.js',
      'packets_handoff.js',
      'packets_studio_helpers.js',
      'packets_teach_studio_core.js',
      'packets_di_example_builder.js',
      'packets_math_instruction.js',
      'packets_math_teach_studio.js',
    ]);

    const sr = doc.getElementById('mt-sr-status');
    expect(sr).toBeTruthy();
    expect(sr.getAttribute('role')).toBe('status');
    expect(sr.getAttribute('aria-live')).toBe('polite');
    expect(sr.getAttribute('aria-atomic')).toBe('true');
    expect(sr.classList.contains('sr-only')).toBe(true);

    // Escape closes custom builder drawer on setup screen
    const drawer = doc.getElementById('mft-custom-builder');
    drawer.open = true;
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(drawer.open).toBe(false);
    expect(sr.textContent).toMatch(/Closed panel/i);

    // Start live session -> reduced motion scroll
    doc.getElementById('mt-facts').value = '6 + 7, 13 - 6, 6 x 7';
    doc.getElementById('mt-start').click();
    expect(doc.getElementById('mt-live').hidden).toBe(false);
    expect(scrollCalls[scrollCalls.length - 1].opts.behavior).toBe('auto');

    // Toggle Okabe-Ito CVD palette -> dot model, fact triangle, and number line all get Okabe-Ito attributes
    const cvdBtn = doc.querySelector('[data-cvd-toggle="1"]');
    expect(cvdBtn).toBeTruthy();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    cvdBtn.click();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBe('okabe-ito');
    expect(sr.textContent).toMatch(/Okabe-Ito colorblind palette turned on/i);

    const dotSvg = doc.querySelector('#mt-visual svg.mt-visual-svg');
    expect(dotSvg && dotSvg.getAttribute('data-cvd-palette')).toBe('okabe-ito');
    expect(dotSvg.outerHTML).toContain('#0072B2');
    expect(dotSvg.outerHTML).toContain('#E69F00');
    expect(dotSvg.outerHTML).toContain('stroke-dasharray');

    // Switch visual style -> Fact Triangle -> Number Line
    doc.getElementById('mt-visual-style').click();
    expect(sr.textContent).toMatch(/fact triangle/i);
    const triSvg = doc.querySelector('#mt-visual svg[data-mt-fact-triangle="1"]');
    expect(triSvg && triSvg.getAttribute('data-cvd-palette')).toBe('okabe-ito');
    expect(triSvg.outerHTML).toContain('#0072B2');
    expect(triSvg.outerHTML).toContain('#D55E00');

    doc.getElementById('mt-visual-style').click();
    expect(sr.textContent).toMatch(/number line/i);
    const nlSvg = doc.querySelector('#mt-visual svg[data-mt-number-line="1"]');
    expect(nlSvg && nlSvg.getAttribute('data-cvd-palette')).toBe('okabe-ito');
    expect(nlSvg.outerHTML).toContain('#009E73');
    expect(nlSvg.outerHTML).toContain('#0072B2');

    // ArrowRight roving focus inside live toolbar
    const timerBtn = doc.getElementById('mt-timer-toggle');
    timerBtn.focus();
    timerBtn.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(doc.activeElement).toBe(doc.getElementById('mt-timer-reset'));

    // Step advances + reveal announce politely
    doc.getElementById('mt-next-phase').click();
    expect(sr.textContent).toMatch(/Step 2/i);
    doc.getElementById('mt-next-phase').click();
    expect(sr.textContent).toMatch(/Step 3/i);
    doc.getElementById('mt-reveal').click();
    expect(sr.textContent).toMatch(/Revealed answer/i);

    // Check all 9 offline HTML exporters for strict CSP, PRM, FC, :focus-visible, monochrome default, and conditional Okabe-Ito CVD
    const facts = [
      { a: 6, b: 7, op: 'add' },
      { a: 13, b: 6, op: 'sub' },
      { a: 6, b: 7, op: 'mul' },
      { a: 42, b: 6, op: 'div' },
    ];
    const sess = mathStudio.createTeachingSession(facts, { learners: ['BlueFox', 'RedPanda'] });
    sess.advancePhase(); sess.advancePhase(); sess.mark(true);
    const sum = sess.summary();

    const exporters = [
      ['fluencyGrid', (o) => mathStudio.buildMathFluencyGridHtml(facts, o)],
      ['deskScript', (o) => mathStudio.buildMathTeachScriptHtml(facts, o)],
      ['familyCard', (o) => mathStudio.buildFamilyTakeHomeHtml(facts, o)],
      ['batchFamilyCards', (o) => mathStudio.buildBatchMathFamilyCardsHtml([{ learner: 'BlueFox', facts }, { learner: 'RedPanda', facts }], o)],
      ['flashcards', (o) => mathStudio.buildMathFlashcardsHtml(facts, o)],
      ['strategyPoster', (o) => mathStudio.buildMathStrategyPosterHtml(facts, o)],
      ['recordingSheet', (o) => mathStudio.buildMathRecordingSheetHtml(facts, o)],
      ['summaryReport', (o) => mathStudio.buildMathTeachSummaryHtml(sum, o)],
      ['triangleCards', (o) => mathStudio.buildFactTriangleCardsHtml(facts, o)],
    ];

    for (const [name, fn] of exporters) {
      assertGeneratedHtmlA11yAndCsp(fn({ title: `Mono ${name}` }), `${name} monochrome`, { expectCvd: false });
      assertGeneratedHtmlA11yAndCsp(fn({ title: `CVD ${name}`, cvdPalette: true }), `${name} CVD`, { expectCvd: true });
    }
  });

  it('4. preserves 3-copy SHA-256 parity across root, public, and build mirrors for all 3 owned Math Teach Studio files', () => {
    const owned = [
      'packets_balance_teach_studio.js',
      'packets_fraction_teach_studio.js',
      'packets_math_teach_studio.js',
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
