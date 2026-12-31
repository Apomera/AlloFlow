import { afterEach, describe, expect, it } from 'vitest';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { TextDecoder, TextEncoder } from 'node:util';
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
  win.URL.createObjectURL = () => 'blob:w28-educator';
  win.URL.revokeObjectURL = () => {};
  win.HTMLAnchorElement.prototype.click = function () {};
  win.scrollTo = function () {};
  win.print = function () {};
  win.Audio = function () {
    return {
      pause() {},
      play() { return Promise.resolve(); },
      duration: 1,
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

describe('Wave 28: Educator, Assessment & District Packets Hubs WCAG 2.2 AA, Okabe-Ito CVD & Keyboard Parity', () => {
  it('1. packets-cat.js supports Okabe-Ito CVD toggle + tier cues, polite aria-live, reduced-motion, Escape/Arrow/C keydown, and host CSP safety', async () => {
    const pool01 = JSON.parse(read('packets_cat_pools/pool-01.json'));
    const poolIndex = JSON.parse(read('packets_cat_pools/index.json'));
    const { win, doc, scrollCalls } = bootHubPage('packets-cat.html', [
      'packets-page.js',
      'packets_verify_core.js',
      'packets_handoff.js',
      'packets_reopen.js',
      'packets_zip.js',
      'word_sounds_take_home_loader.js',
      'packets_station_bilingual.js',
      'packets_check_directions.js',
      'packet_cat_builder.js',
      'packets_studio_helpers.js',
      'packets_teacher_drafts.js',
      'packets-cat.js',
    ], {
      beforeScripts(w) {
        w.fetch = async (url) => {
          const s = String(url);
          if (s.includes('index.json')) return { ok: true, status: 200, json: async () => poolIndex };
          return { ok: true, status: 200, json: async () => pool01 };
        };
      },
    });
    await new Promise((r) => setTimeout(r, 20));

    // Host CSP safety: never inject inline <style> tags into host page
    expect(doc.querySelectorAll('style').length).toBe(0);

    // Polite screen-reader announcer
    const sr = doc.getElementById('cat-sr-status');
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

    // 'c' ignored inside select/input
    const poolSel = doc.getElementById('cat-pool');
    poolSel.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');

    doc.body.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBeNull();
    expect(sr.textContent).toMatch(/Okabe-Ito colorblind palette turned off/i);

    // Start check in adult mode -> reduced-motion scrollIntoView + roving arrows + Escape
    doc.getElementById('cat-adj').value = 'Alpine';
    doc.getElementById('cat-animal').value = 'Fox';
    const adultRadio = doc.querySelector('input[name="cat-mode"][value="adult"]');
    adultRadio.checked = true;
    doc.getElementById('cat-begin').click();
    expect(doc.getElementById('cat-run').hidden).toBe(false);
    expect(scrollCalls.length).toBeGreaterThan(0);
    expect(scrollCalls[scrollCalls.length - 1].opts.behavior).toBe('auto');

    // Roving ArrowRight on .sc-prompt-tools
    const playBtn = doc.getElementById('cat-play');
    playBtn.focus();
    playBtn.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(doc.activeElement).toBe(doc.getElementById('cat-slow'));

    // Escape dismisses #cat-run-note
    const runNote = doc.getElementById('cat-run-note');
    runNote.hidden = false;
    runNote.textContent = 'Test CAT notice';
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(runNote.hidden).toBe(true);
    expect(sr.textContent).toMatch(/Dismissed notice/i);

    // Score 1 item and finish early -> non-color tier cues + polite summary + CSV save announcement
    doc.getElementById('cat-btn-quick').click();
    doc.getElementById('cat-stop').click();
    expect(doc.getElementById('cat-done').hidden).toBe(false);
    expect(doc.querySelectorAll('[data-cat-tier-cue]').length).toBeGreaterThan(0);
    expect(doc.querySelectorAll('#cat-tiers-summary [data-cvd-cue]').length).toBeGreaterThan(0);
    expect(doc.querySelectorAll('#cat-tiers-summary .sc-cue').length).toBeGreaterThan(0);
    expect(sr.textContent).toMatch(/Word Reading Check summary ready/i);

    doc.getElementById('cat-save-csv').click();
    expect(sr.textContent).toMatch(/Saved/i);
  });

  it('2. packets-literacy-cbm.js supports Okabe-Ito CVD toggle + benchmark cues, polite aria-live, reduced-motion, Escape/Arrow/C keydown, host CSP safety, and printable examiner HTML parity', () => {
    const { win, doc, scrollCalls } = bootHubPage('packets-literacy-cbm.html', [
      'packets-page.js',
      'psychometric_literacy_probes.js',
      'psychometric_probes.js',
      'word_sounds_take_home_loader.js',
      'packet_check_builder.js',
      'packets_zip.js',
      'packets_docx.js',
      'packets_handoff.js',
      'packets_studio_helpers.js',
      'packets_teacher_drafts.js',
      'packets-literacy-cbm.js',
    ]);

    expect(doc.querySelectorAll('style').length).toBe(0);
    expect(doc.getElementById('cbm-reset-status')).toBeTruthy();
    expect(doc.getElementById('lit-cbm-timer-status')).toBeTruthy();

    const sr = doc.getElementById('lit-cbm-sr-status');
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

    const learnerInp = doc.getElementById('f-lit-learner');
    learnerInp.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');

    doc.body.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBeNull();

    // Non-color cues on pacing meter, timer, mode bar, and tapped stimulus item
    expect(doc.getElementById('lit-cbm-timer-display').getAttribute('data-cvd-cue')).toBeTruthy();
    expect(doc.getElementById('lit-cbm-pacing').getAttribute('data-cbm-band-cue')).toBeTruthy();
    const modeBtns = doc.querySelectorAll('#lit-cbm-mode-bar button[data-cvd-cue]');
    expect(modeBtns.length).toBeGreaterThan(1);

    // Roving ArrowRight on #lit-cbm-mode-bar
    modeBtns[0].focus();
    modeBtns[0].dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(doc.activeElement).toBe(modeBtns[1]);

    // Escape exits Set Last Item mode and dismisses timer alert
    doc.querySelector('#lit-cbm-mode-bar button[data-lit-mode="last"]').click();
    expect(doc.querySelector('#lit-cbm-mode-bar button[data-lit-mode="last"]').getAttribute('aria-pressed')).toBe('true');
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(doc.querySelector('#lit-cbm-mode-bar button[data-lit-mode="last"]').getAttribute('aria-pressed')).toBe('false');
    expect(sr.textContent).toMatch(/Exited Set Last Item mode/i);

    const timerAlert = doc.getElementById('lit-cbm-timer-alert');
    timerAlert.hidden = false;
    timerAlert.textContent = 'Time is up';
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(timerAlert.hidden).toBe(true);
    expect(sr.textContent).toMatch(/Dismissed timer alert/i);

    // Next Student respects prefers-reduced-motion: reduce
    doc.getElementById('cbm-next-student-btn').click();
    expect(scrollCalls.length).toBeGreaterThan(0);
    expect(scrollCalls[scrollCalls.length - 1].opts.behavior).toBe('auto');
    expect(sr.textContent).toMatch(/Screen cleared/i);

    // Printable examiner HTML parity (monochrome default vs Okabe-Ito CVD)
    assertPrintableHtmlA11yAndCsp(win.AlloLitCbmPrint.buildExaminerHtml({ cvdPalette: false }), 'cbm monochrome', { expectCvd: false });
    assertPrintableHtmlA11yAndCsp(win.AlloLitCbmPrint.buildExaminerHtml({ cvdPalette: true }), 'cbm CVD', { expectCvd: true });
  });

  it('3. packets-district-console.js supports Okabe-Ito CVD toggle + non-color status tiers & SVG cues, polite aria-live, reduced-motion, Escape/Arrow/C keydown, host CSP safety, and caregiver HTML parity', () => {
    const { win, doc, scrollCalls } = bootHubPage('packets-district-console.html', [
      'packets-page.js',
      'packets_handoff.js',
      'packets_runtime/packets_results_reader.js',
      'packets_qr_crypto.js',
      'packets_district_sync.js',
      'packets_iep_family.js',
      'packets_plaafp.js',
      'packets_pilot.js',
      'packets_zip.js',
      'packets_runtime/packets_class_reports.js',
      'packets-district-console.js',
    ]);

    expect(doc.querySelectorAll('style').length).toBe(0);

    const sr = doc.getElementById('dc-sr-status');
    expect(sr).toBeTruthy();
    expect(sr.classList.contains('sr-only')).toBe(true);
    expect(sr.getAttribute('role')).toBe('status');
    expect(sr.getAttribute('aria-live')).toBe('polite');
    expect(sr.getAttribute('aria-atomic')).toBe('true');

    // Load Sample School Demo
    doc.getElementById('dc-load-demo').click();
    expect(doc.getElementById('dc-dashboard').hidden).toBe(false);

    // Non-color status tier badges & DI group cues
    const statusBadges = doc.querySelectorAll('#dc-student-tbody [data-dc-status-cue]');
    expect(statusBadges.length).toBeGreaterThan(0);
    expect(doc.querySelectorAll('#dc-student-tbody .dc-cue').length).toBeGreaterThan(0);
    expect(doc.querySelectorAll('#dc-growth-summary [data-dc-tier-cue]').length).toBe(4);

    // Okabe-Ito CVD toggle recolors SVG milestone bars with Okabe-Ito hexes + stroke cues
    const cvdBtn = doc.querySelector('[data-cvd-toggle="1"]');
    expect(cvdBtn).toBeTruthy();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    cvdBtn.click();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBe('okabe-ito');
    expect(sr.textContent).toMatch(/Okabe-Ito colorblind palette turned on/i);

    const chartSvg = doc.querySelector('#dc-step-chart svg');
    expect(chartSvg).toBeTruthy();
    expect(chartSvg.getAttribute('data-cvd-palette')).toBe('okabe-ito');
    expect(chartSvg.innerHTML).toContain('#0072B2');

    // 'c' ignored inside search input, works outside inputs
    const searchInp = doc.getElementById('dc-roster-search');
    searchInp.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');

    doc.body.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBeNull();

    // Roving ArrowRight on #dc-exec-tabs
    const execTabs = doc.querySelectorAll('#dc-exec-tabs [role="tab"]');
    execTabs[0].focus();
    execTabs[0].dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(doc.activeElement).toBe(execTabs[1]);
    execTabs[0].click();

    // Inspect student drawer respects prefers-reduced-motion: reduce and Escape dismisses it
    const inspectBtn = doc.querySelector('[data-inspect-student]');
    expect(inspectBtn).toBeTruthy();
    inspectBtn.click();
    const drawer = doc.getElementById('dc-student-drawer');
    expect(drawer.hidden).toBe(false);
    expect(scrollCalls.length).toBeGreaterThan(0);
    expect(scrollCalls[scrollCalls.length - 1].opts.behavior).toBe('auto');

    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(drawer.hidden).toBe(true);
    expect(sr.textContent).toBe('Closed student details.');
    expect(doc.activeElement).toBe(inspectBtn);

    // Export CSV announces politely
    doc.getElementById('dc-export-csv').click();
    expect(sr.textContent).toMatch(/Exported consolidated CSV/i);

    // Caregiver printable HTML parity (monochrome default vs Okabe-Ito CVD)
    const sampleStudent = [{ code: 'BlueHeron7', displayAlias: 'BlueHeron7', currentStep: 4, weeklyMinutes: 45, weeklyGoalMin: 45 }];
    assertPrintableHtmlA11yAndCsp(
      win.AlloDistrictConsole.buildCaregiverNotesDocument(sampleStudent, { lang: 'en', cvdPalette: false }),
      'district caregiver monochrome',
      { expectCvd: false }
    );
    assertPrintableHtmlA11yAndCsp(
      win.AlloDistrictConsole.buildCaregiverNotesDocument(sampleStudent, { lang: 'en', cvdPalette: true }),
      'district caregiver CVD',
      { expectCvd: true }
    );
  });

  it('4. packets-playlist.js supports Okabe-Ito CVD toggle + stage cues, polite aria-live, reduced-motion, Escape/Arrow/C keydown, host CSP safety, and printable passport HTML parity', () => {
    const { win, doc, scrollCalls } = bootHubPage('packets-playlist.html', [
      'packets-page.js',
      'word_sounds_take_home_loader.js',
      'packet_sort_write_adapters.js',
      'packet_choice_builder.js',
      'packet_maze_builder.js',
      'packet_manipulative_builder.js',
      'packet_stem_lab_builder.js',
      'packet_life_skills_builder.js',
      'packet_sel_builder.js',
      'packet_playlist_builder.js',
      'packets_station_bilingual.js',
      'packets_qr_crypto.js',
      'packets_verify_core.js',
      'packets_handoff.js',
      'packets_zip.js',
      'packets_studio_helpers.js',
      'packets_teacher_drafts.js',
      'packets-playlist.js',
    ]);

    expect(doc.querySelectorAll('style').length).toBe(0);
    expect(doc.getElementById('live-status')).toBeTruthy();

    const sr = doc.getElementById('pl-sr-status');
    expect(sr).toBeTruthy();
    expect(sr.classList.contains('sr-only')).toBe(true);
    expect(sr.getAttribute('role')).toBe('status');
    expect(sr.getAttribute('aria-live')).toBe('polite');
    expect(sr.getAttribute('aria-atomic')).toBe('true');

    // Non-color cues on starter arc cards
    expect(doc.querySelectorAll('[data-pl-arc-cue]').length).toBeGreaterThan(0);

    // Okabe-Ito CVD toggle + 'c' shortcut
    const cvdBtn = doc.querySelector('[data-cvd-toggle="1"]');
    expect(cvdBtn).toBeTruthy();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    cvdBtn.click();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBe('okabe-ito');
    expect(sr.textContent).toMatch(/Okabe-Ito colorblind palette turned on/i);

    const titleInp = doc.getElementById('f-title');
    titleInp.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');

    doc.body.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBeNull();

    // Roving ArrowRight on .step-tab[data-go]
    const tabs = doc.querySelectorAll('.step-tab[data-go]');
    tabs[0].focus();
    tabs[0].dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(doc.activeElement).toBe(tabs[1]);

    // Escape dismisses #reopen-note
    const reopenNote = doc.getElementById('reopen-note');
    reopenNote.hidden = false;
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(reopenNote.hidden).toBe(true);
    expect(sr.textContent).toMatch(/Closed file notice/i);

    // Step transitions respect prefers-reduced-motion: reduce, render stage cues, and announce build
    doc.getElementById('next-1').click();
    expect(scrollCalls.length).toBeGreaterThan(0);
    expect(scrollCalls[scrollCalls.length - 1].opts.behavior).toBe('auto');
    expect(doc.querySelectorAll('[data-pl-stage-cue]').length).toBeGreaterThan(0);

    doc.getElementById('next-2').click();
    expect(sr.textContent).toMatch(/Built unit playlist/i);

    // Printable passport HTML parity (monochrome default vs Okabe-Ito CVD)
    assertPrintableHtmlA11yAndCsp(win.AlloPlaylistPrint.buildPrintablePassportHtml(null, { cvdPalette: false }), 'playlist monochrome', { expectCvd: false });
    assertPrintableHtmlA11yAndCsp(win.AlloPlaylistPrint.buildPrintablePassportHtml(null, { cvdPalette: true }), 'playlist CVD', { expectCvd: true });
  });

  it('5. packets-compile.js supports Okabe-Ito CVD toggle + compiler/strip cues, polite aria-live, reduced-motion, Escape/Arrow/C keydown, host CSP safety, and printable worksheet parity', () => {
    const { win, doc, scrollCalls } = bootHubPage('packets-compile.html', [
      'packets-page.js',
      'word_sounds_take_home_loader.js',
      'packet_sort_write_adapters.js',
      'packet_choice_builder.js',
      'packets_main_app_compiler.js',
      'packets_station_bilingual.js',
      'packets_qr_crypto.js',
      'packets_verify_core.js',
      'packets_handoff.js',
      'packets_zip.js',
      'packets_studio_helpers.js',
      'packets_teacher_drafts.js',
      'packets-compile.js',
    ]);

    expect(doc.querySelectorAll('style').length).toBe(0);
    expect(doc.getElementById('live-status')).toBeTruthy();

    const sr = doc.getElementById('compile-sr-status');
    expect(sr).toBeTruthy();
    expect(sr.classList.contains('sr-only')).toBe(true);
    expect(sr.getAttribute('role')).toBe('status');
    expect(sr.getAttribute('aria-live')).toBe('polite');
    expect(sr.getAttribute('aria-atomic')).toBe('true');

    // Non-color sample kind cues & detect cue
    expect(doc.querySelectorAll('[data-compile-kind-cue]').length).toBeGreaterThan(0);
    expect(doc.getElementById('step-1-detect').getAttribute('data-cvd-cue')).toBe('ready');

    // Okabe-Ito CVD toggle + 'c' shortcut
    const cvdBtn = doc.querySelector('[data-cvd-toggle="1"]');
    expect(cvdBtn).toBeTruthy();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    cvdBtn.click();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBe('okabe-ito');
    expect(sr.textContent).toMatch(/Okabe-Ito colorblind palette turned on/i);

    const jsonTa = doc.getElementById('f-json');
    jsonTa.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');

    doc.body.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBeNull();

    // Roving ArrowRight on .step-tab
    const tabs = doc.querySelectorAll('.step-tab');
    tabs[0].focus();
    tabs[0].dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(doc.activeElement).toBe(tabs[1]);

    // Escape dismisses #reopen-note
    const reopenNote = doc.getElementById('reopen-note');
    reopenNote.hidden = false;
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(reopenNote.hidden).toBe(true);
    expect(sr.textContent).toMatch(/Closed file notice/i);

    // Step transitions respect prefers-reduced-motion: reduce, render strip cues, and announce build
    doc.getElementById('next-1').click();
    expect(scrollCalls.length).toBeGreaterThan(0);
    expect(scrollCalls[scrollCalls.length - 1].opts.behavior).toBe('auto');
    expect(doc.querySelectorAll('[data-compile-strip-cue]').length).toBeGreaterThan(0);

    doc.getElementById('next-2').click();
    expect(sr.textContent).toMatch(/Built compiled offline packet/i);

    // Printable worksheet HTML parity (monochrome default vs Okabe-Ito CVD)
    assertPrintableHtmlA11yAndCsp(win.AlloCompilePrint.buildPrintableHtml({ cvdPalette: false }), 'compile monochrome', { expectCvd: false });
    assertPrintableHtmlA11yAndCsp(win.AlloCompilePrint.buildPrintableHtml({ cvdPalette: true }), 'compile CVD', { expectCvd: true });
  });

  it('6. all 5 Wave 28 educator hub files have 3-copy SHA-256 parity across root, public, and build', () => {
    const files = [
      'packets-cat.js',
      'packets-literacy-cbm.js',
      'packets-district-console.js',
      'packets-playlist.js',
      'packets-compile.js',
    ];
    const hasBuildMirror = fs.existsSync(BUILD_ROOT);
    for (const f of files) {
      const rootHash = sha256(path.join(ROOT, f));
      expect(sha256(path.join(PUBLIC_ROOT, f)), `${f} public mirror parity`).toBe(rootHash);
      if (hasBuildMirror) expect(sha256(path.join(BUILD_ROOT, f)), `${f} build mirror parity`).toBe(rootHash);
    }
  });
});
