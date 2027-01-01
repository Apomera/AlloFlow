import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { webcrypto } from 'node:crypto';
import { TextDecoder, TextEncoder } from 'node:util';
import { JSDOM } from 'jsdom';
import axe from 'axe-core';

const require = createRequire(import.meta.url);
const reader = require('../packets_results_reader.js');
const read = (file) => readFileSync(file, 'utf8');

function makeTaggedCsv({
  sid,
  learner,
  packetId = 'ngss-ecosystems-sheet',
  title = 'NGSS Ecosystems Exploration Sheet',
  mode = 'check',
  day = '2026-12-20',
  items = [],
}) {
  const header = reader.COLUMNS.map((c) => reader.csvCell(c)).join(',');
  const rows = items.map((it, idx) => {
    const data = {
      format: reader.FORMAT,
      session_id: sid,
      packet_id: packetId,
      packet_version: 'r1',
      form: 'A',
      mode,
      learner,
      started_local: day + 'T09:00:00-05:00',
      finished_local: day + 'T09:10:00-05:00',
      duration_s: '600',
      item_n: String(idx + 1),
      item_id: it.itemId || ('q-' + (idx + 1)),
      activity: it.activity || 'compiled_quiz',
      activity_title: it.activityTitle || title,
      scored: it.scored === false ? '0' : '1',
      word: it.word || ('Question ' + (idx + 1)),
      target: it.target || 'A',
      responses: it.responses != null ? it.responses : (it.correct ? 'A' : 'B'),
      correct: it.correct ? '1' : '0',
      first_try: it.firstTry === false ? '0' : (it.correct ? '1' : '0'),
      tries: String(it.tries || 1),
      time_ms: '4000',
      supports: it.supports || '',
      flag: it.flag || '',
    };
    return reader.COLUMNS.map((c) => reader.csvCell(data[c])).join(',');
  });
  const given = items.filter((it) => it.scored !== false).length;
  const right = items.filter((it) => it.scored !== false && it.correct).length;
  const acc = given ? Math.round((right / given) * 100) : 0;
  const firstTry = items.filter((it) => it.scored !== false && it.correct && it.firstTry !== false).length;
  const summary = ['#summary', sid, 'items_given=' + given, 'attempted=' + given, 'correct=' + right, 'first_try=' + firstTry, 'accuracy_pct=' + acc, 'title=' + title]
    .map((c) => reader.csvCell(c)).join(',');
  const score = mode === 'check'
    ? ['#score', sid, 'measure=compiled_quiz', 'score=' + right, 'score_unit=items_correct', 'completion=complete', 'elapsed_s=600']
      .map((c) => reader.csvCell(c)).join(',')
    : null;
  const lines = [header, ...rows, summary];
  if (score) lines.push(score);
  return '\uFEFF' + lines.join('\r\n') + '\r\n';
}

function openResultsPage(options = {}) {
  const dom = new JSDOM(read('packets-results.html'), {
    runScripts: 'outside-only',
    pretendToBeVisual: true,
    url: 'https://packets.test/site/packets-results.html',
  });
  const w = dom.window;
  const d = w.document;
  const page = { dom, w, d, files: [], downloads: [], reached: [], copied: [] };
  w.TextEncoder = TextEncoder;
  w.TextDecoder = TextDecoder;
  Object.defineProperty(w.crypto, 'subtle', { configurable: true, value: webcrypto.subtle });
  for (const name of ['fetch', 'XMLHttpRequest', 'WebSocket', 'EventSource']) {
    w[name] = function () { page.reached.push(name); throw new Error(name + ' was called'); };
  }
  w.navigator.sendBeacon = () => { page.reached.push('sendBeacon'); return false; };
  if (options.clipboard !== false) {
    Object.defineProperty(w.navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: (txt) => {
          page.copied.push(txt);
          return Promise.resolve();
        },
      },
    });
  }
  w.Blob = class { constructor(parts, opts) { this.body = parts.join(''); this.type = opts && opts.type; } };
  w.URL.createObjectURL = (blob) => { page.files.push(blob); return 'blob:https://packets.test/' + page.files.length; };
  w.URL.revokeObjectURL = () => {};
  w.HTMLAnchorElement.prototype.click = function () {
    page.downloads.push({
      name: this.getAttribute('download'),
      body: page.files[page.files.length - 1].body,
      type: page.files[page.files.length - 1].type,
    });
  };
  w.HTMLElement.prototype.scrollIntoView = function () {};
  for (const script of d.querySelectorAll('script[src]')) w.eval(read(script.getAttribute('src')));
  page.$ = (id) => d.getElementById(id);
  page.file = (text, name) => new w.File([text], name, { type: 'text/csv', lastModified: Date.now() });
  page.until = async (test, what) => {
    for (let i = 0; i < 1500; i++) {
      if (test()) return;
      await new Promise((r) => setTimeout(r, 10));
    }
    throw new Error('Timed out waiting for ' + what);
  };
  page.drop = async (files) => {
    const event = new w.Event('drop', { bubbles: true, cancelable: true });
    event.dataTransfer = { types: ['Files'], files };
    page.$('main').dispatchEvent(event);
    await page.until(() => /\bread[,.]/.test(page.$('said').textContent), 'files to be read');
    if (!page.$('state-check').hidden && !page.$('show-results').hidden) {
      page.$('show-results').click();
    }
  };
  return page;
}

describe('buildClassResultsHeatmap (pure reader helper)', () => {
  it('maps exact mastery bands with accessible non-color symbols and labels', () => {
    expect(reader.heatmapBandFor(100)).toMatchObject({ key: 'green', label: 'Mastery', symbol: '\u2713' });
    expect(reader.heatmapBandFor(80)).toMatchObject({ key: 'green', label: 'Mastery', symbol: '\u2713' });
    expect(reader.heatmapBandFor(79)).toMatchObject({ key: 'yellow', label: 'Approaching', symbol: '\u25D0' });
    expect(reader.heatmapBandFor(60)).toMatchObject({ key: 'yellow', label: 'Approaching', symbol: '\u25D0' });
    expect(reader.heatmapBandFor(59)).toMatchObject({ key: 'red', label: 'Reteach', symbol: '\u2715' });
    expect(reader.heatmapBandFor(0)).toMatchObject({ key: 'red', label: 'Reteach', symbol: '\u2715' });
    expect(reader.heatmapBandFor(null)).toMatchObject({ key: 'gray', label: 'Not yet observed', symbol: '\u2014' });
    expect(reader.heatmapBandFor(undefined)).toMatchObject({ key: 'gray', label: 'Not yet observed', symbol: '\u2014' });
  });

  it('builds Student x Standard matrix from std:* tags across Quizzes, NGSS Exploration Sheets, and STEM Cases with zero PII', async () => {
    const s1 = (await reader.read(makeTaggedCsv({
      sid: 's-heron',
      learner: 'BlueHeron7',
      items: [
        { word: 'Food web trophic energy', correct: true, supports: 'offline_quiz;std:NGSS.MS-LS2-1;dok:2' },
        { word: 'Carrying capacity shift', correct: true, supports: 'offline_quiz;std:NGSS.MS-LS2-1;dok:3' },
        { word: 'Chemical reaction evidence', correct: true, supports: 'stem_case;std:NGSS.MS-PS1-2;dok:2' },
        { word: 'Equivalent fractions model', correct: false, supports: 'offline_quiz;std:CCSS.MATH.3.NF.A.3;dok:2' },
        { word: 'Compare fraction bars', correct: true, supports: 'offline_quiz;std:CCSS.MATH.3.NF.A.3;dok:2' },
        { word: 'Open reflection prompt', correct: false, scored: false, supports: 'std:NGSS.MS-LS2-1' },
      ],
    }), { name: 'heron.csv' })).sessions[0];

    const s2 = (await reader.read(makeTaggedCsv({
      sid: 's-fox',
      learner: 'RedFox3',
      items: [
        { word: 'Food web trophic energy', correct: false, supports: 'offline_quiz;std:NGSS.MS-LS2-1;dok:2' },
        { word: 'Carrying capacity shift', correct: false, supports: 'offline_quiz;std:NGSS.MS-LS2-1;dok:3' },
        { word: 'Chemical reaction evidence', correct: true, supports: 'stem_case;std:NGSS.MS-PS1-2;dok:2' },
        { word: 'Chemical reaction mass', correct: false, supports: 'stem_case;std:NGSS.MS-PS1-2;dok:2' },
        { word: 'Chemical reaction temp', correct: true, supports: 'stem_case;std:NGSS.MS-PS1-2;dok:2' },
      ],
    }), { name: 'fox.csv' })).sessions[0];

    const s3 = (await reader.read(makeTaggedCsv({
      sid: 's-owl',
      learner: 'GrayOwl4',
      items: [
        { word: 'Food web trophic energy', correct: true, supports: 'offline_quiz;std:NGSS.MS-LS2-1;dok:2' },
        { word: 'Carrying capacity shift', correct: true, supports: 'offline_quiz;std:NGSS.MS-LS2-1;dok:3' },
        { word: 'Chemical reaction evidence', correct: true, supports: 'stem_case;std:NGSS.MS-PS1-2;dok:2' },
        { word: 'Equivalent fractions model', correct: true, supports: 'offline_quiz;std:CCSS.MATH.3.NF.A.3;dok:2' },
      ],
    }), { name: 'owl.csv' })).sessions[0];

    // Attach decoy PII fields to confirm buildClassResultsHeatmap never exposes them.
    s1.email = 'real.student@school.edu';
    s1.fullName = 'Jane Realname';

    const hm = reader.buildClassResultsHeatmap([s1, s2, s3], {
      mode: 'auto',
      standardLabels: {
        'NGSS.MS-LS2-1': 'Resource availability and populations',
        'NGSS.MS-PS1-2': 'Evidence of chemical change',
      },
    });

    expect(hm.hasData).toBe(true);
    expect(hm.hasStandards).toBe(true);
    expect(hm.mode).toBe('standard');
    expect(hm.columns.map((c) => c.id)).toEqual(['CCSS.MATH.3.NF.A.3', 'NGSS.MS-LS2-1', 'NGSS.MS-PS1-2']);
    expect(hm.rows.map((r) => r.studentCode)).toEqual(['BlueHeron7', 'GrayOwl4', 'RedFox3']);
    expect(JSON.stringify(hm)).not.toMatch(/real\.student@school\.edu|Jane Realname/);

    // Check BlueHeron7 cells: CCSS 50% (red), MS-LS2-1 100% (green, unscored item ignored), MS-PS1-2 100% (green)
    const heron = hm.rows.find((r) => r.studentCode === 'BlueHeron7');
    expect(heron.cells.map((c) => [c.columnId, c.pct, c.band, c.symbol])).toEqual([
      ['CCSS.MATH.3.NF.A.3', 50, 'red', '\u2715'],
      ['NGSS.MS-LS2-1', 100, 'green', '\u2713'],
      ['NGSS.MS-PS1-2', 100, 'green', '\u2713'],
    ]);

    // Check RedFox3 cells: CCSS not observed (gray), MS-LS2-1 0% (red), MS-PS1-2 67% (yellow)
    const fox = hm.rows.find((r) => r.studentCode === 'RedFox3');
    expect(fox.cells.map((c) => [c.columnId, c.pct, c.band, c.symbol])).toEqual([
      ['CCSS.MATH.3.NF.A.3', null, 'gray', '\u2014'],
      ['NGSS.MS-LS2-1', 0, 'red', '\u2715'],
      ['NGSS.MS-PS1-2', 67, 'yellow', '\u25D0'],
    ]);
    expect(fox.cells[0].ariaLabel).toBe('RedFox3 on CCSS.MATH.3.NF.A.3: Not yet observed');
    expect(fox.cells[2].ariaLabel).toBe('RedFox3 on NGSS.MS-PS1-2: 67%, 2 of 3 right, Approaching');

    // Per-column class mastery %
    const colById = Object.fromEntries(hm.columns.map((c) => [c.id, c]));
    expect(colById['CCSS.MATH.3.NF.A.3']).toMatchObject({ observedStudents: 2, masteryCount: 1, reteachCount: 1, notObservedCount: 1, classMasteryPct: 50, band: 'red' });
    expect(colById['NGSS.MS-LS2-1']).toMatchObject({ observedStudents: 3, masteryCount: 2, reteachCount: 1, classMasteryPct: 67, band: 'yellow', description: 'Resource availability and populations' });
    expect(colById['NGSS.MS-PS1-2']).toMatchObject({ observedStudents: 3, masteryCount: 2, approachingCount: 1, reteachCount: 0, classMasteryPct: 67, band: 'yellow' });

    // Top Reteach Targets sorted: Red students first (tie broken by lowest classMasteryPct), then Yellow-only
    expect(hm.topReteachTargets.map((t) => t.id)).toEqual(['CCSS.MATH.3.NF.A.3', 'NGSS.MS-LS2-1', 'NGSS.MS-PS1-2']);
    expect(hm.reteachRoster[0]).toMatchObject({
      targetId: 'CCSS.MATH.3.NF.A.3',
      reteachStudents: ['BlueHeron7'],
      approachingStudents: [],
      allStudents: ['BlueHeron7'],
    });
    expect(hm.reteachRoster[2]).toMatchObject({
      targetId: 'NGSS.MS-PS1-2',
      reteachStudents: [],
      approachingStudents: ['RedFox3'],
      allStudents: ['RedFox3'],
    });

    // Reteach-only filter removes all-green GrayOwl4
    const reteachOnly = reader.buildClassResultsHeatmap([s1, s2, s3], { mode: 'standard', reteachOnly: true });
    expect(reteachOnly.rows.map((r) => r.studentCode)).toEqual(['BlueHeron7', 'RedFox3']);
    expect(reteachOnly.totalStudents).toBe(3);

    // By Activity and By Question modes work on the same data
    const byAct = reader.buildClassResultsHeatmap([s1, s2, s3], { mode: 'activity' });
    expect(byAct.mode).toBe('activity');
    expect(byAct.columns.length).toBe(1);
    const byQ = reader.buildClassResultsHeatmap([s1, s2, s3], { mode: 'question' });
    expect(byQ.mode).toBe('question');
    expect(byQ.columns.length).toBeGreaterThanOrEqual(5);
  });

  it('guards formula-injection payloads in plain-text and CSV reteach exports and blocks prototype pollution', () => {
    const hostileRows = [
      { learner: '=SUM(A1)', supports: 'std:NGSS.HS-ESS3-4', correct: false },
      { learner: '+cmd|calc', supports: 'std:NGSS.HS-ESS3-4', correct: true },
      { learner: '+cmd|calc', supports: 'std:NGSS.HS-ESS3-4', correct: true },
      { learner: '+cmd|calc', supports: 'std:NGSS.HS-ESS3-4', correct: false },
      { learner: '-2+3', supports: 'std:NGSS.HS-ESS3-4', correct: false },
      { learner: '@IMPORTXML("x")', supports: 'std:__proto__', correct: false },
      { learner: '__proto__', supports: 'std:NGSS.HS-ESS3-4', correct: false },
    ];
    const hm = reader.buildClassResultsHeatmap(hostileRows, { mode: 'standard' });
    expect(({}).polluted).toBeUndefined();
    expect(hm.columns.map((c) => c.id)).toEqual(['NGSS.HS-ESS3-4']);

    const txt = reader.classResultsHeatmapReteachText(hm);
    expect(txt).toContain("'=SUM(A1)");
    expect(txt).toContain("'+cmd|calc");
    expect(txt).toContain("'-2+3");

    const csv = reader.classResultsHeatmapReteachCsv(hm);
    expect(csv.charCodeAt(0)).toBe(0xFEFF);
    expect(csv).toContain("'=SUM(A1)");
    expect(csv).toContain("'+cmd|calc");
    expect(csv).not.toMatch(/,"=SUM/);
  });
});

describe('Class Mastery Heatmap UI in packets-results.html', () => {
  it('keeps drill percentages out of question scores and hands measured keys to practice', async () => {
    const page = openResultsPage();
    try {
      const drill = {
        kind: 'alloflow-typing-practice-result', schemaVersion: 1, learner: 'SeaFinch',
        slowestKeys: [{ key: 'f', ewmaMs: 605 }, { key: 'j', ewmaMs: 920 }],
        sessions: [{ date: '2026-12-20T15:00:00Z', drillId: 'lesson', drillName: 'F and J',
          wpm: 44, accuracyPct: 92, durationSec: 30, errors: 9, charsTyped: 110 }],
      };
      const json = new page.w.File([JSON.stringify(drill)], 'typing.json', { type: 'application/json' });
      await page.drop([json]);
      const group = page.$('group-typing-summary');
      expect(group.textContent).toContain('92%');
      expect(group.textContent).toContain('920');
      expect(group.textContent).toContain('605');
      expect(page.$('group-heatmap').hidden).toBe(true);
      const link = group.querySelector('a[href*="packets-typing.html"]');
      const args = new URLSearchParams(link.hash.slice(1));
      expect(args.get('student')).toBe('SeaFinch');
      expect(args.get('focusKeys')).toBe('j,f');
      const quiz = makeTaggedCsv({
        sid: 'fractions-2', learner: 'SeaFinch', title: 'Fractions Check', packetId: 'fractions-check-2',
        items: [{ word: 'One half', correct: true }, { word: 'Three quarters', correct: false }],
      });
      await page.drop([page.file(quiz, 'fractions.csv')]);
      const table = page.$('group-heatmap');
      expect(table.hidden).toBe(false);
      expect(table.textContent).toContain('Fractions Check');
      expect(table.textContent).toContain('50%');
      expect(table.textContent).not.toMatch(/Typing Practice|F and J/);
      expect(page.$('group-typing-summary').textContent).toContain('92%');
    } finally {
      page.dom.window.close();
    }
  });

  it('renders heatmap automatically on CSV drop, supports toggles, reteach filter, keyboard navigation, copy/CSV export, print classes, and passes axe-core', async () => {
    const page = openResultsPage();
    try {
      const csvA = makeTaggedCsv({
        sid: 'ui-1',
        learner: 'BlueHeron7',
        title: 'Casco Bay Water Quality Case',
        packetId: 'stem-case-casco-bay',
        items: [
          { word: 'Nitrogen runoff trend', correct: true, supports: 'stem_case;std:NGSS.MS-LS2-1' },
          { word: 'Algal bloom oxygen drop', correct: true, supports: 'stem_case;std:NGSS.MS-LS2-1' },
          { word: 'Salinity density model', correct: false, supports: 'stem_case;std:NGSS.MS-PS1-2' },
          { word: 'Reaction products', correct: false, supports: 'stem_case;std:NGSS.MS-PS1-2' },
        ],
      });
      const csvB = makeTaggedCsv({
        sid: 'ui-2',
        learner: 'GreenTurtle2',
        title: 'Casco Bay Water Quality Case',
        packetId: 'stem-case-casco-bay',
        items: [
          { word: 'Nitrogen runoff trend', correct: true, supports: 'stem_case;std:NGSS.MS-LS2-1' },
          { word: 'Algal bloom oxygen drop', correct: true, supports: 'stem_case;std:NGSS.MS-LS2-1' },
          { word: 'Salinity density model', correct: true, supports: 'stem_case;std:NGSS.MS-PS1-2' },
          { word: 'Reaction products', correct: true, supports: 'stem_case;std:NGSS.MS-PS1-2' },
        ],
      });
      const csvC = makeTaggedCsv({
        sid: 'ui-3',
        learner: '=EvilCode',
        title: 'Casco Bay Water Quality Case',
        packetId: 'stem-case-casco-bay',
        items: [
          { word: 'Nitrogen runoff trend', correct: true, supports: 'stem_case;std:NGSS.MS-LS2-1' },
          { word: 'Algal bloom oxygen drop', correct: false, supports: 'stem_case;std:NGSS.MS-LS2-1' },
          { word: 'Salinity density model', correct: true, supports: 'stem_case;std:NGSS.MS-PS1-2' },
          { word: 'Reaction products', correct: true, supports: 'stem_case;std:NGSS.MS-PS1-2' },
          { word: 'Conservation check', correct: false, supports: 'stem_case;std:NGSS.MS-PS1-2' },
        ],
      });

      await page.drop([
        page.file(csvA, 'casco-heron.csv'),
        page.file(csvB, 'casco-turtle.csv'),
        page.file(csvC, 'casco-evil.csv'),
      ]);

      const host = page.$('group-heatmap');
      expect(host.hidden).toBe(false);
      expect(host.getAttribute('data-heatmap-mode')).toBe('standard');
      expect(page.$('heatmap-mode-standard').getAttribute('aria-pressed')).toBe('true');
      expect(page.$('heatmap-mode-activity').getAttribute('aria-pressed')).toBe('false');

      // Table cells have accessible non-color symbols, aria-labels, and print-safe .dynamic-outcome (not .btn)
      const cells = [...host.querySelectorAll('button[data-heatmap-cell="1"]')];
      expect(cells.length).toBe(6);
      for (const btn of cells) {
        expect(btn.classList.contains('dynamic-outcome')).toBe(true);
        expect(btn.classList.contains('btn')).toBe(false);
        expect(btn.getAttribute('aria-label')).toMatch(/on NGSS\.MS-/);
      }

      // Keyboard navigation & focus readout
      cells[0].focus();
      expect(page.$('heatmap-cell-detail').textContent).toContain(cells[0].getAttribute('aria-label'));
      cells[0].dispatchEvent(new page.w.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
      expect(page.d.activeElement).toBe(cells[1]);
      cells[1].dispatchEvent(new page.w.KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
      expect(page.d.activeElement).toBe(cells[3]);

      // Toggle "Show Reteach Needs Only": hides GreenTurtle2 (100% across all standards)
      const reteachBox = page.$('heatmap-reteach-only');
      reteachBox.checked = true;
      reteachBox.dispatchEvent(new page.w.Event('change', { bubbles: true }));
      const filteredStudents = [...host.querySelectorAll('tbody tr:not([data-heatmap-summary-row]) th button')].map((b) => b.textContent);
      expect(filteredStudents).toEqual(['=EvilCode', 'BlueHeron7']);

      // Uncheck filter -> restores all 3 students
      page.$('heatmap-reteach-only').checked = false;
      page.$('heatmap-reteach-only').dispatchEvent(new page.w.Event('change', { bubbles: true }));
      expect(host.querySelectorAll('tbody tr:not([data-heatmap-summary-row])')).toHaveLength(3);

      // Toggle By Activity / Check and By Question
      page.$('heatmap-mode-activity').click();
      expect(host.getAttribute('data-heatmap-mode')).toBe('activity');
      expect(host.textContent).toContain('Casco Bay Water Quality Case');
      page.$('heatmap-mode-question').click();
      expect(host.getAttribute('data-heatmap-mode')).toBe('question');
      expect(host.querySelectorAll('thead th').length).toBeGreaterThanOrEqual(7);
      page.$('heatmap-mode-standard').click();

      // 1-click Copy Reteach Groups (with formula-injection guarding)
      page.$('heatmap-copy-reteach').click();
      await page.until(() => page.copied.length === 1, 'clipboard copy');
      expect(page.copied[0]).toContain("'=EvilCode");
      expect(page.copied[0]).toContain('BlueHeron7');
      expect(page.copied[0]).toContain('NGSS.MS-PS1-2');

      // 1-click Download Reteach CSV (UTF-8 BOM + formula-injection guarding)
      page.$('heatmap-download-reteach-csv').click();
      const csvDl = page.downloads.at(-1);
      expect(csvDl.name).toMatch(/^reteach-groups__\d{4}-\d{2}-\d{2}\.csv$/);
      expect(csvDl.body.charCodeAt(0)).toBe(0xFEFF);
      expect(csvDl.body).toContain("'=EvilCode");

      // Require the complete ordered list of local scripts, including the delivered reader.
      expect([...page.d.scripts].map((script) => script.getAttribute('src'))).toEqual([
        'packets-page.js', 'packets_guided_reader.js', 'packets_handoff.js', 'packets_station_bilingual.js',
        'packets_runtime/packets_results_reader.js', 'packets_math_instruction.js', 'packets_results_math_ui.js',
        'packets_followup.js', 'packets_studio_helpers.js', 'packets_at_report.js', 'packets_iep_family.js',
        'packets_plaafp.js', 'packets-results.js',
      ]);
      expect(page.$('single-return')).toBeNull();
      expect(page.reached).toEqual([]);

      // axe-core accessibility check on the rendered Class Mastery Heatmap inside JSDOM
      // (color-contrast disabled only because jsdom does not compute CSS layout/rendering)
      page.w.eval(axe.source);
      const axeResults = await page.w.axe.run(host, {
        rules: {
          'color-contrast': { enabled: false },
        },
      });
      expect(axeResults.violations).toEqual([]);
    } finally {
      page.dom.window.close();
    }
  });

  it('shows words, questions and retries before import controls for one vocabulary return', async () => {
    const page = openResultsPage();
    try {
      const meaning = { activity: 'vocab_meaning', activityTitle: 'Word to meaning', word: 'magnet' };
      const gap = { activity: 'vocab_gap', activityTitle: 'Fill the blank' };
      const csv = makeTaggedCsv({
        sid: 'word-review', learner: 'Birch17', title: 'Science', packetId: 'vocab-science', mode: 'practice',
        items: [
          { ...meaning, correct: true },
          { ...gap, word: 'magnet', correct: true, firstTry: false, tries: 2, responses: 'B | A' },
          { ...gap, word: 'pull', correct: false },
        ],
      });
      await page.drop([page.file(csv, 'science.csv')]);
      const card = page.$('single-return');
      expect(card.querySelector('h3').textContent).toContain('2 words, 3 questions');
      expect([...card.querySelectorAll('.return-number')].map((stat) => stat.textContent)).toEqual(['1 of 3', '1', '1']);
      expect(card.textContent).toContain('1 missed question');
      expect(card.nextElementSibling.classList.contains('results-tools')).toBe(true);
      const totals = page.d.querySelector('[data-heatmap-summary-row]');
      expect(totals.textContent).toContain('0 of 1');
      card.querySelector('button').click();
      expect(page.$('view-learner').hidden).toBe(false);
      expect(page.d.activeElement).toBe(page.$('learner-title'));
    } finally {
      page.dom.window.close();
    }
  });

  it('defaults to By Activity / Check when no std:* tags exist and falls back to a copy textarea when clipboard is unavailable', async () => {
    const page = openResultsPage({ clipboard: false });
    try {
      const csvNoStd = makeTaggedCsv({
        sid: 'nostd-1',
        learner: 'GoldFinch5',
        title: 'Fractions Check',
        packetId: 'fractions-check-1',
        items: [
          { word: '1/2 + 1/4', correct: true, supports: '' },
          { word: '2/3 - 1/6', correct: false, supports: '' },
          { word: '3/4 + 1/4', correct: false, supports: '' },
        ],
      });
      await page.drop([page.file(csvNoStd, 'fractions.csv')]);

      const host = page.$('group-heatmap');
      expect(host.hidden).toBe(false);
      expect(host.getAttribute('data-heatmap-mode')).toBe('activity');
      expect(page.$('heatmap-mode-activity').getAttribute('aria-pressed')).toBe('true');

      // Switching to By Standard explains std:* tags and provides a 1-click switch back
      page.$('heatmap-mode-standard').click();
      expect(host.textContent).toContain('No standard tags (std:*)');
      const backBtn = [...host.querySelectorAll('button')].find((b) => b.textContent.includes('Switch to By Activity / Check'));
      expect(backBtn).toBeTruthy();
      backBtn.click();
      expect(host.getAttribute('data-heatmap-mode')).toBe('activity');

      // Clipboard unavailable -> fallback textarea opens with reteach group text
      page.$('heatmap-copy-reteach').click();
      const box = page.$('heatmap-copy-box');
      expect(box.hidden).toBe(false);
      const area = box.querySelector('textarea');
      expect(area.value).toContain('GoldFinch5');
      expect(area.value).toContain('Fractions Check');
    } finally {
      page.dom.window.close();
    }
  });
});
