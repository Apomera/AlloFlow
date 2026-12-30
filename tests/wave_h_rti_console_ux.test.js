import { afterEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { webcrypto } from 'node:crypto';
import { TextDecoder, TextEncoder } from 'node:util';
import { JSDOM } from 'jsdom';
import axe from 'axe-core';

const ROOT = resolve(__dirname, '..');
const read = (file) => readFileSync(resolve(ROOT, file), 'utf8');

const opened = [];
afterEach(() => {
  while (opened.length) {
    try { opened.pop().window.close(); } catch (_) {}
  }
});

function bootRtiPage(hash = '') {
  const dom = new JSDOM(read('packets-rti.html'), {
    runScripts: 'outside-only',
    pretendToBeVisual: true,
    url: 'https://packets.test/packets-rti.html' + hash,
  });
  opened.push(dom);
  const w = dom.window;
  const d = w.document;
  w.TextEncoder = TextEncoder;
  w.TextDecoder = TextDecoder;
  Object.defineProperty(w.crypto, 'subtle', { configurable: true, value: webcrypto.subtle });
  w.HTMLElement.prototype.scrollIntoView = function () {};
  const downloads = [];
  w.Blob = class {
    constructor(parts, opts) {
      this.body = parts.join('');
      this.type = opts && opts.type;
    }
  };
  w.URL.createObjectURL = (blob) => {
    downloads.push({ blob });
    return 'blob:rti-' + downloads.length;
  };
  w.URL.revokeObjectURL = () => {};
  w.HTMLAnchorElement.prototype.click = function () {
    if (downloads.length) downloads[downloads.length - 1].name = this.download;
  };
  for (const script of d.querySelectorAll('script[src]')) {
    const src = script.getAttribute('src');
    if (src === 'packets-rti.js') {
      for (const lazy of ['word_sounds_wordlist_en.js', 'word_sounds_take_home_loader.js', 'packet_maze_builder.js', 'packets_qr_crypto.js']) {
        w.eval(read(lazy));
      }
    }
    w.eval(read(src));
  }
  return { dom, w, d, $: (id) => d.getElementById(id), downloads };
}

function bootDistrictConsole(hash = '', pickFolder) {
  const dom = new JSDOM(read('packets-district-console.html'), {
    runScripts: 'outside-only',
    pretendToBeVisual: true,
    url: 'https://packets.test/packets-district-console.html' + hash,
  });
  opened.push(dom);
  const w = dom.window;
  if (pickFolder) w.showDirectoryPicker = pickFolder;
  const d = w.document;
  w.TextEncoder = TextEncoder;
  w.TextDecoder = TextDecoder;
  Object.defineProperty(w.crypto, 'subtle', { configurable: true, value: webcrypto.subtle });
  w.HTMLElement.prototype.scrollIntoView = function () {};
  const downloads = [];
  w.Blob = class {
    constructor(parts, opts) {
      this.parts = parts;
      this.body = parts.join('');
      this.type = opts && opts.type;
    }
  };
  w.URL.createObjectURL = (blob) => {
    downloads.push({ blob });
    return 'blob:dc-' + downloads.length;
  };
  w.URL.revokeObjectURL = () => {};
  w.HTMLAnchorElement.prototype.click = function () {
    if (downloads.length) downloads[downloads.length - 1].name = this.download;
  };
  for (const script of d.querySelectorAll('script[src]')) {
    const src = script.getAttribute('src');
    if (src === 'packets-rti.js') {
      for (const lazy of ['word_sounds_wordlist_en.js', 'word_sounds_take_home_loader.js', 'packet_maze_builder.js', 'packets_qr_crypto.js']) {
        w.eval(read(lazy));
      }
    }
    w.eval(read(src));
  }
  d.dispatchEvent(new w.Event('DOMContentLoaded'));
  return { dom, w, d, $: (id) => d.getElementById(id), downloads };
}

async function runAxe(win, doc) {
  if (!win.axe) win.eval(axe.source);
  const res = await win.axe.run(doc.documentElement, {
    rules: {
      'color-contrast': { enabled: false },
    },
  });
  return res.violations;
}

describe('Wave H UX Simplification — RTI 4 Role Tabs & District Console 3 Executive Tabs', () => {
  it('organizes packets-rti.html into 4 calm role tabs with roving tabindex, default PLAAFP/IEP surface, strict CSP, and 0 axe violations', async () => {
    const rawHtml = read('packets-rti.html');
    const rawCss = read('packets-rti.css');
    const rawJs = read('packets-rti.js');

    // Strict CSP & hygiene invariants
    expect(rawHtml).toContain("connect-src 'none'");
    expect(rawHtml).not.toMatch(/<script(?![^>]*\bsrc=)/i);
    expect(rawHtml).not.toMatch(/\sstyle\s*=/i);
    expect(rawHtml).not.toMatch(/\son[a-z]+\s*=/i);
    expect(rawHtml).not.toMatch(/https?:\/\//i);
    expect(rawJs).not.toMatch(/innerHTML|localStorage|sessionStorage|fetch\(|XMLHttpRequest|\(\?<=/);
    expect(rawCss).toContain('.rti-role-hidden');
    expect(rawCss).toContain('.rti-role-tabs');

    const { d, w, $, downloads } = bootRtiPage();
    expect($('file-count').textContent.trim()).toBe('twenty-three');
    expect(d.querySelectorAll('script[src]')).toHaveLength(18);
    expect(1 + d.querySelectorAll('link[href], script[src]').length).toBe(23);
    expect(d.querySelectorAll('[style]')).toHaveLength(0);

    // 4 Calm Role Tabs in exact order
    const tabList = $('rti-role-tabs');
    expect(tabList.getAttribute('role')).toBe('tablist');
    const tabs = [...tabList.querySelectorAll('[role="tab"]')];
    expect(tabs.map((t) => t.textContent.trim())).toEqual([
      'Interventions & SpEd PLAAFP',
      'Cohort Setup & Fixed Checks',
      'Local Norms & Score Review',
      'Coordinator Exports & Governance',
    ]);

    // Default tab: Interventions & SpEd PLAAFP surfaces #support-title, PLAAFP bridge, and Family IEP Prep above the fold
    expect($('rti-tab-interventions').getAttribute('aria-selected')).toBe('true');
    expect($('rti-tab-interventions').tabIndex).toBe(0);
    expect($('rti-tab-setup').tabIndex).toBe(-1);
    expect($('rti-role-panel-interventions').classList.contains('rti-role-hidden')).toBe(false);
    expect($('rti-role-panel-setup').classList.contains('rti-role-hidden')).toBe(true);
    expect($('rti-role-panel-norms').classList.contains('rti-role-hidden')).toBe(true);
    expect($('rti-role-panel-exports').classList.contains('rti-role-hidden')).toBe(true);
    expect($('support').hidden).toBe(false);
    expect($('support-title').textContent.trim()).toBe('Follow an intervention');
    expect($('rti-iep-section')).toBeTruthy();
    expect($('rti-iep-lang').options.length).toBeGreaterThanOrEqual(12);
    expect($('rti-plaafp-sample-btn')).toBeTruthy();

    // 100% of existing DOM IDs preserved inside panels
    for (const id of [
      'setup', 'setup-title', 'checks', 'checks-title', 'norms', 'norms-title',
      'support', 'support-title', 'evidence', 'evidence-title', 'pilot', 'pilot-title',
      'gates', 'version', 'approval', 'freeze', 'rti-iep-mount', 'rti-handoff-panel',
    ]) {
      expect($(id), 'DOM id #' + id).toBeTruthy();
    }

    // Roving-tabindex keyboard navigation: ArrowRight -> Tab 2, ArrowRight -> Tab 3, End -> Tab 4, ArrowLeft -> Tab 3, Home -> Tab 1
    $('rti-tab-interventions').focus();
    $('rti-tab-interventions').dispatchEvent(new w.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
    expect(d.activeElement).toBe($('rti-tab-setup'));
    expect($('rti-tab-setup').getAttribute('aria-selected')).toBe('true');
    expect($('rti-role-panel-setup').classList.contains('rti-role-hidden')).toBe(false);
    expect($('rti-role-panel-interventions').classList.contains('rti-role-hidden')).toBe(true);
    expect($('setup').hidden).toBe(false);
    expect($('checks').hidden).toBe(false);

    $('rti-tab-setup').dispatchEvent(new w.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
    expect(d.activeElement).toBe($('rti-tab-norms'));
    expect($('rti-role-panel-norms').classList.contains('rti-role-hidden')).toBe(false);
    expect($('norms').hidden).toBe(false);

    $('rti-tab-norms').dispatchEvent(new w.KeyboardEvent('keydown', { key: 'End', bubbles: true, cancelable: true }));
    expect(d.activeElement).toBe($('rti-tab-exports'));
    expect($('rti-role-panel-exports').classList.contains('rti-role-hidden')).toBe(false);
    expect($('evidence').hidden).toBe(false);
    expect($('pilot').hidden).toBe(false);

    $('rti-tab-exports').dispatchEvent(new w.KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true, cancelable: true }));
    expect(d.activeElement).toBe($('rti-tab-norms'));

    $('rti-tab-norms').dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Home', bubbles: true, cancelable: true }));
    expect(d.activeElement).toBe($('rti-tab-interventions'));
    expect($('rti-role-panel-interventions').classList.contains('rti-role-hidden')).toBe(false);

    // Load sample study straight into PLAAFP & Family IEP Prep
    $('rti-plaafp-sample-btn').click();
    await new Promise((r) => setTimeout(r, 0));
    expect($('rti-plaafp-preview').open).toBe(true);
    expect($('rti-plaafp-output').value).toContain('RTI longitudinal monitoring');
    $('rti-iep-lang').value = 'ar';
    $('rti-iep-family-save').click();
    expect(downloads).toHaveLength(1);
    expect(downloads[0].name).toBe('iep-prep-ar.html');
    expect(downloads[0].blob.body).toContain('dir="rtl"');

    // Runtime hashchange deep-linking
    w.location.hash = '#setup';
    w.dispatchEvent(new w.Event('hashchange'));
    expect($('rti-tab-setup').getAttribute('aria-selected')).toBe('true');
    expect($('rti-role-panel-setup').classList.contains('rti-role-hidden')).toBe(false);

    w.location.hash = '#checks';
    w.dispatchEvent(new w.Event('hashchange'));
    expect($('rti-tab-setup').getAttribute('aria-selected')).toBe('true');
    expect(d.activeElement).toBe($('checks-title'));

    w.location.hash = '#norms';
    w.dispatchEvent(new w.Event('hashchange'));
    expect($('rti-tab-norms').getAttribute('aria-selected')).toBe('true');
    expect($('rti-role-panel-norms').classList.contains('rti-role-hidden')).toBe(false);

    w.location.hash = '#exports';
    w.dispatchEvent(new w.Event('hashchange'));
    expect($('rti-tab-exports').getAttribute('aria-selected')).toBe('true');
    expect($('rti-role-panel-exports').classList.contains('rti-role-hidden')).toBe(false);
    expect($('coordinator-review-fold').open).toBe(true);

    w.location.hash = '#plaafp';
    w.dispatchEvent(new w.Event('hashchange'));
    expect($('rti-tab-interventions').getAttribute('aria-selected')).toBe('true');
    expect($('rti-plaafp-preview').open).toBe(true);
    expect(d.activeElement).toBe($('rti-iep-section'));

    // Zero inline style attributes after dynamic rendering
    expect(d.querySelectorAll('[style]')).toHaveLength(0);

    // axe-core audit: 0 violations on Tab 1 (sample loaded) and across all other tabs
    for (const tabId of ['rti-tab-interventions', 'rti-tab-setup', 'rti-tab-norms', 'rti-tab-exports']) {
      $(tabId).click();
      const violations = await runAxe(w, d);
      expect(violations, 'axe violations on ' + tabId).toEqual([]);
    }
  }, 45000);

  it('supports initial URL hash deep-links on packets-rti.html (#plaafp, #iep, #setup, #checks, #norms, #exports)', () => {
    const cases = [
      ['#plaafp', 'rti-tab-interventions', 'rti-role-panel-interventions', true],
      ['#intervention', 'rti-tab-interventions', 'rti-role-panel-interventions', true],
      ['#iep', 'rti-tab-interventions', 'rti-role-panel-interventions', true],
      ['#setup', 'rti-tab-setup', 'rti-role-panel-setup', false],
      ['#checks', 'rti-tab-setup', 'rti-role-panel-setup', false],
      ['#norms', 'rti-tab-norms', 'rti-role-panel-norms', false],
      ['#exports', 'rti-tab-exports', 'rti-role-panel-exports', false],
    ];
    for (const [hash, expectedTab, expectedPanel, expectPlaafpOpen] of cases) {
      const { $ } = bootRtiPage(hash);
      expect($(expectedTab).getAttribute('aria-selected'), hash).toBe('true');
      expect($(expectedPanel).classList.contains('rti-role-hidden'), hash).toBe(false);
      if (expectPlaafpOpen) {
        expect($('rti-plaafp-preview').open, hash + ' opens PLAAFP preview').toBe(true);
      }
    }
  });

  it('organizes packets-district-console.html into 3 executive tabs with top 1-click demo, roving tabindex, hash deep-links, and 0 axe violations', async () => {
    const rawHtml = read('packets-district-console.html');
    const rawCss = read('packets-district-console.css');
    const rawJs = read('packets-district-console.js');

    // Strict CSP & hygiene invariants
    expect(rawHtml).not.toMatch(/<script(?![^>]*\bsrc=)/i);
    expect(rawHtml).not.toMatch(/\sstyle\s*=/i);
    expect(rawHtml).not.toMatch(/\son[a-z]+\s*=/i);
    expect(rawHtml.split('AlloFlow Packets').length - 1).toBe(1);
    expect(rawJs).not.toContain('AlloFlow Packets');
    expect(rawCss).toContain('.dc-tab-hidden');
    expect(rawCss).toContain('.dc-exec-tabs');

    const { d, w, $ } = bootDistrictConsole();
    expect($('file-count').textContent.trim()).toBe('sixteen');
    expect(d.querySelectorAll('script[src]')).toHaveLength(11);
    expect(1 + d.querySelectorAll('link[href], script[src]').length).toBe(16);
    expect(d.querySelectorAll('[style]')).toHaveLength(0);

    // Compact header + #dc-load-demo prominently outside collapsed #dc-source-fold
    expect($('dc-source-fold').open).toBe(false);
    expect($('dc-load-demo').closest('#dc-source-fold')).toBeNull();
    expect($('dc-load-demo').textContent.trim()).toBe('Try sample classes');
    expect($('dc-title').textContent).toBe('Class progress');
    expect($('dc-file-help').textContent).toContain('No district setup');
    expect($('dc-drop-files').multiple).toBe(true);
    expect($('dc-drop-files').labels[0].textContent).toMatch(/Open class files/);
    expect($('dc-source-fold').querySelector('a[href="packets-district-setup.html"]')).toBeTruthy();

    // 3 Clean Executive Tabs in exact order
    const tabList = $('dc-exec-tabs');
    expect(tabList.hidden).toBe(true);
    expect(tabList.getAttribute('role')).toBe('tablist');
    const tabs = [...tabList.querySelectorAll('[role="tab"]')];
    expect(tabs.map((t) => t.textContent.trim())).toEqual([
      'Class roster and groups',
      'Reading and math milestones',
      'District reports and growth',
    ]);

    // Show the teacher's class first.
    expect($('dc-exec-tab-triage').getAttribute('aria-selected')).toBe('true');
    expect($('dc-exec-tab-triage').tabIndex).toBe(0);
    expect($('dc-exec-tab-milestones').tabIndex).toBe(-1);
    expect($('dc-exec-panel-triage').classList.contains('dc-tab-hidden')).toBe(false);
    expect($('dc-exec-panel-milestones').classList.contains('dc-tab-hidden')).toBe(true);
    expect($('dc-exec-panel-rollup').classList.contains('dc-tab-hidden')).toBe(true);

    // Pre-demo axe-core audit: 0 violations
    expect(await runAxe(w, d), 'axe violations before demo').toEqual([]);

    // 1-click Sample School Demo load
    $('dc-load-demo').click();
    expect(tabList.hidden).toBe(false);
    expect($('dc-dashboard').hidden).toBe(false);
    expect($('dc-pulse-bar').hidden).toBe(false);
    const totals = () => [...$('dc-kpi-row').querySelectorAll('.dc-kpi-val')].map(n => n.textContent);
    expect($('dc-kpi-row').textContent).not.toMatch(/district|school/i);
    expect(totals()).toEqual(['5', '3', '1', '1']);
    $('dc-class-select').selectedIndex = 1;
    $('dc-class-select').dispatchEvent(new w.Event('change', { bubbles: true }));
    expect(totals()).toEqual(['4', '2', '2', '0']);
    $('dc-class-select').selectedIndex = 0;
    $('dc-class-select').dispatchEvent(new w.Event('change', { bubbles: true }));
    expect(d.querySelectorAll('#dc-skill-groups [data-skill-group]').length).toBeGreaterThanOrEqual(1);
    expect(d.querySelectorAll('#dc-student-tbody tr')).toHaveLength(5);
    const row = $('dc-student-tbody').rows[0];
    expect(row.cells[0].scope).toBe('row');
    expect(row.querySelector('[data-inspect-student]').getAttribute('aria-label')).toContain(row.cells[0].textContent);
    expect(Array.from(row.cells).slice(1, -1).map(c => c.dataset.column))
      .toEqual(Array.from($('dc-student-table').tHead.rows[0].cells).slice(1, -1).map(h => h.textContent.trim()));

    const details = row.querySelector('[data-inspect-student]');
    details.click();
    expect($('dc-student-drawer').hidden).toBe(false);
    $('dc-close-student').click();
    expect($('dc-student-drawer').hidden).toBe(true);
    expect(d.activeElement).toBe(details);

    // Roving-tabindex keyboard navigation on #dc-exec-tabs
    $('dc-exec-tab-triage').focus();
    $('dc-exec-tab-triage').dispatchEvent(new w.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
    expect(d.activeElement).toBe($('dc-exec-tab-milestones'));
    expect(totals()).toEqual(['9', '2', '56%', '4']);
    expect($('dc-exec-panel-milestones').classList.contains('dc-tab-hidden')).toBe(false);
    expect($('dc-exec-panel-triage').classList.contains('dc-tab-hidden')).toBe(true);
    expect($('dc-panel-school').hidden).toBe(false);
    expect(d.querySelectorAll('#dc-step-chart svg rect')).toHaveLength(16);

    $('dc-exec-tab-milestones').dispatchEvent(new w.KeyboardEvent('keydown', { key: 'End', bubbles: true, cancelable: true }));
    expect(d.activeElement).toBe($('dc-exec-tab-rollup'));
    expect(totals()).toEqual(['12', '2', '58%', '4']);
    expect($('dc-exec-panel-rollup').classList.contains('dc-tab-hidden')).toBe(false);
    expect($('dc-panel-district').hidden).toBe(false);
    expect($('dc-panel-growth').hidden).toBe(false);
    expect(d.querySelectorAll('#dc-district-tbody tr')).toHaveLength(2);
    expect(d.querySelectorAll('#dc-growth-summary .dc-kpi')).toHaveLength(4);
    expect($('dc-or-import-btn')).toBeTruthy();

    $('dc-exec-tab-rollup').dispatchEvent(new w.KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true, cancelable: true }));
    expect(d.activeElement).toBe($('dc-exec-tab-milestones'));

    $('dc-exec-tab-milestones').dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Home', bubbles: true, cancelable: true }));
    expect(d.activeElement).toBe($('dc-exec-tab-triage'));
    expect($('dc-exec-panel-triage').classList.contains('dc-tab-hidden')).toBe(false);

    // Runtime hashchange deep-linking (#milestones, #rollup, #pilot, #triage)
    w.location.hash = '#milestones';
    w.dispatchEvent(new w.Event('hashchange'));
    expect($('dc-exec-tab-milestones').getAttribute('aria-selected')).toBe('true');
    expect($('dc-exec-panel-milestones').classList.contains('dc-tab-hidden')).toBe(false);

    w.location.hash = '#rollup';
    w.dispatchEvent(new w.Event('hashchange'));
    expect($('dc-exec-tab-rollup').getAttribute('aria-selected')).toBe('true');
    expect($('dc-exec-panel-rollup').classList.contains('dc-tab-hidden')).toBe(false);

    w.location.hash = '#pilot';
    w.dispatchEvent(new w.Event('hashchange'));
    expect($('dc-exec-tab-rollup').getAttribute('aria-selected')).toBe('true');
    expect($('dc-panel-growth').hidden).toBe(false);
    expect(d.activeElement).toBe($('dc-panel-growth'));

    w.location.hash = '#triage';
    w.dispatchEvent(new w.Event('hashchange'));
    expect($('dc-exec-tab-triage').getAttribute('aria-selected')).toBe('true');
    expect($('dc-exec-panel-triage').classList.contains('dc-tab-hidden')).toBe(false);

    // Zero inline style attributes after dynamic rendering
    expect(d.querySelectorAll('[style]')).toHaveLength(0);

    // axe-core audit: 0 violations across all 3 executive tabs after demo load
    for (const tabId of ['dc-exec-tab-triage', 'dc-exec-tab-milestones', 'dc-exec-tab-rollup']) {
      $(tabId).click();
      const violations = await runAxe(w, d);
      expect(violations, 'axe violations on ' + tabId).toEqual([]);
    }
  }, 45000);

  it('starts a code roster without making up results and keeps practice time in the week recorded', async () => {
    const { w, $ } = bootDistrictConsole();
    const dc = w.AlloDistrictConsole;
    const csv = 'code,email\nOwl14,redacted@example.invalid\nFox07,redacted@example.invalid';
    expect(dc.parseDay1RosterText(csv, 'codes.csv').entries.map(e => e.code)).toEqual(['Owl14', 'Fox07']);
    expect(dc.parseDay1RosterText('first_name,email\nFirst,example@example.invalid', 'roster.csv').ok).toBe(false);
    $('dc-roster-codes').value = 'Owl14\nFox07\nOwl14';
    $('dc-roster-start-btn').click();
    expect($('dc-ready-codes').textContent).toBe('Owl14 · Fox07');
    expect($('dc-dashboard').hidden).toBe(true);
    const roster = JSON.stringify({ kind: 'alloflow-packets-class', name: 'Demo', students: [
      { code: 'OWL14', profile: { readingStep: 4, mathStep: 20 } },
    ] });
    const picker = $('dc-drop-files');
    Object.defineProperty(picker, 'files', { value: [{ name: 'roster.json', size: roster.length, text: async () => roster }] });
    picker.dispatchEvent(new w.Event('change'));
    await new Promise(r => w.setTimeout(r, 0));
    expect($('dc-start-reading').hash).toBe('#zen=1&roster=OWL14:4');
    expect($('dc-start-math').hash).toBe('#zen=1&roster=OWL14:20');
    $('dc-load-demo').click();
    expect($('dc-start-class').hidden).toBe(true);
    expect($('dc-start-reading').hasAttribute('href')).toBe(false);
    expect($('dc-ready-codes').textContent).toBe('');
    const day = n => {
      const d = new w.Date();
      d.setDate(d.getDate() - n);
      return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
    };
    const saved = { kind: 'alloflow-reading-pathway-backpack', currentStep: 3, learnerCode: 'Owl14',
      activeSeconds: 12000, weeklyLog: { [day(1)]: 120, [day(6)]: 180 } };
    const board = dc.buildLocalBoardFromSessions([saved, saved, { learner: 'Owl14', date: day(7), activeS: 420 },
      { learner: 'Owl14', date: day(-1), activeS: 200 }, { learner: 'Owl14', date: day(0), activeS: 12 },
      { learner: 'Owl14', activeS: 1000 }, { learner: 'Owl14', date: day(0), domain: 'typing', activeS: 600 },
      { learner: 'Owl14', date: day(0), activity: 'math_secondary_items', activeS: 120 }]);
    expect(board.classDashboards.local_drop.students[0].weeklySeries).toEqual([null, null, 7, 5]);
    expect(board.classDashboards.local_drop_math.students[0].weeklyMinutes).toBe(2);
  });

  it('checks a chosen class folder locally and discards an unfinished scan when the teacher switches views', async () => {
    let finish, delayed = false, scans = 0;
    const raw = JSON.stringify({ kind: 'alloflow-typing-practice-result', schemaVersion: 1, learner: 'Owl14',
      sessions: [{ date: '2026-11-20T10:00:00Z', drillId: 'lesson', wpm: 16, accuracyPct: 97, durationSec: 40 }] });
    const dir = { async *values() {
      scans++;
      yield { name: 'other.dat', kind: 'file', getFile() { throw new Error('unrelated file'); } };
      yield { name: 'drill.json', kind: 'file', getFile: async () => ({
        name: 'drill.json', size: raw.length, text: () => delayed ? new Promise(r => { finish = r; }) : Promise.resolve(raw),
      }) };
    } };
    const { w, $ } = bootDistrictConsole('', async opts => {
      expect(opts.mode).toBe('read');
      return dir;
    });
    const tick = () => new Promise(r => w.setTimeout(r, 10));
    $('dc-open-class-folder').click();
    await tick();
    expect($('dc-typing-rows').textContent).toContain('Owl14');
    delayed = true;
    $('dc-rescan-folder').click();
    await tick();
    expect(scans).toBe(2);
    $('dc-load-demo').click();
    finish(raw);
    await tick();
    expect($('dc-stop-folder').hidden).toBe(true);
    expect($('dc-typing-rows').textContent).toBe('');
    expect($('dc-dashboard').hidden).toBe(false);
  });

  it('limits the conference pack to the filtered class and keeps teacher credentials out of take-home cards', () => {
    const { w, $, downloads } = bootDistrictConsole('?via=school#hub=https://example.invalid/school&syncToken=PrivateToken');
    $('dc-load-demo').click();
    $('dc-roster-search').value = 'RiverFox4';
    $('dc-roster-search').dispatchEvent(new w.Event('input'));
    expect($('dc-student-tbody').rows).toHaveLength(1);
    $('dc-note-lang').value = 'es';
    const encoded = [];
    const makeQr = w.AlloPacketQrCrypto.qrMatrix;
    w.AlloPacketQrCrypto.qrMatrix = url => { encoded.push(url); return makeQr(url); };
    $('dc-export-conference-zip').click();
    expect($('dc-conference-status').textContent).toContain('ready for 1 learner');
    expect(downloads.at(-1).name).toBe('class-conference-pack-es.zip');
    const { parts, type } = downloads.at(-1).blob;
    expect(type).toBe('application/zip');
    const entries = w.AlloPacketZip.readZip(Buffer.concat(parts.map(p => Buffer.from(p))));
    expect(entries.every(e => e.crcOk)).toBe(true);
    const files = Object.fromEntries(entries.map(e => [e.name, new TextDecoder().decode(e.bytes)]));
    expect(files['00_Filtered_Roster_Summary.csv']).toContain('RiverFox4');
    expect(files['01_5Min_Small_Group_Reteach.html']).toContain('RiverFox4');
    expect(files['02_Take_Home_Cards_es.html']).toContain('<svg');
    expect(files['caregiver_notes/01_RiverFox4_caregiver_note_es.html']).toContain('lang="es"');
    expect(files['iep_briefs/01_RiverFox4_iep_mtss_brief.html']).toContain('48 min');
    expect(Object.values(files).join('\n')).not.toMatch(/CedarOwl2|MapleFinch3|PrivateToken|<script\b/);
    expect(encoded).toEqual(['https://packets.test/packets-pathway.html#step=4&student=RiverFox4&zen=1']);
    $('dc-download-parent-qr-sheet').click();
    expect(downloads.at(-1).blob.body).toBe(files['02_Take_Home_Cards_es.html']);
    $('dc-roster-search').value = 'no match';
    $('dc-roster-search').dispatchEvent(new w.Event('input'));
    $('dc-export-conference-zip').click();
    expect(downloads).toHaveLength(2);
    expect($('dc-conference-status').textContent).toMatch(/roster filter/);
  });

  it('uses the current 20-step math pathway in printable class reports and escapes learner codes', () => {
    const { w } = bootDistrictConsole();
    const reports = w.AlloPacketClassReports;
    const st = { domain: 'math', code: '<i>Arrow</i>', currentStep: 20, initialStep: 19, weeklyMinutes: 10 };
    expect(reports.stepsGained(st)).toBe(1);
    expect(reports.certificates([st])).toContain('Math Passport');
    expect(reports.learnerBrief(st)).toContain('Step 20');
    expect(reports.learnerBrief(st)).not.toContain('<i>Arrow</i>');
    expect(reports.stepsGained({ currentStep: 20 })).toBe(0);
  });

  it('adds files to the current class once and keeps the original open command available for switching classes', async () => {
    const { w, $ } = bootDistrictConsole();
    const first = { date: '2026-11-20T10:00:00Z', drillId: 'lesson', wpm: 14, accuracyPct: 92, durationSec: 50 };
    const next = { ...first, date: '2026-11-22T10:00:00Z', wpm: 18 };
    const load = async (id, sessions) => {
      const body = JSON.stringify({ kind: 'alloflow-typing-practice-result', schemaVersion: 1, learner: 'Practice A', sessions });
      const input = $(id);
      Object.defineProperty(input, 'files', { configurable: true, value: [{ name: 'typing.json', size: body.length, text: async () => body }] });
      input.dispatchEvent(new w.Event('change'));
      await new Promise(resolve => w.setTimeout(resolve, 0));
    };
    expect($('dc-local-exports').hidden).toBe(true);
    await load('dc-drop-files', [first]);
    expect($('dc-local-exports').hidden).toBe(false);
    await load('dc-add-files', [first, next]);
    expect($('dc-local-status').textContent).toContain('Loaded 2 sessions');
    expect($('dc-typing-rows').textContent).toContain('18');
    await load('dc-drop-files', [first]);
    expect($('dc-local-status').textContent).toContain('Loaded 1 session');
    expect($('dc-typing-rows').textContent).not.toContain('18');
    $('dc-load-demo').click();
    expect($('dc-local-exports').hidden).toBe(true);
  });

  it('adds to an open Backpack and keeps reading and math for the same code and save time separate', async () => {
    const { w, $ } = bootDistrictConsole();
    const initial = {
      kind: 'alloflow-reading-pathway-backpack', learnerCode: 'Fox17', currentStep: 3,
      updatedAt: '2026-12-20T09:00:00Z', weeklyLog: {},
    };
    const add = async (id, data) => {
      const input = $(id);
      const raw = JSON.stringify(data);
      Object.defineProperty(input, 'files', { configurable: true, value: [{ name: 'work.json', size: raw.length, text: async () => raw }] });
      input.dispatchEvent(new w.Event('change'));
      await new Promise(resolve => w.setTimeout(resolve, 0));
    };
    await add('dc-drop-files', initial);
    expect($('dc-local-exports').hidden).toBe(false);
    expect($('dc-save-snapshot').hidden).toBe(true);
    expect($('dc-handoff-to-results').hidden).toBe(true);
    expect($('dc-drop-files').labels[0].textContent).toContain('different class');
    await add('dc-add-files', initial);
    expect($('dc-local-status').textContent).toContain('Loaded 1 session');
    await add('dc-add-files', { ...initial, kind: 'alloflow-math-pathway-backpack', currentStep: 20 });
    expect($('dc-class-select').options).toHaveLength(2);
    expect($('dc-local-status').textContent).toContain('Loaded 2 sessions');
    await add('dc-add-files', { ...initial, learnerCode: 'Finch55' });
    expect($('dc-local-status').textContent).toContain('Loaded 3 sessions');
    expect($('dc-student-tbody').rows).toHaveLength(2);
    $('dc-load-demo').click();
    expect($('dc-drop-files').labels[0].textContent).toContain('Open class files');
    expect($('dc-local-exports').hidden).toBe(true);
  });

  it('sends STEM work to the detailed report without opening an empty reading dashboard', async () => {
    const { w, $ } = bootDistrictConsole();
    const input = JSON.stringify({
      kind: 'alloflow-packets-stem-session', learner: 'Fox07', toolId: 'circuit', toolTitle: 'Circuit Lab',
      milestonesDone: 2, milestonesTotal: 4, exportedAt: '2026-12-10T14:12:22Z',
    });
    const picker = $('dc-drop-files');
    Object.defineProperty(picker, 'files', { value: [{ name: 'circuit.json', size: input.length, text: async () => input }] });
    picker.dispatchEvent(new w.Event('change'));
    await new Promise(resolve => w.setTimeout(resolve, 0));
    expect($('dc-dashboard').hidden).toBe(true);
    expect($('dc-typing').hidden).toBe(true);
    expect($('dc-local-exports').hidden).toBe(false);
    expect($('dc-local-status').textContent).toContain('Review STEM work in Add up results');
  });

  it('keeps a saved typing drill out of reading minutes, including after reopening a results bundle', async () => {
    const { w, $ } = bootDistrictConsole();
    const reader = w.AlloPacketResults || w.AlloPacketResultsReader;
    const input = JSON.stringify({
      kind: 'alloflow-typing-practice-result', schemaVersion: 1, learner: 'Practice A',
      sessions: [
        { date: '2026-11-20T10:00:00Z', drillId: 'lesson', wpm: 14, accuracyPct: 92, durationSec: 50 },
        { date: '2026-11-21T10:00:00Z', drillId: 'lesson', wpm: 18, accuracyPct: 97, durationSec: 45 },
      ],
    });
    const { sessions } = await reader.read(input, { name: 'typing.json' });
    const saved = reader.makeBundle({ sessions, savedLocal: '2026-11-21T11:00:00Z' });
    const restored = reader.readBundle(saved);
    expect(restored.sessions).toHaveLength(2);
    expect(restored.sessions[1]).toMatchObject({ activity: 'typing_practice', typingMetrics: { wpm: 18, accuracyPct: 97 } });
    const body = JSON.stringify(saved);
    const picker = $('dc-drop-files');
    Object.defineProperty(picker, 'files', { value: [{ name: 'results-bundle.json', size: body.length, text: async () => body }] });
    picker.dispatchEvent(new w.Event('change'));
    await new Promise((resolve) => w.setTimeout(resolve, 0));
    expect($('dc-typing').open).toBe(true);
    expect($('dc-typing-rows').rows[0].cells[3].dataset.column).toBe('Words per minute');
    expect([...$('dc-typing-rows').querySelectorAll('tr > *')].map((n) => n.textContent))
      .toEqual(['Practice A', '2', '2026-11-21', '18', '97%']);
    expect($('dc-dashboard').hidden).toBe(true);
    $('dc-load-demo').click();
    expect($('dc-typing').hidden).toBe(true);
    expect($('dc-typing-rows').children).toHaveLength(0);
  });

  it('supports initial URL hash deep-links on packets-district-console.html (#triage, #milestones, #rollup, #pilot)', () => {
    const cases = [
      ['#triage', 'dc-exec-tab-triage', 'dc-exec-panel-triage'],
      ['#milestones', 'dc-exec-tab-milestones', 'dc-exec-panel-milestones'],
      ['#rollup', 'dc-exec-tab-rollup', 'dc-exec-panel-rollup'],
      ['#pilot', 'dc-exec-tab-rollup', 'dc-exec-panel-rollup'],
    ];
    for (const [hash, expectedTab, expectedPanel] of cases) {
      const { $ } = bootDistrictConsole(hash);
      expect($(expectedTab).getAttribute('aria-selected'), hash).toBe('true');
      expect($(expectedPanel).classList.contains('dc-tab-hidden'), hash).toBe(false);
    }
  });
});
