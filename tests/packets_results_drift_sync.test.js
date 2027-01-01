import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createRequire } from 'node:module';
import { webcrypto } from 'node:crypto';
import { TextDecoder, TextEncoder } from 'node:util';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = resolve(__dirname, '..');
const reader = require(resolve(ROOT, 'packets_runtime/packets_results_reader.js'));
const read = (file) => readFileSync(resolve(ROOT, file), 'utf8');

function makeExitTicketCsv({ code, sid, items, day = '2026-12-27' }) {
  const header = reader.COLUMNS.join(',');
  const rows = items.map((it, idx) => {
    const data = {
      format: reader.FORMAT,
      session_id: sid,
      packet_id: 'exit-ticket-u4',
      packet_version: '1',
      form: 'offline-quiz',
      mode: 'check',
      learner: code,
      started_local: day + 'T10:00:00',
      finished_local: day + 'T10:05:00',
      duration_s: '300',
      item_n: String(idx + 1),
      item_id: 'exit_ticket-0' + (idx + 1),
      activity: 'exit_ticket',
      activity_title: 'Quick Check',
      scored: it.scored === false ? '0' : '1',
      word: it.word,
      target: it.target || '',
      responses: it.response != null ? it.response : '',
      correct: it.correct ? '1' : '0',
      first_try: it.firstTry === false ? '0' : (it.correct ? '1' : '0'),
      tries: it.response === '' ? '0' : '1',
      time_ms: '15000',
      supports: it.supports || 'offline_quiz;csv_quote_v1',
      flag: it.correct ? '' : 'review',
    };
    return reader.COLUMNS.map((c) => reader.csvCell(data[c])).join(',');
  });
  return [header, ...rows].join('\r\n');
}

function openResultsPage() {
  const dom = new JSDOM(read('packets-results.html'), {
    runScripts: 'outside-only',
    pretendToBeVisual: true,
    url: 'https://packets.test/site/packets-results.html',
  });
  const w = dom.window;
  const d = w.document;
  const page = { dom, w, d, files: [], downloads: [], reached: [] };
  w.TextEncoder = TextEncoder;
  w.TextDecoder = TextDecoder;
  Object.defineProperty(w.crypto, 'subtle', { configurable: true, value: webcrypto.subtle });
  for (const name of ['fetch', 'XMLHttpRequest', 'WebSocket', 'EventSource']) {
    w[name] = function () { page.reached.push(name); throw new Error(name + ' was called'); };
  }
  w.navigator.sendBeacon = () => { page.reached.push('sendBeacon'); return false; };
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

describe('Drift reconciliation: quizItemAnalysisReport & infiniteCampusGradebookCsv', () => {
  it('computes p-value item difficulty, distractor psychometrics, standards rollup, and check-mode focus alerts', () => {
    const s1 = reader.readCsv(makeExitTicketCsv({
      code: 'BlueOtter',
      sid: 'ic-sid-1',
      items: [
        { word: 'Solve: x + 9 = 24', target: '15', response: '15', correct: true, supports: 'offline_quiz;std:CCSS.MATH.6.EE.B.7;csv_quote_v1' },
        { word: 'What is 1/2 + 1/4?', target: '3/4', response: '3/4', correct: true, supports: 'offline_quiz;std:CCSS.MATH.5.NF.A.1;csv_quote_v1' },
      ],
    })).sessions[0];
    const s2 = reader.readCsv(makeExitTicketCsv({
      code: 'RedFox',
      sid: 'ic-sid-2',
      items: [
        { word: 'Solve: x + 9 = 24', target: '15', response: '33', correct: false, supports: 'offline_quiz;std:CCSS.MATH.6.EE.B.7;tab_leaves:2;hidden_s:14;csv_quote_v1' },
        { word: 'What is 1/2 + 1/4?', target: '3/4', response: '3/4', correct: true, supports: 'offline_quiz;std:CCSS.MATH.5.NF.A.1;csv_quote_v1' },
      ],
    })).sessions[0];
    const s3 = reader.readCsv(makeExitTicketCsv({
      code: 'GrayOwl',
      sid: 'ic-sid-3',
      items: [
        { word: 'Solve: x + 9 = 24', target: '15', response: '33', correct: false, supports: 'offline_quiz;std:CCSS.MATH.6.EE.B.7;csv_quote_v1' },
        { word: 'What is 1/2 + 1/4?', target: '3/4', response: '2/6', correct: false, supports: 'offline_quiz;std:CCSS.MATH.5.NF.A.1;csv_quote_v1' },
      ],
    })).sessions[0];

    const report = reader.quizItemAnalysisReport([s1, s2, s3]);
    expect(report.hasData).toBe(true);
    expect(report.studentCount).toBe(3);
    expect(report.sessionCount).toBe(3);
    expect(report.items).toHaveLength(2);

    // Item 1: 1/3 right -> pValue 0.33, top distractor "33" picked by 2/3 (67%)
    expect(report.items[0]).toMatchObject({
      standard: 'CCSS.MATH.6.EE.B.7',
      pValue: 0.33,
      pctCorrect: 33,
      attempted: 3,
      correct: 1,
    });
    expect(report.items[0].topDistractor).toMatchObject({ response: '33', count: 2, pct: 67, isCorrect: false });

    // Item 2: 2/3 right -> pValue 0.67
    expect(report.items[1]).toMatchObject({
      standard: 'CCSS.MATH.5.NF.A.1',
      pValue: 0.67,
      pctCorrect: 67,
    });

    // Standards sorted lowest mastery first
    expect(report.byStandard[0]).toMatchObject({
      standard: 'CCSS.MATH.6.EE.B.7',
      masteryPct: 33,
      masteryBand: 'Reteach',
      studentsMastered: 1,
      studentsTotal: 3,
    });
    expect(report.byStandard[1]).toMatchObject({
      standard: 'CCSS.MATH.5.NF.A.1',
      masteryPct: 67,
      masteryBand: 'Approaching',
      studentsMastered: 2,
      studentsTotal: 3,
    });

    // Focus alerts
    expect(report.focusAlerts).toEqual([
      expect.objectContaining({ learner: 'RedFox', tabLeaves: 2, hiddenS: 14 }),
    ]);
  });

  it('exports Infinite Campus Gradebook CSV with headers, score scaling, mastery bands, and full formula-injection neutralization (=, +, -, @, tab, CR)', () => {
    const s1 = reader.readCsv(makeExitTicketCsv({
      code: 'BlueOtter',
      sid: 'ic-g-1',
      items: [
        { word: 'Q1', target: '15', response: '15', correct: true, supports: 'offline_quiz;std:CCSS.MATH.6.EE.B.7' },
        { word: 'Q2', target: '3/4', response: '3/4', correct: true, supports: 'offline_quiz;std:CCSS.MATH.5.NF.A.1' },
      ],
    })).sessions[0];
    const s2 = reader.readCsv(makeExitTicketCsv({
      code: 'RedFox',
      sid: 'ic-g-2',
      items: [
        { word: 'Q1', target: '15', response: '33', correct: false, supports: 'offline_quiz;std:CCSS.MATH.6.EE.B.7;tab_leaves:2;hidden_s:14' },
        { word: 'Q2', target: '3/4', response: '3/4', correct: true, supports: 'offline_quiz;std:CCSS.MATH.5.NF.A.1' },
      ],
    })).sessions[0];

    const icCsv = reader.infiniteCampusGradebookCsv([s1, s2], { assignmentName: 'Unit 4 Quick Check' });
    expect(icCsv.charCodeAt(0)).toBe(0xFEFF);
    expect(icCsv).toContain('"Student Code","Assignment","Points Earned","Points Possible","Percentage","Mastery Level","Standards Covered","Completion Date","Tab Leaves (Check Mode)","Supports / Notes","STD CCSS.MATH.5.NF.A.1 (%)","STD CCSS.MATH.6.EE.B.7 (%)"');
    expect(icCsv).toContain('"BlueOtter","Unit 4 Quick Check","2","2","100%","Mastery"');
    expect(icCsv).toContain('"RedFox","Unit 4 Quick Check","1","2","50%","Reteach"');
    expect(icCsv).toContain('Hidden 14s');

    // Score scaling with pointsPossible
    const scaled = reader.infiniteCampusGradebookCsv([s2], { assignmentName: 'Scaled Check', pointsPossible: 10 });
    expect(scaled).toContain('"RedFox","Scaled Check","5","10","50%","Reteach"');

    // Formula-injection guards across =, +, -, @, leading tab, and leading CR
    const hostileSessions = [
      { learner: '=SUM(A1)', title: '=HYPERLINK("x")', date: '2026-12-27', summary: { correct: 1, given: 2 }, items: [] },
      { learner: '+cmd|calc', title: '+1+1', date: '2026-12-27', summary: { correct: 2, given: 2 }, items: [] },
      { learner: '-2+3', title: '-10', date: '2026-12-27', summary: { correct: 0, given: 2 }, items: [] },
      { learner: '@IMPORTXML("x")', title: '@SUM', date: '2026-12-27', summary: { correct: 1, given: 1 }, items: [] },
      { learner: '\t=1+1', title: '\tTabTitle', date: '2026-12-27', summary: { correct: 1, given: 1 }, items: [] },
      { learner: '\r=1+1', title: '\rCrTitle', date: '2026-12-27', summary: { correct: 1, given: 1 }, items: [] },
    ];
    const guardedCsv = reader.infiniteCampusGradebookCsv(hostileSessions);
    expect(guardedCsv).toContain('"\'=SUM(A1)"');
    expect(guardedCsv).toContain('"\'=HYPERLINK(""x"")"');
    expect(guardedCsv).toContain('"\'+cmd|calc"');
    expect(guardedCsv).toContain('"\'-2+3"');
    expect(guardedCsv).toContain('"\'@IMPORTXML(""x"")"');
    expect(guardedCsv).toContain('"\'\t=1+1"');
    expect(guardedCsv).toContain('"\'\r=1+1"');
    expect(guardedCsv).not.toMatch(/\r\n"[=+\-@\t\r]/);
  });

  it('renders Quiz Item Analysis and wires #save-ic-csv in packets-results.html alongside the Class Mastery Heatmap without regressing script count or zero network', async () => {
    const page = openResultsPage();
    try {
      const csv1 = makeExitTicketCsv({
        code: 'BlueOtter',
        sid: 'ui-ic-1',
        items: [
          { word: 'Solve: x + 9 = 24', target: '15', response: '15', correct: true, supports: 'offline_quiz;std:CCSS.MATH.6.EE.B.7' },
          { word: 'What is 1/2 + 1/4?', target: '3/4', response: '3/4', correct: true, supports: 'offline_quiz;std:CCSS.MATH.5.NF.A.1' },
        ],
      });
      const csv2 = makeExitTicketCsv({
        code: '=EvilStudent',
        sid: 'ui-ic-2',
        items: [
          { word: 'Solve: x + 9 = 24', target: '15', response: '33', correct: false, supports: 'offline_quiz;std:CCSS.MATH.6.EE.B.7;tab_leaves:1;hidden_s:9' },
          { word: 'What is 1/2 + 1/4?', target: '3/4', response: '3/4', correct: true, supports: 'offline_quiz;std:CCSS.MATH.5.NF.A.1' },
        ],
      });

      await page.drop([
        page.file(csv1, 'otter.csv'),
        page.file(csv2, 'evil.csv'),
      ]);

      // Class Mastery Heatmap still rendered and functional
      const heatmap = page.$('group-heatmap');
      expect(heatmap.hidden).toBe(false);
      expect(heatmap.getAttribute('data-heatmap-mode')).toBe('standard');
      expect(heatmap.querySelector('[data-heatmap-table="1"]')).toBeTruthy();

      // Quiz Item Analysis disclosure rendered in #group-table
      const analysisFold = page.$('group-table').querySelector('details[data-quiz-item-analysis="1"]');
      expect(analysisFold).toBeTruthy();
      expect(analysisFold.textContent).toContain('Item analysis, distractors & standards');
      expect(analysisFold.textContent).toContain('CCSS.MATH.6.EE.B.7');
      expect(analysisFold.textContent).toContain('33 (1, 50%)');
      expect(analysisFold.textContent).toContain('Check-mode focus notes');

      // Export Infinite Campus Gradebook CSV button downloads guarded CSV
      const icBtn = page.$('save-ic-csv');
      expect(icBtn).toBeTruthy();
      icBtn.click();
      const dl = page.downloads.at(-1);
      expect(dl.name).toMatch(/^infinite-campus-gradebook__\d{4}-\d{2}-\d{2}\.csv$/);
      expect(dl.body.charCodeAt(0)).toBe(0xFEFF);
      expect(dl.body).toContain('"Student Code","Assignment","Points Earned"');
      expect(dl.body).toContain('"\'=EvilStudent"');
      expect(dl.body).toContain('"STD CCSS.MATH.6.EE.B.7 (%)"');

      // Exact script count and zero network invariant preserved
    expect(Array.from(page.d.scripts, s => s.getAttribute('src'))).toEqual([
      'packets-page.js', 'packets_guided_reader.js', 'packets_handoff.js', 'packets_station_bilingual.js',
      'packets_runtime/packets_results_reader.js', 'packets_math_instruction.js', 'packets_results_math_ui.js',
      'packets_followup.js', 'packets_studio_helpers.js', 'packets_at_report.js', 'packets_iep_family.js',
      'packets_plaafp.js', 'packets-results.js'
    ]);
      expect(page.reached).toEqual([]);
    } finally {
      page.dom.window.close();
    }
  });

  it('keeps packets_results_reader.js, packets-results.html, and packets-results.js synchronized with desktop mirrors', () => {
    for (const file of ['packets_results_reader.js', 'packets_runtime/packets_results_reader.js', 'packets-results.html', 'packets-results.js']) {
      const rootBuf = readFileSync(resolve(ROOT, file));
      for (const dir of ['desktop/web-app/public', 'desktop/web-app/build']) {
        const mirrorBuf = readFileSync(resolve(ROOT, dir, file));
        expect(mirrorBuf.equals(rootBuf), `${dir}/${file} matches root`).toBe(true);
      }
    }
  });
});
