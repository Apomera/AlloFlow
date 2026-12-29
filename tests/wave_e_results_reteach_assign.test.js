import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { createRequire } from 'node:module';
import { webcrypto } from 'node:crypto';
import { TextDecoder, TextEncoder } from 'node:util';
import { JSDOM } from 'jsdom';
import axe from 'axe-core';

const require = createRequire(import.meta.url);
const ROOT = resolve(__dirname, '..');
const read = (file) => readFileSync(resolve(ROOT, file), 'utf8');
const reader = require(resolve(ROOT, 'packets_results_reader.js'));

function makeTaggedCsv({ sid, learner, items, day = '2026-12-28' }) {
  const header = reader.COLUMNS.map((c) => reader.csvCell(c)).join(',');
  const rows = items.map((it, idx) => {
    const data = {
      format: reader.FORMAT,
      session_id: sid,
      packet_id: 'wave-e-mixed-check',
      packet_version: '1',
      form: 'A',
      mode: 'check',
      learner,
      started_local: day + 'T09:00:00-05:00',
      finished_local: day + 'T09:08:00-05:00',
      duration_s: '480',
      item_n: String(idx + 1),
      item_id: 'exit_ticket-0' + (idx + 1),
      activity: 'exit_ticket',
      activity_title: 'Mixed Standards Check',
      scored: '1',
      word: it.word || ('Question ' + (idx + 1)),
      target: it.target || 'A',
      responses: it.correct ? 'A' : 'B',
      correct: it.correct ? '1' : '0',
      first_try: it.correct ? '1' : '0',
      tries: '1',
      time_ms: '8000',
      supports: 'offline_quiz;std:' + it.std,
      flag: '',
    };
    return reader.COLUMNS.map((c) => reader.csvCell(data[c])).join(',');
  });
  return '\uFEFF' + [header, ...rows].join('\r\n') + '\r\n';
}

function openResultsPage() {
  const dom = new JSDOM(read('packets-results.html'), {
    runScripts: 'outside-only',
    pretendToBeVisual: true,
    url: 'https://packets.test/site/packets-results.html',
  });
  const w = dom.window;
  const d = w.document;
  const reached = [];
  w.TextEncoder = TextEncoder;
  w.TextDecoder = TextDecoder;
  Object.defineProperty(w.crypto, 'subtle', { configurable: true, value: webcrypto.subtle });
  for (const name of ['fetch', 'XMLHttpRequest', 'WebSocket', 'EventSource']) {
    w[name] = function () { reached.push(name); throw new Error(name + ' called'); };
  }
  w.navigator.sendBeacon = () => { reached.push('sendBeacon'); return false; };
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
  const file = (text, name) => new w.File([text], name, { type: 'text/csv', lastModified: Date.now() });
  const drop = async (files) => {
    const ev = new w.Event('drop', { bubbles: true, cancelable: true });
    ev.dataTransfer = { types: ['Files'], files };
    d.getElementById('main').dispatchEvent(ev);
    await until(() => /\bread[,.]/.test(d.getElementById('said').textContent), 'drop read');
    if (!d.getElementById('state-check').hidden) d.getElementById('show-results').click();
  };
  return { dom, w, d, $: (id) => d.getElementById(id), reached, until, file, drop };
}

function openQuizPage(hash = '', { withClipboard = true } = {}) {
  const dom = new JSDOM(read('packets-quiz-export.html'), {
    runScripts: 'outside-only',
    pretendToBeVisual: true,
    url: 'https://packets.test/site/packets-quiz-export.html' + hash,
  });
  const w = dom.window;
  const d = w.document;
  const copied = [];
  if (withClipboard) {
    Object.defineProperty(w.navigator, 'clipboard', {
      configurable: true,
      value: { writeText: (txt) => { copied.push(txt); return Promise.resolve(); } },
    });
  }
  for (const script of d.querySelectorAll('script[src]')) {
    w.eval(read(script.getAttribute('src')));
  }
  return { dom, w, d, $: (id) => d.getElementById(id), copied };
}

function openSelPage(hash = '', { withClipboard = true } = {}) {
  const dom = new JSDOM(read('packets-sel.html'), {
    runScripts: 'outside-only',
    pretendToBeVisual: true,
    url: 'https://packets.test/site/packets-sel.html' + hash,
  });
  const w = dom.window;
  const d = w.document;
  const copied = [];
  if (withClipboard) {
    Object.defineProperty(w.navigator, 'clipboard', {
      configurable: true,
      value: { writeText: (txt) => { copied.push(txt); return Promise.resolve(); } },
    });
  }
  for (const script of d.querySelectorAll('script[src]')) {
    w.eval(read(script.getAttribute('src')));
  }
  return { dom, w, d, $: (id) => d.getElementById(id), copied };
}

describe('Wave E — Closed-Loop Reteach Deep Links, Quiz #std= Receiver & Offline Vector QR Assign-to-Class', () => {
  it('exports buildReteachTargetForStandard on AlloPacketResults mapping Math, ELA, NGSS Science, and fallback codes', () => {
    expect(typeof reader.buildReteachTargetForStandard).toBe('function');

    // Math standards (K-8 CCSS, HS, SAT)
    for (const code of ['6.RP.A.1', '6.EE.B.7', '7.RP', '8.EE', 'HSA', 'HSF', 'HSG', 'HSS', 'SAT-MATH', '3.NF', '4.NBT', '5.NF', 'CCSS.MATH.6.RP.A.1']) {
      const target = reader.buildReteachTargetForStandard(code);
      expect(target, code).toEqual({
        href: './packets-math-pathway.html#std=' + encodeURIComponent(code),
        label: 'Launch Math Reteach',
        quizHref: './packets-quiz-export.html#std=' + encodeURIComponent(code),
      });
    }

    // ELA / Reading / Literacy standards
    for (const code of ['RL', 'RI', 'RF', 'L.', 'W.', 'RL.6.1', 'RI.8.2', 'CCSS.ELA.RL.6.1', 'CCSS.ELA-LITERACY.RI.9-10.4']) {
      const target = reader.buildReteachTargetForStandard(code);
      expect(target, code).toEqual({
        href: './packets-pathway.html#std=' + encodeURIComponent(code),
        label: 'Launch Reading Reteach',
        quizHref: './packets-quiz-export.html#std=' + encodeURIComponent(code),
      });
    }

    // Science / NGSS standards
    for (const code of ['MS-LS2-1', 'MS-PS1-2', 'HS-ESS3-4', 'HS-LS4-3', 'K-PS', '3-LS', '4-PS', '5-ESS', 'NGSS.MS-LS2-1']) {
      const target = reader.buildReteachTargetForStandard(code);
      expect(target, code).toEqual({
        href: './packets-stem-lab.html#std=' + encodeURIComponent(code),
        label: 'Launch STEM Investigation',
        quizHref: './packets-quiz-export.html#std=' + encodeURIComponent(code),
      });
    }

    // Fallback
    const custom = reader.buildReteachTargetForStandard('CUSTOM.UNIT.4');
    expect(custom).toEqual({
      href: './packets-quiz-export.html#std=CUSTOM.UNIT.4',
      label: 'Build Reteach Quiz',
      quizHref: './packets-quiz-export.html#std=CUSTOM.UNIT.4',
    });
  });

  it('renders 1-click Launch Reteach + Build Reteach Quiz links for every Red/Yellow standard on Sample Class Heatmap and mixed-domain CSV drops with zero axe violations', async () => {
    const page = openResultsPage();
    try {
      const { d, w, $, reached, until } = page;
      expect(d.querySelectorAll('script[src]')).toHaveLength(9);

      // 1-click 15-student Sample Class Heatmap works immediately with closed-loop reteach links
      $('load-sample-class-btn').click();
      await until(() => !$('state-results').hidden && !$('group-heatmap').hidden, 'sample class heatmap');

      const heatmapTargets = [...$('heatmap-top-targets').querySelectorAll('li[data-reteach-standard]')];
      expect(heatmapTargets.length).toBeGreaterThanOrEqual(3);
      for (const li of heatmapTargets) {
        const std = li.getAttribute('data-reteach-standard');
        const launch = li.querySelector('a[data-reteach-action="launch"]');
        const quiz = li.querySelector('a[data-reteach-action="quiz"]');
        expect(launch, std).toBeTruthy();
        expect(quiz, std).toBeTruthy();
        expect(launch.textContent).toContain('Launch Reteach');
        expect(quiz.textContent).toContain('Build Reteach Quiz');
        expect(launch.getAttribute('href')).toBe('./packets-math-pathway.html#std=' + encodeURIComponent(std));
        expect(quiz.getAttribute('href')).toBe('./packets-quiz-export.html#std=' + encodeURIComponent(std));
      }

      // Switch to Item Analysis & Reteach tab -> every Red (<60%) or Yellow (60-79%) standard row has 1-click links; Green (>=80%) has none
      $('triage-tab-reteach').click();
      const analysisFold = $('group-table').querySelector('details[data-quiz-item-analysis="1"]');
      expect(analysisFold.open).toBe(true);
      const stdRows = [...analysisFold.querySelectorAll('tbody tr[data-standard-code]')];
      expect(stdRows.length).toBe(6);
      const redYellowRows = stdRows.filter((r) => ['red', 'yellow'].includes(r.getAttribute('data-mastery-band')));
      const greenRows = stdRows.filter((r) => r.getAttribute('data-mastery-band') === 'green');
      expect(redYellowRows.length).toBeGreaterThan(0);
      for (const row of redYellowRows) {
        const std = row.getAttribute('data-standard-code');
        const launch = row.querySelector('a[data-reteach-action="launch"]');
        const quiz = row.querySelector('a[data-reteach-action="quiz"]');
        expect(launch).toBeTruthy();
        expect(quiz).toBeTruthy();
        expect(launch.getAttribute('href')).toBe('./packets-math-pathway.html#std=' + encodeURIComponent(std));
        expect(quiz.getAttribute('href')).toBe('./packets-quiz-export.html#std=' + encodeURIComponent(std));
      }
      for (const row of greenRows) {
        expect(row.querySelector('a[data-reteach-action]')).toBeNull();
      }

      expect(reached).toEqual([]);
      expect(d.querySelectorAll('[style]')).toHaveLength(0);

      w.eval(axe.source);
      const axeHeatmap = await w.axe.run($('group-heatmap'), { rules: { 'color-contrast': { enabled: false } } });
      expect(axeHeatmap.violations).toEqual([]);
      const axeAnalysis = await w.axe.run(analysisFold, { rules: { 'color-contrast': { enabled: false } } });
      expect(axeAnalysis.violations).toEqual([]);
    } finally {
      page.dom.window.close();
    }

    // Mixed Math + ELA + Science CSV drop routes each standard to its exact target app
    const mixedPage = openResultsPage();
    try {
      const csv1 = makeTaggedCsv({
        sid: 'mix-1',
        learner: 'BlueFox1',
        items: [
          { std: 'CCSS.MATH.6.EE.B.7', correct: false },
          { std: 'CCSS.ELA.RL.6.1', correct: false },
          { std: 'NGSS.MS-LS2-1', correct: false },
          { std: 'CCSS.MATH.3.NF.A.3', correct: true },
        ],
      });
      const csv2 = makeTaggedCsv({
        sid: 'mix-2',
        learner: 'RedOwl2',
        items: [
          { std: 'CCSS.MATH.6.EE.B.7', correct: true },
          { std: 'CCSS.ELA.RL.6.1', correct: false },
          { std: 'NGSS.MS-LS2-1', correct: true },
          { std: 'CCSS.MATH.3.NF.A.3', correct: true },
        ],
      });
      await mixedPage.drop([mixedPage.file(csv1, 'm1.csv'), mixedPage.file(csv2, 'm2.csv')]);

      const linksByStd = new Map();
      for (const li of mixedPage.$('heatmap-top-targets').querySelectorAll('li[data-reteach-standard]')) {
        linksByStd.set(li.getAttribute('data-reteach-standard'), {
          launch: li.querySelector('a[data-reteach-action="launch"]').getAttribute('href'),
          quiz: li.querySelector('a[data-reteach-action="quiz"]').getAttribute('href'),
        });
      }
      expect(linksByStd.get('CCSS.MATH.6.EE.B.7')).toEqual({
        launch: './packets-math-pathway.html#std=CCSS.MATH.6.EE.B.7',
        quiz: './packets-quiz-export.html#std=CCSS.MATH.6.EE.B.7',
      });
      expect(linksByStd.get('CCSS.ELA.RL.6.1')).toEqual({
        launch: './packets-pathway.html#std=CCSS.ELA.RL.6.1',
        quiz: './packets-quiz-export.html#std=CCSS.ELA.RL.6.1',
      });
      expect(linksByStd.get('NGSS.MS-LS2-1')).toEqual({
        launch: './packets-stem-lab.html#std=NGSS.MS-LS2-1',
        quiz: './packets-quiz-export.html#std=NGSS.MS-LS2-1',
      });
      expect(linksByStd.has('CCSS.MATH.3.NF.A.3')).toBe(false);
    } finally {
      mixedPage.dom.window.close();
    }
  });

  it('auto-filters the 660-item Quiz Bank on #std=<CODE> load & hashchange, shows dismissible #qe-reteach-banner, and opens Assign-to-Class modal with offline ISO 18004 vector SVG QR', async () => {
    const rawHtml = read('packets-quiz-export.html');
    expect(rawHtml).not.toMatch(/\sstyle\s*=/i);
    expect(rawHtml).not.toMatch(/\son[a-z]+\s*=/i);
    expect(rawHtml).not.toMatch(/<script(?![^>]*\bsrc=)/i);

    const page = openQuizPage('#std=CCSS.MATH.6.RP.A.1');
    try {
      const { d, w, $, copied } = page;
      expect(d.querySelectorAll('script[src]')).toHaveLength(11);
      expect(d.querySelectorAll('[style]')).toHaveLength(0);

      // Initial load with #std= jumps to Step 1, opens item bank, filters all 660 items, shows #qe-reteach-banner
      expect($('qe-tab-1').getAttribute('aria-selected')).toBe('true');
      expect($('qe-step-1').classList.contains('qe-step-hidden')).toBe(false);
      expect($('qe-bank').open).toBe(true);
      expect($('qe-bank-collection').value).toBe('all');
      expect($('qe-reteach-banner').hidden).toBe(false);
      expect($('qe-reteach-banner').textContent).toContain('Reteach Mode: Filtered to CCSS.MATH.6.RP.A.1');
      const itemsOnLoad = [...$('qe-bank-results').querySelectorAll('li.qe-bank-item')];
      expect(itemsOnLoad.length).toBeGreaterThan(0);

      // Move to Step 3, then fire hashchange with a prefix code (#std=6.EE) -> jumps back to Step 1 and filters matching 6.EE items
      $('qe-tab-3').click();
      expect($('qe-step-3').classList.contains('qe-step-hidden')).toBe(false);
      w.location.hash = '#std=6.EE';
      w.dispatchEvent(new w.Event('hashchange'));
      expect($('qe-tab-1').getAttribute('aria-selected')).toBe('true');
      expect($('qe-step-1').classList.contains('qe-step-hidden')).toBe(false);
      expect($('qe-reteach-banner').hidden).toBe(false);
      expect($('qe-reteach-banner').textContent).toContain('Reteach Mode: Filtered to 6.EE');
      expect($('qe-bank-matches').textContent).toMatch(/of \d+ questions/);
      expect($('qe-bank-results').querySelectorAll('li.qe-bank-item').length).toBeGreaterThan(0);

      // Also test hyphenated HS code (#std=HSA-REI) matches CCSS.MATH.HSA.REI.*
      w.location.hash = '#std=HSA-REI';
      w.dispatchEvent(new w.Event('hashchange'));
      expect($('qe-reteach-banner').textContent).toContain('Reteach Mode: Filtered to HSA-REI');
      expect($('qe-bank-results').querySelectorAll('li.qe-bank-item').length).toBeGreaterThan(0);

      // Open Assign to Class / QR modal while HSA-REI is active
      $('qe-assign-btn').click();
      const modal = $('qe-assign-modal');
      expect(modal.hidden).toBe(false);
      expect($('qe-assign-link-input').value).toBe('https://packets.test/site/packets-quiz-export.html#std=HSA-REI');

      // Pure-JS offline ISO/IEC 18004 vector <svg> QR rendered via createElementNS
      const qrSvg = $('qe-assign-qr-host').querySelector('svg.assign-qr-svg');
      expect(qrSvg).toBeTruthy();
      expect(qrSvg.namespaceURI).toBe('http://www.w3.org/2000/svg');
      expect(qrSvg.getAttribute('role')).toBe('img');
      expect(Number(qrSvg.getAttribute('data-qr-version'))).toBeGreaterThanOrEqual(1);
      expect(Number(qrSvg.getAttribute('data-qr-version'))).toBeLessThanOrEqual(4);
      expect(qrSvg.querySelector('rect')).toBeTruthy();
      expect(qrSvg.querySelector('path').getAttribute('d')).toMatch(/^M\d+ \d+h\d+v1h-\d+z/);

      // Fullscreen Board QR toggle & Escape step-down
      $('qe-assign-fullscreen').click();
      expect(modal.classList.contains('assign-modal-fullscreen')).toBe(true);
      expect($('qe-assign-fullscreen').getAttribute('aria-pressed')).toBe('true');
      modal.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      expect(modal.classList.contains('assign-modal-fullscreen')).toBe(false);
      expect(modal.hidden).toBe(false);

      // Copy Direct Link & Copy Google Classroom Blurb (zero PII)
      $('qe-assign-copy-link').click();
      await new Promise((r) => setTimeout(r, 10));
      expect(copied[0]).toBe('https://packets.test/site/packets-quiz-export.html#std=HSA-REI');

      $('qe-assign-copy-blurb').click();
      await new Promise((r) => setTimeout(r, 10));
      expect(copied[1]).toContain('HSA-REI');
      expect(copied[1]).toContain('code name only');
      expect(copied[1]).toContain('https://packets.test/site/packets-quiz-export.html#std=HSA-REI');

      // Zero inline styles & axe-core clean on Assign modal
      expect(d.querySelectorAll('[style]')).toHaveLength(0);
      w.eval(axe.source);
      const axeModal = await w.axe.run(modal, { rules: { 'color-contrast': { enabled: false } } });
      expect(axeModal.violations).toEqual([]);

      // Close modal via Escape -> focus returns to trigger
      modal.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      expect(modal.hidden).toBe(true);

      // Dismiss Reteach Mode banner
      $('qe-reteach-dismiss').click();
      expect($('qe-reteach-banner').hidden).toBe(true);
      expect($('qe-bank-collection').value).toBe('core');
    } finally {
      page.dom.window.close();
    }
  });

  it('adds 1-click Assign to Class / QR modal on packets-sel.html reflecting role/band with offline vector SVG QR, zero inline styles, and zero axe violations', async () => {
    const rawHtml = read('packets-sel.html');
    expect(rawHtml).not.toMatch(/\sstyle\s*=/i);
    expect(rawHtml).not.toMatch(/\son[a-z]+\s*=/i);
    expect(rawHtml).not.toMatch(/<script(?![^>]*\bsrc=)/i);

    const page = openSelPage();
    try {
      const { d, w, $, copied } = page;
      expect($('file-count').textContent).toBe('eighteen');
      expect(d.querySelectorAll('script[src]')).toHaveLength(12);
      expect($('sel-assign-btn').hasAttribute('style')).toBe(false);
      expect($('sel-assign-modal').querySelectorAll('[style]')).toHaveLength(0);

      // Advisory role with band 6-8 selected
      const scopeBand = $('sel-scope-band');
      expect(scopeBand).toBeTruthy();
      scopeBand.value = '6-8';
      scopeBand.dispatchEvent(new w.Event('change', { bubbles: true }));

      $('sel-assign-btn').click();
      const modal = $('sel-assign-modal');
      expect(modal.hidden).toBe(false);
      expect($('sel-assign-link-input').value).toBe('https://packets.test/site/packets-sel.html#advisory&band=6-8');

      const qrSvg = $('sel-assign-qr-host').querySelector('svg.assign-qr-svg');
      expect(qrSvg).toBeTruthy();
      expect(qrSvg.namespaceURI).toBe('http://www.w3.org/2000/svg');
      expect(Number(qrSvg.getAttribute('data-qr-version'))).toBeGreaterThanOrEqual(1);
      expect(Number(qrSvg.getAttribute('data-qr-version'))).toBeLessThanOrEqual(4);
      expect(qrSvg.querySelector('path').getAttribute('d')).toMatch(/^M\d+ \d+h\d+v1h-\d+z/);

      // Copy Link & Copy Google Classroom Blurb
      $('sel-assign-copy-link').click();
      await new Promise((r) => setTimeout(r, 10));
      expect(copied[0]).toBe('https://packets.test/site/packets-sel.html#advisory&band=6-8');

      $('sel-assign-copy-blurb').click();
      await new Promise((r) => setTimeout(r, 10));
      expect(copied[1]).toContain('Grades 6-8');
      expect(copied[1]).toContain('No account is needed');
      expect(copied[1]).toContain('https://packets.test/site/packets-sel.html#advisory&band=6-8');

      // Fullscreen toggle
      $('sel-assign-fullscreen').click();
      expect(modal.classList.contains('assign-modal-fullscreen')).toBe(true);
      expect($('sel-assign-fullscreen').getAttribute('aria-pressed')).toBe('true');

      // axe-core audit on SEL Assign modal
      expect(modal.hasAttribute('style')).toBe(false);
      expect(modal.querySelectorAll('[style]')).toHaveLength(0);
      w.eval(axe.source);
      const axeSelModal = await w.axe.run(modal, { rules: { 'color-contrast': { enabled: false } } });
      expect(axeSelModal.violations).toEqual([]);

      // Close modal, switch to Family PPRA tab, re-open -> link updates to #ppra&band=...
      $('sel-assign-close').click();
      expect(modal.hidden).toBe(true);
      $('sel-tab-family').click();
      $('sel-family-band').value = '3-5';
      $('sel-assign-btn').click();
      expect($('sel-assign-link-input').value).toBe('https://packets.test/site/packets-sel.html#ppra&band=3-5');
      expect($('sel-assign-blurb').value).toContain('PPRA');
      expect(modal.querySelectorAll('[style]')).toHaveLength(0);
    } finally {
      page.dom.window.close();
    }

    // Loading directly with #advisory&band=6-8 activates Advisory role and selects 6-8 band
    const deepSel = openSelPage('#advisory&band=6-8');
    try {
      expect(deepSel.$('sel-tab-advisory').getAttribute('aria-selected')).toBe('true');
      expect(deepSel.$('sel-scope-band').value).toBe('6-8');
    } finally {
      deepSel.dom.window.close();
    }
  });

  it('keeps zero external URLs in modified HTML/CSS files and mirrors all Wave E deliverables cleanly across desktop mirrors', () => {
    const htmlCssFiles = [
      'packets-results.html',
      'packets-results.css',
      'packets-quiz-export.html',
      'packets-quiz-bank.css',
      'packets-sel.html',
      'packets-sel.css',
    ];
    for (const f of htmlCssFiles) {
      const content = read(f);
      expect(content, f).not.toMatch(/https?:\/\//i);
    }

    const deliverables = [
      'packets_results_reader.js',
      'packets-results.html',
      'packets-results.js',
      'packets-results.css',
      'packets-quiz-export.html',
      'packets_quiz_export.js',
      'packets-quiz-bank.css',
      'packets-sel.html',
      'packets-sel.js',
      'packets-sel.css',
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
