import { afterEach, describe, expect, it } from 'vitest';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { TextDecoder, TextEncoder } from 'node:util';
import { webcrypto } from 'node:crypto';
import { JSDOM } from 'jsdom';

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
  const downloads = [];
  let printCount = 0;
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
  try {
    Object.defineProperty(win.crypto, 'subtle', { configurable: true, value: webcrypto.subtle });
  } catch (_) {}
  win.fetch = async () => ({ ok: false, status: 404, json: async () => ({}), text: async () => '' });
  win.Blob = class MockBlob {
    constructor(parts, blobOpts) {
      this._parts = parts || [];
      this.type = (blobOpts && blobOpts.type) || '';
      this.body = this._parts.map((p) => (typeof p === 'string' ? p : String(p))).join('');
    }
    get size() { return Buffer.byteLength(this.body, 'utf8'); }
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
  win.print = function () { printCount += 1; };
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
    vm.runInContext(read(s), ctx, { filename: s });
  }
  doc.dispatchEvent(new win.Event('DOMContentLoaded', { bubbles: true }));
  return { dom, win, doc, scrollCalls, downloads, getPrintCount: () => printCount };
}

function assertPrintableHtmlA11yAndCsp(html, label, { expectCvd = false, allowInlineScript = false, sharedSheetCsp = false } = {}) {
  expect(html, `${label} non-empty`).toBeTruthy();
  const cspMatch = html.match(/<meta\s+http-equiv="Content-Security-Policy"\s+content="([^"]+)"/i);
  expect(cspMatch, `${label} CSP meta`).toBeTruthy();
  const csp = cspMatch[1];
  expect(csp, `${label} default-src none`).toContain("default-src 'none'");
  if (!sharedSheetCsp) {
    expect(csp, `${label} connect-src none`).toContain("connect-src 'none'");
  }
  if (!allowInlineScript && !sharedSheetCsp) {
    expect(csp, `${label} script-src none`).toContain("script-src 'none'");
    expect(csp, `${label} form-action none`).toContain("form-action 'none'");
    expect(csp, `${label} base-uri none`).toContain("base-uri 'none'");
    expect(html, `${label} no inline script`).not.toMatch(/<script\b(?![^>]*type="application\/json")/i);
  }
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

describe('Wave 31: Flagship Results, Class, Packs & Present/Export WCAG 2.2 AA, Okabe-Ito CVD & Keyboard Parity', () => {
  it('1. packets-results.js supports Okabe-Ito CVD toggle + mastery/band cues, polite aria-live, reduced-motion, Escape/Arrow/C keydown, host CSP safety, and printable snapshot parity', async () => {
    const { win, doc, scrollCalls, downloads } = bootHubPage('packets-results.html', [
      'packets-page.js',
      'packets_handoff.js',
      'packets_station_bilingual.js',
      'packets_results_reader.js',
      'packets_followup.js',
      'packets_studio_helpers.js',
      'packets_iep_family.js',
      'packets_plaafp.js',
      'packets-results.js',
    ]);

    // Host CSP safety: zero injected inline <style> tags
    expect(doc.querySelectorAll('style').length).toBe(0);

    // CVD toggle is always visible on initial load (not inside #state-results[hidden])
    const initialCvdBtn = doc.querySelector('[data-cvd-toggle="1"]');
    expect(initialCvdBtn).toBeTruthy();
    expect(initialCvdBtn.closest('[hidden]')).toBeNull();

    // Idempotent polite SR announcer (#said preserved + aria-atomic="true")
    const sr = doc.getElementById('said');
    expect(sr).toBeTruthy();
    expect(sr.classList.contains('sr-only')).toBe(true);
    expect(sr.getAttribute('role')).toBe('status');
    expect(sr.getAttribute('aria-live')).toBe('polite');
    expect(sr.getAttribute('aria-atomic')).toBe('true');

    // Load 1-click sample class heatmap so mastery bands, triage tabs, and group tabs populate
    const sampleClassBtn = doc.getElementById('load-sample-class-btn');
    expect(sampleClassBtn).toBeTruthy();
    sampleClassBtn.click();
    await new Promise((r) => setTimeout(r, 60));

    // Non-color cues on mastery pills, triage tabs, and group tabs
    expect(doc.querySelectorAll('#group-heatmap [data-heatmap-band][data-cvd-cue]').length).toBeGreaterThan(0);
    expect(doc.querySelectorAll('#results-triage-tabs [data-triage-tab][data-cvd-cue]').length).toBe(3);
    expect(doc.querySelectorAll('#group-tabs [data-group-tab-btn][data-cvd-cue]').length).toBe(4);

    // Okabe-Ito CVD toggle + 'c' shortcut
    const cvdBtn = doc.querySelector('[data-cvd-toggle="1"]');
    expect(cvdBtn).toBeTruthy();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    cvdBtn.click();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBe('okabe-ito');
    expect(sr.textContent).toMatch(/Okabe-Ito colorblind palette turned on/i);

    // 'c' ignored inside text input
    const searchInp = doc.getElementById('group-search');
    if (searchInp) {
      searchInp.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
      expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
    }

    // Download printable snapshot while CVD is on -> includes Okabe-Ito tokens & reduced-motion
    win._isCanvasEnv = true;
    doc.getElementById('print-group').click();
    expect(downloads.length).toBeGreaterThan(0);
    assertPrintableHtmlA11yAndCsp(downloads[downloads.length - 1].blob.body, 'results snapshot CVD', { expectCvd: true });

    // Toggle CVD off via 'c' shortcut -> printable snapshot defaults monochrome
    doc.body.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBeNull();
    expect(sr.textContent).toMatch(/Okabe-Ito colorblind palette turned off/i);

    doc.getElementById('print-group').click();
    assertPrintableHtmlA11yAndCsp(downloads[downloads.length - 1].blob.body, 'results snapshot monochrome', { expectCvd: false });

    // Roving ArrowRight on triage tabs and group tabs
    const triageTabs = Array.from(doc.querySelectorAll('#results-triage-tabs [data-triage-tab]'));
    triageTabs[0].focus();
    triageTabs[0].dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(doc.activeElement).toBe(triageTabs[1]);

    const groupTabs = Array.from(doc.querySelectorAll('#group-tabs [data-group-tab-btn]'));
    groupTabs[0].focus();
    groupTabs[0].dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(doc.activeElement).toBe(groupTabs[1]);

    // Reduced-motion scrollIntoView check
    expect(scrollCalls.length).toBeGreaterThan(0);
    expect(scrollCalls[scrollCalls.length - 1].opts.behavior).toBe('auto');

    // Escape dismisses #start-over-ask and open <details>
    doc.getElementById('start-over').click();
    expect(doc.getElementById('start-over-ask').hidden).toBe(false);
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(doc.getElementById('start-over-ask').hidden).toBe(true);
    expect(sr.textContent).toMatch(/Cancelled start over/i);

    for (const d of doc.querySelectorAll('#state-results details[open]')) d.open = false;
    const moreExports = doc.getElementById('take-more-exports');
    moreExports.open = true;
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(moreExports.open).toBe(false);
    expect(sr.textContent).toMatch(/Closed expanded panel/i);
  }, 25000);

  it('2. packets-class.js supports Okabe-Ito CVD toggle + roster/step cues, polite aria-live, reduced-motion, Escape/Arrow/C keydown, and host CSP safety', () => {
    const { win, doc, scrollCalls } = bootHubPage('packets-class.html', [
      'packets-page.js',
      'word_sounds_core.js',
      'word_sounds_take_home_loader.js',
      'word_sounds_packet_builder.js',
      'packets_station_bilingual.js',
      'packets_audio_kit.js',
      'packets_vocab_media.js',
      'packets_vocab_bank_en.js',
      'packet_read_along_builder.js',
      'packets_class_recordings.js',
      'packets_class_reading.js',
      'packet_math_practice_builder.js',
      'packets_zip.js',
      'packets_handoff.js',
      'packets_class_levels.js',
      'packets_class.js',
      'packets_class_settings.js',
      'packets_class_draft.js',
      'packets_class_import.js',
      'packets_class_returns.js',
      'packets_class_scan.js',
      'packets_class_returns_ui.js',
      'packets_class_review.js',
      'packets_class_planning.js',
      'packets_class_review_ui.js',
      'packets_class_build.js',
      'packets_class_personal.js',
      'packets_class_materials.js',
      'packets_class_mailbox.js',
      'packets_mailbox_lite_source.js',
      'packets_mailbox_lite_turnin.js',
      'packets_studio_helpers.js',
      'packets_teacher_drafts.js',
      'packets-class.js',
    ]);

    // Host CSP safety: zero injected inline <style> tags
    expect(doc.querySelectorAll('style').length).toBe(0);

    // CVD toggle is always visible on initial load (not inside #state-results[hidden])
    const initialCvdBtn = doc.querySelector('[data-cvd-toggle="1"]');
    expect(initialCvdBtn).toBeTruthy();
    expect(initialCvdBtn.closest('[hidden]')).toBeNull();

    // Polite SR announcer + preserved #notice
    const sr = doc.getElementById('class-sr-status');
    expect(sr).toBeTruthy();
    expect(sr.classList.contains('sr-only')).toBe(true);
    expect(sr.getAttribute('role')).toBe('status');
    expect(sr.getAttribute('aria-live')).toBe('polite');
    expect(sr.getAttribute('aria-atomic')).toBe('true');
    expect(doc.getElementById('notice').getAttribute('aria-live')).toBe('polite');

    // Load sample class
    doc.getElementById('sample').click();
    expect(doc.querySelectorAll('.steps li[data-cvd-cue]').length).toBe(4);
    expect(doc.querySelectorAll('#individuals details[data-cvd-cue]').length).toBeGreaterThan(0);
    expect(doc.getElementById('class-kiosk-bar').getAttribute('data-cvd-cue')).toBe('kiosk-bar');

    // Reduced-motion scrollIntoView check on page transition
    expect(scrollCalls.length).toBeGreaterThan(0);
    expect(scrollCalls[scrollCalls.length - 1].opts.behavior).toBe('auto');

    // Okabe-Ito CVD toggle + 'c' shortcut
    const cvdBtn = doc.querySelector('[data-cvd-toggle="1"]');
    expect(cvdBtn).toBeTruthy();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    cvdBtn.click();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBe('okabe-ito');
    expect(sr.textContent).toMatch(/Okabe-Ito colorblind palette turned on/i);

    // 'c' ignored inside textarea
    const codesTa = doc.getElementById('codes');
    codesTa.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');

    doc.body.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBeNull();
    expect(sr.textContent).toMatch(/Okabe-Ito colorblind palette turned off/i);

    // Roving ArrowRight on kiosk bar links
    const kioskLinks = Array.from(doc.querySelectorAll('#class-kiosk-bar a'));
    expect(kioskLinks.length).toBeGreaterThanOrEqual(2);
    kioskLinks[0].focus();
    kioskLinks[0].dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(doc.activeElement).toBe(kioskLinks[1]);

    // Escape closes open <details> panel
    const defaultsFold = doc.getElementById('defaults');
    defaultsFold.open = true;
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(defaultsFold.open).toBe(false);
    expect(sr.textContent).toMatch(/Closed expanded panel/i);
  }, 25000);

  it('3. packets-packs.js supports Okabe-Ito CVD toggle + category/readiness cues, polite aria-live, reduced-motion, Escape/Arrow/C keydown, host CSP safety, and printable worksheet parity', () => {
    const { win, doc, scrollCalls } = bootHubPage('packets-packs.html', [
      'packets-page.js',
      'packets_studio_helpers.js',
      'packets_station_bilingual.js',
      'packets_handoff.js',
      'packets_zip.js',
      'packets_starter_packs.js',
      'packets-packs.js',
    ]);

    // Host CSP safety: zero injected inline <style> tags
    expect(doc.querySelectorAll('style').length).toBe(0);

    // CVD toggle is always visible on initial load (not inside #state-results[hidden])
    const initialCvdBtn = doc.querySelector('[data-cvd-toggle="1"]');
    expect(initialCvdBtn).toBeTruthy();
    expect(initialCvdBtn.closest('[hidden]')).toBeNull();

    // Polite SR announcer + preserved existing live regions
    const sr = doc.getElementById('packs-sr-status');
    expect(sr).toBeTruthy();
    expect(sr.classList.contains('sr-only')).toBe(true);
    expect(sr.getAttribute('role')).toBe('status');
    expect(sr.getAttribute('aria-live')).toBe('polite');
    expect(sr.getAttribute('aria-atomic')).toBe('true');
    expect(doc.getElementById('packs-count').getAttribute('aria-live')).toBe('polite');

    // Non-color cues on pack cards, subject tags, pathway cards, and feature pills
    expect(doc.querySelectorAll('#packs-grid .pack-card[data-cvd-cue][data-pack-category-cue]').length).toBeGreaterThan(0);
    expect(doc.querySelectorAll('#packs-grid .pack-tag[data-cvd-cue]').length).toBeGreaterThan(0);
    expect(doc.querySelectorAll('#pathway-grid .pathway-card[data-cvd-cue]').length).toBeGreaterThan(0);
    expect(doc.querySelectorAll('#feature-pills .feature-pill[data-cvd-cue]').length).toBeGreaterThan(0);

    // Okabe-Ito CVD toggle + 'c' shortcut
    const cvdBtn = doc.querySelector('[data-cvd-toggle="1"]');
    expect(cvdBtn).toBeTruthy();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    cvdBtn.click();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBe('okabe-ito');
    expect(sr.textContent).toMatch(/Okabe-Ito colorblind palette turned on/i);

    // 'c' ignored inside search input
    const searchInp = doc.getElementById('f-search');
    searchInp.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');

    doc.body.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBeNull();
    expect(sr.textContent).toMatch(/Okabe-Ito colorblind palette turned off/i);

    // Roving ArrowRight on feature pills
    const pills = Array.from(doc.querySelectorAll('#feature-pills .feature-pill'));
    expect(pills.length).toBeGreaterThanOrEqual(2);
    pills[0].focus();
    pills[0].dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(doc.activeElement).toBe(pills[1]);

    // Filter change announces politely
    const subjSel = doc.getElementById('f-subject');
    if (subjSel.options.length > 1) {
      subjSel.value = subjSel.options[1].value;
      subjSel.dispatchEvent(new win.Event('change', { bubbles: true }));
      expect(sr.textContent).toMatch(/Filtered by subject/i);
    }

    // Escape closes open <details> panel
    const udlFold = doc.getElementById('packs-udl-fold');
    udlFold.open = true;
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(udlFold.open).toBe(false);
    expect(sr.textContent).toMatch(/Closed expanded panel/i);

    // Reduced-motion helper & printable worksheet HTML parity
    expect(win.AlloPacketPacks.prefersReducedMotion()).toBe(true);
    expect(Array.isArray(scrollCalls)).toBe(true);

    const directPack = win.AlloPacketStarterPacks.PACKS.find((p) => p.directDownload && p.buildKind !== 'vocab');
    expect(directPack).toBeTruthy();
    const monoHtml = win.AlloPacketPacks.buildPackWorksheetHtml(directPack, { cvdPalette: false });
    const cvdHtml = win.AlloPacketPacks.buildPackWorksheetHtml(directPack, { cvdPalette: true });
    assertPrintableHtmlA11yAndCsp(monoHtml, 'packs worksheet monochrome', { expectCvd: false });
    assertPrintableHtmlA11yAndCsp(cvdHtml, 'packs worksheet CVD', { expectCvd: true });
  }, 25000);

  it('4. packets-present-export.js supports Okabe-Ito CVD toggle + slide/export cues, polite aria-live, reduced-motion, Escape/Arrow/C keydown, host CSP safety, strict byte budget, and printable/slide HTML parity', async () => {
    const jsBytes = Buffer.byteLength(read('packets-present-export.js'), 'utf8');
    expect(jsBytes).toBeLessThan(138500);

    const { win, doc } = bootHubPage('packets-present-export.html', [
      'packets-page.js',
      'packets_teacher_drafts.js',
      'packets_my_words.js',
      'packets_vocab_bank_en.js',
      'word_sounds_phonemes_en.js',
      'word_sounds_core.js',
      'word_sounds_symbols_en.js',
      'packets_vocab_media.js',
      'word_picture_matcher.js',
      'word_practice_annotation_assets.js',
      'word_practice_core.js',
      'word_practice_media.js',
      'word_practice_ui.js',
      'packets_word_starters.js',
      'packets_studio_helpers.js',
      'packets-present-export.js',
    ]);
    await new Promise((r) => setTimeout(r, 30));

    // Host CSP safety: zero injected inline <style> tags
    expect(doc.querySelectorAll('style').length).toBe(0);

    // CVD toggle is always visible on initial load (not inside #state-results[hidden])
    const initialCvdBtn = doc.querySelector('[data-cvd-toggle="1"]');
    expect(initialCvdBtn).toBeTruthy();
    expect(initialCvdBtn.closest('[hidden]')).toBeNull();

    // Polite SR announcer + preserved #pe-status
    const sr = doc.getElementById('pe-sr-status');
    expect(sr).toBeTruthy();
    expect(sr.classList.contains('sr-only')).toBe(true);
    expect(sr.getAttribute('role')).toBe('status');
    expect(sr.getAttribute('aria-live')).toBe('polite');
    expect(sr.getAttribute('aria-atomic')).toBe('true');
    expect(doc.getElementById('pe-status').getAttribute('aria-live')).toBe('polite');

    // Non-color cues on toolbar buttons and presenter shell
    expect(doc.querySelectorAll('.pe-bar > button[data-cvd-cue]').length).toBeGreaterThanOrEqual(4);
    expect(doc.getElementById('present-export-host').getAttribute('data-cvd-cue')).toBe('present-host');

    // Okabe-Ito CVD toggle + 'c' shortcut
    const cvdBtn = doc.querySelector('[data-cvd-toggle="1"]');
    expect(cvdBtn).toBeTruthy();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    cvdBtn.click();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBe('okabe-ito');
    expect(sr.textContent).toMatch(/Okabe-Ito colorblind palette turned on/i);

    // 'c' ignored inside textarea
    const hostArea = doc.querySelector('#present-export-host textarea');
    if (hostArea) {
      hostArea.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
      expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
    }

    doc.body.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBeNull();
    expect(sr.textContent).toMatch(/Okabe-Ito colorblind palette turned off/i);

    // Roving ArrowRight on .pe-bar action buttons
    const barBtns = Array.from(doc.querySelectorAll('.pe-bar > button'));
    expect(barBtns.length).toBeGreaterThanOrEqual(4);
    barBtns[0].focus();
    barBtns[0].dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(doc.activeElement).toBe(barBtns[1]);

    // Escape closes #pe-more
    const peMore = doc.getElementById('pe-more');
    peMore.open = true;
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(peMore.open).toBe(false);
    expect(sr.textContent).toMatch(/Closed panel/i);

    // Reduced-motion helper + Presentation & Sheet HTML parity
    expect(win.AlloPacketsPresentExport.prefersReducedMotion()).toBe(true);
    const samplePack = {
      title: 'Solar System',
      language: 'en',
      words: [{ word: 'orbit', definition: 'Path of a planet around a star.' }],
      options: { mode: 'vocabulary', repetitions: 1, shuffle: false, includeAudio: false, includePictures: false },
    };
    const monoPres = win.AlloPacketsPresentExport.buildPresentationHtml(samplePack, { cvdPalette: false });
    const cvdPres = win.AlloPacketsPresentExport.buildPresentationHtml(samplePack, { cvdPalette: true });
    assertPrintableHtmlA11yAndCsp(monoPres, 'presentation monochrome', { expectCvd: false, allowInlineScript: true });
    assertPrintableHtmlA11yAndCsp(cvdPres, 'presentation CVD', { expectCvd: true, allowInlineScript: true });

    const monoCards = win.AlloPacketsPresentExport.buildFlashcardsHtml(samplePack, { cvdPalette: false });
    const cvdCards = win.AlloPacketsPresentExport.buildFlashcardsHtml(samplePack, { cvdPalette: true });
    assertPrintableHtmlA11yAndCsp(monoCards, 'flashcards monochrome', { expectCvd: false, sharedSheetCsp: true });
    assertPrintableHtmlA11yAndCsp(cvdCards, 'flashcards CVD', { expectCvd: true, sharedSheetCsp: true });
  }, 25000);

  it('5. preserves exact 3-copy SHA-256 mirror parity for all 4 Wave 31 deliverables', () => {
    const hasBuildMirror = fs.existsSync(BUILD_ROOT);
    for (const file of ['packets-results.js', 'packets-class.js', 'packets-packs.js', 'packets-present-export.js']) {
      const rootHash = sha256(path.join(ROOT, file));
      expect(sha256(path.join(PUBLIC_ROOT, file)), `${file} public mirror`).toBe(rootHash);
      if (hasBuildMirror) expect(sha256(path.join(BUILD_ROOT, file)), `${file} build mirror`).toBe(rootHash);
    }
  });
});
