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

const areaModelStudio = require(path.join(ROOT, 'packets_area_model_teach_studio.js'));
const numberLineStudio = require(path.join(ROOT, 'packets_number_line_teach_studio.js'));
const placeValueStudio = require(path.join(ROOT, 'packets_place_value_teach_studio.js'));
const timeStudio = require(path.join(ROOT, 'packets_time_teach_studio.js'));
const wordProblemStudio = require(path.join(ROOT, 'packets_word_problem_teach_studio.js'));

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
  win.URL.createObjectURL = () => 'blob:w26-math-studio';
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

function assertHostCspNoInlineStyleViolation(doc, label) {
  expect(doc.querySelectorAll('style').length, `${label} must not inject inline <style> tags under style-src 'self'`).toBe(0);
}

describe('Wave 26: Final 5 Math Teach Studios WCAG 2.2 AA, Okabe-Ito CVD & Keyboard Parity (8/8 Complete)', () => {
  it('1. packets_area_model_teach_studio.js supports Okabe-Ito CVD toggle + patterned SVG boxes, polite aria-live, reduced-motion, Escape/Arrow/C keydown, and strict-CSP worksheet parity', () => {
    const { win, doc, scrollCalls } = bootStudioPage('packets-area-model-teach.html', [
      'packets-page.js',
      'packets_station_bilingual.js',
      'packets_handoff.js',
      'packets_family_note.js',
      'packets_studio_helpers.js',
      'packets_teach_studio_core.js',
      'packets_di_example_builder.js',
      'packets_math_instruction.js',
      'packets_area_model_teach_studio.js',
    ]);
    assertHostCspNoInlineStyleViolation(doc, 'area-model');

    const sr = doc.getElementById('am-sr-status');
    expect(sr).toBeTruthy();
    expect(sr.getAttribute('role')).toBe('status');
    expect(sr.getAttribute('aria-live')).toBe('polite');
    expect(sr.getAttribute('aria-atomic')).toBe('true');
    expect(sr.classList.contains('sr-only')).toBe(true);

    // Escape closes custom builder drawer on setup screen
    const drawer = doc.getElementById('am-custom-builder');
    drawer.open = true;
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(drawer.open).toBe(false);
    expect(sr.textContent).toMatch(/Closed panel/i);

    // Preset change announces politely
    const presetSel = doc.getElementById('am-preset');
    presetSel.value = 'two_by_2d';
    presetSel.dispatchEvent(new win.Event('change', { bubbles: true }));
    expect(sr.textContent).toMatch(/2-Digit × 2-Digit Area Model/i);

    // Typing 'c' in textarea does NOT toggle CVD
    const cvdBtn = doc.querySelector('[data-cvd-toggle="1"]');
    expect(cvdBtn).toBeTruthy();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    const ta = doc.getElementById('am-problems');
    ta.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');

    // Start live session -> respects prefers-reduced-motion: reduce
    doc.getElementById('am-start').click();
    expect(doc.getElementById('am-live').hidden).toBe(false);
    expect(scrollCalls.length).toBeGreaterThan(0);
    expect(scrollCalls[scrollCalls.length - 1].opts.behavior).toBe('auto');

    // Advance to Step 2 (SVG box) + toggle CVD on
    doc.getElementById('am-next-phase').click();
    expect(sr.textContent).toMatch(/Step 2/i);

    cvdBtn.click();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBe('okabe-ito');
    expect(sr.textContent).toMatch(/Okabe-Ito colorblind palette turned on/i);

    const liveSvg = doc.querySelector('#am-visual svg.am-visual-svg');
    expect(liveSvg).toBeTruthy();
    expect(liveSvg.getAttribute('data-cvd-palette')).toBe('okabe-ito');
    expect(liveSvg.querySelectorAll('pattern').length).toBeGreaterThanOrEqual(4);
    expect(liveSvg.outerHTML).toContain('#0072B2');
    expect(liveSvg.outerHTML).toContain('#D55E00');
    expect(liveSvg.outerHTML).toContain('stroke-dasharray');

    // Step 3 + reveal announce politely
    doc.getElementById('am-next-phase').click();
    expect(sr.textContent).toMatch(/Step 3/i);
    doc.getElementById('am-reveal').click();
    expect(sr.textContent).toMatch(/Revealed product/i);

    // ArrowRight roving focus inside toolbar without trapping Tab
    const textBtn = doc.getElementById('am-text-size');
    textBtn.focus();
    textBtn.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(doc.activeElement).toBe(doc.getElementById('am-board-toggle'));

    // Single-key 'c' toggles CVD off when live
    doc.body.focus();
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBeNull();
    expect(sr.textContent).toMatch(/Okabe-Ito colorblind palette turned off/i);

    // Printable worksheet download announces + monochrome vs CVD HTML parity
    doc.getElementById('am-print-sheet').click();
    expect(sr.textContent).toMatch(/Downloaded printable area-model worksheet/i);
    const probs = areaModelStudio.parseAreaModelLines('4 x 23\n24 x 18');
    assertGeneratedHtmlA11yAndCsp(areaModelStudio.buildAreaModelWorksheetHtml(probs, { title: 'Mono Area' }), 'area-model monochrome', { expectCvd: false });
    assertGeneratedHtmlA11yAndCsp(areaModelStudio.buildAreaModelWorksheetHtml(probs, { title: 'CVD Area', cvdPalette: true }), 'area-model CVD', { expectCvd: true });
  });

  it('2. packets_number_line_teach_studio.js supports Okabe-Ito CVD toggle + directional jump cues, polite aria-live, reduced-motion, Escape/Arrow/C keydown, and strict-CSP worksheet parity', () => {
    const { win, doc, scrollCalls } = bootStudioPage('packets-number-line-teach.html', [
      'packets-page.js',
      'packets_station_bilingual.js',
      'packets_handoff.js',
      'packets_family_note.js',
      'packets_studio_helpers.js',
      'packets_teach_studio_core.js',
      'packets_di_example_builder.js',
      'packets_math_instruction.js',
      'packets_number_line_teach_studio.js',
    ]);
    assertHostCspNoInlineStyleViolation(doc, 'number-line');

    const sr = doc.getElementById('nl-sr-status');
    expect(sr).toBeTruthy();
    expect(sr.getAttribute('role')).toBe('status');
    expect(sr.getAttribute('aria-live')).toBe('polite');
    expect(sr.getAttribute('aria-atomic')).toBe('true');
    expect(sr.classList.contains('sr-only')).toBe(true);

    // Escape closes drawer on setup
    const drawer = doc.getElementById('nl-custom-builder');
    drawer.open = true;
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(drawer.open).toBe(false);
    expect(sr.textContent).toMatch(/Closed panel/i);

    // Switch to integers crossing zero preset
    const presetSel = doc.getElementById('nl-preset');
    presetSel.value = 'integers_zero_g67';
    presetSel.dispatchEvent(new win.Event('change', { bubbles: true }));
    expect(sr.textContent).toMatch(/Signed Integers on a Number Line/i);

    // Start live session -> reduced motion scroll
    doc.getElementById('nl-start').click();
    expect(doc.getElementById('nl-live').hidden).toBe(false);
    expect(scrollCalls[scrollCalls.length - 1].opts.behavior).toBe('auto');

    // Step 2 shows jump arcs; turn on CVD
    doc.getElementById('nl-next-phase').click();
    expect(sr.textContent).toMatch(/Step 2/i);

    const cvdBtn = doc.querySelector('[data-cvd-toggle="1"]');
    expect(cvdBtn).toBeTruthy();
    cvdBtn.click();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBe('okabe-ito');
    expect(sr.textContent).toMatch(/Okabe-Ito colorblind palette turned on/i);

    const svg = doc.querySelector('#nl-visual svg.nl-visual-svg');
    expect(svg).toBeTruthy();
    expect(svg.getAttribute('data-cvd-palette')).toBe('okabe-ito');
    expect(svg.querySelectorAll('path').length).toBe(2);
    expect(svg.outerHTML).toContain('#0072B2');
    expect(svg.outerHTML).toContain('#E69F00');
    expect(svg.outerHTML).toContain('stroke-dasharray');

    // Step 3 + reveal announce
    doc.getElementById('nl-next-phase').click();
    doc.getElementById('nl-reveal').click();
    expect(sr.textContent).toMatch(/Revealed landing point/i);

    // ArrowRight toolbar nav + 'c' shortcut toggles CVD off
    const textBtn = doc.getElementById('nl-text-size');
    textBtn.focus();
    textBtn.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(doc.activeElement).toBe(doc.getElementById('nl-board-toggle'));

    doc.body.focus();
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBeNull();

    // Printable worksheet parity
    doc.getElementById('nl-print-sheet').click();
    expect(sr.textContent).toMatch(/Downloaded printable open number-line worksheet/i);
    const probs = numberLineStudio.parseNumberLineLines('28 + 15\n-5 + 8\n3 - 7');
    assertGeneratedHtmlA11yAndCsp(numberLineStudio.buildNumberLineWorksheetHtml(probs, { title: 'Mono NL' }), 'number-line monochrome', { expectCvd: false });
    assertGeneratedHtmlA11yAndCsp(numberLineStudio.buildNumberLineWorksheetHtml(probs, { title: 'CVD NL', cvdPalette: true }), 'number-line CVD', { expectCvd: true });
  });

  it('3. packets_place_value_teach_studio.js supports Okabe-Ito CVD toggle + Base-10 rod/cube cues, polite aria-live, reduced-motion, Escape/Arrow/C keydown, and strict-CSP worksheet parity', () => {
    const { win, doc, scrollCalls } = bootStudioPage('packets-place-value-teach.html', [
      'packets-page.js',
      'packets_station_bilingual.js',
      'packets_handoff.js',
      'packets_family_note.js',
      'packets_studio_helpers.js',
      'packets_teach_studio_core.js',
      'packets_di_example_builder.js',
      'packets_math_instruction.js',
      'packets_place_value_teach_studio.js',
    ]);
    assertHostCspNoInlineStyleViolation(doc, 'place-value');

    const sr = doc.getElementById('pv-sr-status');
    expect(sr).toBeTruthy();
    expect(sr.getAttribute('role')).toBe('status');
    expect(sr.getAttribute('aria-live')).toBe('polite');
    expect(sr.getAttribute('aria-atomic')).toBe('true');
    expect(sr.classList.contains('sr-only')).toBe(true);

    // Escape closes custom builder drawer
    const drawer = doc.getElementById('pv-custom-builder');
    drawer.open = true;
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(drawer.open).toBe(false);
    expect(sr.textContent).toMatch(/Closed panel/i);

    // Load 3-digit preset -> start live -> reduced motion scroll
    const presetSel = doc.getElementById('pv-preset');
    presetSel.value = 'three_digit_mix';
    presetSel.dispatchEvent(new win.Event('change', { bubbles: true }));
    expect(sr.textContent).toMatch(/Three-Digit Place Value/i);

    doc.getElementById('pv-start').click();
    expect(doc.getElementById('pv-live').hidden).toBe(false);
    expect(scrollCalls[scrollCalls.length - 1].opts.behavior).toBe('auto');

    // Step 2 Base-10 chart + toggle trade + enable CVD
    doc.getElementById('pv-next-phase').click();
    expect(sr.textContent).toMatch(/Step 2/i);
    doc.getElementById('pv-toggle-trade').click();
    expect(sr.textContent).toMatch(/10-for-1 regrouping trade/i);

    const cvdBtn = doc.querySelector('[data-cvd-toggle="1"]');
    expect(cvdBtn).toBeTruthy();
    cvdBtn.click();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBe('okabe-ito');

    const svg = doc.querySelector('#pv-visual svg.pv-visual-svg');
    expect(svg).toBeTruthy();
    expect(svg.getAttribute('data-cvd-palette')).toBe('okabe-ito');
    expect(svg.outerHTML).toContain('#0072B2');
    expect(svg.outerHTML).toContain('#E69F00');
    expect(svg.outerHTML).toContain('#009E73');
    expect(svg.outerHTML).toContain('stroke-dasharray');

    // Step 3 + reveal announce
    doc.getElementById('pv-next-phase').click();
    doc.getElementById('pv-reveal').click();
    expect(sr.textContent).toMatch(/Revealed answer/i);

    // ArrowRight toolbar nav + 'c' shortcut toggles CVD off
    const textBtn = doc.getElementById('pv-text-size');
    textBtn.focus();
    textBtn.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(doc.activeElement).toBe(doc.getElementById('pv-board-toggle'));

    doc.body.focus();
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBeNull();

    // Printable worksheet parity
    doc.getElementById('pv-print-sheet').click();
    expect(sr.textContent).toMatch(/Downloaded printable place-value worksheet/i);
    const probs = placeValueStudio.parsePlaceValueLines('27 + 15\n304 - 127');
    assertGeneratedHtmlA11yAndCsp(placeValueStudio.buildPlaceValueWorksheetHtml(probs, { title: 'Mono PV' }), 'place-value monochrome', { expectCvd: false });
    assertGeneratedHtmlA11yAndCsp(placeValueStudio.buildPlaceValueWorksheetHtml(probs, { title: 'CVD PV', cvdPalette: true }), 'place-value CVD', { expectCvd: true });
  });

  it('4. packets_time_teach_studio.js supports Okabe-Ito CVD toggle + clock hand/interval cues, polite aria-live, reduced-motion, Escape/Arrow/C keydown, and strict-CSP worksheet parity', () => {
    const { win, doc, scrollCalls } = bootStudioPage('packets-time-teach.html', [
      'packets-page.js',
      'packets_station_bilingual.js',
      'packets_handoff.js',
      'packets_family_note.js',
      'packets_studio_helpers.js',
      'packets_teach_studio_core.js',
      'packets_di_example_builder.js',
      'packets_math_instruction.js',
      'packets_time_teach_studio.js',
    ]);
    assertHostCspNoInlineStyleViolation(doc, 'time');

    const sr = doc.getElementById('tm-sr-status');
    expect(sr).toBeTruthy();
    expect(sr.getAttribute('role')).toBe('status');
    expect(sr.getAttribute('aria-live')).toBe('polite');
    expect(sr.getAttribute('aria-atomic')).toBe('true');
    expect(sr.classList.contains('sr-only')).toBe(true);

    // Escape closes drawer
    const drawer = doc.getElementById('tm-custom-builder');
    drawer.open = true;
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(drawer.open).toBe(false);
    expect(sr.textContent).toMatch(/Closed panel/i);

    // Start live on telling time -> reduced motion scroll
    doc.getElementById('tm-start').click();
    expect(doc.getElementById('tm-live').hidden).toBe(false);
    expect(scrollCalls[scrollCalls.length - 1].opts.behavior).toBe('auto');

    // Step 2 shows hour-zone wedge + :05 ring -> enable CVD
    doc.getElementById('tm-next-phase').click();
    expect(sr.textContent).toMatch(/Step 2/i);

    const cvdBtn = doc.querySelector('[data-cvd-toggle="1"]');
    expect(cvdBtn).toBeTruthy();
    cvdBtn.click();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBe('okabe-ito');

    const svgTell = doc.querySelector('#tm-visual svg.tm-visual-svg');
    expect(svgTell).toBeTruthy();
    expect(svgTell.getAttribute('data-cvd-palette')).toBe('okabe-ito');
    expect(svgTell.querySelectorAll('path').length).toBe(1);
    expect(svgTell.outerHTML).toContain('#0072B2');
    expect(svgTell.outerHTML).toContain('#D55E00');
    expect(svgTell.outerHTML).toContain('stroke-dasharray');

    // Also verify elapsed-time Mountains/Hills/Rocks SVG in CVD mode directly
    const pElapsed = timeStudio.analyzeTimeLine('2:40 + 1h 35m');
    const svgElapsed = timeStudio.buildClockElapsedSvg(doc, pElapsed, 'scaffold', { cvdPalette: true });
    expect(svgElapsed.getAttribute('data-cvd-palette')).toBe('okabe-ito');
    expect(svgElapsed.outerHTML).toContain('#0072B2');
    expect(svgElapsed.outerHTML).toContain('#D55E00');
    expect(svgElapsed.outerHTML).toContain('stroke-dasharray');

    // Step 3 + reveal announce
    doc.getElementById('tm-next-phase').click();
    doc.getElementById('tm-reveal').click();
    expect(sr.textContent).toMatch(/Revealed answer/i);

    // ArrowRight toolbar nav + 'c' toggles CVD off
    const textBtn = doc.getElementById('tm-text-size');
    textBtn.focus();
    textBtn.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(doc.activeElement).toBe(doc.getElementById('tm-board-toggle'));

    doc.body.focus();
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBeNull();

    // Printable worksheet parity
    doc.getElementById('tm-print-sheet').click();
    expect(sr.textContent).toMatch(/Downloaded printable clock worksheet/i);
    const probs = timeStudio.parseTimeLines('2:50\n10:45 + 25m\n8:20 -> 9:05');
    assertGeneratedHtmlA11yAndCsp(timeStudio.buildTimeWorksheetHtml(probs, { title: 'Mono Time' }), 'time monochrome', { expectCvd: false });
    assertGeneratedHtmlA11yAndCsp(timeStudio.buildTimeWorksheetHtml(probs, { title: 'CVD Time', cvdPalette: true }), 'time CVD', { expectCvd: true });
  });

  it('5. packets_word_problem_teach_studio.js supports Okabe-Ito CVD toggle + patterned schema bars, polite aria-live, reduced-motion, Escape/Arrow/C keydown, and strict-CSP worksheet parity', () => {
    const { win, doc, scrollCalls } = bootStudioPage('packets-word-problem-teach.html', [
      'packets-page.js',
      'packets_station_bilingual.js',
      'packets_handoff.js',
      'packets_family_note.js',
      'packets_studio_helpers.js',
      'packets_teach_studio_core.js',
      'packets_di_example_builder.js',
      'packets_math_instruction.js',
      'packets_word_problem_teach_studio.js',
    ]);
    assertHostCspNoInlineStyleViolation(doc, 'word-problem');

    const sr = doc.getElementById('wp-sr-status');
    expect(sr).toBeTruthy();
    expect(sr.getAttribute('role')).toBe('status');
    expect(sr.getAttribute('aria-live')).toBe('polite');
    expect(sr.getAttribute('aria-atomic')).toBe('true');
    expect(sr.classList.contains('sr-only')).toBe(true);

    // Escape closes custom builder drawer
    const drawer = doc.getElementById('wp-custom-builder');
    drawer.open = true;
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(drawer.open).toBe(false);
    expect(sr.textContent).toMatch(/Closed panel/i);

    // Preset change announces politely
    const presetSel = doc.getElementById('wp-preset');
    presetSel.value = 'mult_groups_schemas_g35';
    presetSel.dispatchEvent(new win.Event('change', { bubbles: true }));
    expect(sr.textContent).toMatch(/Equal Groups/i);

    // Start live session -> reduced motion scroll
    doc.getElementById('wp-start').click();
    expect(doc.getElementById('wp-live').hidden).toBe(false);
    expect(scrollCalls[scrollCalls.length - 1].opts.behavior).toBe('auto');

    // Step 2 shows SVG bar model -> enable CVD
    doc.getElementById('wp-next-phase').click();
    expect(sr.textContent).toMatch(/Step 2/i);

    const cvdBtn = doc.querySelector('[data-cvd-toggle="1"]');
    expect(cvdBtn).toBeTruthy();
    cvdBtn.click();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBe('okabe-ito');
    expect(sr.textContent).toMatch(/Okabe-Ito colorblind palette turned on/i);

    const liveSvg = doc.querySelector('#wp-diagram svg.wp-diagram-svg');
    expect(liveSvg).toBeTruthy();
    expect(liveSvg.getAttribute('data-cvd-palette')).toBe('okabe-ito');
    expect(liveSvg.querySelectorAll('pattern').length).toBe(3);
    expect(liveSvg.outerHTML).toContain('#0072B2');
    expect(liveSvg.outerHTML).toContain('#D55E00');
    expect(liveSvg.outerHTML).toContain('stroke-dasharray');

    // Step 3 + reveal announce
    doc.getElementById('wp-next-phase').click();
    doc.getElementById('wp-reveal').click();
    expect(sr.textContent).toMatch(/Revealed equation and answer/i);

    // ArrowRight toolbar nav + 'c' toggles CVD off
    const textBtn = doc.getElementById('wp-text-size');
    textBtn.focus();
    textBtn.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(doc.activeElement).toBe(doc.getElementById('wp-board-toggle'));

    doc.body.focus();
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBeNull();

    // Printable worksheet parity
    doc.getElementById('wp-print-sheet').click();
    expect(sr.textContent).toMatch(/Downloaded printable bar-model worksheet/i);
    const entries = wordProblemStudio.PRESETS[0].entries;
    assertGeneratedHtmlA11yAndCsp(wordProblemStudio.buildSchemaWorksheetHtml(entries, { title: 'Mono WP' }), 'word-problem monochrome', { expectCvd: false });
    assertGeneratedHtmlA11yAndCsp(wordProblemStudio.buildSchemaWorksheetHtml(entries, { title: 'CVD WP', cvdPalette: true }), 'word-problem CVD', { expectCvd: true });
  });

  it('6. preserves 3-copy SHA-256 parity across root, public, and build mirrors for all 5 owned Math Teach Studio files', () => {
    const owned = [
      'packets_area_model_teach_studio.js',
      'packets_number_line_teach_studio.js',
      'packets_place_value_teach_studio.js',
      'packets_time_teach_studio.js',
      'packets_word_problem_teach_studio.js',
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
