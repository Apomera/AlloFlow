import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { webcrypto } from 'node:crypto';
import { TextDecoder, TextEncoder } from 'node:util';
import { JSDOM } from 'jsdom';
import axe from 'axe-core';

const ROOT = resolve(__dirname, '..');
const read = (file) => readFileSync(resolve(ROOT, file), 'utf8');

function openSelPage(hash = '') {
  const dom = new JSDOM(read('packets-sel.html'), {
    runScripts: 'outside-only',
    pretendToBeVisual: true,
    url: 'https://packets.test/site/packets-sel.html' + hash,
  });
  const w = dom.window;
  const d = w.document;
  const downloads = [];
  w.Blob = class { constructor(parts, opts) { this.body = parts.join(''); this.type = opts && opts.type; } };
  w.URL.createObjectURL = (blob) => {
    downloads.push({ blob });
    return 'blob:sel-' + downloads.length;
  };
  w.URL.revokeObjectURL = () => {};
  w.HTMLAnchorElement.prototype.click = function () {
    if (downloads.length) downloads[downloads.length - 1].name = this.download;
  };
  for (const script of d.querySelectorAll('script[src]')) {
    w.eval(read(script.getAttribute('src')));
  }
  return { dom, w, d, $: (id) => d.getElementById(id), downloads };
}

function openQuizExportPage() {
  const dom = new JSDOM(read('packets-quiz-export.html'), {
    runScripts: 'outside-only',
    pretendToBeVisual: true,
    url: 'https://packets.test/site/packets-quiz-export.html',
  });
  const w = dom.window;
  const d = w.document;
  const downloads = [];
  w.Blob = class { constructor(parts, opts) { this.body = parts.join(''); this.type = opts && opts.type; } };
  w.URL.createObjectURL = (blob) => {
    downloads.push({ blob });
    return 'blob:quiz-' + downloads.length;
  };
  w.URL.revokeObjectURL = () => {};
  w.HTMLAnchorElement.prototype.click = function () {
    if (downloads.length) downloads[downloads.length - 1].name = this.download;
  };
  for (const script of d.querySelectorAll('script[src]')) {
    w.eval(read(script.getAttribute('src')));
  }
  return { dom, w, d, $: (id) => d.getElementById(id), downloads };
}

function openResultsPage() {
  const dom = new JSDOM(read('packets-results.html'), {
    runScripts: 'outside-only',
    pretendToBeVisual: true,
    url: 'https://packets.test/site/packets-results.html',
  });
  const w = dom.window;
  const d = w.document;
  const files = [];
  const downloads = [];
  const reached = [];
  w.TextEncoder = TextEncoder;
  w.TextDecoder = TextDecoder;
  Object.defineProperty(w.crypto, 'subtle', { configurable: true, value: webcrypto.subtle });
  for (const name of ['fetch', 'XMLHttpRequest', 'WebSocket', 'EventSource']) {
    w[name] = function () { reached.push(name); throw new Error(name + ' called'); };
  }
  w.navigator.sendBeacon = () => { reached.push('sendBeacon'); return false; };
  w.Blob = class { constructor(parts, opts) { this.body = parts.join(''); this.type = opts && opts.type; } };
  w.URL.createObjectURL = (blob) => { files.push(blob); return 'blob:results-' + files.length; };
  w.URL.revokeObjectURL = () => {};
  w.HTMLAnchorElement.prototype.click = function () {
    downloads.push({
      name: this.getAttribute('download'),
      body: files[files.length - 1].body,
      type: files[files.length - 1].type,
    });
  };
  w.HTMLElement.prototype.scrollIntoView = function () {};
  for (const script of d.querySelectorAll('script[src]')) {
    w.eval(read(script.getAttribute('src')));
  }
  const until = async (pred, label) => {
    for (let i = 0; i < 600; i++) {
      if (pred()) return;
      await new Promise((r) => setTimeout(r, 10));
    }
    throw new Error('Timed out waiting for ' + label);
  };
  return { dom, w, d, $: (id) => d.getElementById(id), downloads, reached, until };
}

describe('Wave D UX Simplification — SEL Role Tabs, Quiz 3-Step Flow & Results 1-Click Sample Heatmap', () => {
  it('organizes packets-sel.html into 3 accessible role tabs with roving-tabindex keyboard nav and zero inline styles', async () => {
    const rawHtml = read('packets-sel.html');
    expect(rawHtml).not.toMatch(/\sstyle\s*=/i);
    const page = openSelPage();
    try {
      const { d, w, $, downloads } = page;
      // Strict CSP, #file-count, and script count preserved
      expect($('file-count').textContent).toBe('eighteen');
      expect(d.querySelectorAll('script[src]')).toHaveLength(12);
      for (const sel of ['#sel-role-tabs', '#sel-advisory', '#sel-mtss-rollup', '#sel-cico-companion', '#sel-ppra-circles', '#sel-family-letters-card']) {
        expect(d.querySelector(sel).querySelectorAll('[style]'), sel).toHaveLength(0);
      }

      const tabList = $('sel-role-tabs');
      expect(tabList.getAttribute('role')).toBe('tablist');
      const tabs = [...tabList.querySelectorAll('[role="tab"]')];
      expect(tabs.map((t) => t.textContent.trim())).toEqual([
        'Teach Advisory',
        'Counselor MTSS & CICO',
        'Family PPRA, Calendar & Circles',
      ]);

      // Default Teach Advisory view hides Counselor MTSS CSV uploads & Family PPRA kit via CSS class
      expect($('sel-tab-advisory').getAttribute('aria-selected')).toBe('true');
      expect($('sel-tab-advisory').tabIndex).toBe(0);
      expect($('sel-tab-counselor').tabIndex).toBe(-1);
      expect($('sel-role-panel-advisory').classList.contains('sel-role-hidden')).toBe(false);
      expect($('sel-role-panel-counselor').classList.contains('sel-role-hidden')).toBe(true);
      expect($('sel-role-panel-family').classList.contains('sel-role-hidden')).toBe(true);
      expect($('sel-scope-fold').open).toBe(true);
      expect($('sel-advisory').querySelector('#sel-scope-band')).toBeTruthy();

      // Keyboard ArrowRight moves to Counselor MTSS & CICO and focuses tab
      $('sel-tab-advisory').focus();
      tabList.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
      expect(d.activeElement).toBe($('sel-tab-counselor'));
      expect($('sel-tab-counselor').getAttribute('aria-selected')).toBe('true');
      expect($('sel-role-panel-counselor').classList.contains('sel-role-hidden')).toBe(false);
      expect($('sel-role-panel-advisory').classList.contains('sel-role-hidden')).toBe(true);
      expect($('sel-mtss-fold').open).toBe(true);
      expect($('sel-cico-fold').open).toBe(true);

      // Clicking "Load Synthetic 12-Student School Cohort" works right inside Counselor tab
      const demoBtn = d.getElementById('mtss-load-demo');
      expect(demoBtn).toBeTruthy();
      demoBtn.click();
      expect(d.querySelectorAll('#mtss-cohort-body tr')).toHaveLength(12);

      // Keyboard End jumps to Family PPRA, Calendar & Circles
      tabList.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'End', bubbles: true }));
      expect(d.activeElement).toBe($('sel-tab-family'));
      expect($('sel-role-panel-family').classList.contains('sel-role-hidden')).toBe(false);
      expect($('sel-ppra-circles-fold').open).toBe(true);
      expect($('sel-family-lang').options).toHaveLength(12);
      expect($('sel-family-week').options).toHaveLength(30);

      // Downloading a 12-language family letter works directly from Family tab
      $('sel-family-lang').value = 'ar';
      $('sel-family-letter-dl').click();
      expect(downloads).toHaveLength(1);
      expect(downloads[0].name).toBe('family-letter-week-1-k-2-ar.html');
      expect(downloads[0].blob.body).toContain('dir="rtl"');

      // Keyboard Home returns cleanly to Teach Advisory
      tabList.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
      expect(d.activeElement).toBe($('sel-tab-advisory'));
      expect($('sel-role-panel-advisory').classList.contains('sel-role-hidden')).toBe(false);
      expect($('sel-role-panel-counselor').classList.contains('sel-role-hidden')).toBe(true);
      for (const sel of ['#sel-role-tabs', '#sel-advisory', '#sel-mtss-rollup', '#sel-cico-companion', '#sel-ppra-circles', '#sel-family-letters-card']) {
        expect(d.querySelector(sel).querySelectorAll('[style]'), sel).toHaveLength(0);
      }

      // Runtime hashchange to #ppra switches to Family PPRA tab and opens #sel-ppra-circles-fold
      w.location.hash = '#ppra';
      w.dispatchEvent(new w.Event('hashchange'));
      expect($('sel-tab-family').getAttribute('aria-selected')).toBe('true');
      expect($('sel-role-panel-family').classList.contains('sel-role-hidden')).toBe(false);
      expect($('sel-ppra-circles-fold').open).toBe(true);

      // axe-core a11y audit on role tablist & panels
      w.eval(axe.source);
      const axeRes = await w.axe.run(tabList, { rules: { 'color-contrast': { enabled: false } } });
      expect(axeRes.violations).toEqual([]);
    } finally {
      page.dom.window.close();
    }

    // Direct initial load with #ppra hash (pps-launch.html Door 3) auto-activates Family PPRA tab
    const ppraPage = openSelPage('#ppra');
    try {
      expect(ppraPage.$('sel-tab-family').getAttribute('aria-selected')).toBe('true');
      expect(ppraPage.$('sel-role-panel-family').classList.contains('sel-role-hidden')).toBe(false);
      expect(ppraPage.$('sel-role-panel-advisory').classList.contains('sel-role-hidden')).toBe(true);
      expect(ppraPage.$('sel-ppra-circles-fold').open).toBe(true);
    } finally {
      ppraPage.dom.window.close();
    }
  });

  it('organizes packets-quiz-export.html into a 3-step guided flow with 1 primary export bar and collapsed secondary disclosure', async () => {
    expect(read('packets-quiz-export.html')).not.toMatch(/\sstyle\s*=/i);
    const page = openQuizExportPage();
    try {
      const { d, w, $, downloads } = page;
      expect(d.querySelectorAll('script[src]')).toHaveLength(11);
      expect(d.querySelectorAll('[style]')).toHaveLength(0);

      const stepTabs = $('qe-step-tabs');
      expect(stepTabs.getAttribute('role')).toBe('tablist');
      const tabs = [...stepTabs.querySelectorAll('[role="tab"]')];
      expect(tabs).toHaveLength(3);
      expect($('qe-step-1').classList.contains('qe-step-hidden')).toBe(false);
      expect($('qe-step-2').classList.contains('qe-step-hidden')).toBe(true);
      expect($('qe-step-3').classList.contains('qe-step-hidden')).toBe(true);

      // Step 1: Pick a Ready Set (IM Grade 8 U6)
      $('qe-bank').open = true;
      $('qe-set-select').value = 'im-8-u6';
      $('qe-set-select').dispatchEvent(new w.Event('change'));
      $('qe-set-add').click();

      // Advance to Step 2: Preview & Translate
      $('qe-next-1').click();
      expect($('qe-tab-2').getAttribute('aria-selected')).toBe('true');
      expect($('qe-step-2').classList.contains('qe-step-hidden')).toBe(false);
      expect($('qe-step-1').classList.contains('qe-step-hidden')).toBe(true);
      expect($('qe-live-preview').textContent).toContain('5 questions');
      expect($('qe-live-preview').textContent).toContain('IM Grade 8');

      // Select Spanish home language banner & Form B shuffle
      $('qe-home-lang').value = 'es';
      $('qe-home-lang').dispatchEvent(new w.Event('change'));
      $('qe-shuffle').checked = true;
      $('qe-shuffle').dispatchEvent(new w.Event('change'));
      expect($('qe-live-preview').textContent).toContain('Form B');

      // Keyboard ArrowRight advances to Step 3: Export & Print
      $('qe-tab-2').focus();
      stepTabs.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
      expect(d.activeElement).toBe($('qe-tab-3'));
      expect($('qe-step-3').classList.contains('qe-step-hidden')).toBe(false);

      // Primary export bar has exactly the 2 primary actions; secondary actions live inside collapsed <details class="qe-more-exports">
      const primaryBtns = [...$('qe-primary-export-bar').querySelectorAll('button')].map((b) => b.id);
      expect(primaryBtns).toEqual(['qe-download-offline', 'qe-download-bubble']);
      const moreExports = $('qe-more-exports');
      expect(moreExports.tagName).toBe('DETAILS');
      expect(moreExports.classList.contains('qe-more-exports')).toBe(true);
      expect(moreExports.open).toBe(false);
      for (const id of ['qe-download-paper', 'qe-student-print', 'qe-download-docx', 'qe-download-zip', 'qe-export-csv', 'qe-export-aiken', 'qe-qr-fold', 'qe-class-pack-fold']) {
        expect(moreExports.contains($(id)), `expected #${id} inside #qe-more-exports`).toBe(true);
      }

      // Clicking primary Printable Bubble Sheet & Key works cleanly
      $('qe-download-bubble').click();
      expect(downloads).toHaveLength(1);
      expect(downloads[0].name).toContain('-bubble-sheet-and-key.html');
      expect(d.querySelectorAll('[style]')).toHaveLength(0);

      // axe-core a11y audit on 3-step quiz builder
      w.eval(axe.source);
      const axeRes = await w.axe.run(d.querySelector('section.strand'), { rules: { 'color-contrast': { enabled: false } } });
      expect(axeRes.violations).toEqual([]);
    } finally {
      page.dom.window.close();
    }
  });

  it('adds 1-click 15-student Sample Class Heatmap onboarding and 3-view triage bar on packets-results.html with zero PII or network calls', async () => {
    expect(read('packets-results.html')).not.toMatch(/\sstyle\s*=/i);
    const page = openResultsPage();
    try {
      const { d, w, $, downloads, reached, until } = page;
      expect(d.querySelectorAll('script[src]')).toHaveLength(9);
      expect(d.querySelectorAll('[style]')).toHaveLength(0);

      // #load-sample-class-btn is mounted right beside #choose in #state-empty
      const sampleBtn = $('load-sample-class-btn');
      expect(sampleBtn).toBeTruthy();
      expect(sampleBtn.textContent).toBe('Try 1-Click Sample Class Heatmap');
      expect(sampleBtn.parentElement).toBe($('choose').parentElement);

      // Click 1-click sample cohort button -> loads 15 synthetic students (STU-01..STU-15) across 6 CCSS/IM standards
      sampleBtn.click();
      await until(() => !$('state-results').hidden && !$('group-heatmap').hidden, 'sample class heatmap');

      expect($('state-empty').hidden).toBe(true);
      expect($('state-results').hidden).toBe(false);
      expect($('state-results').getAttribute('data-triage-view')).toBe('heatmap');
      expect($('sample-note').hidden).toBe(false);
      expect($('results-line').textContent).toContain('15 results from 15 students');

      // Heatmap renders all 15 pseudonymous students & 6 standards with Red/Yellow/Green bands
      const heatmap = $('group-heatmap');
      expect(heatmap.getAttribute('data-heatmap-mode')).toBe('standard');
      const studentLabels = [...heatmap.querySelectorAll('tbody tr:not([data-heatmap-summary-row]) th button')].map((b) => b.textContent);
      expect(studentLabels).toEqual([
        'STU-01', 'STU-02', 'STU-03', 'STU-04', 'STU-05',
        'STU-06', 'STU-07', 'STU-08', 'STU-09', 'STU-10',
        'STU-11', 'STU-12', 'STU-13', 'STU-14', 'STU-15',
      ]);
      const bands = new Set([...heatmap.querySelectorAll('button[data-heatmap-cell="1"]')].map((b) => b.getAttribute('data-heatmap-band')));
      expect(bands.has('green')).toBe(true);
      expect(bands.has('yellow')).toBe(true);
      expect(bands.has('red')).toBe(true);

      // 3-View Triage Bar keyboard nav & state switching
      const triageBar = $('results-triage-tabs');
      expect(triageBar.getAttribute('role')).toBe('tablist');
      const triageTabs = [...triageBar.querySelectorAll('[role="tab"]')];
      expect(triageTabs.map((t) => t.textContent.trim())).toEqual([
        'Class Mastery Heatmap',
        'Item Analysis & Reteach',
        'Gradebook & Admin Exports',
      ]);

      // ArrowRight -> Item Analysis & Reteach (auto-opens quiz item analysis disclosure)
      $('triage-tab-heatmap').focus();
      triageBar.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
      expect(d.activeElement).toBe($('triage-tab-reteach'));
      expect($('state-results').getAttribute('data-triage-view')).toBe('reteach');
      const analysisFold = $('group-table').querySelector('details[data-quiz-item-analysis="1"]');
      expect(analysisFold).toBeTruthy();
      expect(analysisFold.open).toBe(true);
      expect(analysisFold.textContent).toContain('CCSS.MATH.6.NS.A.1');

      // ArrowRight -> Gradebook & Admin Exports -> Infinite Campus CSV export has all 15 students & 6 standards
      triageBar.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
      expect(d.activeElement).toBe($('triage-tab-exports'));
      expect($('state-results').getAttribute('data-triage-view')).toBe('exports');
      $('save-ic-csv').click();
      const icDl = downloads.at(-1);
      expect(icDl.name).toMatch(/^sample-infinite-campus-gradebook__\d{4}-\d{2}-\d{2}\.csv$/);
      expect(icDl.body).toContain('"STU-01"');
      expect(icDl.body).toContain('"STU-15"');
      expect(icDl.body).toContain('"STD CCSS.MATH.6.RP.A.1 (%)"');
      expect(icDl.body).toContain('"STD CCSS.MATH.6.SP.B.5 (%)"');

      // Zero network calls & zero inline styles
      expect(reached).toEqual([]);
      expect(d.querySelectorAll('[style]')).toHaveLength(0);

      // axe-core a11y audit on 3-view triage bar & heatmap
      w.eval(axe.source);
      const axeRes = await w.axe.run(triageBar, { rules: { 'color-contrast': { enabled: false } } });
      expect(axeRes.violations).toEqual([]);
    } finally {
      page.dom.window.close();
    }
  });

  it('keeps all modified Wave D deliverables mirrored across desktop mirrors', () => {
    const deliverables = [
      'packets-sel.html',
      'packets-sel.js',
      'packets-sel.css',
      'packets-quiz-export.html',
      'packets_quiz_export.js',
      'packets-quiz-bank.css',
      'packets-results.html',
      'packets-results.js',
      'packets-results.css',
    ];
    const mirrors = ['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build']
      .filter((dir) => existsSync(resolve(ROOT, dir)));
    expect(mirrors.length).toBeGreaterThanOrEqual(2);
    for (const file of deliverables) {
      const src = readFileSync(resolve(ROOT, file));
      for (const dir of mirrors) {
        const dest = resolve(ROOT, dir, file);
        expect(existsSync(dest), `missing mirror ${dir}/${file}`).toBe(true);
        expect(readFileSync(dest).equals(src), `drift in ${dir}/${file}`).toBe(true);
      }
    }
  });
});
