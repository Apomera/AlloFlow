import { afterEach, describe, expect, it } from 'vitest';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { TextDecoder, TextEncoder } from 'node:util';
import { JSDOM } from 'jsdom';
import { openMaker } from './helpers/packets_maker_page.js';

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
  win.URL.createObjectURL = () => 'blob:https://packets.local/w29-preview';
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
  if (typeof opts.beforeScripts === 'function') {
    opts.beforeScripts(win, doc);
  }

  const ctx = dom.getInternalVMContext();
  for (const s of scripts) {
    vm.runInContext(read(s), ctx, { filename: s });
  }
  doc.dispatchEvent(new win.Event('DOMContentLoaded', { bubbles: true }));
  return { dom, win, doc, scrollCalls };
}

function assertPrintableHtmlA11yAndCsp(html, label, { expectCvd = false } = {}) {
  expect(html, `${label} non-empty`).toBeTruthy();
  const cspMatch = html.match(/<meta\s+http-equiv="Content-Security-Policy"\s+content="([^"]+)"/i);
  expect(cspMatch, `${label} CSP meta`).toBeTruthy();
  const csp = cspMatch[1];
  expect(csp, `${label} default-src none`).toContain("default-src 'none'");
  expect(csp, `${label} script-src none`).toContain("script-src 'none'");
  expect(csp, `${label} connect-src none`).toContain("connect-src 'none'");
  expect(csp, `${label} form-action none`).toContain("form-action 'none'");
  expect(csp, `${label} base-uri none`).toContain("base-uri 'none'");
  expect(html, `${label} no inline script`).not.toMatch(/<script\b(?![^>]*type="application\/json")/i);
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

describe('Wave 29: Core Packet Creation, Print, QR, Verify & Preview Hubs WCAG 2.2 AA, Okabe-Ito CVD & Keyboard Parity', () => {
  it('1. packets-make.js supports Okabe-Ito CVD toggle + step/mode cues, polite aria-live, reduced-motion, Escape/Arrow/C keydown, and host CSP safety', async () => {
    const page = await openMaker();
    openWindows.push(page.w);
    const { w: win, d: doc } = page;
    const scrollCalls = [];
    win.matchMedia = (query) => ({
      matches: /prefers-reduced-motion\s*:\s*reduce/i.test(query),
      media: query,
      addEventListener() {},
      removeEventListener() {},
    });
    win.HTMLElement.prototype.scrollIntoView = function (arg) {
      scrollCalls.push({ id: this.id, tag: this.tagName, opts: arg });
    };

    // Host CSP safety: never inject inline <style> tags into host page
    expect(doc.querySelectorAll('style').length).toBe(0);

    // Polite screen-reader announcer + existing #making-said preserved
    const sr = doc.getElementById('make-sr-status');
    expect(sr).toBeTruthy();
    expect(sr.classList.contains('sr-only')).toBe(true);
    expect(sr.getAttribute('role')).toBe('status');
    expect(sr.getAttribute('aria-live')).toBe('polite');
    expect(sr.getAttribute('aria-atomic')).toBe('true');

    const makingSaid = doc.getElementById('making-said');
    expect(makingSaid).toBeTruthy();
    expect(makingSaid.getAttribute('aria-live')).toBe('polite');
    expect(makingSaid.getAttribute('aria-atomic')).toBe('true');

    // Non-color cues on step tabs, help mode box, and classroom recipes
    expect(doc.querySelectorAll('.step-tab[data-cvd-cue]').length).toBe(3);
    expect(doc.getElementById('help-mode-box').getAttribute('data-cvd-cue')).toBeTruthy();
    expect(doc.querySelectorAll('[data-class-recipe][data-cvd-cue]').length).toBeGreaterThan(0);

    // Okabe-Ito CVD toggle + 'c' shortcut
    const cvdBtn = doc.querySelector('[data-cvd-toggle="1"]');
    expect(cvdBtn).toBeTruthy();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    cvdBtn.click();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBe('okabe-ito');
    expect(sr.textContent).toMatch(/Okabe-Ito colorblind palette turned on/i);

    // 'c' ignored inside text input
    const titleInp = doc.getElementById('f-title');
    titleInp.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');

    doc.body.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBeNull();
    expect(sr.textContent).toMatch(/Okabe-Ito colorblind palette turned off/i);

    // Roving ArrowRight on .step-tab bar (does not trap Tab)
    const tabs = doc.querySelectorAll('.step-tab');
    tabs[0].focus();
    tabs[0].dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(doc.activeElement).toBe(tabs[1]);

    // Step navigation respects prefers-reduced-motion: reduce and announces step
    doc.getElementById('next-1').click();
    expect(scrollCalls.length).toBeGreaterThan(0);
    expect(scrollCalls[scrollCalls.length - 1].opts.behavior).toBe('auto');
    expect(sr.textContent).toMatch(/Step 2 of 3/i);

    // Escape dismisses #reopen-note
    const reopenNote = doc.getElementById('reopen-note');
    reopenNote.hidden = false;
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(reopenNote.hidden).toBe(true);
    expect(sr.textContent).toMatch(/Closed file notice/i);
  }, 25000);

  it('2. packets-print-cards.js supports Okabe-Ito CVD toggle + card cues, polite aria-live, reduced-motion, Escape/Arrow/C keydown, host CSP safety, and printable HTML parity', async () => {
    const cardsMod = require(path.join(ROOT, 'packets-print-cards.js'));
    const dom = new JSDOM('<!doctype html><html lang="en"><body><main><button type="button" id="print-cards" hidden>Print word cards</button></main></body></html>', {
      url: 'https://packets.local/packets-make.html',
      pretendToBeVisual: true,
    });
    const win = dom.window;
    const doc = win.document;
    openWindows.push(win);
    let printed = 0;
    win.print = () => { printed += 1; };
    win.scrollTo = () => {};
    win.matchMedia = (query) => ({
      matches: /prefers-reduced-motion\s*:\s*reduce/i.test(query),
      media: query,
      addEventListener() {},
      removeEventListener() {},
    });

    const api = cardsMod.create(doc, win);
    const trigger = doc.getElementById('print-cards');
    api.wire(trigger, () => ({ words: ['cat', 'ship', 'sun'], title: 'Short Vowels', pictures: false }));
    trigger.focus();
    trigger.click();
    await new Promise((r) => setTimeout(r, 20));

    // Host CSP safety: 0 inline <style> tags
    expect(doc.querySelectorAll('style').length).toBe(0);

    // Polite screen-reader announcer + .pc-said preserved
    const sr = doc.getElementById('pc-sr-status');
    expect(sr).toBeTruthy();
    expect(sr.classList.contains('sr-only')).toBe(true);
    expect(sr.getAttribute('role')).toBe('status');
    expect(sr.getAttribute('aria-live')).toBe('polite');
    expect(sr.getAttribute('aria-atomic')).toBe('true');

    const pcSaid = doc.querySelector('.pc-said');
    expect(pcSaid.getAttribute('aria-live')).toBe('polite');
    expect(pcSaid.getAttribute('aria-atomic')).toBe('true');

    // Non-color cues on rendered cards and sheets
    expect(doc.querySelectorAll('.pc-card[data-cvd-cue][data-pc-card-cue]').length).toBe(3);
    expect(doc.querySelectorAll('.pc-sheet[data-cvd-cue]').length).toBeGreaterThanOrEqual(2);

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
    expect(sr.textContent).toMatch(/Okabe-Ito colorblind palette turned off/i);

    // Roving ArrowRight on .pc-actions
    const actionBtns = doc.querySelectorAll('.pc-actions button');
    expect(actionBtns.length).toBeGreaterThanOrEqual(2);
    actionBtns[0].focus();
    actionBtns[0].dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(doc.activeElement).toBe(actionBtns[1]);

    // Print announces politely
    actionBtns[0].click();
    expect(printed).toBe(1);
    expect(sr.textContent).toMatch(/Printing 3 words/i);

    // Escape closes print view + hides CVD toolbar + announces
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(api.view().hidden).toBe(true);
    expect(doc.getElementById('pc-cvd-bar').hidden).toBe(true);
    expect(sr.textContent).toMatch(/Closed print view/i);

    // Standalone printable HTML parity (monochrome default vs Okabe-Ito CVD)
    const wsState = { title: 'Short Vowels', words: ['cat', 'sun'], blocks: [{ activity: 'blending', items: [{ word: 'cat', sounds: ['k', 'a', 't'] }] }] };
    assertPrintableHtmlA11yAndCsp(cardsMod.buildWordSoundsWorksheetHtml(wsState, { cvdPalette: false }), 'ws monochrome', { expectCvd: false });
    assertPrintableHtmlA11yAndCsp(cardsMod.buildWordSoundsWorksheetHtml(wsState, { cvdPalette: true }), 'ws CVD', { expectCvd: true });

    const vocabState = { title: 'Core Words', entries: [{ word: 'absorb', meaning: 'take in or soak up', sentence: 'Sponges absorb water.' }] };
    assertPrintableHtmlA11yAndCsp(cardsMod.buildVocabDuplexFlashcardsHtml(vocabState, { cvdPalette: false }), 'flashcards monochrome', { expectCvd: false });
    assertPrintableHtmlA11yAndCsp(cardsMod.buildVocabDuplexFlashcardsHtml(vocabState, { cvdPalette: true }), 'flashcards CVD', { expectCvd: true });

    const diState = { title: 'Short Vowels', words: ['cat', 'sun'], activities: ['blending'] };
    assertPrintableHtmlA11yAndCsp(cardsMod.buildDirectInstructionScriptHtml(diState, { cvdPalette: false }), 'di monochrome', { expectCvd: false });
    assertPrintableHtmlA11yAndCsp(cardsMod.buildDirectInstructionScriptHtml(diState, { cvdPalette: true }), 'di CVD', { expectCvd: true });
  });

  it('3. packets-qr.js supports Okabe-Ito CVD toggle + batch/row cues, polite aria-live, reduced-motion, Escape/Arrow/C keydown, and host CSP safety', async () => {
    const { win, doc } = bootHubPage('packets-qr.html', [
      'packets-page.js',
      'packets_studio_helpers.js',
      'packets_qr_crypto.js',
      'word_sounds_take_home_loader.js',
      'packets_zip.js',
      'packets_handoff.js',
      'packets-qr.js',
    ]);

    expect(doc.querySelectorAll('style').length).toBe(0);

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
    cvdBtn.click();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBe('okabe-ito');
    expect(sr.textContent).toMatch(/Okabe-Ito colorblind palette turned on/i);

    // 'c' ignored inside password input and textarea
    const pwInp = doc.getElementById('unlock-password');
    pwInp.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');

    const codeArea = doc.getElementById('code-input');
    codeArea.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');

    doc.body.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBeNull();
    expect(sr.textContent).toMatch(/Okabe-Ito colorblind palette turned off/i);

    // Open sample sealed QR panel -> unlock 3 sample QRs -> non-color cues + roving arrows + Escape
    doc.getElementById('demo-start').click();
    const demoPanel = doc.getElementById('demo-panel');
    expect(demoPanel.hidden).toBe(false);

    const demoBtns = doc.querySelectorAll('.qr-demo-controls .qr-actions button');
    expect(demoBtns.length).toBeGreaterThanOrEqual(2);
    demoBtns[0].focus();
    demoBtns[0].dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(doc.activeElement).toBe(demoBtns[1]);

    doc.getElementById('demo-unlock').click();
    await new Promise((r) => setTimeout(r, 30));
    expect(doc.querySelectorAll('#collected-body tr[data-cvd-cue][data-qr-row-cue]').length).toBe(3);
    expect(doc.getElementById('collect-status').getAttribute('data-cvd-cue')).toBe('ok');

    // Escape closes sample panel cleanly
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(demoPanel.hidden).toBe(true);
    expect(sr.textContent).toMatch(/Closed sample sealed QR panel/i);
  });

  it('4. packets-verify.js supports Okabe-Ito CVD toggle + verified/tampered/unknown status cues, polite aria-live, reduced-motion, Escape/Arrow/C keydown, zero storage, and host CSP safety', async () => {
    const { win, doc, scrollCalls } = bootHubPage('packets-verify.html', [
      'packets-page.js',
      'packets_studio_helpers.js',
      'packets_verify_core.js',
      'packets_samples/sample_practice.js',
      'packets_samples/sample_check.js',
      'packets_samples/sample_changed.js',
      'packets-verify.js',
    ]);

    expect(doc.querySelectorAll('style').length).toBe(0);

    const sr = doc.getElementById('said');
    expect(sr).toBeTruthy();
    expect(sr.classList.contains('sr-only')).toBe(true);
    expect(sr.getAttribute('role')).toBe('status');
    expect(sr.getAttribute('aria-live')).toBe('polite');
    expect(sr.getAttribute('aria-atomic')).toBe('true');

    // Okabe-Ito CVD toggle + 'c' shortcut (zero localStorage / sessionStorage writes)
    const cvdBtn = doc.querySelector('[data-cvd-toggle="1"]');
    expect(cvdBtn).toBeTruthy();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    cvdBtn.click();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBe('okabe-ito');
    expect(sr.textContent).toMatch(/Okabe-Ito colorblind palette turned on/i);
    expect(win.localStorage.length).toBe(0);
    expect(win.sessionStorage.length).toBe(0);

    doc.body.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBeNull();

    // Roving ArrowRight on #samples buttons
    const sampleBtns = doc.querySelectorAll('#samples button[data-sample]');
    expect(sampleBtns.length).toBe(3);
    sampleBtns[0].focus();
    sampleBtns[0].dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(doc.activeElement).toBe(sampleBtns[1]);

    // Click practice (verified) and changed (tampered) samples -> non-color cues + reduced-motion scrollIntoView
    doc.querySelector('[data-sample="practice"]').click();
    expect(scrollCalls.length).toBeGreaterThan(0);
    expect(scrollCalls[scrollCalls.length - 1].opts.behavior).toBe('auto');

    doc.querySelector('[data-sample="changed"]').click();
    const reports = doc.querySelectorAll('#report-list .report');
    expect(reports.length).toBe(2);
    expect(reports[0].getAttribute('data-cvd-cue')).toBe('verified');
    expect(reports[0].querySelector('[data-verify-badge="1"]').getAttribute('data-cvd-cue')).toBe('verified');
    expect(reports[1].getAttribute('data-cvd-cue')).toBe('tampered');
    expect(reports[1].querySelector('[data-verify-badge="1"]').getAttribute('data-cvd-cue')).toBe('tampered');

    // Drop an unknown non-packet file -> data-cvd-cue="unknown"
    const dropEv = new win.Event('drop', { bubbles: true, cancelable: true });
    dropEv.dataTransfer = { types: ['Files'], files: [new win.File(['<html><body>hello</body></html>'], 'other.html', { type: 'text/html' })] };
    doc.getElementById('main').dispatchEvent(dropEv);
    await new Promise((r) => setTimeout(r, 40));
    const allReports = doc.querySelectorAll('#report-list .report');
    expect(allReports.length).toBe(3);
    expect(allReports[2].getAttribute('data-cvd-cue')).toBe('unknown');

    // Escape closes details.proof and visible copy-box
    const proof = doc.querySelector('details.proof');
    proof.open = true;
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(proof.open).toBe(false);
    expect(sr.textContent).toMatch(/Closed page details/i);

    const copyBox = allReports[0].querySelector('.copy-box');
    copyBox.hidden = false;
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(copyBox.hidden).toBe(true);
    expect(sr.textContent).toMatch(/Dismissed copy box/i);
  });

  it('5. packets-try.js supports Okabe-Ito CVD toggle + preview state cues, polite aria-live, reduced-motion, Escape/Arrow/C keydown, host CSP safety, and sanitized print HTML parity', async () => {
    const sampleHtml = '<!doctype html><html lang="en"><head><meta charset="utf-8"><script type="application/json" id="packet-manifest">{"kind":"alloflow-packet-manifest","title":"Demo"}</script></head><body><main><h1>Demo</h1></main></body></html>';
    const previewBlobUrl = 'blob:https://packets.local/w29-demo-packet';
    const { win, doc } = bootHubPage('packets-try.html', ['packets-try.js'], {
      url: `https://packets.local/packets-try.html#${previewBlobUrl}`,
      beforeScripts(w) {
        w.fetch = async () => ({
          ok: true,
          status: 200,
          headers: { get: () => String(sampleHtml.length) },
          text: async () => sampleHtml,
        });
      },
    });
    await new Promise((r) => setTimeout(r, 30));

    expect(doc.querySelectorAll('style').length).toBe(0);

    const sr = doc.getElementById('packets-sr-status');
    expect(sr).toBeTruthy();
    expect(sr.classList.contains('sr-only')).toBe(true);
    expect(sr.getAttribute('role')).toBe('status');
    expect(sr.getAttribute('aria-live')).toBe('polite');
    expect(sr.getAttribute('aria-atomic')).toBe('true');

    // Preview loaded cue
    expect(doc.getElementById('try-top').getAttribute('data-cvd-cue')).toBe('ready');
    const iframe = doc.querySelector('iframe.try-frame');
    expect(iframe).toBeTruthy();
    expect(iframe.getAttribute('data-cvd-cue')).toBe('ready');

    // Okabe-Ito CVD toggle + 'c' shortcut
    const cvdBtn = doc.querySelector('[data-cvd-toggle="1"]');
    expect(cvdBtn).toBeTruthy();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    cvdBtn.click();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBe('okabe-ito');
    expect(sr.textContent).toMatch(/Okabe-Ito colorblind palette turned on/i);

    // 'c' ignored inside an input
    const tempInp = doc.createElement('input');
    doc.body.appendChild(tempInp);
    tempInp.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');

    doc.body.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBeNull();
    expect(sr.textContent).toMatch(/Okabe-Ito colorblind palette turned off/i);

    // Roving ArrowRight on .try-head buttons
    const headBtns = Array.from(doc.querySelectorAll('.try-head button')).filter((b) => !b.hidden);
    expect(headBtns.length).toBeGreaterThanOrEqual(2);
    headBtns[0].focus();
    headBtns[0].dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(doc.activeElement).toBe(headBtns[1]);

    // Present mode: reduced motion skips .try-frame-enter, cue updates to 'presenting', Escape exits
    const presentBtn = doc.getElementById('try-present');
    presentBtn.click();
    expect(doc.getElementById('try-top').getAttribute('data-cvd-cue')).toBe('presenting');
    expect(iframe.classList.contains('try-frame-enter')).toBe(false);
    expect(sr.textContent).toMatch(/Presentation mode turned on/i);

    win.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(doc.getElementById('try-top').getAttribute('data-cvd-cue')).toBe('ready');
    expect(sr.textContent).toMatch(/Presentation mode turned off/i);

    // Sanitized print HTML parity (monochrome default vs Okabe-Ito CVD)
    const rawPrint = '<!doctype html><html><head><title>Print</title></head><body><h1>Sheet</h1><script>alert(1)</script></body></html>';
    assertPrintableHtmlA11yAndCsp(win.AlloPacketTry.sanitizePrintHtml(rawPrint, { cvdPalette: false }), 'try print monochrome', { expectCvd: false });
    assertPrintableHtmlA11yAndCsp(win.AlloPacketTry.sanitizePrintHtml(rawPrint, { cvdPalette: true }), 'try print CVD', { expectCvd: true });
  });

  it('6. all 5 Wave 29 core packet files maintain exact 3-copy SHA-256 mirror parity across root, public, and build', () => {
    const files = [
      'packets-make.js',
      'packets-print-cards.js',
      'packets-qr.js',
      'packets-verify.js',
      'packets-try.js',
    ];
    const hasBuildMirror = fs.existsSync(BUILD_ROOT);
    for (const file of files) {
      const rootHash = sha256(path.join(ROOT, file));
      expect(sha256(path.join(PUBLIC_ROOT, file)), `${file} public parity`).toBe(rootHash);
      if (hasBuildMirror) expect(sha256(path.join(BUILD_ROOT, file)), `${file} build parity`).toBe(rootHash);
    }
  });
});
