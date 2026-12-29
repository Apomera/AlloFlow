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
  for (const script of d.querySelectorAll('script[src]')) {
    w.eval(read(script.getAttribute('src')));
  }
  const get = (id) => d.getElementById(id);
  get('qe-bank').open = true;
  return { w, d, get };
}

describe('Elementary Math Assessment (IM K–5) & Classify (Grades 6–12) Parity', () => {
  it('expands the verified bank to 570+ items (290 core + 160 IM K–5 + 120 Classify 6–12) with zero duplicates or formatting defects', () => {
    expect(bank.length).toBe(290);
    expect(bank.imCheckpoints.length).toBeGreaterThanOrEqual(30);
    expect(bank.imItems.length).toBeGreaterThanOrEqual(150);
    expect(bank.imItems.length).toBe(160);
    expect(bank.classifySets.length).toBeGreaterThanOrEqual(28);
    expect(bank.classifyItems.length).toBeGreaterThanOrEqual(110);
    expect(bank.classifyItems.length).toBe(120);
    expect(bank.allItems.length).toBe(660);
    expect(bank.totalCount).toBe(660);

    const ids = new Set();
    const prompts = new Set();
    for (const row of bank.allItems) {
      expect(ids.has(row.id), `duplicate id ${row.id}`).toBe(false);
      ids.add(row.id);

      const parsed = quiz.readFormLines(row.line);
      expect(parsed.error, row.id).toBe('');
      expect(parsed.items, row.id).toHaveLength(1);
      const it = parsed.items[0];
      expect(prompts.has(it.prompt), `duplicate prompt ${row.id}`).toBe(false);
      prompts.add(it.prompt);

      expect(it.type).toBe('mc');
      expect(it.standard).toMatch(/^(?:CCSS\.(?:MATH|ELA)\.|NGSS\.)[A-Z0-9.-]+$/);
      expect(it.standard.length).toBeLessThanOrEqual(24);
      expect(it.prompt.length).toBeLessThanOrEqual(240);
      expect([1, 2, 3]).toContain(row.dok);
      expect(row.rationale.length).toBeGreaterThan(16);
      expect(new Set(it.options.map((o) => o.toLowerCase())).size).toBe(it.options.length);
      expect(it.options.filter((o) => o === it.correct)).toHaveLength(1);
      expect(quiz.formatItemsToPipeText([it])).toBe(row.line);
    }

    // Verify all K–5 grades are covered in IM Checkpoints
    const imGrades = new Set(bank.imCheckpoints.map((s) => s.grade));
    expect([...imGrades]).toEqual(['K', '1', '2', '3', '4', '5']);
    for (const cp of bank.imCheckpoints) {
      expect(cp.items).toHaveLength(5);
      const keyPositions = cp.items.map((r) => {
        const it = quiz.parseFormLines(r.line)[0];
        return it.options.indexOf(it.correct);
      });
      expect(new Set(keyPositions).size, cp.id).toBeGreaterThanOrEqual(3);
    }

    // Verify Classify 6–12 covers ELA passages (6–8 & 9–12, informational + literary), Secondary Math, and HS Science
    const elaSets = bank.classifySets.filter((s) => s.subject === 'ela');
    const mathSets = bank.classifySets.filter((s) => s.subject === 'math');
    const sciSets = bank.classifySets.filter((s) => s.subject === 'science');
    expect(elaSets).toHaveLength(10);
    expect(mathSets).toHaveLength(10);
    expect(sciSets).toHaveLength(10);
    for (const ps of elaSets) {
      expect(ps.passage && ps.passage.text.length).toBeGreaterThan(250);
      expect(['Informational', 'Literary']).toContain(ps.passage.genre);
      expect(ps.items).toHaveLength(4);
    }
    const mathGrades = new Set(mathSets.map((s) => s.grade));
    expect(mathGrades.has('Algebra 1')).toBe(true);
    expect(mathGrades.has('Geometry')).toBe(true);
    expect(mathGrades.has('Probability & Statistics')).toBe(true);
    const sciDomains = sciSets.map((s) => s.domain).join(' | ');
    expect(sciDomains).toContain('Biology');
    expect(sciDomains).toContain('Chemistry');
    expect(sciDomains).toContain('Physics');
    expect(sciDomains).toContain('Earth Systems');
  });

  it('verifies mathematical correctness across K–5 IM and Grades 6–12 Secondary Math items', () => {
    const answerOf = (id) => {
      const row = bank.allItems.find((r) => r.id === id);
      expect(row, id).toBeTruthy();
      return quiz.parseFormLines(row.line)[0].correct;
    };
    const expected = {
      'IM.K.U1-1': String(2 * 3),
      'IM.K.U4-1': String(5 + 3),
      'IM.K.U4-2': String(7 - 2),
      'IM.K.U5-1': String(10 - 6),
      'IM.1.U2-1': String(9 + 6),
      'IM.1.U3-1': String(8 + 5),
      'IM.1.U3-2': String(9 + 7),
      'IM.1.U5-1': String(34 + 20),
      'IM.2.U1-1': String(47 + 25),
      'IM.2.U1-2': String(84 - 38),
      'IM.2.U2-2': `${15 - 4} cm`,
      'IM.2.U4-1': String(3 * 4),
      'IM.2.U5-1': `${2 * 25 + 3 * 10}¢`,
      'IM.3.U1-2': String(5 * 7),
      'IM.3.U2-2': String(7 * 14),
      'IM.3.U3-1': String(36 / 4),
      'IM.3.U6-1': `${2 * (7 + 4)} cm`,
      'IM.4.U1-1': String(6 * 4),
      'IM.4.U4-1': String(23 * 14),
      'IM.4.U4-3': String(35 * 26),
      'IM.4.U4-4': (418 * 6).toLocaleString('en-US'),
      'IM.4.U5-1': String(168 / 4),
      'IM.4.U6-1': `${90 - 35}°`,
      'IM.4.U6-2': `${180 - 115}°`,
      'IM.5.U1-1': `${4 * 5 * 3} cu units`,
      'IM.5.U1-2': `${24 * 5} cm³`,
      'IM.5.U4-4': (0.25 + 0.38).toFixed(2),
      'IM.5.U5-1': (3 * 2.4).toFixed(1),
      'IM.5.U5-3': (1.5 * 2.2).toFixed(1),
      'CLS.A1.LIN-2': String(16 / 4),
      'CLS.A1.FNC-1': String(3 * (-2) * (-2) - 4 * (-2) + 1),
      'CLS.GEO.PYT-1': `${Math.hypot(9, 12)} cm`,
      'CLS.GEO.PYT-2': `${Math.hypot(5 - (-1), 10 - 2)} units`,
      'CLS.GEO.PYT-3': `${12 * (5 / 3)} m`,
      'CLS.GEO.TRG-3': `${20 * 0.5} ft`,
      'CLS.PHY.FRC-1': `${24 / 6} m/s²`,
      'CLS.PHY.WAV-1': `${5 * 3} m/s`,
      'CLS.PHY.WAV-2': `${12 / 4} A`,
      'CLS.PHY.WAV-3': `${2 * 10 * 10} J`,
    };
    for (const [id, want] of Object.entries(expected)) {
      expect(answerOf(id), id).toBe(want);
    }
  });

  it('ships all 6 pure-vector inline SVG visual math models with zero scripts, images, handlers, or external URLs', () => {
    const requiredModels = ['ten-frame', 'number-line', 'area-model', 'tape-diagram', 'fraction-strip', 'array-grid'];
    for (const modelType of requiredModels) {
      expect(bank.VISUAL_MODEL_TYPES).toContain(modelType);
    }

    const usedTypes = new Set();
    let visualCount = 0;
    for (const item of bank.imItems) {
      expect(item.visual, item.id).toBeTruthy();
      usedTypes.add(item.visual.type);
      visualCount++;
      const svg = bank.renderVisualSvg(item.visual);
      expect(svg, item.id).toContain('<svg ');
      expect(svg, item.id).toContain('role="img"');
      expect(svg, item.id).toContain('<title>');
      expect(svg, item.id).not.toMatch(/<script|<image|<foreignObject|on[a-z]+\s*=|https?:\/\/|javascript:/i);
    }
    expect(visualCount).toBe(160);
    for (const modelType of requiredModels) {
      expect(usedTypes.has(modelType), `missing model type ${modelType}`).toBe(true);
    }
  });

  it('provides all 23 language stems (en + 22 home languages incl. 4 RTL) for every K–5 IM unit checkpoint', () => {
    const ALL_23 = ['en', 'es', 'fr', 'pt', 'ar', 'so', 'vi', 'zh', 'ht', 'sw', 'fa', 'ln', 'rw', 'rn', 'ps', 'uk', 'ru', 'hi', 'bn', 'ur', 'ne', 'ko', 'tl'];
    const RTL = new Set(['ar', 'fa', 'ps', 'ur']);
    expect(bank.IM_STEM_LANGUAGES).toEqual(ALL_23);
    for (const cp of bank.imCheckpoints) {
      for (const lang of ALL_23) {
        const entry = cp.stems[lang];
        expect(entry, `${cp.id}:${lang}`).toBeTruthy();
        expect(entry.code).toBe(lang);
        expect(entry.directions.length).toBeGreaterThan(10);
        expect(entry.stem.length).toBeGreaterThan(10);
        expect(entry.dir).toBe(RTL.has(lang) ? 'rtl' : 'ltr');
      }
    }
  });

  it('supports 1-click "Add Full Unit Checkpoint / Passage Set" in packets-quiz-export.html with SVG, RTL Arabic stem, and passage previews', () => {
    const { w, get } = openTeacherPage();
    try {
      expect(get('qe-bank-count').textContent).toContain('660 questions');
      const setSelect = get('qe-set-select');
      const imLang = get('qe-im-lang');
      const setAdd = get('qe-set-add');
      const preview = get('qe-set-preview');
      const editor = get('qe-items');

      // 1-click load a 5-question IM K–5 unit checkpoint with Arabic RTL stem preview + inline SVG preview
      imLang.value = 'ar';
      imLang.dispatchEvent(new w.Event('change'));
      setSelect.value = 'im-3-u5';
      setSelect.dispatchEvent(new w.Event('change'));
      expect(preview.hidden).toBe(false);
      expect(preview.querySelector('[dir="rtl"][lang="ar"]')).toBeTruthy();
      expect(preview.querySelector('svg.q-visual-svg')).toBeTruthy();

      setAdd.click();
      expect(quiz.parseFormLines(editor.value)).toHaveLength(5);
      expect(get('qe-title').value).toContain('IM Grade 3');

      // 1-click load a 4-question Classify ELA passage set
      setSelect.value = 'cls-ela-7-info';
      setSelect.dispatchEvent(new w.Event('change'));
      expect(preview.textContent).toContain('Urban Tree Canopies');
      setAdd.click();
      expect(quiz.parseFormLines(editor.value)).toHaveLength(9);

      // Undo removes the 4-question passage addition cleanly
      get('qe-bank-undo').click();
      expect(quiz.parseFormLines(editor.value)).toHaveLength(5);

      // Collection filter switches cleanly across all collections and resets back to Core (290)
      const col = get('qe-bank-collection');
      col.value = 'im-k5';
      col.dispatchEvent(new w.Event('change'));
      expect(get('qe-bank-matches').textContent).toContain('of 160');
      expect(get('qe-bank-results').querySelector('svg.q-visual-svg')).toBeTruthy();

      col.value = 'classify';
      col.dispatchEvent(new w.Event('change'));
      expect(get('qe-bank-matches').textContent).toContain('of 120');

      col.value = 'all';
      col.dispatchEvent(new w.Event('change'));
      expect(get('qe-bank-matches').textContent).toContain('of 660');

      get('qe-bank-reset').click();
      expect(col.value).toBe('core');
      expect(get('qe-bank-matches').textContent).toContain('of 290');
    } finally {
      w.close();
    }
  });

  it('renders inline SVG visual models, Arabic RTL stems, and detached Teacher Key in zero-script printable paper quiz', () => {
    const cp = bank.getSetById('im-4-u4');
    const source = cp.items.map((r) => r.line).join('\n');
    const paperHtml = quiz.buildPrintableFormQuizHtml(cp.title, source, { imLang: 'ar' });
    const studentOnlyHtml = quiz.buildPrintableFormQuizHtml(cp.title, source, { imLang: 'ar', studentOnly: true });

    expect(paperHtml).toContain("script-src 'none'");
    expect(paperHtml).toContain('<svg class="q-visual-svg"');
    expect(paperHtml).toContain('dir="rtl" lang="ar"');
    expect(paperHtml).toContain('[STD:CCSS.MATH.4.NBT.B.5] [DOK:1]');
    expect(paperHtml).toContain('Teacher Answer Key');
    expect(paperHtml).not.toMatch(/<script\b|<image\b|https?:\/\//i);

    expect(studentOnlyHtml).toContain('<svg class="q-visual-svg"');
    expect(studentOnlyHtml).not.toContain('Teacher Answer Key');
    expect(studentOnlyHtml).not.toContain('[STD:');

    // Classify ELA passage appears once above its 4 questions (not duplicated 4 times)
    const elaSet = bank.getSetById('cls-ela-9-info');
    const elaSource = elaSet.items.map((r) => r.line).join('\n');
    const elaPaper = quiz.buildPrintableFormQuizHtml(elaSet.title, elaSource);
    const passageMatches = elaPaper.match(/class="q-passage"/g) || [];
    expect(passageMatches).toHaveLength(1);
    expect(elaPaper).toContain('Evaluating Municipal Microgrid Proposals');
  });

  it('builds SHA-256 CSP verified offline student quizzes with live SVG models, RTL stems, passages, and std:* CSV feeding packets-results Heatmap', async () => {
    const imSet = bank.getSetById('im-3-u5');
    const elaSet = bank.getSetById('cls-ela-6-info');
    const sciSet = bank.getSetById('cls-sci-bio-cell');
    const combinedRows = [...imSet.items, ...elaSet.items, ...sciSet.items];
    const source = combinedRows.map((r) => r.line).join('\n');

    const offlineHtml = quiz.buildOfflineStudentQuizHtml('Combined IM + Classify Check', source, {
      verifyCore,
      imLang: 'ar',
      checkMode: true,
      learnerCode: 'CedarOwl7',
    });

    // Strict SHA-256 CSP & Packet Verifier audit: zero unexpected/look findings!
    const report = verifyCore.verifyPacket(offlineHtml, 'im-classify-check.html');
    expect(report.headline).toBe(verifyCore.HEADLINE.closed);
    const nonExpected = (report.findings || []).filter((f) => f.cls !== 'expected in this kind of file');
    expect(nonExpected).toEqual([]);
    expect(offlineHtml).not.toMatch(/https?:\/\/|<image\b/i);

    // Lossless extraction back to pipe lines
    expect(quiz.extractFormFromPacket(offlineHtml, verifyCore).text).toBe(source);

    // Execute offline student quiz in JSDOM, verify SVG models, RTL banner, passage, grading & Results CSV -> Heatmap!
    const messages = [];
    const { window: w } = new JSDOM(offlineHtml, {
      runScripts: 'dangerously',
      beforeParse(win) {
        Object.defineProperty(win, 'parent', { value: { postMessage: (m) => messages.push(m) } });
      },
    });
    try {
      const d = w.document;
      // 5 IM K–5 items all render live SVG visual math models via createElementNS
      const svgs = d.querySelectorAll('svg.q-visual-svg');
      expect(svgs).toHaveLength(5);
      // Arabic RTL math stem banner rendered
      const imBanner = d.getElementById('q-im-banner');
      expect(imBanner).toBeTruthy();
      expect(imBanner.getAttribute('dir')).toBe('rtl');
      expect(imBanner.getAttribute('lang')).toBe('ar');
      // ELA reading passage rendered once above its 4 questions
      const passages = d.querySelectorAll('section.q-passage');
      expect(passages).toHaveLength(1);
      expect(passages[0].textContent).toContain('Tidal Marsh Buffers');

      // Answer every question correctly, submit, and save Results CSV
      combinedRows.forEach((row, idx) => {
        const expectedCorrect = quiz.parseFormLines(row.line)[0].correct;
        const radios = [...d.getElementsByName('q_' + idx)];
        const match = radios.find((r) => r.value === expectedCorrect);
        expect(match, row.id).toBeTruthy();
        match.checked = true;
      });
      d.getElementById('q-check').click();
      d.getElementById('q-save').click();

      const saved = messages.find((m) => m.kind === 'alloflow-packet-save');
      expect(saved).toBeTruthy();
      const parsedCsv = await reader.read(saved.text, { name: 'CedarOwl7.csv' });
      expect(parsedCsv.ok).toBe(true);
      expect(parsedCsv.sessions[0].items).toHaveLength(13);

      // Verify Results Heatmap consumes std:* tags across IM Math, Classify ELA, and Classify NGSS Science
      const hm = reader.buildClassResultsHeatmap(parsedCsv.sessions, { mode: 'auto' });
      expect(hm.hasData).toBe(true);
      expect(hm.hasStandards).toBe(true);
      const colIds = hm.columns.map((c) => c.id);
      expect(colIds).toContain('CCSS.MATH.3.NF.A.3');
      expect(colIds).toContain('CCSS.ELA.RI.6.2');
      expect(colIds).toContain('NGSS.HS-LS1-5');
      expect(hm.rows[0].studentCode).toBe('CedarOwl7');
      expect(hm.rows[0].cells.every((c) => c.pct === 100 && c.band === 'green')).toBe(true);
    } finally {
      w.close();
    }
  });
});
