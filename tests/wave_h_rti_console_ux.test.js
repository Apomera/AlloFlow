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

function bootDistrictConsole(hash = '') {
  const dom = new JSDOM(read('packets-district-console.html'), {
    runScripts: 'outside-only',
    pretendToBeVisual: true,
    url: 'https://packets.test/packets-district-console.html' + hash,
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
    expect($('file-count').textContent.trim()).toBe('twenty-two');
    expect(d.querySelectorAll('script[src]')).toHaveLength(17);
    expect(1 + d.querySelectorAll('link[href], script[src]').length).toBe(22);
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
    expect($('file-count').textContent.trim()).toBe('thirteen');
    expect(d.querySelectorAll('script[src]')).toHaveLength(8);
    expect(1 + d.querySelectorAll('link[href], script[src]').length).toBe(13);
    expect(d.querySelectorAll('[style]')).toHaveLength(0);

    // Compact header + #dc-load-demo prominently outside collapsed #dc-source-fold
    expect($('dc-source-fold').open).toBe(false);
    expect($('dc-load-demo').closest('#dc-source-fold')).toBeNull();
    expect($('dc-load-demo').textContent.trim()).toBe('Load Sample School Demo');

    // 3 Clean Executive Tabs in exact order
    const tabList = $('dc-exec-tabs');
    expect(tabList.getAttribute('role')).toBe('tablist');
    const tabs = [...tabList.querySelectorAll('[role="tab"]')];
    expect(tabs.map((t) => t.textContent.trim())).toEqual([
      'Building Triage & 5-Min DI Queue',
      'K–12 Reading & Math Milestones',
      'District Rollup, OneRoster 1.1 & ESSA Pilot Growth',
    ]);

    // Default tab: Building Triage & 5-Min DI Queue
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
    expect($('dc-dashboard').hidden).toBe(false);
    expect($('dc-pulse-bar').hidden).toBe(false);
    expect(d.querySelectorAll('#dc-skill-groups [data-skill-group]').length).toBeGreaterThanOrEqual(1);
    expect(d.querySelectorAll('#dc-student-tbody tr')).toHaveLength(5);

    // Roving-tabindex keyboard navigation on #dc-exec-tabs
    $('dc-exec-tab-triage').focus();
    $('dc-exec-tab-triage').dispatchEvent(new w.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
    expect(d.activeElement).toBe($('dc-exec-tab-milestones'));
    expect($('dc-exec-panel-milestones').classList.contains('dc-tab-hidden')).toBe(false);
    expect($('dc-exec-panel-triage').classList.contains('dc-tab-hidden')).toBe(true);
    expect($('dc-panel-school').hidden).toBe(false);
    expect(d.querySelectorAll('#dc-step-chart svg rect')).toHaveLength(16);

    $('dc-exec-tab-milestones').dispatchEvent(new w.KeyboardEvent('keydown', { key: 'End', bubbles: true, cancelable: true }));
    expect(d.activeElement).toBe($('dc-exec-tab-rollup'));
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
