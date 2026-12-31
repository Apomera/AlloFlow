import { afterEach, describe, expect, it } from 'vitest';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { TextDecoder, TextEncoder } from 'node:util';
import { webcrypto } from 'node:crypto';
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
    return `blob:https://packets.local/w30-${downloads.length}`;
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

describe('Wave 30: Packets Quiz Bank, Week Planner, District Setup, RTI & Reading Plan WCAG 2.2 AA, Okabe-Ito CVD & Keyboard Parity', () => {
  it('1. packets_quiz_bank.js supports Okabe-Ito CVD toggle + SVG/DOK cues, polite aria-live, reduced-motion, Escape/Arrow/C keydown, and host CSP safety', async () => {
    const bank = require(path.join(ROOT, 'packets_quiz_bank.js'));
    expect(bank.length).toBe(290);
    expect(bank.totalCount).toBe(660);

    // Pure SVG Okabe-Ito CVD parity
    const sampleSpec = { type: 'ten-frame', frames: 1, filled: 7, second: 2, crossed: 1, label: 'Ten frame 7 and 2' };
    const defaultSvg = bank.renderVisualSvg(sampleSpec, { cvdPalette: false });
    const cvdSvg = bank.renderVisualSvg(sampleSpec, { cvdPalette: true });
    expect(defaultSvg).toContain('data-cvd-cue="visual-ten-frame"');
    expect(defaultSvg).not.toContain('data-cvd-palette="okabe-ito"');
    expect(cvdSvg).toContain('data-cvd-palette="okabe-ito"');
    expect(cvdSvg).toContain('#0072B2');
    expect(cvdSvg).toContain('#D55E00');

    expect(bank.getCvdCueForItem(bank[0])).toMatchObject({ cue: 'dok-1', subjectCue: 'subject-math', itemType: 'mc' });

    const { win, doc, scrollCalls } = bootHubPage('packets-quiz-export.html', [
      'packets-page.js',
      'packets_verify_core.js',
      'packets_station_bilingual.js',
      'packets_zip.js',
      'packets_docx.js',
      'packets_qr_crypto.js',
      'packets_handoff.js',
      'packets_studio_helpers.js',
      'packets_teacher_drafts.js',
      'packets_quiz_bank.js',
      'packets_quiz_export.js',
    ]);

    expect(doc.querySelectorAll('style').length).toBe(0);

    // Polite SR announcer preserved alongside existing status regions
    const sr = doc.getElementById('qb-sr-status');
    expect(sr).toBeTruthy();
    expect(sr.classList.contains('sr-only')).toBe(true);
    expect(sr.getAttribute('role')).toBe('status');
    expect(sr.getAttribute('aria-live')).toBe('polite');
    expect(sr.getAttribute('aria-atomic')).toBe('true');

    // Non-color cues on step tabs and rendered bank items
    doc.getElementById('qe-bank').open = true;
    await new Promise((r) => setTimeout(r, 10));
    expect(doc.querySelectorAll('.qe-step-tab[data-cvd-cue]').length).toBe(3);
    expect(doc.querySelectorAll('#qe-bank-results .qe-bank-item[data-cvd-cue]').length).toBeGreaterThan(0);
    expect(doc.querySelectorAll('#qe-bank-results .qe-bank-dok[data-cvd-cue]').length).toBeGreaterThan(0);

    // Okabe-Ito CVD toggle + 'c' shortcut
    const cvdBtn = doc.querySelector('[data-cvd-toggle="1"]');
    expect(cvdBtn).toBeTruthy();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    cvdBtn.click();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBe('okabe-ito');
    expect(sr.textContent).toMatch(/Okabe-Ito colorblind palette turned on/i);

    // 'c' ignored inside text input and textarea
    const searchInp = doc.getElementById('qe-bank-search');
    searchInp.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
    const itemsArea = doc.getElementById('qe-items');
    itemsArea.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');

    doc.body.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBeNull();
    expect(sr.textContent).toMatch(/Okabe-Ito colorblind palette turned off/i);

    // Roving ArrowRight on .qe-bank-tools (does not trap Tab)
    const toolsBar = doc.getElementById('qe-bank-end');
    const toolBtns = Array.from(toolsBar.querySelectorAll('button')).filter((b) => !b.hidden && !b.disabled);
    expect(toolBtns.length).toBe(2);
    toolBtns[0].focus();
    toolBtns[0].dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(doc.activeElement).toBe(toolBtns[1]);

    // Reduced-motion scrollIntoView on back-to-filters button
    doc.getElementById('qe-bank-filters').click();
    expect(scrollCalls.length).toBeGreaterThan(0);
    expect(scrollCalls[scrollCalls.length - 1].opts.behavior).toBe('auto');

    // Escape dismisses #qe-reteach-banner and open #qe-bank details
    const reteach = doc.getElementById('qe-reteach-banner');
    reteach.hidden = false;
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(reteach.hidden).toBe(true);
    expect(sr.textContent).toMatch(/Dismissed reteach mode notice/i);

    doc.getElementById('qe-bank').open = true;
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(doc.getElementById('qe-bank').open).toBe(false);
    expect(sr.textContent).toMatch(/Closed item bank panel/i);
  });

  it('2. packets_week_planner.js supports Okabe-Ito CVD toggle + slot cues, polite aria-live, reduced-motion, Escape/Arrow/C keydown, host CSP safety, and printable HTML parity', () => {
    const WeekPlanner = require(path.join(ROOT, 'packets_week_planner.js'));
    const { win, doc, scrollCalls } = bootHubPage('packets-week-planner.html', [
      'packets-page.js',
      'packets_station_bilingual.js',
      'packets_family_note.js',
      'packets_zip.js',
      'packets_docx.js',
      'packets_di_triage.js',
      'packets_studio_helpers.js',
      'packets_teacher_drafts.js',
      'packets_week_planner.js',
    ], {
      beforeScripts(w) {
        w.localStorage.setItem(
          'alloflow-spelling-teach-firmup/1',
          JSON.stringify({ items: { w1: { active: true } } })
        );
      },
    });

    expect(doc.querySelectorAll('style').length).toBe(0);

    // Polite SR announcer + existing #wk-status preserved
    const sr = doc.getElementById('wk-sr-status');
    expect(sr).toBeTruthy();
    expect(sr.classList.contains('sr-only')).toBe(true);
    expect(sr.getAttribute('role')).toBe('status');
    expect(sr.getAttribute('aria-live')).toBe('polite');
    expect(sr.getAttribute('aria-atomic')).toBe('true');
    expect(doc.getElementById('wk-status').getAttribute('aria-live')).toBe('polite');

    // Non-color cues on day/slot cells, firm-up pill, and group edit cards
    expect(doc.querySelectorAll('.wk-table td[data-cvd-cue][data-wk-slot-cue]').length).toBeGreaterThan(0);
    expect(doc.querySelectorAll('.wk-firmup-pill[data-cvd-cue="firmup"]').length).toBeGreaterThan(0);
    expect(doc.querySelectorAll('.wk-group-edit-card[data-cvd-cue="group-row"]').length).toBeGreaterThan(0);

    // Okabe-Ito CVD toggle + 'c' shortcut
    const cvdBtn = doc.querySelector('[data-cvd-toggle="1"]');
    expect(cvdBtn).toBeTruthy();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    cvdBtn.click();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBe('okabe-ito');
    expect(sr.textContent).toMatch(/Okabe-Ito colorblind palette turned on/i);

    // 'c' ignored inside text input
    const titleInp = doc.getElementById('wk-title');
    titleInp.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');

    doc.body.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBeNull();
    expect(sr.textContent).toMatch(/Okabe-Ito colorblind palette turned off/i);

    // Roving ArrowRight on .wk-toolbar buttons
    const toolbarBtns = Array.from(doc.querySelectorAll('.wk-toolbar button'));
    expect(toolbarBtns.length).toBeGreaterThanOrEqual(3);
    toolbarBtns[0].focus();
    toolbarBtns[0].dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(doc.activeElement).toBe(toolbarBtns[1]);

    // Filter change announces politely
    const dayFilter = doc.getElementById('wk-day-filter');
    dayFilter.value = '2';
    dayFilter.dispatchEvent(new win.Event('change', { bubbles: true }));
    expect(sr.textContent).toMatch(/Wednesday/i);

    // Escape exits board mode and closes open details
    doc.getElementById('wk-board-toggle').click();
    expect(doc.body.classList.contains('wk-board-mode')).toBe(true);
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(doc.body.classList.contains('wk-board-mode')).toBe(false);
    expect(sr.textContent).toMatch(/Board mode turned off/i);

    const addFold = doc.getElementById('wk-add-fold');
    addFold.open = true;
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(addFold.open).toBe(false);
    expect(sr.textContent).toMatch(/Closed expanded details panel/i);

    // Reduced-motion helper reports true under mock matchMedia
    expect(WeekPlanner.prefersReducedMotion(win)).toBe(true);
    expect(Array.isArray(scrollCalls)).toBe(true);

    // Standalone printable weekly schedule HTML parity (monochrome vs Okabe-Ito CVD)
    const samplePlan = WeekPlanner.buildWeekPlanObject('Week 1', WeekPlanner.parseWeekRows(WeekPlanner.PRESETS[0].rows.join('\n')));
    assertPrintableHtmlA11yAndCsp(WeekPlanner.buildWeeklyScheduleHtml(samplePlan, { cvdPalette: false }), 'week schedule monochrome', { expectCvd: false });
    assertPrintableHtmlA11yAndCsp(WeekPlanner.buildWeeklyScheduleHtml(samplePlan, { cvdPalette: true }), 'week schedule CVD', { expectCvd: true });
  });

  it('3. packets_district_setup.js supports Okabe-Ito CVD toggle + readiness cues, polite aria-live, reduced-motion, Escape/Arrow/C keydown, host CSP safety, and printable HTML parity', () => {
    const DistrictSetup = require(path.join(ROOT, 'packets_district_setup.js'));
    const { win, doc, scrollCalls } = bootHubPage('packets-district-setup.html', [
      'packets-page.js',
      'packets_qr_crypto.js',
      'packets_zip.js',
      'packets_docx.js',
      'packets_studio_helpers.js',
      'packets_district_setup.js',
    ]);

    expect(doc.querySelectorAll('style').length).toBe(0);

    // Polite SR announcer + existing status preserved
    const sr = doc.getElementById('ds-sr-status');
    expect(sr).toBeTruthy();
    expect(sr.classList.contains('sr-only')).toBe(true);
    expect(sr.getAttribute('role')).toBe('status');
    expect(sr.getAttribute('aria-live')).toBe('polite');
    expect(sr.getAttribute('aria-atomic')).toBe('true');
    expect(doc.getElementById('ds-out-status').getAttribute('aria-live')).toBe('polite');

    // Non-color cues on 4 readiness steps, mode cards, preflight items, and validation
    expect(doc.querySelectorAll('main .strand[data-cvd-cue]').length).toBe(4);
    expect(doc.querySelectorAll('.ds-mode-card[data-cvd-cue]').length).toBe(3);
    expect(doc.querySelectorAll('#ds-preflight-list li[data-cvd-cue]').length).toBeGreaterThanOrEqual(4);
    expect(doc.getElementById('ds-validation').getAttribute('data-cvd-cue')).toBe('pass');

    // Okabe-Ito CVD toggle + 'c' shortcut
    const cvdBtn = doc.querySelector('[data-cvd-toggle="1"]');
    expect(cvdBtn).toBeTruthy();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    cvdBtn.click();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBe('okabe-ito');
    expect(sr.textContent).toMatch(/Okabe-Ito colorblind palette turned on/i);

    // 'c' ignored inside text input
    const nameInp = doc.getElementById('ds-name');
    nameInp.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');

    doc.body.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBeNull();

    // Mode change announces politely
    const modeA = doc.getElementById('ds-mode-a');
    modeA.checked = true;
    modeA.dispatchEvent(new win.Event('change', { bubbles: true }));
    expect(sr.textContent).toMatch(/Deployment mode changed to offline/i);

    // Roving ArrowRight on export action bar
    const exportBar = doc.getElementById('ds-download-config').parentNode;
    const exportBtns = Array.from(exportBar.querySelectorAll('button')).filter((b) => !b.hidden && !b.disabled);
    expect(exportBtns.length).toBeGreaterThanOrEqual(2);
    exportBtns[0].focus();
    exportBtns[0].dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(doc.activeElement).toBe(exportBtns[1]);

    // Escape closes open details with reduced-motion scrollIntoView + polite announcement
    const emailFold = doc.getElementById('ds-email-fold');
    emailFold.open = true;
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(emailFold.open).toBe(false);
    expect(scrollCalls.length).toBeGreaterThan(0);
    expect(scrollCalls[scrollCalls.length - 1].opts.behavior).toBe('auto');
    expect(sr.textContent).toMatch(/Closed section details/i);

    // All 4 standalone printable HTML generators pass CSP + WCAG + monochrome/CVD parity
    const res = DistrictSetup.buildDistrictConfig({ mode: 'apps-script', name: 'River USD', domain: 'river.k12.us' });
    const policy = DistrictSetup.buildChromebookFleetPolicy({ origin: 'https://packets.river.k12.us', districtName: 'River USD' });
    assertPrintableHtmlA11yAndCsp(DistrictSetup.principalSheet(policy, { cvdPalette: false }), 'principal monochrome', { expectCvd: false });
    assertPrintableHtmlA11yAndCsp(DistrictSetup.principalSheet(policy, { cvdPalette: true }), 'principal CVD', { expectCvd: true });
    assertPrintableHtmlA11yAndCsp(DistrictSetup.formatItSecurityBriefHtml(res, { cvdPalette: false }), 'brief monochrome', { expectCvd: false });
    assertPrintableHtmlA11yAndCsp(DistrictSetup.formatItSecurityBriefHtml(res, { cvdPalette: true }), 'brief CVD', { expectCvd: true });
    assertPrintableHtmlA11yAndCsp(DistrictSetup.formatDistrictRunbookHtml(res, { cvdPalette: false }), 'runbook monochrome', { expectCvd: false });
    assertPrintableHtmlA11yAndCsp(DistrictSetup.formatDistrictRunbookHtml(res, { cvdPalette: true }), 'runbook CVD', { expectCvd: true });
    assertPrintableHtmlA11yAndCsp(DistrictSetup.formatTeacherRolloutCardHtml(res, { cvdPalette: false }), 'teacher card monochrome', { expectCvd: false });
    assertPrintableHtmlA11yAndCsp(DistrictSetup.formatTeacherRolloutCardHtml(res, { cvdPalette: true }), 'teacher card CVD', { expectCvd: true });
  });

  it('4. packets-rti.js supports Okabe-Ito CVD toggle + Tier 1/2/3 non-color cues & chart strokes, polite aria-live, reduced-motion, Escape/Arrow/C keydown, and host CSP safety', async () => {
    const { win, doc, scrollCalls } = bootHubPage('packets-rti.html', [
      'packets-page.js',
      'psychometric_math_probes.js',
      'psychometric_literacy_probes.js',
      'packet_check_builder.js',
      'packets_results_reader.js',
      'packets_zip.js',
      'packets_rti_math.js',
      'packets_rti_forms.js',
      'packets_rti_stats.js',
      'packets_rti_study.js',
      'packets_rti_vault.js',
      'packets_studio_helpers.js',
      'packets_pilot.js',
      'packets_handoff.js',
      'packets_plaafp.js',
      'packets_iep_family.js',
      'word_sounds_wordlist_en.js',
      'word_sounds_take_home_loader.js',
      'packet_maze_builder.js',
      'packets_qr_crypto.js',
      'packets-rti.js',
    ]);

    expect(doc.querySelectorAll('style').length).toBe(0);
    expect(doc.querySelectorAll('[style]').length).toBe(0);

    // Polite SR announcer + existing #status preserved
    const sr = doc.getElementById('rti-sr-status');
    expect(sr).toBeTruthy();
    expect(sr.classList.contains('sr-only')).toBe(true);
    expect(sr.getAttribute('role')).toBe('status');
    expect(sr.getAttribute('aria-live')).toBe('polite');
    expect(sr.getAttribute('aria-atomic')).toBe('true');
    expect(doc.getElementById('status').getAttribute('aria-live')).toBe('polite');

    // Tier 1/2/3 non-color cues in handoff panel
    const applied = win.AlloPacketRtiTools.applyResultsHandoffPayload({
      kind: 'rti-triage-handoff',
      sample: true,
      triage: {
        summary: { totalStudents: 3, tier1: 1, tier2: 1, tier3: 1 },
        students: [
          { code: 'S001', tier: 1, score: '92%', focus: 'Core maintenance' },
          { code: 'S002', tier: 2, score: '71%', focus: 'Targeted fluency' },
          { code: 'S003', tier: 3, score: '45%', focus: 'Intensive decoding' },
        ],
        suggestedGroups: [],
      },
      sessions: [],
    });
    expect(applied).toBe(true);
    expect(doc.querySelector('#rti-handoff-panel [data-cvd-cue="tier-1"].rti-tier-badge').textContent).toContain('Tier 1');
    expect(doc.querySelector('#rti-handoff-panel [data-cvd-cue="tier-2"].rti-tier-badge').textContent).toContain('Tier 2');
    expect(doc.querySelector('#rti-handoff-panel [data-cvd-cue="tier-3"].rti-tier-badge').textContent).toContain('Tier 3');
    expect(doc.querySelectorAll('#rti-handoff-panel .stat-grid [data-cvd-cue]').length).toBe(5);

    // Load sample study and verify Okabe-Ito CVD toggle re-colors progress SVG chart cleanly
    doc.getElementById('demo').click();
    await new Promise((r) => setTimeout(r, 20));

    const cvdBtn = doc.querySelector('[data-cvd-toggle="1"]');
    expect(cvdBtn).toBeTruthy();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    cvdBtn.click();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBe('okabe-ito');
    expect(sr.textContent).toMatch(/Okabe-Ito colorblind palette turned on/i);

    const chartSvg = doc.querySelector('#progress svg.chart[data-cvd-cue="rti-chart"]');
    expect(chartSvg).toBeTruthy();
    expect(chartSvg.getAttribute('data-cvd-palette')).toBe('okabe-ito');
    expect(chartSvg.querySelector('polyline').getAttribute('stroke')).toBe('#0072B2');

    // 'c' ignored inside textarea
    const focusArea = doc.getElementById('focus');
    focusArea.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');

    doc.body.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBeNull();

    // Roving ArrowRight on #rti-role-tabs and .workbar .rti-actions
    const tab1 = doc.getElementById('rti-tab-interventions');
    tab1.focus();
    tab1.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(doc.activeElement).toBe(doc.getElementById('rti-tab-setup'));
    expect(sr.textContent).toMatch(/Cohort Setup/i);

    const workbarBtns = Array.from(doc.querySelectorAll('.workbar .rti-actions button')).filter((b) => !b.hidden && !b.disabled);
    expect(workbarBtns.length).toBeGreaterThanOrEqual(2);
    workbarBtns[0].focus();
    workbarBtns[0].dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(doc.activeElement).toBe(workbarBtns[1]);

    // Escape closes open details inside active panel
    win.AlloPacketRtiTools.setRoleTab('interventions');
    const planFold = doc.getElementById('plan-fold');
    planFold.open = true;
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(planFold.open).toBe(false);
    expect(sr.textContent).toMatch(/Closed details panel/i);

    // Reduced-motion scrollIntoView
    win.AlloPacketRtiTools.setRoleTab('norms', { focusHeading: 'norms-title' });
    expect(scrollCalls.length).toBeGreaterThan(0);
    expect(scrollCalls[scrollCalls.length - 1].opts.behavior).toBe('auto');
    expect(doc.querySelectorAll('[style]').length).toBe(0);
  });

  it('5. packets-reading-plan.js supports Okabe-Ito CVD toggle + strand/phase cues, polite aria-live, reduced-motion, Escape/Arrow/C keydown, and host CSP safety', () => {
    const { win, doc, scrollCalls } = bootHubPage('packets-reading-plan.html', [
      'packets-page.js',
      'packets_zip.js',
      'packets_station_bilingual.js',
      'packets_starter_packs.js',
      'packets_pathway_recordings.js',
      'packets_reading_lessons.js',
      'packets_reading_plan.js',
      'packets_reading_review.js',
      'packets_handoff.js',
      'packets_teacher_drafts.js',
      'packets-reading-plan.js',
    ]);

    expect(doc.querySelectorAll('style').length).toBe(0);

    // Polite SR announcer (#packets-sr-status) + #rp-status preserved
    const sr = doc.getElementById('packets-sr-status');
    expect(sr).toBeTruthy();
    expect(sr.classList.contains('sr-only')).toBe(true);
    expect(sr.getAttribute('role')).toBe('status');
    expect(sr.getAttribute('aria-live')).toBe('polite');
    expect(sr.getAttribute('aria-atomic')).toBe('true');
    expect(doc.getElementById('rp-status').getAttribute('aria-live')).toBe('polite');

    // Non-color cues on 3 strands and 5 nav buttons
    expect(doc.querySelectorAll('#rp-levels fieldset[data-cvd-cue]').length).toBe(3);
    expect(doc.querySelectorAll('#rp-nav button[data-cvd-cue]').length).toBe(5);

    // Okabe-Ito CVD toggle + 'c' shortcut
    const cvdBtn = doc.querySelector('[data-cvd-toggle="1"]');
    expect(cvdBtn).toBeTruthy();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    cvdBtn.click();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBe('okabe-ito');
    expect(sr.textContent).toMatch(/Okabe-Ito colorblind palette turned on/i);

    // 'c' ignored inside input
    const grpInp = doc.getElementById('rp-group');
    grpInp.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');

    doc.body.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBeNull();

    // Roving ArrowRight on #rp-nav
    const navBtns = Array.from(doc.querySelectorAll('#rp-nav button[data-panel]'));
    navBtns[0].focus();
    navBtns[0].dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(doc.activeElement).toBe(navBtns[1]);

    // Create fictional plan -> switches to Teach & share with phase/strand cues + reduced-motion scrollIntoView
    doc.getElementById('rp-demo').click();
    doc.getElementById('rp-create').click();
    expect(scrollCalls.length).toBeGreaterThan(0);
    expect(scrollCalls[scrollCalls.length - 1].opts.behavior).toBe('auto');
    expect(doc.querySelectorAll('#rp-teach details[data-cvd-cue^="strand-"]').length).toBe(3);
    expect(doc.querySelector('#rp-teach [data-cvd-cue="phase-apply"]')).toBeTruthy();

    // Phase dropdown change announces politely
    const stageSel = doc.getElementById('rp-stage');
    stageSel.value = 'later';
    stageSel.dispatchEvent(new win.Event('change', { bubbles: true }));
    expect(doc.querySelector('#rp-teach [data-cvd-cue="phase-later"]')).toBeTruthy();
    expect(sr.textContent).toMatch(/Selected phase/i);

    // Escape closes open details inside active view
    const openDet = doc.querySelector('[data-view="teach"] details[open]');
    expect(openDet).toBeTruthy();
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(openDet.open).toBe(false);
    expect(sr.textContent).toMatch(/Closed details panel/i);
  });

  it('6. all 5 Wave 30 files maintain exact 3-copy SHA-256 mirror parity across root, public, and build', () => {
    const files = [
      'packets_quiz_bank.js',
      'packets_week_planner.js',
      'packets_district_setup.js',
      'packets-rti.js',
      'packets-reading-plan.js',
    ];
    const hasBuildMirror = fs.existsSync(BUILD_ROOT);
    for (const file of files) {
      const rootHash = sha256(path.join(ROOT, file));
      expect(sha256(path.join(PUBLIC_ROOT, file)), `${file} public parity`).toBe(rootHash);
      if (hasBuildMirror) expect(sha256(path.join(BUILD_ROOT, file)), `${file} build parity`).toBe(rootHash);
    }
  });
});
