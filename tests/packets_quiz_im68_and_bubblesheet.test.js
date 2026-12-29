import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const quiz = require('../packets_quiz_export.js');
const bank = require('../packets_quiz_bank.js');
const verifyCore = require('../packets_verify_core.js');
const reader = require('../packets_results_reader.js');
const read = (f) => readFileSync(f, 'utf8');

function openTeacherPage() {
  const { window: w } = new JSDOM(read('packets-quiz-export.html'), {
    runScripts: 'outside-only',
    url: 'https://class.example/packets-quiz-export.html',
  });
  const d = w.document;
  const downloads = [];
  w.URL.createObjectURL = (blob) => {
    downloads.push(blob);
    return 'blob:bubble';
  };
  w.HTMLAnchorElement.prototype.click = function () {
    downloads.lastName = this.download;
  };
  for (const script of d.querySelectorAll('script[src]')) {
    w.eval(read(script.getAttribute('src')));
  }
  const get = (id) => d.getElementById(id);
  get('qe-bank').open = true;
  return { w, d, get, downloads };
}

describe('Grade 6–8 IM Checkpoints (90 items, 660 total) & Printable Bubble Sheet', () => {
  it('ships 18 Grade 6–8 IM checkpoint sets (90 items) lifting total bank from 570 to 660 with balanced keys and zero duplicates', () => {
    expect(bank.length).toBe(290);
    expect(bank.imCheckpoints).toHaveLength(32);
    expect(bank.imItems).toHaveLength(160);
    expect(bank.im68Checkpoints).toHaveLength(18);
    expect(bank.im68Items).toHaveLength(90);
    expect(bank.imK8Checkpoints).toHaveLength(50);
    expect(bank.imK8Items).toHaveLength(250);
    expect(bank.classifySets).toHaveLength(30);
    expect(bank.classifyItems).toHaveLength(120);
    expect(bank.sets).toHaveLength(80);
    expect(bank.allItems).toHaveLength(660);
    expect(bank.totalCount).toBe(660);

    const byGrade = { 6: 0, 7: 0, 8: 0 };
    const positions = [0, 0, 0, 0];
    for (const cp of bank.im68Checkpoints) {
      expect(['6', '7', '8']).toContain(cp.grade);
      expect(cp.collection).toBe('im-68');
      expect(cp.items).toHaveLength(5);
      byGrade[cp.grade] += 1;
      const setPos = cp.items.map((row) => {
        const parsed = quiz.readFormLines(row.line);
        expect(parsed.error, row.id).toBe('');
        const it = parsed.items[0];
        expect(it.options).toHaveLength(4);
        const idx = it.options.indexOf(it.correct);
        expect(idx, row.id).toBeGreaterThanOrEqual(0);
        positions[idx] += 1;
        return idx;
      });
      expect(new Set(setPos).size, cp.id).toBeGreaterThanOrEqual(3);
    }
    expect(byGrade).toEqual({ 6: 6, 7: 6, 8: 6 });
    expect(Math.max(...positions) - Math.min(...positions)).toBeLessThanOrEqual(2);

    // Zero duplicate IDs or prompts across the entire 660-item bank
    const ids = new Set();
    const prompts = new Set();
    for (const row of bank.allItems) {
      expect(ids.has(row.id), `duplicate id ${row.id}`).toBe(false);
      ids.add(row.id);
      const it = quiz.parseFormLines(row.line)[0];
      expect(prompts.has(it.prompt), `duplicate prompt ${row.id}`).toBe(false);
      prompts.add(it.prompt);
    }
    expect(ids.size).toBe(660);
    expect(prompts.size).toBe(660);
  });

  it('independently verifies mathematical accuracy across all 18 Grade 6–8 IM checkpoints', () => {
    const answerOf = (id) => {
      const row = bank.im68Items.find((r) => r.id === id);
      expect(row, id).toBeTruthy();
      return quiz.parseFormLines(row.line)[0].correct;
    };
    const checks = {
      // Grade 6
      'IM.6.U1-1': `${9 * 6} cm²`,
      'IM.6.U1-2': `${0.5 * 8 * 5} m²`,
      'IM.6.U1-3': `${6 * 4 + 0.5 * 6 * 3} cm²`,
      'IM.6.U1-4': `${6 * 4 * 4} in²`,
      'IM.6.U1-5': `${2 * (5 * 3 + 5 * 2 + 3 * 2)} cm²`,
      'IM.6.U2-1': `${(12 / 3) * 4} cups`,
      'IM.6.U2-2': `${45 / 3} mph`,
      'IM.6.U2-3': `${(15 / 5) * 2} cups`,
      'IM.6.U2-4': `${25 * 0.6} students`,
      'IM.6.U3-1': String((3 / 2) / (1 / 4)),
      'IM.6.U3-2': String((2 / 3) / (1 / 6)),
      'IM.6.U3-3': `${(3 / 4) / (3 / 8)} batches`,
      'IM.6.U3-4': '5/4 ft',
      'IM.6.U3-5': '6/5',
      'IM.6.U4-1': String(3 * 5 * 5 - 4),
      'IM.6.U4-2': '8x + 12',
      'IM.6.U4-3': `x = ${36 / 4}`,
      'IM.6.U4-4': `x = ${(23.2 - 14.5).toFixed(1)}`,
      'IM.6.U4-5': '6(3y + 4)',
      'IM.6.U5-1': 'Quadrant II',
      'IM.6.U5-3': String(Math.abs(-18) - Math.abs(12)),
      'IM.6.U5-4': '(−2, −3)',
      'IM.6.U5-5': `${Math.abs(5 - -3)} units`,
      'IM.6.U6-1': String(18 - 8),
      'IM.6.U6-2': String((6 + 8 + 10 + 12 + 14) / 5),
      'IM.6.U6-3': String((9 + 13) / 2),
      'IM.6.U6-4': String((3 + 1 + 1 + 3) / 4),
      // Grade 7
      'IM.7.U1-1': `${3 * 4} cm by ${5 * 4} cm`,
      'IM.7.U1-2': `${4.5 * 8} ft`,
      'IM.7.U1-3': String(15 / 10),
      'IM.7.U1-4': `${3 * 3} times`,
      'IM.7.U1-5': `${(35 / 5) * 2} cm`,
      'IM.7.U2-1': String(14 / 4),
      'IM.7.U2-2': `${(3 / 4) / (1 / 2)} gal/min`,
      'IM.7.U2-3': 'y = 4.5x',
      'IM.7.U2-4': `$${80 * 0.75}`,
      'IM.7.U2-5': `$${(12 * 1.4).toFixed(2)}`,
      'IM.7.U3-1': `${(3.14 * 10).toFixed(1)} cm`,
      'IM.7.U3-2': `${(3.14 * 25).toFixed(1)} m²`,
      'IM.7.U3-3': `${2 * 7}π in`,
      'IM.7.U3-4': `${0.5 * 6 * 6}π ft²`,
      'IM.7.U3-5': `${9 * 9}π m²`,
      'IM.7.U4-1': '−15',
      'IM.7.U4-2': String(-7 * -4),
      'IM.7.U4-3': '−8',
      'IM.7.U4-4': '−60 m',
      'IM.7.U4-5': '−0.375',
      'IM.7.U5-1': `x = ${(28 - 7) / 3}`,
      'IM.7.U5-2': `x = ${16 / 2 + 5}`,
      'IM.7.U5-3': '3x + 6',
      'IM.7.U5-4': 'x ≥ −4',
      'IM.7.U5-5': `${Math.floor((55 - 15) / 8)} visits`,
      'IM.7.U6-1': '1/4',
      'IM.7.U6-2': `${60 * (2 / 6)} times`,
      'IM.7.U6-3': `${2 * 4} outcomes`,
      'IM.7.U6-4': '1/8',
      // Grade 8
      'IM.8.U1-1': `(${-2 + 5}, ${3 - 2})`,
      'IM.8.U1-2': '(4, 1)',
      'IM.8.U1-3': '(−2, 3)',
      'IM.8.U1-4': '52°',
      'IM.8.U2-1': '(9, −6)',
      'IM.8.U2-2': `${6 * 0.5} units`,
      'IM.8.U2-3': `${6 * (10 / 4)} cm`,
      'IM.8.U2-4': `${180 - (48 + 67)}°`,
      'IM.8.U3-1': '3/2',
      'IM.8.U3-2': 'y = −2x + 5',
      'IM.8.U3-4': '(0, 4)',
      'IM.8.U4-1': `x = ${(11 + 4) / (5 - 2)}`,
      'IM.8.U4-2': '(2, 5)',
      'IM.8.U4-3': '(5, 15)',
      'IM.8.U4-4': 'No solution',
      'IM.8.U4-5': `x = ${(14 - 2) / (6 - 4)}`,
      'IM.8.U5-3': `${3 * 3 * 10}π cm³`,
      'IM.8.U5-4': `${(90 / 3)}π cm³`,
      'IM.8.U5-5': `${(4 / 3) * 27}π in³`,
      'IM.8.U6-1': `${Math.hypot(6, 8)} cm`,
      'IM.8.U6-2': `${Math.sqrt(13 * 13 - 5 * 5)} ft`,
      'IM.8.U6-3': `${Math.hypot(4 - 1, 6 - 2)} units`,
    };
    for (const [id, want] of Object.entries(checks)) {
      expect(answerOf(id), id).toBe(want);
    }
  });

  it('provides pure-vector inline SVG diagrams (including all 5 new Grade 6–8 model types) and 6 PPS stems for every Grade 6–8 IM item', () => {
    const newModels = ['coordinate-grid', 'circle-model', 'right-triangle', 'box-plot', 'scale-figure'];
    for (const m of newModels) {
      expect(bank.VISUAL_MODEL_TYPES).toContain(m);
    }

    const usedModels = new Set();
    for (const item of bank.im68Items) {
      expect(item.visual, item.id).toBeTruthy();
      usedModels.add(item.visual.type);
      const svg = bank.renderVisualSvg(item.visual);
      expect(svg, item.id).toContain('<svg class="q-visual-svg"');
      expect(svg, item.id).toContain('role="img"');
      expect(svg, item.id).toContain('<title>');
      expect(svg, item.id).not.toMatch(/<script|<image|<foreignObject|on[a-z]+\s*=|https?:\/\/|javascript:/i);
    }
    for (const m of newModels) {
      expect(usedModels.has(m), `unused model ${m}`).toBe(true);
    }

    for (const cp of bank.im68Checkpoints) {
      for (const lang of ['en', 'es', 'fr', 'pt', 'ar', 'so']) {
        const entry = cp.stems[lang];
        expect(entry, `${cp.id}:${lang}`).toBeTruthy();
        expect(entry.code).toBe(lang);
        expect(entry.dir).toBe(lang === 'ar' ? 'rtl' : 'ltr');
        expect(entry.directions.length).toBeGreaterThan(15);
        expect(entry.stem.length).toBeGreaterThan(15);
      }
    }
  });

  it('wires Grade 6–8 IM checkpoints into the 1-click Full Set Loader, collection filters, and verified offline student quizzes', async () => {
    const { w, get } = openTeacherPage();
    try {
      expect(get('qe-bank-count').textContent).toContain('660 questions');
      expect(get('qe-bank-count').textContent).toContain('IM 6–8 (90)');

      const col = get('qe-bank-collection');
      col.value = 'im-68';
      col.dispatchEvent(new w.Event('change'));
      expect(get('qe-bank-matches').textContent).toContain('of 90');
      expect(get('qe-bank-results').querySelector('svg.q-visual-svg')).toBeTruthy();

      col.value = 'im-k8';
      col.dispatchEvent(new w.Event('change'));
      expect(get('qe-bank-matches').textContent).toContain('of 250');

      const setSelect = get('qe-set-select');
      const imLang = get('qe-im-lang');
      imLang.value = 'ar';
      imLang.dispatchEvent(new w.Event('change'));
      setSelect.value = 'im-8-u6';
      setSelect.dispatchEvent(new w.Event('change'));
      expect(get('qe-set-preview').hidden).toBe(false);
      expect(get('qe-set-preview').querySelector('[dir="rtl"][lang="ar"]')).toBeTruthy();
      expect(get('qe-set-preview').querySelector('svg.q-visual-svg')).toBeTruthy();

      get('qe-set-add').click();
      expect(quiz.parseFormLines(get('qe-items').value)).toHaveLength(5);
      expect(get('qe-title').value).toContain('IM Grade 8');
    } finally {
      w.close();
    }

    // Build an offline student quiz combining all 5 new Grade 6–8 SVG model types and verify live DOM rendering + CSP!
    const sampleRows = [
      bank.im68Items.find((r) => r.visual.type === 'coordinate-grid'),
      bank.im68Items.find((r) => r.visual.type === 'circle-model'),
      bank.im68Items.find((r) => r.visual.type === 'right-triangle'),
      bank.im68Items.find((r) => r.visual.type === 'box-plot'),
      bank.im68Items.find((r) => r.visual.type === 'scale-figure'),
    ];
    const source = sampleRows.map((r) => r.line).join('\n');
    const offlineHtml = quiz.buildOfflineStudentQuizHtml('Grade 6–8 IM Visual Check', source, {
      verifyCore,
      imLang: 'es',
      checkMode: true,
      learnerCode: 'PineJay8',
    });

    const report = verifyCore.verifyPacket(offlineHtml, 'im68-check.html');
    expect(report.headline).toBe(verifyCore.HEADLINE.closed);
    const nonExpected = (report.findings || []).filter((f) => f.cls !== 'expected in this kind of file');
    expect(nonExpected).toEqual([]);
    expect(offlineHtml).not.toMatch(/https?:\/\/|<image\b/i);

    const messages = [];
    const { window: sw } = new JSDOM(offlineHtml, {
      runScripts: 'dangerously',
      beforeParse(win) {
        Object.defineProperty(win, 'parent', { value: { postMessage: (m) => messages.push(m) } });
      },
    });
    try {
      const sd = sw.document;
      expect(sd.querySelectorAll('svg.q-visual-svg')).toHaveLength(5);
      sampleRows.forEach((row, idx) => {
        const expectedCorrect = quiz.parseFormLines(row.line)[0].correct;
        const radios = [...sd.getElementsByName('q_' + idx)];
        radios.find((r) => r.value === expectedCorrect).checked = true;
      });
      sd.getElementById('q-check').click();
      sd.getElementById('q-save').click();
      const csvMsg = messages.find((m) => m.kind === 'alloflow-packet-save');
      const parsedCsv = await reader.read(csvMsg.text, { name: 'PineJay8.csv' });
      expect(parsedCsv.ok).toBe(true);
      expect(parsedCsv.sessions[0].summary.correct).toBe(5);
    } finally {
      sw.close();
    }
  });

  it('generates a zero-script, CSP-closed, print-ready Printable Bubble Sheet & Offline Teacher Grading Key', () => {
    const im6Set = bank.getSetById('im-7-u3');
    const mixedSource = [
      ...im6Set.items.map((r) => r.line),
      '[STD:CCSS.MATH.7.G.B.4] [DOK:3] Explain how radius and diameter relate when finding circumference.',
      '[STD:CCSS.MATH.6.NS.A.1] [DOK:1] Quick 3-option check | *Yes | No | Maybe',
    ].join('\n');

    const html = quiz.buildPrintableBubbleSheetHtml('Circles & Mixed Check', mixedSource, {
      now: new Date(2026, 11, 28),
    });

    // Strict security & zero-script guarantees
    expect(html).toContain("default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src 'none'; connect-src 'none'; form-action 'none'; base-uri 'none'; object-src 'none'");
    expect(html).not.toMatch(/<script\b/i);
    expect(html).not.toMatch(/https?:\/\//i);
    expect(html).not.toMatch(/\son[a-z]+\s*=/i);

    // Print page break between Page 1 and Page 2
    expect(html).toContain('@media print');
    expect(html).toContain('page-break-before:always');
    expect(html).toContain('break-before:page');

    const { window: bw } = new JSDOM(html, { runScripts: 'outside-only' });
    try {
      const bd = bw.document;
      const page1 = bd.querySelector('section.student-sheet');
      const page2 = bd.querySelector('section.key-page');
      expect(page1).toBeTruthy();
      expect(page2).toBeTruthy();

      // Page 1 header fields
      const headerText = page1.querySelector('.id-grid').textContent;
      expect(headerText).toContain('Student Name / Code:');
      expect(headerText).toContain('Date:');
      expect(headerText).toContain('Period:');
      expect(headerText).toContain('Class Code:');

      // Page 1 bubbles match exact MC item count & option counts (5 four-choice + 1 three-choice)
      const bubbleRows = [...page1.querySelectorAll('.b-row')];
      expect(bubbleRows).toHaveLength(6);
      expect([...bubbleRows[0].querySelectorAll('.bubble')].map((b) => b.textContent)).toEqual(['A', 'B', 'C', 'D']);
      expect([...bubbleRows[5].querySelectorAll('.bubble')].map((b) => b.textContent)).toEqual(['A', 'B', 'C']);

      // Page 1 open-response lined box for item #6
      const openBoxes = [...page1.querySelectorAll('.open-box')];
      expect(openBoxes).toHaveLength(1);
      expect(openBoxes[0].textContent).toContain('6.');
      expect(openBoxes[0].querySelectorAll('.write-line').length).toBeGreaterThanOrEqual(3);

      // Page 2 Teacher Offline Grading Key
      expect(page2.textContent).toContain('Teacher Offline Grading Key');
      expect(page2.textContent).toContain('≥80% Green');
      expect(page2.textContent).toContain('60–79% Yellow');
      expect(page2.textContent).toContain('<60% Red');
      expect(page2.textContent).toContain('5–6/6');

      const keyRows = [...page2.querySelectorAll('tbody tr')];
      expect(keyRows).toHaveLength(7);
      // Item 1: CCSS.MATH.7.G.B.4, answer B. 31.4 cm, bank rationale included
      expect(keyRows[0].textContent).toContain('B');
      expect(keyRows[0].textContent).toContain('31.4 cm');
      expect(keyRows[0].textContent).toContain('[STD:CCSS.MATH.7.G.B.4]');
      expect(keyRows[0].textContent).toContain('C = πd');
      // Item 6: Open response
      expect(keyRows[5].textContent).toContain('Open response');
      expect(keyRows[5].textContent).toContain('[STD:CCSS.MATH.7.G.B.4]');
    } finally {
      bw.close();
    }
  });

  it('supports Arabic RTL mode, Form B choice shuffling, full XSS escaping, and UI button download in packets-quiz-export.html', () => {
    const xssTitle = 'Unit <script>alert(1)</script> & "Check"';
    const xssItems = [
      {
        type: 'mc',
        prompt: 'Pick <b>safe</b> choice <img src=x onerror=alert(2)>',
        options: ['<script>bad</script>', 'Safe & sound', 'Other'],
        correct: 'Safe & sound',
        standard: 'CCSS.MATH.6.RP.A.1',
        dok: 2,
        rationale: 'Watch out for <script>distractor</script> misconception.',
      },
      {
        type: 'short',
        prompt: 'Explain <svg onload=alert(3)> why.',
      },
    ];

    const rtlHtml = quiz.buildPrintableBubbleSheetHtml(xssTitle, xssItems, {
      imLang: 'ar',
      shuffleChoices: true,
    });
    expect(rtlHtml).not.toMatch(/<script\b/i);
    expect(rtlHtml).not.toMatch(/<[a-z][^>]*\son[a-z]+\s*=/i);
    expect(rtlHtml).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
    expect(rtlHtml).toContain('&lt;script&gt;distractor&lt;/script&gt;');
    expect(rtlHtml).toContain('&lt;svg onload=alert(3)&gt;');
    const { window: xw } = new JSDOM(rtlHtml, { runScripts: 'outside-only' });
    try {
      expect(xw.document.querySelectorAll('script, svg, img')).toHaveLength(0);
    } finally {
      xw.close();
    }
    expect(rtlHtml).toContain('dir="rtl"');
    expect(rtlHtml).toContain('lang="ar"');
    expect(rtlHtml).toContain('(Form B)');

    // Verify Form B key letter matches the shuffled order
    const shuffled = quiz.shuffleQuizChoices(xssItems, 'Unit <script>alert(1)</script> & "Check"|form-b');
    const expectedLetter = 'ABC'[shuffled[0].options.indexOf('Safe & sound')];
    expect(rtlHtml).toContain('<span class="ans-badge">' + expectedLetter + '</span> Safe &amp; sound');

    // Verify UI button wiring on packets-quiz-export.html
    const { w, get, downloads } = openTeacherPage();
    try {
      get('qe-title').value = 'Grade 8 Pythagorean Check';
      get('qe-items').value = bank.getSetById('im-8-u6').items.map((r) => r.line).join('\n');
      get('qe-download-bubble').click();
      expect(downloads).toHaveLength(1);
      expect(downloads.lastName).toBe('grade-8-pythagorean-check-bubble-sheet-and-key.html');
      expect(get('qe-status').textContent).toContain('Page 1 Student Bubble Sheet + Page 2 Teacher Offline Grading Key');
    } finally {
      w.close();
    }
  });
});
